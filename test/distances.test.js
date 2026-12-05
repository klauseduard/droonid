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
