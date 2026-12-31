import {jinete, submarino, yurta} from '../comedia/enero';
import {bomba, misil, paracaidas} from '../comedia/enero';
import {balcones, bigBen, libertad} from '../comedia/lugares';
import {mamut} from '../comedia/fauna';
import {ballena, peces} from '../comedia/fauna';
import {corral, gallina} from '../comedia/fauna';
import {enjambre, tarro} from '../comedia/kit';
import {arbolTorre} from '../comedia/petroleo';
import {torreTesla} from '../comedia/lugares';
import {pelosDePunta} from '../comedia/tesla';
import {aurora, rayo} from '../comedia/kit';
import {estante, libro} from '../comedia/biblio';
import {estatua} from '../comedia/napoleon';
import {planet, face} from '../comedia/piezas';
import {eiffel} from '../comedia/chernobil';
import {bosque, notreDame} from '../comedia/lugares';
import {oso} from '../comedia/fauna';
import {placas} from '../comedia/fauna';
import {lunaFalsa} from '../comedia/sinluna';
import {cupula} from '../comedia/gris';
import {iceTower} from '../comedia/neander';
import {drain, neand} from '../comedia/kit';
import * as THREE from 'three';
import {canvasTex, crowd, jitter, person, train} from '../comedia/romaPiezas';
import {city, cloud, facade, nightFacade} from '../comedia/piezas';
import {morrion, penacho, piramide} from '../comedia/azteca';
import {moonBall, n1} from '../comedia/sovietica';
import {ball, box, cyl, mat, mesh, rnd} from '../comedia/world';

