"""Still frames from the robot's camera, for the AI (docs/AI.md).

The camera's stream (MPEG-TS, MPEG-1 video; see stream.py) is read with the entry's credentials and piped into
Home Assistant's ffmpeg, which writes a JPEG every `every` seconds. Valetudo takes up to 4 viewers at once, so this
doesn't take the camera from the card.
"""

from __future__ import annotations

import asyncio
from collections.abc import AsyncIterator, Callable
import contextlib
import logging

import aiohttp
from homeassistant.core import HomeAssistant

from .client import ValetudoClient
from .stream import CHUNK, STREAM_PATH

_LOGGER = logging.getLogger(__name__)

SOI, EOI = b"\xff\xd8", b"\xff\xd9"
WIDTH = 640  # a frame's width, px: enough for the model, small to keep
RETRY = 5  # s before the camera's stream is opened again after it dropped; doubled while it can't be opened, up to
MAX_RETRY = 60  # s


class FrameError(Exception):
    """The camera couldn't be read."""


def ffmpeg_binary(hass: HomeAssistant) -> str:
    try:
        from homeassistant.components.ffmpeg import get_ffmpeg_manager

        return get_ffmpeg_manager(hass).binary
    except ImportError, ValueError:
        return "ffmpeg"


async def frames(hass: HomeAssistant, client: ValetudoClient, every: float) -> AsyncIterator[bytes]:
    """JPEG frames from the camera, the first at once and then one every `every` s, until the caller stops.

    Raises FrameError when the camera can't be opened or ffmpeg can't be run.
    """
    try:
        upstream = await client.session.get(
            client.url(STREAM_PATH),
            headers=client.headers,
            timeout=aiohttp.ClientTimeout(total=None, sock_connect=15, sock_read=20),
        )
    except (aiohttp.ClientError, TimeoutError) as err:
        raise FrameError(f"Couldn't reach the robot's camera: {err}") from err
    if upstream.status != 200:
        upstream.release()
        raise FrameError(f"The robot's camera answered HTTP {upstream.status}")
    try:
        proc = await asyncio.create_subprocess_exec(
            ffmpeg_binary(hass),
            *("-hide_banner", "-loglevel", "error", "-f", "mpegts", "-i", "pipe:0"),
            *("-vf", f"fps=1/{every:g},scale={WIDTH}:-2", "-q:v", "5", "-f", "image2pipe", "-c:v", "mjpeg", "pipe:1"),
            stdin=asyncio.subprocess.PIPE,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.DEVNULL,
        )
    except OSError as err:
        upstream.release()
        raise FrameError(f"Couldn't run ffmpeg: {err}") from err

    stdin, stdout = proc.stdin, proc.stdout
    if stdin is None or stdout is None:  # pragma: no cover - asked for pipes
        raise FrameError("No pipes to ffmpeg")

    async def feed() -> None:
        try:
            async for chunk in upstream.content.iter_chunked(CHUNK):
                stdin.write(chunk)
                await stdin.drain()
        except (aiohttp.ClientError, ConnectionError, TimeoutError) as err:
            _LOGGER.debug("Camera stream for frames ended: %s", err)
        finally:
            with contextlib.suppress(ConnectionError):
                stdin.close()

    feeder = asyncio.ensure_future(feed())
    try:
        async for frame in split_jpegs(stdout):
            yield frame
    finally:
        feeder.cancel()
        upstream.release()
        if proc.returncode is None:
            with contextlib.suppress(ProcessLookupError):
                proc.kill()
            await proc.wait()


async def lasting(open_frames: Callable[[], AsyncIterator[bytes]], what: str) -> AsyncIterator[bytes]:
    """The frames `open_frames()` gives, the camera's stream opened again whenever it drops or can't be opened.

    For the readers that run while the robot cleans, which a dropped stream would otherwise end for the rest of the
    cleaning; they stop by being cancelled. `what` names the reader in the log.
    """
    wait, told = 0.0, False
    while True:
        try:
            async for frame in open_frames():
                wait, told = 0.0, False
                yield frame
            _LOGGER.debug("The camera's stream for %s ended; opening it again", what)
        except FrameError as err:
            if not told:
                _LOGGER.info("No frames from the robot's camera for %s, trying again: %s", what, err)
                told = True
        wait = min(max(2 * wait, RETRY), MAX_RETRY)
        await asyncio.sleep(wait)


async def one_frame(hass: HomeAssistant, client: ValetudoClient, wait: float = 20) -> bytes:
    """One frame from the camera now. Raises FrameError."""

    async def first() -> bytes:
        async for frame in frames(hass, client, 1):
            return frame
        raise FrameError("The camera sent no picture")

    try:
        async with asyncio.timeout(wait):
            return await first()
    except TimeoutError as err:
        raise FrameError("The camera sent no picture in time") from err


async def split_jpegs(stream: asyncio.StreamReader) -> AsyncIterator[bytes]:
    """The JPEG images in a stream of them, one after another (ffmpeg's image2pipe)."""
    buf = b""
    while chunk := await stream.read(64 * 1024):
        buf += chunk
        while (start := buf.find(SOI)) >= 0 and (end := buf.find(EOI, start + 2)) >= 0:
            yield buf[start : end + 2]
            buf = buf[end + 2 :]
        if (start := buf.find(SOI)) > 0:
            buf = buf[start:]
