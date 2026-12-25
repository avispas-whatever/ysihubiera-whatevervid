import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {drawScene, skyOf, type Scene} from './scenes';

// Portada común del canal: gancho pequeño, tema en amarillo a todo lo ancho y final de la pregunta.
// Todo lo importante cabe entre y 240 y 1680, que es lo que se ve en la cuadrícula del perfil (3:4).
export type Cover = {id: string; hook: string; title: string; sub: string; scene: Scene};
const YELLOW = '#FFD23F', INK = '#10131F';
const outline = (n: number) => ({WebkitTextStroke: `${n}px ${INK}`, paintOrder: 'stroke fill'}) as React.CSSProperties;

// El rumbo imaginado, en aguamarina y a trazos, como en los vídeos
const ROUTE: Partial<Record<Scene, {d: string; tip: [number, number, number]}>> = {
  titanic: {d: 'M300 1490C480 1500 560 1610 850 1600', tip: [895, 1598, -2]},
  colon: {d: 'M330 1610H680C850 1610 850 1490 680 1490H470', tip: [430, 1490, 180]},
  roma: {d: 'M180 1620C420 1550 640 1550 850 1600', tip: [890, 1612, 14]},
  internet: {d: 'M180 1600C420 1530 640 1530 850 1580', tip: [890, 1592, 14]},
  muro: {d: 'M180 1600C420 1530 640 1530 850 1580', tip: [890, 1592, 14]},
  chernobil: {d: 'M180 1600C420 1530 640 1530 850 1580', tip: [890, 1592, 14]},
  once: {d: 'M180 1600C420 1530 640 1530 850 1580', tip: [890, 1592, 14]},
  pintor: {d: 'M180 1600C420 1530 640 1530 850 1580', tip: [890, 1592, 14]},
  dinosaurios: {d: 'M180 1600C420 1530 640 1530 850 1580', tip: [890, 1592, 14]},
};
export const Portada: React.FC<Cover> = ({hook, title, sub, scene}) => {
  const ref = useRef<HTMLCanvasElement>(null), sky = skyOf(scene);
  useLayoutEffect(() => { drawScene(ref.current!, 1080, 1920, scene); }, [scene]);
  const [wait] = useState(() => delayRender('fuente')), [ready, setReady] = useState(false);
  useState(() => new FontFace('MontserratLocal', `url(${staticFile('fonts/Montserrat.ttf')})`, {weight: '100 900'}).load().then((f) => { (document.fonts as any).add(f); setReady(true); }));
  useEffect(() => { if (ready) continueRender(wait); }, [ready, wait]);
  const route = ROUTE[scene] ?? ROUTE.pintor!, size = Math.min(215, 1390 / title.length);
  return (
    <AbsoluteFill style={{background: `linear-gradient(${sky.top} 12%, ${sky.low} 68%)`, fontFamily: 'MontserratLocal, sans-serif', color: '#fff', textAlign: 'center'}}>
      {sky.stars ? Array.from({length: 90}, (_, i) => <div key={i} style={{position: 'absolute', left: (i * 397) % 1080, top: (i * 613) % 1080, width: 3 + (i % 3) * 2, height: 3 + (i % 3) * 2, borderRadius: 9, background: '#fff', opacity: 0.35 + (i % 4) * 0.15}} />) : null}
      <canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', inset: 0}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}} fill="none">
        {[[INK, 46], ['#4DE3FF', 24]].map(([c, w]) => <g key={c} stroke={c as string} strokeWidth={w as number} strokeLinejoin="round">
          <path d={route.d} strokeDasharray={c === INK ? undefined : '46 26'} />
          <path d="M-34 -46L44 0L-34 46Z" fill="#4DE3FF" strokeWidth={c === INK ? 26 : 6} transform={`translate(${route.tip[0]} ${route.tip[1]}) rotate(${route.tip[2]})`} /></g>)}
      </svg>
      <div style={{position: 'absolute', top: 285, left: 60, right: 60}}>
        <div style={{fontSize: 92, fontWeight: 900, lineHeight: 1, ...outline(20)}}>{hook}</div>
        <div style={{fontSize: size, fontWeight: 900, lineHeight: 1.08, letterSpacing: -size * 0.012, color: YELLOW, whiteSpace: 'nowrap', display: 'flex', justifyContent: 'center', ...outline(30)}}>{title}</div>
        <div style={{fontSize: 88, fontWeight: 900, lineHeight: 1.08, textWrap: 'balance' as any, ...outline(20)}}>{sub}</div>
      </div>
    </AbsoluteFill>
  );
};
