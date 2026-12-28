// The map: static geography, the scheme of the Defence Forces, incidents, and one frame of a recorded run.
// MapLibre draws everything except text. Text labels are DOM elements, because map text would need glyph files
// from a server, and this page loads nothing but itself.

import { palette } from './theme.js';
import { SECTORS, ringText } from '../content/front.js';
import { makeIcons, hatch, imageData, nameImage, sectorImage, ICON_PIXEL_RATIO } from './icons.js';
import { BANDS, NEAREST_UA, TARGETS, TOWNS, ZONES } from '../sim/world.js';
import { ATTACKS } from '../content/ruattacks.js';
import { UA_STRIKES } from '../content/uastrikes.js';
import { AIRWAR, CRIMEA, FRONT, OCCUPIED } from '../content/airwar.js';
import { along, angDiff, bearingDeg, densify, destination, distKm, interpolate, lineLengthKm } from '../sim/geo.js';
import { FRAME_STRIDE, MODE, NAV, STATUS } from '../sim/sim.js';
import { INCIDENTS } from '../content/incidents.js';
import { ABROAD } from '../content/abroad.js';
import { PLACES, ZONE_INFO } from '../content/places.js';
import { UA_AREAS } from '../content/ukraine.js';
import { GULF_GROUPS, GULF_PLACES } from '../content/gulf.js';
import { SOURCES, sourceShort } from '../content/sources.js';
import { linkTerms } from './glossary.js';
import { LANDING } from '../content/text.js';
import portrait from '../content/img/putin.jpg';
import { NOV11_PATH } from '../sim/scenarios.js';

const maplibregl = globalThis.maplibregl;
const SECTOR_Z = 4.7;   // from here on the rings of the front sectors carry their numbers
const LIMIT_Z = 4.5;    // the edge of Estonia's airspace shows from here, so that a phone's first view has it
const DETAIL_Z = 5.3;   // from this zoom on the 1:10m data replaces the 1:50m data

/** Cameras are given as the area that must be visible, [west, south, east, north], and a pitch. */
export const CAMERAS = {
  euroopa: { box: [-9, 39.6, 39.2, 64.2], pitch: 0 },
  laanemeri: { box: [19.5, 53.2, 31, 61.6], pitch: 0 },
  mustmeri: { box: [22.5, 40.2, 38, 49], pitch: 0 },
  laht: { box: [23.3, 58.6, 32.6, 61.7], pitch: 0 },
  // straight from above, so that distances compare and the scale line holds; the reader can still tilt the map (25.12.2026)
  regioon: { box: [19.5, 50.2, 38, 61.6], pitch: 0 },
  // Ukraine and Russia to the Urals; the reader can pan east to western Siberia, where the farthest arrow ends
  ukraina: { box: [22.0, 43.6, 60.0, 59.5], pitch: 0 },
  eesti: { box: [21.5, 57.35, 29.3, 59.95], pitch: 0 }
};
const PADDING = { top: 34, bottom: 20, left: 24, right: 24 };
/**
 * How far the reader can move. The centre of the view stays inside a box, and the widest view is one named camera
 * plus a small margin: outside these limits the map shows only countries that the model says nothing about, and,
 * farther out, the cut edge of its data. MapLibre's own maxBounds does not work on the globe projection, so the
 * centre is clamped in transformCameraUpdate. The Euroopa view needs more room than the others.
 */
const EXTENTS = {
  regioon: { centre: [17, 49, 41, 62.5], widest: 'regioon' },
  euroopa: { centre: [-4, 40.5, 40, 64], widest: 'euroopa' },
  ukraina: { centre: [20, 42.5, 76, 61], widest: 'ukraina' }
};
const ZOOM_OUT_MARGIN = 0.35;
/**
 * Zoom limits are kept as a ground scale, not as a zoom number. At a fixed zoom a Mercator-style map magnifies more
 * the farther north its centre lies, and the globe projection of MapLibre applies its own minZoom differently on
 * different code paths. scaleOf() turns a zoom at a latitude into the zoom that shows the same kilometres per pixel
 * at the equator; the limits compare that value.
 */
const scaleOf = (zoom, lat) => zoom - Math.log2(Math.cos(lat * Math.PI / 180));
const MAX_SCALE = scaleOf(9, 58.5);   // closer than zoom 9 over Estonia, Natural Earth's generalised coastline stops being a map

const fc = (features) => ({ type: 'FeatureCollection', features });
const feat = (geometry, properties = {}) => ({ type: 'Feature', geometry, properties });
const point = (p, properties) => feat({ type: 'Point', coordinates: p }, properties);
const line = (coords, properties) => feat({ type: 'LineString', coordinates: coords }, properties);
const EMPTY = fc([]);

function circle(c, rKm, n = 72) {
  const ring = [];
  for (let i = 0; i <= n; i++) ring.push(destination(c, i * 360 / n, rKm));
  return ring;
}

/** A band as a ribbon with an arrow head. The last point of the band is the tip of the arrow; headX is the head's
 *  half-width as a multiple of the ribbon's. */
function ribbon(band, halfKm, headX = 2.1) {
  const body = band.slice(0, -1), tip = band[band.length - 1], left = [], right = [];
  body.forEach((p, i) => {
    const brg = bearingDeg(body[Math.max(0, i - 1)], i < body.length - 1 ? body[i + 1] : tip);
    left.push(destination(p, brg - 90, halfKm)); right.push(destination(p, brg + 90, halfKm));
  });
  const last = body[body.length - 1], brg = bearingDeg(last, tip);
  const ring = [...left, destination(last, brg - 90, halfKm * headX), tip, destination(last, brg + 90, halfKm * headX), ...right.reverse()];
  ring.push(ring[0]);
  return ring;
}

