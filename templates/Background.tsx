import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Unfit} from './fit';
import {tone, useTheme, type Tone} from './theme';

// Theme-aware backdrop behind every graphic scene. `tint` colours the glow/blobs.
// Always full frame, even when the scene's content is auto-fitted (see fit.tsx).
export const Background: React.FC<{tint?: Tone | string}> = (p) => (
  <Unfit>
    <BackgroundLayer {...p} />
  </Unfit>
);

const BackgroundLayer: React.FC<{tint?: Tone | string}> = ({tint = 'accent'}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const c = tone(t, tint);
  const x = 50 + Math.sin(frame / 90) * 10;
  const fade = 'radial-gradient(circle at 50% 40%, black 25%, transparent 75%)';

  if (t.backdrop === 'paper') {
    return (
      <AbsoluteFill style={{background: t.bg}}>
        <AbsoluteFill style={{backgroundImage: `linear-gradient(${t.grid} 2px, transparent 2px)`, backgroundSize: '100% 64px', opacity: 0.7}} />
        <AbsoluteFill style={{background: `radial-gradient(circle at ${x}% 20%, ${c}1A 0%, transparent 45%)`}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 150, height: 6, background: t.text}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 162, height: 2, background: t.text}} />
      </AbsoluteFill>
    );
  }

  if (t.backdrop === 'mesh') {
    const blob = (cx: number, cy: number, r: number, color: string) => (
      <div style={{position: 'absolute', left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: r, background: color, filter: 'blur(110px)', opacity: 0.55}} />
    );
    return (
      <AbsoluteFill style={{background: t.bg, overflow: 'hidden'}}>
        {blob(200 + Math.sin(frame / 70) * 60, 380, 340, `${c}55`)}
        {blob(900, 900 + Math.cos(frame / 80) * 60, 380, '#7DD3FC66')}
        {blob(500, 1600, 360, '#F0ABFC44')}
        <AbsoluteFill style={{backgroundImage: `radial-gradient(${t.line} 2px, transparent 2px)`, backgroundSize: '44px 44px', maskImage: fade, WebkitMaskImage: fade, opacity: 0.8}} />
      </AbsoluteFill>
    );
  }

  if (t.backdrop === 'terminal') {
    return (
      <AbsoluteFill style={{background: t.bg}}>
        <AbsoluteFill style={{background: `radial-gradient(circle at ${x}% 30%, ${c}1F 0%, transparent 55%)`}} />
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(${t.grid} 2px, transparent 2px), linear-gradient(90deg, ${t.grid} 2px, transparent 2px)`,
            backgroundSize: '54px 54px',
            maskImage: fade,
            WebkitMaskImage: fade,
          }}
        />
        <AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0px, rgba(0,0,0,0.25) 2px, transparent 2px, transparent 5px)'}} />
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, transparent 50%, rgba(0,0,0,0.7) 100%)'}} />
      </AbsoluteFill>
    );
  }

  if (t.backdrop === 'neon') {
    // Synthwave: glowing horizon + perspective grid floor scrolling toward the viewer.
    const HORIZON = 1180;
    const scroll = (frame % 30) / 30;
    const rows = Array.from({length: 14}, (_, i) => {
      const k = (i + scroll) / 14;
      return HORIZON + (1920 - HORIZON) * k * k;
    });
    return (
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${t.bg} 0%, #1A0838 55%, #2B0A4A 100%)`}}>
        <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% ${(HORIZON / 1920) * 100}%, ${t.highlight}55 0%, transparent 40%)`}} />
        <AbsoluteFill style={{background: `radial-gradient(circle at ${x}% 25%, ${c}22 0%, transparent 45%)`}} />
        <svg width="1080" height="1920" style={{position: 'absolute', opacity: 0.55}}>
          <line x1={0} y1={HORIZON} x2={1080} y2={HORIZON} stroke={t.highlight} strokeWidth={3} />
          {rows.map((y, i) => (
            <line key={i} x1={0} y1={y} x2={1080} y2={y} stroke={t.highlight} strokeWidth={1.5 + (y - HORIZON) / 300} opacity={(y - HORIZON) / (1920 - HORIZON)} />
          ))}
          {Array.from({length: 17}, (_, i) => (
            <line key={`v${i}`} x1={540} y1={HORIZON} x2={540 + (i - 8) * 260} y2={1920} stroke={t.highlight} strokeWidth={1.5} opacity={0.6} />
          ))}
        </svg>
      </AbsoluteFill>
    );
  }

  if (t.backdrop === 'newsprint') {
    // Tabloid: halftone corners, heavy rules, red edge strip.
    const halftone = (pos: string) => ({
      backgroundImage: `radial-gradient(${t.text} 30%, transparent 32%)`,
      backgroundSize: '22px 22px',
      maskImage: `radial-gradient(circle at ${pos}, black 0%, transparent 38%)`,
      WebkitMaskImage: `radial-gradient(circle at ${pos}, black 0%, transparent 38%)`,
      opacity: 0.18,
    });
    return (
      <AbsoluteFill style={{background: t.bg}}>
        <AbsoluteFill style={halftone('100% 0%')} />
        <AbsoluteFill style={halftone('0% 100%')} />
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 18, background: t.accent}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 152, height: 10, background: t.text}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 170, height: 3, background: t.text}} />
      </AbsoluteFill>
    );
  }

  if (t.backdrop === 'luxe') {
    // Black velvet, gold vignette, a slow light sweep and a thin double frame.
    const sweep = ((frame % 180) / 180) * 160 - 30;
    return (
      <AbsoluteFill style={{background: t.bg}}>
        <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 30%, ${c}1E 0%, transparent 60%)`}} />
        <AbsoluteFill style={{background: `linear-gradient(115deg, transparent ${sweep}%, ${t.accent}10 ${sweep + 8}%, transparent ${sweep + 16}%)`}} />
        <div style={{position: 'absolute', inset: 40, border: `1px solid ${t.accent}55`}} />
        <div style={{position: 'absolute', inset: 52, border: `1px solid ${t.accent}22`}} />
        {[
          [40, 40],
          [1040, 40],
          [40, 1880],
          [1040, 1880],
        ].map(([px, py], i) => (
          <div key={i} style={{position: 'absolute', left: px - 7, top: py - 7, width: 14, height: 14, background: t.accent, transform: 'rotate(45deg)'}} />
        ))}
      </AbsoluteFill>
    );
  }

  if (t.backdrop === 'pop') {
    // Bright flat colour with floating outlined stickers.
    const shapes: [string, number, number, number][] = [
      ['circle', 120, 300, 0],
      ['star', 960, 260, 1],
      ['squiggle', 900, 1250, 2],
      ['circle', 980, 820, 3],
      ['star', 90, 1180, 4],
    ];
    const draw = (kind: string) =>
      kind === 'circle' ? (
        <circle cx={50} cy={50} r={36} fill={t.highlight} stroke={t.text} strokeWidth={6} />
      ) : kind === 'star' ? (
        <path d="M50 6 L61 38 L95 38 L67 58 L78 92 L50 71 L22 92 L33 58 L5 38 L39 38 Z" fill={t.accent} stroke={t.text} strokeWidth={6} strokeLinejoin="round" />
      ) : (
        <path d="M6 60 Q22 30 38 60 T70 60 T96 50" fill="none" stroke={t.text} strokeWidth={8} strokeLinecap="round" />
      );
    return (
      <AbsoluteFill style={{background: t.bg}}>
        <AbsoluteFill style={{backgroundImage: `radial-gradient(${t.grid} 3px, transparent 3px)`, backgroundSize: '36px 36px'}} />
        {shapes.map(([kind, sx, sy, i]) => (
          <svg
            key={i}
            width={110}
            height={110}
            viewBox="0 0 100 100"
            style={{position: 'absolute', left: sx - 55, top: sy - 55 + Math.sin((frame + i * 20) / 18) * 10, transform: `rotate(${Math.sin((frame + i * 30) / 40) * 12}deg)`}}
          >
            {draw(kind)}
          </svg>
        ))}
      </AbsoluteFill>
    );
  }

  if (t.backdrop === 'markets') {
    // Trading desk: fine grid, a faint price line drifting across, a glow behind the content.
    const pts = Array.from({length: 24}, (_, i) => {
      const px = i * 50 - ((frame * 1.2) % 50);
      const py = 1180 - i * 22 + Math.sin(i * 1.7 + frame / 40) * 70 + Math.cos(i * 0.6) * 50;
      return `${px},${py}`;
    }).join(' ');
    return (
      <AbsoluteFill style={{background: t.bg, overflow: 'hidden'}}>
        <AbsoluteFill style={{background: `radial-gradient(circle at ${x}% 30%, ${c}1C 0%, transparent 50%), radial-gradient(circle at 80% 90%, ${t.blue}14 0%, transparent 45%)`}} />
        <AbsoluteFill style={{backgroundImage: `linear-gradient(${t.grid} 2px, transparent 2px), linear-gradient(90deg, ${t.grid} 2px, transparent 2px)`, backgroundSize: '90px 90px', maskImage: fade, WebkitMaskImage: fade}} />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.16}}>
          <polyline points={pts} fill="none" stroke={t.good} strokeWidth={5} strokeLinejoin="round" />
        </svg>
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)'}} />
      </AbsoluteFill>
    );
  }

  if (t.backdrop === 'mint') {
    const blob = (cx: number, cy: number, r: number, color: string) => (
      <div style={{position: 'absolute', left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: r, background: color, filter: 'blur(120px)', opacity: 0.6}} />
    );
    return (
      <AbsoluteFill style={{background: t.bg, overflow: 'hidden'}}>
        {blob(180 + Math.sin(frame / 70) * 50, 360, 340, `${t.accent}44`)}
        {blob(920, 1000 + Math.cos(frame / 80) * 50, 360, `${t.blue}26`)}
        {blob(520, 1650, 340, `${t.accent}2E`)}
        <AbsoluteFill style={{backgroundImage: `radial-gradient(${t.line} 2px, transparent 2px)`, backgroundSize: '46px 46px', maskImage: fade, WebkitMaskImage: fade, opacity: 0.7}} />
      </AbsoluteFill>
    );
  }

  if (t.backdrop === 'bazaar') {
    // Maroon poster: marigold halftone, a festive toran (bunting) under the top safe line, a warm vignette.
    const flags = Array.from({length: 14}, (_, i) => i);
    const sway = Math.sin(frame / 25) * 3;
    const band = 'linear-gradient(180deg, black 0%, transparent 35%, transparent 70%, black 100%)';
    return (
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 35%, ${t.bg2} 0%, ${t.bg} 70%)`, overflow: 'hidden'}}>
        <AbsoluteFill style={{backgroundImage: `radial-gradient(${t.accent}2E 3px, transparent 3.5px)`, backgroundSize: '34px 34px', maskImage: band, WebkitMaskImage: band}} />
        <svg width={1080} height={120} style={{position: 'absolute', left: 0, top: 120}}>
          <path d={`M0 18 Q540 ${48 + sway} 1080 18`} fill="none" stroke={t.accent} strokeWidth={3} />
          {flags.map((i) => {
            const fx = 20 + i * 76;
            const fy = 18 + Math.sin((fx / 1080) * Math.PI) * (30 + sway);
            return <path key={i} d={`M${fx} ${fy} L${fx + 56} ${fy} L${fx + 28} ${fy + 52} Z`} fill={i % 3 === 0 ? t.accent : i % 3 === 1 ? '#FF6F3C' : t.good} opacity={0.9} />;
          })}
        </svg>
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, transparent 55%, rgba(20,0,5,0.6) 100%)'}} />
      </AbsoluteFill>
    );
  }

  if (t.backdrop === 'bharat') {
    // Warm cream, soft saffron/green glows, a slow geometric rangoli motif, thin tricolour rule.
    const petals = Array.from({length: 16}, (_, i) => (i * 360) / 16);
    return (
      <AbsoluteFill style={{background: t.bg, overflow: 'hidden'}}>
        <AbsoluteFill style={{background: `radial-gradient(circle at 15% 12%, ${t.accent}26 0%, transparent 40%), radial-gradient(circle at 90% 85%, ${t.good}1F 0%, transparent 40%)`}} />
        <svg width={900} height={900} viewBox="-100 -100 200 200" style={{position: 'absolute', right: -380, top: 520, opacity: 0.09, transform: `rotate(${frame * 0.15}deg)`}}>
          {petals.map((a) => (
            <ellipse key={a} cx={0} cy={-55} rx={14} ry={40} fill="none" stroke={t.blue} strokeWidth={1.6} transform={`rotate(${a})`} />
          ))}
          <circle r={30} fill="none" stroke={t.blue} strokeWidth={1.6} />
          <circle r={92} fill="none" stroke={t.blue} strokeWidth={1.2} strokeDasharray="3 4" />
        </svg>
        <AbsoluteFill style={{backgroundImage: `radial-gradient(${t.grid} 2px, transparent 2px)`, backgroundSize: '40px 40px', maskImage: fade, WebkitMaskImage: fade}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 160, height: 6, display: 'flex'}}>
          <div style={{flex: 1, background: t.accent}} />
          <div style={{flex: 1, background: '#FFFFFF'}} />
          <div style={{flex: 1, background: t.good}} />
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{background: t.bg}}>
      <AbsoluteFill style={{background: `radial-gradient(circle at ${x}% 32%, ${c}2B 0%, transparent 55%)`}} />
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${t.grid} 2px, transparent 2px), linear-gradient(90deg, ${t.grid} 2px, transparent 2px)`,
          backgroundSize: '72px 72px',
          maskImage: fade,
          WebkitMaskImage: fade,
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

// Animated film grain over the whole frame. Strength comes from the theme.
export const Grain: React.FC = () => {
  const t = useTheme();
  const frame = useCurrentFrame();
  if (!t.grain) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: t.grain, mixBlendMode: t.dark ? 'screen' : 'multiply'}}>
      <svg width="100%" height="100%">
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 12} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};
