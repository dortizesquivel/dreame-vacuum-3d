# Dreame Vacuum 3D for Home Assistant

[![hacs_badge](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://github.com/hacs/integration)
[![GitHub release](https://img.shields.io/github/v/release/dortizesquivel/dreame-vacuum-3d)](https://github.com/dortizesquivel/dreame-vacuum-3d/releases)
[![Downloads](https://img.shields.io/github/downloads/dortizesquivel/dreame-vacuum-3d/dreame_vacuum_3d.zip?displayAssetName=false&label=downloads)](https://github.com/dortizesquivel/dreame-vacuum-3d/releases)
[![CI](https://github.com/dortizesquivel/dreame-vacuum-3d/actions/workflows/ci.yml/badge.svg)](https://github.com/dortizesquivel/dreame-vacuum-3d/actions/workflows/ci.yml)
[![Validate](https://github.com/dortizesquivel/dreame-vacuum-3d/actions/workflows/validate.yml/badge.svg)](https://github.com/dortizesquivel/dreame-vacuum-3d/actions/workflows/validate.yml)
[![CodeQL](https://github.com/dortizesquivel/dreame-vacuum-3d/actions/workflows/codeql.yml/badge.svg)](https://github.com/dortizesquivel/dreame-vacuum-3d/actions/workflows/codeql.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/dortizesquivel/dreame-vacuum-3d/badge)](https://scorecard.dev/viewer/?uri=github.com/dortizesquivel/dreame-vacuum-3d)
[![License: MIT](https://img.shields.io/github/license/dortizesquivel/dreame-vacuum-3d)](LICENSE)
[![Home Assistant 2026.10+](https://img.shields.io/badge/Home%20Assistant-2026.10%2B-blue.svg)](https://www.home-assistant.io/)

A Home Assistant integration for Dreame robot vacuums: local miIO control, Xiaomi cloud login for maps and fallback, or [Valetudo](#valetudo) on a rooted robot with no cloud at all, Tasshack-compatible cleaning services, a capability table per model, and a 3D card that draws the robot moving through a 3D model of your house, with the robot's live camera beside it.

[![The card, animated, twice side by side: on the left the camera swings around a textured 3D living room and then follows the robot as it vacuums and mops, leaving the floor wet; on the right the same room as a hologram switches from 3D to the plan view while the robot vacuums the dust away](docs/images/demo.gif)](https://dortizesquivel.github.io/dreame-vacuum-3d/)

**[Try the live demo](https://dortizesquivel.github.io/dreame-vacuum-3d/)** on the project's page: the card with a simulated robot, in an example living room or a six-room flat ([with the camera](https://dortizesquivel.github.io/dreame-vacuum-3d/?camera&start)).

**Contents:** [Requirements](#requirements) · [Installation](#installation) · [Configuration](#configuration) · [The 3D card](#the-3d-card) · [Models](#models) · [Services](#services) · [Events](#events) · [Options](#options) · [Development](#development) · [Credits](#credits) · [License](#license)

## Requirements

- **Home Assistant 2026.10 or newer.**
- **[HACS](https://hacs.xyz/)**, to install and update it (or [install manually](#manual)).
- A **Dreame** vacuum on a **Xiaomi Home** account (same credentials as the Xiaomi/Mi Home app), with local network access to the robot (UDP miIO on port 54321);
- or a **Dreame** vacuum rooted with **[Valetudo](https://valetudo.cloud)** 2026.10 or newer, reachable over HTTP from Home Assistant (see [Valetudo](#valetudo)).

## Installation

### Via HACS (recommended)

1. In Home Assistant, open **HACS** and search for **Dreame Vacuum 3D**.
2. Download it and restart Home Assistant.

Or open it in HACS on your own Home Assistant with this button, then select **Download** and restart:

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=dortizesquivel&repository=dreame-vacuum-3d&category=integration)

**Updates:** new versions show up in HACS and under **Settings → Updates**.

If the search does not find it, add it as a custom repository: open **HACS** → the three-dot menu → **Custom repositories**, add `https://github.com/dortizesquivel/dreame-vacuum-3d` as category **Integration**, then search again.

### Manual

1. Download `dreame_vacuum_3d.zip` from the [latest release](https://github.com/dortizesquivel/dreame-vacuum-3d/releases/latest).
2. Extract it into `/config/custom_components/dreame_vacuum_3d/`, so that `manifest.json` ends up at `/config/custom_components/dreame_vacuum_3d/manifest.json`.
3. Restart Home Assistant.

## Configuration

1. Go to **Settings → Devices & services → + Add integration**.
2. Search for **Dreame Vacuum 3D**.
3. Choose **Xiaomi cloud** (or **Valetudo** for a rooted robot, see [Valetudo](#valetudo)).
4. Sign in with your Xiaomi Home email/ID, password and server country. Complete captcha or two-factor verification if asked.
5. Pick the Dreame vacuum from the list.

The entry stores the local IP, token, cloud session and account password (needed to renew the session). See [ASSURANCE](docs/ASSURANCE.md) for what is kept and how diagnostics redact it.

### Valetudo

A robot rooted with [Valetudo](https://valetudo.cloud) no longer talks to Xiaomi's cloud; the integration talks to Valetudo instead, on your network, and the card works as before. Home Assistant finds it by itself (zeroconf); or add the integration, choose **Valetudo** and give the address you open Valetudo at, with its user and password if its HTTP authentication is on.

- The map comes from Valetudo as it changes (Server-Sent Events, every couple of seconds while cleaning), with the rooms, the path, the zones and what the robot found.
- The card's buttons, settings and dock actions work the same; going to a point needs a robot whose Valetudo offers it.
- **The robot's camera, live, on the card.** Turn on camera streaming in Valetudo (Robot settings → Misc → Camera), turn on **Live camera in the card** in the integration's options, and add `camera: true` to the card: a camera button opens the picture in a corner of the map (double-tap or ⤢ to enlarge). Home Assistant relays it from the robot to people who may see the vacuum; it streams only while the picture is open and on screen. Turning Valetudo's camera off deletes its program on the robot, so the integration never does it.
- **What the robot knows, over the picture.** The obstacles it found (named), its path and the zones are drawn over the video where they are in the room, from where the camera sits on the robot; walls hide what is behind them, and ◎ hides them all. In 3D a faint wedge in front of the robot shows what its camera sees. They are lined up for an X10+; for another robot, `camera: { fov: 100, height: 0.09, tilt: -8 }` says how wide its camera sees (degrees), how high it is (metres) and how far down it looks (degrees; negative is up), and `marks: false` starts with them hidden.

  ![The card in the demo's living room while the robot vacuums: the 3D room with the robot, its path and the sock, cable and spill it found, and in the bottom-right corner the camera panel, marked Live, showing the room from the robot's height with the cable it found named over the picture and the spill's ring on the floor](docs/images/camera.png)

  *In the demo the picture is the 3D house seen from where the robot's camera sits; on a robot it is the camera's video.*

  ```yaml
  type: custom:dreame-vacuum-3d-card
  entity: vacuum.robot
  camera: true
  ```

- **The robot's voice in your language.** A rooted robot speaks only English or Chinese. The `vacuum_install_voice_pack` service installs a voice pack, from a URL or from Home Assistant's config folder; a ready-made Spanish one is at [dreame-voice-pack-es](https://github.com/dortizesquivel/dreame-voice-pack-es). `scripts/voice_pack/` makes one with any voice your Home Assistant speaks with (a Wyoming TTS server, such as Piper): see [docs/VALETUDO.md](docs/VALETUDO.md#voice-packs). The robot's volume, a speaker test and the language it speaks in are entities too.
  ```yaml
  action: dreame_vacuum_3d.vacuum_install_voice_pack
  target:
    entity_id: vacuum.robot
  data:
    language: ES
    url: https://github.com/dortizesquivel/dreame-voice-pack-es/raw/main/voice_es.tar.gz
    md5: 8c3a8b5b12c2648c20fd91b7aa75d0c7
  ```
- **A return the robot leaves open.** Some robots reach the dock and charge, but go on returning with their job pending for up to twenty minutes, and until then they don't empty the bin or wash the mop. Turn on **End a return the robot leaves open at its dock** in the options, and after 5 minutes the job is ended and, if the robot was mopping, its mop washed. **Wash mop** ends a job pending at the dock too, so a cleaning that was going to go on after charging doesn't; if the dock doesn't start washing, it says so.
- **Merge and split rooms with Valetudo**: pick two rooms to merge them, or one to split it along a line you draw.
- **Cleaning history with Valetudo**: Home Assistant records each cleaning (time, area, rooms and path), so replays and the coverage work without the cloud.
- **Obstacle photos**: a tap on an obstacle shows the photo the robot took of it. It comes from the robot through Home Assistant and stays at home.
- **An AI that looks at its pictures** (optional; [docs/AI.md](docs/AI.md)): choose an AI task in the options (a model that sees pictures, ideally one at home, through Ollama, LM Studio or any other AI task) and it says what each obstacle is, fences a pet's mess off with a no-go zone and warns you, tells you about water on the floor, sends a summary after each cleaning with **what is left to pick up, room by room**, warns you before each scheduled cleaning, explains an error from the camera's picture, and keeps an inventory of where things are (under the sofa too) that you can ask Assist about: "where did you see my keys?".
- **How much room it leaves around obstacles**: ⊚ on the camera's bar, or `camera: { margins: true }`, rings each obstacle the robot went round as far out as it stayed, with the size, in 3D and over the picture.
- **Frames for a 3D model of the house**: with the option on, the robot keeps a frame of its camera every few seconds while it cleans, with where it was; **⤓** on the card downloads them with the floor plan, for [docs/house-model.md](docs/house-model.md#with-the-robots-own-camera-valetudo).
- **No-go zones, no-mop zones and virtual walls** on the floor, in 3D and over the camera's picture. Draw and delete them in the card (the no-entry button), or set them with the `vacuum_set_restricted_zone` service (see [docs/VALETUDO.md](docs/VALETUDO.md#no-go-zones-and-virtual-walls)).
- Keep using Valetudo's own MQTT entities if you like: the two sets live side by side.

How it works, and what comes next: [docs/VALETUDO.md](docs/VALETUDO.md).

If you still run [Tasshack/dreame-vacuum](https://github.com/Tasshack/dreame-vacuum) or another Dreame integration on the same robot, leave **Coexist** enabled (the default) so this integration polls more slowly while docked.

## The 3D card

The integration serves the card itself: after installing it, edit a dashboard, select **Add card** and search for **Dreame Vacuum 3D Card**, or in YAML:

```yaml
type: custom:dreame-vacuum-3d-card
entity: vacuum.xiaomi_robot_vacuum_x10
model:                              # optional: a 3D model of your house
  url: /local/house.glb
  dock: { position: [4.2, 0, 3.1], heading: 180 }
```

The robot moves on the card as it cleans, with its path, the rooms it is cleaning and the room it is in. The buttons by its status start or pause it and send it back to the dock; the ones on the left of the map are for what to do, and what they open shows under the map, so the map stays in view.

**Cleaning**

- **Rooms.** Tap them, in the order to clean them (a second tap takes one off). They all go in one task.
- **Zones.** With the zone button, drag rectangles on the floor: up to 10, and **Undo** takes the last off.
- **A spot.** With the spot button, tap the floor to clean around that spot or send the robot there (**Go here**).
- **Settings.** The settings button, and the settings shown on an offer to clean, pick the mode (vacuum, mop or both), the suction, the water and the passes. They are the robot's own settings, so they stay for its next cleanings; while it cleans, the suction and the water change at once and the mode on the next cleaning. Mopping is off while the mop pads aren't fitted.
- **The dock.** Its button, a dock with a robot at its foot, empties the dust bin into the dock and washes or dries the mop, or stops it while the dock does it.
- **Past cleanings.** The history button lists the last ones, plays one back on the map (×20) and shows the coverage of the last five (stronger where more of them went).
- **Obstacles.** Tap one's tag to have the robot go over it from now on, or avoid it again.

**What it shows**

- **The floor.** Where it vacuums, the dust on those rooms clears and the floor glints for a moment, while specks fly into the robot; where it mops, the floor turns dark and glossy and dries out over `dry_time` minutes (default 10). Its side brushes spin while it vacuums and its mop pads show while it mops.
- **What it is doing.** A tag over the robot says so when it isn't plain cleaning (washing or drying its mops, emptying its bin, charging, paused, an error). Where it gets stuck stays marked, with why, until the next cleaning.

**The view**

- **3D**, **Plan** and **Follow** change it. **Follow** keeps the robot in the middle, seen from the side where walls and furniture hide least of the room it is in: once it settles in another room, the camera turns slowly to that one's best side. Move the map yourself and it is yours, until you press **Follow** again.
- **Look closer**, with one room tapped, fills the map with it, from its best side too; **3D** goes back to the whole house.
- **To move it**, pinch, Ctrl/⌘ + wheel or **+**/**−** zoom. With fingers, the floor sticks to them: two move the map, pinch it and turn it.
- **The sliders**, with a model, lower its walls and its furniture, each on its own, down to the floor, to see into the rooms from the side.
- **The pin** makes where the map is now the place **3D** (or **Plan**) shows from then on; pressed there again, the view frames the whole house again. **The label button** beside it hides or shows the rooms' names.
- **Full screen** (⛶) puts the card over the whole screen, with all its buttons: one finger moves the map, two going the same way turn and tilt it, the wheel zooms, and **Esc** or the button again goes back to the dashboard. Where the browser has no full screen for pages, as on an iPhone, the card fills the window.
- **Each browser keeps** where you left the map, turned and zoomed, until **3D** or **Plan** frames the house again; and the pins, the names and the sliders.

**And more**

- **The house.** Without `model`, the card draws the robot's own map: rooms in colours, walls and the dock. With `model`, it draws your 3D model (glTF/GLB) and puts the robot on it: `model.dock.position` is the point of the model's floor under the docked robot (metres, y up) and `model.dock.heading` the way the docked robot faces (degrees: 0 = the model's +z, 90 = +x). Walls and furniture are told apart by name: a mesh, a group or a material whose name starts with `wall`, `ceiling`, `door`, `window`, `curtain`, `blind`, `skirting`, `chimney`, `fireplace` or `mantel` goes with the walls, the rest is furniture; a model that names no walls has one slider for all of it. If the model doesn't load, the card draws the robot's own map in its place and says why under it. `style: futuristic` draws the model as a hologram; `color` (a CSS colour) is the hologram's, violet by default; `units` (`m`, `cm`, `mm`, `in`, `ft`), `up` (`y` or `z`) and `opacity` are as in the [mmWave 3D Card](https://github.com/dortizesquivel/mmwave-3d-card#a-3d-model-of-your-room).
- **What the robot finds.** Obstacles its camera or lidar reports (shoes, socks, cables, pet waste, spills…) appear where it found them. What the lidar sees on floor that was open when the house was mapped shows as low blocks with its outline: the robot gives the outline, not the height. Furniture the robot recognised is drawn as boxes when there is no model.
- **Make a model from photos.** [docs/house-model.md](docs/house-model.md) is a prompt for an AI coding agent that turns phone photos of each room into a model of the house, built on the robot's floor plan (**⤓** on the card downloads it), with the `model:` config ready. A robot on Valetudo can take the photos itself: with **Keep camera frames for a 3D model** on, **⤓** downloads its camera's frames too, each with where it was taken.
- **Routines.** Buttons under the map that clean several rooms in one go, by the names the robot gives them or by number, with optional `suction_level` (0–3), `water_volume` (1–3) and `repeats`, as in `vacuum_clean_segment`:

  ```yaml
  routines:
    - name: After dinner
      rooms: [Kitchen, Living room]
      suction_level: 2
    - rooms: [Bedroom, Bathroom]     # without a name, the button shows the rooms
  ```

- **By keyboard, and with a screen reader.** **Tab** goes through the buttons to the map, where the arrows move it, **Shift** and the arrows turn it and **+**/**−** zoom; then to a list of the rooms and of what the robot found, which shows while it has the focus (arrows to go along it, **Enter** to pick), and to what is open under the map. To draw a zone or a wall, or pick a spot, the arrows move a cursor over the floor and **Enter** sets each corner. **Esc** closes what is open. What the card says is announced, colours of the theme that would be hard to read are darkened or lightened enough, and with *reduce motion* on in the system nothing moves for show.
- **Other options.** `title` (the robot's name by default; `false` hides it), `height` (pixels, default 420), `view` (`3d` or `plan`), `labels` (room names, default on; the label button changes it in each browser), `dry_time` (minutes the mopped floor takes to dry, default 10), `controls` (the cleaning settings and the dock button, default on: `false` hides them), `effects` (the dust and wet floor, default on: `false` hides both, `{ dust: false }` or `{ wet: false }` one) and `camera` (the robot's live camera and the marks over it, for robots on [Valetudo](#valetudo): `true`, or its options; default off). The card stops drawing while it is off screen and lets go of its WebGL context when it leaves the page.
- **Languages.** The card and the integration speak English and Spanish, the names of the obstacles included, by the language in your Home Assistant profile; any other language gets English.
- **Where the map comes from.** While the robot cleans it logs a map frame in the Xiaomi cloud every 2–3 seconds; the integration reads the new ones every 2.5 seconds while a card shows the map (every 5 seconds otherwise) and sends the card the robot's pose, the path's new points, the rooms being cleaned and what the robot found. While the robot is docked it asks for a whole frame every 15 minutes (every 30 seconds until the first one comes). So the map needs the cloud; commands don't.

On a robot with a self-emptying or mop-washing dock, **Empty dust bag**, **Wash mop**, **Dry mop**, **Stop washing mop** and **Stop drying mop** are buttons with the robot's controls, and **Mop drying time** (2–4 hours) is a setting. **Carpet sensitivity** (low, medium, high) and **Tight mopping** are settings too, on robots that have them.

Entities come from the map and the history too: **Current room**, **Last cleaning** (with its duration, area and rooms), and per room a **Clean *room*** button and a ***room* last cleaned** sensor (with how many times in the last week). Per room there are also its **name** (a text entity: changing it renames the room on the robot's map) and, when the robot keeps them, its own **suction**, **water** and **passes** (used with the **Customized cleaning** switch on). **Map** picks the saved map (floor) by name, with each map's copies to restore in its attributes; the **Map** image is the robot's map drawn flat, with calibration points for other map cards; **Refresh the map** fetches it again and **Fast mapping** maps the house without cleaning. The history is the robot's own, from the Xiaomi cloud: the integration reads it shortly after it starts and after each cleaning (a minute later, and again at 10 and 30 minutes, since the cloud can be slow to get it).

Without a model, the card draws the robot's own map:

![A six-room flat drawn from the robot's map: the living room vacuumed and mopped, the hall vacuumed, the kitchen being mopped](docs/images/flat.png)

To run the demo locally: `cd card && npm install && npm run build && npm run demo`, then open <http://127.0.0.1:8792/card/demo/> (`?house=flat` for the flat). Its houses are in `card/demo/houses/`, made by `node demo/make-houses.mjs`; `?camera` adds the camera button, its picture the house from the robot's eye; `?house=PATH/` loads another folder with a `map.json` (a map from Tasshack's integration) and a `config.json` like theirs.

## Models

Capabilities come from YAML under `custom_components/dreame_vacuum_3d/device/models/`. A model with no dedicated file inherits the untested family base.

| Model ID | Name | Status |
|---|---|---|
| `dreame.vacuum.p2114a` | Xiaomi Robot Vacuum X10+ | **Tested** |
| Other Dreame vacuums | Family base (`dreame_base`) | **Untested** — entities appear only for properties the robot returns |

To help add a model, download diagnostics from the device page and open an issue or PR: see [CONTRIBUTING.md](CONTRIBUTING.md).

## Services

Entity services under domain `dreame_vacuum_3d` (names match Tasshack for Node-RED migration: `dreame_vacuum.*` → `dreame_vacuum_3d.*`). Target a `vacuum` entity from this integration.

| Service | Purpose |
|---|---|
| `vacuum_clean_segment` | Clean room segment(s); optional repeats, suction, water |
| `vacuum_clean_zone` | Clean zone rectangle(s) |
| `vacuum_clean_spot` | Spot-clean at point(s) |
| `vacuum_goto` | Go to coordinates (mm) |
| `vacuum_remote_control_move_step` | One remote-control step |
| `vacuum_select_map` | Select map / floor by `map_id` |
| `vacuum_reset_consumable` | Reset a consumable life counter |
| `vacuum_dock_action` | At the dock: `empty` the dust bin, `wash` or `dry` the mop, or `stop_washing` / `stop_drying` |
| `vacuum_request_map` | Fetch the map and the saved maps again now |
| `vacuum_start_fast_mapping` | Drive round the house to map it, without cleaning |
| `vacuum_start_mapping` | Clean the whole house, making a new map |
| `vacuum_rename_segment` | Give a room (`segment_id`) its own name (`segment_name`, up to 20 characters) |
| `vacuum_set_cleaning_sequence` | The order to clean the rooms in (`[5,3,2]`); `[]` for the robot's own |
| `vacuum_set_custom_cleaning` | Rooms' own suction, water and passes, one of each per room; used with **Customized cleaning** on |
| `vacuum_rename_map` | Name a saved map |
| `vacuum_delete_map` | Delete a saved map (the current one without `map_id`); it can't be undone unless the map has a copy |
| `vacuum_backup_map` | Save a copy of a map in the cloud |
| `vacuum_restore_map` | Put back copy `recovery_map_index` of a map (1 is the newest) |
| `vacuum_set_obstacle_ignore` | Have the robot go over an obstacle it found at `x`, `y`, or avoid it again |
| `vacuum_set_restricted_zone` | Valetudo: its virtual `walls`, no-go `zones` and `no_mops` zones, each `[x0, y0, x1, y1]` in mm |
| `vacuum_merge_segments` | Valetudo: join two rooms that touch (`segments: [3, 4]`); the first keeps its number and name |
| `vacuum_split_segments` | Valetudo: split a room (`segment`) in two along a `line` `[x0, y0, x1, y1]` in mm, from wall to wall |
| `vacuum_install_voice_pack` | Valetudo: install a voice pack (`language`, and a `file` in Home Assistant's config folder or a `url` with its `md5`), for the robot to speak in it |
| `vacuum_ai_pick_up` | Valetudo with an AI task: what is lying on the floor to pick up, by room; returned, and sent as a notification unless `notify: false` ([docs/AI.md](docs/AI.md)) |

Without `suction_level` or `water_volume`, the cleaning services use the robot's current settings, as the app does. The map edits wait for the robot to finish what it is doing: it saves the map at the end of a task.

Through Xiaomi's cloud, restricted zones and merging and splitting rooms stay with the Xiaomi Home app: those services say they aren't supported.

## Events

Fired on the Home Assistant bus (payload always includes `entity_id` and `device_id`):

| Event | When |
|---|---|
| `dreame_vacuum_3d_task_status` | A cleaning task ends: `completed`, `area`, `duration`, and `segments` when this integration started a room clean |
| `dreame_vacuum_3d_consumable` | A consumable drops to or below the warning threshold |
| `dreame_vacuum_3d_error` | Robot reports an error |
| `dreame_vacuum_3d_information` | Warnings / informational codes (low water, paused, etc.) |
| `dreame_vacuum_3d_ai` | Valetudo with an AI task: a message from it (`type`: `pet_waste`, `water`, `summary`, `pick_up`, `error`), with `title`, `message`, `image` and `items` ([docs/AI.md](docs/AI.md#events)) |

Persistent notifications can be enabled per category in the options. They are written in Home Assistant's language (English and Spanish so far).

## Options

From the integration's **Configure** button:

| Option | Description | Default |
|---|---|---|
| Coexist | Slower docked polling while another Dreame integration is installed | on |
| Notification categories | Persistent notifications for cleanup completed, consumables, information, warnings, errors | as configured |
| Consumable warning threshold | Remaining % that triggers a consumable event/notification | 15 |
| End a return the robot leaves open at its dock | Valetudo robots: after 5 minutes returning, at the dock already, end the job and wash the mop if it was mopping | off |
| Live camera in the card, AI task… | Valetudo robots: the camera, and the AI's options ([docs/AI.md](docs/AI.md#turning-it-on)) | off |

Reconfigure the local IP if the robot's address changed. When the cloud session expires, the integration logs in again with the saved password; it asks you to reauthenticate only when Xiaomi wants a captcha or a verification code.

## Development

```bash
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements_test.txt
ruff check .
ruff format --check .
mypy
python scripts/check_translations.py
pytest
cd card && npm ci && npm run lint && npm test && npm run build   # the card; commit the rebuilt bundle with its source
npx playwright install chromium && npm run test:browser   # the card in the demo, in a browser
```

`main` is protected: changes go in through a pull request. Required checks are **Python tests** (ruff, formatting, mypy, translations, pytest with a 95 % coverage floor) and **Validate** (HACS + hassfest); see [CONTRIBUTING.md](CONTRIBUTING.md).

Layout: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Security model: [docs/ASSURANCE.md](docs/ASSURANCE.md) and [SECURITY.md](SECURITY.md). Who decides what: [GOVERNANCE.md](GOVERNANCE.md); what comes next: [ROADMAP.md](ROADMAP.md).

### Releasing

```bash
gh workflow run release.yml -f bump=patch
gh workflow run release.yml -f bump=minor -f dry_run=true
```

The [Release workflow](.github/workflows/release.yml) bumps `manifest.json`, updates [`CHANGELOG.md`](CHANGELOG.md), tags and publishes `dreame_vacuum_3d.zip` with a signed build-provenance attestation.

## Credits

This integration ports protocol knowledge, property maps and service names from **[Tasshack/dreame-vacuum](https://github.com/Tasshack/dreame-vacuum)** (MIT). See [NOTICE](NOTICE) for the upstream copyright. Dreame Vacuum 3D is an independent project and is not affiliated with Tasshack, Dreame or Xiaomi.

## License

[MIT](LICENSE). Portions derived from Tasshack/dreame-vacuum remain under MIT as stated in [NOTICE](NOTICE).
