import React from 'react';
import {spring} from 'remotion';
import {C, Props, SAFE, eur, trainPos} from './types';

const box = (top: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: 70, width: 850, top, ...extra});
const pop = (t: number, from: number) => spring({frame: (t - from) * 30, fps: 30, config: {damping: 13, stiffness: 180}});
const MONTHS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
export const monthName = (d: string) => `${MONTHS[+d.slice(5) - 1]} ${d.slice(0, 4)}`;

// Marca, a la derecha del cartel y dentro de la zona segura
export const Header: React.FC<Props> = ({config}) => (
  <div style={{position: 'absolute', top: SAFE.top + 10, right: 1080 - SAFE.right, height: 76, display: 'flex', flexDirection: 'column', justifyContent: 'center',
    textAlign: 'right', fontSize: 24, lineHeight: 1.3, fontWeight: 900}}>
    <span>{config.account.toUpperCase()}</span><span style={{color: C.lime}}>{config.series.toUpperCase()}</span>
  </div>
);

// Cartel de línea: nombre del producto, fijo durante todo el vídeo
export const ProductSign: React.FC<Props> = ({config}) => (
  <div style={{position: 'absolute', top: SAFE.top + 10, left: 70, background: C.lime, color: C.bg, borderRadius: 16, padding: '8px 28px', whiteSpace: 'nowrap',
    fontSize: config.assetName.length > 18 ? 42 : 50, lineHeight: 1.2, fontWeight: 900}}>
    {config.assetName}
  </div>
);

// Tamaño del gancho: el mayor que cabe en tres líneas, para no pisar la gráfica
const HOOK_WIDTH = 900;
const hookSize = (text: string) => {
  const ctx = document.createElement('canvas').getContext('2d')!;
  const lines = (size: number) => {
    ctx.font = `900 ${size}px MontserratLocal`;
    let n = 1, line = '';
    for (const w of text.split(' ')) {
      const next = line ? `${line} ${w}` : w;
      if (line && ctx.measureText(next).width > HOOK_WIDTH - 4) { n++; line = w; } else line = next;
    }
    return n;
  };
  let size = 70;
  while (size > 50 && lines(size) > 3) size -= 2;
  return size;
};

// Visible desde el fotograma 0; la línea corre por debajo
export const Hook: React.FC<Props & {t: number}> = ({config, t}) => {
  if (t >= 2.8) return null;
  const text = config.hook.replace(/ €/g, '\u00a0€').replace(/S&P 500/g, 'S&P\u00a0500');
  return (
    <div style={box(376, {width: HOOK_WIDTH, fontSize: hookSize(text), lineHeight: 1.12, fontWeight: 900, opacity: Math.min(1, (2.8 - t) / 0.2), textShadow: `0 6px 30px ${C.bg}`})}>
      {text}
    </div>
  );
};

// Entre el gancho y el contador, en el mismo hueco: nunca encima de la gráfica
const TICKET_END = 4.6;
export const Ticket: React.FC<Props & {t: number}> = ({config, t}) => {
  if (t < 2.8 || t > TICKET_END) return null;
  const s = pop(t, 2.8);
  return (
    <div style={box(384, {background: C.violet, color: C.bg, borderRadius: 26, padding: '18px 40px', transform: `scale(${0.7 + 0.3 * s}) rotate(-1.5deg)`,
      opacity: Math.min(1, s, (TICKET_END - t) / 0.2), border: `5px dashed ${C.bg}`})}>
      <div style={{fontSize: 42, lineHeight: 1.2, fontWeight: 800}}>APORTACIÓN MENSUAL</div>
      <div style={{fontSize: 130, fontWeight: 900, lineHeight: 1.1}}>{eur(config.monthlyContribution)}</div>
    </div>
  );
};

export const Counter: React.FC<Props & {t: number}> = ({months, secPerMonth, t}) => {
  if (t < TICKET_END) return null;
  const i = Math.min(months.length - 1, Math.floor(trainPos(t, secPerMonth, months.length - 1) + 1e-6));
  const m = months[i];
  return (
    <div style={box(366, {opacity: Math.min(1, (t - TICKET_END) / 0.25)})}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 24}}>
        <span style={{fontSize: 80, fontWeight: 900, color: m.crisis ? C.red : C.white}}>{m.date.slice(0, 4)}</span>
        <span style={{fontSize: 40, fontWeight: 800, opacity: 0.7}}>{MONTHS[+m.date.slice(5) - 1]}</span>
      </div>
      <div style={{fontSize: Math.min(144, 1370 / eur(m.value).length), fontWeight: 900, letterSpacing: -5, color: m.crisis ? C.red : C.lime, fontVariantNumeric: 'tabular-nums', lineHeight: 1.15}}>{eur(m.value)}</div>
    </div>
  );
};

// Ocupa el hueco del contador, para que la línea completa se siga viendo debajo
export const Destination: React.FC<Props & {t: number}> = ({result, arrive, lastDate, t}) => {
  if (t < arrive) return null;
  const s = pop(t, arrive), value = eur(result.value);
  return (
    <div style={box(370, {background: C.lime, color: C.bg, borderRadius: 26, padding: '14px 26px 16px', textAlign: 'center', transform: `scale(${0.7 + 0.3 * s})`, boxShadow: `0 0 60px ${C.lime}66`})}>
      <div style={{fontSize: 33, lineHeight: 1.2, fontWeight: 900}}>ESTACIÓN DESTINO · HOY</div>
      <div style={{fontSize: Math.min(122, 1300 / value.length), fontWeight: 900, letterSpacing: -5, lineHeight: 1.1}}>{value}</div>
      <div style={{fontSize: value.length > 9 ? 31 : 34, lineHeight: 1.2, fontWeight: 800, whiteSpace: 'nowrap'}}>Aportado {eur(result.paid)} · {result.gain >= 0 ? 'Ganancia +' : 'Pérdida −'}{eur(Math.abs(result.gain))}</div>
      <div style={{fontSize: 25, lineHeight: 1.2, fontWeight: 700, marginTop: 4, opacity: 0.75}}>Último cierre mensual: {monthName(lastDate)}</div>
    </div>
  );
};

// Debajo de la leyenda, en el sitio que deja la gráfica al encoger (ver BOTTOM_CTA en Chart.tsx)
export const Cta: React.FC<Props & {t: number}> = ({config, arrive, t}) => {
  if (t < arrive + 2) return null;
  const s = pop(t, arrive + 2);
  return (
    <div style={box(1288, {height: 152, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.bg, border: `5px solid ${C.violet}`, borderRadius: 24, padding: '0 24px',
      fontSize: 44, lineHeight: 1.2, fontWeight: 900, textAlign: 'center', transform: `translateY(${(1 - s) * 60}px)`, opacity: Math.min(1, s)})}>
      {config.cta}
    </div>
  );
};
