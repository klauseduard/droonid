// «Droonitüübid»: the models that the comparison shows, each figure with who states it. Text of this model.
//
// A figure is { v, text?, lo?, who, est? }: v the value that bars and times use (the stated maximum where a source
// gives a range, lo its lower end), text how the value is written, who the kind of source, est true for an estimate
// by someone other than the maker or a government. A figure that no source gives is left out; the view then writes
// «andmed puuduvad» instead of guessing. A figure with text and no v is shown as that phrase, without a bar.

import { CONTROL } from './control.js';
import { ENGINES } from './engines.js';

/**
 * origin: ua Ukrainian strike drone, ru Russian strike, reconnaissance or decoy drone, def a means of defence (shown for comparison).
 * kind: the silhouette (wing, delta, jet, quad). only: the modes in which an entry appears, when not in all of them.
 * Ukrainian figures come mostly from the maker or from reporters, Russian figures mostly from Ukraine's military
 * intelligence (HUR) and from analysts; each figure names its source in `who`. Checked against the page text on
 * 5 December 2026.
 */
export const MODELS = [
  { id: 'an196', name: 'An-196 Ljutõi', origin: 'ua', kind: 'wing', role: 'Kaugmaa ründedroon',
    span: 6.7, length: 4.4, sizeWho: 'tiivaulatus: Kyiv Post; pikkus: Vene allikas Militarnyi vahendusel',
    plan: [
      { pts: [[0.47, 0], [0.48, 0.5], [0.58, 0.5], [0.6, 0]] },                        // a long straight wing
      { pts: [[0.46, 0.078], [0.46, 0.094], [0.95, 0.094], [0.95, 0.078]], apart: true }, // the two tail booms
      { pts: [[0.92, 0], [0.92, 0.1], [1, 0.1], [1, 0]] },                              // the tail between the booms, simplified
      { pts: [[0, 0], [0.02, 0.025], [0.08, 0.04], [0.6, 0.04], [0.69, 0.024], [0.71, 0]] }, // the fuselage pod
      { line: [[0.72, 0], [0.72, 0.065]], cls: 'prop' },                                // the pusher propeller
      { line: [[0.48, 0.5], [0.58, 0.5]], cls: 'fin' }                                  // the winglets
    ],
    planWho: 'Kahe sabatalaga madaltiibne lennuk, tiivaotste plaadid ja tagumine tõukepropeller Militarnyi kirjelduse järgi. Osade asukohta on hinnatud fotode järgi. Saba kuju allikad ei kirjelda ja joonisel on see lihtsustatud.',
    engine: { text: 'sisepõlemismootor, tagumine propeller', who: 'Militarnyi' },
    range: { v: 1000, text: '1000', who: 'Ukroboronprom 2022; hilisemates meediateadetes kuni 2000' },
    warhead: { v: 75, lo: 50, text: '50–75', who: 'Ukraina sõjaväeluure: põhiversioonis 50, Saratovi rünnakus 75' },
    price: { v: 200000, lo: 40000, text: '40 000–200 000', who: 'Kyiv Post 2026 (meedia hinnang): sõltub sihtmärgist ja lennukaugusest', est: true },
    html: '<p>Üks Soomes 2026. aasta märtsis alla kukkunud droonidest osutus An-196-ks. Teadete järgi saab operaator drooni teekonda satelliitside kaudu ka lennu ajal muuta (vt «Juhtimine»). Kyiv Post kirjutas 2026. aastal, et drooni hind sõltub sellest, millise sihtmärgi ja lennukauguse jaoks droon on varustatud.</p>',
    src: ['milLiutyi21', 'ukrob2022', 'milLiutyi', 'kpLiutyi', 'kp0608'] },
  { id: 'fp1', name: 'FP-1', origin: 'ua', kind: 'wing', role: 'Kaugmaa ründedroon',
    span: 6, length: 3.5, sizeEst: ['length'], sizeText: '6,0 m × ≈ 3,5 m',
    sizeWho: 'tiivaulatus: tootja Fire Point (koduleht, 2026); Militarnyi kirjutas 2026. aasta märtsis umbes 2,5-meetrisest tiivaulatusest. Pikkust tootja ei avalda; aeronaut.media ja poolakeelse Vikipeedia andmetel on see umbes 3,5 m, kuid Vikipeedia viitab seejuures Vene veebilehele avia.pro, mille järgi on tiivaulatus 2,5 m. Pikkus on seega hinnang',
    plan: [
      { pts: [[0.33, 0], [0.33, 0.28], [0.36, 0.5], [0.45, 0.5], [0.47, 0.28], [0.47, 0]] },  // a straight wing, tapered outboard
      { pts: [[0.4, 0.085], [0.4, 0.1], [0.92, 0.1], [0.92, 0.085]], apart: true },         // the two tail booms
      { pts: [[0.89, 0], [0.89, 0.1], [1, 0.1], [1, 0]] },                                   // the joined inverted V tail, seen from above
      { pts: [[0, 0], [0, 0.022], [0.02, 0.035], [0.56, 0.035], [0.6, 0.02], [0.6, 0]] },    // the box-like fuselage
      { line: [[0.62, 0], [0.62, 0.06]], cls: 'prop' },
      { line: [[0.36, 0.5], [0.45, 0.5]], cls: 'fin' }                                       // the endplates
    ],
    planWho: 'Kahe sabatalaga lennuk kastja kere, sirge tiiva, tiivaotste plaatide ja ühendatud ümberpööratud V-sabaga, nagu kirjeldavad analüütik H I Sutton ja väljaanne NV. Osade asukohta on hinnatud fotode järgi. Pikkus on hinnang, seepärast on piirjoon katkendlik.',
    engine: { text: 'tagumine propeller', who: 'H I Sutton (Covert Shores)' },
    speed: { v: 180, lo: 140, text: '140–180', who: 'tootja Fire Point (brošüür, 2025)' },
    range: { v: 3400, lo: 1400, text: '1400–3400', who: 'tootja Fire Point: 1400 (2025), uuemad versioonid 2700 ja kuni 3400 (2026)' },
    warhead: { v: 60, text: 'kuni 60', who: 'tootja Fire Point; Janes (2026). Ingliskeelses Vikipeedias on 60–120' },
    price: { v: 75000, lo: 55000, text: '55 000–75 000', who: 'tootja juhi sõnul 55 000–75 000 (ingliskeelne Vikipeedia; LB.ua 2026 Guardianile viidates); AP 2025: 55 000; peakonstruktori sihthind 2022: umbes 60 000' },
    html: '<p>Leedus alla kukkunud droon osutus FP-1-ks. Sõltumatu analüütik H I Sutton kirjutas 2026. aasta juulis, et FP-1 edu põhineb suuresti satelliitsidel Starlink Mini, mille abil piloot saab drooni viimases lennuetapis juhtida. Venemaa kohal see side ei tööta (vt «Juhtimine»). Fire Pointi juhi sõnul tehakse FP-1 või FP-2-ga umbes 60 protsenti Ukraina süvalöökidest Venemaale.</p>',
    src: ['fpSite', 'aeronautFP1', 'plwikiFP1', 'nvFP1', 'kpFP1', 'upFP1', 'huttonFP1', 'nwStar24', 'upStar2510', 'apFP', 'znFP', 'upFP', 'janesFP', 'lbFP', 'fp1'] },
  { id: 'geran2', name: 'Geran-2 (Shahed-136)', origin: 'ru', kind: 'delta', role: 'Kaugmaa ründedroon',
    span: 2.5, length: 3.5, sizeWho: 'Kyiv Post; CSIS: 2,5–3 m × 3,3–3,5 m',
    plan: [
      { pts: [[0.29, 0], [0.75, 0.5], [0.94, 0.5], [0.94, 0]] },                        // the cropped delta
      { pts: [[0, 0], [0.012, 0.03], [0.04, 0.048], [0.08, 0.055], [0.95, 0.055], [0.975, 0.035], [0.985, 0]] },
      { line: [[0.82, 0.5], [0.96, 0.5]], cls: 'fin' },                                // the fins at the wingtips
      { line: [[1, 0], [1, 0.1]], cls: 'prop' }
    ],
    planWho: 'Tiiva ja kere proportsioonid on mõõdetud Wikimedia Commonsi kasutaja Alexpl joonise järgi (CC BY 4.0). Stabilisaatorid tiivaotstes ja propeller sabas on joonistatud Kyiv Posti kirjelduse järgi. Propelleri suurus on tinglik.',
    engine: { text: 'kolbmootor, tagumine propeller', who: 'CSIS (mootor), Kyiv Post (propeller sabas)' },
    speed: { v: 185, text: 'üle 185', who: 'Kyiv Post' },
    range: { v: 2500, lo: 1000, text: '1000–2500', who: 'CSIS: analüütikute ja USA kaitseluure hinnangud', est: true },
    warhead: { v: 90, lo: 50, text: '50–90', who: 'Ukraina sõjaväeluure: suurenes 2025. aastal 50-lt 90-le' },
    price: { v: 80000, lo: 20000, text: '20 000–80 000', who: 'ümardatud vahemik kahest hinnangust: CSIS 20 000–50 000 dollarit; Yle 2025: 15 000–70 000 eurot', est: true },
    html: '<p>Geran-2 on Venemaal toodetav Iraani droon Shahed-136. Avaldatud andmete järgi on lõhkepea ninas, kütusepaak selle taga ning mootor ja propeller sabas. Ukraina sõjaväeluure teatel viidi 2025. aastal lennuarvuti, toiteplokk ja aku ninast sappa. Kyiv Posti 2023. aasta artikli järgi leiti ühest alla kukkunud droonist SIM-kaart ja 4G-modem.</p>',
    src: ['kp23', 'csis', 'isisWarhead', 'milHUR', 'yleCost', 'alexplShahed'] },
  // Geran-1 and S8000 «Banderol» (sixty-ninth language pass; research/models-new in the author's private notes)
  { id: 'geran1', name: 'Geran-1 (Shahed-131)', origin: 'ru', kind: 'delta', role: 'Kaugmaa ründedroon',
    span: 2.2, length: 2.6, sizeWho: 'Ukraina sõjaväeluure; CSIS',
    plan: [
      { pts: [[0.29, 0], [0.75, 0.5], [0.94, 0.5], [0.94, 0]] },
      { pts: [[0, 0], [0.012, 0.03], [0.04, 0.048], [0.08, 0.055], [0.95, 0.055], [0.975, 0.035], [0.985, 0]] },
      { line: [[0.82, 0.5], [0.96, 0.5]], cls: 'fin' },
      { line: [[1, 0], [1, 0.1]], cls: 'prop' }
    ],
    planWho: 'Kuju on lihtsustatud ja joonistatud Geran-2 järgi, mõõtmed vastavad aga Ukraina sõjaväeluure andmetele Geran-1 kohta. Shahed-131 tiivaotste stabilisaatorid ulatuvad Janesi andmetel ainult ülespoole, nii et pealtvaates neid ei näe.',
    engine: { text: 'Wankeli rootormootor, tagumine propeller', who: 'CSIS' },
    speed: { v: 180, text: 'umbes 180', who: 'CSIS (sama arv ka Shahed-136 kohta)', est: true },
    range: { v: 900, text: '900', who: 'Ukraina sõjaväeluure; CSIS: 700–1000' },
    warhead: { v: 15, text: '15', who: 'Ukraina sõjaväeluure; CSIS: 10–20' },
    html: '<p>Iraani droon Shahed-131 kannab Venemaal nime Geran-1. Droon on väiksem kui Shahed-136. Sellel on CSIS-i andmetel Wankeli mootor ja Ukraina sõjaväeluure andmetel 15-kilogrammine lõhkepea. Militarnyi andmetel kasutas Venemaa seda drooni Ukrainas esimest korda 13. oktoobril 2022 Kiievi oblastis. Ukraina õhuvägi loendab Shahed-131 ja Shahed-136 droone koos. Seetõttu ei selgu siin kasutatud allikatest, kui palju Geran-1 droone Venemaa 2026. aastal veel kasutab.</p>',
    src: ['hurGeran1', 'csis', 'mil131', 'janes131', 'alexpl131'] },
  { id: 'geran3', name: 'Geran-3', origin: 'ru', kind: 'jet', role: 'Reaktiivmootoriga ründedroon',
    span: 3, length: 3.5, sizeWho: 'Iraani Shahed-238 mõõtmed lekkinud Iraani esitluse järgi (Militarnyi, CSIS); Vene Geran-3 kohta valitsuse andmeid ei leidunud',
    plan: [
      { pts: [[0.29, 0], [0.75, 0.5], [0.94, 0.5], [0.94, 0]] },
      { pts: [[0, 0], [0.012, 0.025], [0.04, 0.04], [0.08, 0.046], [0.86, 0.046], [0.86, 0]] },
      { pts: [[0.84, 0], [0.84, 0.045], [0.98, 0.045], [1, 0.03], [1, 0]], cls: 'eng' },   // the turbojet, without a fairing
      { line: [[0.82, 0.5], [0.96, 0.5]], cls: 'fin' }
    ],
    planWho: 'Joonisel on Geran-2 tiib ja kere ning sabas katteta reaktiivmootor. Analüütik H I Sutton kirjutab, et Vene Geran-3 kere on sama mis Geran-2-l ja mootoril ei ole katet. Mõõtmed on Iraani Shahed-238 omad.',
    engine: { text: 'reaktiivmootor', who: 'Ukraina sõjaväeluure' },
    speed: { v: 370, lo: 300, text: '300–370', who: 'Ukraina sõjaväeluure, uuritud droon (2025)' },
    range: { v: 1000, text: 'kuni 1000', who: 'Ukraina sõjaväeluure' },
    html: '<p>Ukraina sõjaväeluure hindas 2025. aasta veebruaris, et reaktiivmootoriga Geran võib lennata 550–600 km/h. Sama aasta septembris uuritud droon lendas 300–370 km/h. Suurima kiiruse saavutavat see peamiselt õhutõrje ja segamise piirkonnas ning viimases sööstus. Ukraina õhuväe pressiesindaja Juri Ihnati sõnul ei jõua püüdurdroonid, mille kiirus on kuni 300 km/h, reaktiivdroonidele järele ja nende vastu tuleb kasutada rakette. Lõhkepea massi ega hinna kohta andmeid ei leitud.</p><p>Selle ülevaate jaoks tehtud arvutuse järgi teatas Ukraina õhuvägi 2026. aasta novembri hommikustes kokkuvõtetes kokku 5537 Venemaa droonist ja nimetas neist 2517 ehk 45 protsenti reaktiivdroonideks (oktoobris 40 protsenti). Kokkuvõtetest ei selgu, kui paljud reaktiivdroonid olid Geran-3.</p>',
    src: ['milHUR', 'milGeran3', 'milShahed238', 'csis238', 'huttonGeran', 'kpszsuNight', 'euronewsJet0207'] },
  { id: 'geran5', name: 'Geran-5', origin: 'ru', kind: 'jet', role: 'Reaktiivmootoriga ründedroon',
    span: 3.2, length: 6.5, sizeWho: 'Ukraina sõjaväeluure',
    plan: [
      { pts: [[0.43, 0], [0.43, 0.5], [0.52, 0.5], [0.52, 0]] },                        // the straight wing
      { pts: [[0.83, 0], [0.83, 0.25], [0.88, 0.25], [0.88, 0]] },                      // the tailplane
      { pts: [[0, 0], [0.02, 0.04], [0.06, 0.075], [0.1, 0.085], [0.9, 0.085], [0.97, 0.05], [1, 0]] },
      { pts: [[0.83, 0], [0.83, 0.055], [0.94, 0.055], [0.94, 0]], cls: 'eng' },        // the engine above the fuselage
      { line: [[0.82, 0.25], [0.9, 0.25]], cls: 'fin' }                                 // the endplate fins
    ],
    planWho: 'Sirge tiib, eraldi horisontaalstabilisaator otsaplaatidega ja mootor kere kohal Militarnyi kirjelduse ja Kremli avaldatud foto järgi. Osade asukohta on hinnatud Ukraina sõjaväeluure 3D-mudeli järgi.',
    engine: { text: 'reaktiivmootor', who: 'Ukraina sõjaväeluure' },
    speed: { v: 600, text: 'kuni 600', who: 'Ukraina sõjaväeluure' },
    range: { v: 1000, text: 'peaaegu 1000', who: 'Ukraina sõjaväeluure' },
    warhead: { v: 90, text: '90', who: 'Ukraina sõjaväeluure (Kyiv Posti vahendusel)' },
    price: { v: 100000, text: 'üle 100 000', who: 'ekspertide hinnang Meduza vahendusel (2026)', est: true },
    html: '<p>Ukraina sõjaväeluure teatel võttis Venemaa Geran-5 kasutusele 2026. aasta alguses. Stardimass on umbes 850 kilogrammi. Meduza viitab ekspertide hinnangule, mille järgi maksab Geran-5 üle 100 000 dollari, rohkem kui kaks korda nii palju kui Geran-2.</p>',
    src: ['hurGeran5', 'kpGeran5', 'milGeran5', 'meduzaG5', 'kremlinGeran5'] },
  { id: 's8000', name: 'S8000 «Banderol»', origin: 'ru', kind: 'jet', role: 'Väike tiibrakett',
    span: 2.2, length: 5, sizeWho: 'Ukraina sõjaväeluure: pikkus umbes 5 m, kere läbimõõt 30 cm, «suurus» umbes 2,2 m (NV loeb selle tiivaulatuseks)',
    plan: [
      { pts: [[0, 0], [0.02, 0.04], [0.06, 0.068], [0.97, 0.068], [1, 0.05], [1, 0]] },   // the body, 30 cm wide
      { pts: [[0.42, 0], [0.45, 0.5], [0.52, 0.5], [0.55, 0]] },                            // the folding wing (position assumed)
      { pts: [[0.88, 0], [0.94, 0.16], [0.98, 0.16], [0.98, 0]] }                            // the tail fins
    ],
    planWho: 'Kere pikkus ja läbimõõt on Ukraina sõjaväeluure järgi, tiivaulatus väljaande NV tõlgenduse järgi. Tiibade asukoht ja kuju ning saba stabilisaatorite suurus on tinglikud, sest allikates neid ei ole.',
    engine: { text: 'reaktiivmootor Swiwin SW800Pro (mudellennukitele mõeldud Hiina mootor)', who: 'Ukraina sõjaväeluure' },
    speed: { v: 650, lo: 520, text: '520–650', who: 'Ukraina sõjaväeluure: reisikiirus 520–560, suurim 620–650' },
    range: { v: 500, text: 'kuni 500', who: 'Ukraina sõjaväeluure' },
    warhead: { v: 150, text: 'kuni 150', who: 'Ukraina sõjaväeluure (2025); Ukrajinska Pravda (2026) ja RUSI: 114' },
    price: { v: 150000, lo: 50000, text: '50 000–150 000', who: 'Ukrajinska Pravda 2026 (ajakirjaniku hinnang); The Aviationist: sageli nimetatud 100 000', est: true },
    html: '<p>Banderol on väike tiibrakett. Sellel on Ukraina sõjaväeluure andmetel kokkuklapitavad tiivad ja mudellennukitele mõeldud Hiina reaktiivmootor. Raketti toodab luure teatel Orioni droonide tootja Kronstadt ning seda lastakse Orioni droonidelt, kõige sagedamini aga Mi-28N helikopteritelt. Teated maapinnalt laskmise kohta on vastukäivad. Ukrajinska Pravda andmetel on Banderoli 2025. aasta kevadest peale kasutatud peamiselt Odessa sadamate vastu. Ukraina õhuvägi toob Banderolid kuukokkuvõtetes eraldi välja ja teatas 2026. aasta augustist novembrini igal kuul 86–143 hävitatud raketist. Mi-28-lt lastavat relva nimetab Venemaa kaitseministeerium Dan-T-ks. Analüütikud on eri meelt, kas Dan-T on sama rakett, selle ekspordiversioon või hoopis teine rakett.</p>',
    src: ['hurS8000', 'upS8000', 'twzS8000', 'upS8000b', 'milDanT', 'janesDanT', 'kpDanT', 'aviDanT', 'dexDanT', 'rusiMini', 'kpszsuMonthly'] },
  { id: 'gerbera', name: 'Gerbera', origin: 'ru', kind: 'delta', role: 'Peibutusdroon',
    span: 2.5, length: 2, sizeWho: 'tiivaulatus: Ukraina sõjaväeluure; pikkus: Kyiv Post',
    plan: [
      { pts: [[0.3, 0], [0.72, 0.5], [0.92, 0.5], [0.92, 0]] },
      { pts: [[0, 0], [0, 0.03], [0.03, 0.04], [0.95, 0.04], [0.95, 0]] },
      { line: [[0.7, 0], [0.97, 0]], cls: 'fin' },                                      // one fin on the back
      { line: [[1, 0], [1, 0.09]], cls: 'prop' }
    ],
    planWho: 'Kärbitud deltatiib ilma tiivaotste stabilisaatoriteta ja üks stabilisaator kere peal Ukraina sõjaväeluure ja piirivalve fotode järgi. Washingtonis asuva uurimiskeskuse Institute for Science and International Security sõnul jäljendab Gerbera Shahedi kuju. Osade asukohad on hinnangulised.',
    engine: { text: 'kahetaktiline sisepõlemismootor', who: 'Institute for Science and International Security' },
    speed: { v: 160, text: 'kuni 160', who: 'Ukraina sõjaväeluure' },
    range: { v: 600, text: '600', who: 'Ukraina sõjaväeluure' },
    warhead: { v: 10, text: 'mõnel umbes 10', who: 'Institute for Science and International Security: lõhkepea on ainult osal Gerberatest', est: true },
    price: { v: 10000, text: 'umbes 10 000', who: 'Ukraina ametnikud' },
    html: '<p>Vineerist ja vahtplastist peibutis, mis paistab radaril ründedroonina. Selle ülesanne on tõmmata endale tuld ja kulutada kaitsja laskemoona.</p>',
    src: ['hurGerbera', 'kpGerbera', 'isisDecoy', 'gerbera', 'dpsuGerbera'] },
  { id: 'gerbera2', name: 'Gerbera-2', origin: 'ru', kind: 'delta', role: 'Relvastatud peibutusdroon',
    span: 3, length: 2.6, sizeWho: 'Ukraina sõjaväeluure',
    plan: [
      { pts: [[0.25, 0], [0.62, 0.5], [0.76, 0.5], [0.76, 0]] },
      { pts: [[0, 0], [0.015, 0.04], [0.05, 0.06], [0.8, 0.06], [0.95, 0.03], [0.96, 0]] },
      { line: [[0.78, 0], [0.93, 0]], cls: 'fin' },
      { line: [[1, 0], [1, 0.08]], cls: 'prop' }
    ],
    planWho: 'Osade asukohta on hinnatud Ukraina sõjaväeluure 3D-mudeli järgi, mille proportsioonid ei vasta luure enda nimetatud mõõtmetele.',
    speed: { v: 200, text: 'kuni 200', who: 'Ukraina sõjaväeluure' },
    range: { v: 1200, text: '1200', who: 'Ukraina sõjaväeluure' },
    warhead: { v: 25, text: 'kuni 25', who: 'Ukraina sõjaväeluure' },
    html: '<p>Gerbera relvastatud versioon. Ukraina sõjaväeluure uuritud droonis oli 10-kilogrammine lõhkepea. Väidete järgi võib lõhkepea kaaluda kuni 25 kilogrammi.</p>',
    src: ['hurGerbera2', 'gerbera2'] },
  { id: 'parodija', name: 'Parodija', origin: 'ru', kind: 'wing', role: 'Peibutusdroon',
    engine: { text: 'kolbmootor, propeller ninas', who: 'The War Zone; Institute for Science and International Security: kahetaktiline mootor DLE55RA' },
    warhead: { text: 'lõhkepead ei ole', who: 'Ukraina sõjaväeluure' },
    price: { v: 10000, text: 'umbes 10 000', who: 'The War Zone’i autori hinnang (2025)', est: true },
    html: '<p>Vineerist peibutusdroon. See on väiksem ja odavam kui Shahed-136, kuid jäljendab Luneburgi läätse abil Shahedi radaripeegeldust. Washingtonis asuva uurimiskeskuse Institute for Science and International Security sõnul on see vineerist kõrgtiibne lennuk, palju väiksem kui Shahed. Ukraina sõjaväeluure teatel kukkus 2024. aasta novembris kaks Parodijat Moldovas alla. Mõõtmete, kiiruse ega lennukauguse kohta andmeid ei leitud.</p>',
    src: ['hurParodija', 'isisDecoy', 'twzParodija'] },
  { id: 'orlan10', name: 'Orlan-10', origin: 'ru', kind: 'wing', role: 'Luuredroon',
    span: 3.1, length: 1.8, sizeWho: 'Ukraina sõjaväeluure («deklareeritud andmed»); väljaande Airforce Technology andmetel on pikkus 2 m',
    // read by eye from three photos on Commons (SlavicBrotherhood2018-16 and -18; the one shot down over Donetsk oblast)
    plan: [
      { pts: [[0.24, 0], [0.24, 0.125], [0.315, 0.485], [0.335, 0.5], [0.4, 0.5], [0.417, 0.485], [0.42, 0.125], [0.42, 0]] },
      { pts: [[0.865, 0], [0.89, 0.14], [0.967, 0.14], [0.967, 0]] },                   // the tailplane
      { pts: [[0, 0], [0.03, 0.012], [0.14, 0.025], [0.6, 0.025], [0.97, 0.008], [1, 0]] },
      { line: [[0.85, 0], [1, 0]], cls: 'fin' },                                    // one tall fin
      { line: [[0, 0], [0, 0.07]], cls: 'prop' }
    ],
    planWho: 'Sirge tiivaga lennuk, propeller ninas ja üks kõrge vertikaalstabilisaator sabas. Piirjoon on mõõdetud Venemaa kaitseministeeriumi ja Ukraina ametiasutuste fotode järgi, osade asukohad on ligikaudsed.',
    engine: { text: 'bensiinimootor, propeller ninas', who: 'Ukraina kaitseministeeriumi väljaanne ArmyInform (mootor); propeller fotode järgi' },
    speed: { v: 150, lo: 90, text: '90–150', who: 'Ukraina sõjaväeluure («deklareeritud andmed»)' },
    range: { v: 600, text: '600', who: 'Ukraina sõjaväeluure («deklareeritud andmed»); drooni ja operaatori raadioside ulatub 120 kilomeetrini' },
    warhead: { text: 'lõhkepead tavaliselt ei ole', who: 'Ukraina sõjaväeluure liigitab Orlan-10 luuredrooniks; relvastatud versiooni lõhkekehade massi kohta andmeid ei leitud' },
    price: { text: 'ühe drooni hind ei ole selge', who: 'RUSI 2022: 87 000–120 000 dollarit süsteemi kohta; Army Recognition 2018: sama summa ühe drooni kohta' },
    html: '<p>Orlan-10 otsib rinde kohal sihtmärke ja edastab nende asukoha Vene suurtükiväele. Briti mõttekoda RUSI raporteeris 2022. aastal, et suurtükivägi võib avastatud sihtmärgile reageerida juba kolme minutiga, kui droon on kohal. Muidu kulub selleks tavaliselt umbes 20 minutit. Venemaa kaitseministeerium avaldas 2022. aasta mais video ka relvastatud versioonist, mis kannab nelja lõhkekeha. Orlan-10 on jõudnud ka riikidesse, mis ei sõdi. Türgist on sellist drooni leitud kahel korral, ent ühel neist põhineb drooni tüüp võimude esialgsel hinnangul. Rumeenias tundsid ajakirjanikud Orlan-10 ära fotode järgi. Eestist ega teistest Balti riikidest ülevaate koostamisel selliseid juhtumeid ei leitud.</p><p>Operaator saab drooni juhtida ja kaamerapilti vaadata kuni 120 kilomeetri kaugusel. Kaugemal lendab droon ette antud programmi järgi ning salvestab pildi (vt «Juhtimine»). Moskva analüüsikeskuse CAST andmetel jõuab videopilt operaatorini ka kaugemalt, kui teine Orlan-10 signaali vahendab.</p>',
    src: ['hurOrlan', 'aftechOrlan', 'armyOrlan', 'rusiOrlan', 'armyrecOrlan', 'tassOrlan', 'tassOrlanVideo', 'castOrlan', 'stcOrlan', 'dikenOrlan', 'tgOrlan', 'hotnewsOrlan2'] },
  { id: 'sting', name: 'Sting', origin: 'def', kind: 'quad', role: 'Püüdurdroon, kasutusel Ukrainas',
    span: 0.4, length: 0.4, sizeEst: ['span'], sizeText: '≈ 0,4 m × 0,3–0,45 m', dimText: { length: '0,3–0,45' },
    sizeWho: 'pikkus 30–45 cm: Al Jazeera (infograafik, 2026); aeronaut.media hindab joonistel 30–35 cm. Laiuse kohta andmeid ei leitud; umbes 0,4 m on selle ülevaate jaoks fotode põhjal tehtud hinnang',
    plan: [
      { pts: [[0.38, 0], [0.4, 0.32], [0.54, 0.32], [0.56, 0]] },                            // the small wings
      { pts: [[0.62, 0], [0.62, 0.44], [0.7, 0.44], [0.7, 0]] },                             // the pylon of the four rotors
      { pts: [[0, 0], [0.03, 0.08], [0.1, 0.13], [0.18, 0.15], [0.95, 0.15], [1, 0.11], [1, 0]] }, // the body
      { circle: [0.66, 0.46, 0.04], cls: 'eng' },                                             // the motors
      { line: [[0.75, 0.38], [0.75, 0.5]], cls: 'prop' }
    ],
    planWho: 'Pealtvaade horisontaallennul: silindriline kere, väikesed tiivad ja tiibade taga neli mootorit aeronaut.media kirjelduse ning Al Jazeera ja Ukraina kindralstaabi piltide järgi. Laius on hinnang, seepärast on piirjoon katkendlik.',
    speed: { v: 340, lo: 280, text: '280–340', who: 'suurim kiirus tootja Wild Hornetsi järgi: tootelehel 280, avalehel 340 (vaadatud 23.12.2026); 2025. aasta katselennul kuni 315 (Business Insider tootjale viidates)' },
    price: { v: 2500, lo: 2000, text: '2000–2500', who: 'tootja Wild Hornets: 2200 (koduleht, 2026) ja 2500 (Business Insider 2025); Yle 2025: veidi üle 2000 euro' },
    html: '<p>Kiire väike droon, mis jõuab õhus teisele droonile järele ja rammib seda või lõhkeb selle kõrval.</p>',
    src: ['whSting', 'whHome', 'ajSting', 'aeronautSting', 'biSting', 'yleCost'] },
  { id: 'merops', name: 'Merops', origin: 'def', kind: 'wing', role: 'Püüdurdroon, kasutusel Poolas ja Rumeenias',
    speed: { v: 280, text: 'üle 280', who: 'USA sõjaväeametnikud Business Insideri vahendusel; Militarnyi' },
    price: { v: 15000, lo: 14500, text: '14 500–15 000', who: 'USA ametnikud NATO veebilehel 2025: umbes 14 500; Business Insider 2025 ja The War Zone 2026: umbes 15 000' },
    html: '<p>USA püüdurdroon (AS-3 Surveyor). NATO teatel laenas USA armee 2025. aasta lõpus operatsiooni Eastern Sentry raames Poolale ja Rumeeniale kümneid Meropsi püüdurdroone. Poola relvastusagentuuri teatel kuulub Merops droonitõrjesüsteemi SAN koosseisu, mille Poola tellis 2026. aasta jaanuaris. Leedu valitsus kiitis 2026. aasta aprillis heaks 48 lõhkepeata drooni katseostu. Business Insideri andmetel lõhkeb Merops lahingus sihtmärgi kõrval ja hävitab selle. Kui Merops mööda lendab, laskuvat see langevarjuga maha. Mõõtmete kohta andmeid ei leitud.</p>',
    src: ['natoMerops', 'biMerops', 'milMerops', 'twzMerops', 'dlapilotaSan', 'lrtMerops'] },
  { id: 'blaze', name: 'BLAZE', origin: 'def', kind: 'quad', role: 'Püüdurdroon, Läti tootja Origin Robotics',
    range: { v: 10, text: 'üle 10', who: 'tootja (EDR, 2025)' },
    warhead: { v: 0.8, text: '0,8', who: 'tootja (EDR, 2025)' },
    html: '<p>Läti kaitseminister Andris Sprūds teatas 6. veebruaril 2026, et Läti, Eesti ja Belgia said esimesed püüdurdroonid BLAZE. Kaitsevägi katsetas BLAZE’i 2026. aasta märtsis Rutjal droonitõrje õppusel. Läti kaitseminister Raivis Melnis ütles 2026. aasta augustis, et Läti hakkas neid ostma 2025. aasta lõpus ja lõhkepäid esialgu ei ostetud. Kiiruse, hinna ega mõõtmete kohta andmeid ei leitud.</p>',
    src: ['lsmBlaze', 'milRutja26', 'lsmBlazeMelnis', 'edrBlaze'] },
  { id: 'aim9', name: 'Rakett AIM-9', origin: 'def', kind: 'none', only: ['hind'], role: 'Lühimaa õhk-õhk-rakett, NATO hävitajate relv',
    price: { v: 400000, text: 'umbes 400 000', who: 'Kyiv Independent 2025 (meediateadete põhjal)', est: true },
    html: '<p>Kyiv Independenti andmetel tabati Poola kohal 2025. aasta septembris alla tulistatud droonidest kolm selliste rakettidega. Rumeenia väljaanne HotNews kirjutas anonüümsetele sõjaväeallikatele viidates, et 19. mail 2026 tulistas Rumeenia F-16 Eesti kohal drooni alla raketiga AIM-9X. Valitsuste avaldustest nendele kahele teatele kinnitust ei leitud. Lublini prokuratuuri teatel lasti AIM-9X Poola kohal välja ka hävitajalt F-35 ja rakett tabas kogemata elumaja katust.</p>',
    src: ['kiAim', 'hotnewsAim', 'prokLublin0910'] },
  { id: 'aim120', name: 'Rakett AIM-120', origin: 'def', kind: 'none', only: ['hind'], role: 'Keskmaa õhk-õhk-rakett, NATO hävitajate relv',
    price: { v: 2000000, lo: 1500000, text: '1,5–2 miljonit', who: 'Militarnyi 2025 (müügilepingute põhjal)', est: true },
    html: '<p>Hind ei ole avalik. Militarnyi arvutas selle USA liitlastele tehtud müügilepingute põhjal.</p>',
    src: ['milAim'] }
];

