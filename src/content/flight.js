// The texts of «Lennu kulg»: one flight that the reader takes forward. Every step is a run of the page's own simulation
// (src/app/flight.js). The branches are chosen examples and not a list of all that can happen; the texts say so, name what
// can go otherwise, and never give a share, because the number of examples says nothing about how often a thing happens.
// Russia's air defence, the jamming area and the ways are invented for the drawing. No radar is shown here: a reader can
// change the way of the flight, and a view that showed where a radar loses a drone would teach how to pass it.

/** The steps. row: the name in the list of examples, where it differs from the title. more: the parts of CHAIN
 *  (mechanism.js) that open under the step. flight: the example flight of the map that is closest to the step. */
export const STEPS = {
  start: {
    title: 'Enne starti',
    text: 'Droonile antakse ette teekond: teekonnapunktid, mille järgi ta lendab. Selles näites on sihtmärk Ust-Luga sadam, mis asub Eesti piirist umbes 30 kilomeetri kaugusel.',
    basis: 'See on näidislend. Teekond ja kiirus on näite jaoks valitud ega pärine ühestki tegelikust juhtumist.', src: [], more: [1], next: ['vale', 'teel']
  },
  vale: {
    title: 'Üks teekonnapunkt on vale',
    text: 'Navigatsioon töötab laitmatult ja droon lendab täpselt sinna, kuhu kästi.',
    after: ({ km, enters }) => `Punkt on praegu ${km} kilomeetri kaugusel õigest kohast ja ${enters ? 'teekond kulgeb läbi Eesti õhuruumi.' : 'teekond jääb Eesti õhuruumist välja.'}`,
    tip: 'Nihuta kaardil punast punkti ja vaata, millal teekond Eesti õhuruumi ulatub.',
    end: ({ enters }) => (enters ? 'Läbis Eesti õhuruumi' : 'Eesti õhuruumi ei sattunud'),
    other: 'Viga võib olla ka teekonna mõnes teises kohas ja viia drooni hoopis teise suunda.',
    basis: 'Kaitseminister Martin Herem nimetas võimaliku põhjusena seadistusviga. Ühegi tegeliku juhtumi kohta ei ole teada, et selle põhjus oli seadistusviga.', src: ['err1202'], more: [1], flight: 'seadistus'
  },
  teel: {
    title: 'Droon on teel', row: 'Teekond on õige, droon stardib',
    text: 'Droon määrab oma asukoha satelliitide signaali järgi. Üldjuhul ei ole inimest, kes teda kogu lennu ajal juhiks.',
    basis: 'Asukoha määramise ja side selgitus on ülevaate enda koostatud. Allikad on allpool avatavates osades. Lend ise on näide.', src: [], more: [2, 3], next: ['segamine', 'volts', 'tabamus', 'sihtmark']
  },
  sihtmark: {
    title: 'Lend kulgeb plaanipäraselt',
    text: 'Satelliitsignaal on kogu aeg olemas ja droon lendab teekonnapunktist teekonnapunkti.',
    after: 'Droon jõudis Ust-Luga sadamani ega sattunud Eesti õhuruumi. Narvast möödus ta paarikümne kilomeetri kauguselt.',
    end: 'Jõudis sihtmärgini', other: 'Droon ei pruugi sihtmärgini jõuda ka siis, kui signaal on olemas: õhutõrje võib ta näiteks alla tulistada.',
    basis: 'Arvutatud näide.', src: [], more: [], flight: 'plaan'
  },
  segamine: {
    title: 'Signaali segatakse',
    text: 'Satelliitsignaal kaob ja droon ei tea enam täpselt, kus ta on. Ta arvutab oma asukohta pöörete ja kiirenduste järgi ning usub, et on endiselt õigel teekonnal.',
    after: ({ deg, noticed }) => (deg === 0 ? 'Suunaviga ei ole ja droon püsib ka signaalita õigel teekonnal.' : noticed ? 'Tegelikult viib suunaviga teda iga minutiga teekonnast kaugemale.' : 'Tegelikult viib suunaviga teda iga minutiga natuke kõrvale.'),
    other: 'Signaal ei pruugi taastuda ja droon võib kõrvale kalduda ka teisele poole.', slide: true,
    basis: 'Kaitseväe hinnangul eksivad droonid teelt peamiselt Venemaa elektroonilise sõjapidamise tõttu ja segamine on osa sellest. See, kuidas droon signaalita oma asukohta arvutab, on ülevaate enda selgitus. Segamisala asukoht ja suunavea suurus on oletused.', src: ['kv0412'], more: [4], flight: 'segamine', next: ({ noticed }) => (noticed ? ['tagasi', 'triiv'] : ['vaike'])
  },
  vaike: {
    title: 'Suunaviga on väike',
    text: ({ deg }) => (deg === 0 ? 'Droon on ka ilma signaalita õigel teekonnal.' : 'Droon on teekonnast ainult natuke kõrval.'),
    after: ({ deg }) => (deg === 0 ? 'Kui signaal taastus, lendas ta edasi sihtmärgini.' : 'Kui signaal taastus, parandas ta kurssi ja lendas sihtmärgini.'),
    end: 'Jõudis sihtmärgini', other: 'Piiri lähedal võib ka väike viga drooni Eestisse viia.',
    basis: 'Lend on arvutatud näide. Kui suur suunaviga tegelikult tekib, ei ole teada.', src: [], more: [4]
  },
  tagasi: {
    title: 'Droon otsib sihtmärki uuesti',
    text: 'Signaal taastub ja droon avastab, et on teekonnast kõrval.',
    after: 'Droon lendas uuesti sihtmärgi poole. Eesti õhuruumi ta ei sattunud.',
    end: 'Jõudis sihtmärgini', other: 'Droon võib teel uuesti segamisalasse sattuda.',
    basis: 'Kaitseväe hinnangul võib segajast eemale jõudnud droon hakata uuesti otsima oma varasemat sihtmärki. Lend on arvutatud näide.', src: ['kv0412'], more: [6]
  },
  triiv: {
    title: 'Ettearvamatu suund', row: 'Droon võtab ettearvamatu suuna',
    text: 'Signaal taastub, kuid droon ei pöördu õigele teekonnale tagasi.',
    after: 'Droon lendas üle Peipsi järve Eestisse, kuigi tema sihtmärk oli Ust-Luga. Näide lõpeb, kui droon on veel õhus: kuhu ta edasi lendab, ei ole teada.',
    end: 'Sattus Eestisse, edasine teadmata', other: 'Droon võib lennata ükskõik mis suunas, ka Eestist eemale.', alert: true,
    basis: 'Kaitseväe hinnangul võib segajast eemale jõudnud droon võtta ettearvamatu suuna. Miks ta sellise suuna võtab ja mis temast edasi saab, ei ole selle ülevaate allikates kirjas. Suund ja näite lõpuhetk on valitud.', src: ['kv0412'], more: [6], flight: 'segamine'
  },
  volts: {
    title: 'Droon saab võltsitud signaali',
    text: 'Võltsitud signaal ütleb droonile, et ta on mujal. Droon usub seda ja parandab kurssi.',
    after: 'Droon pööras vales suunas. Seal, kus ta arvas sihtmärgi olevat, sööstis ta alla ja kukkus Eesti ranniku lähedal merre.',
    end: 'Kukkus Eesti vetesse', other: 'Võltsitud signaal võib viia drooni ka mujale, näiteks Eestist eemale.',
    basis: 'Kaitsevägi räägib elektroonilisest sõjapidamisest ja kaitseminister Martin Herem elektroonilisest mõjust üldiselt. Koht, kus droon võltsitud signaali saab, ja nihke suurus on oletused.', src: ['kv0412', 'err1202'], more: [4], flight: 'voltsimine'
  },
  tabamus: {
    title: 'Õhutõrje tabab drooni',
    text: 'Droon jõuab Venemaa õhutõrje laskeulatusse.',
    after: 'Droon sai pihta, kuid ei hävinud. Kahjustatud droon ei suutnud enam kurssi hoida, kaldus Eesti poole ja kukkus alla.',
    end: 'Kukkus Eestisse', other: 'Tabatud droon võib ka kohe hävida või kukkuda alla Venemaal.', alert: true,
    basis: 'Kaitseminister Martin Herem nimetas võimaliku põhjusena õhutõrje kineetilist mõju ehk tabamust. See, kuidas kahjustatud droon käitub, on oletus.', src: ['err1202'], more: [5], flight: 'tabamus'
  },
  koik: {
    title: 'Kuus näidet ühel kaardil',
    text: 'Kõik kuus lendu algavad samast kohast ja kõigi sihtmärk on Ust-Luga, mitte Eesti. Näited on valitud nii, et oleks näha, kuidas droon võib Eestisse sattuda.',
    tip: 'Klõpsa real, et see lend kaardil esile tõsta.',
    basis: 'Näidete järgi ei saa öelda, kui sageli droonid tegelikult Eestisse satuvad.', src: [], more: []
  }
};

