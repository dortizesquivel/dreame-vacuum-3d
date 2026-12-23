"""What the AI makes of a Valetudo robot's pictures (docs/AI.md).

With an AI task chosen in the robot's options:

- each obstacle the robot photographs is described (what it is, whether to pick it up, whether it's a pet's mess),
  and a pet's mess gets a no-go zone around it and a warning at once;
- while it cleans (with the inventory on), a frame of its camera now and then says what is where in each room, under
  the furniture too, and whether there's a stain or water on the floor;
- after each cleaning, a summary says what it did and what is left to pick up;
- before a cleaning Valetudo has a timer for, a notice says what to pick up first;
- when it stops on an error, the camera's picture says what probably happened and what to do.

Nothing here talks to a model: ai.py hands the pictures to Home Assistant's AI task.
"""

from __future__ import annotations

import asyncio
import contextlib
from datetime import UTC, datetime, timedelta
import logging
import math
import time
from typing import Any

from homeassistant.components.http.auth import async_sign_path
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_point_in_utc_time, async_track_time_interval
from homeassistant.helpers.storage import Store

from ..ai import AIError, ask, language
from ..const import (
    CONF_AI_INVENTORY,
    CONF_AI_LEAD,
    CONF_AI_NOTIFY,
    CONF_AI_PET_ZONES,
    CONF_AI_TASK,
    CONF_CAMERA,
    DEFAULT_AI_LEAD,
    DOMAIN,
    EVENT_AI,
)
from ..pictures import picture_url, prune_pictures, save_picture
from .client import ValetudoClient, ValetudoError
from .convert import rect_points
from .coordinator import ValetudoCoordinator
from .frames import FrameError, frames, lasting, one_frame
from .history import CLEANING, OVER, ValetudoHistory
from .live_map import ValetudoLiveMap
from .stream import PHOTO_ID

_LOGGER = logging.getLogger(__name__)

CAP = "/robot/capabilities/"
PHOTOS = "ObstacleImagesCapability"
RESTRICTIONS = "CombinedVirtualRestrictionsCapability"
FRAME_EVERY = 20  # s between the camera's frames while it cleans
MIN_MOVE = 600  # mm the robot moves, or
MIN_TURN = 40  # ° it turns, for a new frame to be looked at (or another room)
PET_ZONE = 300  # mm: half the side of the no-go zone around a pet's mess
KEEP_DAYS = 30  # what was seen, and its pictures, are kept this long
KEEP_OBSTACLES = 300
ANOTHER_AFTER = 3 * 3600  # s: a new photo on a spot this long after the last one shows another thing, not the same
TIMERS_EVERY = timedelta(minutes=30)
DESCRIBE_TIMEOUT = 120  # s for one obstacle (its photo and the model's answer): a local model loading can take a while
RETRY_AFTER = (60, 300)  # s before an obstacle that couldn't be described is tried again; then not this run


def yes(value: Any, default: bool = False) -> bool:
    """A yes or no from a model's JSON, which small models sometimes quote ("false") or spell out ("no")."""
    if value is None:
        return default
    if isinstance(value, str):
        said = value.strip().lower()
        if said in ("true", "yes", "si", "sí", "1"):
            return True
        if said in ("false", "no", "0", ""):
            return False
        return default
    return bool(value)


NO_PEOPLE = "Never describe people or what they do; leave anyone in the picture out."

OBSTACLE_PROMPT = (
    """This photo was taken by a robot vacuum, from the floor, of something in its way that it went \
around. The robot called it "{label}"{room}.
Answer only with JSON, in {language}:
{{"thing": "a short name for it", "description": "one sentence: what it is and where it lies",
"pick_up": true if a person should pick it up off the floor (clothes, shoes, toys, loose cables, papers, bags...),
"pet_waste": true only if it looks like a pet's poop or vomit,
"avoid": true if the robot should keep going around it, false if it can go over it without harm}}
"""
    + NO_PEOPLE
)

