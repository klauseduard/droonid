// Builds src/content/airwar-places.js: one place for each region of Ukraine and of Russia west of 80° E, where the map
// «Ukraina ja Venemaa» draws the mark of the air war, and its distance from the land that the other side holds.
//
// Reads data/raw/ne_10m_admin_1_states_provinces.geojson (Natural Earth 1:10m admin-1, public domain) and the occupied
// area of Ukraine in data/geo.json (from VIINA, built by tools/build-data.mjs). Run after `npm run data`:
//   node tools/build-airwar.mjs
//
// The place of a region is the point inside its largest polygon that lies farthest from the polygon's edge (a grid
// search), so that a mark stands inside the region. Some places are set by hand:
//   - a Ukrainian oblast that the front line crosses has its mark at its administrative centre on the held side;
//   - Kyiv city and Kyiv oblast have one mark at Kyiv, as Moscow city and Moscow oblast have one at Moscow, because
//     Russia's Ministry of Defence names «Moscow region» for both;
//   - Crimea and Sevastopol are occupied Ukraine and have no mark of either side; Luhansk oblast is almost wholly
//     occupied and has none.
// Natural Earth swaps two Moscow codes (RU-MOW is the oblast, RU-MOS the city); the merge makes that harmless.
// The distance is from the place to the nearest point of the other side's held land: for Ukraine, Russia and the
// occupied area; for Russia, Ukraine outside the occupied area. It is measured on the sphere, in whole kilometres.

import fs from 'node:fs';

const adm1 = JSON.parse(fs.readFileSync('data/raw/ne_10m_admin_1_states_provinces.geojson', 'utf8')).features
  .filter((f) => ['UKR', 'RUS'].includes(f.properties.adm0_a3) || /^UA-/.test(f.properties.iso_3166_2));
const geo = JSON.parse(fs.readFileSync('data/geo.json', 'utf8'));
const occupied = geo.region.ukraine.occupied.geometry;

