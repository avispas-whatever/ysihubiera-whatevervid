import {clamp, ease, track} from '../theme';
// Todo lo que se mueve, en función del tiempo. Unidades: metros; el barco no se mueve, se mueve el mundo hacia él.
export type State = {
  bergX: number; bergZ: number; wheel: number; head: number; open: number; roll: number; day: number; statueZ: number;
  shake: number; mouth: number; brow: number; travel: number; cracked: number; wobble: number; cityZ: number;
};
type Q = Record<string, number>;
const pulse = (t: number, a: number, b: number, r = 0.22) => ease((t - a) / r) * ease((b - t) / r);

const takeOne = (s: number, q: Q) => {
  const z = track(s, [[0, -430], [6, -270], [q.ugh, -120], [q.panic, -78], [q.crash, -30]], false);
  const spin = Math.max(0, s - q.panic - 0.2);
  return {bergZ: z, bergX: 1 + 0.085 * -z, wheel: 0.06 * Math.sin(s * 1.6) + spin * 5.5 - (q.turn ? 2.4 * pulse(s, q.turn, q.ugh - 0.1, 0.8) : 0), head: pulse(s, q.ugh, q.panic, 0.25), travel: s * 14};
};

export const stateAt = (t: number, cues: Q, talking: boolean): State => {
  // El segundo choque (h02) y el remate a cámara (h03, "punch") son opcionales
  const never = 1e5, q: Q = {statue: never, oh: never, crash2: never + 5, after: never + 6, arms: never, punch: never, ...cues};
  const punch = pulse(t, q.punch + 0.5, q.punch + 3.7, 0.3);
  const base = {open: 0, roll: 0.006 * Math.sin(t * 1.1), day: 0, statueZ: -1100, shake: 0, cracked: 0, wobble: 0, cityZ: track(t, [[q.dawn, -470], [q.punch === never ? q.dawn + 20 : q.punch + 7, -290]], false),
    mouth: talking ? 0.35 + 0.65 * Math.abs(Math.sin(t * 13) * Math.sin(t * 5.3 + 1)) : 0, brow: 0};
  if (t < q.rewind) {
    const hit = clamp(1 - (t - q.crash) / 0.5) * (t >= q.crash ? 1 : 0);
    return {...base, ...takeOne(Math.min(t, q.crash), q), brow: ease((t - q.ugh) / 0.2), shake: hit, cracked: t >= q.crash ? 1 : 0};
  }
  if (t < q.take2) return {...base, ...takeOne(track(t, [[q.rewind, q.crash], [q.take2 - 0.1, 6]]), q), brow: 0.4, wobble: 1, mouth: 0};
  const turn = pulse(t, q.take2 + 1.9, q.brag - 0.2, 0.7);
  const hit = clamp(1 - (t - q.crash2) / 0.7) * (t >= q.crash2 ? 1 : 0);
  return {...base,
    bergZ: track(t, [[q.take2, -270], [q.dodge, -150], [q.dodge + 1.7, -42], [q.brag, 25]], false),
    bergX: track(t, [[q.take2, 24], [q.dodge, 16], [q.dodge + 1.7, 20], [q.brag, 34]]),
    wheel: -2.6 * turn + 0.05 * Math.sin(t * 1.6) * (1 - turn), roll: base.roll + 0.075 * turn,
    head: Math.max(q.dawn - q.brag > 1 ? pulse(t, q.brag, q.dawn, 0.25) : 0, pulse(t, q.oh, q.crash2, 0.2), ease((t - q.after - 1.2) / 0.3) * ease((q.after + 3.1 - t) / 0.3), punch),
    open: Math.max(ease((t - q.arms - 0.3) / 0.7) * ease((q.crash2 + 0.3 - t) / 0.3), 0.8 * punch),
    day: ease((t - q.dawn) / 2.6),
    statueZ: q.statue === never ? -1100 : track(t, [[q.dawn, -1100], [q.statue, -330], [q.statue + 1.2, -190], [q.near ?? q.oh, -52], [q.crash2, -7.4]], false),
    shake: hit, cracked: t >= q.crash2 ? 1 : 0, brow: punch ? 0.45 * punch : t < q.dawn ? -0.7 : q.near ? (t < q.crash2 ? -0.6 * ease((t - q.oh) / 0.2) : 1) : ease((t - q.oh) / 0.2), travel: 200 + t * 14 - Math.max(0, t - q.crash2) * 14};
};
