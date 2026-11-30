// Storyboard review BEFORE the render: stills straight from the composition (a hook strip at 0.1 / 1 / 2 s and one frame
// every 3 s, with captions, as a viewer sees them) go to a critic using the same rubric as the video critic
// (brand/rating-rubric.md). It predicts the six scores + top fixes, so the builder fixes them before the worker spends
// a render and a rating, and the auto-fix rounds start higher. ~1–2 min.
//   node scripts/storyboard-review.mjs <reel>
// Writes projects/<reel>/storyboard/review/{hook.jpg,frames.jpg} and projects/<reel>/storyboard-review.json.
// Passes when the predicted overall is ≥ 7.5 with no dimension under 6 (the same bar as the quality loop).
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {renderStill, selectComposition} from '@remotion/renderer';
import {getBundle} from './bundle-cache.mjs';
import {ROOT, claudeCli} from './script-critic.mjs';

const reel = process.argv.slice(2).find((a) => !a.startsWith('--'));
const fail = (m) => {
  console.log(`FAILED: ${m}`);
  process.exit(1);
};
if (!reel) fail('usage: node scripts/storyboard-review.mjs <reel>');
const dir = path.join(ROOT, 'projects', reel);
const meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
const WEIGHTS = {hook: 0.25, story: 0.25, visuals: 0.2, pacing: 0.15, clarity: 0.1, polish: 0.05};
let bar = 7.5;
try {
  bar = JSON.parse(fs.readFileSync(path.join(ROOT, 'api', 'config.json'), 'utf8')).rating?.bar ?? 7.5;
} catch {}

