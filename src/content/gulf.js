// The Gulf of Finland view: what the drones aim at, and Finland's position. Text of this model, written from the
// sources named in each entry. New public text: it needs the author's approval before a public release.
//
// Each statement below was checked against the page text of its source on 5 December 2026, except those marked
// "(release)" in the comments, which come from government pages that refuse automated readers and were read
// through a summarising tool only.

/**
 * Marks that are shown in this view only. icon: a key of src/app/icons.js. kind 'target' entries are also listed in
 * the panel, in this order, after Ust-Luga and Primorsk (which are in places.js because every view shows them).
 * Who says what is kept apart on purpose: Ukrainian claims of hits that Russia has not confirmed are marked as such.
 */
export const GULF_PLACES = [
  { id: 'kirisi', kind: 'target', p: [32.08, 59.49], icon: 'target', title: 'Kiriši', label: 'Kiriši',
    html: '<p>Naftatöötlemistehas KINEF, suuruselt teine Venemaal. Reutersi allikate andmetel töötles tehas 2024. aastal 17,5 miljonit tonni naftat ehk 6,6 protsenti kogu Venemaal töödeldud naftast.</p><p>Tehast rünnati 2025. aasta septembris ja oktoobris ning 2026. aasta märtsis, mais, augustis ja novembris. 26. märtsil 2026 peatas tehas Reutersi allikate andmetel töö.</p>',
    src: ['hpKirishi', 'mtKirishi'] },
  { id: 'vossotsk', kind: 'target', p: [28.575, 60.594], icon: 'target', title: 'Võssotsk', label: 'Võssotsk',
    html: '<p>Sadam Viiburi lahe ääres, kust veetakse välja naftasaadusi. Leningradi oblasti kuberneri teatel tabasid droonid sadamat 4. juulil 2026. Samal ööl olevat oblasti kohal alla tulistatud 72 drooni.</p>',
    src: ['mtVysotsk'] },
  { id: 'viiburi', kind: 'target', p: [28.75, 60.70], icon: 'target', title: 'Viiburi laevatehas', label: 'Viiburi',
    html: '<p>Ukraina kindralstaabi teatel sai 25. märtsil 2026 laevatehase kai ääres tabamuse piirivalve jäämurdja. Venemaa ametiasutused seda kinnitanud ei ole.</p>',
    src: ['kiVyborg'] },
  { id: 'kroonlinn', kind: 'target', p: [29.775, 59.991], icon: 'target', title: 'Kroonlinn', label: 'Kroonlinn',
    html: '<p>Balti laevastiku baas Kotlini saarel. Ukraina mehitamata süsteemide vägede ja julgeolekuteenistuse teatel tabati 3. juunil 2026 kuivdokis remondis olnud korvetti. Ukraina president nimetas Kroonlinna sihtmärgina ka 4. juulil. Venemaa ei ole kumbagi tabamust kinnitanud.</p>',
    src: ['upKron', 'mtVysotsk'] },
  { id: 'morozov', kind: 'target', p: [31.0, 59.98], icon: 'target', title: 'Morozovi tehas', label: 'Morozovi tehas',
    html: '<p>Lõhkeaineid ja raketikütust tootev tehas Neeva lähtel. Ukraina kindralstaabi teatel sai 9. novembril 2026 kahjustada kolm tootmistsehhi. Ukrajinska Pravda kirjutas, et tehast tabati uuesti 1. detsembril ja satelliidipiltide analüüsi järgi peatas tehas töö. ERR vahendas neid andmeid 2. ja 8. detsembril. Ukraina kindralstaap teatas 17. detsembril, et tehas peatas töö neljaks kuuks. Sõltumatut kinnitust sellele ei leitud.</p>',
    src: ['milMorozov', 'errSoda1743', 'errSoda1749', 'gs43222'] },
  { id: 'naro', kind: 'target', p: [26.98, 60.0], icon: 'hit-ua', title: 'Suursaare lähedal, 11. november 2026', label: 'Naro-Fominsk',
    html: '<p>Ust-Lugale tehtud rünnaku ajal ründas Ukraina julgeolekuteenistus Soome lahel Vene raketikorvetti Naro-Fominsk. Kolonel Aron Kalmuse sõnul sai laev mitu tabamust, pardal oli hukkunuid ja vigastatuid ning korvett ei suutnud omal jõul edasi liikuda. Soome kaitsevägi kinnitas rünnakut.</p><p>Samal ööl viibis Soome õhuruumis umbes viis minutit droon; Soome uurib juhtumit kui võimalikku õhuruumi rikkumist.</p>',
    src: ['errKalmus', 'yle1211', 'yle1111'] },
  { id: 'sparta', kind: 'target', p: [26.36, 60.0], icon: 'hit-ua', title: 'Vaindloost põhja pool, 21. november 2026', label: 'Sparta II', side: 'right',
    html: '<p>Vene kaubalaev Sparta II sai droonirünnakus kahjustada ja süttis. Politsei- ja piirivalveameti teatel oli laev plahvatuste ajal Eesti majandusvööndis rahvusvahelisel laevateel, Vaindloo saarest 11 meremiili põhja pool. Seejärel triivis laev Soome vetesse.</p><p>Ukraina president kinnitas 24. novembril, et rünnaku korraldas Ukraina.</p>',
    src: ['errSparta', 'kiSparta'] },
  // --- Finland ---
  { id: 'fi-kouvola', p: [26.7, 60.97], icon: 'wreck', title: 'Kouvola, 29. märts 2026', group: 'fi-kevad' },
  { id: 'fi-luumaki', p: [27.56, 60.92], icon: 'wreck', title: 'Luumäki, 29. märts 2026', group: 'fi-kevad' },
  { id: 'fi-parikkala', p: [29.5, 61.55], icon: 'wreck', title: 'Parikkala, 31. märts 2026', group: 'fi-kevad' },
  { id: 'fi-iitti', p: [26.34, 60.89], icon: 'wreck', title: 'Iitti, 11. aprill 2026', group: 'fi-kevad' },
  { id: 'fi-virolahti', p: [27.7, 60.56], icon: 'seen', title: 'Virolahti, 3. mai 2026', label: 'Virolahti',
    html: '<p>3. mai varahommikul märkas Soome õhuvägi Virolahti kohal piiri lähedal droone. Soome kaitseväe teatel ei pöördunud need sisemaale, vaid lendasid mõnda aega piiriga rööbiti ja lahkusid Soome õhuruumist ida suunas.</p><p>Alla neid ei tulistatud. Kaitseväe sõnul olid droonid Venemaa piirile liiga lähedal: rahuajal ei tõrjuta droone piiril ega teise riigi õhuruumis.</p>',
    src: ['yleFDF0405'] },
];

