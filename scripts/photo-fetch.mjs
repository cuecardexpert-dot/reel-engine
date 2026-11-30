// Real photos for PhotoStage, from Wikimedia Commons (freely licensed, with the credit line saved next to the file).
// Usage: node scripts/photo-fetch.mjs "<search>" [--name <slug>] [--pick <n>] [--list]
//   --list   show the top results (title, licence, size) without downloading
//   --pick n download result n (default 1, the best landscape-or-portrait photo ≥ 1000 px)
// Saves assets/photos/<slug>.jpg + <slug>.json {title, credit, licence, source}. Use in a reel:
//   <PhotoStage src="photos/<slug>.jpg" credit={<json.credit>} … />
// Only places, products, buildings, plants, generic scenes. Never use a photo to imply something the story doesn't
// show (e.g. a random factory as "the raided factory"): label it as what it is ("Nalagarh industrial area").
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets', 'photos');
const UA = {'User-Agent': 'ReelEnginePhotoFetcher/1.0 (personal video production tool)'};
const args = process.argv.slice(2);
const flag = (n) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const q = args.find((a, i) => !a.startsWith('--') && !['--name', '--pick'].includes(args[i - 1]));
if (!q) {
  console.error('usage: node scripts/photo-fetch.mjs "<search>" [--name slug] [--pick n] [--list]');
  process.exit(1);
}
const strip = (h = '') => String(h).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const OK = /^(cc0|public domain|pd|cc by(-sa)? ?[\d.]*)/i;

const url = new URL('https://commons.wikimedia.org/w/api.php');
Object.entries({
  action: 'query', format: 'json', generator: 'search', gsrsearch: `${q} filetype:bitmap`, gsrnamespace: '6', gsrlimit: '20',
  prop: 'imageinfo', iiprop: 'url|size|extmetadata|mime', iiurlwidth: '1600',
}).forEach(([k, v]) => url.searchParams.set(k, v));
const res = await fetch(url, {headers: UA});
if (!res.ok) throw new Error(`Commons search failed: HTTP ${res.status}`);
const pages = Object.values((await res.json()).query?.pages ?? {}).sort((a, b) => a.index - b.index);
const hits = pages
  .map((p) => {
    const ii = p.imageinfo?.[0];
    if (!ii || !/jpe?g|png/.test(ii.mime)) return null;
    const m = ii.extmetadata ?? {};
    const licence = strip(m.LicenseShortName?.value);
    const artist = strip(m.Artist?.value) || 'Unknown';
    return {
      title: p.title.replace(/^File:/, ''), w: ii.width, h: ii.height, thumb: ii.thumburl ?? ii.url, page: ii.descriptionurl, licence,
      credit: `Photo: ${artist.slice(0, 60)} / Wikimedia Commons, ${licence}`,
    };
  })
  .filter((h) => h && OK.test(h.licence) && Math.max(h.w, h.h) >= 1000);
// No process.exit() on these paths: on Windows / Node 24, exiting with open fetch handles trips a libuv assertion.
if (!hits.length) {
  console.log(`No freely licensed photo ≥1000 px for "${q}". Try a broader search (place or product name).`);
  process.exitCode = 2;
} else if (args.includes('--list')) {
  hits.slice(0, 10).forEach((h, i) => console.log(`${i + 1}. ${h.title} · ${h.w}×${h.h} · ${h.licence}\n   ${h.page}`));
} else {
const first = hits[Math.max(0, Number(flag('pick') ?? 1) - 1)] ?? hits[0];
const slug = (flag('name') ?? q).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
fs.mkdirSync(OUT, {recursive: true});
// Thumbnails sometimes fail (rate limit, odd formats): fall back to the next results.
let pick = null;
let img = null;
for (const h of [first, ...hits.filter((x) => x !== first)].slice(0, 5)) {
  const r = await fetch(h.thumb, {headers: UA}).catch(() => null);
  if (r?.ok) {
    pick = h;
    img = r;
    break;
  }
  await new Promise((ok) => setTimeout(ok, 1500));
}
if (!img) throw new Error('download failed for the top 5 results; try again in a minute or another search');
fs.writeFileSync(path.join(OUT, `${slug}.jpg`), Buffer.from(await img.arrayBuffer()));
fs.writeFileSync(path.join(OUT, `${slug}.json`), JSON.stringify({title: pick.title, credit: pick.credit, licence: pick.licence, source: pick.page, query: q}, null, 2) + '\n');
console.log(`saved photos/${slug}.jpg (${pick.w}×${pick.h}) · ${pick.credit}`);
}
