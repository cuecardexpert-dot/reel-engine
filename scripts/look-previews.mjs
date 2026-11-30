#!/usr/bin/env node
// Look previews for the app's style picker: one sample reel rendered in every theme at a few moments
// (hook, a card, a chart, a proof), saved as small JPGs in web/public/looks/<theme>-<n>.jpg. Hovering a style
// in the New reel page plays them as a short sequence, so the look can be judged before picking it.
//
//   node scripts/look-previews.mjs                 every theme
//   node scripts/look-previews.mjs markets mint    only these
//
// Re-run after adding or changing a theme (≈ 2 s per still). Refuses to run while a job is building or rendering.
import fs from 'node:fs';
import path from 'node:path';
import {renderStill, selectComposition} from '@remotion/renderer';
import {fileURLToPath} from 'node:url';
import {getBundle} from './bundle-cache.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// The sample: reel-022 (fuel price story, our cleanest reel) at four moments that show different devices.
const SAMPLE = {compId: 'Reel022', seconds: [1.2, 16.5, 31, 44]};
const OUT = path.join(ROOT, 'web', 'public', 'looks');

const busy = fs.readdirSync(path.join(ROOT, 'jobs')).filter((f) => f.endsWith('.json')).some((f) => {
  try {
    return ['building', 'rendering'].includes(JSON.parse(fs.readFileSync(path.join(ROOT, 'jobs', f), 'utf8')).status);
  } catch {
    return false;
  }
});
if (busy) {
  console.log('A job is building or rendering; run look previews when it is done.');
  process.exit(1);
}

const options = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'reel-options.json'), 'utf8'));
const all = options.themes.map((t) => t.id).filter((id) => id !== 'auto');
const want = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const themes = want.length ? all.filter((t) => want.includes(t)) : all;

fs.mkdirSync(OUT, {recursive: true});
const serveUrl = await getBundle();
for (const theme of themes) {
  const inputProps = {theme, showSceneIds: false};
  const composition = await selectComposition({serveUrl, id: SAMPLE.compId, inputProps});
  const t0 = Date.now();
  for (const [i, s] of SAMPLE.seconds.entries()) {
    const frame = Math.min(composition.durationInFrames - 1, Math.round(s * composition.fps));
    await renderStill({serveUrl, composition, inputProps, frame, scale: 0.3, imageFormat: 'jpeg', jpegQuality: 82, output: path.join(OUT, `${theme}-${i + 1}.jpg`)});
  }
  console.log(`${theme}: ${SAMPLE.seconds.length} frames (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
}
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify({sample: SAMPLE.compId, frames: SAMPLE.seconds.length, themes: all.filter((t) => fs.existsSync(path.join(OUT, `${t}-1.jpg`))), at: new Date().toISOString()}, null, 2) + '\n');
console.log(`→ web/public/looks/ (index.json lists ${themes.length} theme(s) updated)`);
