// One drone as an agent.
//
// Invariant: a drone has a true position `pos` and a believed position `est`. It steers by `est` and moves by `pos`.
// With a satellite fix the two are equal. Jamming and spoofing separate them, and everything that goes wrong in the
// model follows from that separation: the drone flies a correct course from a wrong place.

import { along, angDiff, bearingDeg, destination, distKm, lineLengthKm, norm360, offsetKm } from './geo.js';

export const STATUS = { WAITING: 0, FLYING: 1, HIT: 2, DESTROYED: 3, CRASHED: 4, SHOTDOWN: 5, LEFT: 6 };
export const NAV = { GNSS: 0, INERTIAL: 1, SPOOFED: 2 };
export const MODE = { ROUTE: 0, WANDER: 1, DAMAGED: 2, SCRIPT: 3 };

/**
 * spec: { start, route: [[lon, lat], ...] ending at the target, launchT, altM, speedKmh, rangeKm, kind, jet,
 *         force: { spoof: [eastKm, northKm], noSpoof, biasDeg, reacquire: 'reseek' | 'wander', wanderHeading,
 *                  wanderMin, damageAtS, damageHeading, fallAfterMin, steady, immune },
 *         script: { path: [[lon, lat], ...], end: 'left' | 'crash' | 'stop' | 'shot', by: base name, startKey: note key } }
 * A scripted drone follows its path exactly; it is used for reconstructions, where the path is drawn from reports.
 */
export function makeDrone(id, spec) {
  const first = spec.script ? spec.script.path[1] : spec.route[0];
  return {
    id, kind: spec.kind || 'strike', origin: spec.origin || 'ua', jet: !!spec.jet, label: spec.label || null, targetId: spec.targetId || null, band: spec.band || null,
    pos: spec.start.slice(), est: spec.start.slice(), alt: spec.altM, speedKmh: spec.speedKmh,
    heading: bearingDeg(spec.start, first), hdgCmd: bearingDeg(spec.start, first),
    route: spec.route || [], wp: 0, target: spec.route ? spec.route[spec.route.length - 1] : null,
    nav: NAV.GNSS, biasDeg: 0, spoof: null, zoneId: null,
    mode: spec.script ? MODE.SCRIPT : MODE.ROUTE, hold: 0, wanderUntil: 0, fallAt: 0, sinkPerS: 0,
    rangeLeft: spec.rangeKm, flownKm: 0, launchT: spec.launchT || 0,
    status: STATUS.WAITING, cause: null, endT: null,
    force: spec.force || {}, script: spec.script || null, scriptLen: spec.script ? lineLengthKm(spec.script.path) : 0,
    configError: spec.configError || null,
    // bookkeeping that the simulation fills in
    inEE: false, eeEnterT: null, eeSeconds: 0, eeEntries: 0, outSteps: 0
  };
}

function finish(d, t, status, cause, env, type, extra) {
  d.status = status; d.cause = cause; d.endT = t;
  env.emit(type, d, extra);
}

function damage(d, t, env) {
  const { P, rng } = env, f = d.force;
  d.mode = MODE.DAMAGED;
  d.hold = norm360(f.damageHeading != null ? f.damageHeading : d.heading + rng.range(-110, 110));
  const minutes = f.fallAfterMin != null ? f.fallAfterMin : rng.range(P.damagedMinMin, P.damagedMaxMin);
  d.fallAt = t + minutes * 60;
  d.sinkPerS = d.alt / (minutes * 60);
  env.emit('damaged', d);
}

