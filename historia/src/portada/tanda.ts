import {iceTower} from '../comedia/neander';
import {neand} from '../comedia/kit';
import * as THREE from 'three';
import {person} from '../comedia/romaPiezas';
import {city, facade, nightFacade} from '../comedia/piezas';
import {morrion, penacho, piramide} from '../comedia/azteca';
import {moonBall, n1} from '../comedia/sovietica';
import {rnd} from '../comedia/world';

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
} satisfies Record<string, {sky: Sky; build: (s: THREE.Object3D) => void}>;
export type Tanda = keyof typeof TANDA;
