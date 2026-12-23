"""The AI on a Valetudo robot (docs/AI.md): asking the AI task, the pictures, and what it does with the answers."""

from __future__ import annotations

import asyncio
import contextlib
from datetime import UTC, datetime, timedelta
from http import HTTPStatus
import logging
from pathlib import Path
import sys
from types import SimpleNamespace
from typing import Any

from aiohttp import ClientError
import homeassistant.components
from homeassistant.components import media_source
from homeassistant.components.media_player import BrowseError
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import llm
from homeassistant.setup import async_setup_component
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_mock_service, flush_store
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.dreame_vacuum_3d import ai as ai_module, pictures as pictures_module
from custom_components.dreame_vacuum_3d.const import (
    CONF_AI_INVENTORY,
    CONF_AI_LEAD,
    CONF_AI_NOTIFY,
    CONF_AI_PET_ZONES,
    CONF_AI_TASK,
    CONF_CAMERA,
    DOMAIN,
    EVENT_AI,
)
from custom_components.dreame_vacuum_3d.valetudo import ai as valetudo_ai, frames as frames_module
from custom_components.dreame_vacuum_3d.valetudo.ai import next_run
from custom_components.dreame_vacuum_3d.valetudo.client import ValetudoClient
from custom_components.dreame_vacuum_3d.valetudo.coordinator import ValetudoState
from custom_components.dreame_vacuum_3d.valetudo.frames import FrameError, split_jpegs
from tests.integration.test_valetudo import (  # noqa: F401 - fixtures
    DATA,
    _until,
    no_reconnect_wait,
    unload_after,
)
from tests.valetudo.fake import BASE, HOST, SYSTEM_ID, attributes, mock_robot, vmap

CAP = f"{BASE}/robot/capabilities"
PHOTO = "0f1e2d3c-aaaa"  # the fake map's obstacle (shoes)
JPEG = b"\xff\xd8fake jpeg\xff\xd9"
TASK = "ai_task.home"


@pytest.fixture
def answers(monkeypatch) -> dict[str, Any]:
    """The AI's answers by task name ("Dreame obstacle", ...), and the questions it got (under "asked")."""
    table: dict[str, Any] = {
        "Dreame obstacle": {
            "thing": "Zapatillas",
            "description": "Unas zapatillas junto a la puerta",
            "pick_up": True,
            "pet_waste": False,
            "avoid": True,
        },
        "Dreame frame": {
            "items": [
                {"name": "Calcetín", "where": "bajo el sofá", "under_furniture": True, "pick_up": True},
                {"name": "Sofá", "where": "contra la pared", "on_floor": True},
                {"where": "no name, dropped"},
            ],
            "stain": "una mancha de café",
            "water": None,
        },
        "Dreame summary": "Ha limpiado la cocina. Para recoger: zapatillas.",
        "Dreame error": {"text": "Tiene un calcetín enredado en el cepillo."},
        "asked": [],
    }

    async def ask(hass, entity_id, task_name, instructions, images=None):
        table["asked"].append((task_name, instructions, images))
        answer = table[task_name]
        if isinstance(answer, Exception):
            raise answer
        return answer

    monkeypatch.setattr(valetudo_ai, "ask", ask)
    return table


