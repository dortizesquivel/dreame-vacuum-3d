# Valetudo backend

A second way to connect a Dreame robot: through [Valetudo](https://valetudo.cloud) on the robot itself, instead of the Xiaomi cloud and miIO. The 3D card keeps working unchanged against it, and gains the robot's live camera.

Why: a rooted robot running Valetudo no longer talks to Xiaomi's cloud, so the cloud backend can't log in, can't get maps and can't reach the robot. Valetudo already serves everything the card needs, locally and without polling a cloud: the map (pushed by Server-Sent Events), the state, the commands and, on robots with a camera, a live video stream.

This replaces the roadmap's "Not planned: other backends such as Valetudo". It stays Dreame-only: the card's room types, modes and badges are Dreame's.

## What the user does

1. **Settings → Devices & services → Add integration → Dreame Vacuum 3D → Valetudo.**
2. The robot's address (`192.168.1.20` or `vacuum.example`), and Valetudo's user and password if its HTTP authentication is on.
3. The integration checks it's Valetudo on a Dreame (`GET /api/v2/robot` → `manufacturer`), and uses Valetudo's `systemId` as the entry's unique id.

The card is configured the same way (`entity: vacuum.<name>`). It now also takes `camera: true` (see below).

## Architecture

```
 Valetudo on the robot (HTTP, basic auth)
   │  GET  /api/v2/robot, /robot/capabilities, /valetudo
   │  SSE  /robot/state/map/sse            (MapUpdated: the whole map, every ~2 s while cleaning)
   │  SSE  /robot/state/attributes/sse     (StateAttributesUpdated)
   │  PUT  /robot/capabilities/<Capability> (commands)
   │  GET  /robot/capabilities/DuststreamingCapability/stream (MPEG-TS, MPEG-1 video)
   ▼
 valetudo/client.py   ValetudoClient (aiohttp, BasicAuth, SSE reader with reconnect)
   ├─► valetudo/coordinator.py  ValetudoCoordinator: state attributes (SSE, poll fallback)
   │        └─► platforms (vacuum, sensor, select, binary_sensor, button) under the same translation keys the card looks for
   ├─► valetudo/live_map.py     ValetudoLiveMap: map SSE ─► valetudo/convert.py ─► the card's map messages
   │        └─► the existing websocket `dreame_vacuum_3d/map/subscribe` (same listeners, same message format)
   ├─► valetudo/history.py      ValetudoHistory: empty for now (Valetudo keeps no history; recording it is planned)
   │        └─► the existing `/history` and `/history/path` websocket commands
   └─► valetudo/stream.py       an authenticated Home Assistant view that relays the camera stream to the card
```

`__init__.py` branches on `entry.data["backend"]` (`"cloud"` when missing, so existing entries don't change). Each platform module asks `valetudo.platforms` for the Valetudo entities when the entry is a Valetudo one. The WebSocket commands don't change: they only need `runtime_data.map.message` and `runtime_data.history`.

## Map: Valetudo → the card's message

Valetudo's map is in cm with the origin top-left and **y down**; the card's is the robot's frame in mm with **y up** (see `device/map.py`). Valetudo's Dreame parser converts with `x_v = round((x_mm + 32768) / 10)` and `y_v = 6554 − round((y_mm + 32768) / 10)`, so:

| Card | From Valetudo |
|---|---|
| point (mm) | `x = x_v·10 − 32768`, `y = 32772 − y_v·10` |
| layer pixel (px, py) | cell size `pixelSize·10` mm; `x = px·size − 32768`, `y = 32772 − py·size` |
| angle (° CCW from +x) | `(90 − a_v) mod 360` |
| `grid` | the bounding box of all layer pixels, in cells; `top` is the smallest y |
| `cells["<segmentId>"]` | each `segment` layer's runs (a Valetudo run is a horizontal run, so it stays one after flipping y) |
| `cells["255"]` | the `wall` layer |
| `cells["254"]` | the `floor` layer (floor not in a room) |
| `rooms` | `name` from the segment, `type` 0, `x`/`y` the room cell nearest its centroid |
| `robot`, `dock` | `robot_position`, `charger_location` |
| `path` | every `path` entity, one stroke each; `mode` from the operation mode preset (`vacuum`, `mop`, `vacuum_and_mop` → `both`) |
| `active` | segments with `metaData.active` |
| `zones` | `active_zone` polygons as bounding boxes |
| `restrictions` | `walls`: each `virtual_wall` as `[x0, y0, x1, y1]`; `no_go`, `no_mop`: each `no_go_area` and `no_mop_area` as its corners `[[x, y], …]`. In the rooms part: they change only when edited |
| `obstacles` | `obstacle` entities: `type` from the label, `confidence` from its "(NN%)", `source` "camera", `photo` its id when the robot took a picture of it (`metaData.image`), `taken` which picture that is |
| `room` | the room under the robot |
| `map_id` | `metaData.vendorMapId` (1 if missing) |
| `furniture`, `new_cells` | `[]` (Valetudo has neither) |

The first message after subscribing is the whole map; then the rooms part only when the rooms change, the pose part with every map update, and the path as `path_tail` when the new path extends the old one (else a whole `path`).

## Entities

Only what the card reads and what isn't already in Valetudo's own MQTT entities, under the translation keys the card looks for (`card/src/dreame-vacuum-3d-card.js` `_related`):

| Entity | Translation key | From |
|---|---|---|
| vacuum | — | `StatusStateAttribute` + battery; start, pause, stop, return, locate; `vacuum_clean_segment`, `vacuum_clean_zone`, `vacuum_clean_spot` (a small zone around the point), `vacuum_goto` (`GoToLocationCapability`, when the robot has it) |
| sensor | `state` | Dreame state names: `sweeping`, `mopping`, `sweeping_and_mopping`, `charging`, `charging_completed`, `paused`, `returning`, `idle`, `error`, `auto_emptying`, `washing`, `drying` |
| sensor | `error` | `no_error` or Valetudo's error message |
| select | `cleaning_mode` | operation mode: `vacuum` ↔ `sweeping`, `mop` ↔ `mopping`, `vacuum_and_mop` ↔ `sweeping_and_mopping` |
| select | `suction_level` | fan speed: `low` ↔ `quiet`, `medium` ↔ `standard`, `high` ↔ `strong`, `max` ↔ `turbo` |
| select | `water_volume` | water grade: `low`, `medium`, `high` |
| binary_sensor | `mop_attached` | `AttachmentStateAttribute` mop |
| button | `empty` | `AutoEmptyDockManualTriggerCapability` |
| button | `wash_mop`, `dry_mop`, `stop_drying` | `MopDock*ManualTriggerCapability`, if present |
| number | `volume` | `SpeakerVolumeControlCapability`, 0-100 % |
| button | `test_speaker` | `SpeakerTestCapability`: the robot plays its test sound |
| sensor | `voice_language` | `VoicePackManagementCapability` `currentLanguage`: `en`, `zh`, or an installed pack's, like `es` |

Volume and language aren't state attributes: the minute's poll reads them, and the state stream keeps the last values.

Users who keep Valetudo's MQTT autodiscovery get both sets; the card only reads this integration's.

## Voice packs

The robot speaks with the sounds of a pack: `<id>.ogg` files (Ogg Vorbis, 16 kHz mono), one per event, packed as a `.tar.gz` with no folder. Its own are English and Chinese (`/audio/EN`, `/audio/ZH`); the Xiaomi app downloaded the others, so a rooted robot has only those two.

- **`dreame_vacuum_3d.vacuum_install_voice_pack`** (`valetudo/voice.py`): `language` (the pack's code, like `ES`) and either `file` (a pack in Home Assistant's config folder) or `url` and `md5`. Valetudo asks the robot to fetch it (`PUT VoicePackManagementCapability {"action": "download", …}`); the robot checks the MD5, unpacks it into `/data/personalized_voice/<language>` and speaks in it from then on. The service waits up to 2 minutes for it.
- **A file** is offered to the robot at `/api/dreame_vacuum_3d/voice_pack/<token>`, without a login (the robot has none): the token is random and works for 10 minutes. The URL uses Home Assistant's own address over plain HTTP when it has one, else its local network URL, since the robot may not trust a certificate.
- **A Spanish pack** made this way is published at [dreame-voice-pack-es](https://github.com/dortizesquivel/dreame-voice-pack-es); an X10+ downloads it straight from GitHub over HTTPS.
- **Making a pack:** `scripts/voice_pack/make_voice_pack.py` speaks each phrase of a list with a [Wyoming](https://github.com/OHF-Voice/wyoming) TTS server (Piper, or any other Home Assistant uses) and packs the files. `scripts/voice_pack/es.tsv` has the robot's 156 phrases in Spanish (Spain), with its English beside each; the chimes (0 and 200) come from a copy of the robot's own pack (`--sounds`). Ids are an X10+'s (`dreame.vacuum.p2114a`); other Dreame models share most of them.
  ```bash
  ssh root@robot 'tar -C /audio -cf - EN' | tar -xf -       # the robot's own sounds
  pip install numpy soundfile soxr
  python scripts/voice_pack/make_voice_pack.py --host <tts host> --port 10200 --sounds EN --out voice_es.tar.gz
  ```
  Then copy `voice_es.tar.gz` to `/config/dreame_vacuum_3d/` and call the service with `language: ES` and `file: dreame_vacuum_3d/voice_es.tar.gz`.
- A voice cloned from a recording speaks with that person's voice: share a pack only when its voice isn't a real person's, or they agreed.

## No-go zones and virtual walls

The card draws what the robot keeps to: no-go zones red and no-mop zones purple on the floor (as Valetudo draws them), and each virtual wall as a low red fence. They are drawn over the camera's picture too.

- **`dreame_vacuum_3d.vacuum_set_restricted_zone`**: `walls`, `zones` (no-go) and `no_mops`, each a list of `[x0, y0, x1, y1]` in the map's mm, the card's coordinates (a line's two ends, or a rectangle's two opposite corners). The names are Tasshack's. Each list given replaces the robot's of that kind, one left out stays as it is (Home Assistant reads them first), and `[]` removes them. Valetudo gets them all in one `PUT CombinedVirtualRestrictionsCapability`.
  ```yaml
  action: dreame_vacuum_3d.vacuum_set_restricted_zone
  target:
    entity_id: vacuum.robot
  data:
    zones: [[1200, -3400, 2400, -2600]]   # the dog's bowls
  ```
- **In the card**: the no-entry button (shown when the map has them, so on a Valetudo robot) opens the editor. Pick the kind, then drag on the floor: a rectangle for a zone, a line for a wall. A tap picks one, Delete takes it off, Undo goes back a step. Nothing reaches the robot until **Save**, which sends them all in one call; Cancel drops what was drawn.
- Through Xiaomi's cloud the service says it isn't supported, and the card has no button: draw them in the Xiaomi Home app.

## Merging and splitting rooms

- **`dreame_vacuum_3d.vacuum_merge_segments`**: `segments: [a, b]`, two rooms that touch; `PUT MapSegmentEditCapability {action: join_segments}`. Valetudo keeps the first's id and name.
- **`dreame_vacuum_3d.vacuum_split_segments`**: `segment` and `line: [x0, y0, x1, y1]` in the map's mm, across the room from wall to wall; `{action: split_segment, pA, pB}`. The new room gets a new id and no name: rename it with `vacuum_rename_segment`.
- The robot sends the new map at once; the card redraws the rooms. Names are Tasshack's. Through Xiaomi's cloud they say they aren't supported.
- **In the card**: the map says `room_edits` when the robot has `MapSegmentEditCapability`. Then two rooms picked offer **Merge them**, and one room **Split it**: draw a line across it on the floor, then **Split**. Cancel leaves the room as it was.

## Live camera

Valetudo's `DuststreamingCapability/stream` is an endless MPEG-TS response with MPEG-1 video (640×480, 30 fps, about 1 Mbit/s). Home Assistant's `stream` component only remuxes H.264/HEVC, and the card can't fetch the robot directly (another origin, basic auth). So:

- **`valetudo/stream.py`**: an authenticated view, `GET /api/dreame_vacuum_3d/camera/<vacuum entity id>`, that opens the robot's stream with the entry's credentials and relays the bytes. The card opens it with a signed path (`auth/sign_path`, valid for 30 s to start the request). Each viewer gets its own connection to the robot, closed when the viewer leaves; Valetudo takes up to 4 at once, and stops the camera process 3 minutes after the last one.
- **The card** decodes it with [jsmpeg](https://github.com/phoboslab/jsmpeg) (MIT, the same fork Valetudo's own UI uses) into a canvas, in a panel over a corner of the 3D view that can be enlarged to the whole map, or closed. It only streams while the panel is open and the card is visible (an `IntersectionObserver` and `document.visibilityState`), and shows a red "live" dot while it does.
- **`camera: true`** in the card config shows the camera button; it also needs the entry's `camera` option on (off by default) and Valetudo's camera streaming enabled. When either is off, the panel says which.
- **The marks over the picture** (`VacuumScene.drawEye`): ten times a second while the picture plays, the card's 3D scene is drawn from a camera at the robot's front (`EYE`: 100° across, 9 cm up, looking 8° up on an X10+), and only its marks show: obstacles, the path, zones, where it got stuck. The walls and the model are drawn first into the depth buffer only, so they hide marks behind them; obstacles get their names, unless a wall is between (a ray, checked every 300 ms). The picture is drawn in the renderer between two of the card's frames, then the card's view is drawn back. The robot's pose is the one the card animates, so the marks move with it. Lined up by drawing the map's walls over the video at the dock (`drawEye(ctx, { walls: true })`): the floor's edge met the skirting boards with the camera 8° up. A pinhole model: near the picture's edges the lens bends lines the marks don't.
- When the stream ends or fails, the card signs a new path and tries again after 3 s, doubling up to 30 s; it doesn't retry when the option is off.
- **Never** call Valetudo's `PUT /valetudo/config/duststreaming {"enabled": false}` or its killswitch: both delete the camera binary on the robot.

**Obstacle photos.** The robot photographs what it avoids, and keeps the photos (Valetudo's `ObstacleImagesCapability`). A tap on an obstacle's tag shows its photo in the drawer. Home Assistant fetches it from the robot when the card asks, at `/api/dreame_vacuum_3d/obstacle_photo/<vacuum>/<obstacle id>`, with the same rights as the live camera (a user who may read the vacuum, the camera on in the robot's options) and keeps no copy; the card asks for a signed path that lasts a minute. Through Xiaomi's cloud they would mean uploading the photos to Xiaomi, so the cloud backend has none.

## Ending a return, and washing the mop

A robot can reach its dock, charge, and still say `returning` with the flag `resumable` for up to twenty minutes. Meanwhile it ignores `MopDockCleanManualTriggerCapability`, and Valetudo answers 200 all the same. `valetudo/dock.py` handles both:

- **With `finish_return` on** (off by default), a return counts as stuck after 5 minutes if the robot is at its dock: the battery's flag is `charging`, or its level has gone up on the way, or it hasn't gone down for 3 minutes and the map has the robot within half a metre of the dock. The count starts again while the dock empties the bin or washes. Then `BasicControlCapability` `stop`; if it isn't docked 15 s later, `home`; twice at most, then a warning in the log until the next cleaning. If it was mopping when it set off, it is given 10 s to wash by itself, the bin is left to empty, and the wash is started.
- **The wash button**, always: a job pending at the dock is stopped first. If `DockStatusStateAttribute` doesn't say `cleaning` within 20 s, the press fails with `wash_not_started`. A job paused away from the dock is left as it is.

## Improvements this makes possible

Planned in order; each is its own pull request.

1. **The backend and the live camera** (done): the card works on a Valetudo robot, with the camera next to it.
2. **What the robot knows, drawn over the video** (done: the obstacles and their names, the path, zones, no-go zones and virtual walls, and the camera's wedge in 3D; see Live camera). Next: the lens's bend near the edges.
3. **No-go zones, no-mop zones and virtual walls** (done: drawn on the 3D floor and over the video, and set with `vacuum_set_restricted_zone`).
4. **Editing them in the card** (done): the no-entry button draws no-go zones, no-mop zones and walls on the floor, a tap picks one to delete, and Save sends them all with that service.
5. **Obstacle photos** (done: a tap on an obstacle shows the photo the robot took of it; see Live camera).
6. **Local cleaning history** (done). Valetudo keeps none, so Home Assistant records each cleaning: from when the robot starts cleaning to when it is docked or idle again. The rooms are those it was asked to clean that it went into (with none asked, those it cleaned in), from the live map; the path is the live map's at the end, thinned to 4000 points; the time and area come from `CurrentStatisticsCapability` (else the clock's time, and no area). The last 30, paths too, are kept in `.storage/dreame_vacuum_3d.<entry>.history`, so the card's history, replays and coverage work as with the cloud. It ended completed when the robot docked with no error on the way. The cloud's per-room "last cleaned" sensors aren't made from it yet.
7. **Room edits** (done: `vacuum_merge_segments` and `vacuum_split_segments`, and in the card; see Merging and splitting rooms).
8. **Dock state badges** (done: the state sensor reads `DockStatusStateAttribute`, so the robot gets the cloud's emptying, washing and drying badges at the dock).
9. **An AI looks at the robot's pictures** (done, with an AI task chosen in the options; see [AI.md](AI.md)): what each obstacle is, a pet's mess fenced off with a no-go zone and a warning, water on the floor, a summary after each cleaning with what is left to pick up, a notice before each of Valetudo's timers, the error explained from the camera's picture, and where things are in each room (under the furniture too), for Assist and the card. The obstacles' photos come from `ObstacleImagesCapability`; the frames from the camera's stream through Home Assistant's ffmpeg, one every 20 seconds while it moves.
10. **How much room it leaves around obstacles** (done: measured on its path, drawn as rings in 3D and over the video; `camera.margins`).
11. **Frames for a 3D model of the house** (done: with `house_frames` on, `valetudo/views.py` keeps a frame of the camera every 3 s while it cleans, placed at the robot's pose between the two map poses around its moment, 0.7 s before it arrives, and dropped while the robot turns faster than 15°/s; one per half metre and 30°, up to 400. `GET /api/dreame_vacuum_3d/house/<vacuum>` zips them with the floor plan, and the card's ⤓ downloads that; see [house-model.md](house-model.md#with-the-robots-own-camera-valetudo)). Next: building the model from them, which the prompt leaves to an AI agent, as a script.

## Not planned

- Turning Valetudo's camera on or off from Home Assistant (turning it off deletes the binary).
- Recording the camera.
- Non-Dreame robots under Valetudo.

## Tests

- `tests/valetudo/test_convert.py`: a small made-up Valetudo map (two rooms, walls, a path, an obstacle, a zone) and its expected card message, the coordinate and angle conversions, rooms only resent on change, `path_tail`.
- `tests/integration/test_valetudo.py`: the config flow (menu, zeroconf, validation, unique id, wrong password, not Valetudo, not Dreame, reauth, reconfigure, options), setup with a fake Valetudo (`tests/valetudo/fake.py` on Home Assistant's aiohttp mocker), the entities and their states, the commands each service sends, the WebSocket map message, the SSE streams and their reconnects, diagnostics, the camera relay (login and read access required, bytes relayed, errors), and the client (SSE parsing, basic auth, errors).
- `tests/integration/test_dock.py`: a robot that leaves its return open, one that is only on its way, and the wash button, with a made-up robot that answers each command with a new state.
- The card: `test/camera.test.js` for the panel's lifecycle (open, on screen, page visible, retries, signing); the Playwright demo opens the panel (the demo has no camera, so it shows why).

No real map goes into the tests: they use made-up houses, like `card/demo/houses/`.
