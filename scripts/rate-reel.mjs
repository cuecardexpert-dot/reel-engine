// Honest rating of a finished reel, by a separate Claude run that did not build it (rubric: brand/rating-rubric.md).
//   node scripts/rate-reel.mjs <reel> [--job <id>] [--version <n>] [--no-telegram] [--auto]
// A revision (v2+) is judged against the previous rated version: scores move only for changes the critic can point to.
// --auto (the worker): quality bar. Below "bar" (7.5) the top fixes go back to the builder as an Auto-fix revision,
// up to "maxRounds" (2) in a row, stopping early if a round doesn't beat its start by > 0.3; then the best-rated version
// since your last request goes to Telegram (video + rating). Config: "rating": {enabled, model, bar, maxRounds}.
// Pulls frames from the final MP4 (with captions): a hook strip (0.1 s / 1 s / 2 s) and one frame every 3 s,
// asks the critic for six scores + top 3 fixes, computes the overall itself (weighted, capped at hook + 2), then writes
// projects/<reel>/rating.json (every version), a "Rating vN" section in notes.md, job.rating (for the app) and a Telegram note.
// The render worker runs this after every render; config "rating" in api/config.json → {enabled (default true), model}.
import {spawn, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, patchJob, readJob} from './job-store.mjs';

const args = process.argv.slice(2);
const opt = (n) => {
  const i = args.indexOf(`--${n}`);
  return i < 0 ? undefined : args[i + 1];
};
const reel = args.find((a, i) => !a.startsWith('--') && !/^--(job|version)$/.test(args[i - 1] ?? ''));
const fail = (m) => {
  console.log(`FAILED: ${m}`);
  process.exit(1);
};
if (!reel) fail('usage: node scripts/rate-reel.mjs <reel> [--job <id>] [--version <n>] [--no-telegram]');

const CONFIG = path.join(ROOT, 'api', 'config.json');
const cfgAll = (() => {
  try {
    return JSON.parse(fs.readFileSync(CONFIG, 'utf8'));
  } catch {
    return {};
  }
})();
const cfg = {enabled: true, model: cfgAll.autobuild?.model ?? null, maxMinutes: 15, ...cfgAll.rating};
const CLI = cfgAll.autobuild?.claudePath || path.join(process.env.APPDATA ?? '', 'npm/node_modules/@anthropic-ai/claude-code/bin/claude.exe');
const BIN = path.join(ROOT, 'node_modules', '@remotion', 'compositor-win32-x64-msvc');
// Story-weighted scoring (Sprint 4, 2026-11-23) for reels made from now on (meta.engine >= 2): narrative escalation +
// payoff carry the most, evidence sits in clarity. Older reels keep the old weights so their scores stay comparable.
const OLD_WEIGHTS = {hook: 0.25, story: 0.25, visuals: 0.2, pacing: 0.15, clarity: 0.1, polish: 0.05};
const NEW_WEIGHTS = {hook: 0.2, story: 0.4, visuals: 0.15, pacing: 0.05, clarity: 0.15, polish: 0.05};
let WEIGHTS = OLD_WEIGHTS;
const LABEL = {hook: 'Hook', story: 'Story', visuals: 'Visuals', pacing: 'Pacing', clarity: 'Clarity', polish: 'Polish'};

const dir = path.join(ROOT, 'projects', reel);
const meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
const jobId = opt('job') ?? meta.jobId;
const job = jobId ? (() => {
  try {
    return readJob(jobId);
  } catch {
    return null;
  }
})() : null;

// 1. The render to rate: version n, main look.
const rdir = path.join(dir, 'renders');
const vids = fs.existsSync(rdir) ? fs.readdirSync(rdir).filter((f) => /^v\d+-.+\.mp4$/.test(f)) : [];
if (!vids.length) fail(`no renders in projects/${reel}/renders`);
const version = Number(opt('version')) || Math.max(...vids.map((f) => Number(/^v(\d+)/.exec(f)[1])));
const ofV = vids.filter((f) => f.startsWith(`v${version}-`));
const file = path.join(rdir, ofV.find((f) => f === `v${version}-${meta.theme}.mp4`) ?? ofV[0] ?? fail(`no v${version} render`));

