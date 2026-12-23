// The rules of the model and their default parameters.
//
// Every rule names where it comes from. `basis` is one of:
//   'allikas'    the rule restates an official source (the minister's post or the Defence Forces article)
//   'taust'      background from public sources or general knowledge, added by the source page
//   'oletus'     an assumption of this model; no source gives the mechanism or the number
// A rule can be 'allikas' while its numbers are assumptions; `numbers` says so.
// `src` holds keys of the source list in src/content/sources.js.

export const RULES = [
  { id: 'kiirus', group: 'droon', basis: 'allikas', src: ['herem', 'kv0412'],
    title: 'Kiirus',
    text: 'Droon lendab mudelis kiirusega 150 km/h, nagu kaitseministri näites. Kaitsevägi nimetab eksinud drooni kiiruseks 250–600 km/h. Seda vahemikku mudeli lennud praegu ei kasuta; 11. novembri rekonstruktsiooni selgitus näitab, mida see ülelennu kestusele tähendaks.' },
  { id: 'teekond', group: 'droon', basis: 'taust', src: [],
    title: 'Ette antud teekond',
    text: 'Teekond sisestatakse enne starti teekonnapunktidena ja droon lendab need ise läbi. Raadiosidet nii kaugele üldjuhul ei peeta, seega ei saa eksinud drooni tagasi kutsuda.' },
  { id: 'segamine', group: 'droon', basis: 'allikas', src: ['kv0412', 'herem'], numbers: 'oletus',
    title: 'Segamine',
    text: 'Kaitseväe hinnangul eksivad droonid teelt peamiselt Venemaa elektroonilise segamise tõttu. Selgitus, kuidas segamine drooni mõjutab, on selle ülevaate oma: segamisalas kaotab droon satelliitnavigatsiooni signaali ja lendab edasi inertsiaalanduri järgi, mille väike suunaviga kasvab iga kilomeetriga suuremaks asukohaveaks. Suunavea suurus on mudeli oletus.' },
  { id: 'voltsimine', group: 'droon', basis: 'taust', src: ['kv0412', 'herem'], numbers: 'oletus',
    title: 'Võltsitud signaal',
    text: 'Võltsitud signaal nihutab asukohta, mida droon enda omaks peab. Droon parandab kurssi ja lendab tegelikult mujale. Kaitsevägi ja kaitseminister räägivad elektroonilisest segamisest või mõjust üldiselt, selles ülevaates aga on segamine ja võltsimine lahus hoitud. Nihke suurus on mudeli oletus.' },
  { id: 'taasleid', group: 'droon', basis: 'allikas', src: ['kv0412'], numbers: 'oletus',
    title: 'Pärast segamist',
    text: 'Segajast eemale jõudnud droon võib hakata uuesti otsima oma varasemat sihtmärki või võtta ettearvamatu suuna. Kui sageli kumbki juhtub, on mudeli oletus.' },
  { id: 'seadistus', group: 'droon', basis: 'allikas', src: ['herem', 'kv0412'], numbers: 'oletus',
    title: 'Viga seadistuses',
    text: 'Kaitseministri sõnul võib põhjus olla inimlik või tehniline viga drooni seadistustes. Mudel kujutab seda vale teekonnapunktina: üks teekonnapunkt nihkub kõrvale. Vea liik, sagedus ja suurus on oletused.' },
  { id: 'kineetiline', group: 'droon', basis: 'allikas', src: ['herem'], numbers: 'oletus',
    title: 'Venemaa õhutõrje tabamus',
    text: 'Kaitseministri sõnul võib Venemaa õhutõrje mõju olla elektrooniline või kineetiline. Mudelis hävitab tabamus drooni enamasti kohe; mõnikord saab droon ainult kahjustada, kaldub kursilt kõrvale ja kukub mõne aja pärast alla. Kahjustatud drooni käitumine on oletus. Kaitseministri sõnul peatab nii Venemaa kui ka Ukraina õhutõrje kuni 80 protsenti bensiinimootoriga droonidest; mudeli tabamissagedus on valitud nii, et Venemaa õhutõrje peatab keskmiselt umbes 70 protsenti.' },

  { id: 'ohuruum', group: 'eesti', basis: 'taust', src: ['osm'],
    title: 'Eesti õhuruum',
    text: 'Mudelis on õhuruum Eesti maismaa, Peipsi järve Eesti osa ja territoriaalmere kohal. Piirjoon pärineb OpenStreetMapi andmetest; rannajoon on Natural Earthi üldistatud joon. Droon loetakse õhuruumist lahkunuks, kui ta on ühe minuti olnud sellest väljas.' },
  { id: 'radar', group: 'eesti', basis: 'allikas', src: ['herem'], numbers: 'oletus',
    title: 'Madalal lendav droon',
    text: 'Alla 100 meetri kõrgusel lendavat objekti näevad olemasolevad radarid vaid katkendlikult. Mudelis vahelduvad sellise drooni puhul nähtavad ja nähtamatud lõigud; lõikude pikkus on oletus. Radarite asukohti mudel ei kujuta.' },
  { id: 'ohupilt', group: 'eesti', basis: 'allikas', src: ['kv0412'], numbers: 'oletus',
    title: 'Õhupilt',
    text: 'Õhupilt pannakse kokku eri sensorite andmetest ja ekraanil nähtav liikumine on osalt automaatne ennustus. Kui droon kaob vaateväljast, liigub selle jälg mudelis edasi viimase teadaoleva kursi ja kiirusega, kuni droon leitakse uuesti või jälg kustub.' },
  { id: 'teavitus', group: 'eesti', basis: 'allikas', src: ['kv0412', 'herem'], numbers: 'oletus',
    title: 'Ohuteavitus',
    text: 'Ohuteavitus antakse piirkonnale, mida droon võib ohustada. Kui droon on Eesti õhuruumis territoriaalmere või Peipsi järve kohal ega liigu maismaa poole, siis teavitust üldjuhul ei anta. Mudel annab teavituse maakonnale, kuhu jälg ennustuse järgi lähema kümne minuti jooksul jõuab; kümme minutit on oletus.' },
  { id: 'havitaja', group: 'eesti', basis: 'taust', src: ['wBalt', 'err1111'], numbers: 'oletus',
    title: 'Liitlaste hävitajad',
    text: 'NATO liitlaste hävitajad valvavad Balti riikide õhuruumi Ämarist ja Šiauliaist. Mudelis tõuseb hävitajapaar õhku, kui jälg ennustuse järgi Eesti õhuruumi jõuab. Reageerimisaeg ja lennukiirus on oletused.' },
  { id: 'venesuund', group: 'tuli', basis: 'allikas', src: ['herem', 'err1111'], numbers: 'oletus',
    title: 'Venemaa suunas ei tulistata',
    text: 'Eesti hoidub laskmast Venemaa suunas ja Venemaa Eesti suunas. Mudelis ei tulista hävitaja, kui Venemaa territoorium jääb drooni lennusuunas mööda lennanud raketi ohualasse; ohuala pikkus on oletus.' },
  { id: 'asustus', group: 'tuli', basis: 'allikas', src: ['herem'], numbers: 'oletus',
    title: 'Asustus',
    text: 'Kaitseministri sõnul on suur oht, et hävitatud drooni osad tabavad alla kukkudes inimesi ja maapealseid objekte. Mudel teeb sellest reegli: hävitaja ei tulista, kui droon on linna lähedal. Reegel on lihtsustus: ohutu kaugus on oletus ja mudel tunneb ainult suuremaid linnu.' },
  { id: 'korgus', group: 'tuli', basis: 'allikas', src: ['herem'],
    title: 'Kõrgus',
    text: 'Üle 500 meetri kõrgusel lendavat drooni on raketiga suhteliselt turvaline, kuigi mitte lihtne hävitada. 100 meetri kõrgusel või madalamal lõhkev rakett saadab oma hävitava toime ka maapinna suunas. Mudel teeb sellest reegli: nii madalal ei tulistata. Keeld on mudeli lihtsustus; kaitseminister nimetab drooni hävitamist sel kõrgusel veel keerulisemaks.' },
  { id: 'heli', group: 'droon', basis: 'oletus', src: [],
    title: 'Heli',
    text: 'Heli on sünteesitud ega ole ühegi drooni salvestis. Kolbmootoriga drooni heli on mudelis madal põrin. Helitugevus kahaneb kaugusega ja helikõrgus sõltub sellest, kas droon läheneb kuulajale või kaugeneb temast. Heli kostab nii, nagu kuulaja seisaks kaardil märgitud kohas. Kiirendatud esituses möödub droon kuulajast sekunditega; tegelikul kiirusel on drooni kuulda mitu minutit. Helikõrgus, tämber ja kuuldavuse piir on oletused.' },
  { id: 'kiirusevahe', group: 'tuli', basis: 'allikas', src: ['herem'], numbers: 'oletus',
    title: 'Kiiruste vahe',
    text: 'Hävitaja väikseim kiirus on kaitseministri näites 220 km/h ja drooni kiirus 150 km/h. Hävitaja ei saa drooni kannul püsida, vaid möödub sellest. Mudelis lendab hävitaja drooni kõrval pikka ovaali: üks sirge lõik kulgeb drooni lähedalt, seejärel pöörab hävitaja laia kaarega tagasi ja tuleb uuesti. Iga möödumine on üks võimalus tulistada. Venemaa piirist hoiab hävitaja mudelis vähemalt 8 kilomeetri kaugusele; kui droon lendab piirile lähemal, jälgib hävitaja seda eemalt ega tulista. Oodates lendab hävitaja samasugust ovaali, sest õhus paigal seista ta ei saa. Kiirus, ovaali mõõtmed, pöörderaadius ja kaugus piirist on oletused.' },
  { id: 'soojus', group: 'tuli', basis: 'allikas', src: ['herem'], numbers: 'oletus',
    title: 'Soojusjälg',
    text: 'Rakett, mis on mõeldud üle 250-kraadise soojusjäljega sihtmärgi jaoks, ei ole külmema drooni vastu tõhus. Mudelis on kolbmootoriga drooni tabamise tõenäosus seetõttu väiksem kui reaktiivmootoriga drooni puhul. Arvud on oletused, mis lähtuvad 2026. aasta juhtumitest: teadaolevatest allatulistamise katsetest Balti riikide kohal õnnestus enamik, 11. novembril Leedus rakett ei tabanud.' },
  { id: 'maapealne', group: 'tuli', basis: 'allikas', src: ['herem'],
    title: 'Maapealne õhutõrje',
    text: 'Maapealne õhutõrje ei ole rahuajal kogu riigis pidevas valmiduses: see nõuaks üle tuhande inimese teenistust aasta ringi. Eesti kaardil mudel seda ei kujuta. Piiriala vaade näitab, miks tulistamine on piiratud ka valmiduse korral.' }
];