/** Advance one drone by dt seconds. env: { P, rng, jamZoneAt(p), adRateAt(p), inBounds(p), emit(type, drone, extra) }. */
export function stepDrone(d, t, dt, env) {
  const { P, rng } = env;
  if (d.status === STATUS.WAITING) {
    if (t < d.launchT) return;
    d.status = STATUS.FLYING;
    env.emit('launch', d, d.configError ? { configError: true } : d.script ? { scripted: true, key: d.script.startKey || null } : undefined);
  }
  if (d.status !== STATUS.FLYING) return;
  const stepKm = d.speedKmh / 3600 * dt;

  if (d.mode === MODE.SCRIPT) {
    d.flownKm += stepKm;
    const a = along(d.script.path, d.flownKm);
    d.pos = a.point; d.est = a.point.slice(); d.heading = d.hdgCmd = a.bearing;
    if (d.flownKm >= d.scriptLen) {
      if (d.script.end === 'crash') finish(d, t, STATUS.CRASHED, 'script', env, 'crash');
      else if (d.script.end === 'shot') finish(d, t, STATUS.SHOTDOWN, 'fighter', env, 'shot-down', { base: d.script.by || null });
      else if (d.script.end === 'stop') finish(d, t, STATUS.LEFT, 'script', env, 'script-end');   // the sources say no more
      else finish(d, t, STATUS.LEFT, 'script', env, 'left');
    }
    return;
  }

  // 1. What the navigation receives here.
  const zone = env.jamZoneAt(d.pos);
  if (zone && d.nav === NAV.GNSS) {
    const spoofed = d.force.spoof ? true : d.force.noSpoof ? false : (zone.spoof && rng.chance(P.pSpoof));
    d.zoneId = zone.id;
    if (spoofed) {
      if (d.force.spoof) d.spoof = d.force.spoof.slice();
      else { const a = rng.range(0, 2 * Math.PI), r = rng.range(P.spoofMinKm, P.spoofMaxKm); d.spoof = [r * Math.sin(a), r * Math.cos(a)]; }
      d.nav = NAV.SPOOFED;
      env.emit('spoof', d, { zone: zone.id, offsetKm: Math.round(Math.hypot(d.spoof[0], d.spoof[1])) });
    } else {
      d.nav = NAV.INERTIAL;
      d.biasDeg = d.force.biasDeg != null ? d.force.biasDeg : rng.normal() * P.driftSigmaDeg;
      env.emit('jam', d, { zone: zone.id });
    }
  } else if (!zone && d.nav !== NAV.GNSS) {
    // The signal is back: the drone learns where it is.
    const errKm = distKm(d.est, d.pos);
    d.nav = NAV.GNSS; d.est = d.pos.slice(); d.biasDeg = 0; d.spoof = null; d.zoneId = null;
    if (d.mode === MODE.ROUTE && errKm > P.reacquireErrKm) {
      const choice = d.force.reacquire || (rng.chance(P.pReseek) ? 'reseek' : 'wander');
      if (choice === 'reseek') {
        d.wp = d.route.length - 1;
        env.emit('reseek', d, { errKm: Math.round(errKm) });
      } else {
        d.mode = MODE.WANDER;
        d.hold = norm360(d.force.wanderHeading != null ? d.force.wanderHeading : rng.range(0, 360));
        d.wanderUntil = t + 60 * (d.force.wanderMin != null ? d.force.wanderMin : rng.range(P.wanderMinMin, P.wanderMaxMin));
        env.emit('wander', d, { errKm: Math.round(errKm) });
      }
    }
  }

  // 2. Guidance: the heading that the drone wants, judged from where it believes it is.
  let want;
  if (d.mode === MODE.ROUTE) {
    let wpt = d.route[d.wp];
    while (distKm(d.est, wpt) < P.captureKm) {
      if (d.wp >= d.route.length - 1) {
        // The drone believes it has arrived, and dives onto the place where it believes the target is.
        // The impact misses the target by exactly the navigation error.
        d.pos = destination(d.pos, bearingDeg(d.est, d.target), distKm(d.est, d.target));
        d.est = d.target.slice();
        const missKm = distKm(d.pos, d.target);
        if (missKm <= P.hitKm) finish(d, t, STATUS.HIT, 'target', env, 'hit-target');
        else finish(d, t, STATUS.CRASHED, 'miss', env, 'crash', { missKm: Math.round(missKm) });
        return;
      }
      wpt = d.route[++d.wp];
    }
    want = bearingDeg(d.est, wpt);
  } else if (d.mode === MODE.WANDER) {
    if (t >= d.wanderUntil) {
      d.mode = MODE.ROUTE; d.wp = d.route.length - 1;
      env.emit('reseek', d, { afterWander: true });
      want = bearingDeg(d.est, d.target);
    } else want = d.hold;
  } else { // damaged
    if (!d.force.steady) d.hold = norm360(d.hold + rng.normal());
    want = d.hold;
    d.alt = Math.max(0, d.alt - d.sinkPerS * dt);
    if (t >= d.fallAt || d.alt <= 0) { d.alt = 0; finish(d, t, STATUS.CRASHED, 'damage', env, 'crash'); return; }
  }

  // 3. Turn towards it, limited by the turn rate. An inertial sensor adds its heading error to the true heading.
  const maxTurn = P.turnRateDegS * dt;
  d.hdgCmd = norm360(d.hdgCmd + Math.max(-maxTurn, Math.min(maxTurn, angDiff(d.hdgCmd, want))));
  d.heading = norm360(d.hdgCmd + (d.nav === NAV.INERTIAL ? d.biasDeg : 0));

  // 4. Move. The estimate moves the way the drone believes it moves.
  d.pos = destination(d.pos, d.heading, stepKm);
  if (d.nav === NAV.GNSS) d.est = d.pos.slice();
  else if (d.nav === NAV.INERTIAL) d.est = destination(d.est, d.hdgCmd, stepKm);
  else d.est = offsetKm(d.pos, d.spoof[0], d.spoof[1]);
  d.flownKm += stepKm; d.rangeLeft -= stepKm;
  if (d.rangeLeft <= 0) { finish(d, t, STATUS.CRASHED, 'fuel', env, 'crash'); return; }

  // 5. Russian air defence.
  if (d.mode !== MODE.DAMAGED) {
    if (d.force.damageAtS != null && t >= d.force.damageAtS) damage(d, t, env);
    else if (!d.force.immune) {
      const rate = env.adRateAt(d.pos);
      if (rate > 0 && rng.chance(1 - Math.exp(-rate * dt / 60))) {
        if (rng.chance(P.pDestroyed)) { finish(d, t, STATUS.DESTROYED, 'ru-ad', env, 'destroyed'); return; }
        damage(d, t, env);
      }
    }
  }

  // 6. Out of the scene.
  if (!env.inBounds(d.pos)) finish(d, t, STATUS.LEFT, 'bounds', env, 'left');
}
