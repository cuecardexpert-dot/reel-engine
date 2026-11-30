// Story checks that need no rendering: hook strength, story shape (open loop, escalation, re-hooks, ending) and
// what each graphic scene is for. reel-build runs them inside its auto-check; run them early, right after
// story.md + lines.json are written, to catch a flat story before any scene is built:
//   node scripts/story-check.mjs <reel>           → report (exit 1 on errors)
//   node scripts/story-check.mjs --hook "<line>"  → score a hook line (several lines = several args)
// Reels made before these checks (meta.json without "checks": 2) get warnings instead of errors.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const STORY_FIELDS = ['Viewer stake in India', 'Hook (first 2 s)', 'Central question / tension', 'Open loop', 'Escalation', 'Twist / reveal', 'Mechanism in plain words', 'Payoff / ending'];
export const SHOW_KINDS = {
  number: 'a number, amount, % or count on screen',
  name: 'a company, person, product or place name / logo',
  compare: 'two or more things side by side (versus, before/after, bars)',
  proof: 'a real artefact: headline, filing, order, quote, app screen, document',
  place: 'a map or location',
  timeline: 'dates or a sequence over time',
  process: 'how it works: steps, flow, cause → effect',
  punch: 'a one- or two-word beat (allowed sparingly: carries no information)',
};
export const HOOK_PASS = 6; // below → error
export const HOOK_GOOD = 8; // below → warning

const clean = (s = '') => s.replace(/\*/g, '').replace(/\s+/g, ' ').trim();
const words = (s) => clean(s).split(' ').filter(Boolean);

// ---- Hook scorer (0–10) ------------------------------------------------------------------
const NUMBER = /[0-9०-९]|₹|%|\$|\b(lakh|lakhs|crore|crores|million|billion|trillion|thousand|hundred|hazaar|hazar|arab|kharab|double[ds]?|half|halved|triple[ds]?|dugna|doguna|aadha|zero)\b|लाख|करोड़|करोड|हज़ार|हजार|अरब|दोगुना|आधा/i;
const STAKE = /₹|\b(india|india's|indian|indians|bharat|desh|your|you|you're|aap|aapka|aapki|aapke|aapko|tum|tumhara|hum|humara|hamara|hamare|middle[- ]class|taxpayers?|salary|salaries|emi|upi|petrol|diesel|rupee|rupaye|crore|lakh|jobs?|naukri|mumbai|delhi|bengaluru|bangalore|chennai|kolkata|hyderabad|pune|ahmedabad|gujarat|maharashtra|kerala|bihar|punjab)\b|भारत|देश|आप|आपका|आपकी|आपके|हम|हमारा|करोड़|लाख/i;
const TENSION = /\?|\b(why|how|but|yet|gone|crash\w*|bann?\w*|doubl\w*|halv\w*|collaps\w*|secret\w*|nobody|no one|never|lost|loss|losses|shut\w*|kill\w*|wiped|vanish\w*|refus\w*|none|fake|fraud|scam|broke|bankrupt|tripl\w*|overnight|only|just|sirf|kyun|kyon|kaise|lekin|magar|phir bhi|gayab|band|doob\w*|khatam|ulta|sach)\b|क्यों|कैसे|लेकिन|मगर|फिर भी|गायब|बंद|खत्म|डूब/i;
// A contradiction / mystery / reversal word: "Reliance bhi … bacha nahi paayi", "yet", "despite", "chhodkar".
const CONTRA = /\b(but|yet|despite|even|still|instead|only|never|nobody|no one|failed|couldn'?t|can'?t|lost|losing|quit|exit\w*|shut\w*|left|dropped|secret\w*|hidden|real|asli|bhi|phir bhi|lekin|magar|par|nahi|nahin|na(?:hi)? paay\w*|chhod\w*|kyun|ulta|sach)\b|लेकिन|मगर|फिर भी|भी|नहीं|छोड़|असली|उल्टा|सच/i;
const WEAK_OPENER = /^(hi|hey|hello|namaste|namaskar|doston|dosto|friends|welcome|today|aaj (hum|main|mai|ki is)|in this (video|reel)|let'?s (talk|discuss|understand|see)|did you know|so,? (today|guys)|guys|chaliye|toh doston)\b|^(नमस्ते|नमस्कार|दोस्तों|आज हम)/i;
const NOT_NAMES = new Set(['I', 'A', 'An', 'The', 'But', 'And', 'So', 'Or', 'If', 'Why', 'How', 'What', 'When', 'Who', 'This', 'That', 'These', 'It', 'Its', 'Now', 'Then', 'Yes', 'No', 'None', 'Not', 'Ok', 'OK', 'Aur', 'Par', 'Toh', 'Ab', 'Ye', 'Yeh', 'Kya', 'Kyun', 'Lekin', 'Magar', 'Phir']);
let logoNames = null;
const knownNames = () => {
  if (logoNames) return logoNames;
  try {
    const reg = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'logos', 'registry.json'), 'utf8'));
    logoNames = new Set(Object.keys(reg).flatMap((k) => [k, ...k.split('-').filter((p) => p.length > 3)]));
  } catch {
    logoNames = new Set();
  }
  return logoNames;
};
const hasName = (text) => {
  const ws = words(text);
  return ws.some((w, i) => {
    const t = w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '').replace(/'s$/, '');
    if (!t) return false;
    if (/^(India|Indian|Bharat)$/.test(t)) return true;
    if (/^[A-Z]{2,}$/.test(t) && !NOT_NAMES.has(t)) return true; // RBI, SEBI, BEML
    if (knownNames().has(t.toLowerCase())) return true;
    const sentenceStart = i === 0 || /[.!?।:]$/.test(ws[i - 1]);
    return /^\p{Lu}/u.test(t) && !sentenceStart && !NOT_NAMES.has(t);
  });
};

