// Named incidents, copied from the source page (reference/page.html, the list EV) by tools/extract-content.cjs.
// Positions are accurate to a village or an area. kind: crash (fell on Estonian ground or water), nowarn (brief
// violation, no alert), shot (destroyed by a fighter), pass (entered from Latvia and left), query (the year needs
// checking). The notes are the page's own Estonian text; change them on the page, not here.

export const INCIDENTS = [
  {
    "id": "i250824",
    "date": "2025-08-24",
    "label": "24.08.2025",
    "name": "Aakre",
    "pins": [
      {
        "p": [
          26.21,
          58.11
        ],
        "kind": "crash",
        "land": true
      }
    ],
    "note": "<b>24.08.2025 Aakre.</b> 24. augustil 2025 varahommikul kukkus Aakre ja Koruste küla vahelisele põllule ründedroon ja plahvatas. Põllumees leidis rusud järgmisel päeval. Kaitsepolitsei hinnangul oli see Ukraina droon, mille viis kursilt kõrvale Venemaa GPS-segamine ja muu elektrooniline võitlus. Kaitsepolitsei ja prokuratuur lõpetasid uurimise 2025. aasta detsembris.",
    "src": [
      "errAakre",
      "errAakre2",
      "prok1223"
    ]
  },
  {
    "id": "i0325",
    "date": "2026-03-25",
    "label": "25.03",
    "name": "Auvere",
    "pins": [
      {
        "p": [
          27.9,
          59.27
        ],
        "kind": "crash",
        "land": true
      }
    ],
    "note": "<b>25.03 Auvere.</b> Droon tabas Auvere elektrijaama korstent. <span class=\"x-tag\">Taust</span> Jaam asub umbes kahe kilomeetri kaugusel Venemaa piirist. Vigastatuid ei olnud ja jaama töö ei katkenud. Samal ööl kukkus Ukraina droon alla ka Lätis.",
    "src": [
      "mil2503",
      "valitsus2503",
      "lsm"
    ]
  },
  {
    "id": "i0327",
    "date": "2026-03-27",
    "label": "27.03",
    "name": "Peipsi järv",
    "pins": [
      {
        "p": [
          27.28,
          58.87
        ],
        "kind": "nowarn",
        "land": false,
        "approx": true
      }
    ],
    "note": "<b>27.03 Peipsi järv.</b> Droonid rikkusid õhupiiri lühikest aega Peipsi järve piirkonnas. Lennusuuna põhjal ei peetud ohuteavitust vajalikuks. <span class=\"x-tag\">Taust</span> Samal päeval rünnati Ust-Luga sadamat.",
    "src": [
      "err1202",
      "upUL"
    ]
  },
  {
    "id": "i0331",
    "date": "2026-03-31",
    "label": "31.03",
    "name": "Peipsi järv ja Hammaste",
    "pins": [
      {
        "p": [
          27.33,
          58.62
        ],
        "kind": "crash",
        "land": false,
        "approx": true,
        "name": "Peipsi järv"
      },
      {
        "p": [
          26.996,
          58.286
        ],
        "kind": "crash",
        "land": true,
        "name": "Hammaste"
      }
    ],
    "note": "<b>31.03 Peipsi järv ja Hammaste.</b> Kaks drooni kukkus alla: üks Peipsi järve, teine Hammaste piirkonda Tartumaal. <span class=\"x-tag\">Taust</span> Kaitseväe teatel sisenes sel ööl Eesti õhuruumi kuni kümme drooni. Hammaste põllult leidis kohalik elanik rusud hommikul.",
    "src": [
      "errArold",
      "err1202",
      "err3103",
      "pm3103"
    ]
  },
  {
    "id": "i0503",
    "date": "2026-05-03",
    "label": "03.05",
    "name": "Peipsi ja Pihkva järv",
    "pins": [
      {
        "p": [
          27.45,
          58.2
        ],
        "kind": "pass",
        "land": false,
        "approx": true
      }
    ],
    "note": "<b>03.05 Peipsi ja Pihkva järv.</b> Kolonel Uku Aroldi sõnul põikas droon Peipsi ja Pihkva järve kohal Eesti õhuruumi, oli seal mõnda aega ja liikus teadaolevalt kahju tegemata tagasi Venemaale. ERR-i andmetel said ohuteavituse inimesed Võrumaal ja Ida-Virumaal.",
    "src": [
      "errArold0305"
    ]
  },
  {
    "id": "i0519",
    "date": "2026-05-19",
    "label": "19.05",
    "name": "Põltsamaa vald",
    "pins": [
      {
        "p": [
          26.04,
          58.6
        ],
        "kind": "shot",
        "land": true
      }
    ],
    "note": "<b>19.05 Põltsamaa vald.</b> Rumeenia hävitaja tulistas drooni Umbusi ja Kamari küla piirkonnas alla. <span class=\"x-tag\">Taust</span> Balti õhuturbe F-16 tabas drooni keskpäeval. See oli esimene kord, kui liitlaste hävitaja Eesti kohal drooni alla tulistas.",
    "src": [
      "mil1905",
      "err1202",
      "err1905"
    ]
  },
  {
    "id": "i0603",
    "date": "2026-06-03",
    "label": "03.06",
    "name": "Rõuge",
    "pins": [
      {
        "p": [
          27.081,
          57.672
        ],
        "kind": "crash",
        "land": true
      }
    ],
    "note": "<b>03.06 Rõuge piirkond.</b> Üks droon kukkus Rõuge piirkonda. <span class=\"x-tag\">Taust</span> Kaitsepolitsei sõnul oli see Ukraina peibutusdroon, mille küljes oli viis kilo lõhkeainet. Plaani küla elanik leidis 10. juunil heina niites drooni. Toonase kaitseministri Hanno Pevkuri sõnul võib see olla sama droon, mille kaitseväe radarid tuvastasid 3. juuni varahommikul.",
    "src": [
      "kk569",
      "err1202",
      "tv3",
      "vt"
    ]
  },
  {
    "id": "i0718",
    "date": "2026-07-18",
    "label": "18.07",
    "name": "Narva laht",
    "pins": [
      {
        "p": [
          27.85,
          59.5
        ],
        "kind": "nowarn",
        "land": false,
        "approx": true
      }
    ],
    "note": "<b>18.07 Narva laht.</b> Droonid rikkusid õhupiiri lühikest aega Narva lahe piirkonnas. Lennusuuna põhjal ei peetud ohuteavitust vajalikuks.",
    "src": [
      "err1202"
    ]
  },
  {
    "id": "i0901",
    "date": "2026-09-01",
    "label": "01.09",
    "name": "Kagu-Eesti",
    "pins": [
      {
        "p": [
          27.45,
          57.8
        ],
        "kind": "pass",
        "land": true,
        "approx": true
      }
    ],
    "note": "<b>01.09 Kagu-Eesti.</b> Kaitseväe kolonel Uku Aroldi sõnul on droone liikunud paralleelselt Eesti ja Läti idapiiriga ning tulnud ka Eestisse, mistõttu käivitati häire. Kaitseväe teatel püsis droon piiriala lähedal. ERR-iga rääkinud elanike sõnul jõudis see Põlvani; kaitsevägi seda ei kinnitanud.",
    "src": [
      "errArold0109",
      "errNewsPolva0109"
    ]
  },
  {
    "id": "i1111",
    "date": "2026-11-11",
    "label": "11.11",
    "name": "Krabi",
    "pins": [
      {
        "p": [
          26.834,
          57.609
        ],
        "kind": "pass",
        "land": true
      }
    ],
    "note": "<b>11.11 Krabi.</b> Droon sisenes Eesti õhuruumi Krabi piirkonnast, olles enne lennanud üle Leedu ja Läti. Selle kohta, miks droon kursilt kõrvale kaldus, ei ole kellelgi tõendatud selgitust. <span class=\"x-tag\">Taust</span> Kaitseminister Martin Heremi sõnul oli droon Eesti õhuruumis väga lühikest aega ja liikus Venemaa suunas. Samal ööl rünnati Ust-Luga sadamat.",
    "src": [
      "lvMod1111",
      "err1202",
      "err1111"
    ]
  },
  {
    "id": "i1121",
    "date": "2026-11-21",
    "label": "21.11",
    "name": "Virumaa",
    "inferred": true,
    "pins": [
      {
        "p": [
          27.12,
          59.24
        ],
        "kind": "pass",
        "land": true,
        "approx": true
      }
    ],
    "note": "<b>21.11 Virumaa.</b> Kaitsevägi andis kell 4.42 Lääne- ja Ida-Virumaale ohuteavituse võimaliku drooniohu kohta. Oht möödus kell 6.49. Õhus olid Türgi hävitajad. <span class=\"x-tag\">Taust</span> Kaitsevägi ei teatanud, et droon oleks sel hommikul Eesti õhuruumi sisenenud. On siiski tõenäoline, et droon jõudis Eesti õhuruumi. Kaitseministri sõnul sisenesid droonid Eesti õhuruumi 12 päeval ja kolmel korral jäi teavitus andmata. Jääb üheksa päeva, ja üheksa korda on kaitsevägi ohuteavituse andnud, ka sel hommikul. Kindel see ei ole: ministri sõnul on teavitus antud ka siis, kui droonid lõpuks siia ei jõudnud.",
    "src": [
      "err2111",
      "err1202",
      "kv0412"
    ]
  },
  {
    "id": "i1127",
    "date": "2026-11-27",
    "label": "27.11",
    "name": "Kagu- ja Lõuna-Eesti",
    "inferred": true,
    "pins": [
      {
        "p": [
          26.62,
          57.93
        ],
        "kind": "pass",
        "land": true,
        "approx": true
      }
    ],
    "note": "<b>27.11 Kagu- ja Lõuna-Eesti.</b> Kaitsevägi andis kell 6.41 kuuele maakonnale ohuteavituse võimaliku õhuohu kohta. Oht möödus kell 7.24. Kaitseväe sõnul liikusid mehitamata õhusõidukid Eesti piiride lähistel ja piirkonda saadeti liitlaste hävitajad. <span class=\"x-tag\">Taust</span> Kaitsevägi ei teatanud, et droon oleks sel hommikul Eesti õhuruumi sisenenud. On siiski tõenäoline, et droon jõudis Eesti õhuruumi: kaitseministri sõnul läbisid droonid seda 27. märtsist 27. novembrini. Kindel see ei ole: ministri sõnul on teavitus antud ka siis, kui droonid lõpuks siia ei jõudnud.",
    "src": [
      "err2711",
      "err1202",
      "kv0412"
    ]
  }
];
