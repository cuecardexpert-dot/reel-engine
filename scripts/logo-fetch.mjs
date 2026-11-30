// Automatically finds, downloads and registers company logos into assets/logos/.
// Source chain (most → least reliable):
//   1. Wikidata "logo image" (P154) → Wikimedia Commons file
//   2. Wikimedia Commons search for "<name> logo" (SVG preferred)
//   3. Lead image of the English Wikipedia article, if its filename says "logo"
//   4. Simple Icons (CC0 brand icon set, installed locally)
//   5. Nothing found → the <Logo> component shows a clean text label instead (never a redrawn logo)
// Every entry records its source URL and licence in assets/logos/registry.json.
// Usage: node scripts/logo-fetch.mjs "Reliance Industries" "Sun Pharmaceutical" Samsung ...
//        node scripts/logo-fetch.mjs --force "Name"   (re-fetch even if already in the registry)
import fs from 'node:fs';
import path from 'node:path';
import * as simpleIcons from 'simple-icons';

const ROOT = path.resolve('assets/logos');
const REG = path.join(ROOT, 'registry.json');
const UA = {'User-Agent': 'ReelEngineLogoFetcher/1.0 (personal video production tool)'};
const args = process.argv.slice(2);
const force = args.includes('--force');
const names = args.filter((a) => a !== '--force');
if (!names.length) {
  console.error('Usage: node scripts/logo-fetch.mjs [--force] "Company" ...');
  process.exit(1);
}

const registry = fs.existsSync(REG) ? JSON.parse(fs.readFileSync(REG, 'utf8')) : {};
const slug = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const words = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !['ltd', 'limited', 'inc', 'the', 'and', 'of', 'co'].includes(w));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Wikimedia rate-limits bursts: retry with backoff instead of silently giving up.
const getJson = async (url) => {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, {headers: UA});
      if (res.ok) return await res.json();
      if (attempt >= 5) throw new Error(`HTTP ${res.status}`);
      // Honour Retry-After on 429, otherwise back off progressively.
      const wait = Number(res.headers.get('retry-after')) * 1000 || 3000 * attempt;
      await sleep(wait);
      continue;
    } catch (e) {
      if (attempt >= 5) throw e;
    }
    await sleep(3000 * attempt);
  }
};

const commonsInfo = async (file) => {
  const title = file.startsWith('File:') ? file : `File:${file}`;
  const j = await getJson(`https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url|size|mime|extmetadata&format=json`);
  const page = Object.values(j.query?.pages ?? {})[0];
  const ii = page?.imageinfo?.[0];
  if (!ii) return null;
  return {url: ii.url, mime: ii.mime, width: ii.width, page: ii.descriptionurl, license: ii.extmetadata?.LicenseShortName?.value ?? 'see source page'};
};

const fromWikidata = async (name) => {
  const s = await getJson(`https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(name)}&language=en&format=json&limit=5&type=item`);
  const want = words(name).join(' ');
  for (const hit of s.search ?? []) {
    // The searched name must match the entity's label or an alias exactly ("Zepto" ≠ "ZeptoLab").
    if (words(hit.match?.text ?? hit.label ?? '').join(' ') !== want && words(hit.label ?? '').join(' ') !== want) continue;
    const e = await getJson(`https://www.wikidata.org/wiki/Special:EntityData/${hit.id}.json`);
    const claims = e.entities?.[hit.id]?.claims ?? {};
    // Companies list every historical logo: take the preferred-rank one, else one without an end date, else the newest.
    const logos = (claims.P154 ?? []).filter((c) => c.mainsnak?.datavalue?.value && c.rank !== 'deprecated');
    const current = logos.find((c) => c.rank === 'preferred') ?? logos.filter((c) => !c.qualifiers?.P582).at(-1) ?? logos.at(-1);
    const file = current?.mainsnak?.datavalue?.value;
    // The file must belong to this brand: its name contains a word of the company name or its acronym
    // (SBI for State Bank of India). Rejects stale pre-rename logos (Blinkit → "Grofers-Logo.png").
    const fname = (file ?? '').toLowerCase();
    const acronym = words(name).map((w) => w[0]).join('');
    const ownsFile = words(name).some((w) => fname.includes(w)) || (acronym.length >= 2 && fname.includes(acronym));
    if (file && ownsFile) {
      const info = await commonsInfo(file);
      if (info) return {...info, via: `wikidata:${hit.id}`, label: hit.label, website: claims.P856?.[0]?.mainsnak?.datavalue?.value};
    }
  }
  return null;
};

const fromCommonsSearch = async (name) => {
  const want = words(name);
  const j = await getJson(`https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srlimit=20&srsearch=${encodeURIComponent(`${name} logo`)}&format=json`);
  const hits = (j.query?.search ?? [])
    .map((h) => h.title)
    .filter((t) => /logo/i.test(t) && want.every((w) => t.toLowerCase().includes(w)))
    .sort((a, b) => Number(b.toLowerCase().endsWith('.svg')) - Number(a.toLowerCase().endsWith('.svg')) || a.length - b.length);
  for (const t of hits) {
    const info = await commonsInfo(t);
    if (info) return {...info, via: 'commons-search'};
  }
  return null;
};

