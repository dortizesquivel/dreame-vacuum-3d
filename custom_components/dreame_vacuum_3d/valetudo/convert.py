"""Valetudo's map JSON → the card's map message (the robot's frame, mm, y up; see device/map.py).

Valetudo's Dreame parser stores a robot point (x, y) in mm as
`x_v = round((x + 32768) / 10)` and `y_v = 6554 - round((y + 32768) / 10)` (cm, y down), and a robot
angle a (° counter-clockwise from +x) as `(90 - a) mod 360` (° clockwise from up). This undoes both.
Layer pixels are `pixelSize` cm squares; pixel (px, py) covers x_v ∈ [px·p, (px+1)·p) and the same for y.
"""

from __future__ import annotations

from dataclasses import dataclass, field
import math
import re
from typing import Any
import zlib

WALL = "255"
FLOOR = "254"
X0 = 32768  # x_mm = x_v·10 - X0
Y0 = 32772  # y_mm = Y0 - y_v·10  (6554·10 - 32768)

# The operation mode preset → the path stroke mode the card draws.
STROKE_MODE = {"vacuum": "vacuum", "mop": "mop", "vacuum_and_mop": "both"}
# Valetudo's restricted zone entities → the card's names for them.
RESTRICTED = {"no_go_area": "no_go", "no_mop_area": "no_mop"}
_CONFIDENCE = re.compile(r"\s*\((\d+)\s*%\)\s*$")
# What Valetudo calls what the robot's camera recognised (its DreameConst AI classifier names) → the card's names for
# them, which the cloud backend uses too. Anything else keeps Valetudo's name, and the card shows it as it is.
THINGS = {
    "Shoes": "shoes",
    "Sock": "sock",
    "Cable": "wire",
    "Toy": "toy",
    "Feces": "pet_waste",
    "Trash Can": "trash_can",
    "Fabric": "fabric",
    "Power Strip": "power_strip",
    "Bathroom Scale": "scale",
    "Stain": "stain",
    "Stubborn stain": "stain",
    "Solid liquid": "liquid_stain",
    "Pet": "pet",
    "Pet Bowl": "food_bowl",
    "Pet house": "pet_bed",
    "Furniture Leg": "leg",
    "Black Desk Leg": "leg",
    "Particles area": "particles",
    "Cleaner": "cleaning_tools",
    "Sweeper": "cleaning_tools",
    "Pedestal": "pedestal",
    "Bottle": "bottle",
    "Flower pot": "flower_pot",
    "Yoga mat": "yoga_mat",
    "Obstacle": "obstacle",
    "Ambiguous Other": "obstacle",
}
# Not something on the floor: the dock and its way in, which the camera sees too.
NOT_THINGS = {"Dock", "Dock Entrance"}


def point(x_v: float, y_v: float) -> tuple[int, int]:
    """A Valetudo point (cm, y down) in the robot's frame (mm, y up)."""
    return round(x_v * 10 - X0), round(Y0 - y_v * 10)


def angle(a_v: float) -> int:
    """A Valetudo angle (° clockwise from up) as the robot's (° counter-clockwise from +x)."""
    return round(90 - a_v) % 360


@dataclass
class Converted:
    """One Valetudo map, as the card's two message parts and what's needed to place the robot."""

    rooms_part: dict[str, Any]
    pose_part: dict[str, Any]
    segment_at: dict[tuple[int, int], int] = field(default_factory=dict)


