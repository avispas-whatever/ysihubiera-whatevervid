import * as THREE from 'three';
import {dino} from '../comedia/dino';
import {colosseum, ironElephant, person} from '../comedia/romaPiezas';
import {city, cloud, facade, scatter} from '../comedia/piezas';
import {postCap, envelope} from '../comedia/internet';
import {wall} from '../comedia/muro';
import {mushroom} from '../comedia/chernobil';
import {twins} from '../comedia/once';
import {easel} from '../comedia/pintor';
import {TANDA, type Sky, type Tanda} from './tanda';

// Escenas 3D de las portadas. Misma cámara, mismo mar y mismo sitio para el protagonista en todas;
// cambian el cielo (que da el color de cada vídeo) y lo que se ve.
const mat = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({color, roughness: 0.75, ...o});
const add = (p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cyl = (a: number, b: number, h: number, n = 24) => new THREE.CylinderGeometry(a, b, h, n);
const rnd = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

// Casco: contorno visto desde arriba, extruido y más estrecho en la quilla. La proa mira a +x.
function hull(p: THREE.Object3D, len: number, wid: number, h: number, m: THREE.Material, y: number, sheer = 0) {
  const s = new THREE.Shape(), L = len / 2, W = wid / 2;
  s.moveTo(-L, -W * 0.7); s.lineTo(L * 0.45, -W); s.quadraticCurveTo(L * 0.8, -W * 0.8, L, 0); s.quadraticCurveTo(L * 0.8, W * 0.8, L * 0.45, W); s.lineTo(-L, W * 0.7); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth: h, bevelEnabled: false, steps: 6, curveSegments: 10}); g.rotateX(-Math.PI / 2);
  const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const f = a.getY(i) / h, k = 0.72 + 0.28 * f, x = a.getX(i);
    a.setXYZ(i, x * (0.9 + 0.1 * f), a.getY(i) + sheer * f * (x / L) ** 2, a.getZ(i) * k);
  }
  g.computeVertexNormals(); return add(p, g, m, 0, y, 0);
}

function titanic() {
  const g = new THREE.Group(), white = mat('#F3EEE2'), black = mat('#1C2233', {roughness: 0.5}), glow = mat('#FFD98A', {emissive: '#FFB84D', emissiveIntensity: 1.6});
  hull(g, 12, 2.2, 1.7, black, -0.5, 0.35); hull(g, 11.6, 2.12, 0.28, white, 1.2, 0.35);
  add(g, box(7.6, 0.55, 1.6), white, -0.6, 1.72); add(g, box(6.4, 0.5, 1.35), white, -0.6, 2.22); add(g, box(1, 0.4, 1.3), white, 2, 2.66);
  for (let i = 0; i < 17; i++) { add(g, box(0.2, 0.17, 0.05), glow, -4.1 + i * 0.44, 1.74, 0.81); if (i < 14) add(g, box(0.2, 0.17, 0.05), glow, -3.5 + i * 0.44, 2.24, 0.69); }
  for (let i = 0; i < 19; i++) add(g, new THREE.SphereGeometry(0.07, 10, 8), glow, -4.6 + i * 0.43, 0.75, 0.98 - (i < 4 ? (4 - i) * 0.035 : 0));
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Group(); f.position.set(-2.9 + i * 1.5, 2.4, 0); f.rotation.z = 0.12; g.add(f);
    add(f, cyl(0.36, 0.36, 1.5), mat('#E8963A'), 0, 0.75); add(f, cyl(0.365, 0.365, 0.36), black, 0, 1.6);
    for (let k = 0; k < 4; k++) add(f, new THREE.IcosahedronGeometry(0.3 + k * 0.13, 1), mat('#8E9AC0', {flatShading: true, transparent: true, opacity: 0.75 - k * 0.13}), -0.3 - k * 0.55, 2.1 + k * 0.36, 0).castShadow = false;
  }
  for (const x of [4.2, -4.9]) { const m = add(g, cyl(0.04, 0.07, 3.6), mat('#C98A3C'), x, 3); m.rotation.z = 0.08; }
  return g;
}

