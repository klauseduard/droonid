// Scenarios: what flies, where the jammers are, and what is forced.
//
// Three kinds:
//   wave            a free run with random drones; an illustration of the mechanisms, never an estimate
//   demo            one drone with one forced fault, for showing a single mechanism
//   reconstruction  a drone on a path drawn from public reports; the Estonian response is still computed by the rules

import { makeRng } from './rng.js';
import { PARAMS } from './rules.js';
import { BANDS, LAUNCH, TARGETS, ZONES } from './world.js';
import { bearingDeg, destination, lineLengthKm, offsetKm } from './geo.js';

const val = (k, overrides) => (overrides && k in overrides ? overrides[k] : PARAMS[k].value);

/** Shift every point of a band sideways by the same distance, to the right of the direction of travel for a positive value. */
function shifted(band, km) {
  return band.map((p, i) => {
    const a = band[Math.max(0, i - 1)], b = band[Math.min(band.length - 1, i + 1)];
    return destination(p, bearingDeg(a, b) + 90, km);
  });
}

/** How a mixed wave divides between the targets, and which share of each target's drones takes the eastern approach. */
const TARGET_SHARE = [['ustluga', 0.55], ['primorsk', 0.25], ['peterburi', 0.2]];
const EAST_SHARE = { ustluga: 0.3, primorsk: 0.6, peterburi: 1 };

/**
 * The route of one drone: along one of the two approach directions of the scheme, then to the target. A drone for
 * Ust-Luga on the eastern approach leaves it at 58.3° N and turns west.
 */
function routeFor(targetId, band, sideKm) {
  const along = band === 'east' && targetId === 'ustluga' ? BANDS.east.slice(0, 8) : BANDS[band];
  return shifted(along, sideKm).concat([TARGETS[targetId].p]);
}

/**
 * A wave of drones towards the targets on the Gulf of Finland, on both approach directions of the scheme.
 * opts: { seed, count, target: 'mixed' | 'ustluga' | 'primorsk' | 'peterburi', jetShare, highShare, launchSpanMin, params, jamming }
 * jamming scales the radius of every zone (1 = as drawn, 0 = no zones).
 * Which target a drone has and which approach it takes are assumptions; the scheme shows the two directions only.
 */
