"""Frames of a Valetudo robot's camera kept with the robot's pose, and downloaded with the floor plan for a 3D model."""

from __future__ import annotations

import asyncio
import io
import json
from typing import Any
import zipfile

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.dreame_vacuum_3d import pictures as pictures_module
from custom_components.dreame_vacuum_3d.const import CONF_CAMERA, CONF_HOUSE_FRAMES, DOMAIN
from custom_components.dreame_vacuum_3d.valetudo import frames as frames_module, views as views_module
from custom_components.dreame_vacuum_3d.valetudo.coordinator import ValetudoState
from custom_components.dreame_vacuum_3d.valetudo.frames import FrameError
from custom_components.dreame_vacuum_3d.valetudo.views import _Pose, jpeg_size, pose_at, view_bin
from tests.integration.test_valetudo import (  # noqa: F401 - fixtures
    DATA,
    _until,
    no_reconnect_wait,
    unload_after,
)
from tests.valetudo.fake import SYSTEM_ID, attributes, mock_robot

VACUUM = "vacuum.dreame_x10"
HOUSE = f"/api/{DOMAIN}/house/{VACUUM}"


def jpeg(width: int = 640, height: int = 360, body: bytes = b"") -> bytes:
    """A made-up JPEG: an APP0 segment, then a frame header with its size."""
    app0 = b"\xff\xe0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00"
    sof = b"\xff\xc0\x00\x11\x08" + height.to_bytes(2, "big") + width.to_bytes(2, "big") + b"\x03" + b"\x00" * 9
    return b"\xff\xd8" + app0 + sof + body + b"\xff\xd9"


