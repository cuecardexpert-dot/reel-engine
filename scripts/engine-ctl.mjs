// Runs the Reel Engine as an always-on background app (no window, independent of the Claude app).
//   npm run engine:start      start it now (hidden)
//   npm run engine:stop       stop it (all parts)
//   npm run engine:status     is it running? which parts are up?
//   npm run engine:install    also start it automatically when you sign in to Windows (Startup folder entry)
//   npm run engine:uninstall  remove that Startup entry
// Logs: logs/app/<date>.log
import {spawn, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'logs', 'app');
const LOCK = path.join(DIR, 'engine.lock');
const STOP = path.join(DIR, 'stop');
const STATUS = path.join(DIR, 'status.json');
const PS1 = path.join(ROOT, 'scripts', 'engine-run.ps1');
const VBS = path.join(ROOT, 'scripts', 'engine-run.vbs');
const STARTUP = path.join(process.env.APPDATA ?? '', 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup', 'Reel Engine.vbs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(DIR, {recursive: true});

// Running = the lock's process exists AND the engine's heartbeat (written every 30 s) is fresh. Windows reuses process
// ids after a restart, so a live pid alone can be some other program (2026-11-21: ChatGPT got the old pid and the
// engine refused to start at sign-in).
const BEAT = path.join(DIR, 'heartbeat');
const beatFresh = () => {
  try {
    return Date.now() - Number(fs.readFileSync(BEAT, 'utf8')) < 150000;
  } catch {
    return false;
  }
};
const pidOf = () => {
  try {
    const pid = Number(fs.readFileSync(LOCK, 'utf8'));
    process.kill(pid, 0);
    return beatFresh() ? pid : 0;
  } catch {
    return 0;
  }
};
// Hidden launcher: wscript runs PowerShell with no window, which keeps the engine alive in a loop.
const vbsBody = `' Starts the Reel Engine hidden (see scripts/engine-ctl.mjs)\r\nCreateObject("WScript.Shell").Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File ""${PS1}""", 0, False\r\n`;
const writeVbs = (file) => fs.writeFileSync(file, vbsBody);

const cmd = process.argv[2];
if (cmd === 'start') {
  if (pidOf()) {
    console.log(`already running (pid ${pidOf()}) → http://localhost:3000`);
    process.exit(0);
  }
  fs.rmSync(STOP, {force: true});
  writeVbs(VBS);
  // Launch through WMI so the engine is not a child of whoever ran this command. A plain detached spawn stays in the
  // caller's Windows job: started from the Claude app's terminal, the engine died when that app closed (2026-11-22).
  const wmi = spawnSync('powershell.exe', ['-NoProfile', '-Command', `$r = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{CommandLine = 'wscript.exe "${VBS}"'; CurrentDirectory = '${ROOT}'}; exit $r.ReturnValue`], {stdio: 'ignore'});
  if (wmi.status !== 0) spawn('wscript.exe', [VBS], {detached: true, stdio: 'ignore'}).unref();
  for (let i = 0; i < 40 && !pidOf(); i++) await sleep(500);
  console.log(pidOf() ? `started (pid ${pidOf()}) → http://localhost:3000 · runs in the background; npm run engine:stop to stop` : 'start requested, not up yet: check logs/app/engine.out.log');
} else if (cmd === 'stop') {
  if (!pidOf()) {
    console.log('not running');
    process.exit(0);
  }
  fs.writeFileSync(STOP, new Date().toISOString());
  for (let i = 0; i < 60 && pidOf(); i++) await sleep(500);
  console.log(pidOf() ? 'still stopping… (check again in a moment)' : 'stopped');
} else if (cmd === 'status') {
  const pid = pidOf();
  let st = {};
  try {
    st = JSON.parse(fs.readFileSync(STATUS, 'utf8'));
  } catch {
    /* none */
  }
  console.log(pid ? `running (pid ${pid}) since ${st.since ?? '?'}` : 'not running');
  if (pid && st.parts) for (const [n, p] of Object.entries(st.parts)) console.log(`  ${p.up ? 'up  ' : 'DOWN'} ${n}${p.restartsLast10Min ? ` (${p.restartsLast10Min} restarts in 10 min)` : ''}`);
  console.log(`starts at Windows sign-in: ${fs.existsSync(STARTUP) ? 'yes' : 'no (npm run engine:install)'}`);
} else if (cmd === 'install') {
  writeVbs(STARTUP);
  console.log(`installed: the engine starts by itself when you sign in to Windows (${STARTUP})`);
} else if (cmd === 'uninstall') {
  fs.rmSync(STARTUP, {force: true});
  console.log('removed the Windows sign-in entry (the engine keeps running until engine:stop)');
} else {
  console.log('usage: node scripts/engine-ctl.mjs start | stop | status | install | uninstall');
}
