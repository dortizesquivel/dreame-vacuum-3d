"""A robot reached through Valetudo: setup, entities, commands, the map, the camera and the config flow."""

from __future__ import annotations

import asyncio
import hashlib
from http import HTTPStatus
from ipaddress import ip_address
import json
from pathlib import Path
from types import SimpleNamespace
from typing import Any
from unittest.mock import patch

from aiohttp import ClientError
from homeassistant import config_entries
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import CONF_HOST, CONF_PASSWORD, CONF_USERNAME
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.service_info.zeroconf import ZeroconfServiceInfo
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry, flush_store
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker
import voluptuous as vol

from custom_components.dreame_vacuum_3d.const import BACKEND_VALETUDO, CONF_AI_NOTIFY, CONF_BACKEND, CONF_CAMERA, DOMAIN
from custom_components.dreame_vacuum_3d.diagnostics import async_get_config_entry_diagnostics
from custom_components.dreame_vacuum_3d.valetudo import (
    client as client_module,
    coordinator as coordinator_module,
    history as history_module,
    live_map as live_map_module,
    voice as voice_module,
)
from custom_components.dreame_vacuum_3d.valetudo.client import ValetudoClient, ValetudoError, parse_sse
from custom_components.dreame_vacuum_3d.valetudo.coordinator import ValetudoState
from tests.valetudo.fake import BASE, HOST, RESTRICTIONS, SYSTEM_ID, attributes, mock_robot, sse, vmap

CAP = f"{BASE}/robot/capabilities"
DATA = {CONF_BACKEND: BACKEND_VALETUDO, CONF_HOST: HOST, CONF_USERNAME: "", CONF_PASSWORD: ""}


@pytest.fixture(autouse=True)
def no_reconnect_wait(monkeypatch):
    """Streams that end in tests would otherwise wait 10 s to reconnect."""
    monkeypatch.setattr(live_map_module, "RECONNECT", 3600)
    monkeypatch.setattr(coordinator_module, "RECONNECT", 3600)


@pytest.fixture(autouse=True)
async def unload_after(hass: HomeAssistant):
    """Unload what a test left loaded, so its streams stop before the test's end checks for lingering tasks."""
    yield
    for entry in hass.config_entries.async_entries(DOMAIN):
        if entry.state is ConfigEntryState.LOADED:
            await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()


