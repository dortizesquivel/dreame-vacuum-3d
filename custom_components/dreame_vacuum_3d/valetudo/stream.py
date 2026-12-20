"""Relays the robot's camera to the card: its live video and the photos it took of obstacles.

The video is Valetudo's Duststreaming, MPEG-TS with MPEG-1 video.

The card can't open the robot's stream itself: it's another origin, behind Valetudo's basic auth, and
Home Assistant's `stream` component doesn't take MPEG-1. So Home Assistant opens it with the entry's
credentials and passes the bytes on, to users who may read the vacuum. The card decodes them (jsmpeg).
Nothing here turns Valetudo's camera on or off: turning it off deletes its binary on the robot.
"""

from __future__ import annotations

import logging
import re
from typing import Any

import aiohttp
from aiohttp import web
from homeassistant.auth.permissions.const import POLICY_READ
from homeassistant.components.http import KEY_HASS, KEY_HASS_USER, HomeAssistantView
from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.helpers import entity_registry as er

from ..const import BACKEND_VALETUDO, CONF_BACKEND, CONF_CAMERA, DOMAIN

_LOGGER = logging.getLogger(__name__)

STREAM_PATH = "/robot/capabilities/DuststreamingCapability/stream"
PHOTOS = "ObstacleImagesCapability"
CHUNK = 16 * 1024
PHOTO_ID = re.compile(r"^[A-Za-z0-9-]{1,64}$")  # Valetudo's obstacle ids are UUIDs


def camera_entry(request: web.Request, entity_id: str) -> ConfigEntry:
    """The loaded Valetudo entry of a vacuum the user may read, with its camera on in the options; else HTTP errors."""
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
    return entry


class CameraView(HomeAssistantView):
    """`GET /api/dreame_vacuum_3d/camera/<vacuum entity id>`: the live MPEG-TS stream, for as long as it's read."""

    url = f"/api/{DOMAIN}/camera/{{entity_id}}"
    name = f"api:{DOMAIN}:camera"
    requires_auth = True

    async def get(self, request: web.Request, entity_id: str) -> web.StreamResponse:
        entry = camera_entry(request, entity_id)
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


class ObstaclePhotoView(HomeAssistantView):
    """`GET /api/dreame_vacuum_3d/obstacle_photo/<vacuum entity id>/<obstacle id>`: the photo the robot took of it.

    The photos stay on the robot (Valetudo's `ObstacleImagesCapability`); Home Assistant fetches one when the card
    asks, with the same rights as the live camera, and keeps no copy.
    """

    url = f"/api/{DOMAIN}/obstacle_photo/{{entity_id}}/{{photo_id}}"
    name = f"api:{DOMAIN}:obstacle_photo"
    requires_auth = True

    async def get(self, request: web.Request, entity_id: str, photo_id: str) -> web.Response:
        entry = camera_entry(request, entity_id)
        if not PHOTO_ID.match(photo_id) or PHOTOS not in entry.runtime_data.coordinator.capabilities:
            raise web.HTTPNotFound
        client = entry.runtime_data.client
        try:
            async with client.session.get(
                client.url(f"/robot/capabilities/{PHOTOS}/img/{photo_id}"),
                headers=client.headers,
                timeout=aiohttp.ClientTimeout(total=20),
            ) as upstream:
                if upstream.status == 404:
                    raise web.HTTPNotFound(text="The robot has no photo of that obstacle")
                if upstream.status != 200:
                    raise web.HTTPBadGateway(text=f"The robot answered HTTP {upstream.status}")
                body = await upstream.read()
                kind = upstream.headers.get("Content-Type", "image/jpeg")
        except (aiohttp.ClientError, TimeoutError) as err:
            _LOGGER.debug("Couldn't get an obstacle photo: %s", err)
            raise web.HTTPBadGateway(text="Couldn't reach the robot") from err
        if not kind.startswith("image/"):
            raise web.HTTPBadGateway(text="The robot didn't send a picture")
        return web.Response(
            body=body, content_type=kind.split(";")[0], headers={"Cache-Control": "private, max-age=3600"}
        )


def setup_view(hass: Any) -> None:
    """Register the views once per Home Assistant run."""
    hass.http.register_view(CameraView())
    hass.http.register_view(ObstaclePhotoView())
