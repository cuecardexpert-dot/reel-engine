import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {useAudioData} from '@remotion/media-utils';
import {useSceneVoice} from './voiceContext';
import {useTheme} from './theme';

// Stand-in host: an original cartoon anchor ("Kabir") who speaks the voiceover until the creator records their own
// face. The mouth follows the loudness of the scene's voice clip (ReelBuilder passes it through VoiceContext); he blinks,
// bobs with the speech and gestures on loud words. `mode="full"` fills an on-camera scene, `"split"` sits small and high in Split's lower half (face clear of the captions), `"bubble"` fits a FaceBubble.
// Used automatically by ARoll and FaceBubble when there's no recorded clip (`src`).

type Props = {mode?: 'full' | 'split' | 'bubble'; punch?: number};

// 0..1 mouth opening for this frame from the clip's RMS loudness; a gentle procedural chatter when there's no clip.
const useMouth = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {src, offset} = useSceneVoice();
  const audio = useAudioData(src ?? '');
  const f = frame - offset;
  if (src && audio) {
    const wave = audio.channelWaveforms[0];
    const per = audio.sampleRate / fps;
    const rms = (at: number) => {
      const a = Math.max(0, Math.floor(at * per));
      const b = Math.min(wave.length, Math.floor((at + 1) * per));
      if (b <= a) return 0;
      let s = 0;
      for (let i = a; i < b; i += 4) s += wave[i] * wave[i];
      return Math.sqrt(s / Math.ceil((b - a) / 4));
    };
    if (f < 0) return {open: 0, loud: 0};
    // Average two frames so the jaw doesn't flicker.
    const v = (rms(f) * 0.65 + rms(f - 1) * 0.35) * 7;
    return {open: Math.min(1, Math.max(0, (v - 0.05) * 1.3)), loud: Math.min(1, v)};
  }
  if (src) return {open: 0, loud: 0};
  const chatter = Math.max(0, Math.sin(frame / 2.3) * 0.6 + Math.sin(frame / 5.1) * 0.4);
  return {open: chatter * 0.8, loud: chatter * 0.6};
};

