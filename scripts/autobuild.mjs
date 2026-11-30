// Auto-builder: turns queued jobs into built reels with no chat needed.
// Watches jobs/*.json for status "inbox" (new reels and revisions from the web app or the API),
// runs Claude Code headless in this folder with CLAUDE.md's rules, and leaves the job "built" for the
// render worker (scripts/worker.mjs). One job at a time, time-capped, with an explicit tool allow-list.
// Config: "autobuild" in api/config.json → {enabled, model, maxMinutes, maxTurns, maxAttempts} (shared), plus per account in
// api/accounts.json → accounts[niche].autobuild {enabled, model}: an account switched off is skipped; its model overrides the shared one.
// Logs: logs/autobuild/<job>-<time>.jsonl (full Claude stream) · job.autobuild.runs (cost, turns) · logs/autobuild/state.json (attempts).
import {spawn, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {JOBS, ROOT, listJobs, patchJob, readJob} from './job-store.mjs';
import {accountOf, describeOptions, isArchivedNiche, normalizeNiche} from './reel-options.mjs';

const LOGS = path.join(ROOT, 'logs', 'autobuild');
const CONFIG = path.join(ROOT, 'api', 'config.json');
const STATE = path.join(LOGS, 'state.json'); // attempt counters live here, not in the job file
const DEFAULT_CLI = path.join(process.env.APPDATA ?? '', 'npm/node_modules/@anthropic-ai/claude-code/bin/claude.exe');

// Tools Claude may use without asking. File edits are confined to this folder by the permission mode;
// shell access is limited to the engine's own commands. No deletes, no git, no installs.
const ALLOWED_TOOLS = [
  'Read', 'Write', 'Edit', 'MultiEdit', 'Glob', 'Grep', 'WebSearch', 'WebFetch',
  'Bash(node:*)', 'Bash(npm run reel:*)', 'Bash(npx tsc:*)', 'Bash(npx remotion:*)', 'Bash(mkdir:*)', 'Bash(ls:*)', 'Bash(cp:*)', 'Bash(grep:*)', 'Bash(head:*)', 'Bash(cat:*)',
];
const DISALLOWED_TOOLS = ['Bash(rm:*)', 'Bash(git:*)', 'Bash(npm install:*)', 'Bash(curl:*)'];

const log = (...a) => console.log(`[autobuild ${new Date().toLocaleTimeString()}]`, ...a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const settings = () => {
  try {
    return {enabled: false, model: null, maxMinutes: 45, maxTurns: 250, maxAttempts: 2, claudePath: null, ...JSON.parse(fs.readFileSync(CONFIG, 'utf8')).autobuild};
  } catch {
    return {enabled: false};
  }
};
// {[jobId]: {key, attempts}}: kept outside jobs/ so other writers can never reset it.
const loadState = () => {
  try {
    return JSON.parse(fs.readFileSync(STATE, 'utf8'));
  } catch {
    return {};
  }
};
const saveState = (st) => {
  fs.mkdirSync(LOGS, {recursive: true});
  fs.writeFileSync(STATE, JSON.stringify(st, null, 2) + '\n');
};
// A revision changes the key, which resets the counter; a new reel gets `maxAttempts` tries.
const keyOf = (job) => `${(job.revisions ?? []).filter((r) => r.status === 'pending').length}|${job.revisions?.length ?? 0}`;

const nextJob = (maxAttempts) => {
  const st = loadState();
  const inbox = listJobs()
    .filter((j) => j.status === 'inbox')
    .sort((a, b) => (a.updatedAt ?? '').localeCompare(b.updatedAt ?? ''));
  for (const job of inbox) {
    // Archived accounts (consumer-tech) are never built.
    if (isArchivedNiche(job.niche ?? 'consumer-tech')) {
      patchJob(job.id, {status: 'failed', stage: 'Account archived', error: 'This account is archived: the engine makes Indian Business reels only.'});
      continue;
    }
    // Accounts with auto-build off wait for a manual "make the pending reels".
    if (accountOf(job.niche).autobuild?.enabled === false) {
      const stage = 'Waiting: auto-build is off for this account';
      if (job.stage !== stage) patchJob(job.id, {stage});
      continue;
    }
    const key = keyOf(job);
    if (st[job.id]?.key !== key) st[job.id] = {key, attempts: 0};
    saveState(st);
    if (st[job.id].attempts < maxAttempts) return job;
    patchJob(job.id, (cur) => ({status: 'failed', stage: 'Auto-build failed', error: cur.error ?? `Auto-build failed ${maxAttempts} times. See logs/autobuild/.`}));
  }
  return null;
};

const promptFor = (job) => {
  const pending = (job.revisions ?? []).filter((r) => r.status === 'pending');
  const task = pending.length
    ? `This is a REVISION of an existing reel (project ${job.project}, composition ${job.compId}). Apply only these requested changes: ${pending.map((r) => `"${r.note}"`).join('; ')}. Leave everything else as it is.`
    : `This is a NEW reel request (title: "${job.title}", language: ${job.language}, theme: ${job.theme}).`;
  const niche = normalizeNiche(job.niche);
  const o = job.options ?? {};
  const optionLines = [
    `Job options (follow "Job options" in CLAUDE.md): ${describeOptions(o)}.`,
    ...(o.notes ? [`Notes from the user (follow them unless they conflict with facts or CLAUDE.md rules): "${o.notes}"`] : []),
    ...(o.fallbacks?.length ? [`These requested options were not available and were replaced; mention it in notes.md: ${o.fallbacks.join('; ')}`] : []),
    ...(o.face === 'me' ? [FACE_SLOTS] : []),
    ...(o.variants?.length ? ['Extra looks are rendered by the worker from the same build: make every scene read well in those themes too (check a still in each).'] : []),
  ];
  return [
    `You are running unattended, started by the Reel Engine job queue. Process ONLY job ${job.id} (file jobs/${job.id}.json).`,
    task,
    `Account: ${niche}. Read niches/${niche}/profile.md and niches/${niche}/style-notes.md (plus brand/style-notes.md) and follow them.`,
    ...optionLines,
    'Follow CLAUDE.md. Use its build loop (it keeps turns and tokens low):',
    pending.length
      ? `- Be quick: a fix round should take minutes, not a full rebuild. Read projects/${job.project}/lines.json, the scenes the notes point at in Reel.tsx, and (for Auto-fix) projects/${job.project}/rating.json; do not read template or engine sources (templates/CATALOG.md has the props) and do not re-research. Make ALL the edits first, then run ONE check that also finishes: npm run reel:build -- ${job.project} --job ${job.id} --finish (each run takes ~3 min; it re-runs only if it reports errors; a run with nothing changed reuses the last check). Open only the stills of the scenes you changed. Never make the reel longer while fixing: if a fix adds a line or a beat, cut the same time elsewhere (the weakest supporting fact). Each Auto-fix item names its owner (research / spine / script / visual / audio / render): fix it at that stage (a weak middle or predictable reveal is fixed in the story or lines, never with motion or a bigger number) and log each in notes.md as defect → root cause → fix → what changed. A BLOCKER line (unsupported claim, misleading label, contradictory figure, fake twist, missing explanation) comes first. Notes starting "Auto-fix" come from the critic's rating of the last version (projects/${job.project}/rating.json has the detail): apply exactly those fixes.`
      : `- Fact-check first (WebSearch; stage: node scripts/job-stage.mjs ${job.id} "Fact-checking…"). Then scaffold: npm run reel:new -- --job ${job.id} --theme <theme from the niche pool>${o.music && o.music !== 'auto' ? '' : ' --music <mood>'}`,
    '- Story first: fill projects/<reel>/story.md (reel:new scaffolds it): viewer stake in India, hook (first 2 s), central question / tension, open loop, escalation, twist / reveal, mechanism in plain words, payoff / ending (per the profile). reel:build refuses to finish while a line is empty.',
    '- Structure + curiosity map (Sprint 1): pick the story structure that fits the research (mystery · postmortem · war · model · won · bet · shift: scripts/script-critic.mjs STRUCTURES; an approved idea script already names one, keep it) and write it in story.md with a six-beat curiosity map: for each beat what the viewer knows, the NEW development, and the question it leaves open. Every beat after the hook must be a real development (a new fact that changes the question: raises the stakes, reveals a cause, reverses an assumption); a repeated fact, a second example or only a bigger number is not one. 3+ developments, none more than 15 s apart. Write the obvious answer a viewer would guess from the hook; the reveal must go beyond it (generic economics like "costs rose" or "competition" is not a payoff).',
    '- Evidence: a cause the research marks contributing or interpretation is said as a possibility ("ek wajah ho sakti hai…"), never as THE cause. The script review runs a separate fact auditor against the idea’s research record: every problem it lists (unsupported, causal overreach, wrong number/scope, claim as fact) must be fixed with its honest wording; it keeps the review at REVISE.',
    '- Human relevance and an earned ending: make the viewer feel who it hits (customers, shopkeepers, workers, the viewer). A named person or a dated "what to watch" only when it strengthens the story and is in the research; never force one in.',
    '- Hook: write 3 genuinely different hook options (H1–H3) in story.md using at least two mechanisms (contradiction "X bhi … nahi paaya. Kyun?", mystery, unexpected decision, business war, hidden model, or a shock number that opens a question), each with tension, the viewer’s relevance and a specific name/number/place, under 12 words, no setup. Score them with node scripts/story-check.mjs --hook "H1" "H2" "H3", rewrite any under 8, open the reel with the best. The hook checker weighs curiosity 35% (a question, a contradiction/reversal), the viewer’s own stake 25% (you / your fuel, bill, EMI, recharge), specificity 20% (a name, a number), a first sentence of 10 words or fewer 15%; a number is optional; it penalises setup openers ("In July…", "With Campa, …", dates, "today"). Model: "₹28 lost a litre. Yet Indian Oil sells more. Why?" S01 is a full-frame hero scene (HeroNumber, VersusSplit, PhotoStage or KineticLine) that is already in motion on frame 0 and shows exactly the shock the first spoken words say (no fade-in, no title card, no logo wall, no presenter); S01 lasts 2–4 s and S02 changes the picture.',
    '- Story shape: plant an open loop in the first quarter ("asked S0x") and answer it only in the last 40% ("answered S1x"); a real development (not just "but/lekin" or a new number) at least every 10–15 s; end on the twist, the stake for the viewer or what to watch next, never a summary.',
    '- Visual story plan (Sprint 3): in scene-plan.md give each scene: what the viewer hears, what they must understand, the visual that shows it fastest, the NEW information it adds, and what moves or changes. The story decides the visuals, not the template list: the frames alone (no voice) should tell the broad sequence. Each key visual appears while its claim is spoken; charts carry unit, period and comparison base (₹ crore, FY26, vs last year).',
    '- Evidence holds (Sprint 3): a real headline, filing or photo that must be read may hold still up to 6.5 s with some negative space: mark it `"hold": true` in lines.json (only on a proof or place scene, max 2 per reel). Everything else keeps a beat every 2–5 s.',
    '- Voice (Sprint 3): the Hindi voice reads only Devanagari: write numbers as words (नब्बे करोड़, पच्चीस प्रतिशत) and names in Devanagari; assets/pronunciation.json respells known names automatically (add any the voice check or critic flags). Say every unit the caption shows (crore, lakh, percent). One money number per line where you can; a line with 3+ is too dense to absorb.',
    '- Evidence (Sprint 2): the job’s idea has a research ledger (claims with the exact source sentence, primary/secondary, disputed); script-review writes it to projects/<reel>/evidence.json and its fact auditor checks lines.json and the screen text against it. A disputed or secondary-only claim is attributed ("report ke mutabik…").',
    '- Photos: only reuse-friendly licences (CC0, CC BY, CC BY-SA, public domain: scripts/photo-fetch.mjs records it); reel:build errors on anything else.',
    '- Every graphic scene gets "shows" in lines.json: "<number|name|compare|proof|place|timeline|process|punch>: <what>". If a scene has no real number, name, comparison or proof to show, it is decoration: cut it, or show my face / a punch-in instead. Use at least one real artefact (headline, filing, order, quote, app screen) as a "proof" scene; punch-word scenes stay under 20% of graphic time.',
    '- After writing story.md + lines.json, run node scripts/story-check.mjs <reel> and fix its errors, then the script review: node scripts/script-review.mjs <reel> (a separate critic reads the spine + lines, ~1 min). Apply its fixes (rewrite the lines it names, take its stronger hook if it is better and true, cut what it says to cut) and run it again until PASS (hook ≥ 8, story ≥ 8, clarity ≥ 7), max 3 rounds; then build with the best version and note the scores in notes.md. Only then build scenes. The story score never passed 7 on any rated reel and every story complaint was a script problem: a twist that is just the expected answer, a hidden name (which medicine / brand / company), an ending of generic advice, a state-wide number that reads as this case.',
    '- Hard length budget: with length "auto", ~55 s of voice (45–62 s; reel:build errors over 65 s): about 150 spoken words in English or 130 in Hinglish, in 10–13 lines. Count before voicing. Reels over 75 s scored 1–2 points lower in every rating.',
    '- Tight by default: One point per beat, at most two supporting facts per point: keep the facts that move the story, drop the ones that only prove you researched it (procedural history, legal back-and-forth, side numbers). Cut, never pad.',
    `- If the story has no real Indian stake or no tension (a foreign event with no consequence for Indians, a press release with no conflict), don't build it: node scripts/job-stage.mjs ${job.id} --fail "<why the story doesn't work>", then stop.`,
    VISUALS,
    '- Write scene-plan.md, lines.json and the scenes in Reel.tsx using templates/CATALOG.md for props. Do not open template sources unless a prop is unclear; do not edit existing templates (a new template file is fine). Run logo-fetch for every company you show.',
    `- Check: npm run reel:build -- <reel> --job ${job.id}. Fix what it reports, including every auto-check ERROR (story.md lines missing, weak hook / no hook options, open loop misplaced, no turn for 25 s, summary ending, missing "shows" or a screen that doesn't show it, empty first frame, a scene opening on a blank frame, a voice line that doesn't sound like its script (respell it in say), text off screen / cut off / in Instagram's bottom zone, frames mostly empty, a graphic with no visual change for more than 5 s, missing logo or file, no source, length off). Read storyboard/check/sheet.jpg once; open a single scene still only if something looks off.`,
    '- Self-review before finishing: go through "Rules learned from ratings" at the top of brand/style-notes.md one by one against sheet.jpg (they are the critic’s most repeated fixes; a V1 that fails one will be sent back), then compare with the rest of brand/style-notes.md (the 2026-11-20 reel-019 row: fill the frame, nothing static over 5 s, vary the visual devices across scenes, icons match their meaning, say each number once, one real hero visual) and with niches/indian-business/style-notes.md. Fix what fails, re-run reel:build, and write a short "Review" section in notes.md (what you checked, what you changed).',
    `- Give the auto-check errors one honest fix round. If one is a false alarm or truly can't be fixed, finish with --qa-ok "<short why>" (it is logged in notes.md). Never use --qa-ok to skip a real problem.`,
    '- Storyboard review before finishing (new reels): node scripts/storyboard-review.mjs <reel> (a critic predicts the six scores from stills with captions, ~1–2 min). If it predicts under 7.5, apply its fixes once (they name scene + change), re-run reel:build, then finish; no second storyboard review. Note the predicted score in notes.md.',
    `- When it passes and the sheet looks right: npm run reel:build -- <reel> --job ${job.id} --finish (sets project/compId/theme + status built; the worker renders). Do NOT render the final video yourself.`,
    'Rules for unattended runs:',
    `- reel:new / reel:build keep "stage" in jobs/${job.id}.json current; use scripts/job-stage.mjs for other stages. Do not hand-edit the job JSON.`,
    '- Never pause for approval or ask questions: nobody is watching. Make the reasonable call and note it in the project notes.md.',
    `- If something truly blocks you (e.g. the facts cannot be verified and the brief is unusable): node scripts/job-stage.mjs ${job.id} --fail "<short, actionable reason>", then stop.`,
    '- For revisions, leave the revision entries "pending": the render worker marks them "done" after it renders the new version.',
    '- Never edit other jobs, anything in raw/, api/config.json, or the "autobuild" field of the job.',
    `- Add revision feedback to niches/${niche}/style-notes.md (or brand/style-notes.md for general craft), per CLAUDE.md.`,
  ].join('\n');
};

// Face "You on camera (record later)": the user records their own face later. Build the reel with real on-camera
// slots now (placeholder silhouette), so the recording drops in without re-editing the story.
// Full-frame visual grammar (2026-11-22): the critic's top complaint on every V1 was "half-empty slideshow":
// small cards in the top third, an empty lower half, the same card style in every scene, no real imagery.
const VISUALS = [
  '- Visual grammar (full frame, not a slideshow): every graphic scene fills the band from the top safe zone down to the captions (y 220–1330). No small card floating in the top third over empty space.',
  '  · Mix scene types, never 3 of the same in a row. Prefer the full-frame family: HeroNumber (the one figure, giant), PhotoStage (a real photo full-bleed: node scripts/photo-fetch.mjs "<place or product>" --name <slug>, use its credit; label it as what it is, never as the specific site in the story unless it is), HeadlineZoom (real headline wording as proof), VersusSplit (rivalry / before-after / you vs them), KineticLine (the twist or punchline as big words synced with at()). Use at least 1 PhotoStage and 1 HeadlineZoom or NewsCard when a real photo / headline exists.',
  '  · Charts and diagrams only when the shape is the point (a trend, a split, a flow); make them big (fill the width), with 2–4 labels, readable on a phone.',
  '  · A visual change every 2–4 s inside long scenes (a number lands, a word highlights, a punch-in), and the next scene already has content on its first frame.',
  '  · One device, once: never show the same prop / card / chart in more than 2 scenes (critic: "the same blister strip five times"); a callback is one short beat. Split any graphic held over 5 s into two beats.',
  '  · Real imagery: at least 2 real photos (PhotoStage) per reel. Check assets/photos/INDEX.md first (ready-made Indian business photos with credits), then photo-fetch for the specific place / product. Photos carry places, products, buildings and people-at-work; numbers go on top of them, not on blank paper.',
  '  · Nothing on top of anything: a stamp, label, chip, VS badge or pip bubble goes in EMPTY space next to what it labels (above, below or beside it), never on a number, a word, a bar, a card edge or a photo. Leave a 24 px gap. The hook number is never cropped by a photo: put the photo below the number, not over it. The auto-check now hit-tests every text and blocks (errors) when text is covered or runs across the edge of a card/photo that is not its own; warnings when a stamp sits on a photo. Fix by moving or shrinking, not by fading. Only a deliberate one (e.g. a FAKE stamp meant to sit on the fake pack) passes with --qa-ok "<why>".',
  '  · Holds: the auto-check counts a beat only when something a viewer notices changes (a number, a card, a chart, a stamp of real size); the host’s lip-sync, source lines and credits don’t count. Any graphic with no such change for over 5 s is an error: add a second beat by ~3 s.',
  '  · Readable and inside the frame: all real text is 28 px+ (sources 28 px bold, chart labels 32 px+, key figures 80 px+), 40 px+ from both side edges. The auto-check blocks text under ~22 px type and text touching an edge.',
  '  · Full frame: graphic scenes fill 70%+ of the band above the captions (the check errors under 60%); every scene has its main element on screen at the cut (errors when it opens nearly empty); never 3 presenter scenes (A or S) in a row (error).',
  '  · These rules are theme-independent: they apply to every theme and to any new look or template. A new style changes colours, type and texture, never sizes below these minimums, fills, gaps or the safe zones.',
  '  · 10/10 target (brand/rating-rubric.md, "What a 9–10 looks like"): the hook frame complete at 0 s with the question on screen; human relevance (a real person or place when the research has one); the twist with its why, beyond the obvious answer; real artefacts; something noticeable changes every 2–4 s; nothing overlapping, small or on an edge. The host and the AI voice are placeholders and get full marks: never cut a host moment to please the critic.',
  '  · Truth on screen: label a photo only as what its library description / Wikimedia title says it shows (a 7-Eleven in Los Angeles is "a 7-Eleven store", never "the first Mumbai store"; use "Representative photo" when it stands in). Every number on screen matches the spoken line of that scene, and every number the voice stresses is shown. The storyboard review lists integrity problems; they block --finish until fixed and the review is re-run.',
  '  · A beat is a change to the main picture (a new card, chart step, photo, map or a hero number 150 px+), not a stamp or a thin bar added to the same frame; the hold check counts only those.',
  '  · Numbers with scope: a state-wide / industry-wide figure gets its scope in the kicker ("UP-wide crackdown"), never reads as this one case. Say "rupees" in the voice for ₹ figures.',
].join(String.fromCharCode(10));

const FACE_SLOTS = [
  'Face: "You on camera (record later)". I will record my face later, so build the on-camera moments now with placeholders:',
  '- On-camera slots where a presenter adds the most: the question to camera right after the hook visual (S02/S03, never S01: the hook frame stays the visual), each turn or twist ("but here’s the catch"), the "what it means for you" beat, and the ending / what to watch. Use kind "A" with <ARoll dur={d} /> (no src: a stand-in cartoon host, Kabir, speaks the line lip-synced to the voice until I record; vary framing and punch, e.g. punch={1.12} on reveals) or kind "S" split scenes (face + a graphic that still carries the number).',
  '- Host shots are short and varied: a full-frame A shot holds 3 s at most (split longer lines into A + a graphic, or use S with the number beside the face); alternate framing (punch={1.12} on reveals, split, bubble); never two A scenes in a row; the ending A shot is ≤ 3 s.',
  '- Target 35–50% on camera (A + S time; reel:build prints it). Graphic scenes that carry numbers stay graphics; add pip: "br" on graphic scenes where the bubble covers no content.',
  '- An on-camera line is something I say to the viewer (a question, a reaction, a plain-words explanation), not a list of numbers. Overlays on A-roll (a small number chip, a logo lower-third) are fine; keep them off the face (top third or a lower-third above the caption band).',
  '- reel:build writes face-shots.md (the lines I must record). Mention the on-camera % in notes.md.',
].join('\n');

const run = (job, cfg) =>
  new Promise((resolve) => {
    fs.mkdirSync(LOGS, {recursive: true});
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const logFile = path.join(LOGS, `${job.id}-${stamp}.jsonl`);
    const out = fs.createWriteStream(logFile);
    const args = [
      '-p', promptFor(job),
      '--output-format', 'stream-json', '--verbose',
      '--permission-mode', 'acceptEdits',
      '--allowedTools', ALLOWED_TOOLS.join(','),
      '--disallowedTools', DISALLOWED_TOOLS.join(','),
      '--max-turns', String(cfg.maxTurns),
      ...(cfg.model ? ['--model', cfg.model] : []),
    ];
    const cli = cfg.claudePath || DEFAULT_CLI;
    const child = spawn(cli, args, {cwd: ROOT, env: process.env});
    let result = null;
    let buffer = '';
    let tools = 0;
    child.stdout.on('data', (d) => {
      out.write(d);
      buffer += d;
      const lines = buffer.split('\n');
      buffer = lines.pop();
      for (const line of lines) {
        try {
          const ev = JSON.parse(line);
          if (ev.type === 'assistant') tools += (ev.message?.content ?? []).filter((c) => c.type === 'tool_use').length;
          if (ev.type === 'result') result = ev;
        } catch {
          /* partial or non-JSON line */
        }
      }
    });
    child.stderr.on('data', (d) => out.write(d));
    // Cancel in the app (job.cancelAt after this run started): stop Claude and everything it started (reel:build, renders).
    const startedAt = Date.now();
    let cancelled = false;
    const watch = setInterval(() => {
      let at;
      try {
        at = readJob(job.id).cancelAt;
      } catch {
        return;
      }
      if (cancelled || !at || Date.parse(at) < startedAt) return;
      cancelled = true;
      log(`${job.id}: cancelled from the app, stopping Claude`);
      if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], {stdio: 'ignore'});
      else child.kill();
    }, 3000);
    const timer = setTimeout(() => {
      log(`${job.id}: time cap (${cfg.maxMinutes} min) reached, stopping Claude`);
      child.kill();
    }, cfg.maxMinutes * 60000);
    child.on('error', (e) => {
      clearTimeout(timer);
      clearInterval(watch);
      out.end();
      resolve({error: `Could not start Claude Code (${e.message}). Is it installed and signed in?`, logFile});
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      clearInterval(watch);
      out.end();
      resolve({code, result, tools, logFile, cancelled});
    });
  });

