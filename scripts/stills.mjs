// Renders review stills for a composition: bundles once, then one PNG per frame (per theme).
// Usage: node scripts/stills.mjs <CompositionId> <outDir> [--themes=paper,cloud] <frame> [frame ...]
import path from 'node:path';
import {getBundle} from './bundle-cache.mjs';
import {renderStill, selectComposition} from '@remotion/renderer';

const args = process.argv.slice(2);
const themeArg = args.find((a) => a.startsWith('--themes='));
const [id, outDir, ...frames] = args.filter((a) => a !== themeArg);
const themes = themeArg ? themeArg.slice('--themes='.length).split(',') : [undefined];
if (!id || !outDir || frames.length === 0) {
  console.error('Usage: node scripts/stills.mjs <CompositionId> <outDir> [--themes=a,b] <frame> [frame ...]');
  process.exit(1);
}

const serveUrl = await getBundle();
for (const theme of themes) {
  const inputProps = theme ? {theme} : {};
  const composition = await selectComposition({serveUrl, id, inputProps});
  for (const f of frames.map(Number)) {
    const output = path.join(outDir, `${id}${theme ? `-${theme}` : ''}-f${String(f).padStart(5, '0')}.png`);
    await renderStill({serveUrl, composition, frame: f, output, scale: 0.5, inputProps});
    console.log(output);
  }
}
