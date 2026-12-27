// Drone incidents in countries that are not at war, 2022–2026: a selection from public sources, not a complete list.
// Copied from reference/page.html (the list INC) by tools/extract-content.cjs.
// origin: ua (Ukrainian drone), ru (Russian drone), unk (unknown or unconfirmed), as named by the country's
// authorities or by the source. result: crash, shot (shot down), pass (flew through), seen (seen in the air),
// found (found on the ground), hit (a ship damaged), sunk (a ship sunk). kind: missile or ship; without kind, a drone.
// `when` is the date as written for the reader; `date` is the first day it covers, for sorting. Positions are approximate.

export const ABROAD = [
  {
    "id": "a01",
    "when": "10.03.2022",
    "date": "2022-03-10",
    "country": "HR",
    "place": "Zagreb",
    "p": [
      15.95,
      45.785
    ],
    "origin": "unk",
    "result": "crash",
    "text": "Nõukogude päritolu luuredroon Tu-141 kukkus Zagrebis Jaruni linnaossa. Rumeenia kaitseministeeriumi teatel tuli see Ukrainast. Zagrebisse lendas see üle Rumeenia ja Ungari. Horvaatia uurijate sõnul oli droonil lennukipomm, mis kukkumisel plahvatas, ja kahjustada sai 96 sõidukit. Nii Ukraina kui ka Venemaa eitasid seotust. Horvaatia on uurimise andmed salastanud ja avalikkus ei tea, kelle droon see oli.",
    "src": [
      "novilistJarun",
      "indexRumeenia",
      "indexJarun",
      "tportalJarun"
    ]
  },
  {
    "id": "a02",
    "when": "09.2023–10.2026",
    "date": "2023-09-01",
    "country": "RO",
    "place": "Doonau delta, Plauru",
    "p": [
      28.85,
      45.3
    ],
    "origin": "ru",
    "result": "crash",
    "text": "Ukraina Doonau-sadamate vastaskaldalt on droonide rususid leitud korduvalt alates 2023. aasta septembrist. Rumeenia kaitseministeeriumi teatel olid 2024. aasta juulis Plauru lähedalt leitud rusud Vene Geran-tüüpi drooni omad. 2026. aasta oktoobris teatas ministeerium, et Plauru lähedal kukkus alla ese, mis võis olla droon. Selle päritolu ministeerium ei nimetanud.",
    "src": [
      "mapnPlauru23",
      "mapnPlauru24",
      "mapnPlauru26"
    ]
  },
  {
    "id": "a03",
    "when": "07.09.2024",
    "date": "2024-09-07",
    "country": "LV",
    "place": "Rēzekne piirkond",
    "p": [
      27.08,
      56.71
    ],
    "origin": "ru",
    "result": "crash",
    "text": "Valgevenest tulnud Shahed-tüüpi Vene droon kukkus lagedale väljale. Lõhkepea ei plahvatanud ja Läti relvajõud tegid selle kahjutuks. Relvajõudude juhataja sõnul oli droon suunatud Ukraina, mitte Läti vastu.",
    "src": [
      "lvModShahed24",
      "lsmShahed0909"
    ]
  },
  {
    "id": "a04",
    "when": "28.07.2025",
    "date": "2025-07-28",
    "country": "LT",
    "place": "Gaižiūnai harjutusväli",
    "p": [
      24.39,
      55.02
    ],
    "origin": "ru",
    "result": "crash",
    "text": "Valgevenest tulnud droon, mida viimati nähti Vilniuse lähedal, kukkus sõjaväe harjutusväljale ja leiti alles neli päeva hiljem. Selles oli umbes kaks kilo lõhkeainet, mis ei plahvatanud ja tehti kohapeal kahjutuks. Leedu peaprokuröri sõnul oli see arvatavasti Gerbera-tüüpi droon. Riikliku kriisijuhtimiskeskuse esialgse hinnangu järgi saatis Venemaa drooni Ukraina suunas ja Leetu sattus see kogemata.",
    "src": [
      "bnsGerbera2807",
      "lrtGrunskiene0508",
      "lrtNkvc1609"
    ]
  },
  {
    "id": "a05",
    "when": "20.08.2025",
    "date": "2025-08-20",
    "country": "PL",
    "place": "Osiny, Łukówi maakond",
    "p": [
      22.09,
      51.867
    ],
    "origin": "ru",
    "result": "crash",
    "text": "Droon kukkus öösel maisipõllule ja plahvatas. Kaitseminister Władysław Kosiniak-Kamysz nimetas seda Vene drooniks ja ütles, et radarid ei olnud õhuruumi rikkumist märganud. Lublini prokuratuur pidas tõenäoliseks, et droon tuli Valgevenest.",
    "src": [
      "wnpOsiny",
      "prokOsiny2108"
    ]
  },
  {
    "id": "a06",
    "when": "24.08.2025",
    "date": "2025-08-24",
    "country": "EE",
    "place": "Aakre ja Koruste, Tartumaa",
    "p": [
      26.21,
      58.11
    ],
    "origin": "ua",
    "result": "crash",
    "text": "Ründedroon kukkus põllule ja plahvatas. Kaitsepolitsei hinnangul oli see Ukraina droon, mille viis kursilt kõrvale Venemaa GPS-segamine ja muu elektrooniline võitlus. Kaitsepolitsei ja prokuratuur lõpetasid uurimise 2025. aasta detsembris.",
    "src": [
      "errAakre",
      "errAakre2",
      "prok1223"
    ]
  },
  {
    "id": "a07",
    "when": "10.09.2025",
    "date": "2025-09-10",
    "country": "PL",
    "place": "Ida-Poola",
    "p": [
      23.33,
      51.57
    ],
    "origin": "ru",
    "result": "shot",
    "text": "Venemaa rünnaku ajal Ukrainale sisenes Poola õhuruumi umbes 20 drooni. Poola ja liitlaste lennukid tulistasid alla kuni neli. Poola algatas NATO artikli 4 konsultatsioonid.",
    "src": [
      "nbcPL",
      "acaPL"
    ]
  },
  {
    "id": "a08",
    "when": "22.09.2025",
    "date": "2025-09-22",
    "country": "DK",
    "place": "Kopenhaageni lennujaam",
    "p": [
      12.65,
      55.62
    ],
    "origin": "unk",
    "result": "seen",
    "text": "Pärast teateid droonidest suleti lennujaam ligi neljaks tunniks. Samal ööl suleti samal põhjusel ka Oslo lennujaam. Taani politsei ei suutnud tõendada ega välistada, et Kopenhaageni lennujaama kohal oli droone, ja lõpetas uurimise 2026. aasta juunis. Norra politsei ei suutnud tuvastada, kas Oslos droone oli, ja lõpetas uurimise 2025. aasta novembris, sest tõenditest ei piisanud.",
    "src": [
      "politiDK2506",
      "ingKbh1003",
      "tuOslo",
      "nrkGardermoen"
    ]
  },
  {
    "id": "a09",
    "when": "31.10.–02.11.2025",
    "date": "2025-10-31",
    "country": "BE",
    "place": "Kleine Brogeli lennubaas",
    "p": [
      5.47,
      51.17
    ],
    "origin": "unk",
    "result": "seen",
    "text": "Ühel nädalavahetusel teatati kolm korda droonidest lennubaasi kohal, samuti Leopoldsburgi ja Marche-en-Famenne’i sõjaväealadel. Kaitseminister Theo Franckeni teatel oli ühel neist õhtutest baasi kohal kolm kahtlast drooni, kuid kätte ei saadud ei droone ega nende juhte. 2026. aasta aprillis uuris föderaalprokuratuur umbes 40 juhtumit üle Belgia ega olnud veel järeldusteni jõudnud. Ringhäälingu VRT andmetel ei olnud siis selge seegi, kas üldse oli tegu droonidega.",
    "src": [
      "vrtKBjammer",
      "vrtKB0211",
      "vrtPano1304"
    ]
  },
  {
    "id": "a10",
    "when": "21.–22.11.2025",
    "date": "2025-11-21",
    "country": "NL",
    "place": "Volkeli lennubaas",
    "p": [
      5.7,
      51.66
    ],
    "origin": "unk",
    "result": "seen",
    "text": "Hollandi kaitseministeeriumi teatel lendasid 21. ja 22. novembri õhtul lennubaasi kohal droonid ja esimesel õhtul püüdsid õhuväelased neid alla tulistada. Teisel õhtul peatati pärast teateid droonidest ka Eindhoveni lennujaama lennuliiklus umbes kaheks tunniks. 2026. aasta jaanuaris teatas sõjaväepolitsei, et ei ole leitud ühtegi drooni ega kahtlusalust. Ministeeriumi teatele sõltumatut kinnitust ei leitud ja droonide päritolu ei ole teada.",
    "src": [
      "defNL2311",
      "nosEindhoven2211",
      "kst30806",
      "obVolkel2601"
    ]
  },
  {
    "id": "a11",
    "when": "25.11.2025",
    "date": "2025-11-25",
    "country": "RO",
    "place": "Puiești, Vaslui maakond",
    "p": [
      27.5,
      46.42
    ],
    "origin": "ru",
    "result": "crash",
    "text": "Droon kukkus elumaja õuele Puiești külas, üle 50 km kaugusel riigipiirist. Viga ei saanud keegi. Rumeenia kaitseminister nimetas seda Vene drooniks ja ütles, et esialgse hinnangu järgi lõhkeainet selles ei olnud. Tema sõnul oli see tõenäoliselt sama droon, mida hävitajad olid hommikul jälitanud, kuid mitte alla tulistanud.",
    "src": [
      "rfePuiesti",
      "hotnewsPuiesti",
      "veridicaPuiesti"
    ]
  },
  {
    "id": "a12",
    "when": "15.12.2025",
    "date": "2025-12-15",
    "country": "TR",
    "place": "Ankarast ida pool",
    "p": [
      33.4,
      40.3
    ],
    "origin": "unk",
    "result": "shot",
    "text": "Türgi hävitaja F-16 tulistas alla drooni, mis tuli Musta mere kohalt ja oli kaitseministeeriumi teatel kontrolli alt väljunud. Ajalehe Yeni Şafak andmetel juhtus see asustamata alal Elmadaği ja Çankırı vahel. Ministeerium ei öelnud, kelle droon see oli, kuid nõudis nii Ukrainalt kui ka Venemaalt suuremat ettevaatust.",
    "src": [
      "bianetMsb1812",
      "yenisafakElmadag"
    ]
  },
  {
    "id": "a13",
    "when": "19.12.2025",
    "date": "2025-12-19",
    "country": "TR",
    "place": "İzmit, Kocaeli",
    "p": [
      29.93,
      40.77
    ],
    "origin": "ru",
    "result": "crash",
    "text": "Türgi siseministeeriumi teatel oli İzmitist leitud droon esialgsel hinnangul Vene luuredroon Orlan-10. Lõplikku hinnangut ülevaate koostamisel ei leitud.",
    "src": [
      "dikenOrlan",
      "mtOrlan"
    ]
  },
  {
    "id": "a14",
    "when": "23.03.2026",
    "date": "2026-03-23",
    "country": "LT",
    "place": "Lavysase järv, Varėna rajoon",
    "p": [
      24.41,
      54.17
    ],
    "origin": "ua",
    "result": "crash",
    "text": "Droon plahvatas järvejääl. Leedu peaministri sõnul oli see Venemaa sihtmärgi poole teel olnud Ukraina droon.",
    "src": [
      "lrtLavysas2303",
      "laikasLavysas2403",
      "lrtUrm2503"
    ]
  },
  {
    "id": "a15",
    "when": "25.03.2026",
    "date": "2026-03-25",
    "country": "LV",
    "place": "Krāslava piirkond",
    "p": [
      27.72,
      56.14
    ],
    "origin": "ua",
    "result": "crash",
    "text": "Venemaalt sisenenud droon kukkus alla ja plahvatas. Läti kinnitas rusude põhjal, et droon oli Ukraina oma.",
    "src": [
      "lsm",
      "nbsKraslava2503",
      "lsmKraslava2503"
    ]
  },
  {
    "id": "a16",
    "when": "25.03.2026",
    "date": "2026-03-25",
    "country": "EE",
    "place": "Auvere elektrijaam",
    "p": [
      27.9,
      59.27
    ],
    "origin": "ua",
    "result": "crash",
    "text": "Droon tabas elektrijaama korstent.",
    "src": [
      "mil2503",
      "wBalt"
    ]
  },
  {
    "id": "a17",
    "when": "29.03.2026",
    "date": "2026-03-29",
    "country": "FI",
    "place": "Kouvola ja Luumäki",
    "p": [
      26.7,
      60.87
    ],
    "origin": "ua",
    "result": "crash",
    "text": "Kaks drooni kukkusid alla. Üks neist osutus An-196 Ljutõiks ja selle lõhkemata lõhkepea hävitati kohapeal. Ukraina vabandas.",
    "src": [
      "kiFI",
      "reutersFI"
    ]
  },
  {
    "id": "a18",
    "when": "31.03.2026",
    "date": "2026-03-31",
    "country": "EE",
    "place": "Hammaste ja Peipsi järv",
    "p": [
      27,
      58.29
    ],
    "origin": "ua",
    "result": "crash",
    "text": "Kaks drooni kukkusid alla: üks põllule Kastre vallas, teine Peipsi järve.",
    "src": [
      "errArold",
      "err1202",
      "pm3103"
    ]
  },
  {
    "id": "a19",
    "when": "07.05.2026",
    "date": "2026-05-07",
    "country": "LV",
    "place": "Rēzekne",
    "p": [
      27.33,
      56.51
    ],
    "origin": "ua",
    "result": "crash",
    "text": "Kaks Venemaalt tulnud drooni kukkusid samasse naftahoidlasse, plahvatasid ja kahjustasid tühje mahuteid. Kolmas lendas Venemaale tagasi. Läti relvajõudude teatel olid need Ukraina droonid, mis sattusid Venemaa elektroonilise sõjategevuse mõjul Lätti. 10. mail astus kaitseminister Andris Sprūds peaminister Evika Siliņa nõudel tagasi. Siliņa põhjendas seda droonijuhtumite ja kaitsevaldkonna üldise olukorraga. 14. mail astus tagasi ka Siliņa, sest Sprūdsi erakond teda enam ei toetanud.",
    "src": [
      "modLV",
      "vpRezekne0805",
      "nraRezekne1805",
      "lsmPudans0705",
      "mkSpruds1005",
      "lvpSilina1405",
      "lsmSilina1405"
    ]
  },
  {
    "id": "a20",
    "when": "16.05.2026",
    "date": "2026-05-16",
    "country": "TR",
    "place": "Samsun",
    "p": [
      36.33,
      41.267
    ],
    "origin": "unk",
    "result": "crash",
    "text": "Droon kukkus varahommikul linna ja kahjustas eri allikate järgi kahte kuni viit maja. Vigastatuid ei olnud. Üks Türgi ajaleht kirjutas, et see oli Ukraina peibutusdroon Maya. Ülevaate koostamisel ei leitud ühegi ametiasutuse teadet drooni päritolu kohta.",
    "src": [
      "bianetSamsun",
      "sozcuSamsun",
      "vitrinSamsun"
    ]
  },
  {
    "id": "a21",
    "when": "17.05.2026",
    "date": "2026-05-17",
    "country": "LT",
    "place": "Samanė, Utena rajoon",
    "p": [
      25.72,
      55.62
    ],
    "origin": "ua",
    "result": "crash",
    "text": "Elanikud leidsid põllult Ukraina drooni, mis ei plahvatanud. Leedu radarid ei olnud seda märganud.",
    "src": [
      "meduzaLT"
    ]
  },
  {
    "id": "a22",
    "when": "19.05.2026",
    "date": "2026-05-19",
    "country": "EE",
    "place": "Põltsamaa vald",
    "p": [
      26.04,
      58.6
    ],
    "origin": "ua",
    "result": "shot",
    "text": "Balti õhuturbes osalev Rumeenia F-16 tulistas drooni alla. See juhtus Eesti kohal esimest korda.",
    "src": [
      "mil1905",
      "err1905"
    ]
  },
  {
    "id": "a23",
    "when": "23.05.2026",
    "date": "2026-05-23",
    "country": "LV",
    "place": "Drīdzise järv, Krāslava piirkond",
    "p": [
      27.28,
      56
    ],
    "origin": "unk",
    "result": "crash",
    "text": "Droon kukkus järve ja plahvatas. Relvajõudude sensorid ei tuvastanud, et droon õhuruumi sisenes. Mõningaid märke oli, kuid relvajõudude sõnul neist hoiatuseks ei piisanud. Drooni päritolu ei ole teada.",
    "src": [
      "vpDridzis2305",
      "lsmDridzis2305",
      "lsmDridzis2405"
    ]
  },
  {
    "id": "a24",
    "when": "29.05.2026",
    "date": "2026-05-29",
    "country": "RO",
    "place": "Galați",
    "p": [
      28.05,
      45.44
    ],
    "origin": "ru",
    "result": "crash",
    "text": "Geran-2 tabas korterelamu katust. Kaks inimest sai vigastada.",
    "src": [
      "mapnGalati",
      "mapnGalati163",
      "mapnGalati29"
    ]
  },
  {
    "id": "a25",
    "when": "03.06.2026",
    "date": "2026-06-03",
    "country": "EE",
    "place": "Plaani, Rõuge vald",
    "p": [
      27.08,
      57.67
    ],
    "origin": "ua",
    "result": "crash",
    "text": "Kohalik elanik leidis 10. juunil heinamaalt peibutusdrooni, milles oli viis kilo lõhkeainet. See võib olla sama droon, mille kaitseväe radarid tuvastasid 3. juunil.",
    "src": [
      "kk569",
      "tv3"
    ]
  },
  {
    "id": "a26",
    "when": "08.06.2026",
    "date": "2026-06-08",
    "country": "LV",
    "place": "Bērzgale",
    "p": [
      27.52,
      56.63
    ],
    "origin": "unk",
    "result": "shot",
    "text": "Balti õhuturbe Prantsuse hävitaja Rafale tulistas alla Läti õhuruumi sisenenud drooni. See oli esimene Läti kohal alla tulistatud droon. Rusude otsimine lõpetati järgmisel päeval tulemusteta. Drooni tüüp ja päritolu ei ole teada.",
    "src": [
      "lvMod0608",
      "avi0608",
      "lsmBerzgale0806",
      "lsmBerzgale0906",
      "jaunsBerzgale0906"
    ]
  },
  {
    "id": "a27",
    "when": "24.07.2026",
    "date": "2026-07-24",
    "country": "RO",
    "place": "Padina, Buzău maakond",
    "p": [
      27.12,
      44.84
    ],
    "origin": "ru",
    "result": "shot",
    "text": "Rumeenia F-16 tulistas drooni alla. See juhtus Rumeenia kohal esimest korda, kuigi õhuruumi oli enne rikutud kümneid kordi.",
    "src": [
      "reutersRO"
    ]
  },
  {
    "id": "a28",
    "when": "08.08.2026",
    "date": "2026-08-08",
    "country": "BG",
    "place": "Kardam",
    "p": [
      28.15,
      43.785
    ],
    "origin": "ua",
    "result": "crash",
    "text": "Rumeenia poolt tulnud droon plahvatas 100 m kaugusel piirist ja umbes kilomeetri kaugusel gaasijuhtme kompressorjaamast, kuid viga ei saanud keegi. Kaks päeva hiljem ütles Bulgaaria kaitseminister sõjaväeluure esialgsele ettekandele viidates, et see oli Ukrainas valmistatud peibutusdroon Maya. 14. augustil ootas Bulgaaria Ukrainalt veel vastust küsimusele, kas droon startis sealt. Ministri sõnul ei väitnud Bulgaarias keegi, et see saadeti riiki tahtlikult.",
    "src": [
      "bgGov0808",
      "bntKardam",
      "bntKardam14"
    ]
  },
  {
    "id": "a29",
    "when": "14.08.2026",
    "date": "2026-08-14",
    "country": "LV",
    "place": "Rugāji, Balvi piirkond",
    "p": [
      27.13,
      57
    ],
    "origin": "ua",
    "result": "shot",
    "text": "Itaalia Eurofighter tulistas alla Valgevenest tulnud drooni. Läti relvajõudude teatel oli see Ukraina droon.",
    "src": [
      "lvNaf0820",
      "lsmRugaji1408"
    ]
  },
  {
    "id": "a30",
    "when": "16.08.2026",
    "date": "2026-08-16",
    "country": "RO",
    "place": "Galațist põhjas",
    "p": [
      27.85,
      45.8
    ],
    "origin": "ru",
    "result": "shot",
    "text": "NATO õhuturbes osalev Hispaania F-18 tulistas alla Moldova suunalt tulnud drooni. See juhtus Rumeenia kohal sel aastal neljandat korda.",
    "src": [
      "cnnRO"
    ]
  },
  {
    "id": "a31",
    "when": "01.09.2026",
    "date": "2026-09-01",
    "country": "FI",
    "place": "Pellinki saarestik, Porvoo",
    "p": [
      25.9,
      60.22
    ],
    "origin": "ru",
    "result": "crash",
    "text": "Porvoo lähedal Pellinki saarestikus leiti rannalt Vene päritolu kaardistusdroon Geoscan 701. Lõhkeainet selles ei olnud. Soome piirivalve teatas 7. detsembril, et droon oli Venemaa poolel juhitavuse kaotanud, kütuse lõppedes rahvusvahelistesse vetesse kukkunud ja sealt Soome triivinud. Soome õhuruumis see ei lennanud. Kes drooni kasutas, piirivalve ei öelnud.",
    "src": [
      "yleGeoscan",
      "rajaGeoscan"
    ]
  },
  {
    "id": "a32",
    "when": "08.09.2026",
    "date": "2026-09-08",
    "country": "MD",
    "place": "Mihăileni, Rîșcani rajoon",
    "p": [
      27.62,
      48.03
    ],
    "origin": "ru",
    "result": "crash",
    "text": "Droon tuli Ukraina poolt Moldovasse, lendas Rumeeniasse ja sealt tagasi ning kukkus Mihăileni küla lähedal alla ja plahvatas. Viga ei saanud keegi. Moldova politsei teatel oli droonil lõhkelaeng ja reaktiivmootor ning selle osad sarnanesid Geran-tüüpi drooni omadega. Politsei ega kaitseministeerium ei öelnud otse, kelle droon see oli.",
    "src": [
      "mdMod0809",
      "nmMihaileni",
      "mapnMihaileni",
      "kiMD"
    ]
  },
  {
    "id": "a33",
    "when": "15.09.2026",
    "date": "2026-09-15",
    "country": "LT",
    "place": "Pratkūnai, Kaišiadoryse rajoon",
    "p": [
      24.42,
      54.87
    ],
    "origin": "ru",
    "result": "shot",
    "text": "Itaalia Eurofighter tulistas alla Valgevenest tulnud Gerbera-tüüpi drooni, milles oli lõhkeainet. Presidendi sõnul oli see tõenäoliselt Vene droon, mis oli suunatud Ukraina vastu.",
    "src": [
      "lrtArmy26",
      "lrtPres26",
      "lrtExpl26"
    ]
  },
  {
    "id": "a34",
    "when": "03.10.2026",
    "date": "2026-10-03",
    "country": "MD",
    "place": "Crocmaz, Ștefan Vodă rajoon",
    "p": [
      29.98,
      46.45
    ],
    "origin": "ru",
    "result": "crash",
    "text": "Viis lennuvahendit plahvatas Moldova neljas rajoonis ajal, mil Venemaa ründas Ukrainat. Viga ei saanud keegi, kuid kahes kohas puhkes maastikupõleng ja ühel hoonel purunesid aknad. Kaitseministeerium teatas samal päeval, et plahvatas kolm raketti ja kaks drooni, novembris aga nimetas neid kõiki droonideks. Politsei leidis uuritud kohtadest osi, mis sarnanesid Vene tiibraketi S8000 «Banderol» omadega.",
    "src": [
      "mdMod0310",
      "mdModOkt",
      "nmBanderol",
      "nmMold0310"
    ]
  },
  {
    "id": "a35",
    "when": "18.10.2026",
    "date": "2026-10-18",
    "country": "LT",
    "place": "Juodžionys, Pasvalyse rajoon",
    "p": [
      24.45,
      56.15
    ],
    "origin": "ua",
    "result": "crash",
    "text": "Ukraina droon FP-1 plahvatas umbes 10 km kaugusel Läti piirist. Leedu kaitseministri sõnul oli see osa rünnakust Peterburi piirkonna vastu.",
    "src": [
      "lrt"
    ]
  },
  {
    "id": "a36",
    "when": "11.11.2026",
    "date": "2026-11-11",
    "country": "EE",
    "place": "Krabi, Rõuge vald",
    "p": [
      26.83,
      57.61
    ],
    "origin": "ua",
    "result": "pass",
    "text": "Droon lendas Valgevene suunalt üle Leedu ja Läti, sisenes Krabi juures Eestisse ja jätkas Venemaa poole. Kaitseminister Martin Heremi sõnul kuulusid Eesti õhuruumi sisenenud droonid Ukraina rünnakusse Ust-Luga vastu. Leedu kohal lasi liitlaste hävitaja drooni pihta raketi, kuid see läks mööda.",
    "src": [
      "lvMod1111",
      "err1202",
      "err1111",
      "lrtNov11"
    ]
  },
  {
    "id": "a37",
    "when": "17.11.2026",
    "date": "2026-11-17",
    "country": "MD",
    "place": "Cheltuitori, Chișinău",
    "p": [
      28.93,
      47.07
    ],
    "origin": "ru",
    "result": "crash",
    "text": "Shahed-tüüpi droon lendas üle Moldova pealinna Chișinău ja plahvatas Cheltuitori küla lähedal. Riigi õhuruum suleti ajutiselt. Kaitseministeeriumi andmetel plahvatas sel päeval kokku neli drooni ja veel kahest kohast leiti droonide rususid. President Maia Sandu sõnul rikkus õhuruumi mitu Vene drooni, üks neist pealinna kohal.",
    "src": [
      "mdMod1711",
      "mdModNov20",
      "mdModNov",
      "euMD"
    ]
  },
  {
    "id": "b01",
    "when": "15.11.2022",
    "date": "2022-11-15",
    "country": "PL",
    "place": "Przewodów",
    "p": [
      23.93,
      50.47
    ],
    "kind": "missile",
    "origin": "ua",
    "result": "crash",
    "text": "Rakett tabas viljakuivatit ja tappis kaks inimest. Poola justiitsminister kinnitas 2023. aastal prokuratuuri järeldust, et Nõukogude päritolu rakett kuulus Ukraina õhutõrjele.",
    "src": [
      "kiPrz"
    ]
  },
  {
    "id": "b02",
    "when": "31.10.2022",
    "date": "2022-10-31",
    "country": "MD",
    "place": "Naslavcea",
    "p": [
      27.58,
      48.47
    ],
    "kind": "missile",
    "origin": "ru",
    "result": "crash",
    "text": "Rakett kukkus Naslavcea küla põhjaserva ja purustas majade aknaid, kuid viga ei saanud keegi. Siseministeeriumi esimese teate järgi oli selle alla tulistanud Ukraina õhutõrje. Pärast sõjaväelaste ärakuulamist ütles parlamendikomisjoni juht, et see oli Venemaal valmistatud tiibrakett Kalibr, kuid allakukkumise põhjust ei õnnestunud kindlaks teha. Moldova saatis välja ühe Venemaa saatkonna töötaja.",
    "src": [
      "agerNasl",
      "nmNasl"
    ]
  },
  {
    "id": "b03",
    "when": "29.12.2023",
    "date": "2023-12-29",
    "country": "PL",
    "place": "Hrubieszówi lähedal",
    "p": [
      23.89,
      50.81
    ],
    "kind": "missile",
    "origin": "ru",
    "result": "pass",
    "text": "Poola kindralstaabi ülema sõnul viitas kõik sellele, et Venemaa rakett lendas Poola õhuruumi. Poola relvajõudude andmetel lendas see umbes 40 km sügavusele ja lahkus vähem kui kolme minuti pärast. Viga ei saanud keegi.",
    "src": [
      "pbs1229"
    ]
  },
  {
    "id": "b04",
    "when": "24.03.2024",
    "date": "2024-03-24",
    "country": "PL",
    "place": "Oserdów",
    "p": [
      23.95,
      50.55
    ],
    "kind": "missile",
    "origin": "ru",
    "result": "pass",
    "text": "Poola relvajõudude teatel oli Venemaa tiibrakett suure Ukraina-vastase rünnaku ajal 39 sekundit Poola õhuruumis.",
    "src": [
      "pbs0324"
    ]
  },
  {
    "id": "b05",
    "when": "30.07.2026",
    "date": "2026-07-30",
    "country": "PL",
    "place": "Tarnawa-Kolonia",
    "p": [
      22.85,
      50.85
    ],
    "kind": "missile",
    "origin": "ru",
    "result": "crash",
    "text": "Venemaa tiibrakett H-101 kukkus Lublini vojevoodkonnas Tarnawa-Kolonia külla. Ohvreid ei olnud. Poola kutsus välja Venemaa suursaadiku. Elanikke hoiatati ainult sireenidega.",
    "src": [
      "aj0731",
      "kprm0730"
    ]
  },
  {
    "id": "b06",
    "when": "20.11.2026",
    "date": "2026-11-20",
    "country": "PL",
    "place": "Kagu-Poola",
    "p": [
      22.5,
      50.3
    ],
    "kind": "missile",
    "origin": "ru",
    "result": "crash",
    "text": "Poola kaitseministri sõnul rikkusid Poola õhuruumi kolm Venemaa objekti. Ta nimetas seda Moskva provokatsiooniks. Lublini prokuratuuri teatel olid kõik kolm eelandmete järgi Venemaa tiibraketid H-101, mis olid hiljuti valmistatud Dubna tehases ja tabasid Poola territooriumi Nowy Lipowieci, Rudniku ja Mołodyczi lähedal. Venemaa suursaadik Mihno ütles, et Venemaa lükkab süüdistused kategooriliselt tagasi.",
    "src": [
      "star1120",
      "nfp2311",
      "nfp2511"
    ]
  },
  {
    "id": "b07",
    "when": "19.07.2026",
    "date": "2026-07-19",
    "country": "RO",
    "place": "Must meri, Rumeenia ranniku lähedal",
    "p": [
      29.1,
      44.25
    ],
    "kind": "ship",
    "origin": "unk",
    "result": "hit",
    "text": "Ukrainasse teel olnud gaasitanker Gas Lisbon süttis umbes 20 meremiili kaugusel Rumeenia rannikust. Rumeenia ametivõimude teatel suri üks meremees saadud vigastustesse. The Maritime Executive’i andmetel tabasid laeva tõenäoliselt Venemaa droonid.",
    "src": [
      "mexGas"
    ]
  },
  {
    "id": "b08",
    "when": "15.10.2026",
    "date": "2026-10-15",
    "country": "RO",
    "place": "Sulina lähedal",
    "p": [
      29.85,
      45
    ],
    "kind": "ship",
    "origin": "unk",
    "result": "hit",
    "text": "Kaks keemiatankerit süttisid Sulina lähedal, Rumeenia territoriaalvetes ja veidi nendest väljaspool. Rumeenia presidendi sõnul tabasid neid kaks drooni. Tankeri Wine Trader seitse meremeest jäi kadunuks.",
    "src": [
      "aj1015"
    ]
  },
  {
    "id": "b09",
    "when": "23.10.2026",
    "date": "2026-10-23",
    "country": "RO",
    "place": "Constanța lähedal",
    "p": [
      28.95,
      44.12
    ],
    "kind": "ship",
    "origin": "ru",
    "result": "sunk",
    "text": "Kaubalaev Khoryv uppus pärast droonirünnakut 13 meremiili kaugusel Constanțast, veidi väljaspool Rumeenia territoriaalvett. Üks meremees hukkus ja kolm jäi kadunuks. Rumeenia ja Euroopa ametnikud süüdistasid rünnakus Venemaad. Rumeenia president nimetas seda uueks näiteks Venemaa Ukraina-vastase agressiooni traagilistest tagajärgedest.",
    "src": [
      "aj1023"
    ]
  },
  {
    "id": "b10",
    "when": "14.11.2026",
    "date": "2026-11-14",
    "country": "RO",
    "place": "Sulina kanali lähedal",
    "p": [
      29.73,
      45.1
    ],
    "kind": "ship",
    "origin": "unk",
    "result": "hit",
    "text": "Rumeenia kaitseministri teatel tabasid droonid kolme laeva. Kaks neist olid Rumeenia territoriaalvetes Sulina kanalist 4 ja 5 meremiili kagu pool. Ohvreid ei olnud. Ametnike sõnul oli see Venemaa sõja otsene tagajärg. Droonide päritolu nad ei nimetanud.",
    "src": [
      "gcap1114"
    ]
  },
  {
    "id": "b11",
    "when": "06.10.2026",
    "date": "2026-10-06",
    "country": "BG",
    "place": "Must meri, Bulgaaria majandusvöönd",
    "p": [
      29.48,
      42.87
    ],
    "kind": "ship",
    "origin": "unk",
    "result": "sunk",
    "text": "Mere- ja õhudroonid ründasid öösel kaht kaubalaeva umbes 70 meremiili kaugusel Bulgaaria rannikust. Üks neist, Alfa Watan, uppus ja meeskonnast ei leitud kedagi. Rahvusringhäälingu BNT andmetel oli laeval 12 meremeest, Süüria ametniku sõnul 10. Ukraina president süüdistas rünnakus Venemaad, kuid Bulgaaria ei olnud oma välisministri sõnul seda kinnitanud.",
    "src": [
      "bgGov0610",
      "bntAlfa",
      "bntSyria",
      "bntPetrova"
    ]
  },
  {
    "id": "b12",
    "when": "13.10.2026",
    "date": "2026-10-13",
    "country": "BG",
    "place": "Must meri, Krapetsist ida pool",
    "p": [
      28.96,
      43.63
    ],
    "kind": "ship",
    "origin": "unk",
    "result": "sunk",
    "text": "Kaubalaev HS Dignity uppus pärast droonirünnakut Krapetsi külast 17 meremiili ida pool, väljaspool Bulgaaria territoriaalmerd. Viis meeskonnaliiget päästeti ja 11 jäi kadunuks. Kaitseministri sõnul olid droonid eeldatavasti Vene omad, kuid peaminister ütles, et kindlaid tõendeid selle kohta ei ole. Samal ööl tabasid droonid ka laeva Chelsea 3. Selle rünnaku uurijad ei teadnud detsembris veel, kelle droonid need olid.",
    "src": [
      "bgGov1310",
      "aj1013",
      "bntStoyanov",
      "bgGov1510",
      "bntChelsea"
    ]
  },
  {
    "id": "b13",
    "when": "02.10.2025",
    "date": "2025-10-02",
    "country": "DE",
    "place": "Müncheni lennujaam",
    "p": [
      11.79,
      48.35
    ],
    "origin": "unk",
    "result": "seen",
    "text": "Lennujaama juures ja territooriumil nähti droone. Lennuliiklus peatati, 17 lendu jäeti ära ja 15 suunati ümber. Politsei ja lennujaama teatel ei olnud toimepanijat tuvastatud.",
    "src": [
      "munichAp"
    ]
  },
  {
    "id": "b15",
    "when": "01.12.2025",
    "date": "2025-12-01",
    "country": "IE",
    "place": "Dublini lähedal merel",
    "p": [
      -6.05,
      53.38
    ],
    "origin": "unk",
    "result": "seen",
    "text": "Iirimaa peaministri Micheál Martini sõnul nähti pärast president Zelenskõi lennuki maandumist tundmatuid droone mereväelaeva juures, mis patrullis Dublini ranniku lähedal. The Journal kirjutas julgeolekuallikatele viidates, et droonid olid suured ja sõjaväelist tüüpi. Peaministri sõnul ei ohustanud droonid presidendi lennukit, sest see oli juba mõni aeg varem maandunud. Asjaolud viitasid tema sõnul Venemaa inspireeritud hübriidkampaaniale. Venemaa saatkonna sõnul on oletused Venemaa osalusest alusetud. 2026. aasta märtsis ütles Iirimaa justiitsminister, et ta ei tea kindlalt, kes droonide taga oli.",
    "src": [
      "journalIE",
      "it1210",
      "rnzIE",
      "it0330"
    ]
  },
  {
    "id": "b14",
    "when": "04.08.2026",
    "date": "2026-08-04",
    "country": "DE",
    "place": "Leipzigi-Halle lennujaam",
    "p": [
      12.24,
      51.43
    ],
    "origin": "ru",
    "result": "found",
    "text": "Lennujaama töötaja leidis turvaalal lõunapoolse lennuraja lähedalt drooni, millel oli lõhkeseadeldis; see tehti kahjutuks. 1. septembril süüdistas Saksa valitsus Venemaad lennujaama ründamise katses ja teatas Venemaa konsulaadi sulgemisest.",
    "src": [
      "zdfLeipzig",
      "pbsLeipzig"
    ]
  },
  {
    "id": "b16",
    "when": "18.12.2026",
    "date": "2026-12-18",
    "country": "RO",
    "place": "Sulina lähedal",
    "p": [
      29.72,
      45.12
    ],
    "kind": "ship",
    "origin": "ru",
    "result": "hit",
    "text": "Rumeenia hädaolukordade osakonna juhi Raed Arafati teatel tabasid droonid Sulina lähedal kolme laeva: Rumeenia vetes ankrus olnud laev Oris Sofi süttis ja selle kapten jäi kadunuks ning üks droon plahvatas päästelaeva kõrval. President Nicușor Dani sõnul olid need kahtlemata Krimmist saadetud Vene droonid ja seda tõendab nende lennutee. Venemaa seisukohta ei leitud.",
    "src": [
      "agerpres1812",
      "euronews1912"
    ]
  },
  {
    "id": "a38",
    "when": "29.11.2026",
    "date": "2026-11-29",
    "country": "TR",
    "place": "Çayeli, Rize",
    "p": [
      40.74,
      41.09
    ],
    "origin": "ua",
    "result": "crash",
    "text": "Droon plahvatas teeistanduses ja purustas aknaid. Viga ei saanud keegi. Rize kuberneri büroo teatel oli see Fire Pointi toodetud Ukraina ründedroon FP-1. Ukraina seisukohta ei leitud.",
    "src": [
      "sabah2911",
      "defpost0212"
    ]
  },
  {
    "id": "a39",
    "when": "09.12.2026",
    "date": "2026-12-09",
    "country": "MD",
    "place": "Târnova, Edineți rajoon",
    "p": [
      27.17,
      48.21
    ],
    "origin": "ru",
    "result": "crash",
    "text": "Moldova kaitseministeeriumi teatel plahvatas droon Târnova küla lähedal maapinnal ajal, mil Venemaa ründas Ukrainat. Drooni päritolu ministeerium ei nimetanud. Ukraina väljaande Jevropeiska Pravda vahendusel teatas politsei, et droon oli tõenäoliselt seni tundmatu Geran-tüüpi drooni modifikatsioon.",
    "src": [
      "mdMod1112",
      "epMD0912"
    ]
  },
  {
    "id": "a40",
    "when": "19.12.2026",
    "date": "2026-12-19",
    "country": "RO",
    "place": "Must meri, Rumeenia õhuruum",
    "p": [
      29.9,
      45.2
    ],
    "origin": "unk",
    "result": "shot",
    "text": "Rumeenia hävitajad F-16 tulistasid Musta mere kohal alla Rumeenia õhuruumi sisenenud drooni. Kaitseministeerium drooni päritolu ega tüüpi ei nimetanud. Ministeeriumi andmetel oli see 2026. aastal seitsmes Rumeenia kohal alla tulistatud droon.",
    "src": [
      "observator1912",
      "newsweekRo1912"
    ]
  },
  {
    "id": "a41",
    "when": "23.11.2026",
    "date": "2026-11-23",
    "country": "PL",
    "place": "Dorohuski lähedal",
    "p": [
      23.8,
      51.17
    ],
    "origin": "ru",
    "result": "pass",
    "text": "Poola relvajõudude teatel rikkus droon lühikest aega Poola õhuruumi. Selle allatulistamiseks anti luba, kuid pärast seda, kui droon pööras ida poole, otsustati võimalikku ohtu tsiviilisikutele arvestades tuld mitte avada. Kaitseministri asetäitja Stanisław Wziąteki sõnul oli see Vene seiredroon. Teine asetäitja Paweł Zalewski ütles, et juhtunut on raske juhuseks pidada ja see oli arvatavasti tahtlik.",
    "src": [
      "cp24PL2411"
    ]
  },
  {
    "id": "a44",
    "when": "26.12.2026",
    "date": "2026-12-26",
    "country": "PL",
    "place": "Miętkie-Kolonia, Hrubieszówi lähedal",
    "p": [
      23.92,
      50.69
    ],
    "origin": "ru",
    "result": "crash",
    "text": "Poola relvajõudude teatel sisenes Vene droon kell 19.24 Poola õhuruumi ja kukkus alla. Esialgsetel andmetel sattus droon Poola õhuruumi kõige tõenäolisemalt Ukraina elektroonilise sõjapidamise mõjul. Kaitseminister Władysław Kosiniak-Kamyszi sõnul oli droon Poola õhuruumis umbes kaks ja pool minutit ning kukkus hoonetest kaugele.",
    "src": [
      "polsat2612",
      "rpPL2612"
    ]
  },
  {
    "id": "a42",
    "when": "27.11.2026",
    "date": "2026-11-27",
    "country": "LV",
    "place": "Ludza",
    "p": [
      27.72,
      56.55
    ],
    "origin": "unk",
    "result": "pass",
    "text": "Läti relvajõudude teatel liikus droon otse riigipiiri ääres ja oli lühikest aega Läti kohal. Ludza piirkonnas kehtis kell 2.30–2.55 oranž õhuohu hoiatus. Kaasati NATO Balti õhuturbe hävitajad ja relvajõud kasutasid püüdurdrooni, mis naasis pärast lendu stardipaika. 30. novembril teatasid relvajõud, et põgusa vaatluse järgi oli droon tõenäoliselt Ukraina päritolu, kuid kindlalt ei saa seda kinnitada.",
    "src": [
      "milLV2711",
      "nraLudza3011",
      "lsmLudza3011"
    ]
  },
  {
    "id": "a43",
    "when": "27.11.2026",
    "date": "2026-11-27",
    "country": "DE",
    "place": "Kölni-Bonni lennujaam",
    "p": [
      7.14,
      50.87
    ],
    "origin": "unk",
    "result": "seen",
    "text": "Uudisteagentuuri dpa ja lennujaama andmetel nähti veidi enne kella 22 lennujaama kohal drooni ning kõik stardid ja maandumised peatati. Lennujaama hilisema teate järgi oli tegu droonikahtlusega. Lennuliiklus taastus umbes kell 0.30, kui lennujuhtimisteenistus DFS ohu lõppenuks kuulutas. Väljaande aeroTELEGRAPH analüüsi järgi suunati 32 saabuvat lendu ümber. Drooni päritolu ei ole teada.",
    "src": [
      "aerotelCGN2811"
    ]
  },
  {
    "id": "c01",
    "when": "27.03.2026",
    "date": "2026-03-27",
    "country": "EE",
    "place": "Peipsi järv",
    "p": [
      27.28,
      58.87
    ],
    "origin": "ua",
    "result": "pass",
    "text": "Droonid rikkusid õhupiiri lühikest aega Peipsi järve piirkonnas. Samal päeval rünnati Ust-Luga sadamat.",
    "src": [
      "err1202",
      "upUL"
    ]
  },
  {
    "id": "c02",
    "when": "18.07.2026",
    "date": "2026-07-18",
    "country": "EE",
    "place": "Narva laht",
    "p": [
      27.85,
      59.5
    ],
    "origin": "ua",
    "result": "pass",
    "text": "Droonid rikkusid õhupiiri lühikest aega Narva lahe piirkonnas.",
    "src": [
      "err1202"
    ]
  },
  {
    "id": "c03",
    "when": "13.03.2022",
    "date": "2022-03-13",
    "country": "RO",
    "place": "Dumitra, Bistrița-Năsăudi maakond",
    "p": [
      24.47,
      47.22
    ],
    "origin": "unk",
    "result": "crash",
    "text": "Rumeenias alla kukkunud droon tuli kaitseminister Vasile Dîncu sõnul Ukraina territooriumilt. Ta ütles, et see oli Nõukogude päritolu luuredroon ja lõhkeainet selles ei olnud. Tüüpi ta ei nimetanud. Ukraina õhuvägi teatas, et tal on andmeid Rumeenias alla kukkunud Vene drooni Orlan-10 kohta. Ka Rumeenia väljaanne HotNews tundis fotodel ära Orlan-10.",
    "src": [
      "g4Dincu",
      "kmuOrlan",
      "hotnewsOrlan",
      "hotnewsOrlan2"
    ]
  },
  {
    "id": "c04",
    "when": "06.2022",
    "date": "2022-06-22",
    "country": "TR",
    "place": "Kürtün, Gümüşhane",
    "p": [
      39.09,
      40.7
    ],
    "origin": "ru",
    "result": "found",
    "text": "Seenelised leidsid mägedest kahjustatud drooni. Ajalehe Türkiye Gazetesi andmetel tegid julgeolekujõud kindlaks, et see on Venemaal valmistatud relvastamata luuredroon Orlan-10. Millal droon alla kukkus, ei ole teada.",
    "src": [
      "tgOrlan"
    ]
  },
  {
    "id": "c05",
    "when": "25.02.2026",
    "date": "2026-02-25",
    "country": "SE",
    "place": "Öresundi väin Malmö lähedal",
    "p": [
      12.88,
      55.63
    ],
    "origin": "ru",
    "result": "seen",
    "text": "Rootsi relvajõudude teatel tõusis Vene droon õhku Vene luurelaevalt, mis oli Rootsi vetes. Samal ajal oli Malmö sadamas Prantsuse lennukikandja Charles de Gaulle. Rootsi mereväelaev segas drooni elektrooniliselt. Mis droonist edasi sai, relvajõud ei teadnud. Kaitseminister Pål Jonson nimetas juhtunut Rootsi õhuruumi rikkumiseks.",
    "src": [
      "svtOresund",
      "tv4Oresund"
    ]
  },
  {
    "id": "d01",
    "when": "21.11.2026",
    "date": "2026-11-21",
    "country": "EE",
    "place": "Soome laht, Eesti majandusvöönd",
    "p": [
      26.36,
      60
    ],
    "kind": "ship",
    "origin": "ua",
    "result": "hit",
    "text": "Vene kaubalaev Sparta II sai droonirünnakus kahjustada ja süttis. Venemaa ametnike sõnul ründas laeva kaks drooni. Kui laeval toimusid plahvatused, oli see Vaindloo saarest 11 meremiili põhja pool. Seejärel triivis laev Soome vetesse. Ukraina president kinnitas 24. novembril, et rünnaku korraldas Ukraina.",
    "src": [
      "errSparta",
      "kiSparta"
    ]
  },
  {
    "id": "d02",
    "when": "31.03.2026",
    "date": "2026-03-31",
    "country": "FI",
    "place": "Parikkala",
    "p": [
      29.5,
      61.55
    ],
    "origin": "ua",
    "result": "crash",
    "text": "Ukraina droon kukkus alla. Soome keskkriminaalpolitsei ja piirivalve uurimise järgi ei olnud drooni sihtkoht Soomes. Droon kaldus kursilt kõrvale ja sellele aitasid kaasa satelliitnavigatsiooni segamine ja ilm.",
    "src": [
      "mtvKRP"
    ]
  },
  {
    "id": "d03",
    "when": "11.04.2026",
    "date": "2026-04-11",
    "country": "FI",
    "place": "Iitti",
    "p": [
      26.34,
      60.89
    ],
    "origin": "ua",
    "result": "crash",
    "text": "Ukraina droon kukkus alla. See oli viimane neljast Ukraina droonist, mis 2026. aasta kevadel Soomes alla kukkusid. Soome keskkriminaalpolitsei ja piirivalve uurimise järgi ei olnud droonide sihtkoht Soomes. Droonid kaldusid kursilt kõrvale ja sellele aitasid kaasa satelliitnavigatsiooni segamine ja ilm.",
    "src": [
      "mtvKRP"
    ]
  },
  {
    "id": "d04",
    "when": "03.05.2026",
    "date": "2026-05-03",
    "country": "FI",
    "place": "Virolahti",
    "p": [
      27.7,
      60.56
    ],
    "origin": "unk",
    "result": "pass",
    "what": "lendasid läbi",
    "text": "Soome õhuvägi märkas varahommikul Virolahti kohal piiri lähedal droone. Soome kaitseväe teatel lendasid need mõnda aega piiriga rööbiti ja lahkusid Soome õhuruumist ida suunas. Alla neid ei tulistatud, sest kaitseväe sõnul olid droonid Venemaa piirile liiga lähedal.",
    "src": [
      "yleFDF0405"
    ]
  },
  {
    "id": "d05",
    "when": "11.11.2026",
    "date": "2026-11-11",
    "country": "FI",
    "place": "Soome lahe idaosa",
    "p": [
      27.45,
      60.2
    ],
    "origin": "unk",
    "result": "pass",
    "what": "võimalik õhuruumi rikkumine",
    "text": "Soome kaitseministeerium kahtlustas, et droon oli öösel veidi pärast kella kaht umbes viis minutit Soome õhuruumis. Kust droon pärines, ministeerium ei öelnud.",
    "src": [
      "yle1111"
    ]
  },
  {
    "id": "c06",
    "when": "23.12.2026",
    "date": "2026-12-23",
    "country": "FI",
    "place": "Havukkamäki, Pyhäjärvi",
    "p": [
      25.94,
      63.49
    ],
    "kind": "missile",
    "origin": "ru",
    "result": "shot",
    "label": "väga tõenäoliselt Vene rakett",
    "text": "Soome hävitaja F/A-18 Hornet tulistas alla lennuvahendi, mis oli tulnud Venemaa suunast üle idapiiri. Soome valitsus teatas 25. detsembril, et ametivõimude uurimise järgi oli see väga tõenäoliselt Venemaa tiibrakett H-101 (inglise keeles Kh-101). Valitsuse sõnul ei ole seni alust arvata, et see suunati Soome tahtlikult, kuid president Alexander Stubbi sõnul ei saa milleski kindel olla.",
    "src": [
      "fiTpUtva2512",
      "errStubb2512",
      "lapinKansa2512",
      "yleHornet",
      "fiIlmav",
      "sttHornet"
    ]
  }
];

export const COUNTRY_NAME = {
  "EE": "Eesti",
  "LV": "Läti",
  "LT": "Leedu",
  "FI": "Soome",
  "PL": "Poola",
  "RO": "Rumeenia",
  "MD": "Moldova",
  "BG": "Bulgaaria",
  "TR": "Türgi",
  "HR": "Horvaatia",
  "DK": "Taani",
  "BE": "Belgia",
  "NL": "Holland",
  "DE": "Saksamaa",
  "IE": "Iirimaa",
  "SE": "Rootsi"
};
