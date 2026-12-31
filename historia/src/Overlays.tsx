import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Beat, C, ease, Episode, Kind, SAFE} from './theme';

const color = (k: Kind) => (k === 'imagined' ? C.imagined : k === 'real' ? C.real : C.white);
const TAG: Record<Kind, string> = {hook: '¿Y si hubiera?', real: 'Lo que pasó', rewind: 'Rebobinando', imagined: 'Imaginado'};

export const Header: React.FC<{kind: Kind; topic: string}> = ({kind, topic}) => (
  <div style={{position: 'absolute', top: 284, left: SAFE.left, width: SAFE.right - SAFE.left, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
    <div style={{fontSize: 38, fontWeight: 900, padding: '10px 24px', borderRadius: 14, color: kind === 'imagined' ? color(kind) : C.bg,
      background: kind === 'imagined' ? C.bg : color(kind), border: `5px ${kind === 'imagined' ? 'dashed' : 'solid'} ${color(kind)}`}}>{TAG[kind]}</div>
    <div style={{fontSize: 30, fontWeight: 800, color: C.white}}>{topic}</div>
  </div>
);

export const Caption: React.FC<{beat: Beat; t: number; clock: string}> = ({beat, t, clock}) => {
  const enter = beat.from === 0 ? 1 : ease((t - beat.from) / 0.25);
  const hook = beat.kind === 'hook';
  return (
    <div style={{position: 'absolute', top: 376, left: SAFE.left, width: 920}}>
      {!hook && <div style={{fontSize: 92, lineHeight: 1, fontWeight: 900, color: color(beat.kind), fontVariantNumeric: 'tabular-nums', letterSpacing: -2}}>{clock}</div>}
      <div style={{fontSize: hook ? 74 : 50, lineHeight: 1.14, fontWeight: hook ? 900 : 800, marginTop: hook ? 0 : 16, textWrap: 'balance' as any,
        opacity: enter, transform: `translateY(${(1 - enter) * 18}px)`}}>{beat.text}</div>
    </div>
  );
};

export const Vote: React.FC<{vote: Episode['vote']; t: number}> = ({vote, t}) => {
  if (t < 0) return null;
  const row = (k: string, text: string, i: number) => {
    const s = ease((t - 0.2 - i * 0.2) / 0.3);
    return (
      <div key={k} style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 14, opacity: s, transform: `translateX(${(1 - s) * -30}px)`}}>
        <div style={{width: 58, height: 58, borderRadius: 29, background: C.white, color: C.bg, fontSize: 36, fontWeight: 900, display: 'grid', placeItems: 'center'}}>{k}</div>
        <div style={{fontSize: 40, fontWeight: 800}}>{text}</div>
      </div>
    );
  };
  return (
    <div style={{position: 'absolute', top: 1222, left: SAFE.left, width: SAFE.rightLow - SAFE.left, opacity: ease(t / 0.3)}}>
      <div style={{fontSize: 44, fontWeight: 900}}>{vote.title}</div>
      {row('A', vote.a, 0)}{row('B', vote.b, 1)}
    </div>
  );
};

// Último medio segundo: de aquí sale la miniatura. La cuadrícula del perfil recorta a 3:4 (y 240–1680).
export const Cover: React.FC<{ep: Episode; children: React.ReactNode}> = ({ep, children}) => (
  <AbsoluteFill style={{background: C.bg}}>
    {children}
    <div style={{position: 'absolute', top: 300, left: SAFE.left, width: 940}}>
      <div style={{fontSize: Math.min(210, 1480 / ep.coverTitle.length), lineHeight: 1, fontWeight: 900, letterSpacing: -6}}>{ep.coverTitle}</div>
      <div style={{fontSize: 58, lineHeight: 1.15, fontWeight: 800, marginTop: 26, color: C.imagined, textWrap: 'balance' as any}}>{ep.coverSub}</div>
    </div>
  </AbsoluteFill>
);
