// Drone types by task. The author's text and drawings, copied from reference/page.html by tools/extract-content.cjs.
// The drawings are general symbols, not drawings of particular models.

export const TYPES_INTRO = "<p>Droonideks nimetatakse väga erinevaid mehitamata masinaid, mis liiguvad õhus, merel või maismaal. Eestisse on sattunud kaugmaa ründedroonid ja neid saatvad peibutusdroonid. Teised lendavad droonid aitavad mõista, mida õhutõrje peab eristama ja millega droone tõrjutakse. Lisatud on ka mere- ja maismaadroonid ning võrdluseks õhupall.</p>";

export const TYPES = [
  {
    "svg": "<svg class=\"x\" viewBox=\"0 0 200 96\" role=\"img\" aria-label=\"Pika sirge tiivaga propellerdrooni pealtvaade.\"><g class=\"f-plate o-ink\" stroke-linejoin=\"round\"><path d=\"M100 6h12v84h-12z\"/><path d=\"M46 31v34h8v-34z\"/><path d=\"M54 36h46M54 60h46\" fill=\"none\"/><path d=\"M92 43h52q16 5 0 10h-52z\"/><path d=\"M88 38v20\" fill=\"none\" stroke-width=\"2\"/></g></svg>",
    "task": "Tabab kaugeid paikseid sihtmärke",
    "name": "Kaugmaa ründedroon",
    "text": "Lendab ette antud teekonda sadamate, naftatehaste, lennuväljade ja elektrijaamadeni ning hävib tabamusel. Lennukaugus on mudeliti umbes 900 kuni 3400 km ja lõhkepea kaalub 15 kuni 90 kg. Aeglasemad lendavad umbes 140, kiiremad üle 185 km/h.",
    "examples": "Ukraina An-196 Ljutõi ja FP-1, Venemaa Geran-1 ehk Shahed-131 ja Geran-2 ehk Shahed-136. Üks Soomes alla kukkunud droonidest osutus An-196-ks ja Leedus alla kukkunud droon FP-1-ks."
  },
  {
    "svg": "<svg class=\"x\" viewBox=\"0 0 200 96\" role=\"img\" aria-label=\"Noolekujulise reaktiivdrooni pealtvaade.\"><g class=\"f-plate o-ink\" stroke-linejoin=\"round\"><path d=\"M100 43L74 14h14l34 29z\"/><path d=\"M100 53L74 82h14l34 -29z\"/><path d=\"M42 43L32 29h9l15 14z\"/><path d=\"M42 53L32 67h9l15 -14z\"/><path d=\"M30 43h112q20 0 30 5q-10 5 -30 5h-112z\"/></g></svg>",
    "task": "Sama ülesanne, mitu korda kiiremini",
    "name": "Reaktiivmootoriga ründedroon",
    "text": "Lendab kiirusega kuni umbes 600 km/h. Propellerdroonide tõrjeks mõeldud püüdurdroon ei jõua sellele järele. Kaitseminister Martin Heremi sõnul on õhutõrje reaktiivdroonide vastu vähem tõhus.",
    "examples": "Venemaa Geran-3 ja Geran-5. 2026. aasta sügisel lendasid sellised droonid ingliskeelses Vikipeedias loetletud juhtumite järgi Rumeenia ja Moldova kohal."
  },
  {
    "svg": "<svg class=\"x\" viewBox=\"0 0 200 96\" role=\"img\" aria-label=\"Kolmnurkse tiivaga peibutusdrooni pealtvaade, joonistatud katkendjoonega.\"><g class=\"f-plate o-ink\" stroke-linejoin=\"round\" stroke-dasharray=\"5 4\"><path d=\"M160 48L46 10v76z\"/><path d=\"M40 6h14v8h-14zM40 82h14v8h-14z\"/></g><path class=\"o-ink f-none\" d=\"M160 48h14M64 48h96\" stroke-dasharray=\"2 4\"/></svg>",
    "task": "Koormab õhutõrjet",
    "name": "Peibutusdroon",
    "text": "Odav vahtplastist või vineerist droon, mis paistab radaril ründedroonina. Selle ülesanne on tõmmata endale tuld ja kulutada kaitsja laskemoona. Võib kanda väikest lõhkelaengut või luureseadmeid.",
    "examples": "Venemaa Gerbera, hind umbes 10 000 dollarit. Ukraina Maya. Rõugest leitud droon oli kaitsepolitsei sõnul Ukraina peibutusdroon."
  },
  {
    "svg": "<svg class=\"x\" viewBox=\"0 0 200 96\" role=\"img\" aria-label=\"Sirge tiivaga luuredrooni pealtvaade, kere all kaamera.\"><g class=\"f-plate o-ink\" stroke-linejoin=\"round\"><path d=\"M106 8h12v80h-12z\"/><path d=\"M40 28h8v40h-8z\"/><path d=\"M40 44h112q14 4 0 8h-112z\"/><path d=\"M166 38v20\" fill=\"none\" stroke-width=\"2\"/></g><circle cx=\"134\" cy=\"48\" r=\"4.5\" fill=\"var(--ink)\"/></svg>",
    "task": "Vaatleb ja juhib tuld",
    "name": "Luuredroon",
    "text": "Lendab tundide kaupa rinde kohal või selle taga, otsib sihtmärke, juhib suurtükituld ja hindab tabamusi. Osa neist otsib õhutõrje radareid.",
    "examples": "Venemaa Orlan-10, mida on leitud Türgist ja fotode järgi otsustades ka Rumeeniast."
  },
  {
    "svg": "<svg class=\"x\" viewBox=\"0 0 200 96\" role=\"img\" aria-label=\"Nelja rootoriga väikese drooni pealtvaade.\"><g class=\"f-plate o-ink\" stroke-linejoin=\"round\"><path d=\"M72 20l56 56M128 20l-56 56\" fill=\"none\" stroke-width=\"3\"/><circle cx=\"72\" cy=\"20\" r=\"14\"/><circle cx=\"128\" cy=\"20\" r=\"14\"/><circle cx=\"72\" cy=\"76\" r=\"14\"/><circle cx=\"128\" cy=\"76\" r=\"14\"/><rect x=\"88\" y=\"40\" width=\"24\" height=\"16\" rx=\"3\"/></g></svg>",
    "task": "Tabab rindel liikuvaid sihtmärke",
    "name": "FPV-ründedroon",
    "text": "Väike multikopter, mida piloot juhib kaamerapildi järgi. Lendab mõne kuni paarikümne kilomeetri kaugusele ja kannab mõne kilo lõhkeainet. Odav ja massiline.",
    "examples": "Eesti kaitseväele on Kaitseministeeriumi andmetel tarnitud suures koguses FPV-droone."
  },
  {
    "svg": "<svg class=\"x\" viewBox=\"0 0 200 96\" role=\"img\" aria-label=\"Kuulikujulise kerega püüdurdrooni külgvaade, nelja väikese rootoriga.\"><g class=\"tint1 o-ink\" stroke-linejoin=\"round\"><path d=\"M72 48v-24M72 48v24M104 48v-24M104 48v24\" fill=\"none\" stroke-width=\"2.4\"/><ellipse cx=\"72\" cy=\"22\" rx=\"14\" ry=\"4.5\"/><ellipse cx=\"72\" cy=\"74\" rx=\"14\" ry=\"4.5\"/><ellipse cx=\"104\" cy=\"22\" rx=\"14\" ry=\"4.5\"/><ellipse cx=\"104\" cy=\"74\" rx=\"14\" ry=\"4.5\"/><path d=\"M52 40h76q22 0 30 8q-8 8 -30 8h-76z\"/></g></svg>",
    "task": "Tõrjub teisi droone",
    "name": "Püüdurdroon",
    "text": "Kiire väike droon, mis jõuab õhus teisele droonile järele ja rammib seda või lõhkeb selle kõrval. Maksab tuhandeid dollareid, õhutõrjerakett sadu tuhandeid.",
    "examples": "Ukraina Sting: tootja nimetab suurimaks kiiruseks ühel veebilehel 280, teisel 340 km/h; hind on umbes 2000 kuni 2500 dollarit. Eesti ettevõtte Alatyr Group toode P4P on mõeldud kuni 500 km/h lendavate sihtmärkide jaoks. Kaitseminister Martin Heremi sõnul on püüdurdroonid Eestis olemas."
  },
  {
    "svg": "<svg class=\"x\" viewBox=\"0 0 200 96\" role=\"img\" aria-label=\"Õhupall küljelt vaadatuna: palli all ripub nööri otsas peegeldi, tuul puhub vasakult paremale.\"><g class=\"f-plate o-ink\" stroke-linejoin=\"round\"><path d=\"M108 66q-26 -14 -26 -36a26 24 0 0 1 52 0q0 22 -26 36z\"/><path d=\"M108 80l8 7l-8 7l-8 -7z\"/></g><path class=\"o-ink f-none\" d=\"M108 66v14M100 87h16M108 80v14\"/><path class=\"o-ink f-none\" d=\"M22 24h36M52 19l6 5l-6 5M14 44h44M52 39l6 5l-6 5\"/></svg>",
    "task": "Ei ole droon",
    "name": "Õhupall",
    "text": "Õhupallil ei ole mootorit: see liigub sinna, kuhu tuul viib. Radaril võib see ometi paista droonina, küljes rippuva peegeldiga aga isegi lennukina. Sõjas on õhupalle kasutanud nii Ukraina kui ka Venemaa.",
    "examples": "Ukraina õhupallid, mis on Euromaidan Pressi andmetel kandnud ründedroone ja vahendanud raadiosidet. Venemaa sideõhupall Barraž-1, mille esimesest katselennust teatas arendaja 2026. aasta veebruaris.",
    "title": "Õhupallid sõjas ja Eesti kohal",
    "html": "<p>2023. aasta veebruaris lendasid Kiievi oblasti kohal peegelditega õhupallid. Ukraina õhuväe pressiesindaja Juri Ihnati sõnul tahtis Venemaa nendega õhutõrjet kurnata. Venemaa poole lennanud õhupalli allatulistamisest teatas sealne kaitseministeerium esimest korda 2024. aasta aprillis. Ukraina erukoloneli Viktor Kevljuki sõnul kasutavad Ukraina väed õhupalle aktiivselt, muu hulgas kesk- ja kaugmaarünnakuteks. Ametlikku kinnitust sellele ülevaate koostamisel ei leitud.</p>\n<p>Tuul soosib enamasti Ukrainat: ülevaate enda arvutuse järgi puhus see aastatel 2022–2025 Kiievi kohal kõrgemates õhukihtides umbes kolmveerandi ajast pigem ida kui lääne poole. Ülevaate järeldus on, et Ukrainast või Valgevenest jõuab õhupall Eestisse ainult lõunakaare tuulega ja võib siia sattuda ka kogemata. Nii on siia jõudnud ka mõni salasigarettidega õhupall. Droonil on seevastu siht ja teelt eksib see Eesti kaitseväe hinnangul peamiselt Venemaa elektroonilise sõjapidamise tõttu.</p>",
    "src": [
      "suspPall23",
      "tgModPall",
      "errPallUkr",
      "twzBarraz",
      "openMeteoTuul",
      "errPallPeipsi",
      "bnsPall1306",
      "kv0412"
    ]
  }
];

