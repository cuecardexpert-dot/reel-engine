// Sends finished reels to the Telegram bot (config: "telegram" in api/config.json → {enabled, token, chatId}).
// The render worker calls sendReel() after a job turns "ready"; a Telegram problem never fails the render.
// Bots can upload at most 50 MB: bigger renders get a phone copy (2-pass H.264 sized to ~48 MB) in
// .cache/telegram/. The master file in renders/ is never touched.
// CLI:
//   node scripts/telegram.mjs --link            after you send /start to the bot: saves your chat id
//   node scripts/telegram.mjs --test            sends a test message
//   node scripts/telegram.mjs --send <jobId>    (re)sends that job's latest render
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONFIG = path.join(ROOT, 'api', 'config.json');
const BIN = path.join(ROOT, 'node_modules', '@remotion', 'compositor-win32-x64-msvc');
const LIMIT = 49 * 1024 * 1024;
const TARGET = 47 * 1024 * 1024;

const readCfg = () => JSON.parse(fs.readFileSync(CONFIG, 'utf8'));
export const telegramCfg = () => {
  try {
    return readCfg().telegram ?? null;
  } catch {
    return null;
  }
};

const api = async (token, method, body) => {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {method: 'POST', body, signal: AbortSignal.timeout(10 * 60000)});
  const d = await res.json().catch(() => ({}));
  if (!d.ok) throw new Error(`Telegram ${method}: ${d.description ?? res.status}`);
  return d.result;
};
const form = (fields) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) if (v != null) f.append(k, v);
  return f;
};

export const probe = (file) => {
  const r = spawnSync(path.join(BIN, 'ffprobe.exe'), ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', file], {encoding: 'utf8'});
  const j = JSON.parse(r.stdout || '{}');
  return {duration: Number(j.format?.duration) || 0, width: j.streams?.[0]?.width, height: j.streams?.[0]?.height};
};

// Under the limit: send the master as is. Over: 2-pass encode to fit, same size/fps, AAC 160k.
export const phoneCopy = (file, duration) => {
  if (fs.statSync(file).size <= LIMIT) return file;
  const dir = path.join(ROOT, '.cache', 'telegram');
  fs.mkdirSync(dir, {recursive: true});
  const out = path.join(dir, `${path.basename(path.dirname(path.dirname(file)))}-${path.basename(file)}`);
  if (fs.existsSync(out) && fs.statSync(out).mtimeMs > fs.statSync(file).mtimeMs && fs.statSync(out).size <= LIMIT) return out;
  const kbps = Math.floor((TARGET * 8) / 1000 / duration) - 160;
  const ff = path.join(BIN, 'ffmpeg.exe');
  const log = path.join(dir, 'pass');
  const common = ['-y', '-i', file, '-c:v', 'libx264', '-preset', 'slow', '-b:v', `${kbps}k`, '-pix_fmt', 'yuv420p', '-passlogfile', log];
  const p1 = spawnSync(ff, [...common, '-pass', '1', '-an', '-f', 'mp4', 'NUL'], {encoding: 'utf8'});
  if (p1.status !== 0) throw new Error(`phone copy pass 1 failed: ${p1.stderr.slice(-300)}`);
  const p2 = spawnSync(ff, [...common, '-pass', '2', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out], {encoding: 'utf8'});
  if (p2.status !== 0) throw new Error(`phone copy pass 2 failed: ${p2.stderr.slice(-300)}`);
  for (const f of fs.readdirSync(dir)) if (f.startsWith('pass')) fs.rmSync(path.join(dir, f), {force: true});
  return out;
};

export const sendVideo = async (file, caption) => {
  const cfg = telegramCfg();
  if (!cfg?.enabled || !cfg.token || !cfg.chatId) return {skipped: !cfg?.chatId ? 'no chat linked (node scripts/telegram.mjs --link)' : 'off'};
  const meta = probe(file);
  const send = phoneCopy(file, meta.duration);
  const blob = new Blob([fs.readFileSync(send)], {type: 'video/mp4'});
  const body = form({
    chat_id: String(cfg.chatId), caption: caption.slice(0, 1024), supports_streaming: 'true',
    duration: String(Math.round(meta.duration)), width: meta.width && String(meta.width), height: meta.height && String(meta.height),
  });
  body.append('video', blob, path.basename(file));
  const msg = await api(cfg.token, 'sendVideo', body);
  return {messageId: msg.message_id, compressed: send !== file, mb: Math.round(fs.statSync(send).size / 1048576)};
};

// Called by the worker after a job is ready: every look of this version, one message each.
export const sendText = async (text) => {
  const cfg = telegramCfg();
  if (!cfg?.enabled || !cfg.token || !cfg.chatId) return {skipped: !cfg?.chatId ? 'no chat linked (node scripts/telegram.mjs --link)' : 'off'};
  const msg = await api(cfg.token, 'sendMessage', form({chat_id: String(cfg.chatId), text: text.slice(0, 4000)}));
  return {messageId: msg.message_id};
};

export const sendReel = async (job, files, version) => {
  const results = [];
  for (const file of files) {
    const theme = /v\d+-(.+)\.mp4$/.exec(path.basename(file))?.[1] ?? '';
    const caption = [`🎬 ${job.title ?? job.project}`, `v${version}${theme ? ` · ${theme}` : ''} · ${job.project}`].join('\n');
    results.push({file: path.relative(ROOT, file), ...(await sendVideo(file, caption))});
  }
  return results;
};

// ---- CLI ----
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, arg] = process.argv.slice(2);
  const cfg = telegramCfg();
  if (!cfg?.token) throw new Error('No telegram.token in api/config.json');
  if (cmd === '--link') {
    const ups = await api(cfg.token, 'getUpdates', form({timeout: '0'}));
    const chat = ups.map((u) => u.message?.chat).filter(Boolean).at(-1);
    if (!chat) {
      console.log('No messages yet: open t.me/garryreelbot, press Start (or send any message), then run this again.');
    } else {
      const c = readCfg();
      c.telegram = {...c.telegram, chatId: chat.id};
      fs.writeFileSync(CONFIG, JSON.stringify(c, null, 2) + '\n');
      console.log(`linked chat ${chat.id} (${chat.type})`);
    }
  } else if (cmd === '--test') {
    if (!cfg.chatId) throw new Error('No chat linked yet: run --link first');
    await api(cfg.token, 'sendMessage', form({chat_id: String(cfg.chatId), text: '✅ Reel Engine is connected. Finished reels will arrive here.'}));
    console.log('test message sent');
  } else if (cmd === '--send') {
    const {readJob} = await import('./job-store.mjs');
    const job = readJob(arg);
    const dir = path.join(ROOT, 'projects', job.project, 'renders');
    const vids = fs.readdirSync(dir).filter((f) => /^v\d+-.+\.mp4$/.test(f));
    const n = Math.max(...vids.map((f) => Number(/^v(\d+)/.exec(f)[1])));
    console.log(JSON.stringify(await sendReel(job, vids.filter((f) => f.startsWith(`v${n}-`)).map((f) => path.join(dir, f)), n), null, 2));
  } else {
    console.log('usage: node scripts/telegram.mjs --link | --test | --send <jobId>');
  }
}
