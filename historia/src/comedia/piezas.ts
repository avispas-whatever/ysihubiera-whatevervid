import * as THREE from 'three';
import {ease} from '../theme';
import land from './land.json';
import {calm, canvasTex, cone, jitter} from './romaPiezas';
import {V, basic} from './stage';
import {ball, box, cyl, mat, mesh, rnd} from './world';
// Piezas modernas para cualquier mundo: edificios con ventanas, ciudad, nubes, Luna, planeta, carteles, sobres, mesas y vehículos.
export type P = THREE.Object3D;
export const INK = '#10131F', CREAM = '#F7EFDC';
export const PAPER = mat('#FBF6EA'), STEEL = mat('#8C97A8', {metalness: 0.4, roughness: 0.4}), BLACK = mat('#1C1E2A', {roughness: 0.5}), OAK = mat('#A8713F'), LAMP = mat('#FFE3A0', {emissive: '#FFC65A', emissiveIntensity: 1.3}), GLASS = new THREE.MeshStandardMaterial({color: '#BFEBFF', transparent: true, opacity: 0.28, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false});
export const quad = (p: P, w: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0) => mesh(new THREE.PlaneGeometry(w, h), m, x, y, z, p);
export const floor = (p: P, w: number, d: number, m: THREE.Material, y = 0) => { const o = mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m, 0, y, 0, p); o.castShadow = false; return o; };
// Copias de una forma con giro libre: [x, y, z, escala, giro x, giro y, giro z]
export function scatter(p: P, g: THREE.BufferGeometry, m: THREE.Material, list: number[][], colors?: string[]) {
  const o = new THREE.InstancedMesh(g, m, list.length), d = new THREE.Object3D(); list.forEach(([x, y, z, s = 1, a = 0, b = 0, c = 0], i) => { d.position.set(x, y, z); d.scale.setScalar(s); d.rotation.set(a, b, c); d.updateMatrix(); o.setMatrixAt(i, d.matrix); if (colors) o.setColorAt(i, new THREE.Color(colors[i % colors.length])); }); o.frustumCulled = false; o.receiveShadow = true; p.add(o); return o;
}
// Fachada: rejilla de ventanas, con algunas encendidas
export const facade = (wall: string, lit: string, dark: string, share: number, seed = 0, cols = 6, rows = 10) => canvasTex(cols * 32, rows * 32, (c) => { c.fillStyle = wall; c.fillRect(0, 0, cols * 32, rows * 32); for (let i = 0; i < cols; i++) for (let k = 0; k < rows; k++) { c.fillStyle = rnd(i * 31 + k * 7 + seed) < share ? lit : dark; c.fillRect(i * 32 + 8, k * 32 + 7, 16, 20); } });
export const nightFacade = (wall: string, lit: string, share: number, seed = 0, cols = 6, rows = 10) => { const m = facade(wall, lit, '#141A30', share, seed, cols, rows); const g = facade('#000', lit, '#000', share, seed, cols, rows); m.emissive = new THREE.Color('#fff'); m.emissiveMap = g.map; m.emissiveIntensity = 0.85; return m; };
// Ciudad: [x, y, z, ancho, alto, fondo]; las fachadas se reparten entre los materiales
export function city(p: P, spots: number[][], mats: THREE.Material[], roof = '#6A6F80') {
  mats.forEach((m, j) => { const mine = spots.filter((_, i) => i % mats.length === j), o = new THREE.InstancedMesh(box(1, 1, 1), [m, m, mat(roof), mat(roof), m, m], mine.length), d = new THREE.Object3D(); mine.forEach(([x, y, z, a, b, c], i) => { d.position.set(x, y + b / 2, z); d.scale.set(a, b, c); d.updateMatrix(); o.setMatrixAt(i, d.matrix); }); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; p.add(o); });
}
export function cloud(p: P, s = 1, color = '#FFFFFF', glow = '#8FB4D0', seed = 0) { const c = new THREE.Group(); p.add(c); for (let k = 0; k < 5; k++) mesh(new THREE.IcosahedronGeometry((2 + 1.6 * rnd(seed * 5 + k)) * s, 1), mat(color, {flatShading: true, emissive: glow, emissiveIntensity: 0.25}), (k - 2) * 2.3 * s, 0.7 * s * jitter(seed + k), jitter(seed * 3 + k) * 2 * s, c); calm(c); return c; }
// Mar de nubes: muchas bolas facetadas en un plano
export const cloudSea = (p: P, n: number, w: number, d: number, y: number, size: number, skip = (_x: number, _z: number) => false, color = '#FFFFFF') => { const l: number[][] = []; for (let i = 0; i < n; i++) { const x = jitter(i) * w, z = jitter(i + 5000) * d; if (!skip(x, z)) l.push([x, y + size * 0.5 * jitter(i + 900), z, size * (0.7 + 0.8 * rnd(i + 77)), rnd(i) * 3, rnd(i + 1) * 3]); } const o = scatter(p, new THREE.IcosahedronGeometry(1, 1), mat(color, {flatShading: true, emissive: '#8FA8D0', emissiveIntensity: 0.18}), l); o.castShadow = false; return o; };
export function moonGround(p: P, color = '#B9B7C4') {
  const L = mat(color, {flatShading: true}), g = new THREE.PlaneGeometry(260, 260, 100, 100).rotateX(-Math.PI / 2), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), d = Math.hypot(x, z + 4); a.setY(i, (rnd(i) * 0.5 + 1.6 * Math.sin(x * 0.12) * Math.cos(z * 0.1)) * ease((d - 9) / 12) + Math.max(0, d - 60) * 0.03); } g.computeVertexNormals(); mesh(g, L, 0, -0.05, 0, p).castShadow = false;
  for (const [x, z, r] of [[-4.6, -1.5, 1.3], [4.8, 1.2, 0.9], [-2.6, 4, 0.6], [7, -9, 2.2], [-10, -9, 2.6]]) { mesh(new THREE.TorusGeometry(r, r * 0.2, 8, 26), L, x, 0, z, p).rotation.x = Math.PI / 2; mesh(new THREE.CircleGeometry(r, 26), mat('#85839A'), x, 0.06, z, p).rotation.x = -Math.PI / 2; }
}
// Planeta con el mapa real. `paint` dibuja encima en grados (x = longitud, y = -latitud); rotation.y = face(lon) pone esa longitud de frente
export function planet(p: P, r: number, sea = '#2C7FB0', ground = '#7FA650', line = '#E8DDB0', paint?: (c: CanvasRenderingContext2D, land: Path2D) => void, glow = false) {
  const g = new THREE.Group(); p.add(g); const m = canvasTex(2048, 1024, (c) => { c.fillStyle = sea; c.fillRect(0, 0, 2048, 1024); c.save(); c.translate(1024, 512); c.scale(2048 / 360, 2048 / 360); const l = new Path2D(land.d); c.fillStyle = ground; c.fill(l); c.strokeStyle = line; c.lineWidth = 0.3; c.stroke(l); paint?.(c, l); c.restore(); }, glow); mesh(new THREE.SphereGeometry(r, 72, 44), m, 0, 0, 0, g); calm(g);
  return {g, at: (lon: number, lat: number, k = 1) => { const a = lon * Math.PI / 180, b = lat * Math.PI / 180; return V(Math.cos(b) * Math.cos(a), Math.sin(b), -Math.cos(b) * Math.sin(a)).multiplyScalar(r * k); }};
}
export const face = (lon: number) => -Math.PI / 2 - lon * Math.PI / 180;
// Cartel con varias líneas de texto
export const poster = (p: P, lines: string[], w: number, h: number, x: number, y: number, z: number, o: {bg?: string; fg?: string; size?: number; font?: string; glow?: boolean; align?: CanvasTextAlign; border?: boolean} = {}) => quad(p, w, h, canvasTex(1024, Math.round(1024 * h / w), (c) => {
  const H = 1024 * h / w, size = o.size ?? Math.min(H / (lines.length + 0.6) * 0.8, 150); c.fillStyle = o.bg ?? CREAM; c.fillRect(0, 0, 1024, H); c.fillStyle = o.fg ?? INK; if (o.border) { c.strokeStyle = o.fg ?? INK; c.lineWidth = 16; c.strokeRect(18, 18, 988, H - 36); }
  c.textAlign = o.align ?? 'center'; c.textBaseline = 'middle'; lines.forEach((l, i) => { let s = size; c.font = `900 ${s}px ${o.font ?? 'MontserratLocal, sans-serif'}`; s *= Math.min(1, 930 / Math.max(1, c.measureText(l).width)); c.font = `900 ${s}px ${o.font ?? 'MontserratLocal, sans-serif'}`; c.fillText(l, o.align === 'left' ? 50 : 512, H / 2 + (i - (lines.length - 1) / 2) * size * 1.25); });
}, o.glow), x, y, z);
export function table(p: P, w: number, d: number, h: number, x: number, z: number, m: THREE.Material = OAK) { const g = new THREE.Group(); p.add(g); g.position.set(x, 0, z); mesh(box(w, 0.09, d), m, 0, h, 0, g); for (const a of [-1, 1]) for (const b of [-1, 1]) mesh(box(0.09, h, 0.09), m, a * (w / 2 - 0.1), h / 2, b * (d / 2 - 0.1), g); return g; }
export function streetLamp(p: P, x: number, z: number, H = 4.2) { mesh(cyl(0.05, 0.08, H), BLACK, x, H / 2, z, p); mesh(ball(0.2), LAMP, x, H + 0.1, z, p).castShadow = false; }
export function tree(p: P, x: number, z: number, s = 1, color = '#5E8F3A') { mesh(cyl(0.12 * s, 0.18 * s, 1.6 * s, 8), mat('#6B4324'), x, 0.8 * s, z, p); const t = mesh(new THREE.IcosahedronGeometry(1.05 * s, 1), mat(color, {flatShading: true}), x, 2.3 * s, z, p); t.scale.y = 1.15; }
export function car(p: P, color: string) { const g = new THREE.Group(), C = mat(color, {roughness: 0.4}); p.add(g); mesh(box(3.6, 0.7, 1.6), C, 0, 0.72, 0, g); mesh(box(1.9, 0.62, 1.4), mat('#20283A', {roughness: 0.2}), -0.1, 1.32, 0, g); mesh(box(1.8, 0.08, 1.42), C, -0.1, 1.66, 0, g); for (const x of [-1.15, 1.15]) for (const z of [-0.76, 0.76]) mesh(cyl(0.34, 0.34, 0.2), BLACK, x, 0.36, z, g).rotation.x = Math.PI / 2; for (const z of [-0.5, 0.5]) mesh(ball(0.12), LAMP, 1.8, 0.78, z, g); return g; }
export function crane(p: P, x: number, z: number, H: number, y = 0, color = '#F2B632') { const g = new THREE.Group(), C = mat(color); p.add(g); g.position.set(x, y, z); mesh(box(0.7, H, 0.7), C, 0, H / 2, 0, g); const arm = new THREE.Group(); arm.position.y = H; g.add(arm); mesh(box(H * 0.75, 0.5, 0.5), C, H * 0.22, 0.3, 0, arm); mesh(box(1.6, 1.2, 1), mat('#5A6070'), -H * 0.13, -0.3, 0, arm); mesh(cyl(0.04, 0.04, H * 0.35), BLACK, H * 0.5, -H * 0.17, 0, arm); mesh(cone(0.5, 2, 4), C, 0, 1.2, 0, arm); return {g, arm}; }
