// Builds the compact map files used by templates/IndiaMap.tsx and templates/WorldMap.tsx.
// Source: Natural Earth (public domain), https://github.com/nvkelso/natural-earth-vector
//   ne_10m_admin_0_countries_ind.geojson   world countries, India point of view (official Indian borders)
//   ne_10m_admin_1_states_provinces.geojson states / provinces (for Indian states + PoK / Gilgit-Baltistan pieces)
// Usage: node scripts/build-maps.mjs <folder with the two .geojson files>
// Output: assets/maps/india.json, assets/maps/world.json (SVG path strings in a fixed viewBox + projection info).
//
// Indian boundaries follow the official map: J&K includes PoK (Azad Kashmir); Ladakh includes Gilgit-Baltistan,
// Aksai Chin, Siachen and Shaksgam. Ladakh's full shape is drawn in the template as "official outline minus every
// other state" inside a Kashmir box (no polygon maths needed here). Never edit these borders by hand.
import fs from 'node:fs';
import path from 'node:path';

const [dir] = process.argv.slice(2);
if (!dir) {
  console.error('Usage: node scripts/build-maps.mjs <folder with Natural Earth geojson>');
  process.exit(1);
}
const OUT = path.resolve('assets/maps');
fs.mkdirSync(OUT, {recursive: true});
const load = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const countries = load('ne_10m_admin_0_countries_ind.geojson');
const admin1 = load('ne_10m_admin_1_states_provinces.geojson');

// Douglas–Peucker on one ring (projected coordinates).
const simplify = (pts, tol) => {
  if (pts.length < 4) return pts;
  // Closed ring (first == last): split at the point farthest from the start, simplify both halves.
  const [fx, fy] = pts[0];
  const [lx, ly] = pts[pts.length - 1];
  if (fx === lx && fy === ly) {
    let far = 1;
    for (let i = 1; i < pts.length - 1; i++) if (Math.hypot(pts[i][0] - fx, pts[i][1] - fy) > Math.hypot(pts[far][0] - fx, pts[far][1] - fy)) far = i;
    return [...simplify(pts.slice(0, far + 1), tol).slice(0, -1), ...simplify(pts.slice(far), tol)];
  }
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = pts[a];
    const [bx, by] = pts[b];
    const dx = bx - ax;
    const dy = by - ay;
    const L = Math.hypot(dx, dy) || 1e-9;
    let max = 0;
    let idx = -1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / L;
      if (d > max) [max, idx] = [d, i];
    }
    if (max > tol && idx > 0) {
      keep[idx] = 1;
      stack.push([a, idx], [idx, b]);
    }
  }
  return pts.filter((_, i) => keep[i]);
};

const ringArea = (r) => {
  let s = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]);
  return Math.abs(s / 2);
};

// Geometry → SVG path, dropping rings smaller than minArea (projected units²).
const toPath = (geom, project, tol, minArea) => {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
  let d = '';
  for (const poly of polys) {
    poly.forEach((ring, ri) => {
      const pr = ring.map(([lon, lat]) => project(lon, lat));
      if (ri === 0 && ringArea(pr) < minArea) return;
      if (ri > 0 && ringArea(pr) < minArea * 4) return;
      const s = simplify(pr, tol);
      if (s.length < 3) return;
      d += 'M' + s.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z';
    });
  }
  return d;
};

// ---------- India: equirectangular scaled at 22°N, fitted to a 1000-wide viewBox ----------
const IN_BOX = {lon0: 67.5, lon1: 98, lat0: 6, lat1: 37.6};
const K = Math.cos((22 * Math.PI) / 180);
const IW = 1000;
const scale = IW / ((IN_BOX.lon1 - IN_BOX.lon0) * K);
const IH = Math.round((IN_BOX.lat1 - IN_BOX.lat0) * scale);
const pIndia = (lon, lat) => [(lon - IN_BOX.lon0) * K * scale, (IN_BOX.lat1 - lat) * scale];

