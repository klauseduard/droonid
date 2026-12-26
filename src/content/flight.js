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
    text: 'Droonile antakse kaasa teekond: punktid, mille järgi ta lendab. Sihtmärk on siin Ust-Luga sadam, umbes 30 kilomeetrit Eesti piirist.',
    basis: 'Näitlik lend. Teekond ja kiirus on valitud, mitte ühestki päris juhtumist.', src: [], more: [1], next: ['vale', 'teel']
  },
  vale: {
    title: 'Üks teekonnapunkt on vale',
    text: 'Navigatsioon töötab laitmatult ja droon lendab täpselt sinna, kuhu kästi.',
    after: ({ km, enters }) => `Punkt on praegu ${km} kilomeetrit õigest kohast eemal ja ${enters ? 'tee viib läbi Eesti õhuruumi.' : 'tee ei puuduta Eesti õhuruumi.'}`,
    tip: 'Nihuta punast punkti kaardil ja vaata, millal tee Eestisse ulatub.',
    end: ({ enters }) => (enters ? 'Läbis Eesti õhuruumi' : 'Eestisse ei jõudnud'),
    other: 'Viga võib olla ka mujal teekonnas ja viia drooni hoopis teise suunda.',
    basis: 'Kaitseminister Martin Herem on nimetanud seadistusviga võimaliku põhjusena. Ühegi päris juhtumi kohta ei ole teada, et see nii oli.', src: ['err1202'], more: [1], flight: 'seadistus'
  },
  teel: {
    title: 'Droon on teel', row: 'Teekond on õige, droon stardib',
    text: 'Satelliidid näitavad droonile, kus ta on. Inimest, kes teda kogu tee juhiks, üldjuhul ei ole.',
    basis: 'Asukoht satelliitide järgi ja side puudumine: allikate järgi. Lend: näitlik.', src: ['errNewsGNSS'], more: [2, 3], next: ['segamine', 'volts', 'tabamus', 'sihtmark']
  },
  sihtmark: {
    title: 'Midagi ei juhtu',
    text: 'Signaal on kogu aeg olemas ja droon lendab punktist punkti.',
    after: 'Droon jõudis Ust-Lugasse ega sattunud Eesti õhuruumi. Narvast möödus ta paarikümne kilomeetri kauguselt.',
    end: 'Jõudis sihtmärgini', other: 'Ka siis ei pruugi droon sihtmärgini jõuda, näiteks kui õhutõrje selle alla tulistab.',
    basis: 'Arvutatud näide.', src: [], more: [], flight: 'plaan'
  },
  segamine: {
    title: 'Signaali segatakse',
    text: 'Droon ei tea enam, kus ta on. Ta arvutab oma asukohta pöörete ja kiirenduste järgi ning arvab, et on endiselt teel.',
    after: ({ deg, noticed }) => (deg === 0 ? 'Suunaviga ei ole ja droon püsib ka signaalita õigel teel.' : noticed ? 'Tegelikult kaldub ta iga minutiga kaugemale kõrvale.' : 'Tegelikult kaldub ta iga minutiga natuke kõrvale.'),
    other: 'Signaal ei pruugi tagasi tulla ja droon võib kalduda ka teisele poole.', slide: true,
    basis: 'Kaitseväe hinnangul on segamine peamine põhjus, miks droonid eksivad. Segamisala koht ja suunaviga on oletus.', src: ['kv0412'], more: [4], flight: 'segamine', next: ({ noticed }) => (noticed ? ['tagasi', 'triiv'] : ['vaike'])
  },
  vaike: {
    title: 'Väike viga',
    text: ({ deg }) => (deg === 0 ? 'Droon püsis ka ilma signaalita õigel teel.' : 'Droon oli teest ainult natuke kõrval.'),
    after: ({ deg }) => (deg === 0 ? 'Kui signaal tagasi tuli, lendas ta edasi sihtmärgini.' : 'Kui signaal tagasi tuli, parandas ta kurssi ja lendas sihtmärgini.'),
    end: 'Jõudis sihtmärgini', other: 'Piiri lähedal võib ka väike viga drooni Eestisse viia.',
    basis: 'Arvutatud näide. Kui suur viga päriselt tekib, ei ole teada.', src: [], more: [4]
  },
  tagasi: {
    title: 'Droon otsib sihtmärki uuesti', row: 'Droon leiab sihtmärgi uuesti',
    text: 'Signaal on tagasi ja droon saab aru, et on kõrvale kaldunud.',
    after: 'Droon lendas uuesti sihtmärgi poole. Eesti õhuruumi ta ei jõudnud.',
    end: 'Jõudis sihtmärgini', other: 'Droon võib teel uuesti segamisalasse sattuda.',
    basis: 'Kaitseväe hinnangul võib droon pärast segamist oma sihtmärki uuesti otsida. Lend on arvutatud näide.', src: ['kv0412'], more: [6]
  },
  triiv: {
    title: 'Ettearvamatu suund',
    text: 'Signaal on tagasi, aga droon ei võta õiget suunda.',
    after: 'Droon lendas üle Peipsi Eestisse, kuigi keegi teda siia ei saatnud. Kuhu ta edasi lendab, ei ole ette teada.',
    end: 'Jõudis Eestisse, edasine teadmata', other: 'Suund võib olla ükskõik milline, ka Eestist eemale.', alert: true,
    basis: 'Kaitseväe hinnangul võib droon pärast segamist võtta ettearvamatu suuna. Miks ta just sellise suuna võtab ja mis temast edasi saab, meie allikates kirjas ei ole. Siinne suund on valitud ja lend jääb pooleli.', src: ['kv0412'], more: [6], flight: 'segamine'
  },
  volts: {
    title: 'Signaal võltsitakse',
    text: 'Võltsitud signaal ütleb droonile, et ta on mujal. Droon usub seda ja parandab kurssi.',
    after: 'Parandus viis drooni kõrvale. Sihtmärgi asemel kukkus ta merre Eesti ranniku lähedal.',
    end: 'Kukkus Eesti vetesse', other: 'Võltsitud signaal võib viia drooni ka mujale, näiteks Eestist eemale.',
    basis: 'Kaitsevägi ja kaitseminister räägivad elektroonilisest mõjust üldiselt. Võltsimise koht ja ulatus on oletus.', src: ['kv0412', 'err1202'], more: [4], flight: 'voltsimine'
  },
  tabamus: {
    title: 'Õhutõrje tabab drooni',
    text: 'Droon jõuab Venemaa õhutõrje ulatusse.',
    after: 'Droon sai pihta, aga ei hävinud. Kahjustatud droon ei hoidnud enam kurssi, kaldus Eesti poole ja kukkus maha.',
    end: 'Kukkus Eestisse', other: 'Tabatud droon võib ka kohe hävida või kukkuda alla Venemaal.', alert: true,
    basis: 'Kaitseminister on nimetanud õhutõrje tabamust võimaliku põhjusena. See, kuidas kahjustatud droon käitub, on oletus.', src: ['err1202'], more: [5], flight: 'tabamus'
  },
  koik: {
    title: 'Kuus näidet ühel kaardil',
    text: 'Kõik kuus lendu algavad samast kohast ja kõigi sihtmärk on Ust-Luga, mitte Eesti. Näited on valitud nii, et oleks näha, kuidas droon võib Eestisse sattuda.',
    tip: 'Vajuta reale, siis tõuseb see tee kaardil esile.',
    basis: 'Need on näited, mitte tõenäosused. Nende järgi ei saa öelda, kui sageli droon päriselt Eestisse satub.', src: [], more: []
  }
};