// Hook mechanics (Sprint 1, 2026-11-23): a number is one technique, not a requirement. Weights follow the new critic:
// curiosity / unresolved tension 35% · viewer relevance 25% · specificity (name, number) 20% · spoken simplicity 15% ·
// visual potential 5%. A contradiction or mystery hook with a name, the viewer's stake and a question ("Reliance bhi
// 7-Eleven ko bacha nahi paayi. Aapke mohalle ki dukaan kaise jeeti?") can beat a number hook with no tension.
// Setup openers ("In July…", "With Campa, Reliance…") still cost 4: they scored 3–4 with the critic.
const YOU = /\b(you|your|you're|yours|aap|aapka|aapki|aapke|aapko|aapne|tum|tumhara|tumhari|apna|apni|apne)\b|आप|आपका|आपकी|आपके|आपको|आपने|तुम|अपना|अपनी|अपने/i;
const POCKET = /\b(petrol|diesel|litre|liter|recharge|bill|emi|loan|salary|rent|fees?|price|prices|ticket|medicine|medicines|tax|grocer\w*|biscuit|phone|plan|savings?|fd|sip|insurance|pump)\b|पेट्रोल|डीज़ल|डीजल|लीटर|रिचार्ज|बिल|ईएमआई|सैलरी|किराया|दवा|दवाई|टैक्स|कीमत|दाम/i;
const QUESTION = /\?|\b(why|how|who|what|kyun|kyon|kaise|kaun|kya)\b|क्यों|कैसे|कौन|क्या/i;
export function scoreHook(caption, say = '') {
  const cap = clean(caption);
  const spoken = clean(say) || cap;
  const firstOf = (t) => t.split(/(?<=[.!?।…])\s/)[0] ?? t;
  const lead = (t, n) => words(firstOf(t)).slice(0, n).join(' ');
  const both = `${cap} ${clean(say)}`;
  const parts = {
    numberFirst: NUMBER.test(lead(cap, 6)) || NUMBER.test(lead(spoken, 6)),
    number: NUMBER.test(words(cap).slice(0, 12).join(' ')) || NUMBER.test(words(spoken).slice(0, 12).join(' ')),
    name: hasName(cap),
    you: YOU.test(both) || POCKET.test(both),
    stake: STAKE.test(both),
    question: QUESTION.test(both),
    tension: TENSION.test(both),
    contra: CONTRA.test(firstOf(cap)) || CONTRA.test(firstOf(spoken)),
    short: words(firstOf(cap)).length <= 10,
    weakOpener: WEAK_OPENER.test(cap) || WEAK_OPENER.test(clean(say)) || /^(in|back in|during)\s/i.test(cap) || /^with\s+\p{Lu}/u.test(cap),
  };
  // curiosity 3.5 · relevance 2.5 · specificity 2 · simplicity 1.5 · visual 0.5 = 10
  let score =
    (parts.question ? 2 : 0) + (parts.contra ? 1.5 : parts.tension ? 0.75 : 0) +
    (parts.you ? 2.5 : parts.stake ? 1 : 0) +
    Math.min(2, (parts.numberFirst ? 1.5 : parts.number ? 0.75 : 0) + (parts.name ? 1 : 0)) +
    (parts.short ? 1.5 : 0) +
    (parts.name || parts.number ? 0.5 : 0) -
    (parts.weakOpener ? 4 : 0);
  score = Math.round(Math.max(0, Math.min(10, score)));
  const tips = [];
  if (!parts.contra && !parts.question) tips.push('open a gap: a contradiction ("X bhi … nahi paaya"), a reversal or a mystery');
  if (!parts.name && !parts.number) tips.push('be specific: name the company / person / place, or a shock number');
  else if (!parts.name) tips.push('name the company / person / place');
  if (!parts.you) tips.push('make it the viewer’s own stake: you / your fuel, bill, EMI, recharge, salary');
  if (!parts.question) tips.push('ask the question out loud (why? / who pays? / how?)');
  if (!parts.short) tips.push('first sentence 10 words or fewer');
  if (parts.weakOpener) tips.push('drop the setup opener (no date / "In July…" / "With X, …" / "today"): start on the payoff');
  return {score, parts, tips};
}

// ---- story.md parsing --------------------------------------------------------------------
const field = (text, f) => {
  const m = new RegExp(`^[ \\t]*[-*]?[ \\t]*\\**${f.replace(/[()/]/g, '.')}[^:*\\n]*\\**[ \\t]*:\\**[ \\t]*(.*)$`, 'im').exec(text);
  return (m?.[1] ?? '').trim();
};
const filled = (v) => {
  const x = v.replace(/[*_….\s-]/g, '');
  return x.length >= 8 && !/^(todo|tbd|na|none)$/i.test(x);
};
export function hookOptions(text) {
  const sec = /^#+\s*Hook options[^\n]*\n([\s\S]*?)(?=^#+\s|(?![\s\S]))/im.exec(text)?.[1] ?? '';
  const opts = [...sec.matchAll(/^[ \t]*[-*][ \t]*\**H(\d)\**[ \t]*[:.)\-–][ \t]*(.*\S.*)$/gim)].map((m) => ({n: Number(m[1]), text: m[2].replace(/\s*[·|]\s*(score|chosen)\b.*$/i, '').replace(/^["“]|["”]$/g, '').trim()}));
  const chosen = Number(/chosen\**\s*:?\**\s*H(\d)/i.exec(sec)?.[1] ?? 0) || null;
  return {opts, chosen};
}

