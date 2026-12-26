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
  '25.03': ['mil2503', 'valitsus2503', 'lsm'], '27.03': ['err1202', 'upUL'], '31.03': ['errArold', 'err1202', 'err3103', 'pm3103'], '19.05': ['mil1905', 'err1202', 'err1905'],
  '03.06': ['kk569', 'err1202', 'tv3', 'vt'], '18.07': ['err1202'], '24.08': ['herem', 'errAakre', 'errAakre2'], '11.11': ['lvMod1111', 'err1202', 'err1111']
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

// Aakre: the minister's post lists the find among the incidents of 2026, but public sources date the crash to 24 August
// 2025 (ERR; the prosecutor's office, 23.12.2025). The author decided on 6.12.2026 to trust the public sources and on
// 7.12.2026 to keep Aakre on the map with that date, described from the public sources only. It stands at the place of
// the Europe list's entry, so that the two agree.
const AAKRE_NOTE = '<b>24.08.2025 Aakre.</b> 24. augustil 2025 varahommikul kukkus Aakre ja Koruste küla vahelisele põllule ründedroon ja plahvatas. Põllumees leidis rusud järgmisel päeval. Kaitsepolitsei hinnangul oli see Ukraina droon, mille Venemaa segamine kursilt kõrvale viis. Kaitsepolitsei ja prokuratuur lõpetasid uurimise 2025. aasta detsembris.';
{
  const k = inc.findIndex((i) => i.id === 'i0824');
  if (k < 0 || !/Aakre/.test(inc[k].note)) throw new Error('the Aakre incident has changed; check the decision of 6.12.2026');
  Object.assign(inc[k], {
    id: 'i250824', date: '2025-08-24', label: '24.08.2025', note: AAKRE_NOTE, src: ['errAakre', 'errAakre2', 'prok1223'],
    pins: [{ p: [26.21, 58.11], kind: 'crash', land: true }]
  });
  // two incidents of 2026 that the Defence Forces confirmed to ERR but the minister's post does not name (upkeep of
  // 14.12.2026, fifty-third language pass); their places are areas, so the marks are conditional
  inc.push(
    { id: 'i0503', date: '2026-05-03', label: '03.05', name: 'Peipsi ja Pihkva järv', pins: [{ p: [27.62, 57.98], kind: 'pass', land: false }],
      note: '<b>03.05 Peipsi ja Pihkva järv.</b> Kaitseväe kolonel Uku Aroldi sõnul puutus droon Eesti õhuruumi Peipsi ja Pihkva järve kohal, oli seal mõnda aega ja liikus praeguse teadmise järgi kahju tegemata tagasi Venemaale. ERR-i andmetel said ohuteavituse Võrumaa ja Ida-Virumaa.',
      src: ['errArold0305'] },
    { id: 'i0901', date: '2026-09-01', label: '01.09', name: 'Kagu-Eesti', pins: [{ p: [27.45, 57.8], kind: 'pass', land: true }],
      note: '<b>01.09 Kagu-Eesti.</b> Kaitseväe kolonel Uku Aroldi sõnul on droone liikunud paralleelselt Eesti ja Läti idapiiriga ning tulnud ka Eestisse, mistõttu käivitati häire. Kaitseväe teatel püsis droon piiriala lähedal. ERR Uudistele öelnud elanike sõnul jõudis see Põlvani; kaitsevägi seda ei kinnitanud.',
      src: ['errArold0109', 'errNewsPolva0109'] },
    // two days that no authority confirmed as entries at the time; they follow from official counts (checked 26.12.2026).
    // The minister (ERR, 2.12.2026): drones entered on 12 days, and on three occasions no alert was given (27 March, 18
    // July, Aakre). So nine entry days had an alert, and the Defence Forces gave exactly nine (Postimees, 4.12.2026): 25
    // and 31 March, 3 and 19 May, 3 June, 1 September, 11, 21 and 27 November. Not a proof: the minister also said that
    // alerts were given when drones in the end did not come. inferred: the texts and marks call these two likely.
    { id: 'i1121', date: '2026-11-21', label: '21.11', name: 'Virumaa', inferred: true, pins: [{ p: [27.12, 59.24], kind: 'pass', land: true }],
      note: '<b>21.11 Virumaa.</b> Kaitsevägi andis kell 4.42 Lääne- ja Ida-Virumaale ohuteavituse võimaliku drooniohu kohta. Oht möödus kell 6.49. Õhus olid Türgi hävitajad. <span class="x-tag">Taust</span> Kaitsevägi ei teatanud, et droon oleks sel hommikul Eesti õhuruumi sisenenud. On siiski tõenäoline, et droon jõudis Eesti õhuruumi. Kaitseministri sõnul sisenesid droonid Eesti õhuruumi 12 päeval ja kolmel korral jäi teavitus andmata. Jääb üheksa päeva, ja üheksa korda on kaitsevägi ohuteavituse andnud, ka sel hommikul. Kindel see ei ole: ministri sõnul on teavitus antud ka siis, kui droonid lõpuks siia ei jõudnud.',
      src: ['err2111', 'err1202', 'kv0412'] },
    { id: 'i1127', date: '2026-11-27', label: '27.11', name: 'Kagu- ja Lõuna-Eesti', inferred: true, pins: [{ p: [26.62, 57.93], kind: 'pass', land: true }],
      note: '<b>27.11 Kagu- ja Lõuna-Eesti.</b> Kaitsevägi andis kell 6.41 kuuele maakonnale ohuteavituse võimaliku õhuohu kohta. Oht möödus kell 7.24. Kaitseväe sõnul liikusid mehitamata õhusõidukid Eesti piiride lähistel ja piirkonda saadeti liitlaste hävitajad. <span class="x-tag">Taust</span> Kaitsevägi ei teatanud, et droon oleks sel hommikul Eesti õhuruumi sisenenud. On siiski tõenäoline, et droon jõudis Eesti õhuruumi: kaitseministri sõnul läbisid droonid seda 27. märtsist 27. novembrini. Kindel see ei ole: ministri sõnul on teavitus antud ka siis, kui droonid lõpuks siia ei jõudnud.',
      src: ['err2711', 'err1202', 'kv0412'] }
  );
  // places that a source names only as a lake, a bay or a corner of the country: their marks have a dashed outline (the
  // author's decision, 25.12.2026); every new incident without a village or a site belongs here
  const APPROX = { i0327: 0, i0331: 0, i0503: 0, i0718: 0, i0901: 0, i1121: 0, i1127: 0 };   // the index of the pin
  for (const [id, k] of Object.entries(APPROX)) {
    const e = inc.find((x) => x.id === id);
    if (!e || !e.pins[k]) throw new Error('no pin for an approximate place: ' + id);
    e.pins[k].approx = true;
  }
  inc.find((x) => x.id === 'i0503').pins[0].p = [27.45, 58.2];   // «Peipsi ja Pihkva järve kohal»: between the two, not at the southern one
  inc.sort((x, y) => x.date.localeCompare(y.date));
}
for (const i of inc) if (/joonis|lehel|\bleht\b/i.test(i.note + (i.more || ''))) throw new Error('an incident note still refers to the page: ' + i.id);
// 31 March has two places; each pin gets its own name, so that the map labels both (the review of 14.12.2026)
{
  const i = inc.find((x) => x.id === 'i0331');
  if (!i || i.pins.length !== 2 || i.name !== 'Peipsi järv ja Hammaste') throw new Error('the incident of 31 March has changed; check its pins');
  i.pins[0].name = 'Peipsi järv'; i.pins[1].name = 'Hammaste';
}

// --- what a threat alert means and what to do ---
a = html.indexOf('<summary>Lisateave: mida ohuteavitus tähendab ja kuidas tegutseda</summary>');
b = html.indexOf('<p class="x-src"', a);
let guide = html.slice(html.indexOf('<div class="x-body">', a) + '<div class="x-body">'.length, b);
guide = guide.replace(/ style="[^"]*"/g, '').replace(/class="x-cards x-two"/, 'class="cards"').replace(/class="x-card"/g, 'class="card"')
  .replace(/class="gp-label"/g, 'class="eyebrow"').replace(/class="x-ex"/g, 'class="ex"').replace(/\n\s+/g, '\n').trim();
if ((guide.match(/class="card"/g) || []).length !== 2) throw new Error('expected two alert levels');
// cell broadcast, planned for spring 2027 (ERR, 05.11.2026; upkeep of 14.12.2026, fifty-third language pass)
{
  const CH = 'Ohuteavitus saadetakse ohupiirkonnas viibijatele SMS-iga ja EE-ALARMi kaudu.';
  if (!guide.includes(CH)) throw new Error('the alert channels sentence has changed; check the upkeep of 14.12.2026');
  guide = guide.replace(CH, CH + ' ERR-i andmetel on välkteavitus plaanis ohuteavituskanalina kasutusele võtta 2027. aasta kevadel; katsetamise ajal võivad mõned Android-telefonid saada katseteateid.');
}
a = html.indexOf('<p>Üheksal korral on kaitsevägi andnud'); b = html.indexOf('</div>', a);
const AAKRE_OLD = 'Selle õhuruumi sisenemise aega ei teata ja seetõttu ei saanud õhuvägi teavitust anda.';
let record = html.slice(a, b).replace(/\n\s+/g, '\n').trim();
if (!record.includes(AAKRE_OLD)) throw new Error('the alert record on Aakre has changed; check the note of 6.12.2026');
// Aakre happened in 2025 by the public sources (see above), so the record dates it after the minister's words
record = record.replace(AAKRE_OLD, AAKRE_OLD + ' Avalike allikate järgi kukkus see droon 24. augustil 2025.');
if ((record.match(/<p>/g) || []).length !== 2) throw new Error('expected two paragraphs on the alerts given so far');
// Style pass of 22.12.2026 (a fresh editor; the author approves in the review round): exact sentence
// replacements in the alert texts and the incident notes. Each must apply exactly once.
const STYLE = [
  ["Eestis on õhuohu hoiatamisel kaks taset.", "Õhuohu hoiatustel on Eestis kaks ohutaset."],
  ["Seni on antud ainult esimest.", "Seni on antud ainult esimese taseme hoiatusi."],
  ["Antakse siis, kui plahvatusoht asustatud alal hinnatakse kõrgeks.", "See hoiatus antakse siis, kui plahvatusohtu asustatud alal hinnatakse kõrgeks."],
  ["31. märtsi öösel said hoiatuse esmalt Ida- ja Lääne-Virumaa elanikud ning hiljem ka teised maakonnad, sest droonid liikusid edasi.", "31. märtsi öösel said hoiatuse esmalt Ida- ja Lääne-Virumaa elanikud ning droonide edasi liikudes ka teiste maakondade elanikud."],
  ["Selle õhuruumi sisenemise aega ei teata ja seetõttu ei saanud õhuvägi teavitust anda.", "Millal see droon Eesti õhuruumi sisenes, ei ole teada, ja seetõttu ei saanud õhuvägi teavitust anda."],
  ["Kaitseväe kolonel Uku Aroldi sõnul puutus droon Eesti õhuruumi Peipsi ja Pihkva järve kohal, oli seal mõnda aega ja liikus praeguse teadmise järgi kahju tegemata tagasi Venemaale.", "Kolonel Uku Aroldi sõnul põikas droon Peipsi ja Pihkva järve kohal Eesti õhuruumi, oli seal mõnda aega ja liikus teadaolevalt kahju tegemata tagasi Venemaale."],
  ["ERR-i andmetel said ohuteavituse Võrumaa ja Ida-Virumaa.", "ERR-i andmetel said ohuteavituse inimesed Võrumaal ja Ida-Virumaal."],
  ["Droon hävitati Umbusi ja Kamari küla piirkonnas; selle tulistas alla Rumeenia õhukaitselennuk.", "Rumeenia hävitaja tulistas drooni Umbusi ja Kamari küla piirkonnas alla."],
  ["Õhuväe radar nägi seda 3. juunil, siis radaripilt kadus.", "Õhuväe radar nägi drooni 3. juunil, seejärel kadus see radarilt."],
  ["Kõrvalekaldumise põhjusele ei ole kellelgi tõestatud selgitust.", "Selle kohta, miks droon kursilt kõrvale kaldus, ei ole kellelgi tõendatud selgitust."],
  ["Kaitseväe sõnul laiendab ala liitlaste hävitajate püüdmisoperatsioon ning Eesti õhuruumis võib korraga olla mitu drooni.", "Kaitseväe sõnul võib ohuala laieneda liitlaste hävitajate droonitõrjeoperatsiooni käigus ning Eesti õhuruumis võib korraga olla mitu drooni."],
  ["ERR Uudistele öelnud elanike sõnul jõudis see Põlvani; kaitsevägi seda ei kinnitanud.", "ERR-iga rääkinud elanike sõnul jõudis see Põlvani; kaitsevägi seda ei kinnitanud."],
  ["3. juunil 2026 nägi õhuväe radar Eesti õhuruumi sisenenud drooni, seejärel radaripilt kadus.", "3. juunil 2026 märkas õhuväe radar Eesti õhuruumi sisenenud drooni, mis seejärel radarilt kadus."],
  ["Droone kukub Leedus, Lätis ja Eestis; Eestis tabab üks neist 25. märtsil Auvere elektrijaama korstnat.", "Droone kukub Leedus, Lätis ja Eestis. 25. märtsil tabab üks neist Auvere elektrijaama korstnat."],
  ["Samal päeval jagab kanal väidet, et NATO riigid osalesid rünnakus ja et see annab põhjuse sõjaks.", "Samal päeval edastab kanal väite, et NATO riigid osalesid rünnakus, ja avaldab arvamust, et see annaks põhjuse sõjaks."],
  ["Venemaa välisministeeriumi pressiesindaja ütleb, et Balti riike on hoiatatud ja et kui nad hoiatust kuulda ei võta, tuleb neil vastusega arvestada.", "Venemaa välisministeeriumi pressiesindaja ütleb, et Balti riike on hoiatatud: kui nad hoiatust kuulda ei võta, tuleb neil vastusega arvestada."],
  ["Eesti välisministeerium annab Venemaa asjurile noodi ja nõuab valeväidete ja ähvarduste lõpetamist.", "Eesti välisministeerium annab Venemaa asjurile üle noodi ja nõuab, et Venemaa lõpetaks valeväidete levitamise ja ähvardamise."],
  // ERR's «väitega ei nõustunud 31 protsenti» can be read in two ways; the last pair of this table gives the survey's own words
  [" 31 protsenti sellega ei nõustunud ja 25 protsenti ei osanud seisukohta öelda.", ""],
  ["Linnulennult on lähimast Ukraina alast Leningradi oblastis asuva Ust-Luga sadamani umbes 860 kilomeetrit.", "Ust-Luga sadam asub Leningradi oblastis, Ukraina lähimast punktist linnulennult umbes 860 kilomeetri kaugusel."],
  ["Kaitseministri andmetel on Eesti õhuruumi sisenenud 39 drooni tuhandetest, enamik vaid minutiteks.", "Kaitseministri andmetel on tuhandetest droonidest Eesti õhuruumi sisenenud 39, enamik vaid minutiteks."],
  ["Balti uuriva ajakirjanduse keskus Re:Baltica on jälginud, kuidas väide märtsis sündis.", "Balti uuriv väljaanne Re:Baltica on uurinud, kuidas väide märtsis sündis."],
  ["Üksteist päeva hiljem hoiatas Venemaa välisministeeriumi pressiesindaja Balti riike võimaliku Venemaa vastuse eest.", "Üksteist päeva hiljem hoiatas Venemaa välisministeeriumi pressiesindaja Balti riike võimaliku vastuse eest."],
  // Style pass, section 5 (22.12.2026): sensors.
  ["kuid kuuleb mõne kilomeetri kaugusele", "kuid kuuleb ainult mõne kilomeetri kaugusele"],
  ["seega vajab ta teiselt sensorilt suunda", "seega peab mõni teine sensor näitama kaamerale suunda"],
  ["<p>Kaitseministri sõnul parandab olukorda lähiajal täiendavate sensorite kasutuselevõtt: täiendavate radarite ja akustiliste sensorite hankimine ning rakendamine parandab seda märkimisväärselt. Ta lisab, et samal põhjusel on näiteks Lätil juba praegu veidi parem olukorrateadlikkus.</p>", "<p>Kaitseministri sõnul paraneb olukord lähiajal märkimisväärselt, kui hangitakse ja võetakse kasutusele lisaradareid ja akustilisi sensoreid. Samal põhjusel olevat näiteks Lätil juba praegu veidi parem olukorrateadlikkus ehk pilt sellest, mis õhus toimub.</p>"],
  ["Õhuväe radar nägi drooni 3. juunil, seejärel kadus see radarilt. Plaani küla elanik leidis drooni heina niites 10. juunil.", "Plaani küla elanik leidis 10. juunil heina niites drooni. Toonase kaitseministri sõnul võib see olla sama droon, mille kaitseväe radarid tuvastasid 3. juuni varahommikul."],
  ["<p>3. juunil 2026 märkas õhuväe radar Eesti õhuruumi sisenenud drooni, mis seejärel radarilt kadus. Droon oli kukkunud Rõuge valda Plaani külla heinamaale, kuid seda ei teatud. Kohalik elanik leidis selle nädal hiljem heina niites. Kaitsepolitsei sõnul", "<p>2026. aasta 3. juuni varahommikul märkasid kaitseväe radarid Eesti õhuruumis võimalikku drooni, kuid siis jälg kadus. Politseipatrullid ei leidnud kohapealt midagi. Nädal hiljem leidis kohalik elanik Rõuge vallas Plaani külas heina niites alla kukkunud drooni. Toonase kaitseministri sõnul võib see olla sama droon. Kaitsepolitsei sõnul"],
  ["Avalike allikate järgi kukkus see droon 24. augustil 2025.</p>", "Avalike allikate järgi kukkus see droon 24. augustil 2025.</p>\\n<p>Kaitseväe teatel ei antud teavitust ka ööl vastu 25. märtsi 2026. Ministri nimetatud kolme korra hulgas seda ööd ei ole. Kella 2 ja 3 paiku läbis mitu tundmatut drooni Soome lahe kohal Eesti õhuruumi kirdenurga. Inimesi need ei ohustanud ja teavitus otsustati andmata jätta. Kell 3.43 tabas Auvere elektrijaama korstnat droon, mis oli üle Narva jõe Eestisse jõudnud vaid mõni minut varem, ja teavitust ei jõutud anda.</p>"],
  ["Kaitseministri sõnul on avalikkust alati teavitatud kõigist teadaolevatest Eesti õhuruumi sattunud Ukraina droonidest.", "Kaitseministri sõnul on avalikkusele alati teada antud kõigist teadaolevatest Eesti õhuruumi sattunud Ukraina droonidest."],
  ["2026. Ministri nimetatud kolme korra hulgas seda ööd ei ole. Kella 2 ja 3 paiku", "2026. Kella 2 ja 3 paiku"],
  ["Kaitseministri sõnul jäi teavitus andmata kolmel korral.", "Kaitseminister Martin Heremi sõnul jäi teavitus andmata kolmel korral."],
  ["Novembris ütles kaitseminister, et hoiatused", "Novembris ütles kaitseminister Martin Herem, et hoiatused"],
  ["Auvere elektrijaama korstnat droon, mis", "Auvere elektrijaama korstent droon, mis"],
  ["Droon tabas Auvere elektrijaama korstnat.", "Droon tabas Auvere elektrijaama korstent."],
  ["tabab üks neist Auvere elektrijaama korstnat.", "tabab üks neist Auvere elektrijaama korstent."],
  ["Toonase kaitseministri sõnul võib see olla sama droon, mille", "Toonase kaitseministri Hanno Pevkuri sõnul võib see olla sama droon, mille"],
  ["Toonase kaitseministri sõnul võib see olla sama droon. Kaitsepolitsei", "Toonase kaitseministri Hanno Pevkuri sõnul võib see olla sama droon. Kaitsepolitsei"],
  ["Kaitseminister ütleb riigikogus", "Kaitseminister Martin Herem ütleb riigikogus"],
  ["Kaitseministri andmetel on tuhandetest droonidest", "Kaitseminister Martin Heremi andmetel on tuhandetest droonidest"],
  ["Kaitseministri sõnul oli droon Eesti õhuruumis väga lühikest aega", "Kaitseminister Martin Heremi sõnul oli droon Eesti õhuruumis väga lühikest aega"],
  ["Kaitseministri sõnul paraneb olukord lähiajal", "Kaitseminister Martin Heremi sõnul paraneb olukord lähiajal"],
  ["Venemaa elektroonilist segamist, kuid segatud droon ei ole sama mis juhitud droon.", "Venemaa elektroonilist sõjapidamist, kuid eksitatud droon ei ole sama mis juhitud droon."],
  ["mille Venemaa segamine kursilt kõrvale viis.", "mille viis kursilt kõrvale Venemaa GPS-segamine ja muu elektrooniline võitlus."],
  // the question and the figures from the survey report itself, p. 55 (the author's wish, 25.12.2026)
  ["Riigikantselei tellitud Emori küsitluses pidas 2026. aasta juunis 44 protsenti elanikest Venemaa mõjutustegevuseks väidet, nagu lubaks Eesti kasutada oma õhuruumi Venemaa ründamiseks.", "Riigikantselei tellitud Emori uuringus küsiti 2026. aasta juunis 1319 Eesti elanikult, kuivõrd nad nõustuvad lausega «Väited, et Eesti lubab Ukrainal kasutada oma õhuruumi droonirünnakuteks, on osa Venemaa mõjutustegevusest». Nõus oli 44 protsenti (28 täiesti ja 16 pigem nõus) ja nõus ei olnud 31 protsenti. 25 protsenti ei osanud öelda. Rahvuse järgi erinesid vastused oluliselt: eestlastest oli nõus 56, nõus ei olnud 23 ja öelda ei osanud 21 protsenti, muust rahvusest vastajatest vastavalt 19, 46 ja 34 protsenti. Vastustest ei selgu, kas inimesed peavad väidet ennast õigeks."]
];
const styleUsed = new Set();
// The same for the incidents abroad and for the drone types (style pass, section 6, 22.12.2026). Each has a table of its
// own, so that a pair cannot change the same words in another text.
const STYLE_ABROAD = [
  ["Gerbera-tüüpi droon kahe kilo lõhkeainega lendas üle Vilniuse", "Gerbera-tüüpi droon, milles oli kaks kilo lõhkeainet, lendas üle Vilniuse"],
  ["Tundmatud droonid sulgesid lennujaama mitmeks tunniks.", "Tundmatute droonide tõttu suleti lennujaam mitmeks tunniks."],
  ["lennanud droone, rususid ei leitud.", "lennanud droone, kuid rususid ei leitud."],
  ["Droon lendas mitu tundi sügaval Rumeenia kohal", "Droon lendas mitu tundi Rumeenia sisemaa kohal"],
  ["Läti kinnitas rusude põhjal Ukraina päritolu.", "Läti kinnitas rusude põhjal, et droon oli Ukraina oma."],
  ["Üks tuvastati kui An-196 Ljutõi; selle lõhkemata lõhkepea", "Üks neist osutus An-196 Ljutõiks ja selle lõhkemata lõhkepea"],
  ["Kaks Venemaalt sisenenud drooni kukkus alla; üks plahvatas naftahoidlas ja kahjustas tühje mahuteid. Peaminister Siliņa kaotas BNN-i andmetel usalduse kaitseminister Sprūdsi vastu droonijuhtumite käsitlemise pärast ja nõudis tema lahkumist; Sprūds astus tagasi 10. mail. Al Jazeera andmetel astus peaminister mai keskel tagasi, kui üks koalitsioonipartner, Sprūdsi erakond, võttis talt toetuse. 28. mail kinnitas Saeima uue valitsuse.", "Kaks Venemaalt tulnud drooni kukkusid alla. Üks neist plahvatas naftahoidlas ja kahjustas tühje mahuteid. Uudisteportaali BNN andmetel kaotas peaminister Siliņa usalduse kaitseminister Sprūdsi vastu selle pärast, kuidas droonijuhtumitega tegeldi, ja nõudis tema lahkumist. Sprūds astus tagasi 10. mail. Al Jazeera andmetel astus peaminister mai keskel tagasi, kui üks koalitsioonipartner, Sprūdsi erakond, talt toetuse võttis. 28. mail kinnitas Läti Seim uue valitsuse."],
  ["kahjustas kahte hoonet; teadete järgi Ukraina peibutusdroon.", "kahjustas kahte hoonet. Teadete järgi oli see Ukraina peibutusdroon."],
  ["Balti õhuturbe Rumeenia F-16 tulistas drooni alla. Esimene allatulistamine Eesti kohal.", "Balti õhuturbes osalev Rumeenia F-16 tulistas drooni alla. See juhtus Eesti kohal esimest korda."],
  ["Balti õhuturbe Prantsuse Rafale tulistas alla Venemaalt sisenenud drooni; teadete järgi Ukraina peibutusdroon.", "Balti õhuturbes osalev Prantsuse Rafale tulistas alla Venemaalt tulnud drooni. Teadete järgi oli see Ukraina peibutusdroon."],
  ["Esimene allatulistamine Rumeenia kohal pärast kümneid sissetunge.", "See juhtus Rumeenia kohal esimest korda, kuigi õhuruumi oli enne rikutud kümneid kordi."],
  ["Rumeenia poolt sisenenud droon plahvatas põllul gaasijuhtme kompressorjaama lähedal. Kaitseministeeriumi hinnangul tõenäoliselt Ukraina peibutusdroon Maya.", "Rumeenia suunalt tulnud droon plahvatas põllul gaasijuhtme kompressorjaama lähedal. Kaitseministeeriumi hinnangul oli see tõenäoliselt Ukraina peibutusdroon Maya."],
  ["tulistas alla Venemaalt sisenenud drooni; arvatavasti Ukraina oma.", "tulistas alla Venemaalt tulnud drooni. Arvatavasti oli see Ukraina droon."],
  ["NATO õhuturbe Hispaania F-18 tulistas alla Moldova poolt sisenenud drooni; aasta neljas allatulistamine Rumeenias.", "NATO õhuturbes osalev Hispaania F-18 tulistas alla Moldova suunalt tulnud drooni. See juhtus Rumeenia kohal sel aastal neljandat korda."],
  ["neljas rajoonis; põlesid põllud ja kahju said põllumajandushooned.", "neljas rajoonis. Põlesid põllud ja kahjustada said põllumajandushooned."],
  ["kuulus see Peterburi piirkonna rünnakusse.", "oli see osa rünnakust Peterburi piirkonna vastu."],
  ["Peibutusdroon viie kilo lõhkeainega. Radarijälg kadus 3. juunil; elanik leidis drooni heinamaalt 10. juunil.", "Kohalik elanik leidis 10. juunil heinamaalt peibutusdrooni, milles oli viis kilo lõhkeainet. Radarilt oli droon kadunud 3. juunil."],
  ["Itaalia hävitaja rakett Leedus ei tabanud.", "Leedu kohal lasi Itaalia hävitaja drooni pihta raketi, kuid see läks mööda."],
  ["\"Kaks drooni kukkus alla. ", "\"Kaks drooni kukkusid alla. "],
  ["Kaks drooni kukkus alla: üks põllule", "Kaks drooni kukkusid alla: üks põllule"],
  ["Itaalia Eurofighter tulistas alla Venemaalt tulnud drooni. Arvatavasti oli see Ukraina droon.", "Itaalia Eurofighter tulistas alla Valgevenest tulnud drooni. Läti relvajõudude teatel oli see Ukraina droon."],
  ["Radarilt oli droon kadunud 3. juunil.", "See võib olla sama droon, mille kaitseväe radarid tuvastasid 3. juunil."],
  ["Leedu kohal lasi Itaalia hävitaja drooni pihta raketi, kuid see läks mööda.", "Leedu kohal lasi liitlaste hävitaja drooni pihta raketi, kuid see läks mööda."],
  ["Droon tabas elektrijaama korstnat.", "Droon tabas elektrijaama korstent."],
  ["Kaitseministri sõnul kuulusid Eesti õhuruumi sisenenud droonid", "Kaitseminister Martin Heremi sõnul kuulusid Eesti õhuruumi sisenenud droonid"],
  ["Kaks Venemaalt tulnud drooni kukkusid alla. Üks neist plahvatas naftahoidlas ja kahjustas tühje mahuteid. Uudisteportaali BNN andmetel kaotas peaminister Siliņa usalduse kaitseminister Sprūdsi vastu selle pärast, kuidas droonijuhtumitega tegeldi, ja nõudis tema lahkumist. Sprūds astus tagasi 10. mail. Al Jazeera andmetel astus peaminister mai keskel tagasi, kui üks koalitsioonipartner, Sprūdsi erakond, talt toetuse võttis. 28. mail kinnitas Läti Seim uue valitsuse.", "Kaks Venemaalt tulnud drooni kukkusid samasse naftahoidlasse, plahvatasid ja kahjustasid tühje mahuteid. Kolmas lendas Venemaale tagasi. Läti relvajõudude teatel olid need Ukraina droonid, mis sattusid Lätti Venemaa elektroonilise võitluse mõjul. 10. mail astus kaitseminister Andris Sprūds peaminister Evika Siliņa nõudel tagasi. Siliņa põhjendas seda droonijuhtumite ja kaitsevaldkonna üldise olukorraga. 14. mail astus tagasi ka Siliņa, sest Sprūdsi erakond teda enam ei toetanud."],
  ["Droon kukkus järve ja plahvatas. Sensorid selle sisenemist ei märganud ja hoiatust ei antud.", "Droon kukkus järve ja plahvatas. Relvajõudude sensorid ei tuvastanud, et droon õhuruumi sisenes. Mõningaid märke oli, kuid relvajõudude sõnul neist hoiatuseks ei piisanud. Drooni päritolu ei ole teada."],
  ["Balti õhuturbes osalev Prantsuse Rafale tulistas alla Venemaalt tulnud drooni. Teadete järgi oli see Ukraina peibutusdroon.", "Balti õhuturbe Prantsuse hävitaja Rafale tulistas alla Läti õhuruumi sisenenud drooni. See oli esimene Läti kohal alla tulistatud droon. Rusude otsimine lõpetati järgmisel päeval tulemusteta. Drooni tüüp ja päritolu ei ole teada."],
  ["Läti relvajõudude teatel liikus droon riigipiiri vahetus läheduses ja oli lühikest aega Läti territooriumil. Kell 2.30 anti Ludza piirkonnas oranž õhuohu hoiatus, mis lõppes kell 2.55. Aktiveeriti NATO Balti õhuturbe hävitajad ja relvajõud kasutasid püüdurdrooni, mis naasis pärast lendu stardipaika. Drooni päritolu relvajõud ei nimetanud.", "Läti relvajõudude teatel liikus droon otse riigipiiri ääres ja oli lühikest aega Läti kohal. Ludza piirkonnas kehtis kell 2.30–2.55 oranž õhuohu hoiatus. Kaasati NATO Balti õhuturbe hävitajad ja relvajõud kasutasid püüdurdrooni, mis naasis pärast lendu stardipaika. 30. novembril teatasid relvajõud, et põgusa vaatluse järgi oli droon tõenäoliselt Ukraina päritolu, kuid kindlalt ei saa seda kinnitada."],
  ["Valgevenest tulnud Gerbera-tüüpi droon, milles oli kaks kilo lõhkeainet, lendas üle Vilniuse ja kukkus sõjaväe harjutusväljale.", "Valgevenest tulnud droon, mida viimati nähti Vilniuse lähedal, kukkus sõjaväe harjutusväljale ja leiti alles neli päeva hiljem. Selles oli umbes kaks kilo lõhkeainet, mis ei plahvatanud ja tehti kohapeal kahjutuks. Leedu peaprokuröri sõnul oli see arvatavasti Gerbera-tüüpi droon. Riikliku kriisijuhtimiskeskuse esialgse hinnangu järgi saatis Venemaa drooni Ukraina suunas ja Leetu sattus see kogemata."],
  ["Valgevene kaudu saabunud Vene droon kukkus alla.", "Valgevenest tulnud Shahed-tüüpi Vene droon kukkus lagedale väljale. Lõhkepea ei plahvatanud ja Läti relvajõud tegid selle kahjutuks. Relvajõudude juhataja sõnul oli droon suunatud Ukraina, mitte Läti vastu."],
  ["Tundmatute droonide tõttu suleti lennujaam mitmeks tunniks. Samal ajal nähti droone Oslo lennujaama juures.", "Pärast teateid droonidest suleti lennujaam ligi neljaks tunniks. Samal ööl suleti samal põhjusel ka Oslo lennujaam. Taani politsei ei suutnud tõendada ega välistada, et Kopenhaageni lennujaama kohal oli droone, ja lõpetas uurimise 2026. aasta juunis. Norra politsei ei suutnud tuvastada, kas Oslos droone oli, ja lõpetas uurimise 2025. aasta novembris, sest tõenditest ei piisanud."],
  ["Droon kukkus linna ja kahjustas kahte hoonet. Teadete järgi oli see Ukraina peibutusdroon.", "Droon kukkus varahommikul linna ja kahjustas eri allikate järgi kahte kuni viit maja. Vigastatuid ei olnud. Üks Türgi ajaleht kirjutas, et see oli Ukraina peibutusdroon Maya. Ülevaate koostamisel ei leitud ühegi ametiasutuse teadet drooni päritolu kohta."],
  ["Sõdurid tulistasid baasi kohal lennanud droone, kuid rususid ei leitud. Eindhoveni lennujaam oli mitu tundi suletud.", "Hollandi kaitseministeeriumi teatel lendasid 21. ja 22. novembri õhtul lennubaasi kohal droonid ja esimesel õhtul püüdsid õhuväelased neid alla tulistada. Teisel õhtul peatati pärast teateid droonidest ka Eindhoveni lennujaama lennuliiklus umbes kaheks tunniks. 2026. aasta jaanuaris teatas sõjaväepolitsei, et ei ole leitud ühtegi drooni ega kahtlusalust. Ministeeriumi teatele sõltumatut kinnitust ei leitud ja droonide päritolu ei ole teada."],
  ["Türgi F-16 tulistas alla Musta mere kohalt lähenenud kontrollimatu drooni.", "Türgi hävitaja F-16 tulistas alla drooni, mis tuli Musta mere kohalt ja oli kaitseministeeriumi teatel kontrolli alt väljunud. Ajalehe Yeni Şafak andmetel juhtus see asustamata alal Elmadaği ja Çankırı vahel. Ministeerium ei öelnud, kelle droon see oli, kuid nõudis nii Ukrainalt kui ka Venemaalt suuremat ettevaatust."],
  ["Nõukogude päritolu luuredroon Tu-141 lendas üle Rumeenia ja Ungari ning kukkus pealinna. Ukraina ja Venemaa eitasid mõlemad seotust.", "Nõukogude päritolu luuredroon Tu-141 kukkus Zagrebis Jaruni linnaossa. Rumeenia kaitseministeeriumi teatel tuli see Ukrainast. Zagrebisse lendas see üle Rumeenia ja Ungari. Horvaatia uurijate sõnul oli droonil lennukipomm, mis kukkumisel plahvatas, ja kahjustada sai 96 sõidukit. Nii Ukraina kui ka Venemaa eitasid seotust ja avalikult ei ole teada, kelle droon see oli."],
  ["Droone nähti lennubaasi ja teiste sõjaväeobjektide kohal.", "Ühel nädalavahetusel teatati kolm korda droonidest lennubaasi kohal, samuti Leopoldsburgi ja Marche-en-Famenne’i sõjaväealadel. Kaitseminister Theo Franckeni teatel oli ühel neist õhtutest baasi kohal kolm kahtlast drooni, kuid kätte ei saadud ei droone ega nende juhte. 2026. aasta aprillis uuris föderaalprokuratuur umbes 40 juhtumit üle Belgia ega olnud veel järeldusteni jõudnud. Ringhäälingu VRT andmetel ei olnud siis selge seegi, kas üldse oli tegu droonidega."],
  ["Droon kukkus öösel põllule ja plahvatas. Radarid seda ei märganud.", "Droon kukkus öösel maisipõllule ja plahvatas. Kaitseminister Władysław Kosiniak-Kamysz nimetas seda Vene drooniks ja ütles, et radarid ei olnud õhuruumi rikkumist märganud. Lublini prokuratuur pidas tõenäoliseks, et droon tuli Valgevenest."],
  ["Õhuruum suleti, kui Shahed-tüüpi droon liikus pealinna suunas. Presidendi sõnul rikkus päeva jooksul õhuruumi mitu Vene drooni.", "Shahed-tüüpi droon lendas üle Moldova pealinna Chișinău ja plahvatas Cheltuitori küla lähedal. Riigi õhuruum suleti ajutiselt. Kaitseministeeriumi andmetel plahvatas sel päeval kokku neli drooni ja veel kahest kohast leiti droonide rususid. President Maia Sandu sõnul rikkus õhuruumi mitu Vene drooni, üks neist pealinna kohal."],
  ["Venemaa rünnaku ajal Ukrainale plahvatasid droonid Moldova neljas rajoonis. Põlesid põllud ja kahjustada said põllumajandushooned.", "Viis lennuvahendit plahvatas Moldova neljas rajoonis ajal, mil Venemaa ründas Ukrainat. Viga ei saanud keegi, kuid kahes kohas puhkes maastikupõleng ja ühel hoonel purunesid aknad. Kaitseministeerium teatas samal päeval, et plahvatas kolm raketti ja kaks drooni, novembris aga nimetas neid kõiki droonideks. Politsei leidis uuritud kohtadest osi, mis sarnanesid Vene tiibraketi S8000 «Banderol» omadega."],
  ["Kaubalaev HS Dignity uppus pärast droonirünnakut Krapetsi küla lähedal. Viis meeskonnaliiget päästeti ja 11 jäi kadunuks. Samal ööl tabasid droonid ka teist laeva. Peaminister Radevi sõnul ei ole selgeid tõendeid, kes on neis rünnakutes süüdi, kuid loogiliselt võttes on tulemus Venemaale kasulik.", "Kaubalaev HS Dignity uppus pärast droonirünnakut Krapetsi külast 17 meremiili ida pool, väljaspool Bulgaaria territoriaalmerd. Viis meeskonnaliiget päästeti ja 11 jäi kadunuks. Kaitseministri sõnul olid droonid eeldatavasti Vene omad, kuid peaminister ütles, et kindlaid tõendeid selle kohta ei ole. Samal ööl tabasid droonid ka laeva Chelsea 3. Selle rünnaku uurijad ei teadnud detsembris veel, kelle droonid need olid."],
  ["Bulgaaria peaministri teatel ründasid mere- ja õhudroonid kaht laeva umbes 70 meremiili kaugusel rannikust, Bulgaaria majandusvööndis. Üks neist, Alfa Watan, uppus. Peaminister nimetas seda täiesti vastuvõetamatuks rünnakuks.", "Mere- ja õhudroonid ründasid öösel kaht kaubalaeva umbes 70 meremiili kaugusel Bulgaaria rannikust. Üks neist, Alfa Watan, uppus ja meeskonnast ei leitud kedagi. Rahvusringhäälingu BNT andmetel oli laeval 12 meremeest, Süüria ametniku sõnul 10. Ukraina president süüdistas rünnakus Venemaad, kuid Bulgaaria ei olnud oma välisministri sõnul seda kinnitanud."],
  ["Rumeenia suunalt tulnud droon plahvatas põllul gaasijuhtme kompressorjaama lähedal. Kaitseministeeriumi hinnangul oli see tõenäoliselt Ukraina peibutusdroon Maya.", "Rumeenia poolt tulnud droon plahvatas 100 m kaugusel piirist ja umbes kilomeetri kaugusel gaasijuhtme kompressorjaamast, kuid viga ei saanud keegi. Kaks päeva hiljem ütles Bulgaaria kaitseminister sõjaväeluure esialgsele ettekandele viidates, et see oli Ukrainas valmistatud peibutusdroon Maya. 14. augustil ootas Bulgaaria Ukrainalt veel vastust küsimusele, kas droon startis sealt. Ministri sõnul ei väitnud Bulgaarias keegi, et see saadeti riiki tahtlikult."],
  ["Ukraina õhutõrje tulistas alla Venemaa raketi, mille rusud kukkusid Naslavcea külla ja purustasid majade aknaid. Viga ei saanud keegi. Moldova saatis välja Venemaa diplomaadi.", "Rakett kukkus Naslavcea küla põhjaserva ja purustas majade aknaid, kuid viga ei saanud keegi. Siseministeeriumi esimese teate järgi oli selle alla tulistanud Ukraina õhutõrje. Pärast sõjaväelaste ärakuulamist ütles parlamendikomisjoni juht, et see oli Venemaal valmistatud tiibrakett Kalibr, kuid allakukkumise põhjust ei õnnestunud kindlaks teha. Moldova saatis välja ühe Venemaa saatkonna töötaja."],
  ["Vene droonide rususid on Ukraina Doonau-sadamate vastaskaldalt leitud korduvalt alates 2023. aasta septembrist.", "Ukraina Doonau-sadamate vastaskaldalt on droonide rususid leitud korduvalt alates 2023. aasta septembrist. Rumeenia kaitseministeeriumi teatel olid 2024. aasta juulis Plauru lähedalt leitud rusud Vene Geran-tüüpi drooni omad. 2026. aasta oktoobris teatas ministeerium, et Plauru lähedal kukkus alla ese, mis võis olla droon. Selle päritolu ministeerium ei nimetanud."],
  ["Vene droon lendas läbi Moldova ja Rumeenia õhuruumi ning kukkus Moldovas põllule.", "Droon tuli Ukraina poolt Moldovasse, lendas Rumeeniasse ja sealt tagasi ning kukkus Mihăileni küla lähedal alla ja plahvatas. Viga ei saanud keegi. Moldova politsei teatel oli droonil lõhkelaeng ja reaktiivmootor ning selle osad sarnanesid Geran-tüüpi drooni omadega. Politsei ega kaitseministeerium ei öelnud otse, kelle droon see oli."],
  ["Droon lendas mitu tundi Rumeenia sisemaa kohal ja kukkus elumaja õuele.", "Droon kukkus elumaja õuele Puiești külas, üle 50 km kaugusel riigipiirist. Viga ei saanud keegi. Rumeenia kaitseminister nimetas seda Vene drooniks ja ütles, et esialgse hinnangu järgi lõhkeainet selles ei olnud. Tema sõnul oli see tõenäoliselt sama droon, mida hävitajad olid hommikul jälitanud, kuid mitte alla tulistanud."],
  ["Nii Ukraina kui ka Venemaa eitasid seotust ja avalikult ei ole teada, kelle droon see oli.", "Nii Ukraina kui ka Venemaa eitasid seotust. Horvaatia on uurimise andmed salastanud ja avalikkus ei tea, kelle droon see oli."],
  ["mis sattusid Lätti Venemaa elektroonilise võitluse mõjul.", "mis sattusid Venemaa elektroonilise sõjategevuse mõjul Lätti."],
  ["mille Venemaa segamine kursilt kõrvale viis.", "mille viis kursilt kõrvale Venemaa GPS-segamine ja muu elektrooniline võitlus."]
];
const STYLE_TYPES = [
  ["Sõna «droon» katab väga erinevaid lennuvahendeid.", "Droonideks nimetatakse väga erinevaid lennuvahendeid."],
  ["Soomes tuvastati üks alla kukkunud droonidest kui An-196, Leedus kui FP-1.", "Üks Soomes alla kukkunud droonidest osutus An-196-ks ja Leedus alla kukkunud droon FP-1-ks."],
  ["Propellerdrooni jaoks mõeldud püüdurdroon jääb sellele alla. Kaitseministri sõnul on õhutõrje tõhusus nende vastu väiksem.", "Propellerdroonide tõrjeks mõeldud püüdurdroon ei jõua sellele järele. Kaitseministri sõnul on õhutõrje reaktiivdroonide vastu vähem tõhus."],
  ["Eesti ettevõtte Alatyr Group P4P on", "Eesti ettevõtte Alatyr Group toode P4P on"],
  ["lendasid sellised droonid koondloendi järgi Rumeenia ja Moldova kohal.", "lendasid sellised droonid ingliskeelses Vikipeedias loetletud juhtumite järgi Rumeenia ja Moldova kohal."],
  ["Soomest Porvoo rannast leiti 2026. aasta septembris Vene luuredroon Geoscan 701.", "Soomes leiti 2026. aasta septembris Porvoo lähedal rannalt Vene päritolu kaardistusdroon Geoscan 701."],
  ["on Kaitseministeeriumi ülevaate järgi tarnitud", "on Kaitseministeeriumi andmetel tarnitud"],
  ["Maksab tuhandeid, õhutõrjerakett sadu tuhandeid.", "Maksab tuhandeid dollareid, õhutõrjerakett sadu tuhandeid."],
  ["Seepärast peab kaitseminister püüdurdroone", "Seepärast pidas kaitseminister püüdurdroone"],
  ["Venemaa Orlan-10 on kukkunud Rumeenias ja Türgis. Soomes leiti 2026. aasta septembris Porvoo lähedal rannalt Vene päritolu kaardistusdroon Geoscan 701.", "Venemaa Orlan-10, mida on leitud Türgist ja fotode järgi otsustades ka Rumeeniast."],
  ["Ukraina Sting: kuni 315 km/h, umbes 2000 kuni 2500 dollarit.", "Ukraina Sting: tootja nimetab suurimaks kiiruseks ühel veebilehel 280, teisel 340 km/h; hind on umbes 2000 kuni 2500 dollarit."],
  ["Lennukaugus on 1000 kuni üle 2000 km, kiirus umbes 140 kuni üle 185 km/h, lõhkepea 50 kuni 120 kg.", "Lennukaugus on mudeliti umbes 900 kuni 3400 km ja lõhkepea kaalub 15 kuni 90 kg. Aeglasemad lendavad umbes 140, kiiremad üle 185 km/h."],
  ["Venemaa Geran-2 ehk Shahed-136. Üks Soomes", "Venemaa Geran-1 ehk Shahed-131 ja Geran-2 ehk Shahed-136. Üks Soomes"],
  ["Kaitseministri sõnul on õhutõrje reaktiivdroonide vastu", "Kaitseminister Martin Heremi sõnul on õhutõrje reaktiivdroonide vastu"],
  ["Peibutise ja ründedrooni piir on seega hägune, nagu näitas ka Rõugest leitud lõhkeainega peibutusdroon.", "Peibutist ja ründedrooni ei saa seega alati selgelt eristada. See ei käi ainult Vene droonide kohta: kaitsepolitsei sõnul oli Rõugest leitud droon Ukraina peibutusdroon, mille küljes oli viis kilogrammi lõhkeainet."],
  ["Kaitseministri sõnul on püüdurdroonid Eestis olemas", "Kaitseminister Martin Heremi sõnul on püüdurdroonid Eestis olemas"],
  ["Seepärast pidas kaitseminister püüdurdroone", "Seepärast pidas kaitseminister Martin Herem püüdurdroone"],
  ["mida õhutõrje peab eristama ja millega droone tõrjutakse.</p>", "mida õhutõrje peab eristama ja millega droone tõrjutakse. Võrdluseks on lisatud õhupall.</p>"],
  // the cards of naval and ground drones (26.12.2026)
  ['<p>Droonideks nimetatakse väga erinevaid lennuvahendeid. Eestisse on sattunud kaugmaa ründedroonid ja neid saatvad peibutusdroonid. Teised tüübid aitavad mõista, mida õhutõrje peab eristama ja millega droone tõrjutakse. Võrdluseks on lisatud õhupall.</p>',
    '<p>Droonideks nimetatakse väga erinevaid mehitamata masinaid, mis liiguvad õhus, merel või maismaal. Eestisse on sattunud kaugmaa ründedroonid ja neid saatvad peibutusdroonid. Teised lendavad droonid aitavad mõista, mida õhutõrje peab eristama ja millega droone tõrjutakse. Lisatud on ka mere- ja maismaadroonid ning võrdluseks õhupall.</p>']
];
const restyle = (x, table = STYLE) => { for (const [o, n] of table) if (x.includes(o)) { if (x.split(o).length !== 2) throw new Error('style pair occurs twice: ' + o); x = x.replace(o, () => n); styleUsed.add(o); } return x; };
restyle(js(guide));   // the old guide's style pairs still have to apply; the tab's text is src/content/alertguide.js
fs.writeFileSync(path.join(ROOT, 'src/content/alert.js'),
`// The alerts given so far. The author's text, copied from
// reference/page.html by tools/extract-content.cjs. Change it there or in the script, not here.

export const ALERT_RECORD = ${restyle(js(record))};

export const ALERT_SRC = ['kv0412', 'err1202', 'pm3103', 'err3103', 'errHoiatus', 'errCB1105', 'mil2503'];
`);

// --- Russia's accusation and the answers to it ---
{
  const sec = html.indexOf('<section class="gp-section" id="suudistused">');
  const prose = html.slice(sec, html.indexOf('<p class="x-src"', sec)).match(/<p>[\s\S]*?<\/p>/g);
  if (!prose || prose.length !== 2) throw new Error('expected two opening paragraphs on the accusation');
  // the style pass of 6.12.2026: shorter sentences, and the opening names whose drones fell
  const OPENING_STYLE = [
    ['Alates 2026. aasta märtsist, mil droone kukkus mõne päeva jooksul Leedus, Lätis ja Eestis, on Venemaa ametiisikud ja riigimeedia väitnud',
      '2026. aasta märtsis kukkus mõne päeva jooksul Ukraina droone Leedus, Lätis ja Eestis. Sellest ajast peale on Venemaa ametiisikud ja riigimeedia väitnud'],
    ['tagasi lükanud, mais tegid seda ka Põhjamaade ja Balti riikide välisministrid ühiselt.', 'tagasi lükanud. Mais tegid seda ühiselt ka Põhjamaade ja Balti riikide välisministrid.'],
    ['riigitelevisiooni, kusjuures mõlemas näidati sarnast kaarti.', 'riigitelevisiooni. Mõlemas näidati sarnast kaarti.'],
    // Zakharova's own words (RTVI, 6.04.2026): «будут дело иметь с ответом»; «vastumeetmed» was Re:Baltica's paraphrase
    ['hoiatas Venemaa välisministeeriumi pressiesindaja Balti riike vastumeetmete eest.', 'hoiatas Venemaa välisministeeriumi pressiesindaja Balti riike võimaliku Venemaa vastuse eest.']
  ];
  let opening = prose.join('\n').replace('Joonisel on väite käik ja sellele antud vastused.', 'Ajajoonel on väite käik ja sellele antud vastused.');
  for (const [a, b] of OPENING_STYLE) {
    if (!opening.includes(a)) throw new Error('the accusation opening changed; check the style pass: ' + a.slice(0, 40));
    opening = opening.replace(a, b);
  }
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
  // each marker names its own sources (6.12.2026: a first-time reader could not tell which source supports which
  // marker). Two markers follow their sources more closely: v06 Zakharova's own words, and v07 Latvia's answer, which
  // was given to Re:Baltica and is first dated 8 April, not 6 April.
  {
    const v06 = claims.find((c) => c.id === 'v06'), v07 = claims.find((c) => c.id === 'v07');
    if (!v06 || !/võivad järgneda vastumeetmed/.test(v06.text) || !v07 || !/sellist hoiatust ei ole saadud/.test(v07.text)) throw new Error('the markers of 6 April changed; check the corrections');
    v06.text = 'Venemaa välisministeeriumi pressiesindaja ütleb, et Balti riike on hoiatatud ja et kui nad hoiatust kuulda ei võta, tuleb neil vastusega arvestada.';
    v07.when = '08.04'; v07.date = '2026-04-08';
    v07.text = 'Läti välisministeerium ütleb uurivale väljaandele Re:Baltica, et ei ole Venemaalt midagi saanud.';
  }
  const CLAIM_OWN = { v01: ['mil2503', 'wBalt'], v02: ['reb'], v03: ['reb'], v04: ['reb', 'meduzaProp'], v05: ['vm2703', 'vmBalt'], v06: ['rtviZakharova', 'reb'], v07: ['reb'], v08: ['vmBalt'], v09: ['errAbi'],
    v10: ['errUA'], v11: ['errNoot', 'errNoot2'], v12: ['errVene'], v13: ['errRK'], v14: ['kv0412'] };
  for (const c of claims) if (CLAIM_OWN[c.id]) c.src = CLAIM_OWN[c.id];
  if (!/Ust-Luga ja Primorski/.test(claims[0].text) || !/ühisavalduses/.test(claims[7].text) || !/vabandust/.test(claims[9].text)) throw new Error('the accusation timeline changed; check CLAIM_OWN');
  // the joint statement of the Nordic and Baltic foreign ministers, which the opening mentions (added 6.12.2026)
  claims.splice(claims.findIndex((c) => c.id === 'v11') + 1, 0, { id: 'v11b', when: '22.05', date: '2026-05-22', actor: 'ee',
    text: 'Põhjamaade ja Balti riikide kaheksa välisministrit lükkavad ühisavalduses tagasi Venemaa ja Valgevene väited õhuruumi kohta ning mõistavad hukka Venemaa ähvardused Läti ja teiste piirkonna riikide vastu.',
    src: ['reutersNB8', 'wBalt'] });
  // the supposition of 23.12.2026 that a missile over Lake Ladoga came from Estonia (the author's wish, 25.12.2026)
  claims.push({ id: 'v15', when: '23.12', date: '2026-12-23', actor: 'ru',
    text: 'Pärast teadet, et Laadoga järve kohal tulistati alla rakett, vahendab Vene ajaleht sõjaväelenduri oletust, et rakett võidi välja lasta Eestis asuvalt sõjaväe harjutusväljalt. Tõendeid ta ei esita. Oletust kordab mitu veebiväljaannet.',
    src: ['mkLadoga', 'drozdenko2312'] });
  // a few words for the timeline on a phone, where each entry has a row of its own
  const CLAIM_SHORT = { v01: 'Droone kukub Balti riikides', v02: 'Väike kanal süüdistab NATO riike', v03: 'Suur kanal väidab: õhuruum avati', v04: 'Riigitelevisioon kordab väidet', v05: 'Eesti eitab loa andmist', v06: 'Väidab, et Balti riike hoiatati', v07: 'Läti: Venemaalt ei tulnud midagi', v08: 'Balti riigid: väide on alusetu', v09: 'Süüdistab naabreid kaasosaluses', v10: 'Vabandab ja eitab loa küsimist', v11: 'Eesti noot valeväidete vastu', v11b: 'Kaheksa riiki lükkab väited tagasi', v12: 'Väidab: Eesti annab varjatult loa', v13: 'Kaitseminister: luba ei ole antud', v14: 'Kaitsevägi: droonid siit ei stardi', v15: 'Oletus: rakett lasti välja Eestist' };
  for (const c of claims) { c.short = CLAIM_SHORT[c.id]; if (!c.short) throw new Error('no short label for the accusation ' + c.id); }
  // The model's own comment on the distance in v09. test/distances.test.js recomputes the four numbers from data/geo.json.
  const v09 = claims.find((c) => c.id === 'v09');
  if (!v09 || !v09.text.includes('Ukraina põhjapiirist Leningradi oblastini üle 1400 kilomeetri')) throw new Error('claim v09 has changed; check the distance comment');
  v09.note = 'Selle ülevaate jaoks tehtud arvutus kaardiandmete põhjal: linnulennult on Ukraina põhjapiirist Leningradi oblasti piirini umbes 700 kilomeetrit ja Ust-Luga sadamani umbes 860 kilomeetrit. Lühimad sirged teed, mis kulgevad ainult üle Ukraina ja Venemaa, on vastavalt umbes 710 ja 880 kilomeetrit.';
  const fig = html.indexOf('</figure>', sec);
  const after = html.slice(fig, html.indexOf('<p class="x-src"', fig)).match(/<p>[\s\S]*?<\/p>/g);
  if (!after || after.length !== 2) throw new Error('expected two paragraphs after the accusation timeline');
  a = html.indexOf('<summary>Lisateave: mida saab väite kohta kontrollida</summary>'); b = html.indexOf('<p class="x-src"', a);
  let check = html.slice(html.indexOf('<div class="x-body">', a) + 20, b).replace(/ style="[^"]*"/g, '').replace(/\n\s+/g, '\n').trim();
  const lineOld = 'lühim tee kulgeb üle Valgevene idaosa ja Venemaa ega läbi ühegi NATO riigi õhuruumi.';
  if (!check.includes(lineOld)) throw new Error('the distance line of the accusation check has changed');
  check = check.replace(lineOld, lineOld + ' Kui lennata ainult üle Ukraina ja Venemaa, on lühim sirge tee umbes 880 kilomeetrit.');
  check = check.replace('Osa väitest saab võrrelda selle lehe joonistega.', 'Osa väitest saab võrrelda kaardi ja arvudega.')
    .replace(' (joonis 3)', '').replace(' (joonis 1)', '').replace(' (joonis 2)', '')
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

export const CLAIMS = ${restyle(js(claims))};

export const CLAIM_OPENING = ${restyle(js(opening))};

export const CLAIM_AFTER = ${restyle(js(after.join('\n')))};

export const CLAIM_CHECK = ${restyle(js(check))};

export const CLAIM_CAUTION = ${restyle(js(caution))};

export const CLAIM_SRC = ['reb', 'meduzaProp', 'vm2703', 'rtviZakharova', 'errAbi', 'vmBalt', 'errUA', 'errNoot', 'errNoot2', 'reutersNB8', 'errVene', 'errRK', 'emorJuuni26', 'errEmor', 'errTarien', 'kas', 'kv0412', 'steno2511', 'err1202', 'wBalt', 'mkLadoga', 'drozdenko2312'];
`);
}

// --- drone types: six cards with silhouettes, a size comparison, two background texts ---
{
  a = html.indexOf('<section class="gp-section" id="droonid">'); b = html.indexOf('<section class="gp-section" id="riigid">');
  const sec = html.slice(a, b);
  const tidy = (x) => x.replace(/\s+/g, ' ').replace(/> </g, '><').trim();
  const intro = sec.match(/<div class="gp-prose">\s*(<p>[\s\S]*?<\/p>)/)[1];
  const cards = [...sec.matchAll(/<div class="x-card">\s*(<svg[\s\S]*?<\/svg>)\s*<p class="gp-label">([\s\S]*?)<\/p>\s*<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>\s*<p class="x-ex">([\s\S]*?)<\/p>/g)]
    .map((m) => ({ svg: tidy(m[1]), task: m[2].trim(), name: m[3].trim(), text: m[4].trim(), examples: m[5].trim() }));
  if (cards.length !== 6) throw new Error('expected six drone type cards, got ' + cards.length);
  // The balloon is no drone; it stands last, for comparison (the author's idea, 23.12.2026). Its longer text opens with
  // the card, and the card has its own sources.
  cards.push({"svg": "<svg class=\"x\" viewBox=\"0 0 200 96\" role=\"img\" aria-label=\"Õhupall küljelt vaadatuna: palli all ripub nööri otsas peegeldi, tuul puhub vasakult paremale.\"><g class=\"f-plate o-ink\" stroke-linejoin=\"round\"><path d=\"M108 66q-26 -14 -26 -36a26 24 0 0 1 52 0q0 22 -26 36z\"/><path d=\"M108 80l8 7l-8 7l-8 -7z\"/></g><path class=\"o-ink f-none\" d=\"M108 66v14M100 87h16M108 80v14\"/><path class=\"o-ink f-none\" d=\"M22 24h36M52 19l6 5l-6 5M14 44h44M52 39l6 5l-6 5\"/></svg>", "task": "Ei ole droon", "name": "Õhupall", "text": "Õhupallil ei ole mootorit: see liigub sinna, kuhu tuul viib. Radaril võib see ometi paista droonina, küljes rippuva peegeldiga aga isegi lennukina. Sõjas on õhupalle kasutanud nii Ukraina kui ka Venemaa.", "examples": "Ukraina õhupallid, mis on Euromaidan Pressi andmetel kandnud ründedroone ja vahendanud raadiosidet. Venemaa sideõhupall Barraž-1, mille esimesest katselennust teatas arendaja 2026. aasta veebruaris.", "title": "Õhupallid sõjas ja Eesti kohal", "html": "<p>2023. aasta veebruaris lendasid Kiievi oblasti kohal peegelditega õhupallid. Ukraina õhuväe pressiesindaja Juri Ihnati sõnul tahtis Venemaa nendega õhutõrjet kurnata. Venemaa poole lennanud õhupalli allatulistamisest teatas sealne kaitseministeerium esimest korda 2024. aasta aprillis. Ukraina erukoloneli Viktor Kevljuki sõnul kasutavad Ukraina väed õhupalle aktiivselt, muu hulgas kesk- ja kaugmaarünnakuteks. Ametlikku kinnitust sellele ülevaate koostamisel ei leitud.</p>\n<p>Tuul soosib enamasti Ukrainat: ülevaate enda arvutuse järgi puhus see aastatel 2022–2025 Kiievi kohal kõrgemates õhukihtides umbes kolmveerandi ajast pigem ida kui lääne poole. Ülevaate järeldus on, et Ukrainast või Valgevenest jõuab õhupall Eestisse ainult lõunakaare tuulega ja võib siia sattuda ka kogemata. Nii on siia jõudnud ka mõni salasigarettidega õhupall. Droonil on seevastu siht ja teelt eksib see Eesti kaitseväe hinnangul peamiselt Venemaa elektroonilise sõjapidamise tõttu.</p>", "src": ["suspPall23", "tgModPall", "errPallUkr", "twzBarraz", "openMeteoTuul", "errPallPeipsi", "bnsPall1306", "kv0412"]});
  const figs = [...sec.matchAll(/<figure class="gp-plate">([\s\S]*?)<\/figure>/g)].map((m) => m[1]);
  const caption = (f) => f.match(/<figcaption><p>([\s\S]*?)<\/p>/)[1].trim();
  const srcOf = (f) => (f.match(/data-src="([^"]*)"/) || [, ''])[1].split(' ').filter(Boolean);
  const sizes = tidy(figs[1].match(/<svg[\s\S]*?<\/svg>/)[0]).replace(/ style="[^"]*"/, '').replace(/<!--[\s\S]*?-->/g, '');
  const more = [...sec.matchAll(/<details class="x-more">\s*<summary>Lisateave: ([\s\S]*?)<\/summary>\s*<div class="x-body">([\s\S]*?)<p class="x-src" data-src="([^"]*)"><\/p>/g)]
    .map((m) => ({ title: m[1].trim(), html: m[2].replace(/\n\s+/g, '\n').trim(), src: m[3].split(' ') }));
  if (more.length !== 2) throw new Error('expected two background texts on drone types');
  // The author asked (5 December 2026) that the figures here agree with the drone cards in src/content/models.js.
  // Each change asserts the original sentence, so that a new reference page cannot be altered silently.
  const fix = (obj, key, from, to) => { if (!obj[key].includes(from)) throw new Error('drone type text has changed: ' + from); obj[key] = obj[key].replace(from, to); };
  const longRange = cards.find((c) => c.name === 'Kaugmaa ründedroon');
  fix(longRange, 'text', 'kiirus 150 kuni 185 km/h', 'kiirus umbes 140 kuni üle 185 km/h');
  fix(longRange, 'examples', 'Soomes tuvastati alla kukkunud droon kui An-196', 'Soomes tuvastati üks alla kukkunud droonidest kui An-196');
  const price = more.find((x) => x.title.startsWith('hinnavahe'));
  fix(price, 'html', 'Ukraina An-196 Ljutõi umbes 200 000 dollarit', 'Ukraina An-196 Ljutõi olenevalt sihtmärgist ja lennukaugusest 40 000 kuni 200 000 dollarit');
  price.src = [...price.src, 'yleCost', 'kp0608'];
  const all = JSON.stringify([intro, cards, caption(figs[0]), caption(figs[1]), more]);
  if (/joonis|Joon\.|lehe/i.test(all.replace(/joonistatud|joonised/g, ''))) throw new Error('the drone type text refers to the page');
  fs.writeFileSync(path.join(ROOT, 'src/content/dronetypes.js'),
`// Drone types by task. The author's text and drawings, copied from reference/page.html by tools/extract-content.cjs.
// The drawings are general symbols, not drawings of particular models.

export const TYPES_INTRO = ${restyle(js(intro), STYLE_TYPES)};

export const TYPES = ${restyle(js(cards), STYLE_TYPES)};

export const TYPES_NOTE = ${restyle(js(caption(figs[0])), STYLE_TYPES)};

export const TYPES_SRC = ${js([...srcOf(figs[0]), 'whSting', 'whHome', 'fpSite', 'hurGeran1', 'milHUR', 'dikenOrlan', 'tgOrlan', 'hotnewsOrlan2', 'err1202', 'herem'])};

/** Top views at one scale: 1 m = 44 px of the drawing. */
export const SIZES_SVG = ${js(sizes)};

export const SIZES_NOTE = ${js(caption(figs[1]))};

export const SIZES_SRC = ${js(srcOf(figs[1]))};

export const TYPES_MORE = ${restyle(js(more), STYLE_TYPES)};
`);
}

// --- what else detects drones, and one example of a radar track that breaks off (background) ---
{
  const sec0 = html.indexOf('<section class="gp-section" id="radar">');
  const grab = (title) => {
    const i = html.indexOf('<summary>Lisateave: ' + title + '</summary>', sec0);
    if (i < 0) throw new Error('not found: ' + title);
    const body = html.slice(html.indexOf('<div class="x-body">', i) + 20, html.indexOf('</details>', i));
    const src = (body.match(/data-src="([^"]*)"/) || [, ''])[1].split(' ').filter(Boolean);
    return { html: body.replace(/<p class="x-src"[\s\S]*?<\/p>/, '').replace(/<\/div>\s*$/, '').replace(/\n\s+/g, '\n').trim(), src };
  };
  const sensors = grab('millega veel droone avastatakse'), rouge = grab('Rõuge droon kui näide katkevast radarijäljest');
  rouge.src = ['kk569', 'tv3', 'vt'];
  const m = html.slice(sec0).match(/<p>(Kaitseministri sõnul parandab olukorda[\s\S]*?)<\/p>/);
  if (!m) throw new Error('the paragraph on additional sensors was not found');
  fs.writeFileSync(path.join(ROOT, 'src/content/sensors.js'),
`// What else detects drones, and the Rõuge drone as an example of a radar track that breaks off. The author's text,
// copied from reference/page.html by tools/extract-content.cjs.

export const SENSORS_PLAN = ${restyle(js('<p>' + m[1].trim() + '</p>'))};

export const SENSORS = ${restyle(js(sensors))};

export const ROUGE_TRACK = ${restyle(js(rouge))};
`);
}

// --- how a long-range drone knows where it is (background) ---
{
  a = html.indexOf('<summary>Lisateave: kuidas kaugdroon teab, kus ta on</summary>'); b = html.indexOf('</details>', a);
  const paras = html.slice(a, b).match(/<p>[\s\S]*?<\/p>/g);
  if (!paras || paras.length !== 3) throw new Error('expected three paragraphs on navigation');
  // the same text in parts, for the topic that explains the chain from programming to target
  const inner = (x) => x.replace(/^<p>/, '').replace(/<\/p>$/, '').trim();
  const first = inner(paras[0]), cut = first.indexOf('Tuhande kilomeetri');
  if (!first.startsWith('Kaugmaa ründedroon ei ole kaugjuhitav lennuk.') || cut < 0) throw new Error('the first paragraph on navigation has changed');
  if (!inner(paras[1]).startsWith('Oma asukoha saab droon kahest allikast.') || !inner(paras[2]).startsWith('Segamise vastu')) throw new Error('the paragraphs on navigation have changed');
  fs.writeFileSync(path.join(ROOT, 'src/content/navigation.js'),
`// How a long-range drone knows where it is. The author's text, copied from reference/page.html by
// tools/extract-content.cjs. Background knowledge; the page gives no separate source for it.

export const NAV_HOW = ${js(paras.join('\n'))};

/** The same text in parts: the route, the link, the two sources of position, the antennas against jamming. */
export const NAV_PLAN = ${js(first.slice(0, cut).trim())};
export const NAV_LINK = ${js(first.slice(cut).trim())};
export const NAV_POSITION = ${js(inner(paras[1]))};
export const NAV_ANTENNA = ${js(inner(paras[2]))};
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
  e.text = 'Itaalia Eurofighter tulistas alla Valgevenest tulnud Gerbera-tüüpi drooni, milles oli lõhkeainet. Presidendi sõnul oli see tõenäoliselt Vene droon, mis oli suunatud Ukraina vastu.';
  e.src = ['lrtArmy26', 'lrtPres26', 'lrtExpl26'];
}
// Rēzekne, 7 May 2026: the entry names the resignations; the author asked why they happened.
{
  const e = abroad.find((x) => x.when === '07.05.2026' && x.country === 'LV');
  const old = 'Kaitseminister astus kolm päeva hiljem tagasi, peaminister nädal hiljem.';
  if (!e || !e.text.includes(old)) throw new Error('the entry of 07.05.2026 in Latvia has changed; check the correction');
  e.text = e.text.replace(old, 'Peaminister Siliņa kaotas BNN-i andmetel usalduse kaitseminister Sprūdsi vastu droonijuhtumite käsitlemise pärast ja nõudis tema lahkumist; Sprūds astus tagasi 10. mail. Al Jazeera andmetel astus peaminister mai keskel tagasi, kui üks koalitsioonipartner, Sprūdsi erakond, võttis talt toetuse. 28. mail kinnitas Saeima uue valitsuse.');
  e.src = [...e.src, 'bnnSpruds', 'aj0528', 'mk0528'];
}
// Krabi, 11 November 2026: the defence minister said that the drones that entered Estonia were the Ukrainian drones
// that attacked Ust-Luga (ERR, 11.11.2026), so the origin is not unknown (corrected 6.12.2026).
{
  const e = abroad.find((x) => x.when === '11.11.2026' && x.country === 'EE');
  const old = 'Droon lendas Valgevene suunalt üle Leedu ja Läti, sisenes Krabi juures Eestisse ja jätkas Venemaa poole.';
  if (!e || e.origin !== 'unk' || !e.text.startsWith(old)) throw new Error('the entry of 11.11.2026 in Estonia has changed; check the correction');
  e.origin = 'ua';
  e.text = e.text.replace(old, old + ' Kaitseministri sõnul kuulusid Eesti õhuruumi sisenenud droonid Ukraina rünnakusse Ust-Luga vastu.');
}
// Aakre: public sources date the crash to 24 August 2025; the minister's post lists it among the incidents of 2026.
// The author decided to trust the public sources (6.12.2026), so the entry ends with the closed investigation.
{
  const e = abroad.find((x) => x.when === '24.08.2025' && x.country === 'EE');
  if (!e || !/Kaitsepolitsei hinnangul/.test(e.text)) throw new Error('the Aakre entry has changed; check the note');
  e.text += ' Kaitsepolitsei ja prokuratuur lõpetasid uurimise 2025. aasta detsembris.';
  e.src = [...e.src, 'prok1223'];
}
// Pellinki: the Finnish defence ministry, as Yle reported on 4.9.2026, says the drone was found on Tuesday, which was
// 1 September 2026; the page's list gives 2 September (upkeep of 14.12.2026)
{
  const e = abroad.find((x) => x.id === 'a31');
  if (!e || e.when !== '02.09.2026' || !/Geoscan/.test(e.text)) throw new Error('the Pellinki entry has changed; check the date');
  e.when = '01.09.2026'; e.date = '2026-09-01';
  // one entry for the one find (the review of 14.12.2026): the Gulf of Finland map drew it twice, once here and once as a
  // place of its own; the place's wording, read in Yle's report, replaces this entry's, and the place is gone
  e.place = 'Pellinki saarestik, Porvoo'; e.p = [25.9, 60.22];
  e.text = 'Porvoo lähedal Pellinki saarestikus leiti rannalt Vene päritolu kaardistusdroon Geoscan 701. Lõhkeainet selles ei olnud. Soome piirivalve teatas 7. detsembril, et droon oli Venemaa poolel juhitavuse kaotanud, kütuse lõppedes rahvusvahelistesse vetesse kukkunud ja sealt Soome triivinud. Soome õhuruumis see ei lennanud. Kes drooni kasutas, piirivalve ei öelnud.';
  e.src = ['yleGeoscan', 'rajaGeoscan'];
}
{
  // the Latvian armed forces settled the origin and the direction on 20.08.2026
  const e = abroad.find((x) => x.id === 'a29');
  if (!e || e.when !== '14.08.2026') throw new Error('the Rugāji entry has changed; check its source');
  e.src = ['wBalt', 'lvNaf0820'];
}
// Missiles, ships hit by drones, and drones at German airports, added by this model at the author's request
// (5 December 2026). kind: missile or ship; an entry without kind is a drone, as in the reference page.
abroad.push(
  { id: 'b01', when: '15.11.2022', date: '2022-11-15', country: 'PL', place: 'Przewodów', p: [23.93, 50.47], kind: 'missile', origin: 'ua', result: 'crash',
    text: 'Rakett tabas viljakuivatit ja tappis kaks inimest. Poola justiitsminister kinnitas 2023. aastal prokuratuuri järeldust, et Nõukogude päritolu rakett kuulus Ukraina õhutõrjele.', src: ['kiPrz'] },
  { id: 'b02', when: '31.10.2022', date: '2022-10-31', country: 'MD', place: 'Naslavcea', p: [27.58, 48.47], kind: 'missile', origin: 'ru', result: 'crash',
    text: 'Ukraina õhutõrje tulistas alla Venemaa raketi, mille rusud kukkusid Naslavcea külla ja purustasid majade aknaid. Viga ei saanud keegi. Moldova saatis välja Venemaa diplomaadi.', src: ['mt2022md'] },
  { id: 'b03', when: '29.12.2023', date: '2023-12-29', country: 'PL', place: 'Hrubieszówi lähedal', p: [23.89, 50.81], kind: 'missile', origin: 'ru', result: 'pass',
    text: 'Poola kindralstaabi ülema sõnul viitas kõik sellele, et Venemaa rakett lendas Poola õhuruumi. Poola relvajõudude andmetel lendas see umbes 40 km sügavusele ja lahkus vähem kui kolme minuti pärast. Viga ei saanud keegi.', src: ['pbs1229'] },
  { id: 'b04', when: '24.03.2024', date: '2024-03-24', country: 'PL', place: 'Oserdów', p: [23.95, 50.55], kind: 'missile', origin: 'ru', result: 'pass',
    text: 'Poola relvajõudude teatel oli Venemaa tiibrakett suure Ukraina-vastase rünnaku ajal 39 sekundit Poola õhuruumis.', src: ['pbs0324'] },
  { id: 'b05', when: '30.07.2026', date: '2026-07-30', country: 'PL', place: 'Tarnawa-Kolonia', p: [22.85, 50.85], kind: 'missile', origin: 'ru', result: 'crash',
    text: 'Venemaa tiibrakett H-101 kukkus Lublini vojevoodkonnas Tarnawa-Kolonia külla. Ohvreid ei olnud. Poola kutsus välja Venemaa suursaadiku. Elanikke hoiatati ainult sireenidega.', src: ['aj0731', 'kprm0730'] },
  { id: 'b06', when: '20.11.2026', date: '2026-11-20', country: 'PL', place: 'Kagu-Poola', p: [22.5, 50.3], kind: 'missile', origin: 'ru', result: 'crash',
    text: 'Poola kaitseministri sõnul rikkusid Poola õhuruumi kolm Venemaa objekti. Ta nimetas seda Moskva provokatsiooniks. Lublini prokuratuuri teatel olid kõik kolm eelandmete järgi Venemaa tiibraketid H-101, mis olid hiljuti valmistatud Dubna tehases ja tabasid Poola territooriumi Nowy Lipowieci, Rudniku ja Mołodyczi lähedal. Venemaa suursaadik Mihno ütles, et Venemaa lükkab süüdistused kategooriliselt tagasi.', src: ['star1120', 'nfp2311', 'nfp2511'] },
  { id: 'b07', when: '19.07.2026', date: '2026-07-19', country: 'RO', place: 'Must meri, Rumeenia ranniku lähedal', p: [29.1, 44.25], kind: 'ship', origin: 'unk', result: 'hit',
    text: 'Ukrainasse teel olnud gaasitanker Gas Lisbon süttis umbes 20 meremiili kaugusel Rumeenia rannikust. Rumeenia ametivõimude teatel suri üks meremees saadud vigastustesse. The Maritime Executive’i andmetel tabasid laeva tõenäoliselt Venemaa droonid.', src: ['mexGas'] },
  { id: 'b08', when: '15.10.2026', date: '2026-10-15', country: 'RO', place: 'Sulina lähedal', p: [29.85, 45.0], kind: 'ship', origin: 'unk', result: 'hit',
    text: 'Kaks keemiatankerit süttisid Sulina lähedal, Rumeenia territoriaalvetes ja veidi nendest väljaspool. Rumeenia presidendi sõnul tabasid neid kaks drooni. Tankeri Wine Trader seitse meremeest jäi kadunuks.', src: ['aj1015'] },
  { id: 'b09', when: '23.10.2026', date: '2026-10-23', country: 'RO', place: 'Constanța lähedal', p: [28.95, 44.12], kind: 'ship', origin: 'ru', result: 'sunk',
    text: 'Kaubalaev Khoryv uppus pärast droonirünnakut 13 meremiili kaugusel Constanțast, veidi väljaspool Rumeenia territoriaalvett. Üks meremees hukkus ja kolm jäi kadunuks. Rumeenia ja Euroopa ametnikud süüdistasid rünnakus Venemaad. Rumeenia president nimetas seda uueks näiteks Venemaa Ukraina-vastase agressiooni traagilistest tagajärgedest.', src: ['aj1023'] },
  { id: 'b10', when: '14.11.2026', date: '2026-11-14', country: 'RO', place: 'Sulina kanali lähedal', p: [29.73, 45.1], kind: 'ship', origin: 'unk', result: 'hit',
    text: 'Rumeenia kaitseministri teatel tabasid droonid kolme laeva. Kaks neist olid Rumeenia territoriaalvetes Sulina kanalist 4 ja 5 meremiili kagu pool. Ohvreid ei olnud. Ametnike sõnul oli see Venemaa sõja otsene tagajärg. Droonide päritolu nad ei nimetanud.', src: ['gcap1114'] },
  { id: 'b11', when: '06.10.2026', date: '2026-10-06', country: 'BG', place: 'Must meri, Bulgaaria majandusvöönd', p: [29.48, 42.87], kind: 'ship', origin: 'unk', result: 'sunk',
    text: 'Bulgaaria peaministri teatel ründasid mere- ja õhudroonid kaht laeva umbes 70 meremiili kaugusel rannikust, Bulgaaria majandusvööndis. Üks neist, Alfa Watan, uppus. Peaminister nimetas seda täiesti vastuvõetamatuks rünnakuks.', src: ['aj1006'] },
  { id: 'b12', when: '13.10.2026', date: '2026-10-13', country: 'BG', place: 'Krapetsi lähedal', p: [28.75, 43.63], kind: 'ship', origin: 'unk', result: 'sunk',
    text: 'Kaubalaev HS Dignity uppus pärast droonirünnakut Krapetsi küla lähedal. Viis meeskonnaliiget päästeti ja 11 jäi kadunuks. Samal ööl tabasid droonid ka teist laeva. Peaminister Radevi sõnul ei ole selgeid tõendeid, kes on neis rünnakutes süüdi, kuid loogiliselt võttes on tulemus Venemaale kasulik.', src: ['aj1013', 'apRadev'] },
  { id: 'b13', when: '02.10.2025', date: '2025-10-02', country: 'DE', place: 'Müncheni lennujaam', p: [11.79, 48.35], origin: 'unk', result: 'seen',
    text: 'Lennujaama juures ja territooriumil nähti droone. Lennuliiklus peatati, 17 lendu jäeti ära ja 15 suunati ümber. Politsei ja lennujaama teatel ei olnud toimepanijat tuvastatud.', src: ['munichAp'] },
  { id: 'b15', when: '01.12.2025', date: '2025-12-01', country: 'IE', place: 'Dublini lähedal merel', p: [-6.05, 53.38], origin: 'unk', result: 'seen',
    text: 'Iirimaa peaministri Micheál Martini sõnul nähti pärast president Zelenskõi lennuki maandumist tundmatuid droone mereväelaeva juures, mis patrullis Dublini ranniku lähedal. The Journal kirjutas julgeolekuallikatele viidates, et droonid olid suured ja sõjaväelist tüüpi. Peaministri sõnul ei ohustanud droonid presidendi lennukit, sest see oli juba mõni aeg varem maandunud. Asjaolud viitasid tema sõnul Venemaa inspireeritud hübriidkampaaniale. Venemaa saatkonna sõnul on oletused Venemaa osalusest alusetud. 2026. aasta märtsis ütles Iirimaa justiitsminister, et ta ei tea kindlalt, kes droonide taga oli.', src: ['journalIE', 'it1210', 'rnzIE', 'it0330'] },
  { id: 'b14', when: '04.08.2026', date: '2026-08-04', country: 'DE', place: 'Leipzigi-Halle lennujaam', p: [12.24, 51.43], origin: 'ru', result: 'found',
    text: 'Lennujaama töötaja leidis turvaalal lõunapoolse lennuraja lähedalt drooni, millel oli lõhkeseadeldis; see tehti kahjutuks. 1. septembril süüdistas Saksa valitsus Venemaad lennujaama ründamise katses ja teatas Venemaa konsulaadi sulgemisest.', src: ['zdfLeipzig', 'pbsLeipzig'] }
);
// Upkeep of 20.12.2026 (sixty-third language pass): incidents of 29.11.-19.12.2026
abroad.push(
  { id: 'b16', when: '18.12.2026', date: '2026-12-18', country: 'RO', place: 'Sulina lähedal', p: [29.72, 45.12], kind: 'ship', origin: 'ru', result: 'hit',
    text: 'Rumeenia hädaolukordade osakonna juhi Raed Arafati teatel tabasid droonid Sulina lähedal kolme laeva: Rumeenia vetes ankrus olnud laev Oris Sofi süttis ja selle kapten jäi kadunuks ning üks droon plahvatas päästelaeva kõrval. President Nicușor Dani sõnul olid need kahtlemata Krimmist saadetud Vene droonid ja seda tõendab nende lennutee. Venemaa seisukohta ei leitud.', src: ['agerpres1812', 'euronews1912'] },
  { id: 'a38', when: '29.11.2026', date: '2026-11-29', country: 'TR', place: 'Çayeli, Rize', p: [40.74, 41.09], origin: 'ua', result: 'crash',
    text: 'Droon plahvatas teeistanduses ja purustas aknaid. Viga ei saanud keegi. Rize kuberneri büroo teatel oli see Fire Pointi toodetud Ukraina ründedroon FP-1. Ukraina seisukohta ei leitud.', src: ['sabah2911', 'defpost0212'] },
  { id: 'a39', when: '09.12.2026', date: '2026-12-09', country: 'MD', place: 'Târnova, Edineți rajoon', p: [27.17, 48.21], origin: 'ru', result: 'crash',
    text: 'Moldova kaitseministeeriumi teatel plahvatas droon Târnova küla lähedal maapinnal ajal, mil Venemaa ründas Ukrainat. Drooni päritolu ministeerium ei nimetanud. Ukraina väljaande Jevropeiska Pravda vahendusel teatas politsei, et droon oli tõenäoliselt seni tundmatu Geran-tüüpi drooni modifikatsioon.', src: ['mdMod1112', 'epMD0912'] },
  { id: 'a40', when: '19.12.2026', date: '2026-12-19', country: 'RO', place: 'Must meri, Rumeenia õhuruum', p: [29.9, 45.2], origin: 'unk', result: 'shot',
    text: 'Rumeenia hävitajad F-16 tulistasid Musta mere kohal alla Rumeenia õhuruumi sisenenud drooni. Kaitseministeerium drooni päritolu ega tüüpi ei nimetanud. Ministeeriumi andmetel oli see 2026. aastal seitsmes Rumeenia kohal alla tulistatud droon.', src: ['observator1912', 'newsweekRo1912'] },
  // three incidents of 23.-27.11.2026 that the author chose to add (sixty-fourth language pass)
  { id: 'a41', when: '23.11.2026', date: '2026-11-23', country: 'PL', place: 'Dorohuski lähedal', p: [23.8, 51.17], origin: 'ru', result: 'pass',
    text: 'Poola relvajõudude teatel rikkus droon lühikest aega Poola õhuruumi. Selle allatulistamiseks anti luba, kuid pärast seda, kui droon pööras ida poole, otsustati võimalikku ohtu tsiviilisikutele arvestades tuld mitte avada. Kaitseministri asetäitja Stanisław Wziąteki sõnul oli see Vene seiredroon. Teine asetäitja Paweł Zalewski ütles, et juhtunut on raske juhuseks pidada ja see oli arvatavasti tahtlik.', src: ['cp24PL2411'] },
  { id: 'a42', when: '27.11.2026', date: '2026-11-27', country: 'LV', place: 'Ludza', p: [27.72, 56.55], origin: 'unk', result: 'pass',
    text: 'Läti relvajõudude teatel liikus droon riigipiiri vahetus läheduses ja oli lühikest aega Läti territooriumil. Kell 2.30 anti Ludza piirkonnas oranž õhuohu hoiatus, mis lõppes kell 2.55. Aktiveeriti NATO Balti õhuturbe hävitajad ja relvajõud kasutasid püüdurdrooni, mis naasis pärast lendu stardipaika. Drooni päritolu relvajõud ei nimetanud.', src: ['milLV2711'] },
  { id: 'a43', when: '27.11.2026', date: '2026-11-27', country: 'DE', place: 'Kölni-Bonni lennujaam', p: [7.14, 50.87], origin: 'unk', result: 'seen',
    text: 'Uudisteagentuuri dpa ja lennujaama andmetel nähti veidi enne kella 22 lennujaama kohal drooni ning kõik stardid ja maandumised peatati. Lennujaama hilisema teate järgi oli tegu droonikahtlusega. Lennuliiklus taastus umbes kell 0.30, kui lennujuhtimisteenistus DFS ohu lõppenuks kuulutas. Väljaande aeroTELEGRAPH analüüsi järgi suunati 32 saabuvat lendu ümber. Drooni päritolu ei ole teada.', src: ['aerotelCGN2811'] }
);
// The two incidents of the minister's post that the reference page's list lacked, so that the Europe list and the map
// «Eesti» show the same incidents (added 6.12.2026, a first-time reader counted six against eight).
abroad.push(
  { id: 'c01', when: '27.03.2026', date: '2026-03-27', country: 'EE', place: 'Peipsi järv', p: [27.28, 58.87], origin: 'ua', result: 'pass',
    text: 'Droonid rikkusid õhupiiri lühikest aega Peipsi järve piirkonnas. Samal päeval rünnati Ust-Luga sadamat.', src: ['herem'] },
  { id: 'c02', when: '18.07.2026', date: '2026-07-18', country: 'EE', place: 'Narva laht', p: [27.85, 59.5], origin: 'ua', result: 'pass',
    text: 'Droonid rikkusid õhupiiri lühikest aega Narva lahe piirkonnas.', src: ['herem'] }
);
abroad.push(
  // three cases that the list lacked, found while checking the Orlan-10 (23.12.2026)
  { id: 'c03', when: '13.03.2022', date: '2022-03-13', country: 'RO', place: 'Dumitra, Bistrița-Năsăudi maakond', p: [24.47, 47.22], origin: 'unk', result: 'crash',
    text: 'Rumeenias alla kukkunud droon tuli kaitseminister Vasile Dîncu sõnul Ukraina territooriumilt. Ta ütles, et see oli Nõukogude päritolu luuredroon ja lõhkeainet selles ei olnud. Tüüpi ta ei nimetanud. Ukraina õhuvägi teatas, et tal on andmeid Rumeenias alla kukkunud Vene drooni Orlan-10 kohta. Ka Rumeenia väljaanne HotNews tundis fotodel ära Orlan-10.', src: ['g4Dincu', 'kmuOrlan', 'hotnewsOrlan', 'hotnewsOrlan2'] },
  { id: 'c04', when: '06.2022', date: '2022-06-22', country: 'TR', place: 'Kürtün, Gümüşhane', p: [39.09, 40.7], origin: 'ru', result: 'found',
    text: 'Seenelised leidsid mägedest kahjustatud drooni. Ajalehe Türkiye Gazetesi andmetel tegid julgeolekujõud kindlaks, et see on Venemaal valmistatud relvastamata luuredroon Orlan-10. Millal droon alla kukkus, ei ole teada.', src: ['tgOrlan'] },
  { id: 'c05', when: '25.02.2026', date: '2026-02-25', country: 'SE', place: 'Öresundi väin Malmö lähedal', p: [12.88, 55.63], origin: 'ru', result: 'seen',
    text: 'Rootsi relvajõudude teatel tõusis Vene droon õhku Vene luurelaevalt, mis oli Rootsi vetes. Samal ajal oli Malmö sadamas Prantsuse lennukikandja Charles de Gaulle. Rootsi mereväelaev segas drooni elektrooniliselt. Mis droonist edasi sai, relvajõud ei teadnud. Kaitseminister Pål Jonson nimetas juhtunut Rootsi õhuruumi rikkumiseks.', src: ['svtOresund', 'tv4Oresund'] },
  // the Gulf of Finland and southern Finland, by the same rule as the Black Sea (the author's question, 25.12.2026)
  { id: 'd01', when: '21.11.2026', date: '2026-11-21', country: 'EE', place: 'Soome laht, Eesti majandusvöönd', p: [26.36, 60.0], kind: 'ship', origin: 'ua', result: 'hit',
    text: 'Vene kaubalaev Sparta II sai droonirünnakus kahjustada ja süttis. Venemaa ametnike sõnul ründas laeva kaks drooni. Kui laeval toimusid plahvatused, oli see Vaindloo saarest 11 meremiili põhja pool. Seejärel triivis laev Soome vetesse. Ukraina president kinnitas 24. novembril, et rünnaku korraldas Ukraina.', src: ['errSparta', 'kiSparta'] },
  { id: 'd02', when: '31.03.2026', date: '2026-03-31', country: 'FI', place: 'Parikkala', p: [29.5, 61.55], origin: 'ua', result: 'crash',
    text: 'Ukraina droon kukkus alla. Soome keskkriminaalpolitsei ja piirivalve uurimise järgi ei olnud drooni sihtkoht Soomes. Droon kaldus kursilt kõrvale ja sellele aitasid kaasa satelliitnavigatsiooni segamine ja ilm.', src: ['mtvKRP'] },
  { id: 'd03', when: '11.04.2026', date: '2026-04-11', country: 'FI', place: 'Iitti', p: [26.34, 60.89], origin: 'ua', result: 'crash',
    text: 'Ukraina droon kukkus alla. See oli viimane neljast Ukraina droonist, mis 2026. aasta kevadel Soomes alla kukkusid. Soome keskkriminaalpolitsei ja piirivalve uurimise järgi ei olnud droonide sihtkoht Soomes. Droonid kaldusid kursilt kõrvale ja sellele aitasid kaasa satelliitnavigatsiooni segamine ja ilm.', src: ['mtvKRP'] },
  { id: 'd04', when: '03.05.2026', date: '2026-05-03', country: 'FI', place: 'Virolahti', p: [27.7, 60.56], origin: 'unk', result: 'pass', what: 'lendasid läbi',
    text: 'Soome õhuvägi märkas varahommikul Virolahti kohal piiri lähedal droone. Soome kaitseväe teatel lendasid need mõnda aega piiriga rööbiti ja lahkusid Soome õhuruumist ida suunas. Alla neid ei tulistatud, sest kaitseväe sõnul olid droonid Venemaa piirile liiga lähedal.', src: ['yleFDF0405'] },
  { id: 'd05', when: '11.11.2026', date: '2026-11-11', country: 'FI', place: 'Soome lahe idaosa', p: [27.45, 60.2], origin: 'unk', result: 'pass', what: 'võimalik õhuruumi rikkumine',
    text: 'Soome kaitseministeerium kahtlustas, et droon oli öösel veidi pärast kella kaht umbes viis minutit Soome õhuruumis. Kust droon pärines, ministeerium ei öelnud.', src: ['yle1111'] },
  // the type and the origin by the authorities' investigation of 25.12.2026: «very probably»
  { id: 'c06', when: '23.12.2026', date: '2026-12-23', country: 'FI', place: 'Havukkamäki, Pyhäjärvi', p: [25.94, 63.49], kind: 'missile', origin: 'ru', result: 'shot', label: 'väga tõenäoliselt Vene rakett',
    text: 'Soome hävitaja F/A-18 Hornet tulistas alla lennuvahendi, mis oli tulnud Venemaa suunast üle idapiiri. Soome valitsus teatas 25. detsembril, et ametivõimude uurimise järgi oli see väga tõenäoliselt Venemaa tiibrakett H-101 (inglise keeles Kh-101). Valitsuse sõnul ei ole seni alust arvata, et see suunati Soome tahtlikult, kuid president Alexander Stubbi sõnul ei saa milleski kindel olla.', src: ['fiTpUtva2512', 'errStubb2512', 'lapinKansa2512', 'yleHornet', 'fiIlmav', 'sttHornet'] }
);
{
  // the interior ministry's first assessment, not the minister's finding (Diken and AFP, 19.12.2025)
  const e = abroad.find((x) => x.id === 'a13');
  if (!e || e.when !== '19.12.2025') throw new Error('the Kocaeli entry has changed; check its source');
  e.place = 'İzmit, Kocaeli'; e.text = 'Türgi siseministeeriumi teatel oli İzmitist leitud droon esialgsel hinnangul Vene luuredroon Orlan-10. Lõplikku hinnangut ülevaate koostamisel ei leitud.'; e.src = ['dikenOrlan', 'mtOrlan'];
}

a = html.indexOf('var SRC = {'); b = html.indexOf('\n};', a);
const SRC = eval('(' + html.slice(a + 10, b + 2) + ')');
// the minister's post is public on Facebook (link from the author, 6.12.2026)
SRC.herem.s = 'Kaitseminister Martin Heremi postitus';
SRC.herem.t = 'Kaitseminister Martin Heremi postitus Facebookis Ukraina droonidest Eesti õhuruumis, november–detsember 2026';
SRC.herem.u = 'https://www.facebook.com/permalink.php?story_fbid=pfbid0xVyfuN85xEnAf9AviTjUyT9dkmTD9MpkknmJ6Hnn6HPYnbvv1jeFaQgpRASpevael&id=100076264063539';
// Ukrainian outlets in the Estonian transcription (the author's choice, 21.12.2026): «Ukrajinska Pravda»; the entries
// copied from the reference page still have the English spelling in their labels
for (const k of Object.keys(SRC)) for (const f of ['s', 't']) if (SRC[k][f]) SRC[k][f] = SRC[k][f].replace(/^Ukrainska Pravda/, 'Ukrajinska Pravda');
SRC.prok1223 = { s: 'Prokuratuur, 23.12.2025', t: 'Prokuratuur, 23.12.2025: Kaitsepolitsei lõpetas prokuratuuri loal drooni kukkumise uurimise', u: 'https://www.prokuratuur.ee/uudised/kaitsepolitsei-lopetas-prokuratuuri-loal-drooni-kukkumise-uurimise' };
SRC.vm2703 = { s: 'Välisministeerium, 27.03.2026', t: 'Välisministeerium, 27.03.2026: Välisminister Tsahkna kommentaar Vene valeinfo kohta', u: 'https://www.vm.ee/uudised/valisminister-tsahkna-kommentaar-vene-valeinfo-kohta' };
SRC.rtviZakharova = { s: 'RTVI, 06.04.2026', t: 'RTVI, 06.04.2026: Россия предупредила страны Балтии о последствиях «открытия неба» для дронов ВСУ (vene keeles)', u: 'https://rtvi.com/news/rossiya-predupredila-strany-baltii-o-posledstviyah-otkrytiya-neba-dlya-dronov-vsu/' };
SRC.reutersNB8 = { s: 'Reuters, 22.05.2026', t: 'Reuters, 22.05.2026: Nordic and Baltic states condemn Russian threats over drone incursions', u: 'https://www.reuters.com/business/aerospace-defense/nordic-baltic-ministers-reject-russia-belarus-airspace-claims-2026-05-22/' };
SRC.osm = { s: 'OpenStreetMap', t: 'Eesti piir, territoriaalmere piir ja maakonnad: © OpenStreetMapi kaastöölised, ODbL', u: 'https://www.openstreetmap.org/copyright' };
SRC.meduzaValdai = { s: 'Meduza, 26.10.2026 (Raadio Vaba Euroopa)', t: 'Meduza, 26.10.2026: RFE/RL: 16 more air defense towers spotted near Putin’s Valdai residence, bringing total to about 50', u: 'https://meduza.io/en/news/2026/10/26/rfe-rl-16-more-air-defense-towers-spotted-near-putin-s-valdai-residence-bringing-total-to-about-50-nearly-half-the-number-in-moscow-and-its-outskirts' };
SRC.putinFoto = { s: 'Kremlin.ru (foto)', t: 'Foto Valdai teabekastis: Venemaa presidendi pressi- ja infoteenistus (kremlin.ru), CC BY 4.0, Wikimedia Commonsi kaudu', u: 'https://commons.wikimedia.org/wiki/File:Vladimir_Putin_official_portrait_(cropped).jpg' };
// Navigation and interference, for the topic on how a drone knows where it is
SRC.armyFP = { s: 'ArmyInform, 09.03.2026', t: 'ArmyInform, 09.03.2026: “200 Drones per Day”: Ukrainian Company Reveals Production Scale of Long-Range Strike Systems', u: 'https://armyinform.com.ua/en/2026/03/09/200-drones-per-day-ukrainian-company-reveals-production-scale-of-long-range-strike-systems/' };
SRC.upFP = { s: 'Ukrajinska Pravda, 30.10.2026', t: 'Ukrajinska Pravda (Reutersi vahendusel), 30.10.2026: Fire Point claims to have found workaround to strike targets in Russia without Starlink', u: 'https://www.pravda.com.ua/eng/news/2026/10/30/8060568/' };
SRC.errNewsGNSS = { s: 'ERR News, 01.05.2026', t: 'ERR News, 01.05.2026: Flight safety in Estonia not compromised by Russian GPS disruptions', u: 'https://news.err.ee/1610012101/flight-safety-in-estonia-not-compromised-by-russian-gps-disruptions' };
SRC.errTTJA = { s: 'ERR, 31.07.2025', t: 'ERR, 31.07.2025: Venemaa tekitatud GPS-häiringute kahju küündib üle poole miljoni euro', u: 'https://www.err.ee/1609758528/venemaa-tekitatud-gps-hairingute-kahju-kuundib-ule-poole-miljoni-euro' };
SRC.traficomGNSS = { s: 'Traficom, aprill 2026', t: 'Traficom (Soome transpordi- ja sideamet), aprill 2026: Interference affecting mobile communications and satellite navigation services continues in Finland', u: 'https://traficom.fi/en/news/interference-affecting-mobile-communications-and-satellite-navigation-services-continues-finland' };
SRC.modLV = { s: 'Läti kaitseministeerium, mai 2026', t: 'Läti kaitseministeerium, mai 2026: Unmanned aerial vehicles from russia enter Latvian airspace; two crash within national territory', u: 'https://mod.gov.lv/en/news/unmanned-aerial-vehicles-russia-enter-latvian-airspace-two-crash-within-national-territory' };
SRC.rbcShahed = { s: 'RBC-Ukraine, 21.04.2026', t: 'RBC-Ukraine, 21.04.2026: Russian drones guided live to hit cars and troops – Ukrainian Air Force', u: 'https://newsukraine.rbc.ua/news/russian-drones-guided-live-to-hit-cars-and-1776759308.html' };
// Figures of drone models, for the comparison in «Droonitüübid»
SRC.milLiutyi21 = { s: 'Militarnyi, 21.03.2024', t: 'Militarnyi, 21.03.2024: «Лютий». Дебют українського «Шахеда» (ukraina keeles)', u: 'https://militarnyi.com/uk/articles/lyutyj-debyut-ukrayinskogo-shaheda/' };
SRC.apFP = { s: 'AP, 21.08.2025', t: 'AP (PBS NewsHour vahendusel), 21.08.2025: Ukraine becoming the Silicon Valley of defense as startups develop long-range drones and missiles', u: 'https://www.pbs.org/newshour/world/ukraine-becoming-the-silicon-valley-of-defense-as-startups-develop-long-range-drones-and-missiles' };
SRC.znFP = { s: 'ZN.UA, 11.10.2025', t: 'ZN.UA, 11.10.2025: Inside Fire Point: drones, missiles and politics. An interview with chief designer Denys Shtilerman', u: 'https://zn.ua/eng/inside-fire-point-drones-missiles-and-politicsan-interview-with-chief-designer-denys-shtilerman.html' };
SRC.ukrob2022 = { s: 'ArmyInform, 17.10.2022', t: 'ArmyInform, 17.10.2022: Укроборонпром анонсував завершення розробки вітчизняного БПЛА', u: 'https://armyinform.com.ua/2022/10/17/ukroboronprom-anonsuvav-zavershennya-rozrobky-vitchyznyanogo-bpla/' };
SRC.milLiutyi = { s: 'Militarnyi, 25.11.2024', t: 'Militarnyi, 25.11.2024: Liutyi Attack Drone Upgraded for Strikes with Increased Payload', u: 'https://militarnyi.com/en/news/liutyi-attack-drone-upgraded-for-strikes-with-increased-payload/' };
SRC.kpLiutyi = { s: 'Kyiv Post, 19.05.2024', t: 'Kyiv Post, 19.05.2024: Hello ‘Liutiy’ UAV – Goodbye Russian Oil Refineries', u: 'https://www.kyivpost.com/post/32898' };
SRC.kpFP1 = { s: 'Kyiv Post, 02.12.2025', t: 'Kyiv Post, 02.12.2025: What Is Fire Point? Co-founders Break Silence at First Public Briefing', u: 'https://www.kyivpost.com/post/65428' };
SRC.upFP1 = { s: 'Ukrajinska Pravda, 18.06.2026', t: 'Ukrajinska Pravda, 18.06.2026: Ukrainian defence company Fire Point presents upgraded FP-1/2 drones with extended range', u: 'https://www.pravda.com.ua/eng/news/2026/06/18/8039970/' };
SRC.huttonFP1 = { s: 'Covert Shores, 23.07.2026', t: 'Covert Shores (H I Sutton), 23.07.2026: Ukrainian FP-1 / FP-2 Deep Strike Drones', u: 'https://www.hisutton.com/FP-1-Drone.html' };
SRC.kp23 = { s: 'Kyiv Post, 10.12.2023', t: 'Kyiv Post, 10.12.2023: A Technophile’s Guide to the Evolution of Russian Shahed Drones', u: 'https://www.kyivpost.com/post/25204' };
SRC.isisWarhead = { s: 'Institute for Science and International Security, 2024', t: 'Institute for Science and International Security, 2024: Alabuga’s Shahed 136 (Geran 2) Warheads: A Dangerous Escalation', u: 'https://isis-online.org/isis-reports/detail/alabugas-shahed-136-geran-2-warheads-a-dangerous-escalation/' };
SRC.milHUR = { s: 'Militarnyi, 18.02.2025', t: 'Militarnyi, 18.02.2025: Ukrainian Defense Intelligence: Russians Significantly Modernized Shahed and Gerbera Drones', u: 'https://militarnyi.com/en/news/ukrainian-defense-intelligence-russians-significantly-modernized-shahed-and-gerbera-drones/' };
SRC.milGeran3 = { s: 'Militarnyi, 16.09.2025', t: 'Militarnyi, 16.09.2025: Ukrainian Intelligence Releases Detailed Analysis of Russian Geran-3 Jet-Powered UAV', u: 'https://militarnyi.com/en/news/ukrainian-intelligence-releases-detailed-analysis-of-russian-geran-3-jet-powered-uav-series-u' };
SRC.kpGeran5 = { s: 'Kyiv Post, 19.01.2026', t: 'Kyiv Post, 19.01.2026: Russia’s Jet-Powered Geran-5 Drone Can Fly 600 km/h, Carry 90 kg Warhead – HUR', u: 'https://www.kyivpost.com/post/68327' };
SRC.milGeran5 = { s: 'Militarnyi, 23.10.2026', t: 'Militarnyi, 23.10.2026: Russia Deploying Two New Variants of Geran-5: What Is Known About Them', u: 'https://militarnyi.com/en/news/russia-deploys-two-new-variants-of-geran-5/' };
SRC.hurGerbera = { s: 'Ukraina sõjaväeluure: Gerbera', t: 'Ukraina sõjaväeluure HUR, portaal War&Sanctions: Gerbera', u: 'https://war-sanctions.gur.gov.ua/en/uav/329' };
SRC.hurGerbera2 = { s: 'Ukraina sõjaväeluure: Gerbera-2', t: 'Ukraina sõjaväeluure HUR, portaal War&Sanctions: Gerbera-2 UAV', u: 'https://war-sanctions.gur.gov.ua/en/page-gerbera-2' };
SRC.fpSite = { s: 'Fire Point, 2026', t: 'Fire Point (tootja): UAV systems FP-1, FP-2', u: 'https://firepoint.technology/en/uav-systems-fp-1-fp-2/' };
SRC.whSting = { s: 'Wild Hornets, 2026', t: 'Wild Hornets (tootja): Sting interceptor', u: 'https://wildhornets.com/en/sting-interceptor' };
SRC.hurGeran5 = { s: 'Ukraina sõjaväeluure: Geran-5', t: 'Ukraina sõjaväeluure HUR, portaal War&Sanctions: Geran-5', u: 'https://war-sanctions.gur.gov.ua/en/page-geran-5' };
SRC.kpGerbera = { s: 'Kyiv Post, 06.02.2025', t: 'Kyiv Post, 06.02.2025: Gerbera (mõõtmed)', u: 'https://www.kyivpost.com/post/46692' };
SRC.milShahed238 = { s: 'Militarnyi, 21.07.2025', t: 'Militarnyi, 21.07.2025: Реактивний Shahed (ukraina keeles)', u: 'https://militarnyi.com/uk/articles/reaktyvnyj-shahed-ne-desheva-erzats-krylata-raketa-ta-nova-zagroza-dlya-ukrayiny/' };
SRC.csis238 = { s: 'CSIS, 02.06.2026', t: 'CSIS Missile Threat, 02.06.2026: Shahed-238', u: 'https://missilethreat.csis.org/missile/shahed-238/' };
SRC.huttonGeran = { s: 'Covert Shores', t: 'Covert Shores (H I Sutton): Russian Geran (Shahed) drones', u: 'https://www.hisutton.com/Russian-Geran-Shahed-Drones.html' };
SRC.alexplShahed = { s: 'Alexpl, Wikimedia Commons (CC BY 4.0)', t: 'Alexpl, Wikimedia Commons: Shahed-136 joonis 3,35 m × 2,50 m (CC BY 4.0)', u: 'https://commons.wikimedia.org/wiki/File:Shahed-136-335-250draw.svg' };
SRC.kremlinGeran5 = { s: 'Venemaa presidendi kantselei, 9.05.2026', t: 'Venemaa presidendi kantselei, Wikimedia Commons: Geran-5 start, 9.05.2026 (CC BY 4.0)', u: 'https://commons.wikimedia.org/wiki/File:Geran-5_launch_-_9_May_2026.png' };
SRC.dpsuGerbera = { s: 'Ukraina piirivalve, Wikimedia Commons (CC BY 4.0)', t: 'Ukraina riiklik piirivalveteenistus, Wikimedia Commons: Gerbera rusud (CC BY 4.0)', u: 'https://commons.wikimedia.org/wiki/File:Гербера_копія.jpg' };
SRC.aeronautFP1 = { s: 'aeronaut.media, 5.05.2026', t: 'aeronaut.media, 5.05.2026: FP-1 drone: all about', u: 'https://aeronaut.media/articles-en/en-fp-1-drone-all-about/' };
SRC.plwikiFP1 = { s: 'Poola Vikipeedia: FP-1', t: 'Vikipeedia (poola keeles): FP-1', u: 'https://pl.wikipedia.org/wiki/FP-1' };
SRC.nvFP1 = { s: 'NV, 10.11.2025', t: 'NV, 10.11.2025: Ukraine fields the low-cost FP-1 long-range drone', u: 'https://english.nv.ua/nation/ukraine-fields-the-low-cost-fp-1-long-range-drone-nv-discloses-the-uav-specs-50559428.html' };
SRC.ajSting = { s: 'Al Jazeera, 4.05.2026', t: 'Al Jazeera (AJLabs), 4.05.2026: What are Sting interceptor drones? (infograafik)', u: 'https://www.aljazeera.com/wp-content/uploads/2026/05/INTERACTIVE-Sting-interceptor-drone-correction-1777887894.png' };
SRC.aeronautSting = { s: 'aeronaut.media', t: 'aeronaut.media: Sting UAV interceptor (Ukraine)', u: 'https://aeronaut.media/articles-en/en-sting-uav-interceptor-ukraine/' };
SRC.hurParodija = { s: 'Ukraina sõjaväeluure, 11.11.2024', t: 'Ukraina sõjaväeluure HUR, 11.11.2024: «Parodii» z RF vpaly u Moldovi', u: 'https://gur.gov.ua/en/content/parodii-z-rf-vpaly-u-moldovi-z-choho-skladaiutsia-falsh-drony-iaki-ahresor-masovo-zastosovuie-u-povitrianykh-atakakh' };
SRC.twzParodija = { s: 'The War Zone, 16.01.2025', t: 'The War Zone, 16.01.2025: This is the type of Russian decoy drone shot down over Kyiv', u: 'https://www.twz.com/air/this-is-the-type-of-russian-decoy-drone-shot-down-over-kyiv-as-britains-prime-minister-met-zelensky' };
SRC.natoMerops = { s: 'NATO, 9.12.2025', t: 'NATO, 9.12.2025: NATO and the US Army demonstrate low-cost counter-UAS system to protect NATO airspace', u: 'https://www.nato.int/en/multimedia/multimedia/videos/2025/12/09/nato-and-the-us-army-demonstrate-low-cost-counter-uas-system-to-protect-nato-airspace' };
SRC.biMerops = { s: 'Business Insider, 20.11.2025', t: 'Business Insider (AOL), 20.11.2025: I watched NATO’s drone killer', u: 'https://www.aol.com/articles/watched-natos-drone-killer-nearly-141707903.html' };
SRC.milMerops = { s: 'Militarnyi, 21.11.2025', t: 'Militarnyi, 21.11.2025: Mysterious Merops intercepted more than a thousand Shahed-like drones over Ukraine', u: 'https://militarnyi.com/en/news/mysterious-merops-intercepted-more-than-a-thousand-shahed-like-drones-over-ukraine/' };
SRC.twzMerops = { s: 'The War Zone, 16.04.2026', t: 'The War Zone, 16.04.2026: Cheap interceptor drones proven in Ukraine protected U.S. troops against Iranian Shaheds', u: 'https://www.twz.com/land/cheap-interceptor-drones-proven-in-ukraine-protected-u-s-troops-against-iranian-shaheds' };
SRC.dlapilotaSan = { s: 'dlapilota.pl (Poola relvastusagentuur)', t: 'dlapilota.pl: Podpisano umowę na 18 baterii systemu antydronowego SAN (Poola relvastusagentuuri teade, poola keeles)', u: 'https://dlapilota.pl/wiadomosci/polska/podpisano-umowe-na-18-baterii-systemu-antydronowego-san' };
SRC.lrtMerops = { s: 'LRT, 23.04.2026', t: 'LRT, 23.04.2026: Lithuanian govt greenlights pilot buy of US interceptor drones', u: 'https://www.lrt.lt/en/news-in-english/19/2906360/lithuanian-govt-greenlights-pilot-buy-of-us-interceptor-drones' };
SRC.lsmBlaze = { s: 'LSM, 6.02.2026', t: 'LSM, 6.02.2026: Latvija, Igaunija un Beļģija saņem pirmos pārtvērējdronus «Blaze» (läti keeles)', u: 'https://www.lsm.lv/raksts/zinas/latvija/06.02.2026-latvija-igaunija-un-belgija-sanem-pirmos-partverejdronus-blaze.a633442/' };
SRC.lsmBlazeMelnis = { s: 'LSM, 17.08.2026', t: 'LSM, 17.08.2026: Drone that was shot down in Latvia entered from Belarus', u: 'https://eng.lsm.lv/article/society/defence/17.08.2026-drone-that-was-shot-down-in-latvia-entered-from-belarus.a659104/' };
SRC.edrBlaze = { s: 'EDR, 6.10.2025', t: 'EDR Magazine, 6.10.2025: DSEI 2025 – Origin Robotics counter-UAS interceptor Blaze', u: 'https://www.edrmagazine.eu/?p=46802' };
SRC.isisDecoy = { s: 'Institute for Science and International Security, 18.12.2024', t: 'Institute for Science and International Security, 18.12.2024: Russian Decoy Drones that Depend on Western Parts Pose a Great Challenge to Ukrainian Defenses', u: 'https://isis-online.org/isis-reports/detail/russian-decoy-drones-that-depend-on-western-parts-pose-a-great-challenge' };
SRC.biSting = { s: 'Business Insider, 12.08.2025', t: 'Business Insider (AOL vahendusel), 12.08.2025: A $2,500 interceptor drone built to destroy Iranian Shaheds was recorded flying at the speed of a bullet train', u: 'https://www.aol.com/news/2-500-interceptor-drone-built-034112966.html' };
SRC.kiAim = { s: 'Kyiv Independent, 11.09.2025', t: 'Kyiv Independent, 11.09.2025: NATO’s response to Russian drones reveals glaring issue with Europe’s air defenses', u: 'https://kyivindependent.com/natos-response-to-russian-drones-reveals-glaring-issue-with-europes-air-defenses' };
SRC.milAim = { s: 'Militarnyi, 11.09.2025', t: 'Militarnyi, 11.09.2025: Shooting Down Russian Drones in Poland Cost NATO Millions', u: 'https://militarnyi.com/en/news/shooting-down-russian-drones-in-poland-cost-nato-millions/' };
// shoot-downs, costs and Estonia's own means (src/content/defence.js), and the 2026 figures in models.js
SRC.nl0910 = { s: 'Hollandi kaitseministeerium, 10.09.2025', t: 'Hollandi kaitseministeerium, 10.09.2025: Dutch F-35s shoot down Russian drones over Poland', u: 'https://ministryofdefence.nl/latest/news/2025/09/10/dutch-f-35s-shoot-down-russian-drones-over-poland' };
SRC.meduzaAim = { s: 'Meduza, 17.09.2025', t: 'Meduza, 17.09.2025: Malfunctioning missile fired from F-16 fell on Polish house during Russian drone incursion, Polish media report', u: 'https://meduza.io/en/news/2025/09/17/malfunctioning-missile-fired-from-f-16-fell-on-polish-house-during-russian-drone-incursion-polish-media-report' };
SRC.mil0519 = { s: 'Kaitsevägi, 19.05.2026', t: 'Kaitsevägi, 19.05.2026: Romanian fighter jet downed a UAV in Estonian airspace', u: 'https://mil.ee/en/news/romanian-fighter-jet-downed-a-uav-in-estonian-airspace/' };
SRC.mapn0519 = { s: 'Rumeenia kaitseministeerium, 19.05.2026', t: 'Rumeenia kaitseministeerium, 19.05.2026: A first for the “Carpathian Vipers” Detachment', u: 'https://english.mapn.ro/cpresa/6777_A-first-for-the-%E2%80%9CCarpathian-Vipers%E2%80%9D-Detachment' };
SRC.hotnewsAim = { s: 'HotNews, 24.07.2026', t: 'HotNews, 24.07.2026: Drona doborâtă în România: cu ce rachetă au tras avioanele (rumeenia keeles)', u: 'https://hotnews.ro/?p=2308793' };
SRC.err1202 = { s: 'ERR, 02.12.2026', t: 'ERR, 02.12.2026: Ukraina droone on Eesti õhuruumi sisenenud 39', u: 'https://www.err.ee/1610212717/ukraina-droone-on-eesti-ohuruumi-sisenenud-39' };
SRC.lvMod0608 = { s: 'Läti kaitseministeerium, 08.06.2026', t: 'Läti kaitseministeerium, 08.06.2026: Allied fighters shoot down foreign drone in Latvian airspace', u: 'https://www.mod.gov.lv/en/news/allied-fighters-shoot-down-foreign-drone-latvian-airspace' };
SRC.avi0608 = { s: 'The Aviationist, 08.06.2026', t: 'The Aviationist, 08.06.2026: French Rafale Shoots Down Unknown Drone Over Latvia', u: 'https://theaviationist.com/2026/06/08/french-rafale-shoots-unknown-drone-over-latvia/' };
SRC.lvMod0814 = { s: 'Läti kaitseministeerium, 14.08.2026', t: 'Läti kaitseministeerium, 14.08.2026: Foreign drone shot down by allied fighter jets in Latvian airspace', u: 'https://www.mod.gov.lv/en/news/foreign-drone-shot-down-allied-fighter-jets-latvian-airspace' };
SRC.stripes0814 = { s: 'Stars and Stripes, 14.08.2026', t: 'Stars and Stripes, 14.08.2026: NATO jets shoot down drone over Latvia', u: 'https://www.stripes.com/theaters/europe/2026-08-14/nato-fighter-jet-shoots-down-drone-latvia-22550042.html' };
SRC.emp0915 = { s: 'Euromaidan Press, 15.09.2026', t: 'Euromaidan Press, 15.09.2026: Italian jets destroyed a drone over Lithuania in the first such shootdown in the country', u: 'https://euromaidanpress.com/2026/09/15/italian-jets-destroyed-a-drone-over-lithuania-in-the-first-such-shootdown-in-the-country/' };
SRC.lrtGerbera = { s: 'LRT, 16.09.2026', t: 'LRT, 16.09.2026: Nausėda: drone shot down over Lithuania was Russian Gerbera headed for Ukraine', u: 'https://lrt.lt/en/news-in-english/19/3054232/nauseda-drone-shot-down-over-lithuania-was-russian-gerbera-headed-for-ukraine' };
SRC.mil1111 = { s: 'Militarnyi, 11.11.2026', t: 'Militarnyi, 11.11.2026: NATO Fighter Jets Twice Fail to Shoot Down Unknown Drone Over Lithuania', u: 'https://militarnyi.com/en/news/nato-fighter-jets-twice-fail-to-shoot-down-unknown-drone-over-lithuania/' };
SRC.yleFi = { s: 'Yle, 24.09.2025', t: 'Yle, 24.09.2025: Asiantuntijat kertovat: Näin paljon Venäjän droonien torjuminen eri keinoilla maksaa (soome keeles)', u: 'https://yle.fi/a/74-20183127' };
SRC.ukdjMica = { s: 'UK Defence Journal, 05.08.2026', t: 'UK Defence Journal, 05.08.2026: French Rafale shot down drone over Latvia in Baltic first', u: 'https://ukdefencejournal.org.uk/french-rafale-shot-down-drone-over-latvia-in-baltic-first/' };
SRC.milRutja26Et = { s: 'Kaitsevägi, 06.03.2026', t: 'Kaitsevägi, 06.03.2026: Kaitsevägi harjutas Rutjal koos liitlastega mehitamata õhusõidukite tõrjumist', u: 'https://mil.ee/uudised/kaitsevagi-harjutas-rutjal-koos-liitlastega-mehitamata-ohusoidukite-torjumist/' };
SRC.prokLublin0910 = { s: 'Lublini ringkonnaprokuratuur, 10.09.2026', t: 'Prokuratura Okręgowa w Lublinie, 10.09.2026: Umorzenie śledztwa w sprawie uderzenia rakiety wojskowej w budynek w Wyrykach-Woli (poola keeles)', u: 'https://www.gov.pl/web/po-lublin/umorzenie-sledztwa-w-sprawie-uderzenia-rakiety-wojskowej-w-budynek-w-wyrykach-woli' };
SRC.rpWyryki0910 = { s: 'Rzeczpospolita, 10.09.2026', t: 'Rzeczpospolita, 10.09.2026: Rakieta w Wyrykach. Dlaczego śledztwo zostało utajnione? Nie dowiemy się, kto zawinił (poola keeles)', u: 'https://www.rp.pl/rosyjskie-drony-nad-polska/art45124881-rakieta-w-wyrykach-dlaczego-sie-nie-dowiemy-z-jakiego-powodu-runela-na-dom' };
SRC.lvNaf0820 = { s: 'Läti relvajõud, 20.08.2026', t: 'Läti relvajõud (Läti kaitseministeeriumi veebilehel), 20.08.2026: The drone shot down in Balvi Municipality was a Ukrainian unmanned aerial vehicle', u: 'https://www.mod.gov.lv/en/news/drone-shot-down-balvi-municipality-was-ukrainian-unmanned-aerial-vehicle' };
SRC.rajaGeoscan = { s: 'Soome piirivalve, 07.12.2026', t: 'Soome piirivalve (Rajavartiolaitos), 07.12.2026: Rajavartiolaitos ei epäile enää rikosta Pellingistä syyskuussa löytynyttä miehittämätöntä ilma-alusta koskien (soome keeles)', u: 'https://raja.fi/-/rajavartiolaitos-ei-epaile-enaa-rikosta-pellingista-syyskuussa-loytynytta-miehittamatonta-ilma-alusta-koskien' };
SRC.whHome = { s: 'Wild Hornets, avaleht, 23.12.2026', t: 'Wild Hornets (tootja), avaleht, vaadatud 23.12.2026: Ukrainian combat and interceptor drones', u: 'https://wildhornets.com/en' };
SRC.apRadev = { s: 'AP, 13.10.2026', t: 'AP (The Irish Newsi vahendusel), 13.10.2026: Drones hit ships in Black Sea sinking one and prompting rescue operations', u: 'https://www.irishnews.com/news/world/drones-hit-ships-in-black-sea-sinking-one-and-prompting-rescue-operations-24F7ASQL2JLQ3LW7HBNXVR5GHU/' };
SRC.upSimRu = { s: 'Ukrajinska Pravda, 12.07.2026', t: 'Ukrajinska Pravda, 12.07.2026: Russia restricts use of foreign SIM cards, blocking censorship circumvention and Ukrainian drone navigation', u: 'https://www.pravda.com.ua/eng/news/2026/07/12/8043664/' };
SRC.meduzaSim = { s: 'Meduza, 14.11.2025', t: 'Meduza, 14.11.2025: Meduza’s analysts break down how Russia’s temporary SIM card blocks are supposed to stop drones — and why they won’t', u: 'https://meduza.io/en/feature/2025/11/14/meduza-s-analysts-break-down-how-russia-s-temporary-sim-card-blocks-are-supposed-to-stop-drones-and-why-they-won-t' };
SRC.hurOrlan = { s: 'Ukraina sõjaväeluure: Orlan-10', t: 'Ukraina sõjaväeluure HUR, portaal War&Sanctions: Орлан-10 (ukraina keeles)', u: 'https://war-sanctions.gur.gov.ua/uav/207' };
SRC.aftechOrlan = { s: 'Airforce Technology: Orlan-10', t: 'Airforce Technology: Orlan-10 unmanned aerial vehicle (UAV) profile (inglise keeles)', u: 'https://www.airforce-technology.com/projects/orlan-10-unmanned-aerial-vehicle-uav/' };
SRC.armyOrlan = { s: 'ArmyInform, 08.04.2022', t: 'ArmyInform, 08.04.2022: «Орлан-10» захищають від РЕБ… скотчем, або Що відомо про ворожий безпілотний авіаційний комплекс (ukraina keeles)', u: 'https://armyinform.com.ua/2022/04/08/orlan-10-zahyshhayut-vid-reb-skotchem-abo-shho-vidomo-pro-vorozhyj-bezpilotnyj-aviaczijnyj-kompleks/' };
SRC.rusiOrlan = { s: 'RUSI, 12.2022', t: 'RUSI, 12.2022: The Orlan Complex: Tracking the Supply Chains of Russia’s Most Successful UAV (PDF, inglise keeles)', u: 'https://static.rusi.org/SR-Orlan-complex-web-final.pdf' };
SRC.armyrecOrlan = { s: 'Army Recognition, 05.05.2018', t: 'Army Recognition, 05.05.2018: More Orlan-10 drones for Russian army in May (inglise keeles)', u: 'https://www.armyrecognition.com/archives/archives-land-defense/land-defense-2018/more-orlan-10-drones-for-russian-army-in-may' };
SRC.tassOrlan = { s: 'TASS, 15.02.2024', t: 'TASS, 15.02.2024: Russia increases output of Orlan drones several times (inglise keeles)', u: 'https://tass.com/defense/1746679' };
SRC.tassOrlanVideo = { s: 'TASS, 17.05.2022', t: 'TASS, 17.05.2022: МО РФ впервые показало кадры работы ударной версии БЛА "Орлан-10" в ходе спецоперации (vene keeles)', u: 'https://tass.ru/armiya-i-opk/14643827' };
SRC.castOrlan = { s: 'CAST, u 2017', t: 'CAST (Anton Lavrov), umbes 2017: Russian UAVs in Syria (inglise keeles)', u: 'http://cast.ru/products/articles/russian-uavs-in-syria.html' };
SRC.stcOrlan = { s: 'STC (Orlan-10 tootja), 06.06.2023', t: 'STC (Специальный Технологический Центр), arhiivikoopia 06.06.2023: Наша продукция (vene keeles)', u: 'https://web.archive.org/web/20230606060907/https://www.stc-spb.ru/production/' };
SRC.dikenOrlan = { s: 'Diken, 19.12.2025', t: 'Diken, 19.12.2025: İçişleri: Rus menşeili olduğu değerlendirilen İHA bulundu (türgi keeles)', u: 'https://www.diken.com.tr/icisleri-rus-menseili-oldugu-degerlendirilen-iha-bulundu/' };
SRC.mtOrlan = { s: 'The Moscow Times (AFP), 19.12.2025', t: 'The Moscow Times (AFP), 19.12.2025: Turkey Says Crashed Drone Believed to Be Russian-Made (inglise keeles)', u: 'https://www.themoscowtimes.com/2025/12/19/turkey-says-crashed-drone-believed-to-be-russian-made-a91495' };
SRC.g4Dincu = { s: 'G4Media, 14.03.2022', t: 'G4Media, 14.03.2022: Dîncu: Drona căzută în judeţul Bistriţa era de cercetare-informaţii, nu avea explozibil (rumeenia keeles)', u: 'https://www.g4media.ro/dincu-drona-cazuta-in-judetul-bistrita-era-de-cercetare-informatii-nu-avea-explozibil.html' };
SRC.hotnewsOrlan = { s: 'HotNews, 14.03.2022', t: 'HotNews, 14.03.2022: Dronă căzută într-un sat din Bistrița Năsăud. Aeronava ar fi un model rusesc Orlan-10 (rumeenia keeles)', u: 'https://hotnews.ro/drona-cazuta-ntr-un-sat-din-bistrita-nasaud-aeronava-ar-fi-un-model-rusesc-orlan-10-politia-spune-ca-nu-avea-nsemne-care-s-o-lege-n-vreun-fel-de-conflictul-ucrainean-140018' };
SRC.hotnewsOrlan2 = { s: 'HotNews, 30.03.2022', t: 'HotNews, 30.03.2022: Rusia se laudă cum folosește în război modelul de dronă care a picat și în România (rumeenia keeles)', u: 'https://hotnews.ro/rusia-se-lauda-cum-foloseste-n-razboi-modelul-de-drona-care-a-picat-si-n-romnia-ministrul-romn-al-apararii-zicea-ca-e-o-jucarie-de-drona-136880' };
SRC.kmuOrlan = { s: 'Ukraina õhuvägi, 14.03.2022', t: 'Ukraina õhuvägi valitsuse veebilehel, 14.03.2022: Безпілотники окупантів уже на території країн НАТО (ukraina keeles)', u: 'https://www.kmu.gov.ua/news/bezpilotniki-okupantiv-uzhe-na-teritoriyi-krayin-nato-komanduvannya-povitryanih-sil-zsu' };
SRC.tgOrlan = { s: 'Türkiye Gazetesi, 22.06.2022', t: 'Türkiye Gazetesi, 22.06.2022: Mantar toplamaya gittiler, Rus İHA’sı buldular (türgi keeles)', u: 'https://www.turkiyegazetesi.com.tr/gundem/mantar-toplamaya-gittiler-rus-ihasi-buldular-876189' };
SRC.svtOresund = { s: 'SVT, 27.02.2026', t: 'SVT, 27.02.2026: Försvaret bekräftar: Drönaren i Öresund var rysk (rootsi keeles)', u: 'https://www.svt.se/nyheter/inrikes/forsvaret-dronaren-var-rysk' };
SRC.tv4Oresund = { s: 'TV4, 27.02.2026', t: 'TV4, 27.02.2026: Försvarsmakten bekräftar: Drönaren i Malmö var rysk (rootsi keeles)', u: 'https://www.tv4.se/artikel/6B1WPuh1DC3NvzPLU9Bb4p/droenaren-i-malmoe-var-rysk' };
SRC.fiIlmav = { s: 'Soome õhuvägi, 23.12.2026', t: 'Soome õhuvägi (Ilmavoimat), 23.12.2026: Ilmavoimat torjui kohteen Suomen ilmatilassa (soome keeles)', u: 'https://ilmavoimat.fi/-/ilmavoimat-torjui-kohteen-suomen-ilmatilassa' };
SRC.fiDefmin = { s: 'Soome kaitseministeerium, 23.12.2026', t: 'Soome kaitseministeerium, 23.12.2026: Epäilty alueloukkaus, jonka Puolustusvoimat on torjunut Suomen ilmatilassa (soome keeles)', u: 'https://defmin.fi/-/epailty-alueloukkaus-jonka-puolustusvoimat-on-torjunut-suomen-ilmatilassa' };
SRC.yleHornet = { s: 'Yle, 23.12.2026', t: 'Yle, 23.12.2026: Ilmavoimien komentaja alas ammutusta droonista tai ohjuksesta: tuli Suomen itärajan yli (soome keeles)', u: 'https://yle.fi/a/74-20263911' };
SRC.sttHornet = { s: 'STT (Demokraatti), 23.12.2026', t: 'STT ajalehes Demokraatti, 23.12.2026: Ilmavoimat: Alasammuttu lentolaite tuli Venäjän puolelta (soome keeles)', u: 'https://demokraatti.fi/ilmavoimat-alasammuttu-lentolaite-tuli-venajan-puolelta' };
SRC.kalevaHornet = { s: 'Kaleva, 23.12.2026', t: 'Kaleva, 23.12.2026: Hornetit seurasivat miehittämätöntä kohdetta 25 minuuttia ennen ampumista (soome keeles)', u: 'https://kaleva.fi/ilmavoimat-miehittamaton-kohde-eteni-suoraviivaise/13825105' };
SRC.lrtNov11 = { s: 'LRT, 11.11.2026', t: 'LRT, 11.11.2026: „Neramiausia naktis“: naikintuvai droną bandė numušti du kartus, tačiau nepavyko (leedu keeles)', u: 'https://www.lrt.lt/naujienos/lietuvoje/2/3111046/neramiausia-naktis-naikintuvai-drona-bande-numusti-du-kartus-taciau-nepavyko' };
SRC.alkasNov11 = { s: 'Alkas.lt, 11.11.2026', t: 'Alkas.lt, 11.11.2026: Lietuvą perskrido dronas: naikintuvams jo numušti nepavyko (leedu keeles)', u: 'https://alkas.lt/2026/11/11/lietuva-perskrido-dronas-nato-naikintuvams-numusti-nepavyko-2026-11-11/' };
SRC.siaureNov11 = { s: 'Šiaurės Rytai, 13.11.2026', t: 'Šiaurės Rytai, 13.11.2026: NATO naikintuvas droną bandė numušti Vabalninko apylinkėse (leedu keeles)', u: 'https://siaure.lt/nato-naikintuvas-drona-bande-numusti-vabalninko-apylinkese/' };
SRC.lounaPM1905 = { s: 'Lõuna Postimees, 19.05.2026', t: 'Lõuna Postimees, 19.05.2026: Rumeenia hävitaja lasi Võrtsjärve ja Põltsamaa vahel alla drooni', u: 'https://lounapostimees.postimees.ee/8473804/rumeenia-havitaja-lasi-vortsjarve-ja-poltsamaa-vahel-alla-drooni' };
// The English Wikipedia articles say what they are: the author asked what a «koondloend» was (23.12.2026).
Object.assign(SRC.wBalt, { s: "Ingliskeelne Vikipeedia: droonijuhtumid Balti riikides ja Soomes", t: "Vikipeedia (inglise keeles): 2026 drone incursions into the Baltic states and Finland (artikkel 2026. aasta droonijuhtumitest Balti riikides ja Soomes, vaadatud 01.12.2026)" });
Object.assign(SRC.wList, { s: "Ingliskeelne Vikipeedia: õhuruumi rikkumiste loend", t: "Vikipeedia (inglise keeles): Violations of non-combatant airspace during the Russo-Ukrainian war (loend õhuruumi rikkumistest riikides, mis ise ei sõdi, vaadatud 01.12.2026)" });
Object.assign(SRC.fp1, { s: "Ingliskeelne Vikipeedia: FP-1", t: "Vikipeedia (inglise keeles): Fire Point FP-1" });
Object.assign(SRC.gerbera, { s: "Ingliskeelne Vikipeedia: Gerbera", t: "Vikipeedia (inglise keeles): Gerbera (drone)" });
// Official sources for what rested on the minister's post, and the night of 11 November (23.12.2026).
SRC.steno2511 = { s: 'Riigikogu stenogramm, 25.11.2026', t: 'Riigikogu stenogramm, 25.11.2026: infotund, «Ukraina droonid Eesti õhuruumis» (kaitseminister Martin Heremi vastused)', u: 'https://stenogrammid.riigikogu.ee/et/202611251200' };
SRC.kk569 = { s: 'Kaitseminister Hanno Pevkur, 10.07.2026', t: 'Kaitseminister Hanno Pevkur: vastus Riigikogu liikme kirjalikule küsimusele nr 569, 10.07.2026', u: 'https://api.riigikogu.ee/api/files/153a26af-26bd-4884-84f2-1011a983f1d7/download' };
SRC.mil2503 = { s: 'Kaitsevägi, 25.03.2026', t: 'Kaitsevägi, 25.03.2026: Täpsustused ohuteavitussüsteemi rakendamisest', u: 'https://mil.ee/uudised/tapsustused-ohuteavitussusteemi-rakendamisest/' };
SRC.errTeavitus1111 = { s: 'ERR, 11.11.2026 (ohuteavitused)', t: 'ERR, 11.11.2026: Riik ja sidefirmad eitavad mobiilside katkestamist öise õhuohuteate ajal', u: 'https://www.err.ee/1610192710/riik-ja-sidefirmad-eitavad-mobiilside-katkestamist-oise-ohuohuteate-ajal' };
SRC.lpm1111 = { s: 'Lõuna-Eesti Postimees, 11.11.2026', t: 'Lõuna-Eesti Postimees, 11.11.2026: Kaheksa maakonda said droonihoiatuse', u: 'https://lounapostimees.postimees.ee/8581115/kaheksa-maakonda-said-droonihoiatuse' };
SRC.lvMod1111 = { s: 'Läti kaitseministeerium, 11.11.2026', t: 'Läti kaitseministeerium, 11.11.2026: Naktī uz 11. novembri Latvijas gaisa telpā ielidojuši trīs bezpilota lidaparāti (läti keeles)', u: 'https://www.mod.gov.lv/lv/zinas/nakti-uz-11-novembri-latvijas-gaisa-telpa-ielidojusi-tris-bezpilota-lidaparati' };
SRC.sargs1111 = { s: 'Sargs.lv, 11.11.2026', t: 'Sargs.lv, 11.11.2026: Naktī Latvijas gaisa telpā ielidojuši trīs gaisa mērķi, viens šķērsojis valsti no Lietuvas līdz Igaunijai (läti keeles)', u: 'https://www.sargs.lv/lv/latvija/2026-11-11/nakti-latvijas-gaisa-telpa-ielidojusi-tris-gaisa-merki-viens-skersojis-valsti-no' };
SRC.lsm1111 = { s: 'LSM, 11.11.2026', t: 'LSM, 11.11.2026: Atcelti brīdinājumi saistībā ar gaisa telpas apdraudējumu – trīs droni pametuši Latvijas gaisa telpu (läti keeles)', u: 'https://www.lsm.lv/raksts/zinas/latvija/10.11.2026-atcelti-bridinajumi-saistiba-ar-gaisa-telpas-apdraudejumu-tris-droni-pametusi-latvijas-gaisa-telpu-precizets.a671411/' };
SRC.d24Poola1211 = { s: 'Defence24, 12.11.2026', t: 'Defence24, 12.11.2026: Dron naruszył polską przestrzeń powietrzną? Sprzeczne głosy z Polski i Litwy (poola keeles)', u: 'https://defence24.pl/polityka-obronna/dron-naruszyl-polska-przestrzen-powietrzna-sprzeczne-glosy-z-polski-i-litwy' };
// Where the FP-7 of 22 December hit: two Ukrainian groups found the place from the president's video (23.12.2026).
SRC.kiberFP7 = { s: 'КіберБорошно, 22.12.2026', t: 'КіберБорошно Telegramis, 22.12.2026: FP-7 tabamuse koht (ukraina keeles)', u: 'https://t.me/kiber_boroshno/13880' };
SRC.dniproFP7 = { s: 'Dnipro Osint, 22.12.2026', t: 'Dnipro Osint Telegramis, 22.12.2026: kaks FP-7 tabamust samas kohas (ukraina keeles)', u: 'https://t.me/DniproOfficial/8529' };
SRC.insFP7 = { s: 'The Insider, 22.12.2026', t: 'The Insider, 22.12.2026: Украина впервые показала попадание своей баллистической ракеты FP-7 — по базе российских военных в Херсонской области (vene keeles)', u: 'https://theins.ru/news/300965' };
SRC.errFP7 = { s: 'ERR, 23.12.2026', t: 'ERR, 23.12.2026: Analüütikud: Ukraina hävitas oma uue raketiga Vene droonijuhtide baasi', u: 'https://www.err.ee/1610232721/analuutikud-ukraina-havitas-oma-uue-raketiga-vene-droonijuhtide-baasi' };
// How the two kinds of engine work, for the mode «Mootor» (pages read on 23.12.2026).
SRC.nasaThrust = { s: 'NASA: Thrust Equation', t: 'NASA, Beginner’s Guide to Aeronautics: Thrust Equation', u: 'https://www.nasa.gov/aeronautics/aeronautics-stem/bga/thrust-equation/' };
SRC.nasaPropeller = { s: 'NASA: Propeller Propulsion', t: 'NASA, Beginner’s Guide to Aeronautics: Propeller Propulsion', u: 'https://www.nasa.gov/aeronautics/aeronautics-stem/bga/propeller-propulsion/' };
SRC.nasaPropulsion = { s: 'NASA: Beginner’s Guide to Propulsion', t: 'NASA: Beginner’s Guide to Propulsion', u: 'https://www.grc.nasa.gov/www/K-12/airplane/bgp.html' };
SRC.nasaTurbojet = { s: 'NASA: Turbojet Engine', t: 'NASA, Beginner’s Guide to Aeronautics: Turbojet Engine', u: 'https://www.nasa.gov/aeronautics/aeronautics-stem/bga/turbojet-engine/' };
SRC.nasaIce = { s: 'NASA: Internal Combustion Engine', t: 'NASA, Beginner’s Guide to Aeronautics: Internal Combustion Engine', u: 'https://www.nasa.gov/aeronautics/aeronautics-stem/bga/internal-combustion-engine/' };
SRC.nasaOtto = { s: 'NASA: Internal Combustion Engine – Otto Cycle', t: 'NASA, Beginner’s Guide to Aeronautics: Internal Combustion Engine – Otto Cycle', u: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/internal-combustion-engine-otto-cycle/' };
SRC.nasaChevrons = { s: 'NASA: Noise – Chevrons', t: 'NASA: Noise – Chevrons', u: 'https://www.nasa.gov/stem-content/noise-chevrons-sg/' };
SRC.eduTwoStroke = { s: 'Energy Education (Calgary ülikool): Two stroke engine', t: 'Energy Education (Calgary ülikool): Two stroke engine', u: 'https://energyeducation.ca/encyclopedia/Two_stroke_engine' };
// The incidents in the original languages (23.12.2026).
SRC.vpRezekne0805 = { s: 'Läti riigipolitsei, 08.05.2026', t: 'Läti riigipolitsei (LV portāls), 08.05.2026: Valsts policija sniedz papildu informāciju: notikuši divu dronu triecieni naftas bāzei Rēzeknē (läti keeles)', u: 'https://lvportals.lv/dienaskartiba/389501-valsts-policija-sniedz-papildu-informaciju-notikusi-divu-dronu-triecieni-naftas-bazei-rezekne-2026' };
SRC.nraRezekne1805 = { s: 'NRA, 18.05.2026', t: 'Neatkarīgā (nra.lv), 18.05.2026: Zināma Rēzeknē nokritušo dronu izcelsme; abi bija aprīkoti ar sprāgstvielām (läti keeles)', u: 'https://nra.lv/latvija/regionos/521334-zinama-rezekne-nokrituso-dronu-izcelsme.htm' };
SRC.lsmPudans0705 = { s: 'LSM, 07.05.2026', t: 'LSM, 07.05.2026: NBS komandieris: Tehniskie līdzekļi dronu pamanīšanā pievīla (läti keeles)', u: 'https://www.lsm.lv/raksts/zinas/latvija/07.05.2026-nbs-komandieris-tehniskie-lidzekli-dronu-pamanisana-pievila.a646155/' };
SRC.mkSpruds1005 = { s: 'Läti valitsus, 10.05.2026', t: 'Läti valitsus (LV portāls), 10.05.2026: Ministru prezidente pieprasa aizsardzības ministra Andra Sprūda atkāpšanos no amata (läti keeles)', u: 'https://lvportals.lv/dienaskartiba/389517-ministru-prezidente-pieprasa-aizsardzibas-ministra-andra-spruda-atkapsanos-no-amata-2026' };
SRC.lvpSilina1405 = { s: 'LV portāls, 14.05.2026', t: 'LV portāls, 14.05.2026: Ministru prezidente Evika Siliņa paziņo par demisiju (läti keeles)', u: 'https://lvportals.lv/norises/389716-ministru-prezidente-evika-silina-pazino-par-demisiju-2026' };
SRC.lsmSilina1405 = { s: 'LSM, 14.05.2026', t: 'LSM, 14.05.2026: VIDEO: Premjere Evika Siliņa demisionē – krīt jau iepriekš faktiski izjukusī valdība. Ziņu speciālizlaidums (läti keeles)', u: 'https://www.lsm.lv/raksts/zinas/latvija/14.05.2026-tiesraide-evika-silina-sniedz-pazinojumu-medijiem-zinu-specializlaidums.a647072/' };
SRC.vpDridzis2305 = { s: 'Läti riigipolitsei, 23.05.2026', t: 'Läti riigipolitsei (LV portāls), 23.05.2026: Informācija par nokritušu dronu Dridža ezerā, Krāslavas novadā (PAPILDINĀTS plkst. 19.20) (läti keeles)', u: 'https://lvportals.lv/dienaskartiba/390133-informacija-par-nokritusu-dronu-dridza-ezera-kraslavas-novada-papildinats-plkst-19-20-2026' };
SRC.lsmDridzis2305 = { s: 'LSM, 23.05.2026', t: 'LSM, 23.05.2026: Dridža ezerā iekritis un uzsprādzis drons, cietušo nav; aculiecinieks dalās ar redzēto (läti keeles)', u: 'https://www.lsm.lv/raksts/zinas/latvija/23.05.2026-dridza-ezera-iekritis-un-uzspradzis-drons-cietuso-nav-aculiecinieks-dalas-ar-redzeto.a648439/' };
SRC.lsmDridzis2405 = { s: 'LSM, 24.05.2026', t: 'LSM, 24.05.2026: NBS noslēguši drona atlūzu meklēšanas darbus Drīdža ezerā (läti keeles)', u: 'https://www.lsm.lv/raksts/zinas/latvija/24.05.2026-nbs-noslegusi-drona-atluzu-meklesanas-darbus-dridza-ezera.a648507/' };
SRC.lsmBerzgale0806 = { s: 'LSM, 08.06.2026', t: 'LSM, 08.06.2026: Latvijā pirmo reizi notriec no ārzemēm ielidojušu dronu (läti keeles)', u: 'https://www.lsm.lv/raksts/zinas/latvija/08.06.2026-latvija-pirmo-reizi-notriec-no-arzemem-ielidojusu-dronu.a650545/' };
SRC.lsmBerzgale0906 = { s: 'LSM, 09.06.2026', t: 'LSM, 09.06.2026: Pirmdien notriektā drona atlūzu meklēšanu neplāno turpināt (läti keeles)', u: 'https://www.lsm.lv/raksts/zinas/latvija/09.06.2026-pirmdien-notriekta-drona-atluzu-meklesanu-neplano-turpinat.a650696/' };
SRC.jaunsBerzgale0906 = { s: 'Jauns.lv, 09.06.2026', t: 'Jauns.lv, 09.06.2026: Dienesti pārtraukuši meklēt pirmdien Rēzeknes novadā notriektā drona atlūzas (läti keeles)', u: 'https://jauns.lv/raksts/zinas/713302-dienesti-partraukusi-meklet-pirmdien-rezeknes-novada-notriekta-drona-atluzas' };
SRC.nraLudza3011 = { s: 'NRA, 30.11.2026', t: 'Neatkarīgā (nra.lv, LETA), 30.11.2026: NBS sniedz skaidrojumu par pagājušās nedēļas dronu Ludzas novadā (läti keeles)', u: 'https://nra.lv/latvija/regionos/535575-nbs-sniedz-skaidro-no-kurienes-ludzas-novada-ielidoja-drons.htm' };
SRC.lsmLudza3011 = { s: 'LSM, 30.11.2026', t: 'LSM, 30.11.2026: Ludzas novadā aizvadītajā nedēļā ielidojušais drons, visticamāk, bija no Ukrainas (läti keeles)', u: 'https://www.lsm.lv/raksts/zinas/latvija/30.11.2026-ludzas-novada-aizvaditaja-nedela-ielidojusais-drons-visticamak-bija-no-ukrainas.a674107/' };
SRC.bnsGerbera2807 = { s: 'BNS, 28.07.2025', t: 'BNS, 28.07.2025: Į Lietuvą iš Baltarusijos įskrido dar vienas bepilotis orlaivis (dar papildytas) (leedu keeles)', u: 'https://bns.lt/en/naujiena/i-lietuva-is-baltarusijos-iskrido-dar-vienas-bepilotis-orlaivis-dar-papildytas-8qi72uer' };
SRC.lrtGrunskiene0508 = { s: 'LRT, 05.08.2025', t: 'LRT, 05.08.2025: Grunskienė: poligone nukritęs dronas gabeno sprogstamąjį užtaisą (leedu keeles)', u: 'https://www.lrt.lt/naujienos/lietuvoje/2/2634389/grunskiene-poligone-nukrites-dronas-gabeno-sprogstamaji-uztaisa' };
SRC.lrtNkvc1609 = { s: 'LRT, 16.09.2025', t: 'LRT, 16.09.2025: NKVC neigia pasirodžiusią informaciją, jog nukritęs dronas buvo paleistas iš Baltarusijos (leedu keeles)', u: 'https://www.lrt.lt/naujienos/lietuvoje/2/2679951/ziniasklaida-liepa-lietuvoje-nukrites-dronas-su-sprogmenimis-esa-paleistas-baltarusijoje' };
SRC.lvModShahed24 = { s: 'Läti kaitseministeerium, september 2024', t: 'Läti kaitseministeerium, september 2024: The Russian out of control drone that crashed in Gaigalava parish was a "Shahed" type drone', u: 'https://mod.gov.lv/en/news/russian-out-control-drone-crashed-gaigalava-parish-was-shahed-type-drone' };
SRC.lsmShahed0909 = { s: 'LSM, 09.09.2024', t: 'LSM, 09.09.2024: NBS: Rēzeknes novadā nokritušais Krievijas «Šahed» drons bija aprīkots ar sprāgstvielu (läti keeles)', u: 'https://lsm.lv/raksts/zinas/latvija/09.09.2024-nbs-rezeknes-novada-nokritusais-krievijas-sahed-drons-bija-aprikots-ar-spragstvielu.a568086' };
SRC.lsmKozlovskis1205 = { s: 'LSM, 12.05.2026', t: 'LSM, 12.05.2026: Iekšlietu ministrs par Rēzeknē nokritušajiem droniem: Iedzīvotājus šūnu apraidē varēja brīdināt ātrāk (läti keeles)', u: 'https://www.lsm.lv/raksts/zinas/latvija/12.05.2026-iekslietu-ministrs-par-rezekne-nokritusajiem-droniem-iedzivotajus-sunu-apraide-vareja-bridinat-atrak.a646696/' };
SRC.lrtLavysas2303 = { s: 'LRT, 23.03.2026', t: 'LRT, 23.03.2026: Lietuvos kariuomenė naktį skridusio drono nepastebėjo, rastas vidaus degimo variklis (leedu keeles)', u: 'https://www.lrt.lt/naujienos/lietuvoje/2/2876536/tiesiogiai-lietuvos-kariuomenes-komentaras-apie-nakti-varenos-rajone-sprogusi-drona' };
SRC.laikasLavysas2403 = { s: 'Laikas.lt, 24.03.2026', t: 'Laikas.lt, 24.03.2026: Kas iš tiesų kirto Lietuvos dangų: Ruginienė įvardijo, kieno buvo dronas, tačiau abejonių lieka (leedu keeles)', u: 'https://www.laikas.lt/kas-is-tiesu-kirto-lietuvos-dangu-ruginiene-ivardijo-kieno-buvo-dronas-taciau-abejoniu-lieka-210422/' };
SRC.lrtUrm2503 = { s: 'LRT, 25.03.2026', t: 'LRT, 25.03.2026: URM: apie drono incidentą Varėnoje Lietuva informavo NATO sąjungininkus (leedu keeles)', u: 'https://www.lrt.lt/naujienos/lietuvoje/2/2878343/urm-apie-drono-incidenta-varenoje-lietuva-informavo-nato-sajungininkus' };
SRC.nbsKraslava2503 = { s: 'Läti relvajõud, 25.03.2026', t: 'Läti relvajõud (LV portāls), 25.03.2026: Latvijā nokritušais drons identificēts kā Ukrainas izcelsmes (läti keeles)', u: 'https://lvportals.lv/dienaskartiba/387760-latvija-nokritusais-drons-identificets-ka-ukrainas-izcelsmes-2026' };
SRC.lsmKraslava2503 = { s: 'LSM, 25.03.2026', t: 'LSM, 25.03.2026: Latvijā no Krievijas ielidojis un nokritis Ukrainas drons (läti keeles)', u: 'https://www.lsm.lv/raksts/zinas/latvija/25.03.2026-latvija-no-krievijas-ielidojis-un-nokritis-ukrainas-drons.a640307/' };
SRC.lsmRugaji1408 = { s: 'LSM, 14.08.2026', t: 'LSM, 14.08.2026: Aizsardzības ministrs: Lēmums par drona notriekšanu pieņemts, lai tas nenodarītu kaitējumu Latvijas iedzīvotājiem (läti keeles)', u: 'https://www.lsm.lv/raksts/zinas/latvija/14.08.2026-aizsardzibas-ministrs-lemums-par-drona-notrieksanu-pienemts-lai-tas-nenodaritu-kaitejumu-latvijas-iedzivotajiem.a658827/' };
SRC.politiDK2506 = { s: 'Taani politsei, 25.06.2026', t: 'Rigspolitiet, 25.06.2026: Politiet har styrket indsatsen på droneområdet (taani keeles)', u: 'https://politi.dk/rigspolitiet/nyhedsliste/politiet-har-styrket-indsatsen-paa-droneomraadet/2026/06/25' };
SRC.ingKbh1003 = { s: 'Ingeniøren, 10.03.2026', t: 'Ingeniøren, 10.03.2026: Var der droner eller ej? Detaljer om lufthavnsmystik må vente til efter valget (taani keeles)', u: 'https://ing.dk/artikel/var-der-droner-eller-ej-detaljer-om-lufthavnsmystik-maa-vente-til-efter-valget' };
SRC.nrkGardermoen = { s: 'NRK, 06.11.2025', t: 'NRK, 06.11.2025: Politiet henlegger dronesak på Gardermoen (norra keeles)', u: 'https://www.nrk.no/stor-oslo/politiet-henlegger-dronesak-pa-gardermoen-1.17641826' };
SRC.bianetSamsun = { s: 'Bianet, 16.05.2026', t: 'Bianet (AA järgi), 16.05.2026: Samsun’da İHA düştü: Olayla ilgili inceleme başlatıldı (türgi keeles)', u: 'https://bianet.org/haber/samsunda-iha-dustu-olayla-ilgili-inceleme-baslatildi-319690' };
SRC.sozcuSamsun = { s: 'Sözcü, 16.05.2026', t: 'Sözcü, 16.05.2026: Samsun’da sokak ortasına İHA düştü (türgi keeles)', u: 'https://www.sozcu.com.tr/samsun-da-sokak-ortasina-iha-dustu-p320116' };
SRC.vitrinSamsun = { s: 'Haber Vitrini, 17.05.2026', t: 'Haber Vitrini (ajalehe Doğu Haber järgi), 17.05.2026: Samsun’da caddeye düşen İHA bakın hangi ülkeye ait (türgi keeles)', u: 'https://www.habervitrini.com/haber/samsunda-caddeye-dusen-iha-bakin-hangi-ulkeye-ait-1778965600325' };
SRC.defNL2311 = { s: 'Hollandi kaitseministeerium, 23.11.2025', t: 'Ministerie van Defensie, 23.11.2025: Update: Optreden tegen drones boven vliegvelden (hollandi keeles)', u: 'https://www.defensie.nl/nieuws/251123-optreden-tegen-drones-boven-vliegbasis-volkel' };
SRC.nosEindhoven2211 = { s: 'NOS, 22.11.2025', t: 'NOS, 22.11.2025: Vliegverkeer Eindhoven twee uur plat, Defensie neemt maatregelen tegen drones (hollandi keeles)', u: 'https://nos.nl/artikel/2591558-vliegverkeer-eindhoven-twee-uur-plat-defensie-neemt-maatregelen-tegen-drones' };
SRC.kst30806 = { s: 'Hollandi kaitseministri kiri parlamendile, 25.11.2025', t: 'Tweede Kamer, 30 806 nr. 59, 25.11.2025: Brief van de minister en staatssecretaris van Defensie (hollandi keeles)', u: 'https://zoek.officielebekendmakingen.nl/kst-30806-59.html' };
SRC.obVolkel2601 = { s: 'Omroep Brabant, 26.01.2026', t: 'Omroep Brabant, 26.01.2026: Onderzoek naar drones boven vliegbases Volkel en Eindhoven ‘loopt dood’ (hollandi keeles)', u: 'https://www.omroepbrabant.nl/nieuws/6002583/onderzoek-naar-drones-boven-vliegbases-volkel-en-eindhoven-loopt-dood' };
SRC.bianetMsb1812 = { s: 'Türgi kaitseministeerium, 18.12.2025', t: 'Bianet, 18.12.2025: MSB’den düşürülen İHA’yla ilgili açıklama: Süreç başarıyla sonuçlandırılmıştır (kaitseministeeriumi avaldus, türgi keeles)', u: 'https://bianet.org/haber/msbden-dusurulen-ihayla-ilgili-aciklama-surec-basariyla-sonuclandirilmistir-314648' };
SRC.yenisafakElmadag = { s: 'Yeni Şafak, 17.12.2025', t: 'Yeni Şafak, 17.12.2025: Kaçak İHA’nın menşei araştırılacak (türgi keeles)', u: 'https://www.yenisafak.com/gundem/kacak-ihanin-mensei-arastirilacak-4779159' };
SRC.novilistJarun = { s: 'Novi list, 13.04.2022', t: 'Novi list, 13.04.2022: Aviobomba u dronu koji je pao na Zagreb imala je improvizirani eksploziv, ali bez TNT-a (horvaadi keeles)', u: 'https://www.novilist.hr/novosti/hrvatska/aviobomba-u-dronu-koji-je-pao-na-zagreb-imala-je-improvizirani-eksploziv-bez-tnt-a-zapis-crne-kutije-je-unisten/' };
SRC.indexRumeenia = { s: 'Rumeenia kaitseministeerium (Index), 11.03.2022', t: 'Index, 11.03.2022: Rumunjska o letjelici koja je pala u Zagrebu: Nismo je stigli oboriti (Rumeenia kaitseministeeriumi avaldus, horvaadi keeles)', u: 'https://www.index.hr/vijesti/clanak/rumunjska-o-letjelici-nismo-je-stigli-oboriti-izasla-je-iz-zemlje-nakon-3-minute/2346588.aspx' };
SRC.indexJarun = { s: 'Index, 11.03.2022', t: 'Index, 11.03.2022: Banožić: Znamo odakle je došla letjelica (horvaadi keeles)', u: 'https://www.index.hr/vijesti/clanak/banozic-znamo-odakle-je-dosla-letjelica/2346689.aspx' };
SRC.tportalJarun = { s: 'tportal, 21.12.2026', t: 'tportal, 21.12.2026: Slučaj koji je uznemirio Zagrepčane ponovno u fokusu: Odgovori bi mogli ostati tajna desetljećima (horvaadi keeles)', u: 'https://www.tportal.hr/vijesti/clanak/slucaj-koji-je-uznemirio-zagrepcane-ponovno-u-fokusu-odgovori-bi-mogli-ostati-tajna-desetljecima-20261221' };
SRC.vrtKBjammer = { s: 'VRT, 02.11.2025', t: 'VRT NWS, 02.11.2025: Anti-dronewapen ingezet boven luchtmachtbasis van Kleine-Brogel (hollandi keeles)', u: 'https://www.vrt.be/vrtnws/nl/2025/11/02/weer-drones-gesignaleerd-boven-luchtmachtbasis-van-kleine-brogel/' };
SRC.vrtKB0211 = { s: 'VRT, 02.11.2025', t: 'VRT NWS, 02.11.2025: Alweer drones boven luchtmachtbasis van Kleine-Brogel: politiehelikopter ingezet, maar opnieuw zonder resultaat (hollandi keeles)', u: 'https://www.vrt.be/vrtnws/nl/2025/11/02/opnieuw-drones-in-kleine-brogel/' };
SRC.vrtPano1304 = { s: 'VRT, 15.04.2026', t: 'VRT NWS, 15.04.2026: Hoe groot was de dreiging en waarom wees Defensie naar Rusland? Pano vindt geen bewijs van vijandige drones boven België (hollandi keeles)', u: 'https://www.vrt.be/vrtnws/nl/2026/04/13/pano-waar-zijn-de-drones/' };
SRC.wnpOsiny = { s: 'WNP, 20.08.2025', t: 'WNP, 20.08.2025: Incydent pod Osinami. Szef MON: to prowokacja rosyjska (poola keeles)', u: 'https://www.wnp.pl/bezpieczenstwo/incydent-pod-osinami-szef-mon-to-prowokacja-rosyjska,975891.html' };
SRC.prokOsiny2108 = { s: 'Lublini ringkonnaprokuratuur, 21.08.2025', t: 'Prokuratura Okręgowa w Lublinie, 21.08.2025: Działania prokuratury na miejscu eksplozji dronu w miejscowości Osiny pow. łukowski (poola keeles)', u: 'https://www.gov.pl/web/po-lublin/dzialania-prokuratury-na-miejscu-eksplozji-dronu-w-miejscowosci-osiny-pow-lukowski' };
SRC.tuOslo = { s: 'Teknisk Ukeblad, 23.09.2025', t: 'Teknisk Ukeblad, 23.09.2025: Oslo lufthavn måtte stenge etter droneobservasjoner (norra keeles)', u: 'https://www.tu.no/artikler/oslo-lufthavn-matte-stenge-etter-droneobservasjoner/562586' };
// The incidents in the original languages (23.12.2026).
SRC.mdMod1711 = { s: 'Moldova kaitseministeerium, 17.11.2026', t: 'Moldova kaitseministeerium (army.md), 17.11.2026: Informează! (rumeenia keeles)', u: 'https://www.army.md/ro/comunicate-de-presa/informeaza-39' };
SRC.mdModNov20 = { s: 'Moldova kaitseministeerium, 20.11.2026', t: 'Moldova kaitseministeerium (army.md), 20.11.2026: Zece incidente aeriene în Republica Moldova, în perioada 14–20 noiembrie 2026 (rumeenia keeles)', u: 'https://www.army.md/ro/comunicate-de-presa/zece-incidente-aeriene-republica-moldova-perioada-14-20-noiembrie-2026' };
SRC.mdModNov = { s: 'Moldova kaitseministeerium, 01.12.2026', t: 'Moldova kaitseministeerium (army.md), 01.12.2026: Amenințări aeriene în creștere: în noiembrie, Republica Moldova a înregistrat cel mai mare număr lunar de incidente din 2026 (rumeenia keeles)', u: 'https://www.army.md/ro/comunicate-de-presa/amenintari-aeriene-crestere-noiembrie-republica-moldova-inregistrat-cel-mai' };
SRC.mdMod0310 = { s: 'Moldova kaitseministeerium, 03.10.2026', t: 'Moldova kaitseministeerium (army.md), 03.10.2026: Precizează (rumeenia keeles)', u: 'https://www.army.md/ro/comunicate-de-presa/precizeaza' };
SRC.mdModOkt = { s: 'Moldova kaitseministeerium, 02.11.2026', t: 'Moldova kaitseministeerium (army.md), 02.11.2026: În luna octombrie, spațiul aerian al Republicii Moldova a fost încălcat de 19 ori, iar șase drone au explodat la sol (rumeenia keeles)', u: 'https://www.army.md/ro/comunicate-de-presa/luna-octombrie-spatiul-aerian-al-republicii-moldova-fost-incalcat-de-19-ori-iar' };
SRC.nmBanderol = { s: 'NewsMaker, 03.10.2026', t: 'NewsMaker, 03.10.2026: Cratere, componente similare Banderol, elemente provenite din partea de luptă: detalii de la Poliție după survolările și exploziile din 3 octombrie (rumeenia keeles)', u: 'https://newsmaker.md/ro/cratere-componente-similare-rachetei-banderol-detalii-de-la-poli%c8%9bie-dup%c4%83-exploziile-din-3-octombrie' };
SRC.nmMold0310 = { s: 'NewsMaker, 03.10.2026', t: 'NewsMaker, 03.10.2026: Mai multe drone au survolat Moldova sâmbătă: explozii și fragmente depistate la Căușeni, Hîncești, Ștefan Vodă și Anenii Noi (rumeenia keeles)', u: 'https://newsmaker.md/ro/mai-multe-drone-au-survolat-moldova-s%c3%a2mb%c4%83t%c4%83-explozii-%c8%99i-fragmente-depistate-la-c%c4%83u%c8%99eni-h%c3%aence%c8%99ti-%c8%99tefan-vod%c4%83-%c8%99i-anenii-noi' };
SRC.bgGov1310 = { s: 'Bulgaaria valitsus, 13.10.2026', t: 'Bulgaaria valitsus (government.bg), 13.10.2026: Премиерът Румен Радев свика извънредно заседание на Съвета по сигурността заради нова атака срещу търговски кораб на 18 мили източно от Бяла (bulgaaria keeles)', u: 'https://www.government.bg/bg/prestsentar/novini/premierat-rumen-radev-svika-izvanredno-zasedanie-na-saveta-po-sigurnostta-zaradi-nova-ataka-sreshtu-targovski-korab-na-18-mili-iztochno-ot-byala' };
SRC.bntStoyanov = { s: 'BNT, 13.10.2026', t: 'Bulgaaria rahvusringhääling BNT, 13.10.2026: Димитър Стоянов: Очакваме дроновете, атакували кораби край Крапец, да са руски (bulgaaria keeles)', u: 'https://bntnews.bg/news/dimitar-stoyanov-ochakvame-dronovete-atakuvali-korabi-krai-krapec-da-sa-ruski-1416897news.html' };
SRC.bgGov1510 = { s: 'Bulgaaria valitsus, 15.10.2026', t: 'Bulgaaria valitsus (government.bg), 15.10.2026: Премиерът Румен Радев в Брюксел: Агресията срещу цивилни и търговски кораби е недопустима и затова ще предложим мораториум върху каквито и да е военни удари срещу тях в Черно море (bulgaaria keeles)', u: 'https://www.government.bg/bg/prestsentar/novini/premierat-rumen-radev-v-bryuksel-agresiyata-sreshtu-tsivilni-i-targovski-korabi-e-nedopustima-i-zatova-shte-predlozhim-moratorium-varhu-kakvito-i-da-e-voenni-udari-sreshtu-tyah-v-cherno-more' };
SRC.bntChelsea = { s: 'BNT, 10.12.2026', t: 'Bulgaaria rahvusringhääling BNT, 10.12.2026: Специално: Екип на БНТ се качи на борда на кораба „Челси 3“, разследващите откриха огромни пробойни (СНИМКИ) (bulgaaria keeles)', u: 'https://bntnews.bg/news/specialno-ekip-na-bnt-se-kachi-na-borda-na-koraba-chelsi-3-razsledvashtite-otkriha-ogromni-proboini-snimki-1426898news.html' };
SRC.bgGov0610 = { s: 'Bulgaaria valitsus, 06.10.2026', t: 'Bulgaaria valitsus (government.bg), 06.10.2026: Румен Радев: Атаката срещу два търговски кораба в българската икономическа зона е абсолютно недопустима (bulgaaria keeles)', u: 'https://www.government.bg/bg/prestsentar/novini/rumen-radev-atakata-sreshtu-dva-targovski-koraba-v-balgarskata-ikonomicheska-zona-e-absolyutno-nedopustima' };
SRC.bntAlfa = { s: 'BNT, 07.10.2026', t: 'Bulgaaria rahvusringhääling BNT, 07.10.2026: Прекратява се операцията по издирването на екипажа на потопения кораб "Алфа Уатан" (bulgaaria keeles)', u: 'https://bntnews.bg/news/prekratyava-se-operaciyata-po-izdirvaneto-na-ekipazha-na-potopeniya-korab-alfa-uatan-1415762news.html' };
SRC.bntSyria = { s: 'BNT, 08.10.2026', t: 'Bulgaaria rahvusringhääling BNT, 08.10.2026: Сирия поиска независимо разследване на потъването на кораба "Алфа Уатан" (bulgaaria keeles)', u: 'https://bntnews.bg/news/siriya-poiska-nezavisimo-razsledvane-na-potavaneto-na-koraba-alfa-uatan-1416001news.html' };
SRC.bntPetrova = { s: 'BNT, 08.10.2026', t: 'Bulgaaria rahvusringhääling BNT, 08.10.2026: Външният министър ще привика Митрофанова, ако се докаже, че атаката в Черно море е руска (bulgaaria keeles)', u: 'https://bntnews.bg/news/vanshniyat-ministar-shte-privika-mitrofanova-ako-se-dokazhe-che-atakata-v-cherno-more-e-ruska-1415947news.html' };
SRC.bgGov0808 = { s: 'Bulgaaria valitsus, 08.08.2026', t: 'Bulgaaria valitsus (government.bg), 08.08.2026: Премиерът Радев: Дрон е навлязъл в българското въздушно пространство от Румъния и се е взривил, при което няма пострадали хора и материални поражения (bulgaaria keeles)', u: 'https://www.government.bg/bg/prestsentar/novini/premierat-radev-dron-e-navlyazal-v-balgarskoto-vazdushno-prostranstvo-ot-rumaniya-i-se-e-vzrivil-pri-koeto-nyama-postradali-hora-i-materialni-porazhenia' };
SRC.bntKardam = { s: 'BNT, 10.08.2026', t: 'Bulgaaria rahvusringhääling BNT, 10.08.2026: Какво установиха властите за падналия край Кардам дрон (bulgaaria keeles)', u: 'https://bntnews.bg/news/kakvo-ustanoviha-vlastite-za-padnaliya-krai-kardam-dron-1407341news.html' };
SRC.bntKardam14 = { s: 'BNT, 14.08.2026', t: 'Bulgaaria rahvusringhääling BNT, 14.08.2026: Димитър Стоянов за падналия дрон край Кардам: Отговор от Украйна все още не сме получили (bulgaaria keeles)', u: 'https://bntnews.bg/news/dimitar-stoyanov-za-padnaliya-dron-krai-kardam-otgovor-ot-ukraina-vse-oshte-ne-sme-poluchili-1408033news.html' };
SRC.agerNasl = { s: 'Agerpres, 31.10.2022', t: 'Agerpres, 31.10.2022: Republica Moldova a declarat persona non grata un reprezentant al ambasadei ruse la Chişinău (rumeenia keeles)', u: 'https://agerpres.ro/politic-extern/2022/10/31/republica-moldova-a-declarat-persona-non-grata-un-reprezentant-al-ambasadei-ruse-la-chisinau--1005462' };
SRC.nmNasl = { s: 'NewsMaker, 09.11.2022', t: 'NewsMaker, 09.11.2022: Lilian Carp: Racheta de la Naslavcea a fost lansată de pe o navă maritimă. Noi detalii despre incident (rumeenia keeles)', u: 'https://newsmaker.md/ro/video-lilian-carp-racheta-de-la-naslavcea-a-fost-lansata-de-pe-o-nava-maritima-noi-detalii-despre-incident' };
SRC.mapnPlauru23 = { s: 'Rumeenia kaitseministeerium, 09.09.2023', t: 'Rumeenia kaitseministeerium (mapn.ro), 09.09.2023: Comunicat de presă (nr 329, rumeenia keeles)', u: 'https://www.mapn.ro/cpresa/18094_comunicat-de-presa' };
SRC.mapnPlauru24 = { s: 'Rumeenia kaitseministeerium, 26.07.2024', t: 'Rumeenia kaitseministeerium (mapn.ro), 26.07.2024: Cercetările în zonele din proximitatea porturilor ucrainene continuă, pentru identificarea posibilelor fragmente de drone căzute pe teritoriul național (rumeenia keeles)', u: 'https://www.mapn.ro/cpresa/18527_cercetarile-in-zonele-din-proximitatea-porturilor-ucrainene-continua,-pentru-identificarea-posibilelor-fragmente-de-drone-cazute-pe-teritoriul-național' };
SRC.mapnPlauru26 = { s: 'Rumeenia kaitseministeerium, 02.10.2026', t: 'Rumeenia kaitseministeerium (mapn.ro), 02.10.2026: Informație de presă (nr 318, rumeenia keeles)', u: 'https://www.mapn.ro/cpresa/19427_informație-de-presa' };
SRC.mdMod0809 = { s: 'Moldova kaitseministeerium, 08.09.2026', t: 'Moldova kaitseministeerium (army.md), 08.09.2026: Informează! (rumeenia keeles)', u: 'https://www.army.md/ro/comunicate-de-presa/informeaza-11' };
SRC.nmMihaileni = { s: 'NewsMaker, 09.09.2026', t: 'NewsMaker, 09.09.2026: Drona prăbușită în apropiere de Mihăilenii Vechi: poliția a depistat fragmente similare unui aparat de tip „Gheran” (rumeenia keeles)', u: 'https://newsmaker.md/ro/drona-prabusita-in-apropiere-de-mihailenii-vechi-politia-a-depistat-fragmente-similare-unui-aparat-de-tip-gheran' };
SRC.mapnMihaileni = { s: 'Rumeenia kaitseministeerium, 08.09.2026', t: 'Rumeenia kaitseministeerium (mapn.ro), 08.09.2026: Precizări (nr 286, rumeenia keeles)', u: 'https://www.mapn.ro/cpresa/19394_precizari' };
SRC.rfePuiesti = { s: 'Raadio Vaba Euroopa, 25.11.2025', t: 'Europa Liberă România, 25.11.2025: O dronă care a zburat sute de kilometri deasupra României s-a prăbușit în județul Vaslui (rumeenia keeles)', u: 'https://romania.europalibera.org/a/33603982.html' };
SRC.hotnewsPuiesti = { s: 'HotNews, 25.11.2025', t: 'HotNews, 25.11.2025: Drona căzută în județul Vaslui „nu avea încărcătură explozivă”, anunță ministrul Apărării (rumeenia keeles)', u: 'https://hotnews.ro/?p=2115895' };
SRC.veridicaPuiesti = { s: 'Veridica, 28.11.2025', t: 'Veridica, 28.11.2025: Fake news: Drona prăbușită în județul Vaslui e ucraineană, nu rusească (rumeenia keeles)', u: 'https://www.veridica.ro/fake-news-dezinformare-propaganda/fake-news-drona-prabusita-in-judetul-vaslui-e-ucraineana-nu-ruseasca' };
SRC.mapnGalati = { s: 'Rumeenia kaitseministeerium, 31.05.2026', t: 'Rumeenia kaitseministeerium (mapn.ro), 31.05.2026: Informație de presă (nr 167, tehnilise uurimise tulemus, rumeenia keeles)', u: 'https://www.mapn.ro/cpresa/19275_informație-de-presa' };
SRC.mapnGalati163 = { s: 'Rumeenia kaitseministeerium, 29.05.2026', t: 'Rumeenia kaitseministeerium (mapn.ro), 29.05.2026: Informație de presă (nr 163, rumeenia keeles)', u: 'https://www.mapn.ro/cpresa/19271_informație-de-presa' };
SRC.mapnGalati29 = { s: 'Rumeenia kaitseministeerium, 29.05.2026', t: 'Rumeenia kaitseministeerium (mapn.ro), 29.05.2026: Informație de presă (nr 164, rumeenia keeles)', u: 'https://www.mapn.ro/cpresa/19272_informație-de-presa' };
// Balloons (23.12.2026).
SRC.bnsPall1306 = { s: 'BNS, 13.06.2026', t: 'BNS, 13.06.2026: Dėl meteorologinio baliono Vilniaus apskrityje trumpam buvo paskelbtas oro pavojus (leedu keeles)', u: 'https://bns.lt/naujiena/del-meteorologinio-baliono-vilniaus-apskrityje-trumpam-buvo-paskelbtas-oro-pavojus-dar-papildytas-tmce4mbf' };
SRC.suspPall23 = { s: 'Suspilne, 2023', t: 'Suspilne, veebruar 2023: Російські повітряні кулі над Україною. Чим вони загрожують та як їх збивати (ukraina keeles)', u: 'https://suspilne.media/387911-rosijski-povitrani-kuli-nad-ukrainou-cim-voni-zagrozuut-ta-ak-ih-zbivati/' };
SRC.errPallUkr = { s: 'ERR, 16.05.2026', t: 'ERR, 16.05.2026: Ukraina kasutab Venemaa kohal kaose külvamiseks üha enam õhupalle (Euromaidan Pressi järgi)', u: 'https://www.err.ee/1610025370/ukraina-kasutab-venemaa-kohal-kaose-kulvamiseks-uha-enam-ohupalle' };
SRC.twzBarraz = { s: 'The War Zone, 18.02.2026', t: 'The War Zone, 18.02.2026: Russia Eyes Balloon Communications System To Fill Massive Gap Left After Losing Starlink (inglise keeles)', u: 'https://www.twz.com/news-features/russia-eyes-balloon-communications-system-to-fill-massive-gap-left-after-losing-starlink' };
SRC.tgModPall = { s: 'Venemaa kaitseministeerium, 16.04.2024', t: 'Venemaa kaitseministeerium, 16.04.2024: Telegrami postitus esimesest alla tulistatud õhupallist (vene keeles)', u: 'https://t.me/mod_russia/37662' };
SRC.openMeteoTuul = { s: 'Open-Meteo, 2022–2025', t: 'Open-Meteo: ilmamudeli GFS tuuleandmete arhiiv, 2022–2025 (oma arvutuse alus)', u: 'https://open-meteo.com/en/docs/historical-forecast-api' };
SRC.errPallPeipsi = { s: 'ERR, 17.02.2026', t: 'ERR, 17.02.2026: PPA: kalur avastas Peipsi järve jäält õhupalli salasigarettidega', u: 'https://www.err.ee/1609944236/ppa-kalur-avastas-peipsi-jarve-jaalt-ohupalli-salasigarettidega' };
SRC.lrtPall1306 = { s: 'LRT, 13.06.2026', t: 'LRT, 13.06.2026: Galimas oro pavojus atšauktas: į Lietuvą įskrido ne dronas, o meteorologinis balionas (leedu keeles)', u: 'https://www.lrt.lt/naujienos/lietuvoje/2/2959033/lietuvos-kariuomene-vilniaus-apskrityje-tiketinas-oro-pavojus' };
SRC.eltaPall1309 = { s: 'Elta, 13.09.2026', t: 'Elta (Respublika), 13.09.2026: Atšaukus oro pavojų, atnaujinti skrydžiai Vilniaus oro uoste (leedu keeles)', u: 'https://www.respublika.lt/lt/naujienos/lietuva/kitos-lietuvos-zinios/atsaukus-oro-pavoju-atnaujinti-skrydziai-vilniaus-oro-uoste' };
// Starlink (24.12.2026).
SRC.sxUkr = { s: 'SpaceX, 23.12.2026', t: 'SpaceX, 23.12.2026: Starshield and Starlink in Ukraine (inglise keeles)', u: 'https://www.spacex.com/updates#ukraine' };
SRC.upStar2510 = { s: 'Ukrajinska Pravda, 25.10.2026', t: 'Ukrajinska Pravda, 25.10.2026: Starlink не позволяет Украине наносить удары вглубь РФ – Бескрестнов (vene keeles)', u: 'https://www.pravda.com.ua/rus/news/2026/10/25/8059587/' };
SRC.nwStar24 = { s: 'Newsweek, 26.09.2024', t: 'Newsweek, 26.09.2024: Ukraine Discovers Starlink on Downed Russian Shahed Drone: Report (inglise keeles; SpaceXi avaldus, et Starlink Venemaal ei tööta)', u: 'https://www.newsweek.com/ukraine-starlink-russia-shahed-135-drone-elon-musk-spacex-1959563' };
// The object of 23.12.2026 was found (24.12.2026).
SRC.yleLeid2412 = { s: 'Yle, 24.12.2026', t: 'Yle, 24.12.2026: Poliisi: Pyhäjärvellä alas ammuttu kohde on löytynyt (soome keeles)', u: 'https://yle.fi/a/74-20263956' };
SRC.ilkka2412 = { s: 'Ilkka-Pohjalainen, 24.12.2026', t: 'Ilkka-Pohjalainen, 24.12.2026: Poliisi: Pyhäjärvellä alas ammuttu kohde löytynyt (soome keeles)', u: 'https://www.ilkkapohjalainen.fi/poliisi-pyhajarvella-alas-ammuttu-kohde-loytynyt/13825437' };
// The object of 23.12.2026: very probably a Russian Kh-101 (the government of Finland, 25.12.2026).
SRC.fiTpUtva2512 = { s: 'Soome valitsus, 25.12.2026', t: 'Soome valitsus, 25.12.2026: TP-UTVA:ssa esillä 23.12.2026 tapahtunut alueloukkaus (soome keeles)', u: 'https://valtioneuvosto.fi/-/tp-utva-ssa-esilla-23.12.2026-tapahtunut-alueloukkaus' };
SRC.yleStubb2512 = { s: 'Yle, 25.12.2026', t: 'Yle, 25.12.2026: Pyhäjärvellä ammuttiin alas venäläinen risteilyohjus (soome keeles)', u: 'https://yle.fi/a/74-20263911' };
SRC.kriisOhuteavitus = { s: 'kriis.ee: ohuteavitus', t: 'Riigikantselei, kriis.ee: Ohuteavitus ehk EE-ALARM (vaadatud 25.12.2026)', u: 'https://www.kriis.ee/ohuteavitus' };
SRC.olevalmisVarjumine = { s: 'olevalmis.ee: varjumine', t: 'Päästeamet, olevalmis.ee: Varjumine (vaadatud 25.12.2026)', u: 'https://www.olevalmis.ee/varjumine' };
SRC.emorJuuni26 = { s: 'Emor riigikantseleile, juuni 2026', t: 'Riigikantselei, Emor: Avaliku arvamuse seireuuring (9.–15. juuni 2026), lk 8 ja 55', u: 'https://www.riigikantselei.ee/sites/default/files/documents/2026-07/Avaliku%20arvamuse%20seireuuring%20%289.-15.%20juuni%202026%29_0.pdf' };
SRC.errStubb2512 = { s: 'ERR, 25.12.2026', t: 'ERR, 25.12.2026: Stubb: Soome õhuruumi tunginud objekt oli tõenäoliselt Vene tiibrakett', u: 'https://www.err.ee/1610233654/stubb-soome-ohuruumi-tunginud-objekt-oli-toenaoliselt-vene-tiibrakett' };
SRC.lapinKansa2512 = { s: 'Lapin Kansa, 25.12.2026', t: 'Lapin Kansa, 25.12.2026: Presidentti Stubb venäläisohjuksesta: «Meillä on perusolettama, että ohjus oli tahaton» (soome keeles)', u: 'https://www.lapinkansa.fi/presidentti-stubb-venalaisohjuksesta-meilla-on-per/13825937' };
SRC.demokraatti2512 = { s: 'Demokraatti, 25.12.2026', t: 'Demokraatti, 25.12.2026: Stubb: Pihtiputaalle pudotettiin venäläinen risteilyohjus (soome keeles)', u: 'https://demokraatti.fi/stubb-pihtiputaalle-pudotettiin-venalainen-risteilyohjus' };
SRC.sss2512 = { s: 'SSS.fi, 25.12.2026', t: 'SSS.fi, 25.12.2026: Ilmavoimien komentaja kuvailee alas ammuttua ohjusta hyökkäysaseeksi (soome keeles)', u: 'https://www.sss.fi/2026/12/ilmavoimien-komentaja-ohjus-matkasi-kohti-haapajarven-rajahdevarikkoa/' };
SRC.modRu1511 = { s: 'Venemaa kaitseministeerium, 15.11.2026', t: 'Venemaa kaitseministeerium (mod_russia), 15.11.2026: Сбили на подлете (vene keeles)', u: 'https://t.me/mod_russia/69031' };
SRC.gsFront = { s: 'Ukraina kindralstaap, 1.10.–30.11.2026', t: 'Ukraina kindralstaap (GeneralStaffZSU): hommikused teated Telegramis, 1.10.–30.11.2026 (ukraina keeles)', u: 'https://t.me/GeneralStaffZSU' };
SRC.unNov26 = { s: 'ÜRO, november 2026', t: 'ÜRO inimõiguste seiremissioon Ukrainas (HRMMU): Protection of Civilians in Armed Conflict — November 2026', u: 'https://ukraine.ohchr.org/en/Protection-of-Civilians-in-Armed-Conflict-November-2026' };
SRC.yleRaiv2512 = { s: 'Yle, 25.12.2026 (lõhkamine)', t: 'Yle, 25.12.2026: Pyhäjärvellä alas ammuttu venäläisohjus raivattu onnistuneesti (soome keeles)', u: 'https://yle.fi/a/74-20264016' };
SRC.yleRaja2512 = { s: 'Yle, 25.12.2026 (uurimine)', t: 'Yle, 25.12.2026: Rajavartiolaitos julkaisi kuvan alas ammutusta venäläisestä risteilyohjuksesta (soome keeles)', u: 'https://yle.fi/a/74-20264007' };
SRC.yleHakk2512 = { s: 'Yle, 25.12.2026 (Häkkänen)', t: 'Yle, 25.12.2026: Puolustusministeri Antti Häkkänen Pyhäjärven ohjuksesta: Kyse on Venäjästä, ja se tekee tästä vakavaa (soome keeles)', u: 'https://yle.fi/a/74-20264013' };
SRC.yleSotil2512 = { s: 'Yle, 25.12.2026 (sõjaväeallikad)', t: 'Yle, 25.12.2026: Oliko jouluyllätys Venäjän juoni vai vahinko? Näin sotilaslähteet arvioivat Pyhäjärven ohjusta Ylelle (soome keeles)', u: 'https://yle.fi/a/74-20264002' };
SRC.errToetus2512 = { s: 'ERR, 25.12.2026 (ühisavaldus)', t: 'ERR, 25.12.2026: Põhja- ja Baltimaad: julgeolekuriskide suurenemise eest vastutab Venemaa', u: 'https://www.err.ee/1610233675/pohja-ja-baltimaad-julgeolekuriskide-suurenemise-eest-vastutab-venemaa' };
SRC.drozdenko2312 = { s: 'Drozdenko, 23.12.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 23.12.2026: raketihäire lõppemisest (vene keeles)', u: 'https://t.me/drozdenko_au_lo/13863' };
SRC.spb2312 = { s: 'spbnews78.ru, 23.12.2026', t: 'spbnews78.ru, 23.12.2026: Над Ладожским озером под Санкт-Петербургом впервые сбили ракету (vene keeles)', u: 'https://spbnews78.ru/society/2026/12/23/413149.html' };
SRC.meduzaLadoga = { s: 'Meduza, 25.12.2026', t: 'Meduza, 25.12.2026: В ВВС Финляндии заявили, что впервые со времен Второй мировой войны сбили вражеский объект (vene keeles)', u: 'https://meduza.io/news/2026/12/25/v-vvs-finlyandii-zayavili-chto-vpervye-so-vremen-vtoroy-mirovoy-voyny-sbili-vrazheskiy-ob-ekt-eto-okazalas-rossiyskaya-raketa' };
SRC.mkLadoga = { s: 'Moskovski Komsomolets, 23.12.2026', t: 'Moskovski Komsomolets, 23.12.2026: В России предположили, откуда запущена сбитая над Ладогой ракета (vene keeles)', u: 'https://www.mk.ru/politics/2026/12/23/v-rossii-predpolozhili-otkuda-zapushhena-sbitaya-nad-ladogoy-raketa.html' };
SRC.ekiMere = { s: 'EKI, meredroon', t: 'EKI ühendsõnastik: meredroon', u: 'https://sonaveeb.ee/search/unif/dlall/dsall/meredroon/1/est' };
SRC.ekiAllvee = { s: 'EKI, allveedroon', t: 'EKI ühendsõnastik: allveedroon', u: 'https://sonaveeb.ee/search/unif/dlall/dsall/allveedroon/1/est' };
SRC.ekiMaismaa = { s: 'EKI, maismaadroon', t: 'EKI ühendsõnastik: maismaadroon', u: 'https://sonaveeb.ee/search/unif/dlall/dsall/maismaadroon/1/est' };
SRC.navalMurena = { s: 'Naval News, 13.08.2024', t: 'Naval News, 13.08.2024: New Russian Navy \'Murena\' Maritime Drone Shown With Possible Starlink (inglise keeles)', u: 'https://www.navalnews.com/naval-news/2024/08/new-russian-navy-murena-maritime-drone/' };
SRC.csisMeri = { s: 'CSIS, 27.02.2025', t: 'CSIS, 27.02.2025: Maritime Domain Lessons from Russia-Ukraine | Conflict in Focus (inglise keeles)', u: 'https://www.csis.org/analysis/maritime-domain-lessons-russia-ukraine-conflict-focus' };
SRC.mitVesi = { s: 'MIT Media Lab', t: 'MIT Media Lab: An underwater navigation system powered by sound (inglise keeles)', u: 'https://www.media.mit.edu/articles/an-underwater-navigation-system-powered-by-sound/' };
SRC.errRobotid = { s: 'ERR, 23.10.2023', t: 'ERR, 23.10.2023: Kristjan Tabri ja Heigo Mõlder: meretaristut võiksid valvata robotid', u: 'https://www.err.ee/1609141636/kristjan-tabri-ja-heigo-molder-meretaristut-voiksid-valvata-robotid' };
SRC.navalMagura = { s: 'Naval News, 27.09.2023', t: 'Naval News, 27.09.2023: Ukraine\'s Magura V5 USV on the stage at DSEI 2023 (inglise keeles)', u: 'https://www.navalnews.com/event-news/dsei-2023/2023/09/ukraines-magura-v5-usv-on-the-stage-at-dsei-2023/' };
SRC.edrMurena = { s: 'EDR Magazine, 18.08.2024', t: 'EDR Magazine, 18.08.2024: Army-2024 - Murena-300S unmanned surface vehicle unveiled (inglise keeles)', u: 'https://www.edrmagazine.eu/murena-300s-unmanned-surface-vehicle-unveiled' };
SRC.saildroneLm = { s: 'Saildrone, 07.07.2025', t: 'Saildrone, 07.07.2025: Boosting Allied Awareness in NATO Task Force X Baltic Sea Demo (inglise keeles)', u: 'https://www.saildrone.com/news/unmanned-unmatched-saildrone-boosts-allied-awareness-in-nato-task-force-x-baltic-demo' };
SRC.saildroneSe = { s: 'Defence Industry Europe, 26.10.2026', t: 'Defence Industry Europe, 26.10.2026: Sweden contracts Saildrone to operate four uncrewed vessels for Baltic Sea surveillance (inglise keeles)', u: 'https://defence-industry.eu/sweden-contracts-saildrone-to-operate-four-uncrewed-vessels-for-baltic-sea-surveillance/' };
SRC.twzMaritska = { s: 'TWZ, 25.09.2023', t: 'TWZ, 25.09.2023: Our Best Look At Ukraine\'s \'Marichka\' Submarine Drone (inglise keeles)', u: 'https://www.twz.com/our-best-look-at-ukraines-marichka-submarine-drone' };
SRC.navyAlpv = { s: 'USA merevägi, teabeleht', t: 'USA merevägi (US Navy), teabeleht: Small Unmanned Surface Vehicles (sUSV) Family of Systems (inglise keeles)', u: 'https://www.navy.mil/Resources/Fact-Files/Display-FactFiles/Article/4288613/small-unmanned-surface-vehicles-susv-family-of-systems-fos/' };
SRC.noaaAuv = { s: 'NOAA, allveesõidukid', t: 'USA ookeaniamet NOAA: What is the difference between an AUV and a ROV? (inglise keeles)', u: 'https://oceanservice.noaa.gov/facts/auv-rov.html' };
SRC.noaaGlider = { s: 'NOAA, allveeliugur', t: 'USA ookeaniamet NOAA: What is an ocean glider? (inglise keeles)', u: 'https://oceanservice.noaa.gov/facts/ocean-gliders.html' };
SRC.hurriyetUnye = { s: 'Hürriyet, 26.03.2026', t: 'Hürriyet, 26.03.2026: MSB: NATO Irak Misyonu\'nun çekilmesi kararlaştırılmıştır (türgi keeles)', u: 'https://www.hurriyet.com.tr/gundem/ingiltere-ile-eurofighter-sozlesmesi-msb-3-yil-boyunca-teknik-destek-hizmetleri-saglanacak-43136742' };
SRC.hotnewsConst = { s: 'HotNews, 05.06.2026', t: 'HotNews, 05.06.2026: O dronă marină ucraineană a explodat în Portul Constanța (rumeenia keeles)', u: 'https://hotnews.ro/explozie-in-portul-constanta-incidentul-la-scurt-timp-dupa-ce-a-fost-gasita-o-drona-marina-2264639' };
SRC.epConst = { s: 'Jevropeiska Pravda, 03.07.2026', t: 'Jevropeiska Pravda, 03.07.2026: Україна відповіла на письмовий запит Румунії про інцидент з морським дроном у Констанці (ukraina keeles)', u: 'https://www.eurointegration.com.ua/news/2026/07/3/7240905/' };
SRC.militConst = { s: 'Militarnõi, 05.06.2026', t: 'Militarnõi, 05.06.2026: ВМС ЗСУ пояснили, як український дрон опинився в румунському порту (ukraina keeles)', u: 'https://militarnyi.com/uk/news/vms-zsu-poyasnyly-yak-ukrayinskyj-dron-opynyvsya-v-rumunskomu-portu/' };
SRC.noaaMaps = { s: 'NOAA Ocean Exploration', t: 'NOAA Ocean Exploration: What is an AUV? (inglise keeles)', u: 'https://oceanexplorer.noaa.gov/facts/auv.html' };
SRC.natoTfx = { s: 'NATO, 14.01.2025', t: 'NATO, 14.01.2025: NATO launches \'Baltic Sentry\' to increase critical infrastructure security (inglise keeles)', u: 'https://www.nato.int/cps/en/natohq/news_232122.htm' };
SRC.errTaaniMere = { s: 'ERR, 26.06.2025', t: 'ERR, 26.06.2025: Taani merevägi võtab Läänemerel kasutusele USA meredroonid', u: 'https://www.err.ee/1609730598/taani-merevagi-votab-laanemerel-kasutusele-usa-meredroonid' };
SRC.rusiMeri = { s: 'RUSI, 20.08.2024', t: 'RUSI, 20.08.2024: Uncrewed Platforms Have Been Critical to Ukraine’s Success in the Black Sea (inglise keeles)', u: 'https://www.rusi.org/explore-our-research/publications/commentary/uncrewed-platforms-have-been-critical-ukraines-success-black-sea' };
SRC.kpUkMod = { s: 'Kyiv Post, 26.02.2026', t: 'Kyiv Post, 26.02.2026, Briti kaitseministeeriumi ülevaade: British Defence Intelligence Update Ukraine 26 February 2026 (inglise keeles)', u: 'https://www.kyivpost.com/amp/post/70956' };
SRC.milCowan = { s: 'Kaitsevägi, Admiral Cowan', t: 'Kaitsevägi: miinijahtija Admiral Cowan', u: 'https://mil.ee/uksused/merevagi/miinisoja-divisjon/eml-admiral-cowan/' };
SRC.milMiin = { s: 'Kaitsevägi, miinisõja divisjon', t: 'Kaitsevägi: miinisõja divisjon', u: 'https://mil.ee/uksused/merevagi/miinisoja-divisjon/' };
SRC.janesNaro = { s: 'Janes, 12.11.2026', t: 'Janes, 12.11.2026: Finland detects strike on Russian warship; Ukraine claims attack (inglise keeles)', u: 'https://www.janes.com/defence-intelligence-insights/defence-news/sea/finland-detects-strike-on-russian-warship-ukraine-claims-attack' };
SRC.errSparta = { s: 'ERR, 21.11.2026 (Sparta II)', t: 'ERR, 21.11.2026: Ukraina droonid ründasid Soome lahel Vene kaubalaeva', u: 'https://www.err.ee/1610202700/ukraina-droonid-rundasid-soome-lahel-vene-kaubalaeva' };
SRC.uaModUgv = { s: 'Ukraina kaitseministeerium, 11.11.2026', t: 'Ukraina kaitseministeerium, 11.11.2026: UGVs and cargo drones: how Ukraine is scaling up frontline logistics and evacuation (inglise keeles)', u: 'https://mod.gov.ua/en/explainers/ukraine-ugvs-cargo-drones-frontline-logistics' };
SRC.fpUgv = { s: 'Foreign Policy, 13.04.2026', t: 'Foreign Policy, 13.04.2026: Pressed by Russian Drones, Ukraine Turns to Ground Robots (inglise keeles)', u: 'https://foreignpolicy.com/2026/04/13/russia-ukraine-war-drones-ground-robots-ugvs/' };
SRC.milremThemis = { s: 'Milrem Robotics, THeMIS', t: 'Milrem Robotics: THeMIS (inglise keeles)', u: 'https://milremrobotics.com/themis/' };
SRC.uaModTermit = { s: 'Ukraina kaitseministeerium, 21.06.2025', t: 'Ukraina kaitseministeerium, 21.06.2025: «Залізні солдати»: арсенал наших підрозділів може посилити багатофункціональний НРК (ukraina keeles)', u: 'https://mod.gov.ua/news/zalizni-soldati-arsenal-nashih-pidrozdiliv-mozhe-posiliti-bagatofunkczionalnij-nrk' };
SRC.kurjer = { s: 'www1.ru, 29.10.2024', t: 'www1.ru, 29.10.2024: Первые роботы «Курьер» поступили российской армии (vene keeles)', u: 'https://www1.ru/news/2024/10/29/pervye-roboty-kurer-postupili-rossiiskoi-armii.html' };
SRC.errMaismaa = { s: 'ERR, 26.03.2026', t: 'ERR, 26.03.2026: ERR Ukrainas: tapatsoonide tõttu kasutab armee üha enam maismaadroone', u: 'https://www.err.ee/1609979013/err-ukrainas-tapatsoonide-tottu-kasutab-armee-uha-enam-maismaadroone' };
SRC.wotrUgv = { s: 'War on the Rocks, 02.09.2026', t: 'War on the Rocks, 02.09.2026: Ukraine’s Ground Robots and the Economics of Survival (inglise keeles)', u: 'https://warontherocks.com/2026/09/ukraines-ground-robots-and-the-economics-of-survival/' };
SRC.ieeeUgv = { s: 'IEEE Spectrum, juuli 2026', t: 'IEEE Spectrum, juuli 2026: How Cheap Ground Robots Are Rewriting Frontline Warfare in Ukraine (inglise keeles)', u: 'https://spectrum.ieee.org/ukraine-ground-drones' };
SRC.uaModMissions = { s: 'Ukraina kaitseministeerium, 08.12.2026', t: 'Ukraina kaitseministeerium, 08.12.2026: Понад 200 000 місій НРК виконали Сили оборони з початку року (ukraina keeles)', u: 'https://mod.gov.ua/news/ponad-200-000-misii-z-pochatku-roku-syly-oborony-vchetvero-zbilshyly-vykorystannia-nrk' };
SRC.shephardThemis = { s: 'Shephard, 05.03.2026', t: 'Shephard, 05.03.2026: Milrem outlines plans for Havoc and Vector as Ukrainian THeMIS numbers set to double (inglise keeles)', u: 'https://www.shephardmedia.com/news/landwarfareintl/milrem-outlines-havoc-and-vector-plans-as-ukrainian-themis-numbers-set-to-double/' };
SRC.errVark = { s: 'ERR, 05.01.2025', t: 'ERR, 05.01.2025: Mereväe ülem Värk: kumbki sõdiv osapool ei oma Mustal merel ülekaalu', u: 'https://www.err.ee/1609567576/merevae-ulem-vark-kumbki-sodiv-osapool-ei-oma-mustal-merel-ulekaalu' };
SRC.ieaRuns = { s: 'IEA, 17.09.2026 (joonis)', t: 'Rahvusvaheline Energiaagentuur (IEA), 17.09.2026: Russian crude oil throughput, 2024-2027. Litsents CC BY 4.0 (inglise keeles)', u: 'https://www.iea.org/data-and-statistics/charts/russian-crude-oil-throughput-2024-2027-pp' };
SRC.ieaRefin = { s: 'IEA, 17.09.2026', t: 'Rahvusvaheline Energiaagentuur (IEA), 17.09.2026: Russian refining sector struggles amid intensifying Ukrainian attacks (inglise keeles)', u: 'https://www.iea.org/commentaries/russian-refining-sector-struggles-amid-intensifying-ukrainian-attacks' };
SRC.ieaOmrSep26 = { s: 'IEA, 11.09.2026', t: 'Rahvusvaheline Energiaagentuur (IEA), naftaturu aruanne, 11.09.2026 (inglise keeles)', u: 'https://www.iea.org/reports/oil-market-report-september-2026' };
SRC.ieaOmrNov23 = { s: 'IEA, 14.11.2023', t: 'Rahvusvaheline Energiaagentuur (IEA), naftaturu aruanne, 14.11.2023 (inglise keeles)', u: 'https://www.iea.org/reports/oil-market-report-november-2023' };
SRC.ieaOmrFeb25 = { s: 'IEA, 13.02.2025', t: 'Rahvusvaheline Energiaagentuur (IEA), naftaturu aruanne, 13.02.2025 (inglise keeles)', u: 'https://www.iea.org/reports/oil-market-report-february-2025' };
SRC.ieaOmrDec26 = { s: 'IEA, 11.12.2026', t: 'Rahvusvaheline Energiaagentuur (IEA), naftaturu aruanne, 11.12.2026 (inglise keeles)', u: 'https://www.iea.org/reports/oil-market-report-december-2026' };
SRC.kplerOkt26 = { s: 'Kpler, 28.10.2026', t: 'Kpler, 28.10.2026: Russian oil outlook: winter 2026-27 diesel scenarios (inglise keeles)', u: 'https://www.kpler.com/blog/winter-2026-27-scenarios-for-the-russian-oil-industry' };
SRC.carnegieOkt25 = { s: 'Carnegie, oktoober 2025', t: 'Carnegie, oktoober 2025: Have Ukrainian Drones Really Knocked Out 38% of Russia’s Oil Refining Capacity? (inglise keeles)', u: 'https://carnegieendowment.org/en/russia-eurasia/politika/2025/10/russia-refinery-damages' };
SRC.minfinOil = { s: 'Venemaa rahandusministeerium, 03.12.2026', t: 'Venemaa rahandusministeerium, 03.12.2026: nafta- ja gaasitulud (vene keeles)', u: 'https://minfin.gov.ru/ru/statistics/fedbud/oil/' };
SRC.geoMon = { s: 'Geopolitical Monitor, 19.10.2026', t: 'Geopolitical Monitor, 19.10.2026: Unpacking Ukraine’s Campaign against Russian Refineries (inglise keeles)', u: 'https://www.geopoliticalmonitor.com/ukraine-refinery-strikes-russia/' };
SRC.riddleJuuli26 = { s: 'Riddle, 29.07.2026', t: 'Riddle, 29.07.2026: How Ukraine’s Campaign Against Refineries Is Reshaping Russia’s War Economy (inglise keeles)', u: 'https://ridl.io/how-ukraine-s-campaign-against-refineries-is-reshaping-russia-s-war-economy/' };
SRC.minfinAasta = { s: 'Venemaa rahandusministeerium, 05.05.2026', t: 'Venemaa rahandusministeerium, 05.05.2026: föderaaleelarve täitmine aastate kaupa (vene keeles)', u: 'https://minfin.gov.ru/OpenData/7710168360-fedbud_year/data-20260505T0100-structure-20220211T0100.csv' };
SRC.minfinNov26 = { s: 'Venemaa rahandusministeerium, 11.12.2026', t: 'Venemaa rahandusministeerium, 11.12.2026: föderaaleelarve täitmine 2026. aasta jaanuarist novembrini (vene keeles)', u: 'https://minfin.gov.ru/ru/press-center/?id_4=40820-predvaritelnaya_otsenka_ispolneniya_federalnogo_byudzheta_za_yanvar-noyabr_2026_goda' };
SRC.minfin2025 = { s: 'Venemaa rahandusministeerium, 19.01.2026', t: 'Venemaa rahandusministeerium, 19.01.2026: föderaaleelarve täitmine 2025. aastal (vene keeles)', u: 'https://minfin.gov.ru/ru/press-center/?id_4=40166-predvaritelnaya_otsenka_ispolneniya_federalnogo_byudzheta_za_2025_god' };
SRC.reutOil2312 = { s: 'Reuters, 23.12.2026', t: 'Reuters Hydrocarbon Processingu vahendusel, 23.12.2026: Russia\'s oil and gas revenue seen at 6-yr low despite price surge (inglise keeles)', u: 'https://hydrocarbonprocessing.com/news/2026/12/russias-oil-and-gas-revenue-seen-at-6-yr-low-despite-price-surge/' };
SRC.swpMonitor = { s: 'SWP, 31.08.2026', t: 'SWP, Janis Kluge, 31.08.2026: Russian Budget Monitor. Litsents CC BY 4.0 (inglise keeles)', u: 'https://www.swp-berlin.org/en/publication/russian-budget-monitor' };
SRC.mtSalajas = { s: 'The Moscow Times, 28.09.2026', t: 'The Moscow Times, 28.09.2026: Власти РФ заложили рекордный рост военных расходов в 27г (vene keeles)', u: 'https://ru.themoscowtimes.com/2026/09/28/eksklyuziv-vlasti-rf-zalozhili-rekordnyy-rost-voennykh-raskhodov-v-27g-a207227' };
SRC.mtBelousov = { s: 'The Moscow Times, 17.12.2026', t: 'The Moscow Times, 17.12.2026: Белоусов озвучил рекордные расходы РФ на армию в 26г — 8% ВВП (vene keeles)', u: 'https://ru.themoscowtimes.com/2026/12/17/belousov-ozvuchil-rekordnye-rashody-rf-na-armiyu-v-26g-8-vvp-a814558' };
SRC.creaApr26 = { s: 'CREA, 13.04.2026', t: 'CREA, 13.04.2026: March 2026 — Monthly analysis of Russian fossil fuel exports and sanctions (inglise keeles)', u: 'https://energyandcleanair.org/march-2026-monthly-analysis-of-russian-fossil-fuel-exports-and-sanctions/' };
SRC.sbu1112 = { s: 'SBU, 11.12.2026', t: 'Ukraina julgeolekuteenistus SBU, Telegram, 11.12.2026 (ukraina keeles)', u: 'https://t.me/SBUkr/19262' };
SRC.gs1611 = { s: 'Ukraina kindralstaap, 16.11.2026', t: 'Ukraina kindralstaap, Telegram, 16.11.2026 (ukraina keeles)', u: 'https://t.me/GeneralStaffZSU/42919' };
SRC.zel1210 = { s: 'Zelenskõi, 12.10.2026', t: 'President Volodõmõr Zelenskõi, Telegram, 12.10.2026: kõnest Varssavi julgeolekufoorumil (ukraina keeles)', u: 'https://t.me/V_Zelenskiy_official/21323' };
SRC.zel3008 = { s: 'Zelenskõi, 30.08.2026', t: 'President Volodõmõr Zelenskõi, Telegram, 30.08.2026 (ukraina keeles)', u: 'https://t.me/V_Zelenskiy_official/20641' };
SRC.zel1409 = { s: 'Zelenskõi, 14.09.2025', t: 'President Volodõmõr Zelenskõi, Telegram, 14.09.2025 (ukraina keeles)', u: 'https://t.me/V_Zelenskiy_official/16097' };
SRC.bancheroDets26 = { s: 'Baird Maritime, 21.12.2026', t: 'Baird Maritime, 21.12.2026: Russian seaborne crude exports rise 10 per cent as Saudi shipments fall (inglise keeles)', u: 'https://www.bairdmaritime.com/shipping/tankers/russian-seaborne-crude-exports-rise' };
SRC.oxfNafta = { s: 'Oxford Institute for Energy Studies, juuli 2026', t: 'Oxford Institute for Energy Studies, juuli 2026: The Domestic and Global Impact of Ukraine’s Attacks on Russian Oil Infrastructure (inglise keeles)', u: 'https://www.oxfordenergy.org/wpcms/wp-content/uploads/2026/07/Comment-The-Impact-of-Ukraine-attacks-on-Russian-energy-infrastructure.pdf' };
SRC.kpPeskov = { s: 'Kyiv Post, 31.03.2026', t: 'Kyiv Post, 31.03.2026: Ukraine Ignores Kremlin Threats on Baltic Region Drone Strikes (inglise keeles)', u: 'https://www.kyivpost.com/post/73432' };
SRC.mtPutin24 = { s: 'The Moscow Times, 11.04.2024', t: 'The Moscow Times, 11.04.2024: Путин назвал удары по энергетике Украины ответом на атаки российских НПЗ (vene keeles)', u: 'https://ru.themoscowtimes.com/2024/04/11/putin-nazval-udari-poenergetike-ukraini-otvetom-naataki-rossiiskih-npz-a127649' };
SRC.kremlin1012 = { s: 'Kreml, 10.12.2026', t: 'Kreml, 10.12.2026: president Putini esinemise stenogramm (vene keeles)', u: 'http://kremlin.ru/events/president/transcripts/81516' };
SRC.lieberNafta = { s: 'Lieber Institute, 07.07.2026', t: 'Lieber Institute (West Point), 07.07.2026: Ukraine’s Attacks on Oil Infrastructure and the “War-Sustaining” Debate (inglise keeles)', u: 'https://lieber.westpoint.edu/ukraines-attacks-oil-infrastructure-war-sustaining-debate/' };
SRC.errTsahkna2703 = { s: 'ERR, 27.03.2026 (Tsahkna)', t: 'ERR, 27.03.2026: Läti: Venemaa püüab Ukraina tehtud õhurünnakuid siduda Balti riikidega', u: 'https://www.err.ee/1609979970/lati-venemaa-puuab-ukraina-tehtud-ohurunnakuid-siduda-balti-riikidega' };
SRC.sipriOkt26 = { s: 'SIPRI, 14.10.2026', t: 'SIPRI, 14.10.2026: Military spending in Russia’s draft federal budget for 2027 to 2029 (inglise keeles)', u: 'https://www.sipri.org/commentary/topical-backgrounder/2026/military-spending-russias-draft-federal-budget-2027-2029' };
SRC.dr9459 = { s: 'Kuberner Drozdenko, 23.03.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 23.03.2026: tulekahju Primorski sadamas (vene keeles)', u: 'https://t.me/drozdenko_au_lo/9459' };
SRC.dr9483 = { s: 'Kuberner Drozdenko, 25.03.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 25.03.2026: tulekahju Ust-Luga sadamas (vene keeles)', u: 'https://t.me/drozdenko_au_lo/9483' };
SRC.dr9506 = { s: 'Kuberner Drozdenko, 27.03.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 27.03.2026: droonid oblasti kohal (vene keeles)', u: 'https://t.me/drozdenko_au_lo/9506' };
SRC.dr9517 = { s: 'Kuberner Drozdenko, 29.03.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 29.03.2026: kahjustused Ust-Luga sadamas (vene keeles)', u: 'https://t.me/drozdenko_au_lo/9517' };
SRC.dr9539 = { s: 'Kuberner Drozdenko, 31.03.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 31.03.2026: kahjustused Ust-Luga sadamas (vene keeles)', u: 'https://t.me/drozdenko_au_lo/9539' };
SRC.dr9594 = { s: 'Kuberner Drozdenko, 05.04.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 05.04.2026: Primorski sadama kütusemahuti (vene keeles)', u: 'https://t.me/drozdenko_au_lo/9594' };
SRC.dr9617 = { s: 'Kuberner Drozdenko, 07.04.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 07.04.2026: droonid oblasti kohal (vene keeles)', u: 'https://t.me/drozdenko_au_lo/9617' };
SRC.dr9739 = { s: 'Kuberner Drozdenko, 17.04.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 17.04.2026: droonirusud Viiburi rajoonis (vene keeles)', u: 'https://t.me/drozdenko_au_lo/9739' };
SRC.dr10044 = { s: 'Kuberner Drozdenko, 03.05.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 03.05.2026: rünnak Primorski sadamale (vene keeles)', u: 'https://t.me/drozdenko_au_lo/10044' };
SRC.dr10271 = { s: 'Kuberner Drozdenko, 19.05.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 19.05.2026: droonid oblasti kohal (vene keeles)', u: 'https://t.me/drozdenko_au_lo/10271' };
SRC.dr10513 = { s: 'Kuberner Drozdenko, 03.06.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 03.06.2026: droonid oblasti kohal (vene keeles)', u: 'https://t.me/drozdenko_au_lo/10513' };
SRC.dr10969 = { s: 'Kuberner Drozdenko, 06.07.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 06.07.2026: Ust-Luga ja Võssotski sadam (vene keeles)', u: 'https://t.me/drozdenko_au_lo/10969' };
SRC.dr11055 = { s: 'Kuberner Drozdenko, 10.07.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 10.07.2026: droonid oblasti kohal (vene keeles)', u: 'https://t.me/drozdenko_au_lo/11055' };
SRC.dr11159 = { s: 'Kuberner Drozdenko, 18.07.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 18.07.2026: droonid oblasti kohal (vene keeles)', u: 'https://t.me/drozdenko_au_lo/11159' };
SRC.dr11601 = { s: 'Kuberner Drozdenko, 14.08.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 14.08.2026: tulekahju Ust-Luga sadamas (vene keeles)', u: 'https://t.me/drozdenko_au_lo/11601' };
SRC.dr11937 = { s: 'Kuberner Drozdenko, 01.09.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 01.09.2026: kahjustused Ust-Luga sadama piirkonnas (vene keeles)', u: 'https://t.me/drozdenko_au_lo/11937' };
SRC.dr13189 = { s: 'Kuberner Drozdenko, 11.11.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 11.11.2026: rünnak Ust-Luga sadama piirkonnale (vene keeles)', u: 'https://t.me/drozdenko_au_lo/13189' };
SRC.dr13701 = { s: 'Kuberner Drozdenko, 11.12.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 11.12.2026: tulekahju Ust-Luga sadama piirkonnas (vene keeles)', u: 'https://t.me/drozdenko_au_lo/13701' };
SRC.gs37008 = { s: 'Ukraina kindralstaap, 7.04.2026', t: 'Ukraina relvajõudude kindralstaap, Telegram, 7.04.2026: Ust-Luga naftaterminal', u: 'https://t.me/GeneralStaffZSU/37008' };
SRC.gs39468 = { s: 'Ukraina kindralstaap, 3.06.2026', t: 'Ukraina relvajõudude kindralstaap, Telegram, 3.06.2026: Peterburi naftaterminal', u: 'https://t.me/GeneralStaffZSU/39468' };
SRC.gs40974 = { s: 'Ukraina kindralstaap, 10.07.2026', t: 'Ukraina relvajõudude kindralstaap, Telegram, 10.07.2026: Novatek-Ust-Luga tehas', u: 'https://t.me/GeneralStaffZSU/40974' };
SRC.brovdi1704 = { s: 'Robert Brovdi, 17.04.2026', t: 'Ukraina droonivägede ülem Robert Brovdi, Telegram, 17.04.2026 (ukraina keeles)', u: 'https://t.me/robert_magyar/2221' };
SRC.ins2703 = { s: 'The Insider, 27.03.2026', t: 'The Insider, 27.03.2026: Ust-Luga ja Primorski sadamat rünnati taas (vene keeles)', u: 'https://theins.ru/news/285868' };
SRC.err3103ul = { s: 'ERR, 31.03.2026', t: 'ERR, 31.03.2026: Kaitsevägi teatas drooniohust piiri ääres, laiendas seda Harjumaani', u: 'https://www.err.ee/1609982190/kaitsevagi-teatas-drooniohust-piiri-aares-laiendas-seda-harjumaani' };
SRC.errMichal2503 = { s: 'ERR, 25.03.2026', t: 'ERR, 25.03.2026: Eesti piiri rikkus mitu Ukraina drooni', u: 'https://www.err.ee/1609977171/eesti-piiri-rikkus-mitu-ukraina-drooni' };
SRC.err2111 = { s: 'ERR, 21.11.2026', t: 'ERR, 21.11.2026: Kaitsevägi andis võimaliku drooniohu hoiatuse Lääne- ja Ida-Virumaale', u: 'https://www.err.ee/1610202559/kaitsevagi-andis-voimaliku-drooniohu-hoiatuse-laane-ja-ida-virumaale' };
SRC.err2711 = { s: 'ERR, 27.11.2026', t: 'ERR, 27.11.2026: Kaitsevägi andis varahommikul Kagu- ja Lõuna-Eestile õhuohu hoiatuse', u: 'https://www.err.ee/1610208661/kaitsevagi-andis-varahommikul-kagu-ja-louna-eestile-ohuohu-hoiatuse' };
SRC.dr13335 = { s: 'Kuberner Drozdenko, 21.11.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 21.11.2026: droonid oblasti kohal (vene keeles)', u: 'https://t.me/drozdenko_au_lo/13335' };
SRC.dr13444 = { s: 'Kuberner Drozdenko, 27.11.2026', t: 'Leningradi oblasti kuberner Aleksandr Drozdenko, Telegram, 27.11.2026: droonid oblasti kohal (vene keeles)', u: 'https://t.me/drozdenko_au_lo/13444' };
SRC.up0704 = { s: 'Ukrajinska Pravda, 07.04.2026', t: 'Ukrajinska Pravda, 07.04.2026: Ust-Luga ja Leningradi oblast (inglise keeles)', u: 'https://www.pravda.com.ua/eng/news/2026/04/07/8029076' };
SRC.yleCost = { s: 'ERR, 24.09.2025', t: 'ERR, 24.09.2025: Yle: droonide tõrjumine võib maksta mõnest eurost kuni mitme miljonini', u: 'https://www.err.ee/1609810248/yle-droonide-torjumine-voib-maksta-monest-eurost-kuni-mitme-miljonini' };
SRC.michal0330 = { s: 'ERR, 30.03.2026', t: 'ERR, 30.03.2026: Michal: Eesti õhukaitse muutub mitmekihiliseks', u: 'https://www.err.ee/1609981731/michal-eesti-ohukaitse-muutub-mitmekihiliseks' };
SRC.ewIris = { s: 'Estonian World, 22.06.2026', t: 'Estonian World, 22.06.2026: Estonia receives its first IRIS-T medium-range air defence system', u: 'https://estonianworld.com/security/estonia-receives-its-first-iris-t-medium-range-air-defence-system/' };
SRC.heremJets = { s: 'ERR, 23.10.2026', t: 'ERR, 23.10.2026: Herem: päris paljakäsi me droonisõjas pole', u: 'https://www.err.ee/1610173126/herem-paris-paljakasi-me-droonisojas-pole' };
SRC.lbFP = { s: 'LB.ua, 04.08.2026', t: 'LB.ua, 04.08.2026: How is a drone’s price calculated? A closer look at the latest anti-corruption debate (Guardiani artiklile viidates)', u: 'https://en.lb.ua/news/2026/08/04/39414_how_drones_price_calculated.html' };
SRC.kp0608 = { s: 'Kyiv Post, 08.06.2026', t: 'Kyiv Post, 08.06.2026: Ukraine’s Punishing Mid-Range Drone Bombardment of Russia – The Aircraft', u: 'https://www.kyivpost.com/post/77759' };
SRC.janesFP = { s: 'Janes, 19.06.2026', t: 'Janes, 19.06.2026: Eurosatory 2026: Fire Point’s FP-1, FP-2, FP-5 UAVs used in near daily strikes on Russia', u: 'https://www.janes.com/defence-intelligence-insights/defence-news/defence/eurosatory-2026-fire-points-fp-1-fp-2-fp-5-uavs-used-in-near-daily-strikes-on-russia' };
SRC.meduzaG5 = { s: 'Meduza, 29.09.2026', t: 'Meduza, 29.09.2026: Putin claims that Ukraine has no ‘antidote’ to Russia’s new jet-powered drones', u: 'https://meduza.io/en/feature/2026/09/29/putin-claims-that-ukraine-has-no-antidote-to-russia-s-new-jet-powered-drones-kyiv-has-already-shown-it-can-shoot-them-down-but-doing-it-at-scale-could-cost-billions' };
SRC.meduzaSL = { s: 'Meduza, 06.02.2026', t: 'Meduza, 06.02.2026: Russia was never supposed to have Starlink, so why did SpaceX wait so long to cut it off?', u: 'https://meduza.io/en/feature/2026/02/07/russia-was-never-supposed-to-have-starlink-so-why-did-spacex-wait-so-long-to-cut-it-off' };
SRC.twzSim = { s: 'The War Zone, 13.03.2024', t: 'The War Zone, 13.03.2024: Russian Shahed-136 With Camera, Cellular Modem Could Be A Big Problem For Ukraine', u: 'https://www.twz.com/news-features/russian-shahed-136-with-camera-cellular-modem-could-be-a-big-problem-for-ukraine' };
SRC.molfarSim = { s: 'Euromaidan Press, 11.12.2025', t: 'Euromaidan Press, 11.12.2025: Russia uses European SIM cards to upgrade Shahed fleet', u: 'https://euromaidanpress.com/2025/12/11/russia-uses-european-sim-cards-to-upgrade-shahed-fleet-investigation-finds/' };
SRC.mtPeskov = { s: 'The Moscow Times, 10.03.2026', t: 'The Moscow Times, 10.03.2026: Widespread Mobile Internet Outages Are Lawful and Needed for Security, Kremlin Says', u: 'https://www.themoscowtimes.com/2026/03/10/widespread-mobile-internet-outages-are-lawful-and-needed-for-security-kremlin-says-a92174' };
SRC.mtSpb = { s: 'The Moscow Times, 09.03.2026', t: 'The Moscow Times, 09.03.2026: Mobile Internet Outages Hit St. Petersburg After Days of Disruptions in Moscow', u: 'https://www.themoscowtimes.com/2026/03/09/mobile-internet-outages-hit-st-petersburg-after-days-of-disruptions-in-moscow-a92161' };
// the topic «Tõrje» (src/content/defence.js) and the term «Balti õhuturve» (src/content/glossary.js)
SRC.milAmari = { s: 'Kaitsevägi: Ämari lennubaas', t: 'Kaitsevägi: Ämari Air Base (kaitseväe veebileht, vaadatud 05.12.2026)', u: 'https://mil.ee/en/air-force/the-amari-air-base/' };
SRC.natoBap = { s: 'NATO: NATO Air Defence', t: 'NATO: NATO Air Defence (teemaleht, vaadatud 05.12.2026)', u: 'https://www.nato.int/cps/en/natohq/topics_132685.htm' };
SRC.milTurk = { s: 'Kaitsevägi, 07.2026', t: 'Kaitsevägi, 07.2026: Turkish Air Force took over the NATO Baltic air defence mission in Estonian airspace', u: 'https://mil.ee/en/news/turkish-air-force-took-over-the-nato-baltic-air-defence-mission-in-estonian-airspace/' };
SRC.paasteDroon2711 = { s: 'Päästeamet, 27.11.2026', t: 'Päästeamet, 27.11.2026: Päästeamet tuletab meelde: kui leiad võimaliku drooni või muu kahtlase objekti, anna sellest kohe teada helistades 112', u: 'https://www.rescue.ee/et/uudised/paeaesteamet-tuletab-meelde-kui-leiad-voimaliku-drooni-voi-muu-kahtlase-objekti-anna-sellest-kohe-teada-helistades-112-3748' };
SRC.kriisDroonioht = { s: 'kriis.ee: eksinud droon', t: 'Riigikantselei, kriis.ee: Eksinud droon: käitumisjuhised (vaadatud 25.12.2026)', u: 'https://www.kriis.ee/kriisideks-valmistumine-eestis/kriisideks-valmistumine-eestis/droonioht' };
SRC.paasteMuudid = { s: 'Päästeamet: lõhkekeha leid', t: 'Päästeamet: Lõhkeaine või lahingumoona leid, peamised müüdid (vaadatud 06.12.2026)', u: 'https://www.rescue.ee/et/juhend/lohkeaine-voi-lahingumoona-leid/peamised-muudid' };
SRC.paasteEeAlarm = { s: 'Päästeamet, 15.05.2026', t: 'Päästeamet, 15.05.2026: Meeldetuletus: kuidas käituda, kui saabub EE-ALARMi ohuhoiatus', u: 'https://www.rescue.ee/et/uudised/meeldetuletus-kuidas-kaeituda-kui-saabub-ee-alarmi-ohuhoiatus-3447' };
SRC.icaoChicago = { s: 'Chicago konventsioon, 1944', t: 'ICAO: Convention on International Civil Aviation (Doc 7300/9), artiklid 1–3', u: 'https://www.icao.int/sites/default/files/publications/DocSeries/7300_cons.pdf' };
SRC.rtLennundus = { s: 'Lennundusseadus', t: 'Riigi Teataja: Lennundusseadus, § 5 (redaktsioon alates 01.10.2026)', u: 'https://www.riigiteataja.ee/akt/109072026069' };
SRC.rtKrks = { s: 'Kriisiolukorra ja riigikaitse seadus', t: 'Riigi Teataja: Kriisiolukorra ja riigikaitse seadus, § 152 (RT I, 30.06.2026, 1)', u: 'https://www.riigiteataja.ee/akt/130062026001' };
SRC.kk604 = { s: 'Siseminister, 23.09.2026', t: 'Siseminister: vastus Riigikogu liikme kirjalikule küsimusele nr 604, 23.09.2026', u: 'https://api.riigikogu.ee/api/files/7ed9c7dc-c59a-4826-b26e-dbb2e6890d2c/download' };
SRC.natoTreaty = { s: 'Põhja-Atlandi leping, 1949', t: 'NATO: The North Atlantic Treaty, 4.04.1949, artiklid 4 ja 5', u: 'https://www.nato.int/en/about-us/official-texts-and-resources/official-texts/1949/04/04/the-north-atlantic-treaty' };
SRC.natoArt4 = { s: 'NATO: artikkel 4', t: 'NATO: The consultation process and Article 4 (uuendatud 23.09.2025)', u: 'https://www.nato.int/en/what-we-do/introduction-to-nato/the-consultation-process-and-article-4' };
SRC.natoArt5 = { s: 'NATO: artikkel 5', t: 'NATO: Collective defence and Article 5 (uuendatud 12.11.2025)', u: 'https://www.nato.int/en/what-we-do/introduction-to-nato/collective-defence-and-article-5' };
SRC.rtKks = { s: 'Kaitseväe korralduse seadus', t: 'Riigi Teataja: Kaitseväe korralduse seadus, § 3^1, § 45, § 46 (redaktsioon 01.10.2026–31.12.2026)', u: 'https://www.riigiteataja.ee/akt/109072026062' };
SRC.rtMaarus162 = { s: 'Valitsuse määrus nr 162', t: 'Riigi Teataja: Pädeva ülema poolt riigi sõjaliseks kaitsmiseks jõu kasutamise otsustamine rahuajal, Vabariigi Valitsuse määrus nr 162', u: 'https://www.riigiteataja.ee/akt/128032013005' };
SRC.memo902 = { s: 'Seletuskiri 902 SE, 04.05.2026', t: 'Riigikogu: korrakaitseseaduse muutmise seaduse eelnõu 902 SE seletuskiri, 04.05.2026', u: 'https://api.riigikogu.ee/api/files/82d0f035-7dfd-4d2b-b5ee-14103677cd98/download' };
SRC.kk538 = { s: 'Kaitseminister Hanno Pevkur, 19.05.2026', t: 'Kaitseminister Hanno Pevkur: vastus Riigikogu liikme kirjalikule küsimusele nr 538, 19.05.2026', u: 'https://api.riigikogu.ee/api/files/343b06e0-425e-4143-ad97-5ae2d78e7faf/download' };
SRC.errPevkur1905 = { s: 'ERR, 19.05.2026', t: 'ERR, 19.05.2026: Pevkur: drooni alla laskmisel riskid alati jäävad', u: 'https://www.err.ee/1610028472/pevkur-drooni-alla-laskmisel-riskid-alati-jaavad' };
SRC.kpszsu = { s: 'Ukraina õhuvägi, 1.10.–30.11.2026', t: 'Ukraina õhuväe hommikused kokkuvõtted ööde kohta 1.10.–30.11.2026, Telegrami kanal kpszsu (suundade loendus on tehtud selle ülevaate jaoks)', u: 'https://t.me/s/kpszsu' };
// the Air Force's real-time posts, which place each Russian drone or missile in an oblast: the source of the marks on the
// map «Ukraina ja Venemaa» (13.12.2026); the per-day list of oblasts with one post for each is in data/airwar/ua-by-day.json
SRC.kpszsuTrack = { s: 'Ukraina õhuvägi, reaalajas teated 1.10.–30.11.2026', t: 'Ukraina õhuväe reaalajas teated Venemaa droonide ja rakettide asukoha kohta 1.10.–30.11.2026, Telegrami kanal kpszsu (oblastite loendus on tehtud selle ülevaate jaoks)', u: 'https://t.me/s/kpszsu' };
SRC.kpszsu87296 = { s: 'Ukraina õhuvägi, 16.10.2026', t: 'Ukraina õhuvägi, Telegram, 16.10.2026: kokkuvõte öö kohta', u: 'https://t.me/kpszsu/87296' };
SRC.kpszsu97092 = { s: 'Ukraina õhuvägi, 18.11.2026', t: 'Ukraina õhuvägi, Telegram, 18.11.2026: kokkuvõte öö kohta', u: 'https://t.me/kpszsu/97092' };
SRC.kpszsu82542 = { s: 'Ukraina õhuvägi, 3.10.2026', t: 'Ukraina õhuvägi, Telegram, 3.10.2026: kokkuvõte öö kohta', u: 'https://t.me/kpszsu/82542' };
SRC.kpszsu92274 = { s: 'Ukraina õhuvägi, 2.11.2026', t: 'Ukraina õhuvägi, Telegram, 2.11.2026: kokkuvõte öö kohta', u: 'https://t.me/kpszsu/92274' };
SRC.kpszsu99285 = { s: 'Ukraina õhuvägi, 26.11.2026', t: 'Ukraina õhuvägi, Telegram, 26.11.2026: kokkuvõte öö kohta', u: 'https://t.me/kpszsu/99285' };
SRC.kpszsu84253 = { s: 'Ukraina õhuvägi, 9.10.2026', t: 'Ukraina õhuvägi, Telegram, 9.10.2026: kokkuvõte öö kohta', u: 'https://t.me/kpszsu/84253' };
SRC.kpszsu100252 = { s: 'Ukraina õhuvägi, 29.11.2026', t: 'Ukraina õhuvägi, Telegram, 29.11.2026: kokkuvõte öö kohta', u: 'https://t.me/kpszsu/100252' };
SRC.kpszsu83855 = { s: 'Ukraina õhuvägi, 8.10.2026', t: 'Ukraina õhuvägi, Telegram, 8.10.2026: kokkuvõte öö kohta', u: 'https://t.me/kpszsu/83855' };
SRC.kpszsu95898 = { s: 'Ukraina õhuvägi, 14.11.2026', t: 'Ukraina õhuvägi, Telegram, 14.11.2026: kokkuvõte öö kohta', u: 'https://t.me/kpszsu/95898' };
SRC.kpszsu85926 = { s: 'Ukraina õhuvägi, 13.10.2026', t: 'Ukraina õhuvägi, Telegram, 13.10.2026: kokkuvõte öö kohta', u: 'https://t.me/kpszsu/85926' };
SRC.kpszsu97713 = { s: 'Ukraina õhuvägi, 20.11.2026', t: 'Ukraina õhuvägi, Telegram, 20.11.2026: kokkuvõte öö kohta', u: 'https://t.me/kpszsu/97713' };
SRC.kpszsu91428 = { s: 'Ukraina õhuvägi, 30.10.2026', t: 'Ukraina õhuvägi, Telegram, 30.10.2026: kokkuvõte öö kohta', u: 'https://t.me/kpszsu/91428' };
SRC.kpszsu86369 = { s: 'Ukraina õhuvägi, 14.10.2026', t: 'Ukraina õhuvägi, Telegram, 14.10.2026: kokkuvõte öö kohta', u: 'https://t.me/kpszsu/86369' };
SRC.kpszsu90990 = { s: 'Ukraina õhuvägi, 28.10.2026', t: 'Ukraina õhuvägi, Telegram, 28.10.2026: kokkuvõte öö kohta', u: 'https://t.me/kpszsu/90990' };
SRC.kpszsu94783 = { s: 'Ukraina õhuvägi, 10.11.2026', t: 'Ukraina õhuvägi, Telegram, 10.11.2026: kokkuvõte öö kohta', u: 'https://t.me/kpszsu/94783' };
SRC.rferlHvard = { s: 'Raadio Vaba Euroopa, 27.10.2026', t: 'RFE/RL, 27.10.2026: satelliidipildid Hvardiiske lennuväljast Krimmis', u: 'https://www.rferl.org/a/crimea-drone-strike-russia-ukraine-war-shahed/33885309.html' };
SRC.biDonetsk = { s: 'Business Insider, 12.03.2026', t: 'Business Insider, 12.03.2026: Satellite images show Russia expanding drone launch sites', u: 'https://www.aol.com/articles/satellite-images-show-russia-expanding-163722086.html' };
SRC.militarnyiPA = { s: 'Militarnõi, 31.01.2026', t: 'Militarnyi, 31.01.2026: Satellite images: Russia expands storage sites for Shaheds in Primorsko-Akhtarsk', u: 'https://militarnyi.com/en/news/satellite-images-russia-expands-storage-sites-for-shaheds-in-primorsko-akhtarsk/' };
SRC.militarnyiExpand = { s: 'Militarnõi, 05.02.2026', t: 'Militarnyi, 05.02.2026: Russia expands Shahed drone sites', u: 'https://militarnyi.com/en/news/russia-expands-shahed-drone-sites/' };
SRC.kiNavlya = { s: 'Kyiv Independent, 19.09.2025', t: 'Kyiv Independent, 19.09.2025: Russia building new drone launch site near Ukraine border, OSINT analyst says', u: 'https://kyivindependent.com/russia-building-new-drone-launch-site-near-ukraine-border-osint-analyst-says/' };
SRC.modRu1711 = { s: 'Venemaa kaitseministeerium, 17.11.2026', t: 'Venemaa kaitseministeerium, Telegram, 17.11.2026: löögi sihtmärgid', u: 'https://t.me/mod_russia/69077' };
SRC.modRu = { s: 'Venemaa kaitseministeerium, 1.10.–30.11.2026', t: 'Venemaa kaitseministeeriumi hommikused ja õhtused teated Ukraina droonide allatulistamise kohta 1.10.–30.11.2026, Telegrami kanal mod_russia (piirkondade loendus on tehtud selle ülevaate jaoks)', u: 'https://t.me/s/mod_russia' };
// Ukrainian missiles against Russia and Russian missiles against Ukraine (fifty-sixth language pass); the link list of
// all weekly summaries is in the author's private notes (research/ua-missiles/notes.md); the entry links to one of them
SRC.modRuWeekly = { s: 'Venemaa kaitseministeerium, nädalakokkuvõtted 03.10.–27.11.2026', t: 'Venemaa kaitseministeeriumi nädalakokkuvõtted Ukraina rakettide allatulistamise kohta, 03.10.–27.11.2026, TASS-i vahendusel (nädalakokkuvõtete arvud on selle ülevaate jaoks kokku liidetud)', u: 'https://news.rambler.ru/army/57329877-rossiyskie-sredstva-pvo-sbili-za-nedelyu-6-9-tys-bespilotnikov-vsu/' };
// the Kerch Strait bridge (sixtieth language pass)
SRC.unga73194 = { s: 'ÜRO Peaassamblee, 17.12.2018', t: 'ÜRO Peaassamblee resolutsioon 73/194, 17. detsember 2018, punkt 7', u: 'https://digitallibrary.un.org/record/1661591/files/A_RES_73_194-EN.pdf' };
SRC.ap2022Kerch = { s: 'AP, 08.10.2022', t: 'AP (PBS NewsHour): Truck bombing of Crimea bridge damages key Russian supply route, kills 3', u: 'https://www.pbs.org/newshour/world/truck-bombing-of-crimea-bridge-damages-key-russian-supply-route-kills-3' };
SRC.ap2023Kerch = { s: 'AP, 17.07.2023', t: 'AP (PBS NewsHour): Russia blames Ukraine for new attack on key bridge to Crimea that killed two', u: 'https://www.pbs.org/newshour/world/russia-blames-ukraine-for-new-attack-on-key-bridge-to-crimea-that-killed-two' };
SRC.sbu19096 = { s: 'SBU, 17.11.2026', t: 'Ukraina julgeolekuteenistus SBU, Telegram, 17.11.2026: neli operatsiooni Krimmi silla vastu', u: 'https://t.me/SBUkr/19096' };
SRC.gs42926 = { s: 'Ukraina kindralstaap, 17.11.2026', t: 'Ukraina relvajõudude kindralstaap, Telegram, 17.11.2026: löök Krimmi sillale', u: 'https://t.me/GeneralStaffZSU/42926' };
SRC.zel21848 = { s: 'Ukraina president, 17.11.2026', t: 'Ukraina president Volodõmõr Zelenskõi, Telegram, 17.11.2026', u: 'https://t.me/V_Zelenskiy_official/21848' };
SRC.twzKerch = { s: 'TWZ, 19.11.2026', t: 'TWZ, 19.11.2026: Impacts of latest Neptune missile strike on Kerch bridge seen in satellite imagery (Vantori satelliidipildid)', u: 'https://www.twz.com/news-features/impacts-of-latest-neptune-missile-strike-on-kerch-bridge-seen-in-satellite-imagery' };
SRC.ukDiKerch = { s: 'Liga.net, 28.11.2026', t: "Liga.net, 28.11.2026: Britain has released satellite images of the Crimean bridge following Ukraine's attacks (Ühendkuningriigi kaitseluure)", u: 'https://news.liga.net/en/war/news/britain-has-released-satellite-images-of-the-crimean-bridge-following-ukraines-attacks' };
SRC.aksenov10189 = { s: 'Aksjonov, 17.11.2026', t: 'Krimmi Venemaa määratud juhi Sergei Aksjonovi Telegrami kanal, 17.11.2026', u: 'https://t.me/Aksenov82/10189' };
SRC.gs43241 = { s: 'Ukraina kindralstaap, 20.12.2026', t: 'Ukraina relvajõudude kindralstaap, Telegram, 20.12.2026: löök silla raudteeosale', u: 'https://t.me/GeneralStaffZSU/43241' };
SRC.aksenov10286 = { s: 'Aksjonov, 20.12.2026', t: 'Krimmi Venemaa määratud juhi Sergei Aksjonovi Telegrami kanal, 20.12.2026', u: 'https://t.me/Aksenov82/10286' };
// flight profiles in «Tõrje › Kuidas need lendavad» (research/profiles in the author's private notes)
// Ukraine's FP-7 ballistic missile (the author's request, 22.12.2026)
SRC.kiFP7 = { s: 'Kyiv Independent, 22.12.2026', t: 'Kyiv Independent, 22.12.2026: Ukraine successfully uses domestically produced ballistic missile against Russian military target for 1st time, Zelensky says', u: 'https://kyivindependent.com/ukraine-successfully-uses-domestically-produced-ballistic-missile-against-russia-for-1st-time-zelensky-says/' };
SRC.cp24FP7 = { s: 'CP24 (AP), 22.12.2026', t: 'CP24 (AP), 22.12.2026: Zelenskyy claims first successful strike on Russian target using Ukrainian-made ballistic missile', u: 'https://www.cp24.com/news/world/2026/12/22/zelenskyy-claims-first-successful-strike-on-russian-target-using-ukrainian-made-ballistic-missile/' };
SRC.rusiIskander = { s: 'RUSI, 18.11.2025', t: 'RUSI, 18.11.2025: Iskander: An Improved Russian Missile Tests Ukraine’s Air Defence', u: 'https://www.rusi.org/explore-our-research/publications/commentary/iskander-improved-russian-missile-tests-ukraines-air-defence' };
SRC.espresoKatkov = { s: 'Espreso, 15.03.2024', t: 'Espreso, 15.03.2024: Iskander-M launch to hit takes about 300 seconds, says military expert', u: 'https://global.espreso.tv/russia-ukraine-war-iskander-m-launch-to-hit-takes-about-300-seconds-missile-isnt-detected-immediately-military-expert' };
SRC.csisKh101 = { s: 'CSIS Missile Threat', t: 'CSIS Missile Threat: Kh-101 / Kh-102', u: 'https://missilethreat.csis.org/missile/kh-101-kh-102/' };
SRC.csisShahed = { s: 'CSIS Missile Threat', t: 'CSIS Missile Threat: Shahed-131 and -136', u: 'https://missilethreat.csis.org/missile/shahed-131-and-136/' };
SRC.reutersJet2209 = { s: 'The Star (Reuters), 22.09.2026', t: 'The Star (Reuters), 22.09.2026: Jet-powered Russian drones strain Ukraine’s air defences', u: 'https://www.thestar.com.my/news/world/2026/09/22/jet-powered-russian-drones-strain-ukraine039s-air-defences' };
SRC.kyivIndBesk = { s: 'Kyiv Independent, 15.07.2026', t: 'Kyiv Independent, 15.07.2026: ‘A missile reaches Kyiv in 2-4 minutes’ — official explains air alarm lag during Russian ballistic strikes', u: 'https://kyivindependent.com/a-missile-reaches-kyiv-in-2-4-minutes-official-explains-air-alarm-lag-during-russian-ballistic-strikes/' };
SRC.kpszsuNight = { s: 'Ukraina õhuvägi, hommikused kokkuvõtted 01.10.–30.11.2026', t: 'Ukraina õhuväe hommikused kokkuvõtted öiste rünnakute kohta 01.10.–30.11.2026, Telegrami kanal kpszsu (öised arvud on selle ülevaate jaoks kokku liidetud ja reaktiivdroonide osakaal arvutatud)', u: 'https://t.me/s/kpszsu' };
SRC.kpszsuMonthly = { s: 'Ukraina õhuvägi, kuukokkuvõtted 01.2025–11.2026', t: 'Ukraina õhuväe kuukokkuvõtted hävitatud õhusihtmärkidest, jaanuar 2025 – november 2026, Telegrami kanal kpszsu (Shahed-238 osakaalud on arvutatud selle ülevaate jaoks)', u: 'https://t.me/s/kpszsu' };
SRC.nvJet0312 = { s: 'NV, 03.12.2026', t: 'NV, 03.12.2026: Why Russian jet-powered Shahed drones are difficult to intercept over Kyiv', u: 'https://english.nv.ua/russian-war/jet-powered-shaheds-lower-altitude-before-kyiv-why-they-are-hard-to-down-50664900.html' };
SRC.euronewsJet0207 = { s: 'Euronews, 02.07.2026', t: 'Euronews, 02.07.2026: Russia steps up use of jet-powered drones against Ukraine', u: 'https://www.euronews.com/my-europe/2026/07/02/russia-steps-up-use-of-jet-powered-drones-beyond-the-reach-of-ukrainian-interceptors' };
SRC.rbcIhnat0206 = { s: 'RBC-Ukraine, 02.06.2026', t: 'RBC-Ukraine, 02.06.2026: Russian Shahed drones fly as low as 10 meters to evade radar, Ukraine says', u: 'https://newsukraine.rbc.ua/news/russian-shahed-drones-fly-as-low-as-10-meters-1780394143.html' };
// Geran-1 and S8000 «Banderol» in «Droonitüübid» (research/models-new in the author's private notes)
SRC.hurGeran1 = { s: 'Ukraina sõjaväeluure: Geran-1', t: 'Ukraina sõjaväeluure HUR, portaal War&Sanctions: GERAN-1 UAV (Shahed-131)', u: 'https://war-sanctions.gur.gov.ua/en/uav/338' };
SRC.mil131 = { s: 'Militarnyi, 14.10.2022', t: 'Militarnyi, 14.10.2022: Russians began to use Shahed-131 kamikaze drones', u: 'https://mil.in.ua/en/news/russians-began-to-use-shahed-131-kamikaze-drones/' };
SRC.janes131 = { s: 'Janes, 29.09.2022', t: 'Janes, 29.09.2022: Ukraine conflict: Details of Iranian attack UAV released (arhiivikoopia)', u: 'https://web.archive.org/web/20220929163405/https://www.janes.com/defence-news/news-detail/ukraine-conflict-details-of-iranian-attack-uav-released' };
SRC.alexpl131 = { s: 'Alexpl, Wikimedia Commons (CC BY 4.0)', t: 'Alexpl, Wikimedia Commons: Shahed-131 joonis (CC BY 4.0)', u: 'https://commons.wikimedia.org/wiki/File:Shahed-131-draw.svg' };
SRC.hurS8000 = { s: 'Ukraina sõjaväeluure: S8000 Banderol', t: 'Ukraina sõjaväeluure HUR, portaal War&Sanctions: S8000 Banderol cruise missile', u: 'https://war-sanctions.gur.gov.ua/en/page-s8000-banderol' };
SRC.upS8000 = { s: 'Ukrajinska Pravda, 12.05.2025', t: 'Ukrajinska Pravda, 12.05.2025: Ukrainian intelligence reveals details about new Russian missile Banderol used to attack Ukraine', u: 'https://www.pravda.com.ua/eng/news/2025/05/12/7511859/' };
SRC.twzS8000 = { s: 'The War Zone, 12.05.2025', t: 'The War Zone, 12.05.2025: New Small Russian Cruise Missile Captured By Ukrainian Intelligence', u: 'https://www.twz.com/air/new-small-russian-cruise-missile-captured-by-ukraine-intelligence' };
SRC.upS8000b = { s: 'Ukrajinska Pravda, 17.08.2026', t: 'Ukrajinska Pravda, 17.08.2026: The Banderol: the US$100,000 "missile spam" Russia is using to terrorise Odesa', u: 'https://www.pravda.com.ua/eng/news/2026/08/18/8049219/' };
SRC.milDanT = { s: 'Militarnyi, 28.08.2026', t: 'Militarnyi, 28.08.2026: 10 тисяч «Дань-Т» росіяни планують виготовити у 2027 році (ukraina keeles)', u: 'https://militarnyi.com/uk/news/10-tysyach-dan-t-rosiyany-vygotovljat-2027/' };
SRC.janesDanT = { s: 'Janes, 10.09.2026', t: 'Janes, 10.09.2026: El Alamein 2026: Russia unveils air-launched \'export Banderol\'', u: 'https://www.janes.com/defence-intelligence-insights/defence-news/weapons/el-alamein-2026-russia-unveils-air-launched-export-banderol' };
SRC.kpDanT = { s: 'Kyiv Post, 06.10.2026', t: 'Kyiv Post, 06.10.2026: «Бандероль» і «Дань-Т» (ukraina keeles)', u: 'https://www.kyivpost.com/uk/post/86243' };
SRC.aviDanT = { s: 'The Aviationist, 14.11.2026', t: 'The Aviationist, 14.11.2026: Russia\'s Mi-28 Attack Helicopter Officially Shown Launching Dan-T Low-Cost Cruise Missile', u: 'https://theaviationist.com/2026/11/14/mi-28-launching-dan-t-low-cost-cruise-missile/' };
SRC.dexDanT = { s: 'Defense Express, 17.11.2026', t: 'Defense Express, 17.11.2026: russia Demonstrates Ground Launch of Dan-T Missile for the First Time', u: 'https://en.defence-ua.com/news/russia_demonstrates_ground_launch_of_dan_t_missile_for_the_first_time_why_does_it_pose_a_greater_threat_to_ukraine-20450.html' };
SRC.rusiMini = { s: 'RUSI, 25.11.2026', t: 'RUSI (Robert Tollast), 25.11.2026: Russia\'s New Cruise Missiles and the Rapid Iteration Trap', u: 'https://www.rusi.org/explore-our-research/publications/commentary/russias-new-cruise-missiles-and-rapid-iteration-trap' };
// upkeep of 20.12.2026 (sixty-third language pass)
SRC.nfp2311 = { s: 'Notes from Poland, 23.11.2026', t: 'Notes from Poland, 23.11.2026: Poland confirms three objects that struck its territory were all Russian missiles', u: 'https://notesfrompoland.com/2026/11/23/poland-confirms-three-objects-that-struck-its-territory-were-all-russian-missiles/' };
SRC.nfp2511 = { s: 'Notes from Poland, 25.11.2026', t: 'Notes from Poland, 25.11.2026: Russia denies its missiles hit Poland and accuses Warsaw of “stoking anti-Russian sentiment”', u: 'https://notesfrompoland.com/2026/11/25/russia-denies-its-missiles-hit-poland-and-accuses-warsaw-of-stoking-anti-russian-sentiment/' };
SRC.euronews1912 = { s: 'Euronews, 19.12.2026', t: 'Euronews, 19.12.2026: Romania blames Russia over Black Sea drone strikes', u: 'https://www.euronews.com/2026/12/19/captain-missing-after-drones-strike-three-merchant-ships-in-black-sea' };
SRC.agerpres1812 = { s: 'Agerpres, 18.12.2026', t: 'Agerpres, 18.12.2026: Arafat: Toate mijloacele sunt pregătite pentru intervenție în cazul navei lovite dronă în apropierea Sulinei (rumeenia keeles)', u: 'https://agerpres.ro/social/2026/12/18/arafat-toate-mijloacele-sunt-pregatite-pentru-interventie-in-cazul-navei-lovite-drona-in-apropierea---1623970' };
SRC.defpost0212 = { s: 'The Defense Post, 02.12.2026', t: 'The Defense Post, 02.12.2026: Turkey Identifies Drone That Exploded in Rize as Ukrainian FP-1', u: 'https://thedefensepost.com/2026/12/02/turkey-identifies-drone-rize/' };
SRC.sabah2911 = { s: 'Sabah, 29.11.2026', t: 'Sabah, 29.11.2026: Rize\'de düşen İHA\'nın Ukrayna menşeli olduğu belirlendi (türgi keeles)', u: 'https://www.sabah.com.tr/rize/2026/11/29/rizede-dusen-ihanin-ukrayna-menseli-oldugu-belirlendi' };
SRC.mdMod1112 = { s: 'Moldova kaitseministeerium, 11.12.2026', t: 'Moldova kaitseministeerium (army.md), 11.12.2026: Two incidents of unauthorized overflight of national airspace, recorded between December 1 and 11', u: 'https://www.army.md/en/press-releases/two-incidents-unauthorized-overflight-national-airspace-recorded-between-december-1' };
SRC.epMD0912 = { s: 'Jevropeiska Pravda, 09.12.2026', t: 'Jevropeiska Pravda, 09.12.2026: Police say drone that crashed in Moldova is Russian Geran', u: 'https://www.eurointegration.com.ua/eng/news/2026/12/9/7251754/' };
SRC.observator1912 = { s: 'Observator, 19.12.2026', t: 'Observator, 19.12.2026: Dronă intrată în spațiul aerian al României, doborâtă de piloții români deasupra Mării Negre (rumeenia keeles)', u: 'https://observatornews.ro/eveniment/drona-intrata-in-spatiul-aerian-al-romaniei-doborata-de-pilotii-romani-deasupra-marii-negre-676176.html' };
SRC.newsweekRo1912 = { s: 'Newsweek România, 19.12.2026', t: 'Newsweek România, 19.12.2026: Avioanele F-16 au doborât o dronă intrată în spațiul aerian al României (rumeenia keeles)', u: 'https://newsweek.ro/actualitate/avioanele-f-16-din-dotarea-romaniei-au-doborat-o-drona-deasupra-marii-negre-este-a-saptea-anul-acesta' };
SRC.errArengukava1412 = { s: 'ERR, 14.12.2026', t: 'ERR, 14.12.2026: Riigikaitse uues arengukavas on rõhk õhukaitsel ja süvalöögivõimel', u: 'https://err.ee/1610224105/riigikaitse-uues-arengukavas-on-rohk-ohukaitsel-ja-suvaloogivoimel' };
SRC.gs43222 = { s: 'Ukraina kindralstaap, 17.12.2026', t: 'Ukraina relvajõudude kindralstaap, Telegram, 17.12.2026: Morozovi tehas', u: 'https://t.me/GeneralStaffZSU/43222' };
SRC.cp24PL2411 = { s: 'CP24 (Reuters), 24.11.2026', t: 'CP24 (Reuters), 24.11.2026: Poland blames Russia for drone incursion as fears grow of Ukraine conflict escalation', u: 'https://www.cp24.com/news/world/2026/11/24/poland-blames-russia-for-drone-incursion-as-fears-grow-of-ukraine-conflict-escalation/' };
SRC.milLV2711 = { s: 'Läti relvajõud, 27.11.2026', t: 'Läti relvajõud (mil.lv), 27.11.2026: Nacionālie bruņotie spēki informē par gaisa telpas apdraudējumu Ludzas un Balvu novados (läti keeles)', u: 'https://www.mil.lv/lv/zinas/nacionalie-brunotie-speki-informe-par-gaisa-telpas-apdraudejumu-ludzas-un-balvu-novados' };
SRC.aerotelCGN2811 = { s: 'aeroTELEGRAPH, 28.11.2026', t: 'aeroTELEGRAPH, 28.11.2026: Flughafen Köln/Bonn musste Betrieb wegen Drohne einstellen – mehr als 30 Umleitungen (saksa keeles)', u: 'https://www.aerotelegraph.com/sicherheit/flughafen-koelnbonn-musste-betrieb-wegen-drohe-einstellen-mehr-als-30-umleitungen/2lrcvec' };
SRC.yleFDF1112 = { s: 'Yle, 11.12.2026', t: 'Yle, 11.12.2026: Puolustusvoimat rajoitti jälleen ilmailua ja merialuetta itäisellä Suomenlahdella (soome keeles)', u: 'https://yle.fi/a/74-20261833' };
SRC.yleRaja1612 = { s: 'Yle, 16.12.2026', t: 'Yle, 16.12.2026: Itärajan lähistöllä liikkuva tuskin huomaa uutta järjestelmää, jonka avulla droonit voidaan ampua alas (soome keeles)', u: 'https://yle.fi/a/74-20262674' };
SRC.yleDrozdenko1512 = { s: 'Yle, 15.12.2026', t: 'Yle, 15.12.2026: Ukrainan lennokit piinaavat Pietaria yhä pahemmin (soome keeles)', u: 'https://yle.fi/a/74-20262517' };
// the official position on Russian sources (fifty-seventh language pass)
SRC.ttjaSanktsioonid = { s: 'TTJA, 17.12.2026', t: 'Tarbijakaitse ja Tehnilise Järelevalve Amet: Sanktsioonid (küsimus 6 ja piiratud veebilehtede nimekiri), seisuga 17.12.2026', u: 'https://ttja.ee/ariklient/ettevotlus/sanktsioonid' };
SRC.euReg2022350 = { s: 'Euroopa Liidu Nõukogu, 01.03.2022', t: 'Nõukogu määrus (EL) 2022/350, 1. märts 2022, põhjendus 8', u: 'https://eur-lex.europa.eu/legal-content/ET/TXT/?uri=CELEX:32022R0350' };
SRC.kapo2526 = { s: 'Kaitsepolitseiamet, 2026', t: 'Kaitsepolitseiameti aastaraamat 2025–2026, lk 6–7', u: 'https://kapo.ee/sites/default/files/content_page_attachments/aastaraamat-2025-2026.pdf' };
SRC.upIhnat1026 = { s: 'Ukrajinska Pravda, 02.11.2026', t: 'Ukrajinska Pravda, 02.11.2026: Russia launched over 4,000 jet-powered drones and around 150 ballistic missiles against Ukraine in October', u: 'https://www.pravda.com.ua/eng/news/2026/11/02/8060826/' };
// what the strikes hit, on the map «Ukraina ja Venemaa» (13.12.2026); every figure checked against these on 13.12.2026
SRC.ohchrEnergy0626 = { s: 'ÜRO inimõiguste ülemvolinik, 29.06.2026', t: 'ÜRO inimõiguste ülemvoliniku büroo, 29.06.2026: Attacks against Ukraine\'s energy infrastructure and update on the human rights situation in Ukraine, 1 December 2025 – 31 May 2026 (lõigud 19, 29, 62)', u: 'https://ukraine.ohchr.org/sites/default/files/2026-06/2026-06-29%20PR44.pdf' };
SRC.ohchr091226 = { s: 'ÜRO inimõiguste ülemvolinik, 9.12.2026', t: 'ÜRO inimõiguste ülemvoliniku büroo, 9.12.2026: aruanne inimõiguste olukorrast Ukrainas, 1.6.–30.11.2026 (lõigud 17, 19, 25, 28, 30, 31, 34)', u: 'https://ukraine.ohchr.org/sites/default/files/2026-12/2026-12-09%20OHCHR%2045th%20periodic%20report%20on%20Ukraine%20ENG.pdf' };
SRC.hrmmuOct26 = { s: 'ÜRO inimõiguste seiremissioon, oktoober 2026', t: 'ÜRO inimõiguste seiremissioon Ukrainas: Protection of civilians in armed conflict, October 2026', u: 'https://ukraine.ohchr.org/sites/default/files/2026-11/Ukraine%20-%20protection%20of%20civilians%20in%20armed%20conflict%20(October)_ENG.pdf' };
SRC.hrmmu2025 = { s: 'ÜRO inimõiguste seiremissioon, 12.01.2026', t: 'ÜRO inimõiguste seiremissiooni pressiteade, 12.01.2026: 2025 oli tsiviilisikutele surmavaim aasta alates 2022. aastast', u: 'https://ukraine.un.org/en/308241-2025-deadliest-year-civilians-ukraine-2022-un-human-rights-monitors-find' };
SRC.coiA81440 = { s: 'ÜRO Ukraina uurimiskomisjon, 19.10.2026', t: 'ÜRO Ukraina sõltumatu rahvusvaheline uurimiskomisjon, aruanne Peaassambleele A/81/440, 19.10.2026', u: 'https://documents.un.org/api/symbol/access?s=A/81/440&l=en&t=pdf' };
SRC.whoSsa = { s: 'WHO rünnakute andmebaas, 30.11.2026', t: 'WHO Surveillance System for Attacks on Health Care: teated Ukraina ja Venemaa kohta 24.2.2022–30.11.2026 (päring 13.12.2026)', u: 'https://extranet.who.int/ssa/Index.aspx' };
SRC.verstkaNPZ = { s: 'Verstka, 26.12.2025', t: 'Verstka, 26.12.2025: ВСУ совершили более 140 атак на российские НПЗ и нефтебазы за 2025 год', u: 'https://verstka.media/vsu-sovershili-bolee-140-atak-na-rossijskie-npz-i-neftebazy-za-2025-god' };
SRC.reutersIEA1211 = { s: 'Reuters (IEA), 11.12.2026', t: 'Reuters, 11.12.2026 (Euronexti vahendusel): Russia\'s oil output plunges almost 9% in November on Ukrainian strikes, IEA says', u: 'https://live.euronext.com/en/financial-news/russias-oil-output-plunges-almost-9-november-ukrainian-strikes-iea-says' };
SRC.unescoSites = { s: 'UNESCO, 3.12.2026', t: 'UNESCO: Damaged cultural sites in Ukraine verified by UNESCO, seisuga 3.12.2026', u: 'https://www.unesco.org/en/ukraine-war/damaged-cultural-sites' };
// the nuclear plants and Kaliningrad on the map «Ukraina ja Venemaa» (13.12.2026): the IAEA Director General's reports
// to the Board, the General Conference's records and the notes that the IAEA circulates; each read in the original
const IAEA_DOCS = 'https://www.iaea.org/sites/default/files/documents/';
// the upkeep of 14.12.2026: two incidents of 2026 that the Defence Forces confirmed, alerts, Finland, Ust-Luga, Morozov
SRC.errArold0305 = { s: 'ERR, 03.05.2026', t: 'ERR, 03.05.2026: Võrumaal said inimesed drooniohu hoiatuse (kaitseväe kolonel Uku Arold)', u: 'https://www.err.ee/1610012899/vorumaal-said-inimesed-drooniohu-hoiatuse' };
SRC.errArold0109 = { s: 'ERR, 01.09.2026', t: 'ERR, 01.09.2026: Lõuna- ja Ida-Eestis said inimesed õhuohu hoiatuse (kaitseväe kolonel Uku Arold)', u: 'https://www.err.ee/1610124752/louna-ja-ida-eestis-said-inimesed-ohuohu-hoiatuse' };
SRC.errNewsPolva0109 = { s: 'ERR News, 01.09.2026', t: 'ERR News, 01.09.2026: Local residents say drone that crossed into Estonia flew as far as Põlva', u: 'https://news.err.ee/1610125294/local-residents-say-drone-that-crossed-into-estonia-flew-as-far-as-polva' };
SRC.errCB1105 = { s: 'ERR, 05.11.2026', t: 'ERR, 05.11.2026: EE-ALARM-i välkteavitus on testimisel, mõni seade võib juba teate saada', u: 'https://www.err.ee/1610186767/ee-alarm-i-valkteavitus-on-testimisel-moni-seade-voib-juba-teate-saada' };
SRC.mtvStubb0712 = { s: 'MTV Uutiset, 07.12.2026', t: 'MTV Uutiset, 07.12.2026: Stubb brittilehdelle: Ukrainan ei pitäisi iskeä aluksiin Itämerellä', u: 'https://www.mtvuutiset.fi/artikkeli/stubb-brittilehdelle-ukrainan-ei-pitaisi-iskea-aluksiin-itamerella/9431594' };
SRC.yleOrpo0812 = { s: 'Yle, 08.12.2026', t: 'Yle, 08.12.2026: peaminister Orpo ja president Zelenskõi pressikonverentsil Vantaal', u: 'https://yle.fi/a/74-20261349' };
SRC.yleOrpo1312 = { s: 'Yle, 13.12.2026', t: 'Yle, 13.12.2026: peaminister Orpo Yle intervjuutunnis', u: 'https://yle.fi/a/74-20262144' };
SRC.mtUL1112 = { s: 'The Moscow Times, 11.12.2026', t: 'The Moscow Times (vene keeles), 11.12.2026: Пожар возник в районе порта Усть-Луга в результате атаки БПЛА 11 декабря – власти', u: 'https://ru.themoscowtimes.com/2026/12/11/pozhar-voznik-v-rayone-porta-ust-luga-v-rezultate-ataki-bpla-11-dekabrya-vlasti-a814103' };
SRC.meduzaUL1112 = { s: 'Meduza, 11.12.2026', t: 'Meduza, 11.12.2026: Украинские дроны вновь атаковали порт Усть-Луга в Ленинградской области', u: 'https://meduza.io/news/2026/12/11/ukrainskie-drony-vnov-atakovali-port-ust-luga-v-leningradskoy-oblasti-v-novgorode-zagorelsya-zavod-akron' };
SRC.errSoda1753 = { s: 'ERR, 12.12.2026', t: 'ERR, 12.12.2026: Sõja 1753. päev: Venemaal said tabamuse keemia- ja pooljuhtide tehased', u: 'https://www.err.ee/1610222758/soja-1753-paev-venemaal-said-tabamuse-keemia-ja-pooljuhtide-tehased' };
SRC.errSoda1743 = { s: 'ERR, 02.12.2026', t: 'ERR, 02.12.2026: Sõja 1743. päev (Ukrajinska Pravda vahendusel)', u: 'https://www.err.ee/1610212708/soja-1743-paev-harkivis-hukkus-venemaa-runnakus-vahemalt-kuus-inimest' };
SRC.errSoda1749 = { s: 'ERR, 08.12.2026', t: 'ERR, 08.12.2026: Sõja 1749. päev (Ukrajinska Pravda vahendusel)', u: 'https://www.err.ee/1610218252/soja-1749-paev-zelenski-kutsus-liitlasi-ules-vene-rakette-ukraina-kohal-alla-tulistama' };
SRC.iaeaGov2511 = { s: 'IAEA, 27.02.2025', t: 'IAEA peadirektori aruanne nõukogule GOV/2025/11, 27.02.2025: Nuclear Safety, Security and Safeguards in Ukraine (lõigud 102–106)', u: IAEA_DOCS + 'gov2025-11_9.pdf' };
SRC.iaeaGov2607 = { s: 'IAEA, GOV/2026/7', t: 'IAEA peadirektori aruanne nõukogule GOV/2026/7: Nuclear Safety, Security and Safeguards in Ukraine (lõigud 113–126)', u: IAEA_DOCS + 'gov2026-7.pdf' };
SRC.iaeaGov2649 = { s: 'IAEA, GOV/2026/49', t: 'IAEA peadirektori aruanne nõukogule GOV/2026/49: Nuclear Safety, Security and Safeguards in Ukraine (lõigud 21, 121)', u: IAEA_DOCS + 'gov2026-49.pdf' };
SRC.iaeaGov2665 = { s: 'IAEA, GOV/2026/65', t: 'IAEA peadirektori aruanne nõukogule GOV/2026/65: Nuclear Safety, Security and Safeguards in Ukraine (lõik 101)', u: IAEA_DOCS + 'gov2026-65.pdf' };
SRC.iaeaGov2430 = { s: 'IAEA, GOV/2024/30', t: 'IAEA peadirektori aruanne nõukogule GOV/2024/30: Nuclear Safety, Security and Safeguards in Ukraine (lõigud 36, 89–90)', u: IAEA_DOCS + 'gov2024-30.pdf' };
SRC.iaeaGov2632 = { s: 'IAEA, GOV/2026/32', t: 'IAEA peadirektori aruanne nõukogule GOV/2026/32: Nuclear Safety, Security and Safeguards in Ukraine (lõik 52)', u: IAEA_DOCS + 'gov2026-32.pdf' };
SRC.iaeaGc69or1 = { s: 'IAEA peakonverents 2025, Ukraina sõnavõtt', t: 'IAEA peakonverentsi 69. istungjärgu protokoll GC(69)/OR.1, Ukraina ministri sõnavõtt (lõik 117)', u: 'https://www.iaea.org/sites/default/files/gc/gc69-or1.pdf' };
SRC.iaeaGc69or9 = { s: 'IAEA peakonverents 2025, Venemaa sõnavõtt', t: 'IAEA peakonverentsi 69. istungjärgu protokoll GC(69)/OR.9, Venemaa esindaja sõnavõtt (lõik 28)', u: 'https://www.iaea.org/sites/default/files/gc/gc69-or9.pdf' };
SRC.infcirc1318 = { s: 'Venemaa noot IAEA-le, INFCIRC/1318', t: 'Venemaa noot, mida IAEA levitab: INFCIRC/1318, september 2025 (mitteametlik tõlge)', u: 'https://www.iaea.org/sites/default/files/2025-09/infcirc1318.pdf' };
SRC.infcirc1321 = { s: 'Venemaa noot IAEA-le, INFCIRC/1321', t: 'Venemaa noot, mida IAEA levitab: INFCIRC/1321, oktoober 2025 (mitteametlik tõlge)', u: 'https://www.iaea.org/sites/default/files/2025-10/infcirc1321.pdf' };
SRC.icaoA422 = { s: 'ICAO Assamblee, resolutsioon A42-2, oktoober 2025', t: 'ICAO Assamblee 42. istungjärk, resolutsioon A42-2, oktoober 2025: satelliitnavigatsiooni häired Läänemere, Ida- ja Põhja-Euroopa piirkonnas', u: 'https://www.icao.int/sites/default/files/Meetings/a42/Documents/Resolutions/a42_res_prov_en.pdf' };
SRC.rrtKgd = { s: 'Leedu sideamet RRT, 6.08.2026', t: 'Leedu side reguleerimise amet RRT, 6.08.2026: GPS trikdžiai – kodėl robotas vejapjovė gali išvažiuoti iš kiemo', u: 'https://rrt.lt/naujienos/gps-trikdziai-kodel-robotas-vejapjove-gali-isvaziuoti-is-kiemo' };
SRC.gs42879 = { s: 'Ukraina kindralstaap, 12.11.2026', t: 'Ukraina relvajõudude kindralstaap, Telegram, 12.11.2026: Kirishi, Saratovi ja Omski naftatöötlemistehased', u: 'https://t.me/GeneralStaffZSU/42879' };
SRC.gs42872 = { s: 'Ukraina kindralstaap, 11.11.2026', t: 'Ukraina relvajõudude kindralstaap, Telegram, 11.11.2026: Ust-Luga sadam', u: 'https://t.me/GeneralStaffZSU/42872' };
SRC.gs42911 = { s: 'Ukraina kindralstaap, 15.11.2026', t: 'Ukraina relvajõudude kindralstaap, Telegram, 15.11.2026: Nižnekamsk', u: 'https://t.me/GeneralStaffZSU/42911' };
SRC.gs42955 = { s: 'Ukraina kindralstaap, 20.11.2026', t: 'Ukraina relvajõudude kindralstaap, Telegram, 20.11.2026: Kaleikino naftapumbajaam', u: 'https://t.me/GeneralStaffZSU/42955' };
SRC.gs42981 = { s: 'Ukraina kindralstaap, 23.11.2026', t: 'Ukraina relvajõudude kindralstaap, Telegram, 23.11.2026: Permi naftatöötlemistehas', u: 'https://t.me/GeneralStaffZSU/42981' };
SRC.gs42995 = { s: 'Ukraina kindralstaap, 25.11.2026', t: 'Ukraina relvajõudude kindralstaap, Telegram, 25.11.2026: Samara ja Sõzrani naftatöötlemistehased', u: 'https://t.me/GeneralStaffZSU/42995' };
SRC.gs42520 = { s: 'Ukraina kindralstaap, 8.10.2026', t: 'Ukraina relvajõudude kindralstaap, Telegram, 8.10.2026: Salavati naftakeemiakompleks', u: 'https://t.me/GeneralStaffZSU/42520' };
SRC.gs42522 = { s: 'Ukraina kindralstaap, 8.10.2026', t: 'Ukraina relvajõudude kindralstaap, Telegram, 8.10.2026: Omski naftatöötlemistehas', u: 'https://t.me/GeneralStaffZSU/42522' };
SRC.meduzaKirishi = { s: 'Meduza, 9.11.2026', t: 'Meduza, 9.11.2026: Ukrainian drones strike Russia’s Leningrad region', u: 'https://meduza.io/en/news/2026/11/09/ukrainian-drones-strike-russia-s-leningrad-region-sparking-fire-at-one-of-the-country-s-largest-oil-refineries' };
SRC.expertUstLuga = { s: 'Ekspert, 11.11.2026', t: 'Ekspert, 11.11.2026: Leningradi oblasti kuberner tulekahjust Ust-Luga sadamas', u: 'https://expert.ru/news/gubernator-leningradskoy-oblasti-soobschil-o-pozhare-v-portu-ust-luga-iz-za-ataki-bpla' };
SRC.zonaNizhnekamsk = { s: 'Mediazona, 15.11.2026', t: 'Mediazona, 15.11.2026: droonid ründasid Nižnekamski tööstuspiirkonda', u: 'https://zona.media/news/2026/11/15/nizhnekamsk' };
SRC.mtKaleikino = { s: 'The Moscow Times, 19.11.2026', t: 'The Moscow Times (vene keeles), 19.11.2026: Kaleikino naftapumbajaam', u: 'https://ru.themoscowtimes.com/2026/11/19/ukrainskie-drony-udarili-po-odnomu-iz-klyuchevyh-uzlov-nefteprovodnoy-sistemy-a812414' };
SRC.mtSamara = { s: 'The Moscow Times, 25.11.2026', t: 'The Moscow Times (vene keeles), 25.11.2026: Samara ja Sõzrani naftatöötlemistehased', u: 'https://ru.themoscowtimes.com/2026/11/25/ukraina-udarila-po-dvum-krupnym-neftezavodam-rosnefti-v-samarskoy-oblasti-a812875' };
SRC.kiOmsk = { s: 'Kyiv Independent, 12.11.2026', t: 'Kyiv Independent, 12.11.2026: Russia’s largest oil refinery slammed by drones 2,500 km from Ukraine', u: 'https://kyivindependent.com/russias-largest-oil-refinery-slammed-by-drones-in-8-hr-attack-2-500-km-from-ukraine/' };
SRC.ngPerm = { s: 'Novaja Gazeta Europe, 23.11.2026', t: 'Novaja Gazeta Europe, 23.11.2026: rünnak Permi naftatöötlemistehasele', u: 'https://novayagazeta.eu/articles/2026/11/23/vsu-nanesli-udar-po-npz-v-permi-odnomu-iz-krupneishikh-v-rossii-news' };
SRC.cnnAfrica = { s: 'CNN, 11.09.2026', t: 'CNN (Ivana Kottasová), 11.09.2026: Ukraine is fighting Russia anywhere it can – even in the deserts of Africa', u: 'https://keyt.com/news/national-world/cnn-world/2026/09/11/ukraine-is-fighting-russia-anywhere-it-can-even-in-the-deserts-of-africa' };
SRC.le360Libya = { s: 'Le360, 13.09.2026', t: 'Le360, 13.09.2026: Liibüa (Tripoli) kaitseministeerium eitab kokkulepet Misrata baasi kohta', u: 'https://fr.le360.ma/monde/moscou-soutient-que-lukraine-utilise-la-base-de-misrata-en-libye-contre-la-flotte-russe_FYOVFBFXOVHFZCOTWK4FXN66FM/' };
SRC.ifxBenghazi = { s: 'Interfax-Ukraine, 23.11.2026', t: 'Interfax-Ukraine, 23.11.2026: Zelenskõi ja SBU korveti ja kaubalaeva tabamisest Liibüa ranniku lähedal', u: 'https://en.interfax.com.ua/news/general/1240671.html' };
SRC.apBenghazi = { s: 'AP, 22.11.2026', t: 'AP, 22.11.2026: Suspected Ukrainian sea drones hit Russian warship at Benghazi naval base, Libyan officials say', u: 'https://ny1.com/nyc/all-boroughs/ap-top-news/2026/11/22/suspected-ukrainian-sea-drones-hit-russian-warship-at-benghazi-naval-base-libyan-officials-say' };
SRC.ifxMfaMali = { s: 'Interfax-Ukraine, 2.11.2026', t: 'Interfax-Ukraine, 2.11.2026: Ukraina välisministeerium lükkab tagasi süüdistused Malis ja Nigeris', u: 'https://en.interfax.com.ua/news/diplomats/1229931.html' };
SRC.kiSparta = { s: 'Kyiv Independent, 24.11.2026', t: 'Kyiv Independent, 24.11.2026: Zelensky confirms Ukrainian attack on Russian ship in Gulf of Finland', u: 'https://kyivindependent.com/zelensky-confirms-ukrainian-attack-on-russian-ship-in-gulf-of-finland/' };
SRC.milIrisSlm = { s: 'Kaitsevägi, 22.06.2026', t: 'Kaitsevägi, 22.06.2026: Medium-range air defence missile systems IRIS-T SLM arrive in the Estonian Air Force', u: 'https://mil.ee/en/news/medium-range-air-defence-missile-systems-iris-t-slm-arrive-in-the-estonian-air-force/' };
SRC.kmIris = { s: 'Kaitseministeerium, 10.02.2026', t: 'Kaitseministeerium, 10.02.2026: Estonia’s defence capabilities will be strengthened this year with a medium-range air defence system', u: 'https://kaitseministeerium.ee/en/news/estonias-defence-capabilities-will-be-strengthened-year-medium-range-air-defence-system' };
SRC.kmMistral = { s: 'Kaitseministeerium, 20.06.2023', t: 'Kaitseministeerium, 20.06.2023: Estonia Signs Five-Way Cooperation Agreement for the Acquisition of Air Defence Missiles', u: 'https://kaitseministeerium.ee/en/news/estonia-signs-five-way-cooperation-agreement-acquisition-air-defence-missiles' };
SRC.mbdaMistral = { s: 'MBDA: Mistral 3', t: 'MBDA: Mistral 3 datasheet (2023, PDF)', u: 'https://www.mbda-systems.com/sites/mbda/files/2024-07/2023%20Mistral%203%20datasheet.pdf' };
SRC.mesko = { s: 'MESKO: Piorun', t: 'MESKO: PIORUN MANPADS (tootja tooteleht)', u: 'https://mesko.com.pl/en/product/piorun-manpads' };
SRC.kmPiorun = { s: 'Kaitseministeerium, 07.09.2022', t: 'Kaitseministeerium, 07.09.2022: Estonia and Poland to jointly procure short range air defence systems', u: 'https://kaitseministeerium.ee/en/news/estonia-and-poland-jointly-procure-short-range-air-defence-systems' };
SRC.milRutja26 = { s: 'Kaitsevägi, 03.2026', t: 'Kaitsevägi, 03.2026: The Estonian Defence Forces practiced repelling unmanned aerial vehicles in Rutja together with Allied forces', u: 'https://mil.ee/en/news/the-estonian-defence-forces-practiced-repelling-unmanned-aerial-vehicles-in-rutja-together-with-allied-forces/' };
SRC.milRutja25 = { s: 'Kaitsevägi, 03.2025', t: 'Kaitsevägi, 03.2025: The Royal Netherlands Air Force F-35 Fighter Jets Practice Drone Defense on the Coast of Rutja', u: 'https://mil.ee/en/news/the-royal-netherlands-air-force-f-35-fighter-jets-practice-drone-defense-on-the-coast-of-rutja/' };
SRC.ppaErr = { s: 'ERR, 16.07.2026', t: 'ERR, 16.07.2026: PPA sai kagupiiril valmis esimesed droonitõrje võimega lõigud', u: 'https://www.err.ee/1610078920/ppa-sai-kagupiiril-valmis-esimesed-droonitorje-voimega-loigud' };
SRC.asfAim9 = { s: 'Air & Space Forces Magazine: AIM-9', t: 'Air & Space Forces Magazine: AIM-9 Sidewinder (relvade andmeleht)', u: 'https://www.airandspaceforces.com/weapons-platforms/aim-9/' };
SRC.asfAim120 = { s: 'Air & Space Forces Magazine: AIM-120', t: 'Air & Space Forces Magazine: AIM-120 Advanced Medium-Range Air-to-Air Missile (AMRAAM)', u: 'https://www.airandspaceforces.com/weapons/aim-120/' };
SRC.bt18 = { s: 'Bundestag, 15.08.2017', t: 'Saksa valitsuse vastus Bundestagile, trükis 18/13321, 15.08.2017 (saksa keeles, PDF)', u: 'https://dserver.bundestag.de/btd/18/133/1813321.pdf' };
SRC.avi0519 = { s: 'The Aviationist, 19.05.2026', t: 'The Aviationist, 19.05.2026: Romanian F-16s Shoot Down Rogue Drone in Estonian Airspace', u: 'https://theaviationist.com/2026/05/19/romanian-f-16s-shoot-down-rogue-drone-in-estonian-airspace/' };
SRC.sipriDb = { s: 'SIPRI, 04.2026', t: 'SIPRI Military Expenditure Database, 1949–2025, versioon 1.2 (27.04.2026, Excel)', u: 'https://www.sipri.org/sites/default/files/SIPRI-Milex-data-1949-2025_v1.2.xlsx' };
SRC.sipriFact = { s: 'SIPRI, 04.2026', t: 'SIPRI Fact Sheet, 04.2026: Trends in World Military Expenditure, 2025 (PDF)', u: 'https://www.sipri.org/sites/default/files/2026-04/2604_milex_2025.pdf' };
SRC.sipriRu26 = { s: 'SIPRI, 03.2026', t: 'SIPRI Insights on Peace and Security 2026/01: Russia’s military budget for 2026 (PDF)', u: 'https://www.sipri.org/sites/default/files/2026-03/2026_01_russias_military_budget_for_2026.pdf' };
SRC.lvMod26 = { s: 'Läti kaitseministeerium, 12.2025', t: 'Läti kaitseministeerium, 12.2025: Saeima Adopts the Defence Budget for 2026 in Final Reading', u: 'https://www.mod.gov.lv/en/news/saeima-adopts-defence-budget-2026-final-reading' };
SRC.lrt26 = { s: 'LRT, 11.12.2025', t: 'LRT, 11.12.2025: Lithuanian Seimas approves 2026 budget with record military spending', u: 'https://www.lrt.lt/en/news-in-english/19/2772232/lithuanian-seimas-approves-2026-budget-with-record-military-spending' };
SRC.plBudget26 = { s: 'Poola peaministri kantselei, 28.08.2025', t: 'Poola peaministri kantselei, 28.08.2025: Bezpieczeństwo, wsparcie rodzin i ambitne inwestycje – rząd przyjął budżet 2026 (poola keeles)', u: 'https://www.gov.pl/web/premier/bezpieczenstwo-wsparcie-rodzin-i-ambitne-inwestycje--rzad-przyjal-budzet-2026' };
SRC.modUa26 = { s: 'Ukraina kaitseministeerium, 10.06.2026', t: 'Ukraina kaitseministeerium, 10.06.2026: Defense and security expenditures increased by UAH 1.56 trillion', u: 'https://mod.gov.ua/en/news/defense-and-security-expenditures-increased-by-uah-1-56-trillion' };
// incidents abroad added by this model: missiles, ships, German airports, and the Latvian resignations
SRC.kiPrz = { s: 'Kyiv Independent, 28.09.2023', t: 'Kyiv Independent, 28.09.2023: Polish government confirms Ukrainian air defense missile fell on Polish soil last year', u: 'https://kyivindependent.com/polish-government-confirms-ukrainian-air-defense-missile-fell-on-polish-soil-last-year/' };
SRC.mt2022md = { s: 'The Moscow Times, 01.11.2022', t: 'The Moscow Times, 01.11.2022: Moldova Expels Russian Diplomat Over Ukraine Missile Debris', u: 'https://www.themoscowtimes.com/2022/11/01/moldova-expels-russian-diplomat-over-ukraine-missile-debris-a79255' };
SRC.pbs1229 = { s: 'PBS NewsHour (AP), 29.12.2023', t: 'PBS NewsHour (AP), 29.12.2023: Poland says ‘everything indicates’ Russian missile briefly crossed country’s airspace', u: 'https://www.pbs.org/newshour/world/poland-says-everything-indicates-russian-missile-briefly-crossed-countrys-airspace' };
SRC.pbs0324 = { s: 'PBS NewsHour (AP), 24.03.2024', t: 'PBS NewsHour (AP), 24.03.2024: Poland says Russian missile entered its airspace during latest major attack on Ukraine', u: 'https://www.pbs.org/newshour/world/poland-says-russian-missile-entered-its-airspace-during-latest-major-attack-on-ukraine' };
SRC.aj0731 = { s: 'Al Jazeera, 31.07.2026', t: 'Al Jazeera, 31.07.2026: Poland protests to Russian ambassador over missile incursion', u: 'https://www.aljazeera.com/news/2026/7/31/poland-protests-to-russian-ambassador-over-missile-incursion' };
SRC.star1120 = { s: 'The Star (Reuters), 20.11.2026', t: 'The Star (Reuters), 20.11.2026: Poland condemns Russian ‘provocation’ after three airspace violations', u: 'https://www.thestar.com.my/news/world/2026/11/20/polish-army-investigates-report-of-unknown-objects-near-ukraine-border' };
SRC.mexGas = { s: 'The Maritime Executive, 23.07.2026', t: 'The Maritime Executive, 23.07.2026: Seafarer From Stricken LPG Carrier Gas Lisbon Dies of His Wounds', u: 'https://maritime-executive.com/article/sailor-aboard-lpg-carrier-gas-lisbon-dies-of-his-wounds' };
SRC.aj1015 = { s: 'Al Jazeera, 15.10.2026', t: 'Al Jazeera, 15.10.2026: Seven missing after two tankers catch fire off Romania’s Black Sea coast', u: 'https://www.aljazeera.com/news/2026/10/15/ship-catches-fire-in-romanias-waters-amid-rising-attacks-in-the-black-sea' };
SRC.aj1023 = { s: 'Al Jazeera, 23.10.2026', t: 'Al Jazeera, 23.10.2026: Romania blames Russia after drone sinks ship in the Black Sea', u: 'https://www.aljazeera.com/news/2026/10/23/romania-blames-russia-after-drone-sinks-ship-in-the-black-sea' };
SRC.gcap1114 = { s: 'gCaptain, 15.11.2026', t: 'gCaptain, 15.11.2026: Three Ships Struck By Drones In Black Sea Near Romanian Shipping Canal', u: 'https://gcaptain.com/three-ships-struck-by-drones-in-black-sea-near-romanian-shipping-canal/' };
SRC.aj1006 = { s: 'Al Jazeera, 06.10.2026', t: 'Al Jazeera, 06.10.2026: Bulgaria searches for missing crew after drones hit two ships in Black Sea', u: 'https://www.aljazeera.com/news/2026/10/6/bulgaria-says-two-commercial-vessels-were-hit-in-drone-attack-in-its-waters' };
SRC.aj1013 = { s: 'Al Jazeera, 13.10.2026', t: 'Al Jazeera, 13.10.2026: Drone attack sinks ship off Bulgaria’s Black Sea coast, PM says', u: 'https://www.aljazeera.com/news/2026/10/13/drone-attack-sinks-ship-off-bulgarias-black-sea-coast-pm-says' };
SRC.munichAp = { s: 'Müncheni lennujaam, 03.10.2025', t: 'Müncheni lennujaam, föderaalpolitsei ja Ülem-Baieri politsei ühisteade, 03.10.2025: Drone sightings at Munich Airport', u: 'http://www.munich-airport.com/press-drone-sighting-at-munich-airport-35709068' };
SRC.zdfLeipzig = { s: 'ZDFheute, 05.08.2026', t: 'ZDFheute, 05.08.2026: Leipziger Flughafen: Drohne hatte laut LKA „Sprengvorrichtung“ (saksa keeles)', u: 'https://www.zdfheute.de/panorama/leipzig-flughafen-drohne-zwischenfall-100.html' };
SRC.pbsLeipzig = { s: 'PBS NewsHour (AP), 01.09.2026', t: 'PBS NewsHour (AP), 01.09.2026: Germany blames Russia for attempted drone attack at Leipzig airport', u: 'https://pbs.org/newshour/world/germany-blames-russia-for-attempted-drone-attack-at-leipzig-airport' };
SRC.bnnSpruds = { s: 'BNN (LETA), 10.05.2026', t: 'BNN (LETA), 10.05.2026: Latvian Defence Minister Sprūds resigns from office', u: 'https://bnn-news.com/latvian-defence-minister-spruds-resigns-from-office-280039' };
SRC.aj0528 = { s: 'Al Jazeera, 28.05.2026', t: 'Al Jazeera, 28.05.2026: Latvia parliament approves new gov’t after drone dispute toppled coalition', u: 'https://www.aljazeera.com/news/2026/5/28/latvia-parliament-approves-new-govt-after-drone-dispute-toppled-coalition' };
SRC.mk0528 = { s: 'Läti valitsus, 29.05.2026', t: 'Läti valitsus, 29.05.2026: Government led by Andris Kulbergs assumes office', u: 'https://www.mk.gov.lv/en/article/government-led-andris-kulbergs-assumes-office' };
// the map «Ukraina» and the cost of the war
SRC.viina = { s: 'VIINA, 04.12.2026', t: 'Zhukov, Yuri ja Natalie Ayers (2023): VIINA 2.0: Violent Incident Information from News Articles on the 2022 Russian Invasion of Ukraine. Georgetowni ülikool (andmed 4.12.2026, ODbL)', u: 'https://github.com/zhukovyuri/VIINA' };
SRC.rmDec26 = { s: 'Russia Matters, 02.12.2026', t: 'Russia Matters, 02.12.2026: Russia-Ukraine War Report Card', u: 'https://www.russiamatters.org/news/russia-ukraine-war-report-card/russia-ukraine-war-report-card-dec-2-2026' };
SRC.hrmmuEnergy = { s: 'ÜRO Ukrainas, 29.06.2026', t: 'ÜRO inimõiguste seiremissioon Ukrainas, 29.06.2026: rünnakud energiataristule detsember 2025 – mai 2026 (PDF)', u: 'https://ukraine.un.org/sites/default/files/2026-06/2026-06-29%20PR44.pdf' };
SRC.ansZnpp = { s: 'ANS Nuclear Newswire, 09.09.2026', t: 'ANS Nuclear Newswire, 09.09.2026: Zaporizhzhia restores off-site power following IAEA-brokered local ceasefire', u: 'https://www.ans.org/news/2026-09-09/article-8377/zaporizhzhia-restores-offsite-power-following-iaeabrokered-local-ceasefire/' };
SRC.csisYelabuga = { s: 'CSIS, 09.03.2026', t: 'CSIS Beyond Parallel, 09.03.2026: A Closer Look at the Yelabuga UAV Factory', u: 'https://beyondparallel.csis.org/a-closer-look-at-the-yelabuga-uav-factory/' };
SRC.kiEngels = { s: 'Kyiv Independent, 16.07.2026', t: 'Kyiv Independent, 16.07.2026: Russia’s Engels air base reportedly struck in Ukrainian drone attack', u: 'https://kyivindependent.com/russias-engels-air-base-reportedly-struck-in-ukrainian-drone-attack/' };
SRC.kiSpider = { s: 'Kyiv Independent, 06.2025', t: 'Kyiv Independent, 06.2025: Operation Spiderweb — everything we know about Ukraine’s attack on Russia’s heavy bombers', u: 'https://kyivindependent.com/operation-spiderweb-everything-we-know-about-ukraines-audacious-attack-on-russias-heavy-bombers' };
SRC.meduzaSpider = { s: 'Meduza, 03.06.2025', t: 'Meduza, 03.06.2025: The impact of Spiderweb', u: 'https://meduza.io/en/feature/2025/06/03/the-impact-of-spiderweb' };
SRC.zonaLosses = { s: 'Mediazona, 23.11.2026', t: 'Mediazona, 23.11.2026: Russian losses in the war with Ukraine (Mediazona ja BBC venekeelne teenistus)', u: 'https://en.zona.media/article/2026/11/23/casualties_eng-trl' };
SRC.zel55 = { s: 'Kyiv Independent, 02.2026', t: 'Kyiv Independent, 02.2026: At least 55,000 Ukrainian soldiers killed in Russia’s war, with many more missing, Zelensky tells French media', u: 'https://kyivindependent.com/at-least-55-000-ukrainian-soldiers-killed-in-russias-war-with-many-more-missing-zelensky-tells-french-media' };
SRC.csisGrinding = { s: 'CSIS, 27.01.2026', t: 'CSIS, 27.01.2026: Russia’s Grinding War in Ukraine', u: 'https://www.csis.org/analysis/russias-grinding-war-ukraine' };
SRC.wbRdna5 = { s: 'Maailmapank, 23.02.2026', t: 'Maailmapank, 23.02.2026: Updated Ukraine Recovery and Reconstruction Needs Assessment Released (RDNA5)', u: 'https://www.worldbank.org/en/news/press-release/2026/02/23/updated-ukraine-recovery-and-reconstruction-needs-assessment-released' };
SRC.wbGdp = { s: 'Maailmapank, 30.11.2023', t: 'Maailmapank, 30.11.2023: The World Bank and Ukraine: Laying the Groundwork for Reconstruction in the Midst of War', u: 'https://www.worldbank.org/en/results/2023/11/30/the-world-bank-and-ukraine-laying-the-groundwork-for-reconstruction-in-the-midst-of-war' };
SRC.fortuneGulf = { s: 'Fortune (AP), 28.03.2026', t: 'Fortune (AP), 28.03.2026: Ukraine looks to leverage its help to Gulf states fighting Iran drones in exchange for interceptors', u: 'https://fortune.com/2026/03/28/ukraine-zelenskyy-arab-gulf-iranian-drones-interceptors-russian-missiles/' };
// Ireland, December 2025; NATO's spending goal
SRC.journalIE = { s: 'The Journal, 04.12.2025', t: 'The Journal, 04.12.2025: Four unidentified military-style drones breached no-fly zone to target Zelenskyy’s arrival in Dublin', u: 'https://www.thejournal.ie/article.php?id=6893104' };
SRC.it1210 = { s: 'The Irish Times, 10.12.2025', t: 'The Irish Times, 10.12.2025: Taoiseach on the drones near Dublin during Zelenskiy’s visit', u: 'https://www.irishtimes.com/ireland/2025/12/10/volodymyr-zelenskiy-dublin-bay-drones-russia-micheal-martin' };
SRC.rnzIE = { s: 'RNZ (Reuters), 12.2025', t: 'RNZ (Reuters), 12.2025: Drones did not threaten Ukrainian president’s aircraft, Irish PM says', u: 'https://www.rnz.co.nz/news/world/581479/drones-did-not-threaten-ukrainian-president-s-aircraft-irish-pm-says' };
SRC.it0330 = { s: 'The Irish Times, 30.03.2026', t: 'The Irish Times, 30.03.2026: Investigation fails to determine origin of drones around Zelenskiy’s Dublin flight', u: 'https://www.irishtimes.com/crime-law/2026/03/30/investigation-fails-to-determine-origin-of-drones-around-zelenskiys-dublin-flight/' };
SRC.natoHague = { s: 'NATO, 25.06.2025', t: 'NATO: The Hague Summit Declaration, 25.06.2025', u: 'https://www.nato.int/en/about-us/official-texts-and-resources/official-texts/2025/06/25/the-hague-summit-declaration' };
SRC.nato26 = { s: 'NATO, 07.2026', t: 'NATO: Defence Investment of NATO Countries (2014–2026), andmed 3.07.2026 seisuga (PDF)', u: 'https://www.nato.int/content/dam/nato/webready/documents/finance/def-exp-2026-en.pdf' };
// Ukraine (src/content/ukraine.js)
SRC.pbs1012 = { s: 'PBS NewsHour (AP), 12.10.2022', t: 'PBS NewsHour (AP), 12.10.2022: United Nations demands Russia reverse ‘illegal’ annexations of Ukraine regions', u: 'https://www.pbs.org/newshour/world/united-nations-demands-russia-reverse-illegal-annexations-of-ukraine-regions' };
SRC.unRes = { s: 'ÜRO Peaassamblee, 02.03.2022', t: 'ÜRO Peaassamblee resolutsioon ES-11/1, 02.03.2022: Aggression against Ukraine', u: 'https://documents.un.org/doc/undoc/gen/n22/293/36/pdf/n2229336.pdf' };
SRC.unVote = { s: 'UN News, 02.03.2022', t: 'UN News, 02.03.2022: General Assembly resolution demands end to Russian offensive in Ukraine', u: 'https://news.un.org/en/story/2022/03/1113152' };
SRC.isis2024 = { s: 'Institute for Science and International Security, 09.2024', t: 'Institute for Science and International Security, 26.09.2024: Update: Alabuga’s Production Rate of Shahed 136 Drones', u: 'https://isis-online.org/isis-reports/update-alabugas-production-rate-of-shahed-136-drones' };
SRC.isis2025 = { s: 'Institute for Science and International Security, 03.2025', t: 'Institute for Science and International Security, 05.03.2025: Updated Analysis of Russian Shahed 136 Deployment Against Ukraine', u: 'https://isis-online.org/isis-reports/detail/updated-analysis-of-russian-shahed-136-deployment-against-ukraine' };
SRC.isisSep26 = { s: 'Institute for Science and International Security, 10.2026', t: 'Institute for Science and International Security, 13.10.2026: September 2026 Updated Analysis of Russian Shahed-type UAV Deployment Against Ukraine (PDF)', u: 'https://isis-online.org/uploads/isis-reports/documents/September_2026-Updated-Analysis-of-Russian-Shahed-type-UAVs-Deployment-Against-Ukraine.pdf' };
SRC.isisOct26 = { s: 'Institute for Science and International Security, 11.2026', t: 'Institute for Science and International Security, 10.11.2026: Monthly Analysis of Russian Shahed 136 Deployment Against Ukraine – Updated', u: 'https://isis-online.org/isis-reports/monthly-analysis-of-russian-shahed-136-deployment-against-ukraine-updated' };
SRC.afpSep25 = { s: 'The Moscow Times (AFP), 01.10.2025', t: 'The Moscow Times, 01.10.2025: Russia intensified drone, missile strikes on Ukraine in September – AFP analysis', u: 'https://www.themoscowtimes.com/2025/10/01/russia-intensified-drone-missile-strikes-on-ukraine-in-september-afp-analysis-a90680' };
SRC.afpApr26 = { s: 'The Moscow Times (AFP), 01.05.2026', t: 'The Moscow Times, 01.05.2026: Russia fired record number of drones at Ukraine in April – AFP analysis', u: 'https://www.themoscowtimes.com/2026/05/01/russia-fired-record-number-of-drones-at-ukraine-in-april-afp-analysis-a92664' };
SRC.up0709 = { s: 'Ukrajinska Pravda, 09.07.2025', t: 'Ukrajinska Pravda, 09.07.2025: Biggest attack since full-scale invasion began: Russia launches over 740 drones and missiles on Ukraine', u: 'https://www.pravda.com.ua/eng/news/2025/07/09/7520862/' };
SRC.up0907 = { s: 'Ukrajinska Pravda, 07.09.2025', t: 'Ukrajinska Pravda, 07.09.2025: New drone record: Russia launches over 800 UAVs and 13 missiles on Ukraine, 751 targets downed', u: 'https://www.pravda.com.ua/eng/news/2025/09/07/7529693/' };
SRC.mil948 = { s: 'Militarnyi, 24.03.2026', t: 'Militarnyi, 24.03.2026: Russia Launched Record 948 Drones at Ukraine in a Single Day, 906 Shot Down', u: 'https://militarnyi.com/en/news/russia-record-948-drones-ukraine-single-day/' };
SRC.modMar26 = { s: 'Ukraina kaitseministeerium, 03.04.2026', t: 'Ukraina kaitseministeerium, 03.04.2026: Ukraine’s air defense intercepted over 90% of drones in March', u: 'https://mod.gov.ua/en/news/ukraine-s-air-defense-intercepted-over-90-of-drones-in-march' };
SRC.u24Oct26 = { s: 'UNITED24 Media, 02.11.2026', t: 'UNITED24 Media, 02.11.2026: Ukraine Neutralizes Nearly 5,000 Russian Shahed Drones in October, General Staff Says', u: 'https://united24media.com/war-in-ukraine/ukraine-neutralizes-nearly-5000-russian-shahed-drones-in-october-general-staff-says-24013' };
SRC.upIhnat = { s: 'Ukrajinska Pravda, 02.11.2026', t: 'Ukrajinska Pravda, 02.11.2026: Russia launched over 4,000 jet-powered drones against Ukraine in October', u: 'https://www.pravda.com.ua/eng/news/2026/11/02/8060826/' };
SRC.hrmmu2025 = { s: 'ÜRO Ukrainas, 12.01.2026', t: 'ÜRO Ukrainas (inimõiguste seiremissioon HRMMU), 12.01.2026: 2025 deadliest year for civilians in Ukraine since 2022', u: 'https://ukraine.un.org/en/308241-2025-deadliest-year-civilians-ukraine-2022-un-human-rights-monitors-find' };
SRC.hrmmuJan26 = { s: 'ÜRO Ukrainas, 13.02.2026', t: 'ÜRO Ukrainas (HRMMU), 13.02.2026: Energy attacks amid unusually harsh winter are exposing Ukraine’s civilians to extreme hardship', u: 'https://ukraine.un.org/en/310140-energy-attacks-amid-unusually-harsh-winter-are-exposing-ukraine%E2%80%99s-civilians-extreme-hardship' };
SRC.hrmmuOct26 = { s: 'HRMMU, 11.2026', t: 'ÜRO inimõiguste seiremissioon Ukrainas: Protection of civilians in Ukraine, October 2026 (PDF)', u: 'https://ukraine.ohchr.org/sites/default/files/2026-11/Ukraine%20-%20protection%20of%20civilians%20in%20armed%20conflict%20%28October%29_ENG.pdf' };
SRC.zel0628 = { s: 'Ukrajinska Pravda, 28.06.2026', t: 'Ukrajinska Pravda, 28.06.2026: Zelenskyy: “Long-range sanctions” hit two more Russian oil refineries', u: 'https://www.pravda.com.ua/eng/news/2026/06/28/8041449/' };
SRC.kp59997 = { s: 'Kyiv Post, 12.09.2025', t: 'Kyiv Post, 12.09.2025: SBU Drones Torch Primorsk, Russia’s Biggest Oil Hub', u: 'https://www.kyivpost.com/post/59997' };
SRC.up0325 = { s: 'Ukrajinska Pravda, 25.03.2026', t: 'Ukrajinska Pravda, 25.03.2026: Drone attack on Leningrad Oblast in Russia sparks fire at major Baltic port', u: 'https://www.pravda.com.ua/eng/news/2026/03/25/8027045/' };
SRC.mt0901 = { s: 'The Moscow Times, 01.09.2026', t: 'The Moscow Times, 01.09.2026: Ukrainian drone attack sparks fire at Ust-Luga port', u: 'https://www.themoscowtimes.com/2026/09/01/ukrainian-drone-attack-sparks-fire-at-ust-luga-port-a93612' };
SRC.mex1110 = { s: 'The Maritime Executive, 10.11.2026', t: 'The Maritime Executive, 10.11.2026: Video: Ukrainian Strike Causes Major Fire at Russian Oil Port of Ust-Luga', u: 'https://maritime-executive.com/article/video-ukrainian-strike-causes-major-fire-at-russian-oil-port-of-ust-luga' };
SRC.mod1227 = { s: 'Ukraina kaitseministeerium, 27.12.2025', t: 'Ukraina kaitseministeerium, 27.12.2025: $45 billion from partners, over 3 million strike drones, more Ukrainian weapons: key Ministry of Defence highlights', u: 'https://mod.gov.ua/en/news/45-billion-from-partners-over-3-million-strike-drones-more-ukrainian-weapons-key-ministry-of-defence-highlights' };
SRC.brave1 = { s: 'Ukraina kaitseministeerium, 06.11.2026', t: 'Ukraina kaitseministeerium, 06.11.2026: Brave1 Ukraine defense tech cluster and how it works', u: 'https://mod.gov.ua/en/explainers/brave1-ukraine-defense-tech-cluster' };
SRC.up0223 = { s: 'Ukrajinska Pravda, 23.02.2026', t: 'Ukrajinska Pravda, 23.02.2026: Interceptor drones down one in three Russian drones – Ukraine’s Air Force', u: 'https://www.pravda.com.ua/eng/news/2026/02/23/8022299/' };
// warnings in the neighbouring countries (src/content/neighbours.js)
SRC.lvAlert = { s: 'LV portāls, 22.05.2026', t: 'LV portāls, 22.05.2026: Gaisa apdraudējuma gadījumos turpmāk izmantos divu līmeņu šūnu apraides paziņojumus (läti keeles)', u: 'https://lvportals.lv/dienaskartiba/390116-gaisa-apdraudejuma-gadijumos-turpmak-izmantos-divu-limenu-sunu-apraides-pazinojumus-2026' };
SRC.nbs0519 = { s: 'Läti relvajõud, 19.05.2026', t: 'Läti relvajõud, 19.05.2026: Press Conference Provides Information on the Situation in Latvian Airspace on May 19 up to 5:00 p.m.', u: 'https://www.mil.lv/lv/node/7082' };
SRC.bnnRezekne = { s: 'BNN, 08.05.2026', t: 'BNN, 08.05.2026: Latvian Prime Minister sharply criticizes Defence Minister', u: 'https://bnn-news.com/latvian-prime-minister-sharply-criticizes-defence-minister-2-billion-euros-budget-demands-greater-responsibility-280030' };
SRC.lrtLevels = { s: 'LRT, 10.11.2026', t: 'LRT, 10.11.2026: Oro pavojus atšaukiamas visoje Lietuvoje (leedu keeles)', u: 'https://www.lrt.lt/naujienos/lietuvoje/2/3007328/druskininku-lazdiju-r-marijampoles-apskrityse-raudonas-signalas-alytaus-geltonas' };
SRC.lrtSirens = { s: 'LRT, 19.10.2026', t: 'LRT, 19.10.2026: PAGD: dėl dronų pavojaus sekmadienį buvo pasirengta aktyvuoti sirenas (leedu keeles)', u: 'https://www.lrt.lt/naujienos/lietuvoje/2/3087102/pagd-del-dronu-pavojaus-sekmadieni-buvo-pasirengta-aktyvuoti-sirenas' };
SRC.lrt0915 = { s: 'LRT, 15.09.2026', t: 'LRT, 15.09.2026: Lietuvoje numuštas dronas – kas vyko praėjusią parą? (leedu keeles)', u: 'https://www.lrt.lt/naujienos/lietuvoje/2/3053257/lrt-trumpai-lietuvoje-numustas-dronas-kas-vyko-praejusia-para' };
SRC.lrt1018 = { s: 'LRT, 18.10.2026', t: 'LRT, 18.10.2026: „Tai nepriimtina“: kodėl įspėjimai nesiųsti daliai Lietuvos, kur galimai skrido dronas? (leedu keeles)', u: 'https://www.lrt.lt/naujienos/lietuvoje/2/3086038/tai-nepriimtina-kodel-ispejimai-nesiusti-daliai-lietuvos-kur-galimai-skrido-dronas' };
SRC.lrt0520 = { s: 'LRT, 20.05.2026', t: 'LRT, 20.05.2026: Dėl įtariamo drono paskelbtas pavojus dviem valandoms sutrikdė Pietryčių Lietuvos gyvenimą (leedu keeles)', u: 'https://www.lrt.lt/naujienos/lietuvoje/2/2934181/del-itariamo-drono-paskelbtas-pavojus-dviem-valandoms-sutrikde-pietryciu-lietuvos-gyvenima' };
SRC.helDrone = { s: 'Helsingi linn, 15.05.2026', t: 'Helsingi linn, 15.05.2026: Yöllä annettu droonihälytys purettu (soome keeles)', u: 'https://www.hel.fi/fi/uutiset/yolla-annettu-droonihalytys-purettu-kaupungin-kaikki-palvelut-toimivat-normaalisti' };
SRC.yle0515 = { s: 'Yle, 15.05.2026', t: 'Yle, 15.05.2026: Drooniuhan vaaratiedottaminen ei toiminut kunnolla (soome keeles)', u: 'https://yle.fi/a/74-20226095' };
SRC.fiAlert = { s: 'Mobiili.fi, 09.11.2026', t: 'Mobiili.fi, 09.11.2026: 24. marraskuuta puhelimesi pitäisi pirahtaa – näin Fi-Alert-vaaratiedotejärjestelmä tulee käyttöön (soome keeles)', u: 'https://mobiili.fi/2026/11/09/24-marraskuuta-puhelimesi-pitaisi-pirahtaa-nain-fi-alert-vaaratiedotejarjestelma-tulee-kayttoon/' };
SRC.plRcb = { s: 'Poola siseministeerium, 2025', t: 'Poola siseministeerium (Kujawsko-Pomorski vojevoodkonna kaudu): MSWiA informuje: alerty i syreny na straży Twojego bezpieczeństwa (poola keeles)', u: 'https://www.gov.pl/web/uw-kujawsko-pomorski/mswia-informuje-alerty-i-syreny-na-strazy-twojego-bezpieczenstwa' };
SRC.plPowiat = { s: 'Spider’s Web, 10.08.2026', t: 'Spider’s Web, 10.08.2026: Alerty RCB nie działają. Traktujemy je jak spam i chcemy zmian (poola keeles)', u: 'https://spidersweb.pl/2026/08/alert-rcb-niezadowolenie.html' };
SRC.plTexts = { s: 'Spider’s Web, 18.09.2026', t: 'Spider’s Web, 18.09.2026: Trzy razy „UWAGA!” oznacza najgorsze. RCB zmienia treść SMS-ów o rosyjskich atakach (poola keeles)', u: 'https://spidersweb.pl/2026/09/alert-rcb-trzy-nowe-wersje.html' };
SRC.rmf1016 = { s: 'RMF24, 16.10.2026', t: 'RMF24, 16.10.2026: Alert RCB dla Lubelszczyzny. Operuje polskie lotnictwo (poola keeles)', u: 'https://www.rmf24.pl/regiony/lublin/news-alert-rcb-dla-lubelszczyzny-operuje-polskie-lotnictwo,nIdn,1022216' };
SRC.kprm0730 = { s: 'Poola peaministri kantselei, 30.07.2026', t: 'Poola peaministri kantselei, 30.07.2026: Wojsko w każdej chwili było gotowe do zestrzelenia pocisku (poola keeles)', u: 'https://www.gov.pl/web/premier/wojsko-w-kazdej-chwili-bylo-gotowe-do-zestrzelenia-pocisku' };
SRC.plCb = { s: 'Telepolis, 14.10.2026', t: 'Telepolis, 14.10.2026: Telefony zawyją u Polaków. Cell Broadcast staje się faktem (poola keeles)', u: 'https://www.telepolis.pl/tech/sprzet/cell-broadcast-list-intencyjny' };
// Targets near the Gulf of Finland
SRC.errKiviselg = { s: 'ERR, 27.03.2026', t: 'ERR, 27.03.2026: Kiviselg: Venemaa tegi sel nädalal Ukrainale kogu sõja suurima õhurünnaku', u: 'https://www.err.ee/1609979796/kiviselg-venemaa-tegi-sel-nadalal-ukrainale-kogu-soja-suurima-ohurunnaku' };
SRC.valitsus2503 = { s: 'Vabariigi Valitsus, 25.03.2026', t: 'Vabariigi Valitsus, 25.03.2026: The government was briefed on drone incidents in Estonia linked to the counter-offensive of Ukraine', u: 'https://www.valitsus.ee/en/news/government-was-briefed-drone-incidents-estonia-linked-counter-offensive-ukraine' };
SRC.errNews2503 = { s: 'ERR News, 25.03.2026', t: "ERR News, 25.03.2026: Estonia's northeastern airspace closed after 'several' drones cross border", u: 'https://news.err.ee/1609977216/estonia-s-northeastern-airspace-closed-after-several-drones-crossed-border' };
SRC.errKoridorid = { s: 'ERR News, 06.04.2026', t: "ERR News, 06.04.2026: Estonia 'recommends' Ukraine uses different drone attack corridors after airspace breaches", u: 'https://news.err.ee/1609987497/estonia-recommends-ukraine-uses-different-drone-attack-corridors-after-' };
SRC.errNews1111 = { s: 'ERR News, 11.11.2026', t: 'ERR News, 11.11.2026: EDF issues potential air threat alerts across southern, eastern Estonia', u: 'https://news.err.ee/1610192126/edf-issues-potential-air-threat-alerts-across-southern-eastern-estonia' };
SRC.errKalmus = { s: 'ERR News, 13.11.2026', t: 'ERR News, 13.11.2026: Officer: Russian warship hit multiple times in Baltic, with casualties', u: 'https://news.err.ee/1610195272/officer-russian-warship-hit-multiple-times-in-baltic-with-casualties' };
SRC.errSparta = { s: 'ERR News, 21.11.2026', t: 'ERR News, 21.11.2026: Russian cargo ship on fire in Gulf of Finland after reported drone strike', u: 'https://news.err.ee/1610202715/russian-cargo-ship-on-fire-in-gulf-of-finland-a' };
SRC.reutersPrimorsk = { s: 'Reuters, 02.04.2026', t: "Reuters (Yahoo Finance vahendusel), 02.04.2026: Exclusive: Russia's Primorsk oil terminal lost 40% of storage to drone attacks, satellite images show", u: 'https://finance.yahoo.com/news/exclusive-russias-primorsk-oil-terminal-134821196.html' };
SRC.hpKirishi = { s: 'Reuters, märts 2026', t: "Reuters (Hydrocarbon Processing vahendusel), märts 2026: Russia's vast Kirishi oil refinery halts operations after drone attacks", u: 'https://hydrocarbonprocessing.com/news/2026/03/russias-vast-kirishi-oil-refinery-halts-operations-after-drone-attacks/' };
SRC.mtKirishi = { s: 'The Moscow Times, 09.11.2026', t: 'The Moscow Times, 09.11.2026: Ukrainian Drone Attack Kills Woman, Sparks Fire at Leningrad Region Refinery', u: 'https://www.themoscowtimes.com/2026/11/09/ukrainian-drone-attack-kills-woman-sparks-fire-at-leningrad-region-refinery-a94204' };
SRC.mtVysotsk = { s: 'The Moscow Times, 04.07.2026', t: 'The Moscow Times, 04.07.2026: Leningrad Region Port, Oil Terminal Hit in Major Ukrainian Drone Attack', u: 'https://www.themoscowtimes.com/2026/07/04/leningrad-region-port-oil-terminal-hit-in-major-ukrainian-drone-attack-a93164' };
SRC.bairdUL = { s: 'Baird Maritime, 12.11.2026', t: "Baird Maritime, 12.11.2026: Drone attack injures three at Russia's Ust-Luga Port", u: 'https://www.bairdmaritime.com/security/incidents/acts-of-war/ust-luga-port-drone-attack' };
SRC.kiVyborg = { s: 'Kyiv Independent, 25.03.2026', t: 'Kyiv Independent, 25.03.2026: Russian military icebreaker damaged in unprecedented Baltic Sea drone strike, Ukraine claims', u: 'https://kyivindependent.com/russian-military-icebreaker-damaged-in-unprecedented-baltic-sea-drone-strike-ukraine-claims' };
SRC.upKron = { s: 'Ukrajinska Pravda, 03.06.2026', t: "Ukrajinska Pravda, 03.06.2026: Ukraine's Unmanned Systems Forces and Security Service hit Russian missile-carrying corvette in Kronstadt", u: 'https://www.pravda.com.ua/eng/news/2026/06/3/8037562/' };
SRC.milMorozov = { s: 'Militarnyi, 09.11.2026', t: 'Militarnyi, 09.11.2026: Drones Strike Morozov Plant in Leningrad Region, Which Supplies Components for Iskander Missile Engines', u: 'https://militarnyi.com/en/news/drones-strike-morozov-plant-in-leningrad-region-which-supplies-components-for-iskander-missile-engines/' };
// Finland and the Gulf of Finland
SRC.mtvKRP = { s: 'MTV Uutiset, 09.09.2026', t: 'MTV Uutiset, 09.09.2026: Keväällä Suomeen pudonneet droonit olivat Ukrainasta', u: 'https://www.mtvuutiset.fi/artikkeli/kevaalla-suomeen-pudonneet-droonit-olivat-ukrainasta-nama-seikat-tutkinnassa-selvisivat/9390092' };
SRC.yleHak0405 = { s: 'Yle, 04.05.2026', t: 'Yle, 04.05.2026: Puolustusministeri Häkkänen paheksuu Ukrainan droonien päätymistä Suomeen: ”Me emme salli tätä”', u: 'https://yle.fi/a/74-20224118' };
SRC.yleFDF0405 = { s: 'Yle News, 04.05.2026', t: 'Yle News, 04.05.2026: Finland did not attempt to intercept drones in its airspace, defence forces say', u: 'https://yle.fi/a/74-20224090' };
SRC.yleSupo = { s: 'Yle, 02.04.2026', t: 'Yle, 02.04.2026: Supo: Suomeen saattaa pudota lisää drooneja', u: 'https://yle.fi/a/74-20218714' };
SRC.errValtonen = { s: 'ERR, 31.03.2026', t: 'ERR, 31.03.2026: Valtonen: Soome ei hakka Ukrainalt nõudma rünnakute vähendamist', u: 'https://www.err.ee/1609982586/valtonen-soome-ei-hakka-ukrainalt-noudma-runnakute-vahendamist' };
SRC.yle1505 = { s: 'Yle News, 15.05.2026', t: 'Yle News, 15.05.2026: No stray drones in Finland, officials say', u: 'https://yle.fi/a/74-20226151' };
SRC.mtvStubb = { s: 'MTV Uutiset, 26.05.2026', t: 'MTV Uutiset, 26.05.2026: Presidentti Alexander Stubb vierailee tänään Rovaniemellä', u: 'https://www.mtvuutiset.fi/artikkeli/suora-lahetys-kello-17-40-miten-presidentti-stubb-kommentoi-drooniuhkaa-mtv-rovaniemella/9344292' };
SRC.yleGeoscan = { s: 'Yle News, 04.09.2026', t: 'Yle News, 04.09.2026: Border Guard: Surveying drone found along Finnish coast is Russian-made', u: 'https://yle.fi/a/74-20244534' };
SRC.yle1111 = { s: 'Yle News, 11.11.2026', t: 'Yle News, 11.11.2026: Military suspects drone entered airspace early on Wednesday', u: 'https://yle.fi/a/74-20256373' };
SRC.yle1211 = { s: 'Yle, 12.11.2026', t: 'Yle, 12.11.2026: Suomen puolustusvoimat vahvistaa Ylelle: Ukraina iski Suomenlahdella venäläiseen sotalaivaan', u: 'https://yle.fi/a/74-20256552' };
SRC.yleHak1311 = { s: 'Yle News, 13.11.2026', t: 'Yle News, 13.11.2026: "You can still cruise" — Häkkänen says Baltic Sea cruises remain safe', u: 'https://yle.fi/a/74-20256796' };
SRC.yleOrpo2111 = { s: 'Yle, 21.11.2026', t: 'Yle, 21.11.2026: Ukraina iski venäläiseen rahtialukseen Suomenlahdella', u: 'https://yle.fi/a/74-20258256' };
SRC.yleHak2111 = { s: 'Yle, 21.11.2026', t: 'Yle, 21.11.2026: Suomenlahdella tapahtuneet iskut ovat askel vaarallisempaan suuntaan, sanoo puolustusministeri Häkkänen', u: 'https://yle.fi/a/74-20258297' };
SRC.mtvHak2111 = { s: 'MTV Uutiset, 21.11.2026', t: 'MTV Uutiset, 21.11.2026: Puolustusministeri Häkkänen MTV:lle: Ukrainalta ei saatu ennakkotietoa Suomenlahden drooni-iskusta', u: 'https://www.mtvuutiset.fi/artikkeli/puolustusministeri-hakkanen-mtv-lle-ukrainalta-ei-saatu-ennakkotietoa-suomenlahden-drooni-iskusta/9424292' };
SRC.kiSparta = { s: 'Kyiv Independent, 24.11.2026', t: 'Kyiv Independent, 24.11.2026: Zelensky confirms Ukrainian attack on Russian ship in Gulf of Finland', u: 'https://kyivindependent.com/zelensky-confirms-ukrainian-attack-on-russian-ship-in-gulf-of-finland/' };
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

export const INCIDENTS = ${restyle(js(inc))};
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
// State sources first, and ERR of 02.12.2026 instead of the minister's post that it quotes (23.12.2026).
for (const [id, src] of Object.entries({ a16: ['mil2503', 'wBalt'], a18: ['errArold', 'err1202', 'pm3103'], a22: ['mil1905', 'err1905'], a25: ['kk569', 'tv3'], a36: ['lvMod1111', 'err1202', 'err1111', 'lrtNov11'], c01: ['err1202', 'upUL'], c02: ['err1202'] })) {
  const e = abroad.find((x) => x.id === id);
  if (!e) throw new Error('no incident ' + id);
  e.src = src;
}
// Incidents checked in the original languages (23.12.2026): sources, origin, date and place by the official findings.
for (const [id, set] of Object.entries({
  a19: { src: ['modLV', 'vpRezekne0805', 'nraRezekne1805', 'lsmPudans0705', 'mkSpruds1005', 'lvpSilina1405', 'lsmSilina1405'], origin: 'ua', p: [27.33, 56.51] },
  a23: { src: ['vpDridzis2305', 'lsmDridzis2305', 'lsmDridzis2405'], origin: 'unk', p: [27.28, 56.0] },
  a26: { src: ['lvMod0608', 'avi0608', 'lsmBerzgale0806', 'lsmBerzgale0906', 'jaunsBerzgale0906'], origin: 'unk', p: [27.52, 56.63] },
  a42: { src: ['milLV2711', 'nraLudza3011', 'lsmLudza3011'], origin: 'unk', p: [27.72, 56.55] },
  a04: { src: ['bnsGerbera2807', 'lrtGrunskiene0508', 'lrtNkvc1609'], origin: 'ru', p: [24.39, 55.02] },
  a03: { src: ['lvModShahed24', 'lsmShahed0909'], origin: 'ru', p: [27.08, 56.71] },
  a14: { src: ['lrtLavysas2303', 'laikasLavysas2403', 'lrtUrm2503'], origin: 'ua', p: [24.41, 54.17] },
  a15: { src: ['lsm', 'nbsKraslava2503', 'lsmKraslava2503'], origin: 'ua', p: [27.72, 56.14] },
  a29: { src: ['lvNaf0820', 'lsmRugaji1408'], origin: 'ua', p: [27.13, 57.0] },
  a08: { src: ['politiDK2506', 'ingKbh1003', 'tuOslo', 'nrkGardermoen'] },
  a20: { src: ['bianetSamsun', 'sozcuSamsun', 'vitrinSamsun'], origin: 'unk', p: [36.33, 41.267] },
  a10: { src: ['defNL2311', 'nosEindhoven2211', 'kst30806', 'obVolkel2601'], when: '21.–22.11.2025', date: '2025-11-21' },
  a12: { src: ['bianetMsb1812', 'yenisafakElmadag'], place: 'Ankarast ida pool', p: [33.4, 40.3] },
  a01: { src: ['novilistJarun', 'indexRumeenia', 'indexJarun', 'tportalJarun'], p: [15.95, 45.785] },
  a09: { src: ['vrtKBjammer', 'vrtKB0211', 'vrtPano1304'], when: '31.10.–02.11.2025', date: '2025-10-31' },
  a05: { src: ['wnpOsiny', 'prokOsiny2108'], p: [22.09, 51.867] }
})) {
  const e = abroad.find((x) => x.id === id);
  if (!e) throw new Error('no incident ' + id);
  Object.assign(e, set);
}
// Incidents checked in the original languages (23.12.2026): sources, origin, date and place by the official findings.
for (const [id, set] of Object.entries({
  a37: { src: ['mdMod1711', 'mdModNov20', 'mdModNov', 'euMD'], result: 'crash', place: 'Cheltuitori, Chișinău', p: [28.93, 47.07] },
  a34: { src: ['mdMod0310', 'mdModOkt', 'nmBanderol', 'nmMold0310'], place: 'Crocmaz, Ștefan Vodă rajoon', p: [29.98, 46.45] },
  b12: { src: ['bgGov1310', 'aj1013', 'bntStoyanov', 'bgGov1510', 'bntChelsea'], place: 'Must meri, Krapetsist ida pool', p: [28.96, 43.63] },
  b11: { src: ['bgGov0610', 'bntAlfa', 'bntSyria', 'bntPetrova'] },
  a28: { src: ['bgGov0808', 'bntKardam', 'bntKardam14'], p: [28.15, 43.785] },
  b02: { src: ['agerNasl', 'nmNasl'] },
  a02: { src: ['mapnPlauru23', 'mapnPlauru24', 'mapnPlauru26'], when: '09.2023–10.2026' },
  a32: { src: ['mdMod0809', 'nmMihaileni', 'mapnMihaileni', 'kiMD'], p: [27.62, 48.03] },
  a11: { src: ['rfePuiesti', 'hotnewsPuiesti', 'veridicaPuiesti'] },
  a24: { src: ['mapnGalati', 'mapnGalati163', 'mapnGalati29'] }
})) {
  const e = abroad.find((x) => x.id === id);
  if (!e) throw new Error('no incident ' + id);
  Object.assign(e, set);
}
abroad.find((x) => x.id === 'a17').place = 'Kouvola ja Luumäki';   // one drone at each (MTV Uutiset, 09.09.2026)
fs.writeFileSync(path.join(ROOT, 'src/content/abroad.js'),
`// Drone incidents in countries that are not at war, 2022–2026: a selection from public sources, not a complete list.
// Copied from reference/page.html (the list INC) by tools/extract-content.cjs.
// origin: ua (Ukrainian drone), ru (Russian drone), unk (unknown or unconfirmed), as named by the country's
// authorities or by the source. result: crash, shot (shot down), pass (flew through), seen (seen in the air),
// found (found on the ground), hit (a ship damaged), sunk (a ship sunk). kind: missile or ship; without kind, a drone.
// \`when\` is the date as written for the reader; \`date\` is the first day it covers, for sorting. Positions are approximate.

export const ABROAD = ${restyle(js(abroad), STYLE_ABROAD)};

export const COUNTRY_NAME = ${js(Object.assign({}, CNAME, CNAME.DE ? {} : { DE: 'Saksamaa' }, CNAME.IE ? {} : { IE: 'Iirimaa' }, CNAME.SE ? {} : { SE: 'Rootsi' }))};
`);
console.log(inc.length + ' incidents, ' + abroad.length + ' incidents abroad, ' + Object.keys(SRC).length + ' sources');
for (const [o] of [...STYLE, ...STYLE_ABROAD, ...STYLE_TYPES]) if (!styleUsed.has(o)) throw new Error('style pair not applied: ' + o);