/** A smooth curve through the points (Catmull–Rom), n samples per segment, in the same style as the bands. */
function smooth(points, n = 12) {
  if (points.length < 3) return points;
  const P = [points[0], ...points, points[points.length - 1]], out = [];
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

/** An attack arrow: a smooth body and a head of about three half-widths, so that wide and narrow arrows keep the same
 *  proportions; a thin missile arrow gets a relatively wider head, so that it still reads as an arrow. */
function attackRibbon(a) {
  const line = smooth(a.path), len = lineLengthKm(line);
  const missile = a.kind === 'rakett', head = Math.min(len * 0.3, missile ? 32 : a.halfKm * 3.4 + 20);
  const cut = along(line, len - head);
  return ribbon([...line.slice(0, cut.index + 1), cut.point, line[line.length - 1]], a.halfKm, missile ? 3.4 : 2.1);
}

function staticData(geo) {
  const measure = densify(NEAREST_UA, TARGETS.ustluga.p, 20);
  const total = distKm(NEAREST_UA, TARGETS.ustluga.p), ticks = [];
  for (let d = 200; d < total; d += 200) ticks.push(point(interpolate(NEAREST_UA, TARGETS.ustluga.p, d / total), { icon: 'tick' }));
  const b = geo.detailBox;
  // the marks of the Gulf of Finland view carry gulf: true and are hidden elsewhere
  // places of the Ukraine view carry uav: true and are shown only there
  const places = [...PLACES.map((pl) => point(pl.p, { icon: pl.icon, id: pl.id, gulf: false, uav: pl.view === 'ukraina' })), ...GULF_PLACES.map((pl) => point(pl.p, { icon: pl.icon, id: pl.id, gulf: true, uav: false }))];
  return {
    'world-countries': geo.world.countries,
    'world-lines': fc([feat({ type: 'MultiLineString', coordinates: geo.world.lines })]),
    'region-countries': geo.region.countries,
    'region-lakes': geo.region.lakes,
    'region-lines': fc([feat({ type: 'MultiLineString', coordinates: geo.region.lines })]),
    'detail-sea': fc([feat({ type: 'Polygon', coordinates: [[[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]], [b[0], b[1]]]] })]),
    'detail-countries': geo.detail.countries,
    'detail-lakes': geo.detail.lakes,
    'detail-lines': fc([feat({ type: 'MultiLineString', coordinates: geo.detail.lines })]),
    'ee-land': fc([feat(geo.detail.eeLand)]),
    'counties': geo.detail.counties,
    'border-ru': fc([feat({ type: 'MultiLineString', coordinates: geo.detail.borderRU })]),
    'border-lv': fc([feat({ type: 'MultiLineString', coordinates: geo.detail.borderLV })]),
    'limit': fc([feat({ type: 'MultiLineString', coordinates: geo.airspace.limit })]),
    'bands': fc(Object.values(BANDS).map((band) => feat({ type: 'Polygon', coordinates: [ribbon(band, 24)] }))),
    'measure': fc([line(measure)]),
    'ticks': fc(ticks),
    'nov11': fc([line(NOV11_PATH.slice(0, -1))]),
    'places': fc(places),
    'ua-areas': fc([geo.region.ukraine.claimed, geo.region.ukraine.occupied, geo.region.ukraine.crimea]),
    // Russia's attack directions on Ukraine: ribbons as wide as the Ukrainian approach directions at most, and their
    // centre lines, which a tap is tested against so that a thin missile arrow can be hit on a phone
    'ru-attacks': fc(ATTACKS.map((a) => feat({ type: 'Polygon', coordinates: [attackRibbon(a)] }, { id: a.id, kind: a.kind }))),
    'ru-attacks-hit': fc(ATTACKS.map((a) => line(smooth(a.path), { id: a.id }))),
    // where Ukraine's drones reach in Russia, drawn by the same rule
    'ua-strikes': fc(UA_STRIKES.map((a) => feat({ type: 'Polygon', coordinates: [attackRibbon(a)] }, { id: a.id }))),
    'ua-strikes-hit': fc(UA_STRIKES.map((a) => line(smooth(a.path), { id: a.id }))),
    // the air war on the map «Ukraina ja Venemaa»: one mark per region of the defending country (src/content/airwar.js)
    'front': fc([...AIRWAR.filter((r) => FRONT.includes(r.iso)).map((r) => point(r.p, { icon: 'front-' + r.cls })), ...OCCUPIED.map((o) => point(o.p, { icon: 'front-occ' }))]),
    'sectors': fc(SECTORS.map((x, i) => point(x.p, { id: x.id, small: 'sector-s:' + x.id, icon: 'sector-n:' + x.id, order: i }))),
    'country-names': fc(labelList().filter((l) => l.cls.startsWith('country') && l.z0 === 0).map((l) => point(l.p, { icon: 'name:' + l.text }))),
    'airwar': fc([...AIRWAR, CRIMEA].map((r) => point(r.p, { iso: r.iso, side: r.side, cls: r.cls })))
  };
}

