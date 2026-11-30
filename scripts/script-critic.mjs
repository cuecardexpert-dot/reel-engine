// Shared script critic: scores one or more script drafts (hook / story / clarity) the way the video critic will
// (brand/rating-rubric.md), picks the best, and gives paste-ready fixes for it. Text only, no tools, ~1 min.
// Used by scripts/idea-writer.mjs (2 drafts → pick → rewrite until it passes, before you approve) and by
// scripts/script-review.mjs (the builder's lines.json, before scenes are built).
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PASS = {hook: 8, story: 8, clarity: 7};
export const passes = (s) => Boolean(s) && s.hook >= PASS.hook && s.story >= PASS.story && s.clarity >= PASS.clarity;
// The critic's overall for a script: story and hook weigh most (as in the video rubric).
export const scriptScore = (s) => (s ? +((s.hook * 0.4 + s.story * 0.4 + s.clarity * 0.2)).toFixed(1) : 0);

export const claudeCli = () => {
  let cfg = {};
  try {
    cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'api', 'config.json'), 'utf8'));
  } catch {}
  return {
    cli: cfg.autobuild?.claudePath || path.join(process.env.APPDATA ?? '', 'npm/node_modules/@anthropic-ai/claude-code/bin/claude.exe'),
    model: cfg.rating?.model ?? cfg.autobuild?.model ?? null,
  };
};

export const words = (t) => String(t ?? '').split(/\s+/).filter(Boolean).length;

// Story structures (Sprint 1, 2026-11-23): the beat logic follows the kind of story, not one fixed formula. The writer
// picks one from the research; the critic checks the script follows its causal logic. Windows are for ~55 s.
export const STRUCTURES = {
  mystery: {name: 'Business mystery', beats: ['Contradiction: the thing that should not have happened', 'First clue', 'New complication: the obvious answer fails', 'Hidden mechanism', 'Reveal: the real reason, with its why', 'Bigger implication for the viewer / what to watch']},
  postmortem: {name: 'Failure postmortem', beats: ['The fall, and what they had going for them', 'The first crack (dated)', 'The complication: the advantage that did not help', 'Documented cause(s), kept apart from contributing factors', 'What it reveals about the Indian market', 'What it means next / for the viewer']},
  war: {name: 'Business war', beats: ['The fight and what is at stake for the viewer', 'Move', 'Counter-move', 'The hidden weapon / the real battlefield', 'Who is winning and why (evidence)', 'The next move to watch']},
  model: {name: 'Hidden business model', beats: ['The puzzle: how does this make money / why is it cheap or free', 'The visible business', 'The hidden money', 'The number that proves it', 'Why it works, and its risk', 'What it means for the viewer']},
  won: {name: 'Why X won', beats: ['The surprising winner', 'What everyone assumed', 'The edge nobody saw', 'Proof', 'Why rivals cannot copy it easily', 'What to watch next']},
  bet: {name: 'Strategic bet', beats: ['The bet, and why it looks crazy', 'What they know that others do not', 'The money and the timeline', 'The risk', 'The number that decides it', 'The dated thing to watch']},
  shift: {name: 'Rule / price change', beats: ['What changes for the viewer', 'Who it hits', 'The catch nobody mentions', 'The mechanism', 'Winners and losers', 'What to watch / do, with a date']},
};
export const structureList = () => Object.entries(STRUCTURES).map(([k, v]) => `${k} (${v.name}: ${v.beats.join(' → ')})`).join('\n  ');

