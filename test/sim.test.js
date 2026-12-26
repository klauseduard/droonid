import test from 'node:test';
import assert from 'node:assert/strict';
import { world } from './helpers.js';
import { runScenario, STATUS } from '../src/sim/sim.js';
import { buildScenario, waveScenario } from '../src/sim/scenarios.js';
import { fireBlockers } from '../src/sim/defence.js';
import { params } from '../src/sim/rules.js';
import { angDiff, bearingDeg, distKm } from '../src/sim/geo.js';
import { TARGETS } from '../src/sim/world.js';

const run = (name, opts) => runScenario(world, buildScenario(name, opts));
const types = (r) => r.events.map((e) => e.type);
const last = (r, type) => r.events.filter((e) => e.type === type).pop();

test('the same seed gives the same run', () => {
  const a = run('wave', { seed: 5, count: 25 }), b = run('wave', { seed: 5, count: 25 });
  assert.deepEqual(a.events, b.events);
  assert.deepEqual(a.stats, b.stats);
  const c = run('wave', { seed: 6, count: 25 });
  assert.notDeepEqual(a.events, c.events);
});

test('without a fault the drone reaches the target and never enters Estonia', () => {
  const r = run('plaan');
  assert.equal(r.drones[0].status, STATUS.HIT);
  assert.equal(r.stats.enteredEE, 0);
  assert.ok(distKm(r.drones[0].pos, TARGETS.ustluga.p) < 0.5);
});

test('a wrong waypoint leads the drone through Estonia although its navigation works', () => {
  const r = run('seadistus');
  assert.equal(r.stats.enteredEE, 1);
  assert.ok(!types(r).includes('jam') && !types(r).includes('spoof'));
  assert.equal(r.drones[0].status, STATUS.HIT, 'it still reaches the target');
});

test('jamming: the believed position separates from the true one, and the drone crosses Estonia', () => {
  const r = run('segamine');
  const wander = last(r, 'wander');
  assert.ok(wander && wander.errKm > 10, 'navigation error at the end of jamming');
  assert.equal(r.stats.enteredEE, 1);
  assert.ok(types(r).includes('alert'));
  assert.ok(!types(r).includes('shot-down'), 'a drone at 80 m is not fired at');
  const noFire = r.events.filter((e) => e.type === 'no-fire');
  assert.ok(noFire.length > 0 && noFire.every((e) => e.reasons.includes('madal') || e.reasons.includes('piir')));
  assert.ok(noFire.some((e) => e.reasons.includes('madal')));
  // no source says what follows an unpredictable direction: the example stops in the air over Estonia, with no turn back
  assert.ok(!types(r).includes('reseek') && !types(r).includes('hit-target'));
  assert.equal(r.drones[0].status, STATUS.FLYING);
  assert.ok(world.overLand(r.drones[0].pos) && world.inAirspace(r.drones[0].pos));
});

test('«Lennu kulg»: every branch ends as its text says, and the list of the six ways agrees', async () => {
  const { flightSpec } = await import('../src/sim/branches.js');
  const entersEstonia = (R) => types(R.r).includes('enter-ee');
  const { WAYS } = await import('../src/content/flight.js');
  const of = (step, set) => { const spec = flightSpec(step, set); return { spec, r: runScenario(world, spec) }; };
  const hit = (R) => types(R.r).includes('hit-target');
  for (const w of WAYS) {
    const R = of(w.step);
    assert.equal(entersEstonia(R), w.ee, w.step);
    assert.equal(hit(R), ['sihtmark', 'vale', 'tagasi'].includes(w.step), w.step);
  }
  // a small error leaves no trace: the drone reaches its target without Estonia
  const small = of('vaike', { off: [0, 0], deg: 4 });
  assert.ok(hit(small) && !entersEstonia(small) && !types(small.r).includes('wander'));
  // the point in its right place gives the planned flight
  assert.ok(!entersEstonia(of('vale', { off: [0, 0], deg: 14 })));
  assert.equal(last(of('volts').r, 'crash').where, 'ee-water');
  assert.equal(last(of('tabamus').r, 'crash').where, 'ee-land');
  // the hit lies inside the drawn circle of the air defence
  const T = of('tabamus'), z = T.spec.zones[0];
  assert.ok(distKm(last(T.r, 'damaged').p, z.c) < z.rKm);
});

