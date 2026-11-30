// Telegram bot (runs with the app): morning ideas digest + "Make this" buttons + simple commands.
//  • Every morning at telegram.digestTime (default "08:30", this PC's clock) it sends the top 3–5 ideas from each
//    account that has an ideas sheet: new-from-the-sheet first, then priority / MAKE / score; stale ones are left out
//    and an idea is never sent twice.
//  • 🎬 Make this → autopilot for that idea: research → script → approve → reel (each step through the app's own API,
//    so every gate still applies). If a gate fails (e.g. a fact-check), it stops and tells you why; nothing is forced.
//    The finished reel arrives by itself (the render worker sends it).
//  • ⏭ Skip → moves the idea to Skipped.
//  • Commands: /ideas (digest now) · /status · /help. Only the linked chat (telegram.chatId) is obeyed.
// State: logs/telegram/state.json (update offset, last digest day, ideas already sent, autopilot runs).
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, listJobs} from './job-store.mjs';
import {isArchivedNiche} from './reel-options.mjs';
import {telegramCfg} from './telegram.mjs';
import {stakeScore} from '../web/src/lib/idea-stake.mjs';

const APP = 'http://localhost:3000';
const DIR = path.join(ROOT, 'logs', 'telegram');
const STATE = path.join(DIR, 'state.json');
const PRIORITY = ['RECORD TODAY', 'RECORD NEXT', 'THIS WEEK', 'BACKLOG', 'EVERGREEN', 'WATCH'];

const log = (...a) => console.log(`[telegram ${new Date().toLocaleTimeString()}]`, ...a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const loadState = () => {
  try {
    return {offset: 0, digestDay: '', sent: [], autopilot: {}, ...JSON.parse(fs.readFileSync(STATE, 'utf8'))};
  } catch {
    return {offset: 0, digestDay: '', sent: [], autopilot: {}};
  }
};
const saveState = (s) => {
  fs.mkdirSync(DIR, {recursive: true});
  fs.writeFileSync(STATE, JSON.stringify(s, null, 2) + '\n');
};
let state = loadState();

const tg = async (method, body) => {
  const cfg = telegramCfg();
  const res = await fetch(`https://api.telegram.org/bot${cfg.token}/${method}`, {
    method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body ?? {}), signal: AbortSignal.timeout(70000),
  });
  const d = await res.json().catch(() => ({}));
  if (!d.ok) throw new Error(`${method}: ${d.description ?? res.status}`);
  return d.result;
};
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const say = (text, extra = {}) => tg('sendMessage', {chat_id: telegramCfg().chatId, text, parse_mode: 'HTML', disable_web_page_preview: true, ...extra});

const app = async (p, body) => {
  const res = await fetch(`${APP}${p}`, body ? {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)} : {});
  const d = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(d.error ?? `HTTP ${res.status}`);
  return d;
};
const accounts = () => {
  try {
    return Object.entries(JSON.parse(fs.readFileSync(path.join(ROOT, 'api', 'accounts.json'), 'utf8')).accounts ?? {}).filter(([n, a]) => a?.ideasSheet && !isArchivedNiche(n)).map(([n]) => n);
  } catch {
    return [];
  }
};

// ---- Digest ----------------------------------------------------------------------------------------
const ageDays = (d) => {
  const t = Date.parse(d);
  return Number.isNaN(t) ? null : Math.max(0, Math.floor((Date.now() - t) / 86400000));
};
const isStale = (i) => {
  const d = ageDays(i.fields.date);
  if (d === null || i.fields.contentType === 'HISTORICAL' || i.fields.priority === 'EVERGREEN') return false;
  return d > (i.fields.contentType === 'BREAKING' || i.fields.priority === 'RECORD TODAY' ? 3 : 14);
};
const rank = (p) => (PRIORITY.indexOf(p) < 0 ? PRIORITY.length : PRIORITY.indexOf(p));

const pick = (ideas, n = 5) => {
  const fresh = (i) => Date.now() - Date.parse(i.importedAt ?? 0) < 36 * 3600000;
  return ideas
    .filter((i) => ['idea', 'shortlisted'].includes(i.stage) && !i.mergedInto && !i.jobId && !isStale(i) && !state.sent.includes(i.id))
    .filter((i) => (i.fields.verdict ?? '').toUpperCase() !== 'SKIP' && i.check?.state !== 'duplicate')
    // Viewer stake (idea-stake.mjs, same as the app's "Best first") in bands of 5, then priority / MAKE.
    .sort((a, b) => Number(fresh(b)) - Number(fresh(a)) || Math.round(stakeScore(b.fields).score / 5) - Math.round(stakeScore(a.fields).score / 5) ||
      rank(a.fields.priority) - rank(b.fields.priority) || Number(b.fields.verdict === 'MAKE') - Number(a.fields.verdict === 'MAKE'))
    .slice(0, n);
};

