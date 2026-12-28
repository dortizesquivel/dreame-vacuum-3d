"""What the robot leaves half done at its dock: a return it never ends, and a mop wash it doesn't start.

Some robots reach the dock and charge, but go on "returning" with their job pending for up to twenty minutes. Until
the job is closed they neither empty the bin nor wash the mop, and they ignore the wash command without an error. With
the `finish_return` option on, such a return is ended here; the wash button closes a pending job first, always.
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime, timedelta
import logging
import math
import time
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.event import async_track_time_interval

from ..const import CONF_FINISH_RETURN, DOMAIN
from .client import ValetudoClient, ValetudoError
from .coordinator import ValetudoCoordinator, ValetudoState

_LOGGER = logging.getLogger(__name__)

BASIC = "/robot/capabilities/BasicControlCapability"
WASH = "MopDockCleanManualTriggerCapability"
PENDING = "resumable"  # the status flag of a job the robot hasn't closed
WASHING, EMPTYING = "cleaning", "emptying"  # what the dock is doing, in Valetudo's words
MOPPING = ("mop", "vacuum_and_mop")

CHECK = timedelta(seconds=30)
STUCK = 300.0  # s returning before it counts as stuck: a return that goes well takes less than 4 minutes
STEADY = 180.0  # s the battery hasn't gone down for: a robot on its way uses some
NEAR = 500  # mm from the dock on the map
ATTEMPTS = 2  # at closing a job, then it's left alone
CLOSE_WAIT = 15.0  # s for the robot to close its job
HOME_WAIT = 45.0  # s to dock again, if closing the job left it idle
SETTLE = 10.0  # s for the robot to wash by itself once its job is closed
EMPTY_WAIT = 90.0  # s for the dock to empty the bin
WASH_WAIT = 20.0  # s for the dock to start washing: it takes about 6

type MapSource = Callable[[], dict[str, Any] | None]


@dataclass
class _Return:
    """The return to the dock under way."""

    since: float
    battery: int | None
    lowest: int | None
    dropped: float  # when the battery last went down
    mopping: bool


class ValetudoDock:
    """Ends the returns the robot leaves open, and washes the mop."""

    def __init__(
        self,
        hass: HomeAssistant,
        entry: ConfigEntry,
        coordinator: ValetudoCoordinator,
        client: ValetudoClient,
        live_map: MapSource,
    ) -> None:
        self._hass, self._entry = hass, entry
        self._coordinator, self._client, self._map = coordinator, client, live_map
        self._lock = asyncio.Lock()  # one conversation with the robot at a time
        self._return: _Return | None = None
        self._acted = False  # this job's return was already seen to

    @callback
    def start(self) -> CALLBACK_TYPE:
        """Follow the robot's returns; returns the stop function."""
        unsubs = [
            self._coordinator.async_add_listener(self._on_state),
            async_track_time_interval(self._hass, self._check, CHECK),
        ]
        self._on_state()

        def stop() -> None:
            for unsub in unsubs:
                unsub()

        return stop

    @callback
    def _on_state(self) -> None:
        state, now = self._coordinator.data, time.monotonic()
        if state.status in ("cleaning", "moving") or _closed(state):
            self._acted = False
        if state.status != "returning":
            self._return = None
            return
        if self._return is None or state.dock in (WASHING, EMPTYING):  # the dock at work isn't a stuck robot
            mopping = state.presets.get("operation_mode") in MOPPING and state.attachments.get("mop", True)
            self._return = _Return(now, state.battery, state.battery, now, mopping)
            return
        r = self._return
        if state.battery is None:
            return
        if r.battery is not None and state.battery < r.battery:
            r.dropped = now
        r.battery = state.battery
        r.lowest = state.battery if r.lowest is None else min(r.lowest, state.battery)

    def _at_dock(self) -> bool:
        """Whether the robot is on its dock, though it may still say it is returning."""
        state, r = self._coordinator.data, self._return
        if state.status == "docked" or state.battery_flag == "charging":
            return True
        if r is None or r.battery is None or r.lowest is None:
            return False
        if r.battery > r.lowest:  # it has gained charge since it set off
            return True
        return time.monotonic() - r.dropped >= STEADY and self._near_dock()

    def _near_dock(self) -> bool:
        message = self._map() or {}
        robot, dock = message.get("robot"), message.get("dock")
        if not robot or not dock:
            return False
        return math.dist(robot[:2], dock[:2]) <= NEAR

    def _stuck(self) -> bool:
        r = self._return
        return r is not None and time.monotonic() - r.since >= STUCK and self._at_dock()

    @callback
    def _check(self, _now: datetime | None = None) -> None:
        if not self._entry.options.get(CONF_FINISH_RETURN, False) or self._acted or self._lock.locked():
            return
        if self._return is not None and self._stuck():
            self._acted = True
            self._entry.async_create_background_task(
                self._hass, self._finish(self._return.mopping), f"{DOMAIN} valetudo return"
            )

    async def _finish(self, mopping: bool) -> None:
        """Close the job of a robot stuck returning at its dock, then wash the mop if it was mopping."""
        _LOGGER.info("The robot is at its dock but still returning: closing its job")
        try:
            async with self._lock:
                for _ in range(ATTEMPTS):
                    if await self._close():
                        break
                else:
                    _LOGGER.warning("The robot is at its dock but doesn't close its job")
                    return
            if mopping and WASH in self._coordinator.capabilities:
                # It may empty the bin or wash by itself now.
                if await self._until(lambda s: s.dock == WASHING, SETTLE):
                    return
                await self._until(lambda s: s.dock != EMPTYING, EMPTY_WAIT)
                if _closed(self._coordinator.data):  # nobody sent it to clean meanwhile
                    await self.wash()
        except (ValetudoError, HomeAssistantError) as err:
            _LOGGER.warning("Couldn't end the robot's return to its dock: %s", err)

    async def wash(self) -> None:
        """Wash the mop, closing first the job a robot at its dock has pending; an error if the dock doesn't start."""
        async with self._lock:
            state = self._coordinator.data
            if state.dock == WASHING:
                return
            if state.flag == PENDING and self._at_dock():
                await self._close()
            await self._client.put(f"/robot/capabilities/{WASH}", {"action": "start"})
            if state.dock is None:  # a dock that doesn't say what it does
                await self._coordinator.async_request_refresh()
            elif not await self._until(lambda s: s.dock == WASHING, WASH_WAIT):
                raise HomeAssistantError(translation_domain=DOMAIN, translation_key="wash_not_started")

    async def _close(self) -> bool:
        """End the robot's job, and dock it again if that left it idle; whether it's docked with nothing pending."""
        await self._client.put(BASIC, {"action": "stop"})
        if await self._until(_closed, CLOSE_WAIT):
            return True
        if self._coordinator.data.status == "docked":
            return False
        await self._client.put(BASIC, {"action": "home"})
        return await self._until(_closed, HOME_WAIT)

    async def _until(self, check: Callable[[ValetudoState], bool], seconds: float) -> bool:
        """Wait for the robot's state to pass a check; whether it did."""
        if check(self._coordinator.data):
            return True
        passed = asyncio.Event()

        @callback
        def look() -> None:
            if check(self._coordinator.data):
                passed.set()

        unsub = self._coordinator.async_add_listener(look)
        try:
            await asyncio.wait_for(passed.wait(), seconds)
        except TimeoutError:
            await self._coordinator.async_refresh()  # the state's stream may be down: ask
            return check(self._coordinator.data)
        finally:
            unsub()
        return True


def _closed(state: ValetudoState) -> bool:
    return state.status == "docked" and state.flag != PENDING
