#!/usr/bin/env python3
"""Checks that the cuts of a video land on the music's beat grid.

    python3 -I beatcheck.py <video.mp4> <bpm> <phase> [--threshold 12] [--fps 30]

Finds the hard cuts with ffmpeg's scene detection and prints, for each, its time, its position
in beats (beat 0 at <phase> seconds) and how far it is from the nearest half beat, in ms and in
frames. A cut within one frame reads as on the beat; two or three frames early still reads as on
the beat, late does not. Soft transitions (fades, pushes inside one light scene) may not be
detected; lower --threshold to see more of them. Needs ffmpeg.
"""
import re
import subprocess
import sys


def main(argv):
    if len(argv) < 4 or argv[1] in ("-h", "--help"):
        print(__doc__.strip())
        return 2
    video, bpm, phase = argv[1], float(argv[2]), float(argv[3])
    threshold, fps = 12.0, 30.0
    if "--threshold" in argv:
        threshold = float(argv[argv.index("--threshold") + 1])
    if "--fps" in argv:
        fps = float(argv[argv.index("--fps") + 1])
    run = subprocess.run(
        ["ffmpeg", "-nostats", "-i", video, "-an", "-vf", f"scdet=threshold={threshold}", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    if run.returncode != 0:
        print(run.stderr.strip().splitlines()[-1] if run.stderr else "ffmpeg failed", file=sys.stderr)
        return 1
    cuts = [float(x) for x in re.findall(r"lavfi\.scd\.time: ([0-9.]+)", run.stderr)]
    beat = 60.0 / bpm
    late = 0
    print(f"{len(cuts)} cuts, grid {bpm} BPM from {phase} s")
    for c in cuts:
        m = (c - phase) / beat
        off = (m - round(m * 2) / 2) * beat
        frames = off * fps
        flag = "" if abs(frames) <= 1.01 else ("  early" if off < 0 else "  LATE")
        late += flag == "  LATE"
        print(f"{c:8.3f} s  beat {m:7.2f}  {off * 1000:+6.0f} ms  {frames:+5.1f} frames{flag}")
    return 1 if late else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
