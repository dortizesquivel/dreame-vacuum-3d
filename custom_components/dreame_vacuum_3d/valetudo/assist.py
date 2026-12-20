"""Tools for Home Assistant's voice assistants: where the robot saw a thing, and what is left to pick up.

Registered as an LLM API per robot with AI on ("Dreame Vacuum 3D (<robot>)"); a conversation agent uses it once
it's ticked in the agent's options, next to "Assist".
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Any, cast

from homeassistant.core import HomeAssistant
from homeassistant.helpers import llm
import probatio as vol

from ..const import DOMAIN

if TYPE_CHECKING:
    from .ai import ValetudoAI

PROMPT = (
    "The robot vacuum {name} films the floor of the house while it cleans and remembers what it saw and where, "
    "under the furniture too. To answer where something is, or what is left lying around, use its tools; say the "
    "room, where in it, and when it was seen. If it was not seen, say so: don't guess."
)


class FindThings(llm.Tool):
    """Where the robot last saw something."""

    name = "find_things_seen_by_robot_vacuum"
    description = (
        "Where the robot vacuum last saw a thing (keys, a remote, a sock, a toy...) on its rounds: the room, where "
        "in it, when, and whether it was under furniture. Give the thing's name, with synonyms if unsure; leave it "
        "empty to get everything it saw lately."
    )
    parameters = vol.Schema({vol.Optional("query", default=""): str})
    annotations = llm.ToolAnnotations(read_only=True, destructive=False, idempotent=True, open_world=False)
    integration = DOMAIN

    def __init__(self, ai: ValetudoAI) -> None:
        self._ai = ai

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext
    ) -> llm.ToolResult:
        found = [
            {k: v for k, v in s.items() if k != "picture"}
            for s in self._ai.find(tool_input.tool_args.get("query") or "")
        ]
        if not found:
            return llm.ToolResult(data={"seen": [], "note": "The robot hasn't seen that."})
        return llm.ToolResult(data={"seen": cast(Any, found)})


class PickUp(llm.Tool):
    """What is left to pick up off the floor."""

    name = "things_to_pick_up_for_robot_vacuum"
    description = "What the robot vacuum saw lying on the floor that should be picked up before it cleans, by room."
    annotations = llm.ToolAnnotations(read_only=True, destructive=False, idempotent=True, open_world=False)
    integration = DOMAIN

    def __init__(self, ai: ValetudoAI) -> None:
        self._ai = ai

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context: llm.LLMContext
    ) -> llm.ToolResult:
        return llm.ToolResult(data={"pick_up": cast(Any, self._ai.pick_up())})


class RobotAPI(llm.API):
    """The robot's tools, for one robot."""

    def __init__(self, hass: HomeAssistant, entry_id: str, title: str, ai: ValetudoAI) -> None:
        super().__init__(hass=hass, id=f"{DOMAIN}-{entry_id}", name=f"Dreame Vacuum 3D ({title})")
        self._title = title
        self._ai = ai

    async def async_get_api_instance(self, llm_context: llm.LLMContext) -> llm.APIInstance:
        return llm.APIInstance(
            api=self,
            api_prompt=PROMPT.format(name=self._title),
            llm_context=llm_context,
            tools=[FindThings(self._ai), PickUp(self._ai)],
        )


def register(hass: HomeAssistant, entry_id: str, title: str, ai: ValetudoAI) -> Any:
    """Register the robot's API; returns the function that removes it."""
    return llm.async_register_api(hass, RobotAPI(hass, entry_id, title, ai))
