// «Droonitüübid» · «Allatulistamised»: the drones shot down, or shot at, over the Baltic states and Poland, what was
// used, and what is known about the cost and about Estonia's own means. Text of this model; every fact was checked
// against the page of its source on 5 December 2026. A weapon is named only as its source names it.

/** result: 'alla' (shot down) or 'mööda' (missed). */
export const SHOOTDOWNS = [
  { id: 'pl250910', date: '2025-09-10', when: '10.09.2025', country: 'Poola', result: 'alla', aircraft: 'Hollandi F-35 ja Poola F-16',
    html: '<p>Venemaa droonid lendasid öösel Poola õhuruumi. Hollandi kaitseministeeriumi teatel tõrjusid Poola ja Hollandi hävitajad droone ja tulistasid mitu neist alla.</p>'
      + '<p>Lublini prokuratuuri teatel tabas hävitajalt F-35 lastud rakett AIM-9X samal ööl kogemata elumaja katust Wyryki-Wola külas ja raketi lõhkepea plahvatas. Maja sai tõsiselt kahjustada, kuid elanikud viga ei saanud. Prokuratuur lõpetas uurimise 10. septembril 2026, sest sõjaväelased olid tegutsenud oma volituste piires. Poola ajalehe Rzeczpospolita andmetel oli F-35 piloot hollandlane. Aasta varem oli sama leht anonüümsele allikale viidates kirjutanud, et maja tabas Poola F-16-lt lastud rakett AIM-120, mis ei lõhkenud. Uurimine seda ei kinnitanud.</p>',
    src: ['nl0910', 'prokLublin0910', 'rpWyryki0910', 'meduzaAim'] },
  { id: 'ee260519', date: '2026-05-19', when: '19.05.2026', country: 'Eesti', result: 'alla', aircraft: 'Rumeenia F-16',
    html: '<p>Kaitseväe teatel tulistasid Leedus paiknevad Rumeenia hävitajad F-16 kell 12.14 Põltsamaast lõuna pool drooni alla. Nad lasid ühe raketi. Droon oli kaitseväe hinnangul tõenäoliselt Ukraina päritolu.</p>'
      + '<p>Kas lend oli õppelend või häirelend, kirjeldavad ametlikud allikad eri moodi. Eesti kaitseväe teatel olid hävitajad Balti õhuturbe tavapärasel õppelennul. Rumeenia kaitseministeeriumi teatel saatis NATO õhuoperatsioonide keskus Uedemis kaks F-16-t umbes kell 11 häirelennule. Läti relvajõudude teatel aktiveeriti Balti õhuturbe hävitajad pärast seda, kui Läti andurid olid veidi enne kella 11 märganud võimalikku ohtu. The Aviationisti sõnul olid hävitajad juba õppelennul, kui nad said uue ülesande.</p>'
      + '<p>Kui hävitajad olid juba õppelennul, oli selle allatulistamise suurim lisakulu tõenäoliselt rakett. See on ülevaate järeldus, mitte allika väide.</p>'
      + '<p>Rumeenia kaitseministeerium nimetas raketti õhk-õhk-raketiks. Tüüpi ministeerium ei avaldanud. Rumeenia väljaanne HotNews kirjutas juulis anonüümsetele sõjaväeallikatele viidates, et see oli AIM-9X.</p>'
      + '<p>Kaitseminister Martin Heremi andmetel on 2026. aastal Eesti õhuruumi sisenenud 39 Ukraina drooni ja kuus neist on Eesti territooriumile kukkunud. Alla on tulistatud ainult see üks.</p>',
    src: ['mil0519', 'mapn0519', 'nbs0519', 'avi0519', 'hotnewsAim', 'err1202'] },
  { id: 'lv260608', date: '2026-06-08', when: '08.06.2026', country: 'Läti', result: 'alla', aircraft: 'Prantsuse Rafale',
    html: '<p>Läti kaitseministeeriumi teatel tulistasid Balti õhuturbe hävitajad Latgale kohal alla võõra drooni, mis oli Venemaa elektroonilise sõjategevuse tõttu Lätti sattunud.</p>'
      + '<p>The Aviationisti andmetel olid need Prantsuse Rafale’id. Väljaande sõnul on levinud video, milles on väidetavalt näha, kuidas üks Rafale laseb drooni pihta õhk-õhk-raketi. UK Defence Journal kirjutas 2026. aasta augustis NATO õhuväe väejuhatusele viidates, et Rafale tulistas Läti kohal drooni alla raketiga MICA, mida Prantsuse õhu- ja kosmosejõud kasutasid Balti riikides esimest korda. Kuupäeva UK Defence Journal ei nimetanud.</p>',
    src: ['lvMod0608', 'avi0608', 'ukdjMica'] },
  { id: 'lv260814', date: '2026-08-14', when: '14.08.2026', country: 'Läti', result: 'alla', aircraft: 'Itaalia Eurofighter',
    html: '<p>Balti õhuturbe hävitajad tulistasid Balvi omavalitsuses drooni alla. Läti relvajõud teatasid 20. augustil, et droon oli Ukraina oma ja tuli Valgevenest. Nende hinnangul sattus see Lätti kõige tõenäolisemalt Venemaa elektroonilise sõjategevuse mõjul.</p>'
      + '<p>NATO teatel tegi drooni asustamata ala kohal kahjutuks üks Itaalia Eurofighter. Allikad relva ei nimeta.</p>',
    src: ['lvMod0814', 'lvNaf0820', 'stripes0814'] },
  { id: 'lt260915', date: '2026-09-15', when: '15.09.2026', country: 'Leedu', result: 'alla', aircraft: 'Itaalia Eurofighter',
    html: '<p>Šiauliai lennubaasist tõusnud Itaalia Eurofighterid tulistasid kesköö järel Kaišiadoryse rajoonis alla drooni. See oli esimene Leedu kohal alla tulistatud droon. Euromaidan Pressi andmetel kinnitas Leedu kaitseministeerium, et kasutati rakette. Rakettide tüüpi allikad ei nimeta.</p>'
      + '<p>President Nausėda sõnul oli see olemasolevate andmete järgi Gerbera-tüüpi droon, kõige tõenäolisemalt Venemaa oma, mis oli mõeldud Ukraina vastu, kuid kaldus Ukraina elektroonilise võitluse mõjul kursilt kõrvale.</p>',
    src: ['lrt0915', 'emp0915', 'lrtGerbera'] },
  { id: 'lt261111', date: '2026-11-11', when: '10.–11.11.2026', country: 'Leedu', result: 'mööda', aircraft: 'NATO hävitajad',
    html: '<p>Leedu kaitseväe staabiülema sõnul püüdsid NATO hävitajad Biržai lähedal kaks korda Valgevene suunalt tulnud drooni alla tulistada, kuid ei tabanud. Üks rakett lendas droonist mööda ja hävitas end ise. Selle rusud leiti Biržai rajoonist.</p>'
      + '<p>Staabiülem lennukite riiki ega tüüpi ei nimetanud.</p>',
    src: ['mil1111'] },
  { id: 'fi261223', date: '2026-12-23', when: '23.12.2026', country: 'Soome', result: 'alla', aircraft: 'Soome Hornet',
    html: '<p>23. detsembril 2026 kell 11.55 tulistas Soome hävitaja F/A-18 Hornet Põhja-Pohjanmaal Pyhäjärvi omavalitsuses alla lennuvahendi, mis oli tulnud Venemaa poolt. Soome ametivõimude uurimise järgi oli see väga tõenäoliselt tiibrakett H-101 (inglise keeles Kh-101). Selliseid rakette lastakse välja lennukilt. 28. detsembril tunnistas Venemaa president Vladimir Putin, et rakett oli Venemaa oma.</p><h4>Kuidas rakett lendas</h4><p>Õhuväe ülema Timo Herraneni sõnul ületas rakett Soome piiri kell 11.18 Parikkala kohal ja lendas Laadoga järve poolt otse Haapajärvi lõhkematerjalilao suunas. Peterburi piirkondlik lennujuhtimiskeskus oli tema sõnul hoiatanud Soomet läheneva objekti eest ja selliseid hoiatusi on tulnud ka varem. Rakett oli Soome õhuruumis veidi üle poole tunni ega sattunud Herraneni sõnul ühegi tiheasustusala kohale. 23. detsembril ei olnud veel teada, kas tegu oli drooni või raketiga.</p><h4>Miks see alla tulistati</h4><p>Käsu andis Herranen kell 11.43. Tema sõnul oleks rakett võinud lao juures ohtlikuks osutuda. President Alexander Stubbi sõnul oli ladu üks käsu põhjusi, kuid miski ei viita sellele, et see oli raketi sihtmärk. Õhuväe teatel jälgisid hävitajad raketti piirist alates ja see tulistati alla seal, kus oht elanikele oli võimalikult väike. Uudisteagentuuri STT andmetel tulistati see alla ühe raketiga AIM-120. STT ja ajalehe Kaleva teatel tulistas Soome hävitaja Soome õhuruumis võõra õhusõiduki alla teadaolevalt esimest korda pärast Teist maailmasõda.</p><h4>Kas rakett saadeti Soome tahtlikult?</h4><p>Valitsuse 25. detsembri teate järgi ei olnud alust arvata, et rakett suunati Soome tahtlikult, ja otsest sõjalist ohtu Soomele ei olnud. Piirivalve ülema Markku Hassineni sõnul viitavad nii piirivalve enda kui ka Venemaalt saadud andmed sellele, et Venemaal ei olnud otsest kavatsust raketti Soome suunata. Politseijuhi Ilkka Koskimäki sõnul ei viidanud 25. detsembril miski tahtlikule teole. Stubbi sõnul lähtus Soome siis sellest, et see ei olnud tahtlik, kuid kindel ei saa olla milleski.</p><p>Yle andmetel ei välistanud tahtlikkust Soome sõjandusanalüütik Emil Kastehelmi, Rootsi sõjandusekspert Joakim Paasikivi ega kolm allikat Soome sõjaväest ja kaitsevaldkonnast, kelle nimesid Yle ei avaldanud. Samade kolme allika hinnangul toetab Peterburi hoiatus oletust, et rakett kaldus kursilt kõrvale. Nad märkisid ka, et lõhkematerjaliladusid on Soomes palju ja mõni neist jääb sirgjoonelisele lennuteele alati. Yle hinnangul ei saada tõenäoliselt teada, kas rakett oli suunatud Haapajärvile või jäi ladu selle teele juhuslikult.</p><p>28. detsembril ütles Putin telefonikõnes Stubbile, et rakett sattus Soome õhuruumi tehnilise rikke tõttu. Kõnest teatas Soome presidendi kantselei. Tõendeid rikke kohta ei ole avaldatud. Stubb nõudis Venemaalt täielikku selgitust ja koostööd, rõhutas Venemaa vastutust ning ütles, et Soome jätkab uurimist.</p><h4>Mis järgnes</h4><p>Rakett leiti ööl vastu 24. detsembrit. Politsei ja kaitsevägi lõhkasid selle leiukohas 25. detsembril kell 17. Enne seda hoiatati Kesk-Soome ja Põhja-Pohjanmaa elanikke. Keegi viga ei saanud. Oulu politsei teatel on piirkond taas avatud.</p><p>Juhtumit uurivad piirivalve ja keskkriminaalpolitsei. Politsei kahtlustab kuritegu, millega ettevaatamatusest põhjustati inimestele suur oht.</p><p>Kaitseminister Antti Häkkäneni sõnul on juhtum tõsisem kui Ukraina droonide varasem eksimine Soome, olgu rakett saadetud tahtlikult või mitte. Täielik vastutus lasub tema sõnul Venemaal. Soome välisministeerium nõudis 25. detsembril Venemaa suursaadikult selgitust. Põhja- ja Baltimaade juhid ning Eesti välisminister Margus Tsahkna avaldasid Soomele täielikku toetust.</p><h4>Mida räägiti Venemaal</h4><p>Leningradi oblasti kuberner Aleksandr Drozdenko teatas 23. detsembril kell 11.18 Soome aja järgi, et raketihäire oblastis on lõppenud ja sihtmärk hävitatud. Kelle rakett see oli, ta ei öelnud. Oblasti ametniku sõnul avastati rakett Laadoga järve kohal. Hiljem ütles kuberneri pressiesindaja, et alla tulistati Ukraina rakett. Kinnitatud ei ole, kas jutt oli samast raketist, mis jõudis Soome. Soome jõudnud raketi kohta ütles Putin hiljem, et see oli Venemaa oma.</p><p>Ajaleht Moskovski Komsomolets vahendas 23. detsembril Vene sõjaväelenduri oletust, et rakett võidi välja lasta Eestis asuvalt sõjaväe harjutusväljalt. Tõendeid ta ei esitanud. Seda oletust kordas mitu Venemaa veebiväljaannet.</p><h4>Mis ei ole teada</h4><p>28. detsembriks ei olnud selgunud, kuhu rakett pidi jõudma, miks see Soome lendas ja millisest rikkest Putin rääkis. Vrakist leiti elektroonikat, kuid uurimise juhi sõnul on vara öelda, mida sellest teada saab. Herraneni sõnul teavad ametivõimud, kust rakett välja lasti, kuid kohta ta ei nimetanud. Stubbi sõnul oli raketis lõhkeainet. Venemaa piiriteenistus on Soome piirivalve päringule kirjalikult vastanud, kuid vastuse üksikasju ei ole avaldatud.</p><p>Ukraina õhuväe teatel lasi Venemaa 22.–23. detsembril Vologda oblasti õhuruumist Ukraina pihta välja 36 raketti H-101. Kas Soome jõudnud rakett oli üks neist, ei ole kinnitatud.</p>',
    src: ['fiTpk2812', 'errElektr2812', 'uaNews2312', 'fiTpUtva2512', 'errStubb2512', 'yleStubb2512', 'yleRaiv2512', 'yleRaja2512', 'yleHakk2512', 'yleSotil2512', 'errToetus2512', 'drozdenko2312', 'spb2312', 'meduzaLadoga', 'mkLadoga', 'lapinKansa2512', 'demokraatti2512', 'sss2512', 'fiIlmav', 'fiDefmin', 'yleHornet', 'yleLeid2412', 'ilkka2412', 'sttHornet', 'kalevaHornet'] }
];

