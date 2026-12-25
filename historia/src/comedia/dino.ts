import * as THREE from 'three';
import {clamp, ease, track} from '../theme';
import {V, basic, col, createStage} from './stage';
import {ball, box, cyl, mat, mesh, rnd, span} from './world';
type Q = Record<string, number>;
const pulse = (t: number, a: number, b: number, r = 0.3) => ease((t - a) / r) * ease((b - t) / r);
const WHITE = mat('#FFFFFF', {roughness: 0.4}), BLACK = mat('#0C0C12', {roughness: 0.4}), BONE = mat('#F3EAD2', {roughness: 0.7}), GOLD = mat('#E0A63C', {metalness: 0.6, roughness: 0.35});
const cone = (r: number, h: number, n = 14) => new THREE.ConeGeometry(r, h, n);
type Wear = 'hat' | 'tie' | 'glasses' | 'sash' | 'bag';
type DinoPose = {x: number; y?: number; z: number; t: number; seed?: number; head: number; turn?: number; brow?: number; mouth?: number; nod?: number; yaw?: number; walk?: number; lie?: number; size?: number; hands?: [THREE.Vector3, THREE.Vector3]; wear?: Wear[]};

// Tiranosaurio de dibujos, a la misma escala que los demás muñecos. Mira a -z; `turn` gira el cuerpo entero, `yaw` solo la cabeza (sin pasar de 0,7) y `walk` mueve las patas.
export function dino(scene: THREE.Object3D, skin: string, belly: string, stripe: string, scale = 1) {
  const S = mat(skin, {roughness: 0.8}), B = mat(belly, {roughness: 0.85}), D = mat(stripe, {roughness: 0.8}), root = new THREE.Group(), head = new THREE.Group(); scene.add(root); root.scale.setScalar(scale); root.add(head);
  mesh(ball(0.46), S, 0, 0.98, 0, root).scale.set(0.92, 1.28, 0.85); mesh(ball(0.4), B, 0, 0.93, -0.12, root).scale.set(0.8, 1.2, 0.8);
  mesh(cyl(0.2, 0.3, 0.36), S, 0, 1.52, -0.03, root);
  const legs = [-1, 1].map((s) => { const l = new THREE.Group(); l.position.y = 0.7; root.add(l); mesh(ball(0.24), S, s * 0.28, -0.2, 0.02, l).scale.set(0.8, 1.35, 1.05); mesh(ball(0.17), S, s * 0.3, -0.61, -0.1, l).scale.set(0.95, 0.5, 1.5); for (const k of [-1, 0, 1]) mesh(cone(0.035, 0.1), BONE, s * 0.3 + k * 0.09, -0.64, -0.36, l).rotation.x = -Math.PI / 2; return l; });
  const tail = Array.from({length: 18}, (_, i) => mesh(ball(0.36 - i * 0.0175), S, 0, 0, 0, root)), spikes = Array.from({length: 5}, (_, i) => mesh(cone(0.12 - i * 0.008, 0.3 - i * 0.025, 4), D, 0, 1.6 - i * 0.21, 0.27 + 0.1 * Math.sin(i * 0.75), root)); spikes.forEach((o) => { o.rotation.x = 0.75; o.scale.x = 0.45; });
  mesh(ball(0.32), S, 0, 0.2, 0, head).scale.set(1.02, 0.95, 1.02); mesh(ball(0.26), S, 0, 0.15, -0.34, head).scale.set(0.98, 0.66, 1.35);
  const jaw = new THREE.Group(); jaw.position.set(0, 0.02, -0.08); head.add(jaw); mesh(ball(0.24), B, 0, -0.02, -0.24, jaw).scale.set(0.92, 0.36, 1.4); mesh(ball(0.2), mat('#8E2B3A'), 0, 0.035, -0.24, jaw).scale.set(0.85, 0.2, 1.3);
  for (let i = 0; i < 9; i++) { const a = -1.25 + i * 0.3125, m = mesh(cone(0.026, 0.085, 6), WHITE, Math.sin(a) * 0.215, 0.04, -0.34 - Math.cos(a) * 0.27, head); m.rotation.x = Math.PI; }
  for (const s of [-1, 1]) { mesh(ball(0.022), BLACK, s * 0.07, 0.25, -0.65, head); mesh(cone(0.06, 0.13, 5), D, s * 0.12, 0.52, 0.02, head); }
  mesh(cone(0.07, 0.17, 5), D, 0, 0.55, 0.06, head); mesh(cone(0.065, 0.15, 5), D, 0, 0.43, 0.26, head).rotation.x = 0.9;
  const eyes: THREE.Object3D[] = [], brows: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 0.15, 0.36, -0.2); head.add(e); eyes.push(e); mesh(ball(0.095), WHITE, 0, 0, 0, e).scale.z = 0.75; mesh(ball(0.042), BLACK, 0, 0, -0.056, e).scale.z = 0.5;
    brows.push(mesh(new THREE.CapsuleGeometry(0.024, 0.13, 4, 10), D, s * 0.155, 0.47, -0.25, head));
  }
  const g: Record<Wear, THREE.Group> = {hat: new THREE.Group(), tie: new THREE.Group(), glasses: new THREE.Group(), sash: new THREE.Group(), bag: new THREE.Group()}; head.add(g.hat, g.glasses); root.add(g.tie, g.sash);
  const FELT = mat('#2A2230', {roughness: 0.9}), RED = mat('#C8322B', {roughness: 0.8}); mesh(cyl(0.36, 0.36, 0.03), FELT, 0, 0.5, 0.03, g.hat); mesh(cyl(0.21, 0.24, 0.24), FELT, 0, 0.63, 0.03, g.hat); mesh(cyl(0.243, 0.248, 0.06), RED, 0, 0.55, 0.03, g.hat);
  mesh(new THREE.TorusGeometry(0.25, 0.035, 8, 30), WHITE, 0, 1.5, -0.02, g.tie).rotation.x = Math.PI / 2; mesh(cone(0.09, 0.55, 4), RED, 0, 1.2, -0.45, g.tie).rotation.x = 0.1;
  for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(0.11, 0.016, 8, 26), BLACK, s * 0.15, 0.36, -0.3, g.glasses); mesh(cyl(0.012, 0.012, 0.09), BLACK, 0, 0.37, -0.3, g.glasses).rotation.z = Math.PI / 2;
  const band = mesh(new THREE.TorusGeometry(0.47, 0.055, 8, 44), RED, 0, 1.04, 0, g.sash); band.scale.set(0.95, 1.12, 5); band.scale.z = 1; band.rotation.set(Math.PI / 2 - 0.15, 0.62, 0); const band2 = mesh(new THREE.TorusGeometry(0.47, 0.03, 8, 44), GOLD, 0, 1.04, 0, g.sash); band2.scale.set(0.99, 1.16, 1); band2.rotation.copy(band.rotation);
  const arms = [-1, 1].map((s) => ({s, up: mesh(cyl(0.05, 0.075, 1), S, 0, 0, 0, root), hand: mesh(ball(0.066), S, 0, 0, 0, root), claws: [-1, 0, 1].map(() => mesh(cone(0.02, 0.07, 6), BONE, 0, 0, 0, root))}));
  return Object.assign((p: DinoPose) => {
    const seed = p.seed ?? 0, m = p.mouth ?? 0, fright = Math.max(0, p.brow ?? 0), smug = Math.max(0, -(p.brow ?? 0)), bob = 0.014 * Math.sin(p.t * 2.2 + seed);
    root.position.set(p.x, (p.y ?? 0) + 0.05 * (p.walk ?? 0) * Math.abs(Math.sin(p.t * 6 + seed)) + 0.35 * (p.lie ?? 0), p.z); root.rotation.set(0, p.turn ?? 0, Math.PI / 2 * (p.lie ?? 0) + 0.05 * (p.walk ?? 0) * Math.sin(p.t * 6 + seed), 'YXZ'); root.scale.setScalar(p.size ?? scale);
    legs.forEach((l, i) => { const a = Math.sin(p.t * 6 + seed + i * Math.PI) * (p.walk ?? 0); l.rotation.x = 0.45 * a; l.position.y = 0.7 + 0.07 * Math.max(0, a); }); head.position.set(0, 1.64 + bob, -0.06); head.rotation.set(0.08 * p.head + (p.nod ?? 0), -Math.PI * 0.93 * p.head + (p.yaw ?? 0), 0.05 * Math.sin(p.t * 1.6 + seed) + 0.12 * smug * p.head);
    jaw.rotation.x = -0.05 - 0.5 * m; const lid = fright < 0.5 && (p.t + 1 + seed * 0.9) % 3.1 < 0.13 ? 0.12 : 1; eyes.forEach((e) => { e.scale.setScalar(1 + 0.4 * fright - 0.1 * smug); e.scale.y *= lid; });
    brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = 0.47 + 0.06 * fright + (i ? 0.05 : 0) * smug; b.rotation.z = Math.PI / 2 - s * (0.35 * fright + 0.12 * smug); });
    tail.forEach((o, i) => { const f = i / 17; o.position.set(0.55 * f * Math.sin(p.t * 1.5 + seed - f * 1.4) * f, 0.72 - 0.58 * f + 0.1 * f * f, 0.25 + 1.05 * f); });
    for (const a of arms) {
      const hand = p.hands?.[a.s < 0 ? 0 : 1] ?? V(a.s * 0.27, 1.12 + 0.02 * Math.sin(p.t * 3 + a.s + seed), -0.62), sh = V(a.s * 0.34, 1.24, -0.2); span(a.up, sh, hand); a.hand.position.copy(hand);
      const d = hand.clone().sub(sh).normalize(); a.claws.forEach((c, i) => { c.position.copy(hand).addScaledVector(d, 0.075).add(V((i - 1) * 0.04, 0, 0)); c.quaternion.setFromUnitVectors(V(0, 1, 0), d); });
    }
    for (const k of Object.keys(g) as Wear[]) g[k].visible = !!p.wear?.includes(k); root.updateMatrixWorld();
  }, {root});
}

