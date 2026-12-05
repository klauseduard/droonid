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

// --- Russia's accusation and the answers to it ---
{
  const sec = html.indexOf('<section class="gp-section" id="suudistused">');
  const prose = html.slice(sec, html.indexOf('<p class="x-src"', sec)).match(/<p>[\s\S]*?<\/p>/g);
  if (!prose || prose.length !== 2) throw new Error('expected two opening paragraphs on the accusation');
  const opening = prose.join('\n').replace('Joonisel on väite käik ja sellele antud vastused.', 'Ajajoonel on väite käik ja sellele antud vastused.');
  const ol = html.slice(html.indexOf('<ol class="x-tl">', sec), html.indexOf('</ol>', sec));
  const claims = [];
  for (const li of ol.split('<li').slice(1)) {
    const cells = li.includes('t-start') ? [['start', li]] : [...li.matchAll(/<div class="t-c (t-l|t-r)">([\s\S]*?)(?=<i class="t-ax">|<\/li>)/g)].map((m) => [m[1], m[2]]);
    for (const [side, cell] of cells) {
      const when = (cell.match(/<span class="t-d">([^<]*)<\/span>/) || [])[1], text = (cell.match(/<p>([\s\S]*?)<\/p>/) || [])[1];
      if (!text) continue;
      const dm = when.match(/(\d\d)\.(?:–\d\d\.)?(\d\d)/) || when.match(/(\d\d)\.(\d\d)/);
      // who speaks: Russia (ru), Estonia and allies (ee), Ukraine (ua)
      const actor = side === 't-l' ? 'ru' : side === 'start' || text.startsWith('Ukraina välisministeerium') ? 'ua' : 'ee';
      claims.push({ id: 'v' + String(claims.length + 1).padStart(2, '0'), when, date: `2026-${dm[2]}-${dm[1]}`, actor, text });
    }
  }
  if (claims.length !== 14) throw new Error('expected 14 entries in the accusation timeline, got ' + claims.length);
  const fig = html.indexOf('</figure>', sec);
  const after = html.slice(fig, html.indexOf('<p class="x-src"', fig)).match(/<p>[\s\S]*?<\/p>/g);
  if (!after || after.length !== 2) throw new Error('expected two paragraphs after the accusation timeline');
  a = html.indexOf('<summary>Lisateave: mida saab väite kohta kontrollida</summary>'); b = html.indexOf('<p class="x-src"', a);
  let check = html.slice(html.indexOf('<div class="x-body">', a) + 20, b).replace(/ style="[^"]*"/g, '').replace(/\n\s+/g, '\n').trim();
  check = check.replace('Osa väitest saab võrrelda selle lehe joonistega.', 'Osa väitest saab võrrelda kaardi ja arvudega.')
    .replace(' (joonis 3)', ' (peen violetne joon kaardil)').replace(' (joonis 1)', '').replace(' (joonis 2)', '')
    .replace('<ol class="x-list">', '<ol class="checks">').replace(/<li><b>\d<\/b><span>/g, '<li>').replace(/<\/span><\/li>/g, '</li>');
  if (/joonis|lehe/i.test(check + opening + after.join(''))) throw new Error('the accusation text still refers to the page');
  // the last paragraph is about the opposite claim; the page shows it among the claims about Russia
  const cut = check.indexOf('<p>Ettevaatust vajab ka vastupidine väide');
  if (cut < 0) throw new Error('the paragraph on the opposite claim was not found');
  const caution = check.slice(cut).replace(/^<p>/, '').replace(/<\/p>\s*$/, '').trim();
  check = check.slice(0, cut).trim();
  fs.writeFileSync(path.join(ROOT, 'src/content/claims.js'),
`// Russia's accusation that the Baltic states opened their airspace, and the answers to it. The author's text,
// copied from reference/page.html by tools/extract-content.cjs. Channels, programmes and persons are not named
// here on purpose; the names are in the sources.

export const CLAIMS = ${js(claims)};

export const CLAIM_OPENING = ${js(opening)};

export const CLAIM_AFTER = ${js(after.join('\n'))};

export const CLAIM_CHECK = ${js(check)};

export const CLAIM_CAUTION = ${js(caution)};

export const CLAIM_SRC = ['reb', 'meduzaProp', 'errAbi', 'vmBalt', 'errUA', 'errNoot', 'errNoot2', 'errVene', 'errRK', 'errEmor', 'errTarien', 'kas', 'kv0412', 'herem', 'wBalt'];
`);
}

