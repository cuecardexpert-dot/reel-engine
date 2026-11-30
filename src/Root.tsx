import React from 'react';
import {Composition} from 'remotion';
import {FPS, HEIGHT, WIDTH} from '../templates/theme';
import {LogoSheet} from './LogoSheet';
import {QAProbe, qaFrames} from './QAProbe';
import {REELS} from './reels';
import {GALLERY_FRAMES, TemplateGallery} from './TemplateGallery';

const SceneIndex: React.FC<{index: Record<string, unknown>}> = () => null;

// Compositions come from the shared registry in reels.ts. Switch look per render with
// --props='{"theme":"paper"}'. Themes: midnight | paper | cloud | terminal | neon | newsprint | luxe | pop | bharat | markets | mint | bazaar.
export const Root: React.FC = () => (
  <>
    {REELS.map((r) => (
      <Composition
        key={r.compId}
        id={r.compId}
        component={r.component}
        durationInFrames={r.frames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{showSceneIds: true, theme: r.defaultTheme}}
      />
    ))}
    <Composition id="TemplateGallery" component={TemplateGallery} durationInFrames={GALLERY_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{theme: 'midnight' as const}} />
    {/* Not a video: carries each reel's scene list so scripts (reel:build) can pick review frames without parsing code. */}
    <Composition id="SceneIndex" component={SceneIndex} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{index: Object.fromEntries(REELS.map((r) => [r.compId, {frames: r.frames, scenes: r.scenes.map((s) => ({id: s.id, kind: s.kind, from: s.from, dur: s.dur, line: s.line, ...(s.pip ? {pip: s.pip} : {})}))}]))}} />
    {/* Not a video: renders a reel unchanged and measures its text boxes (used by reel:build's auto-check). */}
    <Composition id="QAProbe" component={QAProbe} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{compId: REELS[0]?.compId ?? '', theme: undefined as string | undefined, mode: undefined as string | undefined}} calculateMetadata={({props}) => ({durationInFrames: qaFrames(props.compId)})} />
    <Composition id="LogoSheet" component={LogoSheet} durationInFrames={1} fps={FPS} width={WIDTH} height={2400} defaultProps={{theme: 'midnight' as const}} />
  </>
);