async def _setup(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, *, camera: bool = False, **kwargs: Any
) -> MockConfigEntry:
    mock_robot(aioclient_mock, **kwargs)
    entry = MockConfigEntry(
        domain=DOMAIN, unique_id=SYSTEM_ID, title="Dreame X10+", data=DATA, options={CONF_CAMERA: camera}
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def _until(check: Any) -> None:
    """Wait (up to a second) for what a background task does, such as reading the map: setup doesn't wait for it."""
    for _ in range(100):
        if check():
            return
        await asyncio.sleep(0.01)
    assert check()


def _puts(aioclient_mock: AiohttpClientMocker) -> list[tuple[str, Any]]:
    return [
        (str(url).removeprefix(CAP), data)
        for method, url, data, _ in aioclient_mock.mock_calls
        if method.lower() == "put"
    ]


async def test_setup_entities_and_unload(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker) -> None:
    entry = await _setup(hass, aioclient_mock)
    assert entry.state is ConfigEntryState.LOADED

    vacuum = hass.states.get("vacuum.dreame_x10")
    assert vacuum.state == "docked"
    assert vacuum.attributes["fan_speed"] == "standard"
    assert vacuum.attributes["fan_speed_list"] == ["quiet", "standard", "strong", "turbo"]
    assert vacuum.attributes["status"] == "charging"
    assert hass.states.get("sensor.dreame_x10_state").state == "charging"
    assert hass.states.get("sensor.dreame_x10_error").state == "no_error"
    assert hass.states.get("select.dreame_x10_cleaning_mode").state == "sweeping"
    assert hass.states.get("select.dreame_x10_cleaning_mode").attributes["options"] == [
        "mopping",
        "sweeping",
        "sweeping_and_mopping",
    ]
    assert hass.states.get("select.dreame_x10_suction_level").state == "standard"
    assert hass.states.get("select.dreame_x10_water_volume").state == "low"
    assert hass.states.get("binary_sensor.dreame_x10_mop_attached").state == "on"
    assert hass.states.get("button.dreame_x10_empty_dust_bag") is not None
    # The robot has no mop dock triggers, so no wash or dry buttons.
    assert not [s for s in hass.states.async_entity_ids("button") if "wash" in s or "dry" in s]

    assert await hass.config_entries.async_unload(entry.entry_id)
    assert entry.state is ConfigEntryState.NOT_LOADED


@pytest.mark.parametrize(
    ("state", "expected"),
    [
        (attributes("cleaning"), "sweeping"),
        (attributes("cleaning", mode="mop"), "mopping"),
        (attributes("moving", mode="vacuum_and_mop"), "sweeping_and_mopping"),
        (attributes("docked", battery_flag="none"), "charging_completed"),
        (attributes("docked", dock="emptying"), "auto_emptying"),
        (attributes("docked", dock="cleaning"), "washing"),
        (attributes("docked", dock="drying"), "drying"),
        (attributes("returning"), "returning"),
        (attributes("paused"), "paused"),
        (attributes("idle"), "idle"),
        (attributes("manual_control"), "sweeping"),
        (attributes("error", error="Wheel stuck"), "error"),
    ],
)
async def test_states(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, state: list[dict[str, Any]], expected: str
) -> None:
    await _setup(hass, aioclient_mock, state=state)
    assert hass.states.get("sensor.dreame_x10_state").state == expected
    error = hass.states.get("sensor.dreame_x10_error").state
    assert error == ("Wheel stuck" if expected == "error" else "no_error")


async def test_commands(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker) -> None:
    await _setup(hass, aioclient_mock)
    for cap in (
        "MapSegmentationCapability",
        "ZoneCleaningCapability",
        "LocateCapability",
        "FanSpeedControlCapability/preset",
        "WaterUsageControlCapability/preset",
        "OperationModeControlCapability/preset",
        "AutoEmptyDockManualTriggerCapability",
        "MapSegmentRenameCapability",
    ):
        aioclient_mock.put(f"{CAP}/{cap}", text="OK")
    vac = {"entity_id": "vacuum.dreame_x10"}

    for service in ("start", "pause", "stop", "return_to_base", "locate"):
        await hass.services.async_call("vacuum", service, vac, blocking=True)
    await hass.services.async_call("vacuum", "set_fan_speed", {**vac, "fan_speed": "turbo"}, blocking=True)
    await hass.services.async_call(
        DOMAIN,
        "vacuum_clean_segment",
        {**vac, "segments": [2, 1], "repeats": 9, "suction_level": 0, "water_volume": 3},
        blocking=True,
    )
    await hass.services.async_call(DOMAIN, "vacuum_clean_segment", {**vac, "segments": 1}, blocking=True)
    await hass.services.async_call(
        DOMAIN, "vacuum_clean_zone", {**vac, "zone": [-27768, 27472, -27268, 27772]}, blocking=True
    )
    await hass.services.async_call(
        DOMAIN, "vacuum_clean_spot", {**vac, "points": [[-27268, 27572]], "repeats": 2}, blocking=True
    )
    await hass.services.async_call(
        DOMAIN, "vacuum_rename_segment", {**vac, "segment_id": 2, "segment_name": "Hall"}, blocking=True
    )
    await hass.services.async_call(
        "select", "select_option", {"entity_id": "select.dreame_x10_cleaning_mode", "option": "mopping"}, blocking=True
    )
    await hass.services.async_call(
        "select", "select_option", {"entity_id": "select.dreame_x10_water_volume", "option": "high"}, blocking=True
    )
    await hass.services.async_call("button", "press", {"entity_id": "button.dreame_x10_empty_dust_bag"}, blocking=True)

    zone = {
        "points": {
            "pA": {"x": 500, "y": 500},
            "pB": {"x": 550, "y": 500},
            "pC": {"x": 550, "y": 530},
            "pD": {"x": 500, "y": 530},
        }
    }
    assert _puts(aioclient_mock) == [
        ("/BasicControlCapability", {"action": "start"}),
        ("/BasicControlCapability", {"action": "pause"}),
        ("/BasicControlCapability", {"action": "stop"}),
        ("/BasicControlCapability", {"action": "home"}),
        ("/LocateCapability", {"action": "locate"}),
        ("/FanSpeedControlCapability/preset", {"name": "max"}),
        ("/FanSpeedControlCapability/preset", {"name": "low"}),
        ("/WaterUsageControlCapability/preset", {"name": "high"}),
        (
            "/MapSegmentationCapability",
            {"action": "start_segment_action", "segment_ids": ["2", "1"], "iterations": 4, "customOrder": True},
        ),
        (
            "/MapSegmentationCapability",
            {"action": "start_segment_action", "segment_ids": ["1"], "iterations": 1, "customOrder": True},
        ),
        ("/ZoneCleaningCapability", {"action": "clean", "zones": [zone], "iterations": 1}),
        (
            "/ZoneCleaningCapability",
            {
                "action": "clean",
                "zones": [
                    {
                        "points": {
                            "pA": {"x": 475, "y": 445},
                            "pB": {"x": 625, "y": 445},
                            "pC": {"x": 625, "y": 595},
                            "pD": {"x": 475, "y": 595},
                        }
                    }
                ],
                "iterations": 2,
            },
        ),
        ("/MapSegmentRenameCapability", {"action": "rename_segment", "segment_id": "2", "name": "Hall"}),
        ("/OperationModeControlCapability/preset", {"name": "mop"}),
        ("/WaterUsageControlCapability/preset", {"name": "high"}),
        ("/AutoEmptyDockManualTriggerCapability", {"action": "trigger"}),
    ]


async def test_unsupported_and_failing_commands(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker) -> None:
    await _setup(hass, aioclient_mock)
    vac = {"entity_id": "vacuum.dreame_x10"}
    with pytest.raises(HomeAssistantError, match="go to a point"):
        await hass.services.async_call(DOMAIN, "vacuum_goto", {**vac, "x": 0, "y": 0}, blocking=True)
    with pytest.raises(HomeAssistantError, match="mapping pass"):
        await hass.services.async_call(DOMAIN, "vacuum_start_mapping", vac, blocking=True)
    with pytest.raises(HomeAssistantError, match="mapping pass"):
        await hass.services.async_call(DOMAIN, "vacuum_start_fast_mapping", vac, blocking=True)
    for service, data in (
        ("vacuum_remote_control_move_step", {"rotation": 0, "velocity": 0}),
        ("vacuum_select_map", {"map_id": 1}),
        ("vacuum_request_map", {}),
        ("vacuum_set_cleaning_sequence", {"cleaning_sequence": [1]}),
        ("vacuum_set_custom_cleaning", {"segment_id": [1], "suction_level": [0], "water_volume": [1], "repeats": [1]}),
    ):
        with pytest.raises(HomeAssistantError, match="Valetudo on this robot"):
            await hass.services.async_call(DOMAIN, service, {**vac, **data}, blocking=True)

    aioclient_mock.clear_requests()
    aioclient_mock.put(f"{CAP}/BasicControlCapability", status=HTTPStatus.BAD_REQUEST, json={"message": "Busy"})
    with pytest.raises(HomeAssistantError, match="Busy"):
        await hass.services.async_call("vacuum", "start", vac, blocking=True)


async def test_merge_and_split_rooms(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker) -> None:
    entry = await _setup(hass, aioclient_mock)
    aioclient_mock.put(f"{CAP}/MapSegmentEditCapability", text="OK")
    vac = {"entity_id": "vacuum.dreame_x10"}
    aioclient_mock.mock_calls.clear()
    await hass.services.async_call(DOMAIN, "vacuum_merge_segments", {**vac, "segments": [3, "4"]}, blocking=True)
    # The line in the map's mm, to Valetudo's cm: x = (mm + 32768) / 10, y = 6554 - (mm + 32768) / 10.
    await hass.services.async_call(
        DOMAIN, "vacuum_split_segments", {**vac, "segment": 3, "line": [-27768, 27772, -27768, 27272]}, blocking=True
    )
    assert _puts(aioclient_mock) == [
        ("/MapSegmentEditCapability", {"action": "join_segments", "segment_a_id": "3", "segment_b_id": "4"}),
        (
            "/MapSegmentEditCapability",
            {"action": "split_segment", "segment_id": "3", "pA": {"x": 500, "y": 500}, "pB": {"x": 500, "y": 550}},
        ),
    ]
    with pytest.raises(vol.Invalid):
        await hass.services.async_call(DOMAIN, "vacuum_merge_segments", {**vac, "segments": [3]}, blocking=True)

    # A robot that can't edit its rooms says so.
    entry.runtime_data.coordinator.capabilities.discard("MapSegmentEditCapability")
    for service, data in (
        ("vacuum_merge_segments", {"segments": [3, 4]}),
        ("vacuum_split_segments", {"segment": 3, "line": [0, 0, 1, 1]}),
    ):
        with pytest.raises(HomeAssistantError):
            await hass.services.async_call(DOMAIN, service, {**vac, **data}, blocking=True)


async def test_set_restricted_zone(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker) -> None:
    entry = await _setup(hass, aioclient_mock)
    aioclient_mock.put(f"{CAP}/CombinedVirtualRestrictionsCapability", text="OK")
    vac = {"entity_id": "vacuum.dreame_x10"}
    wall, zone, mop = RESTRICTIONS["virtualWalls"][0], *RESTRICTIONS["restrictedZones"]
    # In the map's mm: x = cm·10 - 32768, y = 32772 - cm·10.
    mm_wall = [-26768, 27772, -26768, 27272]
    mm_zone, mm_mop = [-27768, 27772, -27568, 27672], [-27568, 27772, -27368, 27672]

    # All three given: they replace everything, nothing is read first.
    aioclient_mock.mock_calls.clear()
    await hass.services.async_call(
        DOMAIN,
        "vacuum_set_restricted_zone",
        {**vac, "walls": [mm_wall], "zones": [mm_zone], "no_mops": [mm_mop]},
        blocking=True,
    )
    assert [c[0] for c in aioclient_mock.mock_calls] == ["PUT"]
    assert _puts(aioclient_mock) == [
        (
            "/CombinedVirtualRestrictionsCapability",
            {"virtualWalls": [wall], "restrictedZones": [{**zone}, {**mop}]},
        )
    ]

    # Only the walls cleared: the robot's zones stay as they are.
    aioclient_mock.mock_calls.clear()
    await hass.services.async_call(DOMAIN, "vacuum_set_restricted_zone", {**vac, "walls": []}, blocking=True)
    assert _puts(aioclient_mock) == [
        ("/CombinedVirtualRestrictionsCapability", {"virtualWalls": [], "restrictedZones": [zone, mop]})
    ]

    # Only no-go zones: the walls and the no-mop zone stay, the old no-go zone goes.
    aioclient_mock.mock_calls.clear()
    await hass.services.async_call(DOMAIN, "vacuum_set_restricted_zone", {**vac, "zones": [mm_mop]}, blocking=True)
    assert _puts(aioclient_mock) == [
        (
            "/CombinedVirtualRestrictionsCapability",
            {"virtualWalls": [wall], "restrictedZones": [mop, {**mop, "type": "regular"}]},
        )
    ]

    with pytest.raises(vol.Invalid):
        await hass.services.async_call(
            DOMAIN, "vacuum_set_restricted_zone", {**vac, "zones": [[1, 2, 3]]}, blocking=True
        )

    entry.runtime_data.coordinator.capabilities.discard("CombinedVirtualRestrictionsCapability")
    with pytest.raises(HomeAssistantError, match="no-go zones"):
        await hass.services.async_call(DOMAIN, "vacuum_set_restricted_zone", {**vac, "zones": []}, blocking=True)


async def test_unsupported_stubs_raise(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker) -> None:
    entry = await _setup(hass, aioclient_mock)
    vacuum = hass.data["vacuum"].get_entity("vacuum.dreame_x10")
    for name in (
        "async_reset_consumable",
        "async_rename_map",
        "async_delete_map",
        "async_backup_map",
        "async_restore_map",
        "async_set_obstacle_ignore",
        "async_dock_action",
    ):
        with pytest.raises(HomeAssistantError):
            await getattr(vacuum, name)()
    # No zone cleaning on this robot: zones and spots are refused.
    entry.runtime_data.coordinator.capabilities.discard("ZoneCleaningCapability")
    with pytest.raises(HomeAssistantError, match="zone cleaning"):
        await vacuum.async_clean_zone([0, 0, 1, 1])


async def test_map_over_websocket(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, hass_ws_client) -> None:
    entry = await _setup(hass, aioclient_mock)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/map/subscribe", "entity_id": "vacuum.dreame_x10"})
    assert (await client.receive_json())["success"]
    first = (await client.receive_json())["event"]
    assert first["rooms"]["1"]["name"] == "Kitchen"
    assert first["dock"] and first["robot"] and first["frame_id"] == 1
    assert first["room_edits"] is True  # the card offers merging and splitting rooms

    live_map = entry.runtime_data.map
    await live_map.update(vmap(path=[550, 520, 560, 520, 570, 520]))
    pose = (await client.receive_json())["event"]
    assert "cells" not in pose
    assert pose["path_tail"] == [{"mode": "vacuum", "points": [[-27068, 27572]], "joins": True}]

    await live_map.update(vmap(kitchen="Cuisine"))
    renamed = (await client.receive_json())["event"]
    assert renamed["rooms"]["1"]["name"] == "Cuisine"
    assert live_map.rooms["1"]["name"] == "Cuisine"

    await live_map.update({"not": "a map"})  # skipped

    await client.send_json_auto_id({"type": f"{DOMAIN}/history", "entity_id": "vacuum.dreame_x10"})
    assert (await client.receive_json())["result"] == {"cleanings": []}
    await client.send_json_auto_id({"type": f"{DOMAIN}/history/path", "entity_id": "vacuum.dreame_x10", "start": 1})
    assert (await client.receive_json())["error"]["code"] == "not_found"


async def test_history_records_cleanings(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, hass_ws_client, hass_storage, monkeypatch
) -> None:
    entry = await _setup(hass, aioclient_mock)
    coordinator, live_map, history = (
        entry.runtime_data.coordinator,
        entry.runtime_data.map,
        entry.runtime_data.history,
    )
    await _until(lambda: live_map.message)  # the first map, read in the background, mustn't land after the test's
    changes: list[int] = []
    history.listen(lambda: changes.append(len(history.cleanings)))

    async def robot(status: str, **extra: Any) -> None:
        coordinator.async_set_updated_data(ValetudoState.from_attributes(attributes(status, **extra)))
        await hass.async_block_till_done()

    # Room 2 cleaned: the robot (in room 1, on its way) is asked for room 2.
    await robot("cleaning")
    await live_map.update(vmap(active=True, path=[550, 520, 560, 520, 570, 520]))
    await robot("returning")
    await robot("docked")
    [first] = history.cleanings
    assert first == {
        "start": first["start"],
        "duration": 25,
        "area": 25.0,
        "completed": True,
        "file": "local",
        "rooms": [2],
        "map_id": 7,
    }
    assert changes == [1]

    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/history", "entity_id": "vacuum.dreame_x10"})
    [listed] = (await client.receive_json())["result"]["cleanings"]
    assert listed["has_map"] is True and listed["rooms"] == [2]
    await client.send_json_auto_id(
        {"type": f"{DOMAIN}/history/path", "entity_id": "vacuum.dreame_x10", "start": first["start"]}
    )
    replay = (await client.receive_json())["result"]
    assert replay["map_id"] == 7 and replay["rooms"] == [2]
    assert replay["path"] == [{"mode": "vacuum", "points": [[-27268, 27572], [-27168, 27572], [-27068, 27572]]}]

    # A whole-house cleaning cut short by an error, on a robot without statistics: the clock's time, no area.
    coordinator.capabilities.discard("CurrentStatisticsCapability")
    monkeypatch.setattr(history_module, "KEEP", 1)
    later = first["start"] + 120
    monkeypatch.setattr(history_module, "time", SimpleNamespace(time=lambda: later))
    await robot("cleaning")
    await live_map.update(vmap())
    await robot("error", error="Wheel stuck")
    await robot("idle")
    [second] = history.cleanings
    assert second["start"] == later
    assert (second["duration"], second["area"], second["completed"], second["rooms"]) == (0, None, False, [1])
    assert await history.path(first["start"]) is None  # gone with its cleaning

    # A start that came to nothing (no path, under a minute) isn't kept; neither is anything while it's docked.
    live_map.message = None
    await robot("cleaning")
    await robot("docked")
    history.on_map({"room": 1})
    assert history.cleanings == [second]

    # Kept in .storage: back after a reload.
    await flush_store(history._store)
    assert hass_storage[f"{DOMAIN}.{entry.entry_id}.history"]["data"]["cleanings"] == [second]
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.runtime_data.history.cleanings == [second]
    assert (await entry.runtime_data.history.path(second["start"]))["path"]


def test_history_thins_long_paths(monkeypatch) -> None:
    monkeypatch.setattr(history_module, "MAX_POINTS", 4)
    strokes = [{"mode": "vacuum", "points": [[i, 0] for i in range(9)]}, {"mode": "mop", "points": []}]
    assert history_module._thin(strokes) == [{"mode": "vacuum", "points": [[0, 0], [3, 0], [6, 0], [8, 0]]}]


async def test_streams_push_state_and_maps(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker) -> None:
    mock_robot(aioclient_mock)
    aioclient_mock.clear_requests()
    mock_robot(aioclient_mock)
    # Replace the empty SSE answers with one event each.
    aioclient_mock._mocks = [m for m in aioclient_mock._mocks if not str(m._url).endswith("/sse")]
    aioclient_mock.get(
        f"{BASE}/robot/state/attributes/sse", content=sse("StateAttributesUpdated", attributes("cleaning"))
    )
    aioclient_mock.get(f"{BASE}/robot/state/map/sse", content=sse("MapUpdated", vmap(kitchen="Galley")))
    entry = MockConfigEntry(domain=DOMAIN, unique_id=SYSTEM_ID, title="Dreame X10+", data=DATA)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert hass.states.get("sensor.dreame_x10_state").state == "sweeping"
    # The stream's state keeps the volume and language the poll read.
    assert hass.states.get("number.dreame_x10_volume").state == "90"
    assert hass.states.get("sensor.dreame_x10_voice_language").state == "en"
    await _until(lambda: entry.runtime_data.map.rooms.get("1", {}).get("name") == "Galley")


async def test_stream_errors_reconnect(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, monkeypatch) -> None:
    monkeypatch.setattr(live_map_module, "RECONNECT", 0)
    monkeypatch.setattr(coordinator_module, "RECONNECT", 0)
    mock_robot(aioclient_mock)
    aioclient_mock._mocks = [m for m in aioclient_mock._mocks if not str(m._url).endswith("/sse")]
    aioclient_mock.get(f"{BASE}/robot/state/attributes/sse", exc=ClientError("gone"))
    aioclient_mock.get(f"{BASE}/robot/state/map/sse", status=HTTPStatus.SERVICE_UNAVAILABLE)
    entry = MockConfigEntry(domain=DOMAIN, unique_id=SYSTEM_ID, title="Dreame X10+", data=DATA)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    for _ in range(5):
        await asyncio.sleep(0)
    sse_calls = [u for _, u, _, _ in aioclient_mock.mock_calls if str(u).endswith("/sse")]
    assert len(sse_calls) > 2
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()


async def test_setup_failures(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker) -> None:
    aioclient_mock.get(f"{BASE}/robot", status=HTTPStatus.UNAUTHORIZED)
    entry = MockConfigEntry(domain=DOMAIN, unique_id=SYSTEM_ID, data=DATA)
    entry.add_to_hass(hass)
    await hass.config_entries.async_setup(entry.entry_id)
    assert entry.state is ConfigEntryState.SETUP_ERROR
    assert any(f["step_id"] == "valetudo_reauth" for f in hass.config_entries.flow.async_progress())

    aioclient_mock.clear_requests()
    aioclient_mock.get(f"{BASE}/robot", exc=ClientError())
    other = MockConfigEntry(domain=DOMAIN, unique_id="other", data=DATA)
    other.add_to_hass(hass)
    await hass.config_entries.async_setup(other.entry_id)
    assert other.state is ConfigEntryState.SETUP_RETRY


async def test_poll_errors(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker) -> None:
    entry = await _setup(hass, aioclient_mock)
    coordinator = entry.runtime_data.coordinator
    aioclient_mock.clear_requests()
    aioclient_mock.get(f"{BASE}/robot/state/attributes", status=HTTPStatus.INTERNAL_SERVER_ERROR, text="boom")
    await coordinator.async_refresh()
    assert not coordinator.last_update_success
    aioclient_mock.clear_requests()
    aioclient_mock.get(f"{BASE}/robot/state/attributes", status=HTTPStatus.UNAUTHORIZED)
    await coordinator.async_refresh()
    await hass.async_block_till_done()
    assert any(f["step_id"] == "valetudo_reauth" for f in hass.config_entries.flow.async_progress())


async def test_diagnostics(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker) -> None:
    entry = await _setup(hass, aioclient_mock)
    await _until(lambda: entry.runtime_data.map.rooms)
    diag = await async_get_config_entry_diagnostics(hass, entry)
    assert diag["backend"] == "valetudo"
    assert diag["map"]["rooms"] == 2
    assert "Kitchen" not in json.dumps(diag)
    assert diag["entry"]["data"][CONF_HOST] == "**REDACTED**"
    hass.config_entries.async_update_entry(entry, options={**entry.options, CONF_AI_NOTIFY: ["mobile_app_jane_doe"]})
    diag = await async_get_config_entry_diagnostics(hass, entry)
    assert diag["entry"]["options"][CONF_AI_NOTIFY] == "**REDACTED**"  # it says whose phone


async def test_camera_relay(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, hass_client) -> None:
    entry = await _setup(hass, aioclient_mock, camera=True)
    aioclient_mock.get(f"{CAP}/DuststreamingCapability/stream", content=b"\x47" * 188 * 3)
    client = await hass_client()
    resp = await client.get(f"/api/{DOMAIN}/camera/vacuum.dreame_x10")
    assert resp.status == HTTPStatus.OK
    assert resp.headers["Content-Type"] == "video/MP2T"
    assert await resp.read() == b"\x47" * 188 * 3

    assert (await client.get(f"/api/{DOMAIN}/camera/sensor.dreame_x10_state")).status == HTTPStatus.NOT_FOUND

    aioclient_mock.clear_requests()
    aioclient_mock.get(f"{CAP}/DuststreamingCapability/stream", status=HTTPStatus.FORBIDDEN)
    assert (await client.get(f"/api/{DOMAIN}/camera/vacuum.dreame_x10")).status == HTTPStatus.BAD_GATEWAY
    aioclient_mock.clear_requests()
    aioclient_mock.get(f"{CAP}/DuststreamingCapability/stream", exc=ClientError())
    assert (await client.get(f"/api/{DOMAIN}/camera/vacuum.dreame_x10")).status == HTTPStatus.BAD_GATEWAY

    hass.config_entries.async_update_entry(entry, options={CONF_CAMERA: False})
    assert (await client.get(f"/api/{DOMAIN}/camera/vacuum.dreame_x10")).status == HTTPStatus.FORBIDDEN


async def test_obstacle_photos(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, hass_client) -> None:
    entry = await _setup(hass, aioclient_mock, camera=True)
    img = f"{CAP}/ObstacleImagesCapability/img"
    aioclient_mock.get(f"{img}/0f1e2d3c-aaaa", content=b"\xff\xd8jpeg", headers={"Content-Type": "image/jpeg"})
    aioclient_mock.get(f"{img}/gone", status=HTTPStatus.NOT_FOUND)
    aioclient_mock.get(f"{img}/busy", status=HTTPStatus.INTERNAL_SERVER_ERROR)
    aioclient_mock.get(f"{img}/text", text="no", headers={"Content-Type": "text/plain"})
    aioclient_mock.get(f"{img}/down", exc=ClientError())
    client = await hass_client()
    url = f"/api/{DOMAIN}/obstacle_photo/vacuum.dreame_x10"
    resp = await client.get(f"{url}/0f1e2d3c-aaaa")
    assert resp.status == HTTPStatus.OK
    assert resp.headers["Content-Type"] == "image/jpeg"
    assert resp.headers["Cache-Control"] == "private, max-age=3600"
    assert await resp.read() == b"\xff\xd8jpeg"
    assert (await client.get(f"{url}/gone")).status == HTTPStatus.NOT_FOUND
    assert (await client.get(f"{url}/not_an.id")).status == HTTPStatus.NOT_FOUND  # only ids, nothing else on the robot
    for bad in ("busy", "text", "down"):
        assert (await client.get(f"{url}/{bad}")).status == HTTPStatus.BAD_GATEWAY

    # A robot without them, or with the camera off in its options: none.
    entry.runtime_data.coordinator.capabilities.discard("ObstacleImagesCapability")
    assert (await client.get(f"{url}/0f1e2d3c-aaaa")).status == HTTPStatus.NOT_FOUND
    entry.runtime_data.coordinator.capabilities.add("ObstacleImagesCapability")
    hass.config_entries.async_update_entry(entry, options={CONF_CAMERA: False})
    assert (await client.get(f"{url}/0f1e2d3c-aaaa")).status == HTTPStatus.FORBIDDEN


async def test_camera_needs_login_and_read_access(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, hass_client_no_auth, hass_client, hass_admin_user
) -> None:
    entry = await _setup(hass, aioclient_mock, camera=True)
    anonymous = await hass_client_no_auth()
    assert (await anonymous.get(f"/api/{DOMAIN}/camera/vacuum.dreame_x10")).status == HTTPStatus.UNAUTHORIZED
    photo = f"/api/{DOMAIN}/obstacle_photo/vacuum.dreame_x10/0f1e2d3c-aaaa"
    assert (await anonymous.get(photo)).status == HTTPStatus.UNAUTHORIZED
    hass_admin_user.groups = []
    hass_admin_user.mock_policy({"entities": {"entity_ids": {"sensor.dreame_x10_state": True}}})
    assert entry.state is ConfigEntryState.LOADED
    client = await hass_client()
    assert (await client.get(f"/api/{DOMAIN}/camera/vacuum.dreame_x10")).status == HTTPStatus.FORBIDDEN
    assert (await client.get(photo)).status == HTTPStatus.FORBIDDEN


# The config flow.


async def _menu(hass: HomeAssistant) -> dict[str, Any]:
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    return await hass.config_entries.flow.async_configure(result["flow_id"], {"next_step_id": "valetudo"})


async def test_flow_creates_entry(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker) -> None:
    mock_robot(aioclient_mock)
    result = await _menu(hass)
    assert result["step_id"] == "valetudo"
    with patch("custom_components.dreame_vacuum_3d.async_setup_entry", return_value=True):
        result = await hass.config_entries.flow.async_configure(
            result["flow_id"], {CONF_HOST: f" {HOST} ", CONF_USERNAME: "u", CONF_PASSWORD: "p"}
        )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "Dreame X10+"
    assert result["data"] == {CONF_BACKEND: BACKEND_VALETUDO, CONF_HOST: HOST, CONF_USERNAME: "u", CONF_PASSWORD: "p"}
    assert result["options"] == {CONF_CAMERA: False}
    assert result["result"].unique_id == SYSTEM_ID


@pytest.mark.parametrize(
    ("setup", "error"),
    [
        (lambda m: m.get(f"{BASE}/valetudo", status=HTTPStatus.UNAUTHORIZED), "invalid_auth"),
        (lambda m: m.get(f"{BASE}/valetudo", exc=ClientError()), "valetudo_unreachable"),
        (lambda m: m.get(f"{BASE}/valetudo", text="<html>"), "valetudo_unreachable"),
        (lambda m: m.get(f"{BASE}/valetudo", json={"x": 1}), "not_valetudo"),
        (
            lambda m: (
                m.get(f"{BASE}/valetudo", json={"systemId": "a"}),
                m.get(f"{BASE}/robot", json={"manufacturer": "Roborock"}),
            ),
            "not_dreame",
        ),
    ],
)
async def test_flow_errors(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, setup, error: str) -> None:
    setup(aioclient_mock)
    result = await _menu(hass)
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_HOST: HOST})
    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {"base": error}