async def _setup(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, **options: Any) -> MockConfigEntry:
    mock_robot(aioclient_mock)
    entry = MockConfigEntry(
        domain=DOMAIN,
        unique_id=SYSTEM_ID,
        title="Dreame X10+",
        data=DATA,
        options={CONF_CAMERA: True, CONF_HOUSE_FRAMES: True, **options},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    await _until(lambda: entry.runtime_data.map.message)
    return entry


async def _robot(hass: HomeAssistant, entry: MockConfigEntry, status: str) -> None:
    entry.runtime_data.coordinator.async_set_updated_data(ValetudoState.from_attributes(attributes(status)))
    await hass.async_block_till_done()


@pytest.fixture
def clock(monkeypatch) -> list[float]:
    """The monotonic clock the frames and poses are placed by, set by the test."""
    now = [1000.0]
    monkeypatch.setattr(views_module, "clock", lambda: now[0])
    return now


async def test_a_cleaning_keeps_frames_where_they_were_taken(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, hass_client, tmp_path, monkeypatch, clock
) -> None:
    monkeypatch.setattr(hass.config, "config_dir", str(tmp_path))
    feed: asyncio.Queue[bytes] = asyncio.Queue()

    async def frames(hass, client, every):
        while True:
            yield await feed.get()

    monkeypatch.setattr(views_module, "frames", frames)
    entry = await _setup(hass, aioclient_mock)
    views, live_map = entry.runtime_data.views, entry.runtime_data.map
    assert "views" not in live_map.message
    client = await hass_client()
    assert (await client.get(HOUSE)).status == 404  # nothing kept yet

    await _robot(hass, entry, "cleaning")
    views.on_map({"robot": [1000, 2000, 90]})
    # A frame comes 0.7 s after what it shows: it waits for the next pose and is placed between the two.
    clock[0] = 1001.0
    await feed.put(jpeg(body=b"one"))
    await _until(lambda: views._pending)
    clock[0] = 1002.0
    views.on_map({"robot": [1200, 2000, 90]})
    await _until(lambda: views.views)
    (view,) = views.views.values()
    assert (view["x"], view["y"], view["a"], view["w"], view["h"]) == (
        1030,
        2000,
        90,
        640,
        360,
    )  # 0.3 s into the 2 s between the poses

    # Turning fast: left out. The map with no robot places nothing.
    clock[0] = 1003.5
    await feed.put(jpeg(body=b"turning"))
    await _until(lambda: views._pending)
    clock[0] = 1004.0
    views.on_map({"robot": [1200, 2000, 180]})
    views.on_map({"robot": None})
    await hass.async_block_till_done()
    assert len(views.views) == 1 and not views._pending

    # The same place and heading again: the new frame takes the old one's place, and its file goes.
    clock[0] = 1004.5
    views.on_map({"robot": [1200, 2000, 90]})
    clock[0] = 1005.2
    await feed.put(jpeg(body=b"again"))
    await _until(lambda: views._pending)
    clock[0] = 1005.5
    views.on_map({"robot": [1210, 2010, 92]})
    old = view["picture"]
    await _until(lambda: next(iter(views.views.values()))["picture"] != old)
    await hass.async_block_till_done()
    kept = pictures_module.pictures(hass, entry.entry_id)
    assert old not in kept and len([n for n in kept if "-view-" in n]) == 1

    # Not a JPEG: nothing kept.
    await views.keep(b"\xff\xd8\xff\xd9", (0, 0, 0))
    assert len(views.views) == 1

    # Docked: the card is told there are frames, and downloads them with the floor plan.
    sent: list[dict[str, Any]] = []
    live_map.listen(sent.append)
    await _robot(hass, entry, "docked")
    assert views._task is None
    assert sent[-1]["views"] == views.stamp > 0
    response = await client.get(f"{HOUSE}?fov=90&tilt=-5")
    assert response.status == 200
    assert response.headers["Content-Disposition"].startswith('attachment; filename="house-')
    z = zipfile.ZipFile(io.BytesIO(await response.read()))
    plan = json.loads(z.read("floor-plan.json"))
    assert set(plan) == {"map_id", "grid", "cells", "rooms", "dock"} and plan["rooms"]
    listed = json.loads(z.read("frames.json"))
    assert listed["camera"] == {"fov": 90, "height": 0.09, "tilt": -5, "ahead": 0.175}
    (frame,) = listed["frames"]
    assert (frame["x"], frame["y"], frame["a"], frame["w"], frame["h"]) == (1200, 2000, 90, 640, 360)
    assert z.read(frame["file"]) == jpeg(body=b"again")
    for bad in ("fov=500", "height=x"):
        assert (await client.get(f"{HOUSE}?{bad}")).status == 400
    assert (await client.get(f"/api/{DOMAIN}/house/vacuum.nothing")).status == 404

    # The AI's pruning leaves them.
    pictures_module.prune_pictures(hass, entry.entry_id, set(), days=-1)
    assert [n for n in pictures_module.pictures(hass, entry.entry_id) if "-view-" in n]

    # Kept across a restart.
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert len(entry.runtime_data.views.views) == 1
    await _until(lambda: entry.runtime_data.map.message)  # the map is read again in the background
    assert entry.runtime_data.map.message["views"] == views.stamp

    # A frame whose file went is left out.
    pictures_module.delete_pictures(
        hass, entry.entry_id, [entry.runtime_data.views.views[next(iter(entry.runtime_data.views.views))]["picture"]]
    )
    z = zipfile.ZipFile(io.BytesIO(await (await client.get(HOUSE)).read()))
    assert json.loads(z.read("frames.json"))["frames"] == []

    # Turned off: deleted, and the card is told.
    hass.config_entries.async_update_entry(entry, options={**entry.options, CONF_HOUSE_FRAMES: False})
    await hass.async_block_till_done()
    views = entry.runtime_data.views
    assert views.views == {}
    assert not [n for n in pictures_module.pictures(hass, entry.entry_id) if "-view-" in n]
    await _until(lambda: entry.runtime_data.map.message and "views" not in entry.runtime_data.map.message)
    assert (await client.get(HOUSE)).status == 404
    await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert (await client.get(HOUSE)).status == 404


async def test_at_most_so_many_frames(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, tmp_path, monkeypatch
) -> None:
    monkeypatch.setattr(hass.config, "config_dir", str(tmp_path))
    monkeypatch.setattr(views_module, "MAX_VIEWS", 2)
    entry = await _setup(hass, aioclient_mock)
    views = entry.runtime_data.views
    for x in (0, 1000, 2000):
        await views.keep(jpeg(), (x, 0, 0))
    await hass.async_block_till_done()
    assert sorted(v["x"] for v in views.views.values()) == [1000, 2000]
    assert len([n for n in pictures_module.pictures(hass, entry.entry_id) if "-view-" in n]) == 2
    await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()


async def test_off_or_no_camera(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, monkeypatch) -> None:
    """Without the camera nothing is read; a camera that fails leaves the cleaning alone, and is tried again."""
    tried: list[int] = []

    async def broken(hass, client, every):
        tried.append(1)
        raise FrameError("no camera")
        yield b""  # pragma: no cover

    monkeypatch.setattr(views_module, "frames", broken)
    monkeypatch.setattr(frames_module, "RETRY", 0.01)
    entry = await _setup(hass, aioclient_mock, **{CONF_CAMERA: False})
    views = entry.runtime_data.views
    await _robot(hass, entry, "cleaning")
    assert views._task is None
    views.on_map({"robot": [0, 0, 0]})  # not collecting: ignored
    assert not views._poses
    await views.options_changed()  # off with nothing kept: nothing to do

    hass.config_entries.async_update_entry(entry, options={**entry.options, CONF_CAMERA: True})
    await hass.async_block_till_done()
    await _robot(hass, entry, "docked")
    await _robot(hass, entry, "cleaning")
    await _until(lambda: len(tried) >= 3)
    assert views._task is not None and not views._task.done()
    entry.runtime_data.coordinator.async_set_updated_data(None)
    await _robot(hass, entry, "docked")
    assert views._task is None
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert entry.state is ConfigEntryState.NOT_LOADED


def test_pose_at() -> None:
    poses = [_Pose(0, 0, 0, 350), _Pose(2, 200, 0, 10), _Pose(10, 200, 0, 10), _Pose(11, 200, 0, 10)]
    assert pose_at(poses, 1) == (100, 0, 360)  # across north, the short way
    assert pose_at(poses, 5) == (200, 0, 10)  # 8 s between them, but standing still
    assert pose_at(poses, -1) is None and pose_at(poses, 12) is None
    assert pose_at([_Pose(3, 0, 0, 0), _Pose(3, 0, 0, 0)], 3) == (0, 0, 0)
    assert pose_at([_Pose(3, 0, 0, 0), _Pose(3, 0, 0, 5)], 3) is None


def test_pose_at_across_a_long_gap_only_on_a_straight_run() -> None:
    """A big map comes every 4 s or more: poses far apart place a frame if the robot went straight between them."""
    east = [_Pose(0, 0, 0, 0), _Pose(10, 3000, 0, 2)]  # 3 m east in 10 s, heading east
    assert pose_at(east, 5) == (1500, 0, 1)
    back = [_Pose(0, 0, 0, 180), _Pose(10, -2000, 50, 182)]  # west, heading west: forwards; and backwards
    assert pose_at(back, 5) == (-1000, 25, 181)
    assert pose_at([_Pose(0, 0, 0, 0), _Pose(10, -2000, 0, 0)], 5) is not None  # reversing along its heading
    sideways = [_Pose(0, 0, 0, 0), _Pose(10, 0, 2000, 0)]  # went north while heading east: it turned on the way
    assert pose_at(sideways, 5) is None
    assert pose_at([_Pose(0, 0, 0, 0), _Pose(10, 3000, 0, 20)], 5) is None  # its heading changed
    assert pose_at([_Pose(0, 0, 0, 0), _Pose(20, 3000, 0, 0)], 5) is None  # too far apart to tell
    assert pose_at([_Pose(0, 0, 0, 0), _Pose(6, 6000, 0, 0)], 3) is None  # 1 m/s: not a run it made
    assert pose_at([_Pose(0, 0, 0, 0), _Pose(4, 0, 2000, 0)], 2) == (0, 1000, 0)  # close together: as before


def test_view_bin_and_jpeg_size() -> None:
    assert views_module.clock() > 0
    assert view_bin(240, -260, 359) == view_bin(0, -500, 1) == "0,-1,0"
    assert view_bin(0, 0, 100) == "0,0,3"
    assert jpeg_size(jpeg(320, 240)) == (320, 240)
    assert jpeg_size(b"\xff\xd8\xff\xd9") is None
    assert jpeg_size(b"\xff\xd8\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00") is None
    assert jpeg_size(jpeg(0, 240)) is None


async def test_turned_off_while_cleaning_before_any_was_kept(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, tmp_path, monkeypatch, clock: list[float]
) -> None:
    """Off is off: no more frames from that moment, even with none kept yet, and the card isn't offered any."""
    monkeypatch.setattr(hass.config, "config_dir", str(tmp_path))
    feed: asyncio.Queue[bytes] = asyncio.Queue()

    async def frames(hass, client, every):
        while True:
            yield await feed.get()

    monkeypatch.setattr(views_module, "frames", frames)
    entry = await _setup(hass, aioclient_mock)
    views = entry.runtime_data.views
    await _robot(hass, entry, "cleaning")
    assert views._task is not None
    hass.config_entries.async_update_entry(entry, options={**entry.options, CONF_HOUSE_FRAMES: False})
    await hass.async_block_till_done()
    assert views._task is None
    views.on_map({"robot": [1000, 2000, 90]})
    await feed.put(jpeg(body=b"after off"))
    # A frame already on its way when it was turned off isn't kept either.
    await views.keep(jpeg(body=b"late"), (1000, 2000, 90))
    await hass.async_block_till_done()
    assert not views.views
    assert not [n for n in pictures_module.pictures(hass, entry.entry_id) if "-view-" in n]
    await _robot(hass, entry, "docked")
    assert not entry.runtime_data.map.message.get("views")


async def test_frames_wait_for_a_pose_only_as_long_as_one_could_place_them(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, tmp_path, monkeypatch, clock: list[float]
) -> None:
    """A frame every second; while the map stops, those older than the farthest apart two poses placing one go."""
    monkeypatch.setattr(hass.config, "config_dir", str(tmp_path))
    feed: asyncio.Queue[bytes] = asyncio.Queue()

    async def frames(hass, client, every):
        assert every == views_module.EVERY == 1
        while True:
            yield await feed.get()

    monkeypatch.setattr(views_module, "frames", frames)
    entry = await _setup(hass, aioclient_mock)
    views = entry.runtime_data.views
    await _robot(hass, entry, "cleaning")
    views.on_map({"robot": [0, 0, 0]})
    for k in range(30):
        clock[0] = 1001.0 + k
        await feed.put(jpeg(body=bytes([k])))
        await _until(lambda k=k: len(views._pending) and views._pending[-1][1].endswith(bytes([k]) + b"\xff\xd9"))
    # Fed at 1001…1030, each showing 0.7 s earlier: the last 16 s of them wait.
    assert [round(t + views_module.LAG) for t, _ in views._pending] == list(range(1015, 1031))
    clock[0] = 1031.0
    views.on_map({"robot": [0, 0, 0]})  # 31 s after the one before: too far apart, nothing placed
    await hass.async_block_till_done()
    assert not views.views and not views._pending
    await _robot(hass, entry, "docked")
