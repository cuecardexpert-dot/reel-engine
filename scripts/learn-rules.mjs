// Keeps "Rules learned from ratings" in brand/style-notes.md current: reads every critic rating (projects/*/rating.json),
// asks Claude to merge the fixes that keep coming back into ≤10 ranked rules, and rewrites the block between
// <!-- learned:start --> and <!-- learned:end -->. The builder checks every V1 against these rules (scripts/autobuild.mjs).
// Run automatically by rate-reel.mjs when a quality-bar run ends; by hand: node scripts/learn-rules.mjs [--dry]
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {ROOT} from './job-store.mjs';

const DRY = process.argv.includes('--dry');
const NOTES = path.join(ROOT, 'brand', 'style-notes.md');
const START = '<!-- learned:start';
const END = '<!-- learned:end -->';
const cfgAll = (() => {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, 'api', 'config.json'), 'utf8'));
  } catch {
    return {};
  }
})();
const CLI = cfgAll.autobuild?.claudePath || path.join(process.env.APPDATA ?? '', 'npm/node_modules/@anthropic-ai/claude-code/bin/claude.exe');
const model = cfgAll.rating?.model ?? cfgAll.autobuild?.model ?? null;

// Every rated version, oldest reel first (last 30 reels).
const reels = fs.readdirSync(path.join(ROOT, 'projects')).filter((p) => fs.existsSync(path.join(ROOT, 'projects', p, 'rating.json'))).sort().slice(-30);
const data = reels.flatMap((p) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, 'projects', p, 'rating.json'), 'utf8')).versions.map((v) => ({
      reel: p.replace('reel-', ''), v: v.version, overall: v.overall, scores: v.scores,
      fixes: (v.fixes ?? []).map((f) => `${f.owner ? `[${f.owner}] ` : ''}${f.where}: ${f.problem} → ${f.fix}`),
      blockers: (v.blockers ?? []).map((b) => `${b.kind}: ${b.problem}`),
      worse: v.changes?.worse ?? [],
    }));
  } catch {
    return [];
  }
});
// Published performance (Sprint 4): projects/<reel>/insights.json when the creator adds Instagram numbers
// ({views, avgWatchSecs, completionPct, shares, saves, follows, dropAtSecs: [..], notes}). Editorial hypotheses must
// cite this (or repeated script/rating evidence), never a single critic's taste.
const insights = reels.map((p) => {
  try {
    return {reel: p.replace('reel-', ''), ...JSON.parse(fs.readFileSync(path.join(ROOT, 'projects', p, 'insights.json'), 'utf8'))};
  } catch {
    return null;
  }
}).filter(Boolean);
if (!data.length) {
  console.log('learn-rules: no ratings yet');
  process.exit(0);
}
const text = fs.readFileSync(NOTES, 'utf8');
const a = text.indexOf(START);
const b = text.indexOf(END);
if (a < 0 || b < a) {
  console.log('learn-rules: no learned block in brand/style-notes.md');
  process.exit(1);
}
const current = text.slice(text.indexOf('\n', a) + 1, b).trim();

// Keep in step with reel-build's auto-check.
const AUTO_CHECKS = [
  'hook frame not empty at 0.1 s', 'hook scene ≤ 4.5 s', 'scene opens nearly empty (error for new reels)', 'frame fill under 60% of the band above the captions (error) / under 70% (warning)',
  'no noticeable visual change for > 5 s (host lip-sync, sources and credits do not count)', 'text covered by another element / text across a foreign card or photo edge (overlap errors)', 'stamp on a photo (warning)',
  'text under ~22 px type (error) / under ~26 px (warning)', 'text within 40 px of a side edge', 'text off screen / cut off / in Instagram UI zones', '3+ presenter scenes in a row',
  'length 45–62 s (error over 65 s)', 'evidence holds: max 2 marked proof/place holds of ≤ 6.5 s', 'photo licence must be CC0 / CC BY / CC BY-SA / public domain', 'Hindi say line has no digits or Latin words; units on screen are spoken; 3+ money numbers in one line warns', 'fact auditor: every script claim backed by the research ledger', 'storyboard integrity: photo labels, screen vs voice numbers, visual during the wrong line, chart units/periods', 'every graphic has a `shows` purpose matched on screen', 'hook score 8+ with 3 options', 'open loop, turns every 10–15 s, ending type', 'voice says names as written', 'logos and sources present',
].join('; ');