function longneck(scene: THREE.Object3D, c: string) {
  const g = new THREE.Group(), M = mat(c, {roughness: 0.9}); scene.add(g); mesh(ball(2.2), M, 0, 3.6, 0, g).scale.set(1.45, 0.95, 0.9);
  for (const x of [-1.7, 1.7]) for (const z of [-0.9, 0.9]) mesh(cyl(0.55, 0.62, 3.4), M, x, 1.6, z, g);
  const neck = Array.from({length: 9}, (_, i) => mesh(ball(0.95 - i * 0.055), M, 0, 0, 0, g)), hd = mesh(ball(0.62), M, 0, 0, 0, g); hd.scale.set(1.5, 0.85, 0.9);
  for (let i = 0; i < 8; i++) mesh(ball(0.85 - i * 0.095), M, -2.8 - i * 0.75, 3.4 - i * 0.28, 0, g);
  g.traverse((o) => { o.castShadow = o.receiveShadow = false; });
  return (t: number, seed: number, low: number) => { neck.forEach((o, i) => { const f = i / 8; o.position.set(2.6 + 2.6 * f, 4.2 + (6 - 5.6 * low) * f ** 1.1, 0.5 * f * Math.sin(t * 0.7 + seed)); }); hd.position.copy(neck[8].position).add(V(0.7, 0.05, 0)); return g; };
}
function flyer(scene: THREE.Object3D, c: string) {
  const g = new THREE.Group(), M = mat(c, {side: THREE.DoubleSide}); scene.add(g); mesh(ball(0.4), M, 0, 0, 0, g).scale.set(1.9, 0.6, 0.6); mesh(cone(0.16, 1.3), M, 1.2, 0.1, 0, g).rotation.z = -Math.PI / 2; mesh(cone(0.12, 0.8), M, 0.5, 0.35, 0, g).rotation.z = 1.1;
  const tri = new THREE.Shape(); tri.moveTo(-0.6, 0); tri.lineTo(0.6, 0); tri.lineTo(-0.2, 3); tri.closePath(); const wings = [-1, 1].map((s) => { const o = mesh(new THREE.ShapeGeometry(tri), M, 0, 0.05, 0, g); o.userData.s = s; return o; });
  g.traverse((o) => { o.castShadow = o.receiveShadow = false; });
  return (t: number) => { wings.forEach((o) => { o.rotation.x = o.userData.s * (Math.PI / 2 - 0.55 * Math.sin(t * 4)); }); return g; };
}
function elephant(scene: THREE.Object3D) {
  const g = new THREE.Group(), M = mat('#8C93A6', {roughness: 0.9}), E = mat('#B9A3B0'); scene.add(g); mesh(ball(0.62), M, 0.2, 0.98, -0.3, g).scale.set(1, 0.95, 1.15); for (const x of [-0.2, 0.6]) for (const z of [-0.75, 0.05]) mesh(cyl(0.17, 0.19, 0.8), M, x, 0.4, z, g);
  const h = new THREE.Group(); h.position.set(0, 1.38, 0.3); g.add(h); mesh(ball(0.4), M, 0, 0, 0, h);
  const ears = [-1, 1].map((s) => { const e = new THREE.Group(); e.position.set(s * 0.3, 0.06, -0.05); h.add(e); mesh(ball(0.34), M, s * 0.24, 0, 0, e).scale.set(0.95, 1.1, 0.22); mesh(ball(0.26), E, s * 0.24, 0, 0.05, e).scale.set(0.9, 1.05, 0.2); return e; });
  const eyes = [-1, 1].map((s) => { const e = new THREE.Group(); e.position.set(s * 0.15, 0.1, 0.34); h.add(e); mesh(ball(0.075), WHITE, 0, 0, 0, e).scale.z = 0.6; mesh(ball(0.034), BLACK, 0, 0, 0.04, e).scale.z = 0.5; return e; });
  for (const s of [-1, 1]) { const k = mesh(cone(0.045, 0.34), BONE, s * 0.17, -0.2, 0.42, h); k.rotation.x = 1.9; }
  const trunk = Array.from({length: 9}, (_, i) => mesh(ball(0.12 - i * 0.007), M, 0, 0, 0, h));
  return (t: number, scare: number) => { ears.forEach((e, i) => { e.rotation.y = (i ? -1 : 1) * (0.25 + 0.3 * Math.sin(t * 5) - 0.3 * scare); }); eyes.forEach((e) => e.scale.setScalar(1 + 0.6 * scare)); trunk.forEach((o, i) => { const f = i / 8; o.position.set(0.12 * f * Math.sin(t * 3), -0.08 - 0.62 * f * (1 - 1.3 * scare * f), 0.36 + 0.16 * Math.sin(f * 2.4) + 0.25 * scare * f); }); return g; };
}
function critter(scene: THREE.Object3D) {
  const g = new THREE.Group(), M = mat('#A67B52', {roughness: 1}), P = mat('#E9A6A0'); scene.add(g); mesh(ball(0.14), M, 0, 0, 0, g).scale.set(1, 1.05, 1); mesh(cone(0.075, 0.17), M, 0, -0.02, 0.15, g).rotation.x = Math.PI / 2; mesh(ball(0.026), P, 0, -0.02, 0.245, g);
  for (const s of [-1, 1]) { mesh(ball(0.07), M, s * 0.11, 0.13, -0.02, g).scale.z = 0.4; mesh(ball(0.048), P, s * 0.11, 0.13, 0.012, g).scale.z = 0.35; mesh(ball(0.042), WHITE, s * 0.062, 0.05, 0.115, g); mesh(ball(0.022), BLACK, s * 0.062, 0.05, 0.148, g); mesh(ball(0.035), P, s * 0.08, -0.13, 0.1, g); }
  return g;
}
const canvasTex = (w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d')!); const x = new THREE.CanvasTexture(cv); x.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({map: x, roughness: 0.9, side: THREE.DoubleSide}); };
const footprint = (c: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) => { c.fillStyle = color; for (const a of [-0.55, 0, 0.55]) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(-13 * s, 12 * s); c.lineTo(-10 * s, -46 * s); c.lineTo(0, -68 * s); c.lineTo(10 * s, -46 * s); c.lineTo(13 * s, 12 * s); c.fill(); c.restore(); } c.beginPath(); c.arc(x, y + 12 * s, 19 * s, 0, 7); c.fill(); };

