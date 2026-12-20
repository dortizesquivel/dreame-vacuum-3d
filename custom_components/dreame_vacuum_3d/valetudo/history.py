"""The cleaning history of a Valetudo robot, recorded in Home Assistant: Valetudo itself keeps none.

A cleaning starts when the robot starts cleaning and ends when it is docked or idle again. While it lasts, the rooms
it cleans in are noted from the live map; at its end, its path (from the same map), and its time and area from
Valetudo's `CurrentStatisticsCapability` (else the clock's time). The last ones are kept in `.storage`, paths too, so
the card's history, replays and coverage work as with the cloud.
"""

from __future__ import annotations

from collections.abc import Callable
import logging
import time
from typing import Any

from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers.storage import Store

from .client import ValetudoClient, ValetudoError
from .coordinator import ValetudoCoordinator

_LOGGER = logging.getLogger(__name__)

KEEP = 30  # cleanings kept, newest first
MAX_POINTS = 4000  # a stored path's points, at most: a long cleaning's path is thinned to this
STATISTICS = "/robot/capabilities/CurrentStatisticsCapability"
CLEANING = ("cleaning", "moving")  # statuses that start a cleaning
OVER = ("docked", "idle")  # statuses that end it

type MapSource = Callable[[], dict[str, Any] | None]


class ValetudoHistory:
    """The last cleanings, newest first, for the history WebSocket commands; a cleaning's path on request."""

    def __init__(
        self,
        hass: HomeAssistant,
        coordinator: ValetudoCoordinator,
        client: ValetudoClient,
        live_map: MapSource,
        store: Store[dict[str, Any]],
    ) -> None:
        self._hass, self._coordinator, self._client = hass, coordinator, client
        self._map, self._store = live_map, store
        # Newest first: {start (s), duration (min), area (m²), completed, file, rooms, map_id}; file is "local" when
        # the path was kept, as the cloud's history says it has one.
        self.cleanings: list[dict[str, Any]] = []
        self._paths: dict[int, list[dict[str, Any]]] = {}  # by start
        self._now: dict[str, Any] | None = None  # the cleaning under way
        self._listeners: list[Callable[[], None]] = []

    async def async_load(self) -> None:
        stored = await self._store.async_load() or {}
        self.cleanings = [c for c in stored.get("cleanings", []) if isinstance(c, dict) and "start" in c][:KEEP]
        self._paths = {int(k): v for k, v in (stored.get("paths") or {}).items()}

    @callback
    def listen(self, cb: Callable[[], None]) -> CALLBACK_TYPE:
        """Call cb whenever the cleanings change."""
        self._listeners.append(cb)
        return lambda: self._listeners.remove(cb)

    @callback
    def start(self) -> CALLBACK_TYPE:
        """Follow the robot's state; returns the stop function."""
        return self._coordinator.async_add_listener(self._on_state)

    @callback
    def on_map(self, message: dict[str, Any]) -> None:
        """Each live map message, while it cleans: the rooms it was asked to clean, and the room it is in."""
        if self._now is None or self._coordinator.data.status not in CLEANING:
            return
        self._now["active"].update(int(r) for r in message.get("active") or [])
        if message.get("room") is not None:
            self._now["visited"].add(int(message["room"]))

    async def path(self, start: int) -> dict[str, Any] | None:
        """A past cleaning's path, to replay it: {start, map_id, path, rooms}; None if none was kept."""
        cleaning = next((c for c in self.cleanings if c["start"] == start), None)
        if cleaning is None or start not in self._paths:
            return None
        return {"start": start, "map_id": cleaning["map_id"], "path": self._paths[start], "rooms": cleaning["rooms"]}

    @callback
    def _on_state(self) -> None:
        state = self._coordinator.data
        if state is None:
            return
        if self._now is None:
            if state.status in CLEANING:
                message = self._map() or {}
                self._now = {
                    "start": int(time.time()),
                    "map_id": message.get("map_id"),
                    "active": set(),  # from the maps that come while it cleans: the one now may be older
                    "visited": set(),
                    "error": False,
                }
            return
        if state.status == "error" or state.error:
            self._now["error"] = True
        if state.status in OVER:
            now, self._now = self._now, None
            self._hass.async_create_background_task(self._finish(now, state.status), "dreame_vacuum_3d history")

    async def _finish(self, now: dict[str, Any], status: str) -> None:
        message = self._map() or {}
        duration = round((time.time() - now["start"]) / 60)
        area = None
        if "CurrentStatisticsCapability" in self._coordinator.capabilities:
            try:
                for stat in await self._client.get(STATISTICS) or []:
                    if stat.get("type") == "time" and isinstance(stat.get("value"), (int, float)):
                        duration = round(stat["value"] / 60)
                    elif stat.get("type") == "area" and isinstance(stat.get("value"), (int, float)):
                        area = round(stat["value"] / 10000, 1)  # cm² to m²
            except ValetudoError as err:
                _LOGGER.debug("No statistics for the cleaning that just ended: %s", err)
        # The rooms it was asked to clean that it went into; with none asked, those it cleaned in.
        rooms = sorted((now["visited"] & now["active"]) or now["active"] or now["visited"])
        path = _thin(message.get("path") or [])
        if not path and duration < 1:
            return  # a start that came to nothing
        start = now["start"]
        cleaning = {
            "start": start,
            "duration": duration,
            "area": area,
            "completed": status == "docked" and not now["error"],
            "file": "local" if path else None,
            "rooms": rooms,
            "map_id": now["map_id"] if now["map_id"] is not None else message.get("map_id"),
        }
        self.cleanings = [cleaning, *self.cleanings][:KEEP]
        if path:
            self._paths[start] = path
        kept = {c["start"] for c in self.cleanings}
        self._paths = {k: v for k, v in self._paths.items() if k in kept}
        self._store.async_delay_save(
            lambda: {"cleanings": self.cleanings, "paths": {str(k): v for k, v in self._paths.items()}}, 5
        )
        for cb in list(self._listeners):
            cb()


def _thin(strokes: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """The path with at most MAX_POINTS points: every nth point of each stroke, keeping its ends."""
    total = sum(len(s.get("points") or []) for s in strokes)
    step = -(-total // MAX_POINTS) if total > MAX_POINTS else 1
    out = []
    for s in strokes:
        pts = s.get("points") or []
        if not pts:
            continue
        kept = pts[::step]
        if kept[-1] != pts[-1]:
            kept.append(pts[-1])
        out.append({**s, "points": kept})
    return out
