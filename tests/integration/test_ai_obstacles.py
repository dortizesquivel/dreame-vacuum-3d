"""The AI on obstacles when things go wrong: a model that fails or hangs, a tap while it works, odd answers, odd ids."""

from __future__ import annotations

import asyncio
from typing import Any

from homeassistant.core import HomeAssistant
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_mock_service
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.dreame_vacuum_3d.ai import AIError
from custom_components.dreame_vacuum_3d.const import CONF_AI_TASK, CONF_CAMERA, DOMAIN
from custom_components.dreame_vacuum_3d.valetudo import ai as valetudo_ai
from tests.integration.test_valetudo import DATA, _until
from tests.valetudo.fake import BASE, SYSTEM_ID, mock_robot, vmap

CAP = f"{BASE}/robot/capabilities"
IMG = f"{CAP}/ObstacleImagesCapability/img"
JPEG = b"\xff\xd8fake jpeg\xff\xd9"
IDS = [f"0f1e2d3c-{i:04d}" for i in range(5)]
ONE = "0f1e2d3c-aaaa"  # the fake map's obstacle


def many_obstacles() -> dict[str, Any]:
    m = vmap()
    m["entities"] = [e for e in m["entities"] if e["type"] != "obstacle"]
    for i, pid in enumerate(IDS):
        m["entities"].append(
            {
                "type": "obstacle",
                "points": [560 + i * 10, 505],
                "metaData": {"label": "Shoes (90%)", "id": pid, "image": f"/data/record/{i}.jpg"},
            }
        )
    return m


