import test from 'node:test';
import assert from 'node:assert/strict';
import { world } from './helpers.js';
import { TARGETS, TOWNS } from '../src/sim/world.js';

test('airspace covers land, the Estonian part of Lake Peipus and the near sea', () => {
  assert.ok(world.inAirspace([26.72, 58.38]), 'Tartu');
  assert.ok(world.inAirspace([27.2, 58.7]), 'Lake Peipus, Estonian side');
  assert.ok(world.inAirspace([27.76, 59.5]), 'sea 10 km north of Sillamäe');
  assert.ok(world.inAirspace([25.5, 59.75]), 'Gulf of Finland, 12 km off the coast');
  assert.ok(world.inAirspace([28.19, 59.38]), 'the centre of Narva');
});

test('airspace excludes Russia, Latvia and the open sea', () => {
  assert.ok(!world.inAirspace([27.75, 58.6]), 'Lake Peipus, Russian side');
  assert.ok(!world.inAirspace(TARGETS.ustluga.p), 'Ust-Luga');
  assert.ok(!world.inAirspace([26.0, 57.3]), 'Latvia');
  assert.ok(!world.inAirspace([21.0, 58.9]), 'open Baltic, 60 km west of Hiiumaa');
  assert.ok(!world.inAirspace([28.215, 59.378]), 'Ivangorod, across the river from Narva');
});

test('water is not land for the alert rule', () => {
  assert.ok(world.overLand([26.72, 58.38]));
  assert.ok(!world.overLand([27.2, 58.7]), 'Lake Peipus');
  assert.ok(!world.overLand([27.76, 59.5]), 'sea');
});

test('Russia and counties', () => {
  assert.ok(world.inRussia(TARGETS.ustluga.p));
  assert.ok(world.inRussia([28.33, 57.82]), 'Pskov');
  assert.ok(!world.inRussia([26.72, 58.38]));
  assert.equal(world.countyAt([26.72, 58.38]), 'Tartumaa');
  assert.equal(world.countyAt([28.19, 59.38]), 'Ida-Virumaa');
  assert.equal(world.countyAt([26.834, 57.609]), 'Võrumaa', 'Krabi');
  assert.equal(world.countyAt([26.04, 58.60]), 'Jõgevamaa', 'Põltsamaa vald');
});

test('every listed town lies on Estonian land and in a county', () => {
  for (const t of TOWNS) {
    assert.ok(world.overLand(t.p), t.name + ' is on Estonian land');
    assert.ok(world.countyAt(t.p), t.name + ' has a county');
  }
});

test('Auvere lies a few kilometres from the Russian border', () => {
  const d = world.distToRussiaKm([27.90, 59.27]);
  assert.ok(d > 0.5 && d < 20, 'distance ' + d.toFixed(1) + ' km');
});

test('coverage is the airspace plus a strip', () => {
  assert.ok(world.inCoverage([28.5, 59.3], 60), '20 km east of Narva');
  assert.ok(!world.inCoverage([30.3, 59.9], 60), 'St Petersburg');
});