function buildStyle(c, data) {
  const sources = {};
  for (const [id, d] of Object.entries(data)) sources[id] = { type: 'geojson', data: d, tolerance: 0.2 };
  const landBy = ['match', ['get', 'a2'], 'RU', c.landRU, 'UA', c.landUA, c.land];
  const sym = (id, source, extra = {}, layout = {}) => Object.assign({
    id, type: 'symbol', source,
    layout: Object.assign({ 'icon-image': ['get', 'icon'], 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'icon-size': 1 }, layout)
  }, extra);
  // symbols shrink at the scale of the whole region, where forty drones share a few hundred pixels
  const byZoom = (small, full) => ['interpolate', ['linear'], ['zoom'], 4.2, small, 6.6, full];
  const rotated = { 'icon-rotate': ['get', 'hdg'], 'icon-rotation-alignment': 'map', 'icon-pitch-alignment': 'map', 'icon-size': byZoom(0.5, 1) };
  return {
    version: 8,
    projection: { type: 'globe' },
    sources,
    layers: [
      { id: 'water', type: 'background', paint: { 'background-color': c.water } },
      { id: 'world-land', type: 'fill', source: 'world-countries', paint: { 'fill-color': ['match', ['get', 'a2'], 'RU', c.landRU, c.land], 'fill-antialias': false } },
      { id: 'world-lines', type: 'line', source: 'world-lines', paint: { 'line-color': c.border, 'line-width': 0.6 } },
      { id: 'region-land', type: 'fill', source: 'region-countries', paint: { 'fill-color': ['match', ['get', 'a2'], 'EE', c.landEE, 'RU', c.landRU, 'UA', c.landUA, c.land], 'fill-antialias': false } },
      // these two stay at every zoom: the detailed data covers only the Baltic area, where it is drawn over them
      { id: 'region-lakes', type: 'fill', source: 'region-lakes', paint: { 'fill-color': c.water } },
      { id: 'region-lines', type: 'line', source: 'region-lines', paint: { 'line-color': c.border, 'line-width': 0.8 } },
      // the Ukraine view: the occupied area filled (VIINA, by populated places), Crimea and the four claimed oblasts as
      // outlines, the oblasts also hatched (their borders, not the front). A territorial status, so a neutral grey of low
      // strength; amber stays for Russia's military activity, such as the attack arrows drawn over it.
      { id: 'ua-areas-fill', type: 'fill', source: 'ua-areas', layout: { visibility: 'none' }, paint: { 'fill-color': c.ink, 'fill-opacity': ['match', ['get', 'id'], 'okup', 0.2, 0.01] } },
      { id: 'ua-areas-hatch', type: 'fill', source: 'ua-areas', layout: { visibility: 'none' }, filter: ['==', ['get', 'id'], 'annekt'], paint: { 'fill-pattern': 'hatch-grey' } },
      { id: 'ua-areas-line', type: 'line', source: 'ua-areas', layout: { visibility: 'none' }, filter: ['!=', ['get', 'id'], 'okup'], paint: { 'line-color': c.muted, 'line-width': 1.3, 'line-dasharray': [3, 2] } },
      { id: 'ua-occupied-line', type: 'line', source: 'ua-areas', layout: { visibility: 'none' }, filter: ['==', ['get', 'id'], 'okup'], paint: { 'line-color': c.ink, 'line-width': 1.2, 'line-opacity': 0.75 } },
      { id: 'detail-sea', type: 'fill', source: 'detail-sea', minzoom: DETAIL_Z, paint: { 'fill-color': c.water, 'fill-antialias': false } },
      { id: 'detail-land', type: 'fill', source: 'detail-countries', minzoom: DETAIL_Z, paint: { 'fill-color': landBy, 'fill-antialias': false } },
      { id: 'ee-land', type: 'fill', source: 'ee-land', minzoom: DETAIL_Z, paint: { 'fill-color': c.landEE, 'fill-antialias': false } },
      { id: 'detail-lakes', type: 'fill', source: 'detail-lakes', minzoom: DETAIL_Z, paint: { 'fill-color': c.water } },
      { id: 'county-alert', type: 'fill', source: 'counties', filter: ['in', ['get', 'name'], ['literal', []]], paint: { 'fill-color': c.alertFill, 'fill-opacity': 0.75 } },
      { id: 'county-alert-hatch', type: 'fill', source: 'counties', filter: ['in', ['get', 'name'], ['literal', []]], paint: { 'fill-pattern': 'hatch-alert' } },
      { id: 'county-lines', type: 'line', source: 'counties', minzoom: 6.2, paint: { 'line-color': c.faint, 'line-width': 0.7 } },
      { id: 'detail-lines', type: 'line', source: 'detail-lines', minzoom: DETAIL_Z, paint: { 'line-color': c.border, 'line-width': 0.9 } },
      { id: 'border-lv', type: 'line', source: 'border-lv', minzoom: DETAIL_Z, paint: { 'line-color': c.border, 'line-width': 1.1 } },
      { id: 'limit', type: 'line', source: 'limit', minzoom: LIMIT_Z, paint: { 'line-color': c.teal, 'line-width': 1.2, 'line-dasharray': [4, 3] } },
      { id: 'border-ru', type: 'line', source: 'border-ru', minzoom: LIMIT_Z, paint: { 'line-color': c.ink, 'line-width': 1.6, 'line-dasharray': [3, 2] } },
      { id: 'bands', type: 'fill', source: 'bands', paint: { 'fill-color': c.violet, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 5, 0.17, 6.4, 0.07] } },
      // as the bands: no outline. They show only on the two widest maps, so they need no fading by zoom, and they are a
      // little stronger than the bands, so that they still read over the amber occupied area
      { id: 'ru-attacks-fill', type: 'fill', source: 'ru-attacks', layout: { visibility: 'none' }, paint: { 'fill-color': c.amber, 'fill-opacity': ['match', ['get', 'kind'], 'rakett', 0.6, 0.38] } },
      { id: 'ru-attacks-hit', type: 'line', source: 'ru-attacks-hit', layout: { visibility: 'none' }, paint: { 'line-color': c.amber, 'line-width': 18, 'line-opacity': 0.001 } },
      { id: 'ua-strikes-fill', type: 'fill', source: 'ua-strikes', layout: { visibility: 'none' }, paint: { 'fill-color': c.violet, 'fill-opacity': 0.38 } },
      { id: 'ua-strikes-hit', type: 'line', source: 'ua-strikes-hit', layout: { visibility: 'none' }, paint: { 'line-color': c.violet, 'line-width': 18, 'line-opacity': 0.001 } },
      // the countries' names on the two widest maps, under the marks
      sym('country-names', 'country-names', { maxzoom: 7.5 }, { visibility: 'none' }),
      // a mark's colour is the attacker (amber: Russia's weapons over Ukraine; violet: Ukraine's drones over Russia), its
      // area the class of days; a region never named is an empty ring. Smaller marks are drawn on top.
      { id: 'airwar', type: 'circle', source: 'airwar', layout: { visibility: 'none', 'circle-sort-key': ['-', 3, ['get', 'cls']] },
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'],
            3, ['match', ['get', 'cls'], 3, 9, 2, 7, 1, 5, 0, 3.2, 2.4],
            6, ['match', ['get', 'cls'], 3, 18, 2, 14, 1, 10, 0, 6.4, 4.8]],
          'circle-color': ['match', ['get', 'side'], 'ua', c.amber, c.violet],
          'circle-opacity': ['match', ['get', 'cls'], -1, 0, 0.82],
          'circle-stroke-color': ['match', ['get', 'cls'], -1, c.muted, c.paper],
          'circle-stroke-width': ['match', ['get', 'cls'], -1, 1.2, 1]
        } },
      // the dashed rings grow with the marks: their size at zoom 3, 4 and 6 follows «circle-radius» above
      sym('front', 'front', {}, { visibility: 'none', 'icon-size': ['interpolate', ['linear'], ['zoom'], 3, 0.76, 4, 1, 6, 1.5] }),
      // the fighting by front sector: small rings on the widest view, where the front is narrow, and numbers from SECTOR_Z
      sym('sectors-small', 'sectors', { maxzoom: SECTOR_Z }, { visibility: 'none', 'icon-image': ['get', 'small'], 'symbol-sort-key': ['get', 'order'] }),
      sym('sectors', 'sectors', { minzoom: SECTOR_Z }, { visibility: 'none', 'symbol-sort-key': ['get', 'order'] }),
      { id: 'zones-fill', type: 'fill', source: 'zones', paint: { 'fill-color': c.amber, 'fill-opacity': ['match', ['get', 'basis'], 'taust', 0.04, 0.09] } },
      { id: 'zones-line', type: 'line', source: 'zones', paint: { 'line-color': c.amber, 'line-width': ['match', ['get', 'basis'], 'taust', 0.9, 1.4], 'line-dasharray': [4, 3] } },
      { id: 'measure', type: 'line', source: 'measure', maxzoom: 6.4, paint: { 'line-color': c.violet, 'line-width': 1.6 } },
      sym('ticks', 'ticks', { maxzoom: 6.4 }),
      { id: 'nov11', type: 'line', source: 'nov11', paint: { 'line-color': c.muted, 'line-width': 1.6, 'line-dasharray': [3, 3] } },
      { id: 'plan', type: 'line', source: 'plan', paint: { 'line-color': ['case', ['boolean', ['get', 'ru'], false], c.amber, c.violet], 'line-width': 1.2, 'line-dasharray': [0.6, 3], 'line-opacity': 0.9 }, layout: { 'line-cap': 'round' } },
      { id: 'trails', type: 'line', source: 'trails', paint: { 'line-color': ['case', ['boolean', ['get', 'ru'], false], c.amber, c.violet], 'line-width': ['case', ['get', 'ee'], 2.2, 1.1], 'line-opacity': ['case', ['get', 'ee'], 0.95, 0.5] }, layout: { 'line-join': 'round' } },
      { id: 'links', type: 'line', source: 'links', paint: { 'line-color': c.violet, 'line-width': 1.1, 'line-dasharray': [1.5, 2.5] } },
      { id: 'tracklinks', type: 'line', source: 'tracklinks', paint: { 'line-color': c.teal, 'line-width': 1.1, 'line-dasharray': [1.5, 2.5] } },
      sym('marks', 'marks', {}, { 'icon-size': byZoom(0.5, 0.85) }),
      sym('places', 'places', { filter: placeFilter(false, false) }),
      sym('abroad', 'abroad', {}, { 'symbol-sort-key': ['get', 'order'], 'icon-size': ['interpolate', ['linear'], ['zoom'], 3.6, 0.8, 6, 1.15] }),
      sym('incidents', 'incidents', {}, { 'symbol-sort-key': ['get', 'order'] }),
      sym('ghosts', 'ghosts', {}, rotated),
      sym('tracks', 'tracks', {}, { 'icon-size': byZoom(0.55, 1.05) }),
      sym('drones', 'drones', {}, rotated),
      sym('fighters', 'fighters', {}, rotated)
    ]
  };
}

