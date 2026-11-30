// Reel Engine intake API — lets other apps submit reel jobs and get videos back.
// Jobs land in jobs/<id>.json, the same queue the web app (web/) and render worker (scripts/worker.mjs) use.
//
//   POST /v1/jobs                    create a job (idempotent per externalId)
//   GET  /v1/jobs?externalId=&limit= list jobs
//   GET  /v1/jobs/:id                status, progress, versions, download URL
//   POST /v1/jobs/:id/revisions      request changes → new version
//   GET  /v1/jobs/:id/video          latest (or ?version=v2-bharat) MP4, Range-enabled
//   GET  /v1/health                  no auth
//
// Auth: `Authorization: Bearer <token>` (token in api/config.json, created on first run).
// Webhooks: if a job has `callbackUrl`, every status change is POSTed there, signed with
// `X-Reel-Signature: sha256=<hex HMAC of the raw body using webhookSecret>`.
// Run: npm run api   (or with the app: npm run reels)
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import express from 'express';
import {applyAccountDefaults, capabilities, isArchivedNiche, normalizeLanguage, normalizeNiche, normalizeOptions, normalizeTheme} from '../scripts/reel-options.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const JOBS = path.join(ROOT, 'jobs');
const PROJECTS = path.join(ROOT, 'projects');
const CONFIG = path.join(ROOT, 'api', 'config.json');

// ---------- config (token + webhook secret, generated once, git-ignored) ----------
const loadConfig = () => {
  if (!fs.existsSync(CONFIG)) {
    const fresh = {
      port: 4000,
      token: crypto.randomBytes(24).toString('hex'),
      webhookSecret: crypto.randomBytes(24).toString('hex'),
      // Public base URL used in download links (set this when exposing the API through a tunnel).
      publicUrl: null,
      corsOrigins: [],
    };
    fs.writeFileSync(CONFIG, JSON.stringify(fresh, null, 2) + '\n');
    console.log(`[api] created ${path.relative(ROOT, CONFIG)} with a new token and webhook secret`);
  }
  return JSON.parse(fs.readFileSync(CONFIG, 'utf8'));
};
const cfg = loadConfig();
const PORT = Number(process.env.API_PORT ?? cfg.port ?? 4000);
const log = (...a) => console.log(`[api ${new Date().toLocaleTimeString()}]`, ...a);

// ---------- job store (same schema as web/src/lib/store.ts) ----------
const readJob = (id) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(JOBS, `${id}.json`), 'utf8'));
  } catch {
    return null;
  }
};
const saveJob = (job) => {
  fs.mkdirSync(JOBS, {recursive: true});
  job.updatedAt = new Date().toISOString();
  fs.writeFileSync(path.join(JOBS, `${job.id}.json`), JSON.stringify(job, null, 2) + '\n');
};
const allJobs = () =>
  fs.existsSync(JOBS)
    ? fs
        .readdirSync(JOBS)
        .filter((f) => f.endsWith('.json'))
        .map((f) => readJob(f.slice(0, -5)))
        .filter(Boolean)
    : [];

const versionsOf = (project) => {
  const dir = path.join(PROJECTS, project ?? '', 'renders');
  if (!project || !fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => /^v\d+.*\.mp4$/.test(f))
    .map((f) => ({name: f.replace('.mp4', ''), file: f, size: fs.statSync(path.join(dir, f)).size, createdAt: fs.statSync(path.join(dir, f)).mtime.toISOString()}))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

const baseUrl = (req) => cfg.publicUrl ?? `${req.protocol}://${req.get('host')}`;

// Public view of a job: what another app needs, nothing internal.
const view = (job, base) => {
  const versions = versionsOf(job.project);
  const link = (v) => `${base}/v1/jobs/${job.id}/video?version=${encodeURIComponent(v.name)}`;
  return {
    id: job.id,
    externalId: job.externalId ?? null,
    source: job.source ?? 'web',
    title: job.title,
    language: job.language,
    theme: job.theme,
    options: job.options ?? null,
    status: job.status,
    stage: job.stage,
    progress: job.progress ?? null,
    error: job.error ?? null,
    video: versions[0] ? {version: versions[0].name, size: versions[0].size, url: link(versions[0])} : null,
    versions: versions.map((v) => ({version: v.name, size: v.size, createdAt: v.createdAt, url: link(v)})),
    revisions: job.revisions ?? [],
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  };
};

const newId = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `j${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}-${crypto.randomBytes(2).toString('hex')}`;
};

