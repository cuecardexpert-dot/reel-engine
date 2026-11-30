#!/usr/bin/env node
// Engine regression test: re-runs the auto-check (reel:build --recheck, no job, no render) on a fixed set of past
// reels and compares every error/warning with the saved baseline, so a change to the engine (a check, a template,
// the probe) can't quietly break reels that used to pass, or stop catching problems it used to catch.
//
//   node scripts/engine-test.mjs            run and compare with tests/engine-baseline.json
//   node scripts/engine-test.mjs --save     run and save the result as the new baseline
//   node scripts/engine-test.mjs reel-022   only these reels
//
// Takes ~2–3 min per reel. Refuses to run while a job is building or rendering (both use the same renderer).
// The reels are left as they were: fit.json is restored afterwards (stills and qa.json are just refreshed).
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Chosen to cover themes and known problems: 020 bharat, 022 luxe (best, 7.4), 024 newsprint (7.4),
// 025 newsprint IndiGo v2 (overlaps the critic flagged: the check must keep catching them), 026 paper 7-Eleven v3.
const SET = ['reel-020', 'reel-022', 'reel-024', 'reel-025', 'reel-026'];
const BASE = path.join(ROOT, 'tests', 'engine-baseline.json');

const args = process.argv.slice(2);
const save = args.includes('--save');
const reels = args.filter((a) => /^reel-\d+$/.test(a));
const set = reels.length ? reels : SET;

const busy = fs.readdirSync(path.join(ROOT, 'jobs')).filter((f) => f.endsWith('.json')).map((f) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, 'jobs', f), 'utf8'));
  } catch {
    return null;
  }
}).filter((j) => j && ['building', 'rendering'].includes(j.status));
if (busy.length) {
  console.log(`A job is ${busy[0].status} (${busy[0].id}); run the engine test when it's done.`);
  process.exit(1);
}

// One line per issue, without coordinates and numbers, so the same problem matches across runs.
const sig = (m) => m.replace(/ at \[[^\]]*\]/g, '').replace(/\d+(\.\d+)?/g, '#').replace(/\s+/g, ' ').trim().slice(0, 160);
const kind = (m) => {
  if (/overlap/.test(m)) return 'overlap';
  if (/no visual change/.test(m)) return 'hold';
  if (/off screen|cut off|UI zone|right-side buttons/.test(m)) return 'text-placement';
  if (/empty|nearly empty|fills/.test(m)) return 'fill';
  if (/hook/.test(m)) return 'hook';
  return 'other';
};

const result = {};
for (const reel of set) {
  const dir = path.join(ROOT, 'projects', reel);
  if (!fs.existsSync(dir)) {
    console.log(`${reel}: not found, skipped`);
    continue;
  }
  const fit = path.join(dir, 'fit.json');
  const fitBefore = fs.existsSync(fit) ? fs.readFileSync(fit) : null;
  const t0 = Date.now();
  process.stdout.write(`${reel}: checking… `);
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'reel-build.mjs'), reel, '--recheck'], {cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024});
  if (fitBefore) fs.writeFileSync(fit, fitBefore);
  let qa = null;
  try {
    qa = JSON.parse(fs.readFileSync(path.join(dir, 'storyboard', 'check', 'qa.json'), 'utf8'));
  } catch {}
  if (!qa || !/DONE/.test(r.stdout ?? '')) {
    console.log(`FAILED to run (${((r.stderr || r.stdout || '').trim().split('\n').pop() ?? '').slice(0, 200)})`);
    result[reel] = {failed: true};
    continue;
  }
  result[reel] = {errors: qa.errors.map(sig).sort(), warnings: qa.warnings.map(sig).sort()};
  console.log(`${qa.errors.length} errors, ${qa.warnings.length} warnings (${Math.round((Date.now() - t0) / 1000)}s)`);
}

const base = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : null;
let changed = false;
if (base) {
  console.log('\nCompared with the baseline from ' + base.at + ':');
  for (const [reel, now] of Object.entries(result)) {
    const was = base.reels[reel];
    if (!was || now.failed) {
      console.log(`  ${reel}: ${now.failed ? 'FAILED' : 'no baseline'}`);
      changed = true;
      continue;
    }
    const diff = (a, b) => a.filter((x) => !b.includes(x));
    const newErr = diff(now.errors, was.errors);
    const goneErr = diff(was.errors, now.errors);
    const newWarn = diff(now.warnings, was.warnings);
    const goneWarn = diff(was.warnings, now.warnings);
    if (!newErr.length && !goneErr.length && !newWarn.length && !goneWarn.length) {
      console.log(`  ${reel}: same as baseline`);
      continue;
    }
    changed = true;
    console.log(`  ${reel}:`);
    for (const x of newErr) console.log(`    + ERROR [${kind(x)}] ${x}`);
    for (const x of goneErr) console.log(`    - error [${kind(x)}] ${x}`);
    for (const x of newWarn) console.log(`    + warn  [${kind(x)}] ${x}`);
    for (const x of goneWarn) console.log(`    - warn  [${kind(x)}] ${x}`);
  }
  console.log(changed ? '\n+ = new since the baseline (a new catch, or a false alarm to fix) · - = no longer reported (fixed, or a check that stopped catching it). Review each; --save when they are right.' : '\nNo change.');
}
if (save || !base) {
  const merged = {at: new Date().toISOString(), reels: {...(base?.reels ?? {}), ...Object.fromEntries(Object.entries(result).filter(([, v]) => !v.failed))}};
  fs.mkdirSync(path.dirname(BASE), {recursive: true});
  fs.writeFileSync(BASE, JSON.stringify(merged, null, 2) + '\n');
  console.log(`\nBaseline saved → ${path.relative(ROOT, BASE)}`);
}