const card = (i) => {
  const f = i.fields;
  const new_ = Date.now() - Date.parse(i.importedAt ?? 0) < 36 * 3600000;
  const lines = [
    `${new_ ? '🆕 ' : ''}<b>${esc(f.story)}</b>`,
    `<i>${esc([f.priority, f.verdict, `stake ${stakeScore(f).score}`, f.category].filter(Boolean).join(' · '))}</i>`,
    f.hook && `\n🎣 ${esc(f.hook)}`,
    f.why && `\n<b>Why it matters:</b> ${esc(f.why)}`,
    f.angle && `<b>Hidden angle:</b> ${esc(f.angle)}`,
    f.numbers && `<b>Numbers:</b> ${esc(f.numbers)}`,
    f.caveats && `<b>Caveat:</b> ${esc(f.caveats.slice(0, 220))}${f.caveats.length > 220 ? '…' : ''}`,
    `\n<code>${esc(i.sheet?.id ?? i.id)}</code>`,
  ].filter(Boolean);
  return lines.join('\n').slice(0, 4000);
};
const buttons = (id) => ({inline_keyboard: [[{text: '🎬 Make this', callback_data: `make:${id}`}, {text: '⏭ Skip', callback_data: `skip:${id}`}]]});

const sendDigest = async (manual = false) => {
  let total = 0;
  for (const niche of accounts()) {
    const {ideas} = await app(`/api/ideas?niche=${niche}`);
    const top = pick(ideas);
    const fresh = ideas.filter((i) => Date.now() - Date.parse(i.importedAt ?? 0) < 24 * 3600000).length;
    const making = listJobs().filter((j) => j.niche === niche && ['inbox', 'building', 'built', 'rendering'].includes(j.status)).length;
    if (!top.length) {
      if (manual) await say('No new ideas to suggest right now.');
      continue;
    }
    await say(`☀️ <b>${top.length} ideas for today</b>\n${fresh} new from the sheet in the last 24 h · ${making} reel${making === 1 ? '' : 's'} in the making.\nTap <b>🎬 Make this</b> and the reel is researched, scripted and made for you.`);
    for (const i of top) {
      await say(card(i), {reply_markup: buttons(i.id)});
      state.sent = [...state.sent, i.id].slice(-500);
      total++;
    }
  }
  saveState(state);
  return total;
};

// ---- Autopilot: research → script → approve → reel -------------------------------------------------
const step = async (id) => {
  const run = state.autopilot[id];
  const i = await app(`/api/ideas/${id}`);
  const title = esc(i.fields.story.slice(0, 90));
  const stop = async (why) => {
    delete state.autopilot[id];
    await say(`⚠️ <b>${title}</b>\nStopped: ${esc(why)}\nOpen the idea in the app to fix it, then tap Make this again.`);
  };
  if (i.jobId) {
    delete state.autopilot[id];
    return say(`🎬 <b>${title}</b>\nThe reel is being made now. It will arrive here when it's ready.`);
  }
  if (i.mergedInto) return stop('this idea was merged into another one.');
  const r = i.research?.status;
  const d = i.draft?.status;
  if (['queued', 'running'].includes(r) || ['queued', 'writing'].includes(d)) return; // Claude is on it
  if (r !== 'done') {
    if (r === 'failed' && run.researched) return stop(i.research?.error ?? 'research failed.');
    await app(`/api/ideas/${id}`, {action: 'research'});
    run.researched = true;
    return say(`🔎 <b>${title}</b>\nResearching and fact-checking…`);
  }
  if (i.research.verdict === 'reject') return stop(i.research.verdictNote ?? 'research says the premise does not hold.');
  if (d !== 'done') {
    if (d === 'failed' && run.wrote) return stop(i.draft?.error ?? 'script writing failed.');
    await app(`/api/ideas/${id}`, {action: 'write'});
    run.wrote = true;
    return say(`✍️ <b>${title}</b>\nResearch checks out${i.research.verdict === 'weak' ? ' (marked weak — worth a look)' : ''}. Writing the script…`);
  }
  if (!i.approved) {
    try {
      await app(`/api/ideas/${id}`, {action: 'approve'});
    } catch (e) {
      return stop(`the script can't be approved yet — ${e.message}`);
    }
  }
  await app(`/api/ideas/${id}`, {action: 'make'});
  delete state.autopilot[id];
  await say(`🎬 <b>${title}</b>\nScript approved. The reel is being made now and will arrive here when it's ready.`);
};