// Lista de planos: un punto de vista distinto para cada frase. Los del principio se repiten al revés en el rebobinado.
type Shot = {name: string; from: number; to: number; eye: [THREE.Vector3, THREE.Vector3]; look: [THREE.Vector3, THREE.Vector3]; fov: number; sun?: THREE.Vector3};
const FRONT = V(3, 6, -6);
const shotAt = (t: number, q: Q): Shot => {
  const list: [string, number, THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3, number, THREE.Vector3?][] = [
    ['hook', 0, V(1.1, 0.9, 5), V(0.8, 0.95, 4.2), V(0.1, 1.75, 0), V(0.1, 1.65, 0), 58], // de frente, desde abajo
    ['aerial', q.fall, V(26, 13, -4), V(14, 9, -10), V(2, -5, -60), V(0, -4, -62), 58], // vuelo sobre el valle
    ['worm', q.fall + 2.2, V(0.15, 0.25, 3), V(0.15, 0.25, 2.6), V(-0.2, 2.2, 0), V(0.1, 2, 0), 68], // desde el suelo
    ['impact', q.hit - 0.1, V(0.4, 3.4, 8.5), V(0.4, 3.2, 7.6), V(0.8, 1.2, 0), V(0.8, 1.2, 0), 54], // general
    ['fright', q.hit + 1.05, V(0.1, 1.75, -2.5), V(0.05, 1.8, -1.95), V(0, 1.72, 0), V(0, 1.75, 0), 58, FRONT], // primer plano
    ['dust', q.dark, V(0.4, 1.2, 6), V(-0.2, 1.2, 6), V(0.4, 1.25, 0), V(-0.2, 1.25, 0), 50], // lateral
    ['loss', q.dark + 2.3, V(0, 9, 7.2), V(0, 11, 7.2), V(0, 0, 7.2), V(0, 0, 7.2), 52], // cenital
    ['flyby', q.take2, V(0.2, 0.7, 8.6), V(0.2, 0.7, 8), V(0.1, 2.2, 0), V(0.1, 2.2, 0), 60], // general bajo
    ['munch', q.flyby + 2, V(0.1, 1.5, -4.3), V(0.1, 1.5, -3.9), V(0, 2, 0), V(0, 2, 0), 58, FRONT], // de frente
    ['evolve', q.evolve, V(-2.6, 1.3, 7.6), V(2.6, 1.5, 7.8), V(-2.4, 0.75, 0), V(2.6, 1, 0), 54], // travelling lateral
    ['burrow', q.burrow, V(0.45, 0.95, 10.1), V(0.3, 1, 9.8), V(0, 1.15, 8), V(0, 1.12, 8), 56], // a la altura del ratón
    ['loom', q.elephant, V(0.9, 0.9, 12.4), V(0.7, 0.8, 11.9), V(0.05, 2.25, 6.5), V(0.05, 2.45, 6.5), 60], // contrapicado
    ['gulp', q.bite + 0.75, V(0.5, 1.7, 8.5), V(0.4, 1.7, 8.2), V(0.05, 1.68, 6), V(0.05, 1.7, 6), 54], // primer plano
    ['tool', q.note, V(0, 0, 0), V(0, 0, 0), V(0, 0.95, 7), V(0, 0.95, 7), 56], // la cámara rodea el campamento
    ['fire', q.fire, V(0, 8.6, 7), V(0, 7.4, 7), V(0, 0, 7), V(0, 0, 7), 50], // cenital
    ['drone', q.city, V(0.5, 21, 8), V(0.3, 9, -1), V(0, 3, -34), V(0, 2.5, -26), 58], // dron que baja a la calle
    ['door', q.city + 1.5, V(0.3, 0.35, 1.7), V(0.2, 0.35, 1.3), V(1.75, 3, -4.4), V(1.75, 3.1, -4.4), 66], // contrapicado
    ['crowd', q.rule, V(0.5, 2.5, -9.6), V(0.25, 2.5, -6.4), V(0.1, 2.9, 0), V(0.1, 2.75, 0), 54, FRONT], // desde el público
    ['glass', q.museum, V(0.35, 1.5, 0.75), V(0.6, 1.52, 0.4), V(0.62, 1.3, -1.75), V(0.68, 1.3, -1.75), 58], // detalle de la vitrina
    ['room', q.punch, V(4.6, 6.6, 3.6), V(5, 7.4, 4.4), V(0.7, 0.9, -2.4), V(0.7, 0.9, -2.4), 46], // picado de la sala
    ['ask', q.ask, V(-0.05, 1.7, 0.3), V(-0.1, 1.7, 0), V(-0.05, 1.68, -3), V(-0.1, 1.7, -3), 54], // de frente
  ];
  let i = list.length - 1; while (i && t < list[i][1]) i--; const [name, from, e0, e1, l0, l1, fov, sun] = list[i]; return {name, from, to: list[i + 1]?.[1] ?? 64, eye: [e0, e1], look: [l0, l1], fov, sun};
};

