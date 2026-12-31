import React from 'react';
import {clamp, ease, track} from '../theme';
import land from './land.json';
// Mapa animado reutilizable: cada plano del JSON trae encuadre, rutas y marcas en [longitud, latitud].
type P = [number, number];
export type MapShot = {
  from: number; to: number; center: P; ppd: number; zoomTo?: number;
  routes?: {points: P[]; at: number; dur: number; kind: 'real' | 'imagined' | 'ghost'; icon?: 'ship' | 'potato'}[];
  places?: {at: P; name: string; side: 'left' | 'right' | 'up' | 'down'; delay?: number; noDot?: boolean}[];
  measure?: {a: P; b: P; at: number};
  book?: {at: number; swap: number; old: string; now: string};
};
const INK = '#3A2414', CY = 740, COLORS = {real: '#E8452C', imagined: '#0FA3C4', ghost: '#7A5A38'};
const smooth = (pts: [number, number][]) => pts.length < 3 ? `M${pts.map((p) => p.join(' ')).join('L')}` :
  `M${pts[0].join(' ')}` + pts.slice(1).map((p, i) => { const a = pts[i], z = pts[Math.max(0, i - 1)], n = pts[Math.min(pts.length - 1, i + 2)];
    return `C${a[0] + (p[0] - z[0]) / 6} ${a[1] + (p[1] - z[1]) / 6} ${p[0] - (n[0] - a[0]) / 6} ${p[1] - (n[1] - a[1]) / 6} ${p[0]} ${p[1]}`; }).join('');
