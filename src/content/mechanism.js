// The topic «Kuidas droon teab, kus ta on»: how a long-range drone is programmed, how it knows its position, whom it
// talks to, and what can divert it. Text of this model, written from the sources named in each part; the author's own
// explanation of navigation is in navigation.js and is quoted, not rewritten.
// New public text: it needs the author's approval before a public release.

import { NAV_ANTENNA, NAV_LINK, NAV_PLAN, NAV_POSITION } from './navigation.js';

export const MECH_TITLE = 'Kaugdroon lendab ette antud teekonda ja teab oma asukohta täpselt ainult seni, kuni teda ei segata.';

export const MECH_LEAD = '<p>Kaugmaa ründedroonil ei ole enamasti lennu ajal pilooti: otsused on tehtud enne starti. Lennu ajal sõltub droon sellest, kas ta teab, kus ta on.</p><p class="ui">Joonisel on lennu kulg stardist sihtmärgini. Klõpsa numbril joonisel või allpool, et lugeda, mis selles kohas toimub.</p>';

/** Short texts of the topic views «Lennu kulg», «Drooni sees» and «Süüdistused». */
export const TOPIC_TEXT = {
  toInside: '<p class="ui"><button type="button" class="btn" data-topic="sees">Drooni sees</button> Viis näidislendu drooni seest vaadatuna.</p>',
  claimsHint: 'Igal väitel ja vastusel on seal oma märk. Klõpsa märgil, et lugeda väidet või vastust.',
  claimsMap: 'Kaardil on mõõdetud lühim tee Ukraina lähimast punktist Ust-Lugani.',
  claimsStage: 'Klõpsa märgil, et avada väide või vastus.',
  backToFlight: 'Lennu juurde',
  toTypes: '<p class="ui"><button type="button" class="btn" data-topic="tyybid">Droonitüübid</button> Joonis on kõigi kaugdroonide üldistatud skeem, sest nad navigeerivad samal põhimõttel. Tüüpide mõõtmed, mootorid ja lõhkepead on teemas «Droonitüübid». Kui tüübid mõne osa poolest erinevad, on see kirjas selle osa juures.</p>'
};