async def _setup(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, **options: Any) -> MockConfigEntry:
    mock_robot(aioclient_mock)
    aioclient_mock.get(f"{CAP}/ObstacleImagesCapability/img/{PHOTO}", content=JPEG)
    aioclient_mock.put(f"{CAP}/CombinedVirtualRestrictionsCapability", text="")
    entry = MockConfigEntry(
        domain=DOMAIN,
        unique_id=SYSTEM_ID,
        title="Dreame X10+",
        data=DATA,
        options={CONF_CAMERA: True, CONF_AI_TASK: TASK, **options},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    await _until(lambda: entry.runtime_data.map.message)
    return entry


async def _robot(hass: HomeAssistant, entry: MockConfigEntry, status: str, **extra: Any) -> None:
    entry.runtime_data.coordinator.async_set_updated_data(ValetudoState.from_attributes(attributes(status, **extra)))
    await hass.async_block_till_done()


def _events(hass: HomeAssistant) -> list[dict[str, Any]]:
    seen: list[dict[str, Any]] = []
    hass.bus.async_listen(EVENT_AI, lambda e: seen.append(e.data))
    return seen


# --- asking the AI task


def test_parse_answers() -> None:
    assert ai_module.parse({"a": 1}) == {"a": 1}
    assert ai_module.parse('```json\n{"a": 1}\n```') == {"a": 1}
    assert ai_module.parse('Here it is: {"a": [1, 2]} hope it helps') == {"a": [1, 2]}
    assert ai_module.parse("[1, 2]") == [1, 2]
    assert ai_module.parse("{not json} and [nor this") == "{not json} and [nor this"
    assert ai_module.parse("  plain words ") == "plain words"


async def test_language(hass: HomeAssistant) -> None:
    hass.config.language = "es"
    assert ai_module.language(hass) == "Spanish"
    hass.config.language = "pt-BR"
    assert ai_module.language(hass) == "Portuguese"
    hass.config.language = "xx"
    assert ai_module.language(hass) == "xx"


async def test_ask_hands_the_pictures_to_the_ai_task(hass: HomeAssistant, monkeypatch) -> None:
    """The pictures reach the AI task as media it can read, and are gone once it has answered."""
    assert await async_setup_component(hass, "media_source", {})
    assert await async_setup_component(hass, DOMAIN, {})  # its media source
    ai_task = SimpleNamespace(async_generate_data=None)  # Home Assistant's, without what it needs to load here
    monkeypatch.setattr(homeassistant.components, "ai_task", ai_task, raising=False)
    monkeypatch.setitem(sys.modules, "homeassistant.components.ai_task", ai_task)
    seen: dict[str, Any] = {}

    async def generate(hass, *, task_name, entity_id, instructions, attachments):
        seen["args"] = (task_name, entity_id, instructions)
        media = [await media_source.async_resolve_media(hass, a["media_content_id"], None) for a in attachments]
        seen["files"] = [m.path for m in media]
        seen["bytes"] = [m.path.read_bytes() for m in media]
        return SimpleNamespace(data='```json\n{"thing": "sock"}\n```')

    monkeypatch.setattr(ai_task, "async_generate_data", generate)
    answer = await ai_module.ask(hass, TASK, "t", "what is it", [JPEG, b"second"])
    assert answer == {"thing": "sock"}
    assert seen["args"] == ("t", TASK, "what is it")
    assert seen["bytes"] == [JPEG, b"second"]
    assert not any(p.exists() for p in seen["files"])
    assert hass.data[ai_module.AI_FILES] == {}

    async def fail(hass, **kwargs):
        raise HomeAssistantError("No such entity")

    monkeypatch.setattr(ai_task, "async_generate_data", fail)
    with pytest.raises(ai_module.AIError, match="No such entity"):
        await ai_module.ask(hass, TASK, "t", "what is it")


# --- the kept pictures


async def test_pictures_served_browsed_and_removed(
    hass: HomeAssistant,
    aioclient_mock: AiohttpClientMocker,
    answers,
    hass_client,
    hass_admin_user,
    tmp_path,
    monkeypatch,
) -> None:
    monkeypatch.setattr(hass.config, "config_dir", str(tmp_path))
    assert await async_setup_component(hass, "media_source", {})
    entry = await _setup(hass, aioclient_mock)
    entry_id = entry.entry_id
    old = pictures_module.save_picture(hass, entry_id, "frame", b"old", 1_000_000_000)
    new = pictures_module.save_picture(hass, entry_id, "frame", JPEG, 1_000_000_000)
    assert (old, new) == ("1000000000-frame-0.jpg", "1000000000-frame-1.jpg")
    frames = lambda: [n for n in pictures_module.pictures(hass, entry_id) if "-frame-" in n]  # noqa: E731
    assert frames() == [new, old]  # newest first (the obstacle's photo, described at setup, is newer still)
    assert pictures_module.pictures(hass, "nobody") == []

    client = await hass_client()
    resp = await client.get(f"/api/{DOMAIN}/picture/{entry_id}/{new}")
    assert resp.status == HTTPStatus.OK and await resp.read() == JPEG
    for path in (
        f"{entry_id}/../secrets.yaml",
        f"{entry_id}/nope.jpg",
        f"other/{new}",
        f"{entry_id}/1000000001-frame-0.jpg",
    ):
        resp = await client.get(f"/api/{DOMAIN}/picture/{path}")
        assert resp.status == HTTPStatus.NOT_FOUND, path
    hass_admin_user.mock_policy({"entities": {"entity_ids": {"vacuum.other": True}}})
    resp = await client.get(f"/api/{DOMAIN}/picture/{entry_id}/{new}")
    assert resp.status == HTTPStatus.FORBIDDEN

    root = await media_source.async_browse_media(hass, f"media-source://{DOMAIN}")
    assert [c.title for c in root.children] == ["Dreame X10+"]
    folder = await media_source.async_browse_media(hass, f"media-source://{DOMAIN}/{entry_id}")
    assert [c.identifier for c in folder.children][-2:] == [f"{entry_id}/{new}", f"{entry_id}/{old}"]
    with pytest.raises(BrowseError):
        await media_source.async_browse_media(hass, f"media-source://{DOMAIN}/nobody")
    played = await media_source.async_resolve_media(hass, f"media-source://{DOMAIN}/{entry_id}/{new}", None)
    assert played.path == Path(tmp_path, DOMAIN, entry_id, new)
    for ident in (f"{entry_id}/../x.jpg", f"{entry_id}/1000000009-frame-0.jpg", f"nobody/{new}"):
        with pytest.raises(media_source.Unresolvable):
            await media_source.async_resolve_media(hass, f"media-source://{DOMAIN}/{ident}", None)

    pictures_module.prune_pictures(hass, entry_id, keep={new})
    assert frames() == [new]

    await hass.config_entries.async_remove(entry_id)
    await hass.async_block_till_done()
    assert not Path(tmp_path, DOMAIN, entry_id).exists()  # noqa: ASYNC240


# --- obstacles


async def test_obstacles_described_and_asked_for(
    hass: HomeAssistant,
    aioclient_mock: AiohttpClientMocker,
    answers,
    hass_ws_client,
    hass_storage,
    tmp_path,
    monkeypatch,
) -> None:
    monkeypatch.setattr(hass.config, "config_dir", str(tmp_path))
    entry = await _setup(hass, aioclient_mock)
    ai = entry.runtime_data.ai
    await _until(lambda: PHOTO in ai.obstacles)  # the first map's obstacle, described in the background
    record = ai.obstacles[PHOTO]
    assert (record["thing"], record["pick_up"], record["pet_waste"], record["room"]) == ("Zapatillas", True, False, 2)
    task, prompt, images = answers["asked"][0]
    assert task == "Dreame obstacle" and images == [JPEG] and '"shoes"' in prompt and 'in the room "2"' in prompt
    assert Path(tmp_path, DOMAIN, entry.entry_id, record["picture"]).read_bytes() == JPEG  # noqa: ASYNC240

    # Described once: the next map's same obstacle isn't asked about again.
    await entry.runtime_data.map.update(vmap())
    await hass.async_block_till_done()
    assert len(answers["asked"]) == 1

    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/ai/obstacle", "entity_id": "vacuum.dreame_x10", "photo": PHOTO})
    result = (await client.receive_json())["result"]
    assert result == {
        "thing": "Zapatillas",
        "description": "Unas zapatillas junto a la puerta",
        "pick_up": True,
        "pet_waste": False,
        "avoid": True,
    }
    # One the AI can't make out.
    answers["Dreame obstacle"] = "I can't tell"
    aioclient_mock.get(f"{CAP}/ObstacleImagesCapability/img/other", content=JPEG)
    with_other = vmap()
    with_other["entities"].append(
        {"type": "obstacle", "points": [570, 505], "metaData": {"label": "Toy", "id": "other", "image": "/r/1.jpg"}}
    )
    await entry.runtime_data.map.update(with_other)
    await hass.async_block_till_done()
    await client.send_json_auto_id(
        {"type": f"{DOMAIN}/ai/obstacle", "entity_id": "vacuum.dreame_x10", "photo": "other"}
    )
    reply = await client.receive_json()
    assert reply["success"] is False and "Couldn't describe it" in reply["error"]["message"]

    await flush_store(ai._store)
    assert PHOTO in hass_storage[f"{DOMAIN}.{entry.entry_id}.ai"]["data"]["obstacles"]


async def test_pet_waste_gets_a_no_go_zone_and_a_warning(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, answers, tmp_path, monkeypatch
) -> None:
    monkeypatch.setattr(hass.config, "config_dir", str(tmp_path))
    answers["Dreame obstacle"] = {"thing": "Caca", "description": "Una caca", "pick_up": False, "pet_waste": True}
    phone = async_mock_service(hass, "notify", "phone")
    events = _events(hass)
    entry = await _setup(hass, aioclient_mock, **{CONF_AI_NOTIFY: ["notify.phone", "gone"]})
    ai = entry.runtime_data.ai
    await _until(lambda: phone)
    [put] = [d for m, u, d, _ in aioclient_mock.mock_calls if m.lower() == "put" and "Restrictions" in str(u)]
    zone = put["restrictedZones"][-1]
    assert zone["type"] == "regular" and len(put["restrictedZones"]) == 3  # the robot's two, and the new one
    assert zone["points"]["pA"] == {"x": 570, "y": 480} and zone["points"]["pC"] == {"x": 630, "y": 540}
    assert phone[0].data["title"] == "Pet mess on the floor"
    assert "no-go zone" in phone[0].data["message"]
    assert phone[0].data["data"]["image"].startswith(f"/api/{DOMAIN}/picture/{entry.entry_id}/")
    assert events[0]["type"] == "pet_waste" and events[0]["entity_id"] == "vacuum.dreame_x10"

    # Without zones in the options: only the warning, as a persistent notification without targets.
    created = async_mock_service(hass, "persistent_notification", "create")
    hass.config_entries.async_update_entry(
        entry, options={**entry.options, CONF_AI_PET_ZONES: False, CONF_AI_NOTIFY: []}
    )
    ai.obstacles.clear()
    await ai.describe_obstacle(PHOTO)
    await hass.async_block_till_done()
    assert created[0].data["title"] == "Pet mess on the floor"
    assert "no-go zone" not in created[0].data["message"]


# --- frames while it cleans, the summary after, the error it stops on


async def test_a_cleaning_looked_at_and_summed_up(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, answers, hass_ws_client, tmp_path, monkeypatch
) -> None:
    monkeypatch.setattr(hass.config, "config_dir", str(tmp_path))
    hass.config.language = "es"
    phone = async_mock_service(hass, "notify", "phone")
    gate = asyncio.Event()

    async def frames(hass, client, every):
        yield b"\xff\xd8one\xff\xd9"
        yield b"\xff\xd8same place\xff\xd9"  # the robot hasn't moved: not looked at
        await gate.wait()

    monkeypatch.setattr(valetudo_ai, "frames", frames)
    entry = await _setup(hass, aioclient_mock, **{CONF_AI_INVENTORY: True, CONF_AI_NOTIFY: ["phone"]})
    ai, live_map = entry.runtime_data.ai, entry.runtime_data.map
    await _until(lambda: PHOTO in ai.obstacles)

    await _robot(hass, entry, "cleaning")
    await live_map.update(vmap(active=True, path=[550, 520, 560, 520, 570, 520]))
    await _until(lambda: ai.sightings)
    assert [a[0] for a in answers["asked"]].count("Dreame frame") == 1
    assert {s["name"] for s in ai.sightings} == {"Calcetín", "Sofá"}
    assert ai.findings[0]["kind"] == "stain"
    assert ai.sightings[0]["room"] == 1  # the robot is in room 1

    # Water on the floor is told at once, once per room.
    answers["Dreame frame"] = {"items": [], "water": "un charco"}
    await ai.look_at(JPEG, [0, 0, 0], 2)
    await ai.look_at(JPEG, [0, 0, 0], 2)
    await hass.async_block_till_done()
    assert [c.data["title"] for c in phone] == ["Agua en el suelo"]
    answers["Dreame frame"] = {"items": []}
    await ai.look_at(JPEG, [0, 0, 0], 2)  # nothing seen: nothing kept
    assert [f["kind"] for f in ai.findings] == ["stain", "water", "water"]

    await _robot(hass, entry, "returning")
    await _robot(hass, entry, "docked")
    gate.set()
    await _until(lambda: ai.summaries)
    [(start, summary)] = ai.summaries.items()
    assert summary["text"] == "Ha limpiado la cocina. Para recoger: zapatillas."
    assert {i["thing"] for i in summary["pick_up"]} == {"Zapatillas", "Calcetín"}
    assert summary["under_furniture"] == []  # the sock is to pick up, so it's listed there
    assert [f["kind"] for f in summary["floor"]] == ["stain", "water"]
    await hass.async_block_till_done()
    assert phone[-1].data["title"] == "Limpieza terminada"

    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/ai/summary", "entity_id": "vacuum.dreame_x10", "start": start})
    assert (await client.receive_json())["result"]["text"].startswith("Ha limpiado")
    await client.send_json_auto_id({"type": f"{DOMAIN}/ai/room", "entity_id": "vacuum.dreame_x10", "room": 1})
    room = (await client.receive_json())["result"]
    assert {t["thing"] for t in room["things"]} == {"Calcetín", "Sofá"}
    assert room["picture"].startswith(f"/api/{DOMAIN}/picture/{entry.entry_id}/")
    await client.send_json_auto_id({"type": f"{DOMAIN}/ai/room", "entity_id": "vacuum.dreame_x10", "room": 9})
    assert (await client.receive_json())["result"] == {"things": [], "picture": None, "when": None}

    # Where things are, and what to pick up, for Assist.
    assert [f["thing"] for f in ai.find("calcetin")] == ["Calcetín"]
    assert ai.find("calcetín")[0]["under_furniture"] is True
    assert {f["thing"] for f in ai.find("zapatillas puerta")} == {"Zapatillas"}
    assert len(ai.find("")) == 3
    assert ai.find("llaves") == []
    api = await llm.async_get_api(
        hass, f"{DOMAIN}-{entry.entry_id}", llm.LLMContext("test", None, "es", "conversation", None)
    )
    assert "remembers what it saw" in api.api_prompt
    tools = {t.name: t for t in api.tools}

    async def call(name: str, args: dict[str, Any]) -> llm.ToolResult:
        return await tools[name].async_call(hass, llm.ToolInput(name, args), api.llm_context)

    found = await call("find_things_seen_by_robot_vacuum", {"query": "calcetín"})
    assert found.data["seen"][0]["thing"] == "Calcetín" and "picture" not in found.data["seen"][0]
    none = await call("find_things_seen_by_robot_vacuum", {"query": "llaves"})
    assert none.data["seen"] == []
    pick = await call("things_to_pick_up_for_robot_vacuum", {})
    assert {i["thing"] for i in pick.data["pick_up"]} == {"Zapatillas", "Calcetín"}

    # Before the next cleaning: what to pick up, as a service's answer and a message.
    response = await hass.services.async_call(
        DOMAIN, "vacuum_ai_pick_up", {"entity_id": "vacuum.dreame_x10"}, blocking=True, return_response=True
    )
    notice = response["vacuum.dreame_x10"]
    assert notice["text"].startswith("Para recoger:") and "Calcetín (bajo el sofá)" in notice["text"]
    await hass.async_block_till_done()
    assert phone[-1].data["title"] == "Antes de que limpie el robot"
    told = len(phone)
    response = await hass.services.async_call(
        DOMAIN,
        "vacuum_ai_pick_up",
        {"entity_id": "vacuum.dreame_x10", "notify": False},
        blocking=True,
        return_response=True,
    )
    await hass.async_block_till_done()
    assert len(phone) == told


async def test_summary_without_the_ai_says_it_plainly(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, answers, tmp_path, monkeypatch
) -> None:
    monkeypatch.setattr(hass.config, "config_dir", str(tmp_path))
    answers["Dreame summary"] = ai_module.AIError("down")
    created = async_mock_service(hass, "persistent_notification", "create")
    entry = await _setup(hass, aioclient_mock)
    ai = entry.runtime_data.ai
    await _until(lambda: PHOTO in ai.obstacles)
    summary = await ai.summarize({"start": 0, "rooms": [1, 2], "duration": 25, "area": 25.0, "completed": True})
    assert summary["text"] == "Cleaned Kitchen, 2 in 25 min, 25.0 m².\nTo pick up: 2: Zapatillas."
    summary = await ai.summarize({"start": 1, "rooms": [], "duration": None, "area": None})
    assert summary["text"].startswith("Cleaned — in ? min, ? m².")
    await hass.async_block_till_done()
    assert created[0].data["title"] == "Cleaning done"


async def test_an_error_explained_from_the_camera(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, answers, tmp_path, monkeypatch
) -> None:
    monkeypatch.setattr(hass.config, "config_dir", str(tmp_path))
    created = async_mock_service(hass, "persistent_notification", "create")
    pictures: list[bytes] = []

    async def one_frame(hass, client):
        pictures.append(JPEG)
        return JPEG

    monkeypatch.setattr(valetudo_ai, "one_frame", one_frame)
    entry = await _setup(hass, aioclient_mock)
    await _robot(hass, entry, "error", error="Wheel stuck")
    await _until(lambda: created)
    assert created[0].data["title"] == "The robot stopped: Wheel stuck"
    assert created[0].data["message"] == "Tiene un calcetín enredado en el cepillo."
    _, prompt, images = next(a for a in answers["asked"] if a[0] == "Dreame error")
    assert '"Wheel stuck"' in prompt and images == [JPEG]
    await _robot(hass, entry, "error", error="Wheel stuck")  # the same error: told once
    await hass.async_block_till_done()
    assert len(created) == 1

    # Without a picture from the camera, from the error alone; and nothing when the AI fails.
    async def no_frame(hass, client):
        raise FrameError("off")

    monkeypatch.setattr(valetudo_ai, "one_frame", no_frame)
    await entry.runtime_data.ai.explain_error("Bin full")
    assert next(a for a in reversed(answers["asked"]) if a[0] == "Dreame error")[2] is None
    answers["Dreame error"] = ai_module.AIError("down")
    await entry.runtime_data.ai.explain_error("Bin full")
    await hass.async_block_till_done()
    assert len(created) == 2


async def test_frames_that_fail(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, answers, tmp_path, monkeypatch
) -> None:
    """No camera: the cleaning goes on without frames, the camera tried again; a frame the AI can't read is skipped."""
    monkeypatch.setattr(hass.config, "config_dir", str(tmp_path))
    monkeypatch.setattr(frames_module, "RETRY", 0.01)
    tried: list[int] = []

    async def broken(hass, client, every):
        tried.append(1)
        raise FrameError("camera off")
        yield b""  # pragma: no cover

    monkeypatch.setattr(valetudo_ai, "frames", broken)
    async_mock_service(hass, "persistent_notification", "create")  # the summary after the cleaning
    entry = await _setup(hass, aioclient_mock, **{CONF_AI_INVENTORY: True})
    ai = entry.runtime_data.ai
    await _robot(hass, entry, "cleaning")
    await _until(lambda: len(tried) >= 3)
    assert ai._frames is not None and not ai._frames.done()
    await _robot(hass, entry, "docked")
    assert ai._frames is None

    async def one(hass, client, every):
        yield JPEG

    monkeypatch.setattr(valetudo_ai, "frames", one)
    answers["Dreame frame"] = "can't see"
    looking = asyncio.ensure_future(ai._look_around())
    await _until(lambda: any(a[0] == "Dreame frame" for a in answers["asked"]))
    looking.cancel()
    with contextlib.suppress(asyncio.CancelledError):
        await looking
    assert ai.sightings == []


@pytest.mark.parametrize("off", [CONF_CAMERA, CONF_AI_INVENTORY, CONF_AI_TASK])
async def test_turned_off_halfway_it_stops_looking(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, answers, monkeypatch, off: str
) -> None:
    """The camera, the look around or the AI turned off while it cleans closes the camera; on again, it opens."""
    open_now: list[int] = []

    async def camera(hass, client, every):
        open_now.append(1)
        try:
            await asyncio.Event().wait()
            yield b""  # pragma: no cover
        finally:
            open_now.pop()

    monkeypatch.setattr(valetudo_ai, "frames", camera)
    async_mock_service(hass, "persistent_notification", "create")  # the summary after the cleaning
    entry = await _setup(hass, aioclient_mock, **{CONF_AI_INVENTORY: True})
    on = dict(entry.options)
    await _robot(hass, entry, "cleaning")
    await _until(lambda: open_now)
    hass.config_entries.async_update_entry(entry, options={**on, off: None if off == CONF_AI_TASK else False})
    await _until(lambda: not open_now)
    assert entry.runtime_data.ai._frames is None
    hass.config_entries.async_update_entry(entry, options=on)
    await _until(lambda: open_now)
    await _robot(hass, entry, "docked")
    await _until(lambda: not open_now)


async def test_lasting_frames_open_the_camera_again(monkeypatch, caplog) -> None:
    """A stream that drops is opened again, and one that can't be opened is tried again, later each time."""
    caplog.set_level(logging.INFO, logger=frames_module.__name__)
    monkeypatch.setattr(frames_module, "RETRY", 0.001)
    slept: list[float] = []
    real_sleep = asyncio.sleep

    async def sleep(seconds: float) -> None:
        slept.append(seconds)
        await real_sleep(0)

    monkeypatch.setattr(frames_module.asyncio, "sleep", sleep)
    calls: list[int] = []

    async def opened():
        calls.append(1)
        if len(calls) in (2, 3):
            raise FrameError("busy")
        yield bytes([len(calls)])

    got = []
    async for frame in frames_module.lasting(opened, "a test"):
        got.append(frame)
        if len(got) == 3:
            break
    assert got == [b"\x01", b"\x04", b"\x05"] and len(calls) == 5
    assert slept == [0.001, 0.002, 0.004, 0.001]  # dropped; can't open, twice (longer); dropped again
    assert caplog.text.count("No frames from the robot's camera for a test") == 1


async def test_ai_off(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, answers, hass_ws_client) -> None:
    entry = await _setup(hass, aioclient_mock, **{CONF_AI_TASK: None})
    ai = entry.runtime_data.ai
    assert ai.task is None
    await _robot(hass, entry, "error", error="Wheel stuck")
    assert await ai.describe_obstacle(PHOTO) is None
    assert await ai.summarize({"start": 0}) is None
    await ai.explain_error("x")
    await ai.look_at(JPEG, None, None)
    assert answers["asked"] == []
    with pytest.raises(HomeAssistantError, match="AI is off"):
        await hass.services.async_call(
            DOMAIN, "vacuum_ai_pick_up", {"entity_id": "vacuum.dreame_x10"}, blocking=True, return_response=True
        )
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/ai/room", "entity_id": "vacuum.dreame_x10", "room": 1})
    reply = await client.receive_json()
    assert reply["success"] is False and reply["error"]["message"] == "The AI is off for this robot"
    await hass.config_entries.async_unload(entry.entry_id)
    await client.send_json_auto_id({"type": f"{DOMAIN}/ai/room", "entity_id": "vacuum.dreame_x10", "room": 1})
    assert (await client.receive_json())["error"]["message"] == "No AI for this robot"


# --- timers


def test_next_run() -> None:
    monday = datetime(2026, 12, 21, 7, 0, tzinfo=UTC)  # a Monday
    timer = {"enabled": True, "dow": [1, 3], "hour": 9, "minute": 30}
    assert next_run(timer, monday) == datetime(2026, 12, 21, 9, 30, tzinfo=UTC)
    assert next_run(timer, monday.replace(hour=10)) == datetime(2026, 12, 23, 9, 30, tzinfo=UTC)
    assert next_run({**timer, "dow": [0]}, monday) == datetime(2026, 12, 27, 9, 30, tzinfo=UTC)
    assert next_run({**timer, "enabled": False}, monday) is None
    assert next_run({**timer, "hour": "x"}, monday) is None
    assert next_run({**timer, "dow": []}, monday) is None


async def test_a_notice_before_a_timer(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, answers, tmp_path, monkeypatch
) -> None:
    monkeypatch.setattr(hass.config, "config_dir", str(tmp_path))
    now = datetime.now(UTC).replace(second=0, microsecond=0)
    soon, later = now + timedelta(minutes=40), now + timedelta(hours=5)
    scheduled: list[tuple[datetime, Any]] = []

    def track(hass, action, when):
        scheduled.append((when, action))
        return lambda: None

    monkeypatch.setattr(valetudo_ai, "async_track_point_in_utc_time", track)
    created = async_mock_service(hass, "persistent_notification", "create")
    every_day = list(range(7))
    timers = {
        "a": {"enabled": True, "dow": every_day, "hour": soon.hour, "minute": soon.minute},
        "b": {"enabled": True, "dow": every_day, "hour": later.hour, "minute": later.minute},
        "c": {"enabled": False, "dow": every_day, "hour": soon.hour, "minute": soon.minute},
    }
    aioclient_mock.get(f"{BASE}/timers", json=timers)
    entry = await _setup(hass, aioclient_mock, **{CONF_AI_LEAD: 30})
    ai = entry.runtime_data.ai
    await _until(lambda: PHOTO in ai.obstacles)
    await ai.read_timers()
    # Only the one whose notice falls within the next half hour, until the timers are read again.
    assert [when for when, _ in scheduled][-1] == soon - timedelta(minutes=30)
    assert len(ai._timer_unsubs) == 1

    scheduled[-1][1](soon - timedelta(minutes=30))
    await _until(lambda: created)
    assert created[0].data["title"] == "Before the robot cleans"
    assert "Zapatillas" in created[0].data["message"]

    # A lead of 0: no notice.
    hass.config_entries.async_update_entry(entry, options={**entry.options, CONF_AI_LEAD: 0})
    await ai.read_timers()
    assert ai._timer_unsubs == []

    aioclient_mock.clear_requests()
    aioclient_mock.get(f"{BASE}/timers", exc=ClientError("down"))  # before the robot's own (none)
    mock_robot(aioclient_mock)
    await ai.read_timers()
    assert ai._timer_unsubs == []
    hass.config_entries.async_update_entry(entry, options={**entry.options, CONF_AI_TASK: None})
    await ai.read_timers()
    assert ai._timer_unsubs == []


async def test_nothing_to_pick_up(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, answers) -> None:
    answers["Dreame obstacle"] = {"thing": "Pata de silla", "pick_up": False}
    entry = await _setup(hass, aioclient_mock)
    ai = entry.runtime_data.ai
    await _until(lambda: PHOTO in ai.obstacles)
    assert await ai.pick_up_notice() == {"items": [], "text": "Nothing to pick up."}


async def test_moved() -> None:
    moved = valetudo_ai._moved
    assert moved(([0, 0, 0], 1), [0, 0, 0], 2)  # another room
    assert moved((None, 1), [0, 0, 0], 1)
    assert not moved(([0, 0, 0], 1), [100, 0, 10], 1)
    assert moved(([0, 0, 0], 1), [700, 0, 0], 1)
    assert moved(([0, 0, 350], 1), [0, 0, 40], 1)  # 50°, across 0
    assert not moved(([0, 0], 1), [0, 0], 1)


def test_text_of_an_answer() -> None:
    assert valetudo_ai._text({"message": "hi"}) == "hi"
    assert valetudo_ai._text({"other": 1}) == "{'other': 1}"
    assert valetudo_ai._text(" words ") == "words"


# --- frames from the camera


async def test_split_jpegs() -> None:
    reader = asyncio.StreamReader()
    reader.feed_data(b"junk\xff\xd8a\xff\xd9\xff\xd8b")
    reader.feed_data(b"\xff\xd9tail\xff\xd8c")
    reader.feed_eof()
    assert [f async for f in split_jpegs(reader)] == [b"\xff\xd8a\xff\xd9", b"\xff\xd8b\xff\xd9"]


async def test_frames_from_the_stream(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, monkeypatch) -> None:
    """The stream goes through ffmpeg (here `cat`, which passes the made-up JPEGs in it straight on)."""
    stream = f"{CAP}/DuststreamingCapability/stream"
    aioclient_mock.get(stream, content=b"\x47ts\xff\xd8one\xff\xd9\x47\xff\xd8two\xff\xd9")
    real = asyncio.create_subprocess_exec

    async def cat(binary, *args, **kwargs):
        assert binary == "ffmpeg" and "pipe:0" in args
        return await real("cat", **kwargs)

    monkeypatch.setattr(frames_module.asyncio, "create_subprocess_exec", cat)
    session = aioclient_mock.create_session(hass.loop)
    client = ValetudoClient(session, HOST)
    got = [f async for f in frames_module.frames(hass, client, 20)]
    assert got == [b"\xff\xd8one\xff\xd9", b"\xff\xd8two\xff\xd9"]
    assert await frames_module.one_frame(hass, client) == b"\xff\xd8one\xff\xd9"

    aioclient_mock.clear_requests()
    aioclient_mock.get(stream, content=b"no pictures")
    with pytest.raises(FrameError, match="no picture"):
        await frames_module.one_frame(hass, client)

    aioclient_mock.clear_requests()
    aioclient_mock.get(stream, status=HTTPStatus.FORBIDDEN)
    with pytest.raises(FrameError, match="HTTP 403"):
        await frames_module.one_frame(hass, client)
    aioclient_mock.clear_requests()
    aioclient_mock.get(stream, exc=ClientError("down"))
    with pytest.raises(FrameError, match="Couldn't reach"):
        await frames_module.one_frame(hass, client)

    aioclient_mock.clear_requests()
    aioclient_mock.get(stream, content=b"x")

    async def missing(*args, **kwargs):
        raise FileNotFoundError("ffmpeg")

    monkeypatch.setattr(frames_module.asyncio, "create_subprocess_exec", missing)
    with pytest.raises(FrameError, match="Couldn't run ffmpeg"):
        await frames_module.one_frame(hass, client)

    async def slow(binary, *args, **kwargs):
        return await real("sleep", "5", **kwargs)

    monkeypatch.setattr(frames_module.asyncio, "create_subprocess_exec", slow)
    with pytest.raises(FrameError, match="in time"):
        await frames_module.one_frame(hass, client, wait=0.2)
    await session.close()


async def test_ffmpeg_binary(hass: HomeAssistant, monkeypatch) -> None:
    """Home Assistant's ffmpeg when it's set up, else the one on the path."""
    ffmpeg = SimpleNamespace(get_ffmpeg_manager=lambda hass: SimpleNamespace(binary="/opt/ffmpeg"))
    monkeypatch.setitem(sys.modules, "homeassistant.components.ffmpeg", ffmpeg)
    assert frames_module.ffmpeg_binary(hass) == "/opt/ffmpeg"

    def not_set_up(hass):
        raise ValueError("ffmpeg component not initialized")

    ffmpeg.get_ffmpeg_manager = not_set_up
    assert frames_module.ffmpeg_binary(hass) == "ffmpeg"


async def test_unloads_cleanly(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, answers) -> None:
    entry = await _setup(hass, aioclient_mock, **{CONF_AI_INVENTORY: True})
    await _robot(hass, entry, "cleaning")
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert entry.state is ConfigEntryState.NOT_LOADED


async def test_turning_the_ai_on_tells_the_card_at_once(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    entry = await _setup(hass, aioclient_mock, **{CONF_AI_TASK: None})
    live_map = entry.runtime_data.map
    assert "ai" not in live_map.message
    assert live_map.message["room_edits"] is True
    sent: list[dict[str, Any]] = []
    live_map._listeners.append(sent.append)
    # The robot is docked and sends no new map: the options' change resends the last one.
    hass.config_entries.async_update_entry(entry, options={**entry.options, CONF_AI_TASK: TASK})
    await hass.async_block_till_done()
    assert sent[-1]["ai"] is True
    assert sent[-1]["room_edits"] is True
    hass.config_entries.async_update_entry(entry, options={**entry.options, CONF_AI_TASK: None})
    await hass.async_block_till_done()
    assert "ai" not in sent[-1]
    assert "rooms" in sent[-1]
