import * as THREE from 'three';
import {clamp, ease, track} from '../theme';
import {puppet} from './puppet';
import {ball, box, cyl, mat, mesh, rnd} from './world';
// Cubierta de una nao vista desde detrás del protagonista. En 1492 no había timón de rueda: apoya las manos en la baranda.
type Q = Record<string, number>;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const pulse = (t: number, a: number, b: number, r = 0.3) => ease((t - a) / r) * ease((b - t) / r);
const WOOD = mat('#8A5228', {roughness: 0.75}), WOOD2 = mat('#5E3519', {roughness: 0.8}), SAIL = mat('#F3E6C4', {roughness: 0.95, side: THREE.DoubleSide}), RED = mat('#C8322B', {roughness: 0.9, side: THREE.DoubleSide});

const sailGeo = (w: number, h: number, belly: number) => {
  const g = new THREE.PlaneGeometry(w, h, 18, 18), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w * 2, v = p.getY(i) / h * 2; p.setZ(i, -belly * (1 - u * u) * (1 - v * v * 0.8)); }
  g.computeVertexNormals(); return g;
};
function caravel(scene: THREE.Object3D) {
  const g = new THREE.Group(); scene.add(g);
  const s = new THREE.Shape(); s.moveTo(-5, 0); s.lineTo(4.6, 0); s.quadraticCurveTo(6.4, 1.6, 7, 3.4); s.lineTo(4, 2.5); s.lineTo(-3, 2.5); s.lineTo(-3.3, 4); s.lineTo(-6.2, 4.4); s.closePath();
  const hull = mesh(new THREE.ExtrudeGeometry(s, {depth: 3, bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.5, bevelSegments: 2}), WOOD2, 0, -1, -1.5, g); hull.castShadow = false;
  for (const [x, h, w] of [[2.4, 9, 4.6], [-1.6, 10.5, 5.6], [-4.6, 7.5, 3]] as const) {
    mesh(cyl(0.12, 0.17, h), WOOD, x, h / 2 + 1, 0, g); const q = mesh(sailGeo(w, h * 0.55, 0.9), SAIL, x + 0.3, h * 0.62 + 1, 0, g); q.rotation.y = -Math.PI / 2 + 0.5;
  }
  g.traverse((o) => { o.castShadow = o.receiveShadow = false; }); return g;
}

