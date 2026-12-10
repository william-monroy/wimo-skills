"""Motion and brightness of every clip: motion.py <clips-dir> <out motion.json>

Per clip: frame to frame motion (for picking the most alive window), mean luminance, and the
luminance of the middle of the frame every 10 frames (where the word will sit)."""
import json, os, subprocess, sys
import numpy as np

D, out = sys.argv[1], sys.argv[2]
ids = sorted(f[:-4] for f in os.listdir(D) if f.endswith(".mp4"))
res = {}
for i in ids:
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(D, i + ".mp4"), "-vf", "scale=54:96,format=gray", "-f", "rawvideo", "-"], capture_output=True)
    a = np.frombuffer(p.stdout, np.uint8).reshape(-1, 96, 54).astype(np.float32)
    d = np.abs(np.diff(a, axis=0)).mean((1, 2))
    mid = a[:, 30:66, 10:44].mean((1, 2))
    res[i] = {"n": len(a), "motion": [round(float(x), 2) for x in d], "lum": round(float(a.mean()), 1), "mid": [round(float(x), 1) for x in mid[::10]]}
    print(i, len(a), "motion %.2f" % d.mean(), "lum", res[i]["lum"])
json.dump(res, open(out, "w"))