// --- how a long-range drone knows where it is (background) ---
{
  a = html.indexOf('<summary>Lisateave: kuidas kaugdroon teab, kus ta on</summary>'); b = html.indexOf('</details>', a);
  const paras = html.slice(a, b).match(/<p>[\s\S]*?<\/p>/g);
  if (!paras || paras.length !== 3) throw new Error('expected three paragraphs on navigation');
  fs.writeFileSync(path.join(ROOT, 'src/content/navigation.js'),
`// How a long-range drone knows where it is. The author's text, copied from reference/page.html by
// tools/extract-content.cjs. Background knowledge; the page gives no separate source for it.

export const NAV_HOW = ${js(paras.join('\n'))};
`);
}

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
// One entry is corrected after reading the primary sources: officials said "Gerbera type", and the president's
// attribution was hedged ("most likely").
{
  const e = abroad.find((x) => x.when === '15.09.2026' && x.country === 'LT');
  if (!e || !e.text.includes('Gerbera-2')) throw new Error('the entry of 15.09.2026 in Lithuania has changed; check the correction');
  e.text = 'Itaalia Eurofighter tulistas alla Valgevenest tulnud Gerbera-tüüpi drooni, milles oli lõhkeaine. Presidendi sõnul oli see tõenäoliselt Vene droon, mis oli suunatud Ukraina vastu.';
  e.src = ['lrtArmy26', 'lrtPres26', 'lrtExpl26'];
}

