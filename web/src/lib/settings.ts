import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import {ACCENT_IDS, nicheUi} from './niches';
import {ROOT} from './store';

// Everything the Settings page edits:
//   api/accounts.json  per account: profile, reel defaults, voice / avatar, automation
//   api/config.json    shared by both accounts: auto-builder limits, service keys, intake API
// Secrets (tokens, API keys) are write-only: the browser only learns whether they are set.

const CONFIG = path.join(ROOT, 'api', 'config.json');
const ACCOUNTS = path.join(ROOT, 'api', 'accounts.json');
const LEGACY = path.join(ROOT, 'api', 'defaults.json'); // older per-account defaults file, migrated on first save
const SPEC = path.join(ROOT, 'scripts', 'reel-options.json');

export type AccountDefaults = {language: string; theme: string; format: string; length: string; voice: string; music: string; face: string; variants: string[]; notes: string};
export type Profile = {name: string; handle: string; tagline: string; accent: string};
export type Account = AccountDefaults & {
  applyToIncoming: boolean; // fill API jobs' "auto" fields from the defaults
  profile: Profile;
  voiceId: string; // ElevenLabs voice for this account (the key is shared)
  avatarId: string; // HeyGen avatar for this account (the key is shared)
  autobuild: {enabled: boolean; model: string | null}; // model null = the shared one
  ideasSheet: string; // Google Sheet tab (share link or published CSV) the Ideas page pulls from
};

