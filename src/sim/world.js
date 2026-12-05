// The static world of the model: where Estonia's airspace is, where Russia is, towns, bases, targets.
// makeWorld(geo) takes the object that tools/build-data.mjs writes to data/geo.json.

import { distKm, distToLinesKm, polygonTester } from './geo.js';

/** Targets on the Gulf of Finland, as the source page places them. */
export const TARGETS = {
  ustluga:   { name: 'Ust-Luga',  p: [28.39, 59.68] },
  primorsk:  { name: 'Primorsk',  p: [28.61, 60.37] },
  peterburi: { name: 'Peterburi', p: [30.31, 59.94] }
};

/** The point of Ukrainian territory nearest to Ust-Luga. The source page measures 857 km from here and writes "about 860 km". */
export const NEAREST_UA = [32.43, 52.31];

/**
 * Approach directions from the Defence Forces scheme «Drooniintsidendid 2026», as the source page transferred them.
 * They show a general direction. Exact routes are not published.
 */
export const BANDS = {
  west: [[29.1, 51.62], [29.1, 52.8], [29.15, 54.0], [29.17, 55.5], [29.1, 56.5], [29.0, 57.4], [28.88, 58.1], [28.8, 58.55], [28.6, 59.4]],
  east: [[34.15, 51.99], [34.1, 52.4], [34.02, 53.5], [33.95, 54.5], [33.6, 55.5], [33.15, 56.5], [32.65, 57.4], [31.95, 58.3], [31.2, 58.95], [30.15, 59.7]]
};

/** Conditional launch areas just inside Ukraine, south of the two bands. Their position is an assumption. */
export const LAUNCH = { west: [29.3, 51.3], east: [34.0, 51.85] };

/**
 * Russian air defence and jamming. The first three are the dashed rings of the Defence Forces scheme (conditional
 * positions, 70 km radius as drawn on the source page). The zones at the two ports are an assumption of this model.
 * Valdai is background from public reports: RFE/RL counted about 50 air defence towers within 50 km of the
 * presidential residence there (Meduza, 26.10.2026). It lies beside the eastern approach and is drawn small, because
 * it protects a residence and says little about the routes.
 * adPerMin is the chance per minute that a drone inside is hit; see the rule 'kineetiline'. Every rate is an
 * assumption. They are set so that Russian air defence stops about two thirds of a wave: the minister gives
 * "up to 80 per cent" as the upper bound for petrol-engine drones, so the average of the model stays below it.
 */
export const ZONES = [
  // This ring lies in Belarus on the scheme. No source says that drones are shot down there, so it only jams.
  { id: 'z-polotsk', c: [29.1, 55.2], rKm: 70, jam: true, spoof: true, adPerMin: 0, basis: 'skeem' },
  { id: 'z-smolensk', c: [33.7, 55.5], rKm: 70, jam: true, spoof: true, adPerMin: 0.006, basis: 'skeem' },
  { id: 'z-peterburi', c: [30.3, 59.5], rKm: 70, jam: true, spoof: true, adPerMin: 0.01, basis: 'skeem' },
  { id: 'z-ustluga', c: [28.39, 59.68], rKm: 35, jam: true, spoof: true, adPerMin: 0.075, basis: 'oletus' },
  { id: 'z-primorsk', c: [28.61, 60.37], rKm: 35, jam: true, spoof: true, adPerMin: 0.075, basis: 'oletus' },
  // The report supports air defence towers here, not jamming; the hit rate is an assumption like all the others.
  { id: 'z-valdai', c: [33.3, 57.98], rKm: 50, jam: false, spoof: false, adPerMin: 0.03, basis: 'taust', name: 'Valdai' }
];

/** Baltic Air Policing bases. */
export const BASES = {
  amari:    { name: 'Ämari',    p: [24.21, 59.26] },
  siauliai: { name: 'Šiauliai', p: [23.395, 55.894] }
};

/**
 * Towns for the rule 'asustus' and for labels: [name, lon, lat, size]. size 2: more than about 10 000 inhabitants,
 * size 1: smaller towns. Positions are town centres rounded to 0.01°. The list is incomplete on purpose; the rule
 * that uses it is a simplification.
 */
