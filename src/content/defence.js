// «Droonitüübid» · «Allatulistamised»: the drones shot down, or shot at, over the Baltic states and Poland, what was
// used, and what is known about the cost and about Estonia's own means. Text of this model; every fact was checked
// against the page of its source on 5 December 2026. A weapon is named only as its source names it.

/** result: 'alla' (shot down) or 'mööda' (missed). */
export const SHOOTDOWNS = [
  { id: 'pl250910', date: '2025-09-10', when: '10.09.2025', country: 'Poola', result: 'alla', aircraft: 'Hollandi F-35 ja Poola F-16',
    html: '<p>Venemaa droonid lendasid öösel Poola õhuruumi. Hollandi kaitseministeeriumi teatel tõrjusid Poola ja Hollandi hävitajad droone ja tulistasid mitu neist alla.</p>'
      + '<p>Relvi ei ole ametlikult avaldatud. Poola ajaleht Rzeczpospolita kirjutas anonüümsele allikale viidates, et üks Poola F-16-lt lastud rakett AIM-120 kaotas juhtimise, ei lõhkenud ja kukkus Wyryki külas elumaja katusele.</p>',
    src: ['nl0910', 'meduzaAim'] },
  { id: 'ee260519', date: '2026-05-19', when: '19.05.2026', country: 'Eesti', result: 'alla', aircraft: 'Rumeenia F-16',
    html: '<p>Kaitseväe teatel tulistasid Leedus paiknevad Rumeenia F-16 hävitajad Balti õhuturbe õppelennul kell 12.14 Põltsamaast lõuna pool drooni alla. Nad lasid ühe raketi. Droon oli kaitseväe hinnangul tõenäoliselt Ukraina päritolu.</p>'
      + '<p>Rumeenia kaitseministeerium nimetas raketti õhk-õhk-raketiks, kuid ei avaldanud selle tüüpi. Rumeenia väljaanne HotNews kirjutas juulis anonüümsetele sõjaväeallikatele viidates, et see oli AIM-9X.</p>'
      + '<p>Kaitseministri andmetel on 2026. aastal Eesti õhuruumi sisenenud 39 Ukraina drooni ja Eesti territooriumile on kukkunud kuus. Neist ainult see droon tulistati alla.</p>',
    src: ['mil0519', 'mapn0519', 'hotnewsAim', 'err1202'] },
  { id: 'lv260608', date: '2026-06-08', when: '08.06.2026', country: 'Läti', result: 'alla', aircraft: 'Prantsuse Rafale',
    html: '<p>Läti kaitseministeeriumi teatel tulistasid Balti õhuturbe hävitajad Latgale kohal alla võõra drooni, mis oli sattunud Lätti Venemaa elektroonilise sõjapidamise tõttu.</p>'
      + '<p>The Aviationisti andmetel olid need Prantsuse Rafale’id. Relva ei nimeta ükski allikas, mida selle mudeli jaoks loeti; levinud video näitab väljaande sõnul õhk-õhk-raketi laskmist.</p>',
    src: ['lvMod0608', 'avi0608'] },
  { id: 'lv260814', date: '2026-08-14', when: '14.08.2026', country: 'Läti', result: 'alla', aircraft: 'Itaalia Eurofighter',
    html: '<p>Läti kaitseministeeriumi teatel tulistasid Balti õhuturbe hävitajad Balvi omavalitsuses alla võõra drooni, mis oli sattunud Lätti Venemaa elektroonilise sõjapidamise tõttu.</p>'
      + '<p>NATO teatel tegi drooni asustamata ala kohal kahjutuks üks Itaalia Eurofighter. Relva ei nimeta ükski allikas, mida selle mudeli jaoks loeti.</p>',
    src: ['lvMod0814', 'stripes0814'] },
  { id: 'lt260915', date: '2026-09-15', when: '15.09.2026', country: 'Leedu', result: 'alla', aircraft: 'Itaalia Eurofighter',
    html: '<p>Šiauliai lennubaasist tõusnud Itaalia Eurofighterid tulistasid kesköö järel Kaišiadoryse rajoonis alla drooni. See oli esimene Leedu kohal alla tulistatud droon. Euromaidan Pressi andmetel kinnitas Leedu kaitseministeerium, et kasutati rakette; raketi tüüpi ei nimeta ükski allikas, mida selle mudeli jaoks loeti.</p>'
      + '<p>President Nausėda sõnul oli see olemasolevate andmete järgi Gerbera-tüüpi droon, kõige tõenäolisemalt Venemaa oma, mis oli mõeldud Ukraina vastu ja mille Ukraina elektroonilise võitluse vahendid kursilt kõrvale viisid.</p>',
    src: ['lrt0915', 'emp0915', 'lrtGerbera'] },
  { id: 'lt261111', date: '2026-11-11', when: '10.–11.11.2026', country: 'Leedu', result: 'mööda', aircraft: 'NATO hävitajad',
    html: '<p>Leedu kaitseväe staabiülema sõnul püüdsid NATO hävitajad Biržai lähedal kaks korda Valgevene suunalt tulnud drooni alla tulistada, kuid ei tabanud. Üks rakett läks mööda ja hävitas end ise; selle rusud leiti Biržai rajoonist.</p>'
      + '<p>Staabiülem lennukite riiki ega tüüpi ei nimetanud.</p>',
    src: ['mil1111'] }
];