/** The numbered parts of the chain. n: the number in the drawing. */
export const CHAIN = [
  { n: 1, title: 'Enne starti', html: `<p>${NAV_PLAN} Kaitseministri sõnul võib droon eksida ka inimliku või tehnilise vea tõttu drooni seadistustes.</p>`, src: ['herem'] },
  { n: 2, title: 'Asukoht lennu ajal', html: `<p>${NAV_POSITION}</p><p>Transpordiameti lennutegevuse osakonna juhataja selgitas sama lennukite kohta: inertsiaalsüsteemides tekivad aja jooksul vead, mida tavaliselt parandatakse satelliitnavigatsiooni andmetega. Ukraina droonitootja Fire Point teatas 2026. aasta märtsis, et katsetab navigeerimisviisi, mis võrdleb kaamerapilti kaardiga ega vaja satelliitnavigatsiooni.</p>`, src: ['errNewsGNSS', 'armyFP'] },
  { n: 3, title: 'Side', html: `<p>${NAV_LINK}</p><p>Erandiks on teadete järgi mõned Ukraina kaugdroonid, millel on satelliitside. Kyiv Post kirjutas 2024. aastal, et An-196 operaator saab satelliitside kaudu drooni teekonda lennu ajal muuta. Sõltumatu analüütik H I Sutton kirjutas 2026. aastal, et FP-1 piloot saab satelliitside abil drooni viimases lennuetapis juhtida. Fire Pointi juhi sõnul on ettevõtte süsteemid ehitatud nii, et need suudavad ülesande täita ka ilma satelliitsideta. Ülevaate koostamisel ei leitud ühtegi juhtumit, kus eksinud droon oleks lennu ajal ümber suunatud või tagasi kutsutud.</p><p>Satelliitside: Sutton nimetas FP-1 puhul USA ettevõtte SpaceX süsteemi Starlink Mini. An-196 kohta ei ole avaldatud, millist süsteemi see kasutab. Meduza kirjutas 2026. aasta veebruaris, et SpaceX ei tegutse ametlikult Venemaal ja Ukraina kaugdroonid kaotavad seetõttu Venemaa kohal Starlinki ühenduse. Kuidas see sobib kokku Suttoni kirjeldusega, allikad ei selgita.</p><p>Mobiilside: Ukraina õhuväe teatel on Venemaa droone Shahed ja Gerbera juhitud ka reaalajas ning nende rusudest on leitud SIM-kaardiga modemeid. The War Zone kirjutas 2024. aastal, et Shahedidest leitud SIM-kaardid olid Ukraina mobiilioperaatorite omad. Uurimisrühma Molfar andmetel katsetas Venemaa droonides ka mitme teise riigi operaatorite SIM-kaarte, sealhulgas Leedu omi. Venemaa piirab ka ise mobiilset internetti ja Kremli pressiesindaja on seda põhjendanud julgeoleku tagamisega. The Moscow Timesi andmetel hoiatas Leningradi oblasti kuberner 2026. aasta märtsis, et drooniohu tõttu võib mobiilne internet aeglustuda.</p>`, src: ['kpLiutyi', 'huttonFP1', 'upFP', 'rbcShahed', 'meduzaSL', 'twzSim', 'molfarSim', 'mtSpb', 'mtPeskov'] },
  { n: 4, title: 'Segamine ja võltsimine', html: `<p>Kaitseväe hinnangul eksitab droone peamiselt Venemaa elektrooniline segamine. Segatud droon kaotab satelliitsignaali ja lendab edasi inertsiaalanduri järgi. Võltsitud signaal annab droonile vale asukoha. Segamise ja võltsimise eristus on ülevaatesse lisatud selgitus.</p><p>Segamine on Eesti idapiiri taga igapäevane. Tarbijakaitse ja Tehnilise Järelevalve Ameti juhi sõnul on 2024. aasta oktoobrist lisandunud võltsimine ning Narva ja Peterburi vahel asub neli segajat. Soome transpordi- ja sideameti Traficom sõnul lähtuvad häired Venemaa territooriumilt ja on seotud sellega, et Venemaa kaitseb segamisega oma olulisi objekte. Läti kaitseministeeriumi sõnul võib Venemaa elektrooniline sõjapidamine muuta Ukraina droonide lennutrajektoori.</p><p>${NAV_ANTENNA}</p><p class="ui"><button type="button" class="btn" data-topic="suudistused">Süüdistused</button> Kas Venemaa suunab droone sihilikult.</p>`, src: ['kv0412', 'errTTJA', 'traficomGNSS', 'modLV'] },
  { n: 5, title: 'Õhutõrje', html: '<p>Kaitseministri sõnul võib Venemaa õhutõrje mõjutada drooni elektrooniliselt või kineetiliselt ehk tabamusega. Mudelis hävitab tabamus drooni enamasti kohe; mõnikord saab droon ainult kahjustada ja kaldub kursilt kõrvale. Kahjustatud drooni käitumine on mudeli oletus.</p>', src: ['herem'] },
  { n: 6, title: 'Eesti lähedal', html: '<p>Kaitseväe hinnangul võib segajast eemale jõudnud droon hakata uuesti otsima oma varasemat sihtmärki või võtta ettearvamatu suuna. Eesti ja liitlased avastavad drooni, hoiatavad elanikke ja võivad drooni teatud tingimustel alla tulistada.</p><p class="ui"><button type="button" class="btn" data-map="piiriala">Ava Piiriala</button> Miks radar ei näe ja miks ei tulistata.</p>', src: ['kv0412', 'herem'] }
];

/** Labels inside the drawing of the chain. */
export const CHAIN_LABELS = {
  liveTitle: 'Näidislennud kaardil',
  liveHint: 'Igal näidislennul saab kaardil jälgida üht olukorda, mis võib teel ette tulla. Teemas «Drooni sees» on samad lennud drooni seest vaadatuna.',
  inside: 'Drooni sees',
  ukraina: 'Ukraina', venemaa: 'Venemaa ja Valgevene', eesti: 'Eesti', laht: 'Soome laht',
  start: 'Start', route: 'teekonnapunktid', sats: 'Satelliidid', ins: 'inertsiaalandur', noLink: 'side üldjuhul puudub',
  jam: 'segamine', ad: 'õhutõrje', target: 'Sihtmärk', stray: 'eksinud droon',
  note: 'Skeem, mitte kaart. Eesti asub teekonna lõpuosa kõrval: Ust-Luga sadam on Eesti piirist umbes 30 kilomeetri kaugusel.'
};