// ---------- app ----------
const app = express();
app.set('trust proxy', true);
app.use(express.json({limit: '256kb'}));

app.use((req, res, next) => {
  const origin = req.get('origin');
  if (origin && (cfg.corsOrigins ?? []).includes(origin)) {
    res.set({'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'});
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Every choice a job can carry, with `available` flags for this PC (no auth: nothing secret in it).
app.get('/v1/options', (_req, res) => res.json(capabilities()));

app.get('/v1/health', (req, res) => res.json({ok: true, queue: allJobs().filter((j) => !['ready', 'failed'].includes(j.status)).length}));

// Bearer token (or ?token= so download links work in a browser / <video>), compared in constant time.
const auth = (req, res, next) => {
  const given = (req.get('authorization') ?? '').replace(/^Bearer\s+/i, '') || String(req.query.token ?? '');
  const a = Buffer.from(given);
  const b = Buffer.from(cfg.token);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).json({error: 'Invalid or missing token'});
  next();
};
app.use('/v1/jobs', auth);

app.post('/v1/jobs', (req, res) => {
  const body = req.body ?? {};
  const script = String(body.script ?? '').trim();
  if (script.length < 40) return res.status(400).json({error: '`script` is required (a script or research brief, at least a few lines).'});
  if (script.length > 20000) return res.status(400).json({error: '`script` is too long (max 20,000 characters).'});
  if (isArchivedNiche(body.niche)) return res.status(400).json({error: `The "${normalizeNiche(body.niche)}" account is archived. This engine makes Indian Business reels only (niche: "indian-business").`});
  const externalId = body.externalId ? String(body.externalId).slice(0, 120) : null;
  if (externalId) {
    const existing = allJobs().find((j) => j.externalId === externalId);
    if (existing) return res.status(200).json({...view(existing, baseUrl(req)), duplicate: true});
  }
  let callbackUrl = null;
  if (body.callbackUrl) {
    try {
      const u = new URL(String(body.callbackUrl));
      if (!['http:', 'https:'].includes(u.protocol)) throw new Error();
      callbackUrl = u.toString();
    } catch {
      return res.status(400).json({error: '`callbackUrl` must be an http(s) URL.'});
    }
  }
  const now = new Date().toISOString();
  // Account defaults from Settings fill what the sender left out, when that option is on.
  const job = applyAccountDefaults({
    id: newId(),
    title: String(body.title ?? '').trim().slice(0, 160) || script.split('\n')[0].slice(0, 80),
    script,
    niche: normalizeNiche(body.niche),
    language: normalizeLanguage(body.language),
    theme: normalizeTheme(body.theme),
    // Optional: {format, length, voice, music, face, variants, notes} — see GET /v1/options.
    options: normalizeOptions(body),
    status: 'inbox',
    stage: 'Waiting for Claude to build it',
    revisions: [],
    source: String(body.source ?? 'api').slice(0, 40),
    externalId,
    callbackUrl,
    meta: typeof body.meta === 'object' && body.meta ? body.meta : undefined,
    createdAt: now,
    updatedAt: now,
  }, body);
  saveJob(job);
  log(`job ${job.id} from ${job.source}${externalId ? ` (${externalId})` : ''}: ${job.title}`);
  res.status(201).json(view(job, baseUrl(req)));
});

app.get('/v1/jobs', (req, res) => {
  const limit = Math.min(100, Number(req.query.limit ?? 20) || 20);
  let jobs = allJobs().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (req.query.externalId) jobs = jobs.filter((j) => j.externalId === String(req.query.externalId));
  if (req.query.status) jobs = jobs.filter((j) => j.status === String(req.query.status));
  res.json(jobs.slice(0, limit).map((j) => view(j, baseUrl(req))));
});

app.get('/v1/jobs/:id', (req, res) => {
  const job = /^[\w-]+$/.test(req.params.id) ? readJob(req.params.id) : null;
  return job ? res.json(view(job, baseUrl(req))) : res.status(404).json({error: 'Job not found'});
});

app.post('/v1/jobs/:id/revisions', (req, res) => {
  const job = /^[\w-]+$/.test(req.params.id) ? readJob(req.params.id) : null;
  if (!job) return res.status(404).json({error: 'Job not found'});
  const note = String(req.body?.note ?? '').trim();
  if (note.length < 3) return res.status(400).json({error: '`note` is required: describe the change.'});
  if (!['ready', 'failed'].includes(job.status)) return res.status(409).json({error: `Job is ${job.status}; request changes once it is ready.`});
  job.revisions = [...(job.revisions ?? []), {note: note.slice(0, 2000), at: new Date().toISOString(), status: 'pending'}];
  job.status = 'inbox';
  job.stage = 'Changes requested: waiting for Claude';
  saveJob(job);
  res.status(202).json(view(job, baseUrl(req)));
});

app.get('/v1/jobs/:id/video', (req, res) => {
  const job = /^[\w-]+$/.test(req.params.id) ? readJob(req.params.id) : null;
  const versions = versionsOf(job?.project);
  const v = req.query.version ? versions.find((x) => x.name === String(req.query.version)) : versions[0];
  if (!job || !v) return res.status(404).json({error: 'No video for this job yet'});
  res.set('Content-Disposition', `${req.query.download ? 'attachment' : 'inline'}; filename="${job.id}-${v.file}"`);
  // sendFile handles Range requests (seeking) and content type.
  res.sendFile(path.join(PROJECTS, job.project, 'renders', v.file));
});

// ---------- webhooks: watch the queue and notify callbackUrl on status changes ----------
const lastSeen = new Map(); // id → "status|stage-bucket"
const sign = (raw) => `sha256=${crypto.createHmac('sha256', cfg.webhookSecret).update(raw).digest('hex')}`;
const deliver = async (job, base) => {
  const payload = JSON.stringify({event: 'job.updated', job: view(job, base)});
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const r = await fetch(job.callbackUrl, {method: 'POST', headers: {'Content-Type': 'application/json', 'X-Reel-Signature': sign(payload), 'X-Reel-Event': 'job.updated'}, body: payload, signal: AbortSignal.timeout(10000)});
      if (r.ok) return log(`webhook ${job.id} → ${job.status} delivered`);
      throw new Error(`HTTP ${r.status}`);
    } catch (e) {
      if (attempt === 3) return log(`webhook ${job.id} failed after 3 tries: ${e.message}`);
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
};
const watch = () => {
  const base = cfg.publicUrl ?? `http://localhost:${PORT}`;
  for (const job of allJobs()) {
    if (!job.callbackUrl) continue;
    // Notify on every status change; while rendering, at most every 25%.
    const key = `${job.status}|${job.status === 'rendering' ? Math.floor((job.progress ?? 0) * 4) : ''}`;
    if (!lastSeen.has(job.id)) {
      lastSeen.set(job.id, key);
      if (Date.now() - new Date(job.createdAt).getTime() < 10000) deliver(job, base);
      continue;
    }
    if (lastSeen.get(job.id) !== key) {
      lastSeen.set(job.id, key);
      deliver(job, base);
    }
  }
};
setInterval(watch, 3000);

app.use((req, res) => res.status(404).json({error: 'Not found'}));

app.listen(PORT, () => log(`Reel Engine API → http://localhost:${PORT}/v1  (token in api/config.json)`));