// 1. Frames from the composition (captions on, scene ids off).
const t0 = Date.now();
const serveUrl = await getBundle();
const inputProps = {theme: meta.theme, showSceneIds: false};
const composition = await selectComposition({serveUrl, id: meta.compId, inputProps});
const fps = composition.fps;
const total = composition.durationInFrames;
const out = path.join(dir, 'storyboard', 'review');
fs.rmSync(out, {recursive: true, force: true});
fs.mkdirSync(out, {recursive: true});
const hookT = [0.1, 1, 2];
const times = [];
for (let t = 1.5; t < total / fps - 0.3; t += 3) times.push(t);
times.push(Math.max(0, total / fps - 0.5));
const grab = async (t, name) => {
  await renderStill({serveUrl, composition, inputProps, frame: Math.min(total - 1, Math.round(t * fps)), scale: 1 / 3, output: path.join(out, name)});
  return name;
};
const hookFiles = [];
for (const [i, t] of hookT.entries()) hookFiles.push(await grab(t, `h${i}.png`));
const frameFiles = [];
for (const [i, t] of times.entries()) frameFiles.push(await grab(t, `f${String(i).padStart(3, '0')}.png`));
const sharp = (await import('sharp')).default;
const label = (txt, w) => Buffer.from(`<svg width="${w}" height="34"><rect width="${w}" height="34" fill="#000" fill-opacity="0.7"/><text x="10" y="24" font-family="Arial" font-size="20" font-weight="700" fill="#fff">${txt}</text></svg>`);
const sheet = async (files, labels, W, H, cols, name) => {
  const G = 6;
  const tiles = [];
  for (const [i, f] of files.entries()) {
    const left = G + (i % cols) * (W + G);
    const top = G + Math.floor(i / cols) * (H + G);
    tiles.push({input: await sharp(path.join(out, f)).resize(W, H).toBuffer(), left, top}, {input: label(labels[i], W), left, top});
  }
  await sharp({create: {width: G + cols * (W + G), height: G + Math.ceil(files.length / cols) * (H + G), channels: 3, background: '#202020'}}).composite(tiles).jpeg({quality: 84}).toFile(path.join(out, name));
};
const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}${t < 3 ? `.${Math.round((t % 1) * 10)}` : ''}`;
await sheet(hookFiles, hookT.map(fmt), 360, 640, 3, 'hook.jpg');
await sheet(frameFiles, times.map(fmt), 216, 384, 6, 'frames.jpg');
for (const f of [...hookFiles, ...frameFiles]) fs.rmSync(path.join(out, f));
console.log(`storyboard: ${frameFiles.length} frames + hook strip in ${((Date.now() - t0) / 1000).toFixed(0)}s → projects/${reel}/storyboard/review/`);

// 2. The critic (same rubric as the video critic; it cannot hear the audio either way).
const rel = (p) => path.relative(ROOT, p).replace(/\\/g, '/');
const has = (f) => fs.existsSync(path.join(dir, f));
// What each photo really shows (its Wikimedia title + the library's description), so a label can be checked against it:
// reel-026 labelled a Los Angeles 7-Eleven "the first Mumbai store" and the video critic caught it only after the render.
const photoFacts = (() => {
  const src = ['Reel.tsx', 'Overlays.tsx'].filter(has).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
  const files = [...new Set([...src.matchAll(/photos\/([\w.-]+\.(?:jpe?g|png|webp))/gi)].map((m) => m[1]))];
  let index = '';
  try {
    index = fs.readFileSync(path.join(ROOT, 'assets', 'photos', 'INDEX.md'), 'utf8');
  } catch {}
  return files.map((f) => {
    let title = '';
    try {
      title = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'photos', f.replace(/\.\w+$/, '.json')), 'utf8')).title ?? '';
    } catch {}
    const row = index.split('\n').find((l) => l.includes(`photos/${f}`));
    const shows = row ? row.split('|')[2]?.trim() : '';
    return `  photos/${f}: ${[shows && `shows ${shows}`, title && `source title "${title}"`].filter(Boolean).join(' · ') || 'no description on file'}`;
  });
})();
const prompt = [
  `You are the strict, honest reel critic. This time you see the STORYBOARD of "${meta.title}" (projects/${reel}, ${(total / fps).toFixed(0)} s, look ${meta.theme}) before it is rendered: frames straight from the edit, with captions, exactly what the final video will show at those moments (motion between frames is not visible). Predict the scores the finished reel will get, so the builder can fix the problems before the render.`,
  'Read first: brand/rating-rubric.md (scoring rules and anchors; follow them exactly).',
  `Then look at ${rel(path.join(out, 'hook.jpg'))} (0.1 s, 1 s, 2 s) and ${rel(path.join(out, 'frames.jpg'))} (one frame every 3 s, timestamps on each).`,
  `Context: ${['story.md', 'lines.json', 'script-review.json'].filter(has).map((f) => `projects/${reel}/${f}`).join(', ')} (lines.json: every spoken line per scene and what each graphic "shows").`,
  'Be as strict as the video critic: most reels land 5–7; if unsure take the lower score. Fixes must name the scene id or timestamp and a concrete change the builder can make in Reel.tsx / lines.json now (a different template or layout, a real photo or headline instead of a drawn prop, a split of a long hold, a sharper line).',
  photoFacts.length ? `Photos used and what they really show:\n${photoFacts.join('\n')}` : '',
  'VISUAL STORY (Sprint 3): (1) Cover the captions in your mind and read only the frames in order: would a viewer still get the broad sequence of the story (what happened, the turn, the reveal)? Answer in "visualsOnly" ("yes" / "partly: …" / "no: …"). (2) Each key visual must appear while its claim is spoken: a correct graphic shown during the wrong line is a problem. (3) Charts and numbers carry their unit, period and comparison base (₹ crore, FY26, vs last year). Put problems from (2) and (3) in fixes, and in integrity when the picture would mislead.',
  'INTEGRITY (separate from the scores; these block the render): list every case where (a) a photo is labelled or captioned as something it does not show (a different city, store, plant, product or person than its description/title says; "representative photo" wording is fine), (b) a number or count on screen contradicts the spoken line of that scene in lines.json, (c) a number the voice stresses is never shown on screen, (d) a visual shown during a line it contradicts or misrepresents (e.g. a chart of the wrong period, a photo of a different company while the voice names this one), (e) a chart or number without the unit or period needed to read it correctly. Only real problems; empty list if none.',
  'Do not edit any file. Reply with ONLY this JSON (integers 1–10; notes ≤ 25 words each; fixes most impactful first, max 4):',
  '{"scores":{"hook":0,"story":0,"visuals":0,"pacing":0,"clarity":0,"polish":0},"notes":{"hook":"","story":"","visuals":"","pacing":"","clarity":"","polish":""},"fixes":[{"where":"S03 / 0:12","problem":"","fix":""}],"integrity":[{"where":"S03","problem":"","fix":""}],"visualsOnly":"yes","oneLine":""}',
].join('\n');
const {cli, model} = claudeCli();
const res = await new Promise((resolve) => {
  const child = spawn(cli, ['-p', '--output-format', 'json', '--allowedTools', 'Read,Glob,Grep', '--disallowedTools', 'Write,Edit,MultiEdit,Bash,WebSearch,WebFetch', '--max-turns', '20', ...(model ? ['--model', model] : [])], {cwd: ROOT, env: process.env, stdio: ['pipe', 'pipe', 'pipe']});
  child.stdin.on('error', () => {});
  child.stdin.end(prompt); // prompt on stdin (32k arg limit)
  let so = '';
  let se = '';
  child.stdout.on('data', (d) => (so += d));
  child.stderr.on('data', (d) => (se += d));
  const timer = setTimeout(() => child.kill(), 10 * 60000);
  child.on('error', (e) => resolve({error: e.message}));
  child.on('close', () => {
    clearTimeout(timer);
    try {
      const r = JSON.parse(so);
      const text = String(r.result ?? '');
      resolve({j: JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)), cost: r.total_cost_usd});
    } catch {
      resolve({error: (se || so).trim().slice(-200) || 'reply was not JSON'});
    }
  });
});
const s = res.j?.scores;
if (!s || !Object.keys(WEIGHTS).every((k) => Number.isFinite(Number(s[k])))) fail(`no storyboard review (${res.error ?? 'bad reply'}); re-run once, then carry on and note it in notes.md`);
const weighted = Object.entries(WEIGHTS).reduce((a, [k, w]) => a + w * s[k], 0);
const overall = +Math.min(weighted, s.hook + 2).toFixed(1);
const pass = overall >= bar && Object.keys(WEIGHTS).every((k) => s[k] >= 6);
fs.writeFileSync(path.join(dir, 'storyboard-review.json'), JSON.stringify({at: new Date().toISOString(), bundle: path.basename(serveUrl), overall, verdict: pass ? 'pass' : 'fix', ...res.j, costUsd: res.cost}, null, 2) + '\n');
console.log(`storyboard review: predicted ${overall}/10 (${pass ? 'PASS' : `below ${bar}`}) · ${Object.keys(WEIGHTS).map((k) => `${k} ${s[k]}`).join(' · ')}`);
if (res.j.oneLine) console.log(`  ${res.j.oneLine}`);
for (const f of res.j.fixes ?? []) console.log(`  - ${f.where}: ${f.problem} → ${f.fix}`);
for (const f of res.j.integrity ?? []) console.log(`  ! INTEGRITY ${f.where}: ${f.problem} → ${f.fix}`);
if (res.j.visualsOnly) console.log(`  visuals-only test: ${res.j.visualsOnly}`);
if ((res.j.integrity ?? []).length) console.log('integrity problems block --finish: fix them, re-run reel:build, then run this review again');
console.log(pass ? 'next: --finish' : 'next: apply these fixes once, re-run reel:build, then --finish (no second storyboard review needed)');
