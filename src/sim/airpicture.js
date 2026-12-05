// The air picture: what the Estonian side knows about each drone.
//
// Invariant: a track is the last measurement plus a prediction. While the drone is seen, the track sits on it. While
// it is not seen, the track moves on at the last known course and speed, so it drifts away from a drone that turns.
// The model has no radar positions. A drone at or above lowAltM is seen whenever it is in the covered area; a lower
// one alternates between seen and hidden stretches of random length (rule 'radar'). A drone with a fighter beside it
// is always seen.

import { destination } from './geo.js';
import { STATUS } from './drone.js';

export function makeAirPicture(world, P, rng) {
  const tracks = new Map();   // drone id -> track
  const stretch = new Map();  // drone id -> { seen, until } for low flyers
  let lastT = null, serial = 0;

  function seenNow(d, t) {
    if (!world.inCoverage(d.pos, P.coverageKm)) { stretch.delete(d.id); return false; }
    if (d.alt >= P.lowAltM) return true;
    let s = stretch.get(d.id);
    if (!s || t >= s.until) {
      const seen = s ? !s.seen : rng.chance(P.seenMeanS / (P.seenMeanS + P.hiddenMeanS));
      s = { seen, until: t + rng.wait(seen ? P.seenMeanS : P.hiddenMeanS) };
      stretch.set(d.id, s);
    }
    return s.seen;
  }

  return {
    tracks: () => tracks.values(),
    get: (droneId) => tracks.get(droneId),
    /** Update all tracks at time t. emit(type, drone, extra). escorted: ids of drones that a fighter is flying beside. */
    scan(t, drones, emit, escorted) {
      const dt = lastT == null ? 0 : t - lastT;
      lastT = t;
      for (const d of drones) {
        let tr = tracks.get(d.id);
        if (d.status !== STATUS.FLYING) {
          if (tr) tracks.delete(d.id);
          continue;
        }
        if ((escorted && escorted.has(d.id)) || seenNow(d, t)) {
          if (!tr) {
            tr = { id: ++serial, droneId: d.id, firstT: t, firm: true };
            tracks.set(d.id, tr);
            emit('detected', d);
          }
          tr.firm = true; tr.lastSeenT = t;
          tr.pos = d.pos.slice(); tr.heading = d.heading; tr.speedKmh = d.speedKmh; tr.alt = d.alt;
        } else if (tr) {
          tr.firm = false;
          tr.pos = destination(tr.pos, tr.heading, tr.speedKmh / 3600 * dt);
          if (t - tr.lastSeenT > P.coastS) { tracks.delete(d.id); emit('track-lost', d, { at: tr.pos.slice() }); }
        }
      }
    }
  };
}