export function waveScenario(opts = {}) {
  const o = Object.assign({ seed: 1, count: 40, target: 'mixed', jetShare: 0, highShare: 0.2, launchSpanMin: 90, jamming: 1 }, opts);
  const rng = makeRng(o.seed * 7919 + 13);
  const P = o.params || {};
  const drones = [];
  for (let i = 0; i < o.count; i++) {
    let targetId = o.target;
    if (targetId === 'mixed') { let u = rng.next(); targetId = TARGET_SHARE.find(([, share]) => (u -= share) < 0)[0]; }
    const band = rng.chance(EAST_SHARE[targetId]) ? 'east' : 'west';
    const side = rng.normal() * 12;
    const route = routeFor(targetId, band, side);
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
      rangeKm: val('rangeKm', P), kind: rng.chance(0.3) ? 'decoy' : 'strike', jet, configError, targetId, band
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
 * The night of 11 November 2026. A reconstruction shows only what sources describe, so nothing here is computed by
 * the rules of the model: no air picture, no alert rule, no interception.
 *
 * What the sources say:
 *   minister's post                   the drone flew over Lithuania and Latvia and entered Estonia from the Krabi area
 *   minister, ERR 11.11.2026          about 03:30, from the direction of Latvia, in Estonian airspace for a very short
 *                                     time, moving towards Russia; Turkish fighters were airborne over Estonia before
 *                                     any drone entered; no drone was shot down
 *   Wikipedia, citing LRT 11.11.2026  entered Lithuania from Belarus towards Druskininkai, then Marijampolė, Kaunas,
 *                                     Panevėžys, Pasvalys, then Latvia; fighters tried to shoot it down near Biržai
 *   Wikipedia list (citation unread)  an Italian Eurofighter fired one missile, which missed; the drone "subsequently
 *                                     returned to Russian airspace"
 *   Wikipedia, citing ERR 11.11.2026  threat alerts in eight Estonian counties that night
 * No source read for this model reports that the drone crashed, and none says that fighters approached it over Estonia.
 *
 * Assumptions: the exact line between the named towns and through Latvia and Estonia (it crosses the border once on
 * the way in and once on the way out); the speed, 400 km/h, taken from the Defence Forces' range of 250–600 km/h,
 * because at the minister's example speed of 150 km/h the crossing would last 19 minutes, which is not "very short";
 * the place where the fighters wait. The path stops shortly after the border, because no source describes the rest.
 */
export const NOV11_PATH = [[24.15, 53.5], [23.97, 54.02], [23.35, 54.56], [23.9, 54.9], [24.36, 55.73], [24.4, 56.06], [24.75, 56.2],
  [26.72, 57.5], [26.87, 57.64], [27.3, 57.7], [27.56, 57.76], [27.82, 57.817]];
const NOV11_KMH = 400;
const NOV11_COUNTIES = ['Lääne-Virumaa', 'Ida-Virumaa', 'Jõgevamaa', 'Viljandimaa', 'Tartumaa', 'Valgamaa', 'Põlvamaa', 'Võrumaa'];

export function nov11Scenario() {
  const path = NOV11_PATH;
  const at = (vertex) => Math.round(lineLengthKm(path.slice(0, vertex + 1)) / NOV11_KMH * 3600 / 10) * 10;
  return {
    id: 'nov11', kind: 'reconstruction', seed: 11, zones: [], bounds: [20, 52.5, 33, 61],
    // local time when the drone enters Estonia; the page shows clock times counted back and forward from it
    clockAtEntryS: 3.5 * 3600,
    scripted: {
      alerts: NOV11_COUNTIES,
      hold: [25.9, 58.35],
      notes: [
        { t: 0, key: 'nov11-havitajad' },
        { t: 0, key: 'nov11-teavitus' },
        { t: at(1), key: 'nov11-leedu', p: path[1] },
        { t: at(6), key: 'nov11-birzai', p: path[6], icon: 'miss' }
      ]
    },
    drones: [{ start: path[0], script: { path, end: 'stop' }, launchT: 0, altM: 80, speedKmh: NOV11_KMH, rangeKm: 2000, kind: 'strike', label: '11.11' }]
  };
}

/**
 * 28 July 2025: a Russian-type drone over Vilnius. A reconstruction like nov11Scenario: only what sources describe.
 *
 * What the sources say (AeroTime 06.08.2025, which quotes LRT and Lithuanian officials; LRT 17.09.2025):
 *   on the morning of 28 July a drone entered Lithuania from Belarus and flew more than 100 km across the country;
 *   residents of Vilnius heard a low-flying drone at about 05:00; it was found on 1 August inside the Gaižiūnai
 *   training ground in Jonava district, about 100 km from the border; it was a Gerbera and carried about 2 kg of
 *   explosives, which did not explode; the air force said its radars cannot always detect targets at very low
 *   altitude. Lithuania's crisis centre: launched by Russia towards Ukraine, entered Lithuania by accident.
 *   A media report with unnamed sources: a deliberate test of air defences.
 * Assumptions: the place of the border crossing and the exact line; the speed, 160 km/h, the highest speed that
 * public data give for the Gerbera; the altitude.
 */
const LT2507_PATH = [[26.25, 54.42], [25.74, 54.55], [25.28, 54.69], [24.33, 55.07]];

export function lt2507Scenario() {
  const path = LT2507_PATH, kmh = 160;
  const at = (vertex) => Math.round(lineLengthKm(path.slice(0, vertex + 1)) / kmh * 3600 / 10) * 10;
  return {
    id: 'lt2507', kind: 'reconstruction', seed: 7, zones: [], bounds: [20, 52.5, 30, 57.5],
    listener: { name: 'Vilnius', p: [25.28, 54.69] },
    clock0S: 5 * 3600 - at(2),   // over Vilnius at about 05:00
    scripted: {
      alerts: [],
      notes: [
        { t: at(1), key: 'lt2507-piir', p: path[1] },
        { t: at(2), key: 'lt2507-vilnius', p: path[2] },
        { t: at(3) + 10, key: 'lt2507-leid', p: path[3] }
      ]
    },
    drones: [{ start: path[0], script: { path, end: 'crash' }, launchT: 0, altM: 60, speedKmh: kmh, rangeKm: 2000, kind: 'strike', origin: 'ru', label: '28.07.2025' }]
  };
}

export function buildScenario(name, opts) {
  if (name === 'lt2507') return lt2507Scenario();
  if (name === 'wave') return waveScenario(opts);
  if (name === 'nov11') return nov11Scenario();
  if (DEMOS[name]) return DEMOS[name]();
  throw new Error('unknown scenario: ' + name);
}
