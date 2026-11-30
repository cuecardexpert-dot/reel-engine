import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {fadeUp, useEnter} from './anim';
import {CAPTION_TOP, SAFE, kickerStyle, tone, useTheme, type Tone} from './theme';

// Full-bleed real photo (the place, the product, the plant, the person) with a slow Ken Burns push toward `focus`,
// a readable gradient and an optional title / number block sitting just above the captions. The credit line is
// required: photos come from scripts/photo-fetch.mjs (Wikimedia Commons, free licences) or the creator's own assets.
type Props = {
  src: string; // path under public/ (e.g. "photos/nalagarh-industrial-area.jpg") or a full URL
  credit: string; // "Photo: Jane Doe / Wikimedia Commons, CC BY-SA 4.0"
  kicker?: string;
  title?: string;
  number?: string;
  color?: Tone | string;
  focus?: [number, number]; // 0..1 point the camera pushes toward (default centre)
  zoom?: number; // end scale (default 1.14)
  dim?: number; // 0..1 extra darkening (default 0.35)
  at?: number;
};

export const PhotoStage: React.FC<Props> = ({src, credit, kicker, title, number, color = 'accent', focus = [0.5, 0.45], zoom = 1.14, dim = 0.35, at = 6}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, 240], [1.02, zoom], {extrapolateRight: 'clamp'});
  const a = useEnter(at);
  const b = useEnter(at + 8);
  const url = /^https?:/.test(src) ? src : staticFile(src);
  const c = tone(t, color);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Img src={url} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: `${focus[0] * 100}% ${focus[1] * 100}%`}} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(0,0,0,${0.35 + dim * 0.3}) 0%, rgba(0,0,0,${dim * 0.4}) 28%, rgba(0,0,0,${dim * 0.5}) 50%, rgba(0,0,0,${0.55 + dim * 0.4}) 78%, rgba(0,0,0,0.85) 100%)`}} />
      {(kicker || title || number) && (
        <div style={{position: 'absolute', left: SAFE.side, right: SAFE.side, bottom: 1920 - CAPTION_TOP + 40, textAlign: 'left'}}>
          {kicker && <div style={{...fadeUp(a), ...kickerStyle(t), color: '#fff', opacity: 0.85 * a, marginBottom: 18}}>{kicker}</div>}
          {number && (
            <div style={{...fadeUp(a, 60), fontFamily: t.display, fontWeight: 900, fontSize: 200, lineHeight: 0.95, color: c, letterSpacing: -5, textShadow: '0 20px 60px rgba(0,0,0,0.6)'}}>
              {number}
            </div>
          )}
          {title && (
            <div style={{...fadeUp(b), marginTop: 14, fontFamily: t.display, fontWeight: 800, fontSize: 76, lineHeight: 1.05, color: '#fff', letterSpacing: -1.5, textShadow: '0 10px 40px rgba(0,0,0,0.7)'}}>
              {title}
            </div>
          )}
        </div>
      )}
      {/* Credit inside the top safe line (it sat in Instagram's top bar at y 150 and read as "tiny and clipped"). */}
      <div style={{position: 'absolute', top: SAFE.top + 6, left: SAFE.side, right: SAFE.side, fontFamily: t.body, fontSize: 26, fontWeight: 600, lineHeight: 1.25, color: 'rgba(255,255,255,0.95)', textShadow: '0 2px 10px rgba(0,0,0,0.9)'}}>{credit}</div>
    </AbsoluteFill>
  );
};
