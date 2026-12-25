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

/** Ukraine's strikes on the Russian oil ports on the Gulf of Finland, as their sources describe them. */
export const PORT_STRIKES = [
  { id: 's250912', date: '2025-09-12', when: '12.09.2025', place: 'Primorsk',
    html: '<p>Kyiv Posti andmetel ründasid Ukraina julgeolekuteenistuse SBU droonid Primorski naftasadamat. Leningradi oblasti kuberneri Aleksandr Drozdenko sõnul puhkes tulekahju laeval ja pumbajaamas ning see kustutati.</p><p>SBU allikas ütles Kyiv Postile, et sellised löögid takistavad naftadollarite jõudmist agressori eelarvesse.</p>',
    src: ['kp59997'] },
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
  label: 'Ukraina',
  modes: [
    { id: 'rynnakud', label: 'Venemaa droonirünnakud' },
    { id: 'loogid', label: 'Löögid Venemaa naftasadamatele' },
    { id: 'tyybid', label: 'Hävitatud droonid tüüpide kaupa' }
  ],
  hint: {
    rynnakud: 'Venemaa saadetud Shahed-tüüpi droonid ja peibutised kuude kaupa 2024. aasta jaanuarist 2026. aasta oktoobrini. Arvud on Ukraina õhuväe aruannetest. Hilisemate kuude arve ülevaate koostamisel ei leitud. Klõpsa tulbal, et lugeda selle kuu kohta.',
    loogid: 'Ülevaate allikates kirjeldatud Ukraina löögid Soome lahe naftasadamatele. Allikad on viimati läbi vaadatud 20. detsembril 2026. Viimane neis kirjeldatud löök oli 11. detsembril 2026. Klõpsa ringil, et lugeda, mida kumbki pool teatas.',
    tyybid: 'Ukraina õhuväe teatel hävitatud Shahed-tüüpi droonid kuude kaupa, 2025. aasta jaanuarist 2026. aasta novembrini. Alates 2026. aasta augustist loendab õhuvägi reaktiivmootoriga droone Shahed-238 eraldi. Nende osakaal on kirjas tulba kohal. Klõpsa tulbal, et näha kuu arve.',
  },
  note: {
    rynnakud: 'Arvud on Ukraina õhuväe igapäevastest aruannetest kokku arvutanud Washingtonis asuv uurimiskeskus Institute for Science and International Security. 2024. aasta arvud on arvutatud varasema meetodiga. Alates 2026. aasta maist ei kata aruanded alati tervet ööpäeva, nii et maist oktoobrini on arvud tegelikust väiksemad.',
    loogid: 'Iga löögi juures on kirjas, kes sellest teatas: Venemaa poolelt Leningradi oblasti kuberner ja Ukraina poolelt ametnikud, lisaks ajakirjanikud. Kummagi poole teateid ei ole ülevaate koostamisel sõltumatult kontrollitud.',
    tyybid: 'Arvud pärinevad õhuväe kuukokkuvõtetest ja käivad hävitatud, mitte välja saadetud droonide kohta. Alates 2026. aasta oktoobrist on kolbmootoriga Shahedide reas ka peibutised Gerbera ja Parodija. Varasematest kokkuvõtetest ei selgu, millises reas peibutised olid. Ülevaate koostamisel ei leitud kuukokkuvõtet 2025. aasta veebruari ja detsembri ning 2026. aasta märtsi ja juuni kohta. Rakette joonisel ei ole, sest hävitatud rakettide arvust ei selgu, mitu raketti lasti. Õhuväe pressiesindaja sõnul lasti 2026. aasta oktoobris umbes 150 ballistilist raketti, kuukokkuvõtte järgi hävitati neist aga 11.',
  },
  typesLabel: 'Ukraina õhuväe teatel hävitatud Shahed-tüüpi droonid kuude kaupa, 2025. aasta jaanuarist 2026. aasta novembrini',
  typeKey: [['all', 'Shahed-tüüpi droonid kokku'], ['piston', 'kolbmootoriga Shahed-131/136 (oktoobrist koos peibutistega)'], ['jet', 'reaktiivsed Shahed-238'], ['s8000', 'S8000 «Banderol»'], ['missing', 'kokkuvõtet ei leitud']],
  typeCard: (r) => (r.missing ? '<p>Selle kuu kokkuvõtet ülevaate koostamisel ei leitud.</p>'
    : r.jet ? `<p>Ukraina õhuväe kuukokkuvõtte järgi hävitati sel kuul ${r.jet.toLocaleString('et-EE')} reaktiivset drooni Shahed-238 ja ${r.piston.toLocaleString('et-EE')} kolbmootoriga drooni Shahed-131/136${r.decoysIn ? ' koos peibutistega Gerbera ja Parodija' : ''}. Reaktiivdroonide osakaal oli ${Math.round(100 * r.jet / (r.jet + r.piston))} protsenti. Lisaks teatas õhuvägi ${r.s8000} hävitatud S8000 «Banderolist».</p>`
    : `<p>Ukraina õhuväe kuukokkuvõtte järgi hävitati sel kuul ${r.all.toLocaleString('et-EE')} Shahed-tüüpi drooni. Tüüpe kokkuvõte ei erista.</p>`),
  typePost: (r) => `Kokkuvõte avaldati ${r.date.slice(8, 10)}.${r.date.slice(5, 7)}.${r.date.slice(0, 4)}.`,
  axisLabel: 'Venemaa saadetud Shahed-tüüpi droonid ja peibutised kuude kaupa, 2024. aasta jaanuarist 2026. aasta oktoobrini',
  strikesLabel: 'Ukraina löögid Soome lahe naftasadamatele, 2025. aasta septembrist 11. detsembrini 2026',
  monthName: ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'],
  monthCard: (n) => `<p>Ukraina õhuväe igapäevastes aruannetes oli sel kuul uurimiskeskuse Institute for Science and International Security arvutuse järgi ${n.toLocaleString('et-EE')} Shahed-tüüpi drooni ja peibutist.</p>`,
  overview: {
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
      html: '<p>Ukraina vastab rünnakutele löökidega Venemaa sõjatööstusele ja naftasektorile. President Zelenskõi nimetas neid «kaugsanktsioonideks» ja ütles, et iga selline löök vähendab Venemaa sõjamasina ressursse. SBU allikas ütles Kyiv Postile, et löögid takistavad naftadollarite jõudmist agressori eelarvesse.</p>'
        + '<p>Venemaa suured naftasadamad Ust-Luga ja Primorsk asuvad Soome lahe ääres, Eesti lähedal. Teel nende sadamate poole on osa Ukraina droone sattunud Eestisse. President Zelenskõi kinnitas, et 21. novembril 2026 ründas Ukraina Soome lahel drooniga Vene kaubalaeva Sparta II. Kyiv Independenti andmetel on laevaga varem veetud Venemaa sõjatehnikat.</p><p class="ui"><button type="button" class="btn" data-map="laht">Soome laht</button> Sihtmärgid kaardil.</p><p>Ukraina kindralstaabi teatel tabavad Ukraina droonid ka naftatöötlemistehaseid ja teisi ettevõtteid Venemaa sügavuses, näiteks Samaras, Permis ja Omskis.</p><p class="ui"><button type="button" class="btn" data-map="ukraina">Ukraina ja Venemaa</button> Need piirkonnad kaardil.</p><h3>Ukraina oma droonid</h3>'
        + '<p>Ukraina kaitseministeeriumi andmetel sai armee 2025. aastal 3 miljonit FPV-drooni ja 2026. aasta novembri seisuga toodetakse Ukrainas umbes 10 miljonit drooni aastas. Ukraina mehitamata õhukaitsesüsteemide ülema sõnul tulistati 2026. aasta veebruaris püüdurdroonidega alla iga kolmas hävitatud Venemaa droon. AP andmetel aitab Ukraina ka Pärsia lahe riike Iraani droonide tõrjel.</p>',
      src: ['zel0628', 'kp59997', 'kiSparta', 'gs42995', 'gs42981', 'gs42522', 'mod1227', 'brave1', 'up0223', 'fortuneGulf'] }
  },
  // the mark on the map «Regioon»
  place: { id: 'ukraina', p: [32.0, 50.7], icon: 'poi', title: 'Ukraina',
    html: '<p>Sõjas Ukraina vastu kasutab Venemaa kaugdroone. AFP kirjutas 2025. aasta oktoobris, et alates 10. maist oli Venemaa saatnud droone Ukraina kohale igal ööl. Washingtonis asuva uurimiskeskuse Institute for Science and International Security arvutuse järgi oli Ukraina õhuväe aruannetes 2025. aastal 54 538 Shahed-tüüpi drooni ja peibutist. Ukraina vastab löökidega Venemaa naftasektorile, ka Soome lahe sadamatele.</p><p class="ui"><button type="button" class="btn" data-topic="ukraina">Vaade «Ukraina»</button></p>',
    src: ['unRes', 'afpSep25', 'isisSep26'] }
};

