"""The card's live map from Valetudo's map stream: the rooms when they change, the pose with every map."""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from dataclasses import replace
import logging
import math
from typing import Any

from homeassistant.core import HomeAssistant, callback

from .client import ValetudoClient, ValetudoError, wait_or_stop
from .convert import X0, Y0, Converted, convert, path_update

_LOGGER = logging.getLogger(__name__)

RECONNECT = 10.0  # s before reopening a broken map stream
POSE_KEYS = ("robot", "dock", "room", "active", "zones", "obstacles", "furniture", "new_cells")

type Listener = Callable[[dict[str, Any]], None]


class ValetudoLiveMap:
    """Converts each Valetudo map and pushes the difference to the card's listeners."""

    def __init__(
        self,
        hass: HomeAssistant,
        client: ValetudoClient,
        listeners: list[Listener],
        operation_mode: Callable[[], str | None],
        room_edits: bool = False,
        ai_on: Callable[[], bool] = lambda: False,
        views: Callable[[], int] = lambda: 0,
    ) -> None:
        self._hass = hass
        self._client = client
        self._listeners = listeners
        self._operation_mode = operation_mode
        self._room_edits = room_edits  # the robot merges and splits rooms: the card offers it
        self._ai_on = ai_on  # the AI is on (docs/AI.md): the card asks it about obstacles and rooms
        self._views = views  # when the frames for a 3D model last changed (0: none): the card offers them
        self._stop = asyncio.Event()
        self._frame = 0
        self._last: Converted | None = None
        self.message: dict[str, Any] | None = None

    @property
    def rooms(self) -> dict[str, dict[str, Any]]:
        """The current rooms by id, as the card gets them."""
        return self._last.rooms_part["rooms"] if self._last else {}

    def room_at(self, x: float, y: float) -> int | None:
        """The id of the room a point (map mm) is in, if any."""
        if self._last is None:
            return None
        size = self._last.rooms_part["grid"]["size"]
        return self._last.segment_at.get((math.floor((x + X0) / size), math.floor((Y0 - y) / size)))

    def room_name(self, room: int | None) -> str | None:
        """A room's name (its id when it has none); None for no room."""
        if room is None:
            return None
        return (self.rooms.get(str(room)) or {}).get("name") or str(room)

    def listen(self, cb: Listener) -> Callable[[], None]:
        """Call cb with each message the cards get; returns the function that stops it."""
        self._listeners.append(cb)
        return lambda: self._listeners.remove(cb)

    def start(self) -> Callable[[], None]:
        """Read the map now and follow its stream; returns the function that stops it."""
        task = self._hass.async_create_background_task(self._run(), "dreame_vacuum_3d valetudo map")

        def stop() -> None:
            self._stop.set()
            task.cancel()

        return stop

    async def _run(self) -> None:
        while not self._stop.is_set():
            try:
                await self.update(await self._client.get("/robot/state/map"))
                async for event, data in self._client.events("/robot/state/map/sse"):
                    if event == "MapUpdated":
                        await self.update(data)
                    if self._stop.is_set():
                        return
            except ValetudoError as err:
                _LOGGER.debug("Valetudo map stream: %s", err)
            if await wait_or_stop(self._stop, RECONNECT):
                return

    async def update(self, vmap: Any) -> None:
        """Convert one Valetudo map and send the listeners what changed."""
        try:
            new = await self._hass.async_add_executor_job(convert, vmap, self._operation_mode())
        except ValueError as err:
            _LOGGER.debug("Skipping a Valetudo map: %s", err)
            return
        self._apply(self._flagged(new))

    @callback
    def refresh(self) -> None:
        """The options changed: the last map again, with what the card may offer now."""
        if self._last is not None:
            self._apply(self._flagged(self._last))

    def _flagged(self, new: Converted) -> Converted:
        """The map with what the card may offer on this robot: room edits, the AI, the frames for a 3D model."""
        rooms_part = {k: v for k, v in new.rooms_part.items() if k not in ("room_edits", "ai", "views")}
        if self._room_edits:
            rooms_part["room_edits"] = True
        if self._ai_on():
            rooms_part["ai"] = True
        if views := self._views():
            rooms_part["views"] = views
        return replace(new, rooms_part=rooms_part)

    @callback
    def _apply(self, new: Converted) -> None:
        self._frame += 1
        old = self._last
        self._last = new
        self.message = {**new.rooms_part, "frame_id": self._frame, **new.pose_part}
        if old is None or old.rooms_part != new.rooms_part:
            out = self.message
        else:
            out = {"frame_id": self._frame, **{k: new.pose_part[k] for k in POSE_KEYS}}
            out.update(path_update(old.pose_part["path"], new.pose_part["path"]))
        for listener in list(self._listeners):
            listener(out)