export const DEFENCE = {
  label: 'Tõrje',
  modes: [
    { id: 'kihid', label: 'Eesti vahendid' },
    { id: 'alla', label: 'Allatulistamised' },
    { id: 'eelarve', label: 'Sõjalised kulud' },
    { id: 'lend', label: 'Kuidas relvad lendavad' }
  ],
  hint: {
    kihid: 'Joonisel on õhuruum küljelt vaadatuna, kaugus ja kõrgus samas mõõtkavas. Ümarad alad tähistavad, kui kaugele ja kui kõrgele Eesti tõrjevahendid ulatuvad. Õhukiht kuni 100 meetri kõrgusel on selles mõõtkavas vaid peenike joon maapinna kohal. Klõpsa vahendil, et lugeda, mis see on ja kes seda kasutab.',
    alla: 'Ülevaate allikates kirjeldatud juhtumid, kus Balti riikide või Poola kohal on drooni alla tulistatud või püütud alla tulistada. Lisatud on 23. detsembri 2026 juhtum Soomes: alla tulistati Venemaa rakett, Soome ametivõimude uurimise järgi väga tõenäoliselt tiibrakett H-101. Teisi juhtumeid kirjeldavad allikad on viimati läbi vaadatud 20. detsembril 2026. Täidetud ring: tulistati alla. Tühi ring: lasti mööda. Klõpsa ringil, et lugeda, mida tulistamisel kasutati.',
    lend: 'Viis relva, mis stardivad samal hetkel 300 kilomeetri kauguselt: kaugus vasakult paremale, kõrgus alt üles logaritmilisel skaalal. Vali liuguriga aeg või vajuta «Esita». Hall ala jääb radarihorisondist allapoole: seal ei näe sihtmärgi juures seisev radar lendavat drooni ega raketti.',
    eelarve: 'Sõjalised kulud 2025. aastal protsendina sisemajanduse koguproduktist (SKP), kõigi riikide kohta ühe meetodiga arvutatud. Klõpsa tulbal, et näha ka riigi enda 2026. aasta eelarvearvu.'
  },
  note: {
    kihid: 'Ulatus on tootja või kaitseväe avaldatud suurim tabamiskaugus ja -kõrgus; tegelik ulatus sõltub sihtmärgist ja ilmast. Alade ümar serv on lihtsustus, sest allikad ei ütle, kui kõrgele vahend eri kaugustel ulatub. Asukohti joonisel ei ole. Vahendid, mille ulatust allikad ei anna, on joonise all ainult nimega.',
    alla: 'Relv on nimetatud ainult nii, nagu allikas selle nimetab. Ühegi allatulistamise hinna kohta andmeid ei leitud.',
    lend: 'Joonisel on sihtmärgi juures üks radar. Selle antenni kõrguseks on oletatud 30 meetrit. Hall ala on arvutatud eeldusel, et maa on sile ja atmosfäär tavaline. Mets, pinnamood ja segajad vähendavad nähtavust veelgi. Ballistilise raketi kaar on lihtsustatud. Lennuajad on arvutatud allikates toodud kiiruste järgi. Ainult Iskander-M-i lennuaeg on sõjandusanalüütiku hinnang.',
    eelarve: 'Allikas: Stockholmi rahu-uuringute instituudi SIPRI andmebaas, 2026. aasta aprill. Venemaa ja Ukraina arvud on SIPRI hinnangud (heledam tulp). SIPRI märgib, et Poola arvust puuduvad mõned teiste ministeeriumide kaitsekulud ja Ukraina arv sisaldab pensione ja piirivalvet, kuid mitte välisabi. Ukraina tulp on joonisel lühendatud.'
  },
  status: { kasutusel: 'kasutusel', tarnimisel: 'tarnimisel', katsetamisel: 'katsetamisel', kaalumisel: 'kaalumisel', kavas: 'kavas', liitlased: 'liitlaste vahend' },
  axisLabel: 'Allatulistamised 2025. aasta septembrist 23. detsembrini 2026',
  layersLabel: 'Eesti tõrjevahendite ulatus: kaugus ja kõrgus',
  goal: { pct: 3.5, label: 'NATO eesmärk 2035. aastaks: vähemalt 3,5 % kaitse põhikuludeks, kokku 5 % SKP-st' },
  units: [{ id: 'pct', label: 'Osakaal SKP-st' }, { id: 'usd', label: 'Summa dollarites' }],
  unitLabel: 'Ühik',
  budgetUsdLabel: 'Sõjalised kulud miljardites USA dollarites, logaritmiline skaala',
  budgetLabel: 'Sõjalised kulud protsendina SKP-st',
  axisDistance: 'kaugus, km',
  axisHeight: 'kõrgus, km',
  band: 'alla 100 m: radar näeb drooni katkendlikult (kaitseminister)',
  noReach: 'Ulatust allikad ei anna:',
  back: 'Kõik riigid',
  overview: {
    kihid: { title: 'Millega Eesti droone tõrjub', html: '<p>Joonisel on Eesti tõrjevahendid selle järgi, kui kaugele ja kui kõrgele need ulatuvad. Nende asukohti joonisel ei ole.</p>' + '<p>Peaministri sõnul olid kaitseväel 2026. aasta märtsis droonide avastamiseks ja tõrjeks 12,7 mm kuulipildujad, 23 mm õhutõrjekahurid ning õhutõrjeraketid Piorun ja Mistral. Ta ütles ka, et droonitõrjesse investeeritakse üle 200 miljoni euro. Keskmaa õhutõrjesüsteemi IRIS-T SLM esimene tuleüksus jõudis Ämarisse 22. juunil 2026.</p>' + '<p>Eestil endal hävitajaid ei ole. Kaitseväe sõnul kaitsevad Balti riikide õhuruumi liitlaste hävitajad, mis vahetuvad tavaliselt iga nelja kuu järel (vaata «Liitlaste hävitaja»).</p>', src: ['michal0330', 'ewIris', 'milAmari', 'err1202'] },
    alla: { title: 'Millega droone alla tulistatakse',
      html: '<p>Peaministri sõnul tegutsesid Eestis ja Leedus 2026. aasta märtsis NATO Balti õhuturbe raames liitlaste hävitajad. Ülevaate allikate järgi on just need hävitajad tabanud kõik droonid, mis Balti riikide kohal on alla tulistatud. Kõigil juhtudel, kus relv on teada, oli see õhk-õhk-rakett. UK Defence Journali andmetel teatas NATO õhuväe väejuhatus (Allied Air Command), et Prantsuse Rafale tulistas Läti kohal drooni alla raketiga MICA. Eesti kohal alla tulistatud drooni kohta kirjutas Rumeenia väljaanne HotNews anonüümsetele sõjaväeallikatele viidates, et selle vastu kasutati raketti AIM-9X. Poola kohal lasti 2025. aasta septembris droonide tõrjumisel hävitajalt F-35 rakett AIM-9X, mis Lublini prokuratuuri teatel tabas kogemata elumaja katust. Soome kohal tulistas riigi enda hävitaja 23. detsembril 2026 raketiga AIM-120 alla Venemaa raketi.</p>'
        + '<h3>Mida see maksab</h3>' + '<p>Ühe väljalennu ega allatulistamise hinna kohta andmeid ei leitud. Soome Yle kirjutas 2025. aasta septembris, et rakett AMRAAM (AIM-120) maksab umbes 1,5 miljonit eurot. Soome õhuväe ostetud hävitaja F-35 lennutund maksvat 2020. aasta hinnangu järgi umbes 32 000 eurot. Võrdluseks: maapealse õhutõrjesüsteemi IRIS-T rakett maksvat umbes 400 000 eurot ja Ukraina püüdurdrooni Sting valmistamine veidi üle 2000 euro. Need on Yle kogutud hinnangud ja siin neid kokku ei liideta.</p>'
        + '<h3>Kes otsustab</h3><p>Seaduse muudatuse seletuskirja järgi võib kaitsevägi rahuajal jõudu kasutada ka Eesti õhuruumi jõudnud sõjalise drooni vastu. Kui rünne tuleb väljastpoolt Eestit, otsustab kaitseminister, kas jõudu kasutama hakata. Kui ministrit ei jõuta õigel ajal teavitada, võib käsu anda rünnet vahetult tuvastav ülem või tema otsene ülem. Toonase kaitseministri Hanno Pevkuri sõnul ei ole täpsed jõu kasutamise reeglid avalikud. Kui liitlane leiab, et mõne liitlase julgeolek on ohus, võib ta taotleda konsultatsioone Põhja-Atlandi lepingu artikli 4 alusel. Eesti tegi seda 2025. aasta septembris, kui kolm Vene hävitajat olid rikkunud Eesti õhuruumi.</p>',
      src: ['yleCost', 'yleFi', 'fiTpUtva2512', 'ukdjMica', 'hotnewsAim', 'prokLublin0910', 'fiIlmav', 'sttHornet', 'michal0330', 'memo902', 'rtKks', 'rtMaarus162', 'kk538', 'natoArt4'] },
    eelarve: { title: 'Kui palju riigid kaitsele kulutavad',
      html: '<p>Joonisel on Stockholmi rahu-uuringute instituudi SIPRI andmed 2025. aasta kohta. SIPRI arvutab kõigi riikide sõjalised kulud sama meetodiga. Venemaa ja Ukraina arvud on instituudi hinnangud: Ukrainas olid sõjalised kulud ligi 40 protsenti SKP-st ja Venemaal 7,5 protsenti.</p><p>Riigi tulbal klõpsates näeb riigi enda 2026. aasta eelarvearve. Need on arvutatud riigiti eri moodi ega ole omavahel täpselt võrreldavad.</p><h3>NATO 5 protsendi eesmärk</h3><p>NATO liikmed leppisid 2025. aasta Haagi tippkohtumisel kokku, et 2035. aastaks investeerivad nad igal aastal kaitsesse 5 protsenti SKP-st: vähemalt 3,5 protsenti kaitse põhivajadustele ja kuni 1,5 protsenti laiemale julgeolekule, näiteks elutähtsa taristu ja võrkude kaitsele ning tsiviilvalmidusele. Joonisel on punasega märgitud 3,5 protsendi piir, sest SIPRI arvutatud sõjalised kulud on lähedased sellele, mida NATO arvestab kaitse põhikuludena. Meetod on siiski teine.</p><p>NATO enda 2026. aasta hinnangul kulutavad kaitse põhikuludeks juba üle 3,5 protsendi SKP-st Leedu (5,33), Eesti (5,10), Läti (4,92) ja Poola (4,68); Soome kulutab 2,65 protsenti. NATO andmetel täidab 2026. aastal viis liitlast ka 5 protsendi eesmärgi tervikuna. Kaitseministeeriumi teatel on Eesti 2026. aasta kaitsekulud 5,43 protsenti SKP-st. Joonise 2025. aasta tulbad on väiksemad, sest kulud kasvasid 2026. aastal järsult.</p>',
      src: ['sipriDb', 'sipriFact', 'natoHague', 'nato26', 'kmIris'] },
    // sixty-fifth language pass
    lend: { title: 'Miks ühte relva on raskem näha ja tõrjuda kui teist',
      html: '<p>Joonisel stardivad viis relva samal hetkel 300 kilomeetri kauguselt. Ballistiline rakett tõuseb RUSI andmetel kümnete kilomeetrite kõrgusele ja on sõjandusanalüütiku hinnangul kohal umbes viie minutiga. Ukraina kaitseministri nõunik Serhi Beskrestnov ütles 2026. aasta juulis, et Kiievis on rakett kohal 2–4 minutiga ja õhuhäire jõuab seetõttu inimesteni mõnikord hilja. Tiibrakett H-101 (inglise keeles Kh-101) lendab CSIS-i andmetel 30–60 meetri kõrgusel ja droonid allikate järgi mõnekümne meetri kuni poolteise kilomeetri kõrgusel. Selle ülevaate jaoks tehtud arvutuse järgi peidab maakera kumerus kaugel ja madalal lendava drooni või raketi radari eest. Seepärast on õhutõrjes vaja mitut kihti: kõrgel ja kiiresti lendava raketi vastu teisi vahendeid kui madalal ja aeglaselt lendava drooni vastu. Peaministri sõnul muutub Eesti õhukaitse mitmekihiliseks.</p>'
        + '<p>Euronewsi andmetel kasutab Venemaa Ukraina vastu üha rohkem reaktiivmootoriga droone. Selle ülevaate jaoks tehtud arvutuse järgi teatas Ukraina õhuvägi 2026. aasta oktoobri hommikustes kokkuvõtetes kokku 5283 Venemaa droonist ja nimetas neist 2102 ehk 40 protsenti reaktiivmootoriga droonideks. Novembris olid vastavad arvud 5537 ja 2517 ehk 45 protsenti. Kogusummadesse on arvatud ka peibutised. Reuters kirjutas 2026. aasta septembris Ukraina mobiilse õhutõrjeüksuse sõdurist, kes kaitseb Kiievit ja selle ümbrust õlalt lastava raketiga. Sõduri sõnul lendavad reaktiivdroonid 4–7 km kõrgusel ja tema meeskond suudab neid vaevalt alla tulistada. Beskrestnov, detsembris juba presidendi kaitsetehnoloogia nõunik, kirjutas, et need droonid lendavad 5–8 km kõrgusel, kuid laskuvad enne Kiievit väga madalale. Droon, mida Ukraina sõjaväeluure uuris, lendas 300–370 km/h. Geran-2 kiirus on CSIS-i andmetel 180 km/h. Ukraina õhuväe pressiesindaja Juri Ihnati sõnul ei jõua püüdurdroonid, mille kiirus on kuni 300 km/h, reaktiivdroonidele järele ja nende vastu tuleb kasutada rakette.</p>'
        + '<p>Eesti õhuruumi on eksinud Ukraina droonid. Nende lennukõrguse kohta allikates andmeid ei ole. Selle ülevaate näidislendudel on kõrgus 80 meetrit, mis on oletus. Kaitseminister Martin Heremi sõnul näevad radarid alla 100 meetri kõrgusel lendavat drooni vaid katkendlikult.</p>',
      src: ['rusiIskander', 'espresoKatkov', 'kyivIndBesk', 'csisKh101', 'errMichal', 'kpszsuNight', 'reutersJet2209', 'nvJet0312', 'milGeran3', 'csisShahed', 'euronewsJet0207', 'err1202'] }
  },
  ownMeans: '<p>Peaministri sõnul olid kaitseväel 2026. aasta märtsis droonide avastamiseks ja tõrjeks 12,7 mm kuulipildujad, 23 mm õhutõrjekahurid ning õhutõrjeraketid Piorun ja Mistral. Ta ütles ka, et droonitõrjesse investeeritakse üle 200 miljoni euro. Keskmaa õhutõrjesüsteemi IRIS-T SLM esimene tuleüksus jõudis Ämarisse 22. juunil 2026 ja ülejäänud kahte on oodata 2027. aastal. Kaitseminister Martin Herem on öelnud, et Eesti suudaks järgmise nelja aasta jooksul hankida droonide tõrjeks kergeid reaktiivlennukeid, pigem viis kui viiskümmend.</p>',
  ownMeansSrc: ['michal0330', 'ewIris', 'heremJets']
};

