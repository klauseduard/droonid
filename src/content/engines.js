// The mode «Mootor» of «Droonitüübid»: the piston engine with a propeller and the jet engine side by side. Text of this
// overview, written by a language editor from checked facts; drawn by src/app/engines.js and src/app/cutaway.js.
//
// What the drawings rest on: the parts of the engines and their order, NASA's pages below; one flash in each turn and
// ports in the cylinder wall, a two-stroke engine (Energy Education), which is what the sources name for Geran-2 and
// Gerbera; the rows of blades, https://www.nasa.gov/aeronautics/aeronautics-stem/bga/compressors/, which also says that
// small turbojets often have a compressor of the other, centrifugal kind, so the drawing claims no type.

export const ENGINES = {
  mode: 'Mootor',
  // the fastest drone of the two lanes, km/h: the arrows at the noses are drawn on its scale
  speedMax: 600,
  hint: 'Mõlemad mootorid lükkavad õhku taha ja see viib drooni edasi. Droonid on joonistatud pealtvaates.',
  play: 'Kuula',
  stop: 'Peata',
  note: 'Üldistatud skeem. Drooni ees oleva noole pikkus näitab suurimat kiirust, õhuvoolu nooled on tinglikud. Heli on sünteesitud ega ole ühegi drooni salvestis.',
  // kmh: the slowest and the fastest figure of models.js for the lane, FP-1 and Geran-2, Geran-3 and Geran-5
  // (test/engines.test.js compares them); speed: how they are written, a string for each line of the label
  lanes: {
    piston: {
      name: 'Kolbmootor ja propeller',
      who: 'enamik kaugmaa ründedroone, näiteks Geran-2',
      kmh: [140, 185],
      speed: ['140 kuni', 'üle 185'],
      heat: 'kuuma heitgaasi on vähe',
      air: 'palju õhku, aeglane juga',
      sound: '<b>Põrin.</b> Kütus põleb silindris sähvatus sähvatuse järel.',
      listen: 'Kuula: kolbmootor',
      say: 'Kolbmootoriga droon pealtvaates. Silindris sähvatab põlev kütus. Lai propeller lükkab taha palju õhku, kuid aeglaselt. Mootorist väljub väike juga kuuma heitgaasi. Drooni kiirus on 140 kuni üle 185 km/h.'
    },
    jet: {
      name: 'Reaktiivmootor',
      who: 'reaktiivdroonid, näiteks Geran-3 ja Geran-5',
      kmh: [300, 600],
      speed: ['300–600'],
      heat: 'kogu juga on kuum',
      air: 'vähem õhku, väga kiire juga',
      sound: '<b>Kohin.</b> Kütus põleb ühtlase leegiga.',
      listen: 'Kuula: reaktiivmootor',
      say: 'Reaktiivmootoriga droon pealtvaates. Õhk siseneb eest torusse, kus põleb pidev leek. Tagant väljub kitsas, väga kiire ja üleni kuum juga. Drooni kiirus on 300–600 km/h.'
    }
  },
  // the cutaways: the labels of the parts, a caption, and the description for a screen reader
  cut: {
    title: 'Mis toimub mootori sees',
    run: 'Vaata aegluubis',
    halt: 'Peata',
    step: 'Järgmine hetk',
    slow: 'Tegelikult käivad mootorid palju kiiremini.',
    piston: {
      name: 'Kolbmootori läbilõige',
      text: 'Iga sähvatuse järel surub kuum gaas kolvi alla ja väljub siis pahvakuna. Kolb pöörab väntvõlli ja koos sellega propellerit.',
      parts: { cylinder: 'silinder', piston: 'kolb', rod: 'keps', crank: 'väntvõll', prop: 'propeller', inlet: 'sisselaskeava', exhaust: 'väljalaskeava' },
      say: 'Kolbmootori lihtsustatud läbilõige. Ülal on silinder ja selles kolb. Kolvi kohal sähvatab põlev kütus. Keps ühendab kolvi väntvõlliga, mille otsas on propeller. Paremalt tuleb sisselaskeava kaudu silindrisse õhu ja kütuse segu, vasakult väljub väljalaskeava kaudu kuum heitgaas.'
    },
    jet: {
      name: 'Reaktiivmootori läbilõige',
      text: 'Kompressor surub õhu kokku, pidev leek kuumutab seda ja kuum gaas väljub düüsist kiire joana. Teel düüsini paneb gaas pöörlema turbiini, mis käitab kompressorit.',
      parts: { inlet: 'õhuvõtuava', compressor: 'kompressor', chamber: 'põlemiskamber', turbine: 'turbiin', shaft: 'võll', nozzle: 'düüs' },
      say: 'Reaktiivmootori lihtsustatud läbilõige. Õhk siseneb paremalt õhuvõtuava kaudu, kompressor surub selle kokku ja põlemiskambris põleb pidev leek. Kuum gaas paneb turbiini pöörlema ja väljub vasakult düüsi kaudu. Turbiin käitab võlli kaudu kompressorit.'
    }
  },
  panel: {
    title: 'Propeller säästab kütust, reaktiivmootor lisab kiirust',
    html: '<h3>Miks on üks droon aeglane ja teine kiire?</h3>'
      + '<p>Mootor lükkab drooni edasi ainult seni, kuni õhujuga drooni taga on kiirem kui droon ise. Siin võrreldud droonidel annab propeller õhule kiirust juurde vähe, reaktiivmootor aga palju. Seepärast jätkub reaktiivmootoril jõudu ka suurel kiirusel. Propeller on seevastu säästlikum: kui lükata palju õhku aeglaselt, kulub kütust vähem.</p>'
      + '<p>Vene droonidel Geran-2 ja Geran-3 on analüütik H\u00a0I\u00a0Suttoni sõnul sama kere, kuid kiirem Geran-3 ei lenda nii kaugele. Kolbmootoriga Geran-2 lendab üle 185 km/h, reaktiivmootoriga Geran-3 lendas Ukraina sõjaväeluure andmetel 300–370 km/h.</p>'
      + '<h3>Miks üks põriseb ja teine kohiseb?</h3>'
      + '<p>Sähvatused järgnevad silindris üksteisele nii kiiresti ja ühtlaselt, et nende heli sulab kõrvas üheks madalaks põrinaks. Sellele lisandub propelleri heli. Reaktiivmootoris sellist rütmi ei ole. Kohin tekib mootori taga, kus kuum juga keereldes välisõhuga seguneb.</p>'
      + '<p class="ui note">Helinäited kõlavad sama valjult, sest ülevaate koostamisel ei leitud andmeid selle kohta, kumb droon on valjem.</p>'
      + '<h3>Miks soojusjälg erineb?</h3>'
      + '<p>Kolbmootori vähene heitgaas seguneb rohke jaheda õhuga, mille propeller taha lükkab. Reaktiivmootoris kuumeneb kogu õhk, mis drooni edasi viib.</p>'
      + '<p>Kaitseminister Martin Herem kirjutas, et rakett, mis on mõeldud üle 250-kraadise soojusjäljega sihtmärgi jaoks, ei ole külmema drooni vastu tõhus. Allikad ei ütle, kui kuumad need droonid on.</p>'
      + '<p class="basis"><b>Allikas ja oletus</b> Mootorite tööd on siin selgitatud NASA ja Calgary ülikooli õppematerjalide järgi, sõnastus on selle ülevaate oma. Kiirused on pärit droone kirjeldavatest allikatest.</p>',
    src: ['nasaThrust', 'nasaPropeller', 'nasaPropulsion', 'nasaTurbojet', 'nasaOtto', 'nasaChevrons', 'nasaIce', 'eduTwoStroke', 'herem', 'huttonGeran', 'milGeran3', 'fpSite', 'kp23', 'hurGeran5']
  },
  // part 8 of «Drooni sees» (mechanism.js), whose button opens this mode
  part: 'Enamikul kaugmaa ründedroonidest on kolbmootor ja propeller, osal reaktiivmootor.',
  open: 'Võrdle mootoreid'
};
