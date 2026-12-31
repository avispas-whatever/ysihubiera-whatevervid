import * as THREE from 'three';
import type {State} from './state';
import {clamp} from '../theme';

export const mat = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({color, roughness: 0.75, ...o});
export const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, parent?: THREE.Object3D) => {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent?.add(o); return o;
};
export const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const ball = (r: number) => new THREE.SphereGeometry(r, 28, 20);
export const cyl = (a: number, b: number, h: number, n = 28) => new THREE.CylinderGeometry(a, b, h, n);
export const rnd = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

const WOOD = mat('#6B3A20', {roughness: 0.55}), WOOD2 = mat('#4A2614', {roughness: 0.6}), BRASS = mat('#E0A63C', {metalness: 0.75, roughness: 0.28});
const NAVY = mat('#1D2B52', {roughness: 0.9}), SKIN = mat('#EDA982', {roughness: 0.6}), HAIR = mat('#F4F1EA', {roughness: 0.95});
const WHITE = mat('#FFFFFF', {roughness: 0.4}), BLACK = mat('#0C0C12', {roughness: 0.4}), PATINA = mat('#69B79B', {roughness: 0.8, flatShading: true});
const WALL_Z = -1.6, CX = -0.36, WX = -0.24; // capitán y timón

// Coloca un cilindro entre dos puntos
const Y = new THREE.Vector3(0, 1, 0);
export const span = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
  const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(Y, d.normalize());
};

function bridge(scene: THREE.Scene) {
  const g = new THREE.Group(); scene.add(g);
  mesh(box(7, 0.1, 6), WOOD2, 0, -0.05, 0.5, g);
  mesh(box(7, 1.5, 0.16), WOOD, 0, 0.75, WALL_Z, g);                    // bajo la ventana
  mesh(box(7, 1.6, 0.16), WOOD, 0, 3.62, WALL_Z, g);                    // dintel
  mesh(box(7, 0.09, 0.42), BRASS, 0, 1.52, WALL_Z + 0.1, g);
  mesh(box(7, 0.12, 0.26), WOOD2, 0, 2.84, WALL_Z + 0.04, g);
  for (const x of [-1.95, -0.98, 0.98, 1.95]) mesh(box(0.11, 1.4, 0.2), WOOD, x, 2.15, WALL_Z, g);
  for (let i = -8; i <= 8; i++) mesh(box(0.02, 1.4, 0.02), WOOD2, i * 0.4, 0.75, WALL_Z + 0.09, g);
  // cuadro de mandos
  mesh(box(3.6, 0.95, 0.5), WOOD2, 0.2, 0.52, -1.18, g);
  const desk = mesh(box(3.6, 0.07, 0.62), WOOD, 0.2, 1.05, -1.1, g); desk.rotation.x = 0.28;
  const needles: THREE.Object3D[] = [];
  const dial = (x: number, y: number, z: number, r: number, tilt: number) => {
    const d = new THREE.Group(); d.position.set(x, y, z); d.rotation.x = tilt; g.add(d);
    const rim = mesh(cyl(r, r, 0.07), BRASS, 0, 0, 0, d); rim.rotation.x = Math.PI / 2;
    const face = mesh(cyl(r * 0.84, r * 0.84, 0.02), HAIR, 0, 0, 0.04, d); face.rotation.x = Math.PI / 2;
    for (let i = 0; i < 9; i++) { const a = -2.2 + i * 0.55, k = mesh(box(0.012, r * 0.18, 0.01), i > 6 ? mat('#D8322E') : BLACK, Math.sin(a) * r * 0.68, Math.cos(a) * r * 0.68, 0.055, d); k.rotation.z = -a; }
    const n = new THREE.Group(); n.position.z = 0.065; mesh(box(0.022, r * 0.66, 0.012), mat('#D8322E'), 0, r * 0.26, 0, n); d.add(n); needles.push(n);
  };
  for (const [x, r] of [[0.42, 0.11], [0.7, 0.13], [-1.05, 0.12]]) dial(x, 1.2, -0.98, r, -0.55);
  // telégrafos de máquinas
  for (const x of [0.86, -1.2]) {
    mesh(cyl(0.05, 0.09, 1.15), BRASS, x, 0.58, -0.42, g); dial(x, 1.3, -0.42, 0.19, -0.25);
    const h = mesh(cyl(0.018, 0.018, 0.3), BRASS, x + 0.18, 1.45, -0.42, g); h.rotation.z = -0.5; mesh(ball(0.04), mat('#B3261E'), x + 0.25, 1.59, -0.42, g);
  }
  const mug = new THREE.Group(); mug.position.set(0.2, 1.17, -0.98); g.add(mug);
  mesh(cyl(0.055, 0.05, 0.13), WHITE, 0, 0, 0, mug); mesh(new THREE.TorusGeometry(0.035, 0.012, 8, 18), WHITE, 0.065, 0, 0, mug); mesh(cyl(0.047, 0.047, 0.01), mat('#3B1D0E'), 0, 0.064, 0, mug);
  // timón
  const wheel = new THREE.Group(); wheel.position.set(WX, 1.2, -0.62); wheel.scale.setScalar(1.16); g.add(wheel);
  mesh(new THREE.TorusGeometry(0.44, 0.04, 12, 44), WOOD, 0, 0, 0, wheel); mesh(new THREE.TorusGeometry(0.44, 0.018, 8, 44), BRASS, 0, 0, 0.035, wheel);
  const hub = mesh(cyl(0.1, 0.1, 0.12), BRASS, 0, 0, 0, wheel); hub.rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, s = mesh(cyl(0.022, 0.03, 1.22 / 2), WOOD, Math.sin(a) * 0.31, Math.cos(a) * 0.31, 0, wheel); s.rotation.z = -a; }
  return {wheel, needles, mug};
}

