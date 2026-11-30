// Starts the Reel Engine and keeps it running: the Next.js site (web/) + render worker + intake API (api/, port 4000)
// + auto-builder + idea writer + Telegram bot. Each part restarts by itself if it crashes (backoff 2s → 60s).
// Usage: npm run reels  (in a terminal)  ·  npm run engine:start  (hidden, survives closing the Claude app)
// Only one copy runs (logs/app/engine.lock). Status: logs/app/status.json · heartbeat: logs/app/heartbeat.
// Telegram: "back up" message after downtime (PC off, crash), and an alert when a part keeps crashing.
// Stop: npm run engine:stop (writes logs/app/stop; this script then stops every part and exits).
import {spawn, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'logs', 'app');
const LOCK = path.join(DIR, 'engine.lock');
const STOP = path.join(DIR, 'stop');
const BEAT = path.join(DIR, 'heartbeat');
const STATUS = path.join(DIR, 'status.json');
fs.mkdirSync(DIR, {recursive: true});

const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};
// One engine at a time: a second start (e.g. the Claude app's preview) exits quietly.
try {
  const pid = Number(fs.readFileSync(LOCK, 'utf8'));
  // A stale heartbeat means the lock is left over (PC restarted; Windows may have handed the pid to another program).
  let fresh = false;
  try {
    fresh = Date.now() - Number(fs.readFileSync(BEAT, 'utf8')) < 150000;
  } catch {
    /* no heartbeat yet */
  }
  if (pid && pid !== process.pid && alive(pid) && fresh) {
    console.log(`Reel Engine is already running (pid ${pid}) → http://localhost:3000`);
    process.exit(3);
  }
} catch {
  /* no lock */
}
fs.writeFileSync(LOCK, String(process.pid));
fs.rmSync(STOP, {force: true});

const stamp = () => new Date().toLocaleString('en-IN', {hour12: false});
const logFile = () => path.join(DIR, `${new Date().toLocaleDateString('en-CA')}.log`);
const out = (line) => {
  console.log(line);
  try {
    fs.appendFileSync(logFile(), `${line}\n`);
  } catch {
    /* log is best effort */
  }
};

let telegramSend = null;
const notify = async (text) => {
  try {
    telegramSend ??= (await import('./telegram.mjs')).telegramCfg;
    const cfg = telegramSend();
    if (!cfg?.enabled || !cfg.token || !cfg.chatId) return;
    await fetch(`https://api.telegram.org/bot${cfg.token}/sendMessage`, {
      method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({chat_id: cfg.chatId, text}), signal: AbortSignal.timeout(15000),
    });
  } catch (e) {
    out(`[engine] telegram alert failed: ${e.message}`);
  }
};

// Came back after downtime? (heartbeat older than 5 min = it was off: PC asleep/off, crash, or stopped)
{
  let last = 0;
  try {
    last = Number(fs.readFileSync(BEAT, 'utf8'));
  } catch {
    /* first run */
  }
  const gap = Date.now() - last;
  if (last && gap > 5 * 60000) {
    const h = Math.floor(gap / 3600000);
    const m = Math.round((gap % 3600000) / 60000);
    notify(`✅ Reel Engine is back up. It was off since ${new Date(last).toLocaleString('en-IN', {hour12: false, dateStyle: 'medium', timeStyle: 'short'})} (${h ? `${h} h ` : ''}${m} min). Anything queued meanwhile is being picked up now.`);
  }
}

const PARTS = [
  ['web', process.execPath, [path.join(ROOT, 'web/node_modules/next/dist/bin/next'), 'dev'], path.join(ROOT, 'web')],
  ['worker', process.execPath, ['scripts/worker.mjs'], ROOT],
  ['api', process.execPath, ['api/server.mjs'], ROOT],
  ['autobuild', process.execPath, ['scripts/autobuild.mjs'], ROOT],
  ['ideas', process.execPath, ['scripts/idea-writer.mjs'], ROOT],
  ['telegram', process.execPath, ['scripts/telegram-bot.mjs'], ROOT],
];

let stopping = false;
const parts = {};
const killTree = (pid) => {
  if (!pid) return;
  if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(pid), '/T', '/F'], {stdio: 'ignore'});
  else
    try {
      process.kill(pid);
    } catch {
      /* gone */
    }
};

const start = ([name, cmd, args, cwd]) => {
  const st = (parts[name] ??= {name, restarts: [], backoff: 2000});
  const p = spawn(cmd, args, {cwd, env: process.env});
  st.proc = p;
  st.startedAt = Date.now();
  const pipe = (s) => s.on('data', (d) => String(d).split('\n').filter((l) => l.trim()).forEach((l) => out(`[${name}] ${l}`)));
  pipe(p.stdout);
  pipe(p.stderr);
  p.on('exit', (code) => {
    st.proc = null;
    if (stopping) return;
    // A part that ran 5+ minutes gets a fresh backoff.
    if (Date.now() - st.startedAt > 5 * 60000) st.backoff = 2000;
    st.restarts = [...st.restarts.filter((t) => Date.now() - t < 10 * 60000), Date.now()];
    out(`[engine ${stamp()}] ${name} exited (${code}); restarting in ${st.backoff / 1000}s`);
    if (st.restarts.length === 3) notify(`⚠️ Reel Engine: "${name}" crashed 3 times in 10 minutes. It keeps restarting by itself; see logs/app/${path.basename(logFile())}.`);
    setTimeout(() => !stopping && start([name, cmd, args, cwd]), st.backoff);
    st.backoff = Math.min(60000, st.backoff * 2);
  });
};

const shutdown = (why) => {
  if (stopping) return;
  stopping = true;
  out(`[engine ${stamp()}] stopping (${why})`);
  for (const st of Object.values(parts)) killTree(st.proc?.pid);
  fs.rmSync(LOCK, {force: true});
  fs.writeFileSync(STATUS, JSON.stringify({running: false, stoppedAt: new Date().toISOString(), why}, null, 2));
  setTimeout(() => process.exit(0), 500);
};
process.on('SIGINT', () => shutdown('Ctrl+C'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('exit', () => {
  for (const st of Object.values(parts)) killTree(st.proc?.pid);
});

out(`[engine ${stamp()}] starting (pid ${process.pid})`);
for (const p of PARTS) start(p);

// Heartbeat + status every 30 s; stop flag checked every 2 s.
const beat = () => {
  fs.writeFileSync(BEAT, String(Date.now()));
  fs.writeFileSync(STATUS, JSON.stringify({
    running: true, pid: process.pid, since: new Date(Date.now() - process.uptime() * 1000).toISOString(), at: new Date().toISOString(),
    parts: Object.fromEntries(Object.values(parts).map((s) => [s.name, {up: Boolean(s.proc), restartsLast10Min: s.restarts.filter((t) => Date.now() - t < 10 * 60000).length}])),
  }, null, 2));
};
beat();
setInterval(beat, 30000);
setInterval(() => fs.existsSync(STOP) && shutdown('engine:stop'), 2000);
