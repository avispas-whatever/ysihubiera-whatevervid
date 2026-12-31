import React from 'react';
import {C, clamp, ease, Episode, track} from '../theme';

// Vista desde arriba y a escala: una unidad = un metro, y crece hacia delante, proa en y. El iceberg está en y = 0.
// 457 m = 500 yardas (informe británico). Un minuto antes, a 22 nudos (679 m/min): 457 + 679 = 1136 m.
const SIGHT = -457, FORK = -1136, NY = 760, LEN = 269, BEAM = 30;
const REAL_END = 150;
const xReal = (y: number) => -16 * ease((y + 330) / 330);
const xImg = (y: number) => -250 * ease((y + 1050) / 850);

type Cam = {x: number; y: number; z: number; wide: number};
// Pantalla: el punto (x, y) de la cámara cae en (470, 1180). "wide" abre la separación horizontal en el plano final.
const project = (c: Cam) => (x: number, y: number): [number, number] => [470 + (x - c.x) * c.z * c.wide, 1180 - (y - c.y) * c.z];

export const bowY = (t: number, q: Record<string, number>) => t < q.rewind
  ? track(t, [[0, -960], [q.sight, SIGHT], [q.turn, -330], [q.impact, 0], [q.impact + 2.2, REAL_END]], false)
  : t < q.fork ? track(t, [[q.rewind, REAL_END], [q.fork, FORK]])
  : track(t, [[q.go, FORK], [q.clear, 260], [q.arrive + 1.3, NY - 20]]);

