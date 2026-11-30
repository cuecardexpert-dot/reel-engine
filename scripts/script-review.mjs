// Script review BEFORE any scene is built: the shared script critic (scripts/script-critic.mjs) reads the story spine
// and the spoken lines and scores hook / story / clarity the way the video critic will, with line-level fixes.
// Why: across the rated reels, story never scored above 7 and its notes were all script problems ("the twist isn't
// one", "never names the medicine", "ends on generic advice", "UP-wide total reads as this case") that no visual
// fix can repair after the fact. Text-only, ~1 min, a few cents.
//   node scripts/script-review.mjs <reel> [--job <id>]
// Writes projects/<reel>/script-review.json ({at, linesHash, scores, verdict, fixes, rounds}) and prints PASS / REVISE.
// PASS = hook ≥ 8, story ≥ 8, clarity ≥ 7. reel:build (meta.checks ≥ 3) errors while there is no review.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {readJob} from './job-store.mjs';
import {ROOT, critiquePrompt, passes, runCritic, words} from './script-critic.mjs';
import {auditPrompt, ledgerOfIdea, researchOfIdea, runAudit} from './fact-audit.mjs';

const args = process.argv.slice(2);
const opt = (n) => {
  const i = args.indexOf(`--${n}`);
  return i < 0 ? undefined : args[i + 1];
};
const reel = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--job');
if (!reel) {
  console.log('usage: node scripts/script-review.mjs <reel> [--job <id>]');
  process.exit(1);
}
const dir = path.join(ROOT, 'projects', reel);
const read = (f) => (fs.existsSync(path.join(dir, f)) ? fs.readFileSync(path.join(dir, f), 'utf8') : '');
const meta = JSON.parse(read('meta.json') || '{}');
const lines = JSON.parse(read('lines.json') || '{}').lines ?? {};
const ids = Object.keys(lines);
if (!ids.length) {
  console.log('FAILED: lines.json has no lines yet; write the spoken lines first');
  process.exit(1);
}
const linesHash = crypto.createHash('sha1').update(Object.entries(lines).map(([id, l]) => `${id}:${l.say ?? l.line ?? ''}`).join(String.fromCharCode(10))).digest('hex').slice(0, 12);
const jobId = opt('job') ?? meta.jobId;
const job = jobId ? (() => {
  try {
    return readJob(jobId);
  } catch {
    return null;
  }
})() : null;
const script = ids.map((id) => `${id} [${lines[id].shows ? `graphic: ${lines[id].shows}` : 'on camera / host'}] ${String(lines[id].line ?? '').replace(/\*/g, '')}${lines[id].say && lines[id].say !== lines[id].line ? `  (spoken: ${lines[id].say})` : ''}`).join('\n');
const spoken = ids.map((id) => String(lines[id].say ?? lines[id].line ?? '')).join(' ');
const hinglish = /hinglish|hindi/i.test(meta.language ?? '');

const {review: r, error, cost} = await runCritic(critiquePrompt({
  title: meta.title ?? reel, language: meta.language ?? 'english', budget: hinglish ? 130 : 150,
  drafts: [{label: 'one line per scene, with what the screen shows', spine: read('story.md').slice(0, 4000), script}],
  brief: job?.script ?? read('script.md'),
}), {log: path.join(ROOT, 'logs', 'script-review', `${reel}-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.json`)});
if (!r) {
  console.log(`FAILED: ${error}. Re-run once; if it keeps failing, carry on and note it in notes.md`);
  process.exit(1);
}
// Fact auditor (Sprint 1): independent of the critic; its problems keep the review at REVISE.
// The research record comes from the job's idea; a reel without research (a pasted script) is not audited.
const record = researchOfIdea(job?.ideaId ?? meta.ideaId);
// evidence.json: the reel's own copy of the ledger its claims are audited against (traceable after the idea changes).
const ledger = ledgerOfIdea(job?.ideaId ?? meta.ideaId);
if (ledger) fs.writeFileSync(path.join(dir, 'evidence.json'), JSON.stringify({at: new Date().toISOString(), ...ledger}, null, 2) + String.fromCharCode(10));
const au = record
  ? await runAudit(auditPrompt({script: spoken, dossier: record, screen: ids.map((id) => `${id}: ${String(lines[id].line ?? '').replace(/\*/g, '')}${lines[id].shows ? ` [shows ${lines[id].shows}]` : ''}`).join(String.fromCharCode(10))}),
    {log: path.join(ROOT, 'logs', 'script-review', `${reel}-audit-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.json`)})
  : {error: 'no research record for this reel (pasted script): not audited'};
const audit = au.result ? {pass: au.result.pass, problems: au.result.problems} : {error: au.error};
const s = r.scores;
const pass = passes(s) && audit.pass !== false;
const file = path.join(dir, 'script-review.json');
let prev = {rounds: []};
try {
  prev = JSON.parse(fs.readFileSync(file, 'utf8'));
} catch {}
const at = new Date().toISOString();
const n = words(spoken);
fs.writeFileSync(file, JSON.stringify({at, linesHash, words: n, verdict: pass ? 'pass' : 'revise', scores: s, oneLine: r.drafts[0]?.oneLine, notes: r.notes, fixes: r.fixes, hook: r.hook, cut: r.cut, costUsd: cost + (au.cost ?? 0), audit, structure: r.drafts[0]?.structure, developments: r.drafts[0]?.developments, obvious: r.drafts[0]?.obvious, payoffBeatsObvious: r.drafts[0]?.payoffBeatsObvious,
  rounds: [...(prev.rounds ?? []), {at, linesHash, scores: s, verdict: pass ? 'pass' : 'revise'}]}, null, 2) + '\n');
console.log(`script review: ${pass ? 'PASS' : 'REVISE'} · hook ${s.hook} · story ${s.story} · clarity ${s.clarity} · ${n} words`);
if (r.drafts[0]?.oneLine) console.log(`  ${r.drafts[0].oneLine}`);
for (const f of r.fixes ?? []) console.log(`  - ${f.where}: ${f.problem} → ${f.fix}`);
if (r.hook) console.log(`  stronger hook: ${r.hook}`);
const d0 = r.drafts[0] ?? {};
if (d0.structure || d0.developments) console.log(`  structure: ${d0.structure ?? '?'} · developments ${(d0.developments ?? []).length}${d0.obvious ? ` · obvious answer: ${d0.obvious}` : ''}${d0.payoffBeatsObvious === false ? ' · PAYOFF IS THE OBVIOUS ANSWER' : ''}`);
for (const p of audit.problems ?? []) console.log(`  ! FACT ${p.issue}: "${p.line}" (${p.evidence}) → ${p.fix}`);
if (audit.error) console.log(`  fact audit did not run: ${audit.error}`);
if (r.cut?.length) console.log(`  cut/merge: ${r.cut.join('; ')}`);
console.log(pass ? 'next: build the scenes' : 'next: apply the fixes to lines.json / story.md, then run this again (max 3 rounds; then build with the best version and note why in notes.md)');