FRAME_PROMPT = (
    """A frame from a robot vacuum's camera, 9 cm above the floor{room}.
List what can be seen that the people living here could want to find: loose things (clothes, shoes, toys, remotes, \
keys, bags, backpacks, cables, papers...), and the furniture and appliances that help to place them.
Answer only with JSON, in {language}:
{{"items": [{{"name": "short name", "where": "where it is, in a few words (e.g. under the sofa, by the door)",
"under_furniture": true if it is under a piece of furniture (bed, sofa, wardrobe...) where it can't be seen without \
crouching, "on_floor": true if it is on the floor, "pick_up": true if a person should pick it up}}],
"stain": "a stain or dirt on the floor, in a few words" or null,
"water": "water or spilled liquid on the floor, in a few words" or null}}
If nothing can be made out (dark or blurred), answer {{"items": []}}. """
    + NO_PEOPLE
)

SUMMARY_PROMPT = """Write a short notification, in {language}, for the people of the house, about the cleaning \
their robot vacuum just finished. Plain text, no markdown, at most 6 short lines: first what it cleaned, how long \
and how much; then, if any, what is left to pick up, grouped by room, saying which things are under furniture; then \
any stain or water seen. Don't make up anything that isn't in the data.
Data: {data}"""

ERROR_PROMPT = (
    """A robot vacuum stopped with this error: "{error}". The picture is what its camera sees now, from \
9 cm above the floor{room}. In {language}, in two or three short sentences of plain text, say what probably \
happened and what a person should do to fix it. """
    + NO_PEOPLE
)

type Record = dict[str, Any]