def convert(vmap: dict[str, Any], operation_mode: str | None = None) -> Converted:
    """Convert a whole ValetudoMap. Raises ValueError if it isn't one."""
    if not isinstance(vmap, dict) or not isinstance(vmap.get("layers"), list):
        raise ValueError("not a Valetudo map")
    p = int(vmap.get("pixelSize") or 5)
    size = p * 10
    layers = [layer for layer in vmap["layers"] if isinstance(layer, dict)]

    runs: dict[str, list[tuple[int, int, int]]] = {}
    names: dict[str, str | None] = {}
    active: list[int] = []
    for layer in layers:
        kind = layer.get("type")
        meta = layer.get("metaData") or {}
        if kind == "segment":
            sid = str(meta.get("segmentId", ""))
            if not sid.isdigit():
                continue
            key = sid
            names[key] = meta.get("name") or None
            if meta.get("active"):
                active.append(int(sid))
        elif kind == "wall":
            key = WALL
        elif kind == "floor":
            key = FLOOR
        else:
            continue
        cp = layer.get("compressedPixels") or []
        runs.setdefault(key, []).extend(
            (int(cp[i]), int(cp[i + 1]), int(cp[i + 2])) for i in range(0, len(cp) - 2, 3) if cp[i + 2] > 0
        )

    entities = [e for e in vmap.get("entities") or [] if isinstance(e, dict)]
    robot = _pose(entities, "robot_position")
    dock = _pose(entities, "charger_location")

    if runs:
        px_min = min(x for r in runs.values() for x, _, _ in r)
        px_max = max(x + n - 1 for r in runs.values() for x, _, n in r)
        py_min = min(y for r in runs.values() for _, y, _ in r)
        py_max = max(y for r in runs.values() for _, y, _ in r)
    else:
        px_min = px_max = py_min = py_max = 0
    left = px_min * size - X0
    top = Y0 - (py_max + 1) * size
    grid = {"left": left, "top": top, "size": size, "width": px_max - px_min + 1, "height": py_max - py_min + 1}

    cells: dict[str, list[int]] = {}
    segment_at: dict[tuple[int, int], int] = {}
    for key, key_runs in runs.items():
        flat: list[int] = []
        for x, y, n in sorted(key_runs, key=lambda r: (py_max - r[1], r[0])):
            flat += [x - px_min, py_max - y, n]
            if key.isdigit() and key not in (WALL, FLOOR):
                for dx in range(n):
                    segment_at[(x + dx, y)] = int(key)
        cells[key] = flat

    rooms: dict[str, dict[str, Any]] = {}
    for key in sorted((k for k in runs if k not in (WALL, FLOOR)), key=int):
        cx, cy = _anchor(runs[key])
        rooms[key] = {
            "name": names.get(key),
            "type": 0,
            "x": round(left + (cx - px_min + 0.5) * size),
            "y": round(top + (py_max - cy + 0.5) * size),
        }

    meta = vmap.get("metaData") or {}
    rooms_part = {
        "map_id": int(meta.get("vendorMapId") or 1),
        "grid": grid,
        "cells": cells,
        "rooms": rooms,
        "restrictions": restrictions(entities),
    }

    mode = STROKE_MODE.get(operation_mode or "", "vacuum")
    path = []
    for e in entities:
        if e.get("type") == "path":
            pts = e.get("points") or []
            stroke = [list(point(pts[i], pts[i + 1])) for i in range(0, len(pts) - 1, 2)]
            if stroke:
                path.append({"mode": mode, "points": stroke})

    room = None
    if robot is not None:
        room = segment_at.get((math.floor((robot[0] + X0) / size), math.floor((Y0 - robot[1]) / size)))

    zones = [_bbox(e.get("points") or []) for e in entities if e.get("type") == "active_zone"]
    pose_part: dict[str, Any] = {
        "robot": list(robot) if robot else (list(dock) if dock else None),
        "dock": list(dock) if dock else None,
        "path": path,
        "room": room,
        "active": sorted(active),
        "zones": [z for z in zones if z],
        "obstacles": [
            o
            for e in entities
            if e.get("type") == "obstacle" and len(e.get("points") or []) >= 2
            for o in [_obstacle(e)]
            if o["type"] not in NOT_THINGS
        ],
        "furniture": [],
        "new_cells": [],
    }
    return Converted(rooms_part, pose_part, segment_at)


def restrictions(entities: list[dict[str, Any]]) -> dict[str, list[list[Any]]]:
    """The virtual walls ([x0, y0, x1, y1]) and the no-go and no-mop zones (their corners, [[x, y], …])."""
    out: dict[str, list[list[Any]]] = {"walls": [], "no_go": [], "no_mop": []}
    for e in entities:
        pts = e.get("points") or []
        xy = [list(point(pts[i], pts[i + 1])) for i in range(0, len(pts) - 1, 2)]
        kind = e.get("type")
        if kind == "virtual_wall" and len(xy) == 2:
            out["walls"].append(xy[0] + xy[1])
        elif kind in RESTRICTED and len(xy) >= 3:
            out[RESTRICTED[kind]].append(xy)
    return out


