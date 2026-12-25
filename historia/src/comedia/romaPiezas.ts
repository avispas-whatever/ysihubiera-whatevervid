import * as THREE from 'three';
import land from './land.json';
import {puppet, type Look} from './puppet';
import {V, basic} from './stage';
import {ball, box, cyl, mat, mesh, rnd} from './world';
// Piezas del Imperio romano: personas, juguete de vapor, elefante de hierro, tren, Coliseo, cuadriga, águila y globo terráqueo.
export const cone = (r: number, h: number, n = 14) => new THREE.ConeGeometry(r, h, n);
export const GOLD = mat('#E8AE3C', {metalness: 0.55, roughness: 0.32}), MARBLE = mat('#EFE6D2', {roughness: 0.6}), STONE = mat('#D8C39A'), IRON = mat('#5B6373', {metalness: 0.5, roughness: 0.42}), DARK = mat('#2A2430'), RED = mat('#B3262B', {roughness: 0.85}), BRONZE = mat('#B8763A', {metalness: 0.55, roughness: 0.36}), WOOD = mat('#6B4324'), GLOW = mat('#FFB347', {emissive: '#FF7A1A', emissiveIntensity: 1.5});
export const calm = (g: THREE.Object3D) => g.traverse((o) => { o.castShadow = o.receiveShadow = false; });
export const canvasTex = (w: number, h: number, paint: (c: CanvasRenderingContext2D) => void, glow = false) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d')!); const x = new THREE.CanvasTexture(cv); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8;
  return new THREE.MeshStandardMaterial({map: x, roughness: 0.9, side: THREE.DoubleSide, ...(glow ? {emissive: '#ffffff', emissiveMap: x, emissiveIntensity: 0.9} : {})});
};
export const sign = (p: THREE.Object3D, text: string, w: number, h: number, x: number, y: number, z: number, bg = '#7E1B22', fg = '#FFD97A', glow = false) => mesh(new THREE.PlaneGeometry(w, h), canvasTex(Math.round(512), Math.round(512 * h / w), (c) => {
  const H = 512 * h / w; c.fillStyle = bg; c.fillRect(0, 0, 512, H); c.strokeStyle = fg; c.lineWidth = 8; c.strokeRect(9, 9, 494, H - 18); c.fillStyle = fg; let s = H * 0.62; c.font = `900 ${s}px MontserratLocal, sans-serif`; s *= Math.min(1, 440 / c.measureText(text).width); c.font = `900 ${s}px MontserratLocal, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 256, H / 2 + s * 0.05);
}, glow), x, y, z, p);
// Muchas copias de una misma forma: [x, y, z, escala x, y, z, giro y]
export function many(p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, list: number[][], colors?: string[]) {
  const o = new THREE.InstancedMesh(g, m, list.length), d = new THREE.Object3D(); list.forEach(([x, y, z, a = 1, b = a, c = a, r = 0], i) => { d.position.set(x, y, z); d.scale.set(a, b, c); d.rotation.set(0, r, 0); d.updateMatrix(); o.setMatrixAt(i, d.matrix); if (colors) o.setColorAt(i, new THREE.Color(colors[i % colors.length])); }); p.add(o); return o;
}
// Vapor: bolitas que suben y crecen desde un punto
export function steam(p: THREE.Object3D, n: number, size: number, color = '#F4F1EC') {
  const M = Array.from({length: n}, (_, i) => mesh(new THREE.IcosahedronGeometry(size, 1), new THREE.MeshStandardMaterial({color, transparent: true, opacity: 0.8, flatShading: true, depthWrite: false}), 0, 0, 0, p)); M.forEach(calm);
  return (t: number, from: THREE.Vector3, drift: THREE.Vector3, speed = 0.6, amount = 1) => M.forEach((o, i) => { const f = (t * speed + i / n) % 1; o.visible = amount > 0.02; o.position.copy(from).addScaledVector(drift, f).add(V(0.35 * size * Math.sin(i * 5 + t), 0, 0.35 * size * Math.cos(i * 3))); o.scale.setScalar((0.35 + 1.9 * f) * amount); (o.material as THREE.MeshStandardMaterial).opacity = 0.8 * (1 - f) * Math.min(1, f * 8); });
}

export type Gear = 'laurel' | 'helmet' | 'plume' | 'toga' | 'pack' | 'bubble' | 'shield' | 'spear' | 'beard' | 'axe';
export type Act = {x?: number; y?: number; z?: number; t: number; turn?: number; size?: number; lean?: number; seed?: number; mouth?: number; brow?: number; nod?: number; yaw?: number; walk?: number; hands?: [THREE.Vector3, THREE.Vector3]; tilt?: number};
export function person(scene: THREE.Object3D, look: Look, gear: Gear[] = []) {
  const g = new THREE.Group(); scene.add(g); const body = puppet(g, look), has = (k: Gear) => gear.includes(k), crown = new THREE.Group(); body.head.add(crown);
  if (look.hat === 'none' && !has('helmet') && !has('plume')) { const H = mat(look.hair, {roughness: 0.95}); mesh(ball(0.235), H, 0, 0.35, 0.02, body.head).scale.set(1, 0.6, 0.98); for (let i = 0; i < 5; i++) mesh(ball(0.062), H, (i - 2) * 0.075, 0.375 - 0.012 * (i - 2) ** 2, -0.185, body.head).scale.set(1, 0.8, 0.8); }
  if (has('laurel')) { crown.position.y = 0.33; for (let i = 0; i < 18; i++) { const a = 0.35 + i * 0.329, l = mesh(ball(0.055), GOLD, Math.sin(a) * 0.245, 0.02 * (i % 2), -Math.cos(a) * 0.235, crown); l.scale.set(0.55, 1.5, 0.35); l.rotation.set(0.5 * Math.cos(a), -a, i % 2 ? 0.7 : -0.5); } mesh(new THREE.TorusGeometry(0.238, 0.02, 8, 32), GOLD, 0, 0, 0, crown).rotation.x = Math.PI / 2; }
  if (has('helmet') || has('plume')) { mesh(new THREE.SphereGeometry(0.285, 28, 14, 0, 7, 0, 1.5), BRONZE, 0, 0.27, 0.02, body.head).scale.y = 1.05; mesh(cyl(0.3, 0.31, 0.05), BRONZE, 0, 0.29, 0.02, body.head); for (const s of [-1, 1]) mesh(box(0.05, 0.24, 0.15), BRONZE, s * 0.235, 0.14, -0.07, body.head); }
  if (has('plume')) for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.26, f = mesh(box(0.07, 0.19, 0.1), RED, 0, 0.27 + Math.cos(a) * 0.37, 0.02 + Math.sin(a) * 0.37, body.head); f.rotation.x = a; }
  if (has('toga')) { const s = mesh(new THREE.TorusGeometry(0.36, 0.085, 10, 40), RED, 0, 1.1, 0, body.torso); s.scale.set(1, 1.25, 1); s.rotation.set(Math.PI / 2 - 0.1, 0.75, 0); }
  if (has('beard')) { const B = mat(look.hair, {roughness: 1}); mesh(ball(0.17), B, 0, -0.1, -0.13, body.head).scale.set(1.05, 1.15, 0.75); }
  if (has('bubble')) { const b = mesh(ball(0.5), new THREE.MeshStandardMaterial({color: '#CFF2FF', transparent: true, opacity: 0.2, roughness: 0.05}), 0, 0.22, 0, body.head); b.castShadow = false; mesh(new THREE.TorusGeometry(0.3, 0.06, 10, 30), GOLD, 0, 1.5, 0, body.torso).rotation.x = Math.PI / 2; }
  const wings: THREE.Group[] = [];
  if (has('pack')) { for (const s of [-1, 1]) { mesh(cyl(0.11, 0.13, 0.6), BRONZE, s * 0.14, 1.15, 0.4, body.torso); mesh(cone(0.12, 0.2), GLOW, s * 0.14, 0.76, 0.4, body.torso).rotation.x = Math.PI; const w = new THREE.Group(); w.position.set(s * 0.2, 1.35, 0.42); body.torso.add(w); w.userData.s = s; wings.push(w); for (let i = 0; i < 6; i++) { const f = mesh(box(1.35 - i * 0.14, 0.17, 0.04), i % 2 ? GOLD : BRONZE, s * (0.68 - i * 0.05), -i * 0.11, 0, w); f.rotation.z = s * (0.35 - i * 0.12); } } }
  if (has('shield')) { const s = new THREE.Group(); g.add(s); s.position.set(-0.52, 1.02, -0.42); const c = mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.05, 20, 1, true, Math.PI - 0.62, 1.24), mat('#B3262B', {side: THREE.DoubleSide}), 0, 0, 0.38, s); c.scale.z = 0.85; mesh(ball(0.09), GOLD, 0, 0, -0.06, s); for (const y of [-0.3, 0.3]) mesh(box(0.42, 0.05, 0.03), GOLD, 0, y, -0.05, s); mesh(box(0.05, 0.72, 0.03), GOLD, 0, 0, -0.05, s); }
  if (has('spear')) { mesh(cyl(0.02, 0.02, 2.5), WOOD, 0.5, 1.35, -0.38, g); mesh(cone(0.06, 0.24, 6), IRON, 0.5, 2.7, -0.38, g); }
  if (has('axe')) { mesh(cyl(0.028, 0.028, 1.5), WOOD, 0.52, 1.15, -0.4, g); const b = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 20, 1, false, 0.75, 1.65), IRON, 0.47, 1.7, -0.4, g); b.rotation.set(Math.PI / 2, 0, 0); mesh(box(0.12, 0.16, 0.08), IRON, 0.52, 1.7, -0.4, g); }
  const rest = (s: number): THREE.Vector3 => gear.includes('shield') || gear.includes('spear') || gear.includes('axe') ? V(s * 0.5, s < 0 ? 1.02 : 1.12, -0.36) : V(s * 0.4, 0.92, -0.2);
  return Object.assign((a: Act) => {
    const seed = a.seed ?? 0, w = a.walk ?? 0; g.visible = true; g.position.set(a.x ?? 0, (a.y ?? 0) + 0.07 * w * Math.abs(Math.sin(a.t * 6 + seed)), a.z ?? 0); g.rotation.set(a.lean ?? 0, a.turn ?? 0, 0.06 * w * Math.sin(a.t * 6 + seed), 'YXZ'); g.scale.setScalar(a.size ?? 1);
    body({x: 0, z: 0, head: 0, t: a.t, seed, mouth: a.mouth ?? 0.05, brow: a.brow ?? 0, nod: a.nod, yaw: a.yaw, blink: true, hands: a.hands ?? [rest(-1), rest(1)]}); crown.rotation.set(0, 0, a.tilt ?? 0); wings.forEach((o) => { o.rotation.y = o.userData.s * (0.25 + 0.4 * Math.sin(a.t * 9 + seed)); });
  }, {g, head: body.head, torso: body.torso, hide: () => { g.visible = false; }});
}

// El juguete de vapor de Herón: caldero, dos tubos y una bola con dos boquillas; con ruedas en lo imaginado
export function aeolipile(p: THREE.Object3D) {
  const g = new THREE.Group(), spin = new THREE.Group(), wheels = new THREE.Group(); p.add(g); mesh(ball(0.3), BRONZE, 0, 0.42, 0, g).scale.y = 0.72; mesh(cyl(0.31, 0.31, 0.04), GOLD, 0, 0.46, 0, g);
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5, l = mesh(cyl(0.025, 0.025, 0.5), IRON, Math.sin(a) * 0.27, 0.2, Math.cos(a) * 0.27, g); l.rotation.set(-0.25 * Math.cos(a), 0, 0.25 * Math.sin(a)); }
  for (const s of [-1, 1]) { mesh(cyl(0.022, 0.022, 0.5), GOLD, s * 0.27, 0.78, 0, g); mesh(cyl(0.022, 0.022, 0.12), GOLD, s * 0.22, 1.02, 0, g).rotation.z = Math.PI / 2; }
  spin.position.y = 1.02; g.add(spin); mesh(ball(0.18), GOLD, 0, 0, 0, spin); for (const s of [-1, 1]) { mesh(cyl(0.024, 0.024, 0.16), BRONZE, 0, s * 0.23, 0, spin); mesh(cyl(0.022, 0.03, 0.12), BRONZE, 0, s * 0.3, s * 0.05, spin).rotation.x = Math.PI / 2; }
  const flames = Array.from({length: 5}, (_, i) => { const f = mesh(cone(0.06, 0.2, 7), basic(i % 2 ? '#FF8A2E' : '#FFD86A', {opacity: 0.95}), 0.1 * Math.cos(i * 1.257), 0.1, 0.1 * Math.sin(i * 1.257), g); calm(f); return f; });
  g.add(wheels); mesh(box(0.72, 0.06, 0.9), WOOD, 0, 0, 0, wheels); const discs = [-0.42, 0.42].flatMap((x) => [-0.3, 0.3].map((z) => { const w = new THREE.Group(); w.position.set(x, -0.06, z); wheels.add(w); mesh(cyl(0.2, 0.2, 0.06), WOOD, 0, 0, 0, w).rotation.z = Math.PI / 2; for (const r of [0, 1.05, 2.1]) mesh(box(0.075, 0.36, 0.04), GOLD, 0, 0, 0, w).rotation.x = r; return w; }));
  const jets = [steam(g, 7, 0.06), steam(g, 7, 0.06)];
  return Object.assign((t: number, rolling = 0) => { spin.rotation.x = t * 11; const c = Math.cos(t * 11), s = Math.sin(t * 11); jets.forEach((j, i) => { const k = i ? 1 : -1; j(t, V(0, 1.02 + k * 0.3 * c, k * 0.3 * s), V(0, k * 0.55 * c + 0.2, k * 0.55 * s), 2.2, 0.9); }); flames.forEach((f, i) => { f.scale.y = 0.8 + 0.4 * Math.sin(t * 13 + i * 2); }); wheels.visible = rolling > 0; discs.forEach((w) => { w.rotation.x = rolling; }); }, {g});
}

export function ironElephant(p: THREE.Object3D) {
  const g = new THREE.Group(), h = new THREE.Group(); p.add(g); mesh(ball(1.25), IRON, 0, 2.35, 0.3, g).scale.set(0.95, 0.92, 1.3); for (const z of [-0.65, 0.3, 1.25]) { const b = mesh(new THREE.TorusGeometry(1.17 - 0.22 * Math.abs(z - 0.3), 0.055, 8, 40), GOLD, 0, 2.35, z, g); b.scale.y = 0.95; }
  mesh(cyl(0.24, 0.3, 0.9), DARK, 0, 3.75, 0.9, g); mesh(new THREE.TorusGeometry(0.26, 0.06, 8, 24), GOLD, 0, 4.2, 0.9, g).rotation.x = Math.PI / 2; mesh(box(1.5, 0.12, 1.3), RED, 0, 3.5, -0.25, g);
  const legs = [[-0.65, -0.75], [0.65, -0.75], [-0.65, 1.35], [0.65, 1.35]].map(([x, z], i) => { const l = new THREE.Group(); l.position.set(x, 1.7, z); g.add(l); mesh(cyl(0.34, 0.3, 0.9), IRON, 0, -0.35, 0, l); mesh(cyl(0.2, 0.2, 0.8), BRONZE, 0, -1, 0, l); mesh(cyl(0.38, 0.42, 0.35), IRON, 0, -1.5, 0, l); l.userData.i = i; return l; });
  h.position.set(0, 2.75, -1.35); g.add(h); mesh(ball(0.78), IRON, 0, 0, 0, h); mesh(box(0.9, 0.14, 0.2), GOLD, 0, 0.5, -0.55, h); for (const s of [-1, 1]) { const e = mesh(cyl(0.72, 0.72, 0.07, 30), BRONZE, s * 0.98, 0.1, 0.2, h); e.rotation.set(Math.PI / 2, 0, s * 0.35); mesh(ball(0.13), GLOW, s * 0.32, 0.18, -0.68, h); const k = mesh(cone(0.11, 1), GOLD, s * 0.42, -0.5, -0.9, h); k.rotation.x = -1.9; }
  const trunk = Array.from({length: 10}, (_, i) => mesh(cyl(0.27 - i * 0.012, 0.27 - i * 0.012, 0.2), i % 2 ? BRONZE : IRON, 0, 0, 0, h)), smoke = steam(g, 10, 0.42, '#6E6872');
  return Object.assign((t: number, march = 1, seed = 0) => { const w = t * 4 + seed; legs.forEach((l) => { const a = Math.sin(w + (l.userData.i % 3 ? Math.PI : 0)); l.rotation.x = 0.28 * a * march; l.position.y = 1.7 + 0.1 * Math.max(0, a) * march; }); h.rotation.x = 0.06 * Math.sin(w); trunk.forEach((o, i) => { const f = i / 9; o.position.set(0.25 * f * Math.sin(t * 2 + seed), -0.1 - 1.5 * f, -0.75 - 0.5 * Math.sin(f * 2.2)); o.rotation.x = 0.5 - 1.1 * f; }); smoke(t + seed, V(0, 4.3, 0.9), V(0.6, 3.4, 1.6), 0.5); }, {g});
}

export function train(p: THREE.Object3D, cars = 4) {
  const g = new THREE.Group(); p.add(g); mesh(cyl(0.72, 0.72, 3), RED, 0.4, 1.35, 0, g).rotation.z = Math.PI / 2; for (const x of [-0.8, 0.2, 1.2]) mesh(cyl(0.75, 0.75, 0.14), GOLD, x, 1.35, 0, g).rotation.z = Math.PI / 2; mesh(cyl(0.6, 0.66, 0.2), GOLD, 1.95, 1.35, 0, g).rotation.z = Math.PI / 2;
  mesh(cyl(0.32, 0.2, 0.9), DARK, 1.35, 2.4, 0, g); mesh(ball(0.3), GOLD, 0.3, 2.1, 0, g); mesh(box(1.5, 2, 1.6), RED, -1.8, 1.75, 0, g); mesh(box(1.8, 0.16, 1.9), GOLD, -1.8, 2.8, 0, g); mesh(box(0.7, 0.6, 1.66), mat('#FFE9A8', {emissive: '#FFD873', emissiveIntensity: 0.6}), -1.8, 2.1, 0, g); eagle(g, 0.55).position.set(1.7, 2.1, 0);
  const wheels: THREE.Mesh[] = [], wheel = (x: number, r: number) => { for (const z of [-0.78, 0.78]) { const w = mesh(cyl(r, r, 0.12), DARK, x, r, z, g); w.rotation.x = Math.PI / 2; mesh(cyl(r * 0.5, r * 0.5, 0.14), GOLD, 0, 0, 0, w); wheels.push(w); } }; for (const x of [-1.8, -0.6, 0.6]) wheel(x, 0.55); wheel(1.6, 0.36);
  for (let k = 0; k < cars; k++) { const x = -5.1 - k * 4.4; mesh(box(4, 0.3, 1.7), MARBLE, x, 0.85, 0, g); mesh(box(3.7, 1.35, 1.2), k % 2 ? RED : mat('#2C5E8F'), x, 1.65, 0, g); for (let i = 0; i < 6; i++) for (const z of [-0.74, 0.74]) mesh(cyl(0.085, 0.1, 1.4, 12), MARBLE, x - 1.75 + i * 0.7, 1.7, z, g); mesh(box(4.1, 0.2, 1.85), MARBLE, x, 2.48, 0, g); const f = mesh(cyl(0.98, 0.98, 4.1, 3), k % 2 ? GOLD : RED, x, 2.85, 0, g); f.rotation.set(0, 0, Math.PI / 2); f.scale.set(0.55, 1, 1); wheel(x - 1.3, 0.36); wheel(x + 1.3, 0.36); }
  const smoke = steam(g, 14, 0.4);
  return Object.assign((t: number, speed = 1) => { wheels.forEach((w) => { w.rotation.z = -t * 9 * speed; w.rotation.x = Math.PI / 2; }); smoke(t, V(1.35, 3, 0), V(-6 * speed, 2.6, 0.4), 0.6); }, {g});
}

export function eagle(p: THREE.Object3D, s = 1) {
  const g = new THREE.Group(); p.add(g); g.scale.setScalar(s); mesh(ball(0.3), GOLD, 0, 0.35, 0, g).scale.set(0.8, 1.3, 0.8); mesh(ball(0.17), GOLD, 0, 0.82, 0, g); mesh(cone(0.07, 0.2), BRONZE, 0.18, 0.82, 0, g).rotation.z = -Math.PI / 2; for (const q of [-1, 1]) for (let i = 0; i < 6; i++) { const f = mesh(box(0.13, 0.95 - i * 0.09, 0.06), i % 2 ? BRONZE : GOLD, 0, 0.62 + 0.13 * (5 - i) * 0.5, q * (0.28 + i * 0.14), g); f.rotation.x = q * (0.55 + i * 0.05); } for (let i = -1; i < 2; i++) mesh(box(0.05, 0.42, 0.13), GOLD, 0, -0.1, i * 0.12, g).rotation.x = -i * 0.25; return g;
}
export function standard(p: THREE.Object3D) {
  const g = new THREE.Group(); p.add(g); mesh(cyl(0.07, 0.07, 5), GOLD, 0, 2.5, 0, g); mesh(cone(0.1, 0.5), IRON, 0, -0.2, 0, g).rotation.x = Math.PI; const e = eagle(g, 1.5); e.position.y = 5.1; e.rotation.y = Math.PI / 2; mesh(box(1.7, 0.1, 0.1), GOLD, 0, 4.6, 0, g); sign(g, 'SPQR', 1.5, 0.85, 0, 4.05, 0.13); for (let i = 0; i < 3; i++) mesh(cyl(0.3, 0.3, 0.07), GOLD, 0, 3.3 - i * 0.62, 0.06, g).rotation.x = Math.PI / 2; return g;
}

// Coliseo de tantos pisos como haga falta
export function colosseum(p: THREE.Object3D, R: number, tiers: number, H: number, n = 30) {
  const g = new THREE.Group(); p.add(g); const W = mat('#E2CB9E', {side: THREE.DoubleSide}), arches: number[][] = [], cols: number[][] = [];
  for (let k = 0; k < tiers; k++) { const r = R * (1 - 0.012 * k); mesh(new THREE.CylinderGeometry(r, r * 1.004, H, 60, 1, true), W, 0, H * (k + 0.5), 0, g); mesh(new THREE.TorusGeometry(r * 1.004, H * 0.05, 6, 60), MARBLE, 0, H * (k + 1), 0, g).rotation.x = Math.PI / 2; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = a + Math.PI / n; arches.push([Math.sin(a) * r, H * (k + 0.42), Math.cos(a) * r, 1, 1, 1, a]); cols.push([Math.sin(b) * r * 1.01, H * (k + 0.5), Math.cos(b) * r * 1.01, 1, 1, 1, b]); } }
  const w = 2 * Math.PI * R / n, s = new THREE.Shape(); s.moveTo(-w * 0.28, -H * 0.34); s.lineTo(w * 0.28, -H * 0.34); s.lineTo(w * 0.28, H * 0.12); s.absarc(0, H * 0.12, w * 0.28, 0, Math.PI, false); s.closePath();
  many(g, new THREE.ExtrudeGeometry(s, {depth: R * 0.012, bevelEnabled: false}), mat('#6B4326', {emissive: '#FF9A3C', emissiveIntensity: 0.18}), arches); many(g, new THREE.CylinderGeometry(w * 0.06, w * 0.07, H * 0.9, 8), MARBLE, cols);
  mesh(new THREE.RingGeometry(R * 0.5, R * 0.86, 60), mat('#CDB586', {side: THREE.DoubleSide}), 0, H * tiers * 0.86, 0, g).rotation.x = -Math.PI / 2; mesh(new THREE.CircleGeometry(R * 0.52, 40), mat('#E6D3A0'), 0, H * 0.3, 0, g).rotation.x = -Math.PI / 2; calm(g); return g;
}

export function quadriga(p: THREE.Object3D, color: string) {
  const g = new THREE.Group(), C = mat(color); p.add(g); const horses = [-1.35, -0.45, 0.45, 1.35].map((x, i) => { const h = new THREE.Group(); h.position.set(x, 0, -2.3); g.add(h); mesh(ball(0.36), i % 2 ? IRON : BRONZE, 0, 1.15, 0, h).scale.set(0.85, 0.95, 1.75); const n = mesh(cyl(0.15, 0.24, 0.85), i % 2 ? IRON : BRONZE, 0, 1.65, -0.62, h); n.rotation.x = -0.55; mesh(ball(0.2), i % 2 ? IRON : BRONZE, 0, 2, -0.95, h).scale.set(0.8, 0.8, 1.6); mesh(ball(0.15), GOLD, 0, 1.96, -1.17, h).scale.set(0.95, 0.85, 1.05); for (const s of [-1, 1]) { mesh(ball(0.075), mat('#FFFFFF', {roughness: 0.4}), s * 0.13, 2.12, -1.08, h); mesh(ball(0.036), DARK, s * 0.145, 2.13, -1.145, h); mesh(ball(0.035), DARK, s * 0.07, 2, -1.3, h); mesh(cone(0.05, 0.16), GOLD, s * 0.09, 2.23, -0.78, h); } for (let k = 0; k < 5; k++) mesh(box(0.07, 0.2, 0.14), C, 0, 2.15 - k * 0.15, -0.68 + k * 0.1, h).rotation.x = -0.6; mesh(box(0.62, 0.1, 0.5), C, 0, 1.48, 0.05, h); const legs = [[-0.18, -0.4], [0.18, -0.4], [-0.18, 0.42], [0.18, 0.42]].map(([a, b]) => { const l = new THREE.Group(); l.position.set(a, 0.95, b); h.add(l); mesh(cyl(0.09, 0.06, 0.9), IRON, 0, -0.45, 0, l); return l; }); return {h, legs}; });
  mesh(box(1.5, 0.12, 1.2), GOLD, 0, 0.62, 0, g); const f = mesh(new THREE.CylinderGeometry(0.78, 0.72, 0.9, 24, 1, true, Math.PI / 2, Math.PI), mat(color, {side: THREE.DoubleSide}), 0, 1.1, 0.1, g); f.scale.z = 0.95; mesh(new THREE.TorusGeometry(0.78, 0.045, 8, 30, Math.PI), GOLD, 0, 1.55, 0.1, g).rotation.set(-Math.PI / 2, 0, 0); mesh(cyl(0.04, 0.04, 2.4), WOOD, 0, 0.75, -1.5, g).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const w = mesh(cyl(0.58, 0.58, 0.1), GOLD, s * 0.88, 0.58, 0.1, g); w.rotation.z = Math.PI / 2; mesh(cyl(0.42, 0.42, 0.12), DARK, 0, 0, 0, w); } const puff = [0, 3].map(() => steam(g, 5, 0.13));
  return Object.assign((t: number, run = 0, seed = 0) => { horses.forEach(({h, legs}, i) => { h.position.y = 0.06 * Math.abs(Math.sin(t * 5 + i * 1.3 + seed)); h.rotation.x = 0.05 * Math.sin(t * 5 + i + seed); legs.forEach((l, k) => { l.rotation.x = (run ? 0.6 : 0.2) * Math.sin(t * (run ? 14 : 6) + k * 1.9 + i + seed) * (run || k === i % 4 ? 1 : 0); }); }); puff.forEach((q, i) => q(t + i * 0.3 + seed, V(i ? 1.35 : -1.35, 1.95, -3.6), V(i ? 0.6 : -0.6, 0.5, -0.8), 1.1)); }, {g});
}

export function globe(p: THREE.Object3D, r: number) {
  const g = new THREE.Group(); p.add(g); const M = canvasTex(2048, 1024, (c) => { c.fillStyle = '#2C7FB0'; c.fillRect(0, 0, 2048, 1024); c.save(); c.translate(1024, 512); c.scale(2048 / 360, 2048 / 360); c.fillStyle = '#7FA650'; c.strokeStyle = '#E8DDB0'; c.lineWidth = 0.35; const path = new Path2D(land.d); c.fill(path); c.stroke(path); c.restore(); }); mesh(new THREE.SphereGeometry(r, 64, 40), M, 0, 0, 0, g); calm(g);
  const at = (lon: number, lat: number, k = 1) => { const a = lon * Math.PI / 180, b = lat * Math.PI / 180; return V(Math.cos(b) * Math.cos(a), Math.sin(b), -Math.cos(b) * Math.sin(a)).multiplyScalar(r * k); };
  return {g, at};
}
export const arc = (p: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, r: number, lift: number, m: THREE.Material, w: number) => { const pts = Array.from({length: 17}, (_, i) => { const f = i / 16; return a.clone().lerp(b, f).normalize().multiplyScalar(r * (1.004 + lift * Math.sin(Math.PI * f))); }); const o = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, w, 6), m, 0, 0, 0, p); calm(o); return o; };
export const crowd = (p: THREE.Object3D, spots: number[][], k = 0) => { const giro = (l: string[]) => l.map((_, i) => l[(i + k) % l.length]), TUNIC = giro(['#EFE6D2', '#B3262B', '#E8AE3C', '#5A7FB8', '#7FA650', '#C97FA0', '#EFE6D2']), skins = giro(['#EDA982', '#C98A62', '#8A5A3C', '#F2C2A0']); const geo = cyl(0.2, 0.36, 1.1, 8), hd = new THREE.SphereGeometry(0.24, 10, 8); many(p, geo, mat('#ffffff'), spots.map(([x, y, z, s = 1]) => [x, y + 0.55 * s, z, s]), TUNIC).castShadow = false; many(p, hd, mat('#ffffff'), spots.map(([x, y, z, s = 1]) => [x, y + 1.28 * s, z, s]), skins).castShadow = false; };
export const jitter = (n: number) => rnd(n) - 0.5;