// ---- The checks --------------------------------------------------------------------------
// segs: [{id, start (s), secs, kind ('A'|'V'|'S'…|undefined), caption, say, shows}] in play order.
export function checkStory({dir, segs, strict}) {
  const errors = [];
  const warnings = [];
  const info = [];
  const err = (m) => (strict ? errors : warnings).push(m);
  const file = path.join(dir, 'story.md');
  const text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const total = segs.reduce((a, s) => Math.max(a, s.start + s.secs), 0) || 1;
  const byId = new Map(segs.map((s) => [s.id, s]));

  // story.md filled in.
  if (!text) errors.push('story.md missing: write the story spine first (viewer stake in India, hook, tension, open loop, escalation, twist, mechanism, payoff)');
  else {
    const empty = STORY_FIELDS.filter((f) => !filled(field(text, f)));
    const core = empty.filter((f) => f !== 'Open loop');
    if (core.length) errors.push(`story.md: fill in ${core.map((f) => `"${f}"`).join(', ')}`);
    if (empty.includes('Open loop')) err('story.md: add "Open loop": the question planted early and answered late, e.g. `"But that\'s not the strange part" · asked S02 → answered S11`');
  }

  // 1. Hook: three options scored, the opening line is a strong one.
  const opening = segs.filter((s) => s.start < 2.5 && (s.caption || s.say));
  const openCap = opening.map((s) => s.caption).join(' ');
  const openSay = opening.map((s) => s.say).join(' ');
  if (openCap || openSay) {
    const h = scoreHook(openCap, openSay);
    info.push(`hook ${h.score}/10: "${clean(openCap).slice(0, 90)}"${h.tips.length ? ` (${h.tips.join('; ')})` : ''}`);
    if (h.score < HOOK_PASS) err(`hook scores ${h.score}/10 (need ${HOOK_PASS}+): ${h.tips.join('; ')}`);
    else if (h.score < HOOK_GOOD) warnings.push(`hook scores ${h.score}/10: ${h.tips.join('; ')}`);
    if (text) {
      const {opts} = hookOptions(text);
      if (opts.length < 3) err(`story.md: write 3 hook options under "## Hook options" (H1–H3), score them with node scripts/story-check.mjs --hook "…", open with the best (found ${opts.length})`);
      else {
        const scored = opts.map((o) => ({...o, score: scoreHook(o.text).score}));
        const best = Math.max(...scored.map((o) => o.score));
        info.push(`hook options: ${scored.map((o) => `H${o.n} ${o.score}`).join(' · ')}`);
        if (h.score < best - 1) err(`opening scores ${h.score}/10 but a hook option scores ${best}/10: open with the stronger one`);
      }
    }
  }

  // 3. Story shape.
  if (text) {
    const loop = field(text, 'Open loop');
    const asked = /asked\s+(?:in\s+|at\s+)?([A-Za-z][\w-]*)/i.exec(loop)?.[1];
    const answered = /answered\s+(?:in\s+|at\s+)?([A-Za-z][\w-]*)/i.exec(loop)?.[1];
    if (filled(loop)) {
      if (!asked || !answered) err('story.md "Open loop": say where it is asked and answered, like "asked S02 → answered S11"');
      else {
        const a = byId.get(asked);
        const b = byId.get(answered);
        if (!a || !b) err(`story.md "Open loop": scene ${!a ? asked : answered} not found in lines.json`);
        else {
          if (a.start > Math.min(15, total * 0.25)) err(`open loop is asked at ${a.start.toFixed(0)}s (${asked}): plant it in the first quarter (≤ ${Math.min(15, total * 0.25).toFixed(0)}s)`);
          if (b.start < total * 0.6) err(`open loop is answered at ${b.start.toFixed(0)}s (${answered}), ${Math.round((b.start / total) * 100)}% in: hold the answer until the last 40%`);
        }
      }
    }
    const esc = field(text, 'Escalation');
    const beats = esc.split(/\s*(?:;|→|->|\s\d\)\s|\s\d\.\s)\s*/).filter((b) => b.replace(/\W/g, '').length >= 6);
    if (filled(esc) && beats.length < 2) err('story.md "Escalation": list at least 2 beats that each raise the stakes (separate with ;)');
    const pay = field(text, 'Payoff / ending');
    if (/^(in short|in summary|summary|to sum|so basically|recap|overall)/i.test(clean(pay))) err('story.md "Payoff / ending" is a summary: end on the twist, the consequence for the viewer or what to watch next');
  }
  // Re-hooks: a turn (question, contrast, reveal) at least every ~15 s of voice.
  const TURN = /\?|\b(but|yet|however|instead|it gets|turns out|the real|twist|actually|wait|here'?s|except|until|only|lekin|magar|par|asli|ulta|achanak|phir bhi|aur ab|sach|balki|jabki)\b|लेकिन|मगर|पर |असली|उल्टा|अचानक|फिर भी|बल्कि|जबकि/i;
  const turns = segs.filter((s) => TURN.test(`${clean(s.caption)} ${clean(s.say)}`)).map((s) => s.start);
  const marks = [0, ...turns, total];
  let gap = 0;
  let gapAt = 0;
  for (let i = 1; i < marks.length; i++) if (marks[i] - marks[i - 1] > gap) [gap, gapAt] = [marks[i] - marks[i - 1], marks[i - 1]];
  info.push(`re-hooks: ${turns.length} turns · longest gap ${gap.toFixed(0)}s`);
  if (gap > 25) err(`no turn (question, "but", reveal) for ${gap.toFixed(0)}s from ${gapAt.toFixed(0)}s: escalate or flip the expectation every 10–15 s`);
  else if (gap > 15) warnings.push(`no turn for ${gap.toFixed(0)}s from ${gapAt.toFixed(0)}s: consider a re-hook ("but…", a question, a new number)`);
  // Ending: never a summary.
  const last = [...segs].reverse().find((s) => s.caption || s.say);
  if (last) {
    const t = `${clean(last.caption)} ${clean(last.say)}`;
    if (/\b(in short|in summary|to sum (it )?up|so that'?s (the|how|why)|that'?s the story|that was|basically|overall|recap|kul milakar|toh yeh (thi|tha|hai) (kahani|story)|yahi (thi|hai) kahani)\b|कुल मिलाकर|तो यह थी|यही थी/i.test(t)) err(`${last.id}: the last line is a summary ("${clean(last.caption).slice(0, 60)}"): end on the twist, the stake for the viewer or what to watch next`);
  }

  // 4. Every graphic scene says what it shows.
  const graphic = segs.filter((s) => s.kind && s.kind !== 'A');
  let punch = 0;
  let proof = 0;
  const missing = [];
  for (const s of graphic) {
    const m = /^\s*(\w+)\s*:\s*(.+)$/.exec(s.shows ?? '');
    if (!m) {
      missing.push(s.id);
      continue;
    }
    const kind = m[1].toLowerCase();
    if (!SHOW_KINDS[kind]) err(`${s.id}: shows kind "${m[1]}" unknown; use ${Object.keys(SHOW_KINDS).join(' / ')}`);
    if (kind === 'punch') punch += s.secs;
    if (kind === 'proof') proof++;
  }
  if (missing.length) err(`add "shows" in lines.json for ${missing.join(', ')}: what each graphic shows, as "<kind>: <what>" with kind = ${Object.keys(SHOW_KINDS).join(' / ')} (e.g. "number: ₹1.08 → ₹2.03 lakh crore"). No real number, name, comparison or proof = decoration: cut it or rethink it`);
  const gTime = graphic.reduce((a, s) => a + s.secs, 0);
  if (gTime && punch / gTime > 0.2) err(`punch-word scenes take ${Math.round((punch / gTime) * 100)}% of graphic time (max 20%): they carry no information; show a number, name, comparison or proof instead`);
  if (graphic.length && !proof) warnings.push('no "proof" scene: one real artefact (headline, filing, order, quote, app screen) builds trust; add one where it earns it');
  // 5. Spoken numbers (Sprint 3): the voice must say what the caption shows, in a form it can read, at a pace a viewer
  // can absorb. The Hindi voice reads only Devanagari (digits and Latin letters come out garbled or silent; names go
  // through assets/pronunciation.json); a unit on screen (crore, lakh, %) must be said; 3+ numbers in one line is a lot.
  {
    let voice = '';
    try {
      voice = JSON.parse(fs.readFileSync(path.join(dir, 'lines.json'), 'utf8')).voice ?? '';
    } catch {}
    const hindiVoice = /^h[fm]_/.test(voice);
    let dict = {};
    try {
      dict = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'pronunciation.json'), 'utf8')).hindi ?? {};
    } catch {}
    const UNITS = [[/crore/i, /crore|करोड़|करोड/i, 'crore'], [/lakh/i, /lakh|लाख/i, 'lakh'], [/%/, /percent|per cent|प्रतिशत|परसेंट|फ़ीसदी|फीसदी/i, 'percent'], [/billion/i, /billion|बिलियन|अरब/i, 'billion']];
    const unread = [];
    for (const sg of segs) {
      const cap = String(sg.caption ?? '').replace(/\*/g, '');
      let say = String(sg.say || cap);
      if (hindiVoice) {
        for (const k of Object.keys(dict)) say = say.split(k).join(' ');
        const bad = say.match(/[0-9]+|[A-Za-z][A-Za-z'-]*/g);
        if (bad) unread.push(`${sg.id} (${[...new Set(bad)].slice(0, 4).join(', ')})`);
      }
      for (const [onScreen, spoken, name] of UNITS) if (onScreen.test(cap) && !spoken.test(String(sg.say || cap))) warnings.push(`${sg.id}: the caption shows ${name} but the voice never says it ("${String(sg.say).slice(0, 60)}")`);
      const nums = cap.match(/₹\s?\d[\d,.]*(?:\s*(?:crore|lakh|billion|million))?|\d[\d,.]*\s*(?:%|crore|lakh|billion|million)/gi) ?? []; // money, %, unit amounts (not dates or names)
      if (nums.length >= 3) warnings.push(`${sg.id}: ${nums.length} numbers in one line (${nums.slice(0, 4).join(' · ')}): hard to absorb at speaking pace; keep the one that matters, move the rest to the screen or cut`);
    }
    if (unread.length) (strict ? errors : warnings).push(`Hindi voice can't read digits or Latin words in "say": ${unread.join('; ')}. Write numbers as Devanagari words (नब्बे करोड़) and names in Devanagari, or add the name to assets/pronunciation.json`);
  }
  return {errors, warnings, info};
}

