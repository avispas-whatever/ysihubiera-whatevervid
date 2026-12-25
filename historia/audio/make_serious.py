"""Banda sonora original para "tone": "serio": tensa en lo real, abierta en lo imaginado. Si el JSON trae "narration", añade los cortes de esa grabación y baja la música debajo. Uso: make_serious.py props.json salida.wav"""
import json, os, subprocess, sys, numpy as np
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
def section(a, b, chords, bright, pulse, g=1.):
    n = 0; t0 = a
    while t0 < b - .3:
        d = min(4 * B, b - t0); notes, root = chords[n % 4]
        add(bed, pad(notes, d + .15, 1600 if bright else 700), t0, .5 * g); add(bed, bass(root + 12, d * .95), t0, .3 * g)
        seq = (0, 2, 1, 2, 0, 2, 1, 2) if pulse else (0, 2)
        for i, m in enumerate(seq):
            at = i * 4 * B / len(seq)
            if at < d: add(bed, pluck(notes[m] + 12), t0 + at, .18 * g, .35 * (-1) ** i)
        if pulse and d > 3 * B: add(hits, kick(44, .1), t0, .45 * g); add(hits, kick(44, .1), t0 + 2 * B, .45 * g)
        t0 += 4 * B; n += 1
def clock(a, b, step, g=.3):
    for k in range(int((b - a) / step)): add(hits, tick(2600 if k % 2 else 3400), a + k * step, g, .2 * (-1) ** k)
def bell(m, at, g): add(hits, pluck(m, 1.6), at, g); add(hits, pluck(m + 12, 1.2), at, g * .4)
if "crash" in Q:
    section(0, 3.2, DARK, False, False); section(3.2, Q["ugh"], DARK, False, True); clock(3.2, Q["ugh"], .5)
    for d in (0, .3, .6): bell(76, Q.get("sight", 3.4) + d, .3)                              # tres toques de campana del vigía
    clock(Q["ugh"], Q["panic"], .5, .5); clock(Q["panic"], Q["crash"], .25, .5)
    section(Q["panic"], Q["crash"], DARK[3:], False, True)
    section(Q["black"] + .6, Q["rewind"], DARK, False, False, .55)           # las víctimas: sin percusión
else:                                                                    # sin choque del protagonista: tensión hasta "night"
    land = Q.get("land", Q["rewind"])
    section(0, 3.2, DARK, False, False); section(3.2, Q["night"], DARK, False, True); clock(Q["protest"], Q["night"], .5)
    section(Q["night"], land, DARK, False, False, .8); section(land, Q["rewind"], OPEN, True, False)
    if "land" in Q:
        for d in (0, .3, .6): bell(76, land + d, .3)
    if "hit" in Q:                                                       # impacto lejano
        t = tt(3.2); boom = np.tanh(3 * np.sin(2 * np.pi * np.cumsum(28 + 50 * np.exp(-t / .15)) / SR)) * np.exp(-t / .9)
        add(hits, boom * np.minimum((3.2 - t) / .3, 1), Q["hit"], .9); add(hits, filt(rng.standard_normal(len(t)), [120, 1400], "band") * np.exp(-t / .8), Q["hit"], .4)
section(Q["take2"], Q["dodge"], OPEN, True, False); section(Q["dodge"], Q["punch"], OPEN, True, True)
for k, m in enumerate((60, 64, 67)): add(hits, pluck(m + 12), Q["punch"] + 3 + k * .09, .3)   # remate: tres notas y silencio
section(Q["punch"] + 3.6, E["duration"], OPEN, True, True, .9)
if "crash" in Q:
    t = tt(3.2)
    boom = np.tanh(3 * np.sin(2 * np.pi * np.cumsum(30 + 60 * np.exp(-t / .12)) / SR)) * np.exp(-t / .8)
    crack = filt(rng.standard_normal(len(t)), [300, 3800], "band") * np.exp(-t / .35)
    add(hits, boom * np.minimum((3.2 - t) / .3, 1), Q["crash"], .95); add(hits, crack, Q["crash"], .4)
    t = tt(1.8); add(hits, filt(rng.standard_normal(len(t)), [250, 1300], "band") * np.sin(np.pi * t / 1.8) ** 2, Q["dodge"] + 1, .4, .5)   # el iceberg pasa
if "vanish" in Q: t = tt(.5); add(hits, np.sin(2 * np.pi * np.cumsum(500 + 1500 * t) / SR) * np.exp(-t / .1), Q["vanish"], .4)   # algo desaparece
# rebobinado: el tramo anterior al revés y acelerado, con subida
end = Q.get("crash", Q["rewind"]); d = Q["take2"] - Q["rewind"]; n = int(d * SR); i0 = int(Q["rewind"] * SR)
src = (bed + hits)[int((end - 6) * SR):int(end * SR)][::-1]
pos = np.linspace(0, 1, n) ** 1.6 * (len(src) - 1); rev = src[pos.astype(int)]
rise = filt(rng.standard_normal(n), 900, "high") * np.linspace(0, 1, n) ** 2.5
env = np.minimum(1, np.minimum(np.arange(n) / 2400, (n - np.arange(n)) / 1200))[:, None]
bed[i0:i0 + n] = bed[i0:i0 + n] * .3 + (filt(rev, 3500) * .8 + rise[:, None] * .22) * env
mix = filt(bed + hits, 28, "high") * .95
if "narration" in E:
    def voice(name):                                                        # cada grabación entra con el mismo volumen
        path = os.path.join(os.environ.get("VOCES_AUDIO", "/mnt/project-files/voces/elevenlabs"), name)
        raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], check=True, capture_output=True).stdout
        x = np.frombuffer(raw, np.float32); return x / np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)) * .21
    talk = np.zeros((N, 2)); files = {n: voice(n) for n in {c.get("file", E["narration"]["file"]) for c in E["narration"]["clips"]}}
    for c in E["narration"]["clips"]:
        src = files[c.get("file", E["narration"]["file"])]
        x = src[int(c["from"] * SR):int(c["to"] * SR)].copy(); r = int(.02 * SR); x[:r] *= np.linspace(0, 1, r); x[-r:] *= np.linspace(1, 0, r); add(talk, x, c["at"])
    env = np.clip(filt(np.abs(talk[:, 0]), 2.5, o=1) * 16, 0, 1)[:, None]
    mix = mix * .5 * (1 - .66 * env) + talk * 1.5
mix = np.tanh(mix)
f = int(.01 * SR); mix[:f] *= np.linspace(0, 1, f)[:, None]; g = int(.25 * SR); mix[-g:] *= np.linspace(1, 0, g)[:, None]
wavfile.write(sys.argv[2], SR, (mix / np.abs(mix).max() * .89 * 32767).astype(np.int16))