test('spoofing: the drone dives where it believes the target is, 41 km away, into Estonian waters', () => {
  const r = run('voltsimine');
  const end = last(r, 'crash');
  assert.equal(end.missKm, 41);
  assert.equal(end.where, 'ee-water');
});

test('a damaged drone comes down on Estonian land', () => {
  const r = run('tabamus');
  const end = last(r, 'crash');
  assert.equal(end.where, 'ee-land');
  assert.equal(end.county, 'Ida-Virumaa');
});

test('11 November: a script of sourced facts, with nothing computed by the rules', () => {
  const r = run('nov11');
  const enter = r.events.find((e) => e.type === 'enter-ee'), exit = r.events.find((e) => e.type === 'exit-ee');
  assert.ok(distKm(enter.p, [26.834, 57.609]) < 5, 'entry near Krabi');
  assert.equal(r.events.filter((e) => e.type === 'enter-ee').length, 1, 'one entry');
  assert.equal(r.events.filter((e) => e.type === 'exit-ee').length, 1, 'one exit');
  // 31 km from Krabi to Russia at the average speed that the reported times give
  assert.ok(exit.seconds < 690, 'a very short time over Estonia: ' + exit.seconds + ' s');
  assert.ok(world.inRussia(r.drones[0].pos), 'the path ends just inside Russia');
  // no event that the model would have to decide
  for (const type of ['detected', 'track-lost', 'alert', 'scramble', 'airborne', 'intercept', 'no-fire', 'fire-missed', 'shot-down', 'crash']) {
    assert.ok(!types(r).includes(type), 'no computed event: ' + type);
  }
  assert.deepEqual(r.events.filter((e) => e.type === 'note').map((e) => e.key), ['nov11-havitajad', 'nov11-leedu', 'nov11-poola', 'nov11-birzai', 'nov11-lati', 'nov11-teavitus', 'nov11-teavitus2']);
  // the Defence Forces sent the alerts in two steps, 18 minutes before and 15 minutes after the entry (03:12 and 03:45)
  const alertsAt = (min) => r.frames.findLast((f) => f.t <= enter.t + min * 60).alerts.length;
  assert.deepEqual([alertsAt(-60), alertsAt(-10), alertsAt(10), r.frames.at(-1).alerts.length], [0, 6, 6, 8], 'six counties, then all eight');
  // the towns are passed within ten minutes of the alert there; the clock is counted from 03:30 at the border
  const clock = (near) => { const f = r.frames.reduce((a, b) => (distKm([b.d[0], b.d[1]], near) < distKm([a.d[0], a.d[1]], near) ? b : a)); return 210 + (f.t - enter.t) / 60; };
  for (const [name, at, min] of [['Druskininkai', [23.97, 54.02], 38], ['Marijampolė', [23.35, 54.56], 78], ['Kaunas', [23.9, 54.9], 89], ['Madona', [25.95, 56.88], 178]]) {
    assert.ok(Math.abs(clock(at) - min) <= 10, `${name}: ${clock(at).toFixed(0)} min after midnight, alert at ${min}`);
  }
  assert.equal(r.frames[10].tracks.length, 0, 'no computed air picture');
  assert.equal(r.drones[0].status, STATUS.LEFT);
});

test('fighters never enter Russia', () => {
  for (const name of ['segamine', 'voltsimine', 'tabamus', 'nov11', 'seadistus']) {
    const r = run(name);
    for (const f of r.frames) for (const g of f.fighters) assert.ok(!world.inRussia([g[0], g[1]]), `${name}: fighter in Russia at t=${f.t}`);
  }
});