function berg() {
  const g = new THREE.Group(), m = mat('#D6ECFF', {flatShading: true, roughness: 0.35, emissive: '#5C8FC7', emissiveIntensity: 0.25});
  const chunk = (r: number, x: number, y: number, z: number, sy: number, seed: number) => {
    const geo = new THREE.IcosahedronGeometry(r, 2), p = geo.attributes.position, seen = new Map<string, number>();
    for (let i = 0; i < p.count; i++) {
      const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(2)).join();
      if (!seen.has(k)) seen.set(k, 0.8 + 0.42 * rnd(seed + seen.size));
      const f = seen.get(k)!; p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * sy, p.getZ(i) * f);
    }
    geo.computeVertexNormals(); add(g, geo, m, x, y, z);
  };
  chunk(1.5, 0, 0.6, 0, 1.6, 3); chunk(1, -1.2, 0, 0.4, 1.3, 90); chunk(1.1, 1.2, 0.1, 0.2, 1.2, 40);
  return g;
}

// Vela hinchada, con el borde de abajo más ancho
function sail(p: THREE.Object3D, w: number, h: number, x: number, y: number, cross: boolean) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d')!;
  c.fillStyle = '#FFF4DC'; c.fillRect(0, 0, 256, 256);
  if (cross) { c.fillStyle = '#D8322E'; for (const r of [0, 1, 2, 3]) { c.save(); c.translate(128, 128); c.rotate((r * Math.PI) / 2); c.beginPath(); c.moveTo(-12, 0); c.lineTo(-34, -92); c.lineTo(34, -92); c.lineTo(12, 0); c.fill(); c.restore(); } }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.PlaneGeometry(w, h, 14, 14), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const u = a.getX(i) / w + 0.5, v = a.getY(i) / h + 0.5;
    a.setXYZ(i, a.getX(i) * (1.1 - 0.2 * v), a.getY(i), 0.42 * w * 0.5 * Math.sin(Math.PI * u) * Math.sin(Math.PI * (0.15 + 0.75 * v)));
  }
  g.computeVertexNormals(); const o = add(p, g, new THREE.MeshStandardMaterial({map: tex, side: THREE.DoubleSide, roughness: 0.9}), x, y); o.rotation.y = 0.62;
  const yard = add(p, cyl(0.05, 0.05, w * 1.05), mat('#6B3A20'), x, y + h / 2); yard.rotation.set(Math.PI / 2, 0, Math.PI / 2 - 0.95); yard.rotation.set(0, 0.62, Math.PI / 2);
}
function carabela(cross = true) {
  const g = new THREE.Group(), wood = mat('#8A4B25'), dark = mat('#5A2E17'), pale = mat('#C98A4B');
  hull(g, 6.4, 2, 1.5, wood, -0.5, 0.75); hull(g, 6.5, 2.08, 0.16, pale, 0.62, 0.6);
  add(g, box(1.7, 0.75, 1.5), wood, -2.2, 1.65); add(g, box(1.8, 0.12, 1.6), pale, -2.2, 2.07);
  for (let i = 0; i < 3; i++) add(g, box(0.24, 0.24, 0.05), mat('#FFD98A', {emissive: '#FFB84D', emissiveIntensity: 1}), -2.75 + i * 0.52, 1.7, 0.77);
  for (const [x, h] of [[0, 4.6], [2, 3.5], [-2.2, 3.8]]) add(g, cyl(0.06, 0.1, h), dark, x, h / 2 + 0.7);
  const bow = add(g, cyl(0.05, 0.08, 2.2), dark, 3.6, 1.95); bow.rotation.z = -1.05;
  sail(g, 2.9, 2.5, 0.12, 3.5, cross); sail(g, 1.9, 1.6, 2.1, 3.1, false); sail(g, 1.6, 1.4, -2.1, 3.35, false);
  add(g, box(0.9, 0.34, 0.03), mat('#D8322E'), 0.5, 5.05);
  return g;
}

