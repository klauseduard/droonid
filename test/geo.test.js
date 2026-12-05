import test from 'node:test';
import assert from 'node:assert/strict';
import { along, angDiff, bearingDeg, destination, distKm, distToLineKm, lineLengthKm, offsetKm, polygonTester } from '../src/sim/geo.js';
import { NEAREST_UA, TARGETS } from '../src/sim/world.js';

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} expected ${b} ± ${tol}, got ${a}`);

test('distances match the figures of the source page', () => {
  near(distKm(NEAREST_UA, TARGETS.ustluga.p), 857, 3, 'Ukraine to Ust-Luga');
  near(distKm(NEAREST_UA, TARGETS.primorsk.p), 927, 3, 'Ukraine to Primorsk');
  near(distKm(NEAREST_UA, TARGETS.peterburi.p), 859, 3, 'Ukraine to St Petersburg');
  near(distKm([28.02, 59.48], TARGETS.ustluga.p), 30, 2, 'Estonian border to Ust-Luga');
});

test('destination inverts distance and bearing', () => {
  const a = [26.7, 58.4], b = [28.39, 59.68];
  const c = destination(a, bearingDeg(a, b), distKm(a, b));
  near(c[0], b[0], 1e-6); near(c[1], b[1], 1e-6);
});

test('offsetKm moves east and north', () => {
  const p = offsetKm([27, 59], 10, 0), q = offsetKm([27, 59], 0, 10);
  near(distKm([27, 59], p), 10, 0.01); assert.ok(p[0] > 27); near(p[1], 59, 0.01);
  near(q[1] - 59, 10 / 111.19, 0.001); near(q[0], 27, 1e-9);
});

test('angDiff gives the short way round', () => {
  assert.equal(angDiff(350, 10), 20);
  assert.equal(angDiff(10, 350), -20);
  assert.equal(angDiff(0, 180), 180);
});

test('along walks a polyline and clamps at the end', () => {
  const line = [[27, 58], [27, 59], [28, 59]];
  const len = lineLengthKm(line);
  near(along(line, 0).point[1], 58, 1e-9);
  near(along(line, 111.19 / 2).point[1], 58.5, 0.01);
  near(along(line, len + 50).point[0], 28, 1e-6);
});

test('distance to a line', () => {
  near(distToLineKm([27, 58.5], [[27.5, 58], [27.5, 59]]), 0.5 * 111.32 * Math.cos(58.5 * Math.PI / 180), 0.2);
});

test('polygon tester respects holes', () => {
  const t = polygonTester({ type: 'Polygon', coordinates: [[[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]], [[4, 4], [6, 4], [6, 6], [4, 6], [4, 4]]] });
  assert.ok(t([1, 1])); assert.ok(!t([5, 5])); assert.ok(!t([11, 1]));
});
