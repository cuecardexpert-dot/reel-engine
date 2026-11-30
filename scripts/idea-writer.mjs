// Idea writer: does the Claude work for the Ideas page, one task at a time, with Claude Code on this PC.
//   research → finds the real event, verifies claims and numbers with sources, writes a dossier (research.status "queued")
//   script   → writes TWO drafts (different angles, timed beats) from that dossier, a separate critic (script-critic.mjs)
//              picks the better one and it is rewritten with the critic's fixes until it passes (hook 8, story 8,
//              clarity 7; max 2 rewrites). The review is saved on the draft (draft.review) and shown on the idea page.
// Claude may read the account profile and browse the web, but cannot edit files: it replies with JSON and this
// script writes the result back. Time caps: research 15 min, script 10 min. Logs: logs/idea-writer/<idea>-<task>-<time>.jsonl
// Model: the account's auto-builder model, else the shared one (api/config.json → autobuild.model).
// Also: every 30 min, asks the app to sync each account's linked ideas sheet (so new rows arrive with the page closed).
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {accountOf, isArchivedNiche, normalizeNiche} from './reel-options.mjs';
import {STRUCTURES, critiquePrompt, passes, runCritic, runRaw, scriptScore, structureList, words} from './script-critic.mjs';
import {auditPrompt, runAudit} from './fact-audit.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IDEAS = path.join(ROOT, 'ideas');
const LOGS = path.join(ROOT, 'logs', 'idea-writer');
const CONFIG = path.join(ROOT, 'api', 'config.json');
const ACCOUNTS = path.join(ROOT, 'api', 'accounts.json');
const DEFAULT_CLI = path.join(process.env.APPDATA ?? '', 'npm/node_modules/@anthropic-ai/claude-code/bin/claude.exe');
const APP = `http://localhost:${process.env.PORT || 3000}`;
const FORMATS = ['explainer', 'breaking', 'story', 'versus', 'list', 'myth'];
const KINDS = ['verified', 'company-claim', 'allegation', 'forecast', 'unverified', 'wrong'];
const LIMIT = {research: 15, script: 12}; // minutes per Claude run (a script task runs the writer up to 3 times)
const SYNC_EVERY = 30 * 60000;

const log = (...a) => console.log(`[idea-writer ${new Date().toLocaleTimeString()}]`, ...a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readJson = (p) => {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
};
const config = () => readJson(CONFIG)?.autobuild ?? {};
// Re-read before every write: the app may have changed the idea meanwhile.
const patchIdea = (id, fn) => {
  const file = path.join(IDEAS, `${id}.json`);
  const cur = readJson(file);
  if (!cur) return null;
  const next = {...cur, ...fn(cur), updatedAt: new Date().toISOString()};
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(next, null, 2) + '\n');
  fs.renameSync(tmp, file);
  return next;
};
// Is this run still wanted? Cancel (or a new request) changes the status / requestedAt in the idea file.
const stillWanted = (task, cur) => {
  if (task.dry) return true; // test run (--dry-script): never cancelled, never written
  const t = task.kind === 'research' ? cur?.research : cur?.draft;
  return !!t && (t.requestedAt ?? '') === task.at && t.status === (task.kind === 'research' ? 'running' : 'writing');
};
const withStage = (cur, stage) => (cur.stage === stage ? {} : {stage, history: [...(cur.history ?? []), {stage, at: new Date().toISOString()}]});
const str = (v, max) => String(v ?? '').trim().slice(0, max);
const list = (v, n) => (Array.isArray(v) ? v.slice(0, n) : []);

// Oldest queued task first, research or script.
const nextTask = () => {
  if (!fs.existsSync(IDEAS)) return null;
  const tasks = [];
  for (const f of fs.readdirSync(IDEAS)) {
    if (!f.endsWith('.json') || f.startsWith('.')) continue;
    const i = readJson(path.join(IDEAS, f));
    if (i?.research?.status === 'queued') tasks.push({kind: 'research', idea: i, at: i.research.requestedAt ?? ''});
    if (i?.draft?.status === 'queued') tasks.push({kind: 'script', idea: i, at: i.draft.requestedAt ?? ''});
  }
  return tasks.sort((a, b) => a.at.localeCompare(b.at))[0] ?? null;
};

// "auto" = 55 s: reels over ~75 s scored 1–2 points lower in every rating.
const seconds = (len) => (['30', '60', '90'].includes(len) ? Number(len) : 55);
const profileLine = (niche) =>
  `Read niches/${niche}/profile.md, niches/${niche}/style-notes.md and brand/style-notes.md first and follow that account only (angle, audience, hook style, ending).`;

const briefOf = (f) =>
  [
    ['Sheet ID', f.__sheetId], ['Logged in the sheet on (NOT necessarily the news date)', f.date], ['Story', f.story], ['Category', f.category], ['Suggested hook', f.hook],
    ['Central mystery', f.mystery], ['Why it matters', f.why], ['Hidden angle', f.angle], ['Key numbers', f.numbers], ['Companies', f.companies],
    ['Visual idea', f.visual], ['Source 1', f.source1], ['Source 2', f.source2], ['Caveats', f.caveats], ['Notes', f.notes], ['Follow-up of', f.followUpOf],
  ]
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');

// ---- Research --------------------------------------------------------------------------------------