type Propia = 'titanic' | 'colon' | 'dinosaurios' | 'roma' | 'internet' | 'muro' | 'chernobil' | 'once' | 'pintor';
export type Scene = Propia | Tanda;
const SKY: Record<Propia, Sky> = {
  titanic: {top: '#0A1236', low: '#3A5FB0', sea: '#1D4F96', sun: '#C9DBFF', k: 2.4, stars: true},
  colon: {top: '#7A2F6B', low: '#FFB067', sea: '#1F8C9C', sun: '#FFE0B0', k: 3, stars: false},
  roma: {top: '#6B1F3A', low: '#F6B26B', sea: '#C9A45E', sun: '#FFE3B8', k: 3, stars: false},
  internet: {top: '#1B4F9A', low: '#F9D7A0', sea: '#F4EEDF', sun: '#FFF0D0', k: 3, stars: false},
  muro: {top: '#1A2350', low: '#D98A7A', sea: '#7F9A5A', sun: '#FFF0E0', k: 3, stars: false},
  chernobil: {top: '#06161F', low: '#1F7A5A', sea: '#1D4A3A', sun: '#BFFFD9', k: 1.8, stars: true},
  once: {top: '#2F6FB5', low: '#CDE6F2', sea: '#3F7F9C', sun: '#FFF3D9', k: 3, stars: false},
  pintor: {top: '#4A2A5E', low: '#F2B48A', sea: '#8FA65A', sun: '#FFE3B8', k: 3, stars: false},
  dinosaurios: {top: '#0E5A6B', low: '#F7D774', sea: '#5E9A3C', sun: '#FFF0C8', k: 3, stars: false},
};

