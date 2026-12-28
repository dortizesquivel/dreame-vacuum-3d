"""A made-up Valetudo robot: a two-room flat, its state and its capabilities (no real home in here)."""

from __future__ import annotations

import json
from typing import Any

SYSTEM_ID = "BrightCleverFish"
HOST = "192.0.2.10"
BASE = f"http://{HOST}/api/v2"

CAPABILITIES = [
    "BasicControlCapability",
    "MapSegmentationCapability",
    "ZoneCleaningCapability",
    "LocateCapability",
    "FanSpeedControlCapability",
    "WaterUsageControlCapability",
    "OperationModeControlCapability",
    "AutoEmptyDockManualTriggerCapability",
    "MapSegmentRenameCapability",
    "DuststreamingCapability",
    "SpeakerVolumeControlCapability",
    "SpeakerTestCapability",
    "VoicePackManagementCapability",
    "CombinedVirtualRestrictionsCapability",
    "ObstacleImagesCapability",
    "MapSegmentEditCapability",
    "CurrentStatisticsCapability",
]
PRESETS = {
    "FanSpeedControlCapability": ["low", "medium", "high", "max"],
    "WaterUsageControlCapability": ["low", "medium", "high"],
    "OperationModeControlCapability": ["mop", "vacuum", "vacuum_and_mop"],
}


# What the robot has: a wall and one zone of each kind (Valetudo's coordinates, cm, y down).
RESTRICTIONS: dict[str, Any] = {
    "__class": "ValetudoVirtualRestrictions",
    "virtualWalls": [{"points": {"pA": {"x": 600, "y": 500}, "pB": {"x": 600, "y": 550}}}],
    "restrictedZones": [
        {
            "points": {
                "pA": {"x": 500, "y": 500},
                "pB": {"x": 520, "y": 500},
                "pC": {"x": 520, "y": 510},
                "pD": {"x": 500, "y": 510},
            },
            "type": "regular",
        },
        {
            "points": {
                "pA": {"x": 520, "y": 500},
                "pB": {"x": 540, "y": 500},
                "pC": {"x": 540, "y": 510},
                "pD": {"x": 520, "y": 510},
            },
            "type": "mop",
        },
    ],
}


def rows(x: int, y0: int, y1: int, n: int) -> list[int]:
    """compressedPixels for the rows y0..y1, each a run of n pixels from x."""
    out: list[int] = []
    for y in range(y0, y1 + 1):
        out += [x, y, n]
    return out


def vmap(*, path: list[float] | None = None, kitchen: str = "Kitchen", active: bool = False) -> dict[str, Any]:
    """Room 1 "Kitchen" is pixels x 100-119, y 100-109; room 2 is x 120-129, y 100-104; walls above and below."""
    return {
        "__class": "ValetudoMap",
        "metaData": {"version": 2, "vendorMapId": 7},
        "size": {"x": 6554, "y": 6554},
        "pixelSize": 5,
        "layers": [
            {"__class": "MapLayer", "type": "wall", "metaData": {}, "compressedPixels": [100, 99, 30, 100, 110, 30]},
            {
                "__class": "MapLayer",
                "type": "segment",
                "metaData": {"segmentId": "1", "name": kitchen, "active": False, "area": 50000},
                "compressedPixels": rows(100, 100, 109, 20),
            },
            {
                "__class": "MapLayer",
                "type": "segment",
                "metaData": {"segmentId": "2", "active": active, "area": 12500},
                "compressedPixels": rows(120, 100, 104, 10),
            },
            {"__class": "MapLayer", "type": "segment", "metaData": {"segmentId": "x"}, "compressedPixels": []},
            {"__class": "MapLayer", "type": "unknown", "metaData": {}, "compressedPixels": [1, 1, 1]},
        ],
        "entities": [
            {"__class": "PointMapEntity", "type": "robot_position", "points": [550, 520], "metaData": {"angle": 90}},
            {"__class": "PointMapEntity", "type": "charger_location", "points": [505, 505], "metaData": {"angle": 0}},
            {"__class": "PathMapEntity", "type": "path", "points": path or [550, 520, 560, 520], "metaData": {}},
            {
                "__class": "PointMapEntity",
                "type": "obstacle",
                "points": [600, 510],
                "metaData": {"label": "Shoes (96%)", "id": "0f1e2d3c-aaaa", "image": "/data/record/1.jpg"},
            },
            {
                "__class": "PolygonMapEntity",
                "type": "active_zone",
                "points": [500, 500, 550, 500, 550, 530, 500, 530],
                "metaData": {},
            },
            {"__class": "LineMapEntity", "type": "virtual_wall", "points": [600, 500, 600, 550], "metaData": {}},
            {
                "__class": "PolygonMapEntity",
                "type": "no_go_area",
                "points": [500, 500, 520, 500, 520, 510, 500, 510],
                "metaData": {},
            },
            {
                "__class": "PolygonMapEntity",
                "type": "no_mop_area",
                "points": [520, 500, 540, 500, 540, 510, 520, 510],
                "metaData": {},
            },
        ],
    }


