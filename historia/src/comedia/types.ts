import type {Mundo} from './mundos';
import type {Lang} from './idioma';
import type {MapShot} from './MapView';
export type Line = {from: number; to: number; who: 'hook' | 'narrator' | 'captain' | 'statue' | 'black'; text: string;
  tag?: 'real' | 'imagined'; stat?: [string, string]; small?: string};
export type Comedy = {id: string; lang?: Lang; episode: string; layout?: 'subsBelow'; character?: 'captain' | 'officer'; duration: number; cues: Record<string, number>; lines: Line[]; maps?: MapShot[]; world?: Mundo | 'bridge' | 'ship' | 'dino' | 'roma' | 'internet' | 'muro' | 'chernobil' | 'once' | 'pintor'; sketch?: {from: number; to: number; brainAt: number}; audio?: string; cover?: string};
