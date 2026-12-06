import test from 'node:test';
import assert from 'node:assert/strict';
import * as z from '../src/sim/borderzone.js';

const { assess } = z;

test('the forest hides a low drone and a higher one clears it', () => {
  const low = assess([7, 10.5], 80, 30);
  assert.equal(low.seen, false); assert.equal(low.hiddenBy, 'mets');
  assert.equal(assess([7, 10.5], 300, 30).seen, true);
});

test('through the gap in the forest, only the curvature of the Earth hides a drone', () => {
  // due east of the radar, 42.5 km away: a 30 m antenna sees down to about 23 m there
  const low = assess([23, 2], 20, 30);
  assert.equal(low.seen, false); assert.equal(low.hiddenBy, 'horisont');
  assert.equal(assess([23, 2], 40, 30).seen, true);
  assert.equal(assess([23, 2], 20, 60).seen, true, 'a higher antenna sees farther');
});

test('the gun: towards Russia by direction, towards a village where a missed shell could fall on it', () => {
  assert.equal(assess([3, 3], 80, 30).fire, 'vene', 'east of the gun');
  assert.equal(assess([-4, 6], 80, 30).fire, 'kula', 'north-west, towards the village');
  assert.equal(assess([-3, -2], 80, 30).fire, 'lubatud', 'south-west');
  assert.equal(assess([12, 12], 80, 30).fire, 'kaugel');
  // for every direction, the village reason holds exactly when the fall area reaches a house
  for (let deg = -180; deg < 180; deg++) {
    const g = z.gunRule(deg), f = g.fall;
    const reaches = z.VILLAGES.some((v) => v.houses.some((h) => Math.hypot(h[0] - f[0], h[1] - f[1]) <= z.FALL_KM));
    assert.equal(g.reasons.includes('kula'), reaches, `direction ${deg}°`);
    assert.equal(g.reasons.includes('vene'), deg >= z.RUSSIA_DIR.a0 && deg <= z.RUSSIA_DIR.a1, `direction ${deg}°`);
  }
  // the village whose sector is drawn must be one a shell can reach: the north-west village lies in such a sector
  assert.ok(z.villageSectors().some(([a, b]) => a <= 142 && 142 <= b));
});

test('the blind zone of the cross-section agrees with the radar test: above it seen, below it hidden', () => {
  for (const u of [0.05, 0.1, 0.25, 0.4, 0.55, 0.7, 0.81, 0.95]) {
    const p = z.along(u).p, d = Math.hypot(p[0] - z.RADAR.x, p[1] - z.RADAR.y);
    for (const antennaM of [10, 30, 60]) {
      const [need] = z.blindZone(p, antennaM, [d]);
      for (const altM of [20, 40, 80, 150, 300, 600]) {
        if (Math.abs(altM - need) < 1) continue;   // the bisection is good to 0.5 m
        assert.equal(z.radarSees(p, altM, antennaM).seen, altM > need, `u ${u}, antenna ${antennaM} m, altitude ${altM} m`);
      }
    }
  }
});

test('every guided step shows the state its sentence claims', () => {
  for (const s of z.RADAR_STEPS) {
    const r = z.radarStep(s.id);
    assert.ok(r.u !== null, `radar step ${s.id} found no place`);
    assert.ok(s.want(z.radarSees(z.along(r.u).p, r.altM, r.antennaM)), `radar step ${s.id}`);
    assert.ok(r.altM >= 20 && r.altM <= 600 && r.antennaM >= 10 && r.antennaM <= 60, `radar step ${s.id} within the sliders`);
  }
  for (const s of z.GUN_STEPS) {
    const deg = z.gunStep(s.id);
    assert.ok(deg !== null && s.want(z.gunRule(deg)), `gun step ${s.id}`);
  }
});