function captain(scene: THREE.Scene, officer: boolean) {
  const HAIR = officer ? mat('#4A2C1A', {roughness: 0.95}) : mat('#F4F1EA', {roughness: 0.95});
  const g = new THREE.Group(); g.position.set(CX, 0, 0); scene.add(g);
  const torso = new THREE.Group(); g.add(torso);
  const body = mesh(new THREE.CapsuleGeometry(0.31, 0.55, 8, 28), NAVY, 0, 1.12, 0, torso); body.scale.set(1.08, 1, 0.82);
  mesh(cyl(0.34, 0.4, 0.5), NAVY, 0, 0.62, 0, torso).scale.z = 0.8;
  mesh(box(0.3, 0.045, 0.03), BRASS, 0, 0.98, 0.265, torso); for (const x of [-0.1, 0.1]) mesh(ball(0.025), BRASS, x, 0.99, 0.285, torso);
  for (const s of [-1, 1]) { const e = mesh(cyl(0.12, 0.13, 0.05), BRASS, s * 0.31, 1.47, 0, torso); e.rotation.z = -s * 0.35; }
  mesh(cyl(0.13, 0.17, 0.14), WHITE, 0, 1.56, 0, torso);
  const head = new THREE.Group(); head.position.set(0, 1.62, 0); g.add(head);
  // la cara mira a -z; al girarse 180° mira a cámara
  mesh(ball(0.235), SKIN, 0, 0.18, 0, head).scale.set(1, 1.14, 0.98);
  const nape = mesh(ball(0.225), HAIR, 0, 0.13, 0.045, head); nape.scale.set(1.04, 0.86, 0.96);
  for (const s of [-1, 1]) { mesh(ball(0.062), SKIN, s * 0.245, 0.16, -0.01, head).scale.set(0.6, 1.15, 0.9); const w = mesh(ball(0.07), HAIR, s * 0.2, 0.06, -0.09, head); w.scale.set(0.7, 1.4, 1); }
  const beard = mesh(ball(0.2), officer ? SKIN : HAIR, 0, 0.0, -0.1, head); beard.scale.set(officer ? 0.88 : 1.05, 0.85, 0.85);
  if (officer) { nape.scale.set(1.05, 1.05, 0.95); nape.position.set(0, 0.24, 0.05); }
  const nose = mesh(ball(0.058), mat('#E58A6B'), 0, 0.15, -0.26, head); nose.scale.set(1, 0.95, 1);
  for (const s of [-1, 1]) { const m = mesh(ball(0.07), HAIR, s * 0.062, 0.09, -0.24, head); m.scale.set(1.25, 0.55, 0.6); m.rotation.z = s * 0.3; }
  const mouth = mesh(ball(0.05), mat('#5A1420'), 0, 0.02, -0.262, head);
  const eyes: THREE.Object3D[] = [], brows: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 0.085, 0.215, -0.2); head.add(e); eyes.push(e);
    mesh(ball(0.062), WHITE, 0, 0, 0, e).scale.z = 0.6; mesh(ball(0.026), BLACK, 0, 0, -0.034, e).scale.z = 0.5;
    const b = mesh(new THREE.CapsuleGeometry(0.018, 0.085, 4, 10), HAIR, s * 0.09, 0.3, -0.232, head); brows.push(b);
  }
  const cap = new THREE.Group(); cap.position.y = 0.395; cap.rotation.x = -0.06; head.add(cap);
  mesh(cyl(0.245, 0.235, 0.1), NAVY, 0, 0, 0, cap); mesh(cyl(0.25, 0.25, 0.028), BRASS, 0, -0.02, 0, cap);
  const top = mesh(ball(0.31), officer ? NAVY : WHITE, 0, 0.09, 0, cap); top.scale.set(1, 0.3, 1);
  const visor = mesh(cyl(0.2, 0.2, 0.02), BLACK, 0, -0.04, -0.17, cap); visor.scale.set(1.05, 1, 0.72); visor.rotation.x = 0.12;
  mesh(ball(0.035), BRASS, 0, 0.02, -0.245, cap);
  const arms = [-1, 1].map((s) => {
    const up = mesh(cyl(0.085, 0.1, 1), NAVY, 0, 0, 0, scene), low = mesh(cyl(0.07, 0.085, 1), NAVY, 0, 0, 0, scene);
    const elbow = mesh(ball(0.09), NAVY, 0, 0, 0, scene), hand = mesh(ball(0.078), SKIN, 0, 0, 0, scene), cuff = mesh(cyl(0.082, 0.082, 1), BRASS, 0, 0, 0, scene);
    return {s, up, low, elbow, hand, cuff};
  });
  return {g, torso, head, mouth, eyes, brows, cap, arms};
}