export const TOWNS = [
  ['Tallinn', 24.75, 59.44, 3], ['Tartu', 26.72, 58.38, 3], ['Narva', 28.19, 59.38, 2], ['Pärnu', 24.50, 58.39, 2],
  ['Kohtla-Järve', 27.27, 59.40, 2], ['Viljandi', 25.59, 58.36, 2], ['Rakvere', 26.36, 59.35, 2], ['Kuressaare', 22.49, 58.25, 2],
  ['Sillamäe', 27.76, 59.40, 2], ['Valga', 26.05, 57.78, 2], ['Võru', 27.00, 57.84, 2], ['Jõhvi', 27.42, 59.36, 2],
  ['Haapsalu', 23.54, 58.94, 2], ['Maardu', 25.02, 59.48, 2], ['Keila', 24.41, 59.30, 2],
  ['Paide', 25.56, 58.89, 1], ['Rapla', 24.80, 59.01, 1], ['Põlva', 27.06, 58.06, 1], ['Jõgeva', 26.39, 58.75, 1],
  ['Kärdla', 22.75, 59.00, 1], ['Põltsamaa', 25.97, 58.65, 1], ['Tapa', 25.96, 59.26, 1], ['Türi', 25.43, 58.81, 1],
  ['Elva', 26.42, 58.22, 1], ['Kiviõli', 26.97, 59.35, 1], ['Narva-Jõesuu', 28.04, 59.46, 1], ['Otepää', 26.50, 58.06, 1],
  ['Mustvee', 26.94, 58.85, 1], ['Räpina', 27.46, 58.10, 1], ['Tõrva', 25.93, 58.00, 1], ['Kunda', 26.53, 59.50, 1]
].map(([name, lon, lat, size]) => ({ name, p: [lon, lat], size }));

const EE_BOX = [21.3, 57.45, 28.25, 60.0];
const inBox = (p, b) => p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3];

export function makeWorld(geo) {
  const country = (a2) => geo.detail.countries.features.find((f) => f.properties.a2 === a2).geometry;
  // Estonia comes from OpenStreetMap: the boundary ring includes the territorial sea and the Estonian part of Lake
  // Peipus; eeLand is that area cut by the coastline. Russia and Latvia come from Natural Earth, whose border is up
  // to 1 km off, so a point inside Estonia's boundary is never Russia or Latvia.
  const inBoundary = polygonTester({ type: 'Polygon', coordinates: [geo.airspace.ring] });
  const inLandEE = polygonTester(geo.detail.eeLand);
  const inRU = polygonTester(country('RU'));
  const inLV = polygonTester(country('LV'));
  const lakes = geo.detail.lakes.features.map((f) => polygonTester(f.geometry));
  const inLake = (p) => lakes.some((t) => t(p));
  const counties = geo.detail.counties.features.map((f) => ({ name: f.properties.name, test: polygonTester(f.geometry) }));
  const edges = [...geo.detail.borderRU, ...geo.detail.borderLV, ...geo.airspace.limit];
  const coverBox = (km) => { const dy = km / 111, dx = km / 55; return [EE_BOX[0] - dx, EE_BOX[1] - dy, EE_BOX[2] + dx, EE_BOX[3] + dy]; };

  const world = {
    detailBox: geo.detailBox,
    /** Estonia's airspace: land, the Estonian part of Lake Peipus and the territorial sea. */
    inAirspace(p) { return inBox(p, EE_BOX) && inBoundary(p); },
    /** Over Estonian land where people live: inside the land polygon and not over a lake. */
    overLand(p) { return inBox(p, EE_BOX) && inLandEE(p) && !inLake(p); },
    /** Valid inside the detail box only, which is enough for points near Estonia. */
    /**
     * Russian territory near Estonia: land and the Russian part of Lake Peipus from Natural Earth, plus the Russian
     * waters of Narva Bay, taken here as the sea east of 27.3° E between 59.3° and 60° N outside Estonia's boundary.
     * Valid near Estonia only.
     */
    inRussia(p) {
      if (world.inAirspace(p)) return false;
      return inRU(p) || (p[0] > 27.3 && p[0] < 29.5 && p[1] > 59.3 && p[1] < 60.0);
    },
    inLatvia(p) { return inLV(p) && !world.inAirspace(p); },
    inLake,
    countyAt(p) { for (const c of counties) if (c.test(p)) return c.name; return null; },
    distToRussiaKm(p) { return distToLinesKm(p, geo.detail.borderRU); },
    /** Distance to the edge of Estonia's airspace: the land borders and the seaward limit. */
    distToEdgeKm(p) { return distToLinesKm(p, edges); },
    /** Inside the area that the air picture covers: the airspace and a strip of the given width around it. */
    inCoverage(p, km) { return inBox(p, coverBox(km)) && (world.inAirspace(p) || world.distToEdgeKm(p) <= km); },
    /** The nearest listed town within km, or null. */
    townWithin(p, km) {
      let best = null, bd = km;
      for (const t of TOWNS) { const d = distKm(p, t.p); if (d <= bd) { bd = d; best = t; } }
      return best;
    }
  };
  return world;
}
