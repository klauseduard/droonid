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
    text: 'Näidislendudel ja vabas läbimängus lendab droon kiirusega 150 km/h, nagu kaitseministri näites. Rekonstruktsioonides on kiirus 160–240 km/h ja selle alus on kirjas iga lennu juures. Kaitsevägi nimetab eksinud drooni kiiruseks 250–600 km/h. Nii kiiresti ei lenda droon ühelgi neist lendudest. Kiirema drooni puhul jääks hoiatamiseks vähem aega.' },
  { id: 'teekond', group: 'droon', basis: 'taust', src: [],
    title: 'Ette antud teekond',
    text: 'Teekond sisestatakse enne starti teekonnapunktidena ja droon lendab need ise läbi. Raadiosidet nii kaugele üldjuhul ei peeta, seega ei saa eksinud drooni tagasi kutsuda.' },
  { id: 'segamine', group: 'droon', basis: 'allikas', src: ['kv0412'], numbers: 'oletus',
    title: 'Segamine',
    text: 'Segamine tähendab, et satelliitide nõrk signaal summutatakse teiste raadiosignaalidega. Droon ei saa siis enam satelliitidelt teada, kus ta on, ja lendab edasi inertsiaalanduri järgi. See andur mõõdab drooni kiirendusi ja pöördeid, millest arvutatakse läbitud tee. Kui suund on kas või veidi vale, on droon iga kilomeetriga õigest teest kaugemal. Kaitseväe hinnangul eksivad droonid teelt peamiselt Venemaa elektroonilise sõjapidamise tõttu, mille üks võte on segamine. Selgitus, kuidas segamine drooni mõjutab, on koostatud selle ülevaate jaoks ega pärine ühestki allikast. Suunavea suurus simulatsioonis on oletus.' },
  { id: 'voltsimine', group: 'droon', basis: 'taust', src: ['kv0412', 'err1202'], numbers: 'oletus',
    title: 'Võltsitud signaal',
    text: 'Võltsitud signaal nihutab asukohta, mida droon enda omaks peab. Droon parandab kurssi ja lendab tegelikult mujale. Kaitsevägi räägib elektroonilisest sõjapidamisest ja kaitseminister Martin Herem elektroonilisest mõjust üldiselt, selles ülevaates aga on segamine ja võltsimine lahus hoitud. Nihke suurus simulatsioonis on oletus.' },
  { id: 'taasleid', group: 'droon', basis: 'allikas', src: ['kv0412'], numbers: 'oletus',
    title: 'Pärast segamist',
    text: 'Segajast eemale jõudnud droon võib hakata uuesti otsima oma varasemat sihtmärki või võtta ettearvamatu suuna. See, kui sageli kumbki simulatsioonis ette tuleb, on oletus.' },
  { id: 'seadistus', group: 'droon', basis: 'allikas', src: ['kv0412', 'err1202'], numbers: 'oletus',
    title: 'Viga seadistuses',
    text: 'Kaitseministri sõnul võib põhjus olla inimlik või tehniline viga drooni seadistustes. Simulatsioonis on selline viga vale teekonnapunkt: üks teekonnapunkt nihkub kõrvale. Vea liik, sagedus ja suurus on oletused.' },
  { id: 'kineetiline', group: 'droon', basis: 'allikas', src: ['err1202'], numbers: 'oletus',
    title: 'Venemaa õhutõrje tabamus',
    text: 'Kaitseministri sõnul võib Venemaa õhutõrje mõjutada drooni elektrooniliselt või kineetiliselt. Kineetiline mõju tähendab tabamust. Simulatsioonis hävitab tabamus drooni enamasti kohe. Mõnikord saab droon ainult kahjustada, kaldub kursilt kõrvale ja kukub mõne aja pärast alla. Kahjustatud drooni käitumine on oletus. Kaitseministri sõnul peatab nii Venemaa kui ka Ukraina õhutõrje kuni 80 protsenti bensiinimootoriga droonidest. Tabamuste sagedus simulatsioonis on valitud nii, et Venemaa õhutõrje peatab keskmiselt umbes 70 protsenti.' },

  { id: 'ohuruum', group: 'eesti', basis: 'taust', src: ['osm'],
    title: 'Eesti õhuruum',
    text: 'Nii simulatsioonis kui ka rekonstruktsioonides on õhuruum Eesti maismaa, Peipsi järve Eesti osa ja territoriaalmere kohal. Piirjoon pärineb OpenStreetMapi andmetest ja üldistatud rannajoon Natural Earthi omadest. Droon loetakse õhuruumist lahkunuks, kui ta on ühe minuti olnud sellest väljas.' },
  { id: 'radar', group: 'eesti', basis: 'allikas', src: ['err1202'], numbers: 'oletus',
    title: 'Madalal lendav droon',
    text: 'Alla 100 meetri kõrgusel lendavat objekti näevad olemasolevad radarid vaid katkendlikult. Simulatsioonis on selline droon vaheldumisi nähtav ja nähtamatu. Nähtavate ja nähtamatute lõikude pikkus on oletus. Radarite asukohti simulatsioonis ei ole.' },
  { id: 'ohupilt', group: 'eesti', basis: 'allikas', src: ['kv0412'], numbers: 'oletus',
    title: 'Õhupilt',
    text: 'Kaitseväe kirjelduse järgi ei ole õhupilt õhuruumi jälgijale nii selge nagu pilt mõnes arvutimängus või tsiviillennukite asukohti kuvaval veebilehel Flightradar. Pigem sarnaneb see piltmõistatusega, mis tuleb lahendada eri seirevahendite andmete põhjal. Simulatsioonis on oletatud, et vaateväljast kadunud drooni jälg liigub ekraanil viimase teadaoleva kursi ja kiirusega edasi, kuni droon leitakse uuesti või jälg kustub. Droon ise võib samal ajal olla mujal.' },
  { id: 'teavitus', group: 'eesti', basis: 'allikas', src: ['kv0412', 'mil2503'], numbers: 'oletus',
    title: 'Ohuteavitus',
    text: 'Ohuteavitus antakse piirkonnale, mida droon võib ohustada. Kui droon on Eesti õhuruumis territoriaalmere või Peipsi järve kohal ega liigu maismaa poole, siis teavitust üldjuhul ei anta. Simulatsioonis saab teavituse maakond, kuhu jälgitav objekt ennustuse järgi lähema kümne minuti jooksul jõuab. Kümme minutit on oletus.' },
  { id: 'havitaja', group: 'eesti', basis: 'taust', src: ['wBalt', 'err1111'], numbers: 'oletus',
    title: 'Liitlaste hävitajad',
    text: 'NATO liitlaste hävitajad valvavad Balti riikide õhuruumi Ämarist ja Šiauliaist. Simulatsioonis tõuseb hävitajapaar õhku, kui jälg ennustuse järgi Eesti õhuruumi jõuab. Reageerimisaeg ja lennukiirus on oletused.' },
  { id: 'venesuund', group: 'tuli', basis: 'allikas', src: ['err1202', 'err1111'], numbers: 'oletus',
    title: 'Venemaa suunas ei tulistata',
    text: 'Eesti hoidub laskmast Venemaa suunas ja Venemaa samamoodi Eesti suunas. Simulatsioonis hävitaja ei tulista, kui Venemaa on drooni lennusuunas nii lähedal, et mööda lennanud rakett võiks sinna jõuda. Raketi ohuala pikkus on oletus.' },
  { id: 'asustus', group: 'tuli', basis: 'allikas', src: ['errArold', 'mil1905'], numbers: 'oletus',
    title: 'Asustus',
    text: 'Kolonel Uku Aroldi sõnul jääb lask tegemata, kui on oht, et rakett või drooni rusud kukuvad kohta, kus inimesed võivad pihta saada. Simulatsioonis on see lihtsustatud reegliks: hävitaja ei tulista, kui droon on linna lähedal. Ohutu kaugus on oletus ja arvesse lähevad ainult suuremad linnad.' },
  { id: 'korgus', group: 'tuli', basis: 'allikas', src: ['herem'],
    title: 'Kõrgus',
    text: 'Kaitseministri sõnul on üle 500 meetri kõrgusel lendavat drooni raketiga suhteliselt turvaline hävitada, kuigi lihtne see ei ole. Madalal on see veel keerulisem: 100 meetri kõrgusel või madalamal lõhkev rakett on ohtlik ka maapealsetele objektidele. Simulatsioonis on see lihtsustatud keeluks: nii madalal ei tulistata.' },
  { id: 'heli', group: 'droon', basis: 'oletus', src: [],
    title: 'Heli',
    text: 'Heli on sünteesitud ega ole ühegi drooni salvestis. See kostab nii, nagu seda kuuleks inimene, kes seisab kaardil märgi «Kuulaja» juures. Mida kaugemal droon temast on, seda vaiksem on heli. Drooni lähenedes on toon kõrgem ja eemaldudes madalam, nagu mööduva auto puhul. Kolbmootoriga drooni heli on siin madal põrin. Kiirendatud esituses möödub droon kuulajast sekunditega, tegelikul kiirusel on drooni kuulda mitu minutit. Helikõrgus, tämber ja kuuldavuse piir on oletused.' },
  { id: 'kiirusevahe', group: 'tuli', basis: 'allikas', src: ['herem'], numbers: 'oletus',
    title: 'Kiiruste vahe',
    text: 'Hävitaja väikseim kiirus on kaitseministri näites 220 km/h ja drooni kiirus 150 km/h. Hävitaja ei saa drooni kannul püsida, vaid möödub sellest. Simulatsioonis lendab hävitaja drooni kõrval pikka ovaali: üks sirge lõik kulgeb drooni lähedalt, seejärel pöörab hävitaja laia kaarega tagasi ja tuleb uuesti. Iga möödumine on üks võimalus tulistada. Venemaa piirist jääb hävitaja simulatsioonis vähemalt 8 kilomeetri kaugusele. Kui droon lendab piirile lähemal, jälgib hävitaja seda eemalt ega tulista. Oodates lendab hävitaja samasugust ovaali, sest õhus paigal seista ta ei saa. Kiirus, ovaali mõõtmed, pöörderaadius ja kaugus piirist on oletused.' },
  { id: 'soojus', group: 'tuli', basis: 'allikas', src: ['herem'], numbers: 'oletus',
    title: 'Soojusjälg',
    text: 'Rakett, mis on mõeldud üle 250-kraadise soojusjäljega sihtmärgi jaoks, ei ole külmema drooni vastu tõhus. Seetõttu on kolbmootoriga drooni simulatsioonis raskem tabada kui reaktiivmootoriga drooni. Arvud on oletused, mis lähtuvad 2026. aasta juhtumitest: teadaolevatest allatulistamise katsetest Balti riikide kohal õnnestus enamik, kuid 11. novembril Leedus rakett ei tabanud.' },
  { id: 'maapealne', group: 'tuli', basis: 'allikas', src: ['err1202'],
    title: 'Maapealne õhutõrje',
    text: 'Maapealne õhutõrje ei ole rahuajal kogu riigis pidevas valmiduses: see nõuaks üle tuhande inimese teenistust aasta ringi. Kaardivaates «Eesti» seda kujutatud ei ole. Vaates «Radar ja kahur» on selgitatud, miks tulistamine on piiratud ka siis, kui õhutõrje on valmis.' }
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
  reacquireErrKm:  { value: 8,    unit: 'km',    basis: 'oletus',  label: 'Asukohavea suurus, millest alates droon loobub esialgsest teekonnast' },
  pReseek:         { value: 0.5,  unit: '',      basis: 'oletus',  label: 'Tõenäosus, et droon hakkab sihtmärki uuesti otsima' },
  wanderMinMin:    { value: 10,   unit: 'min',   basis: 'oletus',  label: 'Ettearvamatu suuna lühim kestus' },
  wanderMaxMin:    { value: 45,   unit: 'min',   basis: 'oletus',  label: 'Ettearvamatu suuna pikim kestus' },
  pConfigError:    { value: 0.02, unit: '',      basis: 'oletus',  label: 'Seadistusvea tõenäosus' },
  configErrorKm:   { value: 70,   unit: 'km',    basis: 'oletus',  label: 'Vale teekonnapunkti nihe' },
  pDestroyed:      { value: 0.92,  unit: '',      basis: 'oletus',  label: 'Tõenäosus, et tabamus hävitab drooni kohe' },
  damagedMinMin:   { value: 3,    unit: 'min',   basis: 'oletus',  label: 'Kahjustatud drooni lühim lennuaeg' },
  damagedMaxMin:   { value: 15,   unit: 'min',   basis: 'oletus',  label: 'Kahjustatud drooni pikim lennuaeg' },

  lowAltM:         { value: 100,  unit: 'm',     basis: 'allikas', label: 'Kõrgus, millest allpool nähakse drooni katkendlikult' },
  scanS:           { value: 10,   unit: 's',     basis: 'oletus',  label: 'Õhupildi uuendamise intervall' },
  coverageKm:      { value: 60,   unit: 'km',    basis: 'oletus',  label: 'Seireala ulatus piiri taga' },
  seenMeanS:       { value: 90,   unit: 's',     basis: 'oletus',  label: 'Nähtava lõigu keskmine kestus madalal' },
  hiddenMeanS:     { value: 240,  unit: 's',     basis: 'oletus',  label: 'Nähtamatu lõigu keskmine kestus madalal' },
  coastS:          { value: 300,  unit: 's',     basis: 'oletus',  label: 'Aeg, mille järel ennustatud jälg kustub' },

  alertHorizonS:   { value: 600,  unit: 's',     basis: 'oletus',  label: 'Ohuteavituse aluseks oleva ennustuse pikkus' },
  alertHoldS:      { value: 1800, unit: 's',     basis: 'oletus',  label: 'Ohuteavituse kestus pärast ohu lõppu' },

  scrambleS:       { value: 600,  unit: 's',     basis: 'oletus',  label: 'Aeg käsust hävitajate õhkutõusuni' },
  fighterKmh:      { value: 900,  unit: 'km/h',  basis: 'oletus',  label: 'Hävitaja kiirus teel drooni juurde ja tagasi' },
  loiterKmh:       { value: 600,  unit: 'km/h',  basis: 'oletus',  label: 'Hävitaja kiirus oodates ja drooni juures' },
  borderMarginKm:  { value: 8,    unit: 'km',    basis: 'oletus',  label: 'Hävitaja väikseim kaugus Venemaa piirist' },
  ovalLegKm:       { value: 24,   unit: 'km',    basis: 'oletus',  label: 'Hävitaja ovaali sirge lõigu pikkus' },
  turnKm:          { value: 6,    unit: 'km',    basis: 'oletus',  label: 'Hävitaja väikseim pöörderaadius' },
  fighterMinKmh:   { value: 220,  unit: 'km/h',  basis: 'allikas', label: 'Hävitaja väikseim kiirus' },
  audibleKm:       { value: 8,    unit: 'km',    basis: 'oletus',  label: 'Kaugus, millest alates kuulaja drooni ei kuule' },
  fighterAudibleKm: { value: 20,  unit: 'km',    basis: 'oletus',  label: 'Kaugus, millest alates kuulaja hävitajat ei kuule' },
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