/** The five states of the inside view. id: a demo flight in scenarios.js; the label is taken from the menu. */
export const STATES = [
  { id: 'plaan',
    html: '<p>Satelliitsignaal on kogu aeg olemas. Droon teab oma asukohta täpselt ja lendab teekonnapunktist teekonnapunkti kuni sihtmärgini. Täisjoon ja katkendjoon kattuvad.</p>',
    basis: 'Teekonnapunktid, kiirus ja lennukõrgus on näite jaoks valitud.' },
  { id: 'seadistus',
    html: '<p>Navigatsioon töötab laitmatult, kuid üks teekonnapunkt on sisestatud valesti. Droon lendab täpselt sinna, kuhu kästi, ja jõuab Eesti õhuruumi. Viga ei ole drooni navigatsioonis, vaid selles, mis droonile enne starti anti.</p>',
    basis: 'Seadistusviga on kaitseministri nimetatud võimalik põhjus. Vale teekonnapunkti asukoht on näite jaoks valitud. Ühegi tegeliku juhtumi kohta ei ole teada, et selle põhjus oli seadistusviga.' },
  { id: 'segamine',
    html: '<p>Segamisalas kaob satelliitsignaal. Droon lendab edasi inertsiaalanduri järgi ja usub, et on teekonnal (katkendjoon), kuigi suunaviga viib teda kõrvale (täisjoon). Kui signaal taastub, avastab droon, et ta on teekonnast kõrval. Selles näites võtab ta seejärel ettearvamatu suuna.</p>',
    basis: 'Kaitseväe hinnangul on segamine eksimise peamine põhjus ja pärast segamist võib droon lennata ettearvamatus suunas. Segamisala asukoht, suunavea suurus ja ettearvamatu suuna kestus on näite jaoks valitud.' },
  { id: 'voltsimine',
    html: '<p>Võltsitud signaal ütleb droonile, et ta on mujal, kui ta tegelikult on. Droon usaldab signaali, parandab kurssi ja lendab hoopis kõrvale. Seal, kus droon arvab sihtmärgi olevat, sukeldub ta.</p>',
    basis: 'Venemaa elektroonilist mõjutamist on võimaliku põhjusena nimetanud nii kaitseminister kui ka kaitsevägi. Segamise ja võltsimise vahe on ülevaate enda selgitus. Võltsimisala ja nihke suurus on näite jaoks valitud.' },
  { id: 'tabamus',
    html: '<p>Venemaa õhutõrje tabab drooni, kuid ei hävita seda. Navigatsioon võib edasi töötada, ent kahjustatud droon ei suuda kurssi hoida: ta kaldub kõrvale, kaotab kõrgust ja kukub mõne aja pärast alla.</p>',
    basis: 'Õhutõrje kineetiline mõju on kaitseministri nimetatud võimalik põhjus. Tabamuse koht, drooni uus suund ja lennuaeg pärast tabamust on näite jaoks valitud.' }
];

/** Labels of the inside view. */
export const INSIDE = {
  sats: 'Satelliidid', receiver: 'Satelliitvastuvõtja', ins: 'Inertsiaalandur', memory: 'Teekonnapunktid',
  autopilot: 'Autopiloot', controls: 'Mootor ja tüürid', radio: 'Raadioside', radioNone: 'üldjuhul puudub',
  jammer: 'Segaja', spoofer: 'Võltssignaal',
  rx: { 0: 'asukoht on täpne', 1: 'signaal on kadunud', 2: 'asukoht on vale' },
  insNote: 'mõõdab pöördeid ja kiirendusi',
  insDrift: (km) => `viga ${km} km`,
  pilot: { route: (n) => `lendab teekonnapunkti ${n} poole`, target: 'lendab sihtmärgi poole', wander: 'lendab ettearvamatus suunas', damaged: 'droon on kahjustatud', ended: 'lend on lõppenud' },
  mapNote: 'Lihtsustatud kaart. Täisjoon on drooni tegelik teekond. Katkendjoonega kujutis tähistab kohta, kus droon enda arvates on.',
  readout: { time: 'Lennu algusest', gnss: 'Satelliitsignaal', error: 'Asukohaviga', ee: 'Eesti õhuruumis', last: 'Viimane sündmus' },
  gnss: { 0: 'olemas', 1: 'kadunud', 2: 'võltsitud' },
  yes: 'jah', no: 'ei',
  play: 'Esita', pause: 'Peata', open: 'Ava kaardil', openNote: 'Kaardil on sama lend koos Eesti õhupildi, ohuteavituse ja hävitajatega.'
};