const driveAutopilot = async () => {
  for (const id of Object.keys(state.autopilot)) {
    try {
      await step(id);
    } catch (e) {
      log(`autopilot ${id}: ${e.message}`);
      if (++state.autopilot[id].errors >= 5) {
        delete state.autopilot[id];
        await say(`⚠️ Autopilot gave up on <code>${esc(id)}</code>: ${esc(e.message)}`).catch(() => {});
      }
    }
    saveState(state);
  }
};

// ---- Updates ---------------------------------------------------------------------------------------
const status = () => {
  const jobs = listJobs();
  const by = (s) => jobs.filter((j) => s.includes(j.status));
  const active = by(['inbox', 'building', 'built', 'rendering']);
  const auto = Object.keys(state.autopilot);
  return [
    '<b>Reel Engine</b> is running.',
    `In the making: ${active.length}${active.length ? '\n' + active.map((j) => `• ${esc(j.title)} — ${esc(j.stage ?? j.status)}`).join('\n') : ''}`,
    `Ideas on autopilot: ${auto.length}${auto.length ? ` (${auto.map(esc).join(', ')})` : ''}`,
    `Failed reels: ${by(['failed']).length}`,
  ].join('\n');
};

const handle = async (u) => {
  const chatId = telegramCfg().chatId;
  if (u.callback_query) {
    const q = u.callback_query;
    if (q.message?.chat?.id !== chatId) return;
    const [act, id] = String(q.data ?? '').split(':');
    const strip = () => tg('editMessageReplyMarkup', {chat_id: chatId, message_id: q.message.message_id, reply_markup: {inline_keyboard: []}}).catch(() => {});
    if (act === 'make') {
      if (state.autopilot[id]) return tg('answerCallbackQuery', {callback_query_id: q.id, text: 'Already on it'});
      state.autopilot[id] = {at: new Date().toISOString(), errors: 0};
      saveState(state);
      await tg('answerCallbackQuery', {callback_query_id: q.id, text: 'On it 🎬'});
      await strip();
      return driveAutopilot();
    }
    if (act === 'skip') {
      try {
        const res = await fetch(`${APP}/api/ideas/${id}`, {method: 'PATCH', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({stage: 'skipped', skipReason: 'Skipped from Telegram'})});
        if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? `HTTP ${res.status}`);
        await tg('answerCallbackQuery', {callback_query_id: q.id, text: 'Skipped'});
        await strip();
      } catch (e) {
        await tg('answerCallbackQuery', {callback_query_id: q.id, text: `Could not skip: ${e.message}`.slice(0, 190)});
      }
    }
    return;
  }
  const m = u.message;
  if (!m || m.chat?.id !== chatId) return;
  const text = (m.text ?? '').trim().toLowerCase();
  if (text.startsWith('/ideas')) {
    const n = await sendDigest(true);
    if (!n) await say('Nothing new to suggest right now.');
  } else if (text.startsWith('/status')) await say(status());
  else await say('Commands:\n/ideas — today\'s best ideas now\n/status — what\'s being made\n\nEvery morning I send the top ideas. Tap 🎬 Make this and the reel is made; it arrives here when ready.');
};

const poll = async () => {
  const ups = await tg('getUpdates', {offset: state.offset, timeout: 50, allowed_updates: ['message', 'callback_query']});
  for (const u of ups) {
    state.offset = u.update_id + 1;
    saveState(state);
    await handle(u).catch((e) => log(`update failed: ${e.message}`));
  }
};

// ---- Main ------------------------------------------------------------------------------------------
const today = () => new Date().toLocaleDateString('en-CA');
const digestDue = () => {
  const [h, m] = String(telegramCfg()?.digestTime ?? '08:30').split(':').map(Number);
  const now = new Date();
  return state.digestDay !== today() && now.getHours() * 60 + now.getMinutes() >= h * 60 + (m || 0);
};

log('started · morning digest + Make this buttons');
let lastDrive = 0;
for (;;) {
  const cfg = telegramCfg();
  if (!cfg?.enabled || !cfg.token || !cfg.chatId) {
    await sleep(30000);
    continue;
  }
  try {
    if (digestDue()) {
      // Marked done only after it went out, so a not-yet-ready app (just after boot) retries next loop.
      const n = await sendDigest();
      state.digestDay = today();
      saveState(state);
      log(`digest sent (${n} ideas)`);
    }
    if (Date.now() - lastDrive > 30000) {
      lastDrive = Date.now();
      await driveAutopilot();
    }
    await poll();
  } catch (e) {
    log(`error: ${e.message}`);
    await sleep(10000);
  }
}