function berg(scene: THREE.Scene) {
  const g = new THREE.Group(); scene.add(g);
  const m = mat('#D6ECFF', {flatShading: true, roughness: 0.35, emissive: '#5C8FC7', emissiveIntensity: 0.22});
  const chunk = (r: number, x: number, y: number, z: number, sy: number, seed: number) => {
    const geo = new THREE.IcosahedronGeometry(r, 2), p = geo.attributes.position, seen = new Map<string, number>();
    for (let i = 0; i < p.count; i++) {
      const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(2)).join();
      if (!seen.has(k)) seen.set(k, 0.8 + 0.42 * rnd(seed + seen.size));
      const f = seen.get(k)!; p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * sy, p.getZ(i) * f);
    }
    geo.computeVertexNormals(); const o = mesh(geo, m, x, y, z, g); o.castShadow = o.receiveShadow = false;
  };
  chunk(15, 0, -4, 0, 1.5, 3); chunk(9, -11, -8, 3, 1.3, 90); chunk(10, 11, -8, 2, 1.1, 40); chunk(7, 4, 10, -2, 1.5, 200);
  return g;
}

function statue(scene: THREE.Scene) {
  const g = new THREE.Group(); scene.add(g);            // el origen es la cara
  const robe = new THREE.LatheGeometry([[0, -26], [6.4, -26], [5.2, -17], [4.2, -10], [3.5, -5], [2.6, -3.1], [0.9, -2.2], [0.85, -1.4]].map(([x, y]) => new THREE.Vector2(x, y)), 18);
  mesh(robe, PATINA, 0, 0, 0, g);
  const head = new THREE.Group(); g.add(head);
  mesh(ball(1.45), PATINA, 0, 0, 0, head).scale.set(0.88, 1.12, 0.9);
  const hair = mesh(ball(1.5), PATINA, 0, 0.2, -0.35, head); hair.scale.set(1, 1.02, 0.9);
  mesh(new THREE.ConeGeometry(0.24, 0.75, 6), PATINA, 0, -0.05, 1.35, head).rotation.x = -0.25;
  const lids: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    mesh(ball(0.3), WHITE, s * 0.5, 0.25, 1.08, head).scale.z = 0.55; mesh(ball(0.13), BLACK, s * 0.48, 0.2, 1.25, head).scale.z = 0.5;
    const lid = mesh(ball(0.33), PATINA, s * 0.5, 0.36, 1.06, head); lid.scale.set(1.05, 0.72, 0.6); lids.push(lid);
    const b = mesh(box(0.7, 0.13, 0.2), PATINA, s * 0.52, 0.68, 1.2, head); b.rotation.z = s * -0.22;
  }
  const lips = mesh(ball(0.3), mat('#3F8068'), 0, -0.72, 1.12, head); lips.scale.set(1.2, 0.35, 0.5);
  const band = mesh(cyl(1.5, 1.42, 0.45, 24), PATINA, 0, 0.95, 0, head); band.rotation.x = -0.12;
  for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4, c = mesh(new THREE.ConeGeometry(0.17, 1.7, 5), PATINA, Math.sin(a) * 1.9, 1.35 + Math.cos(a) * 0.95, 0.2, head); c.rotation.z = -a; }
  const arm = mesh(cyl(0.75, 1.1, 8, 14), PATINA, -4.1, 1, 0, g); arm.rotation.z = 0.2;
  mesh(cyl(0.5, 0.3, 1.8, 12), BRASS, -5, 5.6, 0, g); mesh(cyl(1, 0.6, 0.35, 14), BRASS, -5, 6.5, 0, g);
  const fire = mesh(new THREE.ConeGeometry(0.75, 2.2, 8), new THREE.MeshBasicMaterial({color: '#FFC940'}), -5, 7.7, 0, g); fire.castShadow = false;
  g.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
  return {g, head, lips, lids};
}

