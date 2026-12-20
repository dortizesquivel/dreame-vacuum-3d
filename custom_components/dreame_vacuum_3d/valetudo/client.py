"""Valetudo's HTTP API on the robot: JSON requests, commands and Server-Sent Events."""

from __future__ import annotations

import asyncio
import base64
from collections.abc import AsyncIterator
import json
import logging
from typing import Any

import aiohttp

_LOGGER = logging.getLogger(__name__)

API = "/api/v2"
TIMEOUT = aiohttp.ClientTimeout(total=15)
# An SSE stream sends a keep-alive comment every 5 s; no bytes for this long means it's dead.
SSE_IDLE = 30.0


class ValetudoError(Exception):
    """Valetudo didn't answer, or answered with an error."""


class ValetudoAuthError(ValetudoError):
    """Valetudo refused the user and password (HTTP 401)."""


class ValetudoClient:
    """One robot's Valetudo, at `host` (an address or a name, optionally with a port or a scheme)."""

    def __init__(
        self,
        session: aiohttp.ClientSession,
        host: str,
        username: str | None = None,
        password: str | None = None,
    ) -> None:
        self.session = session
        host = host.strip().rstrip("/")
        self.base = host if host.startswith(("http://", "https://")) else f"http://{host}"
        # Basic auth as a header: aiohttp's BasicAuth is deprecated, and its replacement is only in newer aiohttp.
        token = base64.b64encode(f"{username}:{password or ''}".encode()).decode() if username else None
        self.headers = {"Authorization": f"Basic {token}"} if token else {}

    def url(self, path: str) -> str:
        """The full URL of an API path such as `/robot/state`."""
        return f"{self.base}{API}{path}"

    async def get(self, path: str) -> Any:
        """GET an API path and return its JSON."""
        return await self._request("GET", path)

    async def get_bytes(self, path: str) -> bytes:
        """GET an API path and return its body as it is (a picture)."""
        try:
            async with self.session.get(self.url(path), headers=self.headers, timeout=TIMEOUT) as resp:
                if resp.status == 401:
                    raise ValetudoAuthError("Valetudo refused the user and password")
                if resp.status >= 400:
                    raise ValetudoError(f"GET {path}: HTTP {resp.status}")
                return await resp.read()
        except (aiohttp.ClientError, TimeoutError) as err:
            raise ValetudoError(f"GET {path}: {err or type(err).__name__}") from err

    async def put(self, path: str, body: dict[str, Any]) -> Any:
        """PUT a command; Valetudo answers 200 with an empty body (or `OK`)."""
        return await self._request("PUT", path, body)

    async def _request(self, method: str, path: str, body: dict[str, Any] | None = None) -> Any:
        try:
            async with self.session.request(
                method, self.url(path), json=body, headers=self.headers, timeout=TIMEOUT
            ) as resp:
                if resp.status == 401:
                    raise ValetudoAuthError("Valetudo refused the user and password")
                text = await resp.text()
                if resp.status >= 400:
                    raise ValetudoError(f"{method} {path}: HTTP {resp.status} {_message(text)}")
        except (aiohttp.ClientError, TimeoutError) as err:
            raise ValetudoError(f"{method} {path}: {err or type(err).__name__}") from err
        if not text or text == "OK":
            return None
        try:
            return json.loads(text)
        except ValueError as err:
            raise ValetudoError(f"{method} {path}: not JSON") from err

    async def events(self, path: str) -> AsyncIterator[tuple[str, Any]]:
        """Yield `(event, data)` from an SSE endpoint until the stream ends or goes quiet.

        Raises ValetudoError when it can't connect or the stream breaks; the caller reconnects.
        """
        try:
            async with self.session.get(
                self.url(path),
                headers={**self.headers, "Accept": "text/event-stream"},
                timeout=aiohttp.ClientTimeout(total=None, sock_connect=15, sock_read=SSE_IDLE),
            ) as resp:
                if resp.status == 401:
                    raise ValetudoAuthError("Valetudo refused the user and password")
                if resp.status >= 400:
                    raise ValetudoError(f"SSE {path}: HTTP {resp.status}")
                async for event, data in parse_sse(resp.content):
                    yield event, data
        except (aiohttp.ClientError, TimeoutError) as err:
            raise ValetudoError(f"SSE {path}: {err or type(err).__name__}") from err


async def parse_sse(content: aiohttp.StreamReader | Any) -> AsyncIterator[tuple[str, Any]]:
    """The events of a text/event-stream, with their `data` lines joined and parsed as JSON.

    Comments (`: sse-keep-alive`) are skipped; an event whose data isn't JSON is skipped too.
    """
    event, data = "message", list[str]()
    async for raw in content:
        line = raw.decode("utf-8", "replace").rstrip("\r\n")
        if not line:
            if data:
                try:
                    yield event, json.loads("\n".join(data))
                except ValueError:
                    _LOGGER.debug("Skipping a %s event that isn't JSON", event)
            event, data = "message", []
            continue
        if line.startswith(":"):
            continue
        field, _, value = line.partition(":")
        value = value.removeprefix(" ")
        if field == "event":
            event = value
        elif field == "data":
            data.append(value)


def _message(text: str) -> str:
    """Valetudo's error body: a JSON string, a JSON object with a message, or plain text."""
    try:
        parsed = json.loads(text)
    except ValueError:
        return text[:200]
    if isinstance(parsed, dict):
        return str(parsed.get("message") or parsed)[:200]
    return str(parsed)[:200]


async def wait_or_stop(stop: asyncio.Event, seconds: float) -> bool:
    """Sleep `seconds` unless `stop` is set first; True when stopped."""
    try:
        await asyncio.wait_for(stop.wait(), seconds)
    except TimeoutError:
        return False
    return True
