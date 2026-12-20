// The flight profiles of «Tõrje › Kuidas need lendavad»: flight times follow from the sourced speeds, and the time
// above the radar horizon follows the radar-horizon rule d = 4.12 (√h_radar + √h_target) for level flight.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PROFILES } from '../src/content/defence.js';
import { visibleBeforeMin, profileAltM, profileDistKm } from '../src/app/defence.js';

const W = Object.fromEntries(PROFILES.weapons.map((w) => [w.id, w]));
const D = PROFILES.distanceKm, R = PROFILES.radarM;

test('flight times over 300 km match the sources', () => {
  assert.equal(D / W.iskander.kmh * 60, 5);                       // about 300 seconds (Katkov)
  assert.ok(Math.abs(D / W.kh101.kmh * 60 - 25.4) < 0.2);          // Mach 0.58
  assert.equal(D / W.geran2.kmh * 60, 100);                        // 180 km/h (CSIS)
});

test('a level flight rises above the horizon at 4.12 (√h_radar + √h_target) km', () => {
  for (const w of [W.kh101, W.geran2, W.fp1]) {
    const dKm = Math.min(D, 4.12 * (Math.sqrt(R) + Math.sqrt(w.markM)));
    const expected = dKm / w.kmh * 60;
    assert.ok(Math.abs(visibleBeforeMin(w, D, R) - expected) < 0.5, `${w.id}: ${visibleBeforeMin(w, D, R)} against ${expected}`);
  }
});

test('the ballistic arc is in sight for almost all its flight, the cruise missile only for its last minutes', () => {
  assert.ok(visibleBeforeMin(W.iskander, D, R) > 4);
  assert.ok(visibleBeforeMin(W.kh101, D, R) < 5);
  assert.equal(profileAltM(W.iskander, D / 2, D), 50000);
  assert.equal(profileDistKm(W.iskander, 5, D), 0);
});