/**
 * Flight profiles for the mode «Kuidas need lendavad» (sixty-fifth language pass; research/profiles/notes.md in the
 * author's private notes). Each weapon starts 300 km from its target at the same moment. kmh is the speed the
 * marker moves at; lowM and highM the altitude band its sources give; markM the altitude of the marker and of the radar
 * check; arc weapons follow a simplified arc with apexKm at mid-flight. assumed: no source gives the altitude.
 */
export const PROFILES = {
  distanceKm: 300,
  radarM: 30,
  weapons: [
    { id: 'iskander', side: 'ru', name: 'Ballistiline rakett Iskander-M', kmh: 3600, apexKm: 50,
      alt: 'kaare kõrgeim punkt tavaliselt umbes 50 km (RUSI)', speed: '300 km umbes 5 minutiga (sõjandusanalüütik Oleh Katkov)',
      src: ['rusiIskander', 'espresoKatkov'] },
    { id: 'kh101', side: 'ru', name: 'Tiibrakett H-101', kmh: 710, lowM: 30, highM: 60, markM: 45,
      alt: '30–60 m, «puulatvade kõrgusel» (CSIS)', speed: 'Mach 0,58 ehk umbes 710 km/h (CSIS)',
      src: ['csisKh101'] },
    { id: 'geran2', side: 'ru', name: 'Vene droon Geran-2 (Shahed)', kmh: 180, lowM: 10, highM: 2000, markM: 1000,
      alt: 'varem umbes 1–1,5 km (Kiievit kaitsev Ukraina sõdur, Reuters); nähtud ka 10–20 m kõrgusel (Ukraina õhuvägi); joonisel 1 km, oletus', speed: '180 km/h (CSIS)',
      src: ['csisShahed', 'reutersJet2209', 'rbcIhnat0206'] },
    { id: 'geran3', side: 'ru', name: 'Vene reaktiivdroon Geran-3', kmh: 340, lowM: 4000, highM: 8000, markM: 5000,
      alt: '4–7 km (Kiievit kaitsev Ukraina sõdur, Reuters); 5–8 km (Ukraina presidendi nõunik Serhi Beskrestnov, NV); joonisel 5 km, oletus', speed: '300–370 km/h (Ukraina sõjaväeluure, 2025. aastal uuritud droon); joonisel 340 km/h',
      src: ['milGeran3', 'reutersJet2209', 'nvJet0312', 'euronewsJet0207'] },
    { id: 'fp1', side: 'ua', name: 'Ukraina kaugdroon FP-1', kmh: 160, lowM: 80, highM: 80, markM: 80, assumed: true,
      alt: 'kõrgust allikad ei anna; 80 m on selle ülevaate oletus', speed: '140–180 km/h (tootja Fire Point); joonisel 160 km/h',
      src: ['fpSite'] }
  ],
  text: {
    label: 'Viis relva samal kaugusel: kõrgus ja lennuaeg',
    axisDistance: 'kaugus sihtmärgini, km',
    axisHeight: 'kõrgus (logaritmiline skaala)',
    shadow: 'radarihorisondi all: radar ei näe',
    radar: 'radar',
    target: 'sihtmärk',
    time: 'Aeg stardist',
    play: 'Esita', pause: 'Peata',
    min: (m) => `${m} min`,
    head: ['Relv', 'Lennuaeg (300 km)', 'Kui kaua enne kohalejõudmist radar seda näeb', 'Kõrgus', 'Kiirus'],
    arrived: 'kohal',
    assumed: 'oletatud kõrgus',
    // the key above the drawing (sixty-sixth language pass)
    key: [['shadow', 'radar ei näe: radarihorisondi all'], ['clear', 'radar näeb'], ['ru', 'Vene relv'], ['ua', 'Ukraina relv'],
      ['band', 'kõrgusvahemik allikate järgi'], ['assumed', 'oletatud kõrgus'], ['dot', 'relva asukoht valitud ajal']],
    sees: 'radar näeb'
  }
};

