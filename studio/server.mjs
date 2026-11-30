// Reel Studio — local web app for the Reel Engine.
// Serves the UI (Vite), the engine's assets (for live preview) and project files, and runs
// engine jobs one at a time: storyboard, draft/final/scene renders, voiceover, voice auditions, logo fetch.
// Run: npm run app  →  http://localhost:3333
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import express from 'express';
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {createServer as createVite} from 'vite';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROJECTS = path.join(ROOT, 'projects');
const ASSETS = path.join(ROOT, 'assets');
const PORT = Number(process.env.PORT ?? 3333);
const CPUS = os.cpus().length;

const app = express();
app.use(express.json({limit: '2mb'}));

// ---------- jobs ----------
const jobs = [];
const clients = new Set();
const broadcast = () => {
  // JSON.stringify drops each job's `run` function, so only plain status reaches the browser.
  const data = `data: ${JSON.stringify(jobs.slice(-30))}\n\n`;
  for (const res of clients) res.write(data);
};
const update = (job, patch) => {
  Object.assign(job, patch);
  broadcast();
};
let running = false;
const enqueue = (type, label, params, run) => {
  const job = {id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, type, label, params, status: 'queued', progress: 0, message: 'Waiting…', created: Date.now()};
  job.run = run;
  jobs.push(job);
  broadcast();
  pump();
  return job;
};
const pump = async () => {
  if (running) return;
  const job = jobs.find((j) => j.status === 'queued');
  if (!job) return;
  running = true;
  update(job, {status: 'running', message: 'Starting…', started: Date.now()});
  try {
    const output = await job.run(job);
    update(job, {status: 'done', progress: 1, message: 'Done', output, finished: Date.now()});
  } catch (e) {
    update(job, {status: 'failed', message: String(e?.message ?? e).slice(0, 400), finished: Date.now()});
  }
  running = false;
  pump();
};
const publicJob = ({run, ...j}) => j;

// ---------- Remotion bundle (rebuilt only when engine files change) ----------
const newestMtime = (dir, exts) => {
  let max = 0;
  if (!fs.existsSync(dir)) return 0;
  for (const e of fs.readdirSync(dir, {withFileTypes: true})) {
    if (e.name === 'node_modules' || e.name === 'renders' || e.name === 'storyboard' || e.name === 'raw') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) max = Math.max(max, newestMtime(p, exts));
    else if (exts.some((x) => e.name.endsWith(x))) max = Math.max(max, fs.statSync(p).mtimeMs);
  }
  return max;
};
let bundleCache = {key: -1, url: null};
const getServeUrl = async (job) => {
  const key = Math.max(
    newestMtime(path.join(ROOT, 'src'), ['.ts', '.tsx']),
    newestMtime(path.join(ROOT, 'templates'), ['.ts', '.tsx']),
    newestMtime(PROJECTS, ['.tsx', '.json']),
    newestMtime(path.join(ASSETS, 'vo'), ['.json', '.wav']),
    newestMtime(path.join(ASSETS, 'logos'), ['.json', '.svg', '.png']),
  );
  if (bundleCache.key === key && bundleCache.url) return bundleCache.url;
  update(job, {message: 'Bundling engine…'});
  const url = await bundle({entryPoint: path.join(ROOT, 'src/index.ts'), publicDir: ASSETS, onProgress: (p) => update(job, {message: `Bundling engine… ${p}%`})});
  bundleCache = {key, url};
  return url;
};

const safeProject = (p) => {
  if (!/^[a-z0-9-]+$/.test(p ?? '') || !fs.existsSync(path.join(PROJECTS, p))) throw new Error('Unknown project');
  return p;
};
// Local time, e.g. 20261113-1820.
const stamp = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
};

// ---------- API ----------
app.get('/api/events', (req, res) => {
  res.set({'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive'});
  res.flushHeaders();
  clients.add(res);
  res.write(`data: ${JSON.stringify(jobs.slice(-30).map(publicJob))}\n\n`);
  req.on('close', () => clients.delete(res));
});

