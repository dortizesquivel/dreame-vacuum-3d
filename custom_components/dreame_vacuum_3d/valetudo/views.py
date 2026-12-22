"""Frames of the robot's camera, each with where the robot was, to build a 3D model of the house (docs/house-model.md).

With the camera and the frames on in the robot's options, while it cleans a frame of its camera is taken every second
and kept with the robot's pose at that moment. The card's ⤓ downloads them, with the robot's floor plan, as a zip
(`HouseView`): since each frame says where the camera was, the model can be built from them without working that out.

The frames come a little after the moment they show, and the map's poses only every few seconds (every 2 s on a small
map, 4 s or more on one over 145 m², more when a poll is slow): a frame's pose is the one between the two map poses
around its moment. Poses more than 5 s apart place it only if the robot went straight between them, and a frame taken
while the robot turns is left out. One frame
is kept for each place and heading (the latest), so a few hundred cover the house; they're on disk beside the AI's
pictures (pictures.py). Turning the frames off deletes them.
"""

from __future__ import annotations

import asyncio
from collections import deque
from dataclasses import dataclass
import io
from itertools import pairwise
import json
import logging
import math
import time
from typing import Any
import zipfile

from aiohttp import web
from homeassistant.auth.permissions.const import POLICY_READ
from homeassistant.components.http import KEY_HASS, KEY_HASS_USER, HomeAssistantView
from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.storage import Store

from ..const import BACKEND_VALETUDO, CONF_BACKEND, CONF_CAMERA, CONF_HOUSE_FRAMES, DOMAIN
from ..pictures import delete_pictures, pictures_dir, save_picture
from .client import ValetudoClient
from .coordinator import ValetudoCoordinator
from .frames import FrameError, frames
from .history import CLEANING, OVER
from .live_map import ValetudoLiveMap

_LOGGER = logging.getLogger(__name__)

# s between the camera's frames while it cleans: at the robot's 0.3 m/s it passes each place (BIN) in about 2 s, and
# the frames placed are only those on its straight runs (the map's poses come every 4-8 s on a big map)
EVERY = 1
LAG = 0.7  # s a frame comes after the moment it shows
MAX_GAP = 5  # s: two map poses this close place the frames between them, unless
MAX_TURN = 15  # °/s: the robot turned faster than this (the frame is blurred or misplaced)
# Farther apart (a big map is sent every 4 s or more, and a slow poll adds to it), only along a straight run: up to
MAX_RUN = 16  # s apart, with the heading changed by at most
RUN_TURN = 10  # °, the way it went at most
RUN_SIDE = 20  # ° off its heading (forwards or backwards), and no faster than
RUN_SPEED = 500  # mm/s (it cleans at about 300)
STILL = 100  # mm: moved less than this, it didn't go any way
BIN = 500  # mm, and
BIN_TURN = 30  # °: one frame is kept for each place and heading this big
MAX_VIEWS = 400  # at most this many frames (~40 kB each)
POSES = 20  # map poses remembered, to place the frames that come after them
# The robot's camera, as the card's camera options have it by default (card/src/scene.js, EYE): how wide it sees
# (degrees across the picture), how high it is (m), how far down it looks (degrees; negative looks up), and how far
# ahead of the robot's centre it is (m). Lined up on an X10+.
CAMERA = {"fov": 100, "height": 0.09, "tilt": -8, "ahead": 0.175}

type View = dict[str, Any]


@dataclass
class _Pose:
    t: float
    x: float
    y: float
    a: float


