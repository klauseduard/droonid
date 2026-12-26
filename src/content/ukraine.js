// «Ukraina»: Russia's war against Ukraine, Russia's drone attacks on Ukraine month by month, and Ukraine's strikes on
// the Russian oil ports near Estonia. Text of this model; every figure was checked on 5 December 2026 against the page
// of its source, and every figure names who states it, by the same standard as the claims of the other side.

/** Shahed-type drones and decoys in the Ukrainian Air Force's daily reports, compiled by ISIS (Institute for Science and
 *  International Security). January to August 2024: report of September 2024; September 2024 to February 2025:
 *  report of March 2025; January 2025 to September 2026: Table 1a of the report of October 2026; October 2026: the
 *  report of November 2026. The 2024 part was compiled by an earlier method. */
export const MONTHLY = [
  ['2024-01', 371], ['2024-02', 380], ['2024-03', 603], ['2024-04', 290], ['2024-05', 359], ['2024-06', 332],
  ['2024-07', 426], ['2024-08', 790], ['2024-09', 1331], ['2024-10', 1912], ['2024-11', 2434], ['2024-12', 1857],
  ['2025-01', 2629], ['2025-02', 3904], ['2025-03', 4198], ['2025-04', 2422], ['2025-05', 4003], ['2025-06', 5438],
  ['2025-07', 6297], ['2025-08', 4128], ['2025-09', 5643], ['2025-10', 5298], ['2025-11', 5447], ['2025-12', 5131],
  ['2026-01', 4442], ['2026-02', 5059], ['2026-03', 6462], ['2026-04', 6583], ['2026-05', 8161], ['2026-06', 5749],
  ['2026-07', 4981], ['2026-08', 5166], ['2026-09', 6732], ['2026-10', 6148]
].map(([m, n]) => ({ id: 'k' + m, month: m, n }));

export const MONTHLY_SRC = ['isis2024', 'isis2025', 'isisSep26', 'isisOct26'];

/** What else the sources say about a month; shown when the reader clicks its bar. */
export const MONTH_NOTES = {
  '2025-07': { html: '<p>Ööl vastu 9. juulit 2025 teatas Ukraina õhuvägi 728 Shahed-tüüpi droonist ja peibutisest. Õhuväe andmetel tulistati neist alla 296 ning 415 kadus radarilt või tõrjuti elektrooniliselt.</p>', src: ['up0709'] },
  '2025-09': { html: '<p>Ööl vastu 7. septembrit 2025 teatas Ukraina õhuvägi 810 Shahed-tüüpi droonist ja peibutisest. See on suurim ühe öö arv, mis ülevaate koostamisel leiti. Õhuväe andmetel tulistati neist alla või tõrjuti elektrooniliselt 747.</p><p>AFP andmetel tulistas õhuvägi septembris alla või tõrjus elektrooniliselt 87 protsenti Venemaa droonidest.</p>', src: ['up0907', 'afpSep25'] },
  '2026-03': { html: '<p>23. märtsi õhtust 24. märtsi õhtuni 2026 teatas Ukraina õhuvägi 948 droonist, millest hävitati 906. Ukraina kaitseministeeriumi andmetel oli märtsis Shahed-tüüpi ja muid droone 6463 ning neist tõrjuti 90 protsenti.</p>', src: ['mil948', 'modMar26'] },
  '2026-04': { html: '<p>AFP andmetel tulistas Ukraina aprillis alla 88 protsenti kõigist droonidest ja rakettidest.</p>', src: ['afpApr26'] },
  '2026-05': { html: '<p>See on rea suurim arv. Uurimiskeskuse sõnul ei kata õhuväe igapäevased aruanded alates maist alati tervet ööpäeva, nii et sellest kuust peale on rea arvud tegelikust väiksemad.</p>', src: ['isisSep26'] },
  '2026-10': { html: '<p>Ametlikes kuukokkuvõtetes on arvud suuremad, kui igapäevastest aruannetest kokku tuleb. Ukraina kindralstaabi andmetel oli oktoobris Shahed-tüüpi ründedroone 6473 ja neist hävitati 4859. Õhuväe pressiesindaja Juri Ihnati sõnul oli tavalisi droone, peibutised kaasa arvatud, 4740 ja reaktiivmootoriga droone üle 4000. Allikad loendavad eri asju: kindralstaabi arv hõlmab ainult Shahed-tüüpi ründedroone, Ihnati nimetatud arv ka peibutisi Gerbera ja Parodija.</p><p>Kindralstaabi andmetel tõrjuti 89 protsenti tavalistest ja 66 protsenti reaktiivdroonidest.</p>', src: ['isisOct26', 'u24Oct26', 'upIhnat'] }
};

/** Fuller accounts of some strikes on the ports; the calendar (portnights.js) shows them under the same date. */
export const PORT_STRIKES = [
  { id: 's260325', date: '2026-03-25', when: '25.03.2026', place: 'Ust-Luga',
    html: '<p>Kuberner Drozdenko teatas, et Venemaa õhutõrje tulistas oblasti kohal alla 33 drooni ja Ust-Luga sadamas kustutati tulekahju. Selliseid rünnakuid oli märtsis mitu. Nende loetelu avaneb, kui klõpsad kaardil «Soome laht» Ust-Lugal.</p>',
    src: ['up0325'] },
  { id: 's260901', date: '2026-09-01', when: '01.09.2026', place: 'Ust-Luga',
    html: '<p>Kuberner Drozdenko teatas, et Venemaa õhutõrje tulistas nelja tunni jooksul alla 52 drooni ning Ust-Luga sadama piirkonnas oli kahjustusi ja tulekahju. Ohvreid tema sõnul ei olnud.</p>',
    src: ['mt0901'] },
  { id: 's261110', date: '2026-11-11', when: '11.11.2026', place: 'Ust-Luga',
    html: '<p>The Maritime Executive’i andmetel oli tulekahju nii suur, et see paistis Eestisse. Kuberner Drozdenko sõnul sai viga kolm töötajat ja alla tulistati 150 drooni.</p>',
    src: ['mex1110'] },
  { id: 's261211', date: '2026-12-11', when: '11.12.2026', place: 'Ust-Luga',
    html: '<p>Kuberner Drozdenko teatas, et tabamuse tõttu puhkes Ust-Luga sadama piirkonnas tulekahju ja oblasti kohal tulistati alla 69 drooni. Ukraina kindralstaabi teatel rünnati samal ööl ka Novatek-Ust-Luga naftatöötlemistehast.</p>',
    src: ['mtUL1112', 'meduzaUL1112', 'errSoda1753'] }
];

