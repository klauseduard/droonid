// Scenarios: what flies, where the jammers are, and what is forced.
//
// Three kinds:
//   wave            a free run with random drones; an illustration of the mechanisms, never an estimate
//   demo            one drone with one forced fault, for showing a single mechanism
//   reconstruction  a drone on a path drawn from public reports; the Estonian response is still computed by the rules

import { makeRng } from './rng.js';
import { PARAMS } from './rules.js';
import { BANDS, LAUNCH, TARGETS, ZONES } from './world.js';
import { along, bearingDeg, destination, distKm as distanceBetween, lineLengthKm, offsetKm } from './geo.js';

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
  /** Jamming: a heading error while the fix is lost, an unpredictable heading when it returns. The example stops over
   *  Estonia, in the air: no source says what such a drone does next, so the model does not turn it back to the target. */
  segamine: () => ({
    id: 'segamine', kind: 'demo', seed: 3, bounds: DEMO_BOUNDS, durationS: 112 * 60,
    zones: [{ id: 'z-demo', c: [28.85, 58.15], rKm: 45, jam: true, spoof: false, adPerMin: 0, basis: 'näidis' }],
    drones: [Object.assign({}, demoBase, { force: { immune: true, noSpoof: true, biasDeg: -14, reacquire: 'wander', wanderHeading: 292, wanderMin: 400 } })]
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
    // an invented place; the hit lies inside its circle
    zones: [{ id: 'z-demo', c: [28.95, 59.22], rKm: 42, jam: false, spoof: false, adPerMin: 0, basis: 'näidis' }],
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
 *   Lithuania's chief of the Defence  a fourth drone, noticed about 01:20, came from Belarus, crossed briefly into Poland,
 *   Staff, LRT 11.11.2026             turned sharply and flew back over Lithuania; identified at Kaunas; two attempts to
 *                                     shoot it down, one missile missed; the alert was called off about 02:30
 *   head of the crisis centre,        in at Druskininkai, then Marijampolė, Kaunas, Panevėžys, out at Pasvalys; one attempt
 *   LRT 11.11, Šiaurės Rytai 13.11    in Panevėžys district, one in Biržai district
 *   Polish Operational Command,       does not confirm a violation of Polish airspace: "possibly a weather anomaly"
 *   Defence24 12.11.2026
 *   LRT, Alkas.lt 11.11.2026          red alerts: Druskininkai 00:38, Marijampolė 01:18, Kaunas 01:29; a resident of
 *                                     Panevėžys saw the drone shortly before 02:05
 *   Latvian armed forces (mod.gov.lv, alerts for this drone: Aizkraukle 02:24, Madona and Cēsis 02:58, Smiltene and
 *   sargs.lv, LSM) 11.11.2026         Gulbene 03:08 and 03:18; it crossed Jēkabpils, Madona, Cēsis, Smiltene and Gulbene
 *                                     municipalities and left Latvia at about 03:20
 *   ERR 11.11.2026                    alerts by the Defence Forces: six southern counties 03:12, Lääne-Virumaa and
 *                                     Ida-Virumaa 03:45
 *   Wikipedia list (citation unread)  an Italian Eurofighter fired one missile, which missed; the drone "subsequently
 *                                     returned to Russian airspace"
 *   Wikipedia, citing ERR 11.11.2026  threat alerts in eight Estonian counties that night
 * No source read for this model reports that the drone crashed, and none says that fighters approached it over Estonia.
 *
 * The speed is computed: about 375 km of this path lie between Kaunas (about 01:30) and the Estonian border (about
 * 03:30), so about 185 km/h on average; 180 is used. With that the drone passes the towns of Lithuania and the municipalities of Latvia
 * within about ten minutes of the alert there, and crosses into Latvia at about 02:28. Until 23.12.2026 the speed was
 * 400 km/h, chosen to make the stay in Estonia short; it put the drone over Kaunas after the end of the alert.
 * Šiaurės Rytai writes that the drone reached Latvia after 03:00; that is the time of the alerts in Cēsis, Smiltene
 * and Gulbene, and the Latvian forces describe it as already flying on over Latvia at 03:00.
 *
 * Assumptions: the exact line between the named towns and through Poland, Latvia and Estonia (it crosses the border
 * once on the way in and once on the way out); the line from Krabi runs straight east, about ten minutes and nearly the
 * shortest way to Russia, because the minister called the stay very short; one even speed; the place where the fighters
 * wait. The path stops shortly after the border, because no source describes the rest.
 */
export const NOV11_PATH = [[24.15, 53.5], [23.97, 54.02], [23.4, 54.14], [23.35, 54.56], [23.9, 54.9], [24.36, 55.73], [24.4, 56.06], [24.75, 56.2],
  [25.6, 56.5], [25.95, 56.88], [26.05, 57.12], [26.45, 57.36], [26.82, 57.52], [26.9, 57.64], [27.39, 57.62], [27.65, 57.62]];
const NOV11_LV = [25.17, 56.348];   // where the path crosses from Lithuania into Latvia
const NOV11_KMH = 180;
const NOV11_COUNTIES = ['Lääne-Virumaa', 'Ida-Virumaa', 'Jõgevamaa', 'Viljandimaa', 'Tartumaa', 'Valgamaa', 'Põlvamaa', 'Võrumaa'];

export function nov11Scenario() {
  const path = NOV11_PATH;
  const at = (vertex) => Math.round(lineLengthKm(path.slice(0, vertex + 1)) / NOV11_KMH * 3600 / 10) * 10;
  const intoLatvia = at(7) + Math.round(lineLengthKm([path[7], NOV11_LV]) / NOV11_KMH * 3600 / 10) * 10;
  const inEstonia = at(13);   // 03:30, the vertex just inside the border at Krabi; the alerts are counted from it
  return {
    id: 'nov11', kind: 'reconstruction', seed: 11, zones: [], bounds: [20, 52.5, 33, 61],
    // local time when the drone enters Estonia; the page shows clock times counted back and forward from it
    clockAtEntryS: 3.5 * 3600,
    scripted: {
      alerts: NOV11_COUNTIES,
      alertAtS: Object.fromEntries(NOV11_COUNTIES.map((c) => [c, inEstonia + (/Virumaa$/.test(c) ? 15 : -18) * 60])),   // 03:45 and 03:12
      hold: [25.9, 58.35],
      notes: [
        { t: 0, key: 'nov11-havitajad' },
        { t: at(1), key: 'nov11-leedu', p: path[1] },
        { t: at(2), key: 'nov11-poola', p: path[2] },
        { t: at(7), key: 'nov11-birzai', p: path[7], icon: 'miss' },
        { t: intoLatvia, key: 'nov11-lati', p: NOV11_LV },
        { t: inEstonia - 18 * 60, key: 'nov11-teavitus' },
        { t: inEstonia + 15 * 60, key: 'nov11-teavitus2' }
      ]
    },
    drones: [{ start: path[0], script: { path, end: 'stop', startKey: 'alg-valgevene' }, launchT: 0, altM: 80, speedKmh: NOV11_KMH, rangeKm: 2000, kind: 'strike', label: '11.11' }]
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
const LT2507_PATH = [[26.25, 54.42], [25.74, 54.55], [25.28, 54.69], [24.39, 55.02]];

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
    drones: [{ start: path[0], script: { path, end: 'crash', startKey: 'alg-valgevene' }, launchT: 0, altM: 60, speedKmh: kmh, rangeKm: 2000, kind: 'strike', origin: 'ru', label: '28.07.2025' }]
  };
}

/** Points on a turn that starts at p on heading h and sweeps `sweep` degrees (positive: to the right) on radius rKm. */
function turnFrom(p, h, sweep, rKm, n = 14) {
  const side = Math.sign(sweep), c = destination(p, h + 90 * side, rKm), out = [];
  for (let k = 1; k <= n; k++) out.push(destination(c, h - 90 * side + sweep * k / n, rKm));
  return out;
}
const tenS = (s) => Math.round(s / 10) * 10;

/**
 * 19 May 2026: the first drone that an allied fighter shot down over Estonia. Scripted from sources.
 *
 * Stated (Defence Forces release 19.05.2026; ERR; LSM; the pilot through the Romanian Ministry of Defence):
 *   the drone, probably Ukrainian, entered from the Russian side in south-eastern Estonia "around noon", heading
 *   towards central Estonia; two Romanian F-16 from Šiauliai, already airborne, were sent north from Latvia's eastern
 *   border, where the first indications had come at about 11:00; the pilot saw the drone on radar at its entry and
 *   found it again 33 minutes later; alert at 12:00 in six counties; one missile, fired south of Põltsamaa; hit at
 *   12:14 between Lake Võrtsjärv and Põltsamaa; debris at Kablaküla; fighter noise west of the lake, and one
 *   fighter seen flying from Põltsamaa towards the lake about a minute before the bang.
 * Assumed: the crossing place and the whole line; the entry time (the pilot's 33 minutes, not "around noon", because
 *   14 minutes for 130 km would need 560 km/h); hence the speed, 240 km/h; the fighters' whole path.
 */
const MAY19_PATH = [[27.95, 57.72], [26.1, 58.36], [26.04, 58.6]];
const MAY19_COUNTIES = ['Tartumaa', 'Jõgevamaa', 'Viljandimaa', 'Valgamaa', 'Võrumaa', 'Põlvamaa'];

export function may19Scenario() {
  const path = MAY19_PATH, kmh = 240, jetKmh = 600;
  const shotT = tenS(lineLengthKm(path) / kmh * 3600), clock0S = 12 * 3600 + 14 * 60 - shotT;
  // the fighters: north from Latvia past the western shore of the lake, along the drone's track and past it, a turn
  // near Põltsamaa, and back towards the lake
  const q = [26.03, 58.7], hq = bearingDeg(path[1], q);
  const arc = turnFrom(q, hq, -197, 4), out = hq - 197;
  const fire = destination(arc[arc.length - 1], out, 9);
  const before = [[26.75, 56.75], [26.3, 57.6], [25.92, 58.15], path[1], q, ...arc, fire];
  const fighterPath = [...before, destination(fire, out, 22)];
  const startS = tenS(shotT - lineLengthKm(before) / jetKmh * 3600);
  // the fighter passes the drone on the leg north of the lake: the moment when the pilot can identify it
  const lakeKm = lineLengthKm(before.slice(0, 4));
  let seenT = startS;
  for (let t = startS; t < shotT; t += 10) {
    const fKm = (t - startS) * jetKmh / 3600, dKm = t * kmh / 3600;
    if (fKm > lakeKm && distanceBetween(along(before, fKm).point, along(path, dKm).point) < 2.5) { seenT = t; break; }
  }
  return {
    id: 'mai19', kind: 'reconstruction', seed: 19, zones: [], bounds: [20, 55, 30, 61],
    clock0S, listener: { name: 'Põltsamaa vald', p: [26.01, 58.585] },
    scripted: {
      alerts: MAY19_COUNTIES, alertFromS: 12 * 3600 - clock0S,
      fighter: { base: 'siauliai', path: fighterPath, startS, kmh: jetKmh },
      notes: [
        { t: 0, key: 'mai19-latvia' },
        { t: startS, key: 'mai19-havitajad', p: before[0] },
        { t: 12 * 3600 - clock0S, key: 'mai19-teavitus' },
        { t: seenT, key: 'mai19-tuvastus', p: along(path, seenT * kmh / 3600).point },
        { t: shotT + 10, key: 'mai19-rusud', p: path[2] }
      ]
    },
    drones: [{ start: path[0], script: { path, end: 'shot', by: 'Šiauliai', startKey: 'alg-venemaa' }, launchT: 0, altM: 300, speedKmh: kmh, rangeKm: 2000, kind: 'strike', label: '19.05' }]
  };
}

/**
 * 15 September 2026: Italian Eurofighters shoot down a Gerbera-type drone over Lithuania. Scripted from sources.
 *
 * Stated (Lithuanian Armed Forces, the crisis centre NKVC, ministers and the president, through LRT, Diena, TV3):
 *   radar saw an object approaching from Belarus before midnight; it passed south of Vilnius, over Lentvaris and
 *   Trakai district, into the south of Kaišiadorys district near the Kaunas Reservoir; "a good half hour" in all;
 *   yellow alert to Vilnius county at about 00:10, cancelled at 00:30; two Eurofighters scrambled from Šiauliai;
 *   a missile; shot down at about 00:20 near Pratkūnai; an explosive was found in the debris and neutralised.
 * Assumed: the crossing place and time; the line between the named places; the speed, 200 km/h, which follows from
 *   the half hour; the altitude; the fighters' path.
 */
const LT2609_PATH = [[26.3, 54.36], [25.75, 54.45], [25.3, 54.58], [25.05, 54.64], [24.42, 54.87]];

export function lt2609Scenario() {
  const path = LT2609_PATH, kmh = 200, jetKmh = 600;
  const at = (vertex) => tenS(lineLengthKm(path.slice(0, vertex + 1)) / kmh * 3600);
  const shotT = at(4), clock0S = 24 * 3600 + 20 * 60 - shotT;
  // the fighters: from Šiauliai to a point east of Lentvaris, a turn in behind the drone, and after it along its track
  const hTrack = bearingDeg(path[3], path[4]);
  const join = destination(path[3], hTrack + 180, 6), turnStart = destination(destination(join, hTrack + 90, 10), hTrack + 180, 0);
  const arc = turnFrom(turnStart, hTrack + 180, -180, 5);
  const fire = destination(path[4], hTrack + 180, 3);
  const before = [[23.395, 55.894], destination(turnStart, hTrack, 30), turnStart, ...arc, fire];
  const fighterPath = [...before, destination(path[4], hTrack, 15)];
  const startS = tenS(shotT - lineLengthKm(before) / jetKmh * 3600);
  return {
    id: 'lt2609', kind: 'reconstruction', seed: 15, zones: [], bounds: [20, 52.5, 30, 57.5],
    clock0S, listener: { name: 'Lentvaris', p: [25.05, 54.64] },
    scripted: {
      alerts: [],
      fighter: { base: 'siauliai', path: fighterPath, startS, kmh: jetKmh },
      notes: [
        { t: 0, key: 'lt2609-radar' },
        { t: at(1), key: 'lt2609-piir', p: path[1] },
        { t: startS, key: 'lt2609-havitajad', p: before[0] },
        { t: 24 * 3600 + 10 * 60 - clock0S, key: 'lt2609-teavitus', p: path[2] },
        { t: shotT + 10, key: 'lt2609-rusud', p: path[4] }
      ]
    },
    drones: [{ start: path[0], script: { path, end: 'shot', by: 'Šiauliai', startKey: 'alg-valgevene' }, launchT: 0, altM: 150, speedKmh: kmh, rangeKm: 2000, kind: 'strike', origin: 'ru', label: '15.09.2026' }]
  };
}

export function buildScenario(name, opts) {
  if (name === 'mai19') return may19Scenario();
  if (name === 'lt2609') return lt2609Scenario();
  if (name === 'lt2507') return lt2507Scenario();
  if (name === 'wave') return waveScenario(opts);
  if (name === 'nov11') return nov11Scenario();
  if (DEMOS[name]) return DEMOS[name]();
  throw new Error('unknown scenario: ' + name);
}
