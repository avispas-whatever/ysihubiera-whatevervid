import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, Img, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, ease, SAFE} from '../theme';
import {stateAt} from './state';
import type {Comedy, Line} from './types';
import {buildWorld} from './world';
import {buildShip} from './ship';
import {MapView} from './MapView';
import {buildDino} from './dino';
import {buildRoma} from './roma';
import {buildInternet} from './internet';
import {buildMuro} from './muro';
import {buildChernobil} from './chernobil';
import {buildOnce} from './once';
import {buildPintor} from './pintor';
import {Sketch} from './Sketch';
import {MUNDOS, type Mundo} from './mundos';
import {setLang, tr} from './idioma';

const YELLOW = '#FFD23F', INK = '#10131F';
const outline = {WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill'} as React.CSSProperties;
const rich = (s: string) => s.split('*').map((p, i) => (i % 2 ? <span key={i} style={{color: YELLOW}}>{p}</span> : p));
const pop = (t: number) => { const x = clamp(t / 0.22); return x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; };

const TAGS = {real: ['Lo que pasó', '#FF6B4A', 'What happened'], imagined: ['Imaginado', '#4DE3FF', 'Imagined']} as const;
const Tag: React.FC<{tag: 'real' | 'imagined'}> = ({tag}) => (
  <div style={{position: 'absolute', top: SAFE.top + 10, left: 0, width: 1040, display: 'flex', justifyContent: 'center'}}>
    <div style={{fontSize: 34, fontWeight: 900, padding: '8px 22px', borderRadius: 14, border: `5px ${tag === 'real' ? 'solid' : 'dashed'} ${TAGS[tag][1]}`,
      background: tag === 'real' ? TAGS[tag][1] : INK, color: tag === 'real' ? INK : TAGS[tag][1]}}>{tr(TAGS[tag][0], TAGS[tag][2])}</div>
  </div>
);
// Dato grande a la derecha del capitán
const Stat: React.FC<{line: Line; t: number; up: boolean}> = ({line, t, up}) => up ? (
  // Arriba, en una fila bajo la etiqueta y por encima de la ventana
  <div style={{position: 'absolute', top: 358, left: 0, width: 1040, display: 'flex', justifyContent: 'center', transform: `scale(${pop(t - line.from - 0.35)})`}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 24, maxWidth: 900, background: INK, border: `6px solid ${YELLOW}`, borderRadius: 26, padding: '8px 30px'}}>
      <div style={{fontSize: 78, lineHeight: 1.05, fontWeight: 900, color: YELLOW, letterSpacing: -3, whiteSpace: 'nowrap'}}>{line.stat![0]}</div>
      <div style={{fontSize: 36, lineHeight: 1.1, fontWeight: 800, textWrap: 'balance' as any}}>{line.stat![1]}</div>
    </div>
  </div>
) : (
  <div style={{position: 'absolute', left: 470, top: 1150, width: 420, transform: `scale(${pop(t - line.from - 0.35)})`, transformOrigin: '0% 50%', background: INK, border: `6px solid ${YELLOW}`, borderRadius: 30, padding: '20px 28px', boxSizing: 'border-box'}}>
    <div style={{fontSize: Math.min(104, 560 / line.stat![0].length + 14), lineHeight: 1, fontWeight: 900, color: YELLOW, letterSpacing: -3, whiteSpace: 'nowrap'}}>{line.stat![0]}</div>
    <div style={{fontSize: 36, lineHeight: 1.15, fontWeight: 800, marginTop: 10}}>{line.stat![1]}</div>
  </div>
);

const Subtitle: React.FC<{line: Line; t: number; down: boolean}> = ({line, t, down}) => (
  <div style={{position: 'absolute', top: down ? 1195 : SAFE.top + (line.tag ? 92 : 14), left: 70, width: down ? 820 : 900, textAlign: 'center', fontWeight: 900, lineHeight: 1.12, textWrap: 'balance' as any,
    fontSize: line.who === 'hook' ? 84 : 60, transform: `scale(${line.from === 0 ? 1 : pop(t - line.from)})`, ...outline}}>{rich(line.text)}</div>
);

