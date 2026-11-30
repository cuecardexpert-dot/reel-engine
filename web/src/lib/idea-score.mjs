// Idea score (0–100): which ideas to turn into reels. One number per idea, with a label and the reasons.
//   Before research: the viewer-stake score from the idea's text (idea-stake.mjs), adjusted for freshness and
//     duplicates: "is this worth researching?"
//   After research: what research actually found replaces the guess, anchored on story strength (7/10 → 70) and
//     moved by the best twist's surprise, the viewer stake, the depth gate, primary sources, the verdict (weak caps
//     at 64, reject at 30) and the script critic once a script exists: "is this worth making?"
// Labels: Make it 75+ · Maybe 55–74 · Skip under 55.
// Plain JS so the app and scripts share it. Try it: node web/src/lib/idea-score.mjs  (ranks the stored ideas)
import {stakeScore} from './idea-stake.mjs';

export const LABELS = [
  [75, 'Make it'],
  [55, 'Maybe'],
  [0, 'Skip'],
];
export const labelOf = (score) => LABELS.find(([min]) => score >= min)[1];

const DAY = 86400000;
const ageDays = (d, now) => {
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(String(d ?? ''));
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, m[3] ? +m[3] : 15);
  return Math.max(0, Math.round((now - t) / DAY));
};

// Fresh news is worth more; evergreen / historical stories don't age.
const freshness = (idea, now) => {
  const f = idea.fields ?? {};
  if (/EVERGREEN|HISTORICAL/i.test(`${f.contentType ?? ''} ${f.priority ?? ''}`)) return [0, null];
  const days = ageDays(idea.research?.eventDate || f.date, now);
  if (days == null) return [0, null];
  if (days <= 3) return [6, `+ fresh (${days === 0 ? 'today' : `${days}d old`})`];
  if (days <= 10) return [2, null];
  if (days <= 30) return [-3, `− ${days}d old`];
  return [-6, `− old news (${Math.round(days / 7)} weeks)`];
};

/** @param {any} idea the stored idea @param {number} [now] @returns {{score:number,label:string,stage:'before'|'after',reasons:string[],line:string}} */
export function ideaScore(idea, now = Date.now()) {
  const f = idea.fields ?? {};
  const stake = stakeScore(f);
  const reasons = [];
  const [fresh, freshWhy] = freshness(idea, now);
  const dup = idea.check?.state === 'duplicate' && !idea.mergedInto;
  const r = idea.research?.status === 'done' ? idea.research : null;
  let s;
  let stage = 'before';

  // Research from before story material existed (no strength / twists) can't say more than the text: keep the
  // before-research score, but the verdict still counts.
  const hasStory = Boolean(r?.story && (r.story.strength || (r.story.twists ?? []).length));
  if (!r || !hasStory) {
    s = stake.score + fresh;
    reasons.push(...stake.reasons.filter((x) => x.startsWith('+')).slice(0, 3), ...stake.reasons.filter((x) => x.startsWith('−')).slice(0, 2));
    if (r) {
      stage = 'after';
      reasons.unshift('· older research (no story score)');
      if (r.verdict === 'reject') (s = Math.min(s, 30)), reasons.unshift('− research rejected the premise');
      else if (r.verdict === 'weak') (s = Math.min(s, 64)), reasons.unshift('− research verdict: weak');
    }
  } else {
    stage = 'after';
    const st = r.story;
    // Anchor: the researcher's story strength (7/10 → 70), then what makes it more or less worth making.
    s = (st.strength ?? 6) * 10;
    reasons.push(`${(st.strength ?? 6) >= 7 ? '+' : (st.strength ?? 6) <= 5 ? '−' : '·'} story ${st.strength ?? '?'}/10`);
    const twist = Math.max(0, ...(st.twists ?? []).map((t) => t.surprise ?? 0));
    if (twist >= 8) (s += 6), reasons.push(`+ strong twist (${twist}/10)`);
    else if (twist >= 6) s += 2;
    else if (twist) (s -= 6), reasons.push(`− weak twist (${twist}/10)`);
    else (s -= 10), reasons.push('− no twist found');
    if (stake.score >= 75) (s += 6), reasons.push(`+ viewer stake ${stake.score}`);
    else if (stake.score >= 60) s += 2;
    else if (stake.score < 45) (s -= 8), reasons.push(`− weak viewer stake (${stake.score})`);
    // Evidence: passed the depth gate, or how much is missing (research from before the gate is neutral).
    if (r.depth?.ready) (s += 5), reasons.push('+ evidence ready');
    else if (r.depth) (s -= Math.min(15, 4 * r.depth.missing.length)), reasons.push(`− needs research (${r.depth.missing.length} gap${r.depth.missing.length === 1 ? '' : 's'})`);
    const primary = (r.claims ?? []).filter((c) => c.kind === 'verified' && c.primary).length;
    if (primary >= 2) (s += 3), reasons.push(`+ ${primary} primary sources`);
    if ((st.causes ?? []).some((c) => c.status === 'documented')) s += 2;
    // Script, once written: the critic has read the actual story.
    const rv = idea.draft?.status === 'done' ? idea.draft.review : null;
    if (rv?.scores) {
      if (rv.verdict === 'pass') (s += 5), reasons.push('+ script passed the critic');
      else if (rv.scores.story <= 6) (s -= 8), reasons.push(`− script story ${rv.scores.story}/10`);
      if (rv.audit?.problems?.length) (s -= 4), reasons.push(`− ${rv.audit.problems.length} unsupported line${rv.audit.problems.length === 1 ? '' : 's'}`);
    }
    s += fresh;
    if (r.verdict === 'reject') (s = Math.min(s, 30)), reasons.unshift('− research rejected the premise');
    else if (r.verdict === 'weak') (s = Math.min(s, 64)), reasons.unshift('− research verdict: weak');
  }
  if (freshWhy) reasons.push(freshWhy);
  if (dup) (s -= 15), reasons.push('− duplicate of another idea');
  const score = Math.max(0, Math.min(100, Math.round(s)));
  const label = labelOf(score);
  const shown = reasons.filter(Boolean).slice(0, 4);
  return {score, label, stage, reasons: shown, line: `${score} · ${shown.join(' · ')}`};
}

// CLI: rank the stored ideas.
if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('idea-score.mjs')) {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {fileURLToPath} = await import('node:url');
  const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../ideas');
  const rows = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('.')).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
    .filter((i) => i.fields?.story).map((i) => ({...ideaScore(i), story: i.fields.story.slice(0, 80), stageName: i.stage})).sort((a, b) => b.score - a.score);
  for (const r of rows) console.log(`${String(r.score).padStart(3)} ${r.label.padEnd(7)} ${r.stage === 'after' ? 'R' : ' '} [${r.stageName}] ${r.story}\n             ${r.reasons.join(' · ')}`);
  console.log(`\n${rows.length} ideas · ${LABELS.map(([, l]) => `${l}: ${rows.filter((x) => x.label === l).length}`).join(' · ')} · R = scored after research`);
}
