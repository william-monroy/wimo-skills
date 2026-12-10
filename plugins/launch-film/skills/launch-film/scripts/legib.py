"""Luminance behind every word: legib.py <edl.json> <bed.mp4> <copy.json> [lang]

copy.json holds {"en": {"questions": [[...], ...]}, ...} (the COPY of the composition). Prints the
mean and the share of bright pixels in a box around each word at the middle of its shot, and FIX
where a white word will not read. Fix in this order: in point or crop, exposure pull, position,
then a soft shade (at most 0.35)."""
import json, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image

edl = json.load(open(sys.argv[1])); bed = sys.argv[2]
copy = json.load(open(sys.argv[3]))[sys.argv[4] if len(sys.argv) > 4 else "en"]["questions"]
fps, W, H = edl["fps"], edl["width"], edl["height"]
ws = edl["words"]
frames = [round((w["start"] + w["end"]) / 2 * fps) for w in ws]
tmp = tempfile.mkdtemp(dir=".")
sel = "+".join(f"eq(n\\,{f})" for f in frames)
subprocess.run(["ffmpeg", "-v", "error", "-i", bed, "-vf", f"select={sel},format=gray", "-fps_mode", "passthrough", f"{tmp}/%03d.png"], check=True)
for w, f in zip(ws, sorted(os.listdir(tmp))):
    a = np.asarray(Image.open(f"{tmp}/{f}")).astype(float)
    q, k = map(int, w["key"].split("."))
    t = copy[q - 1][k - 1]
    cx, cy = w.get("x", .5) * W, w.get("y", .5) * H
    hw = len(t) * 19 + 30
    r = a[int(cy - 55):int(cy + 55), int(max(0, cx - hw)):int(min(W, cx + hw))]
    flag = "FIX" if r.mean() > 135 or (r > 185).mean() > 0.25 else ""
    print(w["key"].ljust(5), t.ljust(14), "mean %5.1f bright%% %4.0f" % (r.mean(), 100 * (r > 185).mean()), flag)
    os.remove(f"{tmp}/{f}")
os.rmdir(tmp)
