// One command to check a reel end to end, with short logs (built so Claude spends few turns and tokens).
//   npm run reel:build -- <reel> [--job <jobId>] [--theme=<t>] [--no-voice] [--no-stills] [--render] [--finish]
// Steps: voiceover (cached per line) → type-check → timing report → one still per scene → contact sheet → auto-check (QA).
// Writes projects/<reel>/storyboard/check/sheet.jpg (all scenes on one image) + scene stills.
// --job updates that job's stage as it goes; add --finish to mark it built (project/compId/theme) for the worker. --render also renders renders/vN-<theme>.mp4 (same settings as the worker).
// Exit code 1 on any failure, with the reason on the last line.
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {getBundle} from './bundle-cache.mjs';
import {ROOT, patchJob, readJob} from './job-store.mjs';
import {checkStory, verifyShows} from './story-check.mjs';

const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const opt = (n) => {
  const i = args.findIndex((a) => a === `--${n}` || a.startsWith(`--${n}=`));
  if (i < 0) return undefined;
  return args[i].includes('=') ? args[i].split('=').slice(1).join('=') : args[i + 1];
};
const reel = args.find((a, i) => !a.startsWith('--') && !(args[i - 1] ?? '').match(/^--(job|theme|qa-ok)$/));
const t0 = Date.now();
const secs = () => `${((Date.now() - t0) / 1000).toFixed(0)}s`;
const say = (m) => console.log(`[${secs()}] ${m}`);
const fail = (m) => {
  console.log(`FAILED: ${m}`);
  process.exit(1);
};
if (!reel) fail('usage: npm run reel:build -- <reel> [--job <id>] [--theme=<t>] [--render]');

const dir = path.join(ROOT, 'projects', reel);
const metaFile = path.join(dir, 'meta.json');
if (!fs.existsSync(metaFile)) fail(`projects/${reel}/meta.json not found`);
const meta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
const compId = meta.compId;
if (!compId) fail('meta.json has no compId');
const jobId = opt('job');
const job = jobId ? readJob(jobId) : null;
const theme = opt('theme') ?? meta.theme;
const stage = (s) => jobId && patchJob(jobId, {stage: s});

// 1. Voice (only changed lines are re-voiced).
const linesFile = path.join(dir, 'lines.json');
if (fs.existsSync(linesFile) && !flag('no-voice')) {
  stage('Recording the voice…');
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts/voiceover.mjs'), reel], {cwd: ROOT, encoding: 'utf8'});
  if (r.status !== 0) fail(`voiceover: ${(r.stderr || r.stdout).trim().split('\n').slice(-3).join(' | ')}`);
  say(r.stdout.trim().split('\n').at(-1));
}