export const DEFENCE = {
  label: 'Allatulistamised',
  hint: 'Selle mudeli allikates kirjeldatud juhtumid, kus Balti riikide või Poola kohal on drooni alla tulistatud või püütud alla tulistada. Täidetud ring: droon tulistati alla. Tühi ring: lasti mööda. Klõpsa märgil, et lugeda, mida kasutati.',
  note: 'Relv on nimetatud ainult nii, nagu allikas selle nimetab. Ühegi allatulistamise hinda ei leidunud allikates, mida selle mudeli jaoks loeti.',
  axisLabel: 'Allatulistamised 2025–2026',
  title: 'Millega droone alla tulistatakse',
  html: '<p>Peaministri sõnul tegutsevad Eestis ja Leedus NATO Balti õhuturbe raames liitlaste hävitajad. Need hävitajad on tulistanud alla kõik droonid, mis selle mudeli allikate järgi on Balti riikide kohal alla tulistatud. Kõigil juhtudel, kus relv on teada, oli see õhk-õhk-rakett. Valitsuste avaldused, mida selle mudeli jaoks loeti, raketi tüüpi ei nimeta; meedia on anonüümsetele allikatele viidates nimetanud rakette AIM-9X ja AIM-120.</p>'
    + '<h3>Mida see maksab</h3>'
    + '<p>Ühe väljalennu ega allatulistamise hinda ei leidunud allikates, mida selle mudeli jaoks loeti. Soome Yle hinnangul maksab hävitaja F-35 lennutund umbes 32 000 eurot ja rakett AMRAAM (AIM-120) umbes 1,5 miljonit eurot. Võrdluseks maksab Yle andmetel maapealse õhutõrjesüsteemi IRIS-T rakett 400 000 eurot ja Ukrainas toodetud püüdurdroon Sting veidi üle 2000 euro. Need on ajakirjanike hinnangud, mitte valitsuste arvud, ja mudel neid kokku ei liida.</p>'
    + '<h3>Eesti enda vahendid</h3>'
    + '<p>Peaministri sõnul oli kaitseväel 2026. aasta märtsis droonide avastamiseks ja tõrjeks 12,7 mm kuulipildujad, 23 mm õhutõrjekahurid ning õhutõrjeraketid Piorun ja Mistral; droonitõrjesse investeeritakse üle 200 miljoni euro. Esimene keskmaa õhutõrjesüsteemi IRIS-T SLM tuliüksus jõudis Ämarisse 22. juunil 2026, ülejäänud kaks on oodata 2027. aastal. Kaitseminister on öelnud, et Eesti suudaks järgmise nelja aasta jooksul hankida droonide tõrjeks kergeid reaktiivlennukeid, pigem viis kui viiskümmend.</p>',
  src: ['yleCost', 'michal0330', 'ewIris', 'heremJets']
};

export function defenceSources() { return [...new Set([...SHOOTDOWNS.flatMap((s) => s.src), ...DEFENCE.src])]; }