class ValetudoViews:
    """The frames kept for a 3D model of one robot's house (their list in `.storage`, the pictures beside the AI's)."""

    def __init__(
        self,
        hass: HomeAssistant,
        entry: ConfigEntry,
        coordinator: ValetudoCoordinator,
        client: ValetudoClient,
        live_map: ValetudoLiveMap,
        store: Store[dict[str, Any]],
    ) -> None:
        self._hass, self._entry, self._coordinator, self._client = hass, entry, coordinator, client
        self._map, self._store = live_map, store
        self.views: dict[str, View] = {}  # by bin
        self.stamp = 0  # when the frames last changed (s), for the card to read them again
        self._poses: deque[_Pose] = deque(maxlen=POSES)
        self._pending: list[tuple[float, bytes]] = []  # frames waiting for the map pose after their moment
        self._task: asyncio.Task[None] | None = None
        self._changed = False

    @property
    def on(self) -> bool:
        options = self._entry.options
        return bool(options.get(CONF_CAMERA, False) and options.get(CONF_HOUSE_FRAMES, False))

    # --- lifecycle

    async def async_load(self) -> None:
        stored = await self._store.async_load() or {}
        self.views = {v["bin"]: v for v in stored.get("views") or [] if isinstance(v, dict) and "bin" in v}
        self.stamp = int(stored.get("stamp") or 0)

    @callback
    def start(self) -> CALLBACK_TYPE:
        """Follow the robot; returns the stop function."""
        unsubs = [self._coordinator.async_add_listener(self._on_state), self._map.listen(self.on_map)]

        def stop() -> None:
            self._stop_frames()
            for unsub in unsubs:
                unsub()

        return stop

    async def options_changed(self) -> None:
        """Turned off: no more frames, and those kept are deleted."""
        if self.on:
            return
        self._stop_frames()
        self._pending = []
        self._changed = False
        if not self.views:
            return
        names = [v["picture"] for v in self.views.values()]
        self.views = {}
        self.stamp = int(time.time())
        await self._hass.async_add_executor_job(delete_pictures, self._hass, self._entry.entry_id, names)
        await self._store.async_save(self._data())
        self._map.refresh()

    def _data(self) -> dict[str, Any]:
        return {"stamp": self.stamp, "views": list(self.views.values())}

    @callback
    def _on_state(self) -> None:
        state = self._coordinator.data
        if state is None:
            return
        if state.status in CLEANING and self._task is None and self.on:
            self._poses.clear()
            self._pending = []
            self._task = self._entry.async_create_background_task(self._hass, self._collect(), f"{DOMAIN} views")
        elif state.status in OVER and self._task is not None:
            self._stop_frames()
            self._finish()

    def _stop_frames(self) -> None:
        if self._task is not None:
            self._task.cancel()
            self._task = None

    @callback
    def _finish(self) -> None:
        """After a cleaning: the card is told the frames changed, if they did."""
        if not self._changed:
            return
        self._changed = False
        self.stamp = int(time.time())
        self._entry.async_create_background_task(
            self._hass, self._store.async_save(self._data()), f"{DOMAIN} views save"
        )
        self._map.refresh()

    async def _collect(self) -> None:
        try:
            async for frame in frames(self._hass, self._client, EVERY):
                now = clock()
                self._pending.append((now - LAG, frame))
                # The map stopped: a frame older than the farthest apart two poses placing one can't be placed
                self._pending = [p for p in self._pending if p[0] >= now - MAX_RUN]
        except FrameError as err:
            _LOGGER.info("No frames from the robot's camera for the 3D model: %s", err)

    # --- placing the frames

    @callback
    def on_map(self, message: dict[str, Any]) -> None:
        """A map message: its pose places the frames that came before it."""
        robot = message.get("robot")
        if self._task is None or not isinstance(robot, list) or len(robot) < 3:
            return
        now = clock()
        self._poses.append(_Pose(now, float(robot[0]), float(robot[1]), float(robot[2])))
        ready = [p for p in self._pending if p[0] <= now]
        self._pending = [p for p in self._pending if p[0] > now]
        for at, frame in ready:
            pose = pose_at(list(self._poses), at)
            if pose is not None:
                self._entry.async_create_background_task(self._hass, self.keep(frame, pose), f"{DOMAIN} view")

    async def keep(self, frame: bytes, pose: tuple[float, float, float]) -> None:
        """Keep a frame taken at `pose` (map mm and °), in place of the one kept for its place and heading."""
        size = jpeg_size(frame)
        if size is None or not self.on:  # turned off since it was taken
            return
        x, y, a = pose
        key = view_bin(x, y, a)
        now = time.time()
        name = await self._hass.async_add_executor_job(
            save_picture, self._hass, self._entry.entry_id, "view", frame, now
        )
        old = self.views.pop(key, None)
        self.views[key] = {
            "bin": key,
            "picture": name,
            "x": round(x),
            "y": round(y),
            "a": round(a, 1),
            "w": size[0],
            "h": size[1],
            "t": int(now),
        }
        drop = [old["picture"]] if old else []
        if len(self.views) > MAX_VIEWS:
            oldest = sorted(self.views.values(), key=lambda v: v["t"])[: len(self.views) - MAX_VIEWS]
            for v in oldest:
                del self.views[v["bin"]]
            drop += [v["picture"] for v in oldest]
        if drop:
            await self._hass.async_add_executor_job(delete_pictures, self._hass, self._entry.entry_id, drop)
        self._changed = True
        self._store.async_delay_save(self._data, 30)


def clock() -> float:
    """Seconds on a clock that only goes forwards: the frames' and the poses' times."""
    return time.monotonic()


def view_bin(x: float, y: float, a: float) -> str:
    """The place and heading a pose falls in: one frame is kept for each."""
    return f"{round(x / BIN)},{round(y / BIN)},{round((a % 360) / BIN_TURN) % (360 // BIN_TURN)}"