const T = Math.PI / 180;
const polys = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
const round = (v, d) => Math.round(v * 10 ** d) / 10 ** d;
const km = (a, b) => {
  const h = Math.sin((b[1] - a[1]) * T / 2) ** 2 + Math.cos(a[1] * T) * Math.cos(b[1] * T) * Math.sin((b[0] - a[0]) * T / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
};
const ringArea = (r) => { let s = 0; for (let i = 0; i < r.length - 1; i++) s += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return s / 2; };
function inRing(x, y, r) {
  let ins = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
const inPolys = (p, ps) => ps.some((poly) => inRing(p[0], p[1], poly[0]) && !poly.slice(1).some((h) => inRing(p[0], p[1], h)));
/** Douglas–Peucker on a closed ring, split at its farthest vertex; enough for distances to a few km. */
function simplify(pts, tol) {
  if (pts.length < 5) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  let far = 0, at = 0;
  for (let i = 1; i < pts.length - 1; i++) { const d = Math.hypot(pts[i][0] - pts[0][0], pts[i][1] - pts[0][1]); if (d > far) { far = d; at = i; } }
  keep[at] = 1;
  const stack = [[0, at], [at, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let worst = 0, w = -1;
    const ax = pts[a][0], ay = pts[a][1], dx = pts[b][0] - ax, dy = pts[b][1] - ay, len = Math.hypot(dx, dy) || 1e-12;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * (pts[i][0] - ax) - dx * (pts[i][1] - ay)) / len; if (d > worst) { worst = d; w = i; } }
    if (worst > tol && w > 0) { keep[w] = 1; stack.push([a, w], [w, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
/** The grid point inside the largest polygon that lies farthest from its edge. */
function inner(geom) {
  const ring = simplify(polys(geom).sort((p, q) => Math.abs(ringArea(q[0])) - Math.abs(ringArea(p[0])))[0][0], 0.02);
  let x0 = 180, y0 = 90, x1 = -180, y1 = -90;
  for (const [x, y] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  // the oblasts of Leningrad and Karelia include parts of Ladoga and Onega, and a mark should not stand in a lake
  const lakes = geo.region.lakes.features.filter((f) => /Ladoga|Onega/.test(f.properties.name)).flatMap((f) => polys(f.geometry));
  const wet = (p) => lakes.some((l) => inRing(p[0], p[1], l[0])), shore = lakes.flatMap((l) => l[0]);
  let best = null, bestD = -1;
  for (let i = 1; i < 40; i++) for (let j = 1; j < 40; j++) {
    const p = [x0 + ((x1 - x0) * i) / 40, y0 + ((y1 - y0) * j) / 40];
    if (!inRing(p[0], p[1], ring) || wet(p)) continue;
    let d = Infinity; for (const q of ring) d = Math.min(d, km(p, q)); for (const q of shore) d = Math.min(d, km(p, q));
    if (d > bestD) { bestD = d; best = p; }
  }
  return best.map((v) => round(v, 2));
}

// places set by hand: the administrative centre on the held side, or the capital of a merged pair
const FIXED = {
  'UA-14': [37.56, 48.72],   // Donetsk oblast: Kramatorsk, the seat of the oblast administration on the held side
  'UA-23': [35.14, 47.84],   // Zaporizhzhia oblast: Zaporizhzhia city
  'UA-65': [32.62, 46.64],   // Kherson oblast: Kherson city
  'UA-32': [30.52, 50.45],   // Kyiv city and Kyiv oblast as one mark
  'RU-MOW': [37.62, 55.75],  // Moscow city and Moscow oblast as one mark
  'RU-LEN': [30.35, 59.2]    // Leningrad oblast: south of St Petersburg; its farthest point from the edge lies in Lake Ladoga
};
// Where a mark would cover a place diamond of the same map (Kyiv, Kherson and two nuclear plants), the mark is drawn at
// a town of its region about 25 px away at zoom 4, because a click on the diamond opens the place and would leave the
// region's card out of reach (the author's report of 20.12.2026). Only the drawing moves: the distance to the other
// side's land is still measured from the place above, so the chart keeps, for example, Kherson's 7 km.
const SHOWN = {
  'UA-14': [36.98, 48.6],    // the west of the held part of Donetsk oblast, clear of the front's red rings
  'UA-23': [35.35, 48.0],    // north-east of Zaporizhzhia city, clear of the nuclear plant's diamond at Enerhodar
  'UA-65': [33.2, 47.2],     // the held part of Kherson oblast north of the Dnipro, clear of Kherson city's diamond
  'UA-32': [30.11, 49.8],    // Bila Tserkva, clear of Kyiv's diamond
  'RU-KRS': [36.7, 51.55]    // east of Kursk, clear of the Kursk nuclear plant's diamond
};
const MERGED = { 'UA-30': 'UA-32', 'RU-MOS': 'RU-MOW' };
const NONE = new Set(['UA-40', 'UA-43', 'UA-09']);

// The land that each side holds, as a grid of points 0.05 by 0.035 degrees (about 4 km): Ukraine outside the occupied
// area, and Russia with the occupied area. Until 25.12.2026 the vertices of the oblast borders stood for the land; then
// vertices on the coast of occupied Crimea and on the eastern border of occupied Luhansk, which lie just outside the
// occupied polygons, counted as Ukraine-held, and Rostov oblast came out at 115 km instead of about 280. Crimea,
// Sevastopol and Luhansk oblast (NONE) are therefore left out of Ukraine-held land as a whole, and of the rest only the
// largest connected part counts, without the slivers between the occupied polygons and the borders.
const boxOf = (r) => r.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [180, 90, -180, -90]);
const areas = (list) => list.map((poly) => ({ poly, b: boxOf(poly[0]) }));
const within = (p, list) => list.some(({ poly, b }) => p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3] && inPolys(p, [poly]));
const isUa = (f) => f.properties.iso_3166_2.startsWith('UA-');
const occArea = areas(polys(occupied)), noneArea = areas(adm1.filter((f) => NONE.has(f.properties.iso_3166_2)).flatMap((f) => polys(f.geometry)));
const uaArea = areas(adm1.filter((f) => isUa(f) && !NONE.has(f.properties.iso_3166_2)).flatMap((f) => polys(f.geometry)));
const ruArea = areas(adm1.filter((f) => !isUa(f)).flatMap((f) => polys(f.geometry)));
const DX = 0.05, DY = 0.035, cells = new Map(), ruLand = [];
for (let i = 0; i <= 400; i++) for (let j = 0; j <= 330; j++) {   // up to 55.5° N, so that Kaliningrad oblast counts
  const p = [22 + i * DX, 44 + j * DY];
  if (within(p, occArea) || within(p, noneArea) || within(p, ruArea)) ruLand.push(p);
  else if (within(p, uaArea)) cells.set(i + ',' + j, p);
}
let uaHeld = [];
const seen = new Set();
for (const k0 of cells.keys()) {
  if (seen.has(k0)) continue;
  const part = [], stack = [k0]; seen.add(k0);
  while (stack.length) {
    const k = stack.pop(), [a, b] = k.split(',').map(Number); part.push(cells.get(k));
    for (const q of [`${a + 1},${b}`, `${a - 1},${b}`, `${a},${b + 1}`, `${a},${b - 1}`]) if (cells.has(q) && !seen.has(q)) { seen.add(q); stack.push(q); }
  }
  if (part.length > uaHeld.length) uaHeld = part;
}
const nearest = (p, set) => { let d = Infinity; for (const q of set) d = Math.min(d, km(p, q)); return d; };

const out = {};
for (const f of adm1) {
  const iso = f.properties.iso_3166_2;
  if (NONE.has(iso) || MERGED[iso] || /~$/.test(iso)) continue;
  const ua = iso.startsWith('UA-');
  const p = FIXED[iso] || inner(f.geometry);
  if (!ua && p[0] > 80) continue;
  out[iso] = { side: ua ? 'ua' : 'ru', name: f.properties.name, p: SHOWN[iso] || p, km: Math.round(nearest(p, ua ? ruLand : uaHeld)) };
}
const keys = Object.keys(out).sort();
const body = keys.map((k) => `  '${k}': ${JSON.stringify(out[k])}`).join(',\n');
// how far the held part of Ukraine reaches from Russian-held land at its farthest point (not at a mark), and how far
// the marked Russian regions lie from Ukraine-held land: the chart's caption compares the two
let uaFar = 0; for (const p of uaHeld) if (p[0] < 27) uaFar = Math.max(uaFar, nearest(p, ruLand));
const ruFar = Math.max(...keys.filter((k) => out[k].side === 'ru').map((k) => out[k].km));
fs.writeFileSync('src/content/airwar-places.js', `// Generated by tools/build-airwar.mjs from Natural Earth admin-1 (public domain) and the occupied area (VIINA).
// Do not edit by hand: change the script and run it again. side: the defending country; p: the mark's place [lon, lat];
// km: the distance from the region's measured place (its centre, or the town named in the script) to the nearest land
// that the other side holds; a few marks are drawn apart from that place (SHOWN in the script); name: Natural Earth's name.

/** Regions that share one mark: the key is drawn at the value's mark. */
export const MERGED = ${JSON.stringify(MERGED)};

/** The farthest point of Ukraine-held land from Russian-held land, and the farthest marked Russian region from
 *  Ukraine-held land, in km. */
export const FARTHEST = { ua: ${Math.round(uaFar)}, ru: ${ruFar} };

export const AIRWAR_PLACES = {
${body}
};
`);
console.log(`airwar places: ${keys.filter((k) => out[k].side === 'ua').length} in Ukraine, ${keys.filter((k) => out[k].side === 'ru').length} in Russia`);

// ---------- the days on which each side's reports name a region ----------
// data/airwar/ua-by-day.json and ru-by-day.json hold, for each of the 61 days, the regions that the defending side's
// reports name, each with the URL of one report that names it. A merged region counts for a day if either of its parts
// does. The result is a string of 61 characters for each region, «1» for a day on which it is named.
const DAYS = 61, start = Date.parse('2026-10-01T00:00:00Z');
const strings = {}, crimea = Array(DAYS).fill('0');   // occupied Crimea has a mark of its own, outside both sides' regions
for (const side of ['ua', 'ru']) {
  const file = `data/airwar/${side}-by-day.json`;
  if (!fs.existsSync(file)) { console.log(`airwar days: ${file} missing, ${side} left out`); continue; }
  const { days } = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (days.length !== DAYS) throw new Error(`${file}: ${days.length} days, expected ${DAYS}`);
  for (const d of days) {
    const i = Math.round((Date.parse(d.date + 'T00:00:00Z') - start) / 864e5);
    if (i < 0 || i >= DAYS) throw new Error(`${file}: date ${d.date} outside the period`);
    for (const raw of Object.keys(d.regions)) {
      const iso = MERGED[raw] || raw;
      if (side === 'ru' && (raw === 'UA-43' || raw === 'UA-40')) crimea[i] = '1';
      if (!out[iso]) continue;   // a region without a mark: occupied Ukraine, a sea, or east of 80° E
      (strings[iso] ||= Array(DAYS).fill('0'))[i] = '1';
    }
  }
  // every region of the side that has a mark gets a string, so that a region never named reads as 0, not as missing
  for (const k of keys) if (out[k].side === side) strings[k] ||= Array(DAYS).fill('0');
}
const dayBody = Object.keys(strings).sort().map((k) => `  '${k}': '${strings[k].join('')}'`).join(',\n');
fs.writeFileSync('src/content/airwar-days.js', `// Generated by tools/build-airwar.mjs from data/airwar/*-by-day.json. Do not edit by hand.
// For each region with a mark, 61 characters for 1 October to 30 November 2026: «1» on a day on which the defending
// side's reports name the region (Ukraine: the Air Force's tracking posts; Russia: the Ministry of Defence's statements).

export const AIRWAR_DAYS = {
${dayBody}
};

/** Occupied Crimea in the statements of Russia's Ministry of Defence. */
export const CRIMEA_DAYS = '${crimea.join('')}';
`);
console.log(`airwar days: ${Object.keys(strings).length} regions`);

// ---------- the fighting by front sector ----------
// data/airwar/front-by-day.json (tools/count-front.py): the attacks that Ukraine's General Staff names for each sector.
{
  const { days } = JSON.parse(fs.readFileSync('data/airwar/front-by-day.json', 'utf8')), per = {};
  let clashes = 0, named = 0;
  for (const d of days) { clashes += d.clashes || 0; for (const [k, v] of Object.entries(d.sectors)) { (per[k] ||= []).push(v); named += v; } }
  const sectors = Object.fromEntries(Object.entries(per).sort((a, b) => a[0].localeCompare(b[0])).map(([k, v]) => [k, { avg: Math.round(10 * v.reduce((x, y) => x + y, 0) / v.length) / 10, max: Math.max(...v), days: v.length }]));
  fs.writeFileSync('src/content/front-days.js', `// Generated by tools/build-airwar.mjs from data/airwar/front-by-day.json. Do not edit by hand.
// avg: attacks a day on the days whose statement gives a number; max: the most on one day; share: the part of all clashes
// for which the statements name a sector, in per cent.

export const FRONT_DAYS = ${JSON.stringify({ statements: days.length, clashes, perDay: Math.round(clashes / days.length), share: Math.round(100 * named / clashes), sectors }, null, 1)};
`);
  console.log(`front: ${days.length} statements, ${Object.keys(sectors).length} sectors, ${Math.round(100 * named / clashes)} % named`);
}
