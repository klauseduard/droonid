// The Estonian response: threat alerts to counties, and the allied fighters with their rules of fire.
// Everything here works from the air picture (tracks), never from the true drone positions, with one exception:
// a fighter that has reached a drone sees it and follows it directly.

import { bearingDeg, destination, distKm } from './geo.js';
import { STATUS } from './drone.js';
import { BASES } from './world.js';

/** Points of a track's predicted path, one per minute, the current position first. */
function predicted(tr, seconds) {
  const out = [tr.pos];
  for (let s = 60; s <= seconds; s += 60) out.push(destination(tr.pos, tr.heading, tr.speedKmh / 3600 * s));
  return out;
}

/**
 * Why a fighter behind this drone may not fire now. Returns a list of reason codes; an empty list means fire is allowed.
 *   'valjas'   the drone is outside Estonia's airspace
 *   'vene'     Russian territory lies ahead within the danger area of a missile that misses (rule 'venesuund')
 *   'asustus'  a listed town is near (rule 'asustus')
 *   'madal'    the drone is at or below lowAltM, where the blast reaches the ground (rule 'korgus')
 * Between lowAltM and safeAltM the sources state no rule; the model allows fire there if the other rules pass.
 */
export function fireBlockers(world, P, drone) {
  const reasons = [];
  if (!world.inAirspace(drone.pos)) reasons.push('valjas');
  for (let km = 2; km <= P.fireSafetyKm; km += 2) {
    if (world.inRussia(destination(drone.pos, drone.heading, km))) { reasons.push('vene'); break; }
  }
  if (world.townWithin(drone.pos, P.debrisKm)) reasons.push('asustus');
  if (drone.alt <= P.lowAltM) reasons.push('madal');
  return reasons;
}

const ESCORT_END_S = 180;   // a fighter leaves a drone that has been outside Estonia for this long
const SEARCH_END_S = 300;   // a fighter gives up on a track that has not pointed at Estonia for this long
const RELEASE_S = 900;      // a released drone is not picked up again before this time has passed