class ValetudoAI:
    """The AI's work for one robot, and what it has seen (kept in `.storage`, the pictures beside it)."""

    def __init__(
        self,
        hass: HomeAssistant,
        entry: ConfigEntry,
        coordinator: ValetudoCoordinator,
        client: ValetudoClient,
        live_map: ValetudoLiveMap,
        history: ValetudoHistory,
        store: Store[dict[str, Any]],
    ) -> None:
        self._hass, self._entry, self._coordinator, self._client = hass, entry, coordinator, client
        self._map, self._history, self._store = live_map, history, store
        self.obstacles: dict[str, Record] = {}  # by photo id
        self.sightings: list[Record] = []  # what a frame showed, oldest first
        self.findings: list[Record] = []  # stains and water, oldest first
        self.summaries: dict[int, Record] = {}  # by the cleaning's start
        self._queue: asyncio.Queue[str] = asyncio.Queue()
        self._queued: set[str] = set()
        # Each photo being described, so the card's tap waits for it instead of asking again
        self._describing: dict[str, asyncio.Task[Record | None]] = {}
        # Photos that couldn't be described: how many times, and when to try again (not on every map: each try
        # fetches the photo, and the robot allows few of those, which the card's drawer needs too)
        self._failed: dict[str, tuple[int, float]] = {}
        self._cleaning: float | None = None  # when the cleaning under way started
        self._frames: asyncio.Task[None] | None = None
        self._water_said: set[int | None] = set()  # rooms already warned of water in this cleaning
        self._error: str | None = None
        self._timer_unsubs: list[CALLBACK_TYPE] = []

    # --- options

    @property
    def entry_id(self) -> str:
        return self._entry.entry_id

    @property
    def task(self) -> str | None:
        """The AI task entity chosen in the options; None when the AI is off."""
        return self._entry.options.get(CONF_AI_TASK) or None

    def _option(self, key: str, default: Any) -> Any:
        return self._entry.options.get(key, default)

    @property
    def _camera(self) -> bool:
        return bool(self._option(CONF_CAMERA, False))

    # --- lifecycle

    async def async_load(self) -> None:
        stored = await self._store.async_load() or {}
        self.obstacles = dict(stored.get("obstacles") or {})
        self.sightings = list(stored.get("sightings") or [])
        self.findings = list(stored.get("findings") or [])
        self.summaries = {int(k): v for k, v in (stored.get("summaries") or {}).items()}

    @callback
    def start(self) -> CALLBACK_TYPE:
        """Follow the robot; returns the stop function."""
        worker = self._entry.async_create_background_task(self._hass, self._work(), f"{DOMAIN} ai")
        unsubs = [
            self._coordinator.async_add_listener(self._on_state),
            self._map.listen(self.on_map),
            self._history.listen(self._on_cleaning),
            async_track_time_interval(self._hass, self.read_timers, TIMERS_EVERY),
        ]
        self._entry.async_create_background_task(self._hass, self.read_timers(), f"{DOMAIN} ai timers")
        if self._map.message:  # the map read before this started
            self.on_map(self._map.message)

        def stop() -> None:
            worker.cancel()
            if self._frames:
                self._frames.cancel()
            for unsub in unsubs + self._timer_unsubs:
                unsub()

        return stop

    def _save(self) -> None:
        self._store.async_delay_save(
            lambda: {
                "obstacles": self.obstacles,
                "sightings": self.sightings,
                "findings": self.findings,
                "summaries": {str(k): v for k, v in self.summaries.items()},
            },
            5,
        )

    def _prune(self) -> None:
        cutoff = time.time() - KEEP_DAYS * 86400
        self.sightings = [s for s in self.sightings if s["t"] >= cutoff]
        self.findings = [f for f in self.findings if f["t"] >= cutoff]
        newest = sorted(self.obstacles.values(), key=lambda o: o["t"], reverse=True)[:KEEP_OBSTACLES]
        self.obstacles = {o["photo"]: o for o in newest}
        kept_starts = {c["start"] for c in self._history.cleanings}
        self.summaries = {k: v for k, v in self.summaries.items() if k in kept_starts}
        keep = {r["picture"] for r in [*self.sightings, *self.findings, *self.obstacles.values()] if r.get("picture")}
        self._hass.async_add_executor_job(prune_pictures, self._hass, self._entry.entry_id, keep)

    # --- obstacles

    @callback
    def on_map(self, message: dict[str, Any]) -> None:
        """A map message: its new photographed obstacles are queued to be described."""
        if not self.task:
            return
        now = time.monotonic()
        for o in message.get("obstacles") or []:
            photo = o.get("photo")
            if not photo or self._known(photo, o) or photo in self._queued:
                continue
            tries, again = self._failed.get(photo, (0, 0.0))
            if tries <= len(RETRY_AFTER) and now >= again:
                self._queued.add(photo)
                self._queue.put_nowait(photo)

    async def _work(self) -> None:
        while True:
            photo = await self._queue.get()
            try:
                await self.describe_obstacle(photo)
            except (AIError, ValetudoError) as err:
                _LOGGER.debug("Couldn't describe obstacle %s: %s", photo, err)
            finally:
                self._queued.discard(photo)

    def _gave_up(self, photo: str) -> None:
        tries = self._failed.get(photo, (0, 0.0))[0] + 1
        wait = RETRY_AFTER[tries - 1] if tries <= len(RETRY_AFTER) else 0
        self._failed[photo] = (tries, time.monotonic() + wait)

    def _obstacle(self, photo: str) -> dict[str, Any] | None:
        message = self._map.message or {}
        return next((o for o in message.get("obstacles") or [] if o.get("photo") == photo), None)

    def _known(self, photo: str, o: dict[str, Any] | None) -> Record | None:
        """What the AI said of an obstacle, unless its photo is a later one, of another thing on the same spot."""
        record = self.obstacles.get(photo)
        if record is None or o is None or record.get("taken") in (None, o.get("taken")):
            return record
        return record if time.time() - record["t"] < ANOTHER_AFTER else None

    async def describe_obstacle(self, photo: str) -> Record | None:
        """What an obstacle the robot photographed is (described once, then kept). Raises AIError, ValetudoError.

        Only one on the map now, by its photo's id; asked for while it is being described, the same answer.
        """
        o = self._obstacle(photo)
        if (known := self._known(photo, o)) is not None:
            return known
        if not self.task or not PHOTO_ID.match(photo) or o is None:
            return None
        if (pending := self._describing.get(photo)) is None:
            pending = self._describing[photo] = self._entry.async_create_background_task(
                self._hass, self._describe(photo, o), f"{DOMAIN} ai obstacle"
            )
            pending.add_done_callback(lambda _: self._describing.pop(photo, None))
        return await asyncio.shield(pending)

    async def _describe(self, photo: str, o: dict[str, Any]) -> Record | None:
        try:
            async with asyncio.timeout(DESCRIBE_TIMEOUT):
                return await self._describe_now(photo, o)
        except TimeoutError as err:
            self._gave_up(photo)
            raise AIError(f"No answer in {DESCRIBE_TIMEOUT} s") from err
        except AIError, ValetudoError:
            self._gave_up(photo)
            raise

    async def _describe_now(self, photo: str, o: dict[str, Any]) -> Record | None:
        if not (task := self.task):
            return None
        image = await self._client.get_bytes(f"{CAP}{PHOTOS}/img/{photo}")
        room = self._map.room_at(o["x"], o["y"]) if "x" in o else None
        answer = await ask(
            self._hass,
            task,
            "Dreame obstacle",
            OBSTACLE_PROMPT.format(
                label=str(o.get("type") or "obstacle").replace("_", " "),
                room=self._in_room(room),
                language=language(self._hass),
            ),
            [image],
        )
        if not isinstance(answer, dict):
            raise AIError(f"Not an answer: {answer!r:.80}")
        now = time.time()
        picture = await self._hass.async_add_executor_job(
            save_picture, self._hass, self._entry.entry_id, "obstacle", image, now
        )
        record: Record = {
            "photo": photo,
            "taken": o.get("taken"),
            "t": now,
            "thing": str(answer.get("thing") or str(o.get("type") or "").replace("_", " ")),
            "description": str(answer.get("description") or ""),
            "pick_up": yes(answer.get("pick_up")),
            "pet_waste": yes(answer.get("pet_waste")),
            "avoid": yes(answer.get("avoid"), default=True),
            "room": room,
            "x": o.get("x"),
            "y": o.get("y"),
            "picture": picture,
        }
        self.obstacles[photo] = record
        self._save()
        if record["pet_waste"]:
            await self._pet_waste(record)
        return record

    async def _pet_waste(self, record: Record) -> None:
        """A pet's mess: a no-go zone around it (if the options allow), and a warning now."""
        zoned = False
        if (
            self._option(CONF_AI_PET_ZONES, True)
            and record["x"] is not None
            and RESTRICTIONS in self._coordinator.capabilities
        ):
            x, y = record["x"], record["y"]
            try:
                now = await self._client.get(f"{CAP}{RESTRICTIONS}") or {}
                zone = {
                    "points": rect_points(x - PET_ZONE, y - PET_ZONE, x + PET_ZONE, y + PET_ZONE),
                    "type": "regular",
                }
                await self._client.put(
                    f"{CAP}{RESTRICTIONS}",
                    {
                        "virtualWalls": now.get("virtualWalls", []),
                        "restrictedZones": [*now.get("restrictedZones", []), zone],
                    },
                )
                zoned = True
            except ValetudoError as err:
                _LOGGER.warning("Couldn't put a no-go zone around a pet's mess: %s", err)
        await self._tell(
            "pet_waste",
            self._t("pet_waste_title"),
            self._t("pet_waste_zoned" if zoned else "pet_waste", room=self._map.room_name(record["room"]) or "?"),
            picture=record["picture"],
            items=[record],
        )

    # --- the robot's state: frames while it cleans, the error it stops on

    @callback
    def _on_state(self) -> None:
        state = self._coordinator.data
        if state is None:
            return
        if state.status in CLEANING and self._cleaning is None:
            self._cleaning = time.time()
            self._water_said = set()
            self.follow_options()
        elif state.status in OVER and self._cleaning is not None:
            self._cleaning = None
            self.follow_options()
        error = state.error if (state.status == "error" or state.error) else None
        if error and error != self._error and self.task:
            self._entry.async_create_background_task(self._hass, self.explain_error(error), f"{DOMAIN} ai error")
        self._error = error

    @callback
    def follow_options(self) -> None:
        """Look through the camera while it cleans and the options say so: turned off halfway, it stops at once."""
        look = self._cleaning is not None and self.task and self._camera and self._option(CONF_AI_INVENTORY, False)
        if look and self._frames is None:
            self._frames = self._entry.async_create_background_task(
                self._hass, self._look_around(), f"{DOMAIN} ai frames"
            )
        elif not look and self._frames is not None:
            self._frames.cancel()
            self._frames = None

    async def _look_around(self) -> None:
        """While it cleans: keep the camera's latest frame, and look at it whenever the robot has moved on."""
        latest: list[tuple[bytes, list[int] | None, int | None]] = []
        fresh = asyncio.Event()

        async def read() -> None:
            async for frame in lasting(lambda: frames(self._hass, self._client, FRAME_EVERY), "the AI"):
                message = self._map.message or {}
                latest[:] = [(frame, message.get("robot"), message.get("room"))]
                fresh.set()

        reader = asyncio.ensure_future(read())
        last: tuple[list[int] | None, int | None] | None = None
        try:
            while not reader.done():
                waiter = asyncio.ensure_future(fresh.wait())
                try:
                    await asyncio.wait({reader, waiter}, return_when=asyncio.FIRST_COMPLETED)
                finally:
                    waiter.cancel()
                if not latest:
                    continue
                fresh.clear()
                frame, pose, room = latest.pop()
                if last is not None and not _moved(last, pose, room):
                    continue
                last = (pose, room)
                try:
                    await self.look_at(frame, pose, room)
                except AIError as err:
                    _LOGGER.debug("Couldn't look at a frame: %s", err)
            with contextlib.suppress(asyncio.CancelledError):
                reader.result()
        finally:
            reader.cancel()

    async def look_at(self, frame: bytes, pose: list[int] | None, room: int | None) -> None:
        """What a frame of the camera shows: kept by room, with the frame. Raises AIError."""
        if not (task := self.task):
            return
        answer = await ask(
            self._hass,
            task,
            "Dreame frame",
            FRAME_PROMPT.format(room=self._in_room(room), language=language(self._hass)),
            [frame],
        )
        if not isinstance(answer, dict):
            raise AIError(f"Not an answer: {answer!r:.80}")
        items = [i for i in answer.get("items") or [] if isinstance(i, dict) and i.get("name")]
        stain, water = answer.get("stain") or None, answer.get("water") or None
        if not items and not stain and not water:
            return
        now = time.time()
        picture = await self._hass.async_add_executor_job(
            save_picture, self._hass, self._entry.entry_id, "frame", frame, now
        )
        x, y = (pose[0], pose[1]) if pose else (None, None)
        for item in items:
            self.sightings.append(
                {
                    "t": now,
                    "room": room,
                    "x": x,
                    "y": y,
                    "name": str(item["name"]),
                    "where": str(item.get("where") or ""),
                    "under_furniture": yes(item.get("under_furniture")),
                    "on_floor": yes(item.get("on_floor"), default=True),
                    "pick_up": yes(item.get("pick_up")),
                    "picture": picture,
                }
            )
        for kind, text in (("stain", stain), ("water", water)):
            if text:
                self.findings.append(
                    {"t": now, "room": room, "x": x, "y": y, "kind": kind, "text": str(text), "picture": picture}
                )
        if water and room not in self._water_said:
            self._water_said.add(room)
            await self._tell(
                "water",
                self._t("water_title"),
                self._t("water", room=self._map.room_name(room) or "?", what=str(water)),
                picture=picture,
            )
        self._prune()
        self._save()

    async def explain_error(self, error: str) -> None:
        """What probably happened, from the camera's picture (or the error alone), told at once."""
        if not (task := self.task):
            return
        image, picture = None, None
        if self._camera:
            try:
                image = await one_frame(self._hass, self._client)
            except FrameError as err:
                _LOGGER.debug("No picture for the error: %s", err)
        message = self._map.message or {}
        room = message.get("room")
        try:
            text = await ask(
                self._hass,
                task,
                "Dreame error",
                ERROR_PROMPT.format(error=error, room=self._in_room(room), language=language(self._hass)),
                [image] if image else None,
            )
        except AIError as err:
            _LOGGER.debug("Couldn't explain the error: %s", err)
            return
        if image:
            picture = await self._hass.async_add_executor_job(
                save_picture, self._hass, self._entry.entry_id, "error", image, None
            )
        await self._tell("error", self._t("error_title", error=error), _text(text), picture=picture)

    # --- after a cleaning

    @callback
    def _on_cleaning(self) -> None:
        if self.task and self._history.cleanings:
            cleaning = self._history.cleanings[0]
            if cleaning["start"] not in self.summaries:
                self._entry.async_create_background_task(self._hass, self.summarize(cleaning), f"{DOMAIN} ai summary")

    def seen_in(self, since: float) -> dict[str, Any]:
        """What was seen since a time: obstacles described, things to pick up (by room), stains and water."""
        pick: dict[tuple[str, str | None], Record] = {}
        for o in self.obstacles.values():
            if o["t"] >= since and (o["pick_up"] or o["pet_waste"]):
                room = self._map.room_name(o["room"])
                pick[(o["thing"].lower(), room)] = {"thing": o["thing"], "room": room, "where": o["description"]}
        for s in self.sightings:
            if s["t"] >= since and s["pick_up"]:
                room = self._map.room_name(s["room"])
                pick.setdefault(
                    (s["name"].lower(), room),
                    {"thing": s["name"], "room": room, "where": s["where"], "under_furniture": s["under_furniture"]},
                )
        under = {
            (s["name"].lower(), self._map.room_name(s["room"])): {
                "thing": s["name"],
                "room": self._map.room_name(s["room"]),
                "where": s["where"],
            }
            for s in self.sightings
            if s["t"] >= since and s["under_furniture"] and not s["pick_up"]
        }
        floor = {
            (f["kind"], f["room"]): {"kind": f["kind"], "room": self._map.room_name(f["room"]), "what": f["text"]}
            for f in self.findings
            if f["t"] >= since
        }  # one of each kind per room, the latest
        return {"pick_up": list(pick.values()), "under_furniture": list(under.values()), "floor": list(floor.values())}

    async def summarize(self, cleaning: Record) -> Record | None:
        """The cleaning's summary, kept with it and told."""
        if not (task := self.task):
            return None
        seen = self.seen_in(cleaning["start"])
        data = {
            "rooms": [self._map.room_name(r) for r in cleaning.get("rooms") or []],
            "minutes": cleaning.get("duration"),
            "square_meters": cleaning.get("area"),
            "completed": cleaning.get("completed"),
            **seen,
        }
        try:
            text = _text(
                await ask(
                    self._hass,
                    task,
                    "Dreame summary",
                    SUMMARY_PROMPT.format(language=language(self._hass), data=data),
                )
            )
        except AIError as err:
            _LOGGER.debug("Couldn't write the summary: %s", err)
            text = self._plain_summary(data)
        summary = {"text": text, **seen}
        self.summaries[cleaning["start"]] = summary
        self._prune()
        self._save()
        picture = next(
            (
                o["picture"]
                for o in sorted(self.obstacles.values(), key=lambda o: o["t"])
                if o["t"] >= cleaning["start"] and o["pick_up"]
            ),
            None,
        )
        await self._tell("summary", self._t("summary_title"), text, picture=picture, items=seen["pick_up"])
        return summary

    def _plain_summary(self, data: dict[str, Any]) -> str:
        lines = [
            self._t(
                "summary_plain",
                rooms=", ".join(r for r in data["rooms"] if r) or "—",
                minutes=data["minutes"] if data["minutes"] is not None else "?",
                area=data["square_meters"] if data["square_meters"] is not None else "?",
            )
        ]
        if data["pick_up"]:
            lines.append(self._t("pick_up_list", things=_things(data["pick_up"])))
        return "\n".join(lines)

    # --- before a cleaning

    def pick_up(self) -> list[Record]:
        """What is left to pick up: what the last cleaning saw, and the photographed obstacles on the map now."""
        since = self._history.cleanings[0]["start"] if self._history.cleanings else 0
        items = {(i["thing"].lower(), i["room"]): i for i in self.seen_in(since)["pick_up"]}
        for o in (self._map.message or {}).get("obstacles") or []:
            known = self.obstacles.get(o.get("photo") or "")
            if known and (known["pick_up"] or known["pet_waste"]):
                room = self._map.room_name(known["room"])
                items.setdefault(
                    (known["thing"].lower(), room),
                    {"thing": known["thing"], "room": room, "where": known["description"]},
                )
        return list(items.values())

    async def pick_up_notice(self, tell: bool = True) -> Record:
        """What to pick up before the robot cleans: {items, text}; told unless `tell` is False."""
        items = self.pick_up()
        text = self._t("pick_up_list", things=_things(items)) if items else self._t("pick_up_none")
        if tell and items:
            await self._tell("pick_up", self._t("pick_up_title"), text, items=items)
        return {"items": items, "text": text}

    async def read_timers(self, _now: datetime | None = None) -> None:
        """Valetudo's timers: a notice before each enabled one's next cleaning."""
        for unsub in self._timer_unsubs:
            unsub()
        self._timer_unsubs = []
        minutes = int(self._option(CONF_AI_LEAD, DEFAULT_AI_LEAD))
        if not self.task or minutes <= 0:  # 0: no notice
            return
        try:
            timers = (await self._client.get("/timers") or {}).values()
        except (ValetudoError, AttributeError) as err:
            _LOGGER.debug("No timers: %s", err)
            return
        lead = timedelta(minutes=minutes)
        now = datetime.now(UTC)
        for timer in timers:
            when = next_run(timer, now + lead)
            if when is not None and when - lead < now + TIMERS_EVERY:

                @callback
                def fire(_at: datetime) -> None:
                    self._entry.async_create_background_task(self._hass, self.pick_up_notice(), f"{DOMAIN} ai pick up")

                self._timer_unsubs.append(async_track_point_in_utc_time(self._hass, fire, when - lead))

    # --- finding things (Assist)

    def find(self, query: str) -> list[Record]:
        """Where the robot last saw things matching `query` (any of its words), newest first."""
        words = [w for w in _fold(query).split() if len(w) > 2]
        found: dict[tuple[str, int | None], Record] = {}
        for s in reversed(self.sightings):
            text = _fold(f"{s['name']} {s['where']}")
            if words and not any(w in text for w in words):
                continue
            found.setdefault((s["name"].lower(), s["room"]), self._sighting(s))
        for o in sorted(self.obstacles.values(), key=lambda o: o["t"], reverse=True):
            text = _fold(f"{o['thing']} {o['description']}")
            if words and not any(w in text for w in words):
                continue
            found.setdefault(
                (o["thing"].lower(), o["room"]), self._sighting({**o, "name": o["thing"], "where": o["description"]})
            )
        return sorted(found.values(), key=lambda s: s["when"], reverse=True)[:20]

    def _sighting(self, s: Record) -> Record:
        return {
            "thing": s["name"],
            "where": s.get("where") or "",
            "room": self._map.room_name(s.get("room")),
            "under_furniture": bool(s.get("under_furniture")),
            "when": datetime.fromtimestamp(s["t"], UTC).astimezone().isoformat(timespec="minutes"),
            "picture": s.get("picture"),
        }

    def room_things(self, room: int) -> Record:
        """What the last frames of a room showed: its things, and the latest frame's file."""
        seen = [s for s in self.sightings if s["room"] == room]
        if not seen:
            return {"things": [], "picture": None, "when": None}
        last = seen[-1]["t"]
        recent = [s for s in seen if s["t"] >= last - 6 * 3600]  # from that cleaning
        things: dict[str, Record] = {}
        for s in reversed(recent):
            things.setdefault(s["name"].lower(), self._sighting(s))
        return {"things": list(things.values()), "picture": seen[-1]["picture"], "when": int(last)}

    # --- telling people

    def _in_room(self, room: int | None) -> str:
        name = self._map.room_name(room)
        return f', in the room "{name}"' if name else ""

    def _t(self, key: str, **values: Any) -> str:
        texts = TEXTS.get((self._hass.config.language or "en").split("-")[0], TEXTS["en"])
        return texts[key].format(**values)

    async def _tell(
        self,
        kind: str,
        title: str,
        message: str,
        picture: str | None = None,
        items: list[Record] | None = None,
    ) -> None:
        """A notification to the targets in the options (a persistent one without), and an event."""
        vacuum = next(
            (
                e.entity_id
                for e in er.async_entries_for_config_entry(er.async_get(self._hass), self._entry.entry_id)
                if e.domain == "vacuum"
            ),
            None,
        )
        image = None
        if picture:
            image = async_sign_path(
                self._hass, picture_url(self._entry.entry_id, picture), timedelta(days=1), use_content_user=True
            )
        self._hass.bus.async_fire(
            EVENT_AI,
            {
                "type": kind,
                "entity_id": vacuum,
                "title": title,
                "message": message,
                "image": image,
                "items": items or [],
            },
        )
        targets = [t for t in self._option(CONF_AI_NOTIFY, []) if t]
        if not targets:
            self._hass.async_create_task(
                self._hass.services.async_call(
                    "persistent_notification",
                    "create",
                    {"title": title, "message": message, "notification_id": f"{DOMAIN}_{self._entry.entry_id}_{kind}"},
                )
            )
            return
        for target in targets:
            service = target.removeprefix("notify.")
            if not self._hass.services.has_service("notify", service):
                _LOGGER.warning("No notify service %s for the robot's AI messages", service)
                continue
            data = {"title": title, "message": message}
            if image:
                data["data"] = {"image": image}  # type: ignore[assignment]
            self._hass.async_create_task(self._hass.services.async_call("notify", service, data))


