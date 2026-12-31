import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {C, Episode} from './theme';
import {Caption, Cover, Header, Vote} from './Overlays';
import {Titanic, titanicClock, TitanicCoverArt} from './episodes/Titanic';

// Un episodio nuevo = un JSON en videos/ + su escena en episodes/
const SCENES: Record<string, {Scene: React.FC<{t: number; ep: Episode}>; clock: (t: number, ep: Episode) => string; CoverArt: React.FC}> = {
  titanic: {Scene: Titanic, clock: titanicClock, CoverArt: TitanicCoverArt},
};

export const Video: React.FC<Episode> = (ep) => {
  const t = useCurrentFrame() / 30;
  const [handle] = useState(() => delayRender('fuente'));
  const [ready, setReady] = useState(false);
  useState(() => new FontFace('MontserratLocal', `url(${staticFile('fonts/Montserrat.ttf')})`, {weight: '100 900'})
    .load().then((f) => { (document.fonts as any).add(f); setReady(true); }));
  useEffect(() => { if (ready) continueRender(handle); }, [ready, handle]);
  if (!ep.beats || !ready) return null;
  const {Scene, clock, CoverArt} = SCENES[ep.episode];
  const beat = ep.beats.find((b) => t < b.to) ?? ep.beats[ep.beats.length - 1];
  return (
    <AbsoluteFill style={{background: C.bg, color: C.white, fontFamily: 'MontserratLocal, sans-serif'}}>
      <Scene t={t} ep={ep} />
      <Header kind={beat.kind} topic={ep.topic} />
      <Caption beat={beat} t={t} clock={clock(t, ep)} />
      <Vote vote={ep.vote} t={t - ep.cues.end - 0.6} />
      {t >= ep.cues.cover - 1e-6 && <Cover ep={ep}><CoverArt /></Cover>}
      {ep.audio && <Audio src={staticFile(ep.audio)} />}
    </AbsoluteFill>
  );
};