async def test_flow_zeroconf(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker) -> None:
    mock_robot(aioclient_mock)
    info = ZeroconfServiceInfo(
        ip_address=ip_address(HOST),
        ip_addresses=[],
        hostname="valetudo-brightcleverfish.local.",
        name="Valetudo BrightCleverFish._valetudo._tcp.local.",
        port=80,
        type="_valetudo._tcp.local.",
        properties={"id": SYSTEM_ID, "model": "X10+", "manufacturer": "Dreame"},
    )
    if True:
        result = await hass.config_entries.flow.async_init(
            DOMAIN, context={"source": config_entries.SOURCE_ZEROCONF}, data=info
        )
        assert result["step_id"] == "valetudo"
        with patch("custom_components.dreame_vacuum_3d.async_setup_entry", return_value=True):
            result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_HOST: HOST})
        assert result["type"] is FlowResultType.CREATE_ENTRY

        # Found again on another port: the entry's address is updated.
        object.__setattr__(info, "port", 8080)
        result = await hass.config_entries.flow.async_init(
            DOMAIN, context={"source": config_entries.SOURCE_ZEROCONF}, data=info
        )
        assert result["reason"] == "already_configured"
        assert hass.config_entries.async_entries(DOMAIN)[0].data[CONF_HOST] == f"{HOST}:8080"

        object.__setattr__(info, "properties", {"manufacturer": "Dreame"})
        result = await hass.config_entries.flow.async_init(
            DOMAIN, context={"source": config_entries.SOURCE_ZEROCONF}, data=info
        )
        assert result["reason"] == "not_dreame"


