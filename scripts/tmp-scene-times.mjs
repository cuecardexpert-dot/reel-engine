// Temporary helper (reel-022 v5): print scene start/duration in seconds, and render stills at given frames.
// node scripts/tmp-scene-times.mjs Reel022 <outDir> [frame …]
import path from 'node:path';
import {renderStill, selectComposition} from '@remotion/renderer';
import {getBundle} from './bundle-cache.mjs';
const [id = 'Reel022', out, ...frames] = process.argv.slice(2);
const serveUrl = await getBundle({log: () => {}});
const idx = (await selectComposition({serveUrl, id: 'SceneIndex', inputProps: {}})).props.index[id];
for (const s of idx.scenes) console.log(s.id, (s.from / 30).toFixed(2), (s.dur / 30).toFixed(2));
if (out && frames.length) {
  const composition = await selectComposition({serveUrl, id, inputProps: {}});
  for (const f of frames.map(Number)) {
    const output = path.join(out, `f${String(f).padStart(4, '0')}.png`);
    await renderStill({composition, serveUrl, output, frame: f, scale: 0.5});
    console.log('still', output);
  }
}
