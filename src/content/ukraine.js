// «Ukraina»: Russia's war against Ukraine, Russia's drone attacks on Ukraine month by month, and Ukraine's strikes on
// the Russian oil ports near Estonia. Text of this model; every figure was checked on 5 December 2026 against the page
// of its source, and every figure names who states it, by the same standard as the claims of the other side.

/** Shahed-type drones and decoys in the Ukrainian Air Force's daily reports, compiled by ISIS (Institute for Science and
 *  International Security). January to August 2024: report of September 2024; September 2024 to February 2025:
 *  report of March 2025; January 2025 to September 2026: Table 1a of the report of October 2026; October 2026: the
 *  report of November 2026. The 2024 part was compiled by an earlier method. */
export const MONTHLY = [
  ['2024-01', 371], ['2024-02', 380], ['2024-03', 603], ['2024-04', 290], ['2024-05', 359], ['2024-06', 332],
  ['2024-07', 426], ['2024-08', 790], ['2024-09', 1331], ['2024-10', 1912], ['2024-11', 2434], ['2024-12', 1857],
  ['2025-01', 2629], ['2025-02', 3904], ['2025-03', 4198], ['2025-04', 2422], ['2025-05', 4003], ['2025-06', 5438],
  ['2025-07', 6297], ['2025-08', 4128], ['2025-09', 5643], ['2025-10', 5298], ['2025-11', 5447], ['2025-12', 5131],
  ['2026-01', 4442], ['2026-02', 5059], ['2026-03', 6462], ['2026-04', 6583], ['2026-05', 8161], ['2026-06', 5749],
  ['2026-07', 4981], ['2026-08', 5166], ['2026-09', 6732], ['2026-10', 6148]
].map(([m, n]) => ({ id: 'k' + m, month: m, n }));

export const MONTHLY_SRC = ['isis2024', 'isis2025', 'isisSep26', 'isisOct26'];

/** What else the sources say about a month; shown when the reader clicks its bar. */
export const MONTH_NOTES = {
  '2025-07': { html: '<p>Ööl vastu 9. juulit 2025 teatas Ukraina õhuvägi 728 Shahed-tüüpi droonist ja peibutisest. Õhuväe andmetel tulistati neist alla 296 ning 415 kadus radarilt või tõrjuti elektroonilise võitluse vahenditega.</p>', src: ['up0709'] },
  '2025-09': { html: '<p>Ööl vastu 7. septembrit 2025 teatas Ukraina õhuvägi 810 Shahed-tüüpi droonist ja peibutisest. See on suurim ühe öö arv allikates, mida selle mudeli jaoks loeti. Õhuväe andmetel tulistati neist alla või tõrjuti elektrooniliselt 747.</p><p>AFP andmetel tulistas õhuvägi septembris alla või tõrjus elektrooniliselt 87 protsenti Venemaa droonidest.</p>', src: ['up0907', 'afpSep25'] },
  '2026-03': { html: '<p>23. märtsi õhtust 24. märtsi õhtuni 2026 teatas Ukraina õhuvägi 948 droonist; neist hävitati 906. Ukraina kaitseministeeriumi andmetel oli märtsis Shahed-tüüpi droone ja muid droone 6463 ning neist peatati 90 protsenti.</p>', src: ['mil948', 'modMar26'] },
  '2026-04': { html: '<p>AFP andmetel tulistas Ukraina aprillis alla 88 protsenti kõigist droonidest ja rakettidest.</p>', src: ['afpApr26'] },
  '2026-05': { html: '<p>Suurim kuu arv selles reas. Alates maist ei kata õhuväe igapäevased aruanded ISIS-e sõnul alati tervet ööpäeva, nii et sellest kuust alates on rea arvud tegelikust väiksemad.</p>', src: ['isisSep26'] },
  '2026-10': { html: '<p>Ametlikud kuu kogusummad on suuremad kui igapäevaste aruannete summa. Ukraina kindralstaabi andmetel oli oktoobris Shahed-tüüpi ründedroone 6473 ja neist hävitati 4859. Õhuväe kõneisiku Juri Ihnati sõnul oli tavalisi droone, peibutised kaasa arvatud, 4740 ja reaktiivmootoriga droone üle 4000. Allikad loevad eri asju: kindralstaabi arv hõlmab ainult Shahed-tüüpi ründedroone, õhuväe kõneisiku arv ka peibutisi Gerbera ja Parodija.</p><p>Kindralstaabi andmetel peatati 89 protsenti tavalistest ja 66 protsenti reaktiivmootoriga droonidest.</p>', src: ['isisOct26', 'u24Oct26', 'upIhnat'] }
};

