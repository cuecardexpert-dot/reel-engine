import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fadeUp, progress, useEnter} from './anim';
import {CAPTION_TOP, SAFE, useTheme} from './theme';

// Proof, full frame: a real headline typeset huge on a newspaper/web sheet that fills the width, the camera slowly
// pushing in, and a marker sweeping across the phrase that matters at `at`. Only real, verified wording with the outlet
// and date (same rule as NewsCard). The outlet is shown as text, never as a recreated masthead logo.
type Props = {
  outlet: string; // "The Hindu BusinessLine"
  date: string; // "20 Nov 2026"
  headline: string; // exact wording
  highlight?: string; // a phrase inside the headline to mark
  dek?: string; // optional standfirst (exact wording)
  section?: string; // "MARKETS"
  at?: number; // frame the marker sweeps
};

export const HeadlineZoom: React.FC<Props> = ({outlet, date, headline, highlight, dek, section, at = 24}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const enter = useEnter(0);
  const deck = useEnter(10);
  const z = interpolate(frame, [0, 260], [1, 1.06], {extrapolateRight: 'clamp'});
  const sweep = progress(frame, at, 14);
  const size = Math.max(76, Math.min(118, 2600 / Math.sqrt(headline.length * 18)));
  const parts = highlight && headline.includes(highlight) ? headline.split(highlight) : [headline];
  const paper = t.dark ? '#F3EFE6' : '#FFFFFF';
  const ink = '#111111';
  const band = CAPTION_TOP - SAFE.top;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: SAFE.top - 20}}>
      <div
        style={{
          width: 940, minHeight: band * 0.9, background: paper, color: ink, borderRadius: 18, padding: '54px 56px',
          boxShadow: t.hard ? `14px 14px 0 ${t.text}` : '0 40px 90px rgba(0,0,0,0.35)', transform: `scale(${z * (0.94 + 0.06 * enter)}) rotate(${-0.6 + 0.6 * enter}deg)`,
          transformOrigin: '50% 40%', opacity: enter, display: 'flex', flexDirection: 'column',
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `4px solid ${ink}`, paddingBottom: 18}}>
          <span style={{fontFamily: t.body, fontWeight: 800, fontSize: 34, letterSpacing: 0.5}}>{outlet}</span>
          <span style={{fontFamily: t.mono, fontSize: 26, color: '#555'}}>{date}</span>
        </div>
        {section && <div style={{marginTop: 26, fontFamily: t.mono, fontSize: 26, fontWeight: 700, letterSpacing: 3, color: '#B3261E'}}>{section}</div>}
        <div style={{marginTop: 26, fontFamily: '"Georgia", "Times New Roman", serif', fontWeight: 700, fontSize: size, lineHeight: 1.08, letterSpacing: -1.5}}>
          {parts.length === 2 ? (
            <>
              {parts[0]}
              {/* The marker is the span's own background, cloned per line, so it sits exactly on the words even when the
                  phrase wraps (an absolute box covered the wrong area on two-line phrases: critic, reel-025). */}
              <span
                style={{
                  backgroundImage: `linear-gradient(${t.highlight}, ${t.highlight})`, backgroundRepeat: 'no-repeat',
                  backgroundSize: `${sweep * 100}% 84%`, backgroundPosition: '0 70%', boxDecorationBreak: 'clone',
                  WebkitBoxDecorationBreak: 'clone', padding: '0 6px', margin: '0 -6px', borderRadius: 6,
                }}
              >
                {highlight}
              </span>
              {parts[1]}
            </>
          ) : (
            headline
          )}
        </div>
        {dek && <div style={{...fadeUp(deck), marginTop: 30, fontFamily: t.body, fontSize: 40, lineHeight: 1.35, color: '#333'}}>{dek}</div>}
        <div style={{flex: 1}} />
        <div style={{marginTop: 30, display: 'flex', flexDirection: 'column', gap: 16}}>
          {[0.92, 0.85, 0.6].map((w, i) => (
            <div key={i} style={{height: 18, width: `${w * 100}%`, background: '#E4E1DA', borderRadius: 9}} />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
