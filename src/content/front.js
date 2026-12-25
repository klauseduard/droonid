// The fighting along the front on the map «Ukraina ja Venemaa»: one red ring for each sector that Ukraine's General Staff
// names, with the average number of Russian attacks a day (the author's wish, 25.12.2026: beside the drone marks, on the
// same map). A ring stands at the town that gives the sector its name; the sector itself is longer.
import { FRONT_DAYS } from './front-days.js';

const PLACE = {
  pokrovsk: [37.18, 48.28], kostjan: [37.71, 48.53], huljai: [36.26, 47.66], 's-slob': [36.94, 50.29], loman: [37.82, 48.99], 'n-slob': [35.0, 51.15],
  slovjansk: [37.5, 48.86], kupjansk: [37.62, 49.71], orihhiv: [35.79, 47.57], oleksandr: [36.45, 47.98], kramatorsk: [37.35, 48.68], dnipro: [33.3, 46.8]
};
export const SECTORS = Object.entries(PLACE).map(([id, p]) => ({ id, p, ...FRONT_DAYS.sectors[id] })).sort((a, b) => a.avg - b.avg);
/** The number in the ring: whole attacks a day, or «<1». */
export const ringText = (v) => (v < 1 ? '<1' : String(Math.round(v)));

export const FRONT_TEXT = {
  eyebrow: 'Ukraina · lahingud rindel',
  names: { 'pokrovsk': 'Pokrovski rindelõik', 'kostjan': 'Kostjantõnivka rindelõik', 'huljai': 'Huljaipole rindelõik', 's-slob': 'Vovtšanski rindelõik Harkivi oblasti põhjaosas', 'loman': 'Lõmani rindelõik', 'n-slob': 'Rindelõik Sumõ oblasti piiril', 'slovjansk': 'Slovjanski rindelõik', 'kupjansk': 'Kupjanski rindelõik', 'orihhiv': 'Orihhivi rindelõik', 'oleksandr': 'Oleksandrivka rindelõik', 'kramatorsk': 'Kramatorski rindelõik', 'dnipro': 'Dnepri rindelõik Hersoni oblastis' },
  // {n}: the average a day; {max}: the most on one day
  box: 'Ukraina kindralstaabi teadete järgi ründas Venemaa sellel rindelõigul 1. oktoobrist 30. novembrini keskmiselt {n} korda päevas, kõige rohkem {max} korda ühe päeva jooksul.',
  boxLow: 'Ukraina kindralstaabi teadete järgi ründas Venemaa sellel rindelõigul 1. oktoobrist 30. novembrini keskmiselt vähem kui korra päevas, kõige rohkem {max} korda ühe päeva jooksul.',
  note: `Need on ühe sõdiva poole andmed. Keskmine on arvutatud nende päevade põhjal, mille kohta on rünnakute arv teada. Teadetes on rindelõik märgitud ainult ${FRONT_DAYS.share} protsendil kõigist rinde kokkupõrgetest. Ring on kaardil ühes punktis, kuid rindelõik ise on pikem.`,
  head: 'Lahingud rindel',
  panel: `<p>Punane ring tähistab rindelõiku. Arv ringis on Venemaa rünnakute keskmine arv päevas 1. oktoobrist 30. novembrini Ukraina kindralstaabi teadete järgi. Droonide loendus ei hõlma rindel kasutatavaid lühimaadroone, liugpomme ega suurtükituld, seepärast on lahingud märgitud eraldi. Pommide ja mürskude hulka ringid ei näita. Teadetes on rindelõik märgitud ainult ${FRONT_DAYS.share} protsendil kõigist rinde kokkupõrgetest. Venemaa kaitseministeeriumi teadetest me rünnakute arvu rindelõikude kaupa ei leidnud.</p><p>ÜRO inimõiguste seiremissiooni andmetel hukkus novembris Ukrainas, ka okupeeritud aladel, vähemalt 337 tsiviilisikut ja vigastada sai 1372. Hukkunutest 110 said surma liugpommide ja 69 lühimaadroonide tõttu.</p>`,
  countSrc: 'Ukraina kindralstaabi hommikused teated Telegramis, 1.10.–30.11.2026; loendus on tehtud selle ülevaate jaoks.'
};
export const FRONT_SRC = ['gsFront', 'unNov26'];