/** Ukraine's strikes on the Russian oil ports on the Gulf of Finland, as their sources describe them. */
export const PORT_STRIKES = [
  { id: 's250912', date: '2025-09-12', when: '12.09.2025', place: 'Primorsk',
    html: '<p>Kyiv Posti andmetel ründasid Ukraina julgeolekuteenistuse SBU droonid Primorski naftasadamat. Leningradi oblasti kuberneri Aleksandr Drozdenko sõnul puhkes tulekahju laeval ja pumbajaamas ning see kustutati.</p><p>SBU allikas ütles Kyiv Postile, et sellised löögid takistavad naftadollarite jõudmist agressori eelarvesse.</p>',
    src: ['kp59997'] },
  { id: 's260325', date: '2026-03-25', when: '25.03.2026', place: 'Ust-Luga',
    html: '<p>Kuberner Drozdenko teatas, et Venemaa õhutõrje tulistas oblasti kohal alla 33 drooni ja Ust-Luga sadamas kustutati tulekahju. See oli üks mitmest märtsi rünnakust; need on loetletud Ust-Luga märgi juures kaardil «Soome laht».</p>',
    src: ['up0325'] },
  { id: 's260901', date: '2026-09-01', when: '01.09.2026', place: 'Ust-Luga',
    html: '<p>Kuberner Drozdenko teatas, et Venemaa õhutõrje tulistas nelja tunni jooksul alla 52 drooni ning Ust-Luga sadama piirkonnas oli kahjustusi ja tulekahju. Ohvreid tema sõnul ei olnud.</p>',
    src: ['mt0901'] },
  { id: 's261110', date: '2026-11-10', when: '10.11.2026', place: 'Ust-Luga',
    html: '<p>The Maritime Executive’i andmetel oli tulekahju nii suur, et see paistis Eestisse. Kuberner Drozdenko sõnul sai viga kolm töötajat ja alla tulistati 150 drooni.</p>',
    src: ['mex1110'] }
];

