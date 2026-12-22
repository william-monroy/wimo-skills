#!/usr/bin/env python3
"""Compares two folders of stills of the same film times, frame by frame.

    python3 -I samecheck.py <dir a> <dir b> [--level 1] [--pixels 2000]

Render the same times twice, once from a fresh page (--open-at) and once playing every frame before
them (--play). A frame passes when it is identical, or when at most --pixels pixels differ by at
most --level of 255 (text edges can differ that much). Exits 1 when any frame fails.
"""
import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("a", type=Path)
ap.add_argument("b", type=Path)
ap.add_argument("--level", type=int, default=1)
ap.add_argument("--pixels", type=int, default=2000)
args = ap.parse_args()


def frames(folder: Path) -> list[Path]:
    if not folder.is_dir():
        sys.exit(f"{folder} is not a folder")
    return sorted(p for p in folder.rglob("*.png") if "sheet" not in p.name)


a, b = frames(args.a), frames(args.b)
if not a or len(a) != len(b):
    sys.exit(f"{len(a)} stills in {args.a} and {len(b)} in {args.b}: render the same times into both")
bad = 0
# Paired by order: the file names carry the time inside the page, which differs with --open-at.
for x, y in zip(a, b):
    p = np.asarray(Image.open(x).convert("RGB")).astype(int)
    q = np.asarray(Image.open(y).convert("RGB")).astype(int)
    if p.shape != q.shape:
        sys.exit(f"{x.name} and {y.name} have different sizes")
    diff = np.abs(p - q).max(axis=2)
    count, top = int((diff > 0).sum()), int(diff.max())
    ok = count == 0 or (top <= args.level and count <= args.pixels)
    bad += not ok
    print(f"{'same' if count == 0 else 'ok  ' if ok else 'DIFF'}  {x.name}  {count} pixels, up to {top} of 255")
sys.exit(1 if bad else 0)
