import 'server-only';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {type Check, checkAll} from './idea-checks';
import {readAccounts} from './settings';
import {type Job, ROOT, JOBS} from './store';
import {stakeScore} from './idea-stake.mjs';
import {ideaScore} from './idea-score.mjs';

// Ideas: rows from each account's Google Sheet tab (or pasted), one file per idea in ideas/<id>.json.
//
// Who owns what:
//   the sheet owns  → the idea's identity (its ID) and its metadata (`fields`)
//   the app owns    → stage, research dossier, script, approval, link to the reel
// A sync refreshes `fields` and nothing else. If the story, question or sources change after research
// started, the idea is flagged `recheck` instead of quietly changing under the research. Rows that vanish
// from the sheet leave the board (moved to ideas/archive/, never deleted) unless they have a reel. Every sync is logged in logs/ideas-sync/<date>.jsonl.
//
// Flow: idea → shortlisted → researching → researched → scripting → script-ready → (approve) → making → review → ready-to-post → posted
// scripts/idea-writer.mjs runs research and scripts with Claude Code (queued research / draft).

export const IDEAS = path.join(ROOT, 'ideas');
const SYNC_LOGS = path.join(ROOT, 'logs', 'ideas-sync');

export const STAGES = ['idea', 'shortlisted', 'researching', 'researched', 'scripting', 'script-ready', 'making', 'review', 'ready-to-post', 'posted'] as const;
export type Stage = (typeof STAGES)[number] | 'skipped' | 'rework';
const ALL_STAGES: Stage[] = [...STAGES, 'skipped', 'rework'];

export type IdeaFields = {
  date: string; // the day the idea was logged in the sheet, not necessarily the news date
  story: string;
  verdict: string; // MAKE | MAYBE | SKIP
  priority: string; // RECORD TODAY | RECORD NEXT | THIS WEEK | BACKLOG | EVERGREEN | WATCH
  score: number | null; // editorial reel potential, not factual confidence
  type: string; // explainer, breaking, story, versus, list, myth
  category: string;
  hook: string;
  mystery: string;
  viral: string;
  why: string;
  angle: string;
  numbers: string;
  companies: string;
  visual: string;
  source1: string;
  source2: string;
  caveats: string;
  notes: string;
  followUpOf: string;
  contentType: string; // BREAKING | ANALYSIS | HISTORICAL | EVERGREEN
};

// Research dossier (written by the idea writer). Each run is a new version; old ones are kept.
export type ClaimKind = 'verified' | 'company-claim' | 'allegation' | 'forecast' | 'unverified' | 'wrong';
export type Claim = {claim: string; kind: ClaimKind; source?: string; note?: string; date?: string; excerpt?: string; primary?: boolean; disputed?: string}; // evidence ledger (Sprint 2)
export type KeyNumber = {value: string; what: string; period?: string; source?: string};
export type Research = {
  status: 'queued' | 'running' | 'done' | 'failed';
  version: number;
  note?: string; // what the user asked to look into, for a re-run
  prevStage?: Stage;
  keptPrev?: boolean; // the earlier dossier was moved to researchHistory when this run was asked for
  requestedAt?: string;
  doneAt?: string;
  error?: string;
  model?: string;
  event?: string; // what actually happened
  eventDate?: string; // when it happened (not the sheet date)
  premise?: {holds: 'yes' | 'partly' | 'no'; note: string};
  mechanism?: string;
  claims?: Claim[];
  numbers?: KeyNumber[];
  companies?: string[];
  sources?: {url: string; title?: string; primary?: boolean}[];
  uncertainties?: string[];
  verdict?: 'go' | 'weak' | 'reject';
  verdictNote?: string;
  basedOn?: string; // hash of the sheet fields it researched
  story?: StoryMaterial; // what the script is built from (research since 2026-11-22)
  depth?: {ready: boolean; missing: string[]}; // research depth gate (Sprint 2): gaps the writer must word as unconfirmed
};

// Story material the research desk digs for: the writer may only use these, so a weak twist shows up here first.
export type StoryMaterial = {
  twists?: {fact: string; why?: string; claim?: string; surprise?: number}[];
  names?: {name: string; what?: string; claim?: string}[];
  winners?: {who: string; gain?: string}[];
  losers?: {who: string; loss?: string}[];
  viewerStake?: string;
  human?: {who: string; detail?: string; claim?: string}; // human relevance: who feels it (a named person/place when reported)
  why?: {text: string; claim?: string}; // why the twist happened
  obvious?: string; // the answer most viewers would guess (the reveal must beat it)
  causes?: {cause: string; status: 'documented' | 'contributing' | 'interpretation'; claim?: string}[];
  unknowns?: string[];
  structure?: string;
  timeline?: {date: string; what: string; claim?: string}[];
  companySays?: string;
  disagreements?: string[];
  watch?: {what: string; when?: string; source?: string}[];
  proof?: {kind: string; outlet: string; date?: string; text: string; url?: string}[];
  photos?: string[];
  strength?: number; // 1–10, how strong a 55 s story this is
  strengthNote?: string;
};

