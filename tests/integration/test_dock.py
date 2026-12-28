"""A Valetudo robot that doesn't finish at its dock: ending its open return, and washing its mop."""

from __future__ import annotations

from datetime import timedelta
from types import SimpleNamespace
from typing import Any

from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import CONF_HOST, CONF_PASSWORD, CONF_USERNAME
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_fire_time_changed
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker, AiohttpClientMockResponse

from custom_components.dreame_vacuum_3d.const import BACKEND_VALETUDO, CONF_BACKEND, CONF_FINISH_RETURN, DOMAIN
from custom_components.dreame_vacuum_3d.valetudo import (
    coordinator as coordinator_module,
    dock as dock_module,
    live_map as live_map_module,
)
from custom_components.dreame_vacuum_3d.valetudo.coordinator import ValetudoState
from tests.valetudo import fake

CAP = f"{fake.BASE}/robot/capabilities"
WASH = "MopDockCleanManualTriggerCapability"
BUTTON = {"entity_id": "button.dreame_x10_wash_mop"}
AWAY = {"robot": [3000, 0, 0], "dock": [0, 0, 0]}
AT_DOCK = {"robot": [120, 90, 0], "dock": [0, 0, 0]}


class Robot:
    """The made-up robot: its state, what it was told, and what it does then."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self.now = 1000.0  # the clock the dock module reads
        self.state: dict[str, Any] = {"status": "docked", "dock": "idle", "battery_flag": "none", "level": 50}
        self.told: list[str] = []
        self.on: dict[str, dict[str, Any]] = {}  # what each command changes in its state
        self.map: dict[str, Any] | None = None  # where the live map has it
        self.entry: MockConfigEntry | None = None

    def attributes(self) -> list[dict[str, Any]]:
        return fake.attributes(**{k: v for k, v in self.state.items() if v is not None})

    async def answer(self, method: str, url: Any, data: Any) -> AiohttpClientMockResponse:
        if method.lower() == "get":
            return AiohttpClientMockResponse(method, url, json=self.attributes())
        name = "wash" if str(url).endswith(WASH) else data["action"]
        self.told.append(name)
        if name in self.on:
            self.become(**self.on[name])
        return AiohttpClientMockResponse(method, url, text="OK")

    def become(self, **changes: Any) -> None:
        """A new state, as Valetudo's stream tells it."""
        self.state.update(changes)
        self.entry.runtime_data.coordinator.async_set_updated_data(ValetudoState.from_attributes(self.attributes()))

    async def later(self, seconds: float, **changes: Any) -> None:
        """Time goes by, the state changes, and the dock is looked at."""
        self.now += seconds
        self.become(**changes)
        async_fire_time_changed(self.hass, dt_util.utcnow() + timedelta(seconds=self.now))
        await self.hass.async_block_till_done(wait_background_tasks=False)
        for task in list(self.entry._background_tasks):
            if "valetudo return" in task.get_name():
                await task


@pytest.fixture
async def robot(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, monkeypatch):
    """A robot whose dock washes mops, with the option on, and waits that take no time."""
    monkeypatch.setattr(live_map_module, "RECONNECT", 3600)
    monkeypatch.setattr(coordinator_module, "RECONNECT", 3600)
    monkeypatch.setattr(fake, "CAPABILITIES", [*fake.CAPABILITIES, WASH])
    for wait in ("CLOSE_WAIT", "HOME_WAIT", "SETTLE", "EMPTY_WAIT", "WASH_WAIT"):
        monkeypatch.setattr(dock_module, wait, 0.02)
    it = Robot(hass)
    monkeypatch.setattr(dock_module, "time", SimpleNamespace(monotonic=lambda: it.now))
    aioclient_mock.get(f"{fake.BASE}/robot/state/attributes", side_effect=it.answer)
    aioclient_mock.put(f"{CAP}/BasicControlCapability", side_effect=it.answer)
    aioclient_mock.put(f"{CAP}/{WASH}", side_effect=it.answer)
    fake.mock_robot(aioclient_mock)
    it.entry = MockConfigEntry(
        domain=DOMAIN,
        unique_id=fake.SYSTEM_ID,
        title="Dreame X10+",
        data={CONF_BACKEND: BACKEND_VALETUDO, CONF_HOST: fake.HOST, CONF_USERNAME: "", CONF_PASSWORD: ""},
        options={CONF_FINISH_RETURN: True},
    )
    it.entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(it.entry.entry_id)
    await hass.async_block_till_done()
    monkeypatch.setattr(it.entry.runtime_data.dock, "_map", lambda: it.map)
    yield it
    if it.entry.state is ConfigEntryState.LOADED:
        await hass.config_entries.async_unload(it.entry.entry_id)
    await hass.async_block_till_done()


STUCK = {"status": "returning", "flag": "resumable"}
CLOSED = {"status": "docked", "flag": "none"}


async def test_ends_a_return_left_open(robot: Robot) -> None:
    robot.on["stop"] = CLOSED
    await robot.later(0, status="cleaning")
    await robot.later(60, **STUCK, level=50)
    await robot.later(120, level=48)
    await robot.later(100, level=49)  # charging, but not long enough yet
    assert robot.told == []
    await robot.later(90)
    assert robot.told == ["stop"]  # it was vacuuming: no wash
    await robot.later(600)
    assert robot.told == ["stop"]