// Nueva York en 1912: siluetas genéricas en la bruma
function city(scene: THREE.Scene) {
  const g = new THREE.Group(); scene.add(g);
  const m = [mat('#C98B78'), mat('#B57A72'), mat('#D9A184')], glass = new THREE.MeshBasicMaterial({color: '#FFE9B8'});
  for (let i = 0; i < 26; i++) {
    const w = 9 + rnd(i) * 9, h = 14 + 52 * rnd(i + 30) * Math.exp(-(((i - 13) / 8) ** 2)), x = (i - 13) * 13, z = -14 * rnd(i + 60);
    mesh(box(w, h + 14, 10), m[i % 3], x, h / 2 - 7, z, g);
    if (i % 4 === 1) mesh(new THREE.ConeGeometry(w * 0.55, 13, 4), m[(i + 1) % 3], x, h + 6.4, z, g).rotation.y = Math.PI / 4;
    for (let k = 0; k < h / 6; k++) for (const s of [-1, 1]) if (rnd(i * 31 + k * 7 + s) > 0.4) mesh(box(1.6, 2.2, 0.3), glass, x + s * w * 0.22, h - 5 - k * 6, z + 5.1, g);
  }
  mesh(box(420, 8, 26), mat('#6F7F5E'), 0, -12, 0, g);
  g.traverse((o) => { o.castShadow = o.receiveShadow = false; });
  return g;
}