async def test_flow_reauth_and_reconfigure(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker) -> None:
    mock_robot(aioclient_mock)
    entry = MockConfigEntry(domain=DOMAIN, unique_id=SYSTEM_ID, data=DATA)
    entry.add_to_hass(hass)
    with patch("custom_components.dreame_vacuum_3d.async_setup_entry", return_value=True):
        result = await entry.start_reauth_flow(hass)
        assert result["step_id"] == "valetudo_reauth"
        result = await hass.config_entries.flow.async_configure(
            result["flow_id"], {CONF_USERNAME: "u", CONF_PASSWORD: "new"}
        )
        assert result["reason"] == "reauth_successful"
        await hass.async_block_till_done()
        assert entry.data[CONF_PASSWORD] == "new"

        result = await entry.start_reconfigure_flow(hass)
        assert result["step_id"] == "valetudo"
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_HOST: HOST})
        assert result["reason"] == "reconfigure_successful"
        await hass.async_block_till_done()

        aioclient_mock.clear_requests()
        aioclient_mock.get(f"{BASE}/valetudo", json={"systemId": "SomeoneElse"})
        aioclient_mock.get(f"{BASE}/robot", json={"manufacturer": "Dreame"})
        result = await entry.start_reauth_flow(hass)
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_USERNAME: "u"})
        assert result["errors"] == {"base": "wrong_robot"}
        result = await entry.start_reconfigure_flow(hass)
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_HOST: HOST})
        assert result["reason"] == "wrong_robot"

        aioclient_mock.clear_requests()
        aioclient_mock.get(f"{BASE}/valetudo", status=HTTPStatus.UNAUTHORIZED)
        result = await entry.start_reauth_flow(hass)
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_USERNAME: "u"})
        assert result["errors"] == {"base": "invalid_auth"}