/**
 * Shahed-type drones that Ukraine's Air Force reports destroyed or suppressed each month, from its monthly summaries on
 * Telegram (data/airwar/kpszsu-monthly.csv; one post per month). These are the Air Force's claims of drones destroyed,
 * not launches. all: one line for all Shahed types (to July 2026, July combined 131/136/238); piston and jet: Shahed-
 * 131/136 and the jet-powered Shahed-238, given apart from August 2026; decoysIn: the piston line names Gerbera and
 * Parodiya too (from October 2026); s8000: the S8000 «Banderol» line; missing: no summary was found for the month.
 */
export const DESTROYED = [
  { month: '2025-01', all: 1595, post: 'https://t.me/kpszsu/27984', date: '2025-02-02' },
  { month: '2025-02', missing: true },
  { month: '2025-03', all: 2328, post: 'https://t.me/kpszsu/31646', date: '2025-03-30' },
  { month: '2025-04', all: 1214, post: 'https://t.me/kpszsu/33647', date: '2025-05-01' },
  { month: '2025-05', all: 1892, post: 'https://t.me/kpszsu/35451', date: '2025-06-01' },
  { month: '2025-06', all: 2453, post: 'https://t.me/kpszsu/37464', date: '2025-07-01' },
  { month: '2025-07', all: 2990, post: 'https://t.me/kpszsu/39641', date: '2025-08-01' },
  { month: '2025-08', all: 2129, post: 'https://t.me/kpszsu/41444', date: '2025-09-01' },
  { month: '2025-09', all: 2724, post: 'https://t.me/kpszsu/43567', date: '2025-10-01' },
  { month: '2025-10', all: 2416, post: 'https://t.me/kpszsu/46190', date: '2025-11-01' },
  { month: '2025-11', all: 2939, post: 'https://t.me/kpszsu/48763', date: '2025-12-01' },
  { month: '2025-12', missing: true },
  { month: '2026-01', all: 2725, post: 'https://t.me/kpszsu/54157', date: '2026-01-31' },
  { month: '2026-02', all: 3238, post: 'https://t.me/kpszsu/56860', date: '2026-03-01' },
  { month: '2026-03', missing: true },
  { month: '2026-04', all: 4861, post: 'https://t.me/kpszsu/61145', date: '2026-05-02' },
  { month: '2026-05', all: 5053, post: 'https://t.me/kpszsu/63683', date: '2026-06-02' },
  { month: '2026-06', missing: true },
  { month: '2026-07', all: 3656, post: 'https://t.me/kpszsu/71840', date: '2026-08-07' },
  { month: '2026-08', piston: 1876, jet: 1460, decoysIn: false, s8000: 101, post: 'https://t.me/kpszsu/76361', date: '2026-09-04' },
  { month: '2026-09', piston: 2722, jet: 1935, decoysIn: false, s8000: 86, post: 'https://t.me/kpszsu/84769', date: '2026-10-10' },
  { month: '2026-10', piston: 4455, jet: 2688, decoysIn: true, s8000: 143, post: 'https://t.me/kpszsu/92770', date: '2026-11-03' },
  { month: '2026-11', piston: 4177, jet: 2863, decoysIn: true, s8000: 111, post: 'https://t.me/kpszsu/103428', date: '2026-12-09' }
];

