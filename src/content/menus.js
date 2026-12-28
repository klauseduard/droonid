// The three menus of the header and the topics of the menu «Teemad». Text of this model.

// Each menu lists the core first, the Estonian story and what explains it, and then, under the heading «Taust», the
// background: the wider war, other countries, and views that a reader with five minutes can skip (the author's
// decision after a first-time reader's test, 6.12.2026). bg: true marks an item of the background.

/** The heading of the background items in each menu. */
export const MENU_BG = 'Taust';

/** «Kaardid»: the map views. id: a view of the map, or 'laht' for the Regioon view with the Gulf of Finland. */
export const MAPS = [
  { id: 'eesti', label: 'Eesti', hint: 'juhtumid sõja ajal' },
  { id: 'laht', label: 'Soome laht', hint: 'sihtmärgid ja Lõuna-Soome juhtumid' },
  { id: 'regioon', label: 'Regioon', hint: 'mis suunast Ukraina droonid Soome lahele lähenevad' },
  { id: 'euroopa', label: 'Euroopa', hint: 'juhtumid teistes riikides 2022–2026', bg: true },
  { id: 'ukraina', label: 'Ukraina ja Venemaa', hint: 'okupeeritud ala ning Venemaa ja Ukraina droonirünnakud', bg: true }
];

/** «Lennud»: the headings of the groups of flights in scenarios of text.js. */
export const FLIGHT_GROUPS = { 'Näidislend': 'Näidislennud', 'Rekonstruktsioon': 'Rekonstruktsioonid', 'Läbimäng': 'Läbimäng' };

/** «Lennud»: the flights listed under «Taust», at the end of the menu: the reconstructions of incidents in Lithuania. */
export const FLIGHT_BG = ['lt2609', 'lt2507'];

/** «Teemad»: views that draw on the stage and show their text in the panel when the reader clicks something. */
export const TOPICS = [
  { id: 'kulg', label: 'Lennu kulg', hint: 'vali, mis drooniga teel juhtub, ja vaata, kuhu ta lendab' },
  // why drones fly towards the Gulf of Finland belongs to the core; until 26.12.2026 it stood in the topic «Ukraina»
  { id: 'nafta', label: 'Nafta ja sõda', hint: 'miks droonid Soome lahe poole lendavad ja kas löögid mõjuvad' },
  { id: 'suudistused', label: 'Süüdistused', hint: 'Venemaa väide ja vastused' },
  { id: 'torje', label: 'Tõrje', hint: 'Eesti vahendid, allatulistamised ja kulud' },
  // an invented landscape with a stage of its own; until 25.12.2026 it stood among the maps as «Piiriala»
  { id: 'piiriala', label: 'Radar ja kahur', hint: 'miks droon jääb märkamata ja kuhu ei tohi tulistada' },
  { id: 'tyybid', label: 'Droonitüübid', hint: 'ülesanded, suurused ja võrdlus' },
  { id: 'sees', label: 'Drooni sees', hint: 'navigatsioon, segamine ja võltsimine', bg: true },
  { id: 'ukraina', label: 'Droonisõda arvudes', hint: 'Venemaa droonirünnakud ja hävitatud droonid kuude kaupa', bg: true }
];

export const MENU_LABEL = { kaart: 'Kaardid', lend: 'Lennud', teema: 'Teemad' };

/**
 * The line under the name of a view in the header: what stands there and where it is. The page's title names Estonia's
 * airspace, and many views lie elsewhere (the author's remark, 28.12.2026). Key: menu:view, or menu:view/mode. The map
 * «Eesti» has none: there the page's title is right. A flight without a line of its own says which kind it is.
 */
export const WHERE = {
  'kaart:laht': 'Sihtmärgid Venemaal ja juhtumid Lõuna-Soomes',
  'kaart:regioon': 'Droonide teekond Ukrainast Soome laheni',
  'kaart:euroopa': 'Juhtumid riikides, mis ise ei sõdi',
  'kaart:ukraina': 'Õhurünnakud Ukrainas ja Venemaal',
  'teema:kulg': 'Väljamõeldud lend Ust-Luga poole',
  'teema:nafta/loogid': 'Rünnakud kahele Vene sadamale ja juhtumid Eestis',
  'teema:nafta/nafta': 'Venemaa naftatööstus ja riigieelarve',
  'teema:suudistused': 'Venemaa väited ja vastused neile',
  'teema:torje/kihid': 'Millega tõrjutakse droone Eestis',
  'teema:torje/alla': 'Allatulistamised Balti riikides, Poolas ja Soomes',
  'teema:torje/eelarve': 'Eesti ja teiste riikide sõjalised kulud',
  'teema:torje/lend': 'Kuidas raketid ja droonid lendavad',
  'teema:piiriala': 'Väljamõeldud maastik Eesti ja Venemaa piiril',
  'teema:tyybid': 'Ukraina ja Venemaa droonid',
  'teema:sees': 'Kuidas droon teab, kus ta on',
  'teema:ukraina': 'Sõda Ukrainas ja Venemaal',
  'lend:lt2609': 'Rekonstruktsioon: Leedu', 'lend:lt2507': 'Rekonstruktsioon: Leedu'
};