/** One text for the four drones of spring 2026; the marks with group 'fi-kevad' open it. */
export const GULF_GROUPS = {
  'fi-kevad': {
    html: '<p>2026. aasta kevadel kukkus Soomes alla neli Ukraina drooni: 29. märtsil Kouvolast põhja pool ja Luumäkil, 31. märtsil Parikkalas ning 11. aprillil Iittis.</p><p>Soome keskkriminaalpolitsei ja piirivalve uurimise järgi pärinesid droonid Ukrainast ja neid ei olnud suunatud Soome. Nende eksimist mõjutasid satelliitnavigatsiooni segamine ja ilm. Uurimine lõpetati septembris.</p>',
    src: ['mtvKRP']
  }
};

/** The shootdown of 23 December 2026 lies north of this map; a button opens the map of Europe, where it is marked. */
export const GULF_NORTH = '<p>23. detsembril 2026 tulistas Soome hävitaja Pyhäjärvi omavalitsuses alla Venemaa tiibraketi H-101 (inglise keeles Kh-101). Venemaa president Vladimir Putin tunnistas 28. detsembril Soome presidendile Alexander Stubbile ja seejärel ka ajakirjanikele, et rakett oli Venemaa oma. Putini sõnul sattus see Soome tehnilise rikke tõttu. Stubb nõudis Venemaalt täielikku selgitust ja ütles, et Soome jätkab uurimist. Pyhäjärvi jääb siinsest kaardist põhja poole. Juhtum on märgitud Euroopa kaardile.</p>'
  + '<p class="ui"><button type="button" class="btn" data-map="euroopa">Ava Euroopa kaart</button></p>';

