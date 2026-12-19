#!/usr/bin/env python3
"""Checks a planned cut in a music track: do both sides share their harmony and level?

    python3 -I cutcheck.py <track> <bpm> <phase> <from_beat> <to_beat> [--bars 2]

Removing beats from_beat..to_beat-1 joins the track at from_beat to the track at to_beat. Prints
the chroma similarity (cosine, 0 to 1) of the bars before each side and of the bars after each
side, and the loudness step at the join. Above 0.95 on both the join is usually inaudible once
crossfaded on the downbeat; below 0.9 pick other beats (keep them a whole number of bars apart,
and on downbeats). Needs ffmpeg and numpy.
"""
import subprocess
import sys

import numpy as np

SR = 22050


def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


def chroma(x):
    n = 4096
    hop = 1024
    if len(x) < n:
        return np.zeros(12)
    frames = np.lib.stride_tricks.sliding_window_view(x, n)[::hop] * np.hanning(n)
    mag = np.abs(np.fft.rfft(frames, axis=1)).mean(axis=0)
    freqs = np.fft.rfftfreq(n, 1 / SR)
    keep = (freqs > 55) & (freqs < 4000)
    pitch = np.round(12 * np.log2(freqs[keep] / 440.0)).astype(int) % 12
    out = np.zeros(12)
    np.add.at(out, pitch, mag[keep])
    return out / (np.linalg.norm(out) + 1e-9)


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)


def main(argv):
    if len(argv) < 6 or argv[1] in ("-h", "--help"):
        print(__doc__.strip())
        return 2
    path, bpm, phase, a, b = argv[1], float(argv[2]), float(argv[3]), float(argv[4]), float(argv[5])
    bars = int(argv[argv.index("--bars") + 1]) if "--bars" in argv else 2
    x = decode(path)
    beat = 60.0 / bpm
    span = bars * 4 * beat
    t = lambda m: phase + m * beat
    seg = lambda s, e: x[max(0, int(s * SR)):max(0, int(e * SR))]
    pre_a, pre_b = seg(t(a) - span, t(a)), seg(t(b) - span, t(b))
    post_a, post_b = seg(t(a), t(a) + span), seg(t(b), t(b) + span)
    print(f"cut beats {a:g} to {b:g}: track {t(a):.3f} s to {t(b):.3f} s ({(b - a) * beat:.2f} s removed)")
    print(f"harmony before each side  {float(chroma(pre_a) @ chroma(pre_b)):.3f}")
    print(f"harmony after each side   {float(chroma(post_a) @ chroma(post_b)):.3f}")
    print(f"level step at the join    {rms_db(seg(t(b), t(b) + beat)) - rms_db(seg(t(a) - beat, t(a))):+.1f} dB")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