export function buildDino(canvas: HTMLCanvasElement, w: number, h: number) {
  const st = createStage(canvas, w, h), {scene} = st, sets = {valley: new THREE.Group(), city: new THREE.Group(), rule: new THREE.Group(), museum: new THREE.Group()}; Object.values(sets).forEach((g) => scene.add(g));
  const far = (g: THREE.Object3D) => g.traverse((o) => { o.castShadow = o.receiveShadow = false; });
  const lamp = new THREE.PointLight('#FF9A3C', 0, 12, 1.4); lamp.position.set(0, 1.9, 7); scene.add(lamp);

  // Valle: repisa en primer plano, selva, lago, volcán y dinosaurios lejanos
  const v = sets.valley, GRASS = mat('#5E8F3A', {flatShading: true}), LEAF = mat('#3F7A34', {flatShading: true}), LEAF2 = mat('#6BA23C', {flatShading: true}), ROCK = mat('#8A7257', {flatShading: true}), TRUNK = mat('#6B4A2C');
  mesh(box(150, 9, 62), GRASS, 0, -4.5, 28.7, v).castShadow = false; for (let i = 0; i < 70; i++) mesh(new THREE.IcosahedronGeometry(0.3 + 0.22 * rnd(i), 0), ROCK, -17 + i * 0.5, -0.12 + 0.1 * rnd(i + 9), -2.35, v);
  for (let i = 0; i < 260; i++) { const b = mesh(cone(0.03, 0.2 + 0.16 * rnd(i), 4), LEAF2, -9 + 18 * rnd(i + 4), 0.08, -2 + 15 * rnd(i + 77), v); b.rotation.z = 0.4 * (rnd(i + 20) - 0.5); }
  const land = new THREE.PlaneGeometry(560, 420, 70, 60); land.rotateX(-Math.PI / 2); const lp = land.attributes.position; for (let i = 0; i < lp.count; i++) { const x = lp.getX(i), z = lp.getZ(i) - 205; lp.setY(i, 2.4 * Math.sin(x * 0.07) * Math.cos(z * 0.06) + 1.6 * rnd(i) + Math.max(0, Math.abs(x) - 45) * 0.1); } land.computeVertexNormals();
  const valleyFloor = mesh(land, GRASS, 0, -9, -205, v); valleyFloor.castShadow = valleyFloor.receiveShadow = false; const lake = mesh(new THREE.CircleGeometry(17, 36), mat('#3FA7C9', {roughness: 0.25}), 9, -6.4, -62, v); lake.rotation.x = -Math.PI / 2; lake.scale.set(1.5, 1, 1); lake.receiveShadow = false;
  const volcano = mesh(cone(46, 42, 11), mat('#7A5F55', {flatShading: true}), -52, 9, -215, v), lava = mesh(cone(9, 8.4, 11), mat('#FF6A2A', {emissive: '#FF4A10', emissiveIntensity: 0.9, flatShading: true}), -52, 26.6, -215, v); far(volcano); far(lava);
  const smoke = Array.from({length: 7}, (_, i) => mesh(new THREE.IcosahedronGeometry(5 + i * 1.6, 1), mat('#D9D3D6', {transparent: true, opacity: 0.75 - i * 0.08, flatShading: true}), -52, 0, -215, v)); smoke.forEach(far);
  for (let i = 0; i < 98; i++) { const back = i >= 58, z = back ? 19 + 24 * rnd(i + 2) : -16 - 95 * rnd(i + 2), x = back ? (rnd(i + 40) - 0.5) * 60 : (rnd(i + 40) - 0.5) * (26 + -z * 1.1), t = new THREE.Group(); if (!back && z > -30 && Math.abs(x) < 7) continue; if (!back && Math.abs(x - 9) < 25 && z < -44 && z > -82) continue; t.position.set(x, back ? 0 : -8.4, z); t.scale.setScalar(0.9 + 0.7 * rnd(i + 60)); v.add(t);
    mesh(cyl(0.2, 0.38, 4.6, 7), TRUNK, 0, 2.2, 0, t); if (i % 3) for (let k = 0; k < 6; k++) { const a = k * 1.047, l = mesh(cone(0.5, 3, 4), k % 2 ? LEAF : LEAF2, Math.cos(a) * 1.2, 4.6, Math.sin(a) * 1.2, t); l.rotation.set(Math.sin(a) * 1.9, 0, -Math.cos(a) * 1.9); l.scale.z = 0.4; } else for (let k = 0; k < 3; k++) mesh(cone(1.9 - k * 0.45, 2.3, 7), k % 2 ? LEAF2 : LEAF, 0, 3.6 + k * 1.4, 0, t); far(t); }
  const necks = [['#7C8FA8', 9, -40, -0.35], ['#A08A6A', -14, -58, 0.3], ['#8C9A6B', 24, -78, 2.8]].map(([c, x, z, r]) => ({m: longneck(v, c as string), x: x as number, z: z as number, r: r as number}));
  const birds = [0, 1, 2].map((i) => flyer(scene, ['#8A5A6A', '#6A7A9A', '#A07848'][i]));
  const burrow = new THREE.Group(); v.add(burrow); burrow.position.set(0, 0, 8); for (let i = 0; i < 9; i++) mesh(new THREE.IcosahedronGeometry(0.34 + 0.12 * rnd(i), 1), i % 2 ? ROCK : mat('#76614A', {flatShading: true}), (rnd(i + 3) - 0.5) * 0.75, 0.15 + 0.1 * i, (rnd(i + 8) - 0.5) * 0.4, burrow); const hole = mesh(ball(0.23), BLACK, 0, 1.0, 0.24, burrow); hole.scale.z = 0.6;
  const mouse = critter(burrow), jumbo = elephant(v);
  // Asteroide: roca, bola de fuego y estela
  const rock = new THREE.Group(); scene.add(rock); mesh(new THREE.IcosahedronGeometry(1, 1), mat('#5A4636', {flatShading: true, fog: false, emissive: '#FF5A1A', emissiveIntensity: 0.55}), 0, 0, 0, rock); mesh(ball(1.32), basic('#FFB347', {opacity: 0.5}), 0, 0, 0, rock); for (let i = 0; i < 9; i++) mesh(ball(1.15 - i * 0.1), basic(i < 3 ? '#FFD27A' : i < 6 ? '#FF9440' : '#FF6A3A', {opacity: 0.55 - i * 0.05}), -1.2 - i * 1.15, 0, 0, rock); far(rock);
  const glow = mesh(ball(1), basic('#FFE2A0', {opacity: 0.9}), 60, -4, -300, scene); far(glow); const ring = mesh(new THREE.TorusGeometry(1, 0.06, 8, 50), basic('#FFF1C9', {opacity: 0.6}), 60, 0, -300, scene); far(ring);
  const air = new THREE.Group(); scene.add(air); const ash = Array.from({length: 130}, (_, i) => mesh(new THREE.TetrahedronGeometry(0.016 + 0.022 * rnd(i)), basic(i % 5 ? '#B9AFA8' : '#FF9A50', {opacity: 0.85}), 0, -9, 0, air)); ash.forEach(far);
  const sg = new THREE.BufferGeometry(), sp: number[] = []; for (let i = 0; i < 420; i++) { const a = (rnd(i) - 0.5) * 2.4, e = 0.06 + rnd(i + 900); sp.push(480 * Math.cos(e) * Math.sin(a), 480 * Math.sin(e), -480 * Math.cos(e) * Math.cos(a)); } sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); const starMat = new THREE.PointsMaterial({color: '#fff', size: 3.4, sizeAttenuation: false, fog: false, transparent: true}); scene.add(new THREE.Points(sg, starMat));
  // Hoguera, antorcha y maza
  const fire = new THREE.Group(); v.add(fire); fire.position.set(0, 0, 7); mesh(cyl(0.42, 0.55, 0.75, 9), ROCK, 0, 0.35, 0, fire); for (let i = 0; i < 6; i++) { const l = mesh(cyl(0.05, 0.05, 0.72, 7), TRUNK, 0.13 * Math.cos(i), 0.86, 0.13 * Math.sin(i), fire); l.rotation.set(0.95 * Math.sin(i * 1.05), 0, 0.95 * Math.cos(i * 1.05)); }
  const flames = Array.from({length: 7}, (_, i) => { const f = mesh(cone(0.17 - i * 0.012, 0.62, 8), basic(i % 3 ? '#FF9A2E' : '#FFE27A', {opacity: 0.9}), 0.17 * Math.cos(i * 2.4) * (i ? 1 : 0), 1.15, 0.12 * Math.sin(i * 2.4), fire); f.castShadow = false; return f; });
  const club = new THREE.Group(); scene.add(club); mesh(cyl(0.03, 0.045, 0.85), TRUNK, 0, 0.15, 0, club); mesh(new THREE.IcosahedronGeometry(0.17, 0), mat('#9A9CA6', {flatShading: true}), 0, 0.56, 0, club); mesh(new THREE.TorusGeometry(0.06, 0.02, 6, 14), mat('#D9C08A'), 0, 0.44, 0, club).rotation.x = Math.PI / 2;

  // Ciudad: calle con puertas gigantes, también de fondo en el discurso
  const street = (g: THREE.Object3D) => { const walls = ['#E8A25A', '#D86F5A', '#5FA39B', '#E8C86A', '#7C86C2', '#C97FA0'].map((c) => mat(c)), GLASS = mat('#FFF1B8', {emissive: '#FFD873', emissiveIntensity: 0.35}), DOOR = mat('#5A3018'), FRAME = mat('#F6E9CF');
    mesh(box(200, 0.3, 200), mat('#6E6A76'), 0, -0.17, -92, g).castShadow = false; for (const s of [-1, 1]) { mesh(box(3.2, 0.16, 90), mat('#CFC4B4'), s * 6.4, 0, -44, g); for (let i = 0; i < 8; i++) { const hgt = 9 + 11 * rnd(i * 2 + (s > 0 ? 5 : 0)), z = -7 - i * 7.6, b = new THREE.Group(); b.position.set(s * 11, 0, z); g.add(b); mesh(box(6.6, hgt, 7), walls[(i * 2 + (s > 0 ? 1 : 0)) % 6], 0, hgt / 2, 0, b); mesh(box(7, 0.5, 7.4), FRAME, 0, hgt, 0, b);
      for (let k = 0; k < 3; k++) mesh(cone(0.6, 1.4, 4), walls[(i + 3) % 6], 0, hgt + 0.9, -2 + k * 2, b); const x = -s * 3.32; mesh(box(0.2, 5.7, 3), FRAME, x, 2.85, 0.6, b); mesh(box(0.26, 5.3, 2.5), DOOR, x, 2.65, 0.6, b); mesh(ball(0.16), GOLD, x - s * 0.16, 2.6, 1.5, b); for (let y = 7; y < hgt - 1; y += 2.2) for (const q of [-2, 0.2, 2.4]) mesh(box(0.14, 1.3, 1.3), GLASS, x, y, q, b); } }
    for (let i = 0; i < 12; i++) mesh(box(0.4, 0.02, 2.4), mat('#F2E6C2'), 0, 0, -4 - i * 6, g); for (let i = 0; i < 13; i++) { const hgt = 18 + 34 * rnd(i + 11), o = mesh(box(9, hgt, 9), mat(['#8C93C8', '#A3A0D0', '#7C8BBE'][i % 3]), (i - 6) * 11, hgt / 2, -92 - 14 * rnd(i), g); mesh(cone(4, 9, 4), mat('#6B74AE'), 0, hgt / 2 + 4.4, 0, o); } far(g); };
  street(sets.city); mesh(box(7, 0.16, 6), mat('#CFC4B4'), 0, -0.08, 0.4, sets.city);
  const door = new THREE.Group(); sets.city.add(door); door.position.set(1.7, 0, -4.4); door.rotation.y = -0.32; mesh(box(3, 6.6, 0.5), mat('#E8C86A'), 0, 3.3, -0.3, door); mesh(box(2.5, 6, 0.2), mat('#F6E9CF'), 0, 3, 0, door); mesh(box(2.1, 5.6, 0.16), mat('#6B3A20'), 0, 2.8, 0.08, door); mesh(box(0.05, 5.6, 0.2), BLACK, 0, 2.8, 0.1, door); for (const s of [-1, 1]) { mesh(ball(0.11), GOLD, s * 0.22, 2.5, 0.26, door); for (const y of [1.3, 4.2]) mesh(box(0.72, 1.7, 0.08), mat('#8A5228'), s * 0.55, y, 0.16, door); }
  const car = new THREE.Group(); sets.city.add(car); mesh(box(1.7, 0.6, 3), mat('#3FA7C9'), 0, 0.65, 0, car); mesh(box(1.8, 0.2, 3.2), mat('#F6E9CF'), 0, 0.42, 0, car); for (const x of [-0.85, 0.85]) for (const z of [-1, 1]) mesh(cyl(0.34, 0.34, 0.22), BLACK, x, 0.34, z, car).rotation.z = Math.PI / 2; for (const x of [-0.55, 0.55]) mesh(ball(0.15), mat('#FFF1B8', {emissive: '#FFE08A', emissiveIntensity: 0.8}), x, 0.7, 1.52, car); far(car);

  // Discurso: atril, banderas y multitud
  const r = sets.rule; street(r); const dais = new THREE.Group(); r.add(dais); dais.position.y = 0.9; mesh(box(60, 0.3, 14), mat('#6E6A76'), 0, -1.07, 3, dais); mesh(box(7, 0.95, 4.4), mat('#8F1D2C'), 0, -0.48, 0.9, dais); mesh(box(7.2, 0.08, 4.5), GOLD, 0, -0.03, 0.9, dais); mesh(box(26, 16, 0.4), mat('#C9B79A'), 0, 6, 4.4, dais); for (const x of [-5, -2.9, 2.9, 5]) mesh(cyl(0.42, 0.48, 12), mat('#EFE3CB'), x, 5, 3.7, dais); mesh(box(1.25, 0.12, 0.6), GOLD, 0.12, 1.2, -0.85, dais); mesh(box(1.05, 1.2, 0.45), mat('#6B3A20'), 0.12, 0.6, -0.85, dais); for (const x of [0.4, 0.62]) { mesh(cyl(0.012, 0.012, 0.34), BLACK, x, 1.4, -0.85, dais).rotation.z = -0.25; mesh(ball(0.05), BLACK, x + 0.05, 1.57, -0.85, dais); }
  const FLAG = canvasTex(256, 180, (c) => { c.fillStyle = '#2F7D4F'; c.fillRect(0, 0, 256, 180); c.fillStyle = '#F4C95D'; c.beginPath(); c.arc(128, 92, 66, 0, 7); c.fill(); footprint(c, 128, 108, 0.85, '#1D3B2A'); });
  const flags = [-3.4, 2.3, 4.4].map((x, i) => { const z = i === 0 ? -5 : i === 1 ? -4.4 : -8; mesh(cyl(0.05, 0.05, 7.4), GOLD, x, 1.7, z, r).visible = false; const f = mesh(new THREE.PlaneGeometry(2.3, 1.6, 12, 4), FLAG, x + 1.2, 4.4, z, r); f.castShadow = false; if (i) f.position.set(i === 1 ? -4.2 : 4.2, 4.6, 3), f.rotation.y = Math.PI; else f.position.set(0, 4.9, 3.9), f.rotation.y = Math.PI, f.scale.setScalar(1.7); return f; });
  // Museo: sala, vitrina y esqueleto
  const m = sets.museum, STONE = mat('#E9DDC4'); mesh(box(16, 0.3, 14), mat('#9C6A44'), 0, -0.15, -4, m); for (let i = 0; i < 8; i++) for (let k = 0; k < 7; k++) if ((i + k) % 2) mesh(box(1.8, 0.012, 1.8), mat('#B98052'), -7 + i * 1.9, 0.004, -9 + k * 1.9, m); mesh(box(18, 12, 0.4), mat('#7A3446'), 0, 6, -8, m); mesh(box(18, 0.9, 0.5), STONE, 0, 0.45, -7.8, m); mesh(box(18, 0.4, 0.6), STONE, 0, 9, -7.8, m); for (const x of [-4.4, 4.6]) { mesh(cyl(0.55, 0.62, 10), STONE, x, 5, -6.9, m); mesh(box(1.6, 0.5, 1.6), STONE, x, 0.3, -6.9, m); } mesh(box(0.4, 12, 14), mat('#6B2D3E'), -8, 6, -4, m);
  const PIC = canvasTex(300, 220, (c) => { const g = c.createLinearGradient(0, 0, 0, 220); g.addColorStop(0, '#2B3A78'); g.addColorStop(1, '#F29A5A'); c.fillStyle = g; c.fillRect(0, 0, 300, 220); c.fillStyle = '#FFE9A8'; c.beginPath(); c.arc(215, 62, 17, 0, 7); c.fill(); c.strokeStyle = '#FFD27A'; c.lineWidth = 9; c.beginPath(); c.moveTo(200, 55); c.lineTo(70, 18); c.stroke(); c.fillStyle = '#3F6B3A'; c.fillRect(0, 170, 300, 50); footprint(c, 90, 150, 0.6, '#23402A'); }); mesh(box(3.4, 2.6, 0.12), GOLD, 0.1, 4.55, -7.7, m); mesh(new THREE.PlaneGeometry(3, 2.2), PIC, 0.1, 4.55, -7.62, m);
  const stand = new THREE.Group(); m.add(stand); stand.position.set(0.72, 0, -1.75); mesh(box(1.05, 1, 0.8), STONE, 0, 0.5, 0, stand); mesh(box(1.15, 0.08, 0.9), GOLD, 0, 1.02, 0, stand); const SIGN = canvasTex(320, 90, (c) => { c.fillStyle = '#10131F'; c.fillRect(0, 0, 320, 90); c.fillStyle = '#FFD23F'; c.font = '900 50px MontserratLocal, sans-serif'; c.textAlign = 'center'; c.fillText('MAMÍFERO', 160, 63); }); mesh(new THREE.PlaneGeometry(0.92, 0.26), SIGN, 0, 2.1, 0.3, stand).name = 'cartel';
  const vit = mesh(box(1, 0.86, 0.75), new THREE.MeshStandardMaterial({color: '#CFF2FF', transparent: true, opacity: 0.17, roughness: 0.1}), 0, 1.49, 0, stand); vit.castShadow = false; for (const x of [-0.5, 0.5]) for (const z of [-0.375, 0.375]) mesh(box(0.022, 0.86, 0.022), GOLD, x, 1.49, z, stand); mesh(box(1.04, 0.03, 0.79), GOLD, 0, 1.93, 0, stand);
  const sk = new THREE.Group(); stand.add(sk); sk.position.y = 1.32; const bone = (a: THREE.Vector3, b: THREE.Vector3, d = 0.012) => { const o = mesh(cyl(d, d, 1, 8), BONE, 0, 0, 0, sk); span(o, a, b); };
  const skull = mesh(ball(0.085), BONE, -0.25, 0.19, 0.02, sk); skull.scale.set(1.15, 0.9, 0.85); mesh(cone(0.05, 0.13), BONE, -0.36, 0.17, 0.02, sk).rotation.z = Math.PI / 2; for (const z of [-0.045, 0.07]) mesh(ball(0.024), BLACK, -0.27, 0.205, z + 0.015, sk); for (let i = 0; i < 9; i++) mesh(ball(0.02), BONE, -0.16 + i * 0.042, 0.13 + 0.035 * Math.sin(i * 0.4), 0, sk); for (let i = 0; i < 5; i++) { const o = mesh(new THREE.TorusGeometry(0.055, 0.007, 6, 18), BONE, -0.11 + i * 0.045, 0.09, 0, sk); o.rotation.y = Math.PI / 2; }
  for (const z of [-0.05, 0.05]) { bone(V(-0.13, 0.12, z), V(-0.17, 0.02, z)); bone(V(-0.17, 0.02, z), V(-0.14, -0.23, z), 0.009); bone(V(0.17, 0.13, z), V(0.11, 0, z)); bone(V(0.11, 0, z), V(0.17, -0.23, z), 0.009); } for (let i = 0; i < 9; i++) mesh(ball(0.013 - i * 0.0008), BONE, 0.22 + i * 0.026, 0.13 + 0.05 * Math.sin(i * 0.55), 0, sk);
  const spot = new THREE.SpotLight('#FFF1CF', 0, 12, 0.42, 0.6, 1.2); spot.position.set(1.2, 5.6, 0.6); spot.target = stand; scene.add(spot);

  const hero = dino(scene, '#4F9A4B', '#D9D98A', '#2E6B45'), mates = [dino(scene, '#C9723F', '#F0CF9A', '#8A3F2A', 0.92), dino(scene, '#5A7FB8', '#C9DCEB', '#34507F', 0.96), dino(scene, '#A86BB0', '#EBCFE8', '#6B3F78', 0.88), dino(scene, '#D9A93A', '#F7E6AE', '#9A6A1C', 0.95), dino(scene, '#5FAE9A', '#D8EFDC', '#2F6F62', 0.9), dino(scene, '#B8584F', '#F2C6AE', '#77302C', 0.93)];
  const puffs = Array.from({length: 24}, (_, i) => mesh(i % 4 ? ball(0.08 + 0.09 * rnd(i)) : cyl(0.03, 0.03, 0.34), i % 4 ? mat('#E9DCC2', {transparent: true, opacity: 0.9}) : BONE, 0, -9, 0, scene)); const hide = {x: 0, y: -40, z: 30, t: 0, head: 0};

  return (real: number, q: Q) => {
    const back = real >= q.rewind && real < q.take2, t = back ? track(real, [[q.rewind, q.rewind], [q.take2, q.fall]]) : real, first = real < q.take2;
    const at = real >= q.museum ? 'museum' : real >= q.rule ? 'rule' : real >= q.city ? 'city' : 'valley'; for (const k of Object.keys(sets) as (keyof typeof sets)[]) sets[k].visible = k === at;
    const hit = first ? t - q.hit : -1, dark = first ? ease((t - q.hit - 1.2) / 1.4) : 0, blaze = first && hit > 0 ? ease(hit / 0.25) * (1 - dark) : 0, camp = at === 'valley' && real >= q.tool, night = camp ? 1 : 0;
    // luz y cielo de cada momento
    const low = at === 'museum' ? col('#3A2430', '#3A2430', 0) : night ? col('#3A3568', '#3A3568', 0) : col('#CDEBDD', '#FF9A4A', blaze).lerp(new THREE.Color('#4A332F'), dark), top = night ? col('#0C1030', '#0C1030', 0) : col('#4FA8D8', '#D9542E', blaze).lerp(new THREE.Color('#1A1418'), dark);
    if (at === 'city') st.sky(col('#FFE3B0', '#fff', 0), col('#58A9DC', '#fff', 0)); else if (at === 'rule') st.sky(col('#FFC79A', '#fff', 0), col('#7A77C9', '#fff', 0)); else st.sky(low, top);
    st.hemi.intensity = at === 'museum' ? 1.15 : 1.3 - 0.85 * dark - 0.35 * night; st.key.intensity = at === 'museum' ? 1.3 : 2.6 - 2.1 * dark - 1.5 * night; st.key.color = col('#FFE8C0', '#FF7A3A', Math.max(blaze, 0.6 * dark)).lerp(new THREE.Color('#8FA8FF'), night); starMat.opacity = night; spot.intensity = at === 'museum' ? 60 : 0;
    const lit = camp ? ease((real - q.fire) / 0.35) : 0; lamp.intensity = lit * (9 + 1.6 * Math.sin(t * 17) + Math.sin(t * 29)); fire.visible = camp; flames.forEach((f, i) => { f.scale.set(lit, lit * (0.85 + 0.35 * Math.sin(t * 11 + i * 1.9)), lit); f.visible = lit > 0; });

    // asteroide: en el plano de frente cruza por detrás de ellos
    const S = shotAt(first ? t : real, q), n = S.name, u = clamp(((first ? t : real) - S.from) / (S.to - S.from)), rear = n === 'munch';
    const fly = first ? clamp((t - q.fall) / (q.hit - q.fall)) : clamp((real - q.flyby) / 4); rock.visible = first ? t >= q.fall && t < q.hit : real >= q.flyby && real < q.flyby + 4;
    if (first) { const f = fly ** 1.5; rock.position.set(-105 + 165 * f, 188 - 190 * f, -300); rock.scale.setScalar(5 + 7 * f); rock.rotation.set(0, 0, -0.86); if (n === 'worm') { rock.position.set(-45 + 125 * u, 185 - 135 * u, -300); rock.scale.setScalar(8 + 4 * u); rock.rotation.z = -0.82; } } else { const y = (rear ? 72 : 78) + 22 * Math.sin(Math.PI * fly); rock.position.set((rear ? 190 : -130) + (rear ? -290 : 230) * fly, y, rear ? 300 : -300); rock.scale.setScalar(rear ? 6 : 7); rock.rotation.set(0, rear ? Math.PI : 0, 0.3 - 0.45 * fly); }
    glow.visible = ring.visible = first && hit > 0 && dark < 1; if (hit > 0) { glow.scale.setScalar(70 * ease(hit / 0.9)); (glow.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - dark); ring.scale.setScalar(20 + 190 * hit); ring.rotation.x = Math.PI / 2 - 0.12; (ring.material as THREE.MeshBasicMaterial).opacity = 0.7 * clamp(1 - hit / 2.2); }
    if (at === 'valley') {
      smoke.forEach((o, i) => { const f = (i / 7 + t * 0.03) % 1; o.position.set(-52 + 26 * f + 2 * Math.sin(i), 33 + 40 * f, -215); o.scale.setScalar(0.6 + 1.2 * f); });
      necks.forEach((k, i) => { const g = k.m(t, i * 2, first ? 0.25 + 0.2 * Math.sin(t * 0.5 + i) - 0.3 * blaze : 0.62 + 0.3 * Math.sin(t * 0.6 + i * 2)); g.position.set(k.x + Math.sin(t * 0.15 + i) * 1.4, -8, k.z); g.rotation.y = k.r; g.visible = !(first && dark > 0.35 + i * 0.2) && !camp; });
    }
    birds.forEach((b, i) => { const g = b(t + i); g.visible = at !== 'museum' && n !== 'hook' && !camp && !(first && hit > 1); const f = ((t * 0.045 + i * 0.36) % 1) * 2 - 1; g.position.set(f * 34, (at === 'valley' ? 9 : 15) + 3 * i + Math.sin(t + i), -36 - 9 * i); g.rotation.y = 0.15; g.scale.setScalar(1.25); });

    // reparto: cada plano coloca a los suyos; el resto espera fuera de cámara
    const cast = [hero, ...mates], put = (i: number, p: Partial<DinoPose>) => cast[i]({x: 0, z: 0, t, head: 0, seed: i * 1.7, ...p}), chew = (i: number) => 0.32 * Math.abs(Math.sin(t * 7 + i)); cast.forEach((mv) => mv(hide));
    const raise = (i: number, k = 1): [THREE.Vector3, THREE.Vector3] => [V(-0.5, 1.4 + 0.35 * k + 0.1 * Math.sin(t * 9 + i), -0.35), V(0.5, 1.4 + 0.35 * k + 0.1 * Math.cos(t * 9 + i), -0.35)];
    club.visible = false; burrow.visible = n === 'burrow'; const el = jumbo(t, n === 'loom' ? ease((real - q.bite + 0.75) / 0.3) : 0), gone = real - q.bite; el.visible = false;
    if (n === 'hook') put(0, {turn: Math.PI + 0.55, nod: -0.06 + 0.06 * Math.sin(t), brow: 0.25, mouth: 0.12 + 0.1 * Math.sin(t * 2), yaw: 0.2 * Math.sin(t * 0.9)});
    if (n === 'worm') { put(0, {x: -0.75, z: 0.1, turn: -0.35, nod: 0.45, mouth: 0.35 * u, brow: 0.5 * u}); put(2, {x: 1.5, z: -0.9, turn: 0.25, nod: 0.4, brow: 0.5 * u}); }
    if (n === 'impact') { put(0, {x: -0.8, turn: -0.25, brow: 1}); put(1, {x: 0.7, z: 0.3, turn: 0.1, brow: 1}); }
    if (n === 'fright') put(0, {turn: Math.PI * 0 + 0.12, brow: 1, mouth: 0.75 + 0.1 * Math.sin(t * 20), hands: [V(-0.3, 1.45, -0.55), V(0.3, 1.45, -0.55)]});
    if (n === 'dust') { put(0, {x: 0.3 - 0.9 * u, z: 0, turn: 1.25, walk: 0.5, nod: -0.25, brow: 0.5}); put(3, {x: 2 - 0.9 * u, z: -1, turn: 1.3, walk: 0.5, nod: -0.3, brow: 0.5}); }
    if (n === 'loss') [[-1.2, 6.1, 2.6], [1.35, 6.9, -Math.PI / 2], [-1.5, 9.7, Math.PI / 2], [1.2, 9.9, Math.PI / 2 - 0.4]].forEach(([x, z, turn], i) => put(i, {x, z, turn, brow: 0.3, lie: i ? ease((t - S.from - 0.35 - i * 0.45) / 0.45) : 0, nod: -0.2}));
    if (n === 'flyby') { put(0, {x: -1.3, z: 0.6, turn: -1.25, nod: -0.35 + 0.1 * Math.sin(t * 4), mouth: chew(0)}); put(2, {x: 1.5, z: 0, turn: 1.2, nod: -0.3 + 0.1 * Math.sin(t * 3.4), mouth: chew(2)}); }
    if (n === 'munch') { put(0, {x: 0.75, z: 0, turn: -0.2, mouth: chew(0), nod: -0.05, brow: -0.6}); put(2, {x: -0.7, z: 0.9, turn: 0.25, mouth: chew(2), nod: -0.05, brow: -0.6}); }
    if (n === 'evolve') for (let i = 0; i < 5; i++) put(i ? i : 5, {x: -3.9 + i * 1.8 + u * 0.7, z: 0, turn: -Math.PI / 2 - 0.18, walk: 1, size: 0.55 + 0.17 * i, nod: -0.3 + 0.08 * i, wear: i === 4 ? ['glasses'] : []});
    if (n === 'burrow') { const peek = pulse(real, q.burrow + 0.35, q.elephant - 0.35, 0.3) * (1 - 0.85 * pulse(real, q.burrow + 1.35, q.burrow + 1.95, 0.12)); mouse.position.set(0.01 * Math.sin(t * 20), 1, 0.05 + 0.32 * peek); put(0, {x: -2.6 + 4.6 * u, z: 4.6, turn: -Math.PI / 2, walk: 1, size: 2.3, nod: -0.2}); }
    if (n === 'loom') { const come = ease(real - q.elephant), up = ease((real - q.elephant - 0.55) / 0.9), b = pulse(real, q.bite - 0.3, q.bite + 0.6, 0.16); el.visible = gone < 0.05; el.position.set(0.1, 0.05 * Math.abs(Math.sin(come * 14)), 6.9 + 0.7 * come); el.rotation.y = 0.12; put(0, {x: 0, y: -4.4 * (1 - up), z: 5.3 + 1.1 * b, turn: Math.PI, size: 2.1, nod: -0.25 - 0.5 * b, mouth: Math.max(0.3, b), brow: 0.2}); }
    if (n === 'gulp') put(0, {turn: Math.PI + 0.35, z: 6, mouth: 0.4 * Math.abs(Math.sin(t * 9)), brow: -1, nod: 0.08});
    puffs.forEach((o, i) => { o.visible = gone > 0 && gone < 1.2 && n === 'loom'; const a = i * 2.4, k = Math.sqrt(Math.max(0, gone)) * (0.7 + 1.2 * rnd(i)); o.position.set(0.1 + Math.cos(a) * k, 1.15 + Math.sin(a) * k * 0.9 - 0.7 * gone * gone * (i % 4 ? 0 : 1), 7.6 + 0.5 * rnd(i + 3)); o.rotation.set(gone * 6 + i, 0, gone * 8 + i); o.scale.setScalar(1.6 * clamp(1.25 - gone)); });
    if (camp) {
      const w = 0.5 + 0.5 * Math.sin((real - q.tool) * 7.2), blow = lit > 0 ? 0.75 : w; // el garrote golpea la piedra hasta que salta la chispa
      [[-1.55, 7.1], [1.5, 6.4], [0.5, 5.35], [-0.9, 5.6], [0.9, 8.75], [-0.9, 8.6]].forEach(([x, z], i) => { if (n === 'tool' && i > 3) return; put(i, {x, z, turn: Math.atan2(x, z - 7), nod: -0.12, brow: lit ? 0.7 : 0.2, mouth: lit ? 0.5 : 0.1, hands: i ? raise(i, lit - 0.6) : [V(-0.27, 1.12, -0.6), V(0.42, 1.2 + 0.4 * blow, -0.62)]}); });
      club.visible = true; club.position.copy(hero.root.localToWorld(V(0.42, 1.2 + 0.4 * blow, -0.68))); club.rotation.set(-1.35 + 1.1 * blow, hero.root.rotation.y, 0, 'YXZ');
    }
    door.visible = n === 'door'; if (at === 'city') { const c = real - q.city; car.position.set(-2.4, 0, -20 + c * 5); put(2, {x: -2.4, y: 0.05, z: -20 + c * 5, turn: Math.PI, wear: ['glasses']});
      put(0, n === 'door' ? {x: 2.55 - 0.75 * u, z: -1.9 - 0.8 * u, turn: 0.35, walk: 0.8, nod: 0.3, wear: ['hat', 'tie']} : {x: 1.4, z: -8 - c, walk: 1, wear: ['hat', 'tie']});
      if (n === 'drone') [[-0.8, -12, 1], [2.6, -17, 0], [0.4, -24, 1], [-1, -31, 0]].forEach(([x, z, s], i) => put(i + (i ? 2 : 1), {x, z: z + (s ? c : -c), turn: s ? Math.PI : 0, walk: 1, wear: i % 2 ? ['tie'] : ['hat', 'tie']})); }
    if (at === 'rule') { const a = 0.16 * Math.sin(t * 5); put(0, {x: 0.12, y: 0.9, z: 0, mouth: 0.6 * Math.abs(Math.sin(t * 9) * Math.sin(t * 3.1)) + 0.1, yaw: 0.35 * Math.sin(t * 1.3), hands: [V(-0.74, 1.55 + a, -0.3), V(0.74, 1.55 - a, -0.3)], wear: ['sash']}); [[-2.1, -3.9], [-0.65, -4.4], [0.95, -4.2], [2.4, -3.8], [-1.4, -6], [1.7, -6.1]].forEach(([x, z], i) => put(i + 1, {x, y: 0.12 * Math.abs(Math.sin(t * 7 + i * 1.7)), z, turn: -x * 0.12, hands: raise(i), mouth: 0.5})); }
    if (at === 'museum') { stand.getObjectByName('cartel')!.visible = n !== 'glass'; const ask = n === 'ask'; put(0, {x: ask ? -0.35 : 0.05, z: -3.05, turn: Math.PI + (ask ? 0.12 : 0.35), nod: ask ? 0.02 : -0.22, mouth: ask ? 0.3 * Math.abs(Math.sin(t * 8)) * pulse(real, q.ask, q.ask + 2.4) : 0.1, brow: ask ? 0.25 : 0.4, wear: ['glasses', 'tie']}); put(2, {x: 1.75, z: -3.3, turn: Math.PI - 0.5, nod: -0.2, brow: 0.5, wear: ['hat']}); if (!ask) put(4, {x: 0.95, z: -4.3, turn: Math.PI, nod: -0.1, brow: 0.3}); if (n === 'room') { put(1, {x: -1.4, z: -1.6, turn: -1.4, nod: -0.2, wear: ['tie']}); put(3, {x: 3.1, z: -1.2, turn: 1.6, nod: -0.2}); } }
    flags.forEach((f, i) => { const p = f.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, 0.16 * (p.getX(k) + 1.15) * Math.sin(p.getX(k) * 2.6 - t * 6 + i)); p.needsUpdate = true; f.geometry.computeVertexNormals(); });
    sk.rotation.y = 0.35 * Math.sin(t * 0.8);
    // cámara: cada plano va de un encuadre a otro muy despacio
    const eye = S.eye[0].clone().lerp(S.eye[1], u), look = S.look[0].clone().lerp(S.look[1], u); if (n === 'tool') eye.set(5.2 * Math.sin(0.35 + 0.5 * u), 1.5, 7 + 5.2 * Math.cos(0.35 + 0.5 * u));
    air.position.copy(eye); air.lookAt(look); air.rotateY(Math.PI); ash.forEach((o, i) => { o.visible = dark > 0.05; const f = (rnd(i + 5) + t * (0.05 + 0.05 * rnd(i + 31))) % 1; o.position.set(-2 + 4 * rnd(i) + 0.2 * Math.sin(t + i), 2.6 - 5.2 * f, -1.6 - 3.4 * rnd(i + 70)); o.rotation.set(t + i, t * 1.3, i); });
    if (n === 'loss') { st.hemi.intensity = 0.95; st.key.intensity = 1.1; }
    st.view(real, eye, look, S.fov, S.sun ?? V(4, 7, 5), first && hit > 0 ? clamp(1 - hit / 2.2) : n === 'loom' ? 0.5 * pulse(real, q.bite - 0.05, q.bite + 0.35, 0.1) : 0);
  };
}
