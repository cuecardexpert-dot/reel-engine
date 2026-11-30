// Fact auditor (Sprint 1, 2026-11-23): an independent check of every consequential claim in a script against the
// research record. Separate from the script critic on purpose: the critic judges the story and can love a line the
// research does not support; the auditor may fail a script the critic scored 9. A writer cannot make a claim true by
// repeating it confidently in a rewrite.
//   used by scripts/idea-writer.mjs (after the critic loop) and scripts/script-review.mjs (the builder's lines.json)
//   by hand on a reel: node scripts/script-review.mjs <reel> (runs the critic and this audit)
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, runRaw} from './script-critic.mjs';

// The evidence ledger of the idea behind a job (claims with source, date, excerpt, primary/secondary, disputed).
export const ledgerOfIdea = (ideaId) => {
  if (!ideaId || !/^[a-z0-9-]+$/i.test(ideaId)) return null;
  for (const f of [path.join(ROOT, 'ideas', `${ideaId}.json`), path.join(ROOT, 'ideas', 'archive', `${ideaId}.json`)]) {
    try {
      const r = JSON.parse(fs.readFileSync(f, 'utf8')).research;
      if (r?.claims?.length) return {ideaId, researchVersion: r.version, claims: r.claims.map((c, i) => ({id: `C${i + 1}`, ...c})), numbers: r.numbers ?? [], causes: r.story?.causes ?? []};
    } catch {}
  }
  return null;
};

// The research record of the idea behind a job (ideas/<id>.json, or ideas/archive/ when its row left the sheet).
export const researchOfIdea = (ideaId) => {
  if (!ideaId || !/^[a-z0-9-]+$/i.test(ideaId)) return '';
  let idea = null;
  for (const f of [path.join(ROOT, 'ideas', `${ideaId}.json`), path.join(ROOT, 'ideas', 'archive', `${ideaId}.json`)]) {
    try {
      idea = JSON.parse(fs.readFileSync(f, 'utf8'));
      break;
    } catch {}
  }
  const r = idea?.research;
  if (!r?.claims?.length) return '';
  const st = r.story ?? {};
  return [
    `Event: ${r.event ?? ''}`,
    r.mechanism ? `Mechanism: ${r.mechanism}` : '',
    'Claims:',
    ...r.claims.map((c, i) => `  [C${i + 1}] (${c.kind}${c.primary ? ', primary' : ''}) ${c.claim}${c.excerpt ? ` | source says: "${c.excerpt}"` : ''}${c.disputed ? ` | DISPUTED: ${c.disputed}` : ''}${c.note ? ` — ${c.note}` : ''}`),
    ...(r.numbers ?? []).map((n) => `  Number: ${n.value} = ${n.what}${n.period ? ` (${n.period})` : ''}`),
    ...(st.causes ?? []).map((c) => `  Cause (${c.status}): ${c.cause}`),
    st.why?.text ? `  Why: ${st.why.text}` : '',
    ...(r.uncertainties ?? []).map((u) => `  Uncertain: ${u}`),
    idea.fields?.caveats ? `Caveats: ${idea.fields.caveats}` : '',
  ].filter(Boolean).join(String.fromCharCode(10));
};

const ISSUES = ['unsupported', 'causal-overreach', 'wrong-number', 'wrong-scope', 'allegation-as-fact', 'company-claim-as-fact', 'forecast-as-fact', 'photo-or-label'];

export const auditPrompt = ({script, hooks = [], dossier, screen = ''}) => [
  'You are the FACT AUDITOR for an Indian business Instagram reel. You do not judge style or story. You check whether every consequential statement in the script is supported by the research record below, and you are strict.',
  '',
  'SCRIPT (spoken lines):',
  String(script ?? '').slice(0, 6000),
  hooks.length ? `\nHOOK OPTIONS: ${hooks.join(' | ')}` : '',
  screen ? `\nON-SCREEN TEXT / WHAT EACH SCENE SHOWS:\n${String(screen).slice(0, 4000)}` : '',
  '',
  'RESEARCH RECORD (the only evidence; claims are tagged verified / company-claim / allegation / forecast / unverified / wrong; causes are tagged documented / contributing / interpretation):',
  String(dossier ?? '').slice(0, 12000),
  '',
  'Flag a problem when:',
  '- unsupported: a fact, number, date, name or event is not in the record (or rests only on an unverified / wrong claim);',
  '- causal-overreach: the script says X caused / killed / is why Y, but the record only shows X as a contributing pressure or an interpretation (e.g. "quick commerce killed 7-Eleven" when the record says it was one pressure). "Ek wajah ho sakti hai" style wording is fine;',
  '- wrong-number: a number, unit or period differs from the record; wrong-scope: an industry-wide / state-wide figure reads as this one case;',
  '- allegation-as-fact, company-claim-as-fact (not attributed), forecast-as-fact;',
  '- photo-or-label: on-screen text names a place, product or person the record does not support.',
  'Background with no number that any reader would accept (e.g. "Reliance is India\'s biggest company") is fine. Do not flag style. Only real problems; an empty list when the script is clean.',
  'Do not use any tools. Reply with ONLY this JSON:',
  `{"problems":[{"line":"the exact phrase","claim":"what it asserts","issue":"${ISSUES.join('|')}","evidence":"what the record actually says (or: not in the record)","fix":"honest replacement wording"}],"oneLine":""}`,
].join('\n');

export const runAudit = async (prompt, opts = {}) => {
  const res = await runRaw(prompt, opts);
  if (res.error) return {error: res.error, cost: res.cost};
  const problems = (Array.isArray(res.json?.problems) ? res.json.problems : [])
    .filter((p) => p && p.line)
    .map((p) => ({line: String(p.line).slice(0, 300), claim: String(p.claim ?? '').slice(0, 300), issue: ISSUES.includes(p.issue) ? p.issue : 'unsupported', evidence: String(p.evidence ?? '').slice(0, 400), fix: String(p.fix ?? '').slice(0, 400)}));
  return {result: {pass: problems.length === 0, problems, oneLine: String(res.json?.oneLine ?? '')}, cost: res.cost};
};