async def _setup(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, map_data: Any = None) -> MockConfigEntry:
    mock_robot(aioclient_mock, map_data=map_data)
    for pid in [*IDS, ONE]:
        aioclient_mock.get(f"{IMG}/{pid}", content=JPEG, headers={"Content-Type": "image/jpeg"})
    aioclient_mock.put(f"{CAP}/CombinedVirtualRestrictionsCapability", text="")
    entry = MockConfigEntry(
        domain=DOMAIN,
        unique_id=SYSTEM_ID,
        title="Dreame X10+",
        data=DATA,
        options={CONF_CAMERA: True, CONF_AI_TASK: "ai_task.home"},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    await _until(lambda: entry.runtime_data.map.message)
    return entry


def _gets(aioclient_mock: AiohttpClientMocker, part: str) -> list[str]:
    return [str(u) for m, u, _d, _h in aioclient_mock.mock_calls if m.lower() == "get" and part in str(u)]


async def _maps(hass: HomeAssistant, entry: MockConfigEntry, n: int) -> None:
    for _ in range(n):  # a cleaning sends one every second or two
        await entry.runtime_data.map.update(many_obstacles())
        await hass.async_block_till_done()
        await asyncio.sleep(0.02)


async def test_a_failing_model_is_tried_again_later_not_on_every_map(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Each try fetches the photo, and the robot allows few of those, which the card's drawer needs too."""
    asked: list[str] = []

    async def ask(*_: Any, **__: Any) -> Any:
        asked.append("x")
        raise AIError("model unreachable")

    monkeypatch.setattr(valetudo_ai, "ask", ask)
    entry = await _setup(hass, aioclient_mock, many_obstacles())
    await _until(lambda: len(asked) >= 5)
    await _maps(hass, entry, 6)
    assert len(_gets(aioclient_mock, "/img/")) == 5 and len(asked) == 5

    # Once each wait is over, once more; after the last, no more this run.
    ai = entry.runtime_data.ai
    for _ in range(len(valetudo_ai.RETRY_AFTER) + 1):
        ai._failed = {photo: (tries, 0.0) for photo, (tries, _again) in ai._failed.items()}  # the wait is over
        await _maps(hass, entry, 2)
        await _until(lambda: not ai._queued)
    assert len(asked) == 5 * (1 + len(valetudo_ai.RETRY_AFTER))


async def test_a_tap_while_it_is_described_waits_for_that_answer(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, hass_ws_client: Any, monkeypatch: pytest.MonkeyPatch
) -> None:
    """One question to the model: one no-go zone and one warning for a pet's mess, not two."""
    notes = async_mock_service(hass, "persistent_notification", "create")
    gate = asyncio.Event()
    asked: list[str] = []

    async def ask(*_: Any, **__: Any) -> Any:
        asked.append("x")
        await gate.wait()
        return {"thing": "Caca", "description": "d", "pick_up": True, "pet_waste": True, "avoid": True}

    monkeypatch.setattr(valetudo_ai, "ask", ask)
    await _setup(hass, aioclient_mock)
    await _until(lambda: asked)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/ai/obstacle", "entity_id": "vacuum.dreame_x10", "photo": ONE})
    await asyncio.sleep(0.1)
    gate.set()
    reply = await client.receive_json()
    await hass.async_block_till_done()
    puts = [u for m, u, _d, _h in aioclient_mock.mock_calls if m.lower() == "put" and "Restrictions" in str(u)]
    assert reply["result"]["thing"] == "Caca"
    assert len(asked) == 1 and len(puts) == 1 and len(notes) == 1


async def test_another_thing_on_the_same_spot_later_is_described_again(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Valetudo's id says what is where: other shoes left there another day have the last ones' id, and a new photo."""
    asked: list[str] = []

    async def ask(*_: Any, **__: Any) -> Any:
        asked.append("x")
        return {"thing": f"Shoes {len(asked)}", "description": "", "pick_up": True}

    monkeypatch.setattr(valetudo_ai, "ask", ask)
    entry = await _setup(hass, aioclient_mock)
    ai = entry.runtime_data.ai
    await _until(lambda: ONE in ai.obstacles)

    later = vmap()
    for e in later["entities"]:
        if e["type"] == "obstacle":
            e["metaData"]["image"] = "/data/record/2.jpg"
    await entry.runtime_data.map.update(later)
    assert (await ai.describe_obstacle(ONE))["thing"] == "Shoes 1"  # minutes later: the robot looked at it again
    ai.obstacles[ONE]["t"] -= valetudo_ai.ANOTHER_AFTER
    assert (await ai.describe_obstacle(ONE))["thing"] == "Shoes 2"
    await entry.runtime_data.map.update(later)
    assert (await ai.describe_obstacle(ONE))["thing"] == "Shoes 2" and len(asked) == 2


async def test_a_model_that_never_answers_lets_the_others_through(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, hass_ws_client: Any, monkeypatch: pytest.MonkeyPatch
) -> None:
    asked: list[str] = []

    async def ask(*_: Any, **__: Any) -> Any:
        asked.append("x")
        if len(asked) == 1:
            await asyncio.Event().wait()  # stuck
        return {"thing": "Zapatillas"}

    monkeypatch.setattr(valetudo_ai, "DESCRIBE_TIMEOUT", 0.2)
    monkeypatch.setattr(valetudo_ai, "ask", ask)
    entry = await _setup(hass, aioclient_mock, many_obstacles())
    await _until(lambda: len(entry.runtime_data.ai.obstacles) == 4)
    assert IDS[0] not in entry.runtime_data.ai.obstacles

    # The card's tap on the one that timed out gets an answer, by asking again.
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/ai/obstacle", "entity_id": "vacuum.dreame_x10", "photo": IDS[0]})
    assert (await client.receive_json())["result"]["thing"] == "Zapatillas"


@pytest.mark.parametrize(
    ("said", "meant"), [("false", False), ("No", False), ("0", False), ("true", True), ("sí", True)]
)
async def test_quoted_yes_and_no_from_the_model(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, monkeypatch: pytest.MonkeyPatch, said: str, meant: bool
) -> None:
    """Small models quote their booleans: "false" is no, not a pet's mess (a no-go zone and a warning)."""

    async def ask(*_: Any, **__: Any) -> Any:
        return {"thing": "Zapatilla", "pick_up": said, "pet_waste": said, "avoid": said}

    monkeypatch.setattr(valetudo_ai, "ask", ask)
    async_mock_service(hass, "persistent_notification", "create")
    entry = await _setup(hass, aioclient_mock)
    ai = entry.runtime_data.ai
    await _until(lambda: ONE in ai.obstacles)
    await hass.async_block_till_done()
    assert {k: ai.obstacles[ONE][k] for k in ("pick_up", "pet_waste", "avoid")} == dict.fromkeys(
        ("pick_up", "pet_waste", "avoid"), meant
    )


def test_yes_reads_what_models_say() -> None:
    yes = valetudo_ai.yes
    assert [yes(v) for v in (True, False, 1, 0, None, "TRUE", " no ", "maybe")] == [
        True,
        False,
        True,
        False,
        False,
        True,
        False,
        False,
    ]
    assert yes(None, default=True) and yes("maybe", default=True)


@pytest.mark.parametrize("photo", ["../../../state/map", "not-on-the-map"])
async def test_only_photos_of_obstacles_on_the_map(
    hass: HomeAssistant,
    aioclient_mock: AiohttpClientMocker,
    hass_ws_client: Any,
    monkeypatch: pytest.MonkeyPatch,
    photo: str,
) -> None:
    async def ask(*_: Any, **__: Any) -> Any:
        return {"thing": "x"}

    monkeypatch.setattr(valetudo_ai, "ask", ask)
    entry = await _setup(hass, aioclient_mock)
    await _until(lambda: entry.runtime_data.ai.obstacles)
    client = await hass_ws_client(hass)
    before = len(aioclient_mock.mock_calls)
    await client.send_json_auto_id({"type": f"{DOMAIN}/ai/obstacle", "entity_id": "vacuum.dreame_x10", "photo": photo})
    assert (await client.receive_json())["result"] is None
    assert len(aioclient_mock.mock_calls) == before  # nothing asked of the robot
    assert list(entry.runtime_data.ai.obstacles) == [ONE]
