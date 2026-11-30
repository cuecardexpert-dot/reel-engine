import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {progress, useEnter} from './anim';
import {SAFE, useTheme} from './theme';

export type TermLine = {
  text: string;
  // cmd: typed after a prompt · out: printed · err / ok / warn: coloured output · comment: dimmed
  // code: a source line (light syntax colouring) · blank: empty line
  kind?: 'cmd' | 'out' | 'err' | 'ok' | 'warn' | 'comment' | 'code' | 'blank';
  // Frame this line starts (defaults: right after the previous one).
  at?: number;
};

type Props = {
  title?: string; // window title: "prod-api-01 — ssh", "deploy.yaml"
  lines: TermLine[];
  prompt?: string; // "$", "PS C:\\>", "root@prod:~#"
  // Characters typed per frame for cmd lines.
  speed?: number;
  // Highlight one line (index) with a band, e.g. the line that broke prod.
  focus?: number;
  delay?: number;
  // Window height; content scrolls up when it overflows.
  height?: number;
  fontSize?: number;
};

const W = 1080 - SAFE.side * 2;
const KEYWORDS = /\b(const|let|var|function|return|if|else|for|while|import|from|export|async|await|def|class|try|catch|throw|new|true|false|null|None|SELECT|FROM|WHERE|kubectl|docker|git|npm|curl|sudo)\b/g;

// Colours keywords, strings, numbers and comments in a code line. Deliberately simple.
const colour = (text: string, t: ReturnType<typeof useTheme>): React.ReactNode[] => {
  const out: React.ReactNode[] = [];
  const re = /(\/\/.*$|#.*$|"[^"]*"|'[^']*'|`[^`]*`|\b\d+(\.\d+)?\b|\b[A-Za-z_]+\b|\s+|.)/g;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    const s = m[0];
    let c: string | undefined;
    if (/^(\/\/|#)/.test(s)) c = t.dark ? '#7A8599' : '#8A8F98';
    else if (/^["'`]/.test(s)) c = t.dark ? '#A5E075' : '#2F8A3A';
    else if (/^\d/.test(s)) c = t.dark ? '#FFB86B' : '#B55A00';
    else if (KEYWORDS.test(s)) c = t.dark ? '#C792EA' : '#7A3EC8';
    KEYWORDS.lastIndex = 0;
    out.push(<span key={k++} style={{color: c}}>{s}</span>);
  }
  return out;
};

// Terminal / code window: commands type out after a prompt, output lines print, errors flash red,
// a blinking block cursor follows the action. SRE incidents, deploys, AI coding tools, hacks explained.
// Always dark inside (real terminals are), framed by the theme's card style.
export const TerminalCode: React.FC<Props> = ({title = 'terminal', lines, prompt = '$', speed = 1.6, focus, delay = 6, height: maxHeight = 900, fontSize: maxFont = 32}) => {
  const t = useTheme();
  const frame = useCurrentFrame();
  const enter = useEnter(0);
  // Mono glyphs are ~0.6em wide: shrink so the longest line fits on one row (min 22px, then it wraps).
  const longest = Math.max(...lines.map((l) => l.text.length + ((l.kind ?? 'out') === 'cmd' ? prompt.length + 1 : 2)));
  const fontSize = Math.max(22, Math.min(maxFont, Math.floor((W - 68 - 24) / (longest * 0.6))));
  const lineH = Math.round(fontSize * 1.5);
  const height = Math.min(maxHeight, 76 + 56 + lines.length * lineH + 20);

  // Schedule: each line starts at its `at` or when the previous one finished.
  let cursor = delay;
  const sched = lines.map((l) => {
    const kind = l.kind ?? 'out';
    const start = l.at ?? cursor;
    const len = kind === 'cmd' ? Math.ceil(l.text.length / speed) + 8 : kind === 'blank' ? 2 : 5;
    cursor = start + len;
    return {...l, kind, start, len};
  });
  const visible = sched.filter((l) => frame >= l.start);
  const active = visible[visible.length - 1];
  const contentH = visible.length * lineH;
  const viewH = height - 96 - 40;
  const scroll = Math.max(0, contentH - viewH);
  const blink = Math.floor(frame / 15) % 2 === 0;
  const green = t.name === 'terminal' ? t.accent : '#4ADE80';
  const colours = {err: '#FF6B6B', ok: green, warn: '#FBBF24', comment: '#7A8599', out: '#D6DEEB', cmd: '#F8FAFC', code: '#E2E8F0', blank: '#fff'};

  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 200}}>
      <div
        style={{
          width: W, height, borderRadius: Math.min(t.radius, 24), overflow: 'hidden', background: '#0B0F14',
          border: t.hard ? `5px solid ${t.text}` : `2px solid ${t.dark ? t.line : '#1F2937'}`,
          boxShadow: t.hard ? `12px 12px 0 ${t.text}` : t.glow ? `0 0 0 1px ${t.accent}33, 0 30px 90px rgba(0,0,0,0.6), 0 0 80px ${t.accent}22` : '0 40px 100px rgba(15,23,42,0.35)',
          opacity: enter, transform: `translateY(${(1 - enter) * 80}px) scale(${0.96 + 0.04 * enter})`,
        }}
      >
        <div style={{height: 76, display: 'flex', alignItems: 'center', gap: 12, padding: '0 26px', background: '#151B23', borderBottom: '1px solid #232B36'}}>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <span key={c} style={{width: 20, height: 20, borderRadius: 10, background: c}} />)}
          <div style={{flex: 1, textAlign: 'center', marginRight: 80, fontFamily: t.mono, fontSize: 26, fontWeight: 700, color: '#8B95A5'}}>{title}</div>
        </div>
        <div style={{position: 'relative', height: height - 76, padding: '28px 34px', overflow: 'hidden'}}>
          <div style={{transform: `translateY(${-scroll}px)`}}>
            {visible.map((l, i) => {
              const typed = l.kind === 'cmd' ? l.text.slice(0, Math.floor((frame - l.start) * speed)) : l.text;
              const isActive = l === active;
              const fade = l.kind === 'cmd' ? 1 : progress(frame, l.start, 4);
              const flash = l.kind === 'err' ? Math.max(0, 1 - (frame - l.start) / 18) : 0;
              const focused = focus === sched.indexOf(l);
              return (
                <div
                  key={i}
                  style={{
                    position: 'relative', minHeight: lineH, display: 'flex', alignItems: 'center', whiteSpace: 'pre-wrap', wordBreak: 'break-all',
                    fontFamily: t.mono, fontSize, fontWeight: l.kind === 'cmd' ? 700 : 500, color: colours[l.kind], opacity: fade,
                    background: focused ? 'rgba(255,107,107,0.14)' : flash ? `rgba(255,107,107,${0.25 * flash})` : undefined,
                    margin: focused || flash ? '0 -34px' : undefined, padding: focused || flash ? '0 34px' : undefined,
                    borderLeft: focused ? '6px solid #FF6B6B' : undefined,
                  }}
                >
                  {l.kind === 'cmd' && <span style={{color: green, marginRight: 16}}>{prompt}</span>}
                  {l.kind === 'err' && <span style={{marginRight: 12}}>✖</span>}
                  {l.kind === 'ok' && <span style={{marginRight: 12}}>✔</span>}
                  {l.kind === 'warn' && <span style={{marginRight: 12}}>▲</span>}
                  <span>{l.kind === 'code' ? colour(typed, t) : typed}</span>
                  {isActive && blink && <span style={{display: 'inline-block', width: fontSize * 0.6, height: fontSize * 1.1, background: green, marginLeft: 4}} />}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