def attributes(status: str = "docked", **extra: Any) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = [
        {"__class": "StatusStateAttribute", "value": status, "flag": extra.get("flag", "none")},
        {
            "__class": "BatteryStateAttribute",
            "level": extra.get("level", 87),
            "flag": extra.get("battery_flag", "charging"),
        },
        {"__class": "PresetSelectionStateAttribute", "type": "fan_speed", "value": "medium"},
        {"__class": "PresetSelectionStateAttribute", "type": "water_grade", "value": "low"},
        {"__class": "PresetSelectionStateAttribute", "type": "operation_mode", "value": extra.get("mode", "vacuum")},
        {"__class": "AttachmentStateAttribute", "type": "mop", "attached": True},
        {"__class": "AttachmentStateAttribute", "type": "watertank", "attached": True},
    ]
    if "dock" in extra:
        out.append({"__class": "DockStatusStateAttribute", "value": extra["dock"]})
    if "error" in extra:
        out[0]["error"] = {"severity": {"kind": "permanent", "level": "error"}, "message": extra["error"]}
    return out


def sse(event: str, data: Any) -> bytes:
    return f": sse-keep-alive\n\nevent: {event}\ndata: {json.dumps(data)}\n\n".encode()


def voice(language: str = "en", status: str = "idle") -> dict[str, Any]:
    status_class = "ValetudoVoicePackOperationStatus"
    return {"currentLanguage": language, "operationStatus": {"__class": status_class, "type": status}}


def mock_robot(
    aioclient_mock: Any,
    *,
    state: list[dict[str, Any]] | None = None,
    map_data: Any = None,
    language: str = "en",
    voice_status: str = "idle",
) -> None:
    """Register the fake robot's API on Home Assistant's aiohttp mocker."""
    aioclient_mock.get(f"{BASE}/valetudo", json={"embedded": True, "systemId": SYSTEM_ID})
    aioclient_mock.get(f"{BASE}/valetudo/version", json={"release": "2026.10.0", "commit": "abc"})
    aioclient_mock.get(f"{BASE}/robot", json={"manufacturer": "Dreame", "modelName": "X10+", "implementation": "x"})
    aioclient_mock.get(f"{BASE}/robot/capabilities", json=CAPABILITIES)
    for cap, presets in PRESETS.items():
        aioclient_mock.get(f"{BASE}/robot/capabilities/{cap}/presets", json=presets)
    aioclient_mock.get(f"{BASE}/robot/state/attributes", json=state or attributes())
    aioclient_mock.get(f"{BASE}/robot/state/attributes/sse", text="")
    aioclient_mock.get(f"{BASE}/robot/state/map", json=map_data if map_data is not None else vmap())
    aioclient_mock.get(f"{BASE}/robot/state/map/sse", text="")
    aioclient_mock.put(f"{BASE}/robot/capabilities/BasicControlCapability", text="")
    aioclient_mock.get(f"{BASE}/robot/capabilities/SpeakerVolumeControlCapability", json={"volume": 90})
    aioclient_mock.get(f"{BASE}/robot/capabilities/VoicePackManagementCapability", json=voice(language, voice_status))
    aioclient_mock.get(f"{BASE}/robot/capabilities/CombinedVirtualRestrictionsCapability", json=RESTRICTIONS)
    aioclient_mock.get(f"{BASE}/timers", json={})  # none: a test with timers registers its own first
    # The last cleaning: 25 min, 25 m² (Valetudo gives seconds and cm²).
    aioclient_mock.get(
        f"{BASE}/robot/capabilities/CurrentStatisticsCapability",
        json=[{"type": "time", "value": 1500}, {"type": "area", "value": 250000}],
    )