async def test_options_camera(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker) -> None:
    entry = await _setup(hass, aioclient_mock)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert result["step_id"] == "valetudo"
    result = await hass.config_entries.options.async_configure(result["flow_id"], {CONF_CAMERA: True})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    # The AI stays off (no AI task); its other options take their defaults.
    assert entry.options == {
        CONF_CAMERA: True,
        "house_frames": False,
        "finish_return": False,
        "ai_notify": [],
        "ai_inventory": False,
        "ai_pet_zones": True,
        "ai_lead": 30,
    }

    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_CAMERA: True, "ai_task": "ai_task.home", "ai_notify": ["mobile_app_phone"]}
    )
    assert entry.options["ai_task"] == "ai_task.home" and entry.options["ai_notify"] == ["mobile_app_phone"]


# The client on its own.


class _Lines:
    def __init__(self, data: bytes) -> None:
        self._lines = data.splitlines(keepends=True)

    def __aiter__(self):
        return self

    async def __anext__(self) -> bytes:
        if not self._lines:
            raise StopAsyncIteration
        return self._lines.pop(0)


async def test_parse_sse() -> None:
    data = b': keep-alive\n\nevent: A\ndata: {"a":\ndata: 1}\n\ndata: not json\n\nevent: B\r\ndata:[2]\r\n\r\nid: 5\n\n'
    assert [e async for e in parse_sse(_Lines(data))] == [("A", {"a": 1}), ("B", [2])]


