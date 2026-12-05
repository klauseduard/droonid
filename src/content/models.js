// «Droonitüübid»: the models that the comparison shows, each figure with who states it. Text of this model.
//
// A figure is { v, text?, lo?, who, est? }: v the value that bars and times use (the stated maximum where a source
// gives a range, lo its lower end), text how the value is written, who the kind of source, est true for an estimate
// by someone other than the maker or a government. A figure that no source gives is left out; the view then writes
// «andmed puuduvad» instead of guessing.

/** origin: ua Ukrainian strike drone, ru Russian strike or decoy drone, int an interceptor. kind: the silhouette. */
export const MODELS = [
  { id: 'an196', name: 'An-196 Ljutõi', origin: 'ua', kind: 'wing', role: 'Kaugmaa ründedroon',
    span: 6.7, length: 4.4, sizeWho: 'Militarnyi',
    price: { v: 200000, text: 'umbes 200 000', who: 'avalik hinnang', est: true },
    src: ['liutyi'] },
  { id: 'fp1', name: 'FP-1', origin: 'ua', kind: 'wing', role: 'Kaugmaa ründedroon',
    price: { v: 75000, lo: 55000, text: '55 000–75 000', who: 'tootja Fire Point' },
    src: ['fp1'] },
  { id: 'geran2', name: 'Geran-2 (Shahed-136)', origin: 'ru', kind: 'delta', role: 'Kaugmaa ründedroon',
    span: 2.5, length: 3.5, sizeWho: 'CSIS',
    price: { v: 80000, lo: 20000, text: '20 000–80 000', who: 'hinnangud', est: true },
    src: ['csis'] },
  { id: 'gerbera', name: 'Gerbera', origin: 'ru', kind: 'delta', role: 'Peibutusdroon',
    span: 2.5, length: 2, sizeWho: 'Wikipedia',
    price: { v: 10000, text: 'umbes 10 000', who: 'hinnang', est: true },
    src: ['gerbera'] },
  { id: 'sting', name: 'Sting', origin: 'int', kind: 'quad', role: 'Püüdurdroon (Ukraina)',
    span: 0.4, length: 0.4,
    speed: { v: 315, text: 'kuni 315', who: 'tootja' },
    price: { v: 2500, lo: 2000, text: '2000–2500', who: 'tootja' },
    src: ['sting', 'sting2'] }
];

/** Every source key that the models cite. */
export function modelSources() { return [...new Set(MODELS.flatMap((m) => m.src))]; }

/** The texts of the comparison view. */
export const COMPARE = {
  modes: [
    { id: 'mudelid', label: 'Mudelid' },
    { id: 'kiirus', label: 'Kiirus' },
    { id: 'kaugus', label: 'Lennukaugus' },
    { id: 'lohkepea', label: 'Lõhkepea' },
    { id: 'hind', label: 'Hind' }
  ],
  hint: {
    mudelid: 'Droonid samas mõõtkavas. Klõpsa droonil, et näha selle andmeid paremal.',
    kiirus: 'Kiirus ja aeg, mille droon vajab 860 kilomeetriks lähimast Ukraina alast Ust-Lugani ning 30 kilomeetriks Ust-Lugast Eesti piirini. Punane joon on hävitaja väikseim kiirus.',
    kaugus: 'Lennukaugus. Punane joon on linnulennuline kaugus lähimast Ukraina alast Ust-Lugani.',
    lohkepea: 'Lõhkepea mass.',
    hind: 'Ühe drooni hind USA dollarites. Heledam tulp on hinnang, mitte tootja või valitsuse arv.'
  },
  rows: { ua: 'Ukraina ründedroonid', ru: 'Venemaa ründe- ja peibutusdroonid', int: 'Võrdluseks: püüdurdroon' },
  origin: { ua: 'Ukraina', ru: 'Venemaa', int: 'püüdurdroon' },
  hangarLabel: 'Droonid samas mõõtkavas',
  noData: 'andmed puuduvad',
  noSize: 'mõõdud puuduvad',
  priceUnit: 'USD',
  toTarget: 860, toBorder: 30,
  toTargetLabel: '860 km: lähimast Ukraina alast Ust-Lugani',
  fighterMin: (kmh) => `hävitaja väikseim kiirus ${kmh} km/h`,
  race: { play: 'Esita võidulend', label: 'Võidulend 860 kilomeetrile', start: 'Ukraina', end: 'Ust-Luga', clock: (t) => `lennuaeg ${t}` },
  note: 'Arvud on tootjate, valitsuste ja analüütikute avaldatud ligikaudsed väärtused; iga arvu juures on drooni kaardil kirjas, kes selle esitab. Tegelik teekond on sirgest pikem.',
  panelHint: 'Klõpsa joonisel droonil, et näha selle andmeid. Ülal saab valida, mida võrrelda.',
  tasksTitle: 'Kuus tüüpi ülesande järgi',
  back: 'Kõik droonid',
  card: { engine: 'Mootor', speed: 'Kiirus', range: 'Lennukaugus', warhead: 'Lõhkepea', size: 'Tiivaulatus × pikkus', price: 'Hind' }
};
