// Auto-fit for graphic scenes: reel:build measures each scene's content and writes projects/<reel>/fit.json
// ({sceneId: {s, tx, ty}}); buildReel scales + centres that scene's content to fill the frame between the top safe
// zone and the captions (never shrinks, max 1.3×). Full-frame layers (Background) and fixed lines (Fine) wrap
// themselves in <Unfit> so they stay exactly where they were.
import React, {createContext, useContext} from 'react';
import {AbsoluteFill} from 'remotion';

export type FitT = {s: number; tx: number; ty: number};
const FitCtx = createContext<FitT | null>(null);

export const Fit: React.FC<{fit?: FitT | null; children: React.ReactNode}> = ({fit, children}) => {
  if (!fit) return <>{children}</>;
  return (
    <FitCtx.Provider value={fit}>
      <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${fit.tx}px, ${fit.ty}px) scale(${fit.s})`}}>{children}</AbsoluteFill>
    </FitCtx.Provider>
  );
};

// Undo the scene's fit for this subtree (full-frame backdrops, fixed source lines). Marked for the QA probe.
export const Unfit: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useContext(FitCtx);
  if (!f) return <AbsoluteFill data-fit="fixed">{children}</AbsoluteFill>;
  return (
    <FitCtx.Provider value={null}>
      <AbsoluteFill data-fit="fixed" style={{transformOrigin: '0 0', transform: `scale(${1 / f.s}) translate(${-f.tx}px, ${-f.ty}px)`}}>
        {children}
      </AbsoluteFill>
    </FitCtx.Provider>
  );
};