async def test_client(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker) -> None:
    session = aioclient_mock.create_session(hass.loop)
    client = ValetudoClient(session, "https://robot.example:8443/", "u", "p")
    assert client.url("/robot") == "https://robot.example:8443/api/v2/robot"
    assert client.headers == {"Authorization": "Basic dTpw"}
    assert ValetudoClient(session, "robot").headers == {}
    aioclient_mock.get("https://robot.example:8443/api/v2/robot", text="OK")
    assert await client.get("/robot") is None
    aioclient_mock.get("https://robot.example:8443/api/v2/x", status=HTTPStatus.NOT_FOUND, text='"no such thing"')
    with pytest.raises(ValetudoError, match="no such thing"):
        await client.get("/x")
    aioclient_mock.get("https://robot.example:8443/api/v2/y", status=HTTPStatus.NOT_FOUND, text="plain")
    with pytest.raises(ValetudoError, match="plain"):
        await client.get("/y")
    aioclient_mock.get("https://robot.example:8443/api/v2/z/sse", status=HTTPStatus.UNAUTHORIZED)
    with pytest.raises(client_module.ValetudoAuthError):
        async for _ in client.events("/z/sse"):
            pass
    await session.close()


async def test_voice_entities(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker) -> None:
    await _setup(hass, aioclient_mock)
    assert hass.states.get("number.dreame_x10_volume").state == "90"
    assert hass.states.get("sensor.dreame_x10_voice_language").state == "en"

    aioclient_mock.put(f"{CAP}/SpeakerVolumeControlCapability", text="")
    aioclient_mock.put(f"{CAP}/SpeakerTestCapability", text="")
    await hass.services.async_call(
        "number", "set_value", {"entity_id": "number.dreame_x10_volume", "value": 40}, blocking=True
    )
    assert hass.states.get("number.dreame_x10_volume").state == "40"
    await hass.services.async_call("button", "press", {"entity_id": "button.dreame_x10_test_speaker"}, blocking=True)
    assert _puts(aioclient_mock)[-2:] == [
        ("/SpeakerVolumeControlCapability", {"action": "set_volume", "value": 40}),
        ("/SpeakerTestCapability", {"action": "play_test_sound"}),
    ]