/** The list of examples as a tree: the step and its depth. «vaike» joins it when the reader has made the error small. */
export const TREE = [['start', 0], ['vale', 1], ['teel', 1], ['segamine', 2], ['tagasi', 3], ['triiv', 3], ['volts', 2], ['tabamus', 2], ['sihtmark', 2]];
/** The steps that lie before a step. */
export const WAY_TO = { start: [], vale: ['start'], teel: ['start'], segamine: ['start', 'teel'], tagasi: ['start', 'teel', 'segamine'], triiv: ['start', 'teel', 'segamine'], vaike: ['start', 'teel', 'segamine'],
  volts: ['start', 'teel'], tabamus: ['start', 'teel'], sihtmark: ['start', 'teel'], koik: ['start'] };

/** The six ways on one map. at: the minute at which the number stands on the way; ee: whether it reaches Estonia. */
export const WAYS = [
  { step: 'sihtmark', at: 104, ee: false, text: 'Mitte midagi ei juhtu', end: 'jõudis sihtmärgini' },
  { step: 'vale', at: 88, ee: true, text: 'Üks teekonnapunkt on vale', end: 'läbis Eesti õhuruumi' },
  { step: 'tagasi', at: 72, ee: false, text: 'Signaali segatakse, droon leiab tee tagasi', end: 'jõudis sihtmärgini' },
  { step: 'triiv', at: 92, ee: true, text: 'Signaali segatakse, droon võtab ettearvamatu suuna', end: 'jõudis Eestisse, edasine teadmata' },
  { step: 'volts', at: 119, ee: true, text: 'Signaal võltsitakse', end: 'kukkus Eesti vetesse' },
  { step: 'tabamus', at: 108, ee: true, text: 'Õhutõrje tabab drooni', end: 'kukkus Eestisse' }
];