test('an airborne fighter never stands still or flies slower than its minimum speed', () => {
  const P = params();
  for (const name of ['nov11', 'segamine', 'tabamus', 'seadistus']) {
    const r = run(name);
    for (let k = 1; k < r.frames.length; k++) {
      const a = r.frames[k - 1].fighters, b = r.frames[k].fighters;
      for (let i = 0; i < a.length; i++) {
        const air = (s) => s === 'transit' || s === 'shadow' || s === 'return';
        if (!air(a[i][3]) || !air(b[i][3])) continue;
        const kmh = distKm([a[i][0], a[i][1]], [b[i][0], b[i][1]]) / r.dtS * 3600;
        assert.ok(kmh >= P.fighterMinKmh, `${name}: fighter ${i} at ${Math.round(kmh)} km/h, t=${r.frames[k].t}, ${a[i][3]} -> ${b[i][3]}`);
        assert.ok(kmh <= 1.9 * P.fighterKmh, `${name}: fighter ${i} jumps at ${Math.round(kmh)} km/h, t=${r.frames[k].t}, ${a[i][3]} -> ${b[i][3]}`);
      }
    }
  }
});

test('rules of fire', () => {
  const P = params();
  const d = (pos, heading, alt) => ({ pos, heading, alt });
  assert.deepEqual(fireBlockers(world, P, d([25.6, 58.75], 270, 800)), [], 'high over central Estonia, flying west');
  assert.deepEqual(fireBlockers(world, P, d([25.6, 58.75], 270, 80)), ['madal']);
  assert.deepEqual(fireBlockers(world, P, d([27.6, 59.2], 90, 800)), ['vene'], 'flying east, 35 km from the border');
  assert.deepEqual(fireBlockers(world, P, d([26.72, 58.40], 270, 800)), ['asustus'], 'over Tartu');
  assert.ok(fireBlockers(world, P, d([28.39, 59.68], 0, 800)).includes('valjas'));
});

test('no drone is hit by Russian air defence inside Estonia', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const r = run('wave', { seed, count: 40 });
    for (const e of r.events) if (e.type === 'destroyed' || e.type === 'damaged') assert.ok(!world.inAirspace(e.p), `seed ${seed}: ${e.type} inside Estonia`);
  }
});

test('free run: outcome shares stay in a plausible band', () => {
  let n = 0, stopped = 0, entered = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const r = run('wave', { seed, count: 40 });
    n += r.stats.drones; entered += r.stats.enteredEE;
    stopped += r.stats.destroyedByRussia + r.drones.filter((d) => d.cause === 'damage').length;
    assert.equal(r.stats.stillFlying, 0);
    assert.equal(r.stats.hitTarget + r.stats.destroyedByRussia + r.stats.crashed + r.stats.shotDown + r.stats.left, r.stats.drones);
  }
  // The minister: Russia and Ukraine stop up to 80 per cent of piston drones.
  // "Up to 80 per cent" is an upper bound, so the average of the model has to stay below it.
  assert.ok(stopped / n > 0.55 && stopped / n < 0.8, 'stopped share ' + (stopped / n).toFixed(2));
  assert.ok(entered / n < 0.1, 'share entering Estonia ' + (entered / n).toFixed(3));
});

test('without jamming zones nothing strays', () => {
  const r = runScenario(world, waveScenario({ seed: 2, count: 30, jamming: 0, params: { pConfigError: 0 } }));
  assert.equal(r.stats.enteredEE, 0);
  assert.equal(r.stats.hitTarget, 30);
});

test('frames record every step', () => {
  const r = run('voltsimine');
  assert.equal(r.frames[0].t, 0);
  assert.equal(r.frames[1].t - r.frames[0].t, r.dtS);
  assert.equal(r.frames[0].d.length, r.drones.length * 6);
});

test('beside a slow drone a fighter flies long ovals: close at a pass, far away in between', () => {
  const r = run('segamine');
  const gaps = [];
  for (const f of r.frames) {
    const g = f.fighters.find((x) => x[3] === 'shadow');
    if (g) gaps.push(distKm([g[0], g[1]], [f.d[0], f.d[1]]));
  }
  assert.ok(gaps.length > 30, `only ${gaps.length} frames beside the drone`);
  assert.ok(Math.min(...gaps) < 4, `closest approach ${Math.min(...gaps).toFixed(1)} km`);
  assert.ok(Math.max(...gaps) > 10, `farthest point ${Math.max(...gaps).toFixed(1)} km`);
  assert.equal(types(r).filter((t) => t === 'intercept').length, 1);
});

