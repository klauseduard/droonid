// Russia's air attacks on Ukraine, as arrows on the maps «Ukraina» and «Regioon»: the directions from which Russia
// launches drones and missiles, as Ukraine's Air Force names them in its statements of the days from
// 1 October to 30 November 2026 (61 days). The Air Force's few evening statements name no drone directions, so counting
// by day, as the Ukrainian arrows do, gives the same numbers. The count is this model's own tally of those statements.
//
// The Air Force gives no drone numbers per direction, so the width of an arrow shows how often a direction was named,
// not how many drones came from it: 54–59 days the width of the Ukrainian approach directions in the regional view,
// 41–46 days narrower, 19–28 days narrower still, fewer than 19 days narrowest. Missiles are thin arrows. The arrows are drawn as the Ukrainian
// approach directions are: a smooth curve, a head in proportion to the width, no outline. Each arrow starts at the town or
// area that the Air Force names, never at a launch site, and its shape and tip are assumptions of this model: they show
// a direction into Ukraine, not a route or a target. A test checks that every arrow starts in Russia or in occupied
// Ukraine and ends in Ukraine outside the occupied area.

/** The half-width of an arrow in km by the days on which a side's statements name it (of 61): the same rule for both sides. */
export const widthKm = (kind, days) => (kind === 'rakett' ? 3.5 : days >= 54 ? 24 : days >= 41 ? 17 : days >= 19 ? 11 : 7);
const arrow = (a) => Object.assign(a, { halfKm: widthKm(a.kind, a.days) });

