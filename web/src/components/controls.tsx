'use client';

// Pickers shared by the New reel page and Settings, so both always look and behave the same.
import {useEffect, useState} from 'react';
import {lookOf} from '@/lib/looks';
import type {NicheUi} from '@/lib/niches';
import {IconBolt, IconBulb, IconCheck, IconList, IconNotEqual, IconSpark, IconTimeline, IconVersus} from './Icons';

export type Choice = {id: string; label: string; hint?: string; available?: boolean};
export type NicheChoice = Choice & {themes: string[]; music: string[]};
export type AccountDefaults = {language: string; theme: string; format: string; length: string; voice: string; music: string; face: string; variants: string[]; notes: string};
export type Choices = {
  niches: NicheChoice[];
  themes: Choice[];
  languages: Choice[];
  formats: Choice[];
  lengths: Choice[];
  voices: Choice[];
  music: Choice[];
  faces: Choice[];
  maxVariants: number;
  maxNotes: number;
  accounts?: Record<string, AccountDefaults>;
};
export type Opts = {format: string; length: string; voice: string; music: string; face: string; variants: string[]; notes: string};
export const DEFAULT_OPTS: Opts = {format: 'auto', length: 'auto', voice: 'auto', music: 'auto', face: 'none', variants: [], notes: ''};

// This account's looks and music beds (scripts/reel-options.json → niches[].themes / music).
export const poolOf = (choices: Choices | null, niche: string) => {
  const pool = choices?.niches?.find((n) => n.id === niche);
  return {
    pool,
    themes: (choices?.themes ?? []).filter((t) => t.id !== 'auto' && (!pool || pool.themes.includes(t.id))),
    music: (choices?.music ?? []).filter((m) => m.id === 'auto' || m.id === 'none' || !pool || pool.music.includes(m.id)).map((m) => ({...m, label: MUSIC_LABEL[m.id] ?? m.label})),
  };
};

export const FORMAT_ICON: Record<string, (p: {className?: string}) => React.ReactNode> = {
  auto: IconSpark,
  explainer: IconBulb,
  breaking: IconBolt,
  story: IconTimeline,
  versus: IconVersus,
  list: IconList,
  myth: IconNotEqual,
};

export const MUSIC_LABEL: Record<string, string> = {auto: 'Auto', none: 'No music', news: 'News', hype: 'Hype', serious: 'Serious', uplift: 'Uplift', tech: 'Tech', luxe: 'Luxe', 'night-pulse': 'Night pulse'};

export function Segmented({items, value, onChange}: {items: Choice[]; value: string; onChange: (id: string) => void}) {
  if (!items.length) return <div className="shimmer h-11 rounded-full bg-surface" />;
  return (
    <div className="flex rounded-full border border-line bg-surface elev p-1">
      {items.map((c) => {
        const on = value === c.id;
        return (
          <button
            key={c.id}
            type="button"
            title={c.hint}
            onClick={() => onChange(c.id)}
            className={`flex-1 rounded-full px-2 py-2 text-[13px] transition ${on ? 'bg-fg font-medium text-canvas' : 'text-fg-3 hover:text-fg'}`}
          >
            {c.label}
          </button>
        );
      })}
    </div>
  );
}

export function Chips({items, value, onChange, ui}: {items: Choice[]; value: string; onChange: (id: string) => void; ui: NicheUi}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((c) => {
        const on = value === c.id;
        const off = c.available === false;
        return (
          <button
            type="button"
            key={c.id}
            disabled={off}
            title={off ? `${c.hint ?? ''} · not set up yet` : c.hint}
            onClick={() => onChange(c.id)}
            className={`rounded-full border px-3.5 py-1.5 text-[13px] transition ${
              on ? `${ui.accent.border} ${ui.accent.soft} text-fg` : off ? 'cursor-not-allowed border-line text-fg-5' : 'border-line text-fg-2 hover:border-line-strong hover:text-fg'
            }`}
          >
            {c.label}
            {off && <span className="ml-1.5 text-[10px] uppercase tracking-wide text-fg-5">soon</span>}
          </button>
        );
      })}
    </div>
  );
}

// Real frames of a sample reel in each theme (scripts/look-previews.mjs → web/public/looks/), loaded once.
type LookIndex = {frames: number; themes: string[]};
let lookIndex: Promise<LookIndex | null> | null = null;
const loadLookIndex = () =>
  (lookIndex ??= fetch('/looks/index.json')
    .then((r) => (r.ok ? (r.json() as Promise<LookIndex>) : null))
    .catch(() => null));

function useLookFrames(id: string) {
  const [frames, setFrames] = useState<string[]>([]);
  useEffect(() => {
    let live = true;
    loadLookIndex().then((ix) => {
      if (live && ix?.themes.includes(id)) setFrames(Array.from({length: ix.frames}, (_, i) => `/looks/${id}-${i + 1}.jpg`));
    });
    return () => {
      live = false;
    };
  }, [id]);
  return frames;
}