test('a fighter never turns tighter than its turn radius and keeps its distance from Russia', () => {
  // Between two frames 10 s apart the direction of flight may change by no more than the turn radius allows.
  const P = params();
  for (const [name, opts] of [['segamine'], ['plaan'], ['tabamus'], ['nov11'], ['wave', { seed: 127, count: 40 }], ['wave', { seed: 3, count: 40 }]]) {
    const r = run(name, opts);
    for (let i = 0; i < r.frames[0].fighters.length; i++) {
      let a = null, b = null, nearest = Infinity;
      for (const f of r.frames) {
        const g = f.fighters[i];
        if (g[3] === 'ground' || g[3] === 'scramble') { a = b = null; continue; }
        const c = [g[0], g[1]];
        nearest = Math.min(nearest, world.distToRussiaKm(c));
        if (a && b) {
          const step = distKm(b, c), turn = Math.abs(angDiff(bearingDeg(a, b), bearingDeg(b, c)));
          const landing = g[3] === 'return' && step < 0.2 * P.loiterKmh / 360;
          if (!landing) assert.ok(turn <= step / P.turnKm * 57.3 * 1.25 + 1, `${name}: fighter ${i} turns ${turn.toFixed(0)}° in ${step.toFixed(1)} km at t=${f.t} (${g[3]})`);
        }
        a = b; b = c;
      }
      assert.ok(nearest > 1.5, `${name}: fighter ${i} came within ${nearest.toFixed(1)} km of the Russian border`);
    }
  }
});

test('28 July 2025: the script passes Vilnius at about 05:00 and ends at Gaižiūnai', () => {
  const spec = buildScenario('lt2507'), r = runScenario(world, spec);
  const note = r.events.find((e) => e.type === 'note' && e.key === 'lt2507-vilnius');
  assert.ok(Math.abs(spec.clock0S + note.t - 5 * 3600) <= 10);
  const crash = last(r, 'crash');
  assert.ok(distKm(crash.p, [24.39, 55.02]) < 2);   // the middle of the training ground in OpenStreetMap
  assert.equal(r.drones[0].origin, 'ru');
  assert.equal(r.stats.enteredEE, 0);
  assert.equal(types(r).filter((t) => ['scramble', 'alert', 'intercept', 'shot-down'].includes(t)).length, 0);
});

test('the listener stands where a drone passes, and hears it approach and then leave', async () => {
  const { pickListener, heardAt } = await import('../src/sim/listener.js');
  const spec = buildScenario('lt2507'), r = runScenario(world, spec), l = pickListener(world, r, spec);
  assert.equal(l.name, 'Vilnius');
  const t = r.events.find((e) => e.key === 'lt2507-vilnius').t;
  const before = heardAt(r, t - 60, l.p, r.P)[0], at = heardAt(r, t, l.p, r.P)[0], after = heardAt(r, t + 60, l.p, r.P)[0];
  assert.ok(at.km < 0.6, `closest ${at.km.toFixed(2)} km`);
  assert.equal(before.kind, 'small');
  assert.ok(before.closingMs > 30 && after.closingMs < -30, `closing ${before.closingMs.toFixed(0)} then ${after.closingMs.toFixed(0)} m/s`);
  assert.equal(heardAt(r, t - 600, l.p, r.P).length, 0);   // 27 km away: silence
  for (const name of ['segamine', 'nov11', 'wave']) {
    const s = buildScenario(name, { seed: 127, count: 40 }), run2 = runScenario(world, s), where = pickListener(world, run2, s);
    assert.ok(where && world.overLand(where.p) && !world.inRussia(where.p), name);
    let heard = 0;
    for (const f of run2.frames) if (heardAt(run2, f.t, where.p, run2.P).length) heard++;
    assert.ok(heard > 0, `${name}: nothing is ever heard at the listener`);
  }
});

test('every rule names its basis and has a list of sources', async () => {
  const { RULES } = await import('../src/sim/rules.js');
  for (const r of RULES) {
    assert.ok(['allikas', 'taust', 'oletus'].includes(r.basis), r.id);
    assert.ok(Array.isArray(r.src), `${r.id}: src must be a list`);
    if (r.basis === 'allikas') assert.ok(r.src.length > 0, `${r.id}: a sourced rule without a source`);
  }
});