/** Finland's position, and the claims about it that the sources do not support. */
export const GULF_FINLAND = `<h3>Soome seisukoht</h3>
<p>Soome seisukoht koosneb märtsist saadik kolmest osast, mida peaminister ja kaitseminister on korranud.</p>
<ol class="checks">
<li><b>Ukrainal on õigus end kaitsta.</b> Peaminister kordas seda ka 21. novembril, päeval, mil Soome lahel sai droonirünnakus kahjustada Vene kaubalaev.</li>
<li><b>Soome ei osale Ukraina operatsioonides ja keelab oma õhuruumi nendeks kasutada.</b> Kaitseminister ütles 4. mail, et Ukraina peab oma operatsioone kavandama nii, et droonide eksimise oht Venemaa segamise korral väheneks.</li>
<li><b>Droonide eksimine Soome territooriumile on lubamatu.</b> Kaitseminister nimetas seda taunitavaks ja ütles, et Soome on seda Ukrainale väga selgelt öelnud.</li>
</ol>
<p>Novembris lisandus neljas osa. Pärast seda, kui Ukraina oli rünnanud Suursaare lähedal Vene sõjalaeva, ütles kaitseminister, et Soome on Ukrainale rääkinud, kui tundlik on kitsas Soome laht keskkonna ja tsiviillaevanduse ohutuse seisukohalt. 21. novembril nimetas ta päeva sündmusi sammuks tõsisemas suunas ja lisas, et ka see tuleneb Venemaa agressioonisõjast. Ukrainal on tema sõnul õigus end täiel määral kaitsta ja Soome toetab Ukrainat, kuid Soome lahel on riske ja ohte, millega tuleb arvestada.</p>
<p>Detsembris kommenteerisid Soome riigijuhid Ukraina rünnakuid Soome lahel. President Stubb ütles 6. detsembril avaldatud intervjuus The Telegraphile, et Soome ei soovi, et Ukraina ründaks Vene laevu Soome territoriaalvetes ega rahvusvahelistes vetes. Intervjuud vahendas Soome meedia. Yle andmetel ütles peaminister Orpo 8. detsembril ühisel pressikonverentsil Zelenskõiga, et Soomele on väga tähtis Läänemere piirkonna stabiilsus ja rahvusvahelist õigust tuleb järgida kõikjal. Tema sõnul ei osale Soome selles sõjas ja sõda ei tohiks levida üle Soome piiride. Zelenskõi ütles samal pressikonverentsil, et Ukraina on sõjas, vastab löökidega ainult sõjalistele sihtmärkidele, mis on varem Ukrainat rünnanud, ja peab neid õigustatud sihtmärkideks. 13. detsembril ütles Orpo Yle andmetel, et riik võib end rahvusvahelistel merealadel kaitsta, kuid Soome lahes on rahvusvahelised veed kitsad ja rannik lähedal, ning soovis äärmist ettevaatust.</p>
<p>Yle andmetel kehtestas Soome kaitsevägi 11. detsembri varahommikul Soome lahe idaosas ajutise õhu- ja merepiirangu, mis kestis veidi üle tunni. Piirang oli ettevaatusabinõu: see pidi hoidma kõrvalised inimesed ohust eemal ja võimaldama ametivõimudel droone tõrjuda, kui neid peaks ilmuma. Samasuguseid piiranguid on 2026. aasta sügisel kehtestatud mitu korda. Soome piirivalve ehitab idapiiri äärde ja merealadele püsivat võrku, millega saab droone radarite ja anduritega avastada ning segades või tulistades tõrjuda. Esimestel ja kõige olulisematel aladel on võrk valmimas, kogu võrk valmib aastatel 2027–2028. Esimesele etapile on ette nähtud 76 miljonit eurot.</p>
<h3>Mida Soome ei ole öelnud</h3>
<ol class="checks">
<li><b>«Soome mõistis Ukraina rünnakud hukka.»</b> Ei. Taunitavaks nimetas kaitseminister droonide eksimist Soome territooriumile, mitte rünnakuid Venemaa sihtmärkidele.</li>
<li><b>«Soome nõudis, et Ukraina lõpetaks rünnakud Soome lähedal.»</b> Ülevaate koostamisel sellist nõuet ei leitud. Välisminister ütles märtsis, et Soome ei esita Ukrainale nõudmisi selle kohta, milliseid sihtmärke Ukraina Venemaal ründab. President Stubbi detsembrikuine sõnum oli soov, mitte nõue, ja puudutas Vene laevu merel, mitte sihtmärke Venemaal.</li>
<li><b>«Soome avas õhuruumi» või «droonid stardivad Soomest».</b> Soome kaitsepolitsei nimetas aprillis valeks väidet, et Soome on andnud loa oma territooriumilt droone teele saata.</li>
<li><b>«Venemaa suunab droone Soome sihilikult.»</b> President ütles 26. mail, et ei pea seda usutavaks. Uurijad nimetasid eksimise põhjustena segamist ja ilma; tahtlikkust nad ei tuvastanud.</li>
<li><b>«Soome ei saa droone alla tulistada.»</b> Täpsem on öelda, et rahuajal ei tõrjuta droone piiril ega teise riigi õhuruumis ja ohtu hinnatakse iga kord eraldi. 23. detsembril 2026 tulistas Soome hävitaja sisemaa kohal alla Venemaa raketi, kuid see ei olnud droon.</li>
<li><b>«15. mail lendas Uusimaa kohal Ukraina droon.»</b> Sel ööl anti Uusimaal ohuteade, kuid ametkondade teatel ühtegi eksinud drooni Soome ei jõudnud.</li>
</ol>`;