def next_run(timer: dict[str, Any], after: datetime) -> datetime | None:
    """The next time after `after` an enabled Valetudo timer starts (its hour and minute are UTC, dow 0 = Sunday)."""
    if not timer.get("enabled") or not isinstance(timer.get("dow"), list):
        return None
    try:
        hour, minute = int(timer["hour"]), int(timer["minute"])
    except KeyError, TypeError, ValueError:
        return None
    for days in range(8):
        day = (after + timedelta(days=days)).date()
        at = datetime(day.year, day.month, day.day, hour, minute, tzinfo=UTC)
        if at > after and (at.weekday() + 1) % 7 in timer["dow"]:
            return at
    return None


def _moved(last: tuple[list[int] | None, int | None], pose: list[int] | None, room: int | None) -> bool:
    """Whether the robot is somewhere new since the last frame looked at: another room, or moved or turned enough."""
    was, was_room = last
    if room != was_room or not was or not pose:
        return True
    if math.hypot(pose[0] - was[0], pose[1] - was[1]) >= MIN_MOVE:
        return True
    turn = abs((pose[2] - was[2] + 180) % 360 - 180) if len(pose) > 2 and len(was) > 2 else 0
    return turn >= MIN_TURN


def _fold(text: str) -> str:
    """Lower case without accents, to match words."""
    import unicodedata

    return "".join(c for c in unicodedata.normalize("NFD", text.lower()) if unicodedata.category(c) != "Mn")