const researchPrompt = (idea) => {
  const niche = normalizeNiche(idea.niche);
  const prev = (idea.researchHistory ?? []).at(-1);
  return [
    `You are the research desk for the "${niche}" Instagram Reels account. ${profileLine(niche)}`,
    '',
    'IDEA FROM THE SHEET (an intake note written by another AI — NOT verified; sources may be missing or wrong; the score is editorial, not factual confidence):',
    briefOf({...idea.fields, __sheetId: idea.sheet?.id}),
    prev ? `\nPREVIOUS RESEARCH (verdict ${prev.verdict}): ${prev.verdictNote ?? ''}\nEvent: ${prev.event ?? ''}` : '',
    idea.research?.note ? `\nTHE USER ASKS YOU TO LOOK INTO: "${idea.research.note}"` : '',
    '',
    'TASK — use WebSearch and WebFetch:',
    '1. Identify the actual underlying event and when it happened (event date, not the sheet date).',
    '2. Find primary sources where they exist (company filings, exchange filings, regulator/ministry releases, official statements), plus independent reporting.',
    '3. Verify every important number and its exact time period. Never invent numbers, quotes, dates or URLs; only list a URL you actually opened or saw in search results.',
    '4. Classify each claim: verified (backed by a primary source or 2+ independent reliable outlets) · company-claim (management says so) · allegation · forecast · unverified · wrong (contradicted by sources). EVIDENCE LEDGER: for every claim also give the source\'s publication date, the EXACT sentence from the source that supports it ("excerpt", copied, max ~40 words), whether that source is primary (filing, exchange/regulator release, company statement, court order) or secondary (news, analysis), and whether any reliable source disputes it ("disputed": a short note, or empty). A claim you cannot quote is "unverified".',
    '5. Name the strongest business mechanism that explains the story, and say whether the original premise still holds today.',
    '6. List what remains uncertain.',
    '7. STORY MATERIAL (the script writer may only use what you find, so dig for it; every item must rest on a claim you list, cite it as C<n>, the 1-based position in "claims"):',
    '   · twists: 1–3 facts a viewer would NOT guess (a contradiction, a hidden player, a reversal, a number that cuts against the obvious story), each with why it surprises and a surprise score 1–10. The expected answer ("they had machines", "profit fell") is not a twist.',
    '   · names: the specific products, brands, companies, places and people a viewer will want named (which medicine, which brand was copied, which bank), verified.',
    '   · winners / losers: who gains and who pays, in rupees where the sources give it.',
    '   · viewerStake: what changes for an ordinary Indian viewer (their money, bill, EMI, health, job, safety), concretely.',
    '   · human: the human relevance: who feels this in real life (customers, shopkeepers, workers, drivers, patients, the viewer), and if the reporting names one, a real person or place a viewer can picture, with its claim. Never invent a person.',
    '   · why: the mechanism behind the twist in one plain sentence (why it happened / why the cover worked / why the price moves), with its claim; a twist without a why scored story 7 at most.',
    '   · obvious: the explanation most viewers would guess from the headline alone. If your best twist/why is that same answer, or generic economics ("costs rose", "competition"), dig further; if nothing deeper is sourced, strength is 5 or less.',
    '   · timeline: what happened, in order (date + event + claim), 3–8 entries; companySays: the official explanation from the company / regulator (or "none given"); disagreements: where reliable sources disagree on facts or causes.',
    '   · causes (CAUSAL INVESTIGATION): what happened in order; what directly caused it; what made it more likely; what the company/regulator says; where sources disagree; what is still unknown. Mark each cause "documented" (a source states it as the cause), "contributing" (sourced pressure, causation not shown) or "interpretation" (analysts / inference). Never present a contributing factor as THE cause.',
    '   · structure: the story type that fits the evidence: ' + Object.keys(STRUCTURES).join(' | ') + ' (mystery = contradiction → clues → hidden mechanism; postmortem = a failure; war = rivals; model = hidden money; won = why X won; bet = strategic bet; shift = a rule or price change).',
    '   · watch: the next dated thing to watch (a hearing, a deadline, a results date, a price revision), with source.',
    '   · proof: real headlines / filing lines / quotes with outlet, date and EXACT wording (they go on screen), plus photos: places or products that would show the story (for a photo search).',
    '   · strength 1–10: how strong a 55 s story this is (a real twist + a viewer stake + named players = 8+; no twist or no stake = 5 or less), with a one-line note.',
    '8. Verdict: "go" (premise holds, the core claims are verified, and there is a real story: strength 6+), "weak" (partly holds, key evidence missing, or no real twist / viewer stake: strength 5 or less), "reject" (premise wrong, misleading, or no credible evidence).',
    '',
    'Reply with ONLY this JSON (no markdown fence, no other text):',
    '{"event": "what actually happened, 1-3 sentences", "eventDate": "YYYY-MM-DD or YYYY-MM or empty", "premise": {"holds": "yes|partly|no", "note": "…"}, "mechanism": "…", "claims": [{"claim": "…", "kind": "verified|company-claim|allegation|forecast|unverified|wrong", "source": "url", "date": "YYYY-MM-DD", "excerpt": "exact supporting sentence", "primary": true, "disputed": "", "note": "…"}], "numbers": [{"value": "₹1,532 crore", "what": "net loss", "period": "Q2 FY27", "source": "url"}], "companies": ["…"], "sources": [{"url": "…", "title": "…", "primary": true}], "uncertainties": ["…"], "story": {"twists": [{"fact": "…", "why": "why a viewer would not guess it", "claim": "C3", "surprise": 8}], "names": [{"name": "…", "what": "…", "claim": "C2"}], "winners": [{"who": "…", "gain": "₹… or how"}], "losers": [{"who": "…", "loss": "₹… or how"}], "viewerStake": "…", "human": {"who": "…", "detail": "…", "claim": "C4"}, "why": {"text": "…", "claim": "C5"}, "obvious": "…", "causes": [{"cause": "…", "status": "documented|contributing|interpretation", "claim": "C6"}], "unknowns": ["…"], "structure": "mystery", "timeline": [{"date": "YYYY-MM", "what": "…", "claim": "C1"}], "companySays": "…", "disagreements": ["…"], "watch": [{"what": "…", "when": "YYYY-MM-DD or month", "source": "url"}], "proof": [{"kind": "headline|filing|quote|statement", "outlet": "…", "date": "…", "text": "exact wording", "url": "…"}], "photos": ["…"], "strength": 7, "strengthNote": "…"}, "verdict": "go|weak|reject", "verdictNote": "one or two sentences why"}',
  ].join('\n');
};

const parseResearch = (j) => {
  const verdict = ['go', 'weak', 'reject'].includes(j.verdict) ? j.verdict : 'weak';
  const url = (u) => (/^https?:\/\/\S+$/i.test(String(u ?? '').trim()) ? String(u).trim().slice(0, 500) : undefined);
  const claims = list(j.claims, 40)
    .map((c) => ({claim: str(c.claim, 500), kind: KINDS.includes(c.kind) ? c.kind : 'unverified', source: url(c.source), date: str(c.date, 20) || undefined, excerpt: str(c.excerpt, 500) || undefined, primary: c.primary === true ? true : c.primary === false ? false : undefined, disputed: str(c.disputed, 300) || undefined, note: str(c.note, 400) || undefined}))
    .filter((c) => c.claim);
  if (!str(j.event, 10) || !claims.length) throw new Error('The research came back incomplete.');
  return {
    event: str(j.event, 1200),
    eventDate: str(j.eventDate, 20),
    premise: {holds: ['yes', 'partly', 'no'].includes(j.premise?.holds) ? j.premise.holds : 'partly', note: str(j.premise?.note, 800)},
    mechanism: str(j.mechanism, 1500),
    claims,
    numbers: list(j.numbers, 20)
      .map((n) => ({value: str(n.value, 80), what: str(n.what, 200), period: str(n.period, 60) || undefined, source: url(n.source)}))
      .filter((n) => n.value),
    companies: list(j.companies, 15).map((c) => str(c, 80)).filter(Boolean),
    sources: list(j.sources, 15)
      .map((s) => ({url: url(s.url), title: str(s.title, 200) || undefined, primary: Boolean(s.primary)}))
      .filter((s) => s.url),
    uncertainties: list(j.uncertainties, 15).map((u) => str(u, 400)).filter(Boolean),
    story: storyOf(j.story, url),
    verdict,
    verdictNote: str(j.verdictNote, 800),
  };
};