app.get('/api/projects', (req, res) => {
  const out = [];
  for (const p of fs.readdirSync(PROJECTS).filter((d) => fs.statSync(path.join(PROJECTS, d)).isDirectory()).sort()) {
    const dir = path.join(PROJECTS, p);
    const list = (sub, re) => {
      const d = path.join(dir, sub);
      if (!fs.existsSync(d)) return [];
      return fs.readdirSync(d).filter((f) => re.test(f)).map((f) => {
        const st = fs.statSync(path.join(d, f));
        return {name: f, path: `${sub}/${f}`, size: st.size, mtime: st.mtimeMs};
      }).sort((a, b) => b.mtime - a.mtime);
    };
    const storyboards = {};
    const sb = path.join(dir, 'storyboard');
    if (fs.existsSync(sb)) {
      for (const k of fs.readdirSync(sb)) {
        storyboards[k] = fs.readdirSync(path.join(sb, k)).filter((f) => f.endsWith('.png')).map((f) => ({id: f.replace('.png', ''), path: `storyboard/${k}/${f}`, mtime: fs.statSync(path.join(sb, k, f)).mtimeMs}));
      }
    }
    out.push({
      project: p,
      files: ['script.md', 'brief.md', 'scene-plan.md', 'notes.md', 'lines.json', 'lines-en.json'].filter((f) => fs.existsSync(path.join(dir, f))),
      renders: list('renders', /\.mp4$/),
      drafts: list('renders/drafts', /\.mp4$/),
      voiceSamples: list('renders/voice-samples', /\.wav$/),
      storyboards,
    });
  }
  res.json(out);
});

app.get('/api/logos', (req, res) => {
  const reg = path.join(ASSETS, 'logos/registry.json');
  res.json(fs.existsSync(reg) ? JSON.parse(fs.readFileSync(reg, 'utf8')) : {});
});

app.get('/api/jobs', (req, res) => res.json(jobs.map(publicJob)));

// Storyboard: one still per scene.
app.post('/api/storyboard', (req, res) => {
  const {compId, theme, frames} = req.body;
  const project = safeProject(req.body.project);
  const job = enqueue('storyboard', `Storyboard · ${compId} · ${theme}`, {project, compId, theme}, async (job) => {
    const serveUrl = await getServeUrl(job);
    const inputProps = {theme, showSceneIds: true};
    const composition = await selectComposition({serveUrl, id: compId, inputProps});
    const out = path.join(PROJECTS, project, 'storyboard', `${compId}-${theme}`);
    fs.mkdirSync(out, {recursive: true});
    for (let i = 0; i < frames.length; i++) {
      update(job, {message: `Scene ${frames[i].id} (${i + 1}/${frames.length})`, progress: i / frames.length});
      await renderStill({serveUrl, composition, frame: frames[i].frame, output: path.join(out, `${frames[i].id}.png`), scale: 0.35, inputProps});
    }
    return {dir: `storyboard/${compId}-${theme}`};
  });
  res.json(publicJob(job));
});

// Renders: draft (½ res, all cores, scene IDs on), final (full quality, next vN), scene (one scene, draft quality).
app.post('/api/render', (req, res) => {
  const {compId, theme, quality, scene, variant} = req.body;
  const project = safeProject(req.body.project);
  const label = quality === 'scene' ? `Scene ${scene.id} · ${compId} · ${theme}` : `${quality === 'final' ? 'Final' : 'Draft'} · ${compId} · ${theme}`;
  const job = enqueue('render', label, {project, compId, theme, quality}, async (job) => {
    const serveUrl = await getServeUrl(job);
    const draft = quality !== 'final';
    const inputProps = {theme, showSceneIds: draft};
    const composition = await selectComposition({serveUrl, id: compId, inputProps});
    const rDir = path.join(PROJECTS, project, 'renders');
    let rel;
    if (quality === 'final') {
      fs.mkdirSync(rDir, {recursive: true});
      const n = Math.max(0, ...fs.readdirSync(rDir).map((f) => Number(/^v(\d+)/.exec(f)?.[1] ?? 0))) + 1;
      rel = `renders/v${n}-${theme}${variant ? `-${variant.toLowerCase()}` : ''}.mp4`;
    } else {
      fs.mkdirSync(path.join(rDir, 'drafts'), {recursive: true});
      rel = `renders/drafts/${quality === 'scene' ? `scene-${scene.id}-` : 'draft-'}${compId}-${theme}-${stamp()}.mp4`;
    }
    const frameRange = quality === 'scene' ? [scene.from, scene.from + scene.dur - 1] : undefined;
    const t0 = Date.now();
    await renderMedia({
      serveUrl, composition, codec: 'h264', inputProps, frameRange,
      outputLocation: path.join(PROJECTS, project, rel),
      scale: draft ? 0.5 : 1,
      crf: draft ? 26 : 18,
      concurrency: draft ? CPUS : Math.max(1, CPUS - 1),
      onProgress: ({progress, renderedFrames}) => update(job, {progress, message: `Rendering ${Math.round(progress * 100)}% · ${renderedFrames} frames · ${Math.round((Date.now() - t0) / 1000)}s`}),
    });
    return {path: rel};
  });
  res.json(publicJob(job));
});