const along = (pts: [number, number][], f: number): [number, number] => {
  const L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); let d = f * L.reduce((a, b) => a + b, 0);
  for (let i = 0; i < L.length; i++) { if (d <= L[i]) { const k = d / L[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; } d -= L[i]; }
  return pts[pts.length - 1];
};
const Ship: React.FC<{flip: boolean}> = ({flip}) => (
  <g transform={`scale(${flip ? -1.25 : 1.25} 1.25)`} stroke={INK} strokeWidth="5" strokeLinejoin="round">
    <path d="M-40 8H40L30 32H-28Z" fill="#8A5228" /><path d="M0 8V-52" fill="none" /><path d="M-4 -46Q34 -26 -4 -2Z" fill="#FFF7E2" transform="translate(6 0)" /><path d="M-10 -40Q-34 -22 -10 -2Z" fill="#FFF7E2" />
  </g>
);
const Potato = () => <g stroke={INK} strokeWidth="5"><path d="M-40 6C-46 -24 -14 -36 10 -30C40 -24 48 4 34 22C16 40 -34 36 -40 6Z" fill="#D9A55B" />{[[-18, -8], [8, -14], [18, 10], [-10, 14]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.5" fill={INK} stroke="none" />)}</g>;

export const MapView: React.FC<{shot: MapShot; t: number}> = ({shot, t}) => {
  const s = t - shot.from, k = shot.ppd * track(s, [[0, 1], [shot.to - shot.from, shot.zoomTo ?? 1.08]]), xy = ([lon, lat]: P): [number, number] => [520 + (lon - shot.center[0]) * k, CY - (lat - shot.center[1]) * k];
  const step = shot.ppd > 60 ? 1 : 10, grid: string[] = [];
  for (let v = -180; v <= 180; v += step) { const [x] = xy([v, 0]), [, y] = xy([0, v]); if (x > 0 && x < 1080) grid.push(`M${x} 0V1920`); if (y > 0 && y < 1920) grid.push(`M0 ${y}H1080`); }
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, background: '#E9D3A0'}}>
      <defs><radialGradient id="vig" cx="50%" cy="42%" r="75%"><stop offset="55%" stopColor="#5A3312" stopOpacity="0" /><stop offset="100%" stopColor="#5A3312" stopOpacity=".55" /></radialGradient></defs>
      <path d={grid.join('')} stroke="#B08A50" strokeWidth="2" opacity=".45" />
      <g transform={`translate(${520 - shot.center[0] * k} ${CY + shot.center[1] * k}) scale(${k})`}><path d={land.d} fill="#C2934F" stroke={INK} strokeWidth="4" vectorEffect="non-scaling-stroke" strokeLinejoin="round" /></g>
      <rect width="1080" height="1920" fill="url(#vig)" />
      {shot.measure && s > shot.measure.at && (() => { const a = xy(shot.measure.a), b = xy(shot.measure.b), f = ease((s - shot.measure.at) / 0.6);
        return <path d={`M${a.join(' ')}L${a[0] + (b[0] - a[0]) * f} ${a[1] + (b[1] - a[1]) * f}`} stroke={COLORS.real} strokeWidth="14" strokeDasharray="4 26" strokeLinecap="round" />; })()}
      {shot.routes?.map((r, i) => { const pts = r.points.map(xy), f = clamp((s - r.at) / r.dur), id = `r${i}`, e = r.kind === 'real' && r.icon !== 'potato' ? f : ease(f); if (s < r.at) return null; const [x, y] = along(pts, e), [x0] = along(pts, Math.max(0, e - 0.02)), [x1] = along(pts, Math.min(1, e + 0.02));
        return <g key={i}><mask id={id} maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="6000" height="6000"><path d={smooth(pts)} pathLength={1} fill="none" stroke="#fff" strokeWidth="40" strokeDasharray={`${e} 2`} /></mask>
          <path d={smooth(pts)} mask={`url(#${id})`} fill="none" stroke={COLORS[r.kind]} strokeWidth={r.kind === 'ghost' ? 8 : 14} strokeLinecap="round" strokeDasharray={r.kind === 'real' ? undefined : '26 24'} opacity={r.kind === 'ghost' ? 0.7 : 1} />
          {r.icon && <g transform={`translate(${x} ${y - 14 + 4 * Math.sin(t * 4)}) rotate(${4 * Math.sin(t * 3)})`}>{r.icon === 'ship' ? <Ship flip={x1 < x0} /> : <Potato />}</g>}</g>; })}
      {shot.places?.map((p, i) => { const [x, y] = xy(p.at), f = ease((s - (p.delay ?? 0)) / 0.3); if (f <= 0) return null; const [dx, dy, an] = {left: [-26, 14, 'end'], right: [26, 14, 'start'], up: [0, -34, 'middle'], down: [0, 62, 'middle']}[p.side] as [number, number, any];
        return <g key={i} opacity={f}>{!p.noDot && <circle cx={x} cy={y} r="13" fill="#FFF7E2" stroke={INK} strokeWidth="7" />}<text x={x + dx} y={y + dy} textAnchor={an} fontSize="42" fontWeight="900" fill={INK} stroke="#F3E2B8" strokeWidth="10" paintOrder="stroke fill" strokeLinejoin="round">{p.name}</text></g>; })}
      {shot.book && s > shot.book.at && (() => { const b = shot.book, a = ease((s - b.at) / 0.35), sw = ease((s - b.swap) / 0.3);
        return <g transform={`translate(520 ${800 + 500 * (1 - a)}) rotate(${-4 + 2 * Math.sin(t)}) scale(${a})`}>
          <path d="M-230 -290H215Q240 -290 240 -265V290H-230Z" fill="#8F1D2C" stroke={INK} strokeWidth="9" /><path d="M-230 252H240V290H-230Z" fill="#FFF7E2" stroke={INK} strokeWidth="7" /><path d="M-188 -286V250" stroke={INK} strokeWidth="6" opacity=".5" />
          <text x="22" y="-185" textAnchor="middle" fontSize="56" fontWeight="900" fill="#F4C95D">HISTORIA</text><path d="M-130 -150H176" stroke="#F4C95D" strokeWidth="6" />
          <rect x="-138" y="-80" width="322" height="230" rx="18" fill="#F3E2B8" stroke={INK} strokeWidth="7" />
          <g opacity={1 - 0.55 * sw}><text x="23" y="8" textAnchor="middle" fontSize="70" fontWeight="900" fill={INK}>{b.old}</text></g><path d={`M-95 -16H${-95 + 236 * sw}`} stroke={COLORS.real} strokeWidth="13" strokeLinecap="round" opacity={sw > 0 ? 1 : 0} />
          <text x="23" y="112" textAnchor="middle" fontSize="78" fontWeight="900" fill="#0B7F9B" opacity={sw} transform={`translate(0 ${20 * (1 - sw)})`}>{b.now}</text></g>; })()}
    </svg>
  );
};