// The script critic's verdict on a draft (scripts/script-critic.mjs): two drafts → best → rewrites until it passes.
export type ScriptReview = {
  scores?: {hook: number; story: number; clarity: number};
  verdict?: 'pass' | 'revise';
  score?: number;
  words?: number;
  oneLine?: string;
  notes?: {hook?: string; story?: string; clarity?: string};
  fixes?: {where: string; problem: string; fix: string}[];
  rounds?: {at: string; kind: string; scores: {hook: number; story: number; clarity: number}[]; picked?: number; kept?: boolean}[];
  alternative?: {angle?: string; title?: string; scores?: {hook: number; story: number; clarity: number}};
  needsResearch?: boolean; // story under 7 and research found no strong twist
  structure?: string; // mystery · postmortem · war · model · won · bet · shift
  developments?: string[]; // what the viewer newly learns, beat by beat (critic's list)
  obvious?: string; // the answer a viewer would guess from the hook
  payoffBeatsObvious?: boolean;
  audit?: {pass?: boolean; problems?: {line: string; claim: string; issue: string; evidence: string; fix: string}[]; error?: string}; // the fact auditor
  error?: string;
};

export type FactCheck = {claim: string; status: 'verified' | 'unclear' | 'wrong'; source?: string; note?: string};
export type Draft = {
  status: 'queued' | 'writing' | 'done' | 'failed';
  note?: string; // what to change, for a rewrite
  prevStage?: Stage;
  title?: string;
  hooks?: string[];
  hook?: number; // chosen hook index
  script?: string;
  format?: string;
  factChecks?: FactCheck[];
  error?: string;
  model?: string;
  requestedAt?: string;
  writtenAt?: string;
  edited?: boolean;
  researchVersion?: number;
  angle?: string; // the angle of the chosen draft
  review?: ScriptReview;
  progress?: string; // live step while writing ("Critic reading both drafts…")
};

export type Idea = {
  id: string; // internal: lowercase slug of the sheet ID
  niche: string;
  fields: IdeaFields;
  stage: Stage;
  skipReason?: string;
  research?: Research;
  researchHistory?: Research[];
  draft?: Draft;
  approval?: {at: string; scriptHash: string; researchVersion?: number; override?: 'weak' | 'context' | 'anyway'; overridden?: string[]}; // override: approved despite "weak" research
  jobId?: string;
  postedUrl?: string;
  history: {stage: Stage; at: string}[];
  source: 'sheet' | 'paste';
  sheet?: {id: string; row?: number; missing?: boolean}; // the sheet's own ID (exact case) and row
  check?: Check;
  recheck?: {fields: string[]; at: string}; // the sheet changed after research started
  sheetChanges?: {at: string; fields: string[]}[];
  notDuplicateOf?: string[];
  mergedInto?: string;
  hash: string;
  importedAt: string;
  updatedAt: string;
};
// What the app sees: the stored idea plus live state.
export type IdeaView = Idea & {
  reel?: {status: Job['status']; stage: string; error?: string; title: string};
  approved: boolean;
  sheetLink?: string;
  stake: {score: number; reasons: string[]}; // viewer-stake score (idea-stake.mjs), from the idea's text
  ideaScore: {score: number; label: string; stage: 'before' | 'after'; reasons: string[]; line: string}; // idea-score.mjs: what "Best first" ranks by
};

