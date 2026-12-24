// Lo real siempre va en coral y con línea continua; lo imaginado, en aguamarina y a trazos.
export const C = {bg: '#130C26', sea: '#1B1238', real: '#FF6B4A', imagined: '#4DE3FF', white: '#FFF7EC', dim: '#A79CC4'};
// Zona que la interfaz de Instagram y TikTok no tapa; por debajo de y 840, nada de texto más allá de x 900.
export const SAFE = {top: 270, bottom: 1440, left: 70, right: 1010, rightLow: 890};
export type Kind = 'hook' | 'real' | 'rewind' | 'imagined';
export type Beat = {from: number; to: number; kind: Kind; text: string};
export type Episode = {
  id: string; episode: string; topic: string; coverTitle: string; coverSub: string; duration: number;
  cues: Record<string, number>; beats: Beat[]; vote: {title: string; a: string; b: string}; audio?: string;
};
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (v: number) => { const c = clamp(v); return c * c * (3 - 2 * c); };
// Interpola una lista de [segundo, valor] con suavizado en cada tramo
export const track = (t: number, keys: [number, number][], soft = true) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t0, a] = keys[i - 1], [t1, b] = keys[i];
    if (t <= t1) { const f = (t - t0) / (t1 - t0); return a + (b - a) * (soft ? ease(f) : f); }
  }
  return keys[keys.length - 1][1];
};
