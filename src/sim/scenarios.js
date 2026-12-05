// Scenarios: what flies, where the jammers are, and what is forced.
//
// Three kinds:
//   wave            a free run with random drones; an illustration of the mechanisms, never an estimate
//   demo            one drone with one forced fault, for showing a single mechanism
//   reconstruction  a drone on a path drawn from public reports; the Estonian response is still computed by the rules

import { makeRng } from './rng.js';
import { PARAMS } from './rules.js';
import { BANDS, LAUNCH, TARGETS, ZONES } from './world.js';
import { bearingDeg, destination, offsetKm } from './geo.js';

const val = (k, overrides) => (overrides && k in overrides ? overrides[k] : PARAMS[k].value);

/** Shift every point of a band sideways by the same distance, to the right of the direction of travel for a positive value. */
function shifted(band, km) {
  return band.map((p, i) => {
    const a = band[Math.max(0, i - 1)], b = band[Math.min(band.length - 1, i + 1)];
    return destination(p, bearingDeg(a, b) + 90, km);
  });
}

/**
 * A wave of drones towards the ports on the Gulf of Finland.
 * opts: { seed, count, target: 'ustluga' | 'primorsk' | 'peterburi' | 'mixed', jetShare, highShare, launchSpanMin, params, jamming }
 * jamming scales the radius of every zone (1 = as drawn, 0 = no zones).
 */
export function waveScenario(opts = {}) {
  const o = Object.assign({ seed: 1, count: 40, target: 'ustluga', jetShare: 0, highShare: 0.2, launchSpanMin: 90, jamming: 1 }, opts);
  const rng = makeRng(o.seed * 7919 + 13);
  const P = o.params || {};
  const drones = [];
  for (let i = 0; i < o.count; i++) {
    const targetId = o.target === 'mixed' ? rng.pick(['ustluga', 'ustluga', 'primorsk', 'peterburi']) : o.target;
    const band = targetId === 'peterburi' ? 'east' : 'west';
    const side = rng.normal() * 12;
    const route = shifted(BANDS[band], side).concat([TARGETS[targetId].p]);
    let configError = null;
    if (rng.chance(val('pConfigError', P))) {
      const k = 2 + Math.floor(rng.next() * (route.length - 4));
      const a = rng.range(0, 2 * Math.PI), r = val('configErrorKm', P);
      route[k] = offsetKm(route[k], r * Math.sin(a), r * Math.cos(a));
      configError = { waypoint: k };
    }
    const jet = rng.chance(o.jetShare);
    const high = rng.chance(o.highShare);
    drones.push({
      start: offsetKm(LAUNCH[band], rng.normal() * 15, rng.normal() * 8),
      route, launchT: Math.round(rng.range(0, o.launchSpanMin * 60) / 10) * 10,
      altM: high ? Math.round(rng.range(200, 900) / 10) * 10 : Math.round(rng.range(50, 95) / 5) * 5,
      speedKmh: jet ? val('jetSpeedKmh', P) : val('speedKmh', P),
      rangeKm: val('rangeKm', P), kind: rng.chance(0.3) ? 'decoy' : 'strike', jet, configError
    });
  }
  drones.sort((a, b) => a.launchT - b.launchT);
  const zones = ZONES.filter(() => o.jamming > 0).map((z) => Object.assign({}, z, { rKm: z.rKm * o.jamming }));
  return { id: 'wave', kind: 'wave', seed: o.seed, params: P, zones, drones, bounds: [12, 45, 44, 64] };
}

// ---------- demos: one drone, one forced fault, in the Narva–Peipus sector ----------

const SECTOR_ROUTE = [[28.85, 57.7], [28.8, 58.55], [28.6, 59.4], TARGETS.ustluga.p];
const demoBase = { start: [28.9, 57.1], route: SECTOR_ROUTE, launchT: 0, altM: 80, speedKmh: 150, rangeKm: 700, kind: 'strike' };
const DEMO_BOUNDS = [22, 56, 33, 61.5];