export function buildShip(canvas: HTMLCanvasElement, w: number, h: number) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true});
  renderer.setPixelRatio(1); renderer.setSize(w, h, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, w / h, 0.05, 900); scene.fog = new THREE.Fog('#ffffff', 60, 230);
  const hemi = new THREE.HemisphereLight('#CFE6FF', '#8A5A34', 1.3); scene.add(hemi);
  const key = new THREE.DirectionalLight('#FFE2B0', 2.6); key.position.set(4, 7, 5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
  Object.assign(key.shadow.camera, {left: -6, right: 6, top: 7, bottom: -5, near: 0.5, far: 24}); scene.add(key);
  const lamp = new THREE.PointLight('#FFB45E', 0, 9, 1.5); lamp.position.set(1.05, 1.75, -0.55); scene.add(lamp);

  // Cielo, mar, sol, luna, estrellas, nubes y tierra: todo gira junto cuando el barco vira
  const out = new THREE.Group(); scene.add(out);
  const skyMat = new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false, uniforms: {a: {value: new THREE.Color()}, b: {value: new THREE.Color()}},
    vertexShader: 'varying float y;void main(){y=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;uniform vec3 a;uniform vec3 b;void main(){gl_FragColor=vec4(mix(a,b,smoothstep(-.02,.42,y)),1.);\n#include <colorspace_fragment>\n}'});
  mesh(new THREE.SphereGeometry(600, 32, 24), skyMat, 0, 0, 0, out).receiveShadow = false;
  const seaGeo = new THREE.PlaneGeometry(520, 520, 150, 150); seaGeo.rotateX(-Math.PI / 2); const base = (seaGeo.attributes.position.array as Float32Array).slice();
  const seaMat = mat('#1F86A8', {flatShading: true, roughness: 0.45}); const sea = mesh(seaGeo, seaMat, 0, -4.6, 0, out); sea.castShadow = sea.receiveShadow = false;
  const basic = (c: string) => new THREE.MeshBasicMaterial({color: c, fog: false, toneMapped: false, transparent: true});
  const sun = mesh(new THREE.CircleGeometry(24, 40), basic('#FFF3C4'), -122, 66, -430, out), moon = mesh(new THREE.CircleGeometry(17, 40), basic('#F6F1DC'), -112, 104, -430, out);
  const sp: number[] = []; for (let i = 0; i < 500; i++) { const a = rnd(i) * Math.PI * 2, e = 0.03 + rnd(i + 900) * 1.1; sp.push(500 * Math.cos(e) * Math.sin(a), 500 * Math.sin(e), 500 * Math.cos(e) * Math.cos(a)); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const starMat = new THREE.PointsMaterial({color: '#fff', size: 3.4, sizeAttenuation: false, fog: false, transparent: true}); out.add(new THREE.Points(sg, starMat));
  const cloudMat = new THREE.MeshStandardMaterial({color: '#fff', roughness: 1, fog: false, emissive: '#fff', emissiveIntensity: 0.25});
  for (let i = 0; i < 11; i++) { const a = i * 0.571 + 0.32, c = new THREE.Group(); c.position.set(400 * Math.sin(a), 44 + 70 * rnd(i + 3), -400 * Math.cos(a)); c.rotation.y = -a; out.add(c);
    for (let k = 0; k < 4; k++) { const b = mesh(ball(13 + 9 * rnd(i * 5 + k)), cloudMat, (k - 1.5) * 18, 5 * rnd(k + i), 0, c); b.scale.y = 0.5; b.castShadow = b.receiveShadow = false; } }
  const land = new THREE.Group(); out.add(land); const landMat = mat('#24503F', {flatShading: true, fog: false}), sand = mat('#D8C79A', {fog: false});
  mesh(new THREE.SphereGeometry(1, 40, 12), sand, 12, -5.5, -190, land).scale.set(88, 3.4, 16);
  for (let i = 0; i < 34; i++) { const x = -58 + i * 4.2 + 3 * rnd(i); mesh(new THREE.IcosahedronGeometry(3.2 + 2.6 * rnd(i + 7), 1), landMat, x, -3 + 3.4 * Math.sin(Math.PI * (i + 1) / 35), -184 + 6 * rnd(i + 70), land); }
  land.traverse((o) => { o.castShadow = o.receiveShadow = false; });

  // Barco: baranda del castillo de popa, cubierta, borda, palo y vela mayor
  const D = -0.75; mesh(box(6, 0.1, 5), WOOD, 0, -0.05, 1.4, scene);
  for (let i = -8; i <= 8; i++) mesh(box(0.02, 0.012, 5), WOOD2, i * 0.34, 0.005, 1.4, scene);
  mesh(box(6, 0.1, 0.2), WOOD, 0, 1, -0.95, scene); mesh(box(6, 0.07, 0.14), WOOD2, 0, 0.32, -0.95, scene);
  for (let i = -9; i <= 9; i++) mesh(cyl(0.035, 0.05, 1), WOOD2, i * 0.31, 0.5, -0.95, scene);
  const deck = new THREE.Shape(); deck.moveTo(-3.1, 0); deck.lineTo(3.1, 0); deck.quadraticCurveTo(3.2, 7, 0, 11); deck.quadraticCurveTo(-3.2, 7, -3.1, 0);
  const dk = mesh(new THREE.ExtrudeGeometry(deck, {depth: 0.2, bevelEnabled: false}), mat('#A8703F'), 0, D - 0.2, -1.05, scene); dk.rotation.x = -Math.PI / 2;
  const edge = deck.getPoints(26).slice(1); for (let i = 1; i < edge.length; i++) { const a = edge[i - 1], b = edge[i], L = a.distanceTo(b), m = mesh(box(L + 0.05, 0.75, 0.12), i % 2 ? WOOD : WOOD2, (a.x + b.x) / 2, D + 0.36, -1.05 - (a.y + b.y) / 2, scene); m.rotation.y = Math.atan2(b.y - a.y, b.x - a.x); }
  const rig = new THREE.Group(); scene.add(rig); rig.position.set(0.95, 0, -6.4);
  mesh(cyl(0.13, 0.19, 12), WOOD2, 0, 5, 0, rig); const yard = mesh(cyl(0.07, 0.07, 5.6), WOOD2, 0, 7.42, 0.95, rig); yard.rotation.z = Math.PI / 2;
  const sail = mesh(sailGeo(4.9, 4.4, 0.7), SAIL, 0, 5.2, 0.95, rig);
  for (const [cw, ch] of [[0.42, 2.1], [2.1, 0.42]]) { const g = new THREE.PlaneGeometry(cw, ch, 10, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 2.45, v = (p.getY(i) - 0.45) / 2.2; p.setZ(i, -0.7 * (1 - u * u) * (1 - v * v * 0.8) + 0.03); } g.computeVertexNormals(); mesh(g, RED, 0, 4.75, 0.95, rig); }
  sail.castShadow = false; rig.traverse((o) => { o.castShadow = false; });
  const rope = new THREE.LineBasicMaterial({color: '#4A2E17'}); for (const s of [-1, 1]) for (const k of [0, 0.45, 0.9]) scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(s * 3.05, D + 0.7, -4.6 - k), V(0.95, 8.6, -6.4)]), rope));
  // farol, reloj de arena y cuaderno sobre la baranda
  mesh(cyl(0.1, 0.12, 0.05), WOOD2, 1.05, 1.08, -0.95, scene); const flame = mesh(cyl(0.075, 0.075, 0.2), new THREE.MeshBasicMaterial({color: '#FFD27A'}), 1.05, 1.2, -0.95, scene); flame.castShadow = false; mesh(new THREE.ConeGeometry(0.13, 0.12, 12), WOOD2, 1.05, 1.36, -0.95, scene);
  const glass = mat('#F0D9A0'); for (const s of [0, 1]) { const c = mesh(new THREE.ConeGeometry(0.06, 0.11, 14), glass, 0.68, 1.12 + s * 0.11, -0.95, scene); c.rotation.x = s ? Math.PI : 0; } for (const y of [1.06, 1.29]) mesh(cyl(0.075, 0.075, 0.02), WOOD2, 0.68, y, -0.95, scene);

  const colon = puppet(scene, {coat: '#7A1F2B', trim: '#D9A441', hair: '#D8D0C2', longHair: true, hat: 'bonnet', hatColor: '#2A2230', collar: '#3A2A22'});
  const crew = ([['#E8DCC0', '#B3372E', '#3A2416', 0.55, -3.5], ['#4F7A8C', '#D98B2B', '#1E1612', 1.35, -3.9], ['#B98A4A', '#3F6B4A', '#5A3018', 2.05, -3.4], ['#8C5A6B', '#C9B27A', '#2A1A12', 0.95, -4.9]] as const)
    .map(([coat, hatColor, hair, x, z], i) => ({x, z, i, move: puppet(scene, {coat, trim: '#4A3220', hair, hat: i === 3 ? 'none' : 'beanie', hatColor, moustache: i !== 1})}));
  const pinta = caravel(scene), nina = caravel(scene);
  // Tortilla del remate y las motas en que se deshace
  const plate = new THREE.Group(); scene.add(plate); mesh(cyl(0.3, 0.2, 0.035), mat('#F6F3EA', {roughness: 0.35}), 0, 0, 0, plate); mesh(new THREE.TorusGeometry(0.29, 0.014, 8, 40), mat('#3C6FA8'), 0, 0.02, 0, plate).rotation.x = Math.PI / 2;
  const omelette = new THREE.Group(); plate.add(omelette); mesh(cyl(0.225, 0.225, 0.1, 40), mat('#F2B632', {roughness: 0.6}), 0, 0.075, 0, omelette); const crust = mesh(cyl(0.215, 0.228, 0.02, 40), mat('#D98A2B', {roughness: 0.6}), 0, 0.132, 0, omelette); crust.castShadow = false;
  for (let i = 0; i < 9; i++) mesh(ball(0.03), mat('#A85F1C'), 0.16 * Math.sqrt(rnd(i)) * Math.cos(i * 2.4), 0.138, 0.16 * Math.sqrt(rnd(i)) * Math.sin(i * 2.4), omelette).scale.y = 0.25;
  const bits = Array.from({length: 26}, (_, i) => mesh(ball(0.022 + 0.02 * rnd(i)), mat(i % 2 ? '#F2B632' : '#FFE59A'), 0, -9, 0, scene));

  const col = (a: string, b: string, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), k);
  return (real: number, q: Q, talking: boolean) => {
    // Durante el rebobinado la escena vuelve hacia atrás
    const back = real >= q.rewind && real < q.take2, t = back ? track(real, [[q.rewind, q.rewind], [q.take2, q.protest]]) : real;
    const night = back ? (real < q.rewind + 1 ? 1 - ease((real - q.rewind) / 1) : 0) : real >= q.night && real < q.rewind ? 1 : 0;
    const turn = real >= q.take2 ? ease((real - q.turn) / 3.6) : 0, heel = real >= q.take2 ? pulse(real, q.turn, q.turn + 3.6, 1) : 0, dusk = real >= q.map2 ? 1 : 0;
    const angry = back ? 0.4 : real < q.take2 ? pulse(real, q.protest, q.decide + 1.2, 0.4) : 0, cheer = real >= q.take2 ? pulse(real, q.turn + 0.3, q.shrug, 0.4) : pulse(real, q.night + 2, q.rewind, 0.4);
    const sly = real < q.rewind ? pulse(real, q.lie, q.decide - 0.1) : 0, shrug = pulse(real, q.shrug, q.map2 + 0.3, 0.25), dish = pulse(real, q.punch, q.ask, 0.35), gone = real >= q.vanish ? real - q.vanish : 0;
    const point = back ? 0 : real < q.rewind ? pulse(real, q.decide + 0.9, q.night - 0.2, 0.4) : 0;

    out.rotation.y = -Math.PI * turn; land.visible = night > 0; sun.visible = night < 0.5; moon.visible = night > 0.5; starMat.opacity = night; cloudMat.color = col('#FFFFFF', '#2A3358', night); cloudMat.emissiveIntensity = 0.25 * (1 - night);
    const low = night > 0 ? col('#BFE6F2', '#33487F', night) : col('#BFE6F2', '#FFC58F', dusk), top = night > 0 ? col('#3E9BD6', '#0B1233', night) : col('#3E9BD6', '#6C7FC4', dusk);
    skyMat.uniforms.a.value = low; skyMat.uniforms.b.value = top; scene.fog!.color.copy(low); seaMat.color = col('#1F86A8', '#1B3C74', night);
    hemi.intensity = 1.3 - 0.75 * night; key.intensity = 2.6 - 1.7 * night; key.color = col('#FFE2B0', '#9DB8FF', night); lamp.intensity = 5 * night;
    const p = seaGeo.attributes.position, c = Math.cos(out.rotation.y), s = Math.sin(out.rotation.y), go = t * 5;
    for (let i = 0; i < p.count; i++) { const x = base[i * 3], z = base[i * 3 + 2], u = x * c + z * s, v = -x * s + z * c - go; p.setY(i, 0.42 * Math.sin(u * 0.21 + t) + 0.45 * Math.sin(v * 0.27 + u * 0.08) + 0.25 * Math.sin(u * 0.47 - v * 0.19)); }
    p.needsUpdate = true;
    const swing = Math.sin(Math.PI * turn);
    pinta.position.set(-19 - 30 * swing, -4.6 + 0.35 * Math.sin(t * 1.1), -62 + 18 * swing); pinta.rotation.set(0, Math.PI / 2 - 0.35 - 1.2 * swing, 0.03 * Math.sin(t)); nina.position.set(17 + 26 * swing, -4.6 + 0.35 * Math.sin(t * 1.2 + 2), -50 + 12 * swing); nina.rotation.set(0, Math.PI / 2 + 0.4 - 1.2 * swing, 0.03 * Math.sin(t + 1));
    rig.rotation.z = 0.012 * Math.sin(t * 1.1);

    const X = -0.42, head = Math.max(0.93 * sly, shrug, dish), rest = [V(X - 0.42, 1.09, -0.9), V(X + 0.5, 1.09, -0.9)] as const;
    const left = rest[0].clone().lerp(V(X - 0.86, 1.52, 0.02), Math.max(shrug, 0.6 * dish)), right = rest[1].clone().lerp(V(X + 0.95, 1.75, -0.8), point).lerp(V(X + 0.92, 1.52, 0.02), shrug).lerp(V(0.38, 1.46, 0.3), dish);
    colon({x: X, z: 0, head, t, mouth: talking ? 0.35 + 0.65 * Math.abs(Math.sin(real * 13) * Math.sin(real * 5.3 + 1)) : 0, brow: gone ? ease(gone / 0.2) : sly || shrug ? -Math.max(sly, shrug) : 0, hands: [left, right]});
    for (const m of crew) {
      const a = Math.max(angry, cheer), b = t * 7 + m.i * 1.9, hop = a * 0.09 * Math.abs(Math.sin(b)), up = (k: number) => D + 1.1 + a * (0.62 + 0.2 * Math.sin(b + k));
      m.move({x: m.x, z: m.z, y: D + hop, head: night ? 0 : 1, t, seed: m.i * 2, brow: angry > 0.2 ? 0.8 * angry : 0, mouth: a * Math.abs(Math.sin(t * 9 + m.i * 2)), hands: [V(m.x - 0.42, up(0), m.z + 0.12), V(m.x + 0.42, up(2), m.z + 0.12)]});
    }
    plate.visible = dish > 0.02; plate.scale.setScalar(Math.max(0.01, dish)); plate.position.copy(right).add(V(0.1, 0.1, 0.02)); plate.rotation.x = 0.42; omelette.scale.setScalar(gone ? Math.max(0.001, 1 - ease(gone / 0.18)) : 1);
    bits.forEach((o, i) => { o.visible = gone > 0 && gone < 1.1; const a = i * 2.4, r = 0.75 * Math.sqrt(gone) * (0.4 + rnd(i + 9)); o.position.copy(plate.position).add(V(Math.cos(a) * r, 0.1 + Math.sin(a) * r * 0.8 + 0.2 * gone, 0.1)); o.scale.setScalar(clamp(1.1 - gone)); });
    camera.position.set(0.22, 2.15 + 0.03 * Math.sin(real * 0.9), 2.65 - 0.12 * head); camera.rotation.set(-0.157, 0.03, 0.012 * Math.sin(real * 0.8) + 0.07 * heel, 'YXZ');
    renderer.render(scene, camera);
  };
}
