"""Música y efectos originales de los vídeos de humor, según los "cues" y las líneas del JSON. Uso: make_comedy.py props.json salida.wav
Los personajes no hablan: murmuran sílabas inventadas mientras se lee su bocadillo."""
import json, os, re, sys, numpy as np
from scipy.signal import butter, resample_poly, sosfilt
from scipy.io import wavfile
E = json.load(open(sys.argv[1])); Q = E["cues"]; SR = 48000; N = int(E["duration"] * SR); B = 60 / 126
rng = np.random.default_rng(4); music, fx = np.zeros((N, 2)), np.zeros((N, 2))
tt = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def filt(x, f, kind="low", o=2): return sosfilt(butter(o, f, kind, fs=SR, output="sos"), x, axis=0)
def add(bus, x, at, g=1., pan=0.):
    i = int(round(at * SR))
    if i < 0 or i >= N: return
    if x.ndim == 1: x = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * 1.414
    x = x[:N - i]; bus[i:i + len(x)] += x * g
def fade(t, d, a=.005, r=.03): return np.minimum(t / a, 1) * np.clip((d - t) / r, 0, 1)
def pizz(m, d=.35): t = tt(d); return sum(np.sin(2 * np.pi * hz(m) * k * t) / k * np.exp(-t * (9 + 5 * k)) for k in range(1, 7)) * fade(t, d, .002)
def reed(m, d, g=1.):   # clarinete de dibujos
    t = tt(d); p = 2 * np.pi * hz(m) * t + .12 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(t / .2, 1)
    return (np.sin(p) + .32 * np.sin(3 * p) + .14 * np.sin(5 * p)) * fade(t, d, .02, .05) * g
def brass(m, d, bend=0.):
    t = tt(d); f = hz(m + bend * t / d + .25 * np.sin(2 * np.pi * 6 * t)); p = 2 * np.pi * np.cumsum(f) / SR
    return filt(sum(np.sin(k * p) / k for k in range(1, 9)), 1500) * fade(t, d, .04, .08)
def noise(d, lo, hi): return filt(rng.standard_normal(int(d * SR)), [lo, hi], "band")
def tap(f=5000, d=.02): t = tt(d * 5); return noise(d * 5, f * .7, f * 1.4) * np.exp(-t / d)
def boom(d=2.2): t = tt(d); return np.tanh(3 * np.sin(2 * np.pi * np.cumsum(34 + 80 * np.exp(-t / .1)) / SR)) * np.exp(-t / .5) * fade(t, d, .002, .2)
def crash(at, g=1.):
    add(fx, boom(), at, .95 * g); t = tt(1.6); add(fx, noise(1.6, 250, 5000) * np.exp(-t / .28), at, .55 * g)
    for _ in range(34):
        d = .25; t = tt(d); add(fx, np.sin(2 * np.pi * rng.uniform(2200, 7500) * t) * np.exp(-t / .05), at + rng.exponential(.35), .09 * g, rng.uniform(-.8, .8))
V = {"a": (800, 1250), "e": (450, 1900), "i": (300, 2300), "o": (480, 900), "u": (330, 780)}
def voice(line, base):
    vow = re.findall("[aeiou]", line["text"].lower().translate(str.maketrans("áéíóú", "aeiou"))); n = len(vow)
    shout = 1.18 if "¡" in line["text"] else 1.; step = min(.17, (line["to"] - line["from"] - .25) / n) * (1.6 if n < 4 else 1)
    for i, v in enumerate(vow):
        d = step * .9; t = tt(d); f0 = base * shout * (1 + .14 * np.sin(i * 2.1) - .2 * i / n) * (1 - .1 * t / d)
        p = np.cumsum(f0) / SR; src = 2 * (p % 1) - 1 + .05 * rng.standard_normal(len(t))
        x = sum(filt(src, [f * .86, f * 1.16], "band") * g for f, g in zip(V[v], (1., .6))) + .15 * filt(src, 500)
        add(fx, x * fade(t, d, .015, .04), line["from"] + .06 + i * step, .62)
# Acompañamiento "oom-pah" y melodía juguetona en La menor / Do mayor
CH = [(45, (57, 60, 64)), (40, (56, 59, 64)), (45, (57, 60, 64)), (41, (57, 60, 65)), (48, (60, 64, 67)), (43, (59, 62, 67)), (40, (56, 59, 62)), (45, (57, 60, 64))]
MEL = [(0, 76, .5), (.5, 75, .5), (1, 76, .5), (1.5, 72, 1), (3, 69, .75), (4, 71, .5), (4.5, 70, .5), (5, 71, .5), (5.5, 68, 1), (7, 64, .75),
       (8, 69, .5), (8.5, 72, .5), (9, 76, .5), (9.5, 81, 1), (11, 79, .5), (11.5, 77, .5), (12, 76, 1), (13.5, 74, .5), (14, 72, .5), (14.5, 71, .5), (15, 69, .9)]