/**
 * Default parameters. `basis` follows the same scheme as the rules. Values marked 'oletus' are there to make the
 * mechanisms visible; a run with them is an illustration and not an estimate.
 */
export const PARAMS = {
  dtS:             { value: 10,   unit: 's',     basis: 'oletus',  label: 'Ajasamm' },
  speedKmh:        { value: 150,  unit: 'km/h',  basis: 'allikas', label: 'Drooni kiirus' },
  jetSpeedKmh:     { value: 450,  unit: 'km/h',  basis: 'oletus',  label: 'Reaktiivmootoriga drooni kiirus (lendudes praegu kasutamata)' },
  cruiseAltM:      { value: 80,   unit: 'm',     basis: 'oletus',  label: 'Lennukõrgus' },
  turnRateDegS:    { value: 3,    unit: '°/s',   basis: 'oletus',  label: 'Pöördekiirus' },
  rangeKm:         { value: 1300, unit: 'km',    basis: 'oletus',  label: 'Lennukaugus' },
  captureKm:       { value: 3,    unit: 'km',    basis: 'oletus',  label: 'Kaugus, millelt teekonnapunkt loetakse läbituks' },
  hitKm:           { value: 2,    unit: 'km',    basis: 'oletus',  label: 'Kaugus, millelt sihtmärk loetakse tabatuks' },

  driftSigmaDeg:   { value: 5,    unit: '°',     basis: 'oletus',  label: 'Suunaviga segamise ajal (hajuvus)' },
  pSpoof:          { value: 0.3,  unit: '',      basis: 'oletus',  label: 'Võltsitud signaali tõenäosus segamisalas' },
  spoofMinKm:      { value: 15,   unit: 'km',    basis: 'oletus',  label: 'Võltsitud asukoha väikseim nihe' },
  spoofMaxKm:      { value: 60,   unit: 'km',    basis: 'oletus',  label: 'Võltsitud asukoha suurim nihe' },
  reacquireErrKm:  { value: 8,    unit: 'km',    basis: 'oletus',  label: 'Asukohaviga, millest alates droon otsustab uuesti' },
  pReseek:         { value: 0.5,  unit: '',      basis: 'oletus',  label: 'Tõenäosus, et droon hakkab sihtmärki uuesti otsima' },
  wanderMinMin:    { value: 10,   unit: 'min',   basis: 'oletus',  label: 'Ettearvamatu suuna lühim kestus' },
  wanderMaxMin:    { value: 45,   unit: 'min',   basis: 'oletus',  label: 'Ettearvamatu suuna pikim kestus' },
  pConfigError:    { value: 0.02, unit: '',      basis: 'oletus',  label: 'Seadistusvea tõenäosus' },
  configErrorKm:   { value: 70,   unit: 'km',    basis: 'oletus',  label: 'Vale teekonnapunkti nihe' },
  pDestroyed:      { value: 0.92,  unit: '',      basis: 'oletus',  label: 'Tõenäosus, et tabamus hävitab drooni kohe' },
  damagedMinMin:   { value: 3,    unit: 'min',   basis: 'oletus',  label: 'Kahjustatud drooni lühim lennuaeg' },
  damagedMaxMin:   { value: 15,   unit: 'min',   basis: 'oletus',  label: 'Kahjustatud drooni pikim lennuaeg' },

  lowAltM:         { value: 100,  unit: 'm',     basis: 'allikas', label: 'Kõrgus, millest allpool nähakse drooni katkendlikult' },
  scanS:           { value: 10,   unit: 's',     basis: 'oletus',  label: 'Õhupildi uuendamise samm' },
  coverageKm:      { value: 60,   unit: 'km',    basis: 'oletus',  label: 'Seireala ulatus piiri taga' },
  seenMeanS:       { value: 90,   unit: 's',     basis: 'oletus',  label: 'Nähtava lõigu keskmine kestus madalal' },
  hiddenMeanS:     { value: 240,  unit: 's',     basis: 'oletus',  label: 'Nähtamatu lõigu keskmine kestus madalal' },
  coastS:          { value: 300,  unit: 's',     basis: 'oletus',  label: 'Aeg, mille järel ennustatud jälg kustub' },

  alertHorizonS:   { value: 600,  unit: 's',     basis: 'oletus',  label: 'Ohuteavituse ennustuse pikkus' },
  alertHoldS:      { value: 1800, unit: 's',     basis: 'oletus',  label: 'Ohuteavitus kehtib pärast viimast ohtu' },

  scrambleS:       { value: 600,  unit: 's',     basis: 'oletus',  label: 'Hävitajate õhkutõusu aeg' },
  fighterKmh:      { value: 900,  unit: 'km/h',  basis: 'oletus',  label: 'Hävitaja kiirus teel' },
  loiterKmh:       { value: 600,  unit: 'km/h',  basis: 'oletus',  label: 'Hävitaja kiirus oodates ja drooni juures' },
  borderMarginKm:  { value: 8,    unit: 'km',    basis: 'oletus',  label: 'Hävitaja väikseim kaugus Venemaa piirist' },
  ovalLegKm:       { value: 24,   unit: 'km',    basis: 'oletus',  label: 'Hävitaja ovaali sirge lõigu pikkus' },
  turnKm:          { value: 6,    unit: 'km',    basis: 'oletus',  label: 'Hävitaja väikseim pöörderaadius' },
  fighterMinKmh:   { value: 220,  unit: 'km/h',  basis: 'allikas', label: 'Hävitaja väikseim kiirus' },
  audibleKm:       { value: 8,    unit: 'km',    basis: 'oletus',  label: 'Kaugus, millest alates drooni heli mudelis ei kosta' },
  fighterAudibleKm: { value: 20,  unit: 'km',    basis: 'oletus',  label: 'Kaugus, millest alates hävitaja heli mudelis ei kosta' },
  fireSafetyKm:    { value: 40,   unit: 'km',    basis: 'oletus',  label: 'Mööda lennanud raketi ohuala pikkus' },
  debrisKm:        { value: 6,    unit: 'km',    basis: 'oletus',  label: 'Ohutu kaugus linnast' },
  pKillPiston:     { value: 0.7,  unit: '',      basis: 'oletus',  label: 'Tabamise tõenäosus möödalennul, kolbmootor' },
  pKillJet:        { value: 0.8,  unit: '',      basis: 'oletus',  label: 'Tabamise tõenäosus möödalennul, reaktiivmootor (lendudes praegu kasutamata)' }
};

/** Plain values of the default parameters, with optional overrides. */
export function params(overrides = {}) {
  const out = {};
  for (const k of Object.keys(PARAMS)) out[k] = PARAMS[k].value;
  for (const k of Object.keys(overrides)) {
    if (!(k in PARAMS)) throw new Error('unknown parameter: ' + k);
    out[k] = overrides[k];
  }
  return out;
}
