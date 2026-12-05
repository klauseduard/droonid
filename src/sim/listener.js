// A listener on the ground: where sound is heard from, and what reaches that place at a given moment.
// No audio here; src/app/sound.js turns the result into sound.

import { destination, distKm } from './geo.js';
import { STATUS } from './drone.js';
import { TOWNS } from './world.js';

const STRIDE = 6;                 // values per drone in a frame, see sim.js
const NEAR_TOWN_KM = 6;           // a town counts as "passed" within this distance
const FIGHTER_ALT_KM = 1;         // the height of a fighter is not modelled; this keeps it from passing through the listener
const EE = [21.3, 57.3, 28.6, 60.0];

/**
 * Where the listener stands in a run: { name, p }. `name` is null when the place has no name.
 * 1. the scenario's own listener; 2. the Estonian town that a drone passes closest to; 3. a point 1 km beside the
 * track, in the middle of a drone's time over Estonian land. Returns null when no drone comes over Estonian land.
 */
export function pickListener(world, run, spec) {
  if (spec && spec.listener) return spec.listener;
  const n = run.drones.length;
  let best = null, bd = NEAR_TOWN_KM;
  const over = [];
  for (const f of run.frames) {
    for (let i = 0; i < n; i++) {
      if (f.s[i] !== STATUS.FLYING) continue;
      const o = i * STRIDE, p = [f.d[o], f.d[o + 1]];
      if (p[0] < EE[0] || p[0] > EE[2] || p[1] < EE[1] || p[1] > EE[3]) continue;
      for (const town of TOWNS) { const d = distKm(p, town.p); if (d < bd) { bd = d; best = town; } }
      if ((f.m[i] & 32) && world.overLand(p)) over.push([p, f.d[o + 2], i]);
    }
  }
  if (best) return { name: best.name, p: best.p.slice() };
  if (!over.length) return null;
  const first = over.filter((x) => x[2] === over[0][2]), mid = first[Math.floor(first.length / 2)];
  for (const side of [90, -90]) { const p = destination(mid[0], mid[1] + side, 1); if (world.overLand(p) && !world.inRussia(p)) return { name: null, p }; }
  return { name: null, p: mid[0] };
}

/**
 * What can be heard at the point `at` at time t: [{ id, kind, km, closingMs }], nearest first.
 * kind: 'piston' | 'small' (a light drone such as the Gerbera) | 'jet' | 'fighter'. km is the slant distance.
 * closingMs is the speed at which the source approaches the listener (negative: it moves away), for the Doppler shift.
 */
export function heardAt(run, t, at, P) {
  const frames = run.frames, last = frames.length - 1, out = [];
  const sample = (tt) => {
    const x = Math.max(0, Math.min(last, tt / run.dtS)), i0 = Math.floor(x), i1 = Math.min(last, i0 + 1), w = x - i0;
    return { f0: frames[i0], f1: frames[i1], w };
  };
  const slant = (p, altKm) => Math.hypot(distKm(p, at), altKm);
  const a = sample(t), b = sample(t + 2);
  const lerp = (s, o, d0, d1) => [d0[o] + (d1[o] - d0[o]) * s.w, d0[o + 1] + (d1[o + 1] - d0[o + 1]) * s.w];
  for (let i = 0; i < run.drones.length; i++) {
    if (a.f0.s[i] !== STATUS.FLYING || a.f1.s[i] !== STATUS.FLYING) continue;
    const o = i * STRIDE, alt = a.f0.d[o + 3] / 1000;
    const km = slant(lerp(a, o, a.f0.d, a.f1.d), alt);
    if (km > P.audibleKm) continue;
    const later = b.f1.s[i] === STATUS.FLYING ? slant(lerp(b, o, b.f0.d, b.f1.d), alt) : km;
    const d = run.drones[i];
    out.push({ id: 'd' + i, kind: d.jet ? 'jet' : d.origin === 'ru' ? 'small' : 'piston', km, closingMs: (km - later) / 2 * 1000 });
  }
  a.f0.fighters.forEach((g0, k) => {
    const g1 = a.f1.fighters[k], h0 = b.f0.fighters[k], h1 = b.f1.fighters[k];
    if (!g1 || g0[3] === 'ground' || g0[3] === 'scramble' || g1[3] === 'ground') return;
    const km = slant([g0[0] + (g1[0] - g0[0]) * a.w, g0[1] + (g1[1] - g0[1]) * a.w], FIGHTER_ALT_KM);
    if (km > P.fighterAudibleKm) return;
    const later = h0 && h1 ? slant([h0[0] + (h1[0] - h0[0]) * b.w, h0[1] + (h1[1] - h0[1]) * b.w], FIGHTER_ALT_KM) : km;
    out.push({ id: 'f' + k, kind: 'fighter', km, closingMs: (km - later) / 2 * 1000 });
  });
  return out.sort((x, y) => x.km - y.km);
}