// Claude's usage limit ("You've hit your 5-hour limit · resets 1am (Asia/Kolkata)") is not a build failure: the job
// keeps its attempts, waits in the queue as "Paused", and the builder sleeps until the reset (2026-11-22: two limit
// stops used up both attempts of a good job overnight).
const LIMIT_RE = /hit your [^·]*limit|usage limit|rate limit|limit reached/i;
const resumeAt = (text) => {
  const m = /resets\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i.exec(String(text ?? ''));
  const now = new Date();
  if (!m) return new Date(now.getTime() + 60 * 60000); // no time given: try again in an hour
  let h = Number(m[1]) % 12;
  if (m[3].toLowerCase() === 'pm') h += 12;
  const at = new Date(now);
  at.setHours(h, Number(m[2] ?? 0), 0, 0); // the engine runs in the creator's time zone (Asia/Kolkata)
  if (at <= now) at.setDate(at.getDate() + 1);
  return new Date(Math.min(at.getTime() + 2 * 60000, now.getTime() + 5.5 * 3600000));
};
let pausedUntil = 0;

log(`started · ${settings().enabled ? 'enabled: watching jobs/ for inbox reels' : 'disabled'}`);
let warned = false;
for (;;) {
  const cfg = settings();
  if (!cfg.enabled) {
    if (!warned) log('idle: set "autobuild": {"enabled": true} in api/config.json to build queued reels automatically');
    warned = true;
    await sleep(15000);
    continue;
  }
  warned = false;
  if (Date.now() < pausedUntil) {
    await sleep(Math.min(60000, pausedUntil - Date.now()));
    continue;
  }
  const job = nextJob(cfg.maxAttempts);
  if (!job) {
    await sleep(10000);
    continue;
  }
  const st = loadState();
  const attempts = (st[job.id].attempts += 1);
  saveState(st);
  patchJob(job.id, {status: 'building', stage: 'Starting Claude…', error: undefined});
  log(`building ${job.id} (attempt ${attempts}): ${job.title}`);
  const t0 = Date.now();
  // This account's model, if set, overrides the shared one.
  const model = accountOf(job.niche).autobuild?.model || cfg.model || null;
  const res = await run(job, {...cfg, model});

  const runInfo = {
    at: new Date().toISOString(),
    attempt: attempts,
    minutes: Math.round((Date.now() - t0) / 6000) / 10,
    turns: res.result?.num_turns ?? null,
    costUsd: res.result?.total_cost_usd ?? null,
    model: model ?? 'default',
    log: path.relative(ROOT, res.logFile),
  };
  const after = patchJob(job.id, (cur) => {
    const autobuild = {runs: [...(cur.autobuild?.runs ?? []), {...runInfo, ...(res.cancelled ? {cancelled: true} : {})}]};
    // Cancelled from the app: the app set the outcome. Undo a "built" that reel:build wrote in the last seconds before the kill.
    if (res.cancelled || (cur.cancelAt && Date.parse(cur.cancelAt) >= t0)) {
      if (cur.status !== 'built' && cur.status !== 'building') return {autobuild};
      const dir = cur.project ? path.join(ROOT, 'projects', cur.project, 'renders') : '';
      const last = Math.max(0, ...(dir && fs.existsSync(dir) ? fs.readdirSync(dir) : []).map((f) => Number(/^v(d+)-/.exec(f)?.[1] ?? 0)));
      return {autobuild, status: last ? 'ready' : 'cancelled', stage: last ? `Cancelled · v${last} kept` : 'Cancelled', error: undefined};
    }
    // The render worker may already have taken the job (built → rendering → ready) by the time Claude exits:
    // that is success too. Only a job still sitting in building/inbox counts as "Claude didn't finish".
    if (['built', 'rendering', 'ready', 'failed'].includes(cur.status)) return {autobuild};
    const why = res.error ?? (res.result?.is_error ? String(res.result.result ?? 'Claude reported an error').slice(0, 300) : 'Claude finished without marking the job built.');
    if (LIMIT_RE.test(why)) {
      const at = resumeAt(why);
      pausedUntil = at.getTime();
      const s2 = loadState();
      if (s2[job.id]) s2[job.id].attempts = Math.max(0, s2[job.id].attempts - 1); // the limit doesn't use up an attempt
      saveState(s2);
      const hhmm = at.toLocaleTimeString('en-IN', {hour: 'numeric', minute: '2-digit'});
      return {autobuild, status: 'inbox', stage: `Paused: Claude usage limit · resumes about ${hhmm}`, error: undefined};
    }
    const failed = attempts >= cfg.maxAttempts;
    return {autobuild, status: failed ? 'failed' : 'inbox', stage: failed ? 'Auto-build failed' : 'Retrying…', error: why};
  });
  if (res.cancelled) log(`${job.id}: cancelled`);
  else if (after.status === 'failed') log(`${job.id} failed: ${after.error}`);
  else if (after.status === 'inbox' && pausedUntil > Date.now()) log(`${job.id}: Claude usage limit → paused until ${new Date(pausedUntil).toLocaleString('en-IN')}`);
  else if (after.status === 'inbox') log(`${job.id}: ${after.error} → retrying`);
  else log(`built ${job.id} in ${runInfo.minutes} min, ${runInfo.turns} turns${runInfo.costUsd != null ? `, ~$${runInfo.costUsd.toFixed(2)}` : ''}`);
}