export const DEMOS = {
  /** No fault: the planned flight, for comparison. */
  plaan: () => ({
    id: 'plaan', kind: 'demo', seed: 3, zones: [], bounds: DEMO_BOUNDS,
    drones: [Object.assign({}, demoBase, { force: { immune: true } })]
  }),
  /** A wrong waypoint: the drone flies exactly what it was given, and the route crosses Estonia. */
  seadistus: () => {
    const route = SECTOR_ROUTE.map((p) => p.slice());
    route[1] = [27.35, 58.62];
    return { id: 'seadistus', kind: 'demo', seed: 3, zones: [], bounds: DEMO_BOUNDS,
      drones: [Object.assign({}, demoBase, { route, force: { immune: true }, configError: { waypoint: 1 } })] };
  },
  /** Jamming: a heading error while the fix is lost, an unpredictable heading when it returns, then the target again. */
  segamine: () => ({
    id: 'segamine', kind: 'demo', seed: 3, bounds: DEMO_BOUNDS,
    zones: [{ id: 'z-demo', c: [28.85, 58.15], rKm: 45, jam: true, spoof: false, adPerMin: 0, basis: 'näidis' }],
    drones: [Object.assign({}, demoBase, { force: { immune: true, noSpoof: true, biasDeg: -14, reacquire: 'wander', wanderHeading: 292, wanderMin: 34 } })]
  }),
  /** Spoofing near the target: the drone believes it is east of its true place and ends west of the port. */
  voltsimine: () => ({
    id: 'voltsimine', kind: 'demo', seed: 3, bounds: DEMO_BOUNDS,
    zones: [{ id: 'z-demo', c: [28.1, 59.6], rKm: 30, jam: true, spoof: true, adPerMin: 0, basis: 'näidis' }],
    drones: [Object.assign({}, demoBase, { force: { immune: true, spoof: [35.5, 20] } })]
  }),
  /** A hit that does not destroy: the damaged drone turns away and comes down later. */
  tabamus: () => ({
    id: 'tabamus', kind: 'demo', seed: 3, bounds: DEMO_BOUNDS,
    zones: [{ id: 'z-demo', c: TARGETS.ustluga.p, rKm: 35, jam: false, spoof: false, adPerMin: 0, basis: 'näidis' }],
    drones: [Object.assign({}, demoBase, { force: { immune: true, damageAtS: 5400, damageHeading: 264, fallAfterMin: 28, steady: true } })]
  })
};

// ---------- reconstruction ----------

/**
 * 11 November 2026: a drone that had flown over Lithuania and Latvia entered Estonia near Krabi and went on towards
 * Russia. The path follows the one that the source page draws from public reports, which is approximate. Between
 * Krabi and Russia it is moved by up to 6 km, so that it crosses the border once on the way in and once on the way
 * out: the page's straight line clips two corners of the border and would read as three separate entries.
 * Altitude and speed are not published; the model uses its defaults. The minister said that allied fighters were airborne before the drones
 * entered, so the scenario puts the Ämari pair in the air early.
 */
export const NOV11_PATH = [[24.15, 53.5], [23.97, 54.02], [24.75, 56.2], [26.72, 57.5], [26.87, 57.64], [27.3, 57.7], [27.56, 57.76], [28.2, 57.9], [29.2, 58.2]];

export function nov11Scenario() {
  const path = NOV11_PATH;
  return {
    id: 'nov11', kind: 'reconstruction', seed: 11, zones: [], bounds: [20, 52.5, 33, 61],
    early: { amari: { airborneAtS: 2.6 * 3600, hold: [26.2, 58.05] } },
    drones: [{ start: path[0], script: { path, end: 'left' }, launchT: 0, altM: 80, speedKmh: 150, rangeKm: 2000, kind: 'strike', label: '11.11' }]
  };
}

export function buildScenario(name, opts) {
  if (name === 'wave') return waveScenario(opts);
  if (name === 'nov11') return nov11Scenario();
  if (DEMOS[name]) return DEMOS[name]();
  throw new Error('unknown scenario: ' + name);
}
