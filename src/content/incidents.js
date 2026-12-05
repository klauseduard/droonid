// Named incidents, copied from the source page (reference/page.html, the list EV) by tools/extract-content.cjs.
// Positions are accurate to a village or an area. kind: crash (fell on Estonian ground or water), nowarn (brief
// violation, no alert), shot (destroyed by a fighter), pass (entered from Latvia and left), query (the year needs
// checking). The notes are the page's own Estonian text; change them on the page, not here.

export const INCIDENTS = [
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
    "note": "<b>25.03 Auvere.</b> Droon tabas Auvere elektrijaama korstnat. <span class=\"x-tag\">Taust</span> Jaam asub umbes kahe kilomeetri kaugusel Venemaa piirist. Vigastatuid ei olnud ja jaama töö ei katkenud. Samal ööl kukkus Ukraina droon alla ka Lätis.",
    "src": [
      "herem",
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
        "land": false
      }
    ],
    "note": "<b>27.03 Peipsi järv.</b> Droonid rikkusid õhupiiri lühikest aega Peipsi järve piirkonnas. Lennusuuna põhjal ei peetud ohuteavitust vajalikuks. <span class=\"x-tag\">Taust</span> Samal päeval rünnati Ust-Luga sadamat.",
    "src": [
      "herem"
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
        "land": false
      },
      {
        "p": [
          26.996,
          58.286
        ],
        "kind": "crash",
        "land": true
      }
    ],
    "note": "<b>31.03 Peipsi järv ja Hammaste.</b> Kaks drooni kukkus alla: üks Peipsi järve, teine Hammaste piirkonda Tartumaal. <span class=\"x-tag\">Taust</span> Kaitseväe teatel sisenes sel ööl Eesti õhuruumi kuni kümme drooni. Hammaste põllult leidis kohalik elanik rusud hommikul.",
    "src": [
      "herem",
      "err3103",
      "errArold",
      "pm3103"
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
    "note": "<b>19.05 Põltsamaa vald.</b> Droon hävitati Umbusi ja Kamari küla piirkonnas; selle tulistas alla Rumeenia õhukaitselennuk. <span class=\"x-tag\">Taust</span> Balti õhuturbe F-16 tabas drooni keskpäeval. See oli esimene kord, kui liitlaste hävitaja Eesti kohal drooni alla tulistas.",
    "src": [
      "herem",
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
    "note": "<b>03.06 Rõuge piirkond.</b> Üks droon kukkus Rõuge piirkonda. <span class=\"x-tag\">Taust</span> Kaitsepolitsei sõnul oli see Ukraina peibutusdroon, mille küljes oli viis kilo lõhkeainet. Õhuväe radar nägi seda 3. juunil, siis radaripilt kadus. Plaani küla elanik leidis drooni heina niites 10. juunil.",
    "src": [
      "herem",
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
        "land": false
      }
    ],
    "note": "<b>18.07 Narva laht.</b> Droonid rikkusid õhupiiri lühikest aega Narva lahe piirkonnas. Lennusuuna põhjal ei peetud ohuteavitust vajalikuks.",
    "src": [
      "herem"
    ]
  },
  {
    "id": "i0824",
    "date": "2026-08-24",
    "label": "24.08",
    "name": "Aakre",
    "pins": [
      {
        "p": [
          26.199,
          58.095
        ],
        "kind": "query",
        "land": true
      }
    ],
    "note": "<b>24.08 Aakre.</b> Aakre piirkonnast leiti drooni rusud. Õhuruumi sisenemise ja kukkumise täpset aega ei teata, seetõttu ei saanud õhuvägi teavitust anda. <span class=\"x-tag\">Märkus</span> Avalikes allikates on samasse kohta ja samale kuupäevale dateeritud juhtum aastast 2025.",
    "src": [
      "herem",
      "kv0412",
      "errAakre",
      "errAakre2"
    ],
    "more": "<p>Kaitseministri postitus loetleb Aakre leiu 2026. aasta juhtumite seas. Avalikes allikates on Aakre ja Koruste küla vahelisele põllule kukkunud droon dateeritud aga 24. augustile 2025. Droon plahvatas varahommikul, põllumees leidis rusud järgmisel päeval ning kaitsepolitsei lõpetas uurimise 2025. aasta detsembris.</p><p>2026. aasta augusti kohta samalaadset avalikku teadet mudeli koostamisel ei leidunud. Kaitseväe 4. detsembri artikkel räägib intsidentidest veidi enam kui aasta jooksul, mitte tänavusest aastast. See sobib 2025. aasta augustis alanud juhtumite reaga ja toetab oletust, et postituse loetelus on Aakre sattunud valesse aastasse. Kindlat kinnitust sellele ei ole.</p><p>Kui Aakre kuulub aastasse 2025, on 2026. aasta arvestuses kuue kukkumise asemel viis ja kolme teavituseta juhtumi asemel kaks. Mudelis on arvud esitatud nii, nagu allikad need annavad, ja Aakre märk on katkendliku rõngaga.</p>"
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
    "note": "<b>11.11 Krabi.</b> Droon sisenes Eesti õhuruumi Krabi piirkonnast, olles enne lennanud üle Leedu ja Läti. Kõrvalekaldumise põhjusele ei ole kellelgi tõestatud selgitust. <span class=\"x-tag\">Taust</span> Kaitseministri sõnul oli droon Eesti õhuruumis väga lühikest aega ja liikus Venemaa suunas. Samal ööl rünnati Ust-Luga sadamat.",
    "src": [
      "herem",
      "err1111"
    ]
  }
];
