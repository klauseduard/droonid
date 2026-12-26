// The calendar of «Nafta ja sõda»: on which days of 2026 the Russian oil ports Ust-Luga and Primorsk were reported to be
// attacked, and on which days the page has an incident in Estonia. Collected on 26.12.2026 from the Telegram channels of
// the governor of Leningrad oblast, Ukraine's General Staff and the SBU, read for the whole period, and from the news
// (research/ajatelg/faktid.md). A date is the local night to that day.
//
// What the drawing may say: that days coincide or do not. Not that one caused the other, and no share: the governor does
// not always name the target, so nights may be missing, above all from April to July.

/** The last day that the search covered. */
export const PORT_UNTIL = '2026-12-20';

/** where: 'u' Ust-Luga, 'p' Primorsk. claim: only one Ukrainian source says it. */
export const PORT_NIGHTS = [
  { date: '2026-03-23', where: 'p', text: 'Leningradi oblasti kuberner Aleksandr Drozdenko teatas, et Primorski sadamas sai kahjustada kütusemahuti ja puhkes tulekahju.', src: ['dr9459'] },
  { date: '2026-03-25', where: 'u', text: 'Kuberner Drozdenko teatas, et Venemaa õhutõrje tulistas Leningradi oblasti kohal alla 33 drooni ja Ust-Luga sadamas kustutati tulekahju.', src: ['dr9483', 'up0325'] },
  { date: '2026-03-27', where: 'up', text: 'The Insider kirjutas Telegrami kanalite videote põhjal, et rünnati Ust-Luga ja Primorski sadamat. Kuberner Drozdenko teatas droonidest Leningradi oblasti kohal, kuid sadamaid ei nimetanud.', src: ['ins2703', 'dr9506'] },
  { date: '2026-03-29', where: 'u', text: 'Kuberner Drozdenko teatas kahjustustest Ust-Luga sadamas.', src: ['dr9517'] },
  { date: '2026-03-31', where: 'u', text: 'Kuberner Drozdenko teatas kell 2.36 rünnakust Ust-Luga sadama piirkonnas ja hommikul kahjustustest sadamas.', src: ['err3103ul', 'dr9539'] },
  { date: '2026-04-05', where: 'p', text: 'Kuberner Drozdenko teatas, et Primorski sadama juures tabasid killud kütusemahutit.', src: ['dr9594'] },
  { date: '2026-04-07', where: 'u', text: 'Ukraina kindralstaabi teatel rünnati Ust-Luga naftaterminali. Ukrajinska Pravda andmetel kirjutasid löökidest ka kohalikud sotsiaalmeediakanalid. Kuberner Drozdenko teatas droonidest Leningradi oblasti kohal, kuid sadamat ei nimetanud.', src: ['gs37008', 'up0704', 'dr9617'] },
  { date: '2026-04-17', where: 'p', claim: true, text: 'Primorski ründamisest teatas ainult Ukraina droonivägede ülem Robert Brovdi. Kuberner Drozdenko sadamat ei nimetanud.', src: ['brovdi1704', 'dr9739'] },
  { date: '2026-05-03', where: 'p', text: 'Kuberner Drozdenko teatas, et rünnaku peamine sihtmärk oli Primorski sadam ja Primorskis puhkes tulekahju.', src: ['dr10044', 'errArold0305'] },
  { date: '2026-07-06', where: 'u', text: 'Kuberner Drozdenko teatas, et esialgsetel andmetel sai Ust-Luga ja Võssotski sadama piirkonnas taristu kahjustada.', src: ['dr10969'] },
  { date: '2026-07-10', where: 'u', claim: true, text: 'Ust-Luga ründamisest teatas ainult Ukraina kindralstaap. Kuberner Drozdenko teatas droonidest Leningradi oblasti kohal ja ütles, et teateid purustustest ei ole. Sadamat ta ei nimetanud.', src: ['gs40974', 'dr11055'] },
  { date: '2026-08-14', where: 'u', text: 'Kuberner Drozdenko teatas tulekahjust Ust-Luga sadamas.', src: ['dr11601'] },
  { date: '2026-09-01', where: 'u', text: 'Kuberner Drozdenko teatas, et Venemaa õhutõrje tulistas nelja tunni jooksul alla 52 drooni ning Ust-Luga sadama piirkonnas oli kahjustusi ja tulekahju. Ohvreid tema sõnul ei olnud.', src: ['dr11937', 'mt0901'] },
  { date: '2026-11-11', where: 'u', text: 'Kuberner Drozdenko teatas, et rünnaku sihtmärk oli Ust-Luga sadama piirkond, viga sai kolm töötajat ja alla tulistati 150 drooni. The Maritime Executive’i andmetel oli tulekahju nii suur, et see paistis Eestisse.', src: ['dr13189', 'mex1110'] },
  { date: '2026-12-11', where: 'u', text: 'Kuberner Drozdenko teatas, et tabamuse tõttu puhkes Ust-Luga sadama piirkonnas tulekahju ja oblasti kohal tulistati alla 69 drooni. Ukraina kindralstaabi teatel rünnati samal ööl ka Novatek-Ust-Luga gaasikondensaadi töötlemistehast.', src: ['dr13701', 'errSoda1753'] }
];

