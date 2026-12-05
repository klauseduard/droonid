// The Estonian response: threat alerts to counties, and the allied fighters with their rules of fire.
// Everything here works from the air picture (tracks), never from the true drone positions, with one exception:
// a fighter that has reached a drone sees it and follows it directly.

import { along, angDiff, bearingDeg, destination, distKm, lineLengthKm, norm360, R2D } from './geo.js';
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
    circle: null, phase: 0,
    race: null,               // beside a slow drone: { s, side, hdg, joining, ahead }
    met: new Set()            // drones that this pair has already reached once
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
    // A fighter that follows a drawn path: { base: id, path, startS, kmh }. It is not shown before startS.
    if (scripted.fighter) {
      const g = fighters.find((x) => x.id === scripted.fighter.base);
      g.script = Object.assign({ lenKm: lineLengthKm(scripted.fighter.path) }, scripted.fighter);
      g.forced = true;   // it does not keep the run going after the drone's flight has ended
    }
  }
  let now = 0;
  const speedKmS = P.fighterKmh / 3600, loiterKmS = P.loiterKmh / 3600;

  // Beside a slow drone a fighter cannot hold position, and it does not orbit the drone either. It makes passes:
  // from behind, close past the drone, on ahead, a wide turn back, a leg in the opposite direction beside the
  // drone's track, a second turn, and in again from behind. That path is a racetrack that travels with the drone.
  // LEG is the length of each straight leg and TURN the radius of each half turn, both in km (rule 'kiirusevahe').
  const LEG = P.raceLegKm, TURN = P.raceTurnKm, LAP = 2 * LEG + 2 * Math.PI * TURN, CLOSE = 0.4;

  /**
   * The point at distance s along the racetrack beside a drone at `centre` flying on heading `hdg`.
   * side: 1 puts the return leg to the right of the drone, -1 to the left. `ahead` is how far in front of the drone
   * the point lies (negative: behind) while on the passing leg, and null elsewhere.
   */
  function raceAt(centre, hdg, s, side) {
    s = ((s % LAP) + LAP) % LAP;
    const half = Math.PI * TURN;
    let a, b, turn, ahead = null;
    if (s < LEG) { a = s - LEG / 2; b = CLOSE; turn = 0; ahead = a; }
    else if (s < LEG + half) { const q = (s - LEG) / TURN; a = LEG / 2 + TURN * Math.sin(q); b = CLOSE + TURN * (1 - Math.cos(q)); turn = q * R2D; }
    else if (s < 2 * LEG + half) { a = LEG / 2 - (s - LEG - half); b = CLOSE + 2 * TURN; turn = 180; }
    else { const q = (s - 2 * LEG - half) / TURN; a = -LEG / 2 - TURN * Math.sin(q); b = CLOSE + TURN * (1 + Math.cos(q)); turn = 180 + q * R2D; }
    return { pos: destination(destination(centre, hdg, a), hdg + 90 * side, b), heading: norm360(hdg + side * turn), ahead };
  }

  /** The side on which a whole lap stays out of Russia, or 0 if neither side does. */
  function clearSide(centre, hdg) {
    for (const side of [1, -1]) {
      let clear = true;
      for (let k = 0; k < 24 && clear; k++) if (world.inRussia(raceAt(centre, hdg, k * LAP / 24, side).pos)) clear = false;
      if (clear) return side;
    }
    return 0;
  }

  /** The firing decision at one pass. Returns true when the drone was shot down. */
  function pass(f, drone, t, emit) {
    const reasons = fireBlockers(world, P, drone);
    if (reasons.includes('valjas')) return false;   // just across the border, inside the margin of the exit rule
    if (reasons.length) {
      const key = reasons.join(',');
      if (key !== f.lastReasons) { f.lastReasons = key; emit('no-fire', drone, { reasons, base: f.name }); }
      return false;
    }
    if (rng.chance(drone.jet ? P.pKillJet : P.pKillPiston)) {
      drone.status = STATUS.SHOTDOWN; drone.cause = 'fighter'; drone.endT = t;
      emit('shot-down', drone, { base: f.name });
      return true;
    }
    emit('fire-missed', drone, { base: f.name });
    return false;
  }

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
    f.droneId = null; f.lastKnown = null; f.lostT = null; f.outT = null; f.circle = null; f.race = null;
    f.state = f.hold ? 'transit' : 'return';
  }

  return {
    fighters,
    alertedCounties: () => (scripted && scripted.alertFromS != null && now < scripted.alertFromS ? [] : [...alerts.keys()]),
    /** Ids of the drones that a fighter is flying beside. */
    escorted: () => new Set(fighters.filter((f) => f.state === 'shadow' && f.droneId != null).map((f) => f.droneId)),
    /** emit(type, drone or null, extra). dronesById: Map of id -> drone. */
    update(t, dt, picture, dronesById, emit) {
      now = t;
      if (scripted) {
        for (const f of fighters) {
          if (!f.script) { if (f.state === 'transit') idle(f, dt); continue; }
          if (t < f.script.startS) continue;
          const km = (t - f.script.startS) * f.script.kmh / 3600;
          f.state = 'transit';
          if (km < f.script.lenKm) { const a = along(f.script.path, km); f.pos = a.point; f.heading = a.bearing; }
          else { if (!f.circle) startCircle(f, destination(f.pos, f.heading + 90, HOLD_KM), HOLD_KM); circleStep(f, f.circle.c, f.circle.r, dt); }
        }
        return;
      }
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
          // Close enough to see the drone. A slow drone is joined only where a whole racetrack fits on this side of
          // the Russian border; otherwise the fighter keeps circling here and waits.
          const fast = drone && drone.speedKmh >= P.fighterMinKmh;
          const side = drone && !fast && distKm(f.pos, drone.pos) < 6 ? clearSide(drone.pos, drone.heading) : 0;
          if (drone && distKm(f.pos, drone.pos) < 6 && (fast ? !world.inRussia(drone.pos) : side !== 0)) {
            f.state = 'shadow'; f.lastReasons = ''; f.outT = null; f.circle = null;
            if (!fast) {
              // enter the racetrack at the point nearest to where the fighter is now
              let best = 0, bd = Infinity;
              for (let k = 0; k < 48; k++) { const d = distKm(f.pos, raceAt(drone.pos, drone.heading, k * LAP / 48, side).pos); if (d < bd) { bd = d; best = k * LAP / 48; } }
              f.race = { s: best, side, hdg: drone.heading, joining: true, ahead: null };
            }
            if (!f.met.has(drone.id)) { f.met.add(drone.id); emit('intercept', drone, { base: f.name }); }
            if (drone.inEE && pass(f, drone, t, emit)) { release(f, null, t); continue; }
          } else if (f.droneId != null && !threatIds.has(f.droneId)) {
            // No track, or a track that no longer points at Estonia.
            if (f.lostT == null) f.lostT = t;
            if (t - f.lostT > SEARCH_END_S) {
              emit(drone && f.met.has(drone.id) ? 'escort-ended' : 'search-ended', drone && f.met.has(drone.id) ? drone : null, { base: f.name });
              release(f, drone, t);
            }
          }
        } else if (f.state === 'shadow') {
          if (!drone || drone.status !== STATUS.FLYING) { release(f, null, t); idle(f, dt); continue; }
          const overRussia = world.inRussia(drone.pos);
          let abeam = false;
          if (drone.speedKmh >= P.fighterMinKmh) {
            // a fast drone: the fighter flies alongside, and circles on this side of the border when the drone leaves
            if (!overRussia) { f.pos = drone.pos.slice(); f.heading = drone.heading; f.circle = null; abeam = t >= f.nextPassT; if (abeam) f.nextPassT = t + 120; }
            else { if (!f.circle) startCircle(f, destination(f.pos, bearingDeg(f.pos, f.base), HOLD_KM), HOLD_KM); circleStep(f, f.circle.c, f.circle.r, dt); }
          } else {
            const r = f.race;
            // the racetrack turns with the drone, but slowly, so that a sharp turn of the drone does not fling the fighter
            r.hdg = norm360(r.hdg + Math.max(-2 * dt, Math.min(2 * dt, angDiff(r.hdg, drone.heading))));
            // joining ends when the racetrack is within one step; from then on the fighter is on it
            if (r.joining && distKm(f.pos, raceAt(drone.pos, r.hdg, r.s, r.side).pos) <= speedKmS * dt) r.joining = false;
            const next = raceAt(drone.pos, r.hdg, r.joining ? r.s : r.s + loiterKmS * dt, r.side);
            if (world.inRussia(next.pos)) {
              // The racetrack would lead into Russia: break off, circle on this side, and come back if the drone does.
              f.state = 'transit'; f.race = null;
              startCircle(f, destination(f.pos, bearingDeg(f.pos, f.base), HOLD_KM), HOLD_KM);
              circleStep(f, f.circle.c, f.circle.r, dt);
              continue;
            }
            if (r.joining) {
              if (fly(f, next.pos, dt) === 'blocked') { f.state = 'transit'; f.race = null; startCircle(f, destination(f.pos, bearingDeg(f.pos, f.base), HOLD_KM), HOLD_KM); continue; }
            } else {
              r.s += loiterKmS * dt;
              abeam = r.ahead != null && r.ahead < 0 && next.ahead != null && next.ahead >= 0;   // passing the drone now
              f.pos = next.pos; f.heading = next.heading;
            }
            r.ahead = next.ahead;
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
          if (abeam && drone.inEE && pass(f, drone, t, emit)) release(f, null, t);
        } else if (f.state === 'return') idle(f, dt);
      }
    }
  };
}