// Does what is on screen match the scene's "shows"? items = union of the probe signatures sampled across the scene.
export function verifyShows(shows, items) {
  const m = /^\s*(\w+)\s*:\s*(.+)$/.exec(shows ?? '');
  if (!m) return null;
  const kind = m[1].toLowerCase();
  const texts = items.filter((x) => x[0].startsWith('t:')).map((x) => x[0].slice(2));
  const all = texts.join(' ');
  const imgs = items.filter((x) => x[0].startsWith('img:'));
  const svgs = items.filter((x) => x[0].startsWith('svg:'));
  const nWords = words(all).length;
  if (kind === 'number' && !/[0-9०-९₹%$]/.test(all)) return 'says it shows a number, but no number is on screen';
  if (kind === 'timeline' && !/[0-9०-९]/.test(all)) return 'says it shows a timeline, but no date or year is on screen';
  if (kind === 'name') {
    const want = words(m[2]).map((w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')).filter((w) => w.length >= 3);
    const low = all.toLowerCase();
    if (!imgs.length && !want.some((w) => low.includes(w))) return `says it shows "${m[2]}", but no logo or that name is on screen`;
  }
  if (kind === 'place' && !svgs.length && !imgs.length) return 'says it shows a place, but there is no map or image';
  if (kind === 'proof' && !imgs.length && nWords < 8) return 'says it shows proof, but there is no image and under 8 words of on-screen text (show the real headline / document)';
  if ((kind === 'compare' || kind === 'process') && texts.length + svgs.length < 2) return `says it shows a ${kind}, but there are fewer than 2 items on screen`;
  return null;
}

// Segments from lines.json + the voice manifest (no render): used by the CLI.
export function segsFromFiles(reel) {
  const dir = path.join(ROOT, 'projects', reel);
  const lines = JSON.parse(fs.readFileSync(path.join(dir, 'lines.json'), 'utf8'));
  let manifest = {};
  try {
    manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'vo', lines.voDir ?? reel, 'manifest.json'), 'utf8'));
  } catch {
    /* not voiced yet: estimate */
  }
  const src = fs.existsSync(path.join(dir, 'Reel.tsx')) ? fs.readFileSync(path.join(dir, 'Reel.tsx'), 'utf8') : '';
  const kinds = Object.fromEntries([...src.matchAll(/id:\s*['"]([^'"]+)['"]\s*,\s*kind:\s*['"](\w+)['"]/g)].map((m) => [m[1], m[2]]));
  let t = 0;
  return Object.entries(lines.lines).map(([id, l]) => {
    const secs = typeof manifest[id] === 'number' ? manifest[id] + 0.35 : Math.max(1.2, words(l.say ?? l.line).length / 2.8);
    const seg = {id, start: t, secs, kind: kinds[id] ?? (src ? undefined : 'V'), caption: l.line ?? '', say: l.say ?? '', shows: l.shows};
    t += secs;
    return seg;
  });
}

// ---- CLI ---------------------------------------------------------------------------------
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args[0] === '--hook') {
    for (const h of args.slice(1)) {
      const r = scoreHook(h);
      console.log(`${String(r.score).padStart(2)}/10  ${clean(h)}${r.tips.length ? `\n        → ${r.tips.join('; ')}` : ''}`);
    }
    process.exit(0);
  }
  const reel = args[0];
  if (!reel) {
    console.log('usage: node scripts/story-check.mjs <reel> | --hook "<line>" ["<line>" …]');
    process.exit(1);
  }
  const dir = path.join(ROOT, 'projects', reel);
  const meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
  const r = checkStory({dir, segs: segsFromFiles(reel), strict: (meta.checks ?? 1) >= 2});
  for (const i of r.info) console.log(`  ${i}`);
  for (const e of r.errors) console.log(`  ERROR ${e}`);
  for (const w of r.warnings) console.log(`  warn  ${w}`);
  console.log(r.errors.length ? `story-check: ${r.errors.length} error(s)` : 'story-check: ok');
  process.exit(r.errors.length ? 1 : 0);
}