async def test_washes_the_mop_after_mopping(robot: Robot) -> None:
    robot.on = {"stop": CLOSED, "wash": {"dock": "cleaning"}}
    await robot.later(0, **STUCK, mode="mop", battery_flag="charging")
    await robot.later(301)
    assert robot.told == ["stop", "wash"]


async def test_leaves_the_wash_to_a_robot_that_does_it(robot: Robot) -> None:
    robot.on["stop"] = {**CLOSED, "dock": "cleaning"}
    await robot.later(0, **STUCK, mode="mop", battery_flag="charging")
    await robot.later(301)
    assert robot.told == ["stop"]


async def test_leaves_alone_a_return_that_goes_well(robot: Robot) -> None:
    # Off: nothing, however long it takes.
    robot.hass.config_entries.async_update_entry(robot.entry, options={CONF_FINISH_RETURN: False})
    await robot.later(0, **STUCK, battery_flag="charging")
    await robot.later(900)
    assert robot.told == []
    robot.hass.config_entries.async_update_entry(robot.entry, options={CONF_FINISH_RETURN: True})

    # On its way: the battery goes down, or stays but the map has it far from the dock, or nothing says where it is.
    await robot.later(0, **CLOSED, battery_flag="none")
    robot.map = AT_DOCK
    await robot.later(0, **STUCK, level=50)
    for level in (49, 48, 47, 46):
        await robot.later(100, level=level)
    robot.map = AWAY
    await robot.later(400)
    robot.map = None
    await robot.later(10)
    await robot.later(10, level="?")
    assert robot.told == []

    # The dock at work (the bin, the mop between rooms) starts the count again.
    await robot.later(0, dock="emptying", battery_flag="charging")
    await robot.later(299, dock="idle")
    assert robot.told == []


async def test_a_full_battery_and_the_map_say_it_is_at_the_dock(robot: Robot) -> None:
    robot.on["stop"] = CLOSED
    robot.map = AT_DOCK
    await robot.later(0, **STUCK, level=100)
    await robot.later(301)
    assert robot.told == ["stop"]


async def test_docks_again_a_robot_the_stop_left_idle(robot: Robot) -> None:
    robot.on = {"stop": {"status": "idle", "flag": "none"}, "home": CLOSED}
    await robot.later(0, **STUCK, battery_flag="charging")
    await robot.later(301)
    assert robot.told == ["stop", "home"]


async def test_gives_up_on_a_job_that_stays_open(robot: Robot, caplog: pytest.LogCaptureFixture) -> None:
    await robot.later(0, **STUCK, mode="mop", battery_flag="charging")
    await robot.later(301)
    assert robot.told == ["stop", "home"] * 2
    assert "doesn't close its job" in caplog.text
    await robot.later(900)
    assert len(robot.told) == 4
    # The next cleaning's return is seen to again.
    robot.on["stop"] = CLOSED
    await robot.later(0, status="cleaning", mode="vacuum")
    await robot.later(0, **STUCK)
    await robot.later(301)
    assert len(robot.told) == 5


async def test_a_wash_that_fails_after_the_return_is_logged(robot: Robot, caplog: pytest.LogCaptureFixture) -> None:
    robot.on["stop"] = CLOSED
    await robot.later(0, **STUCK, mode="vacuum_and_mop", battery_flag="charging")
    await robot.later(301)
    assert robot.told == ["stop", "wash"]
    assert "Couldn't end the robot's return" in caplog.text


async def _press(robot: Robot) -> None:
    await robot.hass.services.async_call("button", "press", BUTTON, blocking=True)


async def test_wash_button(robot: Robot) -> None:
    # Nothing pending: it just washes.
    robot.on = {"stop": {"flag": "none"}, "wash": {"dock": "cleaning"}}
    await _press(robot)
    assert robot.told == ["wash"]
    # Already washing: nothing more to ask for.
    await _press(robot)
    assert robot.told == ["wash"]
    # A job pending at the dock is closed first, with the option off too.
    robot.hass.config_entries.async_update_entry(robot.entry, options={})
    robot.told.clear()
    robot.become(dock="idle", flag="resumable")
    await _press(robot)
    assert robot.told == ["stop", "wash"]


async def test_wash_button_says_when_the_dock_does_not_start(robot: Robot) -> None:
    robot.become(flag="resumable")
    with pytest.raises(HomeAssistantError, match="didn't start washing"):
        await _press(robot)
    assert robot.told == ["stop", "wash"]  # docked all along: not sent home

    # Paused half way through a room, its job is left for later.
    robot.told.clear()
    robot.become(status="paused")
    with pytest.raises(HomeAssistantError, match="didn't start washing"):
        await _press(robot)
    assert robot.told == ["wash"]

    # A dock that doesn't tell what it does can't be checked.
    robot.told.clear()
    robot.become(**CLOSED, dock=None)
    await _press(robot)
    assert robot.told == ["wash"]
