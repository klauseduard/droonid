// The distances in the model's comment on claim v09 must follow from data/geo.json.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { distKm, interpolate } from '../src/sim/geo.js';
import { CLAIMS, CLAIM_CHECK } from '../src/content/claims.js';

const geo = JSON.parse(readFileSync(new URL('../data/geo.json', import.meta.url), 'utf8'));
const country = (a2) => geo.region.countries.features.find((f) => f.properties.a2 === a2);
const polys = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
const outer = (g) => polys(g).flatMap((p) => p[0]);

function inside(p, g) {
  let hit = false;
  for (const poly of polys(g)) for (const ring of poly) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) hit = !hit;
    }
  }
  return hit;
}

const UST_LUGA = [28.39, 59.68];
const ukraine = outer(country('UA').geometry).filter((p) => p[1] > 50.5);       // the northern part is enough
const leningrad = outer(geo.region.leningrad.geometry).filter((p) => p[1] < 59.5); // its southern edge
const others = ['BY', 'LV', 'LT', 'EE', 'PL', 'FI'].map((a2) => country(a2).geometry);
const crossesOthers = (a, b) => {
  const n = Math.ceil(distKm(a, b) / 4);
  for (let k = 0; k <= n; k++) if (others.some((g) => inside(interpolate(a, b, k / n), g))) return true;
  return false;
};

/** The shortest straight line from the north of Ukraine to any of the targets; with `only`, one that crosses no third country. */
function shortest(targets, only) {
  let best = Infinity;
  for (const a of ukraine) for (const b of targets) {
    const d = distKm(a, b);
    if (d < best && (!only || !crossesOthers(a, b))) best = d;
  }
  return best;
}
const tens = (km) => Math.round(km / 10) * 10;

test('the distances in the comment on claim v09 follow from the map data', () => {
  const got = [shortest(leningrad), shortest([UST_LUGA]), shortest(leningrad, true), shortest([UST_LUGA], true)].map(tens);
  assert.deepEqual(got, [700, 860, 710, 880]);
  const note = CLAIMS.find((c) => c.id === 'v09').note;
  for (const km of got) assert.ok(note.includes(`umbes ${km} kilomeetrit`) || note.includes(`umbes ${km} `) || note.includes(` ${km} kilomeetrit`), `the comment does not give ${km} km`);
});

test('the checklist line on distance names both shortest lines', () => {
  assert.ok(CLAIM_CHECK.includes('umbes 860 kilomeetrit'));
  assert.ok(CLAIM_CHECK.includes('umbes 880 kilomeetrit'));
});

test('Crimea is drawn as part of Ukraine (UN General Assembly resolution 68/262)', () => {
  for (const [name, p] of [['Simferopol', [34.10, 44.95]], ['Sevastopol', [33.52, 44.60]]]) {
    assert.ok(inside(p, country('UA').geometry), `${name} is not in Ukraine`);
    assert.ok(!inside(p, country('RU').geometry), `${name} is in Russia`);
  }
});

test('the texts on the occupied area give the date and the share of the map data', async () => {
  const { UA_AREAS } = await import('../src/content/ukraine.js');
  const { UA_KEY, VIEWS } = await import('../src/content/text.js');
  const occ = geo.region.ukraine.occupied;
  const ringArea = (r) => { let a = 0; for (let i = 0; i < r.length - 1; i++) { const [x1, y1] = r[i], [x2, y2] = r[i + 1]; a += (x2 - x1) * Math.PI / 180 * (2 + Math.sin(y1 * Math.PI / 180) + Math.sin(y2 * Math.PI / 180)); } return Math.abs(a / 2); };
  const area = (g) => polys(g).reduce((s, p) => s + ringArea(p[0]) - p.slice(1).reduce((h, r) => h + ringArea(r), 0), 0);
  const share = Math.round(100 * area(occ.geometry) / area(country('UA').geometry));
  const [y, m, d] = occ.properties.date.split('-').map(Number);
  const month = ['jaanuaril', 'veebruaril', 'märtsil', 'aprillil', 'mail', 'juunil', 'juulil', 'augustil', 'septembril', 'oktoobril', 'novembril', 'detsembril'][m - 1];
  const when = `${d}. ${month} ${y}`;
  assert.ok(UA_AREAS.okup.html.includes(when), `the text of the occupied area does not give ${when}`);
  assert.ok(UA_KEY.includes(when), `the key does not give ${when}`);
  for (const t of [UA_AREAS.okup.html, VIEWS.ukraina.html]) assert.ok(t.includes(`umbes ${share} protsenti`), `a text does not give ${share} per cent`);
});