export const LAYERS = [
  { id: 'iris', name: 'IRIS-T SLM', role: 'Keskmaa õhutõrjesüsteem', status: 'tarnimisel', reachKm: 40, heightKm: 20,
    html: '<p>Kaitseväe andmetel tõrjub IRIS-T SLM lennukeid, helikoptereid ja tiibrakette kuni umbes 40 km kaugusel ja kuni 20 km kõrgusel. Kaitseinvesteeringute keskus hankis kolm tuleüksust. Esimene jõudis Eestisse 22. juunil 2026 ja ülejäänud kahte on oodata 2027. aastal. Õhuväe ülema sõnul võib operaatorite väljaõpe kesta kuid.</p><p>Soome Yle kirjutas 2025. aasta septembris, et üks IRIS-T rakett maksab umbes 400 000 eurot.</p>',
    src: ['milIrisSlm', 'yleCost'] },
  { id: 'mistral', name: 'Mistral', role: 'Lühimaa õhutõrjeraketisüsteem', status: 'kasutusel', reachKm: 8, heightKm: 6,
    html: '<p>Mistral on kaitseväes kasutusel. Kaitseministeeriumi andmetel tabab see õhusihtmärke kuni kuue kilomeetri kaugusel. Tootja MBDA andmetel ulatub uusima versiooni Mistral 3 tabamiskaugus kuni 8 km ja -kõrgus kuni 6 km ning selle sihtmärkide hulka kuuluvad ka droonid. Joonisel on tootja arvud.</p><p>Eesti hangib Mistrali rakette koos Belgia, Küprose, Prantsusmaa ja Ungariga.</p>',
    src: ['kmMistral', 'mbdaMistral', 'michal0330'] },
  { id: 'piorun', name: 'Piorun', role: 'Õlalt lastav õhutõrjerakett', status: 'kasutusel', reachKm: 6.5, heightKm: 4,
    html: '<p>Tootja MESKO andmetel tabab Piorun lennukeid, helikoptereid, droone ja tiibrakette 400 m kuni 6,5 km kaugusel ning 10 m kuni 4 km kõrgusel. Kui Eesti 2022. aastal koos Poolaga Pioruni hankis, nimetas kaitseministeerium tabamiskauguseks kuni 8 km. Joonisel on tootja arvud.</p><p>Kaitseministeeriumi teatel lisandub 2026. aastal uusi laskeseadmeid ja laskemoona. 2026. aasta märtsis kasutati Piorunit Rutja õppusel sihtmärkdroonide hävitamiseks.</p>',
    src: ['mesko', 'kmPiorun', 'kmIris', 'milRutja26'] },
  { id: 'kahur', name: '23 mm õhutõrjekahur', role: 'Õhutõrjekahur', status: 'kasutusel',
    html: '<p>Peaministri sõnul olid kaitseväel 2026. aasta märtsis droonide tõrjeks 23 mm õhutõrjekahurid. Nende ulatuse kohta andmeid ei leitud.</p>',
    src: ['michal0330'] },
  { id: 'kuulipilduja', name: '12,7 mm kuulipilduja', role: 'Raskekuulipilduja', status: 'kasutusel',
    html: '<p>Peaministri sõnul olid kaitseväel 2026. aasta märtsis droonide tõrjeks 12,7 mm kuulipildujad. Soome Yle kirjutas 2025. aasta septembris, et üks padrun maksab hinnanguliselt viis eurot. Ulatuse kohta andmeid ei leitud.</p>',
    src: ['michal0330', 'yleCost'] },
  { id: 'puudur', name: 'Püüdurdroonid', role: 'Droonid teiste droonide tõrjeks', status: 'katsetamisel',
    html: '<p>Kaitsevägi katsetas 2026. aasta märtsis Rutja õppusel püüdurdroone Alta Ares, TYTAN ja Origin Blaze. Õhuseiredivisjoni ülem major Tõnis Pärn ütles, et eesmärk on ühendada kõik lähiajal saabuvad droonitõrjevahendid ühtselt juhitavaks süsteemiks.</p><p>Politsei- ja piirivalveamet kasutab kagupiiril pehmeid vahendeid. Ameti esindaja sõnul on need eelkõige püüdurdroonid, võrgupüssid ja raadiosidesegajad; lõhkemoonaga vahendid jäävad kaitseväele.</p>',
    src: ['milRutja26Et', 'ppaErr'] },
  { id: 'seire', name: 'Drooniseire kagupiiril', role: 'Droonide avastamine', status: 'kasutusel',
    html: '<p>ERR-i andmetel sai politsei- ja piirivalveamet 2026. aasta juulis kagupiiril valmis esimesed lõigud, kus droone avastatakse ja tõrjutakse. Selleks on ette nähtud umbes 20 miljonit eurot, millest 16,4 miljonit tuleb Euroopa Liidult.</p>',
    src: ['ppaErr'] },
  { id: 'havitaja', name: 'Liitlaste hävitaja', role: 'NATO Balti õhukaitsemissioon', status: 'liitlased',
    html: '<p>Eestil endal hävitajaid ei ole. Kaitseväe sõnul kaitsevad Balti riikide õhuruumi liitlaste hävitajad, mis vahetuvad tavaliselt iga nelja kuu järel ja on valmis õhku tõusma ööpäev läbi. Hävitaja ei ole seotud ühe kohaga, seepärast ei ole selle ulatust joonisele kantud.</p>'
      + '<h3>Millega hävitaja drooni alla tulistab</h3><p>Balti riikide kohal on kõigil juhtudel, mille kohta relv on teada, kasutatud õhk-õhk-raketti. Kaitseväe teatel hävitasid Hollandi F-35-d 2025. aasta Rutja õppusel sihtmärkdroone rakettidega AIM-9. Air & Space Forces Magazine’i andmetel on AIM-9 infrapunajuhtimisega rakett, umbes 2,9 m pikk ja 13 cm läbimõõduga. AIM-120 on radarijuhtimisega ja umbes 3,7 m pikk. Soome Yle kirjutas 2025. aasta septembris, et AIM-120 maksab umbes 1,5 miljonit eurot. Rumeenia väljaanne HotNews kirjutas 2026. aasta juulis, et AIM-9X maksab hinnanguliselt 400 000 kuni 500 000 dollarit.</p>'
      + '<h3>Mida maksab lend</h3><p>Balti riikide või liitlaste ametliku lennutunni hinna kohta andmeid ei leitud. Saksa valitsus vastas Bundestagile 2017. aastal, et Saksa valvepaari lennud arvestatakse aasta lennutundide hulka ega tekita seepärast lisakulu. Eurofighter kulutab tunnis keskmiselt umbes 3,5 tonni kütust. Soome Yle kirjutas 2025. aasta septembris, et 2020. aasta hinnangu järgi maksab Soome õhuväe ostetud hävitaja F-35 lennutund umbes 32 000 eurot.</p>',
    src: ['milAmari', 'milRutja25', 'asfAim9', 'asfAim120', 'yleCost', 'yleFi', 'hotnewsAim', 'bt18'] },
  { id: 'kerg', name: 'Kerghävitajad', role: 'Kavandatud õhukaitse, võimaluse korral ka droonitõrje', status: 'kavas',
    html: '<p>ERR-i andmetel nähakse 14. detsembril esitatud riigikaitse arengukavas ette kuus kerghävitajat õhk-õhk-ülesanneteks. Rahuajal relvastatakse need võimaluse korral ka droonide tõrjeks. Kaitseminister Martin Heremi sõnul tuleb raha lahingumasinate CV90 arvelt.</p>',
    src: ['errArengukava1412', 'heremJets'] }
];

