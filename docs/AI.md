# The robot's pictures, looked at by an AI

A robot on [Valetudo](VALETUDO.md) has a camera: it photographs the obstacles it avoids, and it can stream what it sees. With an **AI task** chosen in the integration's options, Home Assistant hands those pictures to a model that sees pictures, and the integration turns what it says into notifications, no-go zones, answers to Assist and lines on the card.

The integration talks to no model itself: it uses Home Assistant's [AI task](https://www.home-assistant.io/integrations/ai_task/), so any integration that offers one works (OpenAI, Google Gemini, Anthropic, Ollama, or a local OpenAI-compatible server such as LM Studio or llama.cpp). The model has to see pictures. **The pictures go only to the AI task you choose**: with a model on your own network, they never leave home.

A model of 20 to 30 billion parameters that sees pictures, on a computer with a recent GPU or Apple silicon, takes some 10 to 20 seconds per picture; that is fast enough, since nothing waits for it.

## Turning it on

Settings → Devices & services → Dreame Vacuum 3D → **Configure** on a Valetudo robot:

| Option | What it does | Default |
|---|---|---|
| AI task | The model to use. Empty turns all of this off. | empty |
| Send its messages to | Notify services (`mobile_app_your_phone`…). Without any, the messages are persistent notifications. | none |
| Look around while it cleans | A frame of the camera now and then says what is where (see [The house's inventory](#the-houses-inventory)). Needs **Live camera in the card** and camera streaming in Valetudo. | off |
| A no-go zone around a pet's mess | See [A pet's mess](#a-pets-mess). | on |
| Before a scheduled cleaning, say what to pick up | Minutes before each of Valetudo's timers; 0 for never. | 30 |

The model answers in Home Assistant's language (English and Spanish are written out; others are asked for by name).

## What it does

### Obstacles

Each obstacle the robot photographs is described once, when it appears on the map: what it is, a sentence about it, whether it is something to pick up (a shoe, a sock, a toy, a cable), whether it is a pet's mess, and whether the robot could go over it. The card shows this under the photo when you tap the obstacle's tag; the photo and the answer are kept 30 days (the last 300 obstacles). If the model can't answer (it is off, still loading, or answers something else), the obstacle is tried again a minute later and five minutes after that, not on every map: each try fetches the photo from the robot, which allows few of those, and the card's drawer needs them too. Each try gets two minutes. A tap on the tag while it is being described waits for that answer.

### A pet's mess

When the model says an obstacle is a pet's mess, the integration at once:

- adds a no-go zone 60 × 60 cm around it to the robot's own (if the option is on), so neither this cleaning nor the next drags through it;
- sends a warning with the photo, and the room.

Take the zone off in the card's no-entry mode (tap it) or in Valetudo once it is clean.

### Water and stains

While it looks around (the inventory), a frame that shows water or a liquid on the floor sends a warning, once per room and cleaning; stains are noted for the summary.

### After each cleaning

When the robot is back (docked or idle after cleaning), a summary says where it cleaned, what it found, and **what is left to pick up, by room**: "Bathroom: a pair of trainers. Kids' room: a toy car." It goes to the notify services with the last picture of something to pick up. If the model fails, a plain summary from what was recorded goes instead.

### Before a scheduled cleaning

For each of Valetudo's timers, *lead* minutes before it runs, a notice lists what to pick up first (what the robot saw lying on the floor the last time, by room). The `dreame_vacuum_3d.vacuum_ai_pick_up` service gives the same list at any time, and returns it:

```yaml
action: dreame_vacuum_3d.vacuum_ai_pick_up
target:
  entity_id: vacuum.robot
data:
  notify: false        # only return it
response_variable: pick_up
```

### When it stops on an error

When the robot reports a new error, the integration takes a frame of its camera (if streaming is on) and asks the model what probably happened and what to do ("it's stuck on the edge of the rug; lift it off and press start"). The message carries the picture.

### The house's inventory

With **Look around while it cleans** on, a frame of the camera every 20 seconds or so (only after the robot has moved 60 cm, turned 40° or changed rooms) is described: what can be seen and where, in which room, whether it lies on the floor, whether it is **under a sofa, a bed or a cupboard** (the robot's camera is 9 cm off the floor and sees what you only see on your knees), and whether there is a stain or water. The frames are kept 30 days in `config/dreame_vacuum_3d/`.

- **Assist** gets two tools for this robot: tick *Dreame Vacuum 3D (the robot's name)* under **Control Home Assistant** in an LLM conversation agent's options (next to *Assist*). They are *where did the robot see…* ("¿Dónde has visto las llaves?" → "In the living room, under the sofa, on Tuesday at 10:40") and *what is there to pick up*.
- **The card**: with one room picked, its drawer lists what the robot last saw in it, with the frame.

## Events

Every message is also fired on the bus as `dreame_vacuum_3d_ai`, for automations:

| Field | |
|---|---|
| `type` | `pet_waste`, `water`, `summary`, `pick_up` or `error` |
| `entity_id` | the robot's vacuum entity |
| `title`, `message` | as sent |
| `image` | a signed path to the picture, valid a day, or null |
| `items` | what it is about: obstacles or things seen, each with `thing`, `room`, `where`… |

```yaml
triggers:
  - trigger: event
    event_type: dreame_vacuum_3d_ai
    event_data:
      type: pet_waste
actions:
  - action: vacuum.pause
    target:
      entity_id: vacuum.robot
```

## The card: how much room the robot left

Unrelated to the model, but over the same pictures: `camera: { margins: true }`, or the ⊚ button on the camera's bar, draws a ring round each obstacle the robot passed near, as far out as it stayed, with the size ("12 cm"), in 3D and over the camera's picture. The robot doesn't say how much room it leaves, so it is measured on its path: the nearest point of the path, less the robot's radius (17.5 cm). An obstacle's drawer says it too: "It went by 12 cm from it."

## Privacy

- The pictures go to the AI task you choose and nowhere else. Choose a model at home if they shouldn't leave it.
- The prompts tell the model not to describe people; a frame with a person in it is described without them.
- The kept frames and obstacle photos are served only to users who may see the vacuum, and removed with the integration.
- Notifications carry a link to the picture, signed for a day.
