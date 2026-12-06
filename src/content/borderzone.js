// The texts of the view «Piiriala»: the two modes, their status lines, guided steps and figure labels. Text of this
// model. The numbers in the step sentences are not written here: the steps are found by src/sim/borderzone.js, and a
// test checks that each one shows what its sentence says.

export const BZ = {
  modes: { radar: 'Radar', kahur: 'Kahur' },
  modeHint: { radar: 'Mida radar näeb', kahur: 'Kuhu tohib tulistada' },
  sliders: { u: 'Drooni asukoht teekonnal', alt: 'Drooni lennukõrgus', ant: 'Radari antenni kõrgus', aim: 'Kahuri suund', debris: 'Näita rusude langemisala' },
  minute: (n) => `${n}. minut`,
  /** The status line over the figure: what the radar or the gun can do now. */
  status: {
    naeb: 'Radar näeb drooni.',
    mets: 'Radar ei näe drooni: mets on ees.',
    horisont: 'Radar ei näe drooni: maakera kumerus on ees.',
    lubatud: 'Tulistada tohib: mööda lennanud mürsk kukuks asustamata alale.',
    vene: 'Tulistada ei tohi: suund on Venemaa poole.',
    kula: 'Tulistada ei tohi: mööda lennanud mürsk võib kukkuda küla lähedale.',
    veneKula: 'Tulistada ei tohi: suund on Venemaa poole ja mööda lennanud mürsk võib kukkuda küla lähedale.'
  },
  stepsLabel: 'Sammud',
  steps: {
    radar: {
      naeb: 'Kui radari ja drooni vahel ei ole metsa, näeb radar 80 meetri kõrgusel lendavat drooni.',
      mets: 'Kui mets jääb radari ja drooni vahele, ei näe radar madalat drooni.',
      horisont: 'Kaugel jääb madal droon maakera kumeruse taha, eriti kui radari antenn on madal.',
      korgem: 'Samas kohas näeb radar drooni, mis lendab palju kõrgemal.'
    },
    kahur: {
      lubatud: 'Edelasse tohib tulistada: mööda lennanud mürsk kukuks asustamata alale.',
      vene: 'Itta, Venemaa poole, ei tulistata.',
      kula: 'Loodesse ei tohi tulistada: mööda lennanud mürsk võib kukkuda küla lähedale.'
    }
  },
  fig: {
    radarTitle: 'Läbilõige radarist drooni suunas',
    radarAria: 'Läbilõige radarist drooni suunas: maapind kaardub alla, mets ja ala, mida radar ei näe',
    x: 'kaugus radarist, km',
    y: 'kõrgus, m',
    blind: 'radar ei näe',
    forest: 'mets',
    border: 'piir',
    antenna: (m) => `antenn ${m} m`,
    drone: (m) => `droon ${m} m`,
    planTitle: 'Kahuri ümbrus ülalt',
    planAria: 'Kahuri ümbrus ülalt: lubatud ja keelatud suunad, külad ning koht, kuhu mööda lennanud mürsk kukuks',
    arcTitle: 'Mürsu teekond külgvaates',
    arcAria: 'Mürsu teekond külgvaates: kahurist läbi drooni asukoha kuni kukkumiskohani',
    russiaDir: 'Venemaa suund',
    village: 'küla',
    range: (km) => `laskeulatus ${km} km`,
    fall: 'mürsk kukuks siia',
    debris: 'rusud',
    gun: 'kahur',
    arcX: 'kaugus kahurist, km',
    note: 'Joonistel on kõrgus meetrites ja kaugus kilomeetrites, nii et kõrgused paistavad venitatuna; nii on madal lend näha.'
  },
  show3d: 'Ruumiline vaade',
  resetView: 'Algvaade',
  zoomHint: 'Suurendamiseks hoia all Ctrl-klahvi (Macis Cmd) ja keera hiireratast.',
  show2d: 'Joonis',
  noWebgl: 'Ruumilist vaadet ei saa selles brauseris näidata; joonised töötavad.'
};