const fromWikipedia = async (name) => {
  const j = await getJson(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(name)}&gsrlimit=1&prop=pageimages&piprop=original|name&format=json`);
  const page = Object.values(j.query?.pages ?? {})[0];
  const file = page?.pageimage;
  if (!file || !/logo/i.test(file) || !page.original?.source) return null;
  return {url: page.original.source, mime: page.original.source.endsWith('.svg') ? 'image/svg+xml' : 'image/png', width: page.original.width, page: `https://en.wikipedia.org/wiki/File:${file}`, license: 'see source page (may be non-free; editorial use)', via: 'wikipedia-pageimage', label: page.title};
};

const fromSimpleIcons = (name) => {
  const want = words(name);
  const icon = Object.values(simpleIcons).find((i) => i && i.title && words(i.title).join(' ') === want.join(' '))
    ?? Object.values(simpleIcons).find((i) => i && i.title && want.length && words(i.title)[0] === want[0] && words(i.title).length <= want.length);
  if (!icon) return null;
  return {svg: icon.svg.replace('<svg ', `<svg fill="#${icon.hex}" `), mime: 'image/svg+xml', page: icon.source, license: 'CC0 (Simple Icons); trademark of the brand', via: 'simple-icons', color: `#${icon.hex}`, mono: true};
};

// Most-used non-neutral colour in an SVG = a good guess at the brand colour.
const brandColor = (svg) => {
  const counts = {};
  for (const m of svg.matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)) {
    let h = m[1].toLowerCase();
    if (h.length === 3) h = [...h].map((c) => c + c).join('');
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
    if (Math.max(r, g, b) - Math.min(r, g, b) < 30) continue; // skip greys/black/white
    counts[h] = (counts[h] ?? 0) + 1;
  }
  const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return best ? `#${best[0]}` : null;
};

const results = [];
for (const name of names) {
  const id = slug(name);
  await sleep(1200);
  if (registry[id] && !force) {
    results.push(`= ${name} (already in library: ${registry[id].via})`);
    continue;
  }
  let found = null;
  for (const step of [fromWikidata, fromCommonsSearch, fromWikipedia]) {
    try {
      found = await step(name);
    } catch (e) {
      console.warn(`  ! ${name}: ${step.name} failed (${e.message}), trying next source`);
      found = null;
    }
    if (found) break;
  }
  if (!found) found = fromSimpleIcons(name);
  const dir = path.join(ROOT, id);
  if (!found) {
    registry[id] = {name, file: null, via: 'text-label', added: new Date().toISOString().slice(0, 10)};
    results.push(`✗ ${name}: no logo found, will use a text label`);
    continue;
  }
  fs.mkdirSync(dir, {recursive: true});
  let file;
  let svgText = null;
  if (found.svg) {
    file = 'logo.svg';
    svgText = found.svg;
    fs.writeFileSync(path.join(dir, file), svgText);
  } else {
    const isSvg = found.mime === 'image/svg+xml';
    file = isSvg ? 'logo.svg' : `logo.${found.mime.split('/')[1].replace('jpeg', 'jpg')}`;
    // Wikimedia sometimes answers with an HTML error page (rate limit): retry, and never save it as a logo.
    let res;
    let buf;
    for (let tries = 0; tries < 3; tries++) {
      if (tries) await new Promise((r) => setTimeout(r, 3000 * tries));
      res = await fetch(found.url, {headers: UA});
      buf = Buffer.from(await res.arrayBuffer());
      const head = buf.subarray(0, 600).toString('utf8').toLowerCase();
      const bad = !res.ok || head.includes('<!doctype html') || head.includes('<html') || (isSvg && !buf.toString('utf8').includes('<svg'));
      if (!bad) break;
      buf = null;
    }
    if (!buf) throw new Error(`download failed (HTTP ${res.status}): ${found.url}`);
    fs.writeFileSync(path.join(dir, file), buf);
    if (isSvg) svgText = buf.toString('utf8');
  }
  registry[id] = {
    name,
    label: found.label ?? name,
    file,
    color: found.color ?? (svgText ? brandColor(svgText) : null),
    mono: Boolean(found.mono),
    via: found.via,
    source: found.page ?? found.url,
    license: found.license,
    website: found.website ?? null,
    lowRes: !svgText && found.width && found.width < 400 ? true : undefined,
    added: new Date().toISOString().slice(0, 10),
  };
  results.push(`✓ ${name} → ${id}/${file}  [${found.via}]${registry[id].lowRes ? '  (low-res)' : ''}`);
}
fs.writeFileSync(REG, JSON.stringify(registry, null, 2) + '\n');
console.log(results.join('\n'));