/** Towns that sit too close to a larger neighbour or to an incident mark to be named at the scale of all Estonia. */
const CROWDED = new Set(['Jõhvi', 'Sillamäe', 'Kohtla-Järve', 'Valga']);

/** Labels: [text, lon, lat, class, minZoom, maxZoom, anchor]. */
function labelList() {
  const L = [
    ['Eesti', 25.6, 58.8, 'country home', 0, 6.2], ['Läti', 25.4, 56.9, 'country', 0, 6.2], ['Leedu', 23.9, 55.35, 'country', 0, 7.5],
    ['Valgevene', 28.0, 53.5, 'country', 0, 7.5], ['Ukraina', 31.5, 49.7, 'country', 0, 7.5], ['Venemaa', 33.6, 57.0, 'country', 0, 6.2],
    ['Venemaa', 28.75, 58.3, 'country', 6.2, 20], ['Soome', 26.2, 62.2, 'country', 0, 7.5], ['Poola', 20.5, 52.3, 'country', 0, 7.5],
    ['Rootsi', 15.6, 60.2, 'country', 0, 7.5], ['Läti', 25.6, 57.2, 'country', 6.2, 20],
    ['Kiiev', 30.52, 50.45, 'town big', 3.8, 20, 'left'], ['Minsk', 27.56, 53.9, 'town big', 3.8, 20, 'left'], ['Riia', 24.11, 56.95, 'town big', 3.8, 20, 'right'],
    ['Vilnius', 25.28, 54.69, 'town big', 4.2, 20, 'left'], ['Helsingi', 24.94, 60.17, 'town big', 4.2, 20, 'right'], ['Moskva', 37.62, 55.75, 'town big', 3.8, 20, 'left'],
    ['Pihkva', 28.33, 57.82, 'town big', 5.6, 20, 'left'], ['umbes 860 km', 30.1, 56.3, 'measure', 3.9, 6.4, 'left'],
    ['Ust-Luga', 28.39, 59.68, 'target', 0, 20, 'left'], ['Primorsk', 28.61, 60.37, 'target', 0, 20, 'left'], ['Peterburi', 30.31, 59.94, 'target', 0, 20, 'left'],
    ['Valdai', 33.3, 57.98, 'note', 4.2, 7.5, 'left'],
    ['Gaižiūnai', 24.39, 55.02, 'note', 6.4, 20, 'left'],
    ['Ämari', 24.21, 59.26, 'base', 5.8, 20, 'bottom'], ['Šiauliai', 23.395, 55.894, 'base', 4.6, 20, 'bottom']
  ].map(([text, lon, lat, cls, z0, z1, anchor]) => ({ text, p: [lon, lat], cls, z0, z1, anchor: anchor || 'center', only: cls === 'target' || cls === 'base' || cls === 'note' || cls === 'measure' ? 'kodu' : null }));
  // countries that matter only on the widest view
  for (const [text, lon, lat] of [['Rumeenia', 24.9, 45.9], ['Moldova', 28.6, 47.25], ['Bulgaaria', 25.2, 42.7], ['Türgi', 32.5, 40.7], ['Horvaatia', 16.2, 45.4],
    ['Ungari', 19.4, 47.1], ['Saksamaa', 10.3, 51.1], ['Taani', 9.3, 56.1], ['Holland', 5.6, 52.5], ['Iirimaa', -8.0, 53.2], ['Suurbritannia', -1.8, 52.6], ['Belgia', 4.6, 50.6], ['Norra', 9.5, 61.2], ['Tšehhi', 15.3, 49.8], ['Serbia', 20.8, 44.0]]) {
    L.push({ text, p: [lon, lat], cls: 'country', z0: 0, z1: 7.5, anchor: 'center', only: 'euroopa' });
  }
  // the Ukraine view: a few cities and the seas, for orientation
  for (const [text, lon, lat, cls, anchor] of [['Kiiev', 30.52, 50.45, 'town big no-dot', 'left'], ['Lviv', 24.03, 49.84, 'town big', 'left'], ['Harkiv', 36.23, 49.99, 'town big no-dot', 'left'],
    ['Dnipro', 35.05, 48.46, 'town big', 'left'], ['Odessa', 30.73, 46.48, 'town big', 'left'], ['Zaporižžja', 35.14, 47.84, 'town big', 'right'], ['Donetsk', 37.80, 48.00, 'town big', 'left'],
    ['? – teadmata, mitmel\npäeval droone oli', 39.75, 48.85, 'callout', 'left'], ['Krimm', 34.25, 44.55, 'note', 'center'], ['Must meri', 32.0, 43.9, 'note', 'center'], ['Aasovi meri', 36.7, 46.1, 'note', 'center']]) {
    // the callout beside the occupied oblasts needs room; on a phone the line under the map says the same
    L.push({ text, p: [lon, lat], cls, z0: cls === 'callout' ? 3.3 : 0, z1: 20, anchor, only: 'ukraina' });
  }
  // the towns and areas from which Russia's attacks come, named where an arrow starts
  for (const a of ATTACKS) if (a.label) L.push({ text: a.label, p: a.path[0], cls: 'ru-origin', z0: 0, z1: 20, anchor: 'bottom', only: 'attacks' });
  // the regions that Ukraine's arrows reach, named at the tip
  for (const a of UA_STRIKES) L.push({ text: a.label, p: a.path[a.path.length - 1], cls: 'ua-target', z0: 0, z1: 20, anchor: 'left', only: 'uastrikes' });
  for (const t of TOWNS) {
    if (t.name === 'Narva-Jõesuu' || t.name === 'Maardu' || t.name === 'Keila') continue;
    L.push({ text: t.name, p: t.p, cls: t.size >= 2 ? 'town big' : 'town', z0: t.size >= 3 ? 5.4 : t.size === 2 && !CROWDED.has(t.name) ? 6.3 : 7.7, z1: 20, anchor: 'top' });
  }
  return L;
}

/** The text of a place mark; marks that share a text take it from their group. */
function placeInfo(id) {
  const pl = PLACES.find((x) => x.id === id) || GULF_PLACES.find((x) => x.id === id);
  return pl && pl.group ? Object.assign({}, pl, GULF_GROUPS[pl.group]) : pl;
}

/** Filter of the 'places' layer outside the Gulf of Finland view. */
const NOT_GULF = ['!', ['get', 'gulf']];
/** Which places show: in the Ukraine view only its own; in the Gulf view the Gulf marks too; elsewhere neither. */
const placeFilter = (gulf, ukraine) => (ukraine ? ['==', ['get', 'uav'], true] : gulf ? ['!', ['get', 'uav']] : ['all', NOT_GULF, ['!', ['get', 'uav']]]);