const indPov = countries.features.find((f) => f.properties.ADM0_A3 === 'IND');
const states = admin1.features.filter((f) => f.properties.adm0_a3 === 'IND');
const extra = {
  // Added to J&K: PoK.
  'IN-JK': admin1.features.filter((f) => f.properties.adm0_a3 === 'PAK' && f.properties.name === 'Azad Kashmir'),
};
const india = {
  source: 'Natural Earth 10m (public domain), India point of view',
  viewBox: `0 0 ${IW} ${IH}`,
  width: IW,
  height: IH,
  // For pins: x = (lon - lon0) * k * scale, y = (lat1 - lat) * scale
  projection: {lon0: IN_BOX.lon0, lat1: IN_BOX.lat1, k: K, scale},
  outline: toPath(indPov.geometry, pIndia, 0.6, 2),
  // Kashmir box (viewBox units) used to build Ladakh from the official outline.
  kashmirBox: (() => {
    const [x0, y0] = pIndia(72.3, 37.3);
    const [x1, y1] = pIndia(80.5, 32.1);
    return {x: +x0.toFixed(1), y: +y0.toFixed(1), w: +(x1 - x0).toFixed(1), h: +(y1 - y0).toFixed(1)};
  })(),
  states: {},
};
for (const f of states) {
  const p = f.properties;
  const code = p.iso_3166_2 && p.iso_3166_2 !== '-99' ? p.iso_3166_2 : `IN-${p.name.replace(/\W+/g, '').slice(0, 4).toUpperCase()}`;
  let d = toPath(f.geometry, pIndia, 0.6, 2);
  for (const e of extra[code] ?? []) d += toPath(e.geometry, pIndia, 0.6, 2);
  const [cx, cy] = pIndia(p.longitude ?? 0, p.latitude ?? 0);
  india.states[code] = {name: p.name, type: p.type_en, d, cx: +cx.toFixed(1), cy: +cy.toFixed(1)};
}
fs.writeFileSync(path.join(OUT, 'india.json'), JSON.stringify(india));

// ---------- World: Equal Earth projection, India point of view ----------
const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2;
const equalEarth = (lon, lat) => {
  const l = (lon * Math.PI) / 180;
  const th = Math.asin(M * Math.sin((lat * Math.PI) / 180));
  const t2 = th * th, t6 = t2 * t2 * t2;
  const x = (2 * Math.sqrt(3) * l * Math.cos(th)) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1));
  const y = th * (A1 + A2 * t2 + t6 * (A3 + A4 * t2));
  return [x, y];
};
const WW = 2000;
const [ex] = equalEarth(180, 0);
const ws = WW / (2 * ex);
// Crop: 84°N … 58°S.
const yTop = equalEarth(0, 84)[1];
const WH = Math.round((yTop - equalEarth(0, -58)[1]) * ws);
const pWorld = (lon, lat) => {
  const [x, y] = equalEarth(lon, lat);
  return [(x + ex) * ws, (yTop - y) * ws];
};
const world = {
  source: 'Natural Earth 10m (public domain), India point of view',
  viewBox: `0 0 ${WW} ${WH}`,
  width: WW,
  height: WH,
  projection: 'equal-earth',
  countries: {},
};
for (const f of countries.features) {
  const p = f.properties;
  if (p.ADM0_A3 === 'ATA') continue; // Antarctica wastes the frame
  const iso = p.ISO_A3 && p.ISO_A3 !== '-99' ? p.ISO_A3 : p.ADM0_A3;
  const d = toPath(f.geometry, pWorld, 1.4, 6);
  if (!d) continue;
  const [cx, cy] = pWorld(p.LABEL_X ?? 0, p.LABEL_Y ?? 0);
  world.countries[iso] = {name: p.NAME, d, cx: +cx.toFixed(1), cy: +cy.toFixed(1)};
}
fs.writeFileSync(path.join(OUT, 'world.json'), JSON.stringify(world));

// ---------- Globe: same countries as unprojected lon/lat rings (templates/Globe.tsx projects per frame) ----------
const globe = {source: world.source, countries: {}};
for (const f of countries.features) {
  const p = f.properties;
  if (p.ADM0_A3 === 'ATA') continue;
  const iso = p.ISO_A3 && p.ISO_A3 !== '-99' ? p.ISO_A3 : p.ADM0_A3;
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  const rings = [];
  for (const poly of polys) {
    const outer = poly[0];
    if (ringArea(outer) < 0.25) continue; // deg²: drops tiny islands
    const s = simplify(outer, 0.18);
    if (s.length >= 4) rings.push(s.flatMap(([lon, lat]) => [+lon.toFixed(2), +lat.toFixed(2)]));
  }
  if (rings.length) globe.countries[iso] = {name: p.NAME, rings, lon: +(p.LABEL_X ?? 0).toFixed(2), lat: +(p.LABEL_Y ?? 0).toFixed(2)};
}
fs.writeFileSync(path.join(OUT, 'globe.json'), JSON.stringify(globe));

const kb = (f) => `${(fs.statSync(path.join(OUT, f)).size / 1024).toFixed(0)} KB`;
console.log(`india.json ${kb('india.json')} · ${Object.keys(india.states).length} states/UTs · viewBox ${india.viewBox}`);
console.log(`world.json ${kb('world.json')} · ${Object.keys(world.countries).length} countries · viewBox ${world.viewBox}`);
console.log(`globe.json ${kb('globe.json')} · ${Object.keys(globe.countries).length} countries (lon/lat)`);
