// Render worker for the Reel Engine app (web/).
// Watches jobs/*.json. When Claude has built a reel (status "built", with project + compId + theme),
// it renders the final video into projects/<reel>/renders/vN-<theme>.mp4 and marks the job "ready".
// Run with the app: npm run reels   (or alone: node scripts/worker.mjs)
// Job writes go through patchJob() so the worker only touches its own fields (status/stage/progress/revisions)
// and never wipes what autobuild wrote in the meantime.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {makeCancelSignal, renderMedia, selectComposition} from '@remotion/renderer';
import {getBundle} from './bundle-cache.mjs';
import {JOBS, ROOT, listJobs, patchJob, readJob} from './job-store.mjs';
import {renderThemes} from './reel-options.mjs';
import {sendReel} from './telegram.mjs';

const PROJECTS = path.join(ROOT, 'projects');
const ASSETS = path.join(ROOT, 'assets');
const POLL_MS = 4000;

const log = (...a) => console.log(`[worker ${new Date().toLocaleTimeString()}]`, ...a);

// Rebundle only when engine source changed (shared on-disk cache, also used by stills and reel:build).
const serveUrl = () => getBundle({log});

// Cancel in the app sets job.cancelAt: a render that started before it stops.
const cancelledSince = (id, t) => {
  try {
    const at = readJob(id)?.cancelAt;
    return Boolean(at && Date.parse(at) >= t);
  } catch {
    return false;
  }
};
class Cancelled extends Error {}

const renderJob = async (job) => {
  const startedAt = Date.now();
  // Main look first, then any extra looks (job.options.variants), all from the same build and version number.
  const themes = renderThemes(job);
  // Revisions pending at the start of this render are the ones it covers; newer ones wait for Claude.
  const covered = new Set((job.revisions ?? []).filter((r) => r.status === 'pending').map((r) => r.at));
  patchJob(job.id, {status: 'rendering', stage: 'Preparing the render…', progress: 0});
  const url = await serveUrl();
  const dir = path.join(PROJECTS, job.project, 'renders');
  fs.mkdirSync(dir, {recursive: true});
  const n = Math.max(0, ...fs.readdirSync(dir).map((f) => Number(/^v(\d+)/.exec(f)?.[1] ?? 0))) + 1;
  let out = '';
  const outs = [];
  for (const [i, theme] of themes.entries()) {
    const inputProps = {theme, showSceneIds: false};
    const composition = await selectComposition({serveUrl: url, id: job.compId, inputProps});
    out = path.join(dir, `v${n}-${theme}.mp4`);
    // Written under a temporary name and renamed when complete: a cancelled or crashed render leaves no half vN file.
    const part = path.join(dir, `_rendering-v${n}-${theme}.mp4`);
    const {cancelSignal, cancel} = makeCancelSignal();
    let stopped = false;
    const watch = setInterval(() => {
      if (!stopped && cancelledSince(job.id, startedAt)) {
        stopped = true;
        log(`cancelled ${job.id} from the app: stopping the render`);
        cancel();
      }
    }, 2000);
    let last = 0;
    try {
    await renderMedia({
      serveUrl: url, composition, codec: 'h264', crf: 18, inputProps, outputLocation: part, cancelSignal,
      concurrency: Math.max(1, os.cpus().length - 1),
      onProgress: ({progress}) => {
        if (Date.now() - last < 1000) return;
        last = Date.now();
        const overall = (i + progress) / themes.length;
        const look = themes.length > 1 ? ` · look ${i + 1}/${themes.length} (${theme})` : '';
        // A progress update is cosmetic: never let a busy job file kill a good render.
        try {
          patchJob(job.id, {progress: overall, stage: `Rendering ${Math.round(overall * 100)}%${look}`});
        } catch (e) {
          log(`progress update skipped: ${e.message}`);
        }
      },
    });
    } catch (e) {
      fs.rmSync(part, {force: true});
      if (stopped) throw new Cancelled();
      throw e;
    } finally {
      clearInterval(watch);
    }
    if (stopped) {
      fs.rmSync(part, {force: true});
      throw new Cancelled();
    }
    fs.renameSync(part, out);
    log(`rendered ${path.relative(ROOT, out)}`);
    outs.push(out);
  }
  patchJob(job.id, (cur) => {
    if (cur.cancelAt && Date.parse(cur.cancelAt) >= startedAt) return {};
    const revisions = (cur.revisions ?? []).map((r) => (covered.has(r.at) && r.status === 'pending' ? {...r, status: 'done'} : r));
    // A change requested while this render ran goes back to Claude instead of being marked done unseen.
    return revisions.some((r) => r.status === 'pending')
      ? {revisions, status: 'inbox', stage: 'More changes requested: waiting for Claude', progress: 1}
      : {revisions, status: 'ready', stage: `Ready · v${n}${themes.length > 1 ? ` (${themes.length} looks)` : ''}`, progress: 1};
  });
  if (cancelledSince(job.id, startedAt)) return log(`cancelled ${job.id} after rendering v${n}: kept the file, no rating`);
  log(`ready ${job.id} → ${path.relative(ROOT, out)}`);
  // Honest rating by a separate critic run (scripts/rate-reel.mjs --auto), in its own process so the next render isn't
  // held up. It applies the quality bar (below it: the critic's fixes go back to the builder as a revision) and sends
  // the best version to Telegram when done. With rating off, the render goes to Telegram straight away.
  if (rateLater(job, n)) return;
  // Send it to Telegram. Never fails the job: the result (or error) is noted on the job.
  try {
    const sent = await sendReel(job, outs, n);
    if (sent.some((s) => s.messageId)) {
      patchJob(job.id, (cur) => ({telegram: [...(cur.telegram ?? []), {version: n, at: new Date().toISOString(), sent}]}));
      log(`telegram: sent v${n} of ${job.id}${sent.some((s) => s.compressed) ? ' (phone copy, file was over 50 MB)' : ''}`);
    } else if (sent[0]?.skipped) log(`telegram: skipped (${sent[0].skipped})`);
  } catch (e) {
    const error = String(e?.message ?? e).slice(0, 300);
    patchJob(job.id, (cur) => ({telegram: [...(cur.telegram ?? []), {version: n, at: new Date().toISOString(), error}]}));
    log(`telegram: failed for ${job.id}: ${error}`);
  }
};

