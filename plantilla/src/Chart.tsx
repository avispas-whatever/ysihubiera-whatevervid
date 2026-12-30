import React from 'react';
import {C, Props, eur, trainPos} from './types';

// De TOP a la leyenda, todo queda dentro de SAFE (ver types.ts). Nada se dibuja encima de la línea: los carteles de
// eventos van bajo el eje y, cuando entra la pregunta final, la gráfica encoge para dejarle sitio debajo.
const X0 = 70, X1 = 850, TOP = 670, BOTTOM = 1285, BOTTOM_CTA = 1115;
const EVENT_SIZE = 28, EVENT_GAP = 12;
const ease = (v: number) => { const c = Math.min(1, Math.max(0, v)); return c * c * (3 - 2 * c); };

// La línea del dinero: solo dibuja lo ya recorrido; ambas escalas crecen con los datos vistos
export const Chart: React.FC<Props & {t: number}> = ({months, stations, config, secPerMonth, arrive, t}) => {
  const BOT = BOTTOM + (BOTTOM_CTA - BOTTOM) * ease((t - arrive - 1.8) / 0.5);
  const last = months.length - 1;
  const pos = trainPos(t, secPerMonth, last);
  const i = Math.floor(pos), f = pos - i;
  const at = (k: 'value' | 'paid') => months[i][k] + (months[Math.min(i + 1, last)][k] - months[i][k]) * f;
  const seen = months.slice(0, i + 1);
  const head = {value: at('value'), paid: at('paid')};
  const max = Math.max(head.value, head.paid, ...seen.map((m) => m.value)) * 1.12;
  const span = Math.max(pos, 8);
  const x = (k: number) => X0 + (k / span) * (X1 - X0);
  const y = (v: number) => BOT - (v / max) * (BOT - TOP);
  const pts = [...seen.map((m, k) => [x(k), y(m.value)]), [x(pos), y(head.value)]];
  const paid = [...seen.map((m, k) => [x(k), y(m.paid)]), [x(pos), y(head.paid)]];
  const path = (p: number[][]) => p.map((q, k) => `${k ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ');
  const [hx, hy] = pts[pts.length - 1];
  const now = months[i];
  const shown = stations.filter((s) => s.i <= pos);
  const every = Math.ceil(shown.length / 7);
  const events = config.events.map((e) => ({...e, k: months.findIndex((m) => m.date === e.date)})).filter((e) => e.k >= 0 && e.k <= pos);
  const month = (pos % 1);
  // Carteles de eventos en una fila bajo los años. Al aparecer uno nuevo, los anteriores se apartan poco a poco a la izquierda
  const labels = events.map((e) => {
    const w = e.label.length * EVENT_SIZE * 0.72 + 28;
    return {w, cx: Math.min(X1 - w / 2, Math.max(X0 + w / 2, x(e.k))), show: ease((pos - e.k) / 4)};
  });
  for (let n = labels.length - 2; n >= 0; n--) {
    const next = labels[n + 1], limit = next.cx - (next.w + labels[n].w) / 2 - EVENT_GAP;
    labels[n].cx += Math.min(0, limit - labels[n].cx) * next.show;
  }
  labels.forEach((l, n) => {
    const prev = labels[n - 1];
    const min = prev ? prev.cx + (prev.w + l.w) / 2 + EVENT_GAP : X0 + l.w / 2;
    l.cx += Math.max(0, min - l.cx) * l.show;
  });
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.lime} stopOpacity=".34" /><stop offset="1" stopColor={C.lime} stopOpacity=".02" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((g) => <line key={g} x1={X0} x2={X1} y1={BOT - g * (BOT - TOP)} y2={BOT - g * (BOT - TOP)} stroke="#fff" strokeOpacity=".07" strokeWidth="2" />)}
      <path d={`${path(pts)} L${hx} ${BOT} L${X0} ${BOT}Z`} fill="url(#area)" />
      {events.map((e, n) => {
        const {cx, w, show} = labels[n], px = x(e.k), top = BOT + 58;
        return (
          <g key={e.date} opacity={show}>
            <path d={`M${px} ${y(months[e.k].value)}V${BOT}`} stroke={C.red} strokeWidth="4" strokeDasharray="8 8" />
            <rect x={cx - w / 2} y={top} width={w} height={46} rx="10" fill={C.red} />
            <text x={cx} y={top + 33} textAnchor="middle" fill="#fff" fontSize={EVENT_SIZE} fontWeight="900">{e.label}</text>
          </g>
        );
      })}
      {/* billete mensual que sube al tren, por detrás de la línea */}
      {pos < last && (
        <g transform={`translate(${hx - 4} ${hy - 70 + month * 50})`} opacity={1 - month * 0.7}>
          <rect x="-30" y="-17" width="60" height="34" rx="6" fill={C.violet} />
          <line x1="12" x2="12" y1="-17" y2="17" stroke={C.bg} strokeWidth="3" strokeDasharray="4 4" />
        </g>
      )}
      <circle cx={hx} cy={hy} r={44 + 6 * Math.sin(t * Math.PI * 5)} fill={now.crisis ? C.red : C.lime} opacity=".28" />
      <path d={path(paid)} fill="none" stroke={C.violet} strokeWidth="7" strokeDasharray="18 13" />
      <path d={path(pts)} fill="none" stroke={C.lime} strokeWidth="28" strokeOpacity=".16" strokeLinejoin="round" strokeLinecap="round" />
      {pts.slice(1).map((p, k) => (
        <line key={k} x1={pts[k][0]} y1={pts[k][1]} x2={p[0]} y2={p[1]} stroke={months[Math.min(k + 1, last)].crisis ? C.red : C.lime} strokeWidth="14" strokeLinecap="round" />
      ))}
      <line x1={X0} x2={X1} y1={BOT} y2={BOT} stroke="#fff" strokeOpacity=".3" strokeWidth="4" />
      {shown.map((s, n) => {
        const px = x(s.i), py = y(months[s.i].value), color = s.crisis ? C.red : C.lime;
        const age = t - s.t;
        return (
          <g key={s.year}>
            {age > 0 && age < 0.6 && <circle cx={px} cy={py} r={22 + age * 90} fill="none" stroke={color} strokeWidth="5" opacity={1 - age / 0.6} />}
            <circle cx={px} cy={py} r="18" fill={s.crisis ? C.red : C.bg} stroke={s.crisis ? '#fff' : color} strokeWidth="7" />
            <line x1={px} x2={px} y1={BOT - 9} y2={BOT + 9} stroke={color} strokeWidth="5" />
            {(n % every === 0) && !(config.startMonth && n && px < X0 + 122) && <text x={Math.max(px, X0 + 32)} y={BOT + 44} textAnchor="middle" fill={s.crisis ? C.red : '#fff'} fontSize="30" fontWeight="800">{s.year}</text>}
          </g>
        );
      })}
      <circle cx={hx} cy={hy} r="23" fill="#fff" stroke={now.crisis ? C.red : C.lime} strokeWidth="9" />
      <g fontSize="30" fontWeight="700">
        <line x1={X0} x2={X0 + 54} y1={BOT + 135} y2={BOT + 135} stroke={C.lime} strokeWidth="10" />
        <text x={X0 + 68} y={BOT + 146} fill="#fff">Tu cartera</text>
        <line x1={350} x2={404} y1={BOT + 135} y2={BOT + 135} stroke={C.violet} strokeWidth="7" strokeDasharray="16 9" />
        <text x={418} y={BOT + 146} fill="#fff">Aportado {eur(now.paid)}</text>
      </g>
    </svg>
  );
};