export const UKRAINE = {
  // two topics of the menu share this data and drawing code: each mode names the topic to which it belongs
  topics: { ukraina: 'Droonisõda arvudes', nafta: 'Nafta ja sõda' },
  modes: [
    { id: 'rynnakud', topic: 'ukraina', label: 'Venemaa droonirünnakud' },
    { id: 'loogid', topic: 'nafta', label: 'Löögid sadamatele ja juhtumid Eestis' },
    { id: 'tyybid', topic: 'ukraina', label: 'Hävitatud droonid tüüpide kaupa' },
    { id: 'nafta', topic: 'nafta', label: 'Nafta ja riigieelarve' }
  ],
  hint: {
    nafta: 'Ülemisel joonisel on Venemaal kuude kaupa töödeldud nafta ja kinnitatud löögid naftatöötlemistehastele 2024. aasta jaanuarist 2026. aasta novembrini. Allpool on nafta- ja gaasitulu osa Venemaa eelarvetuludest ning sõjaliste kulude osa eelarvekuludest. Klõpsa ülemisel joonisel kuul, et näha selle kuu arve.',
    rynnakud: 'Venemaa saadetud Shahed-tüüpi droonid ja peibutised kuude kaupa 2024. aasta jaanuarist 2026. aasta oktoobrini. Arvud on Ukraina õhuväe aruannetest. Hilisemate kuude arve ülevaate koostamisel ei leitud. Klõpsa tulbal, et lugeda selle kuu kohta.',
    loogid: 'Iga ruut on üks päev 2026. aastal. Üheksast päevast, mil meie loendis on juhtum Eestis, langes kuus samale päevale Ukraina rünnakuga Ust-Luga või Primorski naftasadamale. Üheksal rünnakupäeval ei ole loendis ühtegi juhtumit Eestis. Klõpsa märgil, et lugeda, kes millest teatas.',
    tyybid: 'Ukraina õhuväe teatel hävitatud Shahed-tüüpi droonid kuude kaupa, 2025. aasta jaanuarist 2026. aasta novembrini. Alates 2026. aasta augustist loendab õhuvägi reaktiivmootoriga droone Shahed-238 eraldi. Nende osakaal on kirjas tulba kohal. Klõpsa tulbal, et näha kuu arve.',
  },
  note: {
    nafta: 'Nafta- ja gaasitulu osakaal on arvutatud Venemaa rahandusministeeriumi andmetest, sõjaliste kulude osakaalu on arvutanud Saksa instituut SWP. Üks on osa tuludest ja teine osa kuludest, seega ei saa neid omavahel võrrelda. Alates 2022. aastast on sõjalised kulud osalt hinnangulised, sest Venemaa hoiab neid salajas. 2026. aasta tulbad hõlmavad ainult osa aastast: nafta ja gaas jaanuarist novembrini, sõjalised kulud jaanuarist juunini.',
    rynnakud: 'Arvud on Ukraina õhuväe igapäevastest aruannetest kokku arvutanud Washingtonis asuv uurimiskeskus Institute for Science and International Security. 2024. aasta arvud on arvutatud varasema meetodiga. Alates 2026. aasta maist ei kata aruanded alati tervet ööpäeva, nii et maist oktoobrini on arvud tegelikust väiksemad. Vaates «Hävitatud droonid tüüpide kaupa» on oktoobris hävitatuid seetõttu rohkem kui siin saadetuid. Sealsed arvud on õhuväe kuukokkuvõtetest, kus need on suuremad, kui igapäevastest aruannetest kokku tuleb.',
    loogid: 'Sama päev ei tõesta põhjust. Märgitud on ööd ja päevad, mille kohta mõni allikas nimetab sadamat. Leningradi oblasti kuberner ei nimeta sihtmärki alati, seega võib rünnakuid puududa, eriti aprillist juulini. Ka Eesti juhtumeid võib puududa: kaitseministri sõnul sisenes Ukraina droone Eesti õhuruumi 2. detsembriks 12 päeval. Allikad on läbi vaadatud 20. detsembrini 2026 ja kummagi poole teateid ei ole sõltumatult kontrollitud. Kalendrist jäävad välja 2025. aasta sündmused: 24. augustil kukkus droon Aakres ja 12. septembril rünnati Primorski sadamat.',
    tyybid: 'Arvud pärinevad õhuväe kuukokkuvõtetest ja käivad hävitatud, mitte välja saadetud droonide kohta. 2026. aasta oktoobris on hävitatuid rohkem kui vaates «Venemaa droonirünnakud» saadetuid, sest sealsed arvud pärinevad igapäevastest aruannetest, mis ei kata alati tervet ööpäeva. Õhuväe sõnul saadeti 4740 tavalist drooni ja peibutist ning üle 4000 reaktiivdrooni. Alates 2026. aasta oktoobrist on kolbmootoriga Shahedide reas ka peibutised Gerbera ja Parodija. Varasematest kokkuvõtetest ei selgu, millises reas peibutised olid. Ülevaate koostamisel ei leitud kuukokkuvõtet 2025. aasta veebruari ja detsembri ning 2026. aasta märtsi ja juuni kohta. Rakette joonisel ei ole, sest hävitatud rakettide arvust ei selgu, mitu raketti lasti. Õhuväe pressiesindaja sõnul lasti 2026. aasta oktoobris umbes 150 ballistilist raketti, kuukokkuvõtte järgi hävitati neist aga 11.',
  },
  oil: {
    label: 'Venemaal töödeldud nafta ja kinnitatud löögid naftatöötlemistehastele kuude kaupa: 2024. aasta jaanuaris töödeldi 5,4 ja 2026. aasta juunis 3,8 miljonit barrelit päevas, 2026. aasta novembri esialgne hinnang on 3,3 miljonit.',
    runs: 'Venemaa tehastes töödeldud nafta, miljonit barrelit päevas', runsNarrow: ['Venemaa tehastes töödeldud nafta', 'miljonit barrelit päevas'], hits: 'Kinnitatud löögid naftatöötlemistehastele', gap: ['andmed', 'puuduvad'],
    note: 'Töödeldud nafta arvud on Rahvusvahelise Energiaagentuuri (IEA) hinnangud 17. septembrist 2026. Septembri ja oktoobri kohta vabalt kättesaadavat hinnangut ei leitud, novembri arv on 11. detsembri esialgne hinnang. Löögid on selle ülevaate jaoks kuude kaupa kokku arvutatud IEA 22. detsembri loendist. Seal on ainult kinnitatud drooni- ja raketilöögid tehastele, mis suudavad töödelda vähemalt 40 000 barrelit päevas.',
    budgetTitle: 'Nafta ja sõjalised kulud Venemaa riigieelarves', budgetLabel: 'Nafta- ja gaasitulu osakaal Venemaa riigieelarve tuludes langes 2018. aasta 46 protsendilt 2025. aastaks 23 protsendini, sõjaliste kulude osakaal eelarve kuludes kasvas samal ajal 22 protsendilt 39 protsendini, ja 2026. aasta kohta on arvud ainult osa aasta kohta: 19 ja 44 protsenti.', part: { oil: 'jaan–nov', war: 'jaan–juuni' },
    budget: { oil: ['Nafta- ja gaasitulu', 'protsenti kõigist eelarvetuludest'], war: ['Sõjalised kulud', 'protsenti kõigist eelarvekuludest'] },
    card: { many: '<p>Rahvusvahelise Energiaagentuuri (IEA) hinnangul töötlesid Venemaa tehased sel kuul {v} miljonit barrelit naftat päevas. IEA loendis on selle kuu kohta {n} kinnitatud lööki naftatöötlemistehastele.</p>', none: '<p>Rahvusvahelise Energiaagentuuri (IEA) hinnangul töötlesid Venemaa tehased sel kuul {v} miljonit barrelit naftat päevas. IEA loendis ei ole selle kuu kohta ühtegi kinnitatud lööki naftatöötlemistehastele.</p>', one: '<p>Rahvusvahelise Energiaagentuuri (IEA) hinnangul töötlesid Venemaa tehased sel kuul {v} miljonit barrelit naftat päevas. IEA loendis on selle kuu kohta üks kinnitatud löök naftatöötlemistehasele.</p>', gap: '<p>Ülevaate koostamisel ei leitud vabalt kättesaadavat hinnangut, kui palju naftat Venemaa tehased sel kuul töötlesid. Rahvusvahelise Energiaagentuuri (IEA) loendis on selle kuu kohta {n} kinnitatud lööki naftatöötlemistehastele.</p>', first: '<p>Rahvusvahelise Energiaagentuuri (IEA) esialgse hinnangu järgi töötlesid Venemaa tehased sel kuul {v} miljonit barrelit naftat päevas. IEA andmetel on see mitme aastakümne madalaim tase. Arv on hilisemast aruandest kui varasemate kuude hinnangud ja võib veel muutuda. IEA loendis on selle kuu kohta {n} kinnitatud lööki naftatöötlemistehastele.</p>' }
  },
  typesLabel: 'Ukraina õhuväe teatel hävitatud Shahed-tüüpi droonid kuude kaupa, 2025. aasta jaanuarist 2026. aasta novembrini',
  typeKey: [['all', 'Shahed-tüüpi droonid kokku'], ['piston', 'kolbmootoriga Shahed-131/136 (oktoobrist koos peibutistega)'], ['jet', 'reaktiivsed Shahed-238'], ['s8000', 'S8000 «Banderol»'], ['missing', 'kokkuvõtet ei leitud']],
  typeShare: 'arv tulba kohal: reaktiivdroonide osakaal protsentides',
  typeCard: (r) => (r.missing ? '<p>Selle kuu kokkuvõtet ülevaate koostamisel ei leitud.</p>'
    : r.jet ? `<p>Ukraina õhuväe kuukokkuvõtte järgi hävitati sel kuul ${r.jet.toLocaleString('et-EE')} reaktiivset drooni Shahed-238 ja ${r.piston.toLocaleString('et-EE')} kolbmootoriga drooni Shahed-131/136${r.decoysIn ? ' koos peibutistega Gerbera ja Parodija' : ''}. Reaktiivdroonide osakaal oli ${Math.round(100 * r.jet / (r.jet + r.piston))} protsenti. Lisaks teatas õhuvägi ${r.s8000} hävitatud S8000 «Banderolist».</p>`
    : `<p>Ukraina õhuväe kuukokkuvõtte järgi hävitati sel kuul ${r.all.toLocaleString('et-EE')} Shahed-tüüpi drooni. Tüüpe kokkuvõte ei erista.</p>`),
  typePost: (r) => `Kokkuvõte avaldati ${r.date.slice(8, 10)}.${r.date.slice(5, 7)}.${r.date.slice(0, 4)}.`,
  axisLabel: 'Venemaa saadetud Shahed-tüüpi droonid ja peibutised kuude kaupa, 2024. aasta jaanuarist 2026. aasta oktoobrini',
  monthName: ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'],
  monthCard: (n) => `<p>Ukraina õhuväe igapäevastes aruannetes oli sel kuul uurimiskeskuse Institute for Science and International Security arvutuse järgi ${n.toLocaleString('et-EE')} Shahed-tüüpi drooni ja peibutist.</p>`,
  overview: {
    nafta: { title: 'Kas löögid Venemaa naftasektorile mõjuvad',
      html: '<p>2024. ja 2025. aastal töötlesid Venemaa tehased Rahvusvahelise Energiaagentuuri (IEA) hinnangul 4,9 kuni 5,5 miljonit barrelit naftat päevas. 2026. aasta juunis oli see 3,8 miljonit, IEA sõnul üle 20 aasta madalaim tase, ja novembri esialgne hinnang on 3,3 miljonit. Kinnitatud lööke oli IEA loendis 2024. aastal 16, 2025. aastal 78 ja 2026. aastal 22. detsembri seisuga 138.</p><p>Ülemine joonis näitab ainult seda, kui palju toornaftat tehased kütuseks ja muudeks saadusteks töötlesid. Eksporti see ei näita, seega ei paista sealt ka Soome lahe sadamatele tehtud löökide mõju. Miks Ukraina naftasektorit ründab, on kirjas vaates «Löögid Venemaa naftasadamatele».</p><h3>Miks löökide arv üksi langust ei seleta</h3><p>Sama arv lööke ei tähenda sama suurt langust. Nii 2025. aasta novembris kui ka 2026. aasta mais oli 16 kinnitatud lööki, kuid esimesel korral töödeldi 5,1 ja teisel 4,3 miljonit barrelit päevas. IEA pidas 2026. aasta septembris tõenäoliseks, et mõju kuhjub, kui löögid jätkuvad ja tehaseid parandatakse jupikaupa. IEA sõnul takistavad remonti sanktsioonid, sest uusi seadmeid on raske saada. Naftat töödeldakse vähem ka plaaniliste hooldustööde ajal. Töötlemine võib ka taastuda: ettevõtte Kpler hinnangul jõudis see 2026. aasta oktoobri lõpus umbes 5 miljoni barrelini päevas, peamiselt löökide harvenemise tõttu. IEA hinnangut oktoobri kohta ei leitud, seega ei saa seda arvu joonisega otse võrrelda.</p><p>Enne 2026. aasta langust mõjus ka kaheldi. IEA kirjutas 2025. aasta veebruaris, et 2024. aasta löökide mõju oli palju väiksem, kui algul arvati. Mõttekoda Carnegie leidis 2025. aasta oktoobris, et olukord ei ole kaugeltki katastroofiline.</p><h3>Mida see riigieelarvele tähendab</h3><p>Nafta- ja gaasitulu saab riik peamiselt ammutamise, mitte töötlemise maksustamisest. Kui tehased töötlevad vähem, ei ole seda nafta- ja gaasitulus otse näha, küll aga võib vähem laekuda näiteks kütuseaktsiisi.</p><p>Nafta- ja gaasitulu osakaal langes 2018. aasta 46 protsendilt 2025. aastaks 23 protsendini, osalt sellepärast, et muud tulud kasvasid. Tulu vähenes ka rublades. 2025. aasta langust põhjendas rahandusministeerium peamiselt odavama naftaga, 2026. aasta langust sellega, et dollari kurss langes ja kütusetootjatele maksti rohkem hüvitist, mis arvatakse sellest tulust maha. Lööke ministeeriumi detsembri teates ei mainita. Reuters nimetas samal kuul põhjusena ka seda, et tehaste ründamise järel ammutatakse vähem naftat. Ühestki leitud allikast ei selgu, kui palju on just löögid eelarvetulu vähendanud.</p><p>Sõjaliste kulude osakaal kasvas Saksa instituudi SWP hinnangul 2021. aasta 19 protsendilt 2025. aastaks 39 protsendini. 2026. aasta esimesel poolel oli see 44, aasta varem samal ajal 39 protsenti. Reuters sai teistsuguse arvutusviisiga kogu 2026. aasta osakaaluks 38 protsenti.</p>',
      src: ['ieaRuns', 'ieaRefin', 'reutersIEA1211', 'ieaOmrSep26', 'ieaOmrNov23', 'kplerOkt26', 'ieaOmrFeb25', 'carnegieOkt25', 'minfinOil', 'geoMon', 'riddleJuuli26', 'minfinAasta', 'minfinNov26', 'minfin2025', 'reutOil2312', 'swpMonitor', 'mtSalajas', 'mtBelousov'] },
    // sixty-eighth language pass
    tyybid: { title: 'Kui suur osa Venemaa droonidest on reaktiivsed',
      html: '<p>Ukraina õhuvägi avaldab iga kuu alguses kokkuvõtte selle kohta, mitu sihtmärki eelmisel kuul tema teatel hävitati. Alates 2026. aasta augustist loendab õhuvägi neis reaktiivmootoriga droone Shahed-238 eraldi: augustis oli neid 44, septembris 42, oktoobris 38 ja novembris 41 protsenti hävitatud Shahed-tüüpi droonidest. Kuna oktoobrist on kolbmootoriga Shahedide reas ka peibutised, on oktoobri ja novembri osakaalud ülevaate hinnangul varasematest pigem väiksemad.</p>'
        + '<p>Selle ülevaate jaoks tehtud arvutuse järgi liigitas õhuvägi hommikustes kokkuvõtetes reaktiivdroonideks oktoobris 40 ja novembris 45 protsenti ründavatest droonidest. Need on kaks eri näitajat: üks hõlmab öösel ründavaid droone, teine kogu kuu jooksul hävitatud droone.</p>',
      src: ['kpszsuMonthly', 'kpszsuNight', 'upIhnat1026'] },
    rynnakud: { title: 'Venemaa sõda Ukraina vastu',
      html: '<p>24. veebruaril 2022 kuulutas Venemaa välja «sõjalise erioperatsiooni» Ukrainas. ÜRO Peaassamblee mõistis selle 2. märtsil 2022 resolutsioonis ES-11/1 hukka ja taunis «kõige karmimalt» Venemaa agressiooni Ukraina vastu. Resolutsioon nõuab, et Venemaa viiks oma väed viivitamata ja tingimusteta Ukraina territooriumilt välja. Poolt hääletas 141 riiki ja vastu viis: Valgevene, Põhja-Korea, Eritrea, Venemaa ja Süüria. Erapooletuks jäi 35 riiki.</p>'
        + '<p>Venemaa ründab Ukrainat kaugdroonidega. AFP kirjutas 2025. aasta oktoobris, et Venemaa oli alates 10. maist 2025 saatnud droone Ukraina kohale igal ööl. Washingtonis asuv uurimiskeskus Institute for Science and International Security on kokku arvutanud, mitu Shahed-tüüpi drooni ja peibutist oli Ukraina õhuväe aruannetes: 2025. aastal 54 538 ja 2026. aasta jaanuarist septembrini 53 335.</p>'
        + '<h3>Tsiviilohvrid ja energiataristu</h3>'
        + '<p>ÜRO inimõiguste seiremissiooni andmetel hukkus 2025. aastal Ukrainas rakettide ja kaugdroonide tõttu 682 tsiviilisikut ja sai viga 4443. Missiooni sõnul kasvas tsiviilohvrite arv, sest Venemaa relvajõud hakkasid alates 2025. aasta juunist kaugrelvi järsult rohkem kasutama. 2026. aasta jaanuarist oktoobrini hukkus kõigi relvade tõttu kokku 2957 tsiviilisikut ja sai viga 17 218.</p>'
        + '<p>2026. aasta jaanuaris kahjustasid Venemaa rünnakud missiooni andmetel energiataristut vähemalt 17 piirkonnas ja Kiievis. Pealinnas jäi pärast elektrijaamade tabamist korduvalt ilma keskkütteta ligi 6000 kortermaja.</p>'
        + '<p>Sama missioon toob ära ka Venemaa ametivõimude teated: nende sõnul hukkus 2026. aasta oktoobris Venemaal vähemalt 59 ja sai viga 402 inimest. Missioon ei ole saanud enamikku neist väidetest kontrollida.</p>'
        + '<h3>Sõjaväelaste kaotused</h3>'
        + '<p>Sõltumatu väljaanne Mediazona on koos BBC venekeelse teenistusega nime järgi kindlaks teinud 289 000 hukkunud Venemaa sõjaväelast (23. novembri 2026 seisuga). See on alampiir, sest kõigist surmadest ei teatata. Mediazona ja Meduza hindavad lekkinud registriandmete põhjal, et Venemaa hukkunute ja teadmata kadunute arv on üle 700 000. President Zelenskõi ütles 2026. aasta veebruaris, et ametlikult on hukkunud 55 000 Ukraina sõdurit ja palju on teadmata kadunud. USA uurimiskeskuse CSIS hinnangul hukkus 2022. aasta veebruarist 2026. aasta alguseni kuni 325 000 Venemaa sõdurit ning 2022. aasta veebruarist 2025. aasta detsembrini 100 000 kuni 140 000 Ukraina sõdurit.</p>'
        + '<h3>Majanduslik kahju</h3>'
        + '<p>Ukraina valitsuse, Maailmapanga, Euroopa Komisjoni ja ÜRO ühise hinnangu järgi oli otsene kahju 2025. aasta lõpuks üle 195 miljardi dollari ja taastamiseks kulub järgmise kümne aasta jooksul ligi 588 miljardit dollarit. Maailmapanga andmetel kahanes Ukraina SKP 2022. aastal 29,1 protsenti.</p>',
      src: ['unRes', 'unVote', 'afpSep25', 'isisSep26', 'hrmmu2025', 'hrmmuJan26', 'hrmmuOct26', 'zonaLosses', 'zel55', 'csisGrinding', 'wbRdna5', 'wbGdp'] },
    loogid: { title: 'Miks Ukraina droonid lendavad Eesti lähedale',
      html: '<p>Venemaa suured naftasadamad Ust-Luga ja Primorsk asuvad Soome lahe ääres, Eesti lähedal. Teel sinna on osa Ukraina droone sattunud Eestisse. 25. märtsil ja 11. novembril seostasid seda rünnakuga Ust-Lugale ka Eesti ministrid. Ülejäänud kolmel juhtumipäeval, mil sadamate ründamisest teadet ei ole, teatas Leningradi oblasti kuberner droonidest oblasti kohal. Uurimiskeskuse CREA andmetel läks 2025. aastal nende sadamate kaudu 42 protsenti Venemaa meritsi eksporditud toornaftast ja naftasaadustest.</p><p class="ui"><button type="button" class="btn" data-map="laht">Soome laht</button> Sihtmärgid kaardil.</p><p>President Volodõmõr Zelenskõi kinnitas, et 21. novembril 2026 ründas Ukraina Soome lahel drooniga ka Vene kaubalaeva Sparta II. Kyiv Independenti andmetel on laevaga varem veetud Venemaa sõjatehnikat.</p><h3>Kuidas Ukraina lööke põhjendab</h3><p>Ukraina vastab rünnakutele löökidega Venemaa sõjatööstusele ja naftasektorile. Zelenskõi on nimetanud neid «kaugsanktsioonideks». Põhjused on järjestatud tähtsuse järgi, nagu seda hindab ülevaate koostaja.</p><ol class="checks"><li><b>Raha.</b> Julgeolekuteenistus SBU ütles 11. detsembril 2026 Ust-Luga kohta, et löögid naftataristule vähendavad Venemaa eelarvetulu ja mõjutavad otse vaenlase võimet sõda jätkata. Sadamate ründamist põhjendab Ukraina peamiselt sellega.</li><li><b>Sõjaväe kütus.</b> Kindralstaabi sõnul jääb pärast lööke naftatöötlemistehastele Venemaa sõjatehnikale vähem kütust.</li><li><b>Vastus Venemaa löökidele.</b> Zelenskõi ütles 12. oktoobril 2026, et kui Venemaa tahab naftatöötlemistehaste ja naftaekspordi ründamise lõppu, peab ta lõpetama löögid Ukraina energiasüsteemile ja elutähtsale taristule.</li><li><b>Surve sõda lõpetada.</b> Kindralstaabi sõnul on löökide eesmärk sundida Venemaad agressiooni lõpetama.</li><li><b>Sõja jõudmine Venemaale.</b> Zelenskõi ütles 30. augustil 2026, et Venemaa peab iga päev tundma, et sõda pöördub sinna tagasi.</li></ol><p>Kindralstaabi teatel tabavad Ukraina droonid ka naftatöötlemistehaseid ja teisi ettevõtteid sügaval Venemaal, näiteks Samaras, Permis ja Omskis.</p><p class="ui"><button type="button" class="btn" data-map="ukraina">Ukraina ja Venemaa</button> Need piirkonnad kaardil.</p><h3>Kas löögid eksporti vähendavad</h3><p>Lühikest aega on mõju olnud suur. CREA andmetel laaditi Ust-Lugas ja Primorskis 23. kuni 31. märtsini 2026, kui löögid sagenesid, 53 protsenti vähem naftat kui samal ajal aasta varem.</p><p>Pikema aja arvud seda ei kinnita. Laevamaakleri Banchero Costa andmetel eksportis Venemaa 2026. aasta jaanuarist novembrini meritsi 10 protsenti rohkem toornaftat kui aasta varem. Oxfordi energiauuringute instituudi sõnul läheb nafta, mis tehastesse ei jõua, tavaliselt maailmaturule. Novembris ammutas Venemaa Rahvusvahelise Energiaagentuuri andmetel aga 760 000 barrelit päevas vähem kui oktoobris. Mõjust eelarvele on juttu vaates «Nafta ja riigieelarve».</p><h3>Venemaa seisukoht</h3><p>Kremli pressiesindaja Peskov nimetas 31. märtsil 2026 lööke Leningradi oblastis terroristlikuks tegevuseks. Venemaa lööke Ukraina energiasüsteemile nimetas president Putin 11. aprillil 2024 vastuseks Venemaa naftatöötlemistehaste ründamisele. 10. detsembril 2026 ütles ta, et Venemaa oli sunnitud õõnestama Ukraina majandust. ÜRO uurimiskomisjoni andmetel algasid ulatuslikud löögid Ukraina energiataristule juba 10. oktoobril 2022.</p><h3>Õigus ja Eesti seisukoht</h3><p>ÜRO inimõiguste ülemvoliniku büroo sõnul ei muutu rajatis seaduslikuks sihtmärgiks ainult sellepärast, et selle tulu rahastab sõda. See kehtib mõlema poole kohta. Humanitaarõiguse järgi võib selline sihtmärk olla sõjaväele kütust andev tehas, kui selle hävitamine annab kindla sõjalise eelise ja rünnak on proportsionaalne.</p><p>Välisminister Margus Tsahkna ütles 27. märtsil 2026: «Ukrainal on õigus enesekaitsele ja õigus vastata Venemaa rünnakutele ning toimunud droonirünnakud sadamate vastu, mida Venemaa kasutab oma sõjamasina rahastamiseks, on osa sellest vastusest.» Samuti ütles ta: «Eesti pole oma õhuruumi kellelegi rünnakute toimepanemiseks avanud.»</p><h3>Ukraina oma droonid</h3><p>Ukraina kaitseministeeriumi andmetel sai armee 2025. aastal 3 miljonit FPV-drooni ja 2026. aasta novembri seisuga toodetakse Ukrainas umbes 10 miljonit drooni aastas. Ukraina mehitamata õhukaitsesüsteemide ülema sõnul tulistati 2026. aasta veebruaris püüdurdroonidega alla iga kolmas hävitatud Venemaa droon. AP andmetel aitab Ukraina ka Pärsia lahe riikidel tõrjuda Iraani droone.</p>',
      src: ['errMichal2503', 'err1111', 'err1202', 'creaApr26', 'zel0628', 'kiSparta', 'sbu1112', 'gs1611', 'zel1210', 'zel3008', 'gs42995', 'gs42981', 'gs42522', 'bancheroDets26', 'oxfNafta', 'ieaOmrDec26', 'kpPeskov', 'mtPutin24', 'kremlin1012', 'coiA81440', 'ohchr091226', 'lieberNafta', 'errTsahkna2703', 'mod1227', 'brave1', 'up0223', 'fortuneGulf'] }
  },
  // the mark on the map «Regioon»
  place: { id: 'ukraina', p: [32.0, 50.7], icon: 'poi', title: 'Ukraina',
    html: '<p>Sõjas Ukraina vastu kasutab Venemaa kaugdroone. AFP kirjutas 2025. aasta oktoobris, et alates 10. maist oli Venemaa saatnud droone Ukraina kohale igal ööl. Washingtonis asuva uurimiskeskuse Institute for Science and International Security arvutuse järgi oli Ukraina õhuväe aruannetes 2025. aastal 54 538 Shahed-tüüpi drooni ja peibutist. Ukraina vastab löökidega Venemaa naftasektorile, ka Soome lahe sadamatele.</p><p class="ui"><button type="button" class="btn" data-topic="ukraina">Droonisõda arvudes</button> <button type="button" class="btn" data-topic="nafta">Nafta ja sõda</button></p>',
    src: ['unRes', 'afpSep25', 'isisSep26'] }
};

