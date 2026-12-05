import test from 'node:test';
import assert from 'node:assert/strict';
import { dropM, hasLineOfSight, horizonKm, minVisibleAltM } from '../src/sim/horizon.js';

const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `expected ${b} ± ${tol}, got ${a}`);

test('the ground drops as the source page states', () => {
  // "10 km: 6 m, 20 km: 24 m, 40 km: 94 m, 50 km: 147 m, 60 km: about 210 m, 100 km: 589 m"
  near(dropM(10), 6, 0.5); near(dropM(20), 24, 0.5); near(dropM(40), 94, 0.5);
  near(dropM(50), 147, 0.5); near(dropM(60), 210, 3); near(dropM(100), 589, 0.5);
});

test('radar horizon of a 30 m antenna', () => { near(horizonKm(30), 22.6, 0.1); });

test('a drone at 80 m is hidden beyond about 59 km from a 30 m antenna', () => {
  assert.ok(minVisibleAltM(55, 30) < 80);
  assert.ok(minVisibleAltM(62, 30) > 80);
});

test('an obstacle raises the lowest visible altitude behind it', () => {
  const free = minVisibleAltM(30, 30), behind = minVisibleAltM(30, 30, [{ dKm: 12, hM: 45 }]);
  assert.equal(free, dropM(30 - horizonKm(30)));
  assert.ok(behind > free + 30, `behind the obstacle: ${behind}`);
});

test('sampled line of sight agrees with the closed form over smooth ground', () => {
  for (const d of [10, 30, 50, 70]) {
    const need = minVisibleAltM(d, 30);
    assert.ok(hasLineOfSight(d, 30, need + 3, () => 0, 400), `visible just above the limit at ${d} km`);
    if (need > 3) assert.ok(!hasLineOfSight(d, 30, need - 3, () => 0, 400), `hidden just below the limit at ${d} km`);
  }
});