/** The arithmetic of a heading error. Numbers come from the parameters of the model. */
export const DRIFT = {
  title: 'Kui kaugele viib väike suunaviga',
  slider: 'Suunaviga',
  result: (deg, a, b) => `Kui suunaviga on ${deg}°, on droon 100 kilomeetri järel ${a} km ja 300 kilomeetri järel ${b} km eemal kohast, kus ta enda arvates on.`,
  // the crosswind (sixty-second language pass): the figure is dead reckoning by heading and airspeed, so the sentence
  // states that condition; the model does not simulate wind; the Finnish police named jamming and weather
  windSlider: 'Külgtuul',
  windResult: (ms, a, b) => (ms === 0 ? 'Tuulevaikse ilmaga ei vii tuul drooni kõrvale.'
    : `Kui droon arvutab oma asukoha ainult suuna ja kiiruse järgi, viib ${ms} m/s külgtuul drooni lisaks 100 kilomeetri järel ${a} km ja 300 kilomeetri järel ${b} km kõrvale.`),
  windNote: 'Tuule mõju arvutamisel on drooni kiiruseks võetud 150 km/h, mis on samuti oletus. Soome keskkriminaalpolitsei ja piirivalve uurimise järgi mõjutasid Soomes alla kukkunud droonide eksimist satelliitnavigatsiooni segamine ja ilm. Selle mudeli näidislennud tuult ei arvesta.',
  note: (sigma, demo, kmh) => `Arvutus lähtub sellest, et suunaviga on kogu aeg sama suur. Tegelikult sõltub viga andurist ja ilmast. Mudel kasutab segamise ajal suunaviga, mille tüüpiline suurus on ${sigma}°, ja näidislennus «Segamine» on see ${demo}°. Kiirusel ${kmh} km/h läbib droon 100 kilomeetrit ${Math.round(100 / kmh * 60)} minutiga. Mõlemad suunavea suurused on mudeli oletused.`
};

/** What can affect a drone, and who does it. who: 'ru' (Russia), 'ee' (Estonia and allies), 'x' (neither). */
export const MEANS = [
  { who: 'ru', kind: 'Venemaa · elektrooniline', title: 'Segamine', flight: 'segamine', html: 'Satelliitsignaal kaob ja droon lendab edasi inertsiaalanduri järgi. Kaitseväe hinnangul on segamine eksimise peamine põhjus. Läti kaitseministeeriumi sõnul võib see muuta Ukraina droonide lennutrajektoori.', src: ['kv0412', 'modLV'] },
  { who: 'ru', kind: 'Venemaa · elektrooniline', title: 'Võltsimine', flight: 'voltsimine', html: 'Droon saab vale asukoha ja parandab kurssi vales suunas. Vahe segamisega on ülevaate enda selgitus.', src: [] },
  { who: 'ru', kind: 'Venemaa · kineetiline', title: 'Õhutõrje', flight: 'tabamus', html: 'Tabamus hävitab drooni või kahjustab seda. Kaitseministri sõnul on see üks eksimise võimalikke põhjusi.', src: ['herem'] },
  { who: 'x', kind: 'Viga', title: 'Seadistus', flight: 'seadistus', html: 'Inimlik või tehniline viga drooni seadistustes, näiteks vale teekonnapunkt. Kaitseministri sõnul on selline viga üks eksimise võimalikke põhjusi.', src: ['herem'] },
  { who: 'x', kind: 'Muu', title: 'Ilm', html: 'Soome keskkriminaalpolitsei ja piirivalve järgi mõjutasid Soomes alla kukkunud droonide eksimist satelliitnavigatsiooni segamine ja ilm. Mudel ilma ei arvesta.', src: ['mtvKRP'] },
  { who: 'ee', kind: 'Eesti ja liitlased', title: 'Avastamine ja tõrje', html: 'Radarid ja muud sensorid avastavad drooni, õhuvägi hoiatab elanikke ja liitlaste hävitajad võivad drooni teatud tingimustel alla tulistada. Kaitseministri sõnul on Eestis olemas ka püüdurdroonid.', src: ['kv0412', 'herem'] }
];