// Story material from research (twists, names, stakes, what to watch, proof): what the script is built from.
const storyOf = (st, url) => {
  if (!st || typeof st !== 'object') return undefined;
  const num = (v) => (Number.isFinite(Number(v)) ? Math.max(1, Math.min(10, Math.round(Number(v)))) : undefined);
  return {
    twists: list(st.twists, 3).map((t) => ({fact: str(t.fact, 400), why: str(t.why, 300) || undefined, claim: str(t.claim, 10) || undefined, surprise: num(t.surprise)})).filter((t) => t.fact),
    names: list(st.names, 10).map((n) => (typeof n === 'string' ? {name: str(n, 80)} : {name: str(n.name, 80), what: str(n.what, 160) || undefined, claim: str(n.claim, 10) || undefined})).filter((n) => n.name),
    winners: list(st.winners, 5).map((w) => ({who: str(w.who, 120), gain: str(w.gain, 160) || undefined})).filter((w) => w.who),
    losers: list(st.losers, 5).map((w) => ({who: str(w.who, 120), loss: str(w.loss, 160) || undefined})).filter((w) => w.who),
    viewerStake: str(st.viewerStake, 500) || undefined,
    human: st.human?.who ? {who: str(st.human.who, 200), detail: str(st.human.detail, 400), claim: str(st.human.claim, 20)} : undefined,
    why: st.why?.text ? {text: str(st.why.text, 400), claim: str(st.why.claim, 20)} : undefined,
    obvious: str(st.obvious, 300) || undefined,
    causes: list(st.causes, 6).map((c) => ({cause: str(c.cause, 300), status: ['documented', 'contributing', 'interpretation'].includes(c.status) ? c.status : 'interpretation', claim: str(c.claim, 20) || undefined})).filter((c) => c.cause),
    unknowns: list(st.unknowns, 5).map((u) => str(u, 200)).filter(Boolean),
    structure: STRUCTURES[st.structure] ? st.structure : undefined,
    timeline: list(st.timeline, 8).map((t) => ({date: str(t.date, 20), what: str(t.what, 300), claim: str(t.claim, 20) || undefined})).filter((t) => t.what),
    companySays: str(st.companySays, 400) || undefined,
    disagreements: list(st.disagreements, 5).map((d) => str(d, 300)).filter(Boolean),
    watch: list(st.watch, 4).map((w) => ({what: str(w.what, 240), when: str(w.when, 30) || undefined, source: url(w.source)})).filter((w) => w.what),
    proof: list(st.proof, 5).map((p) => ({kind: str(p.kind, 20) || 'headline', outlet: str(p.outlet, 80), date: str(p.date, 30) || undefined, text: str(p.text, 400), url: url(p.url)})).filter((p) => p.text),
    photos: list(st.photos, 8).map((p) => str(p, 100)).filter(Boolean),
    strength: num(st.strength),
    strengthNote: str(st.strengthNote, 400) || undefined,
  };
};

// ---- Script ----------------------------------------------------------------------------------------

const dossierOf = (idea) => {
  const r = idea.research ?? {};
  const st = r.story ?? {};
  return [
    `Event: ${r.event}${r.eventDate ? ` (${r.eventDate})` : ''}`,
    `Premise: ${r.premise?.holds} — ${r.premise?.note ?? ''}`,
    `Mechanism: ${r.mechanism ?? ''}`,
    'Claims:',
    ...(r.claims ?? []).map((c, i) => `  [C${i + 1}] (${c.kind}${c.primary ? ', primary' : c.primary === false ? ', secondary' : ''}${c.date ? `, ${c.date}` : ''}) ${c.claim}${c.excerpt ? ` — source says: "${c.excerpt}"` : ''}${c.disputed ? ` — DISPUTED: ${c.disputed}` : ''}${c.source ? ` — ${c.source}` : ''}`),
    'Numbers:',
    ...(r.numbers ?? []).map((n) => `  ${n.value} — ${n.what}${n.period ? ` (${n.period})` : ''}${n.source ? ` — ${n.source}` : ''}`),
    (r.uncertainties ?? []).length ? `Uncertain: ${r.uncertainties.join(' | ')}` : '',
    ...(r.story ? [
      'STORY MATERIAL (from research; build the script from these):',
      ...(st.twists ?? []).map((t) => `  Twist${t.surprise ? ` (surprise ${t.surprise}/10)` : ''}: ${t.fact}${t.why ? ` — why it surprises: ${t.why}` : ''}${t.claim ? ` [${t.claim}]` : ''}`),
      (st.names ?? []).length ? `  Names to say: ${st.names.map((n) => `${n.name}${n.what ? ` (${n.what})` : ''}`).join('; ')}` : '',
      (st.winners ?? []).length ? `  Winners: ${st.winners.map((w) => `${w.who}${w.gain ? ` (${w.gain})` : ''}`).join('; ')}` : '',
      (st.losers ?? []).length ? `  Losers: ${st.losers.map((w) => `${w.who}${w.loss ? ` (${w.loss})` : ''}`).join('; ')}` : '',
      st.viewerStake ? `  Viewer stake: ${st.viewerStake}` : '',
      st.human?.who ? `  Human relevance (who feels it; a named person/place only if it strengthens the story): ${st.human.who}${st.human.detail ? ` — ${st.human.detail}` : ''}${st.human.claim ? ` [${st.human.claim}]` : ''}` : '',
      st.obvious ? `  The obvious answer a viewer would guess (the reveal must go beyond it): ${st.obvious}` : '',
      ...(st.causes ?? []).map((c) => `  Cause (${c.status}${c.status === 'documented' ? '' : ': say it as a possibility, not the cause'}): ${c.cause}${c.claim ? ` [${c.claim}]` : ''}`),
      (st.unknowns ?? []).length ? `  Still unknown: ${st.unknowns.join('; ')}` : '',
      st.structure ? `  Suggested structure: ${st.structure} (${STRUCTURES[st.structure].name})` : '',
      ...(st.timeline ?? []).map((t) => `  Timeline ${t.date}: ${t.what}${t.claim ? ` [${t.claim}]` : ''}`),
      st.companySays ? `  Official explanation: ${st.companySays}` : '',
      ...(st.disagreements ?? []).map((d) => `  Sources disagree: ${d}`),
      st.why?.text ? `  Why the twist happened (say it in one plain line): ${st.why.text}${st.why.claim ? ` [${st.why.claim}]` : ''}` : '',
      ...(st.watch ?? []).map((w) => `  Watch: ${w.what}${w.when ? ` (${w.when})` : ''}`),
      ...(st.proof ?? []).map((p) => `  Proof (${p.kind}): ${p.outlet}${p.date ? `, ${p.date}` : ''}: "${p.text}"`),
      st.strength ? `  Story strength: ${st.strength}/10${st.strengthNote ? ` — ${st.strengthNote}` : ''}` : '',
    ] : []),
  ].filter(Boolean).join('\n');
};

