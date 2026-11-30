// Reel options shared by every way a job arrives (web app, intake API) and by the
// auto-builder and render worker. The spec (labels, hints, what needs which service) lives in
// scripts/reel-options.json so the web app and API clients show exactly the same choices.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SPEC = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'reel-options.json'), 'utf8'));

const ids = (list) => list.map((o) => o.id);
const THEME_IDS = ids(SPEC.themes);

// Which optional services this PC has set up (api/config.json). Options that need a missing service fall back.
// With a niche: whether that account can use them (its own voice / avatar, or the shared one).
// Without: whether any account can (what an API client should offer).
export const services = (niche) => {
  let cfg = {};
  try {
    cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'api', 'config.json'), 'utf8'));
  } catch {
    /* no config yet */
  }
  const ids = niche ? [normalizeNiche(niche)] : SPEC.niches.map((n) => n.id);
  const has = (field, shared) => ids.some((id) => (readAccounts().accounts[id]?.[field] || shared));
  return {
    elevenlabs: Boolean(cfg.elevenlabs?.enabled && cfg.elevenlabs.apiKey && has('voiceId', cfg.elevenlabs.voiceId)),
    heygen: Boolean(cfg.heygen?.enabled && cfg.heygen.apiKey && has('avatarId', cfg.heygen.avatarId)),
  };
};

// The spec with an `available` flag on every choice: what an API client should enable right now.
export const capabilities = () => {
  const s = services();
  const mark = (list) => list.map((o) => ({...o, available: !o.requires || Boolean(s[o.requires])}));
  return {
    version: SPEC.version,
    niches: activeNiches(),
    defaultNiche: SPEC.defaultNiche,
    services: s,
    themes: mark(SPEC.themes),
    languages: mark(SPEC.languages),
    formats: mark(SPEC.formats),
    lengths: mark(SPEC.lengths),
    voices: mark(SPEC.voices),
    music: mark(SPEC.music),
    faces: mark(SPEC.faces),
    maxVariants: SPEC.maxVariants,
    maxNotes: SPEC.maxNotes,
  };
};

export const normalizeTheme = (t) => {
  const v = String(t ?? 'auto').toLowerCase().trim();
  if (THEME_IDS.includes(v)) return v;
  return SPEC.themeAliases[v] ?? 'auto';
};

// Which account / niche profile (niches/<id>/profile.md) a job belongs to. Unknown or missing → the default.
export const normalizeNiche = (n) => {
  const v = String(n ?? '').toLowerCase().trim().replace(/[\s_]+/g, '-');
  // An archived niche keeps its id so callers can refuse it (isArchivedNiche) instead of silently moving it.
  return SPEC.niches.some((x) => x.id === v) ? v : SPEC.defaultNiche;
};
// Archived accounts (consumer-tech since 2026-11-20): no new reels, hidden in the app. Files in archive/<id>/.
export const isArchivedNiche = (n) => Boolean(SPEC.niches.find((x) => x.id === normalizeNiche(n))?.archived);
export const activeNiches = () => SPEC.niches.filter((x) => !x.archived);

export const normalizeLanguage = (l) => (String(l ?? '').toLowerCase() === 'english' ? 'english' : 'hinglish');

// Validates options from any source. Unknown values become the default; a choice whose service
// isn't set up falls back and is listed in `fallbacks` (shown to Claude and written to notes.md).
// Accepts both nested `options: {...}` and flat fields (format, length, voice, music, face, variants, notes).
export const normalizeOptions = (input = {}) => {
  const src = {...input, ...(typeof input.options === 'object' && input.options ? input.options : {})};
  const s = services(input.niche);
  const fallbacks = [];
  const pick = (list, value, fallback, field) => {
    const v = String(value ?? fallback).toLowerCase().trim();
    const hit = list.find((o) => o.id === v);
    if (!hit) return fallback;
    if (hit.requires && !s[hit.requires]) {
      fallbacks.push(`${field} "${hit.label}" needs ${hit.requires}, which isn't set up on the PC yet → used "${list.find((o) => o.id === fallback)?.label ?? fallback}"`);
      return fallback;
    }
    return hit.id;
  };
  const length = String(src.length ?? src.lengthSec ?? 'auto');
  const variants = (Array.isArray(src.variants) ? src.variants : [])
    .map(normalizeTheme)
    .filter((t, i, a) => t !== 'auto' && a.indexOf(t) === i)
    .slice(0, SPEC.maxVariants);
  const options = {
    format: pick(SPEC.formats, src.format, 'auto', 'Reel type'),
    length: pick(SPEC.lengths, length, 'auto', 'Length'),
    voice: pick(SPEC.voices, src.voice, 'auto', 'Voice'),
    music: pick(SPEC.music, src.music ?? src.musicMood, 'auto', 'Music'),
    face: pick(SPEC.faces, src.face, 'none', 'Face'),
    variants,
    notes: String(src.notes ?? '').trim().slice(0, SPEC.maxNotes),
  };
  if (fallbacks.length) options.fallbacks = fallbacks;
  return options;
};