// While hovered: steps through the frames (a hook, a card, a chart, a proof) so the look reads as a sequence.
function useCycle(n: number, playing: boolean, ms = 850) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!playing || n < 2) return setI(0);
    const h = setInterval(() => setI((x) => (x + 1) % n), ms);
    return () => clearInterval(h);
  }, [n, playing, ms]);
  return i;
}

// A larger floating preview next to the hovered card (fixed, so the scrolling row can't clip it).
function LookPopover({rect, frames, i, label, hint}: {rect: DOMRect; frames: string[]; i: number; label: string; hint?: string}) {
  const W = 210;
  const H = Math.round((W * 16) / 9);
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
  const total = H + 64; // frames + label
  // Beside the card (right, else left), kept inside the window; above/below only when there's no room at the sides.
  const side = rect.right + 12 + W <= vw - 8 ? rect.right + 12 : rect.left - 12 - W >= 8 ? rect.left - 12 - W : null;
  const left = side ?? Math.min(Math.max(8, rect.left + rect.width / 2 - W / 2), vw - W - 8);
  const top = side != null ? Math.min(Math.max(8, rect.top + rect.height / 2 - total / 2), vh - total - 8) : rect.top - total - 8 > 8 ? rect.top - total - 8 : Math.min(rect.bottom + 10, vh - total - 8);
  return (
    <div className="pointer-events-none fixed z-50 w-[210px] overflow-hidden rounded-2xl bg-surface shadow-2xl ring-1 ring-line" style={{left, top}}>
      <div className="relative bg-black" style={{height: H}}>
        {frames.map((src, k) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} src={src} alt="" className="absolute inset-0 size-full object-cover transition-opacity duration-300" style={{opacity: k === i ? 1 : 0}} />
        ))}
        <div className="absolute inset-x-3 top-2 flex gap-1">
          {frames.map((src, k) => (
            <span key={src} className={`h-[3px] flex-1 rounded-full ${k <= i ? 'bg-white' : 'bg-white/35'}`} />
          ))}
        </div>
      </div>
      <div className="px-3 py-2.5">
        <div className="text-[13px] font-semibold text-fg">{label}</div>
        {hint && <div className="mt-0.5 text-[11.5px] leading-snug text-fg-4">{hint}</div>}
      </div>
    </div>
  );
}

// A mini 9:16 frame in a theme's colours; on hover it plays real frames of a sample reel in that look.
export function LookCard({id, label, hint, on, onClick, ui, title}: {id: string; label: string; hint?: string; on: boolean; onClick: () => void; ui: NicheUi; title: string}) {
  const frames = useLookFrames(id);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const i = useCycle(frames.length, !!rect);
  const show = (e: React.SyntheticEvent<HTMLElement>) => frames.length && setRect(e.currentTarget.getBoundingClientRect());
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={show}
      onMouseLeave={() => setRect(null)}
      onFocus={show}
      onBlur={() => setRect(null)}
      className="group flex w-[92px] shrink-0 flex-col items-center gap-2"
    >
      <span className={`block w-full rounded-[18px] p-[3px] transition ${on ? `ring-2 ${ui.accent.ring}` : 'ring-1 ring-line group-hover:ring-line-strong'}`}>
        {rect && frames.length ? (
          <span className="relative block aspect-[9/16] overflow-hidden rounded-[15px] bg-black">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={frames[i]} alt="" className="absolute inset-0 size-full object-cover" />
          </span>
        ) : (
          <MiniFrame id={id} title={title} />
        )}
      </span>
      {rect && frames.length > 0 && <LookPopover rect={rect} frames={frames} i={i} label={label} hint={hint} />}
      <span className={`flex items-center gap-1 text-[12px] ${on ? 'font-medium text-fg' : 'text-fg-4 group-hover:text-fg-2'}`}>
        {on && <IconCheck className="size-3" />}
        {label}
      </span>
    </button>
  );
}