export const TYPES_NOTE = "Siluetid on üldistatud tingmärgid, mitte konkreetsete mudelite joonised. Arvud on tootjate ja avalike allikate teatatud ligikaudsed väärtused.";

export const TYPES_SRC = [
  "liutyi",
  "liutyi2",
  "fp1",
  "csis",
  "gerbera",
  "gerbera2",
  "geran5",
  "sting",
  "sting2",
  "p4p",
  "kmin",
  "wList",
  "whSting",
  "whHome",
  "fpSite",
  "hurGeran1",
  "milHUR",
  "dikenOrlan",
  "tgOrlan",
  "hotnewsOrlan2",
  "err1202",
  "herem"
];

/** Top views at one scale: 1 m = 44 px of the drawing. */
export const SIZES_SVG = "<svg class=\"x\" viewBox=\"0 0 1000 286\" role=\"img\" aria-label=\"Samas mõõtkavas pealtvaated: An-196 Ljutõi tiivaulatusega 6,7 meetrit, Geran-2 tiivaulatusega 2,5 meetrit, Gerbera tiivaulatusega 2,5 meetrit, 1,8 meetri pikkune inimene ja umbes 0,3 meetri laiune FPV-droon.\"><g class=\"c3\"><g class=\"f-paper\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linejoin=\"round\"><path d=\"M40 104h295v16h-295z\"/><path d=\"M120 204h135v12h-135z\"/><path d=\"M140 120v84M235 120v84\" fill=\"none\"/><path d=\"M176 30q11.5 -14 23 0v118h-23z\"/><path d=\"M168 152h39\" fill=\"none\" stroke-width=\"2.4\"/></g></g><g class=\"c2\"><g class=\"f-paper\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linejoin=\"round\"><path d=\"M455 40q10 16 12 60l43 92h-110l43 -92q2 -44 12 -60z\"/><path d=\"M398 180h10v18h-10zM502 180h10v18h-10z\"/><path d=\"M440 198h30\" fill=\"none\" stroke-width=\"2.4\"/><path d=\"M625 110q7 10 9 30l46 50h-110l46 -50q2 -20 9 -30z\" stroke-dasharray=\"5 4\"/></g></g><g class=\"ci\"><circle class=\"kc w18\" cx=\"770\" cy=\"143\" r=\"7.5\"/><path class=\"kc w18\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M770 150.5v32M770 158l-12 18M770 158l12 18M770 182.5l-9 31.5M770 182.5l9 31.5\"/></g><g class=\"c3\"><path class=\"kc w18\" d=\"M856 200l12 12M868 200l-12 12\"/><circle class=\"fc\" cx=\"856\" cy=\"200\" r=\"2.6\"/><circle class=\"fc\" cx=\"868\" cy=\"200\" r=\"2.6\"/><circle class=\"fc\" cx=\"856\" cy=\"212\" r=\"2.6\"/><circle class=\"fc\" cx=\"868\" cy=\"212\" r=\"2.6\"/></g><text class=\"lg\" x=\"187\" y=\"244\" text-anchor=\"middle\">An-196 Ljutõi</text><text class=\"sm mu\" x=\"187\" y=\"260\" text-anchor=\"middle\">tiivaulatus 6,7 m, pikkus 4,4 m</text><text class=\"lg\" x=\"455\" y=\"244\" text-anchor=\"middle\">Geran-2</text><text class=\"sm mu\" x=\"455\" y=\"260\" text-anchor=\"middle\">2,5 m ja 3,5 m</text><text class=\"lg\" x=\"625\" y=\"244\" text-anchor=\"middle\">Gerbera</text><text class=\"sm mu\" x=\"625\" y=\"260\" text-anchor=\"middle\">2,5 m ja 2 m</text><text class=\"lg\" x=\"770\" y=\"244\" text-anchor=\"middle\">inimene</text><text class=\"sm mu\" x=\"770\" y=\"260\" text-anchor=\"middle\">1,8 m</text><text class=\"lg\" x=\"862\" y=\"244\" text-anchor=\"middle\">FPV-droon</text><text class=\"sm mu\" x=\"862\" y=\"260\" text-anchor=\"middle\">u 0,3 m</text><path class=\"ci kc w12\" d=\"M40 276h44M40 271v10M84 271v10\"/><text class=\"sm\" x=\"92\" y=\"280\">1 m</text></svg>";

