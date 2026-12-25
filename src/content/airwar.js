// The air war on the map «Ukraina ja Venemaa»: one mark in each region of the defending country, sized by the days on
// which the defending side's own reports name the attacker's weapons over it, 1 October to 30 November 2026 (61 days).
// Ukraine: the Air Force's real-time tracking posts, a drone or missile reported in flight over the oblast. Russia: the
// Ministry of Defence's morning and evening statements, a Ukrainian drone that it says it shot down over the region.
// The same counting by day for both, and the same classes as the width of the arrows that the marks replace (the
// author's decision after a review of the map, 13.12.2026). The counts are this model's own tally of those reports.

import { AIRWAR_PLACES, FARTHEST } from './airwar-places.js';
import { AIRWAR_DAYS, CRIMEA_DAYS } from './airwar-days.js';
import { widthKm } from './ruattacks.js';

export const AIRWAR_PERIOD = 61;

/** The class of a mark by its days: 3 for 54–61, 2 for 41–53, 1 for 19–40, 0 for 1–18, and -1 for a region never
 *  named. The thresholds are those of the arrows' width (widthKm in ruattacks.js); a test keeps the two equal. */
export const airwarClass = (days) => (days >= 54 ? 3 : days >= 41 ? 2 : days >= 19 ? 1 : days >= 1 ? 0 : -1);
export const CLASS_DAYS = [[1, 18], [19, 40], [41, 53], [54, 61]];
// the arrows' rule, for the test: each class starts where an arrow's width changes
export const ARROW_STEPS = [widthKm('droon', 18) !== widthKm('droon', 19), widthKm('droon', 40) !== widthKm('droon', 41), widthKm('droon', 53) !== widthKm('droon', 54)];

/** Every region with a mark: its place, its distance from the other side's held land, and its days. */
export const AIRWAR = Object.entries(AIRWAR_PLACES).filter(([iso]) => AIRWAR_DAYS[iso]).map(([iso, pl]) => {
  const s = AIRWAR_DAYS[iso], days = [...s].filter((c) => c === '1').length;
  return { iso, side: pl.side, name: pl.name, p: pl.p, km: pl.km, days, cls: airwarClass(days), strip: s };
});

/** Occupied Crimea: Ukraine's drones by the claims of Russia's Ministry of Defence, as over Russia's regions, but it is
 *  occupied Ukraine, so it stands outside AIRWAR and counts neither among Russia's regions nor in the chart. The ministry
 *  never names Donetsk, Luhansk, Zaporizhzhia or Kherson oblast in these statements (154 read, 25.12.2026). */
export const CRIMEA = (() => {
  const days = [...CRIMEA_DAYS].filter((c) => c === '1').length;
  return { iso: 'UA-43', side: 'ru', occupied: true, p: [34.25, 45.3], days, cls: airwarClass(days), strip: CRIMEA_DAYS };
})();

/** The oblasts that the front line crosses: at least 5 % occupied on the map's own data of 4.12.2026 (Kharkiv 6 %, Donetsk
 *  and Zaporizhzhia 79 %, Kherson 73 %). Near the front the count holds only a part of the attacks, so their marks have a
 *  dashed ring. OCCUPIED: a place in the occupied part of each oblast, where the number of days is not known. */
export const FRONT = ['UA-63', 'UA-14', 'UA-23', 'UA-65'];
export const OCCUPIED = [{ iso: 'UA-09', p: [38.95, 48.95] }, { iso: 'UA-14', p: [38.0, 47.55] }, { iso: 'UA-23', p: [35.75, 46.95] }, { iso: 'UA-65', p: [34.0, 46.4] }];

/** The sources of each side's count. */
// missiles: the paragraph on Ukrainian missiles against Russia and Russian missiles against Ukraine
export const AIRWAR_SRC = { ua: ['kpszsuTrack'], ru: ['modRu'], missiles: ['modRuWeekly', 'upIhnat1026', 'kiFP7', 'cp24FP7', 'kiberFP7', 'dniproFP7', 'insFP7', 'errFP7', 'ttjaSanktsioonid', 'euReg2022350', 'kapo2526'] };

