// Shared on-disk Remotion bundle. Rebuilds only when engine code, reels or assets change,
// so stills, the worker and reel:build skip the ~15 s bundle step when nothing moved.
// The bundle is byte-for-byte what bundle() produces; only *when* it is rebuilt changes.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, '.cache');
const SKIP = new Set(['node_modules', 'renders', 'storyboard', 'raw', 'stills', '.cache']);

// Newest mtime + file count + total size of every file under dir (deletions and edits both change it).
const scan = (dir, exts, acc = {t: 0, n: 0, s: 0}) => {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, {withFileTypes: true})) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) scan(p, exts, acc);
    else if (!exts || exts.some((x) => e.name.endsWith(x))) {
      const st = fs.statSync(p);
      acc.t = Math.max(acc.t, st.mtimeMs);
      acc.n++;
      acc.s += st.size;
    }
  }
  return acc;
};

export const sourceKey = () => {
  const parts = [
    scan(path.join(ROOT, 'src'), ['.ts', '.tsx', '.json', '.css']),
    scan(path.join(ROOT, 'templates'), ['.ts', '.tsx', '.json', '.css']),
    scan(path.join(ROOT, 'projects'), ['.ts', '.tsx', '.json']),
    scan(path.join(ROOT, 'assets')),
  ];
  const cfg = ['remotion.config.ts', 'package.json', 'tsconfig.json'].map((f) => fs.existsSync(path.join(ROOT, f)) ? fs.statSync(path.join(ROOT, f)).mtimeMs : 0);
  const raw = parts.map((p) => `${p.t}:${p.n}:${p.s}`).join('|') + '|' + cfg.join(':');
  return crypto.createHash('sha1').update(raw).digest('hex').slice(0, 12);
};

let mem = null;
// Returns a serveUrl (folder path) for renderMedia/renderStill/selectComposition.
export const getBundle = async ({log = () => {}} = {}) => {
  const key = sourceKey();
  if (mem?.key === key) return mem.url;
  // One folder per source version, so a render still reading an older bundle is never pulled from under it.
  const dir = path.join(CACHE, `bundle-${key}`);
  if (fs.existsSync(path.join(dir, '.done'))) {
    mem = {key, url: dir};
    log('bundle: cached');
    return dir;
  }
  const t = Date.now();
  const tmp = `${dir}.tmp-${process.pid}`;
  fs.rmSync(tmp, {recursive: true, force: true});
  fs.mkdirSync(CACHE, {recursive: true});
  await bundle({entryPoint: path.join(ROOT, 'src/index.ts'), publicDir: path.join(ROOT, 'assets'), outDir: tmp});
  fs.writeFileSync(path.join(tmp, '.done'), new Date().toISOString());
  let url = dir;
  try {
    fs.renameSync(tmp, dir);
  } catch {
    // Another process finished the same version first (use theirs), or Windows held a file lock (use ours in place).
    if (fs.existsSync(path.join(dir, '.done'))) fs.rmSync(tmp, {recursive: true, force: true});
    else url = tmp;
  }
  // Keep the 3 newest versions; older ones are no longer in use.
  const old = fs.readdirSync(CACHE).filter((f) => /^bundle-[0-9a-f]{12}$/.test(f) && f !== `bundle-${key}`)
    .map((f) => ({f, t: fs.statSync(path.join(CACHE, f)).mtimeMs})).sort((a, b) => b.t - a.t).slice(2);
  for (const {f} of old) fs.rmSync(path.join(CACHE, f), {recursive: true, force: true});
  mem = {key, url};
  log(`bundle: rebuilt in ${((Date.now() - t) / 1000).toFixed(1)}s`);
  return url;
};
