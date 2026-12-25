#!/usr/bin/env node
// Derive data/geo.json from Natural Earth and OpenStreetMap. Run with: npm run data
//
// Inputs
//   node_modules/world-atlas/countries-50m.json and countries-10m.json (Natural Earth admin-0, as TopoJSON)
//   data/raw/ne_10m_lakes.geojson (Natural Earth)
//   data/raw/ne_10m_admin_1_states_provinces.geojson (Natural Earth): the Leningrad oblast, for the distances in the claims
//   data/raw/viina-control-latest.csv, viina-gn_UA_tess.geojson (VIINA, ODbL): the occupied area of the Ukraine view
//   data/raw/osm-ee.json, data/raw/osm-county-*.json (OpenStreetMap boundaries through Nominatim)
//   tools/fetch-raw.mjs downloads the files in data/raw/, which is not committed.
//
// Output sections
//   region    countries and large lakes at 1:50m, clipped to REGION_BOX, for the view from Ukraine to the Gulf of Finland
//   detail    countries and lakes at 1:10m, clipped to DETAIL_BOX; Estonia's land, counties and borders from OpenStreetMap
//   airspace  the OpenStreetMap boundary of Estonia, which includes the territorial sea, and its seaward part as lines
//
// Why two sources: Natural Earth is generalised for small scales and puts the border near Narva about 1 km too far
// west, so that the centre of Narva falls into Russia. The OpenStreetMap boundary is accurate to tens of metres.
// Natural Earth still supplies the coastline: Estonia's land is the OpenStreetMap boundary cut by Natural Earth land.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { feature, mesh } from 'topojson-client';
import polygonClipping from 'polygon-clipping';
import { COUNTIES } from './county-names.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

const REGION_BOX = [-12, 34, 80, 76];      // lon0, lat0, lon1, lat1 (80° E: past Omsk, the farthest region the map «Ukraina ja Venemaa» names)
// Beyond it the widest maps show the globe to its horizon, so the rest of the world is there in coarse outline (1:110m):
// without it Siberia and North Africa ended in a straight edge and turned into sea.
const WORLD_BOXES = [[-180, -60, -12, 84], [80, -60, 180, 84], [-12, -60, 80, 34], [-12, 76, 80, 84]];
const DETAIL_BOX = [19.5, 53, 35.5, 62];
const NEAR_BOX = [20.5, 56.8, 29.6, 60.7];   // where Natural Earth land is needed for cutting Estonia's outline

// ISO 3166 numeric code (the id in world-atlas) to the code the app styles by, and the Estonian name for labels.
const NAMES = {
  233: ['EE', 'Eesti'], 643: ['RU', 'Venemaa'], 804: ['UA', 'Ukraina'], 428: ['LV', 'Läti'], 440: ['LT', 'Leedu'],
  112: ['BY', 'Valgevene'], 246: ['FI', 'Soome'], 752: ['SE', 'Rootsi'], 616: ['PL', 'Poola'], 578: ['NO', 'Norra'],
  208: ['DK', 'Taani'], 276: ['DE', 'Saksamaa'], 498: ['MD', 'Moldova'], 642: ['RO', 'Rumeenia'], 348: ['HU', 'Ungari'],
  703: ['SK', 'Slovakkia'], 203: ['CZ', 'Tšehhi'], 40: ['AT', 'Austria'], 100: ['BG', 'Bulgaaria'], 792: ['TR', 'Türgi'],
  268: ['GE', 'Gruusia'], 398: ['KZ', 'Kasahstan'], 688: ['RS', 'Serbia'], 191: ['HR', 'Horvaatia'], 705: ['SI', 'Sloveenia'],
  70: ['BA', 'Bosnia'], 499: ['ME', 'Montenegro'], 8: ['AL', 'Albaania'], 807: ['MK', 'Põhja-Makedoonia'], 300: ['GR', 'Kreeka'],
  380: ['IT', 'Itaalia'], 756: ['CH', 'Šveits'], 528: ['NL', 'Holland'], 56: ['BE', 'Belgia'], 250: ['FR', 'Prantsusmaa'],
  442: ['LU', 'Luksemburg'], 51: ['AM', 'Armeenia'], 31: ['AZ', 'Aserbaidžaan'], 826: ['GB', 'Suurbritannia']
};

