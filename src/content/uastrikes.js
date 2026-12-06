// Where in Russia Ukraine's drones reach, as violet arrows on the map «Ukraina ja Venemaa»: the regions that Russia's
// Ministry of Defence names in its statements of 1 October to 30 November 2026 as those over which it says it shot down
// Ukrainian drones. It publishes two statements a day, one in the morning about the night and one in the evening about
// the day; a region counts for a day if either names it. The count of days is this model's own tally of the 61 days.
//
// This is the same standard as Russia's attack arrows (src/content/ruattacks.js): the other side's military reports,
// counted by day, and the same rule for the width. The ministry names regions and no numbers per region, so the width
// shows how often a region was named, not how many drones. The start of an arrow in Ukraine and its shape are assumptions;
// launch sites are not published. Regions on the border (Belgorod, Kursk, Bryansk), which the ministry names almost
// every day, and occupied Crimea are left out of the arrows and named in the text. Where Ukraine's General Staff claims a
// strike in a region, the text gives the claim and, where one exists, an independent report. A test checks that every
// arrow starts in Ukraine outside the occupied area, ends in Russia, does not cross Belarus and cites sources that exist.

import { widthKm } from './ruattacks.js';

const arrow = (a) => Object.assign(a, { kind: 'ukraina', halfKm: widthKm('droon', a.days) });
const named = (region, days) => `Venemaa kaitseministeerium nimetas ${region} 61 päevast ${days} päeva teadetes nende piirkondade seas, mille kohal tulistati ministeeriumi sõnul alla Ukraina droone.`;