/** SIPRI, 2025: share of GDP and current US$; Russia and Ukraine are SIPRI estimates. national: each government's own
 *  figure for 2026, which is not comparable across countries. */
export const BUDGETS = {
  rows: [
    { id: 'b-ee', usdBn: 1.576, country: 'Eesti', side: 'ee', pct: 3.37, usd: '1,58 mld USD',
      html: '<p>SIPRI andmetel olid Eesti sõjalised kulud 2025. aastal 1,58 miljardit dollarit ehk 3,4 protsenti SKP-st.</p><p>Kaitseministeeriumi teatel on 2026. aasta kaitsekulud 2,4 miljardit eurot ehk 5,43 protsenti SKP-st.</p><p>NATO hinnangul on 2026. aasta kaitse põhikulud 5,10 protsenti SKP-st ehk 2,64 miljardit dollarit.</p>', src: ['sipriDb', 'kmIris', 'nato26'] },
    { id: 'b-lv', usdBn: 1.732, country: 'Läti', side: 'ee', pct: 3.61, usd: '1,73 mld USD',
      html: '<p>SIPRI andmetel olid Läti sõjalised kulud 2025. aastal 1,73 miljardit dollarit ehk 3,6 protsenti SKP-st.</p><p>Läti kaitseministeeriumi teatel on 2026. aasta riigikaitse eelarve 2,16 miljardit eurot ehk 4,91 protsenti SKP-st.</p><p>NATO hinnangul on 2026. aasta kaitse põhikulud 4,92 protsenti SKP-st ehk 2,64 miljardit dollarit.</p>', src: ['sipriDb', 'lvMod26', 'nato26'] },
    { id: 'b-lt', usdBn: 2.952, country: 'Leedu', side: 'ee', pct: 3.08, usd: '2,95 mld USD',
      html: '<p>SIPRI andmetel olid Leedu sõjalised kulud 2025. aastal 2,95 miljardit dollarit ehk 3,1 protsenti SKP-st.</p><p>LRT andmetel on Leedu 2026. aasta eelarves kaitsekulud 4,8 miljardit eurot ehk 5,38 protsenti SKP-st.</p><p>NATO hinnangul on 2026. aasta kaitse põhikulud 5,33 protsenti SKP-st ehk 5,65 miljardit dollarit.</p>', src: ['sipriDb', 'lrt26', 'nato26'] },
    { id: 'b-fi', usdBn: 8.082, country: 'Soome', side: 'ee', pct: 2.57, usd: '8,08 mld USD',
      html: '<p>SIPRI andmetel olid Soome sõjalised kulud 2025. aastal 8,08 miljardit dollarit ehk 2,6 protsenti SKP-st. Soome valitsuse 2026. aasta arvu kohta andmeid ei leitud.</p><p>NATO hinnangul on 2026. aasta kaitse põhikulud 2,65 protsenti SKP-st ehk 9,03 miljardit dollarit.</p>', src: ['sipriDb', 'nato26'] },
    { id: 'b-pl', usdBn: 46.76, country: 'Poola', side: 'ee', pct: 4.50, usd: '46,8 mld USD',
      html: '<p>SIPRI andmetel olid Poola sõjalised kulud 2025. aastal 46,8 miljardit dollarit ehk 4,5 protsenti SKP-st. SIPRI märgib, et sellest arvust puuduvad mõned teiste ministeeriumide kaitsekulud.</p><p>Poola valitsuse 2026. aasta eelarve eelnõus on julgeolekule 200 miljardit zlotti ehk 4,81 protsenti SKP-st.</p><p>NATO hinnangul on 2026. aasta kaitse põhikulud 4,68 protsenti SKP-st ehk 53,1 miljardit dollarit.</p>', src: ['sipriDb', 'plBudget26', 'nato26'] },
    { id: 'b-ru', usdBn: 190.4, country: 'Venemaa', side: 'ru', pct: 7.50, usd: '190 mld USD', est: true,
      html: '<p>SIPRI hinnangul olid Venemaa sõjalised kulud 2025. aastal 190 miljardit dollarit ehk 7,5 protsenti SKP-st.</p><p>SIPRI analüüsi järgi on Venemaa 2026. aasta eelarveseaduses peatükis «Riigikaitse» 12 121 miljardit rubla. SIPRI hinnangul on selle seaduse järgi kavandatud sõjalised kulud kokku 14,9 triljonit rubla ehk 6,3 protsenti SKP-st. Tegelikud kulud on hilisemate hinnangute järgi suuremad: SIPRI kirjutas 14. oktoobril 2026, et need võivad ulatuda umbes 17 triljoni rublani, ja Venemaa kaitseminister Belousov rääkis 17. detsembril umbes 8 protsendist SKP-st. Sõjaliste kulude osakaalu Venemaa riigieelarves näitab teema «Nafta ja sõda» vaade «Nafta ja riigieelarve».</p>', src: ['sipriOkt26', 'mtBelousov', 'sipriDb', 'sipriRu26'] },
    { id: 'b-ua', usdBn: 84.11, country: 'Ukraina', side: 'ua', pct: 39.56, usd: '84,1 mld USD', est: true,
      html: '<p>SIPRI hinnangul olid Ukraina sõjalised kulud 2025. aastal 84,1 miljardit dollarit ehk ligi 40 protsenti SKP-st. SIPRI märgib, et arv sisaldab pensione, poolsõjaväelisi üksusi ja piirivalvet, kuid mitte välisabi.</p><p>Ukraina kaitseministeeriumi teatel kasvavad 2026. aasta julgeoleku- ja kaitsekulud 4,4 triljoni grivnani.</p>', src: ['sipriDb', 'modUa26'] }
  ]
};

export function defenceSources() {
  return [...new Set([...SHOOTDOWNS.flatMap((s) => s.src), ...Object.values(DEFENCE.overview).flatMap((o) => o.src), ...DEFENCE.ownMeansSrc,
    ...LAYERS.flatMap((l) => l.src), ...BUDGETS.rows.flatMap((r) => r.src), ...PROFILES.weapons.flatMap((w) => w.src)])];
}
