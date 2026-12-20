"""Relays the robot's camera (Valetudo's Duststreaming, MPEG-TS with MPEG-1 video) to the card.

The card can't open the robot's stream itself: it's another origin, behind Valetudo's basic auth, and
Home Assistant's `stream` component doesn't take MPEG-1. So Home Assistant opens it with the entry's
credentials and passes the bytes on, to users who may read the vacuum. The card decodes them (jsmpeg).
Nothing here turns Valetudo's camera on or off: turning it off deletes its binary on the robot.
"""

from __future__ import annotations

import logging
from typing import Any

import aiohttp
from aiohttp import web
from homeassistant.auth.permissions.const import POLICY_READ
from homeassistant.components.http import KEY_HASS, KEY_HASS_USER, HomeAssistantView
from homeassistant.config_entries import ConfigEntryState
from homeassistant.helpers import entity_registry as er

from ..const import BACKEND_VALETUDO, CONF_BACKEND, CONF_CAMERA, DOMAIN

_LOGGER = logging.getLogger(__name__)

STREAM_PATH = "/robot/capabilities/DuststreamingCapability/stream"
CHUNK = 16 * 1024


class CameraView(HomeAssistantView):
    """`GET /api/dreame_vacuum_3d/camera/<vacuum entity id>`: the live MPEG-TS stream, for as long as it's read."""

    url = f"/api/{DOMAIN}/camera/{{entity_id}}"
    name = f"api:{DOMAIN}:camera"
    requires_auth = True

    async def get(self, request: web.Request, entity_id: str) -> web.StreamResponse:
        hass = request.app[KEY_HASS]
        if not request[KEY_HASS_USER].permissions.check_entity(entity_id, POLICY_READ):
            raise web.HTTPForbidden
        reg = er.async_get(hass).async_get(entity_id)
        entry = hass.config_entries.async_get_entry(reg.config_entry_id) if reg and reg.config_entry_id else None
        if (
            reg is None
            or reg.domain != "vacuum"
            or entry is None
            or entry.domain != DOMAIN
            or entry.data.get(CONF_BACKEND) != BACKEND_VALETUDO
            or entry.state is not ConfigEntryState.LOADED
        ):
            raise web.HTTPNotFound
        if not entry.options.get(CONF_CAMERA, False):
            raise web.HTTPForbidden(text="The camera is off in this robot's options")

        client = entry.runtime_data.client
        try:
            upstream = await client.session.get(
                client.url(STREAM_PATH),
                headers=client.headers,
                timeout=aiohttp.ClientTimeout(total=None, sock_connect=15, sock_read=20),
            )
        except (aiohttp.ClientError, TimeoutError) as err:
            _LOGGER.debug("Couldn't reach the robot's camera: %s", err)
            raise web.HTTPBadGateway(text="Couldn't reach the robot's camera") from err
        if upstream.status != 200:
            status = upstream.status
            upstream.release()
            # 403: camera streaming is off in Valetudo; 503: its binary is missing or cooling down after a crash.
            raise web.HTTPBadGateway(text=f"The robot's camera answered HTTP {status}")

        response = web.StreamResponse(
            headers={"Content-Type": "video/MP2T", "Cache-Control": "no-store", "X-Accel-Buffering": "no"}
        )
        try:
            await response.prepare(request)
            async for chunk in upstream.content.iter_chunked(CHUNK):
                await response.write(chunk)
        except (aiohttp.ClientError, ConnectionResetError, TimeoutError) as err:
            _LOGGER.debug("Camera relay ended: %s", err)
        finally:
            upstream.release()
        return response


def setup_view(hass: Any) -> None:
    """Register the view once per Home Assistant run."""
    hass.http.register_view(CameraView())