@pytest.fixture
def quick_voice(monkeypatch):
    monkeypatch.setattr(voice_module, "POLL", 0)
    monkeypatch.setattr(voice_module, "WAIT", 0.5)


async def test_install_voice_pack_from_url(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, quick_voice
) -> None:
    await _setup(hass, aioclient_mock)
    aioclient_mock.clear_requests()
    mock_robot(aioclient_mock, language="es")
    aioclient_mock.put(f"{CAP}/VoicePackManagementCapability", text="")
    vac = {"entity_id": "vacuum.dreame_x10"}
    url, md5 = "http://192.0.2.1/voice_es.tar.gz", "27B90B9656E6AA62E2E721A013BF373C"
    await hass.services.async_call(
        DOMAIN, "vacuum_install_voice_pack", {**vac, "language": "es", "url": url, "md5": md5}, blocking=True
    )
    assert ("/VoicePackManagementCapability", {"action": "download", "url": url, "language": "ES", "hash": md5}) in (
        _puts(aioclient_mock)
    )
    await hass.async_block_till_done()
    assert hass.states.get("sensor.dreame_x10_voice_language").state == "es"

    for data, match in (
        ({"language": "es", "url": url}, "URL and MD5"),
        ({"language": "es", "url": url, "md5": "nope"}, "URL and MD5"),
        ({"language": "e s", "url": url, "md5": md5}, "isn't a language code"),
        ({"language": "es", "file": "missing.tar.gz"}, "No voice pack at missing.tar.gz"),
        ({"language": "es", "file": "/etc/hosts"}, "No voice pack at /etc/hosts"),
    ):
        with pytest.raises(HomeAssistantError, match=match):
            await hass.services.async_call(DOMAIN, "vacuum_install_voice_pack", {**vac, **data}, blocking=True)

    # The robot reports a failed download; or it hasn't finished in time (no error, the poll shows it later).
    aioclient_mock.clear_requests()
    mock_robot(aioclient_mock, voice_status="error")
    aioclient_mock.put(f"{CAP}/VoicePackManagementCapability", text="")
    with pytest.raises(HomeAssistantError, match="couldn't install the voice pack"):
        await hass.services.async_call(
            DOMAIN, "vacuum_install_voice_pack", {**vac, "language": "es", "url": url, "md5": md5}, blocking=True
        )
    aioclient_mock.clear_requests()
    mock_robot(aioclient_mock, voice_status="downloading")
    aioclient_mock.put(f"{CAP}/VoicePackManagementCapability", text="")
    await hass.services.async_call(
        DOMAIN, "vacuum_install_voice_pack", {**vac, "language": "es", "url": url, "md5": md5}, blocking=True
    )

    entry = hass.config_entries.async_entries(DOMAIN)[0]
    entry.runtime_data.coordinator.capabilities.discard("VoicePackManagementCapability")
    with pytest.raises(HomeAssistantError, match="voice packs"):
        await hass.services.async_call(
            DOMAIN, "vacuum_install_voice_pack", {**vac, "language": "es", "url": url, "md5": md5}, blocking=True
        )


