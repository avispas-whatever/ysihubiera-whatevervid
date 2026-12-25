"""Banda sonora suave: una sola pieza continua cuya intensidad sube y baja en varios segundos, sin cortes. Uso: make_soft.py props.json salida.wav [piano|marimba|noche|funk|aventura|tropical]"""
import json, os, subprocess, sys, numpy as np
from functools import lru_cache
from scipy.ndimage import gaussian_filter1d
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
E = json.load(open(sys.argv[1])); Q = E["cues"]; SR = 48000; N = int(E["duration"] * SR)
STYLE = sys.argv[3] if len(sys.argv) > 3 else E.get("music", "piano")
BPM = {"piano": 84, "marimba": 100, "noche": 92, "funk": 112, "aventura": 126, "tropical": 118}[STYLE]; UP = STYLE in ("funk", "aventura", "tropical"); B = 60 / BPM; rng = np.random.default_rng(7)
tt = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def filt(x, f, kind="low", o=2): return sosfilt(butter(o, f, kind, fs=SR, output="sos"), x, axis=0)
def add(bus, x, at, g=1., pan=0.):
    i = int(round(at * SR))
    if i >= N or i < 0: return
    if x.ndim == 1: x = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * 1.414
    x = x[:N - i]; bus[i:i + len(x)] += x * g
# curva de intensidad: los puntos salen de los cues y se suavizan unos dos segundos y medio
T = [(0, .5), (Q.get("fall", 0), .42), (Q["night"], .3), (Q["rewind"], .22), (Q["take2"], .4), (Q["dodge"], .72), (max(Q["dodge"] + 1, Q["punch"] - 4), .95), (Q["punch"], .5), (Q["ask"], .6), (E["duration"], .7)]
T.sort(); fps = 50; grid = np.arange(int(E["duration"] * fps) + 2) / fps
I = gaussian_filter1d(np.interp(grid, [a for a, _ in T], [b for _, b in T]), 1.2 * fps, mode="nearest")
if UP: I = .42 + .58 * I                                                     # las animadas nunca pierden el ritmo
lvl = np.interp(np.arange(N) / SR, grid, I)[:, None]
up = lambda a, b: np.clip((lvl - a) / (b - a), 0, 1) ** 1.3
edge = lambda t, d, a=.004, r=.08: np.minimum(t / a, 1) * np.clip((d - t) / r, 0, 1)
@lru_cache(None)
def note(kind, m, d):
    t = tt(d); f = hz(m)
    if kind == "piano":                                                     # fieltro: ataque blando y pocos armónicos
        x = sum(np.sin(2 * np.pi * f * k * np.sqrt(1 + .0004 * k * k) * t) / k ** 2.1 * np.exp(-t * (.9 + .7 * k)) for k in range(1, 7)); return x * edge(t, d, .012, .25)
    if kind == "marimba": return (np.sin(2 * np.pi * f * t) * np.exp(-t * 4.5) + .22 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 16)) * edge(t, d, .004)
    if kind == "pizz": return sum(np.sin(2 * np.pi * f * k * t) / k ** 1.5 * np.exp(-t * (5 + 3 * k)) for k in range(1, 6)) * edge(t, d, .005)
    if kind == "rhodes": return np.sin(2 * np.pi * f * t + 1.1 * np.exp(-t * 3) * np.sin(2 * np.pi * f * t)) * np.exp(-t * 1.5) * edge(t, d, .01, .2)
    return np.tanh(1.4 * np.sin(2 * np.pi * f * t)) * np.exp(-t / 2.2) * edge(t, d, .03, .15)       # bajo
def strings(notes, d, cut):
    t = tt(d); out = np.zeros((len(t), 2))
    for m in notes:
        for k, det in enumerate((-.09, -.03, .04, .1)):
            ph = hz(m + det) * t + rng.random() + .0025 * hz(m) * np.sin(2 * np.pi * 4.6 * t + k) / 29; out[:, k % 2] += sum(np.sin(2 * np.pi * h * ph) / h ** 1.25 for h in range(1, 9))
    return filt(out, cut) / len(notes) / 3 * (np.sin(np.pi * np.clip(np.minimum(t / 1.1, (d - t) / 1.1), 0, 1) / 2) ** 2)[:, None]