// 1b. Listen to the voice (scripts/voice-check.mjs): Whisper transcribes each line and the words are compared with the
// script, so mispronounced names ("Jio-bp" heard as "GOBP") and garbled lines are caught before anyone hears them.
let voiceCheck = null;
if (fs.existsSync(linesFile) && !flag('no-voice') && !flag('no-voice-check')) {
  stage('Listening to the voice…');
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts/voice-check.mjs'), reel, '--json'], {cwd: ROOT, encoding: 'utf8', timeout: 10 * 60000});
  try {
    voiceCheck = JSON.parse(r.stdout.trim().split('\n').filter((l) => l.startsWith('{')).at(-1));
    const bad = voiceCheck.results.filter((x) => x.flag);
    say(`voice check: ${voiceCheck.hindi ? 'Hindi voice, transcripts only' : bad.length ? `${bad.length} line(s) don't sound like the script` : 'every line sounds like the script'}`);
  } catch {
    say(`voice check skipped (${String(r.stderr || r.stdout || 'no output').trim().split('\n').at(-1).slice(0, 160)})`);
  }
}

// 2. Type-check (errors only, capped).
stage('Checking code…');
{
  const r = spawnSync(process.execPath, [path.join(ROOT, 'node_modules/typescript/bin/tsc'), '--noEmit', '-p', '.'], {cwd: ROOT, encoding: 'utf8'});
  if (r.status !== 0) {
    const errs = r.stdout.trim().split('\n').filter((l) => /error TS/.test(l));
    const mine = errs.filter((l) => l.includes(`projects/${reel}/`) || l.includes(`projects\\${reel}\\`));
    console.log((mine.length ? mine : errs).slice(0, 15).join('\n'));
    fail(`type errors: ${errs.length} (${mine.length} in ${reel})`);
  }
  say('types: ok');
}

// 3. Timing from the real composition.
stage('Checking frames…');
let serveUrl = await getBundle({log: say});
const index = (await selectComposition({serveUrl, id: 'SceneIndex', inputProps: {}})).props?.index?.[compId] ?? undefined;
if (!index) fail(`${compId} is not registered in src/reels.ts`);
const fps = 30;
const total = index.frames / fps;
const scenes = index.scenes;
const longest = [...scenes].sort((a, b) => b.dur - a.dur)[0];
const slow = scenes.filter((s) => s.dur / fps > 6).map((s) => `${s.id} ${(s.dur / fps).toFixed(1)}s`);
const onCam = scenes.filter((s) => s.kind !== 'V').reduce((a, s) => a + s.dur, 0) / index.frames;
const target = Number(job?.options?.length) || 0;
say(`timing: ${total.toFixed(1)}s · ${scenes.length} scenes · avg ${(total / scenes.length).toFixed(1)}s · longest ${longest.id} ${(longest.dur / fps).toFixed(1)}s · on-camera/split ${(onCam * 100).toFixed(0)}%`);
// Face "You on camera (record later)": write the shot list of on-camera lines to record (face-shots.md).
const faceMode = meta.face ?? job?.options?.face ?? 'none';
const camScenes = scenes.filter((s) => s.kind !== 'V');
if (faceMode === 'me' || camScenes.length) {
  const ln = fs.existsSync(linesFile) ? JSON.parse(fs.readFileSync(linesFile, 'utf8')).lines ?? {} : {};
  const t = (f) => `${Math.floor(f / fps / 60)}:${String(Math.floor((f / fps) % 60)).padStart(2, '0')}`;
  const shots = camScenes.map((s) => `| ${s.id} | ${t(s.from)} | ${(s.dur / fps).toFixed(1)} s | ${s.kind === 'A' ? 'full face' : 'split (face + graphic)'} | ${String(ln[s.id]?.say ?? ln[s.id]?.line ?? s.line ?? '').replace(/[*|]/g, '')} | ${String(ln[s.id]?.line ?? s.line ?? '').replace(/[*|]/g, '')} |`);
  const pips = scenes.filter((s) => s.pip).map((s) => s.id);
  fs.writeFileSync(path.join(dir, 'face-shots.md'), [
    `# ${reel} · face shots to record`, '',
    `On camera: ${(onCam * 100).toFixed(0)}% of ${total.toFixed(1)} s (${camScenes.length} shots${pips.length ? `, plus a corner bubble on ${pips.join(', ')}` : ''}). These scenes show a placeholder silhouette until you record them.`,
    '', 'How to record: phone upright (9:16), eyes on the lens, face in the upper-middle (captions sit in the bottom fifth), say each line in one take with a beat of silence before and after. Save each clip as `raw/face/<scene>.mp4` (e.g. `raw/face/S02.mp4`) in this project folder.',
    '', '| Scene | At | Length | Shot | Say this | Caption |', '|---|---|---|---|---|---|', ...shots, '',
  ].join('\n'));
  say(`face shots: ${camScenes.length} to record → projects/${reel}/face-shots.md`);
}
if (target) say(`length target ${target}s: ${Math.abs(total - target) <= target * 0.1 ? 'ok' : `OFF by ${(total - target).toFixed(1)}s (allowed ±${(target * 0.1).toFixed(0)}s)`}`);

// 3a. Unchanged since the last full check? Reuse it: fix rounds re-ran the same ~2.5 min of checks right before
// --finish. Key = bundle version (code, reels incl. lines.json / fit.json, assets incl. voice) + story.md + theme +
// check level. --recheck forces a full run.
const qaFile = path.join(dir, 'storyboard', 'check', 'qa.json');
const checkKeyOf = () => crypto.createHash('sha1').update([path.basename(serveUrl), theme, meta.checks ?? 1,
  fs.existsSync(path.join(dir, 'story.md')) ? fs.readFileSync(path.join(dir, 'story.md'), 'utf8') : ''].join('|')).digest('hex').slice(0, 16);
const prevQa = (() => {
  try {
    return JSON.parse(fs.readFileSync(qaFile, 'utf8'));
  } catch {
    return null;
  }
})();
const startKey = checkKeyOf();
// A full check may rewrite fit.json (a new bundle), so the next run starts from the bundle the check ended on: either key matches.
const reuse = !flag('recheck') && !flag('no-qa') && Boolean(prevQa?.key) && [prevQa.key, prevQa.startKey].includes(startKey) && fs.existsSync(path.join(dir, 'storyboard', 'check', 'sheet.jpg'));
if (reuse) say(`checks: nothing changed since the last full check (${prevQa.at?.slice(11, 16) ?? '?'} UTC), reusing its result (--recheck forces a new one)`);

// 3b. Auto-fit (reels whose Reel.tsx passes fit.json to buildReel): measure each graphic scene's content without the fit
// at 35% / 70% / end, then scale (1–1.3×) and centre it between the top safe zone and the captions / source line.
// Written to projects/<reel>/fit.json; the bundle rebuilds only when it changed.
{
  const reelSrc = fs.readFileSync(path.join(dir, 'Reel.tsx'), 'utf8');
  if (!reuse && /from '\.\/fit\.json'/.test(reelSrc) && !flag('no-fit')) {
    stage('Fitting scenes to the frame…');
    const P = {compId, theme, mode: 'fit'};
    const fitProbe = await selectComposition({serveUrl, id: 'QAProbe', inputProps: P});
    const TOP = 236; // SAFE.top + a little air
    const CAP = 1330 - 28; // CAPTION_TOP minus air
    const SIDE = 72;
    const fit = {};
    for (const s of scenes) {
      if (s.kind !== 'V') continue;
      let box = null;
      let fineTop = null;
      for (const at of [0.35, 0.7, 1]) {
        const frame = Math.min(index.frames - 1, s.from + Math.min(s.dur - 3, Math.floor(s.dur * at)));
        await renderStill({serveUrl, composition: fitProbe, frame, inputProps: P, scale: 0.1, output: path.join(ROOT, '.cache', 'qa-probe.png'),
          onBrowserLog: (l) => {
            if (!l.text.startsWith('QA:')) return;
            const r = JSON.parse(l.text.slice(3));
            if (r.box) box = box ? [Math.min(box[0], r.box[0]), Math.min(box[1], r.box[1]), Math.max(box[2], r.box[2]), Math.max(box[3], r.box[3])] : r.box;
            if (r.fineTop != null) fineTop = Math.min(fineTop ?? 1e9, r.fineTop);
          }});
      }
      if (!box) continue;
      const [x1, y1, x2, y2] = box;
      const bottom = fineTop != null && fineTop > y1 + 100 ? Math.min(CAP, fineTop - 28) : CAP;
      const w = x2 - x1;
      const h = y2 - y1;
      const sc = Math.max(1, Math.min(1.3, (bottom - TOP) / h, (1080 - 2 * SIDE) / w));
      const cx = (x1 + x2) / 2;
      const cy = (y1 + y2) / 2;
      let tx = cx - sc * cx; // keep the horizontal centre
      let ty = (TOP + bottom) / 2 - sc * cy; // centre vertically in the band
      // Keep the fitted box inside the band and side margins, but never shove content that is already wider/taller
      // than the band sideways (that clips it): then it keeps its own centre.
      if (sc * w <= 1080 - 2 * SIDE) tx = Math.max(SIDE - sc * x1, Math.min(tx, 1080 - SIDE - sc * x2));
      else tx = cx - sc * cx;
      if (sc * h <= bottom - TOP) ty = Math.max(TOP - sc * y1, Math.min(ty, bottom - sc * y2));
      else ty = 0;
      if (sc - 1 < 0.04 && Math.abs(ty) < 40) continue;
      fit[s.id] = {s: +sc.toFixed(3), tx: Math.round(tx), ty: Math.round(ty)};
    }
    const file = path.join(dir, 'fit.json');
    const next = JSON.stringify(fit, null, 2) + '\n';
    const prev = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
    const n = Object.keys(fit).length;
    if (next !== prev) {
      fs.writeFileSync(file, next);
      serveUrl = await getBundle({log: say});
    }
    say(`fit: ${n} of ${scenes.filter((s) => s.kind === 'V').length} graphic scenes enlarged/centred${n ? ` (${Object.entries(fit).map(([id, f]) => `${id} ${f.s}×`).join(', ')})` : ''}`);
  }
}

// 4. One still per scene at 70% of its length (scene ids shown), then a single contact sheet.
if (!reuse && !flag('no-stills')) {
  const out = path.join(dir, 'storyboard', 'check');
  fs.rmSync(out, {recursive: true, force: true});
  fs.mkdirSync(out, {recursive: true});
  const inputProps = {theme, showSceneIds: true};
  const composition = await selectComposition({serveUrl, id: compId, inputProps});
  for (const [i, s] of scenes.entries()) {
    const frame = Math.min(index.frames - 1, s.from + Math.floor(s.dur * 0.7));
    await renderStill({serveUrl, composition, frame, inputProps, scale: 0.5, output: path.join(out, `s${String(i).padStart(3, '0')}-${s.id}.png`)});
  }
  // All scenes on one image, so a review is a single read instead of one per scene.
  const files = fs.readdirSync(out).filter((f) => f.endsWith('.png')).sort();
  const cols = Math.min(6, files.length);
  const rows = Math.ceil(files.length / cols);
  const W = 270, H = 480, G = 6;
  try {
    const sharp = (await import('sharp')).default;
    const tiles = await Promise.all(files.map(async (f, i) => ({
      input: await sharp(path.join(out, f)).resize(W, H).toBuffer(),
      left: G + (i % cols) * (W + G),
      top: G + Math.floor(i / cols) * (H + G),
    })));
    await sharp({create: {width: G + cols * (W + G), height: G + rows * (H + G), channels: 3, background: '#202020'}})
      .composite(tiles).jpeg({quality: 82}).toFile(path.join(out, 'sheet.jpg'));
  } catch (e) {
    say(`contact sheet skipped (${e.message.split(String.fromCharCode(10))[0]}); read the scene stills instead`);
  }
  say(`stills: ${scenes.length} → projects/${reel}/storyboard/check/sheet.jpg (single scenes: s###-<id>.png)`);
}

// 4b. Auto-check (QA). Errors block --finish until fixed (or --qa-ok "<why>" for a false alarm, logged in notes.md).
// Thresholds calibrated on reel-017/018 (pass) vs reel-019 (empty frames, static scenes).
const MIN_OPEN_COVERAGE = 0.15; // the hook frame (0.1 s in) must already show the hook visual, not an empty fade-in
// Newer reels (meta.checks >= 2, set by reel:new) get the hook / story-shape / "shows" checks as errors; older ones as warnings.
const strict = (meta.checks ?? 1) >= 2;
const linesData = fs.existsSync(linesFile) ? JSON.parse(fs.readFileSync(linesFile, 'utf8')).lines ?? {} : {};
const segs = scenes.map((s) => ({id: s.id, start: s.from / fps, secs: s.dur / fps, kind: s.kind, caption: linesData[s.id]?.line ?? '', say: linesData[s.id]?.say ?? '', shows: linesData[s.id]?.shows}));
const BLANK_ENTRY = 0.15; // below this a scene opens on a blank flash: an error in strict mode
const MIN_ENTRY = 0.5; // a scene's fill 0.15 s after its cut must be at least half its fill 70% in
// Deliberate evidence hold (Sprint 3, 2026-11-23): a proof or place scene marked `hold: true` in lines.json may stay
// still up to HOLD_MAX s and keep some negative space (a real headline or photo read in full beats motion for its own
// sake). At most MAX_HOLDS per reel, so holds stay a choice, not a way around the pacing check.
const HOLD_MAX = 6.5;
const MAX_HOLDS = 2;
const isHold = (id) => Boolean(linesData?.[id]?.hold) && /^(proof|place)\b/i.test(String(linesData?.[id]?.shows ?? ''));
const MIN_COVERAGE = 0.4; // graphic scenes below this share of the content band's height count as "mostly empty"
const MAX_EMPTY_SHARE = 0.35; // error when mostly-empty graphic scenes take more than this share of graphic time (019: 48%, 017/018: 18–23%)
const STATIC_STEP = 1.5; // seconds between pacing samples
const MOVE_PX = 24; // an item counts as moved when it shifts more than this (frame px) beyond the shared camera drift
const MAX_STATIC = 5; // seconds a graphic may sit without a visual change
const qa = {errors: [], warnings: []};
if (reuse) {
  qa.errors.push(...(prevQa.errors ?? []));
  qa.warnings.push(...(prevQa.warnings ?? []));
  if (!qa.errors.length && !qa.warnings.length) say('auto-check: all clear (reused)');
  else {
    say(`auto-check (reused): ${qa.errors.length} error(s), ${qa.warnings.length} warning(s)`);
    for (const e of qa.errors.slice(0, 20)) console.log(`  ERROR ${e}`);
    for (const w of qa.warnings.slice(0, 10)) console.log(`  warn  ${w}`);
  }
} else if (!flag('no-qa')) {
  stage('Auto-checking…');
  const src = fs.readFileSync(path.join(dir, 'Reel.tsx'), 'utf8');
  // Length within ±10% of the requested length.
  if (target && Math.abs(total - target) > target * 0.1) qa.errors.push(`length ${total.toFixed(1)}s is outside ${target}s ±10%`);
  // Length "auto": tight by default, ~60 s (45–65 s). Every critique of the long reels named padding or a stall.
  // Every reel over ~75 s scored 1–2 points lower; "auto" is a hard ~55 s budget now (45–62 s, error over 65 s).
  if (!target && total > 65) qa.errors.push(`length ${total.toFixed(1)}s: "auto" means ~55 s (45–62 s, max 65). Cut the weakest supporting facts and side trips, not the story beats`);
  else if (!target && total > 62) qa.warnings.push(`length ${total.toFixed(1)}s: aim for 45–62 s; trim a supporting fact`);
  else if (!target && total > 65) qa.warnings.push(`length ${total.toFixed(1)}s: aim for ~60 s; trim a supporting fact if one isn't pulling its weight`);
  // Face slots: with "You on camera (record later)" the reel needs real on-camera moments (placeholders until recorded).
  if (faceMode === 'me' && (onCam < 0.35 || onCam > 0.6)) qa.warnings.push(`on camera ${(onCam * 100).toFixed(0)}%: aim for 35–50% with face "You on camera" (A/S scenes at the question after the hook, the turns, the "for you" beat and the ending)`);
  // Layout variety: three presenter scenes (A full / S split) in a row read as one long talking stretch
  // (critic, reel-024: "S10–S13 are four presenter-bottom splits in a row"). Break the run with a full-frame graphic.
  {
    let run = [];
    const runs = [];
    for (const s of scenes) {
      if (s.kind === 'A' || s.kind === 'S') run.push(s.id);
      else {
        if (run.length >= 3) runs.push(run);
        run = [];
      }
    }
    if (run.length >= 3) runs.push(run);
    for (const r of runs) ((meta.checks ?? 1) >= 3 ? qa.errors : qa.warnings).push(`${r.join(', ')}: ${r.length} presenter scenes in a row (full or split); put a full-frame graphic between them (a number, a photo, a proof)`);
  }
  // Voice: lines Whisper heard differently from the script (mispronounced names, garbled or clipped words).
  for (const v of voiceCheck?.results?.filter((x) => x.flag) ?? [])
    (strict ? qa.errors : qa.warnings).push(`${v.id}: the voice doesn't say the line clearly. Heard "${v.heard}" for "${v.said}"${v.missed.length ? ` (${v.missed.join(', ')} not heard)` : ''}. Respell it in "say" the way it should sound (e.g. "Jio B P", "B P C L" → "BPCL") and re-run`);
  // Sources shown on screen.
  if (!/source/i.test(src)) qa.errors.push('no source shown on screen (add <Fine text="Source: …" /> or a card with source=)');
  // Photos (Sprint 3): every photo needs a reuse-friendly licence on file and its credit, not just "from Wikimedia".
  {
    const srcAll = [src, fs.existsSync(path.join(dir, 'Overlays.tsx')) ? fs.readFileSync(path.join(dir, 'Overlays.tsx'), 'utf8') : ''].join(String.fromCharCode(10));
    for (const f of new Set([...srcAll.matchAll(/photos\/([\w.-]+\.(?:jpe?g|png|webp))/gi)].map((m) => m[1]))) {
      let m = null;
      try {
        m = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'photos', f.replace(/\.\w+$/, '.json')), 'utf8'));
      } catch {}
      const lic = String(m?.licence ?? m?.license ?? '');
      if (!m) qa.warnings.push(`photo ${f}: no licence record (assets/photos/${f.replace(/\.\w+$/, '.json')}); fetch photos with scripts/photo-fetch.mjs`);
      else if (/\bNC\b|\bND\b|all rights reserved|fair use/i.test(lic) || !/CC0|CC BY|public domain|\bPD\b|own work|creator/i.test(lic)) qa.errors.push(`photo ${f}: licence "${lic || 'unknown'}" isn't free to reuse in a reel (need CC0 / CC BY / CC BY-SA / public domain)`);
    }
  }
  // Logos: every company named must be in the logo library (same lookup as templates/Logo.tsx).
  const reg = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'logos', 'registry.json'), 'utf8'));
  const logoId = (n) => n.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const findLogo = (n) => {
    const id = logoId(n);
    return reg[id] ?? reg[Object.keys(reg).find((k) => k.startsWith(id + '-') || id.startsWith(k + '-')) ?? ''];
  };
  const names = new Set([...src.matchAll(/<Logo\s+name=["']([^"']+)["']|\blogos?:?\s*=?\s*["']([^"']+)["']|\blogo:\s*["']([^"']+)["']/g)].map((m) => (m[1] ?? m[2] ?? m[3]).trim()).filter(Boolean));
  for (const n of names) {
    const e = findLogo(n);
    if (!e) qa.errors.push(`logo missing for "${n}" (run: node scripts/logo-fetch.mjs "${n}")`);
    else if (!e.file) qa.warnings.push(`logo for "${n}" shows as text (no logo file)`);
  }
  // Media files the reel points at must exist in assets/.
  for (const m of src.matchAll(/["'`]([\w\-./]+\.(?:png|jpe?g|webp|svg|gif|mp4|mov|webm|m4a|mp3|wav))["'`]/gi)) {
    const f = m[1].replace(/^\.?\//, '');
    if (!/^https?:/.test(f) && !fs.existsSync(path.join(ROOT, 'assets', f)) && !fs.existsSync(path.join(dir, f))) qa.errors.push(`file not found: ${f}`);
  }
  // Story spine + hook score + story shape + what each graphic shows (scripts/story-check.mjs; same check runs standalone).
  {
    const story = checkStory({dir, segs, strict});
    qa.errors.push(...story.errors);
    qa.warnings.push(...story.warnings);
    for (const i of story.info) say(i);
    qa.story = story.info;
  }
  // Script review (scripts/script-review.mjs) of the spoken lines, before scenes are built. New reels (meta.checks >= 3).
  if ((meta.checks ?? 1) >= 3) {
    let rv = null;
    try {
      rv = JSON.parse(fs.readFileSync(path.join(dir, 'script-review.json'), 'utf8'));
    } catch {}
    const h = crypto.createHash('sha1').update(Object.entries(linesData).map(([id, l]) => `${id}:${l.say ?? l.line ?? ''}`).join(String.fromCharCode(10))).digest('hex').slice(0, 12);
    if (!rv) qa.errors.push(`no script review: run node scripts/script-review.mjs ${reel} on the lines before building scenes, and apply its fixes (max 3 rounds)`);
    else if (rv.linesHash !== h && (rv.rounds?.length ?? 0) < 3) qa.warnings.push(`the script review is for older lines; after big line changes run node scripts/script-review.mjs ${reel} again`);
    else if (rv.verdict !== 'pass') qa.warnings.push(`script review says REVISE (hook ${rv.scores?.hook}, story ${rv.scores?.story}, clarity ${rv.scores?.clarity})${rv.fixes?.[0] ? `: ${rv.fixes[0].where}: ${rv.fixes[0].problem}` : ''}`);
    if (rv) say(`script review: ${rv.verdict} · hook ${rv.scores?.hook} · story ${rv.scores?.story} · clarity ${rv.scores?.clarity} (${rv.rounds?.length ?? 1} round(s))`);
  }
  // Layout: render each scene (70% in) through the QAProbe composition and read its text-box measurements + frame fill.
  const probe = await selectComposition({serveUrl, id: 'QAProbe', inputProps: {compId, theme}});
  const LABEL = {'off-screen': 'text runs off screen', 'cut-off': 'text cut off by its box', truncated: 'text truncated with …', 'bottom-ui-zone': "text in Instagram's bottom UI zone", 'right-ui-zone': "text under Instagram's right-side buttons", covered: 'overlap: text covered by another element (move it to empty space, never on top)', straddles: 'overlap: text runs across the edge of a card/photo that is not its own', 'stamp-on-photo': 'overlap: a label/stamp sits on a photo (place it in empty space beside it)', 'tiny-text': 'text too small to read on a phone (under ~22 px type: make it 28+ px, sources 28 px bold)', 'small-text': 'text too small on a phone (under ~26 px type: sources and labels 28+ px)', edge: 'text touches the frame edge (keep 40+ px from both sides)'};
  // Overlaps block too: critics flagged them in 8 of 11 reels while they were only a written rule.
  // A deliberate one (a stamp meant to sit on its object) can pass with --qa-ok "<why>".
  const BLOCK = new Set(['off-screen', 'cut-off', 'bottom-ui-zone', 'covered', 'straddles', 'tiny-text', 'small-text', 'edge']);
  const OVERLAP = new Set(['covered', 'straddles', 'stamp-on-photo']);
  const metrics = {};
  for (const s of scenes) {
    const frame = Math.min(index.frames - 1, s.from + Math.floor(s.dur * 0.7));
    let found = [];
    let cover = 1;
    await renderStill({serveUrl, composition: probe, frame, inputProps: {compId, theme}, scale: 0.25, output: path.join(ROOT, '.cache', 'qa-probe.png'),
      onBrowserLog: (l) => {
        if (l.text.startsWith('QA:')) ({issues: found, coverage: cover = 1} = JSON.parse(l.text.slice(3)));
      }});
    metrics[s.id] = {kind: s.kind, secs: +(s.dur / fps).toFixed(1), coverage: cover};
    // Overlaps often appear at a beat (a stamp landing): graphic scenes get a second look at 35%, overlaps only.
    if (s.kind !== 'A' && s.dur >= 45) {
      await renderStill({serveUrl, composition: probe, frame: s.from + Math.floor(s.dur * 0.35), inputProps: {compId, theme}, scale: 0.25, output: path.join(ROOT, '.cache', 'qa-probe.png'),
        onBrowserLog: (l) => {
          // Mid-animation (a needle sweeping past a label) only warns; overlaps still there at 70% block.
          if (l.text.startsWith('QA:')) found = [...found, ...JSON.parse(l.text.slice(3)).issues.filter((i) => OVERLAP.has(i.type)).map((i) => ({...i, early: true}))];
        }});
    }
    const shown = new Set();
    for (const i of found) {
      const msg = `${s.id}: ${LABEL[i.type] ?? i.type} — ${OVERLAP.has(i.type) ? i.text : `"${i.text}"`} at [${i.box.join(',')}]${i.early ? ' (mid-scene, 35% in)' : ''}`;
      const key = `${i.type}|${i.text}`;
      if (shown.has(key)) continue;
      shown.add(key);
      (BLOCK.has(i.type) && !i.early ? qa.errors : qa.warnings).push(msg);
    }
    if (s.kind === 'V' && cover < MIN_COVERAGE) qa.warnings.push(`${s.id}: frame mostly empty (content fills ${Math.round(cover * 100)}% of the frame height)`);
    // "Bare lower half" was in 10 of 11 critiques: new reels must fill ~70% of the band above the captions.
    else if (s.kind === 'V' && (meta.checks ?? 1) >= 3 && cover < 0.6) (isHold(s.id) ? qa.warnings : qa.errors).push(`${s.id}: the lower part of the frame is bare (content fills ${Math.round(cover * 100)}% of the band above the captions; aim for 70%+): enlarge the visual or fill the space under it with a mini bar, the stake or the question`);
    else if (s.kind === 'V' && (meta.checks ?? 1) >= 3 && cover < 0.7) qa.warnings.push(`${s.id}: content fills ${Math.round(cover * 100)}% of the band above the captions; 70%+ reads as full frame`);
  }
  // Hook frame: 0.1 s in, the first scene must already show something (start in motion, no fade-in from empty).
  {
    let cover = 1;
    await renderStill({serveUrl, composition: probe, frame: Math.min(3, index.frames - 1), inputProps: {compId, theme}, scale: 0.25, output: path.join(ROOT, '.cache', 'qa-probe.png'),
      onBrowserLog: (l) => {
        if (l.text.startsWith('QA:')) ({coverage: cover = 1} = JSON.parse(l.text.slice(3)));
      }});
    metrics._openCoverage = cover;
    if (scenes[0]?.kind !== 'A' && cover < MIN_OPEN_COVERAGE) (strict ? qa.errors : qa.warnings).push(`${scenes[0].id}: the first frame is nearly empty (${Math.round(cover * 100)}% filled at 0.1 s): open on the hook visual already in motion, no fade-in or title card`);
    // Rated reels whose hook opened on the presenter or held one picture past ~4 s scored 3–6 on the hook.
    if (scenes[0]?.kind === 'A') qa.warnings.push(`${scenes[0].id}: the reel opens on camera; open on a full-frame hero visual (HeroNumber / VersusSplit / PhotoStage / KineticLine) showing the shock, then cut to the host`);
    else if (scenes[0] && scenes[0].dur / fps > 4.5) qa.warnings.push(`${scenes[0].id}: the hook scene holds ${(scenes[0].dur / fps).toFixed(1)} s; keep S01 to 2–4 s and change the picture in S02`);
  }
  // Scene entries: 0.15 s after each cut the scene should already show most of what it holds 70% in. Critics flagged
  // scenes that open on empty bars, a lone "VS" or a fade from nothing in 6 of the first 9 rated reels.
  {
    const late = [];
    const blank = [];
    for (const s of scenes.slice(1)) {
      if (s.kind !== 'V' || s.dur < 30 || metrics[s.id].coverage < MIN_COVERAGE) continue;
      let cover = 1;
      await renderStill({serveUrl, composition: probe, frame: s.from + 4, inputProps: {compId, theme}, scale: 0.25, output: path.join(ROOT, '.cache', 'qa-probe.png'),
        onBrowserLog: (l) => {
          if (l.text.startsWith('QA:')) ({coverage: cover = 1} = JSON.parse(l.text.slice(3)));
        }});
      metrics[s.id].entry = cover;
      if (cover < metrics[s.id].coverage * MIN_ENTRY) (cover < BLANK_ENTRY ? blank : late).push(`${s.id} (${Math.round(cover * 100)}% → ${Math.round(metrics[s.id].coverage * 100)}%)`);
    }
    if (blank.length) (strict ? qa.errors : qa.warnings).push(`scenes open on a blank frame, filled at 0.15 s vs 70% in: ${blank.join(', ')}. Have the main element on screen from the cut (bars at full height, cards complete, counters at their value) and animate from there`);
    if (late.length) ((meta.checks ?? 1) >= 3 ? qa.errors : qa.warnings).push(`scenes enter nearly empty, filled at 0.15 s vs 70% in: ${late.join(', ')}. Have the main element on screen from the cut (bars at full height, cards complete, counters at their value) and animate from there`);
  }
  // One sparse beat (a single punch word) is fine; a reel that keeps floating small graphics over empty space is not.
  {
    const graphic = scenes.filter((s) => s.kind === 'V');
    const empty = graphic.filter((s) => metrics[s.id].coverage < MIN_COVERAGE);
    const share = empty.reduce((a, s) => a + s.dur, 0) / Math.max(1, graphic.reduce((a, s) => a + s.dur, 0));
    metrics._emptyShare = +share.toFixed(2);
    if (share > MAX_EMPTY_SHARE) qa.errors.push(`frames mostly empty for ${Math.round(share * 100)}% of the graphics (${empty.map((s) => s.id).join(', ')}): fill the frame with a bigger hero visual or a fuller layout`);
  }
  // Pacing: sample each graphic scene every ~1.5 s through the probe's content snapshot (captions, backgrounds and
  // textures left out) and flag long stretches where nothing on screen appears, leaves, changes or really moves.
  {
    const SIG = {compId, theme, mode: 'sig'};
    const sigProbe = await selectComposition({serveUrl, id: 'QAProbe', inputProps: SIG});
    const snap = async (frame) => {
      let sig = [];
      await renderStill({serveUrl, composition: sigProbe, frame, inputProps: SIG, scale: 0.1, output: path.join(ROOT, '.cache', 'qa-probe.png'),
        onBrowserLog: (l) => {
          if (l.text.startsWith('QA:')) sig = JSON.parse(l.text.slice(3)).sig ?? [];
        }});
      return sig;
    };
    // Changed when an item appears/leaves or its text/shape changes, or (after removing the shared drift) moves or resizes > MOVE_PX, or fades.
    // Only items a viewer would notice count as a beat: source lines, credits, sublines (text under 60 px tall)
    // and specks under ~12,000 px² don't (they made 6-second holds look busy in reel-025).
    // A beat is a change to the main picture: a visual of 100,000+ px² (a card, chart, photo, map) or a hero number /
    // headline 150+ px tall. A stamp or a thin bar added to an unchanged frame doesn't count (critic, reel-026: "the hook
    // holds 5 s with only a stamp added", "the payoff holds 8 s; the only change is a red bar").
    const big = (x) => (x[0].startsWith('t:') ? x[4] >= 150 : x[3] * x[4] >= 100000);
    const changed = (a0, b0) => {
      const a = a0.filter(big);
      const b = b0.filter(big);
      const key = (x) => x[0];
      const A = new Map(a.map((x) => [key(x), x]));
      const B = new Map(b.map((x) => [key(x), x]));
      for (const k of A.keys()) if (!B.has(k)) return `- ${k.slice(0, 40)} ${A.get(k).slice(3, 5).join('x')}`;
      for (const k of B.keys()) if (!A.has(k)) return `+ ${k.slice(0, 40)} ${B.get(k).slice(3, 5).join('x')}`;
      const pairs = [...A.keys()].map((k) => [A.get(k), B.get(k)]);
      const med = (v) => v.sort((p, q) => p - q)[Math.floor(v.length / 2)] ?? 0;
      const dx = med(pairs.map(([p, q]) => q[1] - p[1]));
      const dy = med(pairs.map(([p, q]) => q[2] - p[2]));
      const m = pairs.find(([p, q]) => Math.abs(q[1] - p[1] - dx) > MOVE_PX || Math.abs(q[2] - p[2] - dy) > MOVE_PX || Math.abs(q[3] - p[3]) > MOVE_PX * 1.5 || Math.abs(q[4] - p[4]) > MOVE_PX * 1.5 || Math.abs(q[5] - p[5]) >= 0.5);
      return m ? `~ ${m[0][0].slice(0, 40)} ${m[1].slice(3, 5).join('x')}` : '';
    };
    for (const s of scenes) {
      if (s.kind === 'A') continue;
      const step = Math.round(STATIC_STEP * fps);
      const frames = [];
      for (let f = s.from + 9; f < s.from + s.dur - 4; f += step) frames.push(f);
      frames.push(s.from + s.dur - 4);
      const sigs = [];
      for (const f of frames) sigs.push(await snap(f));
      const why = sigs.slice(1).map((b, i) => changed(sigs[i], b));
      const moves = why.map((w) => (w ? 1 : 0));
      if (flag('qa-verbose')) console.log(`  ${s.id} beats: ${why.map((w) => w || '·').join(' | ')}`);
      let runStart = 0;
      let worst = 0;
      for (let i = 0; i < moves.length; i++) {
        if (moves[i]) runStart = i + 1;
        else worst = Math.max(worst, (frames[i + 1] - frames[runStart]) / fps);
      }
      metrics[s.id] = {...metrics[s.id], moves: moves.join(''), staticSecs: +worst.toFixed(1)};
      // Does the screen actually show what lines.json says this scene is for?
      const shows = linesData[s.id]?.shows;
      const miss = shows ? verifyShows(shows, sigs.flat()) : null;
      if (miss) (strict ? qa.errors : qa.warnings).push(`${s.id}: ${miss} (shows "${shows}")`);
      if (worst > MAX_STATIC && isHold(s.id) && worst <= HOLD_MAX) console.log(`  ${s.id}: deliberate evidence hold ${worst.toFixed(1)}s (allowed)`);
      else if (worst > MAX_STATIC) qa.errors.push(`${s.id}: no visual change for ${worst.toFixed(1)}s (keep a beat every 2–5 s: build, swap, zoom, counter${isHold(s.id) ? `; an evidence hold may last ${HOLD_MAX} s at most` : ''})`);
    }
  }
  {
    const holds = scenes.filter((s) => isHold(s.id)).map((s) => s.id);
    if (holds.length > MAX_HOLDS) qa.errors.push(`${holds.length} evidence holds (${holds.join(', ')}): keep ${MAX_HOLDS} at most, the rest need a beat every 2–5 s`);
  }
  if (flag('qa-verbose')) for (const [id, m] of Object.entries(metrics)) if (typeof m === 'object') console.log(`  ${id} ${m.kind} ${m.secs}s fill ${Math.round(m.coverage * 100)}%${m.entry != null ? ` entry ${Math.round(m.entry * 100)}%` : ''}${m.moves != null ? ` static ${m.staticSecs}s beats ${m.moves}` : ''}`);
  fs.mkdirSync(path.join(dir, 'storyboard', 'check'), {recursive: true});
  fs.writeFileSync(path.join(dir, 'storyboard', 'check', 'qa.json'), JSON.stringify({at: new Date().toISOString(), theme, key: checkKeyOf(), startKey, ...qa}, null, 2));
  if (!qa.errors.length && !qa.warnings.length) say('auto-check: all clear');
  else {
    say(`auto-check: ${qa.errors.length} error(s), ${qa.warnings.length} warning(s)`);
    for (const e of qa.errors.slice(0, 20)) console.log(`  ERROR ${e}`);
    for (const w of qa.warnings.slice(0, 10)) console.log(`  warn  ${w}`);
  }
}

// 5. Optional final render (the app's worker normally does this after status "built").
if (flag('render')) {
  stage('Rendering…');
  const rdir = path.join(dir, 'renders');
  fs.mkdirSync(rdir, {recursive: true});
  const n = Math.max(0, ...fs.readdirSync(rdir).map((f) => Number(/^v(\d+)/.exec(f)?.[1] ?? 0))) + 1;
  const inputProps = {theme, showSceneIds: false};
  const composition = await selectComposition({serveUrl, id: compId, inputProps});
  const file = path.join(rdir, `v${n}-${theme}.mp4`);
  let last = -1;
  await renderMedia({serveUrl, composition, codec: 'h264', crf: 18, inputProps, outputLocation: file, concurrency: Math.max(1, (await import('node:os')).cpus().length - 1),
    onProgress: ({progress}) => {
      const p = Math.floor(progress * 4);
      if (p > last) {
        last = p;
        if (p > 0) say(`render ${p * 25}%`);
      }
    }});
  say(`render: projects/${reel}/renders/${path.basename(file)}`);
}
// 6. --finish: hand the job to the worker (it renders vN-<theme>.mp4 for the main theme + variants).
if (flag('finish')) {
  if (!jobId) fail('--finish needs --job <id>');
  // New reels (meta.checks >= 3): a storyboard review (predicted critic scores + fixes) before the render. Revisions skip it.
  const revising = (job?.revisions ?? []).some((r) => r.status === 'pending');
  if ((meta.checks ?? 1) >= 3 && !revising && !fs.existsSync(path.join(dir, 'storyboard-review.json')))
    fail(`no storyboard review: run node scripts/storyboard-review.mjs ${reel}, apply its fixes once (re-run reel:build), then --finish`);
  // Integrity problems from the storyboard critic (a photo labelled as something it doesn't show, an on-screen number
  // contradicting the voice, a stressed number never shown) block the render like auto-check errors.
  if (!revising) try {
    const sb = JSON.parse(fs.readFileSync(path.join(dir, 'storyboard-review.json'), 'utf8'));
    for (const f of sb.integrity ?? []) qa.errors.push(`integrity (storyboard review) ${f.where}: ${f.problem} → ${f.fix}. Fix it, re-run reel:build and node scripts/storyboard-review.mjs ${reel}`);
  } catch {}
  if (qa.errors.length) {
    const why = opt('qa-ok');
    if (!why) fail(`auto-check found ${qa.errors.length} error(s): fix them and run again. Only if one is a false alarm or truly can't be fixed: add --qa-ok "<why>"`);
    fs.appendFileSync(path.join(dir, 'notes.md'), `\n- QA override (${new Date().toISOString().slice(0, 16)}): ${why}\n${qa.errors.map((e) => `  - ${e}`).join('\n')}\n`);
    say(`auto-check override noted in notes.md: ${why}`);
  }
  patchJob(jobId, {project: reel, compId, theme, status: 'built', stage: 'Queued for render…', error: undefined});
  say(`job ${jobId}: built → the worker renders it next`);
}
console.log(`DONE ${reel} (${compId}, ${theme}) in ${secs()}`);