export const MEANS_TITLE = 'Mis drooni mõjutab ja kes seda teeb';

/**
 * The example flights as a short tour of the causes (the author's decision, 13.12.2026). The overview of «Lennu kulg»
 * opens each cause's flight from its card; each flight's panel ends with the next stop and a way back to the overview;
 * the menu «Lennud» opens the overview first. order: the scenario ids of the tour; its first and last stops are not
 * causes, so the label for the next stop does not call it one.
 */
export const TOUR = {
  order: ['plaan', 'segamine', 'voltsimine', 'tabamus', 'seadistus', 'wave'],
  open: 'Näidislend kaardil',
  plain: '<p class="ui"><button type="button" class="btn" data-scenario="plaan">Plaanitud lend</button> Võrdluseks lend, mida miski ei sega: droon läbib oma teekonnapunktid ja radar näeb seda ainult lõiguti.</p>',
  all: '<p class="ui"><button type="button" class="btn" data-scenario="wave">Vaba läbimäng</button> Nelikümmend drooni korraga: juhus otsustab, keda segatakse, keda tabab Venemaa õhutõrje ja kes eksib. Ükski läbimäng ei ole hinnang.</p>',
  next: (label) => `Järgmine: ${label}`,
  back: 'Kõik põhjused',
  menu: { label: 'Lennu kulg', hint: 'miks droon kursilt kõrvale kaldub; kõik näidislennud' }
};

/**
 * The parts of the blueprint in «Drooni sees». n: the number in the drawing. The drawing is a general scheme, not a
 * drawing of a model; the texts say which facts come from sources and which are the model's explanation.
 */