test("Russia's attack arrows start in Russia or in occupied Ukraine, end in Ukraine outside the occupied area, and name sources that exist", async () => {
  const { ATTACKS, ATTACKS_TEXT } = await import('../src/content/ruattacks.js');
  const { SOURCES } = await import('../src/content/sources.js');
  const occupied = geo.region.ukraine.occupied.geometry, crimea = geo.region.ukraine.crimea.geometry;
  for (const a of ATTACKS) {
    const start = a.path[0], tip = a.path[a.path.length - 1];
    assert.ok(inside(start, country('RU').geometry) || inside(start, crimea) || inside(start, occupied), `${a.id} starts outside Russia and occupied Ukraine`);
    assert.ok(inside(tip, country('UA').geometry) && !inside(tip, occupied) && !inside(tip, crimea), `${a.id} does not end in Ukraine outside the occupied area`);
    for (let i = 1; i < a.path.length; i++) for (const f of [0.25, 0.5, 0.75]) {
      const p = [a.path[i - 1][0] + (a.path[i][0] - a.path[i - 1][0]) * f, a.path[i - 1][1] + (a.path[i][1] - a.path[i - 1][1]) * f];
      assert.ok(!inside(p, country('BY').geometry), `${a.id} is drawn over Belarus, which no source says`);
    }
    for (const k of a.src) assert.ok(SOURCES[k], `${a.id}: source ${k} is missing`);
    assert.ok(a.days >= 1 && a.days <= 61, `${a.id}: days out of the 61 counted`);
  }
  for (const k of ATTACKS_TEXT.src) assert.ok(SOURCES[k], `ATTACKS_TEXT: source ${k} is missing`);
});

test("Ukraine's strike arrows start in Ukraine outside the occupied area, end in Russia, avoid Belarus, and name sources that exist", async () => {
  const { UA_STRIKES, UA_STRIKES_TEXT } = await import('../src/content/uastrikes.js');
  const { SOURCES } = await import('../src/content/sources.js');
  const occupied = geo.region.ukraine.occupied.geometry, crimea = geo.region.ukraine.crimea.geometry;
  for (const a of UA_STRIKES) {
    const start = a.path[0], tip = a.path[a.path.length - 1];
    assert.ok(inside(start, country('UA').geometry) && !inside(start, occupied) && !inside(start, crimea), `${a.id} does not start in Ukraine outside the occupied area`);
    assert.ok(inside(tip, country('RU').geometry), `${a.id} does not end in Russia`);
    for (let i = 1; i < a.path.length; i++) for (const f of [0.25, 0.5, 0.75]) {
      const p = [a.path[i - 1][0] + (a.path[i][0] - a.path[i - 1][0]) * f, a.path[i - 1][1] + (a.path[i][1] - a.path[i - 1][1]) * f];
      assert.ok(!inside(p, country('BY').geometry), `${a.id} is drawn over Belarus`);
    }
    for (const k of a.src) assert.ok(SOURCES[k], `${a.id}: source ${k} is missing`);
    assert.ok(a.days >= 1 && a.days <= 61, `${a.id}: days out of the 61 counted`);
  }
  for (const k of UA_STRIKES_TEXT.src) assert.ok(SOURCES[k], `UA_STRIKES_TEXT: source ${k} is missing`);
});
