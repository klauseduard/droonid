// Run a scenario from start to end and record it, so that the interface can play it back and scrub through it.
// The run is a pure function of (world, scenario): the same seed gives the same recording.

import { makeRng } from './rng.js';
import { params } from './rules.js';
import { distKm } from './geo.js';
import { makeDrone, stepDrone, STATUS, NAV, MODE } from './drone.js';
import { makeAirPicture } from './airpicture.js';
import { makeDefence } from './defence.js';

const EXIT_STEPS = 6;
const FINAL = new Set(['crash', 'destroyed', 'hit-target', 'left', 'shot-down', 'script-end']);

/** Values per drone in a frame: lon, lat, heading, altitude, believed lon, believed lat. */
export const FRAME_STRIDE = 6;

/**
 * scenario: { id, seed, params, zones, drones: [spec], durationS, bounds: [lon0, lat0, lon1, lat1], early }
 * Returns { frames, events, drones, stats, P, dtS }.
 *   frames[k] = { t, d: Float32Array(n * FRAME_STRIDE), s: Uint8Array(n) status, m: Uint8Array(n) nav + 4 * mode,
 *                 tracks: [[droneId, lon, lat, heading, firm]], fighters: [[lon, lat, heading, state]], alerts: [county] }
 *   events[k] = { t, type, drone (id or null), p ([lon, lat] or null), ...extra }
 */
