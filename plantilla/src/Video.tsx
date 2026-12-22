import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Chart} from './Chart';
import {Counter, Cta, Destination, Header, Hook, ProductSign, Ticket} from './Overlays';
import {Cover} from './Cover';
import {C, Props} from './types';

export const Video: React.FC<Props> = (p) => {
  const t = useCurrentFrame() / 30;
  const [handle] = useState(() => delayRender('fuente'));
  const [ready, setReady] = useState(false);
  useState(() => new FontFace('MontserratLocal', `url(${staticFile('fonts/Montserrat.ttf')})`, {weight: '100 900'})
    .load().then((f) => { (document.fonts as any).add(f); setReady(true); }));
  useEffect(() => { if (ready) continueRender(handle); }, [ready, handle]);
  if (!p.months || !ready) return null;
  const dim = t < 2.8 ? 0.75 : t >= p.arrive ? 0.22 : 1;
  return (
    <AbsoluteFill style={{background: C.bg, color: C.white, fontFamily: 'MontserratLocal, sans-serif'}}>
      <AbsoluteFill style={{background: `radial-gradient(circle at 100% 0%, ${C.violet}55, transparent 38%)`}} />
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(#ffffff14 2px, transparent 2px)', backgroundSize: '44px 44px'}} />
      <AbsoluteFill style={{opacity: dim}}><Chart {...p} t={t} /></AbsoluteFill>
      <Header {...p} />
      <ProductSign {...p} />
      <Hook {...p} t={t} />
      {t < p.arrive && <Counter {...p} t={t} />}
      <Ticket {...p} t={t} />
      <Destination {...p} t={t} />
      <Cta {...p} t={t} />
      {/* Portada: último medio segundo, de donde Instagram saca la miniatura */}
      {t >= p.coverStart - 1e-6 && <Cover {...p} />}
      {p.audio && <Audio src={staticFile(p.audio)} />}
    </AbsoluteFill>
  );
};