def pose_at(poses: list[_Pose], t: float) -> tuple[float, float, float] | None:
    """Where the robot was at monotonic time `t`, between the map poses around it; None when unknown or turning."""
    for before, after in pairwise(poses):
        if before.t <= t < after.t or t == after.t == poses[-1].t:
            gap = after.t - before.t
            turn = (after.a - before.a + 180) % 360 - 180
            if (gap > 0 and abs(turn) / gap > MAX_TURN) or (gap == 0 and turn):
                return None
            if gap > MAX_GAP and not straight(before, after, gap, turn):
                return None
            k = (t - before.t) / gap if gap else 0
            return (before.x + (after.x - before.x) * k, before.y + (after.y - before.y) * k, before.a + turn * k)
    return None


def straight(before: _Pose, after: _Pose, gap: float, turn: float) -> bool:
    """Whether the robot went straight between two map poses far apart, so that a pose between them is a line."""
    if gap > MAX_RUN or abs(turn) > RUN_TURN:
        return False
    dx, dy = after.x - before.x, after.y - before.y
    went = math.hypot(dx, dy)
    if went / gap > RUN_SPEED:
        return False
    if went < STILL:
        return True
    heading = before.a + turn / 2
    off = abs((math.degrees(math.atan2(dy, dx)) - heading + 180) % 360 - 180)
    return min(off, 180 - off) <= RUN_SIDE


def jpeg_size(data: bytes) -> tuple[int, int] | None:
    """A JPEG's width and height, from its frame header; None if it has none."""
    i = 2
    while i + 9 < len(data):
        if data[i] != 0xFF:
            return None
        marker = data[i + 1]
        length = int.from_bytes(data[i + 2 : i + 4], "big")
        if 0xC0 <= marker <= 0xCF and marker not in (0xC4, 0xC8, 0xCC):
            height = int.from_bytes(data[i + 5 : i + 7], "big")
            width = int.from_bytes(data[i + 7 : i + 9], "big")
            return (width, height) if width and height else None
        i += 2 + length
    return None


def house_zip(folder: Any, floor_plan: dict[str, Any], frames: list[View], camera: dict[str, float]) -> bytes:
    """The zip the card downloads: floor-plan.json, frames.json (the camera, and each frame's pose) and the frames."""
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        z.writestr("floor-plan.json", json.dumps(floor_plan), zipfile.ZIP_DEFLATED)
        listed = []
        for v in sorted(frames, key=lambda v: v["t"]):
            path = folder / v["picture"]
            if not path.is_file():
                continue
            z.write(path, f"frames/{v['picture']}")
            listed.append({"file": f"frames/{v['picture']}", **{k: v[k] for k in ("x", "y", "a", "w", "h", "t")}})
        z.writestr("frames.json", json.dumps({"camera": camera, "frames": listed}, indent=1), zipfile.ZIP_DEFLATED)
    return out.getvalue()


class HouseView(HomeAssistantView):
    """`GET /api/dreame_vacuum_3d/house/<vacuum entity id>`: its floor plan and the frames for a 3D model, as a zip.

    To users who may read the vacuum. The query may set the camera's `fov`, `height` and `tilt`, as the card has them.
    """

    url = f"/api/{DOMAIN}/house/{{entity_id}}"
    name = f"api:{DOMAIN}:house"
    requires_auth = True

    async def get(self, request: web.Request, entity_id: str) -> web.Response:
        hass = request.app[KEY_HASS]
        if not request[KEY_HASS_USER].permissions.check_entity(entity_id, POLICY_READ):
            raise web.HTTPForbidden
        reg = er.async_get(hass).async_get(entity_id)
        entry = hass.config_entries.async_get_entry(reg.config_entry_id) if reg and reg.config_entry_id else None
        if (
            entry is None
            or entry.domain != DOMAIN
            or entry.data.get(CONF_BACKEND) != BACKEND_VALETUDO
            or entry.state is not ConfigEntryState.LOADED
        ):
            raise web.HTTPNotFound
        views: ValetudoViews = entry.runtime_data.views
        message = entry.runtime_data.map.message
        if not views.views or not message:
            raise web.HTTPNotFound
        camera = dict(CAMERA)
        for key, (low, high) in {"fov": (20, 170), "height": (0, 0.5), "tilt": (-60, 60)}.items():
            try:
                value = float(request.query.get(key, camera[key]))
            except ValueError as err:
                raise web.HTTPBadRequest from err
            if not low <= value <= high:
                raise web.HTTPBadRequest
            camera[key] = value
        floor_plan = {k: message.get(k) for k in ("map_id", "grid", "cells", "rooms", "dock")}
        body = await hass.async_add_executor_job(
            house_zip, pictures_dir(hass, entry.entry_id), floor_plan, list(views.views.values()), camera
        )
        name = f"house-{message.get('map_id') or 'map'}.zip"
        return web.Response(
            body=body,
            content_type="application/zip",
            headers={"Content-Disposition": f'attachment; filename="{name}"', "Cache-Control": "no-store"},
        )