/**
 * What the strikes hit, over the whole war (the author's request, 13.12.2026): figures from independent sources, each
 * checked against its primary source on 13.12.2026, for both sides wherever a source covers both. null until the
 * editor's wording is in. blocks: { title, text, bars: [{ label, value, side: 'ru'|'ua'|'x', unverified }], table:
 * { head, rows }, after }; src: the sources of the section.
 */
export const HITS = {
  heading: 'Mida löögid on tabanud',
  blocks: [
    { text: '<p class="note">Arvud on sõja eri perioodide kohta ja pärinevad eelkõige sõltumatutest allikatest, sest sõdivate poolte enda andmed ei ole üldjuhul usaldusväärsed, olgu sõda milline tahes. Iga arvu juures on kirjas, millist aega see hõlmab.</p>' },
    {
      title: 'Üks meetod mõlema poole kohta',
      text: '<p>ÜRO inimõiguste ülemvoliniku büroo arvestab ainult rünnakuid, mida ta on ise kontrollinud. Tema 29. juuni 2026 aruande järgi tabasid Venemaa relvajõud 2025. aasta oktoobrist 2026. aasta märtsini elektri tootmise, ülekande ja jaotuse rajatisi Ukraina valitsuse kontrolli all oleval alal vähemalt 423 korda. Ukraina relvajõud tabasid samal ajal selliseid rajatisi Donetski, Luhanski, Zaporižžja ja Hersoni oblasti okupeeritud aladel ning Krimmis vähemalt 29 korda, neist viiel korral said kahjustada tootmisrajatised. Aruande järgi kehtivad samad rahvusvahelise humanitaarõiguse nõuded ka Ukraina tahtlikele rünnakutele energiataristule. Arvud on ühe talve kontrollitud miinimumid.</p>',
      bars: [
        { label: 'Venemaa relvajõud, Ukraina valitsuse kontrolli all oleval alal', value: 423, shown: 'vähemalt 423', side: 'ru' },
        { label: 'Ukraina relvajõud, okupeeritud aladel ja Krimmis', value: 29, shown: 'vähemalt 29', side: 'ua' }
      ]
    },
    {
      title: 'Tsiviilohvrid',
      // paired by place, not by perpetrator: the paragraph that gives 2087 names no cause (fiftieth language pass)
      text: '<p>ÜRO inimõiguste ülemvoliniku büroo 9. detsembri 2026 aruande järgi hukkus 1. juunist 30. novembrini 2026 Ukraina valitsuse kontrolli all oleval alal vähemalt 2087 tsiviilisikut; need surmad on büroo kontrollinud. Venemaa ametivõimude teatel hukkus samal ajal Venemaal 427 tsiviilisikut; seda arvu ei ole büroo saanud kontrollida. ÜRO inimõiguste seiremissiooni andmetel põhjustasid raketid ja kaugdroonid 2026. aasta oktoobris 55 protsenti ja 2025. aastal 35 protsenti Ukraina tsiviilohvritest.</p>',
      bars: [
        { label: 'Ukraina valitsuse kontrolli all olev ala', value: 2087, shown: 'vähemalt 2087 (kontrollitud)', side: 'x' },
        { label: 'Venemaa', value: 427, shown: '427 (Venemaa ametivõimude teatel, kontrollimata)', side: 'x', unverified: true }
      ]
    },
    {
      title: 'Sihtmärgid ÜRO sõnadega',
      text: '<p>Sama aruande järgi on Venemaa relvajõud alates 29. septembrist 2026 rünnanud elektri- ja soojusvarustuse taristut peaaegu iga päev, samuti jaekaubandus- ja toiduettevõtete ladusid ja vähemalt 15 kaubanduskeskust. Rünnakutes kaubanduskeskustele oli ka tsiviilohvreid. Aruande järgi ründasid Ukraina kaugdroonid suurte e-kaubanduse platvormide ladusid, logistikakeskusi ja andmekeskusi ning sama kampaania käigus ka naftatöötlemistehaseid. Nii Venemaa kui ka Ukraina valitsusametnikud on rääkinud teise poole majanduse ründamisest, kuid aruande järgi ei tee ainuüksi see neid seaduslikuks sihtmärgiks.</p>'
    },
    {
      title: 'Õiguslikud järeldused',
      text: '<p>ÜRO Ukraina uurimiskomisjon järeldas 19. oktoobri 2026 aruandes (A/81/440), et Venemaa ametivõimud on Ukraina energiasüsteemi vastu suunatud kampaanias toime pannud sõjakuriteo – suunanud tahtlikult rünnakuid tsiviilobjektide vastu – ja inimsusvastase kuriteo, mis seisneb muudes ebainimlikes tegudes. Ukraina löökide kohta Belgorodi oblastis ja Krimmis ei ole komisjon saanud uurimist jätkata ega tee nende kohta õiguslikku järeldust. Sõltumatu järelduse puudumine ei tähenda, et need löögid oleksid olnud seaduslikud.</p>'
    },
    {
      title: 'Andmed ainult ühe poole kohta',
      text: '<p>ÜRO asutused töötavad Ukraina valitsuse kontrolli all oleval alal ja Venemaa neid oma territooriumile ei luba. Ukraina ei avalikusta tabamusi oma sõjalistele objektidele. Seepärast on järgmised arvud ühepoolsed.</p>'
        + '<p>Maailma Terviseorganisatsioon (WHO) loendab teateid tervishoiu vastu suunatud rünnakutest, kui ta hindab need võimalikuks, tõenäoliseks või kinnitatuks. Arvesse on võetud kõik relvad ja toimepanijat WHO ei nimeta.</p>',
      table: {
        caption: 'WHO teated tervishoiu vastu suunatud rünnakutest',
        head: ['Aasta', 'Ukrainas', 'Venemaal'],
        // WHO's database holds no Russian reports before 2024: a dash, not 0, which would read as «no attacks»
        rows: [['2022 (alates 24.2.)', 1374, '–'], ['2023', 370, '–'], ['2024', 488, 2], ['2025', 585, 25], ['2026 (kuni 30.11.)', 685, 39]],
        note: 'WHO andmebaasis on esimesed Venemaa teated 2024. aastast, nii et 2022. ja 2023. aasta kriipsud ei ütle rünnakute kohta midagi.'
      },
      after: '<p>Sõltumatu Vene väljaanne Verstka kirjutas 26. detsembril 2025, et Ukraina püüdis rünnata Venemaa naftatöötlemistehaseid ja naftahoidlaid 2022. aastal 18, 2023. aastal 27, 2024. aastal 94 ja 2025. aastal vähemalt 142 korral. 2025. aasta arvus on ka okupeeritud alade hoidlad. Verstka hindas 281 katsest vähemalt 230 õnnestunuks, kui kaks allikat seda kinnitasid; õnnestumine võis tähendada ka väikest kahju.</p>'
        + '<p>Reuters vahendas 11. detsembril 2026 Rahvusvahelise Energiaagentuuri (IEA) andmeid, mille järgi töötlesid Venemaa naftatöötlemistehased 2026. aasta novembris 3,3 miljonit barrelit päevas. See on mitme aastakümne madalaim tase.</p>'
        + '<p>UNESCO on 3. detsembri 2026 seisuga kinnitanud kahjustusi 584 kultuuriobjektil Ukrainas; toimepanijat UNESCO ei nimeta.</p>'
    }
  ],
  src: ['ohchrEnergy0626', 'ohchr091226', 'hrmmuOct26', 'hrmmu2025', 'coiA81440', 'whoSsa', 'verstkaNPZ', 'reutersIEA1211', 'unescoSites']
};

