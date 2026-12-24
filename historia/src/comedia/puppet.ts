import * as THREE from 'three';
import {ball, box, cyl, mat, mesh, span} from './world';
// Muñeco reutilizable: cada personaje histórico es una combinación de colores, pelo y sombrero.
export type Look = {coat: string; trim: string; skin?: string; hair: string; hat: 'bonnet' | 'beanie' | 'none'; hatColor?: string; moustache?: boolean; longHair?: boolean; collar?: string};
export type Pose = {x: number; z: number; y?: number; head: number; brow: number; mouth: number; hands: [THREE.Vector3, THREE.Vector3]; t: number; seed?: number; nod?: number; yaw?: number; blink?: boolean};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// La cara mira a -z (de espaldas a la cámara); head = 1 la gira hacia la cámara
export function puppet(scene: THREE.Object3D, k: Look) {
  const COAT = mat(k.coat, {roughness: 0.9}), TRIM = mat(k.trim, {roughness: 0.7}), SKIN = mat(k.skin ?? '#EDA982', {roughness: 0.6}), HAIR = mat(k.hair, {roughness: 0.95});
  const HAT = mat(k.hatColor ?? k.coat, {roughness: 0.9}), WHITE = mat('#FFFFFF', {roughness: 0.4}), BLACK = mat('#0C0C12', {roughness: 0.4});
  const root = new THREE.Group(), torso = new THREE.Group(), head = new THREE.Group(); scene.add(root); root.add(torso, head); head.position.y = 1.62;
  mesh(new THREE.CapsuleGeometry(0.31, 0.55, 8, 28), COAT, 0, 1.12, 0, torso).scale.set(1.08, 1, 0.82);
  mesh(cyl(0.34, 0.46, 0.95), COAT, 0, 0.42, 0, torso).scale.z = 0.82;
  mesh(cyl(0.352, 0.352, 0.07), TRIM, 0, 0.9, 0, torso).scale.z = 0.84;
  if (k.collar) { const c = mesh(new THREE.TorusGeometry(0.2, 0.085, 12, 30), mat(k.collar, {roughness: 1}), 0, 1.5, 0, torso); c.rotation.x = Math.PI / 2; c.scale.set(1.25, 1, 1); }
  mesh(cyl(0.13, 0.17, 0.14), SKIN, 0, 1.56, 0, torso);
  mesh(ball(0.235), SKIN, 0, 0.18, 0, head).scale.set(1, 1.14, 0.98);
  mesh(ball(0.228), HAIR, 0, k.longHair ? 0.17 : 0.24, 0.05, head).scale.set(1.04, 1, 0.92);
  if (k.longHair) for (const s of [-1, 1]) mesh(ball(0.11), HAIR, s * 0.19, 0.09, 0.02, head).scale.set(0.7, 1.5, 1.05);
  else for (const s of [-1, 1]) mesh(ball(0.062), SKIN, s * 0.245, 0.16, -0.01, head).scale.set(0.6, 1.15, 0.9);
  mesh(ball(0.2), SKIN, 0, 0, -0.1, head).scale.set(0.88, 0.85, 0.85);
  mesh(ball(0.058), mat('#E58A6B'), 0, 0.15, -0.26, head);
  if (k.moustache) for (const s of [-1, 1]) { const m = mesh(ball(0.07), HAIR, s * 0.062, 0.09, -0.24, head); m.scale.set(1.25, 0.55, 0.6); m.rotation.z = s * 0.3; }
  const mouth = mesh(ball(0.05), mat('#5A1420'), 0, 0.02, -0.262, head);
  const eyes: THREE.Object3D[] = [], brows: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 0.085, 0.215, -0.2); head.add(e); eyes.push(e);
    mesh(ball(0.062), WHITE, 0, 0, 0, e).scale.z = 0.6; mesh(ball(0.026), BLACK, 0, 0, -0.034, e).scale.z = 0.5;
    brows.push(mesh(new THREE.CapsuleGeometry(0.018, 0.085, 4, 10), HAIR, s * 0.09, 0.3, -0.232, head));
  }
  if (k.hat === 'bonnet') { mesh(cyl(0.25, 0.25, 0.09), HAT, 0, 0.39, 0, head); mesh(ball(0.31), HAT, 0, 0.47, 0.02, head).scale.set(1, 0.36, 1); }
  if (k.hat === 'beanie') { mesh(ball(0.25), HAT, 0, 0.3, 0.02, head).scale.set(1.02, 0.95, 1.02); mesh(new THREE.TorusGeometry(0.235, 0.035, 10, 28), TRIM, 0, 0.33, 0.01, head).rotation.x = Math.PI / 2; }
  const arms = [-1, 1].map((s) => ({s, up: mesh(cyl(0.085, 0.1, 1), COAT, 0, 0, 0, scene), low: mesh(cyl(0.07, 0.085, 1), COAT, 0, 0, 0, scene), elbow: mesh(ball(0.09), COAT, 0, 0, 0, scene),
    hand: mesh(ball(0.078), SKIN, 0, 0, 0, scene), cuff: mesh(cyl(0.084, 0.084, 1), TRIM, 0, 0, 0, scene)}));
  return Object.assign((p: Pose) => {
    const y = (p.y ?? 0) + 0.012 * Math.sin(p.t * 2.4 + (p.seed ?? 0)) + 0.012 * p.mouth, fright = Math.max(0, p.brow), smug = Math.max(0, -p.brow);
    root.position.set(p.x, y, p.z); root.rotation.z = 0.02 * Math.sin(p.t * 1.3 + (p.seed ?? 0));
    torso.rotation.y = -0.45 * p.head; head.rotation.set(0.1 * p.head + (p.nod ?? 0), -Math.PI * 0.93 * p.head + (p.yaw ?? 0), 0.05 * Math.sin(p.t * 1.7 + (p.seed ?? 0)) + smug * 0.14 * p.head);
    eyes.forEach((e) => e.scale.setScalar(1 + 0.4 * fright - 0.12 * smug)); if (p.blink && fright < 0.6 && (p.t + 1 + (p.seed ?? 0) * 0.9) % 3.1 < 0.13) eyes.forEach((e) => { e.scale.y *= 0.12; });
    brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = 0.3 + 0.035 * fright + (i ? 0.045 : 0.01) * smug; b.rotation.z = Math.PI / 2 - s * (0.35 * fright + 0.12 * smug); });
    mouth.scale.set(0.8 + 0.3 * p.mouth + 0.4 * smug, 0.25 + p.mouth + 0.35 * fright, 0.5);
    for (const a of arms) {
      const hand = p.hands[a.s < 0 ? 0 : 1], sh = V(p.x + a.s * 0.34, 1.4 + y, p.z), mid = sh.clone().lerp(hand, 0.5).add(V(a.s * 0.08, -0.08, 0.04));
      span(a.up, sh, mid); span(a.low, mid, mid.clone().lerp(hand, 0.86)); a.elbow.position.copy(mid); a.hand.position.copy(hand); span(a.cuff, mid.clone().lerp(hand, 0.76), mid.clone().lerp(hand, 0.86));
    }
  }, {root, head, torso});
}