export const SIZES_NOTE = "Ukraina kaugmaa ründedroon An-196 on tiivaulatuselt pikem kui sõiduauto. Vene Geran-2 ja selle peibutis Gerbera on tiivaulatuselt ligi kolm korda väiksemad. Geran-2 ja Gerbera on joonistatud sama piirjoonega, sest peibutis ongi tehtud ründedrooni sarnaseks.";

export const SIZES_SRC = [
  "liutyi",
  "csis",
  "gerbera"
];

export const TYPES_MORE = [
  {
    "title": "miks peibutised ja ründedroonid lendavad koos",
    "html": "<p>Õhutõrje ei tea ette, milline radarimärk kannab lõhkepead. Peibutis on tehtud nii, et see näeks radaril välja nagu ründedroon. Kui kaitsja tulistab kõiki märke, kulub tal laskemoon ja tähelepanu peibutistele. Kui ta valib, võib ta valida valesti.</p>\n<p>Vene Gerbera oli algul just selline odav peibutis. Ukraina sõjaväeluure teatel on sellest nüüdseks tehtud ka suurem relvastatud versioon Gerbera-2, mille lennukaugus on kuni 1200 km ja lõhkepea kuni 25 kg. Peibutist ja ründedrooni ei saa seega alati selgelt eristada. See ei käi ainult Vene droonide kohta: kaitsepolitsei sõnul oli Rõugest leitud droon Ukraina peibutusdroon, mille küljes oli viis kilogrammi lõhkeainet.</p>",
    "src": [
      "gerbera",
      "gerbera2",
      "tv3"
    ]
  },
  {
    "title": "hinnavahe ründaja ja kaitsja vahel",
    "html": "<p>Kaugmaa ründedroon maksab kümneid kuni paarsada tuhat dollarit: Ukraina FP-1 tootja sõnul 55 000 kuni 75 000 dollarit, Vene Geran-2 hinnangute järgi 20 000 kuni 80 000 dollarit ja Ukraina An-196 Ljutõi olenevalt sihtmärgist ja lennukaugusest 40 000 kuni 200 000 dollarit. Hävitajalt lastav õhk-õhk-rakett maksab suurusjärgus sadu tuhandeid dollareid. Püüdurdroon Sting maksab umbes 2000 kuni 2500 dollarit. Seepärast pidas kaitseminister Martin Herem püüdurdroone ja teisi odavamaid vahendeid õhutõrje täienduseks.</p>",
    "src": [
      "fp1",
      "csis",
      "sting2",
      "yleCost",
      "kp0608"
    ]
  }
];