const hhmm = (m: number) => { const v = ((Math.floor(m) % 1440) + 1440) % 1440; return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`; };
export const titanicClock = (t: number, {cues: q}: Episode) => {
  const M = 23 * 60 + 40;
  if (t < q.impact + 0.6) return hhmm(M);
  if (t < q.rewind) return hhmm(track(t, [[q.impact + 0.6, M], [q.sunk - 0.4, M + 160]]));
  if (t < q.arrive) return hhmm(track(t, [[q.rewind, M + 160], [q.fork - 0.3, M - 1]]) + 1e-6);
  if (t < q.twist) return '17 de abril';
  if (t < q.rule) return '1912';
  return t < q.end ? '1914' : '¿Y entonces?';
};

// Sin focos: el Titanic no llevaba reflectores
const Ship: React.FC = () => (
  <g>
    <path d={`M0 0C${BEAM / 2} 34 ${BEAM / 2} 60 ${BEAM / 2} 90V${LEN - 26}Q${BEAM / 2} ${LEN} 0 ${LEN}Q${-BEAM / 2} ${LEN} ${-BEAM / 2} ${LEN - 26}V90C${-BEAM / 2} 60 ${-BEAM / 2} 34 0 0Z`} fill="#2A1D4D" stroke={C.white} strokeWidth="4" />
    <rect x="-8" y="62" width="16" height="164" rx="7" fill={C.white} />
    {[84, 121, 158, 195].map((y) => <ellipse key={y} cx="0" cy={y} rx="6" ry="9" fill="#E9A23B" stroke="#2A1D4D" strokeWidth="3" />)}
    <circle cx="0" cy="36" r="4" fill={C.white} />
  </g>
);

const Berg: React.FC = () => (
  <g strokeLinejoin="round">
    <path d="M-100 6L-86 -58L-34 -74L-8 -122L62 -104L82 -58L134 -36L112 34L70 58L44 112L-22 92L-64 104Z" fill="#7FA8E8" opacity=".28" />
    <path d="M-74 4L-58 -40L-22 -48L4 -92L48 -76L56 -36L98 -18L78 26L42 36L24 80L-20 58L-52 62Z" fill="#C4DAFA" />
    <path d="M4 -92L48 -76L56 -36L98 -18L78 26L42 36L24 80L14 6Z" fill="#9DBDEE" />
    <path d="M56 -36L98 -18L78 26L42 36L14 6Z" fill="#B7D0F7" />
    <path d="M-58 -40L-22 -48L4 -92L14 6L-28 -6Z" fill="#FFFFFF" />
    <path d="M-74 4L-28 -6L14 6L24 80L-20 58L-52 62Z" fill="#DCEBFF" />
  </g>
);

const line = (P: ReturnType<typeof project>, fx: (y: number) => number, a: number, b: number) => {
  const n = 70; let d = '';
  for (let i = 0; i <= n; i++) { const y = a + ((b - a) * i) / n, [px, py] = P(fx(y), y); d += `${i ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`; }
  return d;
};

const Station: React.FC<{p: [number, number]; label: string; color: string; o?: number; left?: boolean}> = ({p, label, color, o = 1, left}) => (
  <g opacity={o}>
    <circle cx={p[0]} cy={p[1]} r="17" fill={C.bg} stroke={color} strokeWidth="8" />
    <text x={p[0] + (left ? -36 : 36)} y={p[1] + 13} textAnchor={left ? 'end' : 'start'} fontSize="38" fontWeight="900" fill={color} stroke={C.bg} strokeWidth="10" paintOrder="stroke">{label}</text>
  </g>
);

// Un punto por persona: 57 columnas, orden fijo
const COLS = 57, TOTAL = 2201;
const Dots: React.FC<{lit: number; on: string; off: string; legend: [string, string][]; o: number}> = ({lit, on, off, legend, o}) => {
  let a = '', b = '';
  for (let i = 0; i < TOTAL; i++) {
    const x = 78 + (i % COLS) * 14.3, y = 822 + Math.floor(i / COLS) * 14.3, d = `M${(x - 4.6).toFixed(1)} ${y.toFixed(1)}a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0`;
    if (i < lit) a += d; else b += d;
  }
  let lx = 72;
  return (
    <g opacity={o}>
      <path d={b} fill={off} /><path d={a} fill={on} />
      {legend.map(([text, color]) => { const x = lx; lx += 62 + text.length * 22; return (
        <g key={text}><circle cx={x + 12} cy={766} r="12" fill={color} /><text x={x + 36} y={779} fontSize="36" fontWeight="800" fill={C.white}>{text}</text></g>); })}
    </g>
  );
};

export const Titanic: React.FC<{t: number; ep: Episode}> = ({t, ep}) => {
  const q = ep.cues, by = bowY(t, q), after = t >= q.fork;
  const wideShot = ease((t - q.end + 0.2) / 0.7);
  const follow: Cam = {
    x: track(t, [[q.go, 0], [q.clear, -130], [q.arrive + 1, -200]]),
    y: by + track(t, [[q.sight - 0.6, 60], [q.sight + 0.2, 0], [q.impact, -90], [q.rewind, -90], [q.fork, 70], [q.go, 70], [q.clear, -60], [q.arrive + 1, 0]]),
    z: track(t, [[0, 0.47], [q.sight - 0.8, 0.52], [q.sight + 0.2, 1], [q.rewind, 1], [q.fork, 0.42], [q.go, 0.42], [q.clear, 0.72], [q.arrive + 1, 0.8]]), wide: 1,
  };
  const wide: Cam = {x: -70, y: -1215, z: 0.19, wide: 5.6};
  const mix = (k: keyof Cam) => follow[k] + (wide[k] - follow[k]) * wideShot;
  const cam: Cam = {x: mix('x'), y: mix('y'), z: mix('z'), wide: mix('wide')};
  const P = project(cam);
  const hit = clamp(1 - (t - q.impact) / 0.7) * (t >= q.impact ? 1 : 0);
  const shake = hit * 14 * Math.sin(t * 70);
  const fx = after ? xImg : xReal;
  const [bx, byy] = P(fx(by), by), [tx, ty] = P(fx(by - 60), by - 60);
  const angle = (Math.atan2(bx - tx, ty - byy) * 180) / Math.PI;
  const sink = t < q.rewind ? 1 - ease((t - q.sunk + 1.8) / 1.5) : 1;
  // Los puntos ocupan la escena por turnos y la atenúan
  const dots = Math.max(ease((t - q.sunk) / 0.4) * ease((q.rewind - t) / 0.3), ease((t - q.arrive - 1.2) / 0.4) * ease((q.end - t) / 0.4));
  const [bgx, bgy] = P(80, 30);
  const waves = [];
  for (let r = -56; r <= 40; r++) for (let k = -24; k <= 24; k++) {
    const wx = k * 170 + ((r * 97) % 150), wy = r * 62 + ((k * 53) % 40), [px, py] = P(wx / cam.wide, wy);
    if (px > -80 && px < 1160 && py > 600 && py < 1980) waves.push(<path key={`${r},${k}`} d={`M${px} ${py}q${13 * cam.z} ${-9 * cam.z} ${26 * cam.z} 0t${26 * cam.z} 0`} />);
  }
  // Distancia del aviso, acotada al lado de la línea
  const measure = (from: number, label: string, o: number, color: string) => {
    if (o <= 0) return null;
    const [, y0] = P(0, from), [x, y1] = P(0, -50), mx = x + 74, my = (y0 + y1) / 2;
    return (
      <g opacity={o} stroke={color} strokeWidth="5" fill="none">
        <path d={`M${mx - 16} ${y0}H${mx + 16}M${mx - 16} ${y1}H${mx + 16}M${mx} ${y0}V${y1}`} />
        <text x={mx + 30} y={my + 18} fontSize="54" fontWeight="900" fill={color} stroke={C.bg} strokeWidth="12" paintOrder="stroke">{label}</text>
      </g>
    );
  };
  const realHead = t < q.rewind ? by : REAL_END;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.bg} /><stop offset=".38" stopColor={C.sea} /><stop offset="1" stopColor={C.bg} /></linearGradient>
        <linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.bg} /><stop offset=".88" stopColor={C.bg} /><stop offset="1" stopColor={C.bg} stopOpacity="0" /></linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#sea)" />
      <g opacity={1 - 0.9 * dots} transform={`translate(${shake} 0)`}>
        <g fill="none" stroke="#6E5BA8" strokeOpacity=".55" strokeWidth="4" strokeLinecap="round">{waves}</g>
        <g transform={`translate(${bgx} ${bgy}) scale(${cam.z + 0.16 * wideShot})`}><Berg /></g>
        {/* Nueva York al final de la rama: siluetas genéricas */}
        <g transform={`translate(${P(xImg(NY), NY)[0]} ${P(xImg(NY), NY)[1] - 26 * wideShot}) scale(${Math.max(0.42, cam.z)})`} opacity={after ? 1 : 0} fill={C.bg} stroke={C.imagined} strokeWidth="6" strokeLinejoin="round">
          <path d="M-330 -40V-120H-262V-190H-196V-96H-140V-230H-104L-84 -290L-64 -230H-30V-130H26V-210H92V-84H148V-168H214V-110H276V-40Z" />
        </g>
        <path d={line(P, xReal, -4200, realHead)} fill="none" stroke={C.real} strokeWidth="13" strokeLinecap="round" opacity={t >= q.rewind ? 0.95 : 1} />
        {after && by > FORK + 1 && <path d={line(P, xImg, FORK, by)} fill="none" stroke={C.imagined} strokeWidth="13" strokeLinecap="round" strokeDasharray="26 22" />}
        {measure(SIGHT, '450 m', ease((t - q.sight - 0.2) / 0.3) * ease((q.turn + 0.6 - t) / 0.4), C.white)}
        {measure(FORK, '1,1 km', ease((t - q.fork - 0.2) / 0.3) * ease((q.go + 0.3 - t) / 0.3), C.imagined)}
        {t >= q.sight && t < q.rewind && <Station p={P(0, SIGHT)} label="23:40" color={C.real} left />}
        {after && <Station p={P(0, FORK)} label="23:39" color={C.imagined} left={wideShot < 0.5} />}
        {(t >= q.end || (t > q.sunk - 0.6 && t < q.rewind)) && <Station p={P(xReal(REAL_END), REAL_END)} label="2:20" color={C.real} left />}
        {wideShot > 0 && <Station p={P(xImg(NY), NY)} label="Nueva York" color={C.imagined} o={wideShot} />}
        {wideShot < 1 && (
          <g transform={`translate(${bx} ${byy}) rotate(${angle}) scale(${Math.max(cam.z, 0.5)})`} opacity={sink * (1 - wideShot)}>
            <Ship />
          </g>
        )}
        {hit > 0 && <circle cx={bx + 12} cy={byy + 40} r={30 + (1 - hit) * 260} fill="none" stroke={C.real} strokeWidth={16 * hit} opacity={hit} />}
      </g>
      {dots > 0 && t < q.rewind && <Dots o={dots} lit={Math.round(1490 * ease((t - q.sunk - 0.2) / 1.6))} on={C.real} off={C.white} legend={[['1.490 murieron', C.real], ['711 se salvaron', C.white]]} />}
      {dots > 0 && t > q.arrive && t < q.twist && <Dots o={dots} lit={Math.round(TOTAL * ease((t - q.arrive - 1.3) / 0.9))} on={C.imagined} off="#4A3B78" legend={[['2.201 llegan a puerto', C.imagined]]} />}
      {dots > 0 && t >= q.twist && t < q.rule && <Dots o={dots} lit={Math.round(1178 * ease((t - q.twist) / 0.8))} on={C.white} off="#5A4A8C" legend={[['Con sitio en un bote', C.white], ['Sin sitio', '#5A4A8C']]} />}
      {dots > 0 && t >= q.rule && <Dots o={dots} lit={1178 + Math.round((TOTAL - 1178) * ease((t - q.rule - 0.3) / 1.2))} on={C.white} off="#5A4A8C" legend={[['Sitio para todos', C.white]]} />}
      <rect y="1205" width="1080" height="715" fill={C.bg} opacity={wideShot} />
      <rect width="1080" height="700" fill="url(#top)" />
    </svg>
  );
};

export const TitanicCoverArt: React.FC = () => {
  const P = project({x: -95, y: -330, z: 0.86, wide: 1.5});
  const [sx, sy] = P(0, -640), [ix, iy] = P(80, -10);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <rect width="1080" height="1920" fill={C.sea} />
      <path d={line(P, () => 0, -1500, -120)} fill="none" stroke={C.real} strokeWidth="26" strokeLinecap="round" />
      <path d={line(P, (y) => -250 * ease((y + 640) / 560), -640, 60)} fill="none" stroke={C.imagined} strokeWidth="26" strokeLinecap="round" strokeDasharray="50 44" />
      <g transform={`translate(${ix - 60} ${iy}) scale(1.9)`}><Berg /></g>
      <g transform={`translate(${sx} ${sy}) scale(1.9)`}><Ship /></g>
    </svg>
  );
};
