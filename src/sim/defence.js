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
    oval: null,               // the oval that the fighter is flying: { key, c, h, side, s, t, off, moved }
    met: new Set()            // drones that this pair has already reached once
  }));
  for (const f of fighters) {
    const early = opts.early && opts.early[f.id];
    if (early) { f.state = 'scramble'; f.readyT = early.airborneAtS; f.hold = early.hold; f.forced = true; }
  }
  // A reconstruction: fixed alerts, and a pair whose flight is given. Nothing is decided here.
  const scripted = opts.scripted || null;
  if (scripted) {
    for (const c of scripted.alerts || []) alerts.set(c, Infinity);
    const f = fighters[0];
    if (scripted.hold) { f.hold = scripted.hold; f.forced = true; f.state = 'transit'; f.pos = destination(scripted.hold, 270, 20); f.heading = 90; }
    // A fighter that follows a drawn path: { base: id, path, startS, kmh }. It is not shown before startS.
    if (scripted.fighter) {
      const g = fighters.find((x) => x.id === scripted.fighter.base);
      g.script = Object.assign({ lenKm: lineLengthKm(scripted.fighter.path) }, scripted.fighter);
      g.forced = true;   // it does not keep the run going after the drone's flight has ended
    }
  }
  let now = 0;
  const fastKmS = P.fighterKmh / 3600, slowKmS = P.loiterKmh / 3600;

  // How a fighter moves. It is a vehicle with a speed and a smallest turn radius, turnKm: every step it turns towards
  // a point by no more than that radius allows, and flies on. It never stops, never turns on the spot and never
  // flies a small circle. Where it has to stay in one area (beside a slow drone, at a holding point, short of the
  // border) it flies a long oval: two straight legs of ovalLegKm joined by half turns of radius turnKm.
  // Beside a drone the oval lies along the drone's track and travels with the drone, so that one leg passes 2 km from
  // the drone. Every point of an oval is at least borderMarginKm from Russia. If no such oval fits beside the drone,
  // the oval is moved inland, and the fighter watches the drone from there without coming close.
  const TURN = P.turnKm, LEG = P.ovalLegKm, MARGIN = P.borderMarginKm, BESIDE = 2;
  const LAP = 2 * LEG + 2 * Math.PI * TURN;
  const SEE_KM = 12;          // within this distance of a tracked drone the fighter has it in sight
  const PASS_KM = 4;          // a pass: the fighter is this close and can identify the drone
  const DECIDE_S = 150;       // least time between two firing decisions

  /** Russia, or nearer to it than km. The border line does not include Russian waters, hence the ring of points. */
  function nearRussia(p, km) {
    if (world.inRussia(p) || world.distToRussiaKm(p) < km) return true;
    for (let a = 0; a < 360; a += 45) if (world.inRussia(destination(p, a, km))) return true;
    return false;
  }

  /**
   * The point at distance s along an oval o = { c, h, side }. c is the place that the near leg passes at 2 km (the
   * drone, or a holding point), h the heading of the near leg, side 1 puts the oval to the right of c, -1 to the left.
   */
  function ovalAt(o, s) {
    s = ((s % LAP) + LAP) % LAP;
    const half = Math.PI * TURN;
    let a, b;
    if (s < LEG) { a = s - LEG / 2; b = BESIDE; }
    else if (s < LEG + half) { const q = (s - LEG) / TURN; a = LEG / 2 + TURN * Math.sin(q); b = BESIDE + TURN * (1 - Math.cos(q)); }
    else if (s < 2 * LEG + half) { a = LEG / 2 - (s - LEG - half); b = BESIDE + 2 * TURN; }
    else { const q = (s - 2 * LEG - half) / TURN; a = -LEG / 2 - TURN * Math.sin(q); b = BESIDE + TURN * (1 + Math.cos(q)); }
    return destination(destination(o.c, o.h, a), o.h + 90 * o.side, b);
  }

  function ovalClear(o) {
    for (let k = 0; k < 16; k++) if (nearRussia(ovalAt(o, k * LAP / 16), MARGIN)) return false;
    return true;
  }

  /**
   * An oval beside the point c with its near leg on heading h. Of the two sides the one farther from Russia is taken
   * (or `prefer`, if that side is clear). If neither side is clear, c is moved towards the fighter's base in steps of
   * 3 km; `moved` then tells that the oval no longer passes the point.
   */
  function planOval(f, c, h, prefer) {
    let p = c;
    for (let k = 0; k < 70; k++) {
      const ok = [1, -1].map((side) => ({ c: p, h, side })).filter(ovalClear);
      if (ok.length) {
        let o = ok.find((x) => x.side === prefer);
        if (!o) o = ok.length === 1 ? ok[0] : ok.map((x) => [world.distToRussiaKm(ovalAt(x, 1.5 * LEG + Math.PI * TURN)), x]).sort((x, y) => y[0] - x[0])[0][1];
        o.moved = k > 0;
        return o;
      }
      p = destination(p, bearingDeg(p, f.base), 3);
    }
    return { c: p, h, side: 1, moved: true };
  }

  /** One step of flight towards a point, at the given speed. Where the way ahead leads near Russia, the fighter turns away. */
  function steer(f, target, dt, kmS) {
    const step = kmS * dt, most = step / TURN * R2D;
    const want = Math.max(-most, Math.min(most, angDiff(f.heading, bearingDeg(f.pos, target))));
    const after = (turn) => destination(f.pos, f.heading + turn, step);
    const safe = (turn) => !nearRussia(after(turn), 2) && !nearRussia(destination(f.pos, f.heading + 2 * turn, step + TURN), 2);
    let turn = want;
    if (!safe(want)) {
      const options = [most, -most].filter(safe);
      if (options.length) turn = options.sort((a, b) => Math.abs(a - want) - Math.abs(b - want))[0];
      else turn = [most, -most, want].map((x) => [world.inRussia(after(x)) ? -1 : world.distToRussiaKm(after(x)), x]).sort((a, b) => b[0] - a[0])[0][1];
    }
    f.heading = norm360(f.heading + turn);
    f.pos = destination(f.pos, f.heading, step);
  }

  /** One step along an oval: towards a point of the oval a little ahead of the nearest one. */
  function follow(f, o, dt) {
    let best = 0, bd = Infinity;
    if (o.s == null) { for (let k = 0; k < 48; k++) { const d = distKm(f.pos, ovalAt(o, k * LAP / 48)); if (d < bd) { bd = d; best = k * LAP / 48; } } }
    else for (let k = -1; k <= 8; k++) { const d = distKm(f.pos, ovalAt(o, o.s + 2 * k)); if (d < bd) { bd = d; best = o.s + 2 * k; } }
    o.s = best;
    const far = bd > 25;
    steer(f, ovalAt(o, best + (far ? 0 : 5)), dt, far ? fastKmS : slowKmS);
  }

  /** Fly an oval at a fixed place: a holding point, or the last known place of a track. */
  function loiter(f, key, c, h, dt, t) {
    if (!f.oval || f.oval.key !== key || distKm(f.oval.at, c) > 6) {
      f.oval = Object.assign(planOval(f, c, h), { key, at: c.slice(), s: null, t });
    }
    follow(f, f.oval, dt);
  }

  /** Fly the oval that travels with a drone. */
  function accompany(f, drone, dt, t) {
    const key = 'd' + drone.id, o = f.oval;
    if (!o || o.key !== key || t - o.t >= 60 || Math.abs(angDiff(o.h, drone.heading)) > 25) {
      const n = planOval(f, drone.pos, drone.heading, o && o.key === key ? o.side : 0);
      f.oval = Object.assign(n, { key, t, s: o && o.key === key && o.side === n.side && !n.moved && !o.moved ? o.s : null,
        off: [bearingDeg(drone.pos, n.c), distKm(drone.pos, n.c)] });
    } else o.c = o.off[1] < 0.01 ? drone.pos.slice() : destination(drone.pos, o.off[0], o.off[1]);
    follow(f, f.oval, dt);
  }

  /** The firing decision at one pass. Returns true when the drone was shot down. */
  function pass(f, drone, t, emit) {
    const reasons = fireBlockers(world, P, drone);
    if (reasons.includes('valjas')) return false;   // just across the border, inside the margin of the exit rule
    if (reasons.length) { noFire(f, drone, reasons, emit); return false; }
    if (rng.chance(drone.jet ? P.pKillJet : P.pKillPiston)) {
      drone.status = STATUS.SHOTDOWN; drone.cause = 'fighter'; drone.endT = t;
      emit('shot-down', drone, { base: f.name });
      return true;
    }
    emit('fire-missed', drone, { base: f.name });
    return false;
  }
  function noFire(f, drone, reasons, emit) {
    const key = reasons.join(',');
    if (key !== f.lastReasons) { f.lastReasons = key; emit('no-fire', drone, { reasons, base: f.name }); }
  }

  /** The movement of a fighter that has no drone: home to its base, or an oval at its holding point. */
  function idle(f, dt, t) {
    if (f.state === 'return') {
      const d = distKm(f.pos, f.base);
      if (d <= slowKmS * dt) { f.state = 'ground'; f.pos = f.base.slice(); f.heading = 0; f.oval = null; }
      else steer(f, f.base, dt, d > 25 ? fastKmS : slowKmS);
    } else if (f.hold) loiter(f, 'hold', f.hold, bearingDeg(f.base, f.hold) + 90, dt, t);
  }

  function release(f, drone, t) {
    if (drone) released.set(drone.id, t);
    f.droneId = null; f.lastKnown = null; f.lostT = null; f.outT = null; f.oval = null;
    f.state = f.hold ? 'transit' : 'return';
  }

  return {
    fighters,
    // a reconstruction may give one time for all its alerts (alertFromS), or one for each county (alertAtS)
    alertedCounties: () => (scripted && scripted.alertFromS != null && now < scripted.alertFromS ? []
      : [...alerts.keys()].filter((c) => !(scripted && scripted.alertAtS && now < scripted.alertAtS[c]))),
    /** Ids of the drones that a fighter is flying beside. */
    escorted: () => new Set(fighters.filter((f) => f.state === 'shadow' && f.droneId != null).map((f) => f.droneId)),
    /** emit(type, drone or null, extra). dronesById: Map of id -> drone. */
    update(t, dt, picture, dronesById, emit) {
      now = t;
      if (scripted) {
        for (const f of fighters) {
          if (!f.script) { if (f.state === 'transit') idle(f, dt, t); continue; }
          if (t < f.script.startS) continue;
          const km = (t - f.script.startS) * f.script.kmh / 3600;
          f.state = 'transit';
          if (km < f.script.lenKm) { const a = along(f.script.path, km); f.pos = a.point; f.heading = a.bearing; f.after = destination(a.point, a.bearing, 25); }
          else loiter(f, 'after', f.after, f.heading, dt, t);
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
          if (t >= f.readyT) {
            f.state = 'transit';
            f.heading = bearingDeg(f.pos, f.lastKnown || f.hold || f.pos);
            emit('airborne', null, { base: f.name });
          }
        } else if (f.state === 'transit') {
          if (drone && drone.status !== STATUS.FLYING) { release(f, null, t); idle(f, dt, t); continue; }
          const goal = f.lastKnown || f.hold;
          if (!goal) { f.state = 'return'; idle(f, dt, t); continue; }
          if (drone && tr && distKm(f.pos, drone.pos) < SEE_KM) {
            // the drone is in sight: from here on the fighter flies beside it
            f.state = 'shadow'; f.lastReasons = ''; f.outT = null; f.nextPassT = t;
            accompany(f, drone, dt, t);
          } else {
            const d = distKm(f.pos, goal);
            if (!f.lastKnown) idle(f, dt, t);
            else if (d > 30 && !nearRussia(goal, MARGIN)) { f.oval = null; steer(f, goal, dt, fastKmS); }
            else loiter(f, 'track', goal, bearingDeg(f.pos, goal), dt, t);
            if (f.droneId != null && !threatIds.has(f.droneId)) {
              // No track, or a track that no longer points at Estonia.
              if (f.lostT == null) f.lostT = t;
              if (t - f.lostT > SEARCH_END_S) {
                emit(drone && f.met.has(drone.id) ? 'escort-ended' : 'search-ended', drone && f.met.has(drone.id) ? drone : null, { base: f.name });
                release(f, drone, t);
              }
            }
          }
        } else if (f.state === 'shadow') {
          if (!drone || drone.status !== STATUS.FLYING) { release(f, null, t); idle(f, dt, t); continue; }
          const overRussia = world.inRussia(drone.pos);
          const gap = distKm(f.pos, drone.pos);
          if (drone.speedKmh >= P.fighterMinKmh && !nearRussia(drone.pos, MARGIN)) {
            // a fast drone: the fighter flies beside it at the drone's own speed
            f.oval = null;
            steer(f, destination(drone.pos, drone.heading + 90, 1), dt, gap < 5 ? drone.speedKmh / 3600 : fastKmS);
          } else accompany(f, drone, dt, t);
          // Before the first entry the fighter waits beside the drone over allied territory.
          if (drone.inEE) f.outT = null;
          else if ((drone.eeEntries > 0 || overRussia) && f.outT == null) f.outT = t;
          if (f.outT != null && t - f.outT >= ESCORT_END_S) {
            emit('escort-ended', drone, { base: f.name });
            release(f, drone, t);
            idle(f, dt, t);
            continue;
          }
          const near = distKm(f.pos, drone.pos);
          if (near < PASS_KM && !f.met.has(drone.id)) { f.met.add(drone.id); emit('intercept', drone, { base: f.name }); }
          if (drone.inEE && t >= f.nextPassT) {
            if (near < PASS_KM) { f.nextPassT = t + DECIDE_S; if (pass(f, drone, t, emit)) release(f, null, t); }
            // The drone flies so near the border that the fighter, which keeps its distance from Russia, cannot come close.
            else if (f.oval && f.oval.moved) { f.nextPassT = t + DECIDE_S; noFire(f, drone, ['piir'], emit); }
          }
        } else if (f.state === 'return') idle(f, dt, t);
      }
    }
  };
}