async def test_install_voice_pack_from_file(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, hass_client_no_auth, quick_voice, monkeypatch
) -> None:
    await _setup(hass, aioclient_mock)
    pack = b"\x1f\x8b fake pack"
    folder = Path(hass.config.path(DOMAIN))
    await hass.async_add_executor_job(lambda: folder.mkdir(exist_ok=True))
    await hass.async_add_executor_job((folder / "voice_es.tar.gz").write_bytes, pack)
    monkeypatch.setattr(hass.config, "api", SimpleNamespace(local_ip="192.0.2.5", port=8123, use_ssl=False))
    aioclient_mock.clear_requests()
    mock_robot(aioclient_mock, language="es")
    aioclient_mock.put(f"{CAP}/VoicePackManagementCapability", text="")
    await hass.services.async_call(
        DOMAIN,
        "vacuum_install_voice_pack",
        {"entity_id": "vacuum.dreame_x10", "language": "ES", "file": f"{DOMAIN}/voice_es.tar.gz"},
        blocking=True,
    )
    body = next(data for path, data in _puts(aioclient_mock) if path == "/VoicePackManagementCapability")
    assert body["hash"] == hashlib.md5(pack, usedforsecurity=False).hexdigest()
    assert body["url"].startswith(f"http://192.0.2.5:8123/api/{DOMAIN}/voice_pack/")

    # The robot fetches it without a login; a wrong or expired token gets nothing.
    client = await hass_client_no_auth()
    path = body["url"].removeprefix("http://192.0.2.5:8123")
    resp = await client.get(path)
    assert resp.status == HTTPStatus.OK
    assert await resp.read() == pack
    assert (await client.get(f"/api/{DOMAIN}/voice_pack/nope")).status == HTTPStatus.NOT_FOUND
    monkeypatch.setattr(voice_module.time, "monotonic", lambda: 1e12)
    assert (await client.get(path)).status == HTTPStatus.NOT_FOUND


async def test_voice_pack_url_without_local_address(hass: HomeAssistant, monkeypatch) -> None:
    monkeypatch.setattr(hass.config, "api", None)
    hass.config.internal_url = "http://ha.local:8123"
    assert voice_module._base_url(hass) == "http://ha.local:8123"
    hass.config.internal_url = None
    with (
        patch.object(voice_module, "get_url", side_effect=voice_module.NoURLAvailableError),
        pytest.raises(HomeAssistantError) as err,
    ):
        voice_module._base_url(hass)
    assert err.value.translation_key == "voice_pack_no_url"