export const ATTACKS = [
  arrow({
    id: 'orjol', kind: 'droon', days: 59, label: 'Orjol', path: [[36.10, 52.97], [34.4, 51.95], [32.4, 51.0]],
    title: 'Orjol, Venemaa: droonid',
    html: '<p>Ukraina õhuvägi nimetas Orjoli suunda 61 päeva jooksul 59 päeval. Õhuväe teatel tulevad sealt Shahed-tüüpi ründedroonid, droonid Gerbera ja peibutised. Täpset stardipaika õhuvägi ei nimeta.</p>'
      + '<p>Näiteks 16. oktoobri öö kohta teatas õhuvägi 149 droonist, neist 108 reaktiivmootoriga. Need tulid Orjoli, okupeeritud Donetski ja Krimmi Hvardiiske suunalt.</p>',
    src: ['kpszsu', 'kpszsu87296']
  }),
  arrow({
    id: 'hvardiiske', kind: 'droon', days: 59, label: null, path: [[34.02, 45.12], [32.9, 45.95], [31.7, 46.75]],
    title: 'Hvardiiske, okupeeritud Krimm: droonid',
    html: '<p>Ukraina õhuvägi nimetas okupeeritud Krimmis asuva Hvardiiske suunda 61 päeva jooksul 59 päeval. Raadio Vaba Euroopa kirjutas 27. oktoobril 2026, et Ukraina sõjaväe teatel kasutatakse sealset lennuvälja droonirünnakuteks peaaegu iga päev. Vaatlejate sõnul on satelliidipildil näha uut taristut, mis on seotud droonide startimisega.</p>'
      + '<p>Krimmist nimetas õhuvägi 12 päeval ka Tšauda neeme ja kolmel päeval raketirünnakuid.</p>',
    src: ['kpszsu', 'kpszsu97092', 'rferlHvard']
  }),
  arrow({
    id: 'donetsk', kind: 'droon', days: 54, label: null, path: [[37.80, 48.02], [36.7, 48.3], [35.6, 48.5]],
    title: 'Okupeeritud Donetsk: droonid',
    html: '<p>Ukraina õhuvägi nimetas okupeeritud Donetski suunda 61 päeva jooksul 54 päeval. Business Insider kirjutas 12. märtsil 2026 satelliidipiltidele viidates, et Donetski lennujaama lisandus kaks stardirelssi ja neid on seal kokku kaheksa.</p>',
    src: ['kpszsu', 'kpszsu82542', 'biDonetsk']
  }),
  arrow({
    id: 'kursk', kind: 'droon', days: 46, label: 'Kursk', path: [[36.19, 51.73], [35.4, 51.0], [34.7, 50.4]],
    title: 'Kursk, Venemaa: droonid ja ballistilised raketid',
    html: '<p>Ukraina õhuvägi nimetas Kurski suunda 61 päeva jooksul 46 päeval. Kurski oblastist lasti õhuväe teatel 9 päeval ka ballistilisi rakette. Satelliidipiltidega kinnitatud Shahedi stardipaika Kurski juures ülevaate koostamisel ei leitud.</p>',
    src: ['kpszsu', 'kpszsu92274', 'kpszsu99285']
  }),
  arrow({
    id: 'primorsko', kind: 'droon', days: 42, label: 'Primorsko-Ahtarsk', path: [[38.17, 46.05], [36.7, 46.9], [35.3, 47.85]],
    title: 'Primorsko-Ahtarsk, Venemaa: droonid',
    html: '<p>Ukraina õhuvägi nimetas Primorsko-Ahtarski suunda 61 päeva jooksul 42 päeval. Primorsko-Ahtarsk asub Venemaal Krasnodari krais Aasovi mere ääres. Väljaanne Militarnyi kirjutas 31. jaanuaril 2026 satelliidipildile viidates, et piirkonnas on kaheksa statsionaarset stardiseadet.</p>',
    src: ['kpszsu', 'kpszsu84253', 'militarnyiPA']
  }),
  arrow({
    id: 'millerovo', kind: 'droon', days: 41, label: 'Millerovo', path: [[40.39, 48.92], [38.6, 49.25], [36.7, 49.5]],
    title: 'Millerovo, Venemaa: droonid',
    html: '<p>Ukraina õhuvägi nimetas Millerovo suunda 61 päeva jooksul 41 päeval: oktoobris 14 ja novembris 27 päeval. Millerovo asub Venemaal Rostovi oblastis. Väljaanne Militarnyi kirjutas 5. veebruaril 2026 satelliidipildile viidates, et Millerovo lennuväljale ehitatakse Shahedi droonide hoidlaid.</p>',
    src: ['kpszsu', 'kpszsu100252', 'militarnyiExpand']
  }),
  arrow({
    id: 'satalovo', kind: 'droon', days: 28, label: 'Šatalovo', path: [[32.48, 54.34], [32.95, 52.85], [31.5, 51.4]],
    title: 'Šatalovo, Venemaa: droonid',
    html: '<p>Ukraina õhuvägi nimetas Šatalovo suunda 61 päeva jooksul 28 päeval. Šatalovo lennuväli asub Venemaal Smolenski oblastis. Väljaanne Militarnyi kirjutas 5. veebruaril 2026 satelliidipildile viidates, et sealset Shahedi stardipaika laiendatakse ja korraga saab sealt startida vähemalt 22 drooni.</p>',
    src: ['kpszsu', 'kpszsu83855', 'militarnyiExpand']
  }),
  arrow({
    id: 'brjansk', kind: 'droon', days: 19, label: 'Brjansk', path: [[34.37, 53.24], [33.4, 52.4], [32.6, 51.65]],
    title: 'Brjansk, Venemaa: droonid ja ballistilised raketid',
    html: '<p>Ukraina õhuvägi nimetas Brjanski suunda 61 päeva jooksul 19 päeval. Brjanski oblastist lasti õhuväe teatel ballistilisi rakette sagedamini kui kusagilt mujalt: 13 päeval. Kyiv Independent kirjutas 2025. aasta septembris, et Brjanski oblastis Navljas on droonide stardipaik; 2026. aasta oktoobris ja novembris õhuvägi Navljat ei nimetanud.</p>',
    src: ['kpszsu', 'kpszsu95898', 'kpszsu85926', 'kiNavlya']
  }),
  arrow({
    id: 'vologda', kind: 'rakett', days: 3, label: null, path: [[39.89, 59.22], [36.8, 56.2], [33.8, 53.0], [31.7, 50.7]],
    title: 'Vologda oblasti õhuruum: tiibraketid',
    html: '<p>Õhust lastavad tiibraketid Kh-101 tulevad Ukraina õhuväe teatel Vologda oblasti õhuruumist. Seda suunda nimetas õhuvägi kolmel päeval. 20. novembri öö kohta teatas õhuvägi 84 tiibraketist, mis lasti Vologda oblastist ja Mustalt merelt.</p>',
    src: ['kpszsu', 'kpszsu97713']
  }),
  arrow({
    id: 'voronez', kind: 'rakett', days: 9, label: 'Voronež', path: [[39.20, 51.66], [37.8, 50.8], [36.45, 50.1]],
    title: 'Voroneži oblast: ballistilised raketid',
    html: '<p>Ballistilisi rakette Iskander-M ja KN-23 lasti Ukraina õhuväe teatel Voroneži oblastist 9 päeval 61-st.</p>',
    src: ['kpszsu', 'kpszsu91428']
  }),
  arrow({
    id: 'rostov', kind: 'rakett', days: 9, label: 'Rostov', path: [[39.72, 47.22], [37.9, 48.0], [36.1, 48.55]],
    title: 'Rostovi oblast: ballistilised raketid',
    html: '<p>Ballistilisi rakette lasti Ukraina õhuväe teatel Rostovi oblastist 9 päeval 61-st, muu hulgas Taganrogi ja Millerovo juurest.</p>',
    src: ['kpszsu', 'kpszsu86369', 'kpszsu90990', 'kpszsu94783']
  })
];

