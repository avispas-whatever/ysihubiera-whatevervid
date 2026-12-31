"""Banda sonora original, 120 BPM en La menor, sincronizada con los "cues" del episodio. Uso: make_music.py props.json salida.wav
Lo real suena oscuro (latido, reloj, bajo); el rebobinado invierte el sonido; lo imaginado abre la armonía."""
import json, sys, numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
E = json.load(open(sys.argv[1])); Q = E["cues"]; SR = 48000; N = int(E["duration"] * SR); B = .5
rng = np.random.default_rng(12)
bed, hits = np.zeros((N, 2)), np.zeros((N, 2))
tt = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def filt(x, f, kind="low", o=2): return sosfilt(butter(o, f, kind, fs=SR, output="sos"), x, axis=0)
def add(bus, x, at, g=1., pan=0.):
    i = int(round(at * SR))
    if i >= N or i < 0: return
    if x.ndim == 1: x = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * 1.414
    x = x[:N - i]; bus[i:i + len(x)] += x * g
def kick(f0=48, d=.16):
    t = tt(.5); return np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f0 + 90 * np.exp(-t / .03)) / SR)) * np.exp(-t / d) * np.minimum(t / .002, 1)
def tick(f): t = tt(.06); return filt(rng.standard_normal(len(t)), [f, f * 1.7], "band") * np.exp(-t / .009)
def pad(notes, d, cut):
    t = tt(d); out = np.zeros((len(t), 2))
    for m in notes:
        for k, det in enumerate((-.1, -.04, .05, .11)): out[:, k % 2] += 2 * ((hz(m + det) * t + rng.random()) % 1) - 1
    return filt(out, cut) / len(notes) / 2 * (np.minimum(t / .25, 1) * np.minimum((d - t) / .25, 1))[:, None]
def bass(m, d): t = tt(d); return np.tanh(2 * np.sin(2 * np.pi * hz(m) * t)) * np.minimum(t / .01, 1) * np.minimum((d - t) / .05, 1) * np.exp(-t / 1.5)
def pluck(m, d=1.1):
    t = tt(d); return sum(np.sin(2 * np.pi * hz(m) * k * t) / k ** 1.4 * np.exp(-t * (2.5 + k * 2)) for k in range(1, 7)) * np.minimum(t / .004, 1) * np.minimum((d - t) / .05, 1)
def snare(): t = tt(.25); return filt(rng.standard_normal(len(t)), [1200, 7000], "band") * np.exp(-t / .06)
DARK = [([57, 60, 64], 33), ([53, 57, 60], 29), ([50, 57, 62], 26), ([52, 56, 59], 28)]   # Am F Dm E
OPEN = [([53, 60, 64, 69], 29), ([55, 59, 62, 67], 31), ([57, 60, 64, 71], 33), ([48, 60, 64, 67], 24)]  # Fmaj7 G Am9 C
quiet = lambda t: Q["impact"] + .1 <= t < Q["sunk"]
for bar in range(int(np.ceil(E["duration"] / (4 * B)))):
    t0 = bar * 4 * B; up = Q["fork"] <= t0 + .6 < Q["twist"]
    if Q["rewind"] <= t0 < Q["fork"] - .6: continue
    notes, root = (OPEN if up else DARK)[bar % 4]
    add(bed, pad(notes, 2.2, 1700 if up else 750), t0, .5 if up else .55)
    if quiet(t0): add(bed, bass(root, 1.9), t0, .3); continue
    for b in ((0, 1.5, 2.5) if up else (0, 2.5)): add(bed, bass(root + 12, .7), t0 + b * B, .34)
    for i, m in enumerate((0, 2, 1, 2, 0, 2, 1, 2) if up else (0, 2, 1, 2)):
        step = B / 2 * (1 if up else 2); add(bed, pluck(notes[m] + 12), t0 + i * step, .2 if up else .17, .35 * (-1) ** i)
for k in range(int(E["duration"] / B)):
    t = k * B
    if Q["rewind"] <= t < Q["fork"] or t >= Q["cover"]: continue
    add(hits, tick(2600 if k % 2 else 3400), t, .55 if quiet(t) else .32, .2 * (-1) ** k)   # reloj
    if quiet(t): continue
    if t >= Q["fork"]:
        if k % 2 == 0: add(hits, kick(), t, .6)
        elif t < Q["twist"] or t >= Q["end"]: add(hits, snare(), t, .22)
    elif k % 2 == 0: add(hits, kick(44, .1), t, .5); add(hits, kick(44, .08), t + .2, .3)     # latido
for i in range(12): add(hits, tick(1800 + 120 * i), Q["turn"] + i * .25, .5)                  # se acaba el margen
def bell(m, at, g): add(hits, pluck(m, 1.6), at, g); add(hits, pluck(m + 12, 1.2), at, g * .4)
for d in (0, .3, .6): bell(76, Q["sight"] + d, .34)     # tres toques de campana del vigía
for d in (0, .3, .6): bell(76, Q["fork"] + d, .34)
t = tt(3.2)
boom = np.tanh(3 * np.sin(2 * np.pi * np.cumsum(30 + 60 * np.exp(-t / .12)) / SR)) * np.exp(-t / .8)
crack = filt(rng.standard_normal(len(t)), [300, 3800], "band") * np.exp(-t / .35)
add(hits, boom * np.minimum((3.2 - t) / .3, 1), Q["impact"], .95); add(hits, crack, Q["impact"], .4)
add(hits, boom[:SR * 2] * np.linspace(1, 0, SR * 2), Q["sunk"], .4)
# rebobinado: el tramo anterior al revés y acelerado, con subida
d = Q["fork"] - Q["rewind"]; n = int(d * SR); i0 = int(Q["rewind"] * SR)
src = (bed + hits)[int(Q["sight"] * SR):int(Q["impact"] * SR)][::-1]
pos = np.linspace(0, 1, n) ** 1.6 * (len(src) - 1); rev = src[pos.astype(int)]
rise = filt(rng.standard_normal(n), 900, "high") * np.linspace(0, 1, n) ** 2.5
env = np.minimum(1, np.minimum(np.arange(n) / 2400, (n - np.arange(n)) / 1200))[:, None]
bed[i0:i0 + n] = bed[i0:i0 + n] * .3 + (filt(rev, 3500) * .8 + rise[:, None] * .22) * env
for c in ("clear", "arrive"): bell(81, Q[c], .25)
add(hits, pad([57, 64, 69, 72], .5, 2500), Q["cover"], .3)
mix = np.tanh(filt(bed + hits, 28, "high") * .95)
f = int(.01 * SR); mix[:f] *= np.linspace(0, 1, f)[:, None]; g = int(.25 * SR); mix[-g:] *= np.linspace(1, 0, g)[:, None]
wavfile.write(sys.argv[2], SR, (mix / np.abs(mix).max() * .89 * 32767).astype(np.int16))