// Portadas de la tanda de enero: el cielo y lo que se ve de cada una.
export type Sky = {top: string; low: string; sea: string; sun: string; k: number; stars: boolean};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), P = Math.PI;
export const TANDA = {
  sovietica: {sky: {top: '#12081E', low: '#8A2230', sea: '#3A1A2A', sun: '#FFD0B0', k: 2.6, stars: true}, build: (s: THREE.Object3D) => {
    const m = moonBall(s, 7.4, true, true); m.position.set(1.4, 7.4, -22); const r = n1(s); r.fire(0.3, 1); r.g.position.set(3.1, 2.2, -5); r.g.scale.setScalar(0.27); r.g.rotation.z = -0.22;
    city(s, Array.from({length: 26}, (_, i) => [-12 + i, -1, -9 - 5 * rnd(i), 1.5, 1.6 + 2.2 * rnd(i + 4), 1.5]), [nightFacade('#3A2A3E', '#FFC98A', 0.4, 1, 4, 7), nightFacade('#4A2E3A', '#FFC98A', 0.35, 2, 4, 7)], '#3A2430');
    person(s, {coat: '#E88A3A', trim: '#C8322B', hair: '#3A2418', hat: 'none'}, ['bubble'])({x: -1.3, z: 1, t: 0.6, turn: P + 0.3, size: 1.75, brow: 0.5, mouth: 0.4, hands: [V(-0.45, 1.05, -0.3), V(0.6, 1.75, -0.35)]});
  }},
  aztecas: {sky: {top: '#7A2A3E', low: '#FFC98A', sea: '#C9A878', sun: '#FFE3B8', k: 3, stars: false}, build: (s: THREE.Object3D) => {
    piramide(s, 13, 7.6, 7).position.set(1.8, -0.2, -17); city(s, Array.from({length: 14}, (_, i) => [-15 + i * 2.4, -0.6, -27 - 3 * rnd(i), 2.3, 2.4 + 1.6 * rnd(i + 4), 2.3]), [facade('#E8CFA0', '#FFF0C8', '#6A5A5A', 0.15, 1, 4, 4), facade('#D9A98A', '#FFF0C8', '#5A5060', 0.15, 2, 4, 4)], '#A8553F');
    penacho(person(s, {coat: '#F2E6C8', trim: '#C8322B', skin: '#B87848', hair: '#1E1712', hat: 'none'}))({x: -1.2, z: 0.6, t: 0.6, turn: P + 0.2, size: 1.8, brow: -0.4, mouth: 0.2, hands: [V(-0.46, 1.05, -0.3), V(0.55, 1.6, -0.4)]}); const m = morrion(s); m.position.set(1.9, 0.35, 2); m.scale.setScalar(1.9); m.rotation.set(0.2, 0.6, 1.1);
  }},
  neandertales: {sky: {top: '#3E6E9A', low: '#EAF4FC', sea: '#DCECF8', sun: '#FFF3DC', k: 2.6, stars: false}, build: (s: THREE.Object3D) => {
    for (let i = 0; i < 9; i++) iceTower(s, -8 + 2.1 * i, -13 - 4 * rnd(i), 2.6, 4 + 4.5 * rnd(i + 3), i);
    neand(person(s, {coat: '#2C3A5E', trim: '#C8322B', skin: '#D99A74', hair: '#8A4A26', hat: 'none', collar: '#F7F2E8'}, ['beard']), '#D99A74', '#8A4A26', null)({x: -1.15, z: 2.2, t: 0.6, turn: P + 0.35, size: 2.05, brow: 0, mouth: 0.1});
    person(s, {coat: '#E88A3A', trim: '#F2E6C8', skin: '#EDA982', hair: '#3A2418', hat: 'none', longHair: true})({x: 1.3, z: 2, t: 0.6, turn: P - 0.45, size: 1.95, brow: 0.9, mouth: 0.4});
  }},
  gris: {sky: {top: '#2A2D36', low: '#9A9CA2', sea: '#7E8188', sun: '#D9DCE2', k: 2.4, stars: false}, build: (s: THREE.Object3D) => {
    cupula(s, 4.4).g.position.set(0.4, -0.4, -21); city(s, Array.from({length: 18}, (_, i) => [(i % 2 ? 1 : -1) * (5.2 + 1.2 * rnd(i)), -0.4, -3 - 2.6 * Math.floor(i / 2), 3, 4 + 1.4 * rnd(i + 5), 2.4]), [facade('#8E9198', '#A8ABB2', '#565A64', 0.1, 1, 4, 5), facade('#7C8088', '#A8ABB2', '#4E525C', 0.1, 2, 4, 5)], '#5E626A');
    for (let i = 0; i < 6; i++) { const g = person(s, {coat: ['#8A8D94', '#6E727A', '#A2A5AB'][i % 3], trim: '#4A4E56', skin: '#B8B2AE', hair: '#3A3C44', hat: 'none'}); drain(g.g)(1); g({x: (i % 2 ? 1 : -1) * (1.7 + 0.2 * i), z: 0.6 - 1.3 * i, t: 0.6 + i, turn: P, size: 1.5, brow: -0.5, mouth: 0}); }
    person(s, {coat: '#E8322E', trim: '#F2D43A', skin: '#EDA982', hair: '#3A2418', hat: 'none', longHair: true})({x: 0, z: 2.6, t: 0.6, turn: P, size: 1.45, brow: 0.7, mouth: 0.15});
  }},
  sinluna: {sky: {top: '#060816', low: '#2E3A72', sea: '#2A2E44', sun: '#FFE9C0', k: 1.7, stars: true}, build: (s: THREE.Object3D) => {
    city(s, Array.from({length: 24}, (_, i) => [-12 + i * 1.05, -1, -9 - 5 * rnd(i), 1.6, 2 + 2.6 * rnd(i + 4), 1.6]), [nightFacade('#2E3450', '#FFD98A', 0.3, 1, 4, 7), nightFacade('#3A3450', '#FFD98A', 0.25, 2, 4, 7)], '#2A2E40');
    [[1.9, 3.6, -7, 1.5, '#FFE9B0'], [-3.4, 4.6, -10, 0.9, '#FFC9D9'], [3.6, 7.6, -11, 0.8, '#CFF0FF'], [-3.8, 9.4, -13, 1.1, '#CFF0FF'], [4.6, 9.6, -13, 1, '#FFC9D9']].forEach(([x, y, z, r, c]) => lunaFalsa(s, r as number, c as string, 14).position.set(x as number, y as number, z as number));
    person(s, {coat: '#D9486A', trim: '#FFE3B0', skin: '#EDA982', hair: '#3A2418', hat: 'none', longHair: true})({x: -0.8, z: 1.6, t: 0.6, turn: P + 0.25, size: 1.8, brow: 0.7, mouth: 0.4, hands: [V(-0.46, 1.05, -0.3), V(0.55, 1.95, -0.3)]});
  }},
  pangea: {sky: {top: '#04050F', low: '#1E2A66', sea: '#0A0E24', sun: '#BFE3FF', k: 1.7, stars: true}, build: (s: THREE.Object3D) => {
    const G = placas(s, 3); G(1); const L = new THREE.PointLight('#FFFFFF', 160, 60, 1.4); L.position.set(-2, 6, 9); s.add(L); G.g.position.set(0, 2.1, -1.5); G.g.rotation.set(0.1, -P / 2 - 0.45, 0);
  }},
  peste: {sky: {top: '#5E7488', low: '#D9D2B8', sea: '#7A9A5A', sun: '#FFF1D0', k: 2.2, stars: false}, build: (s: THREE.Object3D) => {
    const n = notreDame(s, 0.62); n.position.set(0, -0.4, -7); for (let i = 0; i < 34; i++) mesh(ball(0.6), mat(i % 2 ? '#5E8F3A' : '#4F7F3A', {flatShading: true}), 9.6 * jitter(i), 1.6 + 8 * rnd(i + 3) ** 1.6 * (Math.abs(jitter(i)) > 0.2 ? 1 : 0.4), 1.75, n).scale.set(1.2, 1, 0.4);
    bosque(s, Array.from({length: 50}, (_, i) => { const a = i % 2 ? 1 : -1; return [a * (3.6 + 9 * rnd(i)), -0.4, -4 - 8 * rnd(i + 3), 0.9 + 0.6 * rnd(i + 5)]; }));
    ([[-0.95, 0.6, P + 0.35, 1.05, '#6A4226'], [1.15, 1.2, P - 0.5, 0.62, '#9A6A40']] as [number, number, number, number, string][]).forEach(([x, z, r, k, c]) => { const o = oso(s, c); o.g.position.set(x, 0, z); o.g.rotation.y = r; o.g.scale.setScalar(k); });
  }},
  bomba: {sky: {top: '#5A6AA8', low: '#FFC9A0', sea: '#B8A868', sun: '#FFF1D0', k: 2, stars: false}, build: (s: THREE.Object3D) => {
    const C = new THREE.Group(); s.add(C); C.position.set(0, 0, -4); C.scale.setScalar(0.5); C.rotation.y = -0.28;
    mesh(box(15, 1.4, 8), mat('#5A6478'), 0, 3, 0, C); mesh(box(15.4, 0.3, 8.4), mat('#C9C2B0'), 0, 3.8, 0, C);
    const e = eiffel(C, 1) as unknown as THREE.Object3D, B = new THREE.Box3().setFromObject(e); e.scale.multiplyScalar(17 / ((B.max.y - B.min.y) / 0.5)); e.position.set(0, 3.9, -0.6);
    city(C, [-6.3, -4, 4, 6.3].flatMap((x, i) => [[x, 3.9, -1.8, 2, 4.4 + 0.5 * rnd(i), 3], [x, 3.9, 1.9, 2, 3.2 + 0.4 * rnd(i + 5), 3]]), [facade('#F0E4CC', '#FFF0C8', '#6A6A7A', 0.2, 4, 5, 5), facade('#E8D8BC', '#FFF0C8', '#5E6478', 0.2, 5, 5, 5)], '#5E6A7A');
    for (const x of [-5.4, -1.8, 1.8, 5.4]) { mesh(cyl(1.7, 1.7, 0.8, 26), mat('#2A2C36'), x, 1.7, 4.1, C).rotation.x = P / 2; mesh(cyl(1, 1, 0.86, 20), mat('#C8583A'), x, 1.7, 4.1, C).rotation.x = P / 2; }
  }},
  napoleon: {sky: {top: '#0A1030', low: '#3A62B0', sea: '#1A2A5A', sun: '#CFE3FF', k: 1.8, stars: true}, build: (s: THREE.Object3D) => {
    const G = planet(s, 3, '#8FC0E0', '#3A62B0', '#F4EEDC'); G.g.position.set(0, -0.9, -2); G.g.rotation.set(0.7, face(12), 0); estatua(s, 0.6).position.set(0, 1.95, -2);
    const L = new THREE.PointLight('#FFFFFF', 90, 60, 1.4); L.position.set(-3, 7, 9); s.add(L);
  }},
  alejandria: {sky: {top: '#1A1210', low: '#6A4A38', sea: '#8A5A34', sun: '#FFE3A8', k: 1.7, stars: false}, build: (s: THREE.Object3D) => {
    for (let i = 0; i < 12; i++) { const a = i % 2 ? 1 : -1, e = estante(s, 3.4, 9.5, 11, {seed: i}); e.position.set(a * 3.1, -0.5, 1 - 3.6 * Math.floor(i / 2)); e.rotation.y = -a * P / 2; } const b = estante(s, 6, 9.5, 11, {seed: 55}); b.position.set(0, -0.5, -19);
    const l = libro(s, 0.62, 0.85); l.position.set(0.02, 1.08, 1.85); l.rotation.x = 0.45; const L = new THREE.PointLight('#FFD98A', 30, 14, 1.2); L.position.set(0, 2.3, 2.9); s.add(L);
    person(s, {coat: '#2F8A8A', trim: '#F2E6C8', skin: '#EDA982', hair: '#5A3420', hat: 'none', longHair: true})({x: 0, z: 1.1, t: 0.6, turn: P, brow: 1, mouth: 0.7, hands: [V(-0.5, 1.05, -0.62), V(0.5, 1.05, -0.62)]});
  }},
  tesla: {sky: {top: '#070A1E', low: '#2A3A7A', sea: '#2A2E4A', sun: '#CFF0FF', k: 1.6, stars: true}, build: (s: THREE.Object3D) => {
    const T = torreTesla(s, 0.62); T.g.position.set(1.5, -0.3, -5.5); T.glow(1); for (let i = 0; i < 7; i++) { const a = i / 7 * P * 2, b = rayo(s, 8, 0.05); b(0.5 + i, new THREE.Vector3(1.5 + 1.2 * Math.cos(a), 6.2, -5.5), new THREE.Vector3(1.5 + 5 * Math.cos(a), 6.6 + 2.4 * Math.sin(a), -5.5), 1, i); }
    const au = aurora(s, 60, 14, '#5FFFB0', 0); au.g.position.set(0, 13, -26); au(1, 0.8); const L = new THREE.PointLight('#8FE8FF', 60, 40, 1.2); L.position.set(1, 6, -1); s.add(L);
    const a = pelosDePunta(person(s, {coat: '#E8783A', trim: '#F7F2E8', skin: '#EDA982', hair: '#5A3420', hat: 'none'}), '#5A3420'); a({x: -0.9, z: 1.2, t: 0.6, turn: P + 0.2, size: 1.5, brow: 0.45, mouth: 0.6, hands: [V(-0.5, 1.7, -0.3), V(0.5, 1.7, -0.3)]});
  }},
  petroleo: {sky: {top: '#4A8AC0', low: '#FFE3C8', sea: '#8FB25A', sun: '#FFF1D0', k: 2.2, stars: false}, build: (s: THREE.Object3D) => {
    [[-3.4, -7, 5.4, 0.8], [0.4, -9, 7.4, 1], [3.8, -7.5, 5.8, 0.85], [-6.4, -12, 7, 0.95], [7, -13, 7.4, 0.95]].forEach(([x, z, H, r], i) => arbolTorre(s, H, r, i).position.set(x, -0.4, z));
    person(s, {coat: '#E8583A', trim: '#F7F2E8', skin: '#EDA982', hair: '#5A3420', hat: 'none', longHair: true})({x: -0.6, z: 1.6, t: 0.6, turn: P + 0.2, size: 1.45, brow: 0.7, mouth: 0.5, hands: [V(-0.46, 1.05, -0.3), V(0.55, 1.95, -0.3)]});
  }},
  sinfuego: {sky: {top: '#04060F', low: '#1A2A3A', sea: '#1E2E2A', sun: '#C8FF6A', k: 1.1, stars: true}, build: (s: THREE.Object3D) => {
    const j = tarro(s, 1.5); j.position.set(0.08, 1.05, 2.4); const L = new THREE.PointLight('#C8FF6A', 11, 16, 1.2); L.position.set(0.1, 2.1, 3.2); s.add(L);
    person(s, {coat: '#3E8E9A', trim: '#F2E6C8', skin: '#EDA982', hair: '#5A3420', hat: 'none', longHair: true})({x: 0, z: 1.2, t: 0.6, turn: P, size: 1.5, brow: 0.7, mouth: 0.35, hands: [V(-0.3, 1.1, -0.72), V(0.42, 1.1, -0.72)]});
    enjambre(s, 34, 0.06)(3, new THREE.Vector3(0, 4.4, -1), new THREE.Vector3(4, 2.6, 2.4));
  }},
  trueque: {sky: {top: '#5A9AD0', low: '#FFE3B8', sea: '#A8B86A', sun: '#FFF1D0', k: 2.2, stars: false}, build: (s: THREE.Object3D) => {
    city(s, [[-3.4, -0.4, -7, 4, 5.2, 3.6], [1.2, -0.4, -8, 4, 6.2, 3.6], [5.4, -0.4, -8, 3.6, 5, 3.6]], [facade('#E8C9A0', '#FFF0C8', '#6A5A5A', 0.25, 1, 4, 5), facade('#C9D2C8', '#FFF0C8', '#5A6068', 0.25, 3, 4, 5)], '#A8553F');
    corral(s, Array.from({length: 170}, (_, i) => [9 * jitter(i) * 1.3, 0, -5 + 7.4 * rnd(i + 200), 0.9, jitter(i) * 2])); const g = gallina(s); g.g.position.set(-1.4, 2.0, 1.75); g.g.rotation.y = P; g.g.scale.setScalar(1.2);
    person(s, {coat: '#3E8E9A', trim: '#F2E6C8', skin: '#EDA982', hair: '#5A3420', hat: 'none'})({x: -0.6, z: 1.3, t: 0.6, turn: P, size: 1.5, brow: 0.8, mouth: 0.6, hands: [V(-0.5, 1.05, -0.35), V(0.55, 1.3, -0.45)]});
  }},
  atlantida: {sky: {top: '#0A3E6A', low: '#1E8AB0', sea: '#8A9A78', sun: '#D9F6FF', k: 1.9, stars: false}, build: (s: THREE.Object3D) => {
    const M = (c: string) => mat(c), g = new THREE.Group(); s.add(g); g.position.set(0.2, -0.2, -3); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 3.1 * Math.sqrt(i / 26), H = 1.2 + 2.2 * (1.2 - r / 3.4) * (0.6 + 0.6 * rnd(i)); mesh(cyl(0.26, 0.32, H, 14), new THREE.MeshStandardMaterial({color: '#FFE3A0', emissive: '#FFB84A', emissiveIntensity: 0.35}), r * Math.cos(a), H / 2, r * Math.sin(a), g); mesh(ball(0.34), M(['#E8785A', '#7FD6D0', '#E8B83A'][i % 3]), r * Math.cos(a), H, r * Math.sin(a), g); }
    mesh(new THREE.SphereGeometry(3.9, 40, 20, 0, P * 2, 0, P / 2), new THREE.MeshStandardMaterial({color: '#BFF0FF', transparent: true, opacity: 0.24, roughness: 0.05, depthWrite: false}), 0, 0, 0, g).castShadow = false; for (let i = 0; i < 5; i++) mesh(new THREE.TorusGeometry(3.92, 0.045, 6, 50, P), M('#E8B83A'), 0, 0, 0, g).rotation.y = i * P / 5;
    const w = ballena(s); w(0.6); w.g.scale.setScalar(0.62); w.g.position.set(1.5, 4.5, -1.6); w.g.rotation.set(0, P / 2 + 0.35, 0.1); peces(s, Array.from({length: 9}, (_, i) => [3.4 * jitter(i), 1 + 3.6 * rnd(i), 0.6 + rnd(i + 3), 0.9]))(1, 4);
    person(s, {coat: '#E8483A', trim: '#F7E6B0', skin: '#EDA982', hair: '#5A3420', hat: 'none'})({x: -1.1, z: 1.7, t: 0.6, turn: P, size: 1.15, brow: 0.9, mouth: 0.6, hands: [V(-0.6, 1.9, -0.3), V(0.6, 1.9, -0.3)]});
  }},
  mamuts: {sky: {top: '#5A9AD0', low: '#DCE9F2', sea: '#E4EEF6', sun: '#FFF6E0', k: 2, stars: false}, build: (s: THREE.Object3D) => {
    city(s, [[-4.4, -0.4, -7, 4.2, 5.4, 3.6], [0, -0.4, -9, 4.4, 6, 3.6], [4.6, -0.4, -7, 4.2, 5.6, 3.6]], [facade('#E8C9A0', '#FFF0C8', '#6A5A5A', 0.25, 1, 4, 5), facade('#C9D2C8', '#FFF0C8', '#5A6068', 0.25, 3, 4, 5)], '#F2F7FB');
    const m = mamut(s, '#8A5632', 1); m(0.6, 0, 0.35, 0.3); m.g.position.set(0.75, -0.2, -0.6); m.g.rotation.y = P - 0.35; m.g.scale.setScalar(0.88);
    person(s, {coat: '#C8322B', trim: '#F2E6C8', skin: '#EDA982', hair: '#5A3420', hat: 'none'})({x: -1.55, z: 1.7, t: 0.6, turn: P, size: 1.15, brow: 1, mouth: 0.8, hands: [V(-0.55, 1.8, -0.4), V(0.55, 1.8, -0.4)]});
  }},
  covid: {sky: {top: '#4A5A9A', low: '#FFC9A0', sea: '#A8A6A4', sun: '#FFE3B8', k: 1.8, stars: false}, build: (s: THREE.Object3D) => {
    const b = balcones(s, 3, 2, '#E3C8A6', 0.8); b.g.scale.setScalar(0.72); b.g.position.set(0, -0.3, -2.4);
    ([['#C8322B', '#EDA982', '#3A2418'], ['#3E8E9A', '#C98A62', '#1E1712'], ['#E8A03A', '#F2C2A0', '#C98A3A'], ['#6A5AA8', '#EDA982', '#EDEDED']] as const).forEach(([c, k, h], i) => { person(s, {coat: c, trim: '#F2E6C8', skin: k, hair: h, hat: 'none', longHair: i % 2 === 0})({x: [-1.65, -0.6, 0.55, 1.6][i], z: [1.2, 1.7, 1.5, 1.1][i], t: 0.6 + i, turn: P, size: 1.12, brow: 0.7, mouth: 0.6, hands: [V(-0.5, 1.95, -0.3), V(0.5, 1.95, -0.3)]}); });
  }},
  carolina: {sky: {top: '#2A2A5E', low: '#FF9A6A', sea: '#6E8A4A', sun: '#FFE0B0', k: 2.1, stars: true}, build: (s: THREE.Object3D) => {
    const g = new THREE.Group(); s.add(g); g.position.set(0.1, 1.7, 0); g.rotation.z = 0.1; g.scale.setScalar(0.95); bomba(g, 1.15); paracaidas(g, 2.5, 3.6, '#F7F2E8', '#C8322B').position.y = 1.9;
    for (const [x, z, c, k, h] of [[-1.5, 1.4, '#3E6E9A', 1.1, '#C98A3A'], [1.5, 1.5, '#C8584A', 1.05, '#5A2E1A']] as const) person(s, {coat: c, trim: '#F2E6C8', skin: '#EDA982', hair: h, hat: 'none', longHair: x > 0})({x, z, t: 0.6 + x, turn: P, size: k, brow: 1, mouth: 0.8, hands: [V(-0.45, 1.75, -0.3), V(0.45, 1.75, -0.3)]});
  }},
  mongol: {sky: {top: '#4A6AA8', low: '#FFC98A', sea: '#9AB45A', sun: '#FFF0C0', k: 2.1, stars: false}, build: (s: THREE.Object3D) => {
    bigBen(s, 0.62); s.children[s.children.length - 1].position.set(2.6, -0.3, -8); for (const [x, z, c] of [[-4.4, -7, '#2F6FB0'], [6.4, -12, '#C8322B']] as const) yurta(s, 1.1, '#F2EAD8', c).position.set(x, -0.3, z);
    ([[-1.35, 0.3, '#2F6FB0', '#7A4E2E', 0.35], [0.95, 0.9, '#C8322B', '#E8DFCF', -0.25]] as const).forEach(([x, z, c, h, r], i) => { const j = jinete(s, c, h, {hat: i ? '#E8AE3C' : '#C8322B'}); j(0.6 + i, 0.3); j.g.position.set(x, -0.2, z); j.g.rotation.y = P + r; j.g.scale.setScalar(0.92); });
  }},
  toldo: {sky: {top: '#05040F', low: '#2A1626', sea: '#1A1020', sun: '#FFE0B0', k: 2.2, stars: true}, build: (s: THREE.Object3D) => {
    const e = planet(s, 2.1, '#2C86B8', '#7FA650'); e.g.position.set(0.2, 1.5, 0); e.g.rotation.set(0.35, face(5), 0); const m = canvasTex(1024, 512, (c) => { for (let i = 0; i < 24; i++) { c.fillStyle = i % 2 ? '#F2E4C4' : '#D9703A'; c.fillRect(i * 1024 / 24, 0, 44, 512); } });
    const o = new THREE.Mesh(new THREE.SphereGeometry(2.18, 60, 30, 0, 7, 0, P * 0.42), m); o.position.set(0.2, 1.5, 0); s.add(o); const sun = new THREE.Mesh(new THREE.SphereGeometry(6, 40, 30), new THREE.MeshBasicMaterial({color: '#FFB02E', fog: false, toneMapped: false})); sun.position.set(-7.5, 8.5, -16); s.add(sun); const hl = new THREE.Mesh(new THREE.SphereGeometry(6.9, 40, 30), new THREE.MeshBasicMaterial({color: '#FF8A2E', transparent: true, opacity: 0.35, side: THREE.BackSide, depthWrite: false, fog: false})); hl.position.copy(sun.position); s.add(hl);
  }},
  subma: {sky: {top: '#3FA8C0', low: '#1F6E8E', sea: '#C9B88A', sun: '#E8FAFF', k: 2, stars: false}, build: (s: THREE.Object3D) => {
    libertad(s, 0.5).position.set(2.2, -0.8, -7); const b = submarino(s, '#E8AE3C', {windows: 4, belly: '#A8702A'}); b(0.6, 0.6); b.g.position.set(-0.1, 1.6, 0.2); b.g.rotation.y = P / 2 + 0.35; b.g.scale.setScalar(0.62); const f = peces(s, [[-1.8, 3.1, 1, 0.8], [1.5, 0.6, 1.4, 0.9], [-1.4, 0.2, 1.6, 1], [1.7, 3.2, 0.6, 0.7]]); f(0, 9, 0);
  }},
  nubes: {sky: {top: '#4FA8D8', low: '#E3F4F2', sea: '#8DB85A', sun: '#FFF2C0', k: 2, stars: false}, build: (s: THREE.Object3D) => {
    const c = cloud(s, 0.42, '#FFFFFF', '#CFE6F2', 1); c.position.set(0, 3.1, -1.4); for (const e of [-1, 1]) { mesh(ball(0.24), mat('#FFFFFF', {roughness: 0.2}), e * 0.42, 3.2, 0.25, s); mesh(ball(0.12), mat('#14121A', {roughness: 0.1}), e * 0.42, 3.16, 0.44, s); mesh(box(0.42, 0.08, 0.08), mat('#6A7A90'), e * 0.42, 3.56, 0.36, s).rotation.z = -e * 0.35; } mesh(new THREE.TorusGeometry(0.13, 0.045, 8, 20), mat('#4A5468'), 0, 2.76, 0.4, s);
    ([[-1.55, -0.32], [0, 0], [1.55, 0.32]] as const).forEach(([x, r], i) => { const m = misil(s, 0.36); m.g.position.set(x, -0.2 + 0.25 * (i % 2 ? 0 : 1), 0.9); m.g.rotation.z = -x * 0.0 + (r ? r : 0); m.fire(0.3 + i, 1); });
  }},
} satisfies Record<string, {sky: Sky; build: (s: THREE.Object3D) => void}>;
export type Tanda = keyof typeof TANDA;