export function drawScene(canvas: HTMLCanvasElement, w: number, h: number, id: Scene) {
  const S = skyOf(id), r = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true, alpha: true});
  r.setPixelRatio(1); r.setSize(w, h, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, w / h, 0.1, 400);
  cam.position.set(0, 3.6, 21); cam.lookAt(0, 3.25, 0);
  scene.fog = new THREE.Fog(S.low, 40, 130);
  const sun = new THREE.DirectionalLight(S.sun, S.k); sun.position.set(-9, 14, 14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {left: -12, right: 12, top: 12, bottom: -8, far: 60}); sun.shadow.bias = -0.002; sun.shadow.normalBias = 0.03; scene.add(sun);
  scene.add(new THREE.HemisphereLight(S.low, S.sea, 1.6));
  const g = new THREE.PlaneGeometry(260, 150, 170, 120); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, 0.16 * Math.sin(p.getX(i) * 0.9 + p.getZ(i) * 0.5) + 0.14 * Math.sin(p.getZ(i) * 1.3 - p.getX(i) * 0.4) + 0.12 * rnd(i));
  add(scene, g, mat(S.sea, {flatShading: true, roughness: 0.45}), 0, 0, -55);
  if (id in TANDA) TANDA[id as Tanda].build(scene);
  else if (id === 'titanic') {
    const s = titanic(); s.position.set(-1.2, 0, 0); s.rotation.y = -0.78; s.scale.setScalar(0.6); scene.add(s);
    const b = berg(); b.position.set(2.3, 0, 1.2); b.scale.setScalar(0.66); scene.add(b);
  } else if (id === 'roma') {
    const P = Math.PI, v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), boy = person(scene, {coat: '#F4EEE0', trim: '#7E3FA0', skin: '#F2C2A0', hair: '#8A4B22', hat: 'none', longHair: true}, ['laurel', 'toga']); boy.g.children[1].scale.setScalar(1.22);
    boy({x: -1.3, z: 0, t: 0.6, turn: P + 0.3, size: 2, brow: -0.3, mouth: 0.25, tilt: 0.1, hands: [v(-0.42, 1.05, -0.3), v(0.58, 1.75, -0.4)]});
    for (const [x, z, k] of [[2.9, -7, 1], [-7.4, -17, 1.1]]) { const b = ironElephant(scene); b.g.position.set(x, 0, z); b.g.rotation.y = P - x * 0.06; b.g.scale.setScalar(k); b(1.35 + x, 1, 0); }
    const c = colosseum(scene, 9, 4, 2.6); c.position.set(11, -0.5, -40);
  } else if (id === 'internet') {
    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), p = person(scene, {coat: '#2C4F9A', trim: '#F2B632', hair: '#3A2418', hat: 'none'}); postCap(p); p({x: -0.9, y: 0.1, t: 0.6, turn: Math.PI + 0.15, size: 1.95, brow: 0.6, mouth: 0.3, hands: [V(-0.6, 1.15, -0.3), V(0.75, 1.45, -0.45)]});
    const E = [envelope('#C8322B'), envelope('#2C6FB0')], geo = box(0.72, 0.48, 0.03), e = add(scene, box(1.5, 1, 0.05), E[0], -2.55, 2.9, 1.3); e.rotation.set(0, 0.1, 0.12);
    [0, 1].forEach((j) => { scatter(scene, geo, E[j], Array.from({length: 420}, (_, i) => [24 * (rnd(i + j * 500) - 0.5), 0.25 + 0.15 * rnd(i), 7 - 34 * rnd(i + 900 + j), 1.2, -1.4 + 0.7 * rnd(i + 3), 0.6 * rnd(i + 4), 6 * rnd(i + 5)])); scatter(scene, geo, E[j], Array.from({length: 22}, (_, i) => [11 * (rnd(i + j * 60 + 7) - 0.5), 1 + 9 * rnd(i + 70 + j * 9), -9 + 9 * rnd(i + 33), 1, 0.7 * (rnd(i + 2) - 0.5), 1.4 * (rnd(i + 8) - 0.5), 6 * rnd(i + 5)])); });
    city(scene, Array.from({length: 16}, (_, i) => [(i % 2 ? 1 : -1) * (6.4 + 1.5 * rnd(i)), -2, -6 - Math.floor(i / 2) * 6, 5, 6 + 8 * rnd(i + 5), 5]), [facade('#D98C5F', '#FFE9B8', '#3B4A66', 0.25, 1), facade('#E2BC7C', '#FFE9B8', '#3B4A66', 0.2, 2), facade('#6E93B8', '#FFE9B8', '#26344E', 0.25, 3)]);
  } else if (id === 'muro') {
    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), g = new THREE.Group(); scene.add(g); wall(g, 90, 7.4, true); g.position.set(3, 0, -9); g.rotation.y = 0.5;
    const n = person(scene, {coat: '#D8322E', trim: '#FFD23F', hair: '#6B3A20', hat: 'none', longHair: true}); n({x: -0.9, z: 0.5, t: 0.6, turn: Math.PI + 0.35, size: 1.75, brow: 0.6, mouth: 0.15, hands: [V(-0.42, 1.05, -0.3), V(0.5, 1.4, -0.42)]}); for (let i = 0; i < 5; i++) cloud(scene, 1.1, '#FFE3D6', '#C98A9A', i).position.set(-10 + i * 6, 8.6 + rnd(i), -12 - 3 * i);
  } else if (id === 'chernobil') {
    for (const [x, z, k, c] of [[-1.6, -2, 1.05, '#5DF2B0'], [2.6, -6, 1.5, '#7FE8FF'], [-6, -13, 1.9, '#C98AFF'], [6.4, -17, 2, '#5DF2B0'], [0.9, -22, 1.8, '#FFD27A']] as const) mushroom(scene, c, 1).g.position.set(x, 0, z), scene.children[scene.children.length - 1].scale.setScalar(k * 1.25);
    for (let i = 0; i < 16; i++) { const m = mushroom(scene, ['#5DF2B0', '#7FE8FF', '#C98AFF'][i % 3], i + 4); m.g.position.set(9 * (rnd(i) - 0.5), 0, 5 - 6 * rnd(i + 8)); m.g.scale.setScalar(0.18 + 0.18 * rnd(i + 2)); }
    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), n = person(scene, {coat: '#F2B632', trim: '#10131F', hair: '#6B3A20', hat: 'none'}); n({x: 1, z: 2.6, t: 0.6, turn: Math.PI - 0.3, size: 1.35, brow: 0.6, nod: 0.12, mouth: 0.3, hands: [V(-0.5, 1.45, -0.4), V(0.42, 1, -0.3)]}); const L = new THREE.PointLight('#7FFFD0', 60, 26); L.position.set(-1, 4, 3); scene.add(L);
  } else if (id === 'once') {
    const g = twins(scene); g.position.set(0.4, 0, -14); g.scale.setScalar(0.021); g.rotation.y = 0.5; for (let i = 0; i < 9; i++) cloud(scene, 0.7, '#FFFFFF', '#8FB4D0', i).position.set(-12 + i * 3, 5.4 + 1.4 * rnd(i), -9 - 3 * rnd(i + 4)); city(scene, Array.from({length: 40}, (_, i) => [-14 + 0.72 * i, 0, -20 + 5 * rnd(i), 1.1, 1 + 3.2 * rnd(i + 5) ** 1.5, 1.1]), [facade('#B9A08A', '#FFE9B8', '#4A5570', 0.2, 1), facade('#8FA0B5', '#FFE9B8', '#3A4866', 0.2, 2), facade('#C98A6A', '#FFE9B8', '#4A4458', 0.2, 3)]);
  } else if (id === 'pintor') {
    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), n = person(scene, {coat: '#4A5568', trim: '#C9A44A', hair: '#2A1C14', hat: 'none'}); easel(scene).position.set(1.4, 0, -1.6); scene.children[scene.children.length - 1].scale.setScalar(1.9); n({x: -1.3, z: 0.6, t: 0.6, turn: -0.35, size: 1.75, hands: [V(-0.42, 1.05, -0.3), V(0.62, 1.55, -0.45)]}); for (let i = 0; i < 7; i++) add(scene, new THREE.ConeGeometry(9, 9 + 4 * rnd(i), 6), mat(['#8A6FA8', '#C98A8A', '#6F86B0'][i % 3], {flatShading: true}), -24 + i * 8, 2, -45);
  } else if (id === 'dinosaurios') {
    const d = dino(scene, '#4F9A4B', '#D9D98A', '#2E6B45', 2.15); d({x: -1.1, z: 0, t: 0.6, head: 0, turn: Math.PI + 0.35, brow: 0.5, mouth: 0.75, hands: [new THREE.Vector3(-0.42, 1.3, -0.62), new THREE.Vector3(0.42, 1.3, -0.62)]});
    for (const [x, z, k, a, b] of [[4.2, -13, 1.9, '#C9723F', '#F0CF9A'], [-6.2, -17, 2, '#5A7FB8', '#C9DCEB']] as const) dino(scene, a, b, '#5A3A2A', k)({x, z, t: x, head: 0, turn: Math.PI - x * 0.08, brow: 0.3});
    const cono = add(scene, new THREE.ConeGeometry(13, 12, 9), mat('#7A5F55', {flatShading: true}), 11, 4, -46); cono.castShadow = false; add(scene, new THREE.ConeGeometry(2.6, 2.4, 9), mat('#FF6A2A', {emissive: '#FF4A10', emissiveIntensity: 1}), 11, 8.85, -46);
    const roca = new THREE.Group(); roca.position.set(2.5, 1.35, 3); roca.rotation.z = 0.12; scene.add(roca); add(roca, new THREE.IcosahedronGeometry(0.62, 1), mat('#6A4A36', {flatShading: true, emissive: '#FF5A1A', emissiveIntensity: 0.5}));
    for (let i = 0; i < 8; i++) add(roca, new THREE.SphereGeometry(0.62 - i * 0.06, 20, 14), new THREE.MeshBasicMaterial({color: i < 3 ? '#FFD27A' : '#FF8A3A', transparent: true, opacity: 0.5 - i * 0.05}), -0.35 - i * 0.42).castShadow = false;
  } else {
    const s = carabela(); s.position.set(-0.25, 0, 0); s.rotation.set(0.03, -0.5, 0.03); s.scale.setScalar(0.8); scene.add(s);
    for (const [x, z, k] of [[-6.6, -20, 0.7], [6.6, -24, 0.7]]) { const o = carabela(false); o.position.set(x, 0, z); o.rotation.y = -0.5; o.scale.setScalar(k); scene.add(o); }
  }
  r.render(scene, cam);
  return S;
}
export const skyOf = (id: Scene): Sky => (id in TANDA ? TANDA[id as Tanda].sky : SKY[id as Propia]);