def brush(d=.16): t = tt(d); return filt(rng.standard_normal(len(t)), [2500, 8000], "band") * np.sin(np.pi * t / d) ** 2
def soft(): t = tt(.4); return np.sin(2 * np.pi * np.cumsum(46 + 40 * np.exp(-t / .04)) / SR) * np.exp(-t / .13) * np.minimum(t / .006, 1)
# misma tonalidad toda la pieza: lo real y lo imaginado comparten armonía, solo cambia cuántas capas suenan
CH = {"piano": [([57, 60, 64, 67], 45), ([53, 57, 60, 64], 41), ([48, 55, 60, 64], 36), ([55, 59, 62, 64], 43)],
      "marimba": [([57, 60, 64, 71], 45), ([55, 59, 64, 67], 40), ([53, 57, 60, 67], 41), ([52, 57, 59, 64], 40)],
      "noche": [([53, 57, 60, 64], 41), ([52, 55, 59, 62], 40), ([50, 53, 57, 60], 38), ([48, 52, 55, 59], 36)],
      "funk": [([57, 60, 64, 67], 33), ([62, 66, 69, 72], 38), ([57, 60, 64, 67], 33), ([55, 59, 62, 64], 31)],
      "aventura": [([60, 64, 67, 72], 36), ([57, 60, 64, 69], 33), ([53, 57, 60, 65], 41), ([55, 59, 62, 67], 43)],
      "tropical": [([53, 57, 60, 64], 41), ([55, 59, 62, 67], 43), ([57, 60, 64, 67], 45), ([52, 55, 59, 64], 40)]}[STYLE]
MEL = {"funk": [None] * 16, "aventura": [None] * 16, "tropical": [None] * 16, "piano": [76, None, 74, 72, None, 71, 72, None, 79, None, 76, 74, None, 71, 74, None], "marimba": [76, 79, None, 74, None, 76, 71, None, 72, 76, None, 71, 74, None, 69, None], "noche": [72, None, None, 76, 74, None, 71, None, 69, None, None, 74, 72, None, 67, None]}[STYLE]
base, mid, top, perc = (np.zeros((N, 2)) for _ in range(4)); K = {"piano": "piano", "marimba": "marimba", "noche": "rhodes"}.get(STYLE); bar = 4 * B; n = 0
# --- animadas: el ritmo suena siempre y la intensidad solo añade o quita capas
def kick(): t = tt(.32); return np.sin(2 * np.pi * np.cumsum(48 + 95 * np.exp(-t / .025)) / SR) * np.exp(-t / .11) * np.minimum(t / .002, 1) * edge(t, .32)
def clap(): t = tt(.22); x = filt(rng.standard_normal(len(t)), [900, 4200], "band"); return x * (np.exp(-t / .05) + .5 * np.exp(-np.abs(t - .012) / .004)) * edge(t, .22, .002)
def hat(d=.05): t = tt(d); return filt(rng.standard_normal(len(t)), 6500, "high") * np.exp(-t / (d / 3)) * edge(t, d, .001, .01)
def snap(): t = tt(.12); return filt(rng.standard_normal(len(t)), [1500, 3200], "band") * np.exp(-t / .018) * edge(t, .12, .001)
@lru_cache(None)
def pluck(m, d=.5): t = tt(d); f = hz(m); return sum(np.sin(2 * np.pi * f * k * t) / k ** 1.3 * np.exp(-t * (6 + 2.6 * k)) for k in range(1, 8)) * edge(t, d, .003)
@lru_cache(None)
def fbass(m, d): t = tt(d); f = hz(m); return np.tanh(1.6 * sum(np.sin(2 * np.pi * f * k * t) / k ** 1.4 * np.exp(-t * (1.6 + 1.6 * k)) for k in range(1, 6))) * edge(t, d, .005, .04)
@lru_cache(None)
def flute(m, d): t = tt(d); f = hz(m); v = .004 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t / .25, 0, 1); ph = 2 * np.pi * f * (t + v / 5); return (np.sin(ph) + .22 * np.sin(2 * ph) + .06 * np.sin(3 * ph)) * edge(t, d, .035, .09)
S16 = B / 4
# frases de cuatro compases: (paso de semicorchea, nota, duración en pasos)
RIFF = {"funk": [(0, 76, 2), (3, 79, 2), (6, 81, 3), (10, 79, 1), (12, 76, 3), (18, 74, 2), (22, 78, 3), (26, 81, 4), (32, 76, 2), (35, 79, 2), (38, 81, 3), (42, 84, 3), (46, 81, 2), (50, 79, 2), (54, 79, 2), (56, 74, 6)],
        "aventura": [(0, 79, 2), (2, 76, 2), (4, 79, 2), (6, 84, 4), (12, 83, 2), (14, 79, 2), (16, 81, 2), (18, 76, 2), (20, 81, 2), (22, 84, 4), (28, 83, 2), (30, 81, 2), (32, 77, 2), (34, 81, 2), (36, 84, 4), (42, 81, 2), (44, 77, 2), (48, 79, 2), (50, 83, 2), (52, 86, 6), (60, 83, 2)],
        "tropical": [(0, 76, 3), (3, 77, 3), (6, 76, 4), (12, 72, 3), (16, 74, 3), (19, 79, 3), (22, 74, 6), (32, 76, 3), (35, 79, 3), (38, 81, 4), (44, 79, 3), (48, 76, 3), (51, 74, 3), (54, 71, 6)]}.get(STYLE, [])