/** What is known of the other five days with an incident in Estonia. */
export const OTHER_DAYS = {
  '2026-05-19': { text: 'Ust-Luga ega Primorski ründamise kohta ei leitud ühtegi teadet. Kuberner Drozdenko teatas, et päeval tulistati Leningradi oblasti kohal alla droone.', src: ['dr10271'] },
  '2026-06-03': { text: 'Ust-Luga ega Primorski ründamise kohta ei leitud ühtegi teadet. Ukraina kindralstaabi teatel rünnati sel ööl Peterburi naftaterminali. Kuberner Drozdenko teatas, et Leningradi oblasti kohal tulistati alla 59 drooni.', src: ['gs39468', 'dr10513'] },
  '2026-07-18': { text: 'Ust-Luga ega Primorski ründamise kohta ei leitud ühtegi teadet. Kuberner Drozdenko teatas, et Leningradi oblasti kohal tulistati alla kaheksa drooni.', src: ['dr11159'] },
  '2026-11-21': { text: 'Ust-Luga ega Primorski ründamise kohta ei leitud ühtegi teadet. Kuberner Drozdenko teatas, et Leningradi oblasti kohal tulistati alla 73 drooni. Samal päeval sai Soome lahel kahjustada Vene kaubalaev Sparta II.', src: ['dr13335', 'kiSparta'] },
  '2026-11-27': { text: 'Ust-Luga ega Primorski ründamise kohta ei leitud ühtegi teadet. Eesti kaitseväe sõnul ründas Ukraina sel ööl Peterburi. Kuberner Drozdenko teatas, et Leningradi oblasti kohal tulistati alla 45 drooni.', src: ['err2711', 'dr13444'] }
};

/** Days on which the governor reported drones over Leningrad oblast and no source found names the two ports. */
export const OBLAST_DAYS = ['03-09', '03-17', '03-18', '03-26', '03-28', '04-03', '04-18', '05-02', '05-05', '05-19', '05-20', '05-21', '05-22', '05-23', '06-03', '06-06', '07-02', '07-04', '07-09', '07-18', '07-22', '07-24', '07-28',
  '08-04', '08-15', '08-30', '10-16', '10-17', '10-18', '10-21', '10-22', '11-09', '11-21', '11-27', '11-30', '12-01'].map((x) => '2026-' + x);

export const CALENDAR = {
  months: ['märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'],
  short: ['märts', 'apr', 'mai', 'juuni', 'juuli', 'aug', 'sept', 'okt', 'nov', 'dets'],
  label: 'Kalender: rünnakud Ust-Luga ja Primorski sadamale ning juhtumid Eestis 2026. aasta märtsist detsembrini',
  key: { oblast: 'droonid Leningradi oblasti kohal', port: 'rünnak Ust-Lugale või Primorskile', claim: 'rünnakust teatas ainult Ukraina', ee: 'juhtum Eestis', inferred: 'juhtum järeldub loendusest', same: 'rünnak ja juhtum samal päeval' },
  ports: { u: 'Ust-Luga sadamale', p: 'Primorski sadamale', up: 'Ust-Luga ja Primorski sadamale' },
  portHead: (where) => `Rünnak ${where}`, eeHead: (name) => `Juhtum Eestis: ${name}`, noPort: 'Leningradi oblast', noEe: 'Selle päeva kohta ei ole loendis ühtegi juhtumit Eestis.',
  open: 'Juhtum kaardil'
};