const rateLater = (job, n) => {
  let cfg = {};
  try {
    cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'api', 'config.json'), 'utf8')).rating ?? {};
  } catch {
    /* defaults */
  }
  if (cfg.enabled === false) return false;
  const dir = path.join(ROOT, 'logs', 'rating');
  fs.mkdirSync(dir, {recursive: true});
  const logFile = fs.openSync(path.join(dir, `${job.id}-v${n}.log`), 'a');
  const child = spawn(process.execPath, [path.join(ROOT, 'scripts', 'rate-reel.mjs'), job.project, '--job', job.id, '--version', String(n), '--auto'], {cwd: ROOT, stdio: ['ignore', logFile, logFile], windowsHide: true});
  child.on('close', (code) => log(`rating ${job.id} v${n}: ${code === 0 ? 'done' : `failed (see logs/rating/${job.id}-v${n}.log)`}`));
  child.on('error', (e) => log(`rating ${job.id} v${n}: could not start (${e.message})`));
  return true;
};

const tick = async () => {
  for (const job of listJobs()) {
    if (job.status !== 'built') continue;
    // Just cancelled: autobuild may still be undoing a "built" written in the seconds before its Claude run was killed.
    if (job.cancelAt && Date.now() - Date.parse(job.cancelAt) < 60000) continue;
    if (!job.project || !job.compId) {
      patchJob(job.id, {status: 'failed', error: 'Built job is missing project/compId'});
      continue;
    }
    log(`rendering ${job.id} (${job.compId})`);
    try {
      await renderJob(job);
    } catch (e) {
      // Cancelled from the app: the app already set the job's status (cancelled, or ready with the earlier version).
      if (e instanceof Cancelled) continue;
      const error = String(e?.message ?? e).slice(0, 500);
      patchJob(job.id, {status: 'failed', stage: 'Render failed', error});
      log(`failed ${job.id}: ${error}`);
    }
    return; // one at a time
  }
};

log(`watching ${path.relative(process.cwd(), JOBS) || 'jobs'}/ for built reels`);
for (;;) {
  await tick();
  await new Promise((r) => setTimeout(r, POLL_MS));
}