a = html.indexOf('var SRC = {'); b = html.indexOf('\n};', a);
const SRC = eval('(' + html.slice(a + 10, b + 2) + ')');
SRC.osm = { s: 'OpenStreetMap', t: 'Eesti piir, territoriaalmere piir ja maakonnad: © OpenStreetMapi kaastöölised, ODbL', u: 'https://www.openstreetmap.org/copyright' };
SRC.meduzaValdai = { s: 'Meduza, 26.10.2026 (Raadio Vaba Euroopa)', t: 'Meduza, 26.10.2026: RFE/RL: 16 more air defense towers spotted near Putin’s Valdai residence, bringing total to about 50', u: 'https://meduza.io/en/news/2026/10/26/rfe-rl-16-more-air-defense-towers-spotted-near-putin-s-valdai-residence-bringing-total-to-about-50-nearly-half-the-number-in-moscow-and-its-outskirts' };
SRC.putinFoto = { s: 'Kremlin.ru (foto)', t: 'Foto Valdai teabekastis: Venemaa presidendi pressi- ja infoteenistus (kremlin.ru), CC BY 4.0, Wikimedia Commonsi kaudu', u: 'https://commons.wikimedia.org/wiki/File:Vladimir_Putin_official_portrait_(cropped).jpg' };
// 19 May 2026, Estonia
SRC.mil1905 = { s: 'Kaitsevägi, 19.05.2026', t: 'Kaitsevägi, 19.05.2026: Rumeenia hävitaja lasi Eesti õhuruumis alla mehitamata õhuvahendi', u: 'https://mil.ee/uudised/rumeenia-havitaja-lasi-eesti-ohuruumis-alla-mehitamata-ohuvahendi/' };
SRC.errKukkus = { s: 'ERR, 19.05.2026', t: 'ERR, 19.05.2026: Eestis allatulistatud droon kukkus Põltsamaa vallas põllu äärde', u: 'https://www.err.ee/1610027854/eestis-allatulistatud-droon-kukkus-poltsamaa-vallas-pollu-aarde' };
SRC.errRiskid = { s: 'ERR, 19.05.2026', t: 'ERR, 19.05.2026: Pevkur: drooni alla laskmisel riskid alati jäävad', u: 'https://www.err.ee/1610028472/pevkur-drooni-alla-laskmisel-riskid-alati-jaavad' };
SRC.lsm1905 = { s: 'LSM, 19.05.2026', t: 'LSM (Läti ringhääling), 19.05.2026: Air threats detected over Latvia and Estonia', u: 'https://eng.lsm.lv/article/society/defence/19.05.2026-air-threats-detected-over-latvia-and-estonia.a647542/' };
SRC.digiPiloot = { s: 'Digi24, mai 2026', t: 'Digi24, mai 2026: Rumeenia F-16 piloodi kirjeldus drooni allatulistamisest Eestis, Rumeenia kaitseministeeriumi vahendusel (rumeenia keeles)', u: 'https://www.digi24.ro/stiri/actualitate/este-un-sentiment-foarte-placut-sa-vezi-cum-pleaca-o-racheta-marturia-pilotului-roman-de-f-16-care-a-doborat-o-drona-in-estonia-3782185' };
SRC.sakala1905 = { s: 'Sakala, 19.05.2026', t: 'Sakala, 19.05.2026: Hävitajad lasid üle Võrtsjärve lennanud drooni alla', u: 'https://sakala.postimees.ee/8473800/havitajad-lasid-ule-vortsjarve-lennanud-drooni-alla' };
SRC.errValge = { s: 'ERR, 25.03.2026', t: 'ERR, 25.03.2026: Õhuväe ülem: drooni ei võetud maha, sest see oli Vene piirile liiga lähedal', u: 'https://www.err.ee/1609977624/ohuvae-ulem-drooni-ei-voetud-maha-sest-see-oli-vene-piirile-liiga-lahedal' };
// 15 September 2026, Lithuania. The Lithuanian headlines are described, not quoted.
SRC.lrtArmy26 = { s: 'LRT, 15.09.2026', t: 'LRT, 15.09.2026: Leedu relvajõudude teade pärast keskööd allatulistatud drooni kohta (leedu keeles)', u: 'https://www.lrt.lt/naujienos/lietuvoje/2/3053001/lietuvos-kariuomene-apie-po-vidurnakcio-numusta-drona-su-isvadomis-neskubesime' };
SRC.lrtShort26 = { s: 'LRT, 15.09.2026', t: 'LRT, 15.09.2026: ülevaade ööpäeva sündmustest pärast drooni allatulistamist (leedu keeles)', u: 'https://www.lrt.lt/naujienos/lietuvoje/2/3053257/lrt-trumpai-lietuvoje-numustas-dronas-kas-vyko-praejusia-para' };
SRC.dienaLT26 = { s: 'Diena.lt, 15.09.2026', t: 'Diena.lt (ELTA), 15.09.2026: kriisijuhtimiskeskuse juht Leetu lennanud droonist: see kestis umbes hea pool tundi (leedu keeles)', u: 'https://diena.lt/naujienos/lietuva/salies-pulsas/nkvc-vadovas-apie-i-lietuva-iskridusi-drona-tai-truko-apie-gera-pusvalandi-1774747' };
SRC.lrtExpl26 = { s: 'LRT, 15.09.2026', t: 'LRT, 15.09.2026: kaitseminister: allatulistatud droonis oli lõhkeaine, see tehti kahjutuks (leedu keeles)', u: 'https://www.lrt.lt/naujienos/lietuvoje/2/3053359/ministra-pasieke-naujausia-zinia-numustas-dronas-buvo-su-sprogmeniu-jis-neutralizuotas' };
SRC.lrtTv26 = { s: 'LRT, 15.09.2026', t: 'LRT, 15.09.2026: telesaate ülevaade drooni allatulistamisest, õhuväe ülema ja kaitseministri selgitused (leedu keeles)', u: 'https://www.lrt.lt/naujienos/lietuvoje/2/3053544/numusus-bepiloti-lietuva-ir-lenkija-zada-sutelkti-pajegas-tirdamos-dronu-incidentus' };
SRC.tv3Matutis26 = { s: 'TV3, 15.09.2026', t: 'TV3, 15.09.2026: Leedu õhuväe ülema selgitused drooni allatulistamise kohta (leedu keeles)', u: 'https://www.tv3.lt/1551423' };
SRC.lrtPres26 = { s: 'LRT, 16.09.2026', t: 'LRT, 16.09.2026: Nausėda: drone shot down over Lithuania was Russian Gerbera headed for Ukraine', u: 'https://www.lrt.lt/en/news-in-english/19/3054232/nauseda-drone-shot-down-over-lithuania-was-russian-gerbera-headed-for-ukraine' };
SRC.tv3Pres26 = { s: 'TV3, 16.09.2026', t: 'TV3, 16.09.2026: president õhuruumi rikkumistest: droonidel võidakse lasta kursilt kõrvale kalduda tahtlikult (leedu keeles)', u: 'https://www.tv3.lt/naujiena/lietuva/prezidentas-apie-oro-erdves-pazeidimus-dronams-galbut-samoningai-leidziama-nukrypti-nuo-kurso-n1551969' };
SRC.lrtKaunas26 = { s: 'LRT, 17.09.2026', t: 'LRT, 17.09.2026: kaitseminister: Kaišiadoryse rajoonis allatulistatud droon oli Vene oma, kuid selle sihtmärk ei olnud Leedu (leedu keeles)', u: 'https://www.lrt.lt/naujienos/lietuvoje/2/3055419/kaunas-kaisiadoriu-rajone-numustas-dronas-buvo-rusiskas-taciau-jo-taikinys-ne-lietuva' };
SRC.lrtPM26 = { s: 'LRT, 17.09.2026', t: 'LRT, 17.09.2026: peaminister: on oletus, et elektroonilise võitluse vahendid muutsid drooni teekonda (leedu keeles)', u: 'https://www.lrt.lt/naujienos/lietuvoje/2/3055233/premjeras-yra-prielaida-kad-elektromagnetines-kovos-priemones-pakeite-drono-trajektorija' };
SRC.aerotimeLT = { s: 'AeroTime, 06.08.2025', t: 'AeroTime, 06.08.2025: Russian drone that overflew Lithuania carried explosives', u: 'https://www.aerotime.aero/articles/russian-drone-overflew-vilnius-with-explosives-lithuania-urges-nato-response' };
SRC.lrtLT = { s: 'LRT, 17.09.2025', t: 'LRT, 17.09.2025: Lithuania: Russian drones that fell in July likely entered airspace accidentally', u: 'https://www.lrt.lt/en/news-in-english/19/2681175/lithuania-russian-drones-that-fell-in-july-likely-entered-airspace-accidentally' };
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
