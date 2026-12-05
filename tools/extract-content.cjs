// Copy the incident lists and the source list from reference/page.html into src/content/. Run with: node tools/extract-content.cjs
// reference/page.html is the author's earlier page, from which the model started. The model is an independent work
// and does not refer to that page, so text that points at the page's own figures is adapted below.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'reference/page.html'), 'utf8');
const js = (v) => JSON.stringify(v, null, 2);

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

// Aakre: the note pointed at a block under the page's figure. The model carries that block itself, as `more`.
const aakre = inc.find((i) => i.id === 'i0824');
const cut = '; vaata lisateavet joonise all.';
if (!aakre.note.includes(cut)) throw new Error('the Aakre note has changed; adapt it by hand');
aakre.note = aakre.note.replace(cut, '.');
a = html.indexOf('<summary>Lisateave: Aakre leiu aastaarv vajab ülekontrollimist</summary>');
b = html.indexOf('<p class="x-src"', a);
const paras = html.slice(a, b).match(/<p>[\s\S]*?<\/p>/g);
if (!paras || paras.length !== 3) throw new Error('expected three paragraphs in the Aakre block');
aakre.more = paras.join('')
  .replace('samalaadset avalikku teadet selle lehe koostamisel ei leidunud', 'samalaadset avalikku teadet mudeli koostamisel ei leidunud')
  .replace('Lehel on arvud esitatud nii', 'Mudelis on arvud esitatud nii');
aakre.src = ['herem', 'kv0412', 'errAakre', 'errAakre2'];
for (const i of inc) if (/joonis|lehel|\bleht\b/i.test(i.note + (i.more || ''))) throw new Error('an incident note still refers to the page: ' + i.id);

// --- what a threat alert means and what to do ---
a = html.indexOf('<summary>Lisateave: mida ohuteavitus tähendab ja kuidas tegutseda</summary>');
b = html.indexOf('<p class="x-src"', a);
let guide = html.slice(html.indexOf('<div class="x-body">', a) + '<div class="x-body">'.length, b);
guide = guide.replace(/ style="[^"]*"/g, '').replace(/class="x-cards x-two"/, 'class="cards"').replace(/class="x-card"/g, 'class="card"')
  .replace(/class="gp-label"/g, 'class="eyebrow"').replace(/class="x-ex"/g, 'class="ex"').replace(/\n\s+/g, '\n').trim();
if ((guide.match(/class="card"/g) || []).length !== 2) throw new Error('expected two alert levels');
a = html.indexOf('<p>Üheksal korral on kaitsevägi andnud'); b = html.indexOf('</div>', a);
const record = html.slice(a, b).replace(/\n\s+/g, '\n').trim();
if ((record.match(/<p>/g) || []).length !== 2) throw new Error('expected two paragraphs on the alerts given so far');
fs.writeFileSync(path.join(ROOT, 'src/content/alert.js'),
`// What a threat alert means and what to do, and the alerts given so far. The author's text, copied from
// reference/page.html by tools/extract-content.cjs. Change it there or in the script, not here.

export const ALERT_GUIDE = ${js(guide)};

export const ALERT_RECORD = ${js(record)};

export const ALERT_SRC = ['kv0412', 'herem', 'pm3103', 'err3103', 'errHoiatus'];
`);

// --- incidents in countries that are not at war ---
a = html.indexOf('var INC = ['); b = html.indexOf('];\nvar CNAME', a);
const INC = eval(html.slice(a + 10, b + 1));
const CNAME = eval('(' + html.match(/var CNAME = (\{[^}]*\});/)[1] + ')');
const abroad = INC.map((m, k) => {
  const full = m.d.match(/^(\d\d)\.(\d\d)\.(\d{4})$/), month = m.d.match(/^(\d\d)\.(\d{4})/);
  if (!full && !month) throw new Error('unreadable date: ' + m.d);
  return {
    id: 'a' + String(k + 1).padStart(2, '0'), when: m.d, date: full ? `${full[3]}-${full[2]}-${full[1]}` : `${month[2]}-${month[1]}-01`,
    country: m.c, place: m.p, p: [m.lo, m.la], origin: m.o, result: m.r, text: m.t, src: m.s.split(' ')
  };
});

a = html.indexOf('var SRC = {'); b = html.indexOf('\n};', a);
const SRC = eval('(' + html.slice(a + 10, b + 2) + ')');
SRC.osm = { s: 'OpenStreetMap', t: 'Eesti piir, territoriaalmere piir ja maakonnad: © OpenStreetMapi kaastöölised, ODbL', u: 'https://www.openstreetmap.org/copyright' };
SRC.meduzaValdai = { s: 'Meduza, 26.10.2026 (Raadio Vaba Euroopa)', t: 'Meduza, 26.10.2026: RFE/RL: 16 more air defense towers spotted near Putin’s Valdai residence, bringing total to about 50', u: 'https://meduza.io/en/news/2026/10/26/rfe-rl-16-more-air-defense-towers-spotted-near-putin-s-valdai-residence-bringing-total-to-about-50-nearly-half-the-number-in-moscow-and-its-outskirts' };
SRC.putinFoto = { s: 'Kremlin.ru (foto)', t: 'Foto Valdai teabekastis: Venemaa presidendi pressi- ja infoteenistus (kremlin.ru), CC BY 4.0, Wikimedia Commonsi kaudu', u: 'https://commons.wikimedia.org/wiki/File:Vladimir_Putin_official_portrait_(cropped).jpg' };
SRC.ne = { s: 'Natural Earth', t: 'Rannajooned, järved ja riikide piirjooned: Natural Earth, avalik omand', u: 'https://www.naturalearthdata.com' };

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
for (const m of abroad) for (const k of m.src) if (!SRC[k]) throw new Error('unknown source ' + k + ' in ' + m.id);
fs.writeFileSync(path.join(ROOT, 'src/content/abroad.js'),
`// Drone incidents in countries that are not at war, 2022–2026: a selection from public sources, not a complete list.
// Copied from reference/page.html (the list INC) by tools/extract-content.cjs.
// origin: ua (Ukrainian drone), ru (Russian drone), unk (unknown or unconfirmed), as named by the country's
// authorities or by the source. result: crash, shot (shot down), pass (flew through), seen (seen in the air).
// \`when\` is the date as written for the reader; \`date\` is the first day it covers, for sorting. Positions are approximate.

export const ABROAD = ${js(abroad)};

export const COUNTRY_NAME = ${js(CNAME)};
`);
console.log(inc.length + ' incidents, ' + abroad.length + ' incidents abroad, ' + Object.keys(SRC).length + ' sources');
