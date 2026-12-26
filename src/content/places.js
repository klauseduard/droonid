// Key places on the map and why each is there. A click on the mark opens this text as an infobox.
// New public text: it needs the author's approval before a public release.

import { UKRAINE, UA_PLACES } from './ukraine.js';

export const PLACES = [
  { id: 'ustluga', p: [28.39, 59.68], icon: 'target', title: 'Ust-Luga',
    html: '<p>Sadam Soome lahe lõunakaldal, Eesti piirist umbes 30 kilomeetri kaugusel. Siin on gaasikondensaadi töötlemistehas ning nafta ja naftasaaduste terminalid.</p><p>Ülevaate andmetel rünnati sadamat 2026. aastal 25., 27., 29. ja 31. märtsil. Reuters nimetas ka 22. märtsi, kuid Leningradi oblasti kuberner Aleksandr Drozdenko nimetas ööl vastu 23. märtsi ainult Primorski sadamat. Reutersi avaldatud satelliidipiltide järgi sai tules kahjustada kaheksa naftasaaduste mahutit ehk umbes veerand terminali mahutitest. Sadamat rünnati uuesti 7. aprillil, 6. juulil, 14. augustil, 1. septembril ja 11. novembril, mil tulekahju oli näha Ida-Virumaalt. Ainult Ukraina kindralstaabi teatel rünnati sadamat ka 10. juulil. Reutersi ja The Moscow Timesi andmetel teatas Drozdenko ööl vastu 11. detsembrit 2026, et tabamuse tõttu puhkes Ust-Luga sadama piirkonnas tulekahju ja oblasti kohal tulistati alla 69 Ukraina drooni. ERR-i 12. detsembri andmetel teatas Ukraina kindralstaap, et väed ründasid samal ööl ka Novatek-Ust-Luga tehast, mis töötleb gaasikondensaati. Ülevaate koostamisel ei leitud ühtegi teadet, et sel ööl oleks rikutud Eesti õhuruumi.</p><p>Viiel päeval, mil rünnati Ust-Lugat, oli juhtum ka Eestis: 25., 27. ja 31. märtsil, 1. septembril ja 11. novembril. Sama kuupäev ei tõesta, et üks põhjustas teise.</p><p class="ui"><button type="button" class="btn" data-topic="nafta">Kalender</button> Rünnakud Ust-Lugale ja Primorskile ning juhtumid Eestis.</p>',
    src: ['reutersPrimorsk', 'dr9459', 'gs37008', 'dr10969', 'gs40974', 'dr11601', 'dr11937', 'errNews1111', 'upUL', 'err1111', 'wBalt', 'mtUL1112', 'meduzaUL1112', 'errSoda1753'] },
  { id: 'primorsk', p: [28.61, 60.37], icon: 'target', title: 'Primorsk',
    html: '<p>Naftasadam Soome lahe põhjakaldal, Eesti piirist umbes 100 kilomeetri kaugusel. Reutersi andmetel suudab sadam laadida miljon barrelit naftat päevas ehk ligi ühe protsendi maailma naftatarnetest.</p><p>Ülevaate andmetel ründas Ukraina sadamat 2026. aasta märtsi lõpus, 5. aprillil ja 3. mail. Ainult Ukraina droonivägede ülema teatel rünnati sadamat ka 17. aprillil. 3. mail sisenes droon Eesti õhuruumi. Sama kuupäev ei tõesta, et üks põhjustas teise. Reutersi avaldatud satelliidipiltide järgi sai kahjustada vähemalt kaheksa mahutit ehk vähemalt 40 protsenti sadama mahutitest.</p>',
    src: ['reutersPrimorsk', 'dr9459', 'dr9594', 'dr10044', 'brovdi1704', 'errArold0305', 'wBalt'] },
  { id: 'peterburi', p: [30.31, 59.94], icon: 'target', title: 'Peterburi',
    html: '<p>Kaitseväe avaldatud joonisel osutab Peterburi poole lai nool, mis tähistab Ukraina droonide üldist suunda, mitte kindlat lennuteed. 18. oktoobril 2026 plahvatas Leedus Ukraina droon, mis oli Leedu kaitseministri sõnul osa rünnakust Peterburi piirkonna vastu.</p>',
    src: ['kv0412', 'lrt'] },
  { id: 'amari', p: [24.21, 59.26], icon: 'base', title: 'Ämari',
    html: '<p>Õhuväe lennubaas Harjumaal. Eestil, Lätil ja Leedul endal hävitajaid ei ole. Seepärast valvavad nende riikide õhuruumi Balti õhuturbe raames NATO liitlaste hävitajad, rotatsiooni korras siit ja Leedust Šiauliaist.</p><p>19. mail 2026 tulistas Balti õhuturbes osalev Rumeenia F-16 Põltsamaa vallas alla drooni. See oli esimene allatulistamine Eesti kohal.</p>',
    src: ['err1905', 'wBalt', 'milAmari'] },
  { id: 'siauliai', p: [23.395, 55.894], icon: 'base', title: 'Šiauliai',
    html: '<p>Leedu õhuväe lennubaas ja teine Balti õhuturbe baas. Siit tõusid õhku Rumeenia hävitajad, millest üks tulistas 19. mail 2026 Eesti kohal alla drooni. Samast startisid ka Itaalia hävitajad, millest üks tulistas 15. septembril 2026 Leedu kohal alla Valgevenest tulnud Gerbera-tüüpi drooni.</p>',
    src: ['mil1905', 'lrtArmy26'] },
  { id: 'valdai', p: [33.3, 57.98], icon: 'poi', title: 'Valdai', portrait: true,
    html: '<p>Venemaa presidendi residents Novgorodi oblastis. Raadio Vaba Euroopa luges satelliidipiltidelt selle ümber 50 kilomeetri raadiuses kokku umbes 50 õhutõrjetorni: peaaegu pool Moskva ja selle lähiümbruse tornide arvust.</p><p>Kaardil on Valdai sellepärast, et kaitseväe avaldatud joonisel möödub selle lähedalt nool, mis tähistab Ukraina droonide üldist suunda. Õhutõrje on siia koondatud residentsi kaitseks. Tõenäosus, millega droon selles ringis simulatsioonis tabamuse saab, on oletus.</p>',
    caption: 'Foto: Kremlin.ru, CC BY 4.0',
    src: ['meduzaValdai', 'kv0412', 'putinFoto'] },
  UKRAINE.place,
  ...UA_PLACES
];