const readJson = <T,>(p: string, fallback: T): T => {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8')) as T;
  } catch {
    return fallback;
  }
};
// Write via a temp file so the engine never reads a half-written file.
const writeJson = (p: string, v: unknown) => {
  const tmp = `${p}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(v, null, 2) + '\n');
  fs.renameSync(tmp, p);
};

type Spec = {niches: {id: string; themes: string[]; music: string[]}[]; themes: {id: string}[]; languages: {id: string}[]; formats: {id: string}[]; lengths: {id: string}[]; voices: {id: string}[]; music: {id: string}[]; faces: {id: string}[]; maxVariants: number; maxNotes: number};
const spec = () => readJson<Spec>(SPEC, {} as Spec);

export const BLANK_DEFAULTS: AccountDefaults = {language: 'hinglish', theme: 'auto', format: 'auto', length: 'auto', voice: 'auto', music: 'auto', face: 'none', variants: [], notes: ''};
const baseProfile = (niche: string): Profile => {
  const n = nicheUi(niche);
  return {name: n.label, handle: n.handle, tagline: n.tagline, accent: n.accentId};
};

type FileShape = {applyToIncoming?: boolean; accounts?: Record<string, Partial<Account>>};
export const readAccounts = (): Record<string, Account> => {
  const file = readJson<FileShape | null>(ACCOUNTS, null) ?? readJson<FileShape>(LEGACY, {});
  const out: Record<string, Account> = {};
  for (const n of spec().niches ?? []) {
    const a = file.accounts?.[n.id] ?? {};
    out[n.id] = {
      ...BLANK_DEFAULTS,
      ...a,
      applyToIncoming: Boolean(a.applyToIncoming ?? file.applyToIncoming),
      profile: {...baseProfile(n.id), ...(a.profile ?? {})},
      voiceId: a.voiceId ?? '',
      avatarId: a.avatarId ?? '',
      autobuild: {enabled: a.autobuild?.enabled ?? true, model: a.autobuild?.model ?? null},
      ideasSheet: a.ideasSheet ?? '',
    };
  }
  return out;
};

// Keep only known values, inside the account's theme and music pools.
const cleanDefaults = (niche: string, input: Partial<AccountDefaults>): AccountDefaults => {
  const s = spec();
  const pool = s.niches.find((n) => n.id === niche);
  const one = (list: {id: string}[], v: unknown, fb: string, ok: (id: string) => boolean = () => true) => {
    const id = String(v ?? '');
    return list.some((o) => o.id === id) && ok(id) ? id : fb;
  };
  const theme = one(s.themes, input.theme, 'auto', (id) => id === 'auto' || Boolean(pool?.themes.includes(id)));
  return {
    language: one(s.languages, input.language, 'hinglish'),
    theme,
    format: one(s.formats, input.format, 'auto'),
    length: one(s.lengths, input.length, 'auto'),
    voice: one(s.voices, input.voice, 'auto'),
    music: one(s.music, input.music, 'auto', (id) => id === 'auto' || id === 'none' || Boolean(pool?.music.includes(id))),
    face: one(s.faces, input.face, 'none'),
    variants: (Array.isArray(input.variants) ? input.variants : [])
      .map(String)
      .filter((t, i, a) => pool?.themes.includes(t) && t !== theme && a.indexOf(t) === i)
      .slice(0, s.maxVariants ?? 3),
    notes: String(input.notes ?? '').slice(0, s.maxNotes ?? 1000),
  };
};

const MODELS = /^(default|opus|sonnet|haiku|claude-[a-z0-9.-]+)$/i;

// Save one section of one account: 'defaults' | 'profile' | 'voice' | 'automation' | 'ideas'.
export const saveAccount = (niche: string, section: string, v: Record<string, unknown>) => {
  const all = readAccounts();
  const cur = all[niche];
  if (!cur) throw new Error('Unknown account');
  const str = (x: unknown, max: number) => String(x ?? '').trim().slice(0, max);
  switch (section) {
    case 'defaults':
      Object.assign(cur, cleanDefaults(niche, v as Partial<AccountDefaults>));
      break;
    case 'profile': {
      const name = str(v.name, 40);
      if (!name) throw new Error('The account needs a name.');
      const handle = str(v.handle, 30).replace(/^@/, '');
      if (handle && !/^[a-z0-9._]+$/i.test(handle)) throw new Error('Handles can use letters, numbers, dots and underscores.');
      const accent = str(v.accent, 20);
      cur.profile = {name, handle: handle || cur.profile.handle, tagline: str(v.tagline, 160), accent: ACCENT_IDS.includes(accent) ? accent : cur.profile.accent};
      break;
    }
    case 'voice':
      cur.voiceId = str(v.voiceId, 80);
      cur.avatarId = str(v.avatarId, 80);
      break;
    case 'automation': {
      const model = str(v.model, 60);
      if (model && !MODELS.test(model)) throw new Error('Model must be Default, Opus, Sonnet, Haiku or a claude-… model id.');
      cur.autobuild = {enabled: Boolean(v.enabled), model: model && model.toLowerCase() !== 'default' ? model : null};
      cur.applyToIncoming = Boolean(v.applyToIncoming);
      break;
    }
    case 'ideas': {
      const url = str(v.ideasSheet, 500);
      if (url && !/^https:\/\/docs\.google\.com\/spreadsheets\//.test(url)) throw new Error('Paste a Google Sheets link (https://docs.google.com/spreadsheets/…).');
      cur.ideasSheet = url;
      break;
    }
    default:
      throw new Error('Unknown settings section');
  }
  writeJson(ACCOUNTS, {accounts: all});
  if (fs.existsSync(LEGACY)) fs.rmSync(LEGACY); // now lives in accounts.json
  return all;
};

// ---- Engine config (api/config.json) -------------------------------------------------------------

type Raw = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const readConfig = (): Raw => readJson<Raw>(CONFIG, {});
const hint = (s: unknown) => (typeof s === 'string' && s ? `••••${s.slice(-4)}` : null);

// What the browser may see: no secret values.
export const readEngine = () => {
  const c = readConfig();
  const ab = c.autobuild ?? {};
  const el = c.elevenlabs ?? {};
  const hg = c.heygen ?? {};
  const rt = c.rating ?? {};
  return {
    rating: {enabled: rt.enabled !== false, bar: Number(rt.bar ?? 7.5), maxRounds: Number(rt.maxRounds ?? 2), prompt: String(rt.prompt ?? '')},
    autobuild: {enabled: Boolean(ab.enabled), model: ab.model ?? null, maxMinutes: ab.maxMinutes ?? 45, maxTurns: ab.maxTurns ?? 250, maxAttempts: ab.maxAttempts ?? 2},
    elevenlabs: {enabled: Boolean(el.enabled), model: el.model ?? 'eleven_multilingual_v2', apiKey: hint(el.apiKey), sharedVoiceId: el.voiceId ?? ''},
    heygen: {enabled: Boolean(hg.enabled), apiKey: hint(hg.apiKey), sharedAvatarId: hg.avatarId ?? ''},
    api: {port: c.port ?? 4000, publicUrl: c.publicUrl ?? '', corsOrigins: Array.isArray(c.corsOrigins) ? c.corsOrigins : [], token: hint(c.token), webhookSecret: hint(c.webhookSecret)},
  };
};
export type Engine = ReturnType<typeof readEngine>;
export type EngineSection = keyof Engine;

const int = (v: unknown, min: number, max: number, field: string) => {
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) throw new Error(`${field} must be a whole number from ${min} to ${max}.`);
  return n;
};
const url = (v: unknown, field: string, allowEmpty = false) => {
  const s = String(v ?? '').trim();
  if (!s && allowEmpty) return null;
  try {
    const u = new URL(s);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') throw 0;
    return s.replace(/\/$/, '');
  } catch {
    throw new Error(`${field} must be an http(s) address.`);
  }
};
const text = (v: unknown, max = 200) => String(v ?? '').trim().slice(0, max);
// Secrets: a new value replaces, `null` clears, absent / empty string keeps the current one.
const secret = (cur: unknown, v: unknown) => (v === null ? '' : typeof v === 'string' && v.trim() ? v.trim() : cur ?? '');

export const saveEngine = (section: string, v: Raw) => {
  const c = readConfig();
  switch (section) {
    case 'autobuild': {
      const model = text(v.model, 80);
      c.autobuild = {
        ...c.autobuild,
        enabled: Boolean(v.enabled),
        model: model && model !== 'default' ? model : null,
        maxMinutes: int(v.maxMinutes, 5, 240, 'Time cap'),
        maxTurns: int(v.maxTurns, 20, 2000, 'Max turns'),
        maxAttempts: int(v.maxAttempts, 1, 5, 'Attempts'),
      };
      break;
    }
    case 'rating': {
      const bar = Number(v.bar);
      if (!Number.isFinite(bar) || bar < 5 || bar > 10) throw new Error('Quality bar must be from 5 to 10.');
      c.rating = {
        ...c.rating,
        enabled: Boolean(v.enabled),
        bar: Math.round(bar * 2) / 2,
        maxRounds: int(v.maxRounds, 0, 5, 'Auto-fix rounds'),
        prompt: String(v.prompt ?? '').trim().slice(0, 1500),
      };
      break;
    }
    case 'elevenlabs': {
      const e = c.elevenlabs ?? {};
      c.elevenlabs = {...e, enabled: Boolean(v.enabled), apiKey: secret(e.apiKey, v.apiKey), model: text(v.model, 80) || 'eleven_multilingual_v2'};
      if (c.elevenlabs.enabled && !c.elevenlabs.apiKey) throw new Error('ElevenLabs needs an API key before it can be turned on.');
      break;
    }
    case 'heygen': {
      const h = c.heygen ?? {};
      c.heygen = {...h, enabled: Boolean(v.enabled), apiKey: secret(h.apiKey, v.apiKey)};
      if (c.heygen.enabled && !c.heygen.apiKey) throw new Error('HeyGen needs an API key before it can be turned on.');
      break;
    }
    case 'api': {
      c.port = int(v.port, 1024, 65535, 'Port');
      c.publicUrl = url(v.publicUrl, 'Public address', true);
      c.corsOrigins = (Array.isArray(v.corsOrigins) ? v.corsOrigins : [])
        .map((o: unknown) => text(o, 200))
        .filter(Boolean)
        .map((o: string) => url(o, `Allowed site "${o}"`) as string)
        .slice(0, 20);
      break;
    }
    default:
      throw new Error('Unknown settings section');
  }
  writeJson(CONFIG, c);
  return readEngine();
};

// Settings can change tokens and keys, so only this computer may use these routes, and writes must come
// from the app's own pages (not another site open in the browser).
export const guard = (req: Request, write: boolean) => {
  const host = req.headers.get('host') ?? '';
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host);
  if (!local) return Response.json({error: 'Settings can only be changed on this computer.'}, {status: 403});
  if (write) {
    const origin = req.headers.get('origin');
    if (origin && origin !== `http://${host}` && origin !== `https://${host}`) return Response.json({error: 'Blocked: request from another site.'}, {status: 403});
  }
  return null;
};