export const Presenter: React.FC<Props> = ({mode = 'full', punch = 1}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const {open, loud} = useMouth();
  // Blink for 4 frames roughly every 3–4 s (deterministic per frame).
  const cycle = frame % 107;
  const blink = cycle < 4 ? [0.15, 0.05, 0.05, 0.4][cycle] : 1;
  const bob = Math.sin(frame / 9) * 6 + loud * 5;
  const tilt = Math.sin(frame / 23) * 2.2;
  const brow = loud * 10;
  const handLift = interpolate(Math.sin(frame / 14) + loud * 1.4, [-1, 2.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // Palette: warm skin, charcoal hair, blazer in the theme's accent family.
  const skin = '#C98B62';
  const skinShade = '#B0734D';
  const hair = '#1E1A1D';
  const blazer = t.dark ? '#26324A' : '#2B3A55';
  const shirt = '#F4F1EA';
  const tie = t.accent;
  const bgTop = t.dark ? '#151B26' : '#E8ECF3';
  const bgBottom = t.dark ? '#090C12' : '#C9D1DE';

  const mouthH = 6 + open * 46;
  const mouthW = 64 - open * 10;

  const character = (
    <g transform={`translate(540 ${1010 + bob}) rotate(${tilt}) translate(-540 -1010)`}>
      {/* Body + blazer */}
      <path d="M150 2500 L150 1920 C170 1420 330 1230 540 1230 C750 1230 910 1420 930 1920 L930 2500 Z" fill={blazer} />
      <path d="M455 1240 L540 1420 L625 1240 Z" fill={shirt} />
      <path d="M520 1262 L560 1262 L572 1300 L548 1460 L532 1460 L508 1300 Z" fill={tie} />
      <path d="M455 1240 L405 1270 L470 1520 L540 1420 Z" fill={t.dark ? '#1C2638' : '#22304A'} />
      <path d="M625 1240 L675 1270 L610 1520 L540 1420 Z" fill={t.dark ? '#1C2638' : '#22304A'} />
      {/* Pocket square in the accent */}
      <path d="M700 1420 l46 -6 l-6 30 z" fill={tie} opacity={0.9} />
      {/* Neck */}
      <rect x="478" y="1000" width="124" height="262" rx="50" fill={skinShade} />
      <g transform="translate(0 95)">
      {/* Ears */}
      <ellipse cx="368" cy="880" rx="34" ry="52" fill={skinShade} />
      <ellipse cx="712" cy="880" rx="34" ry="52" fill={skinShade} />
      {/* Head */}
      <ellipse cx="540" cy="850" rx="178" ry="222" fill={skin} />
      {/* Hair: side-swept */}
      <path d="M360 820 C350 640 450 560 560 572 C680 584 740 660 724 800 C700 720 640 690 560 700 C480 708 420 740 384 860 Z" fill={hair} />
      <path d="M560 572 C640 560 700 590 720 640 C680 610 620 600 560 612 Z" fill={hair} />
      {/* Brows */}
      <rect x="430" y={772 - brow} width="80" height="16" rx="8" fill={hair} transform={`rotate(-4 470 ${780 - brow})`} />
      <rect x="570" y={772 - brow} width="80" height="16" rx="8" fill={hair} transform={`rotate(4 610 ${780 - brow})`} />
      {/* Glasses */}
      <g fill="none" stroke="#1B1B1F" strokeWidth={9}>
        <rect x="414" y="808" width="112" height="86" rx="34" />
        <rect x="554" y="808" width="112" height="86" rx="34" />
        <path d="M526 846 h28" />
      </g>
      {/* Eyes (blink scales Y) */}
      <g transform={`translate(0 851) scale(1 ${blink}) translate(0 -851)`}>
        <ellipse cx="470" cy="851" rx="15" ry="18" fill="#1B1B1F" />
        <ellipse cx="610" cy="851" rx="15" ry="18" fill="#1B1B1F" />
        <circle cx="476" cy="845" r="5" fill="#fff" />
        <circle cx="616" cy="845" r="5" fill="#fff" />
      </g>
      {/* Nose */}
      <path d="M540 880 C530 930 522 950 540 960 C552 964 562 958 566 950" fill="none" stroke={skinShade} strokeWidth={9} strokeLinecap="round" />
      {/* Moustache */}
      <path d="M478 992 C505 975 528 978 540 988 C552 978 575 975 602 992 C580 1000 556 998 540 994 C524 998 500 1000 478 992 Z" fill={hair} />
      {/* Mouth */}
      <g transform="translate(540 1028)">
        <ellipse rx={mouthW / 2} ry={mouthH / 2} fill="#5B1E22" />
        {open > 0.25 && <rect x={-mouthW / 2 + 10} y={-mouthH / 2} width={mouthW - 20} height={Math.min(12, mouthH * 0.25)} rx={5} fill="#F5F1EA" />}
        {open > 0.35 && <ellipse cy={mouthH / 2 - 8} rx={mouthW / 3} ry={Math.max(3, mouthH * 0.18)} fill="#C2585E" />}
      </g>
      {/* Cheeks */}
      <ellipse cx="430" cy="960" rx="30" ry="18" fill="#E07F6A" opacity={0.25} />
      <ellipse cx="650" cy="960" rx="30" ry="18" fill="#E07F6A" opacity={0.25} />
      </g>
      {/* Gesturing hand (rises on loud words) */}
      <g transform={`translate(0 ${-handLift * 120})`}>
        <path d="M760 2400 L760 1920 C770 1760 800 1640 850 1600" stroke={blazer} strokeWidth={110} strokeLinecap="round" fill="none" />
        <ellipse cx="860" cy="1560" rx="62" ry="70" fill={skin} />
        <rect x="822" y="1478" width="26" height="70" rx="13" fill={skin} />
        <rect x="852" y="1468" width="26" height="78" rx="13" fill={skin} />
        <rect x="882" y="1478" width="24" height="70" rx="12" fill={skin} />
      </g>
    </g>
  );

  if (mode === 'bubble')
    return (
      <svg data-qa="presenter" viewBox="300 712 480 480" width="100%" height="100%" style={{background: `linear-gradient(180deg, ${bgTop}, ${bgBottom})`}}>
        {character}
      </svg>
    );

  return (
    <AbsoluteFill data-qa="presenter" style={{background: `linear-gradient(180deg, ${bgTop} 0%, ${bgBottom} 100%)`, overflow: 'hidden'}}>
      {/* Studio: soft accent glow + desk line */}
      <AbsoluteFill style={{background: `radial-gradient(60% 40% at 50% 38%, ${t.accent}22, transparent 70%)`}} />
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{transform: `scale(${punch})`, transformOrigin: '50% 45%'}}>
        <g opacity={0.5}>
          {Array.from({length: 7}).map((_, i) => (
            <rect key={i} x={70 + i * 140} y={300} width={90} height={520} rx={12} fill={t.dark ? '#ffffff' : '#0F172A'} opacity={0.035} />
          ))}
        </g>
        {mode === 'split' ? <g transform="translate(0 -62) translate(540 376) scale(0.62) translate(-540 -376)">{character}</g> : character}
      </svg>
    </AbsoluteFill>
  );
};