const runScript = (job, args, parse) =>
  new Promise((resolve, reject) => {
    const p = spawn(process.execPath, args, {cwd: ROOT});
    let log = '';
    const onData = (d) => {
      log += d;
      const last = String(d).trim().split('\n').pop();
      if (last) update(job, {message: last.slice(0, 160), ...(parse ? parse(log) : {})});
    };
    p.stdout.on('data', onData);
    p.stderr.on('data', (d) => (log += d));
    p.on('close', (code) => (code === 0 ? resolve(log) : reject(new Error(log.split('\n').filter(Boolean).slice(-3).join(' | ') || `exit ${code}`))));
  });

app.post('/api/voice', (req, res) => {
  const project = safeProject(req.body.project);
  const linesFile = req.body.linesFile && /^lines(-[a-z]+)?\.json$/.test(req.body.linesFile) ? req.body.linesFile : null;
  const voice = req.body.voice && /^[a-z]{2}_[a-z]+$/.test(req.body.voice) ? req.body.voice : null;
  const job = enqueue('voice', `Voiceover · ${project}${linesFile ? ` · ${linesFile}` : ''}${voice ? ` · ${voice}` : ''}`, {project}, (job) =>
    runScript(job, ['scripts/voiceover.mjs', project, ...(voice ? [voice] : []), ...(linesFile ? [`--lines=${linesFile}`] : [])], (log) => ({progress: Math.min(0.95, (log.match(/^S\d+/gm) ?? []).length / 18)})),
  );
  res.json(publicJob(job));
});

app.post('/api/voice-samples', (req, res) => {
  const project = safeProject(req.body.project);
  const voices = (req.body.voices ?? []).filter((v) => /^[a-z]{2}_[a-z]+$/.test(v));
  if (!voices.length) return res.status(400).json({error: 'Pick at least one voice'});
  const job = enqueue('voice', `Voice auditions · ${project} · ${voices.join(', ')}`, {project}, (job) =>
    runScript(job, ['scripts/voice-samples.mjs', project, `projects/${project}/renders/voice-samples`, voices.join(',')]),
  );
  res.json(publicJob(job));
});

app.post('/api/logos', (req, res) => {
  const names = (req.body.names ?? []).map((n) => String(n).trim()).filter((n) => n && n.length < 80);
  if (!names.length) return res.status(400).json({error: 'No company names'});
  const job = enqueue('logos', `Logos · ${names.join(', ')}`, {}, (job) => runScript(job, ['scripts/logo-fetch.mjs', ...(req.body.force ? ['--force'] : []), ...names]));
  res.json(publicJob(job));
});

app.post('/api/jobs/clear', (req, res) => {
  for (let i = jobs.length - 1; i >= 0; i--) if (jobs[i].status === 'done' || jobs[i].status === 'failed') jobs.splice(i, 1);
  broadcast();
  res.json({ok: true});
});

// ---------- static files ----------
app.use('/projects', express.static(PROJECTS, {index: false, dotfiles: 'deny'}));
// Engine assets at the web root so staticFile('sfx/pop.wav') works in the live preview.
app.use(express.static(ASSETS, {index: false}));

const vite = await createVite({
  root: path.join(ROOT, 'studio'),
  appType: 'spa',
  publicDir: false,
  logLevel: 'warn',
  server: {middlewareMode: true, fs: {allow: [ROOT]}},
});
app.use(vite.middlewares);

app.listen(PORT, () => console.log(`Reel Studio → http://localhost:${PORT}`));