/** Every source key that the models cite. */
export function modelSources() { return [...new Set(MODELS.flatMap((m) => m.src))]; }

/** The texts of the comparison view. */
export const COMPARE = {
  modes: [
    { id: 'klassid', label: 'Ülesanded' },
    { id: 'mudelid', label: 'Mudelid' },
    { id: 'kiirus', label: 'Kiirus' },
    { id: 'mootor', label: ENGINES.mode },
    { id: 'kaugus', label: 'Lennukaugus' },
    { id: 'juht', label: CONTROL.mode },
    { id: 'lohkepea', label: 'Lõhkepea' },
    { id: 'hind', label: 'Hind' }
  ],
  hint: {
    klassid: 'Kuus lendavat droonitüüpi ülesande järgi, mere- ja maismaadroonid ning võrdluseks õhupall. Klõpsa kaardil ja loe, mida seda tüüpi droon teeb ning millised mudelid sellesse tüüpi kuuluvad.',
    mudelid: 'Droonid samas mõõtkavas. Klõpsa droonil, et näha selle andmeid.',
    kiirus: 'Kiirus ja aeg, mis kulub droonil 860 kilomeetri läbimiseks Ukraina lähimast punktist Ust-Lugani ning 30 kilomeetri läbimiseks Ust-Lugast Eesti piirini. Punane joon tähistab hävitaja väikseimat kiirust. Tegelik teekond on sirgest pikem.',
    kaugus: 'Lennukaugus. Punane joon tähistab linnulennulist kaugust Ukraina lähimast punktist Ust-Lugani. Tegelik teekond on sirgest pikem.',
    lohkepea: 'Lõhkepea mass. Kui droonil lõhkepead ei ole, on arvu asemel vastav märkus.',
    hind: 'Ühe drooni või raketi hind USA dollarites. Skaala on logaritmiline: iga järgmine jaotisjoon tähistab kümme korda suuremat summat. Tõrjevahendid on siin hinna võrdluseks: püüdurdroon Sting on kasutusel Ukrainas, Merops Poolas ja Rumeenias, raketid on NATO hävitajate relvad. Peaministri sõnul tegutsesid Eestis 2026. aasta märtsis NATO Balti õhuturbe raames liitlaste hävitajad. Mida Eesti kohal kasutati ja millised vahendid on Eestil endal, on kirjas vaates «Tõrje».'
  },
  rows: { ua: 'Ukraina ründedroonid', ru: 'Venemaa ründe-, luure- ja peibutusdroonid', def: 'Võrdluseks: püüdurdroonid' },
  origin: { ua: 'Ukraina', ru: 'Venemaa', def: 'tõrjevahend' },
  hangarLabel: 'Droonid samas mõõtkavas',
  scaleLabel: 'Mõõtkava',
  noData: 'andmed puuduvad',
  noSize: 'mõõtmed puuduvad',
  noLength: 'pikkus puudub',
  dims: { span: 'tiivaulatus', width: 'laius', length: 'pikkus' },
  priceUnit: 'USD',
  toTarget: 860, toBorder: 30,
  toTargetLabel: '860 km: Ukraina lähimast punktist Ust-Lugani',
  fighterMin: (kmh) => `hävitaja väikseim kiirus ${kmh} km/h`,
  race: { play: 'Esita võidulend', label: '860 kilomeetri võidulend', start: 'Ukraina', end: 'Ust-Luga', clock: (t) => `lennuaeg ${t}` },
  note: 'Arvud on tootjate, valitsuste, analüütikute ja ajakirjanike avaldatud ligikaudsed väärtused. Drooni andmetes on iga arvu juures kirjas, kellelt see pärineb. Heledam tulp on hinnang, mitte tootja või valitsuse avaldatud arv.',
  panelHint: 'Klõpsa joonisel droonil, et näha selle andmeid. Joonise all saab valida, mida võrrelda.',
  tasksTitle: 'Droonitüübid ja õhupall',
  back: 'Kõik droonid',
  classModels: 'Mudelid selles võrdluses',
  classNoModels: 'Seda tüüpi mudeleid selles võrdluses ei ole.',
  card: { engine: 'Mootor', speed: 'Kiirus', range: 'Lennukaugus', warhead: 'Lõhkepea', size: 'Tiivaulatus × pikkus', price: 'Hind' }
};