// Story structures + escalation (Sprint 1, 2026-11-23): the old fixed Hook → Stakes → Trail → Twist → Why → Payoff
// formula pushed every story through the same shape and let cosmetic "turns" pass. Now the writer picks the structure
// that fits the research, plans a curiosity map, and every beat must be a real development.
const beatsOf = (secs) => {
  const k = secs / 55;
  const t = (n) => Math.round(n * k);
  return [
    `   Pick ONE structure (from the dossier's suggestion or your own judgment of the evidence):\n  ${structureList()}`,
    `   Its six beats map onto these windows (flexible, not timestamps): 0–${t(4)} s · ${t(5)}–${t(12)} s · ${t(13)}–${t(22)} s · ${t(23)}–${t(34)} s · ${t(35)}–${t(46)} s · ${t(47)}–${secs} s. The hook (≤ 12 words) is the first beat's sharpest line; the question is answered after ~60%, never before.`,
    '   ESCALATION: every beat after the hook is a DEVELOPMENT: the viewer learns something new that changes the question (raises the stakes, reveals a cause, reverses an assumption, answers an earlier question) and opens the next question. A line that repeats a fact, adds a second example or only a bigger number is not a development. At least 3 developments; no 15 s without one.',
    '   PAYOFF: the reveal must go beyond the obvious answer in the dossier. Generic economics ("costs rose", "competition got tough") is not a payoff. If the dossier has nothing deeper, say plainly what is known and what is still unknown, and keep the reveal honest.',
    '   HUMAN RELEVANCE: make the viewer feel who it hits (customers, shopkeepers, workers, the viewer). A named person or a dated "what to watch" only when it strengthens the story and is in the dossier; never force one.',
    '   ENDING: earned by the reveal (the consequence, what it reveals about India, or what to watch). Never generic advice, never a summary.',
  ].join('\n');
};

// Evidence gaps from the depth gate, as writing rules (the script is still written; see writeScript).
const gapsOf = (idea) => {
  const r = idea.research;
  const d = r?.depth ?? (r?.status === 'done' ? depthOf(r) : null);
  if (!d || d.ready) return '';
  return `
EVIDENCE GAPS (write the script anyway, but honestly): ${d.missing.join('; ')}. Build the story on the verified claims; say anything unverified or company-claimed as "reportedly" / "company ka kehna hai" / a possibility, never as fact; keep an unverified number off the hook and off screen; for a health / court / fraud story give no advice and no verdict beyond what the sources say.`;
};

const architectPrompt = (idea, dossier) => [
  `You are the STORY ARCHITECT for an Indian business Instagram reel (~55 s, Hinglish). You do not write the script. From the research dossier, choose the strongest story the EVIDENCE supports.`,
  '',
  'RESEARCH DOSSIER:',
  dossier.slice(0, 12000),
  gapsOf(idea),
  '',
  `Choose one structure:\n  ${structureList()}`,
  'Then lay out six beats. Each beat: what the viewer newly learns (a development that changes the question, not a repeat), the claim refs it rests on (C<n>), and the question it leaves open. Say the obvious answer a viewer would guess from the hook, and make the reveal go beyond it using only documented causes; a contributing cause or interpretation must be flagged as such. List the facts to LEAVE OUT (true but they slow the story). If the evidence cannot support a reveal beyond the obvious, say so in "weakness".',
  'Do not use any tools. Reply with ONLY this JSON:',
  '{"structure":"postmortem","obvious":"…","reveal":"…","revealStatus":"documented|contributing|interpretation","beats":[{"beat":"0–4 s","development":"…","claims":["C1"],"question":"…"}],"ending":"…","leaveOut":["…"],"weakness":""}',
].join(String.fromCharCode(10));

