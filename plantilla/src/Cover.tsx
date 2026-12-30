import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Props, SAFE} from './types';
import {ART} from './coverArt';

const MONTH = ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sept.', 'oct.', 'nov.', 'dic.'];
const W = SAFE.right - SAFE.left;
const measure = (text: string, size: number) => {
  const ctx = document.createElement('canvas').getContext('2d')!;
  ctx.font = `900 ${size}px MontserratLocal`;
  return ctx.measureText(text).width;
};
// Reparte el nombre en las líneas que permiten la letra más grande dentro de width × height
export const fitName = (name: string, width: number, height: number, max = 330) => {
  const words = name.split(' ');
  let best = {size: 0, lines: [name]};
  for (let mask = 0; mask < 1 << (words.length - 1); mask++) {
    const lines = [words[0]];
    words.slice(1).forEach((w, k) => { if (mask >> k & 1) lines.push(w); else lines[lines.length - 1] += ` ${w}`; });
    const size = Math.min(max, height / (lines.length * 1.02), ...lines.map((l) => 100 * width / (measure(l, 100) * 1.01)));
    if (size > best.size + 1) best = {size: Math.floor(size), lines};
  }
  return best;
};
const Name: React.FC<{name: string; width: number; height: number; color: string}> = ({name, width, height, color}) => {
  const {size, lines} = fitName(name, width, height);
  return <div style={{fontSize: size, lineHeight: 1.02, fontWeight: 900, letterSpacing: -size * 0.02, color, whiteSpace: 'nowrap'}}>{lines.map((l) => <div key={l}>{l}</div>)}</div>;
};
const Brand: React.FC<{color: string}> = ({color}) => <div style={{fontSize: 62, fontWeight: 900, color}}>¿Y si hubiera…?</div>;
const area: React.CSSProperties = {position: 'absolute', left: SAFE.left, width: W, top: SAFE.top + 20, height: SAFE.bottom - SAFE.top - 20, display: 'flex', flexDirection: 'column', gap: 34};
// Portada: nombre, color y dibujo del activo, sin el resultado. La cuadrícula del perfil recorta a 3:4 (y 240–1680).
export const Cover: React.FC<Props> = ({config: c}) => {
  const {tint, art} = ART[c.asset] ?? {tint: C.lime, art: null};
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 70%, ${tint}44, transparent 60%), ${C.bg}`}}>
      <div style={area}><Brand color={C.white} /><Name name={c.assetName} width={W} height={400} color={tint} />
        <div style={{fontSize: 62, fontWeight: 900}}>{c.monthlyContribution}{'\u00a0'}€ al mes desde {(c.startMonth ?? 1) > 1 ? `${MONTH[c.startMonth! - 1]} ` : ''}{c.startYear}</div></div>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><g transform="translate(540 1290) scale(1.15)">{art}</g></svg>
    </AbsoluteFill>
  );
};
