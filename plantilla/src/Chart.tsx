import React from 'react';
import {C, Props, eur, trainPos} from './types';

// De TOP a la leyenda, todo queda dentro de SAFE (ver types.ts)
const X0 = 70, X1 = 850, TOP = 670, BOT = 1320;

// La línea del dinero: solo dibuja lo ya recorrido; ambas escalas crecen con los datos vistos
export const Chart: React.FC<Props & {t: number}> = ({months, stations, config, secPerMonth, t}) => {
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
  // Etiquetas de eventos: si dos se acercan en horizontal, la nueva sube poco a poco por encima de la anterior
  const labels: {cx: number; ly: number; w: number}[] = [];
  events.forEach((e, n) => {
    const w = e.label.length * 24 + 40, py = y(months[e.k].value), prev = labels[n - 1];
    const cx = Math.min(X1 - w / 2, Math.max(X0 + w / 2, x(e.k)));
    const own = Math.min(BOT - 50, py + 90 + (n % 2) * 45);
    const near = prev ? Math.min(1, Math.max(0, ((w + prev.w) / 2 + 50 - Math.abs(cx - prev.cx)) / 40)) : 0;
    labels.push({cx, w, ly: prev ? own + (Math.min(own, prev.ly - 70) - own) * near : own});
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
            {(n % every === 0) && <text x={Math.max(px, X0 + 32)} y={BOT + 46} textAnchor="middle" fill={s.crisis ? C.red : '#fff'} fontSize="30" fontWeight="800">{s.year}</text>}
          </g>
        );
      })}
      {events.map((e, n) => {
        const px = x(e.k), py = y(months[e.k].value), {cx, ly, w} = labels[n];
        return (
          <g key={e.date}>
            <line x1={px} y1={py + 18} x2={cx} y2={ly - 28} stroke={C.red} strokeWidth="4" />
            <rect x={cx - w / 2} y={ly - 30} width={w} height={60} rx="12" fill={C.red} />
            <text x={cx} y={ly + 12} textAnchor="middle" fill="#fff" fontSize="34" fontWeight="900">{e.label}</text>
          </g>
        );
      })}
      {/* billete mensual que sube al tren */}
      {pos < last && (
        <g transform={`translate(${hx - 4} ${hy - 90 + month * 70})`} opacity={1 - month * 0.7}>
          <rect x="-30" y="-17" width="60" height="34" rx="6" fill={C.violet} />
          <line x1="12" x2="12" y1="-17" y2="17" stroke={C.bg} strokeWidth="3" strokeDasharray="4 4" />
        </g>
      )}
      <circle cx={hx} cy={hy} r={44 + 6 * Math.sin(t * Math.PI * 5)} fill={now.crisis ? C.red : C.lime} opacity=".28" />
      <circle cx={hx} cy={hy} r="23" fill="#fff" stroke={now.crisis ? C.red : C.lime} strokeWidth="9" />
      <g fontSize="30" fontWeight="700">
        <line x1={X0} x2={X0 + 54} y1={BOT + 90} y2={BOT + 90} stroke={C.lime} strokeWidth="10" />
        <text x={X0 + 68} y={BOT + 101} fill="#fff">Tu cartera</text>
        <line x1={350} x2={404} y1={BOT + 90} y2={BOT + 90} stroke={C.violet} strokeWidth="7" strokeDasharray="16 9" />
        <text x={418} y={BOT + 101} fill="#fff">Aportado {eur(now.paid)}</text>
      </g>
    </svg>
  );
};