// 2. Frames from the final video.
const out = path.join(dir, 'review', `v${version}`);
fs.rmSync(out, {recursive: true, force: true});
fs.mkdirSync(out, {recursive: true});
const dur = Number(JSON.parse(spawnSync(path.join(BIN, 'ffprobe.exe'), ['-v', 'error', '-show_entries', 'format=duration', '-of', 'json', file], {encoding: 'utf8'}).stdout || '{}').format?.duration) || 0;
if (!dur) fail('could not read the video length');
const grab = (t, name) => {
  const r = spawnSync(path.join(BIN, 'ffmpeg.exe'), ['-y', '-loglevel', 'error', '-ss', t.toFixed(2), '-i', file, '-frames:v', '1', '-vf', 'scale=360:640', path.join(out, name)], {encoding: 'utf8'});
  return r.status === 0 && fs.existsSync(path.join(out, name));
};
const hookTimes = [0.1, 1, 2];
const times = [];
for (let t = 1.5; t < dur - 0.3; t += 3) times.push(t);
times.push(Math.max(0, dur - 0.5));
for (const [i, t] of hookTimes.entries()) grab(t, `h${i}.png`);
for (const [i, t] of times.entries()) grab(t, `f${String(i).padStart(3, '0')}.png`);
const sharp = (await import('sharp')).default;
const label = (txt, w) => Buffer.from(`<svg width="${w}" height="34"><rect width="${w}" height="34" fill="#000" fill-opacity="0.7"/><text x="10" y="24" font-family="Arial" font-size="20" font-weight="700" fill="#fff">${txt}</text></svg>`);
const sheet = async (files, labels, W, H, cols, name) => {
  const G = 6;
  const rows = Math.ceil(files.length / cols);
  const tiles = [];
  for (const [i, f] of files.entries()) {
    const left = G + (i % cols) * (W + G);
    const top = G + Math.floor(i / cols) * (H + G);
    tiles.push({input: await sharp(path.join(out, f)).resize(W, H).toBuffer(), left, top}, {input: label(labels[i], W), left, top});
  }
  await sharp({create: {width: G + cols * (W + G), height: G + rows * (H + G), channels: 3, background: '#202020'}}).composite(tiles).jpeg({quality: 84}).toFile(path.join(out, name));
};
const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}${t < 3 ? `.${Math.round((t % 1) * 10)}` : ''}`;
const hookFiles = hookTimes.map((_, i) => `h${i}.png`).filter((f) => fs.existsSync(path.join(out, f)));
const frameFiles = times.map((_, i) => `f${String(i).padStart(3, '0')}.png`).filter((f) => fs.existsSync(path.join(out, f)));
await sheet(hookFiles, hookTimes.map(fmt), 360, 640, 3, 'hook.jpg');
await sheet(frameFiles, times.map(fmt), 216, 384, 6, 'frames.jpg');
for (const f of [...hookFiles, ...frameFiles]) fs.rmSync(path.join(out, f));
console.log(`frames: ${frameFiles.length} + hook strip → projects/${reel}/review/v${version}/`);

// 3. Calibration: the last ratings of other reels, so scores stay consistent over time.
const past = fs.readdirSync(path.join(ROOT, 'projects'))
  .filter((p) => p !== reel)
  .flatMap((p) => {
    try {
      return JSON.parse(fs.readFileSync(path.join(ROOT, 'projects', p, 'rating.json'), 'utf8')).versions.map((v) => ({reel: p, ...v}));
    } catch {
      return [];
    }
  })
  .sort((a, b) => (a.at < b.at ? 1 : -1))
  .slice(0, 6);

// The previous rated version of this reel: a revision is judged against it, so scores only move for real changes.
const rfile = path.join(dir, 'rating.json');
const allPrev = fs.existsSync(rfile) ? JSON.parse(fs.readFileSync(rfile, 'utf8')).versions : [];
const prev = allPrev.filter((v) => v.version < version).sort((a, b) => b.version - a.version)[0] ?? null;
const prevDir = prev ? path.join(dir, 'review', `v${prev.version}`) : null;
const prevFrames = prevDir && fs.existsSync(path.join(prevDir, 'frames.jpg')) && fs.existsSync(path.join(prevDir, 'hook.jpg'));

// Sprint 4: story-weighted scoring for new reels; the three stage ratings next to the video's.
if ((meta.engine ?? 1) >= 2) WEIGHTS = NEW_WEIGHTS;
const stagesOf = () => {
  const out = {};
  try {
    const rv = JSON.parse(fs.readFileSync(path.join(dir, 'script-review.json'), 'utf8'));
    if (rv.scores) out.script = {hook: rv.scores.hook, story: rv.scores.story, clarity: rv.scores.clarity, audit: rv.audit?.pass === false ? `${rv.audit.problems?.length ?? 0} problems` : rv.audit?.pass ? 'clean' : undefined};
  } catch {}
  const ideaId = meta.ideaId;
  if (ideaId && /^[a-z0-9-]+$/i.test(ideaId)) {
    for (const f of [path.join(ROOT, 'ideas', `${ideaId}.json`), path.join(ROOT, 'ideas', 'archive', `${ideaId}.json`)]) {
      try {
        const st = JSON.parse(fs.readFileSync(f, 'utf8')).research?.story;
        if (st?.strength) out.potential = st.strength;
        break;
      } catch {}
    }
  }
  return out;
};

// 4. The critic.
const rel = (p) => path.relative(ROOT, p).replace(/\\/g, '/');
const exists = (p) => fs.existsSync(path.join(dir, p));
const prompt = [
  `You are a strict, honest reel critic. Rate the finished Instagram reel "${meta.title}" (projects/${reel}, version ${version}, ${dur.toFixed(0)} s, look ${meta.theme}). You did not make it; the maker wants the truth so production gets to top-notch. Do not be kind.`,
  `Read first: brand/rating-rubric.md (scoring rules and anchors; follow them exactly).`,
  `Then look at the final video's frames (with captions, as viewers see them): ${rel(path.join(out, 'hook.jpg'))} (0.1 s, 1 s, 2 s) and ${rel(path.join(out, 'frames.jpg'))} (one frame every 3 s, timestamps on each).`,
  ...(String(cfg.prompt ?? '').trim()
    ? [`Extra instructions from the creator (apply them; they never override the rubric's honesty rules or anchors): ${String(cfg.prompt).trim().slice(0, 1500)}`]
    : []),
  `Context (read what you need): ${['story.md', 'lines.json', 'storyboard/check/qa.json', 'notes.md'].filter(exists).map((p) => `projects/${reel}/${p}`).join(', ')}, niches/indian-business/style-notes.md, brand/style-notes.md. lines.json has every spoken line (say) and caption (line) in order; scene ids are its keys.`,
  prev
    ? `This is a revision. v${prev.version} was rated ${prev.overall}: ${Object.entries(prev.scores).map(([k, v]) => `${k} ${v}`).join(', ')}. Its notes: ${JSON.stringify(prev.notes)}. Its fixes asked for: ${JSON.stringify(prev.fixes)}.${prevFrames ? ` Its frames: ${rel(path.join(prevDir, 'hook.jpg'))} and ${rel(path.join(prevDir, 'frames.jpg'))}.` : ''} Compare the two versions frame by frame. CONSISTENCY RULE: keep each dimension's v${prev.version} score unless you can point to a specific change between the versions (a frame, a line, the length) that makes it better or worse; parts that did not change keep their score. List what changed in "changes".`
    : '',
  past.length ? `For consistency, recent ratings of other reels: ${past.map((p) => `${p.reel} v${p.version} ${p.overall} (${Object.entries(p.scores).map(([k, v]) => `${k} ${v}`).join(', ')})`).join('; ')}. Score this one on the same scale; better or worse only for a reason you can point to.` : 'This is the first rated reel: anchor on the rubric, not on optimism.',
  'BLOCKERS (separate from the scores): list any of these you can point to: an unsupported central claim (check projects/' + reel + '/evidence.json when it exists), a misleading photo label, contradictory key figures (screen vs voice), a twist that does not exist or is misrepresented, the central explanation the hook promised never delivered. Any blocker caps the overall at 5.9 ("fix first").',
  'For every fix also give its severity (high / medium / low) and its OWNER, the stage where the root cause lives: research (the evidence is missing), spine (the story structure / reveal / order), script (the wording of lines), visual (a scene), audio (voice, music, SFX), render (technical). A weak middle or a predictable reveal is owned by spine or research, never by visual.',
  'Do not edit any file. When done, reply with ONLY this JSON (integers 1–10; notes ≤ 25 words each; fixes most impactful first, each pointing at a scene id or timestamp and a concrete change the builder can make):',
  '{"scores":{"hook":0,"story":0,"visuals":0,"pacing":0,"clarity":0,"polish":0},"notes":{"hook":"","story":"","visuals":"","pacing":"","clarity":"","polish":""},"best":["what genuinely works (max 2)"],"fixes":[{"where":"S03 / 0:12","problem":"","fix":"","severity":"high","owner":"spine"}],"blockers":[{"kind":"unsupported-claim|misleading-photo|contradictory-figure|fake-twist|missing-explanation","where":"S05","problem":""}],"oneLine":"one blunt sentence a creator would say about this reel"' + (prev ? ',"changes":{"better":["what improved vs the previous version, with where"],"worse":["what got worse, with where"]}' : '') + '}',
].filter(Boolean).join('\n');