/** The paragraph in the panel of the maps «Ukraina» and «Regioon»: what the arrows show, and what they do not. */
export const ATTACKS_TEXT = {
  ukraina: '<p>Oranžid nooled näitavad suundi, kust Venemaa Ukraina õhuväe teatel droone ja rakette Ukraina pihta saadab. Hommikustes kokkuvõtetes nimetab õhuvägi suunad. Selle ülevaate jaoks tehtud loenduse järgi nimetati 2026. aasta oktoobris ja novembris kõige laiemate noolte suundi peaaegu iga päev. Noole laius ei näita droonide arvu, sest õhuvägi suundade kaupa arve ei anna. Noole kuju ja ots on tinglikud: need näitavad suunda Ukraina poole, mitte teekonda ega sihtmärki. Kitsad nooled on raketid. Klõpsa noolel, et lugeda, mida õhuvägi selle suuna kohta teatas.</p>'
    + '<p>Washingtonis asuva uurimiskeskuse Institute for Science and International Security arvutuse järgi oli Ukraina õhuväe aruannetes 2026. aasta oktoobris 6148 Venemaa saadetud Shahed-tüüpi drooni ja peibutist. Venemaa kaitseministeerium teatas samadel öödel täppisrelvadega antud löökidest ja nimetas sihtmärke, näiteks 17. novembril ettevõtteid Kiievis ja Zaporižžjas, kuid mitte stardipaiku.</p>',
  regioon: '<p>Oranžid nooled lõunas näitavad suundi, kust Venemaa saatis 1. oktoobrist 30. novembrini 2026 Ukraina õhuväe teatel droone ja rakette Ukraina pihta. Neid näeb lähemalt kaardil «Ukraina ja Venemaa». Washingtonis asuva uurimiskeskuse Institute for Science and International Security arvutuse järgi oli Ukraina õhuväe aruannetes 2026. aasta oktoobris 6148 Venemaa saadetud Shahed-tüüpi drooni ja peibutist. Oranžid märgid Lätis, Leedus, Poolas ja Soomes tähistavad Vene droone ja rakette, mis on nendesse riikidesse jõudnud. Viimane juhtum oli 23. detsembril 2026: Soome hävitaja tulistas alla lennuvahendi, mis oli Soome valitsuse teatel väga tõenäoliselt Venemaa tiibrakett Kh-101.</p>',
  src: ['kpszsu', 'isisOct26', 'modRu1711', 'fiTpUtva2512']
};
