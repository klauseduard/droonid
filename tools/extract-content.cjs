// Copy the incident list and the source list from the source page into src/content/. Run with: node tools/extract-content.cjs
// The page is the authority for this text. Run this again after replacing reference/page.html with a newer version.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'reference/page.html'), 'utf8');

let a = html.indexOf('var EV = ['), b = html.indexOf('];', a);
const EV = eval(html.slice(a + 9, b + 1));
// Sources per incident. The page cites sources per section; this table assigns them to incidents.
const srcOf = {
  '25.03': ['herem', 'lsm'], '27.03': ['herem'], '31.03': ['herem', 'err3103', 'errArold', 'pm3103'], '19.05': ['herem', 'err1905'],
  '03.06': ['herem', 'tv3', 'vt'], '18.07': ['herem'], '24.08': ['herem', 'errAakre', 'errAakre2'], '11.11': ['herem', 'err1111']
};
// The page puts the Narva Bay pin at 27.80° E 59.56° N, which lies outside the boundary of Estonia in OpenStreetMap.
// The place is symbolic in both cases; the pin moves 7 km to the south-east so that it sits inside the airspace.
const moved = { '18.07': [27.85, 59.5] };
const inc = EV.map((e) => {
  const [d, m] = e.date.split('.');
  return {
    id: 'i' + m + d, date: `2026-${m}-${d}`, label: e.date, name: e.name,
    pins: e.pins.map((p) => ({ p: moved[e.date] || [p.lo, p.la], kind: p.k, land: !!p.land })), note: e.note, src: srcOf[e.date]
  };
});

a = html.indexOf('var SRC = {'); b = html.indexOf('\n};', a);
const SRC = eval('(' + html.slice(a + 10, b + 2) + ')');
SRC.osm = { s: 'OpenStreetMap', t: 'Eesti piir, territoriaalmere piir ja maakonnad: © OpenStreetMapi kaastöölised, ODbL', u: 'https://www.openstreetmap.org/copyright' };
SRC.meduzaValdai = { s: 'Meduza, 26.10.2026 (Raadio Vaba Euroopa)', t: 'Meduza, 26.10.2026: RFE/RL: 16 more air defense towers spotted near Putin’s Valdai residence, bringing total to about 50', u: 'https://meduza.io/en/news/2026/10/26/rfe-rl-16-more-air-defense-towers-spotted-near-putin-s-valdai-residence-bringing-total-to-about-50-nearly-half-the-number-in-moscow-and-its-outskirts' };
SRC.ne = { s: 'Natural Earth', t: 'Rannajooned, järved ja riikide piirjooned: Natural Earth, avalik omand', u: 'https://www.naturalearthdata.com' };

const js = (v) => JSON.stringify(v, null, 2);
fs.writeFileSync(path.join(ROOT, 'src/content/incidents.js'),
`// Named incidents, copied from the source page (reference/page.html, the list EV) by tools/extract-content.cjs.
// Positions are accurate to a village or an area. kind: crash (fell on Estonian ground or water), nowarn (brief
// violation, no alert), shot (destroyed by a fighter), pass (entered from Latvia and left), query (the year needs
// checking). The notes are the page's own Estonian text; change them on the page, not here.

export const INCIDENTS = ${js(inc)};
`);
fs.writeFileSync(path.join(ROOT, 'src/content/sources.js'),
`// The source list of the source page (reference/page.html, the object SRC), copied by tools/extract-content.cjs,
// plus the two map sources. s: short name, t: full reference, u: address.

export const SOURCES = ${js(SRC)};

export function sourceShort(key) {
  const s = SOURCES[key];
  if (!s) throw new Error('unknown source: ' + key);
  return s.s || s.t.split(':')[0].replace(/\\s*\\(.*$/, '');
}
`);
console.log(inc.length + ' incidents, ' + Object.keys(SRC).length + ' sources');
