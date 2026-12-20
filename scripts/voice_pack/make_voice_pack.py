"""Make a Dreame voice pack: speak each phrase of a list with a Wyoming TTS server, and pack the files.

The robot plays `<id>.ogg` (Ogg Vorbis, 16 kHz mono) for each event; a pack is a .tar.gz of those
files with no folder. Install it with the `dreame_vacuum_3d.vacuum_install_voice_pack` service.

    pip install numpy soundfile soxr
    python scripts/voice_pack/make_voice_pack.py --host 192.168.1.40 --port 10201 --voice my-voice \\
        --sounds robot-audio-EN/ --out voice_es.tar.gz

`--sounds` is a copy of the robot's own pack (`/audio/EN` on the robot): the startup and shutdown
chimes (0 and 200) and any phrase the list leaves out are taken from it, so the pack is complete.
"""

from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import shutil
import socket
import tarfile
import tempfile

import numpy as np
import soundfile as sf
import soxr

RATE = 16000
PEAK = 0.89  # about -1 dBFS, like the robot's own files
PHRASES = Path(__file__).with_name("es.tsv")


def _send(sock: socket.socket, kind: str, data: dict | None = None) -> None:
    body = json.dumps(data or {}).encode()
    header = {"type": kind, "version": "1.5.4", "data_length": len(body), "payload_length": 0}
    sock.sendall(json.dumps(header).encode() + b"\n" + body)


def synthesize(host: str, port: int, text: str, voice: str | None) -> tuple[bytes, int]:
    """16-bit mono PCM and its rate, from a Wyoming TTS server."""
    with socket.create_connection((host, port), timeout=180) as sock:
        _send(sock, "synthesize", {"text": text, **({"voice": {"name": voice}} if voice else {})})
        stream, pcm, rate = sock.makefile("rb"), bytearray(), RATE
        while line := stream.readline():
            header = json.loads(line)
            data = header.get("data") or {}
            if header.get("data_length"):
                data.update(json.loads(stream.read(header["data_length"])))
            payload = stream.read(header["payload_length"]) if header.get("payload_length") else b""
            if header["type"] in ("audio-start", "audio-chunk"):
                if data.get("width", 2) != 2 or data.get("channels", 1) != 1:
                    raise SystemExit(f"Expected 16-bit mono audio, got {data}")
                rate = data.get("rate", rate)
                pcm += payload
            elif header["type"] == "audio-stop":
                return bytes(pcm), rate
            elif header["type"] == "error":
                raise SystemExit(f"The TTS server failed: {data}")
    raise SystemExit("The TTS server closed the connection")


def render(pcm: bytes, rate: int) -> np.ndarray:
    """Resampled to 16 kHz, silence trimmed to 80 ms either side, peak at about -1 dBFS."""
    audio = np.frombuffer(pcm, dtype="<i2").astype(np.float32) / 32768
    if rate != RATE:
        audio = soxr.resample(audio, rate, RATE)
    loud = np.flatnonzero(np.abs(audio) > 0.01)
    if loud.size:
        pad = int(0.08 * RATE)
        audio = audio[max(0, loud[0] - pad) : loud[-1] + pad]
    return audio * (PEAK / max(1e-6, float(np.abs(audio).max())))


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--host", required=True, help="the Wyoming TTS server")
    parser.add_argument("--port", type=int, default=10200)
    parser.add_argument("--voice", help="the server's voice; its default if left out")
    parser.add_argument("--phrases", type=Path, default=PHRASES, help="id<TAB>text lines (default: es.tsv)")
    parser.add_argument("--sounds", type=Path, help="the robot's own pack, for chimes and phrases not in the list")
    parser.add_argument("--only", help="comma-separated ids, to redo a few phrases into --work")
    parser.add_argument("--work", type=Path, help="keep the .ogg files here (default: a temporary folder)")
    parser.add_argument("--out", type=Path, default=Path("voice_pack.tar.gz"))
    parser.add_argument("--jobs", type=int, default=2, help="phrases spoken at once")
    args = parser.parse_args()

    rows = [line.rstrip("\n").split("\t") for line in args.phrases.read_text(encoding="utf-8").splitlines()]
    phrases = {row[0]: row[1] for row in rows if row and row[0] and not row[0].startswith("#")}
    if args.only:
        phrases = {k: v for k, v in phrases.items() if k in args.only.split(",")}

    with tempfile.TemporaryDirectory() as tmp:
        work = args.work or Path(tmp)
        work.mkdir(parents=True, exist_ok=True)
        if args.sounds:
            for original in args.sounds.glob("*.ogg"):
                if original.stem not in phrases and not (work / original.name).exists():
                    shutil.copy(original, work / original.name)

        def speak(item: tuple[str, str]) -> str:
            sound_id, text = item
            pcm, rate = synthesize(args.host, args.port, text, args.voice)
            sf.write(work / f"{sound_id}.ogg", render(pcm, rate), RATE, format="OGG", subtype="VORBIS")
            return sound_id

        with ThreadPoolExecutor(args.jobs) as pool:
            for done, sound_id in enumerate(pool.map(speak, phrases.items()), 1):
                print(f"{done}/{len(phrases)} {sound_id}.ogg", flush=True)

        files = sorted(work.glob("*.ogg"), key=lambda p: int(p.stem) if p.stem.isdigit() else 1 << 30)
        with tarfile.open(args.out, "w:gz") as tar:
            for f in files:
                info = tar.gettarinfo(f, arcname=f.name)
                info.uid = info.gid = 0
                info.uname = info.gname = "root"
                with f.open("rb") as data:
                    tar.addfile(info, data)

    md5 = hashlib.md5(args.out.read_bytes(), usedforsecurity=False).hexdigest()
    print(f"{args.out}: {len(files)} sounds, {args.out.stat().st_size} bytes, md5 {md5}")


if __name__ == "__main__":
    main()