export const GULF_FINLAND_SRC = ['fiTpUtva2512', 'errStubb2512', 'lapinKansa2512', 'fiIlmav', 'yleHornet', 'yleLeid2412', 'yleFDF1112', 'yleRaja1612', 'mtvKRP', 'yleHak0405', 'yleOrpo2111', 'yleHak2111', 'mtvHak2111', 'yleHak1311', 'errValtonen', 'yleSupo', 'mtvStubb', 'yleFDF0405', 'yle1505', 'mtvStubb0712', 'yleOrpo0812', 'yleOrpo1312'];

/** What the drones aim at. The list of targets itself is built from the marks. */
export const GULF_TARGETS_INTRO = `<p>Droonid, mis Eestisse eksivad, on teel Venemaa loodeosa sihtmärkideni. Enamik sihtmärke kuulub nafta väljaveo ahelasse: sadamad, kus nafta ja naftasaadused laevadele laaditakse, ja tehas, kus naftat töödeldakse. Kaitseväe luurekeskuse ülema sõnul ekspordib Venemaa Ust-Luga ja Primorski sadama kaudu «40 kuni 50 protsenti toornaftasaadusi». Uurimiskeskuse CREA andmetel läks 2025. aastal nende kahe sadama kaudu 42 protsenti Venemaa meritsi eksporditud toornaftast ja naftasaadustest.</p>
<p>Rünnakuid sadamatele põhjendab Ukraina peamiselt sellega, et nafta müügist saadav tulu rahastab sõda. Eesti peaminister ütles 25. märtsil sama: need on sadamad, mille kaudu Venemaa veab välja energiakandjaid ja saab raha sõja pidamiseks. Naftatöötlemistehaste puhul lisab Ukraina, et Venemaa sõjavägi saab vähem kütust. Ukraina nimetab rünnakuid ka vastuseks: president Zelenskõi ütles 12. oktoobril 2026, et kui Venemaa tahab naftatöötlemistehaste ja naftaekspordi ründamise lõppu, peab ta lõpetama löögid Ukraina energiasüsteemile ja elutähtsale taristule.</p>
<p>Ukraina on teatanud ka rünnakutest sõjalistele sihtmärkidele: piirivalve jäämurdjale Viiburis, Kroonlinna mereväebaasile, lõhkeainetehasele ja novembris Balti laevastiku laevale Soome lahel. Mitut neist tabamustest ei ole Venemaa kinnitanud.</p>`;

