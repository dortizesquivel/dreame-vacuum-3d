"""Voice packs: the robot downloads a .tar.gz of its spoken phrases (`<id>.ogg`) and talks in that language.

Valetudo asks the robot to fetch a pack from a URL, checking its MD5. A pack in Home Assistant's config
folder is offered to the robot here, at a URL with a random token that works for a few minutes: the robot
has no Home Assistant login.
"""

from __future__ import annotations

import asyncio
import hashlib
import logging
from pathlib import Path
import re
import secrets
import time
from typing import Any

from aiohttp import web
from homeassistant.components.http import HomeAssistantView
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers.network import NoURLAvailableError, get_url

from ..const import DOMAIN
from .client import ValetudoClient

_LOGGER = logging.getLogger(__name__)

CAPABILITY = "/robot/capabilities/VoicePackManagementCapability"
OFFERS = f"{DOMAIN}_voice_packs"
OFFER_TTL = 600.0  # s a pack stays downloadable
WAIT = 120.0  # s to wait for the robot to download and unpack it
POLL = 2.0
LANGUAGE = re.compile(r"^[A-Za-z][A-Za-z0-9_]{0,15}$")
MD5 = re.compile(r"^[0-9a-fA-F]{32}$")


class VoicePackView(HomeAssistantView):
    """`GET /api/dreame_vacuum_3d/voice_pack/<token>`: a pack offered to the robot, without a login."""

    url = f"/api/{DOMAIN}/voice_pack/{{token}}"
    name = f"api:{DOMAIN}:voice_pack"
    requires_auth = False

    def __init__(self, offers: dict[str, tuple[Path, float]]) -> None:
        self.offers = offers

    async def get(self, request: web.Request, token: str) -> web.StreamResponse:
        offer = self.offers.get(token)
        if offer is None or offer[1] < time.monotonic():
            self.offers.pop(token, None)
            raise web.HTTPNotFound
        return web.FileResponse(offer[0], headers={"Content-Type": "application/gzip", "Cache-Control": "no-store"})


def setup_view(hass: HomeAssistant) -> None:
    """Register the view once per Home Assistant run."""
    hass.data[OFFERS] = {}
    hass.http.register_view(VoicePackView(hass.data[OFFERS]))


def _error(key: str, **placeholders: str) -> ServiceValidationError:
    return ServiceValidationError(translation_domain=DOMAIN, translation_key=key, translation_placeholders=placeholders)


def _base_url(hass: HomeAssistant) -> str:
    """Home Assistant as the robot on the LAN reaches it: its own address over plain HTTP when it has one."""
    api = hass.config.api
    if api is not None and api.local_ip and not api.use_ssl:
        return f"http://{api.local_ip}:{api.port}"
    try:
        return get_url(hass, allow_external=False, allow_cloud=False)
    except NoURLAvailableError as err:
        raise _error("voice_pack_no_url") from err


def _md5(path: Path) -> str:
    digest = hashlib.md5(usedforsecurity=False)
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            digest.update(block)
    return digest.hexdigest()


async def offer(hass: HomeAssistant, file: str) -> tuple[str, str]:
    """A pack file under the config folder, as a URL the robot can fetch, and its MD5."""
    path = Path(file) if Path(file).is_absolute() else Path(hass.config.path(file))

    def check() -> str | None:
        inside = path.resolve().is_relative_to(Path(hass.config.config_dir).resolve())
        if (inside or hass.config.is_allowed_path(str(path))) and path.is_file():
            return _md5(path)
        return None

    if (md5 := await hass.async_add_executor_job(check)) is None:
        raise _error("voice_pack_file", file=file)
    offers: dict[str, tuple[Path, float]] = hass.data[OFFERS]
    now = time.monotonic()
    for token in [t for t, (_, until) in offers.items() if until < now]:
        del offers[token]
    token = secrets.token_urlsafe(24)
    offers[token] = (path, now + OFFER_TTL)
    return f"{_base_url(hass)}/api/{DOMAIN}/voice_pack/{token}", md5


async def install(
    hass: HomeAssistant,
    client: ValetudoClient,
    *,
    language: str,
    url: str | None = None,
    file: str | None = None,
    md5: str | None = None,
) -> dict[str, Any]:
    """Have the robot download a pack, and wait until it has it. Returns Valetudo's final voice state."""
    if not LANGUAGE.match(language):
        raise _error("voice_pack_language", language=language)
    if file:
        url, md5 = await offer(hass, file)
    if not url or not md5 or not MD5.match(md5):
        raise _error("voice_pack_source")
    await client.put(CAPABILITY, {"action": "download", "url": url, "language": language.upper(), "hash": md5})

    deadline = time.monotonic() + WAIT
    state: dict[str, Any] = {}
    while time.monotonic() < deadline:
        await asyncio.sleep(POLL)
        state = await client.get(CAPABILITY) or {}
        kind = (state.get("operationStatus") or {}).get("type")
        if kind == "error":
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="voice_pack_failed")
        if kind == "idle" and str(state.get("currentLanguage", "")).upper() == language.upper():
            return state
    _LOGGER.debug("Voice pack %s still not installed after %ss: %s", language, WAIT, state)
    return state
