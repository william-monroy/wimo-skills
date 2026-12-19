"""Measure a music track for a beat cut: tempo, beat grid, downbeats, loudness, last sound, and
optionally the best place to jump to the track's ending.

    python3 -I music.py <track.mp3> <out.json> [--jump <cut_beat_index> <from_s> <to_s>]

Needs ffmpeg and numpy. All times are track seconds. The beat grid comes from a dynamic
programming tracker on spectral flux (steady tempo assumed, tightness keeps it steady); downbeats
are the beat phase (mod 4) where the harmony changes most, checked against the low band onsets.
"""
import json, subprocess, sys
import numpy as np

SR = 22050
# Spectral flux on a 2048 sample window peaks a little before an attack reaches the window's
# centre. Measured on a synthetic click track (37 ms early) and on a real track against a grid
# checked frame by frame (28 ms early); beat times are moved later by this much.
ONSET_LAG = 0.03


def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


def stft(x, n, hop):
    # Centred frames (frame i is centred on sample i * hop), so onset times are not biased early.
    x = np.pad(x, n // 2)
    frames = np.lib.stride_tricks.sliding_window_view(x, n)[::hop] * np.hanning(n)
    return np.abs(np.fft.rfft(frames, axis=1)), np.fft.rfftfreq(n, 1 / SR)


def onset(S, f, lo=0, hi=None):
    band = (f >= lo) & (f < (hi or SR / 2))
    L = np.log1p(100 * S[:, band])
    flux = np.r_[0, np.maximum(0, np.diff(L, axis=0)).sum(1)]
    k = max(1, int(SR / 128 * 0.5))
    return np.maximum(0, flux - np.convolve(flux, np.ones(k) / k, "same"))


def tempo(o, fr, a, b):
    seg = o[int(a * fr):int(b * fr)]
    seg = seg - seg.mean()
    ac = np.correlate(seg, seg, "full")[len(seg) - 1:]
    lags = np.arange(len(ac)) / fr
    bpm = 60 / np.maximum(lags, 1e-9)
    w = ((bpm > 60) & (bpm < 180)) * np.exp(-0.5 * np.log2(np.maximum(bpm, 1) / 100) ** 2)
    i = int(np.argmax(ac * w))
    y0, y1, y2 = ac[i - 1], ac[i], ac[i + 1]
    d = 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2)
    return 60 / ((i + d) / fr)


def track_beats(o, fr, period, tight=120):
    per = period * fr
    lo, hi = int(per * 0.8), int(per * 1.25)
    score, back = o.copy(), -np.ones(len(o), int)
    for i in range(hi, len(o)):
        prev = np.arange(i - hi, i - lo)
        c = score[prev] - tight * np.log((i - prev) / per) ** 2
        j = int(np.argmax(c))
        score[i] += c[j]
        back[i] = prev[j]
    tail = int(len(o) - 4 * per)
    i = tail + int(np.argmax(score[tail:]))
    beats = []
    while i > 0:
        beats.append(i)
        i = back[i]
    return np.array(beats[::-1]) / fr