/** The two areas of the map «Ukraina». They are administrative borders, not the line of contact. */
export const UA_AREAS = {
  okup: { title: 'Okupeeritud ala',
    html: '<p>Ei ole teada, mitmel päeval oli oktoobris ja novembris droone Donetski, Luhanski, Zaporižžja ja Hersoni oblasti okupeeritud osa kohal. Päevi loendati Venemaa kaitseministeeriumi hommikuste ja õhtuste teadete järgi, kuid neis ei ole neid oblasteid kordagi nimetatud. See ei tähenda, et droone seal ei olnud. Näiteks 15. novembril väitis ministeerium eraldi postituses, et Zaporižžja oblastis tulistati alla rohkem kui 50 Ukraina lennukikujulist drooni. Millises oblasti osas, postitus ei ütle.</p><p>Rinde lähedal ütleks päevade arv vähe ka siis, kui see oleks teada: liugpomme, suurtükituld ega lühimaa droone ei ole loetud ei Ukraina ega Venemaa teadete põhjal.</p><p>Okupeeritud ala on joonistatud nende asulate põhjal, mis olid VIINA andmebaasi järgi 4. detsembril 2026 Venemaa kontrolli all. VIINA (Georgetowni ülikool) võrdleb iga asula kohta viie allika hinnangut ja lähtub enamusest. Need allikad on Vikipeedia kaardid, VIINA enda uudisteandmed, DeepStateMap, ISW ja UAControlMap. Ala on koostatud asulate ümbrusest, seega ei ole selle serv täpne rindejoon.</p><p>Selle ülevaate jaoks tehtud arvutuse järgi on see umbes 20 protsenti Ukraina territooriumist. Russia Matters kirjutas DeepStateMapile viidates, et 29. novembril 2026 kontrollis Venemaa umbes 19 protsenti Ukrainast, sealhulgas Krimmi.</p>',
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
