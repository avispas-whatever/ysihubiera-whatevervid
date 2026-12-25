import * as THREE from 'three';
import {clamp, ease} from '../theme';
import type {V3} from './escena';
import {OAK, STEEL, quad} from './piezas';
import {calm, canvasTex, cone, jitter} from './romaPiezas';
import {V, basic} from './stage';
import {ball, box, cyl, mat, mesh, rnd} from './world';
// Piezas y gestos que comparten los mundos de la tanda de enero: banderas, explosiones, lobos, colinas y posturas.
type C2 = CanvasRenderingContext2D;
export const talk = (t: number) => 0.45 * Math.abs(Math.sin(t * 9)) * (0.5 + 0.5 * Math.abs(Math.sin(t * 2.3)));
export const up = (t: number, i = 0): [V3, V3] => [V(-0.45, 1.85 + 0.09 * Math.sin(t * 9 + i), -0.25), V(0.45, 1.85 + 0.09 * Math.cos(t * 9 + i), -0.25)];
export const point = (h = 1.7, x = 0.4): [V3, V3] => [V(-0.42, 0.95, -0.2), V(x, h, -0.5)];
export const hold = (y = 1.2, w = 0.2): [V3, V3] => [V(-w, y, -0.46), V(w, y, -0.46)];
export const star5 = (c: C2, x: number, y: number, r: number) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.4 : r; c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } c.fill(); };
// Hoz y martillo, centrados en (x, y)
export const hoz = (c: C2, x: number, y: number, r: number) => { c.save(); c.translate(x, y); c.scale(r, r); c.strokeStyle = c.fillStyle; c.lineCap = 'round'; c.beginPath(); c.arc(-0.08, -0.12, 0.72, -1.25, 2.45); c.arc(-0.3, -0.12, 0.6, 1.9, -0.95, true); c.closePath(); c.fill(); c.lineWidth = 0.2; c.beginPath(); c.moveTo(-0.6, 0.42); c.lineTo(-0.88, 0.72); c.stroke(); c.rotate(-Math.PI / 4); c.fillRect(-0.09, -0.62, 0.18, 1.55); c.fillRect(-0.36, -0.86, 0.66, 0.32); c.restore(); };
export const FLAGS = {
  urss: (c: C2, w: number, h: number) => { c.fillStyle = '#C8201E'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFD23F'; hoz(c, w * 0.2, h * 0.36, h * 0.2); star5(c, w * 0.2, h * 0.1, h * 0.055); },
  usa: (c: C2, w: number, h: number) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#F7F2E8' : '#B8263A'; c.fillRect(0, i * h / 13, w, h / 13 + 1); } c.fillStyle = '#25366E'; c.fillRect(0, 0, w * 0.42, h * 7 / 13); c.fillStyle = '#F7F2E8'; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) star5(c, w * (0.045 + i * 0.083), h * (0.07 + j * 0.133), h * 0.04); },
  blanca: (c: C2, w: number, h: number) => { c.fillStyle = '#F7F2E8'; c.fillRect(0, 0, w, h); },
};
// Bandera que ondea; el mástil sale del suelo
export function flag(p: THREE.Object3D, kind: keyof typeof FLAGS | ((c: C2, w: number, h: number) => void), w = 1.6, H = 3, pole: THREE.Material = STEEL) {
  const g = new THREE.Group(), h = w * 0.62, m = canvasTex(512, 320, (c) => (typeof kind === 'function' ? kind : FLAGS[kind])(c, 512, 320)); p.add(g); m.side = THREE.DoubleSide; mesh(cyl(w * 0.018, w * 0.022, H, 10), pole, 0, H / 2, 0, g); mesh(ball(w * 0.035), pole, 0, H, 0, g);
  const f = mesh(new THREE.PlaneGeometry(w, h, 18, 4).translate(w / 2, 0, 0), m, 0, H - h / 2 - w * 0.03, 0, g), a = f.geometry.attributes.position;
  return Object.assign((t: number) => { for (let i = 0; i < a.count; i++) { const x = a.getX(i) / w; a.setZ(i, 0.13 * w * x * Math.sin(x * 6 - t * 5)); } a.needsUpdate = true; f.geometry.computeVertexNormals(); }, {g});
}
// Bola de fuego y humo; k va de 0 a 1
export function burst(p: THREE.Object3D, n = 46, colors = ['#FFF3C0', '#FFC23A', '#FF7A1E', '#5A4A48']) {
  const g = new THREE.Group(); p.add(g); const L = Array.from({length: n}, (_, i) => { const o = mesh(new THREE.IcosahedronGeometry(1, 1), i % 4 === 3 ? mat(colors[3], {flatShading: true, transparent: true}) : new THREE.MeshBasicMaterial({color: colors[i % 4], transparent: true, toneMapped: false}), 0, 0, 0, g); return o; }); calm(g);
  return Object.assign((k: number, size = 1) => { g.visible = k > 0 && k < 1; L.forEach((o, i) => { const a = rnd(i) * 6.283, e = rnd(i + 40) * 1.3, v = 0.35 + 0.65 * rnd(i + 80), d = ease(k * 2.4) * size * v; o.position.set(Math.cos(a) * Math.cos(e) * d, Math.sin(e) * d * 1.2 + k * size * 0.3 * (i % 4 === 3 ? 1.4 : 0.5), Math.sin(a) * Math.cos(e) * d); o.scale.setScalar(size * (0.05 + 0.19 * ease(k * 4) * (0.5 + rnd(i + 9)))); (o.material as THREE.MeshBasicMaterial).opacity = clamp((1 - k) * (i % 4 === 3 ? 2 : 1.6)); }); }, {g});
}
export function wolf(p: THREE.Object3D, color = '#6E7686', pale = '#C9CED6') {
  const g = new THREE.Group(), C = mat(color, {roughness: 0.95}), P = mat(pale), K = mat('#1C1E2A'); p.add(g); mesh(ball(0.42), C, 0, 0.85, 0.35, g).scale.set(0.75, 0.8, 1.3); mesh(ball(0.42), C, 0, 0.95, -0.35, g).scale.set(0.85, 0.95, 1.1); const legs = [[-0.2, -0.6], [0.2, -0.6], [-0.2, 0.65], [0.2, 0.65]].map(([x, z]) => mesh(cyl(0.09, 0.065, 0.75, 10), C, x, 0.38, z, g));
  const tail = mesh(ball(0.14), C, 0, 0.85, 1.05, g); tail.scale.set(0.8, 0.8, 2.6); tail.rotation.x = 0.5; const h = new THREE.Group(); h.position.set(0, 1.25, -0.7); g.add(h); mesh(ball(0.27), C, 0, 0.1, 0, h); const s = mesh(cyl(0.08, 0.15, 0.36, 12), P, 0, 0.03, -0.3, h); s.rotation.x = -Math.PI / 2; mesh(ball(0.055), K, 0, 0.07, -0.49, h); const jaw = mesh(cyl(0.05, 0.1, 0.28, 10), P, 0, -0.08, -0.24, h); jaw.rotation.x = -Math.PI / 2; for (const x of [-1, 1]) { mesh(cone(0.09, 0.24, 6), C, x * 0.15, 0.38, 0.03, h); mesh(ball(0.055), mat('#FFF3D0'), x * 0.12, 0.16, -0.21, h); mesh(ball(0.032), K, x * 0.125, 0.16, -0.255, h); }
  return Object.assign((howl: number, t = 0, walk = 0) => { h.rotation.x = 0.95 * howl; jaw.rotation.x = -Math.PI / 2 - 0.4 * howl; tail.rotation.z = 0.3 * Math.sin(t * 5); legs.forEach((l, i) => { l.rotation.x = walk * 0.5 * Math.sin(t * 8 + (i === 0 || i === 3 ? 0 : Math.PI)); }); }, {g, head: h});
}
// Colinas suaves de fondo
export const hills = (p: THREE.Object3D, colors: string[], z = -52, n = 9, y = -13) => { for (let i = 0; i < n; i++) calm(mesh(new THREE.SphereGeometry(20, 24, 12), mat(colors[i % colors.length]), -((n - 1) / 2) * 17 + i * 17, y + 3 * rnd(i), z - 14 * rnd(i + 4), p)); };
export function bench(p: THREE.Object3D, x = 0, z = 0, w = 2.4) { const g = new THREE.Group(); p.add(g); g.position.set(x, 0, z); mesh(box(w, 0.09, 0.6), OAK, 0, 0.55, 0, g); mesh(box(w, 0.5, 0.08), OAK, 0, 1, 0.42, g); for (const s of [-1, 1]) mesh(box(0.1, 0.55, 0.55), OAK, s * (w / 2 - 0.2), 0.27, 0, g); return g; }
export const disc = (p: THREE.Object3D, r: number, color: string, x: number, y: number, z: number, halo = 0.18) => { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); calm(mesh(new THREE.CircleGeometry(r, 60), basic(color), 0, 0, 0, g)); if (halo) calm(mesh(new THREE.CircleGeometry(r * 1.5, 60), basic(color, {opacity: halo, depthWrite: false}), 0, 0, -0.2, g)); return g; };
export const flakes = (p: THREE.Object3D, n: number, w = 26, h = 14, r = 0.05, color = '#FFFFFF') => { const L = Array.from({length: n}, (_, i) => { const o = mesh(ball(r * (0.7 + 0.6 * rnd(i))), basic(color, {fog: true}), 0, 0, 0, p); calm(o); return o; }); return (t: number, x = 0, z = 0, v = 1.6) => L.forEach((o, i) => o.position.set(x + w * jitter(i) + 0.4 * Math.sin(t + i), ((rnd(i + 200) * h - t * v * (0.7 + 0.6 * rnd(i + 5))) % h + h) % h, z + w * jitter(i + 400))); };
export const sheet = (p: THREE.Object3D, w: number, h: number, paint: (c: C2, W: number, H: number) => void, x = 0, y = 0, z = 0, glow = false) => { const W = w >= h ? 1024 : Math.round(1024 * w / h), H = Math.round(W * h / w); return quad(p, w, h, canvasTex(W, H, (c) => paint(c, W, H), glow), x, y, z); };
// Mar o lago con olas; devuelve la función que lo mueve
export function ocean(p: THREE.Object3D, color = '#2F86AD', amp = 0.45, size = 500, y = 0) { const g = new THREE.PlaneGeometry(size, size, 90, 90).rotateX(-Math.PI / 2), o = mesh(g, mat(color, {flatShading: true, roughness: 0.42}), 0, y, 0, p), a = g.attributes.position, f = 90 / size * 1.7; o.castShadow = false; return (t: number, k = 1) => { for (let i = 0; i < a.count; i++) a.setY(i, k * amp * (Math.sin(a.getX(i) * f + t * 1.4) * Math.cos(a.getZ(i) * f * 0.87 + t) + 0.35 * rnd(i))); a.needsUpdate = true; g.computeVertexNormals(); }; }
// Casco abierto con la proa hacia -z
export function hullZ(p: THREE.Object3D, L: number, W: number, H: number, m: THREE.Material) { const s = new THREE.Shape(); s.moveTo(-W / 2, L * 0.42); s.quadraticCurveTo(-W * 0.62, -L * 0.1, 0, -L / 2); s.quadraticCurveTo(W * 0.62, -L * 0.1, W / 2, L * 0.42); s.quadraticCurveTo(0, L * 0.52, -W / 2, L * 0.42); const g = new THREE.ExtrudeGeometry(s, {depth: H, bevelEnabled: false, steps: 4, curveSegments: 12}).rotateX(Math.PI / 2).translate(0, H, 0), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const f = a.getY(i) / H, k = 0.55 + 0.45 * f, z = a.getZ(i); a.setXYZ(i, a.getX(i) * k, a.getY(i) + H * 0.55 * f * (z / (L / 2)) ** 2, z * (0.82 + 0.18 * f)); } g.computeVertexNormals(); const o = mesh(g, m, 0, -H * 0.4, 0, p); return o; }
// Vela hinchada con un dibujo, mirando a +z
export const sailZ = (p: THREE.Object3D, w: number, h: number, paint: (c: C2, W: number, H: number) => void, x = 0, y = 0, z = 0) => { const m = canvasTex(512, Math.round(512 * h / w), (c) => paint(c, 512, 512 * h / w)); m.side = THREE.DoubleSide; const g = new THREE.PlaneGeometry(w, h, 12, 12), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, -0.22 * w * Math.cos(a.getX(i) / w * Math.PI) * Math.cos(a.getY(i) / h * 2.4)); g.computeVertexNormals(); return mesh(g, m, x, y, z, p); };
// Casas de pueblo con tejado a dos aguas: [x, z, ancho, alto, giro]
export function village(p: THREE.Object3D, spots: number[][], walls: THREE.Material[], roof = '#A8553F') { spots.forEach(([x, z, w = 4, h = 3, r = 0], i) => { const g = new THREE.Group(); p.add(g); g.position.set(x, 0, z); g.rotation.y = r; mesh(box(w, h, w * 0.85), walls[i % walls.length], 0, h / 2, 0, g); const s = new THREE.Shape(); s.moveTo(-w * 0.58, 0); s.lineTo(0, w * 0.42); s.lineTo(w * 0.58, 0); mesh(new THREE.ExtrudeGeometry(s, {depth: w * 0.95, bevelEnabled: false}).translate(0, h, -w * 0.475), mat(roof), 0, 0, 0, g); }); }