const readJson = <T,>(p: string): T | null => {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8')) as T;
  } catch {
    return null;
  }
};
// Atomic write. Windows can briefly lock a file (indexer, antivirus, a reader): retry the rename a few times.
const writeJson = (p: string, v: unknown) => {
  fs.mkdirSync(path.dirname(p), {recursive: true});
  const tmp = `${p}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(v, null, 2) + '\n');
  for (let attempt = 0; ; attempt++) {
    try {
      fs.renameSync(tmp, p);
      return;
    } catch (e) {
      const code = (e as NodeJS.ErrnoException).code;
      if (attempt >= 6 || !['EPERM', 'EACCES', 'EBUSY'].includes(code ?? '')) {
        fs.rmSync(tmp, {force: true});
        throw e;
      }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 40 * (attempt + 1));
    }
  }
};
const fileOf = (id: string) => path.join(IDEAS, `${id}.json`);
// Ideas whose row left the sheet are moved here (files kept, off the board) and come back if the row returns.
const ARCHIVE = path.join(IDEAS, 'archive');
const archivedOf = (id: string) => path.join(ARCHIVE, `${id}.json`);
const validId = (id: string) => /^[a-z0-9-]{3,120}$/.test(id);
const now = () => new Date().toISOString();
const sha = (s: string) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);

const readIdea = (id: string) => (validId(id) ? readJson<Idea>(fileOf(id)) : null);
const mustRead = (id: string) => {
  const idea = readIdea(id);
  if (!idea) throw new Error('Idea not found');
  return idea;
};
const save = (idea: Idea) => {
  idea.updatedAt = now();
  writeJson(fileOf(idea.id), idea);
};
const allIdeas = (): Idea[] =>
  fs.existsSync(IDEAS)
    ? fs
        .readdirSync(IDEAS)
        .filter((f) => f.endsWith('.json') && !f.startsWith('.'))
        .map((f) => readJson<Idea>(path.join(IDEAS, f)))
        .filter((i): i is Idea => Boolean(i?.id))
    : [];

// ---- Parsing -------------------------------------------------------------------------------------

// CSV / TSV with quoted cells (cells may hold commas, tabs, quotes and newlines).
export const parseTable = (text: string): string[][] => {
  const src = text.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const first = src.split('\n', 1)[0] ?? '';
  const sep = first.includes('\t') ? '\t' : ',';
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') (cell += '"'), i++;
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === '') quoted = true;
    else if (c === sep) row.push(cell), (cell = '');
    else if (c === '\n') row.push(cell), rows.push(row), (row = []), (cell = '');
    else cell += c;
  }
  if (cell || row.length) row.push(cell), rows.push(row);
  return rows;
};

const key = (h: string) => h.toLowerCase().replace(/[^a-z0-9]/g, '');
// Header names accepted for each field (matched by name, never by position): the 21-column format first, then older names.
const COLUMNS: Record<keyof IdeaFields | 'id' | 'account' | 'stage' | 'posted' | 'killReason', string[]> = {
  id: ['id', 'ideaid'],
  account: ['account', 'niche'],
  stage: ['stage'],
  posted: ['posted'],
  date: ['date'],
  story: ['story', 'title', 'idea'],
  verdict: ['verdict'],
  priority: ['priority', 'priorityband'],
  score: ['score', 'candidatescore100', 'finalscore100', 'candidatescore'],
  type: ['type', 'reeltype', 'format'],
  category: ['category', 'legacycategorylabel', 'seriescanonical', 'series'],
  hook: ['hook'],
  mystery: ['centralmystery', 'mystery'],
  viral: ['viralmechanism'],
  why: ['whyitmatters'],
  angle: ['hiddenangle', 'hiddensecondorderangle', 'secondorderangle'],
  numbers: ['keynumbers', 'numbers'],
  companies: ['companies'],
  visual: ['visualidea', 'visual'],
  source1: ['source1', 'primarysource'],
  source2: ['source2', 'secondarysource'],
  caveats: ['caveats'],
  killReason: ['killreason'],
  notes: ['notes'],
  followUpOf: ['followupof'],
  contentType: ['contenttype'],
};

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const normDate = (s: string) => {
  const t = s.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(t)) return t.slice(0, 10);
  const d = new Date(t);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
};

type Parsed = {id: string; externalId?: string; row: number; fields: IdeaFields; account?: string; stage?: string; posted?: boolean};

export const parseIdeas = (text: string): {ideas: Parsed[]; skipped: number; duplicateIds: string[]; columns: string[]; missing: string[]} => {
  const all = parseTable(text);
  const h = all.findIndex((r) => r.some((c) => c.trim()));
  if (h < 0) return {ideas: [], skipped: 0, duplicateIds: [], columns: [], missing: ['story']};
  const header = all[h].map(key);
  const col = (field: keyof typeof COLUMNS) => {
    for (const name of COLUMNS[field]) {
      const i = header.indexOf(name);
      if (i >= 0) return i;
    }
    return -1;
  };
  const idx = Object.fromEntries(Object.keys(COLUMNS).map((f) => [f, col(f as keyof typeof COLUMNS)])) as Record<keyof typeof COLUMNS, number>;
  const missing = (['story', 'hook'] as const).filter((f) => idx[f] < 0);
  if (idx.story < 0) return {ideas: [], skipped: all.length - h - 1, duplicateIds: [], columns: all[h], missing};
  const scoreCols = COLUMNS.score.map((n) => header.indexOf(n)).filter((i) => i >= 0);
  const out = new Map<string, Parsed>();
  const duplicateIds: string[] = [];
  let skipped = 0;
  // Row index = sheet row - 1 (quoted line breaks stay inside their cell), so `row` points at the sheet row.
  all.forEach((r, i) => {
    if (i <= h || !r.some((c) => c.trim())) return;
    const get = (f: keyof typeof COLUMNS) => (idx[f] >= 0 ? (r[idx[f]] ?? '').trim() : '');
    const story = get('story');
    if (!story) return void skipped++;
    const scoreRaw = scoreCols.map((c) => (r[c] ?? '').trim()).find(Boolean);
    const date = normDate(get('date'));
    const fields: IdeaFields = {
      date,
      story,
      verdict: get('verdict').toUpperCase(),
      priority: get('priority').toUpperCase(),
      score: scoreRaw && Number.isFinite(Number(scoreRaw)) ? Number(scoreRaw) : null,
      type: slug(get('type')),
      category: get('category'),
      hook: get('hook'),
      mystery: get('mystery'),
      viral: get('viral'),
      why: get('why'),
      angle: get('angle'),
      numbers: get('numbers'),
      companies: get('companies'),
      visual: get('visual'),
      source1: get('source1'),
      source2: get('source2'),
      caveats: get('caveats') || get('killReason'),
      notes: get('notes'),
      followUpOf: get('followUpOf'),
      contentType: get('contentType').toUpperCase(),
    };
    // The sheet's ID is the identity. Without one: date + story, so the same row pasted twice is the same idea.
    const externalId = get('id') || undefined;
    const id = (externalId ? slug(externalId) : `${date || 'nodate'}-${slug(story).slice(0, 60)}`).replace(/-+$/, '');
    if (out.has(id)) {
      // The same ID twice in one sheet: keep the first row, report the repeat.
      duplicateIds.push(externalId ?? id);
      return void skipped++;
    }
    out.set(id, {id, externalId, row: i + 1, fields, account: get('account'), stage: slug(get('stage')), posted: /^(true|yes|1)$/i.test(get('posted'))});
  });
  return {ideas: [...out.values()], skipped, duplicateIds, columns: all[h], missing};
};

// ---- Checks --------------------------------------------------------------------------------------

const progressOf = (i: Idea) => (i.stage === 'posted' ? 4 : i.jobId ? 3 : i.draft ? 2 : i.research ? 1 : 0);

// Recompute intake checks for one account (duplicates need the whole set). Writes only ideas whose check changed.
export const refreshChecks = (niche: string) => {
  const ideas = allIdeas().filter((i) => i.niche === niche);
  const checks = checkAll(ideas.map((i) => ({...i, progress: progressOf(i)})));
  let changed = 0;
  for (const i of ideas) {
    const c = checks.get(i.id);
    if (c && JSON.stringify(c) !== JSON.stringify(i.check)) {
      i.check = c;
      writeJson(fileOf(i.id), i);
      changed++;
    }
  }
  return {changed, duplicates: [...checks.entries()].filter(([, c]) => c.state === 'duplicate').map(([id, c]) => ({id, of: c.duplicateOf!}))};
};

// ---- Import / sync -------------------------------------------------------------------------------

const hashOf = (f: IdeaFields) => sha(JSON.stringify(f));
const ACCOUNT_NAMES: Record<string, string> = {consumertech: 'consumer-tech', ct: 'consumer-tech', indianbusiness: 'indian-business', ib: 'indian-business'};
// Changing these after research started means the research may no longer fit.
const RECHECK_FIELDS: (keyof IdeaFields)[] = ['story', 'mystery', 'source1', 'source2', 'numbers', 'companies', 'caveats'];

const logSync = (entry: Record<string, unknown>) => {
  try {
    fs.mkdirSync(SYNC_LOGS, {recursive: true});
    fs.appendFileSync(path.join(SYNC_LOGS, `${now().slice(0, 10)}.jsonl`), JSON.stringify({at: now(), ...entry}) + '\n');
  } catch {
    // Logging must never break an import.
  }
};

export type ImportResult = {
  added: number;
  updated: number;
  unchanged: number;
  skipped: number;
  otherAccount: number;
  total: number;
  missing: string[];
  recheck: string[];
  goneFromSheet: string[];
  archived: string[]; // not in the sheet: moved to ideas/archive/
  restored: string[]; // back in the sheet: restored from the archive
  duplicateIds: string[];
  duplicates: number;
};

// Idempotent: importing the same rows again changes nothing. Only `fields` (and the row pointer) ever update.
export const upsertIdeas = (niche: string, text: string, source: Idea['source']): ImportResult => {
  const parsed = parseIdeas(text);
  if (!parsed.ideas.length && parsed.missing.includes('story'))
    throw new Error('No "Story" column found. The first row must be the header row (ID, Date, Story, …).');
  const at = now();
  const added: string[] = [];
  const updated: {id: string; fields: string[]}[] = [];
  const recheck: string[] = [];
  let unchanged = 0;
  let otherAccount = 0;
  const seen = new Set<string>();
  const restored: string[] = [];

  for (const p of parsed.ideas) {
    // A row that names the other account is left out: the accounts never mix.
    const acct = ACCOUNT_NAMES[key(p.account ?? '')];
    if ((acct && acct !== niche) || !validId(p.id)) {
      otherAccount += acct && acct !== niche ? 1 : 0;
      continue;
    }
    seen.add(p.id);
    // The row is back in the sheet: restore the archived idea with its research and script.
    if (!fs.existsSync(fileOf(p.id)) && fs.existsSync(archivedOf(p.id))) {
      fs.renameSync(archivedOf(p.id), fileOf(p.id));
      restored.push(p.externalId ?? p.id);
    }
    const sheet = p.externalId ? {id: p.externalId, ...(source === 'sheet' ? {row: p.row} : {})} : undefined;
    const cur = readIdea(p.id);
    if (cur) {
      if (cur.niche !== niche) {
        otherAccount++;
        continue;
      }
      const hash = hashOf(p.fields);
      const moved = sheet && (cur.sheet?.id !== sheet.id || (sheet.row && cur.sheet?.row !== sheet.row) || cur.sheet?.missing);
      if (cur.hash === hash && !moved) {
        unchanged++;
        continue;
      }
      if (sheet) cur.sheet = {...cur.sheet, ...sheet, missing: undefined};
      if (cur.hash !== hash) {
        const fields = (Object.keys(p.fields) as (keyof IdeaFields)[]).filter((k) => JSON.stringify(cur.fields[k]) !== JSON.stringify(p.fields[k]));
        // Research, script, approval and reel are app-owned: never touched. Flag them if their basis changed.
        const touched = fields.filter((k) => RECHECK_FIELDS.includes(k));
        if (touched.length && progressOf(cur) > 0) {
          cur.recheck = {fields: [...new Set([...(cur.recheck?.fields ?? []), ...touched])], at};
          recheck.push(cur.sheet?.id ?? cur.id);
        }
        cur.sheetChanges = [...(cur.sheetChanges ?? []), {at, fields}].slice(-20);
        cur.fields = p.fields;
        cur.hash = hash;
        updated.push({id: cur.sheet?.id ?? cur.id, fields});
      }
      save(cur);
      continue;
    }
    const start: Stage = p.posted ? 'posted' : (STAGES as readonly string[]).includes(p.stage ?? '') && p.stage !== 'researching' && p.stage !== 'scripting' ? (p.stage as Stage) : 'idea';
    const idea: Idea = {id: p.id, niche, fields: p.fields, stage: start, history: [{stage: start, at}], source, sheet, hash: hashOf(p.fields), importedAt: at, updatedAt: at};
    writeJson(fileOf(p.id), idea);
    added.push(p.externalId ?? p.id);
  }

  // A full sheet sync: the board mirrors the sheet (creator's rule, 2026-11-23). Ideas not in the sheet are moved
  // to ideas/archive/ (never deleted; restored if the row comes back). Only ideas with a reel or a running step stay,
  // flagged "Not in sheet anymore", so a reel never loses its idea.
  const goneFromSheet: string[] = [];
  const archived: string[] = [];
  if (source === 'sheet' && parsed.ideas.length) {
    const busy = (i: Idea) => Boolean(i.jobId) || ['researching', 'scripting', 'making', 'review', 'ready-to-post', 'posted'].includes(i.stage);
    for (const i of allIdeas()) {
      if (i.niche !== niche || seen.has(i.id)) continue;
      if (!i.sheet) continue; // added by hand (pasted rows): the sheet doesn't own it
      if (busy(i)) {
        if (i.sheet && !i.sheet.missing) {
          i.sheet = {...i.sheet, missing: true};
          save(i);
          goneFromSheet.push(i.sheet.id);
        }
        continue;
      }
      fs.mkdirSync(ARCHIVE, {recursive: true});
      fs.renameSync(fileOf(i.id), archivedOf(i.id));
      archived.push(i.sheet?.id ?? i.id);
    }
  }

  const checks = refreshChecks(niche);
  const result: ImportResult = {
    added: added.length,
    updated: updated.length,
    unchanged,
    skipped: parsed.skipped,
    otherAccount,
    total: parsed.ideas.length,
    missing: parsed.missing,
    recheck,
    goneFromSheet,
    archived,
    restored,
    duplicateIds: parsed.duplicateIds,
    duplicates: checks.duplicates.length,
  };
  logSync({niche, source, ...result, addedIds: added, updatedIds: updated});
  return result;
};

// ---- Reading -------------------------------------------------------------------------------------

const jobOf = (id?: string) => (id && /^[a-z0-9-]+$/i.test(id) ? readJson<Job>(path.join(JOBS, `${id}.json`)) : null);

const scriptHash = (d?: Draft) => sha(`${d?.title ?? ''}\n${d?.hook ?? 0}\n${d?.hooks?.[d?.hook ?? 0] ?? ''}\n${d?.script ?? ''}`);
const isApproved = (i: Idea) => Boolean(i.approval && i.draft?.status === 'done' && i.approval.scriptHash === scriptHash(i.draft));

// Link straight to the row in the sheet (shared tab links only).
const sheetLinkOf = (niche: string, row?: number) => {
  const url = readAccounts()[niche]?.ideasSheet;
  const m = url && /\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/.exec(url);
  if (!m || !row) return undefined;
  const gid = /[#&?]gid=(\d+)/.exec(url)?.[1];
  return `https://docs.google.com/spreadsheets/d/${m[1]}/edit#gid=${gid ?? 0}&range=A${row}`;
};

