// What a reader should do on finding a drone or parts of one, and on seeing or hearing a drone: the official
// instructions of Päästeamet and of the Government's crisis portal kriis.ee, checked on 6 and 25 December 2026. The text keeps
// to their wording. It gives no safe distance in metres and no advice to photograph, because no official text gives a
// distance and kriis.ee asks people not to photograph a fallen drone.

export const SAFETY = {
  found: {
    title: 'Kui leiad drooni või selle osi',
    html: '<p>Päästeameti juhise järgi tuleb alla kukkunud drooni või selle tükkide puhul käituda samamoodi nagu lõhkekeha leidmisel, sest iga tundmatu objekt võib olla ohtlik.</p>\n<ul class="steps">\n<li>Ära mine lähedale ning ära puutu ega liiguta eset.</li>\n<li>Helista kohe <a href="tel:112">112</a> ja anna võimalikult täpne nii enda kui ka leitud eseme asukoht.</li>\n<li>Liigu objektist eemale, hoiata ka läheduses viibivaid inimesi ja ära lase kedagi leitud eseme lähedusse.</li>\n<li>Ära tee alla kukkunud droonist pilte ega jaga infot sotsiaalmeedias.</li>\n<li>Ära jaga objekti asukohta sotsiaalmeedias: nii väldid uudishimulike kogunemist sündmuskohale ja vähendad ohtu teistele inimestele.</li>\n</ul>\n<p>Teata ka siis, kui sa ei ole kindel, mis esemega on tegu: Päästeameti demineerimiskeskuse juhataja sõnul oskab täpse hinnangu anda spetsialist. Päästeameti lõhkekehajuhendi järgi helistajat ei karistata, kui ese ei osutu ohtlikuks. Päästeameti teatel võib droonitükke leida nii maismaal ja randades kui ka meres ja siseveekogudes. Ülevaate koostamisel ei leitud ühtegi ametlikku juhist, mis annaks ohutu kauguse meetrites.</p>',
    src: ['paasteDroon2711', 'kriisDroonioht', 'paasteMuudid']
  },
  seen: {
    title: 'Kui näed või kuuled drooni',
    html: '<p>Kriis.ee juhiste järgi tuleb iga kahtlase lennuobjekti puhul hinnata õhuohtu ja käituda ettevaatlikult ka siis, kui ametlikku hoiatust ei ole. Kui kuuled taevas võrri või mopeedi häält, aga ei näe pimedal ajal midagi, võib suure tõenäosusega olla tegu ründedrooniga.</p>\n<ul class="steps">\n<li>Veendu oma ohutuses: vajadusel liigu kiiresti lähimasse siseruumi, võimalikult madalale ning eemale ustest ja akendest.</li>\n<li>Kui oled looduses, otsi Päästeameti juhise järgi looduslik barjäär, näiteks kraav, vall või tihedam mets, ja varju selle taha. Ära jää lagedale. Kui muud võimalust ei ole, heida pikali ja kaitse pead kätega.</li>\n<li>Helista kohe <a href="tel:112">112</a>, teata asukoht ja anna edasi nii palju detaile, kui kuuled või näed.</li>\n</ul>\n<p>Lisateavet olukorra kohta saab <a href="https://www.kriis.ee/">kriis.ee</a> veebilehelt ja riigiinfo telefonilt <a href="tel:1247">1247</a>.</p>',
    src: ['kriisDroonioht', 'paasteEeAlarm']
  },
  /** The short form for the term «rusud», which opens where a text mentions wreckage. */
  term: '<p>Päästeameti juhise järgi tuleb drooni tükkide puhul käituda samamoodi nagu lõhkekeha leidmisel, sest iga tundmatu objekt võib olla ohtlik. Ära mine lähedale ega puutu neid, helista kohe 112 ja anna täpne asukoht, liigu eemale ja hoiata teisi. Ära tee pilte ega jaga infot ega asukohta sotsiaalmeedias.</p>'
};