/** The two areas of the map «Ukraina». They are administrative borders, not the line of contact. */
export const UA_AREAS = {
  okup: { title: 'Okupeeritud ala',
    html: '<p>Ei ole teada, mitmel päeval oli oktoobris ja novembris droone Donetski, Luhanski, Zaporižžja ja Hersoni oblasti okupeeritud osa kohal. Päevi loendati Venemaa kaitseministeeriumi hommikuste ja õhtuste teadete järgi, kuid neis ei ole neid oblasteid kordagi nimetatud. See ei tähenda, et droone seal ei olnud. Näiteks 15. novembril väitis ministeerium eraldi postituses, et Zaporižžja oblastis tulistati alla rohkem kui 50 Ukraina lennukikujulist drooni. Millises oblasti osas, postitus ei ütle.</p><p>Rinde lähedal ütleks päevade arv vähe ka siis, kui see oleks teada: liugpomme, suurtükituld ega lühimaadroone ei ole loetud ei Ukraina ega Venemaa teadete põhjal.</p><p>Okupeeritud ala on joonistatud nende asulate põhjal, mis olid VIINA andmebaasi järgi 4. detsembril 2026 Venemaa kontrolli all. VIINA (Georgetowni ülikool) võrdleb iga asula kohta viie allika hinnangut ja lähtub enamusest. Need allikad on Vikipeedia kaardid, VIINA enda uudisteandmed, DeepStateMap, ISW ja UAControlMap. Ala on koostatud asulate ümbrusest, seega ei ole selle serv täpne rindejoon.</p><p>Selle ülevaate jaoks tehtud arvutuse järgi on see umbes 20 protsenti Ukraina territooriumist. Russia Matters kirjutas DeepStateMapile viidates, et 29. novembril 2026 kontrollis Venemaa umbes 19 protsenti Ukrainast, sealhulgas Krimmi.</p>',
    src: ['viina', 'rmDec26', 'modRu', 'modRu1511'] },
  krimm: { title: 'Krimm',
    html: '<p>Venemaa annekteeris Krimmi poolsaare 2014. aastal. ÜRO Peaassamblee võttis samal aastal vastu resolutsiooni, mis kinnitab Ukraina territoriaalset terviklikkust ja kuulutab annekteerimiseni viinud referendumi kehtetuks. Poolt hääletas 100 riiki, vastu 11 ja erapooletuks jäi 58. Ülevaate kaartidel on Krimm märgitud Ukraina osana.</p>',
    src: ['pbs1012'] },
  annekt: { title: 'Neli oblastit, mille annekteerimisest Venemaa teatas',
    html: '<p>Venemaa teatas 2022. aasta septembris Donetski, Luhanski, Hersoni ja Zaporižžja oblasti annekteerimisest pärast «referendumeid», mida Ukraina ja lääneriigid peavad näilisteks. ÜRO Peaassamblee mõistis 12. oktoobril 2022 hukka «ebaseadusliku annekteerimise katse» ja nõudis, et Venemaa oma otsused viivitamata tühistaks. Poolt hääletas 143 riiki, vastu 5 ja erapooletuks jäi 35.</p><p>Viirutusega on märgitud nende oblastite halduspiirid, mitte rindejoon.</p>',
    src: ['pbs1012'] }
};