export const UKRAINE = {
  label: 'Ukraina',
  modes: [
    { id: 'rynnakud', label: 'Venemaa droonirünnakud' },
    { id: 'loogid', label: 'Löögid Venemaa naftasadamatele' }
  ],
  hint: {
    rynnakud: 'Venemaa saadetud Shahed-tüüpi droonid ja peibutised kuude kaupa, Ukraina õhuväe aruannete järgi. Klõpsa tulbal, et lugeda selle kuu kohta.',
    loogid: 'Selle mudeli allikates kirjeldatud Ukraina löögid Soome lahe naftasadamatele. Klõpsa märgil, et lugeda, mida kumbki pool teatas.'
  },
  note: {
    rynnakud: 'Arvud pärinevad Ukraina õhuväe igapäevastest aruannetest; need on kokku arvutanud USA uurimisinstituut ISIS. 2024. aasta arvud on arvutatud varasema meetodiga. Alates 2026. aasta maist ei kata aruanded alati tervet ööpäeva, nii et viimaste kuude arvud on tegelikust väiksemad.',
    loogid: 'Iga löögi juures on kirjas, kes sellest teatas: Venemaa poolelt Leningradi oblasti kuberner, Ukraina poolelt Ukraina ametnikud, lisaks ajakirjanikud. Kummagi poole teateid ei ole selle mudeli jaoks sõltumatult kontrollitud.'
  },
  axisLabel: 'Venemaa droonid Ukraina kohal kuude kaupa, 2024–2026',
  strikesLabel: 'Ukraina löögid Soome lahe naftasadamatele, 2025–2026',
  monthName: ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'],
  monthCard: (n) => `<p>Ukraina õhuväe igapäevastes aruannetes oli sel kuul ISIS-e kokkuarvutuse järgi ${n.toLocaleString('et-EE')} Shahed-tüüpi drooni ja peibutist.</p>`,
  overview: {
    rynnakud: { title: 'Venemaa sõda Ukraina vastu',
      html: '<p>24. veebruaril 2022 kuulutas Venemaa välja «sõjalise erioperatsiooni» Ukrainas. 2. märtsil 2022 mõistis ÜRO Peaassamblee resolutsioonis ES-11/1 selle hukka ja taunis «kõige karmimalt» Venemaa agressiooni Ukraina vastu. Resolutsioon nõuab, et Venemaa viiks oma väed viivitamata ja tingimusteta Ukraina territooriumilt välja. Poolt hääletas 141 riiki, vastu viis: Valgevene, Põhja-Korea, Eritrea, Venemaa ja Süüria. 35 riiki jäi erapooletuks.</p>'
        + '<p>Venemaa ründab Ukrainat kaugdroonidega. AFP kirjutas 2025. aasta oktoobris, et Venemaa oli alates 10. maist 2025 saatnud droone Ukraina kohale igal ööl. USA uurimisinstituudi ISIS kokkuarvutuse järgi oli Ukraina õhuväe aruannetes 2025. aastal 54 538 Shahed-tüüpi drooni ja peibutist ning 2026. aasta jaanuarist septembrini 53 335.</p>'
        + '<h3>Tsiviilohvrid ja energiataristu</h3>'
        + '<p>ÜRO inimõiguste seiremissiooni andmetel hukkus 2025. aastal Ukrainas rakettide ja kaugdroonide tõttu 682 tsiviilisikut ja sai viga 4443. Missiooni sõnul kasvas tsiviilohvrite arv, sest Venemaa relvajõud hakkasid alates 2025. aasta juunist kaugrelvi järsult rohkem kasutama. 2026. aasta jaanuarist oktoobrini hukkus kõigi relvade tõttu kokku 2957 tsiviilisikut ja sai viga 17 218.</p>'
        + '<p>2026. aasta jaanuaris kahjustasid Venemaa rünnakud missiooni andmetel energiataristut vähemalt 17 piirkonnas ja Kiievis. Kiievis jäi pärast elektrijaamade tabamist korduvalt ilma keskkütteta ligi 6000 kortermaja.</p>'
        + '<p>Sama missioon toob ära ka Venemaa ametivõimude teated: nende sõnul hukkus 2026. aasta oktoobris Venemaal vähemalt 59 ja sai viga 402 inimest. Missioon ei ole saanud enamikku neist väidetest kontrollida.</p>'
        + '<h3>Sõjaväelaste kaotused</h3>'
        + '<p>Sõltumatu väljaanne Mediazona on koos BBC venekeelse teenistusega nime järgi kindlaks teinud 289 000 hukkunud Venemaa sõjaväelast (23. novembri 2026 seisuga); see on alampiir, sest kõiki surmasid ei avaldata. Mediazona ja Meduza hindavad lekkinud registriandmete põhjal, et Venemaa hukkunute ja teadmata kadunute arv on üle 700 000. President Zelenskõi ütles 2026. aasta veebruaris, et ametlikult on hukkunud 55 000 Ukraina sõdurit ja palju on teadmata kadunud. USA uurimiskeskuse CSIS hinnangul hukkus 2022. aasta veebruarist 2026. aasta alguseni kuni 325 000 Venemaa sõdurit ning 2022. aasta veebruarist 2025. aasta detsembrini 100 000 kuni 140 000 Ukraina sõdurit.</p>'
        + '<h3>Majanduslik kahju</h3>'
        + '<p>Ukraina valitsuse, Maailmapanga, Euroopa Komisjoni ja ÜRO ühise hinnangu järgi oli otsene kahju 2025. aasta lõpuks üle 195 miljardi dollari ja taastamiseks kulub järgmise kümne aasta jooksul ligi 588 miljardit dollarit. Maailmapanga andmetel kahanes Ukraina SKP 2022. aastal 29,1 protsenti.</p>',
      src: ['unRes', 'unVote', 'afpSep25', 'isisSep26', 'hrmmu2025', 'hrmmuJan26', 'hrmmuOct26', 'zonaLosses', 'zel55', 'csisGrinding', 'wbRdna5', 'wbGdp'] },
    loogid: { title: 'Miks Ukraina droonid lendavad Eesti lähedale',
      html: '<p>Ukraina vastab rünnakutele löökidega Venemaa sõjatööstusele ja naftasektorile. President Zelenskõi nimetab neid «kaugsanktsioonideks» ja ütleb, et iga selline löök vähendab Venemaa sõjamasina ressursse. SBU allikas ütles Kyiv Postile, et löögid takistavad naftadollarite jõudmist agressori eelarvesse.</p>'
        + '<p>Venemaa suured naftasadamad Ust-Luga ja Primorsk asuvad Soome lahe ääres, Eesti lähedal. Teel nende sadamate poole on osa Ukraina droone sattunud Eestisse.</p>'
        + '<p class="ui"><button type="button" class="btn" data-map="laht">Soome laht</button> Sihtmärgid kaardil.</p>'
        + '<h3>Ukraina oma droonid</h3>'
        + '<p>Ukraina kaitseministeeriumi andmetel sai Ukraina armee 2025. aastal 3 miljonit FPV-drooni ning 2026. aasta novembri seisuga toodab Ukraina umbes 10 miljonit drooni aastas. Ukraina mehitamata õhukaitsesüsteemide ülema sõnul tulistati 2026. aasta veebruaris püüdurdroonidega alla iga kolmas hävitatud Venemaa droon.</p>'
        + '<h3>Ukraina tegevus väljaspool Ukrainat ja Venemaad</h3><p>AP andmetel aitab Ukraina Pärsia lahe riike Iraani droonide tõrjel; president Zelenskõi teatas 2026. aasta märtsis, et Ukraina on sõlminud Saudi Araabia ja Katariga kümneaastased julgeolekulepped.</p>'
        + '<p><b>Vahemeri ja Liibüa.</b> Venemaa transpordiministeerium süüdistas 2026. aasta märtsis Ukraina meredroone gaasitankeri Arctic Metagaz uputamises Vahemerel; Ukraina ametnikud seda AP andmetel kohe ei kommenteerinud. RFI, AP ja CNN kirjutasid 2026. aastal anonüümsetele allikatele viidates, et Lääne-Liibüas tegutsevad Ukraina droonispetsialistid; Tripoli valitsuse kaitseministeerium eitas igasugust sellekohast kokkulepet. 22. novembril 2026 tabasid Bengasi sadamas Vene korvetti Merkuri meredroonid; seda teatasid nii Ukraina julgeolekuteenistus SBU kui ka Liibüa idaosa ohvitserid. SBU ja president Zelenskõi teatasid järgmisel päeval, et korvet hävitati ning tabati ka kaubalaeva Angara; Liibüa idaosa ohvitserid ütlesid AP-le, et korvet sai raskelt kannatada. Ukraina välisministeerium põhjendas rünnakut enesekaitseõigusega ÜRO põhikirja artikli 51 alusel ja ütles, et Ukraina austab Liibüa suveräänsust. Venemaa välisministeerium süüdistas 2. detsembril Albaaniat ja Tripoli valitsust selles, et nad lasid Ukrainal oma territooriumi kasutada.</p>'
        + '<p><b>Sudaan.</b> CNN kirjutas 2023. aasta septembris Ukraina sõjaväelasele viidates, et Sudaanis Wagneriga seotud jõudude vastu suunatud rünnakute taga olid tõenäoliselt Ukraina eriteenistused; Ukraina sõjaväeluure esindaja ütles, et ei saa seda kinnitada ega ümber lükata. 2025. aasta oktoobris väitis Sudaani armee vastupidi, et El Fasheris hukkus poolsõjaväelise rühmituse RSF poolel ka ukrainlasi; Africanewsi andmetel ei ole seda sõltumatult kontrollitud.</p>'
        + '<p><b>Mali.</b> CNN kirjutas 2026. aasta septembris Ukraina allikatele viidates, et Malis abistab umbes 15 Ukraina droonispetsialisti kohalikke mässulisi Venemaa vägede vastu; Ukraina ametlikku kinnitust ei leidunud allikates, mida selle mudeli jaoks loeti. Venemaa ja Mali süüdistasid 2026. aastal Ukrainat relvarühmituste toetamises; Ukraina välisministeerium lükkas süüdistused novembris tagasi ja ütles, et usaldusväärseid tõendeid ei ole esitatud. Mali katkestas 2024. aastal diplomaatilised suhted Ukrainaga, süüdistades Ukrainat osalemises relvarühmituste rünnakus.</p>'
        + '<p><b>Soome laht.</b> 21. novembril 2026 tabasid droonid Soome lahel Vene kaubalaeva Sparta II, mis on Kyiv Independenti andmetel USA ja Ukraina sanktsioonide all ning millega on varem veetud Venemaa sõjatehnikat. President Zelenskõi kinnitas 24. novembril Bloombergile antud intervjuus, et laeva ründas Ukraina. Allikad on eri meelt selles, kas laev oli tabamuse ajal rahvusvahelistes või Venemaa territoriaalvetes.</p>',
      src: ['zel0628', 'kp59997', 'mod1227', 'brave1', 'up0223', 'fortuneGulf', 'apMetagaz', 'cnnAfrica', 'le360Libya', 'ifxBenghazi', 'apBenghazi', 'ifxMfaLibya', 'mtAlbania', 'kiYusov', 'afnewsSudan', 'ifxMfaMali', 'kiMali', 'kiSparta'] }
  },
  // the mark on the map «Regioon»
  place: { id: 'ukraina', p: [32.0, 50.7], icon: 'poi', title: 'Ukraina',
    html: '<p>Venemaa ründab oma sõjas Ukraina vastu Ukrainat kaugdroonidega. AFP kirjutas 2025. aasta oktoobris, et seda oli tehtud igal ööl alates 10. maist. USA uurimisinstituudi ISIS kokkuarvutuse järgi oli Ukraina õhuväe aruannetes 2025. aastal 54 538 Shahed-tüüpi drooni ja peibutist. Ukraina vastab löökidega Venemaa naftasektorile, ka Soome lahe sadamatele.</p><p class="ui"><button type="button" class="btn" data-topic="ukraina">Teema «Ukraina»</button></p>',
    src: ['unRes', 'afpSep25', 'isisSep26'] }
};

