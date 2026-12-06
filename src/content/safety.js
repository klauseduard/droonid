// What a reader should do on finding a drone or parts of one, and on seeing or hearing a drone: the official
// instructions of Päästeamet and of the Government's crisis portal kriis.ee, checked on 6 December 2026. The text keeps
// to their wording. It gives no safe distance in metres and no advice to photograph, because no official text gives a
// distance and kriis.ee asks people not to photograph a fallen drone.

export const SAFETY = {
  found: {
    title: 'Kui leiad drooni või selle osi',
    html: '<p>Päästeameti ja kriis.ee juhiste järgi tuleb alla kukkunud drooni või selle tükkide puhul käituda samamoodi nagu lõhkekeha leidmisel, sest need võivad sisaldada plahvatusohtlikke osi.</p>'
      + '<ul class="steps">'
      + '<li>Ära mine lähedale ning ära puuduta ega liiguta eset.</li>'
      + '<li>Helista kohe 112 ja ütle võimalikult täpselt, kus oled sina ja kus on leitud ese.</li>'
      + '<li>Liigu ohutusse kaugusesse, hoiata läheduses olijaid ja ära lase kedagi eseme lähedale.</li>'
      + '<li>Ära tee droonist pilte ega jaga selle asukohta sotsiaalmeedias, et sündmuskohale ei koguneks uudishimulikke.</li>'
      + '</ul>'
      + '<p>Teata ka siis, kui sa ei ole kindel, mis esemega on tegu: päästeameti demineerimiskeskuse juhataja sõnul oskab täpse hinnangu anda ainult spetsialist. Päästeameti lõhkekehajuhendi järgi helistajat ei karistata, kui ese ei osutu ohtlikuks. Mereväe ülema sõnul võib droonitükke leida nii maismaal, randades kui ka meres või siseveekogudes. Ohutut kaugust meetrites ametlikud juhised ei anna.</p>',
    src: ['paasteDroon2711', 'kriisDroonioht', 'paasteMuudid']
  },
  seen: {
    title: 'Kui näed või kuuled drooni',
    html: '<p>Kriis.ee juhiste järgi tuleb iga kahtlase lennuobjekti puhul olla ettevaatlik ka siis, kui ametlikku hoiatust ei ole. Kui pimedal ajal kostab taevast võrri või mopeedi häält, võib see suure tõenäosusega olla ründedroon.</p>'
      + '<ul class="steps">'
      + '<li>Veendu esmalt oma ohutuses: liigu vajaduse korral kiiresti lähimasse siseruumi, võimalikult madalale ning eemale ustest ja akendest.</li>'
      + '<li>Kui oled looduses, otsi päästeameti juhise järgi kraav, vall või tihedam mets ja varju selle taha; ära jää lagedale.</li>'
      + '<li>Seejärel helista 112, teata asukoht ja kirjelda, mida nägid või kuulsid.</li>'
      + '</ul>'
      + '<p>Lisateavet olukorra kohta saab kriis.ee veebilehelt ja riigiinfo telefonilt 1247.</p>',
    src: ['kriisDroonioht', 'paasteEeAlarm']
  },
  /** The short form for the term «rusud», which opens where a text mentions wreckage. */
  term: '<p>Päästeameti ja kriis.ee juhiste järgi võivad drooni tükid sisaldada plahvatusohtlikke osi. Ära mine lähedale ega puuduta neid, helista kohe 112 ja ütle täpne asukoht, liigu eemale ja hoiata teisi. Ära tee pilte ega jaga asukohta sotsiaalmeedias.</p>'
};
