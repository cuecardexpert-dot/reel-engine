import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import {readAccounts} from './settings';
import {ROOT} from './store';

// Reel options for the web app. Same spec as the engine (scripts/reel-options.json) and the same rules as
// scripts/reel-options.mjs: unknown → default; a choice whose service isn't set up falls back (listed in `fallbacks`).

export type Choice = {id: string; label: string; hint?: string; requires?: string; available?: boolean};
export type Spec = {
  version: number;
  niches: Choice[];
  defaultNiche: string;
  themes: Choice[];
  themeAliases: Record<string, string>;
  languages: Choice[];
  formats: Choice[];
  lengths: Choice[];
  voices: Choice[];
  music: Choice[];
  faces: Choice[];
  maxVariants: number;
  maxNotes: number;
};
export type ReelOptions = {format: string; length: string; voice: string; music: string; face: string; variants: string[]; notes: string; fallbacks?: string[]};

const spec = (): Spec => JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'reel-options.json'), 'utf8'));

// Same rule as scripts/reel-options.mjs: a service counts when its key is set and the account has a voice /
// avatar (its own, or the shared one). Without a niche: whether any account can use it.
const services = (niche?: string) => {
  try {
    const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'api', 'config.json'), 'utf8'));
    const accounts = Object.entries(readAccounts()).filter(([id]) => !niche || id === niche).map(([, a]) => a);
    return {
      elevenlabs: Boolean(c.elevenlabs?.enabled && c.elevenlabs.apiKey && accounts.some((a) => a.voiceId || c.elevenlabs.voiceId)),
      heygen: Boolean(c.heygen?.enabled && c.heygen.apiKey && accounts.some((a) => a.avatarId || c.heygen.avatarId)),
    } as Record<string, boolean>;
  } catch {
    return {elevenlabs: false, heygen: false} as Record<string, boolean>;
  }
};

// Spec with `available` flags, for the form (contains no secrets).
export const getChoices = (niche?: string) => {
  const s = spec();
  const sv = services(niche);
  const mark = (l: Choice[]) => l.map((o) => ({...o, available: !o.requires || Boolean(sv[o.requires])}));
  return {...s, themes: mark(s.themes), languages: mark(s.languages), formats: mark(s.formats), lengths: mark(s.lengths), voices: mark(s.voices), music: mark(s.music), faces: mark(s.faces)};
};

// Which account / niche profile (niches/<id>/profile.md) a job belongs to. Unknown or missing → the default.
export const normalizeNiche = (n: unknown) => {
  const s = spec();
  const v = String(n ?? '').toLowerCase().trim().replace(/[\s_]+/g, '-');
  return s.niches.some((x) => x.id === v) ? v : s.defaultNiche;
};
// Archived accounts (consumer-tech since 2026-11-20) take no new reels.
export const isArchivedNiche = (n: unknown) => Boolean((spec().niches as {id: string; archived?: boolean}[]).find((x) => x.id === normalizeNiche(n))?.archived);

export const normalizeTheme = (t: unknown) => {
  const s = spec();
  const v = String(t ?? 'auto').toLowerCase().trim();
  return s.themes.some((x) => x.id === v) ? v : (s.themeAliases[v] ?? 'auto');
};

export const normalizeOptions = (input: Record<string, unknown> = {}, niche?: string): ReelOptions => {
  const s = spec();
  const sv = services(niche);
  const fallbacks: string[] = [];
  const pick = (list: Choice[], value: unknown, fallback: string, field: string) => {
    const v = String(value ?? fallback).toLowerCase().trim();
    const hit = list.find((o) => o.id === v);
    if (!hit) return fallback;
    if (hit.requires && !sv[hit.requires]) {
      fallbacks.push(`${field} "${hit.label}" needs ${hit.requires}, which isn't set up on the PC yet → used "${list.find((o) => o.id === fallback)?.label ?? fallback}"`);
      return fallback;
    }
    return hit.id;
  };
  const variants = (Array.isArray(input.variants) ? input.variants : [])
    .map(normalizeTheme)
    .filter((t, i, a) => t !== 'auto' && a.indexOf(t) === i)
    .slice(0, s.maxVariants);
  const o: ReelOptions = {
    format: pick(s.formats, input.format, 'auto', 'Reel type'),
    length: pick(s.lengths, input.length, 'auto', 'Length'),
    voice: pick(s.voices, input.voice, 'auto', 'Voice'),
    music: pick(s.music, input.music, 'auto', 'Music'),
    face: pick(s.faces, input.face, 'none', 'Face'),
    variants,
    notes: String(input.notes ?? '').trim().slice(0, s.maxNotes),
  };
  if (fallbacks.length) o.fallbacks = fallbacks;
  return o;
};
