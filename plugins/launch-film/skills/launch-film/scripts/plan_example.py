"""Worked example: the generator of the EDL of the film "turn" (73 s, 85 BPM, two languages).

    python3 -I plan_example.py <beats.json from music.py> [pos] <out edl.json>

Copy it next to your project, then change: the beat index that lands on the first cut (OFF), the
P2 table (word key, clip, beats), the Earth length, the label clips (LT), the card and end line
beats, the music block (file, title, license, hush, duck, edits). Per shot tweaks go in tune.json
(src, in, speed, push, center, drift, exposure, whip, flash, soften), per word and per label
placement in pos.json ("q.w": x, y, shade; "L<k>": shade). Reads motion.json (from motion.py) to
pick the most alive window of each clip when tune.json gives no in point. Every time is snapped
to a frame; every cut sits on a beat or a half beat of the measured grid."""
import json, sys
import numpy as np

FPS = 30
b = np.array(json.load(open(sys.argv[1]))['beats'])
# The beat index whose time lands on the first cut of the questions (here film 5.60 s). With the
# grid of music.py check this index against the downbeats it reports.
FIRST_CUT_BEAT = 6
OFF = 5.60 - b[FIRST_CUT_BEAT]  # track time 0 plays at film time OFF


def F(i):
    """Film time of beat index i (track beats), halves allowed, rounded to a frame."""
    i0 = int(np.floor(i)); fr = i - i0
    t = b[i0] + fr * (b[i0 + 1] - b[i0]) + OFF
    return round(round(t * FPS) / FPS, 4)


try:
    motion = json.load(open('motion.json'))
except FileNotFoundError:
    motion = {}

POS = json.load(open('pos.json')) if 'pos' in sys.argv[2:] else {}
TUNE = json.load(open('tune.json'))


def best_in(src, length, speed=1.0):
    need = length * speed
    m = motion.get(src)
    if not m:
        return 0.3
    mot = np.array(m['motion']); n = m['n']
    span = int(round(need * FPS))
    last = n - 2 - span
    if last <= 3:
        return 0.0
    scores = [mot[s:s + span].mean() for s in range(3, last + 1)]
    return round((3 + int(np.argmax(scores))) / FPS, 4)


def shot(id_, src, start, end, **kw):
    t = TUNE.get(id_, {})
    src = t.get("src", src)
    s = {"id": id_, "src": src, "start": start, "end": end}
    speed = t.get("speed", kw.pop("speed", 1.0))
    if src:
        s["in"] = t.get("in", best_in(src, end - start, speed))
        s["speed"] = speed
    for k, v in kw.items():
        s[k] = v
    for k, v in t.items():
        if k not in ("in", "speed"):
            s[k] = v
    return s


shots, words, labels = [], [], []

# Part 1: the first shot runs under the card from the moment the bar starts to stretch.
bar_stretch = F(4)
q_start = F(6)

# Part 2: (word key, clip, beats). None as key: the shot has no word.
P2 = [
    ("1.1", "q01", 1), ("1.2", None, 1.5), ("1.3", "q03", 1), ("1.4", "q04", 0.5), ("1.5", "q05", 2),
    ("2.1", "q06", 1), ("2.2", "q07-alt", 1), ("2.3", "q08", 1), (None, "q08b", 1),
    ("3.1", "q09", 1), ("3.2", "q10", 0.5), ("3.3", "q11", 1.5),
    ("4.1", "q12", 1), ("4.2", "q13", 0.5), ("4.3", "q13-alt", 1.5),
    ("5.1", "q15", 1), ("5.2", "q16", 0.5), ("5.3", "q17", 1.5),
    ("6.1", "q18", 1), ("6.2", "q19", 1), ("6.3", "q20", 2),
    ("7.1", "q21", 1), ("7.2", "q22", 0.5), ("7.3", "q23", 1.5),
    ("8.1", "q24-alt", 1), ("8.2", "q25-alt", 1), ("8.3", "q26-alt", 2),
    ("9.1", "q28", 1), ("9.2", "q28-alt", 0.5), ("9.3", "q29", 1.5),
    ("10.1", "q30", 1), ("10.2", "q31", 1), ("10.3", "q31-alt", 2),
    ("11.1", "q33", 2), ("11.2", "q34", 1), ("11.3", "q35", 4),
]
assert sum(x[2] for x in P2) == 44, sum(x[2] for x in P2)
i = 6.0
scenes = {}
shots.append(shot("open", None, 0.0, bar_stretch, kind="black"))
for n, (key, src, beats) in enumerate(P2):
    a, z = F(i), F(i + beats)
    sid = f"p2-{n + 1:02d}"
    if key == "1.2":
        shots.append(shot(sid, None, a, z, kind="black"))
        scenes["agent"] = {"start": a, "end": z}
    else:
        st = bar_stretch if n == 0 else a
        shots.append(shot(sid, src, st, z, push=[1.0, 1.03 if beats >= 1.5 else 1.015]))
    if key:
        w = {"key": key, "start": a, "end": z}
        if key == "1.5":
            w["fx"] = "scatter"; w["fxFrom"] = F(i - 0.5)
        if key == "2.3":
            w["fx"] = "huge"
        if key == "11.3":
            w["end"] = F(i + 2)
        w.update(POS.get(key, {}))
        words.append(w)
    i += beats