/** The two areas of the map «Ukraina». They are administrative borders, not the line of contact. */
export const UA_AREAS = {
  okup: { title: 'Okupeeritud ala',
    html: '<p>Okupeeritud ala on joonistatud nende asulate põhjal, mis on VIINA andmebaasi järgi 4. detsembril 2026 Venemaa kontrolli all. VIINA (Georgetowni ülikool) võrdleb iga asula kohta viie allika hinnangut ja lähtub enamusest. Need allikad on Wikipedia kaardid, VIINA enda uudisteandmed, DeepStateMap, ISW ja UAControlMap. Ala on koostatud asulate ümbrusest, seega ei ole selle serv täpne rindejoon.</p><p>Selle mudeli arvutuse järgi on see umbes 20 protsenti Ukraina territooriumist. Russia Mattersi andmetel kontrollis Venemaa DeepStateMapi põhjal 29. novembril 2026 umbes 19 protsenti Ukrainast, sealhulgas Krimmi.</p>',
    src: ['viina', 'rmDec26'] },
  krimm: { title: 'Krimm',
    html: '<p>Venemaa annekteeris Krimmi poolsaare 2014. aastal. ÜRO Peaassamblee võttis samal aastal vastu resolutsiooni, mis kinnitab Ukraina territoriaalset terviklikkust ja kuulutab annekteerimiseni viinud referendumi kehtetuks; poolt hääletas 100 riiki, vastu 11 ja 58 jäi erapooletuks. Selle mudeli kaardid näitavad Krimmi Ukraina osana.</p>',
    src: ['pbs1012'] },
  annekt: { title: 'Neli oblastit, mille annekteerimisest Venemaa teatas',
    html: '<p>Venemaa teatas 2022. aasta septembris Donetski, Luhanski, Hersoni ja Zaporižžja oblasti annekteerimisest pärast «referendumeid», mida Ukraina ja lääneriigid peavad näilisteks. ÜRO Peaassamblee mõistis 12. oktoobril 2022 hukka «ebaseadusliku annekteerimise katse» ja nõudis, et Venemaa oma otsused viivitamata tühistaks; poolt hääletas 143 riiki, vastu 5 ja 35 jäi erapooletuks.</p><p>Viirutus näitab nende oblastite halduspiire, mitte rindejoont.</p>',
    src: ['pbs1012'] }
};