export const PARTS = [
  { id: 'lohkepea', n: 1, title: 'Lõhkepea', html: '<p>Avalike andmete järgi kaalub kaugmaa ründedrooni lõhkepea 50–120 kilogrammi. Vene Shahedi kohta avaldatud andmete järgi on lõhkepea ninas ja kütusepaak selle taga. Ka peibutusdroonis võib olla lõhkelaeng: kaitsepolitsei sõnul leidsid demineerijad Rõuge valda kukkunud Ukraina peibutusdrooni küljest viis kilo lõhkeainet.</p>', src: ['liutyi', 'csis', 'isisWarhead', 'kp23', 'tv3'] },
  { id: 'antenn', n: 2, title: 'Satelliitnavigatsiooni antenn', html: `<p>${NAV_ANTENNA}</p>`, src: [] },
  { id: 'vastuvotja', n: 3, title: 'Satelliitvastuvõtja', html: '<p>Vastuvõtja arvutab satelliitide signaalide põhjal drooni asukoha. Segamise korral ei saa ta asukohta arvutada. Võltsimise korral annab ta vale asukoha ja droon ei pruugi seda märgata. Segamise ja võltsimise eristus on ülevaatesse lisatud selgitus.</p>', src: ['kv0412'] },
  { id: 'arvuti', n: 4, title: 'Lennuarvuti ja teekonnapunktid', html: `<p>${NAV_PLAN} Lennuarvuti võrdleb drooni asukohta järgmise teekonnapunktiga ja juhib tüüre.</p><p>Kaitseministri sõnul võib droon eksida ka inimliku või tehnilise vea tõttu drooni seadistustes.</p>`, src: ['herem'] },
  { id: 'ins', n: 5, title: 'Inertsiaalandur', html: `<p>${NAV_POSITION}</p><p>Transpordiameti lennutegevuse osakonna juhataja selgitas sama lennukite kohta: inertsiaalsüsteemides tekivad aja jooksul vead, mida tavaliselt parandatakse satelliitnavigatsiooni andmetega.</p>`, src: ['errNewsGNSS'] },
  { id: 'kytus', n: 6, title: 'Kütusepaak', html: '<p>Kütusevaru määrab, kui kaugele droon suudab lennata. Avalike andmete järgi lendavad kaugmaa ründedroonid 1000 kuni üle 2000 kilomeetri.</p>', src: ['liutyi2', 'fp1', 'csis'] },
  { id: 'modem', n: 7, title: 'Side', html: `<p>${NAV_LINK}</p><p>Erandiks on teadete järgi mõned Ukraina kaugdroonid, millel on satelliitside. Kyiv Post kirjutas 2024. aastal, et An-196 operaator saab satelliitside kaudu drooni teekonda lennu ajal muuta. Sõltumatu analüütik H I Sutton kirjutas 2026. aastal, et FP-1 piloot saab satelliitside abil drooni viimases lennuetapis juhtida. Fire Pointi juhi sõnul suudavad ettevõtte süsteemid ülesande täita ka ilma satelliitsideta. Ülevaate koostamisel ei leitud ühtegi juhtumit, kus eksinud droon oleks lennu ajal ümber suunatud või tagasi kutsutud.</p><p>Satelliitside: Sutton nimetas FP-1 puhul USA ettevõtte SpaceX süsteemi Starlink Mini. An-196 kohta ei ole avaldatud, millist süsteemi see kasutab. Meduza kirjutas 2026. aasta veebruaris, et SpaceX ei tegutse ametlikult Venemaal ja Ukraina kaugdroonid kaotavad seetõttu Venemaa kohal Starlinki ühenduse. Kuidas see sobib kokku Suttoni kirjeldusega, allikad ei selgita.</p><p>Mobiilside: Ukraina õhuväe teatel on Venemaa droonide Shahed ja Gerbera rusudest leitud SIM-kaardiga modemeid. The War Zone kirjutas 2024. aastal, et Shahedidest leitud SIM-kaardid olid Ukraina mobiilioperaatorite omad. Uurimisrühma Molfar andmetel katsetas Venemaa droonides ka mitme teise riigi operaatorite SIM-kaarte, sealhulgas Leedu omi. Venemaa piirab ka ise mobiilset internetti ja Kremli pressiesindaja on seda põhjendanud julgeoleku tagamisega. The Moscow Timesi andmetel hoiatas Leningradi oblasti kuberner 2026. aasta märtsis, et drooniohu tõttu võib mobiilne internet aeglustuda.</p>`, src: ['kpLiutyi', 'huttonFP1', 'upFP', 'rbcShahed', 'meduzaSL', 'twzSim', 'molfarSim', 'mtSpb', 'mtPeskov'] },
  { id: 'mootor', n: 8, title: 'Mootor ja propeller', html: '<p>Enamik kaugmaa ründedroone on kolbmootoriga ja lendab kiirusega umbes 140 kuni üle 185 km/h. Reaktiivmootoriga droon lendab kuni umbes 600 km/h.</p><p>Avaldatud kirjelduste järgi on Ukraina droonidel An-196 ja FP-1 propeller taga ning FP-1-l on kaks sabapoomi. Nende sisemist paigutust ei ole avaldatud.</p>', src: ['csis', 'liutyi2', 'geran5', 'liutyi', 'huttonFP1'] },
  { id: 'tuurid', n: 9, title: 'Tüürid', html: '<p>Tüüride abil hoiab lennuarvuti drooni kursil. Kahjustatud droon ei pruugi enam kurssi hoida: mudelis kaldub ta siis kõrvale ja kukub mõne aja pärast alla. Kahjustatud drooni käitumine on mudeli oletus.</p>', src: ['herem'] },
  { id: 'kaamera', n: 10, title: 'Kaamera (mõnel droonil)', html: '<p>Ukraina droonitootja Fire Point teatas 2026. aasta märtsis, et katsetab navigeerimisviisi, mis võrdleb kaamerapilti kaardiga ega vaja satelliitnavigatsiooni. Kas Eesti lähedal lennanud droonidel oli kaamera, ei ole teada.</p>', src: ['armyFP'] }
];

/** The state lines of the parts while a flight plays. nav: 0 satellite fix, 1 jammed, 2 spoofed. */
export const PART_STATE = {
  antenn: { 0: 'võtab vastu satelliitide signaali', 1: 'segaja summutab signaali', 2: 'võtab vastu võltsitud signaali' },
  modem: 'mõnel droonil satelliitside',
  mootor: { on: 'töötab', off: 'ei tööta' },
  tuurid: { ok: 'hoiavad kurssi', bad: 'ei suuda kurssi hoida' },
  kaamera: 'mõnel droonil',
  caption: 'Üldistatud skeem, mitte konkreetse droonitüübi joonis. Osade asukohad on tinglikud. Klõpsa osal või numbril, et lugeda, mida see teeb.'
};