/** The list of examples as a tree: the step and its depth. «vaike» joins it when the reader has made the error small. */
export const TREE = [['start', 0], ['vale', 1], ['teel', 1], ['segamine', 2], ['tagasi', 3], ['triiv', 3], ['volts', 2], ['tabamus', 2], ['sihtmark', 2]];
/** The steps that lie before a step. */
export const WAY_TO = { start: [], vale: ['start'], teel: ['start'], segamine: ['start', 'teel'], tagasi: ['start', 'teel', 'segamine'], triiv: ['start', 'teel', 'segamine'], vaike: ['start', 'teel', 'segamine'],
  volts: ['start', 'teel'], tabamus: ['start', 'teel'], sihtmark: ['start', 'teel'], koik: ['start'] };

/** The six ways on one map. at: the minute at which the number stands on the way; ee: whether it reaches Estonia. */
export const WAYS = [
  { step: 'sihtmark', at: 104, ee: false, text: 'Lend kulgeb plaanipäraselt', end: 'jõudis sihtmärgini' },
  { step: 'vale', at: 88, ee: true, text: 'Üks teekonnapunkt on vale', end: 'läbis Eesti õhuruumi' },
  { step: 'tagasi', at: 72, ee: false, text: 'Signaali segatakse, droon otsib sihtmärki uuesti', end: 'jõudis sihtmärgini' },
  { step: 'triiv', at: 92, ee: true, text: 'Signaali segatakse, droon võtab ettearvamatu suuna', end: 'sattus Eestisse, edasine teadmata' },
  { step: 'volts', at: 119, ee: true, text: 'Droon saab võltsitud signaali', end: 'kukkus Eesti vetesse' },
  { step: 'tabamus', at: 108, ee: true, text: 'Õhutõrje tabab drooni', end: 'kukkus Eestisse' }
];

