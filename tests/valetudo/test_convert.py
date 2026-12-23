"""Valetudo's map → the card's message."""

from __future__ import annotations

import pytest

from custom_components.dreame_vacuum_3d.valetudo.convert import (
    angle,
    convert,
    line_points,
    path_update,
    point,
    rect_points,
    restrictions,
    to_valetudo,
)
from tests.valetudo.fake import vmap


def test_points_and_angles_round_trip() -> None:
    assert point(3276.8, 3277.2) == (0, 0)
    assert to_valetudo(*point(550, 520)) == {"x": 550, "y": 520}
    # Valetudo: clockwise from up; the robot: counter-clockwise from +x.
    assert angle(90) == 0
    assert angle(0) == 90
    assert angle(180) == 270
    assert angle(270) == 180


def test_whole_map() -> None:
    c = convert(vmap(active=True), "vacuum_and_mop")
    rooms, pose = c.rooms_part, c.pose_part
    assert rooms["map_id"] == 7
    assert rooms["grid"] == {"left": 100 * 50 - 32768, "top": 32772 - 111 * 50, "size": 50, "width": 30, "height": 12}
    assert set(rooms["cells"]) == {"1", "2", "255"}
    # Row 0 is the smallest y, the last Valetudo row (y down): wall row 110 becomes row 0, 99 becomes row 11.
    assert rooms["cells"]["255"] == [0, 0, 30, 0, 11, 30]
    assert rooms["cells"]["2"][:3] == [20, 6, 10]
    assert len(rooms["cells"]["1"]) == 30
    assert rooms["rooms"]["1"]["name"] == "Kitchen"
    assert rooms["rooms"]["2"]["name"] is None
    for rid, (x0, x1, y0, y1) in {"1": (100, 119, 100, 109), "2": (120, 129, 100, 104)}.items():
        r = rooms["rooms"][rid]
        assert x0 * 50 - 32768 <= r["x"] <= (x1 + 1) * 50 - 32768
        assert 32772 - (y1 + 1) * 50 <= r["y"] <= 32772 - y0 * 50

    assert pose["robot"] == [550 * 10 - 32768, 32772 - 5200, 0]
    assert pose["dock"] == [5050 - 32768, 32772 - 5050, 90]
    assert pose["room"] == 1
    assert pose["active"] == [2]
    assert pose["path"] == [{"mode": "both", "points": [[-27268, 27572], [-27168, 27572]]}]
    assert pose["zones"] == [[-27768, 27472, -27268, 27772]]
    assert pose["obstacles"] == [
        {
            "x": -26768,
            "y": 27672,
            "type": "shoes",  # Valetudo's "Shoes (96%)", by the card's name
            "code": None,
            "confidence": 96,
            "source": "camera",
            "ignored": False,
            "photo": "0f1e2d3c-aaaa",
            "taken": "0091e7bd",  # which photo: /data/record/1.jpg
        }
    ]
    assert pose["furniture"] == [] and pose["new_cells"] == []


def test_restrictions() -> None:
    r = convert(vmap()).rooms_part["restrictions"]
    assert r["walls"] == [[*point(600, 500), *point(600, 550)]]
    assert r["no_go"] == [[list(point(x, y)) for x, y in ((500, 500), (520, 500), (520, 510), (500, 510))]]
    assert len(r["no_mop"]) == 1 and r["no_mop"][0][0] == list(point(520, 500))
    # Too few points, or a kind the card doesn't draw: left out.
    assert restrictions(
        [
            {"type": "virtual_wall", "points": [1, 2]},
            {"type": "no_go_area", "points": [1, 2, 3, 4]},
            {"type": "carpet", "points": [1, 2, 3, 4, 5, 6]},
            {"type": "no_mop_area"},
        ]
    ) == {"walls": [], "no_go": [], "no_mop": []}


def test_rectangles_and_lines_to_valetudo() -> None:
    # Any two opposite corners give the same rectangle, clockwise from Valetudo's top left (y down).
    a = rect_points(*point(500, 510), *point(520, 500))
    assert a == rect_points(*point(520, 500), *point(500, 510))
    assert [(p["x"], p["y"]) for p in a.values()] == [(500, 500), (520, 500), (520, 510), (500, 510)]
    assert line_points(*point(600, 500), *point(600, 550)) == {"pA": {"x": 600, "y": 500}, "pB": {"x": 600, "y": 550}}


def test_odd_maps() -> None:
    with pytest.raises(ValueError):
        convert({"layers": None})
    with pytest.raises(ValueError):
        convert([])  # type: ignore[arg-type]
    empty = convert({"layers": [], "entities": [{"type": "obstacle", "points": [1, 2], "metaData": {"label": ""}}]})
    assert empty.rooms_part["grid"]["width"] == 1
    assert empty.pose_part["robot"] is None and empty.pose_part["dock"] is None
    assert empty.pose_part["obstacles"][0]["type"] == "obstacle"
    assert empty.pose_part["obstacles"][0]["confidence"] is None
    assert empty.pose_part["obstacles"][0]["photo"] is None  # no photo of it
    # No robot: it's drawn on the dock. A zone with too few points is dropped.
    m = vmap()
    m["entities"] = [e for e in m["entities"] if e["type"] != "robot_position"]
    m["entities"].append({"type": "active_zone", "points": [1, 2]})
    c = convert(m)
    assert c.pose_part["robot"] == c.pose_part["dock"]
    assert c.pose_part["room"] is None
    assert len(c.pose_part["zones"]) == 1
    assert c.pose_part["path"][0]["mode"] == "vacuum"


def test_path_updates() -> None:
    a = [{"mode": "vacuum", "points": [[0, 0], [1, 0]]}]
    assert path_update(None, a) == {"path": a}
    assert path_update(a, a) == {"path_tail": []}
    longer = [{"mode": "vacuum", "points": [[0, 0], [1, 0], [2, 0]]}]
    assert path_update(a, longer) == {"path_tail": [{"mode": "vacuum", "points": [[2, 0]], "joins": True}]}
    more = [*a, {"mode": "mop", "points": [[5, 5]]}]
    assert path_update(a, more) == {"path_tail": [{"mode": "mop", "points": [[5, 5]]}]}
    # A path that doesn't extend the old one is sent whole.
    assert path_update(longer, a) == {"path": a}
    assert path_update(a, [{"mode": "mop", "points": [[0, 0], [1, 0]]}])["path"]
    assert path_update(more, [{"mode": "vacuum", "points": [[9, 9]]}, *more[1:]])["path"]
    assert path_update(a, [])["path"] == []


def test_obstacles_by_the_cards_names() -> None:
    """Valetudo's names for what the camera saw become the card's; the dock isn't one; others keep theirs."""

    def obstacle(label: str) -> dict:
        return {"type": "obstacle", "points": [600, 500], "metaData": {"label": label}}

    labels = ["Feces (88%)", "Cable", "Furniture Leg (70%)", "Pedestal (60%)", "Dock (99%)", "Dock Entrance", "Mirror"]
    got = convert({"layers": [], "entities": [obstacle(x) for x in labels]}).pose_part["obstacles"]
    assert [(o["type"], o["confidence"]) for o in got] == [
        ("pet_waste", 88),
        ("wire", None),
        ("leg", 70),
        ("pedestal", 60),
        ("Mirror", None),
    ]
