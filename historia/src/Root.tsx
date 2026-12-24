import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
import {Comedia} from './comedia/Comedia';
import type {Episode} from './theme';

export const Root: React.FC = () => (
  <>
    <Composition id="Historia" component={Video as any} width={1080} height={1920} fps={30} durationInFrames={900} defaultProps={{} as any}
      calculateMetadata={({props}) => ({durationInFrames: Math.round(((props as unknown as Episode).duration ?? 30) * 30)})} />
    <Composition id="Comedia" component={Comedia as any} width={1080} height={1920} fps={30} durationInFrames={900} defaultProps={{} as any}
      calculateMetadata={({props}) => ({durationInFrames: Math.round(((props as unknown as Episode).duration ?? 30) * 30)})} />
  </>
);
