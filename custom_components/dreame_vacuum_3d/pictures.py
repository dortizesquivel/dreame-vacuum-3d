"""The pictures kept for a robot: with AI on, frames of its camera and photos of obstacles (docs/AI.md); with the
frames for a 3D model of the house on, those (valetudo/views.py).

They are JPEG files in `<config>/dreame_vacuum_3d/<entry id>/`, named `<unix time>-<kind>-<n>.jpg`, so they go with
Home Assistant's backups and leave with the robot's entry. They're served, to users who may read the robot's vacuum,
at `/api/dreame_vacuum_3d/picture/<entry id>/<file>`.
"""

from __future__ import annotations

from pathlib import Path
import re
import shutil
import time

from aiohttp import web
from homeassistant.auth.permissions.const import POLICY_READ
from homeassistant.components.http import KEY_HASS, KEY_HASS_USER, HomeAssistantView
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er

from .const import DOMAIN

PICTURE_NAME = re.compile(r"^\d{9,11}-(frame|obstacle|error|view)-\d{1,4}\.jpg$")
KEEP_DAYS = 30


def pictures_dir(hass: HomeAssistant, entry_id: str) -> Path:
    return Path(hass.config.path(DOMAIN, entry_id))


def picture_url(entry_id: str, name: str) -> str:
    return f"/api/{DOMAIN}/picture/{entry_id}/{name}"


def pictures(hass: HomeAssistant, entry_id: str) -> list[str]:
    """The robot's kept pictures, newest first (in the executor)."""
    folder = pictures_dir(hass, entry_id)
    if not folder.is_dir():
        return []
    return sorted((p.name for p in folder.iterdir() if PICTURE_NAME.match(p.name)), reverse=True)


def save_picture(hass: HomeAssistant, entry_id: str, kind: str, image: bytes, when: float | None = None) -> str:
    """Keep a picture; returns its file's name (in the executor)."""
    folder = pictures_dir(hass, entry_id)
    folder.mkdir(parents=True, exist_ok=True)
    stamp = int(when if when is not None else time.time())
    n = 0
    while True:
        name = f"{stamp}-{kind}-{n}.jpg"
        try:
            with (folder / name).open("xb") as file:  # taken by another picture of the same second: the next
                file.write(image)
        except FileExistsError:
            n += 1
            continue
        return name


def prune_pictures(hass: HomeAssistant, entry_id: str, keep: set[str], days: int = KEEP_DAYS) -> None:
    """Delete the AI's pictures older than `days`, except `keep` (in the executor); not the frames for a model."""
    cutoff = time.time() - days * 86400
    for name in pictures(hass, entry_id):
        if name not in keep and "-view-" not in name and int(name.split("-")[0]) < cutoff:
            (pictures_dir(hass, entry_id) / name).unlink(missing_ok=True)


def delete_pictures(hass: HomeAssistant, entry_id: str, names: list[str]) -> None:
    """Delete these pictures (in the executor)."""
    for name in names:
        if PICTURE_NAME.match(name):
            (pictures_dir(hass, entry_id) / name).unlink(missing_ok=True)


def remove_pictures(hass: HomeAssistant, entry_id: str) -> None:
    shutil.rmtree(pictures_dir(hass, entry_id), ignore_errors=True)


class PictureView(HomeAssistantView):
    """`GET /api/dreame_vacuum_3d/picture/<entry id>/<file>`: a kept picture, to users who may read the robot."""

    url = f"/api/{DOMAIN}/picture/{{entry_id}}/{{name}}"
    name = f"api:{DOMAIN}:picture"
    requires_auth = True

    async def get(self, request: web.Request, entry_id: str, name: str) -> web.Response:
        hass = request.app[KEY_HASS]
        entry = hass.config_entries.async_get_entry(entry_id)
        if entry is None or entry.domain != DOMAIN or not PICTURE_NAME.match(name):
            raise web.HTTPNotFound
        vacuums = [
            e.entity_id for e in er.async_entries_for_config_entry(er.async_get(hass), entry_id) if e.domain == "vacuum"
        ]
        user = request[KEY_HASS_USER]
        if not any(user.permissions.check_entity(v, POLICY_READ) for v in vacuums):
            raise web.HTTPForbidden
        path = pictures_dir(hass, entry_id) / name
        try:
            body = await hass.async_add_executor_job(path.read_bytes)
        except OSError as err:
            raise web.HTTPNotFound from err
        return web.Response(body=body, content_type="image/jpeg", headers={"Cache-Control": "private, max-age=86400"})