/** Texts of the region card (forty-eighth language pass). The two sentences are parallel but keep the two measures
 *  apart: «oli … kohal» for Ukraine's reports, «tulistas … alla» for the ministry's, each as the reporting side says. */
export const AIRWAR_TEXT = {
  // occupied Crimea's own card; {d}: the number of days
  crimea: { eyebrow: 'Okupeeritud ala Ukrainas · Ukraina droonid', title: 'Krimm', card: 'Venemaa kaitseministeeriumi teatel tulistas Venemaa õhutõrje 1. oktoobrist 30. novembrini okupeeritud Krimmi kohal Ukraina droone alla {d} päeval.', note: 'Krimm on osa Ukrainast. Venemaa annekteeris selle 2014. aastal, kuid siinse kaardi 45 Venemaa piirkonna hulka ei ole seda arvatud. Samades teadetes nimetas ministeerium Musta merd 42 päeval ja Aasovi merd 32 päeval. Merealadele ei ole kaardil märke pandud.' },
  // under the card of an oblast that the front line crosses
  frontNote: 'Oblastit läbib rindejoon ja märk käib ainult Ukraina kontrolli all oleva osa kohta. Loendus ei hõlma liugpomme, suurtükituld ega lühimaadroone, seepärast ei saa päevade arvu järgi otsustada, kui palju rinde lähedal rünnatakse.',
  cardEyebrow: { ua: 'Ukraina · Venemaa droonid ja raketid', ru: 'Venemaa · Ukraina droonid' },
  card: {
    ua: (d) => (d ? `Ukraina õhuväe teatel oli selle oblasti kohal Venemaa droon või rakett ${d} päeval 1. oktoobrist 30. novembrini.`
      : 'Ukraina õhuvägi ei teatanud 1. oktoobrist 30. novembrini, et selle oblasti kohal oleks olnud Venemaa droon või rakett.'),
    ru: (d) => (d ? `Venemaa kaitseministeeriumi teatel tulistas õhutõrje selle piirkonna kohal Ukraina droone alla ${d} päeval 1. oktoobrist 30. novembrini.`
      : 'Venemaa kaitseministeerium ei teatanud 1. oktoobrist 30. novembrini, et selle piirkonna kohal oleks Ukraina droone alla tulistatud.')
  },
  cardSrc: {
    ua: 'Ukraina õhuväe reaalajas teated Telegramis, 1.10.–30.11.2026; loendus on tehtud selle ülevaate jaoks.',
    ru: 'Venemaa kaitseministeeriumi hommikused ja õhtused teated Telegramis, 1.10.–30.11.2026; loendus on tehtud selle ülevaate jaoks.'
  },
  // notes on single regions, under the card's sentence (fifty-second language pass), and their sources
  cardNote: {
    'RU-SPE': 'Peterburi on eraldi piirkond, mida ümbritseb Leningradi oblast. Leningradi oblastit nimetas Venemaa kaitseministeerium 61 päevast 10 päeval; kas mõni neist väidetud allatulistamistest oli linna lähedal, teadetest ei selgu.',
    'RU-KGD': 'Kaliningradi oblast piirneb ainult Poola, Leedu ja Läänemerega; selle ülevaate jaoks tehtud mõõtmise järgi on lühim tee Ukrainast sinna umbes 300 km üle Valgevene ja Poola. ICAO Assamblee kiitis 2025. aasta oktoobris heaks organisatsiooni nõukogu järelduse, et satelliitnavigatsiooni häired Läänemere piirkonnas lähtuvad Venemaa territooriumilt. Leedu sideameti RRT teatel on tahtliku segamise ja võltsimise allikad tuvastatud Kaliningradi oblastis.'
  },
  cardNoteSrc: { 'RU-KGD': ['icaoA422', 'rrtKgd'] },
  // the panel of the map (forty-ninth language pass)
  panel: {
    head: '<p>Selle ülevaate jaoks tehtud loenduse järgi teatas Ukraina õhuvägi 1. oktoobrist 30. novembrini 2026 Venemaa droonidest või rakettidest kõigi 23 kaardil märgitud oblasti kohal, 13 oblasti kohal vähemalt 54 päeval 61-st. Samal ajal tulistas Venemaa õhutõrje kaitseministeeriumi teatel Ukraina droone alla 45 Venemaa piirkonna kohal: piiriäärsete Belgorodi, Kurski ja Brjanski oblasti kohal peaaegu iga päev, Moskva ja Moskva oblasti kohal 47 päeval.</p>',
    legend: '<p>Iga oranž või violetne märk on üks piirkond. Värv näitab ründajat: oranž tähistab Venemaa droone ja rakette Ukraina kohal, violetne Ukraina droone Venemaa ja okupeeritud Krimmi kohal. Suurus näitab, mitmel päeval 61-st piirkonda teadetes nimetati. Arvesse lähevad selle poole teated, kelle õhutõrje seal tegutseb. Katkendring on Harkivi, Donetski, Zaporižžja ja Hersoni oblasti märgi ümber: neid läbib rindejoon ja igaühest neist on okupeeritud vähemalt 5 protsenti. Seal käib märk ainult Ukraina kontrolli all oleva osa kohta ja loendus hõlmab ainult osa rünnakutest. Küsimärgiga katkendring on okupeeritud aladel, mille kohta ei ole teada, mitmel päeval droone oli. Luhanski oblast on peaaegu täielikult okupeeritud, seepärast on sellel ainult küsimärk. Mõlemad riigid on joonistatud sama neutraalse värviga. Kahe poole märgid põhinevad eri liiki teadetel: Ukraina poolel lennu ajal antud teadetel, Venemaa poolel ministeeriumi väidetud allatulistamistel. Kummagi poole teateid ei ole sõltumatult kontrollitud.</p>',
    chartTitle: 'Kui sageli ja kui kaugel',
    chartCaption: `<p class="note">Iga punkt on üks piirkond ja näitab, mitmel päeval 1. oktoobrist 30. novembrini 2026 piirkonda nimetati ja kui kaugel see on vastase kontrolli all olevast maast. Venemaa on palju suurem: Ukraina kontrolli all olev maa ei ole kusagil Venemaa kontrolli all olevast maast kaugemal kui umbes ${Math.round(FARTHEST.ua / 10) * 10} km, märgitud Venemaa piirkonnad aga on Ukrainast kuni ${Math.round(FARTHEST.ru / 100) * 100} km kaugusel. Ühe rea punkte ei saa teise rea punktidega otse võrrelda, sest kaks loendust on eri liiki.</p>`,
    method: '<details class="aw-method"><summary>Miks kaks loendust ei ole päris võrreldavad</summary><p>Ukraina poolel on loendatud õhuväe reaalajas teated, umbes 300 päevas: oblast loetakse sel päeval nimetatuks, kui mõne teate järgi oli selle kohal Venemaa droon või rakett. Kui üks droon või rakett lendab üle mitme oblasti, loetakse nimetatuks kõik need oblastid. Loendus annab seega päevade arvu, mitte relvade arvu. Venemaa poolel on loendatud kaitseministeeriumi kaks teadet päevas: piirkond loetakse sel päeval nimetatuks, kui ministeerium teatas, et selle kohal tulistati alla Ukraina droon. Ukraina poolel läheb arvesse iga oblast, mille kohal relv lendas, Venemaa poolel ainult need piirkonnad, mille kohal ministeeriumi teatel droon alla tulistati. Peale selle on Venemaa piirkonnad enamasti palju suuremad. Rinde lähedal ei ole kummaski loenduses liugpomme, suurtükituld ega lühimaadroone, seepärast näitab näiteks Donetski oblasti märk (oblastit nimetati 14 päeval) ainult osa sealsetest õhurünnakutest. Samal põhjusel ütleks päevade arv vähe ka rindelähedase okupeeritud ala kohta. Venemaa kaitseministeerium nimetas okupeeritud Krimmi 55 päeval. Krimmil on kaardil oma märk, kuid Venemaa piirkondade hulka ega joonisele seda arvatud ei ole. Musta merd nimetas ministeerium 42 päeval ja Aasovi merd 32 päeval, kuid merel märke ei ole.</p><p>Ukraina poolel on loendatud ka Venemaa raketid, Venemaa poolel ainult Ukraina droonid. Märke see ei muuda. Kui mõni õhuväe teade nimetas oblasti kohal raketti, nimetas selle ülevaate jaoks tehtud kontrolli järgi mõni teine teade samal päeval sama oblasti kohal alati ka drooni. Ainus päev, mil Venemaa kaitseministeerium nimetas piirkonda koos Ukraina raketiga (Rjazani oblast, 15. oktoober), on sama teate droonide tõttu niigi märgitud.</p></details>',
    // Ukrainian and Russian missiles, after the chart caption (fifty-sixth language pass)
    missiles: '<p>Venemaa kaitseministeeriumi nädalakokkuvõtete järgi tulistas Venemaa õhutõrje 3. oktoobrist 27. novembrini alla umbes 80 Ukraina raketti, enamasti tiibrakette Flamingo ja Neptun. Igapäevastes teadetes nimetas ministeerium sel ajal vaid ühe korra piirkonda, mille kohal Ukraina rakett alla tulistati (Rjazani oblast, 15. oktoober). Seepärast ei saa neid rakette kaardil näidata. Ukraina õhuväe pressiesindaja Juri Ihnat ütles, et ainuüksi oktoobris lasi Venemaa Ukraina pihta umbes 230 raketti, neist umbes 150 ballistilist. Venemaa kaitseministeerium ei teatanud sel ajal ühestki Ukraina ballistilisest raketist. Ukraina president Volodõmõr Zelenskõi teatas 1. oktoobril, et Ukraina väed on lahingus esimest korda kasutanud kodumaist ballistilist raketti FP-7. 22. detsembril avaldas ta video löögist, mis oli tema sõnul «esimene sajaprotsendiliselt tõhus löök meie oma ballistilise raketiga». Sihtmärki ta ei nimetanud. Löögi koha tegid video järgi kindlaks kaks avalikke allikaid uurivat Ukraina Telegrami kanalit: rakett tabas endiste puhkebaaside ala Hersoni oblasti okupeeritud osas. Neist ühe hinnangul oli FP-7 sama ala tabanud vähemalt korra varemgi. Tootja Fire Pointi väitel sai pihta Vene drooniüksuse juhtimispunkt. Sõltumatut kinnitust sellele väitele ega Venemaa kommentaari 23. detsembriks ei leitud.</p>'
      // the official position on Russian sources (fifty-seventh language pass)
      + '<p class="note">Venemaa kaitseministeeriumi ja TASS-i teateid on ülevaates kasutatud ainult selleks, et näidata, mida Venemaa väidab; Tarbijakaitse ja Tehnilise Järelevalve Ameti andmetel on TASS-i veebilehe kättesaadavus Eestis Euroopa Liidu sanktsioonide tõttu piiratud. Euroopa Liidu Nõukogu on peatanud mitme Vene meediakanali, näiteks RIA Novosti ja Izvestija, levi; Nõukogu määruse järgi on Venemaa propagandameetmeid rakendatud meediakanalite kaudu, mis on «Venemaa Föderatsiooni juhtkonna pideva otsese või kaudse kontrolli all». Kaitsepolitseiameti aastaraamat nimetab peamisi Vene riigikanaleid vaenupropaganda levitajateks.</p>',
    chart: { ua: ['Venemaa droonid ja raketid Ukraina kohal', 'Ukraina õhuväe teated'], ru: ['Ukraina droonid Venemaa kohal', 'kaitseministeeriumi teated allatulistamistest'], x: 'kaugus vastase kontrolli all olevast maast, km', aria: 'Piirkonnad: päevad 61-st ja kaugus vastase kontrolli all olevast maast, kummagi poole kohta eraldi rida' },
    // labels only where they do not cover other dots
    marked: ['UA-46', 'UA-21', 'RU-MOW', 'RU-KDA', 'RU-OMS']
  },
  names: {
    'RU-AD': 'Adõgee', 'RU-ARK': 'Arhangelski oblast', 'RU-AST': 'Astrahani oblast', 'RU-BA': 'Baškortostan', 'RU-BEL': 'Belgorodi oblast',
    'RU-BRY': 'Brjanski oblast', 'RU-CE': 'Tšetšeenia', 'RU-CHE': 'Tšeljabinski oblast', 'RU-CU': 'Tšuvaššia', 'RU-DA': 'Dagestan',
    'RU-IN': 'Inguššia', 'RU-IVA': 'Ivanovo oblast', 'RU-KB': 'Kabardi-Balkaaria', 'RU-KC': 'Karatšai-Tšerkessia', 'RU-KDA': 'Krasnodari krai',
    'RU-KGD': 'Kaliningradi oblast', 'RU-KGN': 'Kurgani oblast', 'RU-KHM': 'Handi-Mansi autonoomne ringkond', 'RU-KIR': 'Kirovi oblast',
    'RU-KL': 'Kalmõkkia', 'RU-KLU': 'Kaluga oblast', 'RU-KO': 'Komi', 'RU-KOS': 'Kostroma oblast', 'RU-KR': 'Karjala', 'RU-KRS': 'Kurski oblast',
    'RU-LEN': 'Leningradi oblast', 'RU-LIP': 'Lipetski oblast', 'RU-ME': 'Mari El', 'RU-MO': 'Mordva', 'RU-MOW': 'Moskva ja Moskva oblast',
    'RU-MUR': 'Murmanski oblast', 'RU-NEN': 'Neenetsi autonoomne ringkond', 'RU-NGR': 'Novgorodi oblast', 'RU-NIZ': 'Nižni Novgorodi oblast',
    'RU-NVS': 'Novosibirski oblast', 'RU-OMS': 'Omski oblast', 'RU-ORE': 'Orenburgi oblast', 'RU-ORL': 'Orjoli oblast', 'RU-PER': 'Permi krai',
    'RU-PNZ': 'Penza oblast', 'RU-PSK': 'Pihkva oblast', 'RU-ROS': 'Rostovi oblast', 'RU-RYA': 'Rjazani oblast', 'RU-SAM': 'Samara oblast',
    'RU-SAR': 'Saratovi oblast', 'RU-SE': 'Põhja-Osseetia', 'RU-SMO': 'Smolenski oblast', 'RU-SPE': 'Peterburi', 'RU-STA': 'Stavropoli krai',
    'RU-SVE': 'Sverdlovski oblast', 'RU-TA': 'Tatarstan', 'RU-TAM': 'Tambovi oblast', 'RU-TUL': 'Tula oblast', 'RU-TVE': 'Tveri oblast',
    'RU-TYU': 'Tjumeni oblast', 'RU-UD': 'Udmurtia', 'RU-ULY': 'Uljanovski oblast', 'RU-VGG': 'Volgogradi oblast', 'RU-VLA': 'Vladimiri oblast',
    'RU-VLG': 'Vologda oblast', 'RU-VOR': 'Voroneži oblast', 'RU-YAN': 'Jamali Neenetsi autonoomne ringkond', 'RU-YAR': 'Jaroslavli oblast',
    'UA-05': 'Vinnõtsja oblast', 'UA-07': 'Volõõnia oblast', 'UA-12': 'Dnipropetrovski oblast', 'UA-14': 'Donetski oblast', 'UA-18': 'Žõtomõri oblast',
    'UA-21': 'Taga-Karpaadi oblast', 'UA-23': 'Zaporižžja oblast', 'UA-26': 'Ivano-Frankivski oblast', 'UA-32': 'Kiiev ja Kiievi oblast',
    'UA-35': 'Kirovohradi oblast', 'UA-46': 'Lvivi oblast', 'UA-48': 'Mõkolajivi oblast', 'UA-51': 'Odessa oblast', 'UA-53': 'Poltava oblast',
    'UA-56': 'Rivne oblast', 'UA-59': 'Sumõ oblast', 'UA-61': 'Ternopili oblast', 'UA-63': 'Harkivi oblast', 'UA-65': 'Hersoni oblast',
    'UA-68': 'Hmelnõtskõi oblast', 'UA-71': 'Tšerkassõ oblast', 'UA-74': 'Tšernihivi oblast', 'UA-77': 'Tšernivtsi oblast'
  }
};
