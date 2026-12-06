// The three menus of the header and the topics of the menu «Teemad». Text of this model.

/** «Kaardid»: the map views. id: a view of the map, or 'laht' for the Regioon view with the Gulf of Finland. */
export const MAPS = [
  { id: 'euroopa', label: 'Euroopa', hint: 'juhtumid teistes riikides 2022–2026' },
  { id: 'ukraina', label: 'Ukraina ja Venemaa', hint: 'okupeeritud ala ning Venemaa ja Ukraina droonirünnakud' },
  { id: 'regioon', label: 'Regioon', hint: 'droonide lähenemissuunad Ukrainast Soome laheni' },
  { id: 'laht', label: 'Soome laht', hint: 'sihtmärgid ja juhtumid Soomes' },
  { id: 'eesti', label: 'Eesti', hint: '2026. aasta juhtumid' },
  { id: 'piiriala', label: 'Piiriala', hint: 'radar ja tulistamine, ruumiline vaade' }
];

/** «Lennud»: the headings of the groups of flights in scenarios of text.js. */
export const FLIGHT_GROUPS = { 'Näidislend': 'Näidislennud', 'Rekonstruktsioon': 'Rekonstruktsioonid', 'Läbimäng': 'Läbimäng' };

/** «Teemad»: views that draw on the stage and show their text in the panel when the reader clicks something. */
export const TOPICS = [
  { id: 'ukraina', label: 'Ukraina', hint: 'Venemaa sõda ja droonirünnakud, Ukraina vastulöögid' },
  { id: 'kulg', label: 'Lennu kulg', hint: 'mis võib juhtuda teel stardist sihtmärgini' },
  { id: 'sees', label: 'Drooni sees', hint: 'navigatsioon, segamine ja võltsimine' },
  { id: 'tyybid', label: 'Droonitüübid', hint: 'ülesanded, suurused ja võrdlus' },
  { id: 'torje', label: 'Tõrje', hint: 'Eesti vahendid, allatulistamised ja kulud' },
  { id: 'suudistused', label: 'Süüdistused', hint: 'Venemaa väide ja vastused' }
];

export const MENU_LABEL = { kaart: 'Kaardid', lend: 'Lennud', teema: 'Teemad' };