const scriptPrompt = (idea, architect = null) => {
  const niche = normalizeNiche(idea.niche);
  const acct = accountOf(niche);
  const r = idea.research ?? {};
  const secs = seconds(acct.length);
  const lang = acct.language === 'english' ? 'English' : 'natural Hinglish (Hindi + English, written in Roman script)';
  const prev = idea.draft?.script && idea.draft?.note ? `\nPREVIOUS DRAFT (rewrite it, applying the change request):\n${idea.draft.script}\n` : '';
  const dossier = dossierOf(idea);
  return [
    `You write Instagram Reel scripts for the "${niche}" account. ${profileLine(niche)}`,
    '',
    'IDEA:',
    briefOf({...idea.fields, __sheetId: idea.sheet?.id}),
    '',
    'RESEARCH DOSSIER (verified by the research desk — your ONLY source of facts):',
    dossier,
    gapsOf(idea),
    architect ? `
STORY ARCHITECT'S SPINE (follow it: same structure, beats, reveal and ending; your job is the words, hooks and rhythm; leave out what it says to leave out; never state a claim more strongly than its status):
${JSON.stringify(architect)}` : '',
    prev,
    idea.draft?.note ? `CHANGE REQUEST FROM THE USER: "${idea.draft.note}"` : '',
    '',
    'RULES:',
    '- State as fact ONLY claims marked verified. Company claims must be attributed ("company kehti hai…"). Forecasts must sound like forecasts. Never use allegations as fact, never use unverified or wrong claims.',
    '- Every number must come from the dossier with its correct period. Do not add facts that are not in the dossier.',
    '- Respect the caveats.',
    '',
    '- Name the specific players the viewer wants (from "Names to say"); give every number its unit and scope (a state-wide or industry-wide total must say so and never read as this one case); write "rupees" in the spoken line for ₹ figures in English.',
    '',
    'TASK:',
    idea.draft?.note
      ? '0. Rewrite the previous draft (one draft) applying the change request.'
      : '0. Write TWO complete drafts with genuinely different angles (e.g. A: follow the money / the culprit; B: open on the viewer’s own consequence). A separate critic will score both and the better one goes forward. Each draft does steps 1–4 below.',
    `1. First plan a CURIOSITY MAP for the draft: six beats, each with what the viewer knows, the new development, and the question it leaves open (the "map" field). Then write 3 hooks (first 2-3 seconds, max 12 words) using at least two different mechanisms: contradiction ("Reliance bhi … bacha nahi paayi. Kyun?"), mystery, unexpected decision, business war, hidden model, or a shock number that opens a question. Each must create unresolved tension, feel relevant to an Indian viewer and be specific (a name, number or place). Never open with setup or a date ("In July…", "With Campa, Reliance…"). No clickbait the script does not pay off.`,
    `2. Write the full spoken script in ${lang}, about ${secs} seconds: HARD LIMIT ${Math.round(secs * 2.7)} words (count them; cut supporting facts and side trips — legal/procedural detours, extra dates, second examples — before cutting story beats), story-first, in these timed beats:\n${beatsOf(secs)}\nFollow your curiosity map. If the story material has no real twist, use the strongest contradiction in the claims and say plainly what is still unknown — never call the expected answer a twist. A cause the dossier marks "contributing" or "interpretation" is said as a possibility ("ek wajah ho sakti hai…"), never as THE cause. No generic news summary. Short spoken sentences, no stage directions, no emojis, no hashtags. Start with hook #1.`,
    `3. Fact-check your own script: list every factual claim or number in it, with the dossier claim it rests on. status "verified" only if it rests on a verified dossier claim (or an attributed company claim / labelled forecast); otherwise "unclear" or "wrong" — and better: remove it from the script. List only what IS in the script: never add an entry for things you removed (mention those in a claim's note if useful). General background with no number (e.g. "X is known for fans") may be "unclear" when the dossier doesn't cover it; numbers, dates and company facts must be "verified".`,
    `4. Pick the reel type: one of ${FORMATS.join(', ')}, and name the structure you used ("structure").`,
    '',
    'Reply with ONLY this JSON (no markdown fence, no other text)' + (idea.draft?.note ? ':' : ', one object per draft in "drafts":'),
    idea.draft?.note ? ONE_DRAFT : `{"drafts": [${ONE_DRAFT.replace('{', '{"angle": "one line: the angle of this draft", ')}, {…the second draft, same fields…}]}`,
  ].join('\n');
};
const ONE_DRAFT = '{"title": "short reel title, max 70 chars", "structure": "mystery", "map": [{"beat": "0–4 s", "knows": "…", "development": "…", "question": "…"}], "hooks": ["…","…","…"], "script": "…", "format": "story", "factChecks": [{"claim": "the line or number as used in the script", "status": "verified|unclear|wrong", "source": "url", "note": "rests on C3"}]}';

// Rewrite the chosen draft with the critic's review (one draft back).
const rewritePrompt = (idea, draft, review) =>
  [
    scriptPrompt({...idea, draft: {...(idea.draft ?? {}), script: draft.script, note: 'Apply the critic review below.'}}),
    '',
    `THE DRAFT TO REWRITE (angle: ${draft.angle ?? 'n/a'}), hooks: ${JSON.stringify(draft.hooks)}`,
    draft.script,
    '',
    `CRITIC REVIEW (scores hook ${review.scores.hook}, story ${review.scores.story}, clarity ${review.scores.clarity}; it must reach hook 8, story 8, clarity 7):`,
    JSON.stringify({notes: review.notes, fixes: review.fixes, strongerHook: review.hook, cut: review.cut}),
    'Apply every fix that stays inside the dossier (if a fix needs a fact the dossier does not have, use the honest wording instead). Keep the timed beats and the word limit. Reply with ONE draft in the JSON format above.',
    // Test runs showed rewrites trading one score for another (hook 5→7 while story 7→6): protect what already works.
    // Root cause, not cosmetics: a weak middle or a predictable reveal is fixed in the story (a new sourced development
    // or a cut), never by a bigger number, a faster line or louder wording.
    'Fix the cause, not the symptom: if the critic says the middle repeats itself or the reveal is predictable, find a real development in the dossier (or cut the stretch); never paper over it with a bigger number or louder wording.',
    `Protect what works: change only the lines the fixes name. Do not restructure the beats or move the twist earlier; the dimensions that already score well (${Object.entries(review.scores).filter(([k, v]) => v >= (k === 'clarity' ? 7 : 8) - 1).map(([k, v]) => `${k} ${v}`).join(', ') || 'none'}) must not get worse.`,
  ].join('\n');

const parseDrafts = (j) => {
  const ds = Array.isArray(j.drafts) ? j.drafts.slice(0, 2) : [j];
  const out = [];
  for (const d of ds) {
    try {
      out.push({...parseScript(d), angle: str(d.angle, 200) || undefined});
    } catch {}
  }
  if (!out.length) throw new Error('The draft came back incomplete.');
  return out;
};

const parseScript = (j) => {
  const hooks = list(j.hooks, 5).map((h) => str(h, 400)).filter(Boolean);
  const script = str(j.script, 20000);
  if (!hooks.length || script.length < 80) throw new Error('The draft came back incomplete.');
  const status = (s) => (['verified', 'unclear', 'wrong'].includes(s) ? s : 'unclear');
  return {
    title: str(j.title, 120),
    hooks,
    hook: 0,
    script,
    format: FORMATS.includes(j.format) ? j.format : 'auto',
    structure: STRUCTURES[j.structure] ? j.structure : undefined,
    map: list(j.map, 8).map((m) => ({beat: str(m.beat, 30), knows: str(m.knows, 300), development: str(m.development, 300), question: str(m.question, 300)})).filter((m) => m.development),
    factChecks: list(j.factChecks, 30).map((c) => ({claim: str(c.claim, 400), status: status(c.status), source: str(c.source, 400) || undefined, note: str(c.note, 400) || undefined})),
  };
};

// ---- Running Claude --------------------------------------------------------------------------------

const jsonOf = (text) => {
  const raw = String(text ?? '').trim().replace(/^```(?:json)?\s*|\s*```$/g, '');
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start < 0 || end < start) throw new Error('Claude did not reply with JSON.');
  return JSON.parse(raw.slice(start, end + 1));
};

