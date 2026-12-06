// The invented border zone of the view «Piiriala»: its geometry and what the radar and the gun can do there. No
// three.js here: the 3D overview (src/app/border.js), the two 2D figures (src/app/borderfig.js) and the tests all
// use these functions, so that every picture shows the same calculation.
//
// Coordinates are km, east and north of an arbitrary origin. Nothing here is a real place.
//
// Two rules, and what each rests on:
// - The radar sees a drone when the straight line from its antenna to the drone passes above the curved ground and
//   above the forest (src/sim/horizon.js; the forest counts as a 45 m wall).
// - The gun does not fire towards Russia: a direction rule, as the defence minister's post states it. And it does
//   not fire where a shell that misses could fall on a village: a shell flies on to the limit of the gun's range in
//   the direction of fire and comes down within FALL_KM of that point (schematic).

import { dropM, hasLineOfSight } from './horizon.js';

export const EXT = { x0: -24, x1: 24, y0: -15, y1: 15 };
export const borderX = (north) => 6 + 1.6 * Math.sin((north + 3) / 5.5);
export const RADAR = { x: -19.5, y: 2 };
export const FOREST_M = 45;
export const FORESTS = [{ x0: -14.5, x1: -12.5, y0: -13.5, y1: -0.5 }, { x0: -14, x1: -12, y0: 3, y1: 14 }];
export const GUN = { x: 0, y: 3, rangeKm: 7.6 };
/** Where a shell that misses comes down: within this distance of the point at the limit of the range (schematic). */
export const FALL_KM = 1.0;
/** The direction rule: fire is not opened towards Russia, in degrees anticlockwise from east. */
export const RUSSIA_DIR = { a0: -75, a1: 75 };
export const VILLAGES = [
  { name: 'kula-ne', houses: [[4.4, 8.4], [5.3, 9.3], [4.7, 9.9], [5.8, 8.5], [3.7, 9.2]] },
  { name: 'kula-nw', houses: [[-7, 8.4], [-8.2, 9], [-7.4, 9.8], [-6.2, 9.4], [-8, 7.6], [-6.6, 7.6]] },
  { name: 'kula-ru', houses: [[14, -4], [15, -3.2], [14.5, -5.2], [15.8, -4.4]] }
];
export const CONTROL = [[13, -15], [11.5, -10], [8, -5], [4, -1], [2.5, 3], [3.5, 7], [7, 10.5], [10.5, 13], [12, 15]];
export const SPEED_KMH = 150;

/** The flight path as points [east, north]: a Catmull–Rom curve through the control points. */
export function flightPath() {
  const out = [], c = CONTROL;
  for (let i = 0; i < c.length - 1; i++) {
    const p0 = c[i - 1] || c[i], p1 = c[i], p2 = c[i + 1], p3 = c[i + 2] || p2;
    for (let k = 0; k < 12; k++) {
      const t = k / 12, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  out.push(c[c.length - 1]);
  return out;
}
export const PATH = flightPath();
const LENGTHS = [0];
for (let i = 1; i < PATH.length; i++) LENGTHS.push(LENGTHS[i - 1] + Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1]));
export const PATH_KM = LENGTHS[LENGTHS.length - 1];

/** Point and unit direction at share u of the flight path. */
export function along(u) {
  const s = Math.max(0, Math.min(1, u)) * PATH_KM;
  let i = 1;
  while (i < LENGTHS.length - 1 && LENGTHS[i] < s) i++;
  const a = PATH[i - 1], b = PATH[i], seg = LENGTHS[i] - LENGTHS[i - 1] || 1, w = (s - LENGTHS[i - 1]) / seg;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return { p: [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w], dir: [(b[0] - a[0]) / len, (b[1] - a[1]) / len] };
}

export const inForest = (x, y) => FORESTS.some((f) => x >= f.x0 && x <= f.x1 && y >= f.y0 && y <= f.y1);
export const inEstonia = (p) => p[0] < borderX(p[1]);

/** The cover along the line from the radar to ground point p: forest height at fraction u of the way, in metres. */
const coverTo = (p) => (u) => (inForest(RADAR.x + (p[0] - RADAR.x) * u, RADAR.y + (p[1] - RADAR.y) * u) ? FOREST_M : 0);
const SAMPLES = 96;