// Making / Review follow the linked reel; later stages are set by hand.
const view = (idea: Idea, links = true): IdeaView => {
  const job = jobOf(idea.jobId);
  const base = {...idea, approved: isApproved(idea), stake: stakeScore(idea.fields), ideaScore: ideaScore(idea), sheetLink: links ? sheetLinkOf(idea.niche, idea.sheet?.row) : undefined};
  // "Making" with no reel behind it (set by hand before that was blocked) shows as script-ready.
  if (!job) return idea.stage === 'making' || idea.stage === 'review' ? {...base, stage: 'script-ready' as Stage} : base;
  let stage = idea.stage;
  if (stage === 'making' || stage === 'review') stage = job.status === 'ready' ? 'review' : 'making';
  return {...base, stage, reel: {status: job.status, stage: job.stage, error: job.error, title: job.title}};
};

export const listIdeas = (niche: string): IdeaView[] => allIdeas().filter((i) => i.niche === niche).map((i) => view(i, false));

export const getIdea = (id: string): IdeaView | null => {
  const idea = readIdea(id);
  return idea ? view(idea) : null;
};

const setStage = (idea: Idea, stage: Stage) => {
  if (idea.stage === stage) return;
  idea.stage = stage;
  idea.history = [...(idea.history ?? []), {stage, at: now()}];
};