/** Words of the view: the panel, the controls and the marks on the map. */
export const FLIGHT = {
  eyebrow: 'Lennu kulg', choose: 'Vali, mis näites edasi juhtub', others: 'Vaata teisi näiteid',
  few: 'Need on valitud näited. Tegelikult on võimalusi rohkem ja mitu põhjust võib ka kokku langeda.',
  all: 'Vaata kõiki kuut näidet ühel kaardil', otherwise: 'Võib minna ka teisiti.', slider: 'Suunaviga segamise ajal',
  here: 'oled siin', seen: 'vaadatud', basis: 'Allikas ja oletus', more: 'Loe lähemalt',
  again: '↻ Vaata uuesti', toEnd: 'Lõpuni »', restart: '⟲ Algusest', list: '☰ Näited',
  openMap: 'Näidislend kaardil', openMapNote: 'Sarnane lend suurel kaardil koos Eesti õhupildi, ohuteavituse ja hävitajatega.', alertMore: 'Mida ohuteavitus tähendab',
  illustration: 'Illustratsioon: lennud ja segamisala on välja mõeldud', aria: 'Lihtsustatud kaart ühe drooni lennust',
  signal: 'Satelliitsignaal', signals: ['olemas', 'kadunud', 'võltsitud'], error: 'Droon eksib oma asukohas', noError: 'ei eksi', inside: 'Eesti õhuruumis',
  insideNow: ['ei', 'jah'], insideEnd: { never: 'ei käinud', was: 'käis', still: 'jah', fell: 'kukkus alla' }, alert: 'Ohuteavitus näites:',
  grip: 'Vale teekonnapunkt: nihuta nooleklahvidega',
  map: { ee: 'EESTI', ru: 'VENEMAA', lv: 'LÄTI', peipsi: 'Peipsi', narva: 'Narva', target: 'Ust-Luga', right: 'õige koht', wrong: 'vale punkt', jam: 'segamisala', spoof: 'võltsitud signaal', ad: 'Venemaa õhutõrje',
    hit: 'sai pihta', entered: 'siit Eestisse', arrived: 'jõudis kohale', fell: 'kukkus alla', fellSea: 'kukkus merre', here: 'siin droon on', believes: ['siin arvab', 'droon end olevat'], unknown: 'edasi ei ole teada' }
};