export function runScenario(world, scenario) {
  const P = params(scenario.params || {});
  const rng = makeRng(scenario.seed || 1);
  const zones = scenario.zones || [];
  const bounds = scenario.bounds || [10, 44, 46, 66];
  const drones = scenario.drones.map((spec, i) => makeDrone(i, spec));
  const byId = new Map(drones.map((d) => [d.id, d]));
  const events = [];
  let t = 0;
  const emit = (type, drone, extra) => {
    events.push(Object.assign({ t, type, drone: drone ? drone.id : null, p: drone ? drone.pos.slice() : null }, extra || {}));
  };
  const env = {
    P, rng, emit,
    jamZoneAt(p) { for (const z of zones) if (z.jam && distKm(p, z.c) <= z.rKm) return z; return null; },
    // Russia holds its fire towards Estonia (rule 'venesuund'), so no drone is hit inside Estonia's airspace.
    adRateAt(p) { if (world.inAirspace(p)) return 0; let r = 0; for (const z of zones) if (z.adPerMin && distKm(p, z.c) <= z.rKm) r += z.adPerMin; return r; },
    inBounds(p) { return p[0] >= bounds[0] && p[0] <= bounds[2] && p[1] >= bounds[1] && p[1] <= bounds[3]; }
  };
  const picture = makeAirPicture(world, P, rng);
  const scripted = scenario.scripted || null;
  const notes = scripted ? (scripted.notes || []).map((x) => Object.assign({ done: false }, x)) : [];
  const defence = makeDefence(world, P, rng, { early: scenario.early, scripted });
  const frames = [];
  const dt = P.dtS, scanEvery = Math.max(1, Math.round(P.scanS / dt));
  const n = drones.length;
  let step = 0, idleSince = null;

  function where(d) {
    if (!world.inAirspace(d.pos)) return 'outside';
    return world.overLand(d.pos) ? 'ee-land' : 'ee-water';
  }

  for (;;) {
    for (const d of drones) {
      const before = d.status;
      stepDrone(d, t, dt, env);
      if (d.status === STATUS.FLYING || before === STATUS.FLYING) {
        // An exit counts after EXIT_STEPS steps outside. The border data is coarse, and a path along the border
        // would otherwise produce a series of entries and exits a few seconds apart.
        const inside = world.inAirspace(d.pos);
        if (inside) {
          d.outSteps = 0;
          if (!d.inEE) {
            d.inEE = true; d.eeEnterT = t; d.eeEntries++;
            emit('enter-ee', d, { over: world.overLand(d.pos) ? 'land' : 'water' });
          }
        } else if (d.inEE && ++d.outSteps >= EXIT_STEPS) {
          const left = t - (EXIT_STEPS - 1) * dt;
          d.inEE = false; d.eeSeconds += left - d.eeEnterT;
          emit('exit-ee', d, { seconds: left - d.eeEnterT });
        }
        if (d.status !== STATUS.FLYING && d.inEE) { d.eeSeconds += t - d.eeEnterT; d.inEE = false; d.endedInEE = true; }
        if (d.status !== STATUS.FLYING && before === STATUS.FLYING) {
          // attach the place to the closing event of this drone
          for (let k = events.length - 1; k >= 0; k--) if (events[k].drone === d.id && FINAL.has(events[k].type)) { events[k].where = where(d); events[k].county = world.countyAt(d.pos); break; }
        }
      }
    }
    for (const note of notes) if (!note.done && t >= note.t) { note.done = true; events.push({ t, type: 'note', drone: null, p: note.p || null, key: note.key, icon: note.icon || null }); }
    if (step % scanEvery === 0) {
      // a reconstruction has no computed air picture
      if (!scripted) picture.scan(t, drones, emit, defence.escorted());
      const before = drones.map((d) => d.status);
      defence.update(t, dt * scanEvery, picture, byId, emit);
      drones.forEach((d, i) => {
        if (before[i] === STATUS.FLYING && d.status === STATUS.SHOTDOWN) {
          if (d.inEE) { d.eeSeconds += t - d.eeEnterT; d.inEE = false; d.endedInEE = true; }
          for (let k = events.length - 1; k >= 0; k--) if (events[k].drone === d.id && events[k].type === 'shot-down') { events[k].where = where(d); events[k].county = world.countyAt(d.pos); break; }
        }
      });
    }

    const f = { t, d: new Float32Array(n * FRAME_STRIDE), s: new Uint8Array(n), m: new Uint8Array(n), tracks: [], fighters: [], alerts: defence.alertedCounties() };
    for (let i = 0; i < n; i++) {
      const d = drones[i], o = i * FRAME_STRIDE;
      f.d[o] = d.pos[0]; f.d[o + 1] = d.pos[1]; f.d[o + 2] = d.heading; f.d[o + 3] = d.alt; f.d[o + 4] = d.est[0]; f.d[o + 5] = d.est[1];
      f.s[i] = d.status; f.m[i] = d.nav + 4 * d.mode + (d.inEE ? 32 : 0);
    }
    for (const tr of picture.tracks()) f.tracks.push([tr.droneId, tr.pos[0], tr.pos[1], tr.heading, tr.firm ? 1 : 0]);
    for (const g of defence.fighters) f.fighters.push([g.pos[0], g.pos[1], g.heading, g.state]);
    frames.push(f);

    // stop when nothing is left to happen, with a short tail so that the last event stays on screen
    const active = drones.some((d) => d.status === STATUS.WAITING || d.status === STATUS.FLYING) || defence.fighters.some((g) => g.state !== 'ground' && !g.forced);
    if (!active) { if (idleSince == null) idleSince = t; if (t - idleSince >= 600) break; } else idleSince = null;
    if (scenario.durationS && t >= scenario.durationS) break;
    if (t >= 16 * 3600) break;
    t += dt; step++;
  }

  const count = (s) => drones.filter((d) => d.status === s).length;
  const stats = {
    drones: n,
    hitTarget: count(STATUS.HIT),
    destroyedByRussia: count(STATUS.DESTROYED),
    crashed: count(STATUS.CRASHED),
    shotDown: count(STATUS.SHOTDOWN),
    left: count(STATUS.LEFT),
    stillFlying: count(STATUS.FLYING),
    enteredEE: drones.filter((d) => d.eeEntries > 0).length,
    endedInEE: drones.filter((d) => d.endedInEE).length,
    minutesInEE: Math.round(drones.reduce((s, d) => s + d.eeSeconds, 0) / 60),
    alerts: events.filter((e) => e.type === 'alert').length,
    endT: t
  };
  return { frames, events, drones, stats, P, dtS: dt };
}

export { STATUS, NAV, MODE };