// ---- Edits from the app --------------------------------------------------------------------------

// Stage moves, skip reason, posted link, script edits, dismissing a recheck.
export const updateIdea = (id: string, patch: Record<string, unknown>): IdeaView => {
  const idea = mustRead(id);
  const str = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
  if (typeof patch.stage === 'string') {
    const s = patch.stage as Stage;
    if (!ALL_STAGES.includes(s)) throw new Error('Unknown stage');
    if (s === 'researching') throw new Error('Use "Research" to start research');
    if (s === 'scripting') throw new Error('Use "Write script" to start writing');
    // Making / Review follow a real reel; without one the idea would sit on "being made" forever.
    if ((s === 'making' || s === 'review') && !idea.jobId) throw new Error('Make the reel from the approved script first');
    if (s === 'skipped') idea.skipReason = str(patch.skipReason, 300);
    setStage(idea, s);
  }
  if (patch.postedUrl !== undefined) {
    const url = str(patch.postedUrl, 300);
    if (url && !/^https:\/\/(www\.)?instagram\.com\//.test(url)) throw new Error('Paste an instagram.com link');
    idea.postedUrl = url || undefined;
  }
  if (patch.draft && typeof patch.draft === 'object' && idea.draft?.status === 'done') {
    const d = patch.draft as Partial<Draft>;
    if (d.title !== undefined) idea.draft.title = str(d.title, 120);
    if (d.script !== undefined) idea.draft.script = String(d.script).slice(0, 20000);
    if (typeof d.hook === 'number' && d.hook >= 0 && d.hook < (idea.draft.hooks?.length ?? 0)) idea.draft.hook = d.hook;
    if (d.hooks && Array.isArray(d.hooks)) idea.draft.hooks = d.hooks.map((h) => str(h, 400)).slice(0, 5);
    if (d.title !== undefined || d.script !== undefined || d.hooks) idea.draft.edited = true;
    // Any change to the approved script means it must be approved again (isApproved compares the hash).
  }
  if (patch.recheck === null) idea.recheck = undefined;
  save(idea);
  return view(idea);
};

// Research: Claude finds the real event, checks every claim and number, and writes a dossier.
export const requestResearch = (id: string, note?: string): IdeaView => {
  const idea = mustRead(id);
  if (idea.research && ['queued', 'running'].includes(idea.research.status)) throw new Error('Research is already running');
  if (idea.draft && ['queued', 'writing'].includes(idea.draft.status)) throw new Error('Claude is writing the script right now');
  if (idea.mergedInto) throw new Error('This idea was merged into another one');
  // Keep earlier dossiers: research history is never overwritten.
  const keptPrev = idea.research?.status === 'done';
  if (keptPrev) idea.researchHistory = [...(idea.researchHistory ?? []), idea.research!].slice(-10);
  const version = Math.max(0, ...[idea.research, ...(idea.researchHistory ?? [])].map((r) => r?.version ?? 0)) + 1;
  const prevStage = idea.stage === 'researching' ? (idea.research?.prevStage ?? 'idea') : idea.stage;
  idea.research = {status: 'queued', version, note: note ? String(note).slice(0, 1000) : undefined, prevStage, keptPrev, requestedAt: now()};
  idea.recheck = undefined;
  setStage(idea, 'researching');
  save(idea);
  return view(idea);
};

// Script: written from the research dossier. `note` = what to change on a rewrite.
export const requestScript = (id: string, note?: string): IdeaView => {
  const idea = mustRead(id);
  if (idea.draft && ['queued', 'writing'].includes(idea.draft.status)) throw new Error('Claude is already writing this one');
  const r = idea.research;
  if (r?.status !== 'done') throw new Error('Research this idea first. Scripts are written from verified research.');
  if (r.verdict === 'reject') throw new Error('Research says the premise does not hold. Research again or skip the idea.');
  const prevStage = idea.stage === 'scripting' ? (idea.draft?.prevStage ?? 'researched') : idea.stage;
  idea.draft = {...(idea.draft ?? {}), status: 'queued', note: note ? String(note).slice(0, 1000) : undefined, prevStage, error: undefined, requestedAt: now()};
  setStage(idea, 'scripting');
  save(idea);
  return view(idea);
};

// Cancel a queued or running research / script run. The idea goes back to where it was: the earlier dossier or
// script (if any) comes back untouched. The writer sees the change and stops Claude.
export const cancelTask = (id: string, kind: 'research' | 'script'): IdeaView => {
  const idea = mustRead(id);
  if (kind === 'research') {
    const r = idea.research;
    if (!r || !['queued', 'running'].includes(r.status)) throw new Error('No research is running');
    const prev = r.keptPrev ? idea.researchHistory?.at(-1) : undefined;
    if (prev) {
      idea.research = prev;
      idea.researchHistory = idea.researchHistory!.slice(0, -1);
    } else delete idea.research;
    setStage(idea, r.prevStage ?? 'idea');
  } else {
    const d = idea.draft;
    if (!d || !['queued', 'writing'].includes(d.status)) throw new Error('No script is being written');
    if (d.script) idea.draft = {...d, status: 'done', note: undefined, error: undefined};
    else delete idea.draft;
    setStage(idea, d.prevStage ?? 'researched');
  }
  save(idea);
  return view(idea);
};

// What still stands between this idea and recording. Empty = it may be approved.
// A "Removed: …" entry is Claude's note of what it cut from the script, not a claim in it: it never blocks approval.
const isCutNote = (c: {claim: string}) => /^(removed|cut|dropped|left out)\b/i.test(c.claim.trim());
// Open checks that are only background framing ("unclear", no number in them) may be approved anyway, noted on the idea.
const openChecks = (d?: Draft) => (d?.factChecks ?? []).filter((c) => c.status !== 'verified' && !isCutNote(c));
const contextOnly = (d?: Draft) => {
  const open = openChecks(d);
  return open.length > 0 && open.every((c) => c.status === 'unclear' && !/\d/.test(c.claim));
};

export const approvalBlockers = (idea: Idea): string[] => {
  const out: string[] = [];
  const r = idea.research;
  const d = idea.draft;
  if (r?.status !== 'done') out.push('Research is not done');
  else if (r.verdict !== 'go') out.push(`Research verdict is "${r.verdict ?? 'none'}", not "go"`);
  if (r?.status === 'done' && r.depth && !r.depth.ready) out.push(`Evidence gaps: ${r.depth.missing.join('; ')}`);
  if (d?.status !== 'done' || !d.script) out.push('No finished script');
  else {
    const checks = (d.factChecks ?? []).filter((c) => !isCutNote(c));
    if (!checks.length) out.push('The script has no fact-checks');
    const open = openChecks(d).length;
    if (open) out.push(`${open} script ${open === 1 ? 'claim is' : 'claims are'} not verified`);
    if (d.researchVersion && r?.version && d.researchVersion !== r.version) out.push('The script was written from older research');
    const fa = d.review?.audit?.problems?.length ?? 0;
    if (fa) out.push(`The fact auditor flagged ${fa} ${fa === 1 ? 'line' : 'lines'} the research doesn't support`);
  }
  if (idea.recheck) out.push('The sheet changed after research. Research again or dismiss.');
  return out;
};

// override 'weak': you approve a script whose research came back "weak" (never "reject"). Allowed only when that is the
// one thing open: every script claim verified, script from the latest research, sheet unchanged. Noted on the approval.
export const approveScript = (id: string, override?: string): IdeaView => {
  const idea = mustRead(id);
  let blockers = approvalBlockers(idea);
  const weak = override === 'weak' && idea.research?.status === 'done' && idea.research.verdict === 'weak';
  if (weak) blockers = blockers.filter((b) => !b.startsWith('Research verdict is'));
  // override 'context': the only open checks are background framing ("unclear", no numbers), e.g. "Atomberg is known for fans".
  const context = override === 'context' && contextOnly(idea.draft);
  if (context) blockers = blockers.filter((b) => !/ not verified$/.test(b));
  // override 'anyway': your call on any open check, noted on the approval. Never without a finished script or with a "reject" verdict.
  const hard = (b: string) => b === 'No finished script' || b === 'Research is not done' || /verdict is "reject"/.test(b);
  const anyway = override === 'anyway' && blockers.length > 0 && !blockers.some(hard);
  const overridden = anyway ? blockers : undefined;
  if (anyway) blockers = [];
  if (blockers.length) throw new Error(blockers[0]);
  idea.approval = {at: now(), scriptHash: scriptHash(idea.draft), researchVersion: idea.research?.version, ...(weak ? {override: 'weak' as const} : context ? {override: 'context' as const} : anyway ? {override: 'anyway' as const, overridden} : {})};
  save(idea);
  return view(idea);
};

// Called by the New reel route: only an approved script may become a reel.
export const assertReelAllowed = (idea: IdeaView) => {
  if (idea.jobId) throw new Error('This idea already has a reel.');
  if (idea.mergedInto) throw new Error('This idea was merged into another one.');
  if (!idea.approved) throw new Error('Approve the script on the idea page first.');
};

// Called when a reel is created from the idea.
export const linkReel = (id: string, jobId: string) => {
  const idea = readIdea(id);
  if (!idea) return;
  idea.jobId = jobId;
  setStage(idea, 'making');
  save(idea);
};

// Called when a new reel made from the idea is cancelled before its first version: back to the script, ready to make again.
export const unlinkReel = (id: string, jobId: string) => {
  const idea = readIdea(id);
  if (!idea || idea.jobId !== jobId) return;
  idea.jobId = undefined;
  setStage(idea, 'script-ready');
  save(idea);
};

// ---- Duplicates ----------------------------------------------------------------------------------

const STAGE_ORDER = (s: Stage) => (s === 'skipped' || s === 'rework' ? -1 : STAGES.indexOf(s));

// Merge `dupId` into `intoId`: progress moves to the kept idea, the duplicate is skipped and points at it.
// Nothing is deleted (the sheet row would only come back on the next sync).
export const mergeIdea = (dupId: string, intoId: string): IdeaView => {
  if (dupId === intoId) throw new Error('Pick a different idea to merge into');
  const dup = mustRead(dupId);
  const into = mustRead(intoId);
  if (dup.niche !== into.niche) throw new Error('Ideas from different accounts never merge');
  if (dup.jobId && into.jobId) throw new Error('Both ideas already have a reel; merge by hand');
  const moved: string[] = [];
  const take = <K extends keyof Idea>(k: K) => {
    if (dup[k] !== undefined && into[k] === undefined) {
      into[k] = dup[k];
      moved.push(k);
    }
  };
  (['research', 'researchHistory', 'draft', 'approval', 'jobId', 'postedUrl'] as const).forEach(take);
  if (STAGE_ORDER(dup.stage) > STAGE_ORDER(into.stage)) setStage(into, dup.stage);
  // The reel now belongs to the kept idea.
  if (moved.includes('jobId') && into.jobId) {
    const jobFile = path.join(JOBS, `${into.jobId}.json`);
    const job = readJson<Job>(jobFile);
    if (job) writeJson(jobFile, {...job, ideaId: into.id});
  }
  for (const k of ['research', 'researchHistory', 'draft', 'approval', 'jobId', 'postedUrl'] as const) if (moved.includes(k)) delete dup[k];
  dup.mergedInto = into.id;
  dup.skipReason = `Duplicate of ${into.sheet?.id ?? into.id}`;
  setStage(dup, 'skipped');
  save(into);
  save(dup);
  logSync({niche: into.niche, source: 'merge', merged: dup.sheet?.id ?? dup.id, into: into.sheet?.id ?? into.id, moved});
  refreshChecks(into.niche);
  return getIdea(into.id)!;
};

// "Not a duplicate": remember the pair so it is never flagged again.
export const dismissDuplicate = (id: string, otherId: string): IdeaView => {
  const a = mustRead(id);
  const b = mustRead(otherId);
  a.notDuplicateOf = [...new Set([...(a.notDuplicateOf ?? []), b.id])];
  b.notDuplicateOf = [...new Set([...(b.notDuplicateOf ?? []), a.id])];
  save(a);
  save(b);
  refreshChecks(a.niche);
  return getIdea(a.id)!;
};

// ---- Google Sheet --------------------------------------------------------------------------------

// A share link (".../d/<id>/edit#gid=<tab>") becomes its CSV export; a "Publish to web" CSV link is used as is.
export const csvUrlOf = (url: string): string | null => {
  if (/\/spreadsheets\/d\/e\/[^/]+\/pub/.test(url)) return url.includes('output=csv') ? url : `${url}${url.includes('?') ? '&' : '?'}output=csv`;
  const m = /\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/.exec(url);
  if (!m) return null;
  const gid = /[#&?]gid=(\d+)/.exec(url)?.[1];
  return `https://docs.google.com/spreadsheets/d/${m[1]}/export?format=csv${gid ? `&gid=${gid}` : ''}`;
};

const SYNC_STATE = path.join(IDEAS, '.sync.json');
export const syncState = (): Record<string, {at: string; ok: boolean; message: string}> => readJson(SYNC_STATE) ?? {};

// One sync per account at a time: the page, the button and the background timer share a running sync.
const running = new Map<string, Promise<ImportResult>>();
export const syncSheet = (niche: string): Promise<ImportResult> => {
  const cur = running.get(niche);
  if (cur) return cur;
  const p = doSync(niche).finally(() => running.delete(niche));
  running.set(niche, p);
  return p;
};

const doSync = async (niche: string): Promise<ImportResult> => {
  const url = readAccounts()[niche]?.ideasSheet;
  if (!url) throw new Error('No sheet linked. Add it in Settings → Ideas sheet.');
  const csv = csvUrlOf(url);
  if (!csv) throw new Error('That does not look like a Google Sheets link.');
  const record = (ok: boolean, message: string) => writeJson(SYNC_STATE, {...syncState(), [niche]: {at: now(), ok, message}});
  try {
    const res = await fetch(csv, {redirect: 'follow', signal: AbortSignal.timeout(20000)});
    const text = await res.text();
    if (!res.ok || /^\s*<!doctype html|<html/i.test(text))
      throw new Error(res.status === 404 ? 'Sheet not found. Check the link.' : 'Google did not share the sheet. Set it to "Anyone with the link: Viewer" (or Publish the tab as CSV).');
    const r = upsertIdeas(niche, text, 'sheet');
    record(true, [`${r.added} new`, `${r.updated} updated`, r.recheck.length && `${r.recheck.length} to recheck`, r.archived.length && `${r.archived.length} removed (not in sheet)`, r.restored.length && `${r.restored.length} restored`, r.goneFromSheet.length && `${r.goneFromSheet.length} kept (has a reel)`].filter(Boolean).join(', '));
    return r;
  } catch (e) {
    const message = e instanceof Error ? (e.name === 'TimeoutError' ? 'Google Sheets did not answer in time' : e.message) : 'Sync failed';
    record(false, message);
    logSync({niche, source: 'sheet', error: message});
    throw new Error(message);
  }
};