// Bocadillo: el del capitán sale de su cabeza hacia la derecha; el de la estatua cae desde la ventana
const Bubble: React.FC<{line: Line; t: number}> = ({line, t}) => {
  const lady = line.who === 'statue', big = line.text.length < 10;
  return (
    <div style={{position: 'absolute', left: lady ? 330 : 440, top: lady ? 300 : 1130, width: lady ? 560 : 450, display: 'flex', transform: `scale(${pop(t - line.from)})`, transformOrigin: lady ? '60% 100%' : '0% 0%'}}>
      <div style={{position: 'relative', background: '#fff', color: INK, border: `8px solid ${INK}`, borderRadius: 44, padding: '22px 34px', fontSize: big ? 84 : 54, lineHeight: 1.08, fontWeight: 900, textWrap: 'balance' as any}}>
        <svg width="90" height="70" style={{position: 'absolute', ...(lady ? {bottom: -66, left: 300, transform: 'scaleY(-1)'} : {top: -66, left: 30})}}>
          <path d="M6 70L18 8L72 70" fill="#fff" stroke={INK} strokeWidth="8" strokeLinejoin="round" /><rect x="10" y="62" width="58" height="8" fill="#fff" />
        </svg>
        {line.text}
      </div>
    </div>
  );
};

const Cracks: React.FC<{x: number; y: number}> = ({x, y}) => {
  const rays = Array.from({length: 13}, (_, i) => { const a = i * 0.483 + 0.3 * Math.sin(i * 7), r = 170 + 150 * Math.abs(Math.sin(i * 3.7));
    return `M${x} ${y}L${x + Math.cos(a) * r * 0.5 + 14 * Math.sin(i * 5)} ${y + Math.sin(a) * r * 0.42}L${x + Math.cos(a) * r} ${y + Math.sin(a) * r * 0.8}`; }).join('');
  const ring = Array.from({length: 14}, (_, i) => { const a = (i % 13) * 0.483 + 0.3 * Math.sin((i % 13) * 7); return `${i ? 'L' : 'M'}${x + Math.cos(a) * 95} ${y + Math.sin(a) * 78}`; }).join('');
  return <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><path d={rays + ring} fill="none" stroke="#fff" strokeWidth="5" strokeOpacity=".85" strokeLinejoin="round" /></svg>;
};

// Cada escenario recibe el lienzo y devuelve una función que dibuja el segundo t. Uno nuevo se añade aquí.
type World = (canvas: HTMLCanvasElement, w: number, h: number, ep: Comedy) => (t: number) => void;
const speakerAt = (ep: Comedy, t: number) => { const who = ep.lines.find((l) => t >= l.from && t < l.to)?.who; return who === 'captain' || who === 'statue' ? who : null; };
const simple = (build: (canvas: HTMLCanvasElement, w: number, h: number) => (t: number, q: Record<string, number>) => void): World => (canvas, w, h, ep) => { const draw = build(canvas, w, h); return (t) => draw(t, ep.cues); };
const WORLDS: Record<NonNullable<Comedy['world']>, World> = {
  bridge: (canvas, w, h, ep) => {
    const q = ep.cues, draw = buildWorld(canvas, w, h, ep.character === 'officer', q.crash2 === undefined);
    return (t) => { const who = speakerAt(ep, t); draw(t, stateAt(t, q, !!who), t >= q.crash2 ? t - q.crash2 : t >= q.crash && t < q.rewind ? t - q.crash : 0, who); };
  },
  dino: simple(buildDino), roma: simple(buildRoma), internet: simple(buildInternet), muro: simple(buildMuro), chernobil: simple(buildChernobil), once: simple(buildOnce), pintor: simple(buildPintor),
  ...(Object.fromEntries(Object.entries(MUNDOS).map(([k, b]) => [k, simple(b)])) as Record<Mundo, World>),
  ship: (canvas, w, h, ep) => { const draw = buildShip(canvas, w, h); return (t) => draw(t, ep.cues, !!speakerAt(ep, t)); },
};