/** Words of the view: the panel, the controls and the marks on the map. */
export const FLIGHT = {
  eyebrow: 'Lennu kulg', choose: 'Vali, mis näites edasi juhtub', others: 'Vaata teisi näiteid',
  few: 'Need on valitud näited. Tegelikult on võimalusi rohkem ja põhjusi võib korraga olla mitu.',
  all: 'Vaata kõiki kuut näidet ühel kaardil', otherwise: 'Võib minna ka teisiti.', slider: 'Suunaviga segamise ajal',
  here: 'oled siin', seen: 'vaadatud', basis: 'Allikad ja oletused', more: 'Loe lähemalt',
  again: '↻ Vaata uuesti', toEnd: 'Lõpuni »', restart: '⟲ Algusest', list: '☰ Näited',
  openMap: 'Näidislend kaardil', openMapNote: 'Sarnane lend suurel kaardil koos Eesti õhupildi, ohuteavituse ja hävitajatega.', alertMore: 'Mida ohuteavitus tähendab',
  illustration: 'Illustratsioon: lennud ja märgitud alad on välja mõeldud', aria: 'Lihtsustatud kaart: ühe drooni lend',
  signal: 'Satelliitsignaal', signals: ['olemas', 'kadunud', 'võltsitud'], error: 'Asukohaviga', noError: 'puudub', inside: 'Eesti õhuruumis',
  insideNow: ['ei', 'jah'], insideEnd: { never: 'ei olnud', was: 'oli', still: 'jah', fell: 'kukkus alla' }, alert: 'Ohuteavitus näites:',
  grip: 'Vale teekonnapunkt: nihuta nooleklahvidega',
  map: { ee: 'EESTI', ru: 'VENEMAA', lv: 'LÄTI', peipsi: 'Peipsi', narva: 'Narva', target: 'Ust-Luga', right: 'õige koht', wrong: 'vale punkt', jam: 'segamisala', spoof: 'võltsitud signaal', ad: 'Venemaa õhutõrje',
    hit: 'sai pihta', entered: 'sisenes Eestisse', arrived: 'jõudis sihtmärgini', fell: 'kukkus alla', fellSea: 'kukkus merre', here: 'tegelik asukoht', believes: ['siin arvab', 'droon end olevat'], unknown: 'edasi ei ole teada' }
};