def _text(answer: Any) -> str:
    if isinstance(answer, dict):
        for key in ("text", "message", "summary", "answer"):
            if isinstance(answer.get(key), str):
                return answer[key]
    return str(answer).strip()


def _things(items: list[Record]) -> str:
    by_room: dict[str, list[str]] = {}
    for i in items:
        name = i["thing"] + (f" ({i['where']})" if i.get("under_furniture") and i.get("where") else "")
        by_room.setdefault(i.get("room") or "?", []).append(name)
    return "; ".join(f"{room}: {', '.join(names)}" for room, names in by_room.items())


TEXTS: dict[str, dict[str, str]] = {
    "en": {
        "pet_waste_title": "Pet mess on the floor",
        "pet_waste": "The robot found what looks like a pet's mess in {room}. It's going around it.",
        "pet_waste_zoned": "The robot found what looks like a pet's mess in {room}. It's going around it, with a "
        "no-go zone around it: remove the zone once it's clean.",
        "water_title": "Water on the floor",
        "water": "The robot saw water on the floor in {room}: {what}.",
        "error_title": "The robot stopped: {error}",
        "summary_title": "Cleaning done",
        "summary_plain": "Cleaned {rooms} in {minutes} min, {area} m².",
        "pick_up_title": "Before the robot cleans",
        "pick_up_list": "To pick up: {things}.",
        "pick_up_none": "Nothing to pick up.",
    },
    "es": {
        "pet_waste_title": "Caca de mascota en el suelo",
        "pet_waste": "El robot ha encontrado lo que parece una caca de mascota en {room}. La está esquivando.",
        "pet_waste_zoned": "El robot ha encontrado lo que parece una caca de mascota en {room}. La esquiva, con una "
        "zona prohibida alrededor: quítala cuando esté limpio.",
        "water_title": "Agua en el suelo",
        "water": "El robot ha visto agua en el suelo en {room}: {what}.",
        "error_title": "El robot se ha parado: {error}",
        "summary_title": "Limpieza terminada",
        "summary_plain": "Ha limpiado {rooms} en {minutes} min, {area} m².",
        "pick_up_title": "Antes de que limpie el robot",
        "pick_up_list": "Para recoger: {things}.",
        "pick_up_none": "No hay nada que recoger.",
    },
}