const run = (task, model, cli, {prompt: promptOverride, parse, tag} = {}) =>
  new Promise((resolve) => {
    fs.mkdirSync(LOGS, {recursive: true});
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const out = fs.createWriteStream(path.join(LOGS, `${task.idea.id.slice(0, 60)}-${task.kind}${tag ? `-${tag}` : ''}-${stamp}.jsonl`));
    const prompt = promptOverride ?? (task.kind === 'research' ? researchPrompt(task.idea) : scriptPrompt(task.idea));
    // Read-only plus web: Claude researches and replies; it never edits files.
    // Prompt on stdin: dossier + architect spine can pass Windows' 32k command-line limit as an argument.
    const args = ['-p', '--output-format', 'json', '--max-turns', task.kind === 'research' ? '60' : '30', '--allowedTools', 'Read,Glob,Grep,WebSearch,WebFetch', '--disallowedTools', 'Write,Edit,MultiEdit,Bash', ...(model ? ['--model', model] : [])];
    const child = spawn(cli, args, {cwd: ROOT, env: process.env, stdio: ['pipe', 'pipe', 'pipe']});
    child.stdin.on('error', () => {});
    child.stdin.end(prompt);
    let stdout = '';
    child.stdout.on('data', (d) => {
      out.write(d);
      stdout += d;
    });
    child.stderr.on('data', (d) => out.write(d));
    const minutes = LIMIT[task.kind];
    const timer = setTimeout(() => child.kill(), minutes * 60000);
    // Cancelled in the app → stop Claude straight away.
    let cancelled = false;
    const watch = setInterval(() => {
      const cur = readJson(path.join(IDEAS, `${task.idea.id}.json`));
      if (!cur || stillWanted(task, cur)) return; // unreadable mid-write: check again next tick
      cancelled = true;
      child.kill();
    }, 3000);
    child.on('error', (e) => {
      clearTimeout(timer);
      clearInterval(watch);
      out.end();
      resolve({error: `Could not start Claude Code (${e.message}).`});
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      clearInterval(watch);
      out.end();
      if (cancelled) return resolve({cancelled: true});
      try {
        const res = JSON.parse(stdout);
        if (res.is_error) return resolve({error: String(res.result ?? 'Claude reported an error').slice(0, 300)});
        const j = jsonOf(res.result);
        resolve({result: parse ? parse(j) : task.kind === 'research' ? parseResearch(j) : parseScript(j), cost: res.total_cost_usd});
      } catch (e) {
        resolve({error: code === null ? `Took longer than ${minutes} minutes.` : String(e.message).slice(0, 300)});
      }
    });
  });

// Script task: writer (2 drafts) → critic picks → rewrite with the critic's fixes until it passes (max 2 rewrites).
// A rewrite is kept only if the critic scores it at least as high. Never fails because of the critic: without a
// review the first draft goes through as before.
const setProgress = (task, text) => task.dry ? console.log(`  … ${text}`) : patchIdea(task.idea.id, (cur) => (stillWanted(task, cur) ? {draft: {...cur.draft, progress: text}} : {}));
const writeScript = async (task, model, cli) => {
  const idea = task.idea;
  const acct = accountOf(normalizeNiche(idea.niche));
  const language = acct.language === 'english' ? 'english' : 'hinglish';
  const budget = Math.round(seconds(acct.length) * 2.7);
  const brief = dossierOf(idea);
  let cost = 0;
  // Depth gate (softened 2026-11-23 at the creator's request): evidence gaps no longer stop the script. The writer is
  // told what is missing and must word those parts as reported / possible, never as fact; the fact auditor and the
  // approval checks still hold back anything unsupported. Only a "reject" verdict (no true premise) stops writing.
  if (idea.research?.verdict === 'reject' && !idea.draft?.note) return {error: 'Research rejected the premise: there is nothing true to script. Research again with a pointer, or skip the idea.'};
  // Story architect (Sprint 2): picks the strongest evidence-backed story first; the writer only turns it into words,
  // so it can't make a claim true by repeating it, and the critic judges a spine that was chosen on evidence.
  let architect = null;
  if (!idea.draft?.note) {
    setProgress(task, 'Story architect choosing the strongest evidence-backed story…');
    const ar = await runRaw(architectPrompt(idea, brief), {log: path.join(LOGS, `${idea.id.slice(0, 60)}-architect-${Date.now()}.json`)});
    cost += ar.cost ?? 0;
    if (ar.json?.beats?.length) architect = ar.json;
  }
  setProgress(task, idea.draft?.note ? 'Rewriting the draft…' : 'Writing two drafts…');
  const first = await run(task, model, cli, {prompt: architect ? scriptPrompt(idea, architect) : undefined, parse: idea.draft?.note ? (j) => [parseScript(j)] : parseDrafts, tag: 'drafts'});
  if (first.error || first.cancelled) return first;
  cost += first.cost ?? 0;
  const drafts = first.result;
  const scriptOf = (d) => d.script;
  const mapOf = (d) => (d.map ?? []).map((m) => `${m.beat}: knows ${m.knows} → new: ${m.development} → asks: ${m.question}`).join('\n') || undefined;
  setProgress(task, `Critic reading ${drafts.length > 1 ? 'both drafts' : 'the draft'}…`);
  const c1 = await runCritic(critiquePrompt({title: drafts[0].title || idea.fields.story, language, budget, drafts: drafts.map((d) => ({label: [d.angle, d.structure && `structure: ${d.structure}`].filter(Boolean).join(' · '), spine: mapOf(d), script: scriptOf(d)})), brief}),
    {log: path.join(LOGS, `${idea.id.slice(0, 60)}-critic-${Date.now()}.json`)});
  if (!c1.review) return {result: {...drafts[0], review: {error: c1.error}}, cost};
  cost += c1.cost ?? 0;
  let best = drafts[c1.review.best];
  let review = c1.review;
  const other = drafts.length > 1 ? drafts[1 - c1.review.best] : null;
  const rounds = [{at: new Date().toISOString(), kind: 'drafts', scores: c1.review.drafts.map((d) => d.scores), picked: c1.review.best + 1}];
  for (let k = 1; k <= 2 && !passes(review.scores); k++) {
    const cur = readJson(path.join(IDEAS, `${idea.id}.json`));
    if (!cur || !stillWanted(task, cur)) return {cancelled: true};
    setProgress(task, `Rewriting with the critic's fixes (round ${k})…`);
    const rw = await run(task, model, cli, {prompt: rewritePrompt(idea, best, review), parse: parseScript, tag: `rewrite${k}`});
    if (rw.cancelled) return rw;
    if (rw.error) break;
    cost += rw.cost ?? 0;
    setProgress(task, `Critic checking the rewrite (round ${k})…`);
    const c = await runCritic(critiquePrompt({title: rw.result.title || best.title, language, budget, drafts: [{label: best.angle, script: rw.result.script}], brief}));
    if (!c.review) break;
    cost += c.cost ?? 0;
    rounds.push({at: new Date().toISOString(), kind: `rewrite ${k}`, scores: [c.review.scores], kept: scriptScore(c.review.scores) >= scriptScore(review.scores)});
    const gain = scriptScore(c.review.scores) - scriptScore(review.scores);
    if (gain < 0) break; // the rewrite got worse: keep the better one
    best = {...rw.result, angle: best.angle};
    review = c.review;
    if (gain === 0) break; // no progress: another rewrite of the same material won't help (usually the research lacks a twist)
  }
  // Fact auditor (Sprint 1): independent of the critic and allowed to fail a script the critic loves. One repair
  // round with its fixes, then the result is kept on the review (open problems show as a check on the idea).
  setProgress(task, 'Fact auditor checking every claim…');
  let audit = await runAudit(auditPrompt({script: best.script, hooks: best.hooks, dossier: brief}), {log: path.join(LOGS, `${idea.id.slice(0, 60)}-audit-${Date.now()}.json`)});
  cost += audit.cost ?? 0;
  if (audit.result && !audit.result.pass) {
    const cur = readJson(path.join(IDEAS, `${idea.id}.json`));
    if (!cur || !stillWanted(task, cur)) return {cancelled: true};
    setProgress(task, 'Fixing the claims the auditor flagged…');
    const fix = await run(task, model, cli, {prompt: rewritePrompt(idea, best, {...review, fixes: audit.result.problems.map((p) => ({where: p.line, problem: `${p.issue}: ${p.claim}`, fix: p.fix}))}), parse: parseScript, tag: 'audit-fix'});
    if (fix.result) {
      cost += fix.cost ?? 0;
      const again = await runAudit(auditPrompt({script: fix.result.script, hooks: fix.result.hooks, dossier: brief}));
      cost += again.cost ?? 0;
      if (again.result && again.result.problems.length < audit.result.problems.length) {
        best = {...fix.result, angle: best.angle, structure: fix.result.structure ?? best.structure, map: fix.result.map?.length ? fix.result.map : best.map};
        audit = again;
      }
    }
  }
  const hooks = review.hook && !best.hooks.includes(review.hook) && review.scores.hook < 8 ? [...best.hooks, review.hook] : best.hooks;
  return {
    cost,
    result: {
      ...best, hooks,
      review: {
        scores: review.scores, verdict: passes(review.scores) ? 'pass' : 'revise', score: scriptScore(review.scores), words: words(best.script),
        oneLine: review.drafts?.[review.best]?.oneLine ?? review.drafts?.[0]?.oneLine, notes: review.notes, fixes: passes(review.scores) ? [] : review.fixes, rounds,
        structure: review.drafts?.[review.best]?.structure ?? best.structure, developments: review.drafts?.[review.best]?.developments, obvious: review.drafts?.[review.best]?.obvious,
        payoffBeatsObvious: review.drafts?.[review.best]?.payoffBeatsObvious,
        audit: audit.result ? {pass: audit.result.pass, problems: audit.result.problems} : {error: audit.error},
        alternative: other ? {angle: other.angle, title: other.title, scores: c1.review.drafts[1 - c1.review.best]?.scores} : undefined,
        // The writer can only use researched facts: a low story score with no strong twist in research is a research gap.
        needsResearch: review.scores.story < 7 && !(idea.research?.story?.twists ?? []).some((t) => (t.surprise ?? 0) >= 6) ? true : undefined,
      },
    },
  };
};

