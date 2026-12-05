// The Estonian response: threat alerts to counties, and the allied fighters with their rules of fire.
// Everything here works from the air picture (tracks), never from the true drone positions, with one exception:
// a fighter that has reached a drone sees it and follows it directly.

import { bearingDeg, destination, distKm, norm360, R2D } from './geo.js';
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
 * Between 100 m and 500 m the sources state no rule; the model allows fire there if the other rules pass. Below 100 m
 * the source calls destruction "even more difficult"; the outright ban is the model's simplification.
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

const HOLD_KM = 8;          // radius of the circle that a waiting fighter flies
const NEAR_KM = 3;          // a fighter starts to circle this close to the last known place of a track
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
    readyT: 0, droneId: null, lastKnown: null, lostT: null, outT: null, nextPassT: 0, lastReasons: '', hold: null, forced: false,
    circle: null, phase: 0, anchor: null
  }));
  for (const f of fighters) {
    const early = opts.early && opts.early[f.id];
    if (early) { f.state = 'scramble'; f.readyT = early.airborneAtS; f.hold = early.hold; f.forced = true; }
  }
  // A reconstruction: fixed alerts, and one pair that is already in the air and only waits. Nothing is decided here.
  const scripted = opts.scripted || null;
  if (scripted) {
    for (const c of scripted.alerts || []) alerts.set(c, Infinity);
    const f = fighters[0];
    if (scripted.hold) { f.hold = scripted.hold; f.forced = true; f.state = 'transit'; f.pos = destination(scripted.hold, 270, HOLD_KM); }
  }
  const speedKmS = P.fighterKmh / 3600, loiterKmS = P.loiterKmh / 3600;
  // Beside a drone the fighter flies one circle per pass (rule 'kiirusevahe').
  const passKm = loiterKmS * P.passS / (2 * Math.PI);

  // Invariant: an airborne fighter always moves. It cannot hover, so wherever it has to wait (at its holding point,
  // at the last known place of a track, at the Russian border, beside a slow drone) it flies a circle.

  /**
   * Fly towards a point and stop stopKm short of it. Returns 'moving', 'arrived', or 'blocked' when the next step
   * would lead into Russia; a blocked fighter has not moved.
   */
  function fly(f, to, dt, stopKm = 0) {
    const d = distKm(f.pos, to), step = speedKmS * dt;
    if (d <= stopKm + 0.01) return 'arrived';
    f.heading = bearingDeg(f.pos, to);
    const go = Math.min(step, d - stopKm);
    const next = go >= d ? to.slice() : destination(f.pos, f.heading, go);
    if (world.inRussia(next)) return 'blocked';
    f.pos = next;
    return go >= d - stopKm - 0.01 ? 'arrived' : 'moving';
  }

  /**
   * A centre for a circle of radius r that stays out of Russia: the wanted centre, moved towards the fighter's base
   * in steps of 1 km until the land border is more than r + 0.5 km away and 24 points of the circle are clear (the
   * second test covers Russian waters, which the border line does not include).
   */
  function clearCentre(f, centre, r) {
    let c = centre;
    for (let k = 0; k < 60; k++) {
      let clear = !world.inRussia(c) && world.distToRussiaKm(c) > r + 0.5;
      for (let a = 0; a < 360 && clear; a += 15) if (world.inRussia(destination(c, a, r))) clear = false;
      if (clear) return c;
      c = destination(c, bearingDeg(c, f.base), 1);
    }
    return c;
  }

  /** Begin a clockwise circle of radius r, entered at the point nearest to the fighter's present place. */
  function startCircle(f, centre, r) {
    const c = clearCentre(f, centre, r);
    f.circle = { c, r };
    f.phase = distKm(c, f.pos) > 0.01 ? bearingDeg(c, f.pos) : f.heading + 180;
  }

  /** Advance along a circle around a centre that clearCentre() has approved. */
  function circleStep(f, centre, r, dt) {
    const turn = loiterKmS * dt / r * R2D;
    let p = destination(centre, norm360(f.phase + turn), r);
    if (world.inRussia(p)) { f.phase = norm360(f.phase - turn); p = destination(centre, f.phase, r); }   // between two tested points: turn back
    else f.phase = norm360(f.phase + turn);
    f.pos = p; f.heading = norm360(f.phase + 90);
  }

  /** Go to a point and circle there; near a border that bars the way, circle on this side of it. */
  function goAndWait(f, goal, r, dt) {
    if (f.circle) {
      // leave the circle when the goal has moved away from it and the way is open
      if (distKm(goal, f.circle.c) > 2.5 * f.circle.r && !world.inRussia(goal)) f.circle = null;
      else { circleStep(f, f.circle.c, f.circle.r, dt); return; }
    }
    const how = fly(f, goal, dt, r);
    if (how === 'arrived') startCircle(f, goal, r);
    else if (how === 'blocked') startCircle(f, destination(f.pos, bearingDeg(f.pos, f.base), HOLD_KM), HOLD_KM);
  }

  /** The movement of a fighter that has no drone: home to its base, or to its holding point. */
  function idle(f, dt) {
    if (f.state === 'return') { if (fly(f, f.base, dt) === 'arrived') { f.state = 'ground'; f.heading = 0; } }
    else if (f.hold) goAndWait(f, f.hold, HOLD_KM, dt);
  }

  function release(f, drone, t) {
    if (drone) released.set(drone.id, t);
    f.droneId = null; f.lastKnown = null; f.lostT = null; f.outT = null; f.circle = null; f.anchor = null;
    f.state = f.hold ? 'transit' : 'return';
  }

  return {
    fighters,
    alertedCounties: () => [...alerts.keys()],
    /** Ids of the drones that a fighter is flying beside. */
    escorted: () => new Set(fighters.filter((f) => f.state === 'shadow' && f.droneId != null).map((f) => f.droneId)),
    /** emit(type, drone or null, extra). dronesById: Map of id -> drone. */
    update(t, dt, picture, dronesById, emit) {
      if (scripted) { for (const f of fighters) if (f.state === 'transit') idle(f, dt); return; }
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
          if (drone && drone.status !== STATUS.FLYING) { release(f, null, t); idle(f, dt); continue; }
          const goal = f.lastKnown || f.hold;
          if (!goal) { f.state = 'return'; idle(f, dt); continue; }
          goAndWait(f, goal, f.lastKnown ? NEAR_KM : HOLD_KM, dt);
          if (drone && distKm(f.pos, drone.pos) < 4) {
            f.state = 'shadow'; f.nextPassT = t; f.lastReasons = ''; f.outT = null;
            f.circle = null; f.anchor = clearCentre(f, drone.pos, passKm);
            f.phase = distKm(f.anchor, f.pos) > 0.01 ? bearingDeg(f.anchor, f.pos) : f.heading + 180;
            emit('intercept', drone, { base: f.name });
          } else if (f.droneId != null && !threatIds.has(f.droneId)) {
            // No track, or a track that no longer points at Estonia.
            if (f.lostT == null) f.lostT = t;
            if (t - f.lostT > SEARCH_END_S) { release(f, drone, t); emit('search-ended', null, { base: f.name }); }
          }
        } else if (f.state === 'shadow') {
          if (!drone || drone.status !== STATUS.FLYING) { release(f, null, t); idle(f, dt); continue; }
          // The fighter circles the drone, because it cannot fly as slowly as the drone does. Over Russia the drone
          // is out of reach, and the fighter keeps circling the last place where it could follow.
          const overRussia = world.inRussia(drone.pos);
          if (drone.speedKmh >= P.fighterMinKmh) {
            // a fast drone: the fighter flies alongside, and circles on this side of the border when the drone leaves
            if (!overRussia) { f.pos = drone.pos.slice(); f.heading = drone.heading; f.circle = null; }
            else { if (!f.circle) startCircle(f, destination(f.pos, bearingDeg(f.pos, f.base), HOLD_KM), HOLD_KM); circleStep(f, f.circle.c, f.circle.r, dt); }
          } else {
            // The centre of the circle follows the drone, never faster than the drone flies, so that the fighter's
            // own speed over the ground stays well above its minimum.
            const want = overRussia ? f.anchor : clearCentre(f, drone.pos, passKm);
            const gap = distKm(f.anchor, want), reach = drone.speedKmh / 3600 * dt;
            f.anchor = gap <= reach ? want : destination(f.anchor, bearingDeg(f.anchor, want), reach);
            circleStep(f, f.anchor, passKm, dt);
          }
          // Before the first entry the fighter waits beside the drone over allied territory.
          if (drone.inEE) f.outT = null;
          else if ((drone.eeEntries > 0 || overRussia) && f.outT == null) f.outT = t;
          if (f.outT != null && t - f.outT >= ESCORT_END_S) {
            emit('escort-ended', drone, { base: f.name });
            release(f, drone, t);
            idle(f, dt);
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
        } else if (f.state === 'return') idle(f, dt);
      }
    }
  };
}