def _pose(entities: list[dict[str, Any]], kind: str) -> tuple[int, int, int] | None:
    for e in entities:
        pts = e.get("points") or []
        if e.get("type") == kind and len(pts) >= 2:
            x, y = point(pts[0], pts[1])
            return x, y, angle((e.get("metaData") or {}).get("angle") or 0)
    return None


def _anchor(runs: list[tuple[int, int, int]]) -> tuple[int, int]:
    """The room's pixel nearest its centroid (a label anchor that's inside the room)."""
    count = sum(n for _, _, n in runs)
    mx = sum((x + (n - 1) / 2) * n for x, _, n in runs) / count
    my = sum(y * n for _, y, n in runs) / count
    best = (math.inf, runs[0][0], runs[0][1])
    for x, y, n in runs:
        px = min(max(round(mx), x), x + n - 1)
        d = (px - mx) ** 2 + (y - my) ** 2
        if d < best[0]:
            best = (d, px, y)
    return best[1], best[2]


def _bbox(pts: list[float]) -> list[int] | None:
    if len(pts) < 4:
        return None
    xy = [point(pts[i], pts[i + 1]) for i in range(0, len(pts) - 1, 2)]
    xs, ys = [p[0] for p in xy], [p[1] for p in xy]
    return [min(xs), min(ys), max(xs), max(ys)]


def _obstacle(e: dict[str, Any]) -> dict[str, Any]:
    pts = e["points"]
    x, y = point(pts[0], pts[1])
    meta = e.get("metaData") or {}
    label = str(meta.get("label") or "obstacle")
    m = _CONFIDENCE.search(label)
    image = str(meta["image"]) if meta.get("id") and meta.get("image") else None
    return {
        "x": x,
        "y": y,
        "type": THINGS.get(name := _CONFIDENCE.sub("", label).strip(), name) or "obstacle",
        "code": None,
        "confidence": int(m.group(1)) if m else None,
        "source": "camera",
        "ignored": False,
        # The photo the robot took of it, by the id Valetudo serves it under (only when there is one).
        "photo": str(meta["id"]) if image else None,
        # Which photo it is: the id only says what is where, so another thing of its kind on the spot has the same.
        "taken": f"{zlib.crc32(image.encode()):08x}" if image else None,
    }


def path_update(old: list[dict[str, Any]] | None, new: list[dict[str, Any]]) -> dict[str, Any]:
    """`{"path_tail": …}` when `new` only extends `old`, else `{"path": new}`."""
    if not old:
        return {"path": new}
    k = len(old)
    if len(new) < k or new[: k - 1] != old[: k - 1]:
        return {"path": new}
    last_old, last_new = old[-1], new[k - 1]
    if last_new["mode"] != last_old["mode"] or last_new["points"][: len(last_old["points"])] != last_old["points"]:
        return {"path": new}
    tail = []
    extra = last_new["points"][len(last_old["points"]) :]
    if extra:
        tail.append({"mode": last_new["mode"], "points": extra, "joins": True})
    tail += new[k:]
    return {"path_tail": tail}


def to_valetudo(x: float, y: float) -> dict[str, int]:
    """A robot point (mm, y up) as a Valetudo command coordinate (cm, y down)."""
    return {"x": round((x + X0) / 10), "y": 6554 - round((y + X0) / 10)}


def rect_points(x0: float, y0: float, x1: float, y1: float) -> dict[str, dict[str, int]]:
    """A rectangle (robot mm, any two opposite corners) as Valetudo's four corners, clockwise from top left."""
    a, c = to_valetudo(min(x0, x1), max(y0, y1)), to_valetudo(max(x0, x1), min(y0, y1))
    return {"pA": a, "pB": {"x": c["x"], "y": a["y"]}, "pC": c, "pD": {"x": a["x"], "y": c["y"]}}


def line_points(x0: float, y0: float, x1: float, y1: float) -> dict[str, dict[str, int]]:
    """A line (robot mm) as Valetudo's two ends."""
    return {"pA": to_valetudo(x0, y0), "pB": to_valetudo(x1, y1)}
