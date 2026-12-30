/**
 * What was added to the page or corrected on it, newest first (the author's wish, 25.12.2026). The first view shows the
 * three entries marked `first`; the window behind the link shows them all.
 *
 * What belongs here: does an earlier reader now know something differently? New incidents and new parts do, and so do
 * corrected facts and important developments in a case; wording, design and further sources do not. A correction is
 * marked `first` only when it concerns an incident in Estonia or changes a main conclusion.
 *
 * date: the day on which it reached the page. An incident is a sentence in the past tense; a new part is a topic, a
 * colon and its content; a correction begins with «Parandus:».
 * go: 'abroad:<id>' an incident on the map of Europe, 'incident:<id>' one on the map of Estonia, 'place:<map>/<id>' a
 * place on a map, 'mode:<topic>/<mode>[/<item>]' a mode of a topic, 'kaart:<id>', 'teema:<id>' and 'lend:<id>' a view. No go: a plain line.
 * 'pane:<id>' a tab of the panel. see: words of the panel's text to which the link scrolls, where the news is not at the top of the place that opens.
 */
export const UPDATES = {
  recent: 'Viimati lisatud',
  all: 'Täiendused ja parandused',
  title: 'Täiendused ja parandused',
  intro: 'Olulisemad täiendused ja parandused. Kuupäev näitab, millal need ülevaatesse lisati.',
  items: [
    { date: '30.12.2026', t: 'Meri uhub Ida-Virumaa randadesse droonide tükke', go: 'kaart:laht', see: 'Droonide tükid rannas' },
    { date: '28.12.2026', t: 'Putin tunnistas, et Soomes alla tulistatud rakett oli Venemaa oma', go: 'abroad:c06', first: true },
    { date: '26.12.2026', t: 'Kalender: rünnakud Ust-Lugale ja Primorskile ning juhtumid Eestis', go: 'mode:nafta/loogid' },
    { date: '26.12.2026', t: 'Parandus: Ust-Luga ja Primorski ründamise kuupäevad', go: 'mode:nafta/loogid' },
    { date: '26.12.2026', t: 'Lennu kulg: vali, mis drooniga teel juhtub, ja vaata, kuhu ta lendab', go: 'teema:kulg', first: true },
    { date: '26.12.2026', t: 'Parandus: näidislennul «Segamine» ei pöördu droon enam tagasi sihtmärgi poole, sest allikates seda ei ole', go: 'lend:segamine' },
    { date: '26.12.2026', t: 'Nafta ja riigieelarve: löökide mõju Venemaa naftatöötlemisele ja löökide põhjused', go: 'mode:nafta/nafta' },
    { date: '26.12.2026', t: 'Mere- ja maismaadroonid: liigid, juhtimine ja miks meredroon võõrasse randa satub', go: 'mode:tyybid/klassid/cls-7' },
    { date: '25.12.2026', t: 'Soomes tulistati alla Vene tiibrakett H-101', go: 'abroad:c06' },
    { date: '25.12.2026', t: 'Ohuteavitus: kuidas varjuda ja kust saada ajakohast teavet', go: 'pane:ohuteavitus', first: true },
    { date: '25.12.2026', t: 'Parandus: piirkondade kaugused joonisel «Kui sageli ja kui kaugel»', go: 'kaart:ukraina', see: 'Kui sageli ja kui kaugel' },
    { date: '25.12.2026', t: 'Sõjakaart: Venemaa rünnakud rindelõikude kaupa Ukraina kindralstaabi teadete järgi', go: 'kaart:ukraina', see: 'Punane ring tähistab rindelõiku' },
    { date: '25.12.2026', t: 'Sõjakaart: lisatud Krimm ning märgid rindejoone äärsete ja okupeeritud alade kohta', go: 'kaart:ukraina', see: 'Küsimärgiga katkendring on okupeeritud aladel' },
    { date: '25.12.2026', t: 'Euroopa kaart: viis juhtumit Soome lahelt ja Lõuna-Soomest', go: 'abroad:d01' },
    { date: '24.12.2026', t: 'Drooni juhtimine: Starlinki piirangud', go: 'mode:tyybid/juht/ctl-sat', see: 'Venemaa kohal Starlink ei tööta' },
    { date: '23.12.2026', t: 'Soome hävitaja tulistas alla raketi, mis tuli üle idapiiri', go: 'abroad:c06' },
    { date: '23.12.2026', t: 'Drooni mootor: kolb- ja reaktiivmootor', go: 'mode:tyybid/mootor' },
    { date: '23.12.2026', t: 'Õhupall: mille poolest see droonist erineb ja kuidas seda sõjas kasutatakse', go: 'mode:tyybid/klassid/cls-6' },
    { date: '23.12.2026', t: 'Parandus: Euroopa kaardil mitme juhtumi koht, kulg ja droonide päritolu', go: 'kaart:euroopa' },
    { date: '23.12.2026', t: 'Parandus: millal ja kust lendas Krabi droon 11. novembril üle Läti', go: 'incident:i1111' },
    { date: '23.12.2026', t: 'Drooni juhtimine: kui kaugele ulatub operaatori käsk ja millal lendab droon ise', go: 'mode:tyybid/juht' },
    { date: '23.12.2026', t: 'Vene luuredroon Orlan-10: andmed, joonis ja foto', go: 'mode:tyybid/mudelid/orlan10' },
    { date: '22.12.2026', t: 'Ukraina ballistiline rakett FP-7: mida president Zelenskõi on löökide kohta teatanud', go: 'kaart:ukraina', see: 'ballistilist raketti FP-7' },
    { date: '21.12.2026', t: 'Vene ründedroon Geran-1 ja väike tiibrakett S8000 «Banderol»: andmed ja joonised', go: 'mode:tyybid/mudelid/geran1' },
    { date: '20.12.2026', t: 'Hävitatud Shahed-tüüpi droonid: Ukraina õhuväe andmed kuude kaupa', go: 'mode:ukraina/tyybid' },
    { date: '20.12.2026', t: 'Rakettide ja droonide lend sihtmärgini: kõrgus, lennuaeg ja nähtavus radaril', go: 'mode:torje/lend' },
    { date: '20.12.2026', t: 'Euroopa kaart: seitse novembri ja detsembri juhtumit Saksamaast Türgini', go: 'kaart:euroopa' },
    { date: '20.12.2026', t: 'Kertši väina sild: rünnakud ja kahjustused alates 2022. aastast', go: 'place:ukraina/kerch-bridge' },
    { date: '14.12.2026', t: 'Eesti õhuruumi sisenes droon ka 3. mail ja 1. septembril 2026', go: 'incident:i0503' },
    { date: '14.12.2026', t: 'Droonid Ukraina ja Venemaa tuumaelektrijaamade juures: juhtumid IAEA dokumentides', go: 'place:ukraina/ua-zaes' },
    { date: '13.12.2026', t: 'Venemaa ja Ukraina õhurünnakud: piirkonnad rünnatud poole teadete järgi', go: 'kaart:ukraina' },
    { date: '13.12.2026', t: 'Parandus: Aakre droon kukkus 24. augustil 2025, mitte 2026', go: 'incident:i250824' },
    { date: '06.12.2026', t: 'Ülevaade avaldati' }
  ]
};

/** Where an entry leads, with the words to scroll to after «|». Several entries open the same map, so each link carries
 *  its own words; a lookup by the map alone sent them all to the first entry's paragraph (found 25.12.2026). */
export const addressOf = (x) => x.go + (x.see ? '|' + x.see : '');