export const UA_STRIKES = [
  arrow({
    id: 'moskva', days: 47, label: 'Moskva piirkond', path: [[34.8, 50.95], [36.0, 53.6], [37.5, 55.6]],
    title: 'Moskva piirkond: Ukraina droonid',
    html: `<p>${named('Moskva piirkonda', 47)} Kaugete piirkondade seas nimetas ministeerium seda kõige sagedamini.</p>`,
    src: ['modRu']
  }),
  arrow({
    id: 'krasnodar', days: 35, label: 'Krasnodari krai', path: [[35.2, 47.8], [36.9, 46.6], [38.9, 45.15]],
    title: 'Krasnodari krai: Ukraina droonid',
    html: `<p>${named('Krasnodari kraid', 35)} Krasnodari krais on Musta mere naftasadamad Novorossiisk ja Tuapse.</p>`,
    src: ['modRu']
  }),
  arrow({
    id: 'saratov', days: 26, label: 'Saratovi oblast', path: [[37.1, 49.3], [41.5, 50.6], [45.9, 51.5]],
    title: 'Saratovi oblast: Ukraina droonid',
    html: `<p>${named('Saratovi oblastit', 26)} Ukraina kindralstaabi teatel tabati 7. novembril Saratovi naftatöötlemistehast; sõltumatut kinnitust allikatest, mida selle mudeli jaoks loeti, ei leidunud.</p>`
      + '<p>Saratovi oblastis asub strateegiliste pommitajate lennubaas Engels-2. Kyiv Independenti andmetel teatasid Vene Telegrami kanalid 16. juulil 2026, et baasi tabasid Ukraina droonid; Ukraina sõjavägi seda ei kommenteerinud.</p>',
    src: ['modRu', 'gs42879', 'kiEngels']
  }),
  arrow({
    id: 'volgograd', days: 25, label: 'Volgogradi oblast', path: [[37.1, 49.3], [41.0, 48.9], [44.4, 48.75]],
    title: 'Volgogradi oblast: Ukraina droonid',
    html: `<p>${named('Volgogradi oblastit', 25)}</p>`,
    src: ['modRu']
  }),
  arrow({
    id: 'samara', days: 24, label: 'Samara oblast', path: [[35.9, 50.2], [43.5, 52.4], [50.0, 53.2]],
    title: 'Samara oblast: Ukraina droonid',
    html: `<p>${named('Samara oblastit', 24)} Ukraina kindralstaabi teatel tabati ööl vastu 25. novembrit Samara (Kuibõševi) ja Sõzrani naftatöötlemistehast. The Moscow Timesi andmetel ütles Samara oblasti kuberner, et oblasti kohal lasti alla 145 drooni ja üks inimene hukkus.</p>`,
    src: ['modRu', 'gs42995', 'mtSamara']
  }),
  arrow({
    id: 'tatarstan', days: 16, label: 'Tatarstan', path: [[35.4, 50.55], [43.0, 54.3], [49.0, 55.75]],
    title: 'Tatarstan: Ukraina droonid',
    html: `<p>${named('Tatarstani', 16)} Ukraina kindralstaabi teatel tabati ööl vastu 15. novembrit kaht Nižnekamski ettevõtet ja 19. novembril Kaleikino naftapumbajaama Almetjevski lähedal. Mediazona andmetel ütles Nižnekamski linnapea, et droonid ründasid linna tööstuspiirkonda; Kaleikino kohta ei ole ametivõimud The Moscow Timesi andmetel kommenteerinud.</p>`
      + '<p>Jelabuga lähedal Alabuga erimajandustsoonis on USA uurimiskeskuse CSIS andmetel avatud allikate järgi suur Geran-1 ja Geran-2 droonide tootmiskoht; teadete järgi toodab see üle 5500 drooni kuus.</p>',
    src: ['modRu', 'gs42911', 'gs42955', 'zonaNizhnekamsk', 'mtKaleikino', 'csisYelabuga']
  }),
  arrow({
    id: 'leningrad', days: 10, label: 'Leningradi oblast', path: [[33.0, 52.2], [32.0, 56.0], [30.3, 59.4]],
    title: 'Leningradi oblast: Ukraina droonid',
    html: `<p>${named('Leningradi oblastit', 10)} Teel sinna asuvad Novgorodi oblast, mida ministeerium nimetas 14 päeval, ja Eestiga piirnev Pihkva oblast, mida ta nimetas 11 päeval.</p>`
      + '<p>Ukraina kindralstaabi teatel tabati ööl vastu 9. novembrit Kiriši naftatöötlemistehast ja ööl vastu 11. novembrit Ust-Luga sadama naftaterminali. Meduza andmetel ütles Leningradi oblasti kuberner, et ööl vastu 9. novembrit lasti oblasti kohal alla 113 drooni; Ust-Luga kohta ütles ta, et droonirünnaku tõttu puhkes sadamas tulekahju ja kolm inimest sai viga.</p>',
    src: ['modRu', 'gs42879', 'gs42872', 'meduzaKirishi', 'expertUstLuga']
  }),
  arrow({
    id: 'baskortostan', days: 10, label: 'Baškortostan', path: [[36.6, 49.75], [45.5, 53.2], [55.8, 54.7]],
    title: 'Baškortostan: Ukraina droonid',
    html: `<p>${named('Baškortostani', 10)} Ukraina kindralstaabi teatel tabati 8. oktoobril Salavati naftakeemiakompleksi; sõltumatut kinnitust allikatest, mida selle mudeli jaoks loeti, ei leidunud.</p>`,
    src: ['modRu', 'gs42520']
  }),
  arrow({
    id: 'perm', days: 10, label: 'Permi krai', path: [[33.9, 51.55], [45.0, 56.5], [56.1, 57.9]],
    title: 'Permi krai: Ukraina droonid',
    html: `<p>${named('Permi kraid', 10)} Ukraina kindralstaabi teatel tabati 23. novembril koos Venemaal tegutseva vastupanuliikumisega «Tšornaja Iskra» Lukoili Permi naftatöötlemistehast. Novaja Gazeta Europe andmetel teatas Permi krai kuberner Ukraina droonide rünnakust.</p>`,
    src: ['modRu', 'gs42981', 'ngPerm']
  }),
  arrow({
    id: 'siber', days: 3, label: 'Uural ja Lääne-Siber', path: [[34.5, 51.15], [50.0, 57.0], [73.2, 55.0]],
    title: 'Uural ja Lääne-Siber: Ukraina droonid',
    html: '<p>Sverdlovski, Tjumeni ja Omski oblastit nimetas Venemaa kaitseministeerium kolmel päeval, kõigil neil õhtustes teadetes. Ukraina kindralstaabi teatel tabati Omski naftatöötlemistehast 8. oktoobril ja 11. novembril; Omsk on Ukrainast umbes 2300 km kaugusel. Kyiv Independenti andmetel teatas Omski oblasti kuberner 11. novembril, et oblastit ründavad Ukraina droonid, ja palus elanikel siseruumidesse jääda.</p>',
    src: ['modRu', 'gs42522', 'gs42879', 'kiOmsk']
  })
];

/** The paragraph on Ukraine's arrows in the panel of the map «Ukraina ja Venemaa». */
export const UA_STRIKES_TEXT = {
  html: '<p>Violetsed nooled näitavad Venemaa piirkondi, mille kohal Venemaa kaitseministeeriumi teatel lasti alla Ukraina droone. Ministeerium nimetab need piirkonnad hommikuses ja õhtuses teates; noole laius näitab, mitmel päeval 61-st piirkonda nimetati, mitte droonide arvu. Noole algus Ukrainas ja kuju on tinglikud. Peaaegu iga päev nimetab ministeerium piiriäärseid Belgorodi, Kurski ja Brjanski oblastit ning okupeeritud Krimmi; neid nooltega ei näidata. Ministeeriumi teadete järgi lasti oktoobris alla 18 958 ja novembris 15 848 Ukraina drooni; need summad on selle mudeli arvutatud. Need arvud ja Ukraina õhuväe arvud ei ole võrreldavad: üks pool loeb alla tulistatud droone, teine saadetud droone.</p>',
  src: ['modRu']
};