export const GULF_COUNT = `<h3>Kui palju droone</h3>
<p>Kaitseminister Martin Herem kirjutas detsembris, et Eesti lähedal asuvaid sihtmärke on rünnatud tuhandete droonidega. Välja saadetud droonide koguarvu kohta andmeid ei leitud. Yle andmetel väitis Leningradi oblasti kuberner Drozdenko, et 2026. aasta algusest on oblasti kohal alla tulistatud 1761 drooni. Ta nimetas ka üksikute ööde arve, näiteks 150 drooni ööl vastu 11. novembrit. Mitu drooni sihtmärki tabas, seda ta ei öelnud. Need on Venemaa väited alla tulistatud droonide kohta, mitte välja saadetud droonide arv. Eesti toonane kaitseminister Hanno Pevkur hindas 25. märtsi rünnakus kasutatud droonide arvuks umbes sada.</p>`;

/** Pieces of drones that the sea brings ashore. Not an incident: a find does not show that a drone entered the airspace. */
export const GULF_SHORE = `<h3>Droonide tükid rannas</h3>
<p>2026. aasta detsembri lõpus uhtus meri Ida-Virumaal randa hulgaliselt droonide tükke. ERR-i andmetel on need eeldatavalt Ukraina ründedroonide osad. Demineerijad käisid 21.–27. detsembril Saka ja Vaivina ranna vahel viis korda tükke korjamas. Ida päästekeskuse teatel olid need kõik ohutud. Kus ja millal droonid merre kukkusid, allikad ei ütle. Meri võib tüki randa kanda ka siis, kui droon ei ole Eesti õhuruumis olnud. Leiud ei näita seega, kas ja mitu drooni õhuruumi jõudis. Rususid ära puutu, mine eemale ja helista 112.</p>`;

export const GULF_TARGETS_SRC = ['errKiviselg', 'valitsus2503', 'err1202', 'bairdUL', 'errNews2503', 'reutersPrimorsk', 'errKoridorid', 'errNews1111', 'yleDrozdenko1512', 'creaApr26', 'gs1611', 'zel1210', 'errRand2912', 'pohjarand2912'];

/** The timeline under the map «Soome laht»: what the map shows beside the incidents in Estonia. place: a mark of
 *  GULF_PLACES; abroad: an incident of the map of Europe. Two drones of one day share a mark. */
export const GULF_EVENTS = [
  { date: '2026-03-29', mark: 'wreck', name: 'Kouvola ja Luumäki', place: 'fi-kouvola' },
  { date: '2026-03-31', mark: 'wreck', name: 'Parikkala', place: 'fi-parikkala' },
  { date: '2026-04-11', mark: 'wreck', name: 'Iitti', place: 'fi-iitti' },
  { date: '2026-05-03', mark: 'seen', name: 'Virolahti', place: 'fi-virolahti' },
  { date: '2026-09-01', mark: 'ru', name: 'Pellinki', abroad: 'a31' },
  { date: '2026-11-11', mark: 'hit', name: 'Naro-Fominsk', place: 'naro' },
  { date: '2026-11-21', mark: 'hit', name: 'Sparta II', place: 'sparta' }
];