// One line per option for prompts and logs ("Reel type: Company vs company · Length: ~60 s · …").
export const describeOptions = (o = {}) => {
  const label = (list, id) => list.find((x) => x.id === id)?.label ?? id;
  const parts = [
    `Reel type: ${label(SPEC.formats, o.format ?? 'auto')}`,
    `Length: ${label(SPEC.lengths, o.length ?? 'auto')}`,
    `Voice: ${label(SPEC.voices, o.voice ?? 'auto')}`,
    `Music: ${label(SPEC.music, o.music ?? 'auto')}`,
    `Face: ${label(SPEC.faces, o.face ?? 'none')}`,
  ];
  if (o.variants?.length) parts.push(`Extra looks: ${o.variants.join(', ')}`);
  return parts.join(' · ');
};

// Themes the worker renders for a job: the main look first, then the extra looks.
export const renderThemes = (job) => {
  const main = job.theme && job.theme !== 'auto' ? job.theme : 'midnight';
  return [main, ...(job.options?.variants ?? []).filter((t) => t !== main)];
};

// Per-account settings from the app's Settings page (api/accounts.json). Each account (niche) has:
//   reel defaults: language, theme, format, length, voice, music, face, variants, notes
//   applyToIncoming: fill API jobs' "auto" fields from those defaults
//   profile: {name, handle, tagline, accent} (app display only)
//   voiceId / avatarId: this account's ElevenLabs voice and HeyGen avatar (keys stay shared in api/config.json)
//   autobuild: {enabled, model}: whether the auto-builder takes this account's jobs, and with which model
export const ACCOUNTS_FILE = path.join(ROOT, 'api', 'accounts.json');
const LEGACY_DEFAULTS = path.join(ROOT, 'api', 'defaults.json');
export const readAccounts = () => {
  for (const f of [ACCOUNTS_FILE, LEGACY_DEFAULTS]) {
    try {
      const j = JSON.parse(fs.readFileSync(f, 'utf8'));
      // Legacy file: one global applyToIncoming flag.
      if (typeof j.applyToIncoming === 'boolean') for (const a of Object.values(j.accounts ?? {})) a.applyToIncoming ??= j.applyToIncoming;
      return {accounts: j.accounts ?? {}};
    } catch {
      /* try the next file */
    }
  }
  return {accounts: {}};
};
export const accountOf = (niche) => readAccounts().accounts[normalizeNiche(niche)] ?? {};

// This account's ElevenLabs voice / HeyGen avatar, falling back to the shared one in api/config.json.
const config = () => {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, 'api', 'config.json'), 'utf8'));
  } catch {
    return {};
  }
};
export const voiceFor = (niche) => accountOf(niche).voiceId || config().elevenlabs?.voiceId || '';
export const avatarFor = (niche) => accountOf(niche).avatarId || config().heygen?.avatarId || '';

// `job` is the normalized job, `raw` what the sender posted (to tell "left out" from an explicit value).
export const applyAccountDefaults = (job, raw = {}) => {
  const d = accountOf(job.niche);
  if (!d.applyToIncoming) return job;
  const src = {...raw, ...(typeof raw.options === 'object' && raw.options ? raw.options : {})};
  const missing = (v) => v == null || String(v).trim() === '' || String(v).toLowerCase() === 'auto';
  const pool = SPEC.niches.find((n) => n.id === job.niche);
  const o = {...job.options};
  for (const k of ['format', 'length', 'voice', 'music']) if (o[k] === 'auto' && d[k] && d[k] !== 'auto') o[k] = d[k];
  if (missing(src.face) && d.face) o.face = d.face;
  if (!Array.isArray(src.variants) && Array.isArray(d.variants)) o.variants = d.variants.filter((t) => !pool || pool.themes.includes(t));
  if (d.notes?.trim()) o.notes = [o.notes, `Account notes: ${d.notes.trim()}`].filter(Boolean).join('\n');
  const theme = job.theme === 'auto' && d.theme && d.theme !== 'auto' && (!pool || pool.themes.includes(d.theme)) ? d.theme : job.theme;
  const language = missing(raw.language) && d.language ? normalizeLanguage(d.language) : job.language;
  const options = normalizeOptions({...o, niche: job.niche, fallbacks: undefined});
  if (job.options?.fallbacks?.length) options.fallbacks = [...job.options.fallbacks, ...(options.fallbacks ?? [])];
  return {...job, theme, language, options};
};