/** Infobox texts for the dashed rings, by the `basis` of the zone. */
export const ZONE_INFO = {
  skeem: { title: 'Venemaa õhutõrje ja segamine',
    html: '<p>Katkendring kaitseväe avaldatud jooniselt «Drooniintsidendid 2026». Asukoht ja suurus on tinglikud, sest seadmete täpseid asukohti ei avaldata.</p><p>Simulatsioonis kaotab droon sellises ringis satelliitnavigatsiooni signaali ja võib saada tabamuse. Tabamise tõenäosus on oletus.</p>',
    src: ['kv0412'] },
  'z-polotsk': { title: 'Segamine Valgevene kohal',
    html: '<p>Katkendring kaitseväe avaldatud jooniselt «Drooniintsidendid 2026». Joonisel on see Valgevenes. Asukoht ja suurus on tinglikud.</p><p>Simulatsioonis kaotab droon siin satelliitnavigatsiooni signaali. Tabamusi siin ei ole, sest ükski allikas ei ütle, et droone Valgevene kohal alla tulistatakse.</p>',
    src: ['kv0412'] },
  oletus: { title: 'Sihtmärgi lähikaitse',
    html: '<p>See ring on selle ülevaate oletus: sadamat, mida korduvalt rünnatakse, kaitstakse õhutõrje ja segamisega. Asukoht, suurus ja tabamise tõenäosus on oletused.</p>',
    src: [] },
  näidis: { title: 'Näidislennu segamisala',
    html: '<p>Selle ringi asukoht ja suurus on valitud nii, et näidislennu mehhanism oleks näha. See ei kujuta ühtegi tegelikku seadet.</p>',
    src: [] }
};
