// How Latvia, Lithuania, Finland and Poland warn their residents of drones. Text of this model, from the sources
// named in each block (checked against the pages on 5 December 2026). Shown in the tab «Ohuteavitus».

export const NEIGHBOURS = {
  title: 'Naaberriikides',
  lead: '<p>Läti ja Leedu hoiatavad droonide eest välkteavitusega ehk mobiilsidevõrgu teatega, mis jõuab kõigisse piirkonnas olevatesse telefonidesse. Soome võttis sellise süsteemi kasutusele 2026. aasta novembris, Poola kavatseb seda teha 2027. aasta teisel poolel. Klõpsa riigil, et lugeda lähemalt.</p>',
  countries: [
    { id: 'lv', name: 'Läti',
      html: '<p>Läti relvajõud hoiatavad elanikke välkteavitusega nendes omavalitsustes, mida oht võib puudutada. Alates 23. maist 2026 on hoiatusel kaks taset. Kollane «Iespējams apdraudējums gaisa telpā» (võimalik oht õhuruumis) on teadmiseks: teate järgi ei ole praegu vaja midagi muud teha. Oranž «Apdraudējums gaisa telpā» (oht õhuruumis) kutsub minema siseruumi, vähemalt kahe seina taha. Ohu lõpust antakse eraldi teade.</p>'
        + '<p>19. mail 2026, enne kahetasemelist korda, sai hoiatuse üheksa omavalitsust Krāslavast Valmierani. Relvajõudude andmetel lõpetati hoiatus seitsmes neist kell 13.36 ning Krāslavas ja Ludzas kell 14.02.</p>'
        + '<p>7. mail 2026 lendas Venemaa suunalt Läti õhuruumi vähemalt kolm drooni ja kaks neist kukkus Rēzekne naftahoidlasse. Elanikud said hoiatuse alles siis, kui droon oli juba hoidlasse kukkunud. Läti siseministri sõnul oleks saanud neid varem hoiatada. Läti peaminister nimetas juhtumi lahendamist mitterahuldavaks.</p>',
      src: ['lvAlert', 'nbs0519', 'vpRezekne0805', 'lsmPudans0705', 'lsmKozlovskis1205', 'bnnRezekne'] },
    { id: 'lt', name: 'Leedu',
      html: '<p>Leedus otsustab hoiatuse saatmise kaitsevägi. Tuletõrje- ja päästeamet saadab selle telefonidesse nendes maakondades, mille kaitsevägi nimetab. Tasemeid on neli:</p>'
        + '<ul><li>kollane «Tikėtinas oro pavojus» (tõenäoline õhuoht): vali välja varjumiskoht, kuid sinna ei pea veel minema;</li>'
        + '<li>punane «Oro pavojus» (õhuoht): mine kohe varjumiskohta;</li>'
        + '<li>kollane pärast punast: jää varjumiskohta;</li>'
        + '<li>valge «Oro pavojaus nėra» (õhuohtu ei ole): võid varjumiskohast lahkuda.</li></ul>'
        + '<p>Punase taseme korral võidakse kasutada ka sireene, kuid see otsustatakse iga kord eraldi.</p>'
        + '<p>13. juunil 2026 hoiatati Vilniuse piirkonna elanikke drooni eest, kuid riikliku kriisijuhtimiskeskuse teatel oli radaril nähtud objekt tõenäoliselt ilmaõhupall. 13. septembril hoiatati Vilniuse ja selle lähiümbruse elanikke taas ning hiljem teatas keskus, et tegu oli ilmaõhupalliga.</p>'
        + '<p>15. septembril 2026 umbes kell 0.10 said hoiatuse Vilniuse maakonna ja peagi ka Kaunase maakonna elanikud. Umbes kell 0.20 tulistasid Itaalia hävitajad drooni alla ja kell 0.30 hoiatus tühistati.</p>'
        + '<p>Leedu kaitseministri sõnul lendas droon 18. oktoobril 2026 Poola poolt Leetu, kuid hoiatuse said ainult Põhja-Leedu elanikud. Minister nimetas seda vastuvõetamatuks.</p>',
      src: ['lrtLevels', 'lrt0520', 'lrtSirens', 'lrtPall1306', 'bnsPall1306', 'eltaPall1309', 'lrt0915', 'lrt1018'] },
    { id: 'fi', name: 'Soome',
      html: '<p>Soomes annab drooniohu korral ohuteate (soome keeles vaaratiedote) siseministeeriumi päästeasutus. 15. mail 2026 öösel sai ohuteate Uusimaa ja inimestel paluti minna siseruumi. Kell 7.06 teatati, et oht on möödas.</p>'
        + '<p>Osa rakenduse 112 Suomi kasutajaid ei saanud teadet üldse ja teade ohu lõpust ilmus rakendusse alles kell 7.52. Välkteavituse FI-Alert võttis Soome kasutusele 2026. aasta novembris ja esimene üleriigiline katse oli 17. novembril.</p>',
      src: ['helDrone', 'yle0515', 'fiAlert'] },
    { id: 'pl', name: 'Poola',
      html: '<p>Poolas saadab valitsuse julgeolekukeskus RCB hoiatuse SMS-ina kõigile, kes on ohupiirkonnas, olenemata mobiilsideoperaatorist. Väikseim piirkond, kuhu hoiatust saab saata, on maakond (powiat). Lisaks kasutatakse sireene.</p>'
        + '<p>Alates 2026. aasta septembrist on SMS-hoiatusel kolm teksti: Venemaa õhurünnak Ukraina kohal, mille ajal Poola lennuvägi tegutseb; massiivne õhurünnak Lääne-Ukrainale; otsene oht Poolale, «Zagrożenie atakiem z powietrza. Znajdź bezpieczne miejsce» (õhurünnaku oht, leia ohutu koht). Tekstid räägivad õhurünnakust, mitte droonidest. 16. oktoobril 2026 said esimese teksti näiteks paljud Lublini vojevoodkonna maakonnad.</p>'
        + '<p>30. juulil 2026 kukkus Lublini vojevoodkonda Venemaa tiibrakett. Elanikke hoiatati ainult sireenidega ja SMS-i ei saadetud. Välkteavituse kasutuselevõtt on kavas 2027. aasta teisel poolel.</p>',
      src: ['plRcb', 'plPowiat', 'plTexts', 'rmf1016', 'kprm0730', 'plCb'] }
  ]
};

export function neighbourSources() { return NEIGHBOURS.countries.flatMap((c) => c.src); }