export function createMapView(container, geo, handlers = {}) {
  if (!maplibregl) throw new Error('MapLibre GL JS did not load');
  let colors = palette();
  let icons = makeIcons(colors);
  let patterns = { 'hatch-alert': hatch(colors.alert), 'hatch-amber': hatch(colors.amber), 'hatch-grey': hatch(colors.muted) };
  const data = staticData(geo);
  // sources that change while the page runs
  const dyn = { zones: EMPTY, plan: EMPTY, trails: EMPTY, links: EMPTY, tracklinks: EMPTY, marks: EMPTY, incidents: EMPTY, abroad: EMPTY, ghosts: EMPTY, tracks: EMPTY, drones: EMPTY, fighters: EMPTY };
  let abroadState = { visible: false, show: { ua: true, ru: true, unk: true }, selected: null, period: null };
  // the regional view shows the Russian drones that reached neighbouring countries, without the other incidents abroad
  let showRuNear = false;
  // the maps «Ukraina» and «Regioon» show Russia's attack directions on Ukraine
  let showAttacks = false;
  // the map «Ukraina ja Venemaa» also shows where Ukraine's drones reach in Russia
  let showUaStrikes = false;
  let showAirwar = false;
  let showUkraine = false;
  let alerted = '';
  let showNov11 = false, showScheme = true, showMeasure = false, showGulf = false;
  let selectedIncident = null;

  // The first style already holds the incidents and the rings of the scheme, so nothing has to wait for the map to load.
  dyn.incidents = incidentFeatures();
  dyn.zones = zoneFeatures(ZONES.filter((z) => z.basis !== 'oletus'));

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches, narrowMq = window.matchMedia('(max-width: 860px)');
  const b0 = CAMERAS.eesti.box;
  const map = new maplibregl.Map({
    container, style: buildStyle(colors, Object.assign({}, data, dyn)),
    bounds: [[b0[0], b0[1]], [b0[2], b0[3]]], fitBoundsOptions: { padding: PADDING }, pitch: 0, bearing: 0,
    minZoom: 1, maxZoom: 12, maxPitch: 60, attributionControl: false, renderWorldCopies: false,
    // on a narrow screen the map fills the width, so one finger scrolls the page and two fingers move the map
    cooperativeGestures: narrowMq.matches, locale: LANDING.gestures
  });
  const onNarrow = () => { if (narrowMq.matches) map.cooperativeGestures.enable(); else map.cooperativeGestures.disable(); };
  if (narrowMq.addEventListener) narrowMq.addEventListener('change', onNarrow);
  let minScale = 0, extent = EXTENTS.regioon;
  map.transformCameraUpdate = (next) => {
    const c = next.center, out = {}, box = extent.centre;
    const lng = Math.max(box[0], Math.min(box[2], c.lng)), lat = Math.max(box[1], Math.min(box[3], c.lat));
    if (lng !== c.lng || lat !== c.lat) out.center = new maplibregl.LngLat(lng, lat);
    const k = Math.log2(Math.cos(lat * Math.PI / 180));   // zoom at this latitude = scale + k
    const zoom = Math.max(minScale + k, Math.min(MAX_SCALE + k, next.zoom));
    if (zoom !== next.zoom) out.zoom = zoom;
    return out;
  };
  /** The widest view follows the size of the stage: the widest camera of the extent must fit, with a small margin. */
  function limitZoom() {
    const b = CAMERAS[extent.widest].box, cam = map.cameraForBounds([[b[0], b[1]], [b[2], b[3]]], { padding: PADDING, bearing: 0 });
    if (cam && Number.isFinite(cam.zoom)) minScale = scaleOf(cam.zoom - ZOOM_OUT_MARGIN, cam.center.lat);
  }
  limitZoom();
  // a scale line, on the maps that are seen straight from above: on a tilted map one line cannot hold for the whole frame
  map.addControl(new maplibregl.ScaleControl({ maxWidth: 90, unit: 'metric' }), 'bottom-left');
  const scaleEl = map.getContainer().querySelector('.maplibregl-ctrl-scale');
  const syncScale = () => { if (scaleEl) scaleEl.style.visibility = map.getPitch() > 1 ? 'hidden' : 'visible'; };
  map.on('pitch', syncScale); map.on('load', syncScale);
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-left');
  map.on('styleimagemissing', (e) => {
    const name = e.id.startsWith('name:') && e.id.slice(5);
    const sec = /^sector-(n|s):(.+)$/.exec(e.id), sv = sec && SECTORS.find((x) => x.id === sec[2]);
    const c = sv ? sectorImage(sv.avg, sec[1] === 'n' ? ringText(sv.avg) : '', colors) : name ? nameImage(name, name === 'Eesti', colors) : icons[e.id] || patterns[e.id];
    if (c && !map.hasImage(e.id)) map.addImage(e.id, imageData(c), { pixelRatio: ICON_PIXEL_RATIO });
  });

  // ---------- labels ----------
  const gulfLabels = GULF_PLACES.filter((pl) => pl.label).map((pl) => ({ text: pl.label, p: pl.p, cls: pl.icon === 'target' ? 'target' : 'note', z0: 0, z1: 20, anchor: pl.side || 'left', only: 'laht' }));
  const labels = [...labelList(), ...gulfLabels].map((l) => {
    const el = document.createElement('div');
    el.className = 'lbl ' + l.cls + ' at-' + l.anchor; el.textContent = l.text;
    const offset = l.anchor === 'left' ? [9, 0] : l.anchor === 'right' ? [-9, 0] : l.anchor === 'top' ? [0, 5] : l.anchor === 'bottom' ? [0, -9] : [0, 0];
    const marker = new maplibregl.Marker({ element: el, anchor: l.anchor, offset }).setLngLat(l.p).addTo(map);
    return Object.assign({ el, marker }, l);
  });
  // one label for each pin: an incident with two places (31 March: Lake Peipsi and Hammaste) names each, with its date,
  // so that the second pin does not read as an incident of its own
  const incidentLabels = INCIDENTS.flatMap((inc) => inc.pins.map((pin, k) => {
    const el = document.createElement('div');
    el.className = 'lbl inc'; el.textContent = inc.label + ' ' + (pin.name || inc.name);
    const side = k > 0 ? 'right' : inc.id === 'i0331' || inc.id === 'i0603' || inc.id === 'i0325' ? 'left' : inc.id === 'i0718' ? 'bottom' : 'right';
    const offset = side === 'left' ? [12, 0] : side === 'right' ? [-12, 0] : side === 'top' ? [0, 12] : [0, -12];
    const marker = new maplibregl.Marker({ element: el, anchor: side, offset }).setLngLat(pin.p).addTo(map);
    return { el, marker, id: inc.id, z0: 6.1, z1: 20 };
  }));
  // one label that follows the selected incident abroad
  const placeLabel = (() => {
    const el = document.createElement('div');
    el.className = 'lbl inc sel'; el.hidden = true;
    return { el, marker: new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, -14] }).setLngLat([25, 55]).addTo(map) };
  })();
  // where the sound is heard from; shown only while sound is on
  const listenerLabel = (() => {
    const el = document.createElement('div');
    el.className = 'lbl listener'; el.hidden = true;
    return { el, marker: new maplibregl.Marker({ element: el, anchor: 'left', offset: [-6, 0] }).setLngLat([25, 58]).addTo(map) };
  })();
  let incidentsVisible = true;
  function refreshLabels() {
    const z = map.getZoom(), wide = abroadState.visible;
    for (const l of labels) l.el.hidden = (l.cls.startsWith('country') && l.z0 === 0 && (wide || showUkraine)) || z < l.z0 || z >= l.z1 || (l.cls === 'measure' && !showMeasure) || (l.only === 'euroopa' && !wide && !showUkraine) || (l.only === 'kodu' && (wide || showUkraine)) || (l.only === 'laht' && !showGulf) || (l.only === 'ukraina' && !showUkraine) || (l.only === 'attacks' && !showAttacks) || (l.only === 'uastrikes' && !showUaStrikes);
    for (const l of incidentLabels) {
      l.el.hidden = !incidentsVisible || (z < l.z0 && l.id !== selectedIncident);
      l.el.classList.toggle('sel', l.id === selectedIncident);
    }
  }
  map.on('zoom', refreshLabels);

  // ---------- helpers ----------
  // Visibility and filters need only the layers, which exist once the style is parsed. isStyleLoaded() is false
  // while any source loads new data, and 'idle' waits for the end of a camera flight, so waiting for it showed the old
  // view's layers during the whole flight to a new view.
  const whenReady = (fn) => (map.getLayer('fighters') ? fn() : map.once('idle', fn));
  function setData(id, d) {
    dyn[id] = d;
    const s = map.getSource(id);
    if (s) s.setData(d);
  }
  function vis(id, on) { if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none'); }
  function applyToggles() {
    vis('bands', showScheme);
      // the measured distance to Ust-Luga belongs to the regional map only: on the map of Estonia it read as a drone's path
      for (const id of ['measure', 'ticks']) vis(id, showMeasure);
    vis('nov11', showNov11);
    vis('incidents', incidentsVisible);
    vis('abroad', abroadState.visible || showRuNear);
    vis('zones-fill', !abroadState.visible && !showUkraine); vis('zones-line', !abroadState.visible && !showUkraine); vis('places', !abroadState.visible);
    for (const id of ['ua-areas-fill', 'ua-areas-hatch', 'ua-areas-line', 'ua-occupied-line']) vis(id, showUkraine);
    for (const id of ['ru-attacks-fill', 'ru-attacks-hit']) vis(id, showAttacks);
    for (const id of ['ua-strikes-fill', 'ua-strikes-hit']) vis(id, showUaStrikes);
    vis('airwar', showAirwar); vis('front', showAirwar); vis('sectors', showAirwar); vis('sectors-small', showAirwar); vis('country-names', abroadState.visible || showUkraine);
    // with the marks of the air war, Ukraine and Russia share one neutral land colour, so that a mark's colour alone
    // names the attacker and no country is painted in the other side's colour
    if (map.getLayer('region-land')) {
      const n = showAirwar;
      const by = ['match', ['get', 'a2'], 'EE', colors.landEE, 'RU', n ? colors.land : colors.landRU, 'UA', n ? colors.land : colors.landUA, colors.land];
      for (const id of ['world-land', 'region-land', 'detail-land']) map.setPaintProperty(id, 'fill-color', by);
    }
    if (map.getLayer('places')) map.setFilter('places', placeFilter(showGulf, showUkraine));
    if (map.getLayer('county-alert')) {
      const f = ['in', ['get', 'name'], ['literal', alerted ? alerted.split('|') : []]];
      map.setFilter('county-alert', f); map.setFilter('county-alert-hatch', f);
    }
  }

  function abroadFeatures() {
    const out = [];
    for (const m of ABROAD) {
      if (!abroadState.visible && showRuNear ? m.origin !== 'ru' : !abroadState.show[m.origin]) continue;
      const per = abroadState.visible && abroadState.period;
      if (per && (m.date < per.from || m.date >= per.to)) continue;
      const sel = m.id === abroadState.selected;
      const icon = m.kind ? `abk-${m.kind}-${m.origin}${m.kind === 'missile' && m.result === 'shot' ? '-shot' : ''}` : 'ab-' + m.origin + (m.result === 'shot' ? '-shot' : '');
      out.push(point(m.p, { id: m.id, icon: icon + (sel ? '-sel' : ''), order: sel ? 2 : 1 }));
    }
    return fc(out);
  }

  function incidentFeatures() {
    const out = [];
    for (const inc of INCIDENTS) for (const pin of inc.pins) {
      const sel = inc.id === selectedIncident;
      out.push(point(pin.p, { id: inc.id, icon: 'inc-' + (pin.kind === 'nowarn' ? 'pass' : pin.kind) + (pin.approx ? '-approx' : '') + (sel ? '-sel' : ''), order: sel ? 2 : 1 }));
    }
    return fc(out);
  }

  // Data that was set before the style finished loading went into `dyn` only; hand it to the sources now.
  map.on('load', () => {
    for (const id of Object.keys(dyn)) { const s = map.getSource(id); if (s) s.setData(dyn[id]); }
    applyToggles(); refreshLabels(); limitZoom();
    if (handlers.onReady) handlers.onReady();
  });
  // ---------- infoboxes of key places and of the dashed rings ----------
  const popup = new maplibregl.Popup({ closeButton: true, closeOnClick: false, focusAfterOpen: false, maxWidth: '300px', offset: 10 });
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  function infobox(info, at) {
    if (handlers.onInfobox) handlers.onInfobox();   // one box at a time
    const src = (info.src || []).map((k) => (SOURCES[k].u ? `<a href="${esc(SOURCES[k].u)}" rel="noopener">${esc(sourceShort(k))}</a>` : esc(sourceShort(k)))).join(' · ');
    const img = info.portrait ? `<figure class="info-fig"><img src="${portrait}" alt="" width="60" height="75"><figcaption>${esc(info.caption)}</figcaption></figure>` : '';
    if (handlers.onPlaceCard && matchMedia('(max-width: 860px)').matches) {
      popup.remove();
      handlers.onPlaceCard({ title: info.title, html: `${img}${info.html}${src ? `<p class="src">Allikad: ${src}</p>` : ''}` });
      return;
    }
    popup.setLngLat(at).setHTML(`<div class="info"><h3>${esc(info.title)}</h3>${img}${info.html}${src ? `<p class="src">Allikad: ${src}</p>` : ''}</div>`).addTo(map);
    const box = popup.getElement() && popup.getElement().querySelector('.info');
    if (box) linkTerms(box);
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && popup.isOpen()) popup.remove(); });
  map.on('click', (e) => {
    if (map.queryRenderedFeatures(e.point, { layers: ['incidents', 'abroad'].filter((id) => map.getLayer(id)) }).length) return;
    const place = map.queryRenderedFeatures(e.point, { layers: ['places'] })[0];
    if (place) { const pl = placeInfo(place.properties.id); if (pl) infobox(pl, pl.p); if (handlers.onPlace) handlers.onPlace(place.properties.id); return; }
    // a mark of the air war tells its region's days, before the areas below it
    if (showAirwar) {
      const near = [[e.point.x - 4, e.point.y - 4], [e.point.x + 4, e.point.y + 4]];
      const sector = map.queryRenderedFeatures(near, { layers: ['sectors', 'sectors-small'] })[0];
      if (sector && handlers.onSector) { popup.remove(); handlers.onSector(sector.properties.id); return; }
      const hit = map.queryRenderedFeatures([[e.point.x - 6, e.point.y - 6], [e.point.x + 6, e.point.y + 6]], { layers: ['airwar'] })[0];
      const r = hit && [...AIRWAR, CRIMEA].find((x) => x.iso === hit.properties.iso);
      if (r && handlers.onAirwar) { popup.remove(); handlers.onAirwar(r.iso); return; }
    }
    // an attack arrow before the areas below it, so that a tap on an arrow over the occupied area opens the arrow
    if (showAttacks || showUaStrikes) {
      const layers = [...(showAttacks ? ['ru-attacks-hit', 'ru-attacks-fill'] : []), ...(showUaStrikes ? ['ua-strikes-hit', 'ua-strikes-fill'] : [])];
      const hit = map.queryRenderedFeatures(e.point, { layers })[0];
      const a = hit && (hit.layer.id.startsWith('ua-') ? UA_STRIKES : ATTACKS).find((x) => x.id === hit.properties.id);
      if (a) { infobox(a, e.lngLat); return; }
    }
    // inside Crimea its own text; elsewhere the occupied area before the oblast borders
    const hits = showUkraine ? map.queryRenderedFeatures(e.point, { layers: ['ua-areas-fill'] }).map((f) => f.properties.id) : [];
    const area = ['krimm', 'okup', 'annekt'].find((id) => hits.includes(id));
    if (area && UA_AREAS[area]) { infobox(UA_AREAS[area], e.lngLat); return; }
    const zone = map.queryRenderedFeatures(e.point, { layers: ['zones-fill'] })[0];
    if (!zone) { popup.remove(); return; }
    if (zone.properties.id === 'z-valdai') { const pl = PLACES.find((x) => x.id === 'valdai'); infobox(pl, pl.p); return; }
    const info = ZONE_INFO[zone.properties.id] || ZONE_INFO[zone.properties.basis];
    if (info) infobox(info, e.lngLat);
  });
  map.on('mouseenter', 'places', () => { map.getCanvas().style.cursor = 'pointer'; });
  map.on('mouseenter', 'ru-attacks-hit', () => { map.getCanvas().style.cursor = 'pointer'; });
  map.on('mouseenter', 'ua-strikes-hit', () => { map.getCanvas().style.cursor = 'pointer'; });
  map.on('mouseleave', 'ua-strikes-hit', () => { map.getCanvas().style.cursor = ''; });
  map.on('mouseleave', 'ru-attacks-hit', () => { map.getCanvas().style.cursor = ''; });
  map.on('mouseleave', 'places', () => { map.getCanvas().style.cursor = ''; });
  map.on('mouseenter', 'airwar', () => { map.getCanvas().style.cursor = 'pointer'; });
  map.on('mouseleave', 'airwar', () => { map.getCanvas().style.cursor = ''; });
  map.on('click', 'abroad', (e) => { if (e.features && e.features[0] && handlers.onAbroad) handlers.onAbroad(e.features[0].properties.id); });
  map.on('mouseenter', 'abroad', () => { map.getCanvas().style.cursor = 'pointer'; });
  map.on('mouseleave', 'abroad', () => { map.getCanvas().style.cursor = ''; });
  map.on('click', 'incidents', (e) => { if (e.features && e.features[0] && handlers.onIncident) handlers.onIncident(e.features[0].properties.id); });
  map.on('mouseenter', 'incidents', () => { map.getCanvas().style.cursor = 'pointer'; });
  map.on('mouseleave', 'incidents', () => { map.getCanvas().style.cursor = ''; });

  function zoneFeatures(zones) {
    return fc(zones.map((z) => feat({ type: 'Polygon', coordinates: [circle(z.c, z.rKm)] }, { basis: z.basis, id: z.id })));
  }

  // ---------- a recorded run ----------
  let run = null, trailKey = -1, markKey = -1;

  function lerpPoint(a0, a1, o, w) { return [a0[o] + (a1[o] - a0[o]) * w, a0[o + 1] + (a1[o + 1] - a0[o + 1]) * w]; }

  function renderFrame(t) {
    if (!run) return;
    const frames = run.frames, x = Math.max(0, Math.min(frames.length - 1, t / run.dtS));
    const i0 = Math.floor(x), i1 = Math.min(frames.length - 1, i0 + 1), w = x - i0;
    const f0 = frames[i0], f1 = frames[i1], n = run.drones.length;
    const drones = [], ghosts = [], links = [], tracks = [], tracklinks = [], fighters = [];
    const pos = new Array(n);
    for (let i = 0; i < n; i++) {
      const o = i * FRAME_STRIDE, s0 = f0.s[i], s1 = f1.s[i];
      if (s0 !== STATUS.FLYING) continue;
      const flying = s1 === STATUS.FLYING;
      const p = flying ? lerpPoint(f0.d, f1.d, o, w) : [f0.d[o], f0.d[o + 1]];
      const hdg = f0.d[o + 2] + angDiff(f0.d[o + 2], f1.d[o + 2]) * (flying ? w : 0);
      pos[i] = p;
      const m = f0.m[i], nav = m & 3, inEE = (m & 32) !== 0, jet = run.drones[i].jet;
      drones.push(point(p, { icon: run.drones[i].origin === 'ru' ? 'drone-ru' : (jet ? 'jet' : 'drone') + (inEE ? '-in' : ''), hdg, id: i }));
      if (nav !== NAV.GNSS) {
        const e = flying ? lerpPoint(f0.d, f1.d, o + 4, w) : [f0.d[o + 4], f0.d[o + 5]];
        ghosts.push(point(e, { icon: 'drone-ghost', hdg }));
        links.push(line([p, e]));
      }
    }
    const next = new Map(f1.tracks.map((tr) => [tr[0], tr]));
    for (const tr of f0.tracks) {
      const b = next.get(tr[0]);
      const p = b ? [tr[1] + (b[1] - tr[1]) * w, tr[2] + (b[2] - tr[2]) * w] : [tr[1], tr[2]];
      tracks.push(point(p, { icon: tr[4] ? 'track' : 'track-coast' }));
      // where the predicted track has drifted away from the drone, a dotted line shows the gap
      if (!tr[4] && pos[tr[0]] && distKm(p, pos[tr[0]]) > 1.5) tracklinks.push(line([p, pos[tr[0]]]));
    }
    f0.fighters.forEach((g, k) => {
      if (g[3] === 'ground' || g[3] === 'scramble') return;
      const b = f1.fighters[k];
      fighters.push(point([g[0] + (b[0] - g[0]) * w, g[1] + (b[1] - g[1]) * w], { icon: 'fighter', hdg: g[2] + angDiff(g[2], b[2]) * w }));
    });
    setData('drones', fc(drones)); setData('ghosts', fc(ghosts)); setData('links', fc(links));
    setData('tracks', fc(tracks)); setData('tracklinks', fc(tracklinks)); setData('fighters', fc(fighters));

    // trails: rebuilt when the frame index passes a multiple of the trail step
    const step = run.trailStep, key = Math.floor(i0 / step);
    if (key !== trailKey) {
      trailKey = key;
      const trails = [];
      for (let i = 0; i < n; i++) {
        const d = run.drones[i], path = run.paths[i];
        const first = Math.ceil(d.launchT / run.dtS), lastFrame = d.endT != null ? Math.min(i0, Math.round(d.endT / run.dtS)) : i0;
        if (lastFrame <= first) continue;
        const done = d.endT != null && d.endT <= f0.t;
        if (done && !d.eeEntries && n > 1) continue;      // in a wave, only the drones that reached Estonia keep their trail
        const coords = [];
        for (let k = first; k < lastFrame; k += step) coords.push([path[2 * k], path[2 * k + 1]]);
        coords.push([path[2 * lastFrame], path[2 * lastFrame + 1]]);
        if (coords.length > 1) trails.push(line(coords, { ee: d.eeEntries > 0 || n === 1, ru: d.origin === 'ru' }));
      }
      setData('trails', fc(trails));
    }
    // marks of finished drones
    let count = 0;
    while (count < run.finals.length && run.finals[count].t <= f0.t) count++;
    if (count !== markKey) {
      markKey = count;
      setData('marks', fc(run.finals.slice(0, count).map((e) => point(e.p, { icon: e.icon }))));
    }
    const a = f0.alerts.join('|');
    if (a !== alerted) { alerted = a; applyToggles(); }
  }

  function setRun(r, scenario) {
    run = r; trailKey = -1; markKey = -1;
    popup.remove();
    if (!r) {
      for (const id of ['plan', 'trails', 'links', 'tracklinks', 'marks', 'ghosts', 'tracks', 'drones', 'fighters']) setData(id, EMPTY);
      setData('zones', zoneFeatures(ZONES.filter((z) => z.basis !== 'oletus')));
      if (alerted) { alerted = ''; applyToggles(); }
      return;
    }
    const n = r.drones.length, frames = r.frames;
    r.paths = r.drones.map((_, i) => {
      const a = new Float32Array(frames.length * 2);
      for (let k = 0; k < frames.length; k++) { a[2 * k] = frames[k].d[i * FRAME_STRIDE]; a[2 * k + 1] = frames[k].d[i * FRAME_STRIDE + 1]; }
      return a;
    });
    r.trailStep = n > 1 ? 12 : 3;
    const ruIds = new Set(r.drones.filter((d) => d.origin === 'ru').map((d) => d.id));
    const iconOf = (e) => (ruIds.has(e.drone) ? 'ab-ru' : e.type === 'hit-target' ? 'hit' : e.type === 'destroyed' ? 'gone' : e.where && e.where !== 'outside' ? 'wreck-ee' : 'wreck');
    r.finals = r.events.filter((e) => ['crash', 'destroyed', 'hit-target', 'shot-down'].includes(e.type) || (e.type === 'note' && e.icon && e.p))
      .map((e) => ({ t: e.t, p: e.p, icon: e.type === 'note' ? e.icon : iconOf(e) }));
    setData('zones', zoneFeatures(scenario.zones || []));
    const plans = [];
    if (n === 1) {
      const spec = scenario.drones[0];
      plans.push(line(spec.script ? spec.script.path : [spec.start, ...spec.route], { ru: spec.origin === 'ru' }));
    }
    setData('plan', fc(plans));
  }

  return {
    map,
    setRun, renderFrame,
    /** Open the infobox of a place and bring the place into view. */
    openPlace(id) { const pl = placeInfo(id); if (pl) { this.reveal(pl.p); infobox(pl, pl.p); } },
    /** Open the infobox of a launch direction of Russia, at the start of its ribbon. */
    openAttack(id) { const a = ATTACKS.find((x) => x.id === id); if (a) infobox(a, a.path[0]); },
    /** l: { name, p } or null. */
    setListener(l) {
      listenerLabel.el.hidden = !l;
      if (l) { listenerLabel.el.textContent = l.name ? 'Kuulaja · ' + l.name : 'Kuulaja'; listenerLabel.marker.setLngLat(l.p); }
    },
    resize() { map.resize(); limitZoom(); },
    /** Bring a point into view if it is outside the picture or near its edge; the zoom stays as it is. */
    reveal(p) {
      const b = map.getBounds(), w = (b.getEast() - b.getWest()) * 0.12, h = (b.getNorth() - b.getSouth()) * 0.12;
      if (p[0] > b.getWest() + w && p[0] < b.getEast() - w && p[1] > b.getSouth() + h && p[1] < b.getNorth() - h) return;
      if (reduced) map.jumpTo({ center: p }); else map.easeTo({ center: p, duration: 900, essential: true });
    },
    /** Move the camera so that the box [west, south, east, north] is visible. */
    fly({ box, pitch }) {
      const cam = map.cameraForBounds([[box[0], box[1]], [box[2], box[3]]], { padding: PADDING, bearing: 0 });
      if (!cam) return;
      const to = { center: cam.center, zoom: cam.zoom, pitch: pitch || 0, bearing: 0 };
      if (reduced) map.jumpTo(to); else map.flyTo(Object.assign(to, { duration: 1400, essential: true }));
    },
    /** What the static layers show: scheme (bands and the measuring line), the 11 November track, incident marks. */
    setLayers({ scheme, nov11, incidents, gulf, measure }) {
      showScheme = scheme; showMeasure = !!measure; showNov11 = nov11; incidentsVisible = incidents;
      if (showGulf !== !!gulf) { showGulf = !!gulf; if (map.getLayer('places')) map.setFilter('places', placeFilter(showGulf, showUkraine)); popup.remove(); }
      refreshLabels();
      whenReady(applyToggles);
    },
    selectIncident(id) {
      selectedIncident = id;
      whenReady(() => { setData('incidents', incidentFeatures()); refreshLabels(); });
    },
    /** Incidents in other countries: { visible, show: { ua, ru, unk }, selected }. Showing them widens the limits. */
    setAbroad(next) {
      abroadState = Object.assign({}, abroadState, next);
      if (abroadState.visible) popup.remove();
      extent = abroadState.visible ? EXTENTS.euroopa : EXTENTS.regioon;
      limitZoom();
      const m = ABROAD.find((x) => x.id === abroadState.selected);
      placeLabel.el.hidden = !abroadState.visible || !m;
      if (m) { placeLabel.el.textContent = m.place; placeLabel.marker.setLngLat(m.p); }
      setData('abroad', abroadFeatures());
      refreshLabels();
      whenReady(applyToggles);
    },
    /** Russia's attack directions on Ukraine (maps «Ukraina ja Venemaa» and «Regioon»), and where Ukraine's drones reach in
     *  Russia (map «Ukraina ja Venemaa» only). */
    setAttacks(on, ua = false) {
      showAttacks = !!on; showUaStrikes = !!ua;
      refreshLabels();
      whenReady(applyToggles);
    },
    /** The marks of the air war on the map «Ukraina ja Venemaa». */
    setAirwar(on) {
      showAirwar = !!on;
      whenReady(applyToggles);
    },
    /** The regional view: Russian drones in neighbouring countries on the map by default. */
    setRuNear(on) {
      showRuNear = !!on;
      setData('abroad', abroadFeatures());
      whenReady(applyToggles);
    },
    /** The Ukraine view: its layers and places, and limits that let the reader move over all of Ukraine. */
    setUkraine(on) {
      showUkraine = !!on;
      extent = showUkraine ? EXTENTS.ukraina : abroadState.visible ? EXTENTS.euroopa : EXTENTS.regioon;
      limitZoom();
      popup.remove();
      refreshLabels();
      whenReady(applyToggles);
    },
    /** Redraw everything in the colours of the current theme. */
    retheme() {
      colors = palette(); icons = makeIcons(colors); patterns = { 'hatch-alert': hatch(colors.alert), 'hatch-amber': hatch(colors.amber), 'hatch-grey': hatch(colors.muted) };
      map.setStyle(buildStyle(colors, Object.assign({}, data, dyn)));
      map.once('styledata', applyToggles);
    },
    icons: () => icons,
    colors: () => colors
  };
}