// ---------- geometry helpers ----------

const round = (v, d) => { const k = 10 ** d; return Math.round(v * k) / k; };

/** Sutherland–Hodgman: clip one ring against an axis-aligned box. Rings stay closed. */
function clipRing(ring, [x0, y0, x1, y1]) {
  const edges = [
    [(p) => p[0] >= x0, (a, b) => [x0, a[1] + (b[1] - a[1]) * (x0 - a[0]) / (b[0] - a[0])]],
    [(p) => p[0] <= x1, (a, b) => [x1, a[1] + (b[1] - a[1]) * (x1 - a[0]) / (b[0] - a[0])]],
    [(p) => p[1] >= y0, (a, b) => [a[0] + (b[0] - a[0]) * (y0 - a[1]) / (b[1] - a[1]), y0]],
    [(p) => p[1] <= y1, (a, b) => [a[0] + (b[0] - a[0]) * (y1 - a[1]) / (b[1] - a[1]), y1]]
  ];
  let out = ring.slice(0, -1);
  for (const [inside, cut] of edges) {
    const src = out; out = [];
    for (let i = 0; i < src.length; i++) {
      const a = src[i], b = src[(i + 1) % src.length], ia = inside(a), ib = inside(b);
      if (ia) out.push(a);
      if (ia !== ib) out.push(cut(a, b));
    }
    if (out.length < 3) return null;
  }
  out.push(out[0]);
  return out;
}

function tidy(ring, digits) {
  const out = [];
  for (const p of ring) {
    const q = [round(p[0], digits), round(p[1], digits)];
    const l = out[out.length - 1];
    if (!l || l[0] !== q[0] || l[1] !== q[1]) out.push(q);
  }
  if (out.length < 4) return null;
  const a = out[0], z = out[out.length - 1];
  if (a[0] !== z[0] || a[1] !== z[1]) out.push(a);
  return out;
}

/**
 * Make a ring continuous in longitude. Russia's outline crosses the 180th meridian, where the data jumps from 180 to
 * -180; clipped as it is, that jump becomes an edge across the whole box and paints a wedge over Scandinavia.
 */
function unwrap(ring) {
  let shift = 0, prev = ring[0][0], lo = Infinity, hi = -Infinity;
  const out = ring.map((p) => {
    let x = p[0] + shift;
    if (x - prev > 180) { shift -= 360; x -= 360; } else if (x - prev < -180) { shift += 360; x += 360; }
    prev = x;
    if (x < lo) lo = x; if (x > hi) hi = x;
    return [x, p[1]];
  });
  // the ring may have started on the far side of the meridian: bring its middle back between -180 and 180
  const turn = Math.round((lo + hi) / 2 / 360) * 360;
  return turn ? out.map((p) => [p[0] - turn, p[1]]) : out;
}

/** Clip a Polygon or MultiPolygon geometry to a box and round it. Returns a MultiPolygon or null. */
function clipGeometry(geom, box, digits) {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
  const out = [];
  for (const poly of polys) {
    const outer = clipRing(unwrap(poly[0]), box);
    const t = outer && tidy(outer, digits);
    if (!t) continue;
    const rings = [t];
    for (const hole of poly.slice(1)) { const h = clipRing(unwrap(hole), box); const th = h && tidy(h, digits); if (th) rings.push(th); }
    out.push(rings);
  }
  return out.length ? { type: 'MultiPolygon', coordinates: out } : null;
}

function clipLine(line, [x0, y0, x1, y1], digits) {
  const parts = []; let cur = [];
  for (const p of line) {
    if (p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1) cur.push([round(p[0], digits), round(p[1], digits)]);
    else { if (cur.length > 1) parts.push(cur); cur = []; }
  }
  if (cur.length > 1) parts.push(cur);
  return parts;
}