export function buildWorld(canvas: HTMLCanvasElement, w: number, h: number, officer = false, showCity = false) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true});
  renderer.setPixelRatio(1); renderer.setSize(w, h, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, w / h, 0.05, 1500);
  scene.fog = new THREE.Fog('#0B1838', 120, 620);
  const inside = new THREE.PointLight('#FFC27A', 9, 9, 1.6); inside.position.set(0.9, 2.9, 1.3); inside.castShadow = true;
  inside.shadow.mapSize.set(1024, 1024); inside.shadow.bias = -0.003; inside.shadow.radius = 5; scene.add(inside);
  const fill = new THREE.PointLight('#FFD9B0', 3.2, 8, 1.4); fill.position.set(-1.2, 1.7, 2.6); scene.add(fill);
  const sun = new THREE.DirectionalLight('#BBD4FF', 1.6); sun.position.set(-40, 60, 50); scene.add(sun);
  const sky = new THREE.HemisphereLight('#7F9FE0', '#4A2A18', 0.75); scene.add(sky);
  const b = bridge(scene), c = captain(scene, officer), ice = berg(scene), lady = statue(scene), ny = city(scene);

  const outside = new THREE.Group(); scene.add(outside);
  const seaGeo = new THREE.PlaneGeometry(900, 760, 90, 110); seaGeo.rotateX(-Math.PI / 2);
  const seaBase = (seaGeo.attributes.position.array as Float32Array).slice();
  const seaMat = mat('#1C4A86', {flatShading: true, roughness: 0.4}); const sea = mesh(seaGeo, seaMat, 0, -13, -385, outside); sea.receiveShadow = sea.castShadow = false;
  const starGeo = new THREE.BufferGeometry(); const sp: number[] = [];
  for (let i = 0; i < 420; i++) sp.push((rnd(i) - 0.5) * 900, 6 + rnd(i + 999) * 420, -700);
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const starMat = new THREE.PointsMaterial({color: '#FFFFFF', size: 3.2, sizeAttenuation: false, fog: false, transparent: true}); outside.add(new THREE.Points(starGeo, starMat));
  // proa
  const shape = new THREE.Shape(); shape.moveTo(-6, 0); shape.lineTo(6, 0); shape.quadraticCurveTo(5.4, 15, 0, 22); shape.quadraticCurveTo(-5.4, 15, -6, 0);
  const deck = mesh(new THREE.ExtrudeGeometry(shape, {depth: 3, bevelEnabled: false}), mat('#A8703F'), 0, -3.6, -3, scene); deck.rotation.x = -Math.PI / 2; deck.position.y = -6.2; deck.castShadow = false;
  const mast = mesh(cyl(0.12, 0.2, 14, 12), mat('#C98A3C'), 0, 0.6, -15, scene); mast.castShadow = false;
  // trozos de hielo y de cristal que vuelan en el choque
  const bits = Array.from({length: 46}, (_, i) => mesh(new THREE.TetrahedronGeometry(0.04 + 0.1 * rnd(i + 5)), mat('#DDF1FF', {flatShading: true, emissive: '#6FA8DC', emissiveIntensity: 0.3}), 0, -50, 0, scene));

  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const night = new THREE.Color('#0A1532'), dawn = new THREE.Color('#FFB98A'), bg = new THREE.Color();
  return (t: number, s: State, sinceHit: number, puppet: 'captain' | 'statue' | null) => {
    bg.copy(night).lerp(dawn, s.day); scene.background = bg; scene.fog!.color.copy(bg);
    starMat.opacity = 1 - s.day; seaMat.color.set('#1C4A86').lerp(new THREE.Color('#3E8FA8'), s.day);
    sun.color.set('#BBD4FF').lerp(new THREE.Color('#FFE3B8'), s.day); sun.intensity = 1.6 + 1.1 * s.day; sky.intensity = 0.75 + 0.7 * s.day;
    const p = seaGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = seaBase[i * 3], z = seaBase[i * 3 + 2];
      p.setY(i, 0.9 * Math.sin(x * 0.09 + t * 0.9) + 0.8 * Math.sin((z - s.travel) * 0.13 + x * 0.05) + 0.6 * Math.sin(x * 0.21 - (z - s.travel) * 0.07));
    }
    p.needsUpdate = true;
    ice.position.set(s.bergX, 0, s.bergZ - 6); ice.rotation.y = 0.4 + t * 0.02; ice.visible = s.bergZ < 20 && s.day < 0.9;
    ny.visible = showCity && s.day > 0.02; ny.position.set(38, 0, s.cityZ);
    lady.g.visible = s.statueZ > -1000; const settled = clamp(sinceHit / 0.5);
    lady.g.position.set(0.8 - 0.085 * (s.statueZ + 7.4), 1.95 + (s.statueZ < -20 ? 3 : 3 * clamp((-s.statueZ - 7.4) / 12.6)), s.statueZ);
    if (s.statueZ >= -7.5) { lady.g.rotation.z = 0.16 * settled; lady.head.rotation.y = -0.22 * settled; } else { lady.g.rotation.z = 0; lady.head.rotation.y = 0; }
    lady.lips.scale.y = puppet === 'statue' ? 0.35 + s.mouth * 0.8 : 0.35;
    lady.lids.forEach((l) => { l.position.y = s.cracked ? 0.42 : 0.62; });

    b.wheel.rotation.z = -s.wheel; b.needles.forEach((n, i) => { n.rotation.z = 0.9 * Math.sin(t * (0.7 + i * 0.3) + i) - s.shake * 2; });
    b.mug.position.y = 1.17 + 0.25 * Math.sin(Math.PI * clamp(sinceHit / 0.6)); b.mug.rotation.z = 1.6 * clamp(sinceHit / 0.6) * (sinceHit > 0 ? 1 : 0);

    const fright = Math.max(0, s.brow), smug = Math.max(0, -s.brow), talk = puppet === 'captain' ? s.mouth : 0;
    const bounce = 0.012 * Math.sin(t * 2.4) + talk * 0.012, spinning = Math.abs(s.wheel) > 0.4 ? 1 : 0;
    c.g.position.y = bounce; c.g.rotation.z = 0.02 * Math.sin(t * 1.3) + spinning * 0.07 * Math.sin(t * 16) * (fright > 0.5 ? 1 : 0);
    c.torso.rotation.y = -0.45 * s.head; c.head.rotation.y = -Math.PI * 0.93 * s.head; c.head.rotation.z = 0.05 * Math.sin(t * 1.7) + smug * 0.14 * s.head; c.head.rotation.x = 0.1 * s.head;
    c.head.position.set(0, 1.62 + s.head * 0.05 + sinceHitJump(sinceHit), 0); c.cap.position.y = 0.395 + 0.5 * sinceHitJump(sinceHit) * 3;
    c.eyes.forEach((e) => e.scale.setScalar(1 + 0.4 * fright - 0.12 * smug));
    c.brows.forEach((br, i) => { const k = i ? 1 : -1; br.position.y = 0.3 + 0.035 * fright; br.rotation.z = Math.PI / 2 - k * (0.35 * fright - 0.3 * smug); });
    c.mouth.scale.set(0.8 + 0.3 * talk + 0.4 * smug, 0.25 + 1.0 * talk + 0.35 * fright, 0.5);
    for (const a of c.arms) {
      const sh = V(CX + a.s * 0.34, 1.4 + bounce, 0), swing = s.wheel * 0.9;
      const ang = a.s * 1.05 + (spinning ? 0.75 * Math.sin(swing * 1.6 + (a.s > 0 ? 0 : 2)) : s.wheel);
      const grip = V(WX + Math.sin(ang) * 0.5, 1.2 + Math.cos(ang) * 0.5, -0.55);
      const wide = V(CX + a.s * 1.02, 1.62 + 0.03 * Math.sin(t * 5 + a.s), -0.12);
      const hand = grip.lerp(wide, s.open), mid = sh.clone().lerp(hand, 0.5).add(V(a.s * 0.13 * (1 - s.open), -0.13 * (1 - s.open), 0.05));
      span(a.up, sh, mid); const wrist = mid.clone().lerp(hand, 0.86); span(a.low, mid, wrist); a.elbow.position.copy(mid); a.hand.position.copy(hand);
      span(a.cuff, mid.clone().lerp(hand, 0.78), mid.clone().lerp(hand, 0.86));
    }
    bits.forEach((o, i) => {
      const on = sinceHit > 0 && sinceHit < 3; o.visible = on; if (!on) return;
      const vx = (rnd(i) - 0.5) * 3.4, vy = 0.6 + rnd(i + 50) * 2.6, vz = 1.2 + rnd(i + 80) * 3;
      o.position.set(0.5 + vx * sinceHit * 0.7, Math.max(0.05, 2 + vy * sinceHit - 4.9 * sinceHit ** 2), WALL_Z + 0.2 + vz * sinceHit); o.rotation.set(sinceHit * 9 + i, sinceHit * 7, i);
    });
    const k = s.shake * 0.11;
    camera.position.set(0.22 + k * Math.sin(t * 91), 2.15 + k * Math.sin(t * 77 + 1) + 0.012 * Math.sin(t * 0.9), 2.65 - 0.12 * s.head);
    camera.rotation.set(-0.157 + k * 0.3 * Math.sin(t * 63), 0.03, s.roll + k * 0.5 * Math.sin(t * 57), 'YXZ');
    renderer.render(scene, camera);
  };
}
const sinceHitJump = (d: number) => (d > 0 && d < 0.55 ? 0.13 * Math.sin((Math.PI * d) / 0.55) : 0);