def main():
    args = sys.argv[1:]
    if len(args) < 2:
        sys.exit(__doc__)
    path, out = args[0], args[1]
    x = decode(path)
    dur = len(x) / SR
    S, f = stft(x, 2048, 128)
    fr = SR / 128
    o_all, o_low = onset(S, f), onset(S, f, 0, 200)
    # tempo estimates on up to three windows; a short track gets one window over all of it
    wins = [(a, min(b, dur - 1)) for a, b in [(4, 60), (30, 90), (60, 120)] if min(b, dur - 1) - a >= 20]
    est = [tempo(o_all, fr, a, b) for a, b in (wins or [(0.5, dur - 0.5)])]
    est = [e for e in est if np.isfinite(e)]
    if not est:
        sys.exit("music.py: could not estimate a tempo; is the track at least 10 s of music with a pulse?")
    bpm0 = float(np.median(est))
    # refine the global tempo on a fine grid, then track beats around it
    best = (0, bpm0, 0.0)
    for bpm in np.arange(bpm0 * 0.98, bpm0 * 1.02, 0.005):
        P = 60 / bpm
        for ph in np.arange(0, P, 0.004):
            idx = np.round(np.arange(2 + ph, dur - 2, P) * fr).astype(int)
            s = o_all[idx].sum() + 0.5 * (o_all[idx - 1].sum() + o_all[idx + 1].sum())
            if s > best[0]:
                best = (s, bpm, ph)
    bpm = best[1]
    beats = track_beats(o_all + 0.5 * o_low, fr, 60 / bpm) + ONSET_LAG
    beats = beats[beats > 0.3]
    # downbeats: harmonic novelty per beat, summed by phase mod 4
    C2, f2 = stft(x, 4096, 512)
    frc = SR / 512
    sel = (f2 > 55) & (f2 < 2000)
    pc = np.round(12 * np.log2(f2[sel] / 440)) % 12
    P2 = C2[:, sel] ** 2
    chroma = np.stack([P2[:, pc == k].sum(1) for k in range(12)], 1)

    def chv(a, b):
        s = chroma[int(a * frc):int(b * frc)].sum(0)
        return s / (np.linalg.norm(s) + 1e-9)

    ch = np.array([chv(beats[k], beats[k + 1]) for k in range(len(beats) - 1)])
    nov = np.r_[0, 1 - (ch[1:] * ch[:-1]).sum(1)]
    low = np.array([o_low[int((b - ONSET_LAG) * fr)] for b in beats[:-1]])
    phase_score = [float(nov[j::4].mean() + 0.3 * low[j::4].mean() / (low.mean() + 1e-9)) for j in range(4)]
    phase = int(np.argmax(phase_score))
    downbeats = beats[phase::4]
    # loudness per 2 s and the last sound (60 dB under the peak)
    w = int(0.05 * SR)
    r = np.array([np.sqrt(np.mean(x[i:i + w] ** 2)) for i in range(0, len(x) - w, w)])
    db = 20 * np.log10(r + 1e-12)
    last = float(np.where(db > db.max() - 60)[0][-1] * 0.05)
    w2 = 2 * SR
    curve = [round(float(20 * np.log10(np.sqrt(np.mean(x[i:i + w2] ** 2)) + 1e-12)), 1) for i in range(0, len(x) - w2, w2)]
    res = {"file": path, "duration": round(dur, 3), "bpm": round(bpm, 3), "beatEstimates": [round(float(e), 2) for e in est],
           "beats": [round(float(b), 3) for b in beats], "downbeatPhase": phase, "phaseScores": [round(s, 3) for s in phase_score],
           "downbeats": [round(float(b), 3) for b in downbeats], "lastSound": round(last, 2), "loudness2s": curve}
    if "--jump" in args:
        k = args.index("--jump")
        cut, a, b = int(args[k + 1]), float(args[k + 2]), float(args[k + 3])

        def bar(i0):
            s = chroma[int(beats[i0 - 4] * frc):int(beats[i0] * frc)].sum(0)
            s = s - s.mean()
            return s / (np.linalg.norm(s) + 1e-9)

        cands = [i for i in range(phase, len(beats), 4) if a <= beats[i] <= b and i >= 4]
        res["jump"] = {"cutBeat": cut, "cutTime": round(float(beats[cut]), 3),
                       "candidates": [{"beat": i, "time": round(float(beats[i]), 3), "corr": round(float(bar(cut) @ bar(i)), 3)} for i in cands]}
    json.dump(res, open(out, "w"), indent=1)
    print(f"bpm {res['bpm']} (estimates {res['beatEstimates']}), {len(beats)} beats from {beats[0]:.3f} s, "
          f"downbeat phase {phase} {res['phaseScores']}, last sound {last:.2f} s of {dur:.2f} s")
    if "jump" in res:
        top = sorted(res["jump"]["candidates"], key=lambda c: -c["corr"])[:3]
        print("jump candidates (best first):", top)


main()