test('the two shoot-downs follow their sources: times, places, and a fighter that keeps flying', () => {
  const clock = (spec, t) => ((t + spec.clock0S) % 86400 + 86400) % 86400;
  const may = buildScenario('mai19'), r = runScenario(world, may);
  const shot = last(r, 'shot-down'), entry = r.events.find((e) => e.type === 'enter-ee');
  assert.equal(clock(may, shot.t), 12 * 3600 + 14 * 60);                       // 12:14, Defence Forces
  assert.ok(Math.abs((shot.t - entry.t) / 60 - 33) <= 2, 'about 33 minutes from entry to the hit (the pilot)');
  assert.equal(shot.county, 'Jõgevamaa');
  assert.equal(world.countyAt(entry.p), 'Võrumaa');
  const before = r.frames.find((f) => clock(may, f.t) === 11 * 3600 + 59 * 60), at = r.frames.find((f) => clock(may, f.t) === 12 * 3600 + 60);
  assert.equal(before.alerts.length, 0);
  assert.equal(at.alerts.length, 6);

  const lt = buildScenario('lt2609'), q = runScenario(world, lt), hit = last(q, 'shot-down');
  assert.equal(clock(lt, hit.t), 20 * 60);                                     // about 00:20
  assert.ok(distKm(hit.p, [24.42, 54.87]) < 2);
  assert.equal(q.stats.enteredEE, 0);

  for (const run2 of [r, q]) {
    let prev = null;
    for (const f of run2.frames) {
      const g = f.fighters.find((x) => x[3] === 'transit');
      if (!g) { prev = null; continue; }
      assert.ok(!world.inRussia([g[0], g[1]]));
      if (prev) { const kmh = distKm(prev, [g[0], g[1]]) / run2.dtS * 3600; assert.ok(kmh > 220 && kmh < 1000, `fighter at ${kmh.toFixed(0)} km/h`); }
      prev = [g[0], g[1]];
    }
  }
});

test('every source that the content cites is in the list of sources', async () => {
  const src = (await import('../src/content/sources.js'));
  const SOURCES = src.SOURCES || src.SRC || src.default;
  const used = new Map();
  const add = (where, keys) => { for (const k of keys || []) used.set(k, where); };
  const text = await import('../src/content/text.js');
  for (const s of text.SCENARIOS) add('scenario ' + s.id, s.src);
  add('claims', text.CLAIMS_RU_SRC);
  const places = await import('../src/content/places.js');
  for (const p of places.PLACES) add('place ' + p.id, p.src);
  for (const z of Object.values(places.ZONE_INFO)) add('zone', z.src);
  const gulf = await import('../src/content/gulf.js');
  for (const p of gulf.GULF_PLACES) add('gulf ' + p.id, p.src);
  for (const g of Object.values(gulf.GULF_GROUPS)) add('gulf group', g.src);
  add('gulf', gulf.GULF_FINLAND_SRC); add('gulf', gulf.GULF_TARGETS_SRC);
  const { RULES } = await import('../src/sim/rules.js');
  for (const r of RULES) add('rule ' + r.id, r.src);
  for (const v of Object.entries(text.VIEWS)) add('view ' + v[0], v[1].src);
  const types = await import('../src/content/dronetypes.js');
  add('types', types.TYPES_SRC); add('sizes', types.SIZES_SRC);
  for (const m of types.TYPES_MORE) add('types more', m.src);
  assert.equal(types.TYPES.length, 7, 'six classes of drones and the balloon');
  for (const t of types.TYPES) if (t.src) add('type ' + t.name, t.src);
  const { MORE_TYPES } = await import('../src/content/moredrones.js');
  assert.equal(MORE_TYPES.length, 2, 'naval and ground drones');
  for (const t of MORE_TYPES) { assert.ok(t.src.length && t.html && t.svg, t.name); add('type ' + t.name, t.src); }
  const missing = [...used].filter(([k]) => !SOURCES[k]).map(([k, w]) => `${k} (${w})`);
  assert.deepEqual(missing, []);
  // every mark of the Gulf of Finland view has a text of its own or of its group
  for (const p of gulf.GULF_PLACES) assert.ok(p.html || gulf.GULF_GROUPS[p.group], p.id);
});