def groove(a, b, mel=True, tempo=1., shift=0, g=1.):
    bt = B / tempo
    for k in range(int((b - a) / bt - 1e-6)):
        r, c = CH[(k // 2) % 8]; at = a + k * bt
        if k % 2 == 0: add(music, pizz(r + shift, .5), at, .55 * g); add(fx, tap(180, .03), at, .25 * g)
        else:
            for i, m in enumerate(c): add(music, pizz(m + shift), at, .22 * g, .3 * (i - 1))
            add(fx, tap(6500, .012), at, .12 * g)
    if mel:
        for o in range(0, 64, 16):
            for s, m, d in MEL:
                at = a + (o + s) * bt
                if at + d * bt < b: add(music, reed(m + shift, d * bt * .92), at, .17 * g, -.15)
groove(0, Q["ugh"]); groove(Q["panic"], Q["crash"], mel=False, tempo=2.1, shift=3, g=1.1)
groove(Q["take2"], Q["dodge"]); groove(Q["dodge"], Q["brag"] - .3, tempo=1.7, shift=2); groove(Q["brag"], Q["arms"], shift=3)
for k in range(5): add(fx, tap(2400 if k % 2 else 3000, .008), Q["ugh"] + .3 + k * .38, .3)          # silencio incómodo: solo el reloj
for a, m, d in ((0, 60, .5), (.5, 64, .5), (1, 67, 1), (2, 72, 1.4), (3.4, 71, .4), (3.8, 74, 1.2)):   # momento épico de los brazos
    for j in (0, -5, -12): add(music, brass(m + j, d), Q["arms"] + .2 + a, .14)
crash(Q["crash"]); crash(Q["crash2"], 1.1)
for c, m in ((Q["ugh"], 47), (Q["oh"], 47)): add(music, brass(m, .5, -2), c + .05, .25)
i0, i1 = int((Q["black"] + .02) * SR), int(Q["rewind"] * SR); fx[i0:i1] *= .22; add(fx, pizz(45, .6), Q["black"] + .15, .6)
d = Q["take2"] - Q["rewind"]; t = tt(d); f = 500 + 900 * (t / d) + 350 * np.sign(np.sin(2 * np.pi * 11 * t))     # rebobinado
add(fx, (np.sin(2 * np.pi * np.cumsum(f) / SR) * .35 + noise(d, 900, 4500) * .3 * (1 + .5 * np.sin(2 * np.pi * 16 * t))) * fade(t, d, .05, .06), Q["rewind"], .38)
t = tt(1.6); add(fx, noise(1.6, 300, 1600) * np.sin(np.pi * t / 1.6) ** 2, Q["dodge"] + 1.3, .6, .5)      # el iceberg pasa rozando
for m in (50, 57): add(fx, brass(m - 12, 1.3), Q["statue"] + .1, .2)                                       # sirena del barco
for k, (m, d) in enumerate(((58, .42), (57, .42), (56, .42), (55, 1.3))): add(music, brass(m, d, -.6 if k == 3 else 0), Q["after"] + .5 + k * .46, .34)
last = E["lines"][-1]; groove(last["from"], E["duration"] - .4, g=.9)
# Voces grabadas si las hay (make_voices.py); si no, los personajes murmuran
talk = np.zeros((N, 2))
for i, l in enumerate(E["lines"]):
    wav = f'out/voces/{E["id"]}/{i:02d}.wav'
    if os.path.exists(wav):
        r, x = wavfile.read(wav); x = x / 32768 if x.dtype == np.int16 else x.astype(float)
        if x.ndim > 1: x = x.mean(1)
        x = resample_poly(x, SR, r); loud = np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)); add(talk, x * .2 / loud, l["from"] + .06)
    elif l["who"] in ("captain", "statue"): voice(l, 128 if l["who"] == "captain" else 235)
for l in E["lines"]:
    if l["who"] in ("narrator", "hook") and l["from"]: add(fx, pizz(84, .12), l["from"], .18)
t = np.arange(N) / SR; add(fx, filt(rng.standard_normal(N), 110) * (1 + .3 * np.sin(2 * np.pi * 1.6 * t)), 0, .16)  # máquinas y mar
env = np.clip(filt(np.abs(talk[:, 0]), 3, o=1) * 14, 0, 1)[:, None]   # la música baja cuando alguien habla
mix = np.tanh(filt(music * 1.1 * (1 - .68 * env) + fx * (1 - .35 * env) + talk * 1.9, 35, "high") * 1.05); g = int(.35 * SR); mix[-g:] *= np.linspace(1, 0, g)[:, None]
wavfile.write(sys.argv[2], SR, (mix / np.abs(mix).max() * .89 * 32767).astype(np.int16))
