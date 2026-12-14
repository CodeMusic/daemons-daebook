#!/usr/bin/env python3
"""make_sounds.py -- DAEBOOK's reaction sounds, made from arithmetic (DRAFT; the user, 2026-12-14: "both must have
similar sound effects like facebook, when u react. It makes people engage").

    python3 tools/make_sounds.py --write     # writes app/assets/sounds/*.wav
    python3 tools/make_sounds.py             # checks they are what this makes (exit 1 if not)

OFF THE CLOCK: a soft pluck, one of six notes of a major pentatonic scale (C5 to C6), chosen at random each time, so a run
of reactions plays a little tune. ON THE CLOCK: one soft two-note chime (E5 then B5). Mono, 22050 Hz, 16-bit. Standard
library only, so a fresh clone remakes them byte for byte.
"""
import io, math, struct, sys, wave
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "app/assets/sounds"
RATE = 22050
PENTA = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50]


def env(t, attack, decay):
    return min(1.0, t / attack) * math.exp(-t / decay)


def pluck(f, length=0.4):
    n = int(RATE * length)
    return [0.32 * env(i / RATE, 0.004, 0.09) * (0.8 * math.sin(2 * math.pi * f * i / RATE) + 0.2 * math.sin(4 * math.pi * f * i / RATE))
            for i in range(n)]


def chime(length=0.9):
    n, out = int(RATE * length), []
    for i in range(n):
        t = i / RATE
        a = env(t, 0.006, 0.22) * math.sin(2 * math.pi * 659.25 * t)
        t2 = t - 0.09
        b = env(t2, 0.006, 0.3) * math.sin(2 * math.pi * 987.77 * t2) if t2 > 0 else 0.0
        out.append(0.24 * a + 0.2 * b)
    return out


def wav(samples):
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes(b"".join(struct.pack("<h", max(-32767, min(32767, int(s * 32767)))) for s in samples))
    return buf.getvalue()


def build():
    out = {"note%d.wav" % i: wav(pluck(f)) for i, f in enumerate(PENTA)}
    out["chime.wav"] = wav(chime())
    return out


def main(argv):
    want, stale = build(), []
    for name, data in want.items():
        p = OUT / name
        if not p.is_file() or p.read_bytes() != data:
            stale.append(name)
    if "--write" in argv:
        OUT.mkdir(parents=True, exist_ok=True)
        for name in stale:
            (OUT / name).write_bytes(want[name])
        print("make_sounds: wrote %d" % len(stale)); return 0
    print("make_sounds: %s" % ("current" if not stale else "stale: " + ", ".join(stale)))
    return 1 if stale else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