// Research depth gate (Sprint 2, 2026-11-23): a high story score alone doesn't justify a script. A story is ready only
// when its evidence can carry it; otherwise the idea shows "Needs research" with what's missing and the writer refuses.
const SENSITIVE_RE = /\b(court|fraud|scam|probe|raid|raids|arrest|arrested|fake|counterfeit|death|deaths|died|health|medicine|medicines|drug|drugs|allegation|allegations|alleged|sebi order|cbi)\b/i;
const SENSITIVE = {test: (t) => SENSITIVE_RE.test(t) || /\bED\b/.test(t)}; // ED = Enforcement Directorate (capitals only)
export const depthOf = (r) => {
  const claims = r?.claims ?? [];
  const st = r?.story ?? {};
  const ok = (ref) => {
    const c = claims[Number(String(ref ?? '').replace(/\D/g, '')) - 1];
    return Boolean(c && ['verified', 'company-claim'].includes(c.kind));
  };
  const missing = [];
  if (r?.premise?.holds === 'no' || !claims.some((c) => c.kind === 'verified')) missing.push('the opening claim is not verified');
  const nums = r?.numbers ?? [];
  if (nums.some((n) => !n.source)) missing.push(`${nums.filter((n) => !n.source).length} key number(s) have no source`);
  const devs = [...(st.twists ?? []), ...(st.causes ?? []), ...(st.timeline ?? [])].filter((x) => ok(x.claim)).length;
  if (devs < 2) missing.push('fewer than 2 story developments rest on verified claims');
  const reveal = (st.twists ?? [])[0];
  if (!reveal || !(ok(reveal.claim) || (st.causes ?? []).length)) missing.push('the reveal is neither backed by a verified claim nor marked as interpretation');
  if (!(r?.uncertainties ?? []).length && !(st.unknowns ?? []).length) missing.push('no uncertainties recorded');
  const text = `${r?.event ?? ''} ${claims.map((c) => c.claim).join(' ')}`;
  if (SENSITIVE.test(text) && !claims.some((c) => c.primary && c.kind === 'verified')) missing.push('sensitive story (court / fraud / health) with no verified primary source');
  if (claims.length && !claims.some((c) => c.excerpt)) missing.push('no source excerpts (evidence ledger empty)');
  return {ready: missing.length === 0, missing};
};

const finish = (task, res, model) => {
  const at = new Date().toISOString();
  if (res.cancelled) return;
  patchIdea(task.idea.id, (cur) => {
    if (!stillWanted(task, cur)) return {}; // cancelled while finishing: leave the idea as the app set it
    if (task.kind === 'research') {
      const r = cur.research ?? {};
      if (res.error) return {research: {...r, status: 'failed', error: res.error}, ...withStage(cur, r.prevStage ?? 'idea')};
      return {research: {...r, ...res.result, depth: depthOf(res.result), status: 'done', error: undefined, model: model ?? 'default', doneAt: at, basedOn: cur.hash}, ...withStage(cur, 'researched')};
    }
    if (res.error) return {draft: {...cur.draft, status: 'failed', error: res.error}, ...withStage(cur, cur.draft?.prevStage ?? 'researched')};
    return {
      draft: {...res.result, status: 'done', progress: undefined, model: model ?? 'default', requestedAt: cur.draft?.requestedAt, writtenAt: at, researchVersion: cur.research?.version},
      ...withStage(cur, 'script-ready'),
    };
  });
};