export const Comedia: React.FC<Comedy> = (ep) => {
  setLang(ep.lang);
  const t = useCurrentFrame() / 30, {width, height} = useVideoConfig(), q = ep.cues;
  const note = ep.sketch && t >= ep.sketch.from && t < ep.sketch.to ? ep.sketch : null;
  const shot = ep.maps?.find((m) => t >= m.from && t < m.to);
  const canvas = useRef<HTMLCanvasElement>(null), draw = useRef<((t: number) => void) | null>(null);
  const [handle] = useState(() => delayRender('fuente')), [ready, setReady] = useState(false);
  useState(() => new FontFace('MontserratLocal', `url(${staticFile('fonts/Montserrat.ttf')})`, {weight: '100 900'}).load().then((f) => { (document.fonts as any).add(f); setReady(true); }));
  useEffect(() => { if (ready) continueRender(handle); }, [ready, handle]);
  const line = ep.lines?.find((l) => t >= l.from && t < l.to);
  const speaker = line?.who === 'captain' || line?.who === 'statue' ? line.who : null;
  useLayoutEffect(() => {
    if (!canvas.current || !ep.lines) return;
    draw.current ??= WORLDS[ep.world ?? (ep.episode === 'colon' ? 'ship' : 'bridge')](canvas.current, width, height, ep);
    if (!shot && !note) draw.current(t);
  });
  if (!ep.lines) return null;
  const black = t >= q.black && t < q.rewind, rewinding = t >= q.rewind && t < q.take2;
  const flash = Math.max(...[q.crash ?? 1e6, q.crash2 ?? 1e6, q.flash ?? 1e6].map((c) => (t >= c ? clamp(1 - (t - c) / 0.2) : 0)));
  return (
    <AbsoluteFill style={{background: '#000', color: '#fff', fontFamily: 'MontserratLocal, sans-serif'}}>
      <canvas ref={canvas} width={width} height={height} style={{position: 'absolute', inset: 0, width: '100%', height: '100%',
        transform: rewinding ? `translateX(${12 * Math.sin(t * 90)}px) skewX(${1.2 * Math.sin(t * 31)}deg) scale(1.03)` : undefined, filter: rewinding ? 'saturate(.45) contrast(1.15)' : undefined}} />
      {((t >= q.crash && t < q.black) || t >= q.crash2) && <Cracks x={t >= q.crash2 ? 905 : 640} y={t >= q.crash2 ? 560 : 760} />}
      {rewinding && <>
        <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg,#0000 0 5px,#0005 5px 9px)'}} />
        {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 0, right: 0, height: 46 + i * 22, top: ((t * 1500 + i * 640) % 2100) - 100, background: '#ffffff30', backdropFilter: 'blur(6px)'}} />)}
        <svg width="300" height="180" style={{position: 'absolute', left: 390, top: 720}}><path d="M140 10L20 90L140 170ZM280 10L160 90L280 170Z" fill="#fff" stroke={INK} strokeWidth="12" strokeLinejoin="round" opacity={Math.floor(t * 5) % 2 ? 0.45 : 1} /></svg>
      </>}
      {black && <AbsoluteFill style={{background: '#000', justifyContent: 'center', alignItems: 'center'}}>{line && <div style={{width: 860, textAlign: 'center', fontSize: line.small ? 78 : 96, lineHeight: 1.15, fontWeight: 900, marginTop: -200, opacity: ease((t - line.from - 0.1) / 0.3), textWrap: 'balance' as any}}>{rich(line.text)}
        {line.small && <div style={{fontSize: 46, fontWeight: 700, marginTop: 40, opacity: ease((t - line.from - 1.2) / 0.4)}}>{line.small}</div>}</div>}</AbsoluteFill>}
      {shot && <MapView shot={shot} t={t} />}
      {note && <Sketch s={t - note.from} brainAt={note.brainAt} />}
      {flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: flash * 0.9}} />}
      {line && (line.who === 'narrator' || line.who === 'hook') && <Subtitle line={line} t={t} down={ep.layout === 'subsBelow' && line.who !== 'hook'} />}
      {line?.tag && <Tag tag={line.tag} />}
      {line?.stat && <Stat line={line} t={t} up={ep.layout === 'subsBelow'} />}
      {line && speaker && <Bubble line={line} t={t} />}
      {ep.cover && t >= ep.duration && <Img src={staticFile(ep.cover)} style={{position: 'absolute', inset: 0}} />}
      {ep.audio && <Audio src={staticFile(ep.audio)} />}
    </AbsoluteFill>
  );
};
