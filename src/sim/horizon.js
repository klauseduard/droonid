// Radar line of sight over a curved Earth, with the standard 4/3 effective radius for refraction.
// The same model as the radar graph of the source page: smooth ground, standard atmosphere, and a radar
// that sees everything in its line of sight. It does not describe any real radar.

import { R_EARTH } from './geo.js';

export const K_REFRACTION = 4 / 3;
const RE_M = R_EARTH * 1000 * K_REFRACTION; // effective radius, m

/** How far the ground lies below the horizontal plane of the radar at distance dKm, in metres. */
export function dropM(dKm) {
  const d = dKm * 1000;
  return d * d / (2 * RE_M);
}

/** Distance to the radar horizon for an antenna at height hM above smooth ground, in km. */
export function horizonKm(hM) { return Math.sqrt(2 * RE_M * Math.max(0, hM)) / 1000; }

/**
 * Lowest altitude above ground at which a target at distance dKm is in line of sight.
 * obstacles: [{ dKm, hM }] are things on the way (a forest, a ridge), each with its height above ground.
 */
export function minVisibleAltM(dKm, antennaM, obstacles = []) {
  if (dKm <= 0) return 0;
  // In coordinates where the horizontal plane of the radar is z = 0, a point at distance x and height h has z = h - drop(x).
  // The ray from the antenna to the target must pass above the smooth ground and above every obstacle between them.
  let need = 0;
  const dh = horizonKm(antennaM);
  if (dKm > dh) need = dropM(dKm - dh);            // tangent ray over smooth ground
  for (const o of obstacles) {
    if (o.dKm <= 0 || o.dKm >= dKm) continue;
    const zo = o.hM - dropM(o.dKm);                 // top of the obstacle
    // the ray through the antenna (0, antennaM) and the obstacle top reaches distance dKm at this z:
    const z = antennaM + (zo - antennaM) * dKm / o.dKm;
    need = Math.max(need, z + dropM(dKm));
  }
  return Math.max(0, need);
}

/**
 * Line of sight between a radar and a target over arbitrary terrain.
 * heightAt(u) returns the height of ground plus cover in metres at fraction u of the way (0 radar, 1 target).
 */
export function hasLineOfSight(dKm, antennaM, targetAltM, heightAt, samples = 64) {
  const zt = targetAltM - dropM(dKm);
  for (let i = 1; i < samples; i++) {
    const u = i / samples;
    const ray = antennaM + (zt - antennaM) * u;
    const ground = heightAt(u) - dropM(dKm * u);
    if (ray < ground) return false;
  }
  return true;
}