while UP and n * bar < E["duration"]:
    t0 = n * bar; notes, root = CH[n % 4]; sw = .018 if STYLE == "funk" else 0; at = lambda st: t0 + st * S16 + (sw if st % 2 else 0)
    if STYLE == "funk":
        for st, o, d in ((0, 0, 2.6), (3, 12, 1), (6, 0, 1.5), (8, 7, 1.4), (10, 12, 1), (11, 0, 1), (14, 10, 1.6)): add(base, fbass(root + o, round(d * S16, 4)), at(st), .3)
        for st in (2, 7, 10, 15): add(mid, sum(note("rhodes", m, .34) for m in notes) / 2.4, at(st), .3, .3)
        for st in (4, 5, 12, 13, 14): add(mid, pluck(notes[(st + n) % 4] + 12, .16), at(st), .13, -.45)
        for st in (0, 8): add(base, kick(), at(st), .5)
        add(mid, kick(), at(7), .3)
        for st in (4, 12): add(base, snap(), at(st), .5); add(mid, clap(), at(st), .3)
        for st in range(16): add(perc, hat(.09 if st % 4 == 2 else .04), at(st), .16 if st % 4 == 2 else .07, .25)
    if STYLE == "aventura":
        for st in (0, 8): add(base, fbass(root, round(2.2 * S16, 4)), at(st), .3); add(base, kick(), at(st), .42)
        for st in (4, 12): add(base, sum(note("pizz", m, .4) for m in notes[1:]) / 2, at(st), .3, .2); add(base, snap(), at(st), .42)
        for st in (2, 6, 10, 14): add(mid, sum(note("pizz", m, .3) for m in notes[:3]) / 2.4, at(st), .24, -.3)
        for st in range(0, 16, 2): add(mid, note("marimba", notes[(0, 2, 1, 3, 2, 1, 3, 2)[st // 2]] + 12, .7), at(st), .15, .45 * (-1) ** (st // 2))
        for st in (4, 12): add(mid, clap(), at(st), .26)
        for st in range(0, 16, 2): add(perc, hat(), at(st), .11 if st % 4 else .06, .2)
        add(top, strings([m + 12 for m in notes[:3]], bar + 1.1, 2600), t0, .3)
    if STYLE == "tropical":
        for st in (0, 4, 8, 12): add(base, kick(), at(st), .46)
        for st, d in ((0, 2.5), (3, 2.5), (6, 1.8), (8, 2.5), (11, 2.5), (14, 1.8)): add(base, fbass(root, round(d * S16, 4)), at(st), .26)
        for st in (0, 3, 6, 10, 12): add(base if st in (0, 6) else mid, sum(pluck(m + 12) for m in notes) / 3, at(st), .24, .15)
        for st in range(16): add(mid, note("marimba", notes[(st * 3 + n) % 4] + 12, .45), at(st), .075, .5 * np.sin(st))
        for st in (4, 12): add(base, snap(), at(st), .36); add(mid, clap(), at(st), .26)
        for st in range(2, 16, 4): add(perc, hat(.1), at(st), .17, .2)
        for st in range(1, 16, 2): add(perc, hat(.03), at(st), .06, -.3)
        add(mid, strings(notes, bar + 1.1, 1500), t0, .3)
    for st, m, d in RIFF:
        if st // 16 == n % 4: add(top, flute(m, round(d * S16 * .95, 4)) if STYLE != "funk" else note("rhodes", m, round(d * S16 * 1.3, 4)), at(st % 16), .17, -.1)
    n += 1
while not UP and n * bar < E["duration"]:
    t0 = n * bar; notes, root = CH[n % 4]
    add(base, strings(notes, bar + 1.1, 1100 if STYLE != "noche" else 900), t0 - .0, .5); add(base, note("bass", root, round(bar * .98, 3)), t0, .17)
    seq = {"piano": (0, 2, 1, 3, 2, 1, 3, 2), "marimba": (0, 2, 3, 1, 2, 3, 1, 2), "noche": (0, 3, 2, 1, 0, 3, 2, 1)}[STYLE]
    for i, s in enumerate(seq): add(base if i % 4 == 0 else mid, note(K, notes[s] + 12 * (STYLE == "marimba"), 2.4), t0 + i * B / 2 + .006 * rng.random(), (.2 if i % 2 == 0 else .15), .4 * np.sin(i * 1.3))
    for i in range(4):
        m = MEL[(n % 4) * 4 + i]
        if m: add(top, note({"piano": "piano", "marimba": "pizz", "noche": "rhodes"}[STYLE], m, 2.4), t0 + i * B, .22, -.15)
    add(top, strings([x + 12 for x in notes[1:3]], bar + 1.1, 2200), t0, .26)
    for i in range(8): add(perc, brush(), t0 + i * B / 2, .05 if i % 2 else .028, .25 * (-1) ** i)
    if STYLE != "piano":
        for i in (0, 2): add(perc, soft(), t0 + i * B, .32)
    n += 1
mix = base * (.72 + .28 * lvl) + mid * (.35 + .65 * up(.45, .75)) + top * up(.6, .85) + perc * (.3 + .7 * up(.5, .85)) if UP else base * (.7 + .3 * lvl) + mid * up(.18, .6) + top * up(.42, .95) + perc * up(.5, .95)
ir = rng.standard_normal((int(1.9 * SR), 2)) * np.exp(-tt(1.9) / .42)[:, None]; ir = filt(filt(ir, 3200), 250, "high"); ir /= np.sqrt((ir ** 2).sum(0))
mix = mix + (.14 if UP else .3) * np.stack([fftconvolve(mix[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
# rebobinado: la música se apaga hacia atrás con un velo muy leve, sin frenazo
d = Q["take2"] - Q["rewind"]; i0 = int(Q["rewind"] * SR); m = min(int(d * SR), N - i0); w = np.sin(np.pi * np.arange(m) / m) ** 2
seg = mix[i0:i0 + m]; swell = filt(rng.standard_normal((m, 2)), [500, 2600], "band") * .03
mix[i0:i0 + m] = seg * (1 - (.3 if UP else .45) * w[:, None]) + swell * (w ** 2)[:, None]
mix = filt(mix, 30, "high"); mix *= .16 / np.sqrt(np.mean(mix ** 2))
if "narration" in E:
    def voice(name):                                                        # cada grabación entra con el mismo volumen
        path = os.path.join(os.environ.get("VOCES_AUDIO", "/mnt/project-files/voces/elevenlabs"), name)
        raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], check=True, capture_output=True).stdout
        x = np.frombuffer(raw, np.float32); return x / np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)) * .21
    talk = np.zeros((N, 2)); files = {n: voice(n) for n in {c.get("file", E["narration"]["file"]) for c in E["narration"]["clips"]}}
    for c in E["narration"]["clips"]:
        src = files[c.get("file", E["narration"]["file"])]
        x = src[int(c["from"] * SR):int(c["to"] * SR)].copy(); r = int(.02 * SR); x[:r] *= np.linspace(0, 1, r); x[-r:] *= np.linspace(1, 0, r); add(talk, x, c["at"])
    a = np.abs(talk[:, 0])[: N // 480 * 480].reshape(-1, 480).mean(1); env = np.clip(gaussian_filter1d(a, 45) * 14, 0, 1)      # baja despacio con la voz, sin bombeo
    mix = mix * (.8 if UP else .62) * (1 - .42 * np.interp(np.arange(N), np.arange(len(env)) * 480, env)[:, None]) + talk * 1.5
mix = np.tanh(mix)
f = int(.02 * SR); mix[:f] *= np.linspace(0, 1, f)[:, None]; g = int(.6 * SR); mix[-g:] *= np.linspace(1, 0, g)[:, None] ** 1.5
wavfile.write(sys.argv[2], SR, (mix / np.abs(mix).max() * .89 * 32767).astype(np.int16))