/** Places of the map «Ukraina», at the level of a city. The air war's facilities in Russia lie outside the map and are
 *  described in the panel text of the view. */
export const UA_PLACES = [
  { id: 'ua-kyiv', p: [30.52, 50.45], icon: 'poi', view: 'ukraina', title: 'Kiiev: soojuselektrijaamad',
    html: '<p>ÜRO inimõiguste seiremissiooni andmetel ründasid Venemaa relvajõud 2025. aasta oktoobrist 2026. aasta märtsini Kiievi kolme suurt soojuselektrijaama vähemalt 40 korda. Ligi 95 protsenti Kiievi kolmest miljonist elanikust saab sooja kaugküttest.</p>', src: ['hrmmuEnergy'] },
  { id: 'ua-kharkiv', p: [36.23, 49.99], icon: 'poi', view: 'ukraina', title: 'Harkiv',
    html: '<p>ÜRO inimõiguste seiremissiooni andmetel tabasid Venemaa rünnakud 2025. aasta oktoobrist 2026. aasta veebruarini Harkivi soojuselektrijaama nr 5 vähemalt kuus korda. 2026. aasta oktoobris hukkus Harkivis missiooni andmetel 19 tsiviilisikut ja sai viga 129.</p>', src: ['hrmmuEnergy', 'hrmmuOct26'] },
  { id: 'ua-zaes', p: [34.66, 47.50], icon: 'poi', view: 'ukraina', title: 'Zaporižžja tuumaelektrijaam',
    html: '<p>Venemaa okupeeritud tuumaelektrijaam Enerhodaris. Rahvusvahelise Aatomienergiaagentuuri andmetel kaotas jaam 2026. aasta augustis sõjategevuse tõttu juba 26. korda välise toite ja pidi toetuma varudiiselgeneraatoritele.</p>', src: ['ansZnpp'] },
  { id: 'ua-kherson', p: [32.62, 46.64], icon: 'poi', view: 'ukraina', title: 'Herson',
    html: '<p>ÜRO inimõiguste seiremissiooni andmetel ründasid Venemaa relvajõud Hersoni linna soojuselektrijaama 2025. aasta novembrist 2026. aasta veebruarini vähemalt kaheksa korda. 14. mail 2026 ründasid kaks lühimaadrooni Hersonis 20 minuti jooksul kahel korral ÜRO sõidukit.</p>', src: ['hrmmuEnergy'] }
];

export function ukraineSources() {
  return [...new Set([...MONTHLY_SRC, ...Object.values(MONTH_NOTES).flatMap((x) => x.src), ...PORT_STRIKES.flatMap((s) => s.src),
    ...Object.values(UKRAINE.overview).flatMap((o) => o.src), ...UKRAINE.place.src, ...Object.values(UA_AREAS).flatMap((x) => x.src), ...UA_PLACES.flatMap((x) => x.src)])];
}