// ---- Background sheet sync -------------------------------------------------------------------------

let lastSync = 0;
const syncSheets = async () => {
  lastSync = Date.now();
  const accounts = readJson(ACCOUNTS)?.accounts ?? {};
  for (const [niche, a] of Object.entries(accounts)) {
    if (!a?.ideasSheet || isArchivedNiche(niche)) continue;
    try {
      const res = await fetch(`${APP}/api/ideas`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({action: 'sync', niche}), signal: AbortSignal.timeout(60000)});
      const d = await res.json().catch(() => ({}));
      log(res.ok ? `synced ${niche}: ${d.added} new, ${d.updated} updated, ${d.unchanged} unchanged` : `sync ${niche} failed: ${d.error ?? res.status}`);
    } catch (e) {
      log(`sync ${niche} skipped: ${e.message}`);
    }
  }
};

// Only one writer runs, so anything still "running" / "writing" at start was cut off (app restart, crash): queue it again.
const requeueInterrupted = () => {
  if (!fs.existsSync(IDEAS)) return;
  for (const f of fs.readdirSync(IDEAS)) {
    if (!f.endsWith('.json') || f.startsWith('.')) continue;
    const i = readJson(path.join(IDEAS, f));
    if (i?.research?.status === 'running') {
      patchIdea(i.id, (cur) => ({research: {...cur.research, status: 'queued'}}));
      log(`re-queued interrupted research ${i.id}`);
    }
    if (i?.draft?.status === 'writing') {
      patchIdea(i.id, (cur) => ({draft: {...cur.draft, status: 'queued'}}));
      log(`re-queued interrupted script ${i.id}`);
    }
  }
};

// Test modes (exit before the worker starts; nothing is written to the idea):
//   node scripts/idea-writer.mjs --print-prompt <ideaId> research|script
//   node scripts/idea-writer.mjs --dry-script <ideaId>   (runs the full script pipeline; saves .cache/dry-script-<id>.json)
{
  const [mode, id, kind] = process.argv.slice(2);
  if (mode === '--dry-full') {
    const idea = readJson(path.join(IDEAS, `${id}.json`));
    const cfg = config();
    const model = accountOf(idea.niche).autobuild?.model || cfg.model || null;
    const t0 = Date.now();
    console.log('  … researching (new research prompt)…');
    const rr = await run({kind: 'research', idea: {...idea, research: {}}, at: '', dry: true}, model, cfg.claudePath || DEFAULT_CLI);
    if (rr.error) {
      console.log(`research error: ${rr.error}`);
      process.exit(1);
    }
    const st = rr.result.story ?? {};
    console.log(`  research: verdict ${rr.result.verdict} · strength ${st.strength ?? '?'} · twists ${(st.twists ?? []).map((t) => `${t.surprise ?? '?'}/10 ${t.fact.slice(0, 90)}`).join(' | ')}`);
    const res = await writeScript({kind: 'script', idea: {...idea, research: {...rr.result, status: 'done', version: 99}, draft: {}}, at: '', dry: true}, model, cfg.claudePath || DEFAULT_CLI);
    fs.writeFileSync(path.join(ROOT, '.cache', `dry-full-${id}.json`), JSON.stringify({research: rr.result, script: res}, null, 2));
    const rv = res.result?.review;
    console.log(res.error ? `error: ${res.error}` : `${((Date.now() - t0) / 60000).toFixed(1)} min · ~$${((res.cost ?? 0) + (rr.cost ?? 0)).toFixed(2)} · ${rv?.verdict ?? 'no review'} · hook ${rv?.scores?.hook} story ${rv?.scores?.story} clarity ${rv?.scores?.clarity} · ${rv?.words} words`);
    console.log(JSON.stringify(rv?.rounds ?? []));
    process.exit(0);
  }
  if (mode === '--print-prompt' || mode === '--dry-script') {
    const idea = readJson(path.join(IDEAS, `${id}.json`));
    if (!idea) {
      console.log(`no idea ${id}`);
      process.exit(1);
    }
    if (mode === '--print-prompt') {
      console.log(kind === 'research' ? researchPrompt(idea) : scriptPrompt({...idea, draft: {}}));
      process.exit(0);
    }
    const cfg = config();
    const t0 = Date.now();
    const res = await writeScript({kind: 'script', idea: {...idea, draft: {}}, at: '', dry: true}, accountOf(idea.niche).autobuild?.model || cfg.model || null, cfg.claudePath || DEFAULT_CLI);
    fs.writeFileSync(path.join(ROOT, '.cache', `dry-script-${id}.json`), JSON.stringify(res, null, 2));
    const rv = res.result?.review;
    console.log(res.error ? `error: ${res.error}` : `${((Date.now() - t0) / 60000).toFixed(1)} min · ~$${(res.cost ?? 0).toFixed(2)} · ${rv?.verdict ?? 'no review'} · hook ${rv?.scores?.hook} story ${rv?.scores?.story} clarity ${rv?.scores?.clarity} · ${rv?.words} words`);
    console.log(JSON.stringify(rv?.rounds ?? []));
    process.exit(0);
  }
}

log('started · research + scripts for the Ideas page · sheet sync every 30 min');
requeueInterrupted();
await sleep(15000); // let the app start first
for (;;) {
  if (Date.now() - lastSync > SYNC_EVERY) await syncSheets();
  const task = nextTask();
  if (!task) {
    await sleep(4000);
    continue;
  }
  const cfg = config();
  const model = accountOf(task.idea.niche).autobuild?.model || cfg.model || null;
  // Start it only if it is still queued (it may have been cancelled a moment ago).
  let started = false;
  patchIdea(task.idea.id, (cur) => {
    const t = task.kind === 'research' ? cur.research : cur.draft;
    if (t?.status !== 'queued' || (t.requestedAt ?? '') !== task.at) return {};
    started = true;
    return task.kind === 'research' ? {research: {...t, status: 'running'}} : {draft: {...t, status: 'writing'}};
  });
  if (!started) continue;
  log(`${task.kind} ${task.idea.id}`);
  const res = task.kind === 'script' ? await writeScript(task, model, cfg.claudePath || DEFAULT_CLI) : await run(task, model, cfg.claudePath || DEFAULT_CLI);
  finish(task, res, model);
  if (res.cancelled) {
    log(`${task.kind} ${task.idea.id} cancelled`);
    continue;
  }
  log(res.error ? `${task.idea.id} ${task.kind} failed: ${res.error}` : `${task.kind} done ${task.idea.id}${res.cost != null ? ` (~$${res.cost.toFixed(2)})` : ''}`);
}