/** What the radar sees of a drone at ground point p and altitude altM, with the antenna antennaM above the ground. */
export function radarSees(p, altM, antennaM) {
  const dKm = Math.hypot(p[0] - RADAR.x, p[1] - RADAR.y);
  const seen = hasLineOfSight(dKm, antennaM, altM, coverTo(p), SAMPLES);
  // hidden by the forest when the same ray over the curved ground alone would be clear
  const overHorizon = !seen && !hasLineOfSight(dKm, antennaM, altM, () => 0, SAMPLES);
  return { radarKm: dKm, seen, hiddenBy: seen ? null : overHorizon ? 'horisont' : 'mets' };
}

/**
 * The lowest altitude at which the radar sees a drone, at each of the distances xs along the line from the radar
 * through ground point p (the drone's direction). The same test as radarSees, so that a drone above this curve is
 * seen and one below it is not; bisection to within 0.5 m. Cost: O(xs.length × 12 × SAMPLES).
 */
export function blindZone(p, antennaM, xs) {
  const d = Math.hypot(p[0] - RADAR.x, p[1] - RADAR.y) || 1, ux = (p[0] - RADAR.x) / d, uy = (p[1] - RADAR.y) / d;
  return xs.map((x) => {
    if (x <= 0) return 0;
    const q = [RADAR.x + ux * x, RADAR.y + uy * x], cover = coverTo(q);
    const sees = (alt) => hasLineOfSight(x, antennaM, alt, cover, SAMPLES);
    if (sees(0)) return 0;
    let lo = 0, hi = 2000;
    for (let k = 0; k < 12; k++) { const m = (lo + hi) / 2; if (sees(m)) hi = m; else lo = m; }
    return hi;
  });
}

/**
 * Where the line from the antenna to a drone at ground point p and altitude altM first meets the ground or the forest:
 * { xKm, zM, by } with zM the height of the line there in the radar's horizontal frame, or null when the radar sees it.
 * The same samples as radarSees, so the cross-section stops the line where the test stops it.
 */
export function firstBlock(p, altM, antennaM) {
  const dKm = Math.hypot(p[0] - RADAR.x, p[1] - RADAR.y), cover = coverTo(p), zt = altM - dropM(dKm);
  for (let i = 1; i < SAMPLES; i++) {
    const u = i / SAMPLES, ray = antennaM + (zt - antennaM) * u, c = cover(u);
    if (ray < c - dropM(dKm * u)) return { xKm: dKm * u, zM: ray, by: c ? 'mets' : 'horisont' };
  }
  return null;
}

/** The distances along a line from the radar where it crosses forest: [[from, to], ...] in km. */
export function forestAlong(p, xMax, step = 0.05) {
  const d = Math.hypot(p[0] - RADAR.x, p[1] - RADAR.y) || 1, ux = (p[0] - RADAR.x) / d, uy = (p[1] - RADAR.y) / d;
  const out = [];
  let start = null;
  for (let x = 0; x <= xMax + 1e-9; x += step) {
    const f = inForest(RADAR.x + ux * x, RADAR.y + uy * x);
    if (f && start === null) start = x;
    if (!f && start !== null) { out.push([start, x]); start = null; }
  }
  if (start !== null) out.push([start, xMax]);
  return out;
}

/** Where the line from the radar through p crosses the border, in km from the radar, or null. */
export function borderAlong(p, xMax, step = 0.05) {
  const d = Math.hypot(p[0] - RADAR.x, p[1] - RADAR.y) || 1, ux = (p[0] - RADAR.x) / d, uy = (p[1] - RADAR.y) / d;
  for (let x = 0; x <= xMax; x += step) if (!inEstonia([RADAR.x + ux * x, RADAR.y + uy * x])) return x;
  return null;
}

/** Ground drop below the radar's horizontal plane at distance dKm, in metres. */
export const groundM = (dKm) => -dropM(dKm);

// ---------- the gun ----------

const norm = (deg) => ((deg % 360) + 540) % 360 - 180;   // to (-180, 180]
export const inRussiaDir = (deg) => { const a = norm(deg); return a >= RUSSIA_DIR.a0 && a <= RUSSIA_DIR.a1; };

/** Where a shell fired at deg that misses comes down: the point at the limit of the range. */
export function fallPoint(deg) {
  const r = deg * Math.PI / 180;
  return [GUN.x + GUN.rangeKm * Math.cos(r), GUN.y + GUN.rangeKm * Math.sin(r)];
}

/** The villages that a shell fired at deg could hit: a house within FALL_KM of the fall point. */
export function villagesAt(deg) {
  const f = fallPoint(deg);
  return VILLAGES.filter((v) => v.houses.some((h) => Math.hypot(h[0] - f[0], h[1] - f[1]) <= FALL_KM)).map((v) => v.name);
}