assert i == 50

# Part 3: the Earth, 6 beats so the labels open on a downbeat.
scenes["earth"] = {"start": F(50), "end": F(56)}
shots.append(shot("earth", None, F(50), F(56), kind="black"))

# Part 4: the labels.
XF = ["fade", "circleopen", "radial", "zoomin"]
LT = ["l01", "l02", "l03", "l04-alt", "l05", "l06", "l07", "l08", "l09", "l10", "l11", "l12", "l13",
      "l14", "l15", "l16", "l17", "l18", "l19", "l20", "l21", "l22"]
for k, src in enumerate(LT):
    a = F(56 + k); z = F(57 + k) if k < 21 else F(80)
    s = shot(f"l{k + 1:02d}", src, a, z, push=[1.0, 1.05 if k < 21 else 1.08])
    if k > 0:
        s["xfade"] = {"type": XF[(k - 1) % 4], "frames": 5}
    if k == 21:
        lab_end = F(78.5)
        s["exposure"] = s.get("exposure", -0.5)
        s["fadeTo"] = {"color": "#E6E2D3", "from": lab_end, "to": z}
    labels.append({"key": k, "start": round(a + 4 / FPS, 4),
                   "end": round((z if k < 21 else F(78.5)) - 4 / FPS, 4), **POS.get(f"L{k}", {})})
    shots.append(s)

end_card = F(80)
scenes["card"] = {"start": F(79), "full": end_card}
scenes["endLine"] = {
    "start": end_card,
    "line1": [F(79.5), F(81.75)],
    "line2": F(84),
    "names": [F(84.5), F(85), F(85.5), F(86), F(86.5)],
    "settle": F(87),
    "fade": [F(91.5), F(92)],
}
scenes["wordmarkIn"] = {
    "start": 0.0,
    "letters": [0.40, F(0), round(F(0.5) + 0.0, 4), F(1), F(1.5)],
    "settle": F(2),
    "stretch": bar_stretch,
    "open": F(4.6),
    "push": F(5.15),
    "end": q_start,
}
scenes["wordmarkOut"] = {
    "start": F(92),
    "letters": [F(92) + 0.2, F(93), F(93.5), F(94), F(94.5)],
    "settle": F(95),
    "line1": F(96),
    "line2": F(98),
}
shots.append(shot("card-out", None, end_card, None, kind="black"))
total_frames = round(F(102) * FPS)
duration = round(total_frames / FPS, 4)
shots[-1]["end"] = duration

edl = {
    "id": "turn",
    "output": "launch-film",
    "title": "launch film, cut on Discover",
    "fps": FPS, "width": 1080, "height": 1920,
    "frames": total_frames, "duration": duration,
    "music": {
        "file": "assets/film/music/cand-1.mp3",
        "title": "Discover", "artist": "Eugenio Mininni",
        "license": "Mixkit Stock Music Free License",
        "start": round(OFF, 4),
        "edits": [],
        "hush": {"from": F(50), "to": F(56), "ease": 0.5, "lowpass": 500, "gain": -10},
        "duck": {"from": end_card, "ease": 1.0, "gain": -6},
        "fadeOut": 4.0,
        "loudness": {"I": -14, "TP": -1},
        "grid": {"bpm": 84.955, "trackBeat0": round(float(b[0]), 3),
                 "filmBeats": [round(float(x + OFF), 3) for x in b[:110]]},
    },
    "shots": shots,
    "words": words,
    "labels": labels,
    "scenes": scenes,
}
json.dump(edl, open(sys.argv[-1] if sys.argv[-1].endswith('.json') and len(sys.argv) > 2 else 'edl.json', 'w'), indent=1)
print('frames', total_frames, 'duration', duration, 'shots', len(shots), 'words', len(words))