function bboxOf(rings) {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const r of rings) for (const p of r) { if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0]; if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1]; }
  return [a, b, c, d];
}

function inRing(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** A point-in-MultiPolygon tester with a bounding box per polygon. */
function tester(geom) {
  const polys = (geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates).map((rings) => ({ rings, box: bboxOf([rings[0]]) }));
  return (x, y) => {
    for (const { rings, box } of polys) {
      if (x < box[0] || x > box[2] || y < box[1] || y > box[3]) continue;
      if (!inRing(x, y, rings[0])) continue;
      let hole = false;
      for (let k = 1; k < rings.length; k++) if (inRing(x, y, rings[k])) { hole = true; break; }
      if (!hole) return true;
    }
    return false;
  };
}

/** Douglas–Peucker on a polyline. A closed ring is split at the point farthest from its start, so both halves have a base line. */
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const n = pts.length - 1;
  if (pts[0][0] === pts[n][0] && pts[0][1] === pts[n][1]) {
    let far = 0, at = 0;
    for (let i = 1; i < n; i++) { const d = Math.hypot(pts[i][0] - pts[0][0], pts[i][1] - pts[0][1]); if (d > far) { far = d; at = i; } }
    if (at === 0) return pts;
    return simplify(pts.slice(0, at + 1), tol).concat(simplify(pts.slice(at), tol).slice(1));
  }
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let worst = 0, at = -1;
    const ax = pts[a][0], ay = pts[a][1], dx = pts[b][0] - ax, dy = pts[b][1] - ay, len = Math.hypot(dx, dy) || 1e-12;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / len;
      if (d > worst) { worst = d; at = i; }
    }
    if (worst > tol) { keep[at] = 1; stack.push([a, at], [at, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}

// ---------- build ----------

function countries(topoPath, box, digits) {
  const topo = read(topoPath);
  const fc = feature(topo, topo.objects.countries);
  const out = [];
  for (const f of fc.features) {
    const g = clipGeometry(f.geometry, box, digits);
    if (!g) continue;
    const n = NAMES[Number(f.id)];
    out.push({ type: 'Feature', properties: { a2: n ? n[0] : 'XX', name: n ? n[1] : f.properties.name }, geometry: g });
  }
  return { topo, raw: fc.features, features: out };
}

/**
 * Coastlines and borders as lines, for drawing outlines. A polygon outline would also draw the edge of the clip box.
 * skip(a, b) leaves out the border between two countries, given their numeric ids.
 */
function outlines(topo, box, digits, skip = () => false) {
  const m = mesh(topo, topo.objects.countries, (a, b) => !skip(Number(a.id), Number(b.id)));
  return m.coordinates.flatMap((l) => clipLine(l, box, digits));
}

const region = countries('node_modules/world-atlas/countries-50m.json', REGION_BOX, 2);
const detail = countries('node_modules/world-atlas/countries-10m.json', DETAIL_BOX, 3);
const WORLD = 'node_modules/world-atlas/countries-110m.json';
const world = WORLD_BOXES.map((b) => countries(WORLD, b, 1));
const worldLines = world.flatMap((w, i) => outlines(w.topo, WORLD_BOXES[i], 1));

// Crimea. Natural Earth's default countries draw the peninsula as Russia, the situation on the ground since 2014. UN
// General Assembly resolution 68/262 affirms Ukraine's territorial integrity within its internationally recognised
// borders, and this model draws Crimea as Ukraine; the occupation is shown as its own layer. The peninsula is a
// separate polygon of Russia's MultiPolygon (no land joins it to Russia), so it moves whole.
{
  const ru = region.features.find((f) => f.properties.a2 === 'RU'), ua = region.features.find((f) => f.properties.a2 === 'UA');
  const k = ru.geometry.coordinates.findIndex((poly) => inRing(34.10, 44.95, poly[0]));   // Simferopol
  if (k < 0) throw new Error('Crimea is no longer a polygon of Russia in the source data; check the Crimea rule');
  ua.geometry.coordinates.push(ru.geometry.coordinates.splice(k, 1)[0]);
}
/** Borders of the region without the line that the source draws across the Perekop isthmus between Crimea and
 *  mainland Ukraine: the border of Russia and Ukraine is kept only where it lies north of 46.5° N. */
function regionOutlines() {
  const ruua = (a, b) => (a === 643 && b === 804) || (a === 804 && b === 643);
  const rest = outlines(region.topo, REGION_BOX, 2, ruua);
  const m = mesh(region.topo, region.topo.objects.countries, (a, b) => ruua(Number(a.id), Number(b.id)));
  const land = m.coordinates.flatMap((l) => clipLine(l, REGION_BOX, 2)).filter((l) => Math.max(...l.map((q) => q[1])) > 46.5);
  return [...rest, ...land];
}

const lakesRaw = read('data/raw/ne_10m_lakes.geojson').features;
function lakes(box, digits, maxRank) {
  const out = [];
  for (const f of lakesRaw) {
    if (f.properties.scalerank > maxRank) continue;
    if (f.properties.name === 'Kakhovka Reservoir') continue;   // drained after its dam was destroyed on 6 June 2023
    const g = clipGeometry(f.geometry, box, digits);
    if (g) out.push({ type: 'Feature', properties: { name: f.properties.name || '' }, geometry: g });
  }
  return out;
}

// ---------- Estonia from OpenStreetMap ----------

const osm = (file) => read('data/raw/' + file)[0].geojson;
const polysOf = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
const roundMulti = (coords, digits) => coords.map((poly) => poly.map((r) => tidy(r, digits)).filter(Boolean)).filter((poly) => poly.length);

const eeGeom = osm('osm-ee.json');
if (eeGeom.type !== 'Polygon' || eeGeom.coordinates.length !== 1) throw new Error('expected the boundary of Estonia as one ring');
const eeRing = tidy(eeGeom.coordinates[0], 4);

const raw10 = (id) => detail.raw.find((f) => String(f.id) === String(id)).geometry;
const nearLand = (id) => clipGeometry(raw10(id), NEAR_BOX, 4).coordinates;
const neLand = polygonClipping.union(nearLand(233), nearLand(643), nearLand(428));
const eeLand = roundMulti(polygonClipping.intersection([eeRing], neLand), 4).filter((poly) => poly[0].length >= 4);

const counties = COUNTIES.map((c) => {
  const cut = roundMulti(polygonClipping.intersection(polysOf(osm(`osm-county-${c}.json`)), eeLand), 3);
  if (!cut.length) throw new Error('county without land: ' + c);
  return { type: 'Feature', properties: { name: c + 'maa' }, geometry: { type: 'MultiPolygon', coordinates: cut } };
});

/**
 * Split the boundary ring by what lies outside it: Russia, Latvia or the sea. For each segment a point 1.5 km outside
 * is tested against Natural Earth; where Natural Earth still shows Estonia there (its border is displaced), a point
 * farther out decides. A majority filter over 7 segments removes single misjudged segments.
 */
function splitBoundary(ring) {
  const inRU = tester(raw10(643)), inLV = tester(raw10(428)), inEEne = tester(raw10(233));
  const inEEosm = tester({ type: 'Polygon', coordinates: [ring] });
  let area = 0;
  for (let i = 0; i < ring.length - 1; i++) area += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  const sign = area > 0 ? 1 : -1;   // counter-clockwise: the outside is on the right
  const n = ring.length - 1, cls = new Array(n);
  for (let i = 0; i < n; i++) {
    const a = ring[i], b = ring[i + 1], my = (a[1] + b[1]) / 2, mx = (a[0] + b[0]) / 2;
    const kx = 111.32 * Math.cos(my * Math.PI / 180), ky = 110.57;
    const dx = (b[0] - a[0]) * kx, dy = (b[1] - a[1]) * ky, len = Math.hypot(dx, dy) || 1;
    const ox = sign * dy / len, oy = -sign * dx / len;   // unit vector pointing outside, in km
    const at = (km) => [mx + ox * km / kx, my + oy * km / ky];
    // null: the point fell back into Estonia (a river meander, or Natural Earth's displaced border); try farther out
    const judge = (p) => (inEEosm(p[0], p[1]) ? null : inRU(p[0], p[1]) ? 'RU' : inLV(p[0], p[1]) ? 'LV' : inEEne(p[0], p[1]) ? null : 'sea');
    cls[i] = judge(at(1.5)) || judge(at(4)) || judge(at(8)) || null;
  }
  // a segment that could not be judged takes the class of the nearest judged segment before it
  const firstKnown = cls.findIndex((c) => c);
  for (let k = 1; k <= n; k++) { const i = (firstKnown + k) % n; if (!cls[i]) cls[i] = cls[(i - 1 + n) % n]; }
  const smooth = cls.map((_, i) => {
    const count = {};
    for (let k = -3; k <= 3; k++) { const c = cls[(i + k + n) % n]; count[c] = (count[c] || 0) + 1; }
    return Object.keys(count).sort((x, y) => count[y] - count[x])[0];
  });
  const lines = { RU: [], LV: [], sea: [] };
  let start = 0;
  while (start < n && smooth[start] === smooth[(start - 1 + n) % n]) start++;   // begin at a change of class
  for (let k = 0; k < n;) {
    const i = (start + k) % n, c = smooth[i], line = [ring[i]];
    let m = 0;
    while (k + m < n && smooth[(start + k + m) % n] === c) { line.push(ring[(start + k + m) % n + 1] || ring[1]); m++; }
    lines[c].push(line);
    k += m;
  }
  return lines;
}
const boundary = splitBoundary(eeRing);

// Leningrad oblast at 1:10m, for the distances that the claims view compares with a Russian official's figure
const lenRaw = read('data/raw/ne_10m_admin_1_states_provinces.geojson').features.find((f) => f.properties.iso_3166_2 === 'RU-LEN');
if (!lenRaw) throw new Error('Leningrad oblast (RU-LEN) not found in the admin-1 file');
const leningrad = { type: 'Feature', properties: { iso: 'RU-LEN' }, geometry: clipGeometry(lenRaw.geometry, REGION_BOX, 2) };

// Ukraine view: Crimea and Sevastopol (occupied since 2014; Natural Earth files them under Russia, the model draws them
// as Ukraine), and the four oblasts that Russia claims to have annexed in 2022 (Donetsk, Luhansk, Zaporizhzhia, Kherson).
// These are administrative borders, not the line of contact: part of each oblast is free, and the model says so.
const adm1 = read('data/raw/ne_10m_admin_1_states_provinces.geojson').features;
const byIso = (iso) => { const f = adm1.find((x) => x.properties.iso_3166_2 === iso); if (!f) throw new Error('admin-1 region ' + iso + ' not found'); return f.geometry; };
const merge = (isos) => {
  const polys = isos.map(byIso).map((g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates));
  return clipGeometry({ type: 'MultiPolygon', coordinates: polygonClipping.union(...polys) }, REGION_BOX, 2);
};
// The occupied area: the union of the cells of all populated places that VIINA marks RU on its latest day. VIINA's
// status is a majority vote of five sources; the cells are drawn around places, so the edge is not the line of contact.
const viinaRows = fs.readFileSync(path.join(ROOT, 'data/raw/viina-control-latest.csv'), 'utf8').trim().split('\n');
const vHead = viinaRows[0].split(','), vId = vHead.indexOf('geonameid'), vDate = vHead.indexOf('date'), vStatus = vHead.indexOf('status');
if (vId < 0 || vDate < 0 || vStatus < 0) throw new Error('VIINA columns have changed: ' + viinaRows[0]);
const vRows = viinaRows.slice(1).map((l) => l.split(','));
const viinaDate = vRows[0][vDate];
const ruIds = new Set(vRows.filter((r) => r[vStatus] === 'RU').map((r) => String(Math.round(Number(r[vId])))));
const cellRound = (x) => Math.round(x * 200) / 200;   // 0.005°: shared edges meet exactly, and the union stays fast
const ruCells = read('data/raw/viina-gn_UA_tess.geojson').features
  .filter((f) => ruIds.has(String(Math.round(f.properties.geonameid))))
  .map((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map((poly) => poly.map((ring) => ring.map(([x, y]) => [cellRound(x), cellRound(y)]))));
let occupiedRaw = [];
for (let i = 0; i < ruCells.length; i += 200) occupiedRaw = polygonClipping.union(occupiedRaw, ...ruCells.slice(i, i + 200));
const ukraine = {
  occupied: { type: 'Feature', properties: { id: 'okup', date: `${viinaDate.slice(0, 4)}-${viinaDate.slice(4, 6)}-${viinaDate.slice(6, 8)}`, places: ruIds.size }, geometry: clipGeometry({ type: 'MultiPolygon', coordinates: occupiedRaw }, REGION_BOX, 2) },
  crimea: { type: 'Feature', properties: { id: 'krimm' }, geometry: merge(['UA-43', 'UA-40']) },
  claimed: { type: 'Feature', properties: { id: 'annekt' }, geometry: merge(['UA-14', 'UA-09', 'UA-23', 'UA-65']) }
};

const fc = (features) => ({ type: 'FeatureCollection', features });
const out = {
  note: 'Derived by tools/build-data.mjs. Coastlines, lakes and countries: Natural Earth. Boundary and counties of Estonia: © OpenStreetMap contributors, ODbL. Occupied area of Ukraine: contains information from VIINA, which is made available here under the Open Database License (ODbL).',
  regionBox: REGION_BOX,
  detailBox: DETAIL_BOX,
  world: { countries: fc(world.flatMap((w) => w.features)), lines: worldLines },
  region: { countries: fc(region.features), lakes: fc(lakes(REGION_BOX, 2, 4)), lines: regionOutlines(), leningrad, ukraine },
  detail: {
    countries: fc(detail.features),
    // without Estonia's borders with Russia and Latvia, which come from OpenStreetMap below
    lines: outlines(detail.topo, DETAIL_BOX, 3, (a, b) => a !== b && (a === 233 || b === 233)),
    lakes: fc(lakes(DETAIL_BOX, 3, 8)),
    eeLand: { type: 'MultiPolygon', coordinates: eeLand },
    counties: fc(counties),
    borderRU: boundary.RU,
    borderLV: boundary.LV
  },
  // ring: the boundary of Estonia including its territorial sea; limit: the part of it that faces the sea
  airspace: { ring: eeRing, limit: boundary.sea }
};

fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
const file = path.join(ROOT, 'data/geo.json');
fs.writeFileSync(file, JSON.stringify(out));
const kb = (o) => (JSON.stringify(o).length / 1024).toFixed(0) + ' KB';
const pts = (lines) => lines.map((l) => l.length).join('+');
console.log(`wrote ${file}: ${kb(out)}`);
console.log(`  region countries ${region.features.length} (${kb(out.region.countries)}), lakes ${out.region.lakes.features.length}, lines ${kb(out.region.lines)}`);
console.log(`  detail countries ${detail.features.length} (${kb(out.detail.countries)}), lakes ${out.detail.lakes.features.length} (${kb(out.detail.lakes)}), lines ${kb(out.detail.lines)}`);
console.log(`  Estonia: boundary ${eeRing.length} points, land ${eeLand.length} polygon(s) (${kb(eeLand)}), counties ${counties.length} (${kb(out.detail.counties)})`);
console.log(`  boundary parts by points: Russia ${pts(boundary.RU)}; Latvia ${pts(boundary.LV)}; sea ${pts(boundary.sea)}`);