const runCritic = () =>
  new Promise((resolve) => {
    const a = ['-p', '--output-format', 'json', '--allowedTools', 'Read,Glob,Grep', '--disallowedTools', 'Write,Edit,MultiEdit,Bash,WebSearch,WebFetch', '--max-turns', '30', ...(cfg.model ? ['--model', cfg.model] : [])];
    const child = spawn(CLI, a, {cwd: ROOT, env: process.env, stdio: ['pipe', 'pipe', 'pipe']}); // prompt on stdin (32k arg limit)
    child.stdin.on('error', () => {});
    child.stdin.end(prompt);
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => (stdout += d));
    child.stderr.on('data', (d) => (stderr += d));
    const timer = setTimeout(() => child.kill(), cfg.maxMinutes * 60000);
    child.on('error', (e) => {
      clearTimeout(timer);
      resolve({error: `could not start Claude Code (${e.message})`});
    });
    child.on('close', () => {
      clearTimeout(timer);
      try {
        resolve({res: JSON.parse(stdout)});
      } catch {
        resolve({error: `no result from Claude (${(stderr || stdout).trim().slice(-200)})`});
      }
    });
  });

if (job) patchJob(jobId, (cur) => ({ratingState: {version, status: 'rating', at: new Date().toISOString()}}));
const {res, error} = await runCritic();
const text = String(res?.result ?? '');
let r = null;
try {
  r = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
} catch {
  /* handled below */
}
const VERDICT = {post: 'Post it', 'fix first': 'Fix first', "don't post": "Don't post"};
const AUTO = args.includes('--auto'); // run by the worker after a render: apply the quality bar and do the Telegram hand-off
const telegramOn = !args.includes('--no-telegram');