export function MiniFrame({id, title, big}: {id: string; title: string; big?: boolean}) {
  const l = lookOf(id);
  if (!l)
    return (
      <span className="relative block aspect-[9/16] overflow-hidden rounded-[15px] bg-[conic-gradient(from_210deg,#FFB547,#4F46E5,#39FF88,#E10600,#D9B46C,#F2731C,#FFB547)]">
        <span className="absolute inset-0 grid place-items-center bg-black/45 backdrop-blur-[2px]">
          <IconSpark className={big ? 'size-8 text-white' : 'size-5 text-white'} />
        </span>
      </span>
    );
  const font = l.serif ? 'ui-serif, Georgia, serif' : undefined;
  const words = (title || 'Your headline goes here').split(/\s+/).slice(0, big ? 9 : 5).join(' ');
  return (
    <span className="relative block aspect-[9/16] overflow-hidden rounded-[15px]" style={{background: l.bg, color: l.text}}>
      <span className={`absolute left-[11%] right-[11%] top-[13%] block font-bold uppercase tracking-wider ${big ? 'text-[10px]' : 'text-[5px]'}`} style={{color: l.accent}}>
        Explained
      </span>
      <span
        className={`absolute left-[11%] right-[11%] top-[19%] block font-semibold leading-[1.08] ${big ? 'text-[19px]' : 'text-[8.5px]'}`}
        style={{fontFamily: font, letterSpacing: l.serif ? '-0.01em' : '-0.03em'}}
      >
        {words}
      </span>
      <span className="absolute inset-x-[11%] top-[52%] block h-[19%] rounded-[6%] shadow-sm" style={{background: l.panel, boxShadow: `inset 0 0 0 1px ${l.text}14`}}>
        <span className="absolute bottom-[18%] left-[10%] block h-[40%] w-[12%] rounded-[2px]" style={{background: l.accent}} />
        <span className="absolute bottom-[18%] left-[28%] block h-[62%] w-[12%] rounded-[2px]" style={{background: l.accent, opacity: 0.7}} />
        <span className="absolute bottom-[18%] left-[46%] block h-[28%] w-[12%] rounded-[2px]" style={{background: l.text, opacity: 0.25}} />
        <span className="absolute bottom-[18%] left-[64%] block h-[78%] w-[12%] rounded-[2px]" style={{background: l.accent}} />
      </span>
      <span className="absolute left-1/2 top-[76%] block -translate-x-1/2 whitespace-nowrap rounded-full px-[7%] py-[2%] font-bold" style={{background: l.accent, color: l.bg, fontSize: big ? 11 : 5}}>
        ₹ 4,200 Cr
      </span>
    </span>
  );
}


export function FormatGrid({items, value, onChange, ui}: {items: Choice[]; value: string; onChange: (id: string) => void; ui: NicheUi}) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {items.map((f) => {
        const Icon = FORMAT_ICON[f.id] ?? IconSpark;
        const on = value === f.id;
        return (
          <button
            key={f.id}
            type="button"
            onClick={() => onChange(f.id)}
            aria-pressed={on}
            className={`group flex flex-col items-start gap-3 rounded-2xl border p-3.5 text-left transition sm:p-4 ${on ? `${ui.accent.border} ${ui.accent.soft}` : 'border-line bg-surface elev hover:border-line-strong'}`}
          >
            <span className={`grid size-8 place-items-center rounded-xl ${on ? ui.accent.solid : 'bg-fill text-fg-2'}`}>
              <Icon className="size-4" />
            </span>
            <span>
              <span className="block text-[13.5px] font-medium text-fg">{f.label}</span>
              <span className="mt-0.5 block text-[12px] leading-snug text-fg-4">{f.hint}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

// Extra looks: the same reel rendered in more themes.
export function VariantPicker({themes, main, value, onToggle}: {themes: Choice[]; main: string; value: string[]; onToggle: (id: string) => void}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {themes
        .filter((t) => t.id !== main)
        .map((t) => {
          const on = value.includes(t.id);
          const l = lookOf(t.id);
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(t.id)}
              className={`flex items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3 text-[13px] transition ${on ? 'border-fg-4 bg-fill-strong text-fg' : 'border-line text-fg-3 hover:border-line-strong hover:text-fg'}`}
            >
              <span className="grid size-5 place-items-center rounded-full ring-1 ring-line-strong" style={{background: l?.bg, color: l?.accent}}>
                {on ? <IconCheck className="size-3" /> : <span className="size-2 rounded-full" style={{background: l?.accent}} />}
              </span>
              {t.label}
            </button>
          );
        })}
    </div>
  );
}

export function LookRow({themes, value, onChange, ui, title, loading}: {themes: Choice[]; value: string; onChange: (id: string) => void; ui: NicheUi; title: string; loading?: boolean}) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      <LookCard id="auto" label="Auto" on={value === 'auto'} onClick={() => onChange('auto')} ui={ui} title={title} />
      {themes.map((t) => (
        <LookCard key={t.id} id={t.id} label={t.label} hint={t.hint} on={value === t.id} onClick={() => onChange(t.id)} ui={ui} title={title} />
      ))}
      {loading && Array.from({length: 4}).map((_, i) => <div key={i} className="shimmer h-[164px] w-[92px] shrink-0 rounded-2xl bg-surface" />)}
    </div>
  );
}

// iOS-style on/off switch.
export function Switch({on, onChange, label, accent = 'bg-emerald-500'}: {on: boolean; onChange: (v: boolean) => void; label: string; accent?: string}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-[26px] w-[44px] shrink-0 rounded-full transition ${on ? accent : 'bg-fill-strong ring-1 ring-inset ring-line'}`}
    >
      <span className={`absolute top-[3px] size-5 rounded-full bg-white shadow-sm transition-all ${on ? 'left-[21px]' : 'left-[3px]'}`} />
    </button>
  );
}

export function Field({label, hint, children}: {label: string; hint?: React.ReactNode; children: React.ReactNode}) {
  return (
    <div>
      <div className="mb-2.5 flex items-baseline justify-between gap-3">
        <span className="text-[12.5px] font-medium text-fg-2">{label}</span>
        {hint && <span className="text-right text-[11.5px] text-fg-5">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

export const inputCls =
  'w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-[14px] text-fg outline-none transition placeholder:text-fg-5 focus:border-line-strong focus-visible:outline-none';