/** Places of the map «Ukraina ja Venemaa», at the level of a city. The nuclear plants on both sides carry what the IAEA
 *  observed, where it did, and each side's own claims about its own plants (the author's decision, 13.12.2026; fifty-
 *  second language pass): the IAEA names no launching party for any drone incident, so no text does. */
export const UA_PLACES = [
  { id: 'ua-kyiv', p: [30.52, 50.45], icon: 'poi', view: 'ukraina', title: 'Kiiev: soojuselektrijaamad',
    html: '<p>ÜRO inimõiguste seiremissiooni andmetel ründasid Venemaa relvajõud 2025. aasta oktoobrist 2026. aasta märtsini Kiievi kolme suurt soojuselektrijaama vähemalt 40 korda. Ligi 95 protsenti linna kolmest miljonist elanikust saab sooja kaugküttest.</p>', src: ['hrmmuEnergy'] },
  { id: 'ua-kharkiv', p: [36.23, 49.99], icon: 'poi', view: 'ukraina', title: 'Harkiv',
    html: '<p>ÜRO inimõiguste seiremissiooni andmetel tabasid Venemaa rünnakud 2025. aasta oktoobrist 2026. aasta veebruarini Harkivi soojuselektrijaama nr 5 vähemalt kuus korda. 2026. aasta oktoobris hukkus Harkivis missiooni andmetel 19 tsiviilisikut ja sai viga 129.</p>', src: ['hrmmuEnergy', 'hrmmuOct26'] },
  { id: 'ua-zaes', p: [34.66, 47.50], icon: 'poi', view: 'ukraina', title: 'Zaporižžja tuumaelektrijaam',
    html: '<p>Venemaa okupeeritud tuumaelektrijaam Enerhodaris. Rahvusvahelise Aatomienergiaagentuuri (IAEA) andmetel kaotas jaam 2026. aasta augustis sõjategevuse tõttu juba 26. korda välise toite ja pidi toetuma varudiiselgeneraatoritele. IAEA meeskond nägi 7. aprillil 2024 6. reaktori kaitsekesta kupli tipus drooni tekitatud kahjustusi; kaitsekesta konstruktsioon kahjustada ei saanud. 30. mail 2026 kinnitas IAEA, et 6. energiaploki turbiinihoones oli auk, mis sobis kokku väikese mehitamata lennuaparaadi tabamusega. Kes droonid saatis, IAEA ei ütle.</p>', src: ['ansZnpp', 'iaeaGov2430', 'iaeaGov2632'] },
  { id: 'ua-chnpp', p: [30.10, 51.39], icon: 'poi', view: 'ukraina', title: 'Tšornobõli tuumaelektrijaam',
    html: '<p>IAEA meeskond kuulis 14. veebruaril 2025 jaamas drooni ja plahvatust ning nägi tabamust purustatud 4. reaktori kohal oleva uue kaitsekatte ülaosas: 87 meetri kõrgusel tekkis umbes 6-meetrine auk ja põleng. IAEA hinnangul pärinesid jäänused väga tõenäoliselt Shahed-tüüpi droonist. Drooni päritolu agentuur ei hinnanud. Radioaktiivseid aineid keskkonda ei paiskunud, kuid IAEA 2025. aasta novembri hinnangu järgi kaotas kaitsekate kaks peamist ohutusfunktsiooni ja vajas kiiret remonti, mida 2026. aasta novembriks tehtud ei olnud. 7. juunil 2026 tabas droon IAEA andmetel keelutsoonis asuvat kasutatud tuumakütuse keskhoidlat ja kahjustas mitut hoonet. Saastet IAEA ei tuvastanud. Ukraina minister ütles IAEA peakonverentsil, et Venemaa korraldas 2025. aasta veebruaris kaitsekatte vastu tahtliku droonirünnaku. Venemaa seisukohta ülevaate koostamisel ei leitud.</p>',
    src: ['iaeaGov2511', 'iaeaGov2607', 'iaeaGov2649', 'iaeaGov2665', 'iaeaGc69or1'] },
  // Russian plants: Russia's own claims, as circulated in IAEA documents; no IAEA assessment of them was read
  { id: 'ru-kursk-npp', p: [35.61, 51.68], icon: 'poi', view: 'ukraina', title: 'Kurski tuumaelektrijaam',
    html: '<p>Venemaa esindaja ütles IAEA peakonverentsil, et 24. augustil 2025 ründasid droonid Kurski tuumaelektrijaama ala. Venemaa noodi järgi, mida IAEA levitab, tõrjuti 25. septembril 2025 elektrooniliste vahenditega Ukraina droon, mis kukkus seejärel Kurski teise tuumaelektrijaama ehitusplatsile, plahvatas ja kahjustas kaablitunnelit. Kiirgusfoon Venemaa teatel ei muutunud. IAEA hinnangut neile juhtumitele ei leitud.</p>',
    src: ['iaeaGc69or9', 'infcirc1318'] },
  { id: 'ru-novovoronezh-npp', p: [39.20, 51.275], icon: 'poi', view: 'ukraina', title: 'Novovoroneži tuumaelektrijaam',
    html: '<p>Venemaa noodi järgi, mida IAEA levitab, tõrjuti 6. oktoobril 2025 elektrooniliste vahenditega Ukraina droon, mis tabas seejärel töötava 6. energiaploki jahutustorni ja plahvatas. Kiirgusfoon Venemaa teatel ei muutunud. IAEA hinnangut sellele ei leitud.</p>',
    src: ['infcirc1321'] },
  { id: 'ru-smolensk-npp', p: [33.24, 54.17], icon: 'poi', view: 'ukraina', title: 'Smolenski tuumaelektrijaam',
    html: '<p>Venemaa esindaja ütles IAEA peakonverentsil, et 12. septembril 2025 põrkas Ukraina droon 125 meetri kõrgusel kokku 3. energiaploki ventilatsioonitoruga ja purustas mitu akent. IAEA hinnangut sellele ei leitud.</p>',
    src: ['iaeaGc69or9'] },
  // the Kerch Strait bridge (sixtieth language pass); the mark stands at the rail arch over the strait
  { id: 'kerch-bridge', p: [36.5054, 45.3087], icon: 'poi', view: 'ukraina', title: 'Kertši väina sild',
    html: '<p>Venemaa ehitas silla Tamani poolsaarelt okupeeritud Krimmi ja avas selle autoliikluseks 2018. aastal. ÜRO Peaassamblee mõistis ehituse ja avamise samal aastal hukka. Sild sai kahjustada 2022. aasta oktoobris veokipommi plahvatuses ja 2023. aasta juulis meredroonide rünnakus. Mõlemast teatas AP ja hiljem nimetas Ukraina julgeolekuteenistus SBU mõlemat oma operatsiooniks. Ukraina kindralstaabi ja presidendi teatel tabasid Ukraina väed silda 17. novembril 2026 droonide ja rakettidega. Vantori satelliidipildid (TWZ) ja Ühendkuningriigi kaitseluure kinnitasid, et autosild varises umbes 225 meetri ulatuses kokku. Venemaa määratud Krimmi juhi Sergei Aksjonovi teatel peatati autoliiklus. Ukraina kindralstaabi teatel muudeti 20. detsembril kasutuskõlbmatuks ka raudteeosa. Aksjonovi sõnul ründas silda üle 200 drooni ja raketi ning liiklus peatati. Detsembri kahjustuste kohta sõltumatut kinnitust ei leitud.</p>',
    src: ['unga73194', 'ap2022Kerch', 'ap2023Kerch', 'sbu19096', 'gs42926', 'zel21848', 'twzKerch', 'ukDiKerch', 'aksenov10189', 'gs43241', 'aksenov10286'] },
  { id: 'ua-kherson', p: [32.62, 46.64], icon: 'poi', view: 'ukraina', title: 'Herson',
    html: '<p>ÜRO inimõiguste seiremissiooni andmetel ründasid Venemaa relvajõud Hersoni linna soojuselektrijaama 2025. aasta novembrist 2026. aasta veebruarini vähemalt kaheksa korda. 14. mail 2026 ründasid kaks lühimaadrooni Hersonis 20 minuti jooksul kahel korral ÜRO sõidukit.</p>', src: ['hrmmuEnergy'] }
];

export function ukraineSources() {
  return [...new Set([...MONTHLY_SRC, ...Object.values(MONTH_NOTES).flatMap((x) => x.src), ...PORT_STRIKES.flatMap((s) => s.src),
    ...Object.values(UKRAINE.overview).flatMap((o) => o.src), ...UKRAINE.place.src, ...Object.values(UA_AREAS).flatMap((x) => x.src), ...UA_PLACES.flatMap((x) => x.src)])];
}