/** drafts: [{label, script, spine?}] · brief: research facts the script must stay inside */
export const critiquePrompt = ({title, language = 'english', drafts, brief, budget}) => [
  `You are the strict critic who will later rate the finished Instagram reel (Indian business account), but you get the script first, before any visuals exist. Score honestly against the best Indian business reels on Instagram; most scripts land 5–7. Never round up.`,
  `Title: "${title}". Language: ${language}. Word budget: ~${budget ?? 150} spoken words (~55 s).`,
  '',
  ...drafts.flatMap((d, i) => [`DRAFT ${i + 1}${d.label ? ` (${d.label})` : ''} · ${words(d.script)} words:`, d.spine ? `Story spine:\n${d.spine}\n` : '', d.script, '']),
  'RESEARCH BRIEF (facts, sources, caveats, story material; scripts must stay inside these):',
  String(brief ?? '').slice(0, 9000),
  '',
  'Judge exactly these, the way the video critic does:',
  '- HOOK (first line, first 2 s), weighted: curiosity / unresolved tension 35% (a contradiction, a mystery, an unexpected decision, a business war, a hidden model, or a shock number that opens a question) · viewer relevance 25% (an Indian viewer feels it is about them) · specificity 20% (a name, a number, a place) · spoken simplicity 15% · visual potential 5%. A number is one technique, not a requirement: a great hook without a number beats a mediocre number hook. A setup opener, a date or a vague "this" is weak.',
  '- STORY = escalation + payoff. First list the DEVELOPMENTS: moments where the viewer learns something new that changes the question (raises the stakes, reveals a cause, reverses an assumption, answers an earlier question). A line that repeats an earlier fact, adds a second example, or only adds a bigger number is NOT a development. A 55 s reel needs 3+ real developments, the question answered late (after ~60%), and no stretch of 15 s without one; fewer than 3 caps story at 6.',
  '- PAYOFF GATE: write the answer an interested viewer would guess from the hook alone ("obvious"). If the reveal is that obvious answer, or generic business economics ("losses grew because costs grew", "competition got harder", "demand rose"), story is at most 6, whatever the wording. A great payoff can be a precise, satisfying explanation of a hard question; it must not be predictable.',
  '- STRUCTURE: the script follows the causal logic of its story type (mystery, failure postmortem, business war, hidden model, why X won, strategic bet, rule/price change), not a template with names swapped.',
  '- HUMAN RELEVANCE and an EARNED ENDING: the viewer must feel what it means for real people (customers, workers, shopkeepers, the viewer), and the ending must follow from the reveal (a consequence, what it reveals, or what to watch). A named person or a dated event is welcome only when it strengthens the story and is in the brief; never cap or penalise a strong script for lacking one, and never reward a forced one. Endings of generic advice or a summary are weak.',
  '- CLARITY: a viewer with no background follows it first time; every number has its unit and its scope (a state-wide or industry-wide total must not read as this one case); each number said once; nothing beyond the brief or its caveats; a cause the brief only suggests must sound like a possibility, not a fact.',
  '- LENGTH: flag side trips and lines that repeat; say what to cut to stay near the budget.',
  `Pick the best draft. For it only, give concrete fixes the writer can paste: point at the line, say the problem, give the new line (keep facts inside the brief; if the brief lacks a name or number, say so and suggest honest wording instead of inventing it). Most impactful first, max 5. Offer one stronger hook line if its hook is under ${PASS.hook}.`,
  'Do not use any tools. Reply with ONLY this JSON (integers 1–10; one entry in "drafts" per draft, in order):',
  '{"drafts":[{"scores":{"hook":0,"story":0,"clarity":0},"structure":"mystery|postmortem|war|model|won|bet|shift","developments":["S03 / ~12 s: what the viewer newly learns"],"obvious":"the answer a viewer would guess from the hook","payoffBeatsObvious":true,"oneLine":""}],"best":1,"notes":{"hook":"","story":"","clarity":""},"fixes":[{"where":"line or S03","problem":"","fix":""}],"hook":"a stronger first line, or empty","cut":["what to cut or merge"]}',
].join('\n');

/** Runs Claude headless with no tools; returns {json, cost} or {error}. Shared by the critic and the fact auditor. */
export const runRaw = (prompt, {minutes = 6, log} = {}) =>
  new Promise((resolve) => {
    const {cli, model} = claudeCli();
    // Prompt on stdin (Windows caps a command line at 32k characters; briefs + scripts get close).
    const a = ['-p', '--output-format', 'json', '--disallowedTools', 'Bash,Read,Write,Edit,MultiEdit,Glob,Grep,WebSearch,WebFetch', '--max-turns', '2', ...(model ? ['--model', model] : [])];
    const child = spawn(cli, a, {cwd: ROOT, env: process.env, stdio: ['pipe', 'pipe', 'pipe']});
    child.stdin.on('error', () => {});
    child.stdin.end(prompt);
    let out = '';
    let err = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    const timer = setTimeout(() => child.kill(), minutes * 60000);
    child.on('error', (e) => {
      clearTimeout(timer);
      resolve({error: `could not start Claude Code (${e.message})`});
    });
    child.on('close', () => {
      clearTimeout(timer);
      if (log) {
        try {
          fs.mkdirSync(path.dirname(log), {recursive: true});
          fs.writeFileSync(log, out + (err ? `
${err}` : ''));
        } catch {}
      }
      try {
        const res = JSON.parse(out);
        const text = String(res.result ?? '');
        // Claude refused the run (usage limit, auth…): say so plainly instead of "no usable review".
        if (res.is_error) return resolve({error: /limit/i.test(text) ? `Claude usage limit reached: ${text}` : `Claude error: ${text.slice(0, 160)}`});
        resolve({json: JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)), cost: res.total_cost_usd ?? 0});
      } catch (e) {
        resolve({error: `no usable reply (${(err || out).trim().slice(-160) || e.message})`});
      }
    });
  });

/** The script critic: runs Claude headless with no tools and parses the review. */
export const runCritic = async (prompt, opts = {}) => {
  const res = await runRaw(prompt, opts);
  if (res.error) return {error: res.error.replace('no usable reply', 'no usable review')};
  const j = res.json;
  if (!Array.isArray(j?.drafts) || !j.drafts.length || !j.drafts[0]?.scores) return {error: 'no usable review (no scores)'};
  const best = Math.min(j.drafts.length, Math.max(1, Number(j.best) || 1)) - 1;
  return {review: {...j, best, scores: j.drafts[best].scores}, cost: res.cost};
};