// Final hand-off: the best-rated version goes to Telegram (video + rating). Never fails the script.
const handOff = async (best, reason) => {
  if (!telegramOn || !job) return;
  try {
    const {sendReel, sendText} = await import('./telegram.mjs');
    const files = vids.filter((f) => f.startsWith(`v${best.version}-`)).map((f) => path.join(rdir, f));
    const sent = await sendReel(job, files, best.version);
    if (sent.some((s) => s.messageId)) patchJob(jobId, (cur) => ({telegram: [...(cur.telegram ?? []), {version: best.version, at: new Date().toISOString(), sent}]}));
    if (best.overall != null) {
      const icon = best.verdict === 'post' ? '🟢' : best.verdict === 'fix first' ? '🟡' : '🔴';
      await sendText([
        `${icon} Rating · ${meta.title}`,
        `v${best.version} · ${best.overall}/10 · ${VERDICT[best.verdict]}${reason ? ` · ${reason}` : ''}`,
        Object.keys(WEIGHTS).map((k) => `${LABEL[k]} ${best.scores[k]}`).join(' · '),
        '', `“${best.oneLine}”`,
        ...(best.fixes?.length ? ['', 'Top fixes:', ...best.fixes.map((f, i) => `${i + 1}. ${f.where}: ${f.problem} → ${f.fix}`)] : []),
      ].join('\n'));
    }
  } catch (e) {
    console.log(`telegram: failed (${String(e?.message ?? e).slice(0, 200)})`);
  }
};

const ok = r && r.scores && Object.keys(WEIGHTS).every((k) => Number.isFinite(Number(r.scores[k])));
if (!ok) {
  if (job) patchJob(jobId, {ratingState: {version, status: 'failed', at: new Date().toISOString(), error: error ?? 'critic reply was not valid JSON'}});
  // The reel still reaches you, unrated.
  if (AUTO) await handOff({version}, 'not rated');
  fail(error ?? `critic reply was not valid JSON: ${text.slice(0, 200)}`);
}

