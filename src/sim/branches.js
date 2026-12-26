// The branches of «Lennu kulg» as scenarios: the example flights of the map, with what the reader can set.

import { offsetKm } from './geo.js';
import { buildScenario } from './scenarios.js';

/** The wrong waypoint may lie this far from its right place. */
export const MAX_KM = 60;
/** The right place of that waypoint, near the target. */
export const RIGHT = buildScenario('plaan').drones[0].route[2];
/** What the reader finds at first; SMALL: a heading error that the drone does not notice, in degrees. */
export const FIRST = { off: [-32, -4], deg: Math.abs(buildScenario('segamine').drones[0].force.biasDeg) };
export const SMALL = 4;

/** The scenario behind a step. set: { off: [km east, km north] of the wrong waypoint, deg: the heading error }. */
export function flightSpec(step, set = FIRST) {
  if (step === 'vale') {
    const s = buildScenario('plaan'), d = s.drones[0];
    d.route = d.route.map((c) => c.slice()); d.route[2] = offsetKm(RIGHT, ...set.off); d.configError = { waypoint: 2 };
    return s;
  }
  if (step === 'volts') return buildScenario('voltsimine');
  if (step === 'tabamus') return buildScenario('tabamus');
  if (!['segamine', 'triiv', 'tagasi', 'vaike'].includes(step)) return buildScenario('plaan');
  const s = buildScenario('segamine'), f = s.drones[0].force;
  f.biasDeg = -set.deg;
  // the example «Segamine» stops over Estonia; a drone that finds its target again flies to the end
  if (step === 'tagasi' || step === 'vaike') { f.reacquire = 'reseek'; delete s.durationS; }
  return s;
}
