import 'server-only';
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {DEFAULT_NICHE} from './niches';

// File-based store shared with the render worker (scripts/worker.mjs) and with Claude:
//   jobs/<id>.json        one per reel requested from the app
//   projects/<reel>/      the engine's project folder (meta.json, renders/, notes.md…)

export const ROOT = path.resolve(process.cwd(), '..');
export const JOBS = path.join(ROOT, 'jobs');
export const PROJECTS = path.join(ROOT, 'projects');

export type Status = 'inbox' | 'building' | 'built' | 'rendering' | 'ready' | 'failed' | 'cancelled';
export type Language = 'hinglish' | 'english';

export type Job = {
  id: string;
  title: string;
  script: string;
  niche?: string; // 'consumer-tech' (default when missing) | 'indian-business' — see niches/
  language: Language;
  theme: string; // 'auto' or a theme name
  // Reel type, length, voice, music, face, extra looks, notes (scripts/reel-options.json).
  options?: {format: string; length: string; voice: string; music: string; face: string; variants: string[]; notes: string; fallbacks?: string[]};
  status: Status;
  stage: string; // human-readable progress line
  progress?: number; // 0..1 while rendering
  project?: string; // set once Claude creates the engine project
  compId?: string;
  revisions: {note: string; at: string; status: 'pending' | 'done' | 'cancelled'; auto?: boolean; fromVersion?: number; fromScore?: number}[]; // auto = an Auto-fix round from the critic (quality bar)
  createdAt: string;
  updatedAt: string;
  error?: string;
  cancelAt?: string; // set by Cancel in the app: the auto-builder, renderer and quality bar stop work started before it
  ideaId?: string; // made from this idea (ideas/<id>.json)
  telegram?: {version: number; at: string; sent?: unknown; error?: string}[]; // set by the worker after sending a render
  rating?: Rating[]; // honest critic score per version (scripts/rate-reel.mjs, run by the worker after each render)
  ratingState?: {version: number; status: 'rating' | 'done' | 'failed'; at: string; error?: string};
};

export type Rating = {
  version: number;
  at: string;
  overall: number;
  verdict: 'post' | 'fix first' | "don't post";
  scores: Record<'hook' | 'story' | 'visuals' | 'pacing' | 'clarity' | 'polish', number>;
  oneLine: string;
  fixes: {where: string; problem: string; fix: string}[];
  changes?: {better?: string[]; worse?: string[]}; // vs the previous version
};

export type VideoFile = {file: string; size: number; mtime: number};
export type Video = {
  id: string;
  title: string;
  status: Status;
  stage: string;
  progress?: number;
  niche: string; // which account: 'consumer-tech' | 'indian-business'
  language?: Language;
  theme?: string;
  options?: Job['options'];
  project?: string;
  createdAt: string;
  latest?: VideoFile;
  versions: VideoFile[];
  script?: string;
  revisions: Job['revisions'];
  notes?: string;
  error?: string;
  ideaId?: string;
  updatedAt?: string;
  telegram?: {version: number; at: string; ok: boolean}[];
  rating?: Rating[];
  ratingState?: Job['ratingState'];
};

const readJson = <T,>(p: string): T | null => {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8')) as T;
  } catch {
    return null;
  }
};

const renders = (project: string): VideoFile[] => {
  const dir = path.join(PROJECTS, project, 'renders');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => /^v\d+.*\.mp4$/.test(f))
    .map((f) => {
      const st = fs.statSync(path.join(dir, f));
      return {file: `${project}/renders/${f}`, size: st.size, mtime: st.mtimeMs};
    })
    .sort((a, b) => b.mtime - a.mtime);
};

export const listJobs = (): Job[] => {
  if (!fs.existsSync(JOBS)) return [];
  return fs
    .readdirSync(JOBS)
    .filter((f) => f.endsWith('.json'))
    .map((f) => readJson<Job>(path.join(JOBS, f)))
    .filter((j): j is Job => Boolean(j));
};

type Meta = {title: string; niche?: string; language?: Language; theme?: string; createdAt?: string};
const metaOf = (project: string) => readJson<Meta>(path.join(PROJECTS, project, 'meta.json'));
// Job's niche first, then the project's meta.json (older reels), else the default (Indian Business).
const nicheOf = (job: Job | null, meta: Meta | null) => job?.niche ?? meta?.niche ?? DEFAULT_NICHE;

const fromJob = (j: Job): Video => {
  const versions = j.project ? renders(j.project) : [];
  return {
    id: j.id, title: j.title, status: j.status, stage: j.stage, progress: j.progress, niche: nicheOf(j, j.project ? metaOf(j.project) : null), language: j.language, theme: j.theme, options: j.options,
    project: j.project, createdAt: j.createdAt, latest: versions[0], versions, script: j.script, revisions: j.revisions, error: j.error,
    ideaId: j.ideaId, updatedAt: j.updatedAt, telegram: j.telegram?.map((t) => ({version: t.version, at: t.at, ok: Boolean(t.sent) && !t.error})),
    rating: j.rating, ratingState: j.ratingState,
  };
};

// Reels made before the app existed: any project with meta.json and a final render, not linked to a job.
const fromProject = (project: string): Video | null => {
  const meta = metaOf(project);
  const versions = renders(project);
  if (!meta || !versions.length) return null;
  return {
    id: project, title: meta.title, status: 'ready', stage: 'Ready', niche: nicheOf(null, meta), language: meta.language, theme: meta.theme, project,
    createdAt: meta.createdAt ?? new Date(versions.at(-1)!.mtime).toISOString(), latest: versions[0], versions, revisions: [],
  };
};