// 5. Overall computed here (not by the critic): weighted, capped at hook + 2.
const scores = Object.fromEntries(Object.keys(WEIGHTS).map((k) => [k, Math.max(1, Math.min(10, Math.round(Number(r.scores[k]))))]));
const weighted = Object.entries(WEIGHTS).reduce((a, [k, w]) => a + scores[k] * w, 0);
const blockers = (Array.isArray(r.blockers) ? r.blockers : []).filter((b) => b && b.problem).slice(0, 5);
const overall = Math.round(Math.min(weighted, scores.hook + 2, blockers.length ? 5.9 : 10) * 10) / 10;
const verdict = overall >= 7.5 && Math.min(...Object.values(scores)) >= 6 ? 'post' : overall >= 6 ? 'fix first' : "don't post";
const entry = {
  version, at: new Date().toISOString(), file: rel(file), overall, verdict, scores,
  notes: r.notes ?? {}, best: (r.best ?? []).slice(0, 2), fixes: (r.fixes ?? []).slice(0, 3), oneLine: r.oneLine ?? '', blockers,
  weights: WEIGHTS === NEW_WEIGHTS ? 'story-weighted' : 'classic',
  // Three separate ratings (Sprint 4): is the subject worth it (research), how good is the script, how good is the reel.
  stages: stagesOf(),
  changes: r.changes ?? undefined, comparedTo: prev?.version,
  costUsd: res?.total_cost_usd ?? null, frames: rel(path.join(out, 'frames.jpg')),
};
const all = fs.existsSync(rfile) ? JSON.parse(fs.readFileSync(rfile, 'utf8')) : {versions: []};
all.versions = [...all.versions.filter((v) => v.version !== version), entry].sort((a, b) => a.version - b.version);
fs.writeFileSync(rfile, JSON.stringify(all, null, 2) + '\n');

const md = [
  '', `## Rating v${version} · ${overall}/10 · ${VERDICT[verdict]} (${entry.at.slice(0, 10)})${prev ? ` · vs v${prev.version} ${prev.overall}` : ''}`, '',
  `> ${entry.oneLine}`, '',
  ...Object.keys(WEIGHTS).map((k) => `- **${LABEL[k]} ${scores[k]}/10**: ${entry.notes[k] ?? ''}`),
  ...(entry.best.length ? ['', `Works: ${entry.best.join(' · ')}`] : []),
  ...(entry.changes ? ['', `Better than v${prev.version}: ${(entry.changes.better ?? []).join(' · ') || '—'}`, `Worse than v${prev.version}: ${(entry.changes.worse ?? []).join(' · ') || '—'}`] : []),
  '', 'Top fixes:', ...entry.fixes.map((f, i) => `${i + 1}. **${f.where}**: ${f.problem} → ${f.fix}`), '',
].join('\n');
fs.appendFileSync(path.join(dir, 'notes.md'), md);

if (job) {
  patchJob(jobId, (cur) => ({
    rating: [...(cur.rating ?? []).filter((x) => x.version !== version), {version, at: entry.at, overall, verdict, scores, oneLine: entry.oneLine, fixes: entry.fixes, changes: entry.changes}],
    ratingState: {version, status: 'done', at: entry.at},
  }));
}
console.log(`rating v${version}: ${overall}/10 · ${verdict} · ${Object.entries(scores).map(([k, v]) => `${k} ${v}`).join(' · ')}${prev ? ` (v${prev.version} was ${prev.overall})` : ''}${entry.costUsd != null ? ` · ~$${entry.costUsd.toFixed(2)}` : ''}`);