/** Why the gun may or may not fire at deg: reasons ['vene', 'kula'] (both may hold), fire 'lubatud' | 'vene' | 'kula'. */
export function gunRule(deg) {
  const reasons = [];
  if (inRussiaDir(deg)) reasons.push('vene');
  if (villagesAt(deg).length) reasons.push('kula');
  return { deg: norm(deg), reasons, fire: reasons[0] || 'lubatud', fall: fallPoint(deg), villages: villagesAt(deg) };
}

/** The directions in which a shell could fall on a village, as sectors [a0, a1] in degrees (1° steps). */
export function villageSectors() {
  const out = [];
  let start = null;
  for (let a = -180; a <= 180; a++) {
    const hit = villagesAt(a).length > 0;
    if (hit && start === null) start = a;
    if (!hit && start !== null) { out.push([start, a - 1]); start = null; }
  }
  if (start !== null) out.push([start, 180]);
  return out;
}

/** The gun aiming at a drone at ground point p: the direction, the distance and the rule. */
export function gunAt(p) {
  const deg = Math.atan2(p[1] - GUN.y, p[0] - GUN.x) * 180 / Math.PI, gunKm = Math.hypot(p[0] - GUN.x, p[1] - GUN.y);
  return Object.assign(gunRule(deg), { gunKm, inRange: gunKm <= GUN.rangeKm });
}

/** Everything about a drone on the flight path, for the radar mode and the readout. */
export function assess(p, altM, antennaM) {
  const r = radarSees(p, altM, antennaM), g = gunAt(p);
  return Object.assign({}, r, { inEstonia: inEstonia(p), gunKm: g.gunKm, inRange: g.inRange, fire: g.inRange ? g.fire : 'kaugel', reasons: g.reasons, fall: g.fall });
}

// ---------- the guided steps: each is found by searching for the state its sentence claims ----------

/** Radar steps: a place on the path, an altitude and an antenna height for which the claim holds. */
export const RADAR_STEPS = [
  { id: 'naeb', altM: 80, antennaM: 30, want: (s) => s.seen },
  { id: 'mets', altM: 80, antennaM: 30, want: (s) => s.hiddenBy === 'mets' },
  // the path keeps within about 37 km of the radar, so only a low antenna and a low drone show the curvature alone
  { id: 'horisont', altM: 20, antennaM: 10, want: (s) => s.hiddenBy === 'horisont' },
  // at the same place, the lowest altitude (in the sliders' 10 m steps) at which the radar sees the drone over both the
  // curvature and the forest; a higher antenna alone would not do it there, because the forest also stands on that line
  { id: 'korgem', antennaM: 10, from: 'horisont', lowestSeen: true, want: (s) => s.seen }
];
/** Gun steps: an aiming direction for which the claim holds. */
export const GUN_STEPS = [
  { id: 'lubatud', want: (g) => g.fire === 'lubatud' },
  { id: 'vene', want: (g) => g.reasons.length === 1 && g.reasons[0] === 'vene' },
  { id: 'kula', want: (g) => g.reasons.length === 1 && g.reasons[0] === 'kula' }
];

/** The middle of the longest run of values in [0, 1] (n steps) for which ok holds, or null. */
function middleOfLongest(n, ok) {
  let best = null, start = null;
  for (let i = 0; i <= n + 1; i++) {
    const hit = i <= n && ok(i / n);
    if (hit && start === null) start = i;
    if (!hit && start !== null) { if (!best || i - start > best[1] - best[0]) best = [start, i]; start = null; }
  }
  return best ? (best[0] + best[1] - 1) / 2 / n : null;
}

/** The settings of radar step id: { u, altM, antennaM }. A step with `from` keeps the place of that step. */
export function radarStep(id) {
  const s = RADAR_STEPS.find((x) => x.id === id);
  if (s.from) {
    const base = radarStep(s.from), p = along(base.u).p;
    let altM = s.altM;
    if (s.lowestSeen) { altM = 20; while (altM < 600 && !radarSees(p, altM, s.antennaM).seen) altM += 10; }
    return { u: base.u, altM, antennaM: s.antennaM };
  }
  const u = middleOfLongest(400, (v) => s.want(radarSees(along(v).p, s.altM, s.antennaM)));
  return { u, altM: s.altM, antennaM: s.antennaM };
}

/** The aiming direction of gun step id, in degrees: the middle of the longest arc where the claim holds. */
export function gunStep(id) {
  const s = GUN_STEPS.find((x) => x.id === id);
  const v = middleOfLongest(360, (t) => s.want(gunRule(t * 360 - 180)));
  return v === null ? null : Math.round(v * 360 - 180);
}