export const listVideos = (): Video[] => {
  const jobs = listJobs();
  const linked = new Set(jobs.map((j) => j.project).filter(Boolean));
  const projects = fs.existsSync(PROJECTS) ? fs.readdirSync(PROJECTS).filter((p) => !linked.has(p)) : [];
  return [...jobs.map(fromJob), ...projects.map(fromProject).filter((v): v is Video => Boolean(v))].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

export const getVideo = (id: string): Video | null => {
  if (!/^[a-z0-9-]+$/i.test(id)) return null;
  const job = readJson<Job>(path.join(JOBS, `${id}.json`));
  const v = job ? fromJob(job) : fs.existsSync(path.join(PROJECTS, id)) ? fromProject(id) : null;
  if (v?.project) {
    const notes = path.join(PROJECTS, v.project, 'notes.md');
    if (fs.existsSync(notes)) v.notes = fs.readFileSync(notes, 'utf8');
  }
  return v;
};

const saveJob = (j: Job) => {
  fs.mkdirSync(JOBS, {recursive: true});
  j.updatedAt = new Date().toISOString();
  fs.writeFileSync(path.join(JOBS, `${j.id}.json`), JSON.stringify(j, null, 2) + '\n');
};

export const createJob = (input: {title: string; script: string; niche: string; language: Language; theme: string; options?: Job['options']; ideaId?: string}): Job => {
  const now = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  const id = `j${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}-${p(now.getHours())}${p(now.getMinutes())}${p(now.getSeconds())}`;
  const job: Job = {
    id, ...input, status: 'inbox', stage: 'Waiting for Claude to build it', revisions: [], createdAt: now.toISOString(), updatedAt: now.toISOString(),
  };
  saveJob(job);
  return job;
};

export const addRevision = (id: string, note: string): Job | null => {
  const job = readJson<Job>(path.join(JOBS, `${id}.json`));
  if (!job) return null;
  if (job.status === 'cancelled') throw new Error('This reel was cancelled before its first version. Make it again from its idea (or paste the script again).');
  job.revisions.push({note, at: new Date().toISOString(), status: 'pending'});
  job.status = 'inbox';
  job.stage = 'Changes requested: waiting for Claude';
  saveJob(job);
  return job;
};

// Cancel whatever is being made (Cancel in the app). Waiting, building or rendering: the engine stops (autobuild kills its
// Claude run, the worker aborts the render, the quality bar queues no further auto-fix). A reel with an earlier version
// keeps it (the pending changes are dropped); a reel with no version yet becomes "cancelled".
export const cancelJob = (id: string): Job => {
  const job = readJson<Job>(path.join(JOBS, `${id}.json`));
  if (!job) throw new Error('Only reels created in the app can be cancelled here.');
  const pending = job.revisions.some((r) => r.status === 'pending');
  if (!['inbox', 'building', 'built', 'rendering'].includes(job.status) && !pending) throw new Error('Nothing is being made for this reel right now.');
  const last = Math.max(0, ...(job.project ? renders(job.project) : []).map((v) => Number(/\/v(\d+)-/.exec(v.file)?.[1] ?? 0)));
  job.cancelAt = new Date().toISOString();
  job.revisions = job.revisions.map((r) => (r.status === 'pending' ? {...r, status: 'cancelled' as const} : r));
  job.status = last ? 'ready' : 'cancelled';
  job.stage = last ? `Cancelled · v${last} kept` : 'Cancelled';
  job.progress = undefined;
  job.error = undefined;
  saveJob(job);
  return job;
};

// "Rate it" on the reel page: runs scripts/rate-reel.mjs for one version in the background (no quality-bar loop, no
// Telegram). It marks the job's ratingState "rating" itself; the page polls and shows the result.
export const rateNow = (id: string, version: number): Job => {
  const job = readJson<Job>(path.join(JOBS, `${id}.json`));
  if (!job?.project) throw new Error('Only reels made in the app can be rated here.');
  if (!Number.isInteger(version) || version < 1 || !renders(job.project).some((v) => new RegExp(`/v${version}-`).test(v.file))) throw new Error(`v${version} has no render to rate.`);
  if (job.ratingState?.status === 'rating' && Date.now() - Date.parse(job.ratingState.at) < 20 * 60000) throw new Error(`v${job.ratingState.version} is being rated right now.`);
  const logDir = path.join(ROOT, 'logs', 'rating');
  fs.mkdirSync(logDir, {recursive: true});
  const out = fs.openSync(path.join(logDir, `${id}-v${version}-manual.log`), 'a');
  spawn(process.execPath, [path.join(ROOT, 'scripts', 'rate-reel.mjs'), job.project, '--job', id, '--version', String(version), '--no-telegram'], {cwd: ROOT, detached: true, stdio: ['ignore', out, out], windowsHide: true}).unref();
  job.ratingState = {version, status: 'rating', at: new Date().toISOString()};
  saveJob(job);
  return job;
};

// Only rendered videos inside projects/<reel>/renders/ may be streamed.
export const resolveVideoFile = (rel: string): string | null => {
  if (!/^[a-z0-9-]+\/renders\/[\w.-]+\.mp4$/i.test(rel)) return null;
  const full = path.join(PROJECTS, rel);
  return full.startsWith(PROJECTS) && fs.existsSync(full) ? full : null;
};
