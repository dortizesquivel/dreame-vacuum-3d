# Roadmap

What the project plans to do over the next year, until the end of 2027, and what it won't do. Plans move with what people use it for: vote for the [feature requests](https://github.com/dortizesquivel/dreame-vacuum-3d/issues?q=label%3Aenhancement) you want with a 👍, or open one.

## Planned

- **More models marked tested**: only the X10+ (`dreame.vacuum.p2114a`) is tested today. Others are added from the diagnostics their owners send, as [CONTRIBUTING.md](CONTRIBUTING.md#adding-a-model-via-diagnostics) explains.
- **Map-edit services**: merging and splitting rooms, under the same names as Tasshack's (renaming rooms, their own settings and order, the saved maps, and no-go zones and virtual walls on a Valetudo robot are done).
- **Valetudo, next steps** ([docs/VALETUDO.md](docs/VALETUDO.md#improvements-this-makes-possible)): per-room "last cleaned" sensors from the local history.
- **The rooms in 3D from the robot's camera**: the robot keeps frames of its camera with where it took them, and [docs/house-model.md](docs/house-model.md#with-the-robots-own-camera-valetudo) builds a model from them with an AI agent. Next: a script that builds it on its own, with a depth model for what the walls and furniture hide.
- **Upkeep**: keep up with Home Assistant, Xiaomi's cloud login and three.js releases, keep the dependencies current, and keep the OpenSSF Scorecard checks.

## Ideas, not decided

From the design notes; they go ahead if people ask for them.

- **The last saved map when Xiaomi's cloud doesn't answer**, so the card still shows the house.
- **Several floors at once**: the saved maps stacked, the active one highlighted.
- **A queue of cleanings**: "the kitchen mopping, then the living room vacuuming", one after the other.
- **Assist sentences**: "clean the kitchen", "how long has it got left?".

## Not planned

- **Obstacle photos and the camera through Xiaomi's cloud**: the robot would upload floor-level photos and video of the home to it. With [Valetudo](docs/VALETUDO.md) they stay at home: the card shows the camera live and the photos of obstacles.
- **Editing no-go zones, walls or rooms in the 3D card through Xiaomi's cloud**: the Xiaomi Home app already does it (on a Valetudo robot the card edits no-go zones and walls).
- **Other backends** than Xiaomi's cloud and Valetudo, and **vacuums that aren't Dreame**.
- **Automations inside the integration**, like not cleaning where someone is, or cleaning with solar surplus: they belong in Home Assistant automations, built on the integration's entities and services.
- **Telemetry or a cloud of our own**: the integration talks only to Xiaomi's cloud and to the robot.

## Done

See the [changelog](CHANGELOG.md) and the [releases](https://github.com/dortizesquivel/dreame-vacuum-3d/releases).