export function makeDefence(world, P, rng, opts = {}) {
  const alerts = new Map();   // county name -> time until which the alert holds
  const noted = new Set();    // drone ids that already have an alert or a 'no alert over water' note
  const released = new Map(); // drone id -> time of release
  const fighters = Object.entries(BASES).map(([id, b]) => ({
    id, name: b.name, base: b.p, pos: b.p.slice(), heading: 0,
    state: 'ground',          // ground | scramble | transit | shadow | return
    readyT: 0, droneId: null, lastKnown: null, lostT: null, outT: null, nextPassT: 0, lastReasons: '', hold: null, forced: false
  }));
  for (const f of fighters) {
    const early = opts.early && opts.early[f.id];
    if (early) { f.state = 'scramble'; f.readyT = early.airborneAtS; f.hold = early.hold; f.forced = true; }
  }
  const speedKmS = P.fighterKmh / 3600;

  /** Fly towards a point. A fighter never enters Russia: at the border it stays where it is. */
  function fly(f, to, dt) {
    const d = distKm(f.pos, to), step = speedKmS * dt;
    if (d > 0.01) f.heading = bearingDeg(f.pos, to);
    const next = d <= step ? to.slice() : destination(f.pos, f.heading, step);
    if (world.inRussia(next)) return false;
    f.pos = next;
    return d <= step;
  }

  function release(f, drone, t) {
    if (drone) released.set(drone.id, t);
    f.droneId = null; f.lastKnown = null; f.lostT = null; f.outT = null;
    f.state = f.hold ? 'transit' : 'return';
  }

  return {
    fighters,
    alertedCounties: () => [...alerts.keys()],
    /** Ids of the drones that a fighter is flying beside. */
    escorted: () => new Set(fighters.filter((f) => f.state === 'shadow' && f.droneId != null).map((f) => f.droneId)),
    /** emit(type, drone or null, extra). dronesById: Map of id -> drone. */
    update(t, dt, picture, dronesById, emit) {
      // --- threat alerts ---
      const fresh = [];
      const threats = [];
      for (const tr of picture.tracks()) {
        const path = predicted(tr, P.alertHorizonS);
        const hit = new Set();
        for (const p of path) if (world.overLand(p)) { const c = world.countyAt(p); if (c) hit.add(c); }
        const inAir = world.inAirspace(tr.pos);
        if (hit.size) {
          noted.add(tr.droneId);
          for (const c of hit) { if (!alerts.has(c)) fresh.push(c); alerts.set(c, t + P.alertHoldS); }
        } else if (inAir && !noted.has(tr.droneId)) {
          noted.add(tr.droneId);
          emit('no-alert-water', dronesById.get(tr.droneId));
        }
        if (hit.size || inAir || path.some((p) => world.inAirspace(p))) threats.push(tr);
      }
      if (fresh.length) emit('alert', null, { counties: fresh.sort() });
      for (const [c, until] of alerts) if (until < t) { alerts.delete(c); emit('alert-end', null, { counties: [c] }); }

      // --- fighters: one pair per base, one drone per pair ---
      const threatIds = new Set(threats.map((tr) => tr.droneId));
      for (const tr of threats) {
        if (fighters.some((f) => f.droneId === tr.droneId)) continue;
        if (released.has(tr.droneId) && t - released.get(tr.droneId) < RELEASE_S) continue;
        const free = fighters.filter((f) => f.droneId == null && f.state !== 'shadow');
        if (!free.length) break;
        free.sort((a, b) => distKm(a.pos, tr.pos) - distKm(b.pos, tr.pos));
        const f = free[0];
        f.droneId = tr.droneId; f.lostT = null; f.outT = null;
        if (f.state === 'ground') { f.state = 'scramble'; f.readyT = t + P.scrambleS; emit('scramble', null, { base: f.name }); }
        else if (f.state === 'return') f.state = 'transit';
      }
      for (const f of fighters) {
        const drone = f.droneId != null ? dronesById.get(f.droneId) : null;
        const tr = f.droneId != null ? picture.get(f.droneId) : null;
        if (tr) f.lastKnown = tr.pos.slice();
        if (f.droneId != null && threatIds.has(f.droneId)) f.lostT = null;

        if (f.state === 'scramble') {
          if (t >= f.readyT) { f.state = 'transit'; emit('airborne', null, { base: f.name }); }
        } else if (f.state === 'transit') {
          if (drone && drone.status !== STATUS.FLYING) { release(f, null, t); continue; }
          const goal = f.lastKnown || f.hold;
          if (!goal) { f.state = 'return'; continue; }
          fly(f, goal, dt);
          if (drone && distKm(f.pos, drone.pos) < 4) {
            f.state = 'shadow'; f.nextPassT = t; f.lastReasons = ''; f.outT = null;
            emit('intercept', drone, { base: f.name });
          } else if (f.droneId != null && !threatIds.has(f.droneId)) {
            // No track, or a track that no longer points at Estonia.
            if (f.lostT == null) f.lostT = t;
            if (t - f.lostT > SEARCH_END_S) { release(f, drone, t); emit('search-ended', null, { base: f.name }); }
          }
        } else if (f.state === 'shadow') {
          if (!drone || drone.status !== STATUS.FLYING) { release(f, null, t); continue; }
          const overRussia = world.inRussia(drone.pos);
          if (!overRussia) { f.pos = drone.pos.slice(); f.heading = drone.heading; }
          // Before the first entry the fighter waits beside the drone over allied territory.
          if (drone.inEE) f.outT = null;
          else if ((drone.eeEntries > 0 || overRussia) && f.outT == null) f.outT = t;
          if (f.outT != null && t - f.outT >= ESCORT_END_S) {
            emit('escort-ended', drone, { base: f.name });
            release(f, drone, t);
            continue;
          }
          if (t >= f.nextPassT && drone.inEE) {
            f.nextPassT = t + P.passS;
            const reasons = fireBlockers(world, P, drone);
            if (reasons.includes('valjas')) {
              // just across the border, inside the one-minute margin of the exit rule: nothing to decide
            } else if (reasons.length) {
              const key = reasons.join(',');
              if (key !== f.lastReasons) { f.lastReasons = key; emit('no-fire', drone, { reasons, base: f.name }); }
            } else {
              const hit = rng.chance(drone.jet ? P.pKillJet : P.pKillPiston);
              if (hit) {
                drone.status = STATUS.SHOTDOWN; drone.cause = 'fighter'; drone.endT = t;
                emit('shot-down', drone, { base: f.name });
                release(f, null, t);
              } else emit('fire-missed', drone, { base: f.name });
            }
          }
        } else if (f.state === 'return') {
          if (fly(f, f.base, dt)) { f.state = 'ground'; f.heading = 0; }
        }
      }
    }
  };
}
