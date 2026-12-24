// The mode «Juhtimine» of «Droonitüübid»: who steers a drone, and how far a command reaches. Text of this overview,
// written by a language editor from checked facts; drawn by src/app/control.js.

/**
 * The distances that the drawing uses, in kilometres. led: how far a person steers the drone; alone: how far it flies in
 * all, on its own beyond led. FPV: «mõne kuni paarikümne kilomeetri» (dronetypes.js). Orlan-10: the link 120, the flight
 * 600 (HUR; TASS). The long-range drones: no command, and ranges of 900–3400 (dronetypes.js), so the line leaves the axis.
 * From drone to drone no distance is published, and that row has none.
 */
export const REACH = { ref: 860, axis: 1000, fpv: { led: 20, alone: 0 }, orlan: { led: 120, alone: 600 }, kaug: { led: 0, alone: 3400 }, sat: { led: 0, alone: 3400 }, mesh: {} };

export const CONTROL = {
  mode: 'Juhtimine',
  hint: 'Muuda liuguriga drooni kaugust ja vaata, millist drooni saab inimene nii kaugel veel juhtida. Klõpsa real ja loe selle drooni kohta lähemalt.',
  axis: 'Kaugus operaatorist või stardikohast',
  refLabel: 'Ukrainast Ust-Lugani 860 km',
  usual: 'Üldjuhul',
  except: 'Erandid, mille kohta on teateid',
  led: 'juhib inimene',
  alone: 'lendab iseseisvalt',
  none: 'nii kaugele ei lenda',
  rows: {
    fpv: {
      name: 'FPV-ründedroon',
      task: 'tabab rindel liikuvaid sihtmärke',
      note: 'piloot juhib kaamerapildi järgi',
      say: 'Piloot juhib drooni kaamerapildi järgi mõne kuni paarikümne kilomeetri kaugusel.',
      st: ''
    },
    orlan: {
      name: 'Luuredroon Orlan-10',
      task: 'otsib sihtmärke suurtükiväele',
      note: 'juhitav',
      note2: 'lendab iseseisvalt',
      say: 'Operaator saab drooni juhtida kuni 120 kilomeetri kaugusel, edasi lendab see ette antud programmi järgi kuni 600 kilomeetrini.',
      st: ''
    },
    kaug: {
      name: 'Kaugmaa ründedroon',
      task: 'tabab kaugeid paikseid sihtmärke',
      note: 'teekond on antud enne starti',
      say: 'Teekond on sisestatud enne starti ja lennu ajal drooni üldjuhul keegi ei juhi.',
      st: ''
    },
    sat: {
      name: 'An-196 ja FP-1',
      task: 'Ukraina kaugdroonid satelliitsidega',
      note: 'käsk satelliidi kaudu',
      say: 'Kyiv Posti ja analüütik H I Suttoni järgi jõuab operaatori käsk droonini satelliidi kaudu.',
      st: 'juhitav, Venemaa kohal teadmata'
    },
    mesh: {
      name: 'Shahed ja Gerbera',
      task: 'Venemaa ründedroon ja peibutusdroon',
      note: 'käsk droonilt droonile, kaugus teadmata',
      say: 'Ukraina õhuväe pressiesindaja sõnul annavad droonid signaali üksteisele edasi, aga kui kaugele see ulatub, ei ole teada.',
      st: 'on juhitud ka lennu ajal'
    }
  },
  panel: {
    all: {
      title: 'Kaugmaa ründedrooni ei juhi lennu ajal üldjuhul keegi',
      html: '<p>Kaugmaa ründedrooni teekond sisestatakse enne starti ja edasi lendab droon iseseisvalt. Tuhande kilomeetri kaugusele raadiosidet üldjuhul ei peeta. Seepärast ei jõua käsk ka eksinud droonini ja tagasi seda kutsuda ei saa. Ülevaate koostamisel ei leitud ühtegi juhtumit, kus Eestisse, Lätti, Leetu või Soome eksinud droon oleks lennu ajal ümber suunatud või tagasi kutsutud.</p>'
        + '<p>Joonisele on märgitud Ust-Luga sadam, mis on Ukraina lähimast punktist linnulennult umbes 860 kilomeetri ja Eesti piirist umbes 30 kilomeetri kaugusel. FPV-ründedroon ja Orlan-10 nii kaugele ei lenda.</p>'
        + '<h3>Miks mõnda drooni juhib inimene ja mõnda mitte</h3>'
        + '<p>Selle ülevaate järeldus on, et see oleneb drooni ülesandest. Paikse sihtmärgi asukoha saab sisestada enne starti. Kui aga sihtmärk liigub või droonilt on vaja otsepilti, peab droonil olema side inimesega. Joonise allosas on erandid: mõne kaugdrooni kohta on teateid, et inimene saab seda juhtida ka lennu ajal.</p>'
        + '<h3>Mida siis segatakse</h3>'
        + '<p>Kaugdroonile ei saadeta lennu ajal enamasti käske, seega ei saa neid ka segada. Segatakse satelliitnavigatsiooni signaali, mille järgi droon oma asukoha määrab. Droon lendab siis edasi, kuid kaldub teelt kõrvale.</p>',
      src: ['kpLiutyi', 'huttonFP1', 'rbcShahed']
    },
    fpv: {
      title: 'FPV-ründedroon: piloot näeb kaamerapilti',
      html: '<p>FPV-ründedroon on väike multikopter, mida piloot juhib kaamerapildi järgi. Droon lendab mõne kuni paarikümne kilomeetri kaugusele. Ust-Luga kaugusega võrreldes on see joonisel vaid lühike lõik.</p>',
      src: []
    },
    orlan: {
      title: 'Orlan-10: juhitav kuni 120 kilomeetri kaugusel',
      html: '<p>Venemaa luuredroon Orlan-10 on siin võrdluseks, sest inimene saab seda juhtida ainult osa lennust. Ukraina kaitseministeeriumi väljaande ArmyInform andmetel on droonil maapealse jaamaga kahesuunaline side, mis ulatub 120 kilomeetrini. Droonile lähevad käsud, tagasi tulevad kaamerapilt ja lennuandmed.</p>'
        + '<p>Kaugemal lendab droon ette antud programmi järgi ja salvestab pildi. Venemaa uudisteagentuuri TASS andmetel ulatub lennukaugus siis 600 kilomeetrini. Kas selle sisse on arvestatud ka tagasitee, allikad ei ütle. Tootja kirjelduse järgi saab üks Orlan-10 vahendada teiste samasuguste droonide signaali. Kui palju kaugemale side siis ulatub, ei ole teada.</p>'
        + '<h3>Kui sidet segatakse</h3>'
        + '<p>Briti mõttekoda RUSI kirjutas 2022. aastal, et Orlan-10 sidet on raske tõhusalt segada, sest sidesagedus vahetub. Droonil on mõttekoja sõnul ka täpne inertsiaalnavigatsioon. ArmyInform kirjutas samal aastal siiski ühest Orlan-10-st, mis toodi alla elektrooniliste vahenditega.</p>',
      src: ['armyOrlan', 'hurOrlan', 'tassOrlan', 'castOrlan', 'stcOrlan', 'rusiOrlan']
    },
    kaug: {
      title: 'Kaugmaa ründedroon: teekond antakse enne starti',
      html: '<p>Kaugmaa ründedroon ründab paikseid sihtmärke: sadamaid, naftatehaseid, lennuvälju ja elektrijaamu. Nende asukoht on teada juba enne starti ja droonile antakse kaasa teekonnapunktid, mille ta läbib iseseisvalt.</p>'
        + '<p>Ringid joonisel tähistavad teekonnapunkte, kuid nende arv ja asukoht on tinglikud. Lennukaugus on mudeliti umbes 900 kuni 3400 kilomeetrit, seepärast ulatub joon üle joonise serva.</p>',
      src: ['liutyi2', 'fpSite', 'csis', 'hurGeran1']
    },
    sat: {
      title: 'An-196 ja FP-1: käsk satelliidi kaudu',
      html: '<p>Kyiv Post kirjutas 2024. aastal, et An-196 operaator saab satelliitside kaudu drooni teekonda lennu ajal muuta. Millist satelliitsüsteemi An-196 kasutab, ei ole avaldatud.</p>'
        + '<p>FP-1 kohta kirjutas sõltumatu analüütik H I Sutton 2026. aasta juulis, et piloot saab drooni juhtida viimases lennuetapis. Side käib tema sõnul USA ettevõtte SpaceX süsteemi Starlink Mini kaudu.</p>'
        + '<h3>Miks joonisel on küsimärk</h3>'
        + '<p>Satelliitside ei toimi alati. An-196 puhul takistab seda Kyiv Posti andmetel mõnikord Venemaa elektrooniline segamine ja operaator saab drooni juhtida ainult siis, kui ühendus on olemas.</p>'
        + '<p>Venemaa kohal Starlink ei tööta. Seda teatas SpaceX 2024. aastal ja sama kirjutas 2026. aasta oktoobris Ukraina presidendi nõunik Serhi Beskrestnov. FP-1 tootja Fire Pointi juht ütles samal kuul Reutersile, et ettevõtte süsteemid suudavad ülesande täita ka ilma satelliitsideta. Tema hinnangul saavutab nii aga ilmselt vaid 15–20 protsenti sellest, mida töötav Starlink võimaldaks. Kas drooni saab Venemaa kohal juhtida mõnel muul viisil, allikatest ei selgu.</p><p>Venemaa okupeeritud alal Ukrainas töötab Starlink SpaceXi 23. detsembri teate järgi ainult siis, kui sideseade ehk terminal liigub kuni 129 km/h, sest ettevõte ei luba Starlinki kaudu ründedroone juhtida. Oktoobri keskpaigast kehtis sama piir ka Ukraina kontrollitaval alal, kuid ettevõtte sõnul see seal USA õhuväe kaudu tellitud terminalidele enam ei kehti. FP-1 lendab tootja andmetel kiiremini, 140–180 km/h. Selle ülevaate järeldus: ilmselt ei saa piloot seda okupeeritud ala kohal Starlinki kaudu juhtida.</p>'
        + '<h3>Side eksinud drooniga</h3>'
        + '<p>Ülevaate koostamisel leiti üks juhtum, kus side eksinud drooniga lennu ajal taastati. Kyiv Posti andmetel tekkis An-196-l esimesel katselennul 2023. aasta aprillis rike, side operaatoriga katkes ja droon pöördus ise tagasi Odessa poole, kust see oli startinud. Operaatorid said ühenduse tagasi, kui droon oli linnast 30 kilomeetri kaugusel.</p>'
        + '<p>Üks Soomes alla kukkunud droonidest osutus An-196-ks ja üks Leedus alla kukkunud droon FP-1-ks. Kas neil oli lennu ajal satelliitside, ülevaate allikad ei ütle.</p>',
      src: ['kpLiutyi', 'huttonFP1', 'nwStar24', 'upStar2510', 'upFP', 'sxUkr', 'fpSite', 'kiFI', 'reutersFI', 'lrt']
    },
    mesh: {
      title: 'Shahed ja Gerbera: käsk droonilt droonile',
      html: '<p>Ukraina õhuväe pressiesindaja Juri Ihnat ütles 2026. aasta aprillis, et Venemaa operaatorid on droone Shahed ja Gerbera korduvalt reaalajas juhtinud ning suunanud neid auto või mobiilse tulegrupi poole, mis droone tõrjub. Ta selgitas, et droonid moodustavad võrgu ja annavad signaali üksteisele edasi. Nii saab Venemaal asuv operaator juhtida üht kindlat drooni.</p>'
        + '<p>Kui kaugele selline võrk ulatub ja mitu drooni selles on, ei ole teada. Seepärast ei ole sellel real kaugust märgitud ja droonide arv joonisel on tinglik.</p>',
      src: ['rbcShahed']
    }
  },
  jam: {
    title: 'Kuidas segamine ja võltsimine droonile mõjuvad',
    lead: 'Droon ei tea kummalgi juhul enam täpselt, kus ta on. Selgitus tabelis on selle ülevaate oma.',
    cols: ['Segamine', 'Võltsimine'],
    rows: [
      ['Satelliitnavigatsioon', 'signaal kaob', 'signaal annab vale asukoha'],
      ['Inertsiaalandur', 'töötab, kuid asukohaviga kasvab', 'töötab, kuid droon usaldab võltsitud signaali'],
      ['Käsk inimeselt', 'üldjuhul puudub', 'üldjuhul puudub'],
      ['Mida droon teeb', 'lendab edasi ja kaldub teelt kõrvale', 'parandab kurssi vales suunas']
    ]
  },
  toJam: 'Segamine ja võltsimine',
  toInside: 'Drooni sees',
  all: 'Kõik droonid',
  open: 'Drooni juhtimine'
};