// 6. Quality bar (worker runs only): below the bar → the critic's fixes go back to the builder as a revision, up to
// maxRounds in a row; then (or once it passes) the best-rated version goes to Telegram. Rounds reset when you ask for a change.
// Cancelled in the app after this rating started: no further auto-fix round and nothing sent.
const cancelledNow = (() => {
  try {
    const at = jobId && readJob(jobId).cancelAt;
    return Boolean(at && Date.parse(at) >= Date.now() - process.uptime() * 1000);
  } catch {
    return false;
  }
})();
if (AUTO && job && cancelledNow) console.log('quality bar: skipped (cancelled from the app)');
else if (AUTO && job) {
  const cur = readJob(jobId);
  const revs = cur.revisions ?? [];
  let rounds = 0;
  for (let i = revs.length - 1; i >= 0 && revs[i].auto; i--) rounds++;
  const userPending = revs.some((x) => x.status === 'pending');
  const lastAuto = rounds > 0 ? revs[revs.length - 1] : null;
  // An auto round that didn't beat the version it started from (by more than the critic's noise) ends the loop.
  const stalled = lastAuto?.fromScore != null && overall <= lastAuto.fromScore + 0.3;
  const bar = Number(cfg.bar ?? 7.5);
  const maxRounds = Number(cfg.maxRounds ?? 2);
  if (!userPending && overall < bar && rounds < maxRounds && !stalled && entry.fixes.length) {
    const note = [
      `Auto-fix ${rounds + 1}/${maxRounds} (critic: v${version} ${overall}/10, bar ${bar}). Apply these fixes, change nothing else, and don't make the reel longer. Fix each at its OWNER (research / spine / script → change the story or the lines, never paper over it with visuals or a bigger number; visual / audio / render → the scene or sound), and log each in notes.md as defect → root cause → fix → what changed:`,
      ...entry.blockers.map((b) => `BLOCKER ${b.where}: ${b.kind}: ${b.problem}`),
      ...entry.fixes.map((f, i) => `${i + 1}. [${f.owner ?? 'visual'}${f.severity ? `, ${f.severity}` : ''}] ${f.where}: ${f.problem} → ${f.fix}`),
    ].join('\n');
    patchJob(jobId, (c) => ({
      revisions: [...(c.revisions ?? []), {note, at: new Date().toISOString(), status: 'pending', auto: true, fromVersion: version, fromScore: overall}],
      status: 'inbox',
      stage: `Improving: v${version} scored ${overall}, aiming for ${bar} (round ${rounds + 1} of ${maxRounds})`,
      progress: 0,
    }));
    console.log(`quality bar: ${overall} < ${bar} → auto-fix round ${rounds + 1}/${maxRounds} queued`);
  } else {
    // Best version since the last request of yours (or the whole reel): highest score, newest on a tie.
    const firstOfCycle = (() => {
      const lastUser = [...revs].reverse().find((x) => !x.auto);
      if (!lastUser) return 1;
      return revs.indexOf(lastUser) + 2; // revision i makes version i + 2
    })();
    const rated = all.versions.filter((v) => v.version >= firstOfCycle && vids.some((f) => f.startsWith(`v${v.version}-`)));
    const best = [...rated].sort((a, b) => b.overall - a.overall || b.version - a.version)[0] ?? entry;
    const why = overall >= bar ? `passed the ${bar} bar` : stalled ? 'auto-fix stopped improving' : rounds >= maxRounds ? `best after ${rounds} auto-fix round${rounds > 1 ? 's' : ''}` : userPending ? 'your change is next' : '';
    if (best.version !== version) patchJob(jobId, {stage: `Ready · v${best.version} is the best (${best.overall}/10)`});
    console.log(`quality bar: done · sending v${best.version} (${best.overall}) · ${why}`);
    if (!userPending) await handOff(best, why);
    // The engine learns: fold this run's fixes into "Rules learned from ratings" (brand/style-notes.md) for the next builds.
    if (cfg.learn !== false) {
      const l = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'learn-rules.mjs')], {cwd: ROOT, encoding: 'utf8', timeout: 9 * 60000});
      console.log(String(l.stdout ?? '').split(/\r?\n/).filter((x) => x.startsWith('learn-rules:')).join(' · ') || 'learn-rules: no output');
    }
  }
} else if (telegramOn && !AUTO) {
  // Manual run: just the rating note.
  try {
    const {sendText} = await import('./telegram.mjs');
    const icon = verdict === 'post' ? '🟢' : verdict === 'fix first' ? '🟡' : '🔴';
    const sent = await sendText([
      `${icon} Rating · ${meta.title}`,
      `v${version} · ${overall}/10 · ${VERDICT[verdict]}`,
      Object.keys(WEIGHTS).map((k) => `${LABEL[k]} ${scores[k]}`).join(' · '),
      '', `“${entry.oneLine}”`,
      ...(entry.fixes.length ? ['', 'Top fixes:', ...entry.fixes.map((f, i) => `${i + 1}. ${f.where}: ${f.problem} → ${f.fix}`)] : []),
    ].join('\n'));
    if (sent?.skipped) console.log(`telegram: skipped (${sent.skipped})`);
  } catch (e) {
    console.log(`telegram: failed (${String(e?.message ?? e).slice(0, 200)})`);
  }
}