const prompt = [
  'You maintain the "Rules learned from ratings" list for a 9:16 Instagram reel engine (Indian business explainers, motion graphics, ~60 s).',
  'Below is every critic rating so far: per reel and version, the overall score, the 6 dimension scores, the top fixes, and what got worse in a revision.',
  'Find the problems that keep coming back across reels and write them as at most 10 rules for the builder, most widespread first.',
  'Split them in two kinds (Sprint 4): "production" = hard, measurable craft (overlaps, sizes, labels, numbers on screen vs voice, audio, readability, fill); "editorial" = a story/hook/pacing HYPOTHESIS (e.g. mystery hooks beat number hooks; failure stories want an early reveal). Editorial ones are not law: give each the evidence it rests on (which reels, which scores or published numbers) and keep it only while that evidence holds; drop or reverse it when later ratings or Instagram numbers contradict it. Never turn one critic’s taste into a rule.',
  insights.length ? `Published Instagram numbers for some reels (use them for editorial hypotheses; small samples mislead, say so): ${JSON.stringify(insights)}` : 'No published Instagram numbers yet: mark every editorial hypothesis "untested on audience".',
  'Each rule: a short bold title (an instruction), then 1–2 sentences of concrete, checkable craft (sizes, timings, what is on screen when), and the reels that needed it (3-digit ids, distinct; a reel counts once per rule).',
  'Keep the wording of the current rules when the data still supports them (stability matters: the builder learns these), sharpen them with new evidence, merge duplicates, add a rule only when ≥2 reels needed it, drop rules no reel needs any more. No rule about a single reel\'s specific numbers. Don\'t invent evidence.',
  'Auto-checks that already block a build (scripts/reel-build.mjs, src/QAProbe.tsx); name the one that covers a rule in its note: ' + AUTO_CHECKS,
  'A rule needed by 3+ reels that no auto-check covers: end its note with "needs an auto-check" (the engine turns those into checks next; a written rule alone has never stopped a repeat).',
  'Never write a rule about the stand-in host (Kabir/silhouette) or the AI voice: they are placeholders with full marks. Rules are theme-independent (they hold for every theme and any new look).',
  '', 'Current rules:', current, '', 'Ratings (JSON):', JSON.stringify(data), '',
  'Reply with ONLY this JSON: {"rules":[{"kind":"production|editorial","title":"","text":"","reels":["014"],"evidence":"editorial only: what supports it (scores, published numbers)","note":"optional short extra, e.g. which auto-check covers it"}],"changed":"one sentence: what changed vs the current rules"}',
].join('\n');

const res = await new Promise((resolve) => {
  // The prompt goes in on stdin: as an argument it passed Windows' 32k command-line limit (spawn ENAMETOOLONG).
  const child = spawn(CLI, ['-p', '--output-format', 'json', '--disallowedTools', 'Read,Glob,Grep,Write,Edit,MultiEdit,Bash,WebSearch,WebFetch', '--max-turns', '2', ...(model ? ['--model', model] : [])], {cwd: ROOT, env: process.env, stdio: ['pipe', 'pipe', 'pipe']});
  child.stdin.end(prompt);
  let out = '';
  child.stdout.on('data', (d) => (out += d));
  const timer = setTimeout(() => child.kill(), 8 * 60000);
  child.on('error', () => resolve(null));
  child.on('close', () => {
    clearTimeout(timer);
    try {
      const r = String(JSON.parse(out).result ?? '');
      resolve(JSON.parse(r.slice(r.indexOf('{'), r.lastIndexOf('}') + 1)));
    } catch {
      resolve(null);
    }
  });
});
const rules = (res?.rules ?? []).filter((r) => r?.title && r?.text && Array.isArray(r.reels) && r.reels.length).slice(0, 10);
if (rules.length < 3) {
  console.log('learn-rules: no usable reply from Claude; rules unchanged');
  process.exit(1);
}
const total = new Set(data.map((d) => d.reel)).size;
const ids = (r) => [...new Set(r.reels.map((x) => String(x).replace(/\D/g, '').padStart(3, '0')))].sort();
rules.sort((x, y) => ids(y).length - ids(x).length);
const NL = text.includes('\r\n') ? '\r\n' : '\n';
const block = [
  `${START} — rewritten by scripts/learn-rules.mjs after each quality-bar run; edit rules here, the counts get refreshed -->`,
  `The critic's fixes that keep coming back, ranked by how many rated reels needed them (updated ${new Date().toISOString().slice(0, 10)}, ${total} reels rated). First builds keep making these mistakes, and revisions fix them. **Pass every rule on V1** before finishing.`,
  ...[['production', '**Production rules** (measurable; the auto-check enforces most):'], ['editorial', '**Editorial hypotheses** (story / hook / pacing ideas to test, not law; reversed when ratings or Instagram numbers contradict them):']].flatMap(([k, head]) => {
    const rs = rules.filter((r) => (r.kind === 'editorial' ? 'editorial' : 'production') === k);
    return rs.length ? ['', head, ...rs.map((r, i) => `${i + 1}. **${r.title.replace(/\*+/g, '').replace(/\.?$/, '.')}** ${r.text.trim()} *Flagged in ${ids(r).length}/${total} reels (${ids(r).join(', ')}).${k === 'editorial' && r.evidence ? ` Evidence: ${r.evidence.trim()}.` : ''}${r.note ? ` ${r.note.trim()}` : ''}*`)] : [];
  }),
  END,
].join(NL);
console.log(block);
console.log(`learn-rules: ${res.changed ?? ''}`);
if (!DRY) {
  fs.writeFileSync(NOTES, text.slice(0, a) + block + text.slice(b + END.length));
  console.log('learn-rules: brand/style-notes.md updated');
}
