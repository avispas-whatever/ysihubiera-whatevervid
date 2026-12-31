import * as THREE from 'three';
import {clamp, track} from '../theme';
import type {Look} from './puppet';
import {person, type Act, type Gear} from './romaPiezas';
import {V, createStage} from './stage';
import {rnd} from './world';
// Motor común de los mundos con varios escenarios: una lista de planos (cada uno con su cámara y su luz) y una función que coloca lo que se mueve en cada plano.
export type Q = Record<string, number>;
export type V3 = THREE.Vector3;
export type Shot = {n: string; set: string; at: number; eye: [V3, V3]; look: [V3, V3]; fov: number; sky: [string, string]; sun?: V3; light?: [number, number]; fog?: [number, number]; stars?: boolean; ground?: string};
// s: segundos dentro del plano; u: avance del plano de 0 a 1; real: segundo del vídeo (en el rebobinado, t va hacia atrás)
export type Ctx = {n: string; s: number; u: number; t: number; real: number; q: Q};
export type Actor = ReturnType<typeof person>;
export const PI = Math.PI;

export function stageKit(canvas: HTMLCanvasElement, w: number, h: number) {
  const st = createStage(canvas, w, h), {scene} = st, sets: Record<string, THREE.Group> = {}, actors: Actor[] = [];
  const pts: number[] = []; for (let i = 0; i < 700; i++) { const a = rnd(i) * 6.283, e = Math.asin(rnd(i + 900) * 1.7 - 0.7); pts.push(520 * Math.cos(e) * Math.sin(a), 520 * Math.sin(e), 520 * Math.cos(e) * Math.cos(a)); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); const stars = new THREE.Points(sg, new THREE.PointsMaterial({color: '#fff', size: 3.2, sizeAttenuation: false, fog: false})); scene.add(stars);
  let now = 0;
  return {
    st, scene, sets,
    set: (n: string) => { const g = new THREE.Group(); sets[n] = g; scene.add(g); return g; },
    cast: (look: Look, gear: Gear[] = []) => { const p = person(scene, look, gear); actors.push(p); return p; },
    put: (p: Actor, a: Omit<Act, 't'>) => p({t: now, ...a}),
    // `act` puede devolver cuánto tiembla la cámara
    play: (shots: (q: Q) => Shot[], act: (c: Ctx) => number | void) => (real: number, q: Q) => {
      const back = real >= q.rewind && real < q.take2, t = back ? track(real, [[q.rewind, q.rewind], [q.take2, q.fall]]) : real, list = shots(q); now = t;
      let i = list.length - 1; while (i && t < list[i].at) i--; const S = list[i], s = t - S.at, u = clamp(s / ((list[i + 1]?.at ?? q.fin) - S.at));
      for (const k of Object.keys(sets)) sets[k].visible = k === S.set; actors.forEach((p) => p.hide()); stars.visible = !!S.stars;
      st.sky(new THREE.Color(S.sky[0]), new THREE.Color(S.sky[1])); const fog = scene.fog as THREE.Fog; [fog.near, fog.far] = S.fog ?? [40, 260]; [st.hemi.intensity, st.key.intensity] = S.light ?? [1.25, 2.5]; st.hemi.groundColor.set(S.ground ?? '#6A7A4A');
      const shake = act({n: S.n, s, u, t, real, q}) || 0;
      st.view(real, S.eye[0].clone().lerp(S.eye[1], u), S.look[0].clone().lerp(S.look[1], u), S.fov, S.sun ?? V(4, 7, 5), shake);
    },
  };
}
