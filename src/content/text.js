// Estonian text of the model: view descriptions, scenario descriptions, the wording of events.
// New public text needs the author's approval before a public release. The incident notes are in incidents.js.

/** hh:mm from seconds. */
export function hm(t) {
  const m = Math.floor(t / 60);
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
}

import { AS_OF } from './share.js';
import { UPDATES, addressOf } from './updates.js';
import { ROUGE_TRACK, SENSORS, SENSORS_PLAN } from './sensors.js';

// Background texts that open on request under the commentary of the border scene.
const SENSORS_MORE = `${SENSORS_PLAN}<details class="more"><summary>Taust: millega veel droone avastatakse</summary><div>${SENSORS.html}</div></details><details class="more"><summary>Näide: Rõuge droon ja katkev radarijälg</summary><div>${ROUGE_TRACK.html}</div></details>`;

// A link to the topic that explains these flights from inside the drone, in the reading view «Selgitused».
const NAV_MORE = '<p class="ui"><button type="button" class="btn" data-topic="sees">Drooni sees</button> Sama lend drooni seest vaadatuna.</p>';

const box = (yes, no, noLabel = 'Oletus') =>
  `<div class="ev-box"><p class="y"><b>Allikate järgi</b><span>${yes}</span></p><p class="n"><b>${noLabel}</b><span>${no}</span></p></div>`;

/**
 * The first view's list of the reader's questions (the author's decision after a UX review, 13.12.2026): each button
 * opens the view that answers its question best, so that a first-time reader sees what else the page holds. go: the
 * attribute that the panel wires, and its value; the tag says what opens.
 */
export const QUESTIONS = {
  heading: 'Mida tahad teada?',
  items: [
    { q: 'Kas keegi sihtis Eestit?', t: 'Kaitseminister Martin Heremi hinnangul mitte: Ukraina droonid satuvad siia tahtmatult. Ukraina välisministeerium väidab, et Venemaa suunab droone Balti riikidesse sihilikult, kuid seni ei ole seda tõendatud.', tag: 'vastus', go: ['data-recent', 'teema:suudistused|droonid satuvad siia tahtmatult'] },
    { q: 'Kuhu droonid teel olid?', t: 'Sihtmärgid Soome lahe ääres ja juhtumid Lõuna-Soomes.', tag: 'kaart', go: ['data-map', 'laht'] },
    { q: 'Miks droonid kursilt kõrvale kalduvad?', t: 'Vali, mis drooniga teel juhtub, ja vaata väikesel kaardil, kuhu ta lendab.', tag: 'näidislend', go: ['data-topic', 'kulg'] },
    { q: 'Miks droone alati alla ei tulistata?', t: 'Kaitseminister Martin Heremi sõnul on droonid siin enamasti vaid minuteid ja madalal näeb radar neid katkendlikult. Kaitseväe sõnul jääb lask tegemata, kui rakett või rusud võivad tabada inimesi.', tag: '3D', go: ['data-map', 'piiriala'] },
    { q: 'Kuidas üks droon siiski alla tulistati?', t: '19. mail Põltsamaa kohal: rekonstruktsioon kaardil.', tag: 'lend', go: ['data-scenario', 'mai19'] },
    { q: 'Millega Eesti droone tõrjub?', t: 'Eesti vahendid, allatulistamised Balti riikide, Poola ja Soome kohal ning kulud.', tag: 'joonis', go: ['data-topic', 'torje'] },
    { q: 'Mida teha, kui näed drooni või selle rususid?', t: 'Mida ohuteavitus tähendab ja kuidas käituda.', tag: 'juhis', go: ['data-pane', 'ohuteavitus#safety-seen'] },
    { q: 'Mida Venemaa väidab ja mis on tõendatud?', t: 'Venemaa väidetest, et Balti riigid avasid oma õhuruumi Venemaa ründamiseks. Väited ja vastused neile kronoloogilises järjekorras.', tag: 'ajajoon', go: ['data-topic', 'suudistused'] },
    { q: 'Kas Eestisse on sattunud ka Vene droone?', t: 'Ülevaate koostamisel ei leitud kinnitust, et mõni Vene droon oleks olnud Eesti õhuruumis. Lätti, Leetu ja Poola on nende riikide andmetel Vene droone jõudnud.', tag: 'kaart', go: ['data-origin-only', 'ru'] },
    { q: 'Mis droonid need on?', t: 'Ülesanded, suurused, joonised ja võrdlus.', tag: 'joonis', go: ['data-topic', 'tyybid'] }
  ],
  bg: {
    heading: 'Taust',
    items: [
      { q: 'Mis suunast Ukraina droonid Soome lahe sihtmärkidele lähenevad?', t: 'Üldine suund kaitseväe avaldatud joonise järgi ning Venemaa õhutõrje ja segamine.', tag: 'kaart', go: ['data-map', 'regioon'] },
      { q: 'Kas droone satub ka teistesse riikidesse?', t: 'Juhtumid teistes riikides 2022–2026: Ukraina ja Vene droonid ning need, mille päritolu ei ole teada.', tag: 'kaart', go: ['data-map', 'euroopa'] },
      { q: 'Mis toimub Venemaa sõjas Ukraina vastu?', t: 'Okupeeritud ala ning Venemaa ja Ukraina droonirünnakud kaardil.', tag: 'kaart', go: ['data-map', 'ukraina'] }
    ]
  }
};
const qItems = (list) => '<ul>' + list.map((x) => `<li><button type="button" class="q" ${x.go[0]}="${x.go[1]}"><span class="q-q">${x.q}</span>`
  + `<span class="q-t">${x.t}</span><span class="q-tag">${x.tag}</span></button></li>`).join('') + '</ul>';
/** «Viimati lisatud» on the first view, after the questions (a newcomer's test, 25.12.2026): the entries of src/content/updates.js marked `first`, and a link to them all. */
const recentList = () => `<nav class="recent" aria-labelledby="recent-h"><h3 id="recent-h">${UPDATES.recent}</h3><ul>`
  + UPDATES.items.filter((x) => x.first).map((x) => `<li><button type="button" data-recent="${addressOf(x)}"><span class="d">${x.date}</span> <span class="t">${x.t}</span></button></li>`).join('')
  + `</ul><p><button type="button" class="kicker-link" data-updates>${UPDATES.all}</button></p></nav>`;
const questionList = () => `<nav class="qlist" aria-labelledby="qlist-h"><h3 id="qlist-h">${QUESTIONS.heading}</h3>${qItems(QUESTIONS.items)}`
  + `<h4>${QUESTIONS.bg.heading}</h4>${qItems(QUESTIONS.bg.items)}</nav>`;

/** The page's header and first screen: the lede that a phone shows under the title on the first view, the link that
 *  opens the notice again, and the map's hints for two-finger moves on a narrow screen (MapLibre's locale keys). */
/** A real alert as a phone showed it, for the tab «Ohuteavitus»: the text from ERR's photo of 3.5.2026, letter for
 *  letter («ö» where Estonian has «õ»). The caption: fifty-fifth language pass. */
export const ALERT_SMS = {
  text: 'Kaitsevägi: Vöimalik droonidest tuleneb öhuoht Ida-Virumaal. Drooni nähes varjuge. Lisainfo kriis.ee ja 1247.',
  caption: 'Sellise teate said ohupiirkonnas viibijad Ida-Virumaal 3. mai 2026 varahommikul (ERR, 03.05.2026). ERR-i artiklis on teate tekstis «õ» asemel «ö».'
};

/** The table of contents and the Back button of the header (the author's decision, 13.12.2026). A draft until the
 *  editor's pass. */
export const CONTENTS = {
  link: 'Sisukord',
  title: 'Sisukord',
  intro: 'Kõik vaated ühes loendis. Linnukesega on märgitud vaated, mida oled selles brauseris juba avanud.',
  seen: 'avatud',
  close: 'Sulge',
  back: '‹ Tagasi',
  backAria: 'Tagasi eelmisse vaatesse',
  home: 'Avalehele'
};

export const LANDING = {
  /** The line at the top of the page. */
  updated: (date) => `täiendatud ${date}`,
  /** Two ways on for a reader who comes with a worry: the official page, and the guide of this one. */
  alertRow: '<a href="https://www.kriis.ee/" rel="noopener">Kas on oht? Ametlik info: kriis.ee</a> <button type="button" data-pane="ohuteavitus#safety-seen">Näed või leiad drooni? Juhised</button>',
  lede: 'Kaitseväe hinnangul on Venemaa sihtmärke ründavaid Ukraina droone Eesti õhuruumi sattunud peamiselt Venemaa elektroonilise sõjapidamise tagajärjel.',
  about: 'Projektist',
  gestures: {
    'CooperativeGesturesHandler.MobileHelpText': 'Kaardi liigutamiseks kasuta kahte sõrme',
    'CooperativeGesturesHandler.WindowsHelpText': 'Kaardi suurendamiseks hoia all Ctrl-klahvi ja keera hiireratast',
    'CooperativeGesturesHandler.MacHelpText': 'Kaardi suurendamiseks hoia all ⌘ ja keera hiireratast'
  }
};

/**
 * The background views, the items that the menus list under «Taust», begin with one line that says how the view relates
 * to the drones in Estonian airspace (the author's decision, 13.12.2026). An empty line means the view's own first
 * sentence does it.
 */
export const BRIDGE = {
  euroopa: '',
  ukrainaMap: 'Eestisse eksinud Ukraina droonid on osa õhusõjast Venemaa sõjas Ukraina vastu. Kaart näitab, milliste Ukraina oblastite kohal oli Ukraina õhuväe teatel Venemaa droone ja rakette ning milliste Venemaa piirkondade kohal, samuti okupeeritud Krimmi kohal, tulistati Venemaa kaitseministeeriumi teatel alla Ukraina droone.',
  sees: 'Siin on samad näidislennud, mis näitavad kaardil, kuidas droon võib Eesti õhuruumi eksida, nüüd drooni seest vaadatuna.',
  ukrainaTopic: 'Eestisse eksinud Ukraina droonid on osa õhusõjast Venemaa sõjas Ukraina vastu; siin on selle õhusõja ulatus kuude kaupa.',
  lt2609: 'See juhtum on siin võrdluseks: drooni tulistas alla Balti õhuturbe hävitaja, nagu 19. mail Eesti kohal.',
  // the reconstruction's own last sentence, moved to the top, where a reader who stops early still sees it
  lt2507: 'See juhtum on siin võrdluseks: madalal lendavat drooni on raske näha, kelle oma see ka ei oleks, ja selles võib olla lõhkeainet.'
};
export const bridge = (key) => (BRIDGE[key] ? `<p class="bridge">${BRIDGE[key]}</p>` : '');

export const VIEWS = {
  euroopa: {
    title: 'Sama juhtub teistes riikides, mis ise ei sõdi',
    html: `<p>Eesti ei ole ainus. Alates 2022. aastast on selle sõja droone kukkunud või lennanud vähemalt kümnesse riiki, mis ise sõjas ei osale. Läänemere ääres on need 2026. aastal olnud peamiselt Ukraina droonid, mis kalduvad kõrvale teel Venemaa sihtmärkideni. Poolas ja Musta mere ääres on need peamiselt Vene droonid, mis ründavad Ukrainat.</p>
<p>Lisaks on mitmes Lääne-Euroopa riigis teatatud droonidest lennujaamade ja sõjaväebaaside kohal. Nende päritolu ei ole kindlaks tehtud. Kopenhaageni ja Oslo puhul ei suutnud politsei tuvastada sedagi, kas droone üldse oli. Teadmata päritolu juhtumid on kaardil eraldi märgiga.</p>
<p>Loendis on ka raketid, mis on lennanud Poola õhuruumi või kukkunud Poola ja Moldova territooriumile. Raketina on märgitud ka lennuvahend, mille Soome hävitaja 23. detsembril 2026 alla tulistas: Soome valitsuse teatel oli see väga tõenäoliselt Venemaa tiibrakett H-101. Samuti on loendis laevad, mida droonid on tabanud Mustal merel Rumeenia ja Bulgaaria lähedal, ning Vene kaubalaev, mida Ukraina ründas 21. novembril 2026 Soome lahel. Rakett on kaardil kolmnurk ja laev paadikujuline märk. Värv näitab päritolu nagu droonidelgi.</p>
<p>Vali märk kaardilt, ajajoonelt või loendist. Iga märk on üks juhtum või juhtumite rühm.</p>`,
    after: box('Iga juhtumi juures on nimetatud allikas, enamasti ametiasutuse teade või uudis. Lisaks on läbi vaadatud kaks ingliskeelse Vikipeedia artiklit. Üks neist on loend õhuruumi rikkumistest riikides, mis ise ei sõdi, teine käsitleb 2026. aasta droonijuhtumeid Balti riikides ja Soomes. Päritolu on märgitud nii, nagu selle on nimetanud vastava riigi ametivõimud või allikas.',
      'Kaardil on valik avalikes allikates kirjeldatud juhtumeid, mitte täielik loend. Rumeenias ja Moldovas on juhtumeid kümneid ning kaardil on neist vaid mõni. Asukohad on ligikaudsed. Vikipeedia kirjeid tasub enne edasikasutamist algallikast üle kontrollida. Viimane juhtum kaardil on 23. detsembrist 2026. Vikipeedia artiklid on viimati läbi vaadatud 20. detsembril 2026.', 'Lihtsustatud'),
    src: ['wList', 'wBalt', 'ne']
  },
  eesti: {
    title: 'Ukraina droonid on eksinud Eesti õhuruumi',
    // the first view: what happened and why, the reader's questions, then the scale as one dated figure and the map, so
    // that the questions begin on the panel's first screen of a laptop and one short swipe down on a phone
    html: `<p class="standfirst">Venemaa sihtmärkide poole teel olnud Ukraina kaugdroonid on korduvalt eksinud Eesti õhuruumi, kaitseväe hinnangul peamiselt Venemaa elektroonilise sõjapidamise, sealhulgas satelliitsignaalide segamise tõttu.</p>
${questionList()}
${recentList()}
<p>Kaitseminister Martin Herem kirjutas detsembri algul, et sel aastal on Ukraina droonid Eesti õhuruumi sisenenud kaheteistkümnel päeval, enamasti minutiteks. Kokku on neid olnud 39 ja kuus neist on Eesti territooriumile kukkunud. Üks neist kuuest, Aakre droon, kukkus ERR-i ja prokuratuuri andmetel juba 24. augustil 2025. Mitmel neist kaheteistkümnest päevast rünnati Soome lahe ääres asuvat Ust-Luga naftasadamat, mis on Eesti piirist umbes 30 kilomeetri kaugusel.</p>
<p>Kaardil on 12 juhtumit, mille kuupäev ja vähemalt umbkaudne koht on teada: 11 juhtumit 2026. aastast ja Aakre 2025. aastast. Aastatest 2022–2024 ei leitud ülevaate koostamisel avalikest allikatest ühtegi juhtumit, kus sõjaline droon oleks sisenenud Eesti õhuruumi või kukkunud Eestisse. Kõiki 39 drooni kaart ei näita, sest kaitseminister ei nimeta, mitu drooni igal päeval sisenes. Ta ei loetle ka kõiki päevi: 21. ja 27. novembri juhtum on tõenäoline: see järeldub päevade koguarvust ja kaitseväe ohuteavitustest. Eesti juhtumite allikad on viimati läbi vaadatud ${AS_OF}, hilisem juhtum võib kaardilt puududa. Vali juhtum ajajoonelt või kaardilt. Sinakasroheline katkendjoon merel on territoriaalmere piir: selleni ulatub Eesti õhuruum.</p>
<p>Ülevaade on isiklik projekt, mitte ametlik väljaanne; lähemalt vahekaardil «Allikad».</p>`
      + box('Kohad ja kuupäevad: kaitseminister, ERR 02.12.2026. Aakre kuupäev: ERR ja prokuratuur. 3. mai ja 1. septembri juhtum: kaitsevägi ERR-i vahendusel. Juhtumite kirjeldused: iga juhtumi juures nimetatud allikad.',
        'Märkide asukohad on küla või piirkonna täpsusega. Katkendliku kontuuriga juhtumite puhul nimetavad allikad ainult järve, lahte või Eesti nurka, seega on märgi koht umbkaudne.', 'Lihtsustatud'),
    src: ['kv0412', 'err1202', 'err1111', 'wBalt', 'errAakre', 'prok1223', 'osm', 'ne']
  },
  ukraina: {
    title: 'Ukraina ja Venemaa',
    html: `<p>Hall värv tähistab okupeeritud ala. See on joonistatud nende asulate põhjal, mis on VIINA andmebaasi järgi Venemaa kontrolli all. Selle ülevaate jaoks tehtud arvutuse järgi on see umbes 20 protsenti Ukraina territooriumist. Katkendjoon tähistab Krimmi, mille Venemaa annekteeris 2014. aastal, ja nelja oblastit, mille annekteerimisest Venemaa teatas 2022. aastal. Ikoonidega on märgitud õhusõjaga seotud paigad. Klõpsa ikoonil, ringil või alal, et lugeda lähemalt.</p><h3>Mobiilse interneti piirangud Venemaal</h3><p>The Moscow Times kirjutas 2026. aasta märtsis, et Venemaa piirab mobiilset internetti üha sagedamini, muuhulgas siis, kui kahtlustatakse droonirünnakut. Samal kuul hoiatas Leningradi oblasti kuberner drooniohu eest ja lisas, et mobiilne internet võib aeglustuda. Kremli pressiesindaja põhjendas piiranguid siis julgeoleku tagamisega. Meduza selgitas 2025. aasta novembris, et selliste piirangutega püütakse takistada Ukraina droone Venemaa mobiilsidevõrku kasutamast, kuid enamik kaugdroone lendab ilma mobiilsideta.</p>
<h3>Väljaspool kaarti</h3>
<p><b>Operatsioon «Ämblikuvõrk», 1. juuni 2025.</b> Ukraina droonid ründasid Venemaa sügavuses asuvaid lennubaase, ka Irkutski ja Murmanski oblastis. Ukraina kindralstaabi teatel tabati 41 lennukit; Meduza analüüsi järgi on foto- ja videotõenditega kinnitatud 10–13 lennuki kaotus.</p>
<p><b>Liibüa ja Mali.</b> 22. novembril 2026 tabati Liibüas Bengasi sadamas Vene korvetti Merkuri. Nii Ukraina julgeolekuteenistus SBU kui ka Liibüa idaosa ohvitserid teatasid, et seda ründasid Ukraina meredroonid. CNN kirjutas 2026. aasta septembris Ukraina allikatele viidates, et Ukraina droonispetsialiste on ka Liibüas ja Malis. Ukraina ametlikku kinnitust sellele ei leitud. Liibüa Tripoli valitsuse kaitseministeerium eitab, et Misrata baasi kohta on sõlmitud kokkulepe. Venemaa ja Mali süüdistavad Ukrainat Malis relvarühmituste toetamises; Ukraina välisministeerium lükkab süüdistused tagasi ja ütleb, et usaldusväärseid tõendeid ei ole esitatud.</p>
<p class="ui"><button type="button" class="btn" data-topic="ukraina">Droonisõda arvudes</button> Venemaa droonirünnakud kuude kaupa ja sõja hind.</p><p class="ui"><button type="button" class="btn" data-topic="nafta">Nafta ja sõda</button> Ukraina löögid naftasadamatele ja nende mõju.</p>`,
    src: ['viina', 'pbs1012', 'kiSpider', 'meduzaSpider', 'ifxBenghazi', 'apBenghazi', 'cnnAfrica', 'le360Libya', 'ifxMfaMali', 'mtSpb', 'mtPeskov', 'meduzaSim']
  },
  regioon: {
    title: 'Sihtmärgid on Eesti külje all',
    html: `<p>Ust-Luga sadam on Eesti piirist umbes 30 kilomeetri kaugusel ja Primorski sadam umbes 100 kilomeetri kaugusel. Ukraina lähimast punktist on Ust-Lugani umbes 860 kilomeetrit. Kui droon lendab 150 km/h, kulub tal selleks ligi kuus tundi.</p>
<p>Laiad violetsed nooled on kantud üle kaitseväe jooniselt ja tähistavad Ukraina droonide üldist suunda Venemaa sihtmärkide poole, mitte kindlaid lennuteid. Suuna on kaitsevägi järeldanud sellest, kus on Venemaa õhutõrjepositsioonid ja millises järjekorras antakse õhuhäireid. Nende järgi ootab Venemaa ohtu otse Ukrainast ja üle Valgevene. Ülevaate koostamisel ei leitud kinnitust droonide tegelike teekondade kohta. Kaitseväe sõnul on Lõuna-Eestit ohustanud eksinud droonid, mis tulid Venemaalt või Valgevenest üle Läti.</p>
<p>Katkendringid tähistavad Venemaa õhutõrjet ja segamist. Nooled ja ringid on tinglikud, sest täpseid teekondi ega seadmete asukohti ei avaldata. Väike ring Valdai juures tähistab Venemaa presidendi residentsi ümbrust: Raadio Vaba Euroopa luges seal 50 kilomeetri raadiuses kokku umbes 50 õhutõrjetorni. Üks nooltest möödub selle lähedalt.</p>
<p>Peen violetne joon on mõõtmiseks: lühim tee mööda maapinda, märk iga 200 kilomeetri järel. Samamoodi on mõõdetud ka tekstis nimetatud kaugused.</p>`
      + box('Laiad violetsed nooled ja kolm suurt katkendringi on ligikaudselt üle kantud kaitseväe avaldatud jooniselt «Drooniintsidendid 2026». Õhutõrjetornid Valdai ümbruses: Raadio Vaba Euroopa satelliidipiltide analüüs.',
        'Läbimängudes on katkendjoonega ring ka Ust-Luga ja Primorski ümber. See tähistab sihtmärkide lähikaitset, mis on selle ülevaate oletus. Oletus on ka tabamise tõenäosus igas ringis, sealhulgas Valdai ringis. Joonise läänepoolseim ring asub Valgevenes. Seal droonide navigatsiooni simulatsioonis ainult segatakse, kuid ei tabata.'),
    src: ['kv0412', 'herem', 'meduzaValdai', 'ne']
  },
  piiriala: {
    title: 'Miks radar drooni ei näe ja miks seda alla ei tulistata',
    html: `<p>Alati ei jõuta drooni õigel ajal leida. Samuti ei ole tulistamine alati ohutu. Kaitseminister Martin Heremi sõnul on droonid siin enamasti vaid minuteid ja alla 100 meetri kõrgusel näevad radarid neid katkendlikult. Venemaa suunas hoidub Eesti tema sõnul tulistamast. Kaitseväe kolonel Uku Arold on öelnud, et lask jääb tegemata ka siis, kui rakett või rusud võivad tabada inimesi.</p><p>Õhuväe ülema sõnul peab hävitaja piloot rahuajal sihtmärki enne lasku oma silmaga nägema. Auvere elektrijaama korstnat 25. märtsil tabanud drooni alla ei tulistatud: tema sõnul liikus see Venemaa piirile liiga lähedal ja jõudis korstnani liiga kiiresti. 19. mail nägi liitlaste piloot drooni ja tulistas selle Põltsamaa lähedal alla.</p>
<p>Siin saad väljamõeldud maastikul ise proovida, miks radar madalat drooni alati ei näe ja miks igas suunas tulistada ei tohi. Ühtegi tegelikku kohta, radarit ega õhutõrjepositsiooni seal ei ole. Vasakul on Eesti ja paremal Venemaa. Droon põikab mõneks minutiks üle piiri.</p>
<p>Vali allpool «Radar» või «Kahur». Üleval on maastik ruumiliselt, all joonisena. Vaata peamised olukorrad kõigepealt samm-sammult läbi, siis liiguta liugureid ise.</p>
<p><b>Radar</b> näeb ainult sirgjooneliselt. Läbilõikel on maapind radarist drooni suunas. Kõrgus on joonisel meetrites ja kaugus kilomeetrites, seega on kõrgused välja venitatud. Maakera kumeruse tõttu jääb maapind radarist kaugemal allapoole, 40 kilomeetri kaugusel 94 meetrit, ja mets on radari jaoks nagu 45 meetri kõrgune sein. Viirutatud alas lendavat drooni radar ei näe. Kõrgemal lendavat drooni näeb radar kaugemalt; kõrgemal asuva antenniga radar näeb ka üle kumeruse kaugemale. Raadiolainete paindumist on arvestatud radaritehnikas tavalise mudeliga, kus Maa raadiuseks võetakse 4/3 tegelikust.</p>
<p><b>Kahur</b> ei tulista Venemaa poole. Peale selle kukub kõik õhku lastu lõpuks alla: mürsk, mis drooni ei taba, lendab edasi laskeulatuse piirini. Kui see koht on küla lähedal, on selles suunas tulistamine simulatsioonis keelatud. Plaanil on keelatud suunad viirutatud, külgvaade näitab mürsu teekonda.</p>
<p>Ruumilises vaates on kõrgused ja maakera kumerus 40 korda suurendatud, muidu ei oleks 80 meetri kõrgusel lendavat drooni näha.</p>` + SENSORS_MORE,
    after: box('Alla 100 meetri kõrgusel lendavat objekti näevad radarid katkendlikult; teatud suundades on laskmine keelatud; Eesti hoidub laskmast Venemaa suunas: kaitseminister, ERR 02.12.2026.',
      'Maastik, radari ja kahuri asukoht, laskeulatus, Venemaa-suunalise sektori piirid ja mürsu langemisala suurus (1 km). Mürsu lennukaar ja rusude langemisala on tingmärgid.', 'Välja mõeldud'),
    src: ['err1202', 'errArold', 'errKukkus', 'errValge', 'mil1905', 'digiPiloot', ...SENSORS.src, ...ROUGE_TRACK.src]
  }
};

/**
 * What the menu «Lennud» offers. camera: the area to show and a pitch. start: where playback begins, in seconds.
 * The texts of the demos state what is forced, because a forced fault must not read as a finding.
 */
export const SCENARIOS = [
  { id: 'juhtumid', group: null, label: 'Juhtumid 2026' },
  { id: 'laht', group: null, label: 'Soome laht: sihtmärgid ja Lõuna-Soome juhtumid' },
  { id: 'plaan', group: 'Näidislend', label: 'Plaanitud lend', view: 'eesti', camera: { box: [25.7, 57.5, 30.1, 60.05], pitch: 20 }, speed: 300, start: 1800,
    title: 'Plaanitud lend',
    html: `<p>Droon lendab ette antud teekonnapunktid läbi ja jõuab Ust-Luga sadamani. Eesti õhuruumi ta ei sisene, kuid möödub Narvast paarikümne kilomeetri kauguselt.</p>
<p>Sinakasroheline romb on jälg Eesti õhupildis. Droon lendab 80 meetri kõrgusel, seetõttu on ta nähtav ainult lõiguti. Vahepeal liigub romb edasi ennustuse järgi.</p>`
      + box('Alla 100 meetri kõrgusel lendavat objekti näevad radarid katkendlikult: kaitseminister Martin Herem, ERR 02.12.2026.',
        'Teekonnapunktid (üldine suund on kaitseväe avaldatud jooniselt), lennukõrgus 80 m, nähtavate ja nähtamatute lõikude pikkus.'),
    src: ['kv0412', 'err1202'] },
  { id: 'seadistus', group: 'Näidislend', label: 'Vale teekonnapunkt', view: 'eesti', camera: { box: [25.7, 57.5, 30.1, 60.05], pitch: 20 }, speed: 300, start: 1800,
    title: 'Vale teekonnapunkt',
    html: `<p>Ühe teekonnapunkti asukoht on sisestatud valesti. Navigatsioon töötab laitmatult ja droon lendab täpselt sinna, kuhu kästi: Peipsi järve kohale Eesti õhuruumi. Sealt lendab ta edasi järgmise teekonnapunkti poole.</p>
<p>Droon on Eesti õhuruumis vee kohal ega liigu maismaa poole. Sellises olukorras ohuteavitust üldjuhul ei anta.</p>`
      + box('Inimlik või tehniline viga drooni seadistustes on üks võimalikke põhjusi, miks droonid teelt eksivad (kaitseminister Martin Herem, ERR 02.12.2026). Teavituse reegel vee kohal: kaitseväe artikkel.',
        'Vale teekonnapunkti asukoht on valitud nii, et mehhanism oleks näha. Ühegi tegeliku juhtumi kohta ei ole teada, et selle põhjus oli seadistusviga.'),
    src: ['kv0412', 'err1202'] },
  { id: 'segamine', group: 'Näidislend', label: 'Segamine', view: 'eesti', camera: { box: [25.7, 57.5, 30.1, 60.05], pitch: 20 }, speed: 300, start: 1200,
    title: 'Segamine',
    html: `<p>Segamisalas kaotab droon satelliitnavigatsiooni signaali ja lendab edasi inertsiaalanduri järgi. Anduri suunaviga viib ta kursilt kõrvale. Katkendjoonega kujutis tähistab kohta, kus droon enda arvates on.</p>
<p>Kui signaal taastub, võtab droon selles näites ettearvamatu suuna ja lendab üle Peipsi järve Eestisse. Näide lõpeb 112 minutit pärast starti, kui droon on veel õhus: allikates ei ole kirjas, mis temast edasi saab.</p>
<p>Hävitajad jõuavad drooni juurde mõni minut enne näite lõppu. Nad ei tulista. Kaitseministri sõnul on 100 meetri kõrgusel või madalamal lõhkev rakett ohtlik ka maapealsetele objektidele, droon aga lendab 80 meetri kõrgusel.</p>`
      + NAV_MORE
      + box('Kaitseväe hinnangul eksivad droonid teelt peamiselt Venemaa elektroonilise sõjapidamise tõttu. Segajast eemale jõudnud droon võib hakata uuesti otsima oma varasemat sihtmärki või võtta ettearvamatu suuna: kaitseväe artikkel. Miks madalal lendavat drooni ei tulistata: kaitseminister Martin Heremi postitus ja ERR 12.11.2026.',
        'Segamisala asukoht, suunavea suurus (14°) ja ettearvamatu suund on ette antud, et mehhanism oleks näha. Valitud on ka hetk, mil näide lõpeb.'),
    src: ['kv0412', 'herem', 'errHoiatus'] },
  { id: 'voltsimine', group: 'Näidislend', label: 'Võltsitud signaal', view: 'eesti', camera: { box: [26.7, 58.75, 29.5, 60.0], pitch: 20 }, speed: 300, start: 4200,
    title: 'Võltsitud signaal',
    html: `<p>Selles näites on drooni sihtmärk Ust-Luga sadam. Sadama lähedal antakse droonile ette võltsitud asukoht: ta usub, et on tegelikust asukohast 41 kilomeetrit kirde pool. Kurssi parandades lendab ta tegelikult läände, Narva lahe kohale.</p>
<p>Kui droon arvab, et on sadama kohal, sööstab ta alla, nagu ründaks sihtmärki. Tegelikult on tema all meri. Katkendjoonega kujutis tähistab kohta, kus droon enda arvates on.</p>`
      + NAV_MORE
      + box('Kaitseväe hinnangul eksivad droonid teelt peamiselt Venemaa elektroonilise sõjapidamise tõttu (kaitseväe artikkel).',
        'Elektrooniline mõju on selles ülevaates jagatud segamiseks ja võltsimiseks. Koht, kus droon võltsitud signaali saab, ja nihke suurus on ette antud.'),
    src: ['kv0412'] },
  { id: 'tabamus', group: 'Näidislend', label: 'Õhutõrje tabamus', view: 'eesti', camera: { box: [26.6, 58.6, 29.5, 59.95], pitch: 20 }, speed: 300, start: 4200,
    title: 'Õhutõrje tabamus',
    html: `<p>Venemaa õhutõrje tabab drooni, kuid ei hävita seda. Kahjustatud droon kaldub kursilt kõrvale ja kaotab kõrgust. Selles näites lendab ta veel 28 minutit ja kukub alla Ida-Virumaa lõunaosas.</p>
<p>Ennustuse järgi jõuab droon Eesti maismaa kohale, seetõttu saab Ida-Virumaa ohuteavituse juba enne, kui droon piiri ületab.</p>`
      + box('Venemaa õhutõrje kineetiline mõju ehk tabamus on üks võimalikke põhjusi, miks droonid teelt eksivad (kaitseminister Martin Herem, ERR 02.12.2026).',
        'Tabamuse koht, drooni uus suund ja lennuaeg pärast tabamust on ette antud.'),
    src: ['err1202'] },
  { id: 'nov11', date: '11.11.2026', group: 'Rekonstruktsioon', label: '11. november, Krabi', view: 'eesti', camera: { box: [22.6, 53.4, 29.4, 59.3], pitch: 20 }, speed: 300, start: 0,
    title: '11. november, Krabi',
    html: `<p>Ööl vastu 11. novembrit rünnati Ust-Luga sadamat. Üks droon lendas Valgevene suunalt üle Leedu ja Läti ning sisenes umbes kell 3.30 Krabi piirkonnas Eesti õhuruumi. Kaitseminister Martin Heremi sõnul oli droon siin väga lühikest aega ja liikus Venemaa suunas. Leedu kaitseväe staabiülem ütles, et lõpuks jõudis see Venemaale. Tõendatud selgitust, miks droon kursilt kõrvale kaldus, ei ole kellelgi.</p>
<p>Leedu kohal püüdsid liitlaste hävitajad drooni kaks korda alla tulistada, kuid ei tabanud. Eesti kohal olid õhus Türgi hävitajad. Tulistamine ei olnud kaitseministri sõnul piisavalt ohutu: näiteks Vene piiri lähedal oleks tulnud lasta Venemaa territooriumile.</p>
<p>Rekonstruktsioon järgib allikaid, mitte simulatsiooni reegleid. Teada on vaid üksikud kohad ja kellaajad. Nende vahel lendab droon kaardil sirgjooneliselt ja ühtlase kiirusega. See on lihtsustus. Allikatest ei selgu, kas hävitajad sellele droonile Eesti kohal lähenesid. Seetõttu lendavad hävitajad kaardil ootealal.</p>`
      + box('Sisenemine Krabi piirkonnas pärast lendu üle Leedu ja Läti: kaitseminister, ERR 02.12.2026. Kellaaeg, lühike lend Eesti kohal, Türgi hävitajad ja põhjus, miks ei tulistatud: kaitseminister, ERR 11.11.2026. Teekond Leedus ja kaks tulistamiskatset: Leedu kaitseväe staabiülem ja kriisijuhtimiskeskuse juht (LRT, Šiaurės Rytai). Häired Leedus: Alkas.lt. Teekond ja häired Lätis: Läti relvajõud (Läti kaitseministeerium, Sargs.lv, LSM). Ohuteavitused Eestis: kaitsevägi (ERR, Lõuna-Eesti Postimees).',
        'Teekonna täpne kulg, ka põige Poolasse, ja hävitajate ooteala asukoht. Eesti kohal on droonile valitud peaaegu kõige lühem tee, mille läbimiseks kulub umbes 10 minutit. Kiirus, umbes 180 km/h, on arvutuslik keskmine: Kaunases anti häire kell 1.29 ja Eesti piiril oli droon umbes kell 3.30. See klapib umbes kümne minuti täpsusega häirete aegadega Leedus ja Lätis ning sellega, et Läti teatel lahkus droon riigist umbes kell 3.20.'),
    src: ['lvMod1111', 'sargs1111', 'lsm1111', 'err1202', 'err1111', 'errTeavitus1111', 'lpm1111', 'lrtNov11', 'siaureNov11', 'alkasNov11', 'd24Poola1211'] },
  { id: 'mai19', date: '19.05.2026', group: 'Rekonstruktsioon', label: '19. mai, Põltsamaa: droon tulistati alla', view: 'eesti', camera: { box: [24.6, 56.6, 28.6, 59.1], pitch: 20 }, speed: 60, start: 0,
    title: '19. mai, Põltsamaa',
    html: `<p>19. mail tulistas liitlaste hävitaja esimest korda Eesti kohal drooni alla. Kaitseväe teatel sisenes keskpäeva paiku Venemaa suunalt Kagu-Eestisse droon, tõenäoliselt Ukraina oma, ja liikus Kesk-Eesti poole. Kell 12.14 tabas seda Põltsamaast lõuna pool Rumeenia hävitaja F-16 rakett. Rusud kukkusid Põltsamaa valda Kablakülla ja keegi viga ei saanud. Selle kohta, kui kaugele elumajast need kukkusid, on allikates eri andmed: 30 meetrist sadade meetriteni.</p>
<p>Hävitajad olid juba õhus. Läti relvajõudude teatel tulid esimesed märgid ohust umbes kell 11 ja Leedus Šiauliais paiknevad Rumeenia lennukid saadeti Läti idapiiri äärde, kust nad suunati põhja. Piloot rääkis hiljem, et nägi drooni radaril kohe, kui see Eestisse sisenes, kuid leidis selle uuesti ja tuvastas alles 33 minuti pärast. Õhuväe ülema sõnul peab rahuajal enne iga lasku sihtmärki oma silmaga nägema.</p>
<p>Miks seekord tulistati? Toonase kaitseministri Hanno Pevkuri sõnul hinnati, kui ohtlik on droon asulatele ja kas kaasnevad kahjud jäävad väikseks. 25. märtsil Auveres drooni alla ei tulistatud: õhuväe ülema sõnul liikus see Vene piirile liiga lähedal ja jõudis korstnani liiga kiiresti.</p>
<p>Kaitseväe teatel sisenes droon Eestisse Venemaa tugeva elektroonilise sõjapidamise, sealhulgas GPS-signaali segamise tingimustes. Ukraina kaitseminister vabandas juhtunu pärast.</p>`
      + box('Sisenemine Kagu-Eestis Venemaa suunalt, suund Kesk-Eesti poole, üks rakett, kellaaeg 12.14, Rumeenia F-16 Šiauliaist: kaitseväe teade 19.05.2026. Esimesed märgid umbes kell 11 ja hävitajate suunamine: Läti ringhääling. 33 minutit: piloodi sõnad Rumeenia kaitseministeeriumi vahendusel. Ohuteavitus kell 12.00 kuues maakonnas, tuvastamise nõue, kukkumiskoht, kaalutlused: ERR.',
        'Piiriületuse koht ja teekond Põltsamaani: allikad nimetavad ainult Kagu-Eestit, Võrtsjärve ja Põltsamaa ümbrust. Sisenemise aeg: kaitseväe «keskpäeva paiku» ja piloodi 33 minutit ei sobi omavahel kokku. Rekonstruktsioon lähtub piloodi nimetatud ajavahest, mistõttu droon siseneb kaardil umbes kell 11.40 ja ohuteavitus tuleb pärast seda. Kiirus 240 km/h tuleneb sellest ajast ja oletatud teekonnast. Hävitajate teekond: teada on, et nad tulid Läti poolt, et nende müra kuuldi Võrtsjärve läänekaldal ja et üks neist lendas vahetult enne plahvatust Põltsamaa poolt järve suunas.'),
    src: ['mil1905', 'errKukkus', 'errRiskid', 'lounaPM1905', 'lsm1905', 'digiPiloot', 'sakala1905', 'errValge'] },
  { id: 'lt2609', date: '15.09.2026', group: 'Rekonstruktsioon', label: '15. september, Leedu: Vene tüüpi droon tulistati alla', view: 'regioon', camera: { box: [22.4, 53.7, 27.4, 56.1], pitch: 20 }, speed: 60, start: 0,
    title: '15. september, Leedu',
    html: `<p>Ööl vastu 15. septembrit 2026 tulistas liitlaste hävitaja esimest korda drooni alla ka Leedu kohal. Enne keskööd märkasid Leedu radarid Valgevene poolt lähenevat objekti. See lendas Vilniusest lõuna poolt mööda, üle Lentvarise ja Trakai rajooni, ning jõudis Kaišiadoryse rajooni lõunaossa Kaunase veehoidla lähedale. Umbes kell 0.20 tabas seda Pratkūnai küla juures rakett, mille lasi Šiauliaist õhku tõusnud Itaalia hävitaja Eurofighter. Leedu riikliku kriisijuhtimiskeskuse juhi sõnul kestis kõik hea pool tundi.</p>
<p>Rusudest leiti lõhkeaine, mis tehti kahjutuks. Kannatanutest ega kahjust ei teatatud. Droon kukkus põllule mõne kilomeetri kaugusel Kruonise pumphüdroelektrijaamast. Leedu õhuväe ülema sõnul ei ole andmeid, et elektrijaam oleks olnud drooni sihtmärk.</p>
<p>Kelle droon see oli? Leedu president ütles 16. septembril, et esialgsetel andmetel oli see Gerbera-tüüpi, tõenäoliselt Vene droon, mis oli mõeldud Ukraina vastu, kuid kaldus Ukraina elektroonilise võitluse mõjul kursilt kõrvale. Samal päeval ütles ta ka, et droonidel võidakse lasta kursilt kõrvale kalduda tahtlikult, et hoida ühiskonda pinges. Leedu kaitseminister kinnitas 17. septembril, et droon oli Vene oma ja selle sihtmärk oli Ukrainas. Peaminister ütles samal päeval, et selgust veel ei ole. Uurimise lõpptulemust ei olnud ülevaate koostamise ajaks avaldatud.</p>
<p>Nagu 19. mail Eestis, tulistati ka siin alles siis, kui hävitaja oli sihtmärgi tuvastanud. Leedu õhuväe ülema sõnul tiheda asustuse kohal drooni alla ei tulistata.</p>`
      + box('Kellaajad, teekond Vilniusest lõuna poolt üle Lentvarise ja Trakai rajooni, allatulistamise koht ja hävitajad: Leedu relvajõudude ja kriisijuhtimiskeskuse teated. Lõhkeaine ja hinnangud drooni päritolule: kaitseministri, presidendi ja peaministri sõnad.',
        'Piiriületuse koht ja aeg: neid ei ole avaldatud. Kiirus 200 km/h tuleneb poole tunni pikkusest ajavahemikust ja oletatud teekonnast. Ametlikku arvu ei ole. Lennukõrgus. Hävitajate teekond Šiauliaist. Raketi tüüpi ega laskude arvu ei ole avaldatud.'),
    src: ['lrtArmy26', 'lrtShort26', 'dienaLT26', 'lrtExpl26', 'lrtTv26', 'tv3Matutis26', 'lrtPres26', 'tv3Pres26', 'lrtKaunas26', 'lrtPM26'] },
  { id: 'lt2507', date: '28.07.2025', group: 'Rekonstruktsioon', label: '28. juuli 2025, Vilnius: Vene tüüpi droon', view: 'regioon', camera: { box: [22.4, 53.7, 27.4, 55.9], pitch: 20 }, speed: 60, start: 0,
    title: '28. juuli 2025, Vilnius',
    html: `<p>Selle juhtumi droon ei olnud Ukraina oma. 28. juuli hommikul sisenes Valgevenest Leetu Vene tüüpi droon Gerbera ja lendas üle Vilniuse, kus elanikud kuulsid umbes kell 5 madalalt lendava drooni heli. Droon lendas Leedu kohal üle 100 kilomeetri ja kukkus Jonava rajoonis Gaižiūnai sõjaväe harjutusväljale.</p>
<p>Rusud leiti alles 1. augustil. Leedu peaprokuröri sõnul oli droonis umbes kaks kilo lõhkeainet. See ei plahvatanud ja tehti kahjutuks. Leedu õhuväe staabiülem ütles, et radarid ei suuda alati tuvastada madalal ja väga madalal lendavaid sihtmärke.</p>
<p>Leedu riikliku kriisijuhtimiskeskuse esialgse hinnangu järgi saatis Venemaa drooni teele Ukraina suunas ja Leetu sattus see kogemata. Leedu meedias väideti nimetamata allikatele viidates, et lend oli õhukaitse tahtlik proovilepanek. Pärast juhtumit palus Leedu NATO-lt täiendavat õhutõrjet.</p>`
      + box('Sisenemine Valgevenest, lend üle Vilniuse, kellaaeg, leiukoht ja leidmise aeg, lõhkeaine, drooni tüüp, peaprokuröri ja õhuväe staabiülema sõnad, pöördumine NATO poole: AeroTime 06.08.2025. Kriisijuhtimiskeskuse hinnang ja meedias esitatud vastupidine väide: LRT 17.09.2025.',
        'Piiriületuse koht ja teekonna täpne kulg. Kiirus 160 km/h on suurim, mida avalikes allikates Gerbera kohta nimetatakse. Lennukõrguse kohta allikates andmeid ei ole.'),
    src: ['aerotimeLT', 'lrtLT'] },
  { id: 'wave', group: 'Läbimäng', label: 'Vaba läbimäng (rünnak Soome lahe sihtmärkidele)', view: 'regioon', camera: { box: [19.5, 50.2, 38, 61.6], pitch: 30 }, speed: 900, start: 0,
    title: 'Vaba läbimäng',
    html: `<p>Nelikümmend drooni stardib pooleteise tunni jooksul Ust-Luga, Primorski ja Peterburi suunas. Simulatsioonis lendab osa neist üle Valgevene idaosa ja osa otse läbi Venemaa. Juhus otsustab, keda segatakse, keda tabab õhutõrje ja kes eksib. Iga läbimäng kulgeb isemoodi.</p>
<p>Ükski läbimäng ei ole hinnang. Arvud, millest sõltub, kui sageli droonid teelt eksivad, on oletused ja simulatsiooni ei saa tegelike andmetega võrrelda, sest neid ei avaldata. Läbimängus on näha, kuidas mehhanismid koos toimivad.</p>`
      + box('Põhjused, miks droon eksib, ja Eesti ohuteavituse reegel: kaitseväe artikkel ja kaitseminister Martin Herem, ERR 02.12.2026. Tulistamise piirangud: kaitseminister, ERR 12.11.2026 ja 02.12.2026. Kaitseministri sõnul peatab nii Venemaa kui ka Ukraina õhutõrje kuni 80 protsenti bensiinimootoriga droonidest.',
        'Kõik tõenäosused ja suurused, mis on loetletud vahekaardil «Eeldused». Simulatsioonis peatab Venemaa õhutõrje keskmiselt umbes 70 protsenti bensiinimootoriga droonidest. Samuti see, et droonid lendavad piki laiu nooli, ja see, kuidas nad noolte ja sihtmärkide vahel jagunevad.'),
    src: ['kv0412', 'errHoiatus', 'err1202'] }
];

/** Statements of sources that a reconstruction shows at a fixed moment. */
const NOTES = {
  'alg-valgevene': 'Rekonstruktsioon algab: droon on Valgevene kohal ja lendab Leedu poole.',
  'alg-venemaa': 'Rekonstruktsioon algab: droon on Venemaa kohal ja lendab Eesti kagunurga poole.',
  'mai19-latvia': 'Läti relvajõudude teatel tulid esimesed märgid ohust umbes kell 11. Leedus Šiauliais paiknevad Rumeenia hävitajad F-16 saadeti Läti idapiiri äärde.',
  'mai19-havitajad': 'Hävitajad suunati Läti idapiiri äärest põhja, Eestisse sisenenud drooni poole. Nende teekond kaardil on oletus.',
  'mai19-teavitus': 'Kell 12.00 saadeti ohuteavitus: võimalik õhuoht Tartu-, Jõgeva-, Viljandi-, Valga-, Võru- ja Põlvamaal.',
  'mai19-tuvastus': 'Piloot leidis drooni uuesti ja tuvastas selle oma silmaga. Õhuväe ülema sõnul ei tohi rahuajal tulistada ainult radaripildi põhjal.',
  'mai19-rusud': 'Kell 12.14 tabas drooni üks rakett. Rusud kukkusid Põltsamaa valda Kablakülla. Keegi viga ei saanud.',
  'lt2609-radar': 'Enne keskööd märkasid Leedu radarid Valgevene poolt lähenevat objekti. Valgevene sellest ette ei teatanud.',
  'lt2609-piir': 'Kaardil ületab droon piiri veidi enne keskööd. Piiriületuse aega ega kohta ei ole avaldatud, mõlemad on oletused.',
  'lt2609-havitajad': 'Šiauliai lennubaasist tõusis häire peale õhku kaks Itaalia hävitajat Eurofighter. Nende teekond kaardil on oletus.',
  'lt2609-teavitus': 'Umbes kell 0.10 said Vilniuse maakonna ja veidi hiljem ka Kaunase maakonna elanikud teate tõenäolise õhuohu kohta. Teade tühistati kell 0.30.',
  'lt2609-rusud': 'Umbes kell 0.20 tabas drooni Pratkūnai küla juures hävitajalt lastud rakett. Rusudest leiti lõhkeaine, mis tehti kahjutuks.',
  'nov11-havitajad': 'Türgi hävitajad olid Eesti kohal õhus juba enne, kui esimene droon Eesti õhuruumi sisenes.',
  'nov11-teavitus': 'Kell 3.12 saatis kaitsevägi ohuteavituse: võimalik õhuoht Tartu-, Jõgeva-, Viljandi-, Valga-, Võru- ja Põlvamaal.',
  'nov11-teavitus2': 'Kell 3.45 laiendas kaitsevägi ohuteavitust Lääne- ja Ida-Virumaale.',
  'nov11-leedu': 'Druskininkai juures lendas droon Valgevenest Leetu. Seal anti häire kell 0.38.',
  'lt2507-piir': 'Droon ületas Valgevene ja Leedu piiri. Piiriületuse koht kaardil on oletus.',
  'lt2507-vilnius': 'Umbes kell 5 kuulsid Vilniuse elanikud madalalt lendava drooni heli.',
  'lt2507-leid': 'Droon kukkus Gaižiūnai harjutusväljale. Rusud leiti 1. augustil. Droonis oli umbes kaks kilo lõhkeainet, mis ei plahvatanud.',
  'nov11-poola': 'Leedu kaitseväe staabiülema sõnul põikas droon korraks Poolasse, muutis järsult suunda ja lendas Leetu tagasi. Poola sõjavägi seda ei kinnitanud.', 'nov11-birzai': 'Liitlaste hävitaja lasi drooni pihta raketi, mis ei tabanud. Raketi rusud leiti Biržai rajoonist. Laskmise kellaaega allikates ei ole.',
  'nov11-lati': 'Droon jõudis Leedust Lätti. Selle drooni tõttu anti seal esimene häire kell 2.24. Läti relvajõudude teatel jälgisid NATO hävitajad drooni ka seal, kuid tulistamiseks ei olnud sobivaid tingimusi.'
};

const REASON = {
  vene: 'drooni lennusuunas on Venemaa',
  asustus: 'lähedal on linn',
  madal: 'droon lendab kuni 100 meetri kõrgusel',
  piir: 'droon lendab Venemaa piirile nii lähedal, et piirist eemale hoidev hävitaja ei saa selle juurde minna'
};

const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ja ' + a[a.length - 1]);

function place(e) {
  if (e.where === 'ee-land') return e.county ? ` Eestis, ${e.county}l` : ' Eesti maismaal';
  if (e.where === 'ee-water') return ' Eesti õhuruumis vee kohal';
  return '';
}

/**
 * The wording of one event. Returns { html, cls } or null when the event is not shown in the log.
 * many: the run has more than one drone, so drones are named by number.
 */
export function eventText(e, many) {
  const d = many && e.drone != null ? `Droon ${e.drone + 1}` : 'Droon';
  const dGen = many && e.drone != null ? `drooni ${e.drone + 1}` : 'drooni';
  switch (e.type) {
    case 'launch':
      if (e.scripted) return { html: NOTES[e.key] || 'Rekonstruktsioon algab.' };
      return many ? null : { html: e.configError ? `${d} startis. Ühes teekonnapunktis on viga.` : `${d} startis.` };
    case 'jam': return { html: `${d} jõudis segamisalasse ja kaotas satelliitnavigatsiooni signaali.`, cls: 'ru' };
    case 'spoof': return { html: `${d} sai võltsitud asukoha, nihe ${e.offsetKm} km.`, cls: 'ru' };
    case 'reseek': return { html: e.afterWander ? `${d} pöördus uuesti sihtmärgi poole.` : `${d} sai signaali tagasi, asukohaviga oli ${e.errKm} km. Ta hakkas uuesti sihtmärki otsima.` };
    case 'wander': return { html: `${d} sai signaali tagasi, asukohaviga oli ${e.errKm} km. Ta võttis ettearvamatu suuna.` };
    case 'damaged': return { html: `Venemaa õhutõrje kahjustas ${dGen}.`, cls: 'ru' };
    case 'destroyed': return { html: `Venemaa õhutõrje hävitas ${dGen}.`, cls: 'ru' };
    case 'hit-target': return { html: `${d} jõudis sihtmärgini.` };
    case 'crash':
      if (e.missKm != null) return { html: `${d} sööstis alla sihtmärgist ${e.missKm} km kaugusel${place(e)}.`, cls: e.where !== 'outside' ? 'al' : '' };
      return { html: `${d} kukkus alla${place(e)}.`, cls: e.where !== 'outside' ? 'al' : '' };
    case 'left': return { html: `${d} lahkus kaardilt.` };
    case 'script-end': return { html: 'Rekonstruktsioon lõpeb siin. Droon liikus Venemaa suunas. Tema edasist lendu Eesti allikad ei kirjelda.' };
    case 'note': return NOTES[e.key] ? { html: NOTES[e.key], cls: 'ee' } : null;
    case 'enter-ee': return { html: `${d} sisenes Eesti õhuruumi${e.over === 'water' ? ' vee kohal' : ''}.`, cls: 'al' };
    case 'exit-ee': return { html: `${d} lahkus Eesti õhuruumist. Ta oli seal ${Math.max(1, Math.round(e.seconds / 60))} min.` };
    case 'detected': return { html: `Eesti õhupilti ilmus jälg${many ? ` (droon ${e.drone + 1})` : ''}.`, cls: 'ee' };
    case 'track-lost': return { html: `Jälg kustus õhupildist${many ? ` (droon ${e.drone + 1})` : ''}: drooni ei ole viis minutit nähtud.`, cls: 'ee' };
    case 'alert': return { html: `Ohuteavitus: ${list(e.counties)}.`, cls: 'al' };
    case 'alert-end': return { html: `Ohuteavitus lõppes: ${list(e.counties)}.` };
    case 'no-alert-water': return { html: `${d} on Eesti õhuruumis vee kohal ega liigu maismaa poole. Ohuteavitust ei anta.`, cls: 'ee' };
    case 'scramble': return { html: `Hävitajapaar sai käsu õhku tõusta (${e.base}).`, cls: 'ee' };
    case 'airborne': return { html: `Hävitajad tõusid õhku (${e.base}).`, cls: 'ee' };
    case 'intercept': return { html: `Hävitajad jõudsid ${dGen} juurde.`, cls: 'ee' };
    case 'no-fire': return { html: `Hävitaja ei tulista ${dGen} pihta: ${list(e.reasons.map((r) => REASON[r]))}.`, cls: 'ee' };
    case 'fire-missed': return { html: `Hävitaja tulistas ${dGen} pihta, kuid ei tabanud.`, cls: 'ee' };
    case 'shot-down': return { html: `Hävitaja tulistas ${dGen} alla${place(e)}.`, cls: 'ee' };
    case 'escort-ended': return { html: `${d} lahkus Eestist ja hävitajad pöördusid tagasi.`, cls: 'ee' };
    case 'search-ended': return { html: 'Hävitajad lõpetasid drooni otsimise.', cls: 'ee' };
    default: return null;
  }
}

/** The altitude band above an example flight's timeline (sixty-second language pass): its label, the top of its
 *  scale, and the key of the shaded stretches. Reconstructions have no band. */
export const RUN_ALT = {
  label: (m) => `drooni kõrgus 0–${m} m`,
  wave: (n) => `droon ${n}`,
  tracked: 'varjutatud: droon on Eesti õhupildis'
};

/** Events that get a mark on the timeline, with the class that colours the mark. */
export const TIMELINE_MARKS = {
  'enter-ee': 'al', 'alert': 'al', 'crash': 'cr', 'shot-down': 'ee', 'intercept': 'ee', 'no-fire': 'ee', 'jam': 'ru', 'spoof': 'ru',
  'damaged': 'ru', 'wander': 'vi', 'reseek': 'vi', 'hit-target': 'vi', 'note': 'ee', 'exit-ee': 'vi'
};

export const ORIGIN_NAME = { ua: 'Ukraina droon', ru: 'Vene droon', unk: 'päritolu teadmata või kinnitamata' };
export const RESULT_NAME = { crash: 'kukkus alla', shot: 'tulistati alla', pass: 'lendas läbi', seen: 'teadete järgi nähti õhus', found: 'leiti maapinnalt', hit: 'laev sai kahjustada', sunk: 'laev uppus' };
/** What an incident abroad was, when it was not a drone: the origin is that of the missile, or of the drones that hit a ship. */
/** The bar under the map «Ukraina». */
/** Shown in a box on every visit until the reader closes it, as in the author's game «Auvere läheb katki». */
export const NOTICE = {
  title: 'Enne kui alustad',
  html: '<p>Selle ülevaate koostas minu palvel tehisintellekt (Claude, Anthropic) avalike allikate põhjal. See on minu isiklik projekt ja eelkõige katse ennast harida, mitte ametlik väljaanne. Ma ei ole riigikaitse asjatundja ja sisu ei ole erialaselt üle vaadatud. Vigu võib olla nii kaartidel, kujutatud lendudes kui ka tekstides.</p>'
    + '<p>Lennud kaardil on kahte liiki. Näidislennud ja vaba läbimäng on simulatsioonid: need on arvutatud reeglite järgi ega kujuta ühtegi tegelikku lendu. Rekonstruktsioonid järgivad tegelikke lende, kuid on ligikaudsed, sest droonide teekondi ei ole avaldatud. Teada on vaid üksikud kohad ja kellaajad. Iga väite juures on nimetatud selle allikas.</p>',
  ok: 'Sain aru'
};

/** The strip under the Europe map's timeline: its two handles and the button that shows the whole span again. */
export const ABROAD_RANGE_TEXT = { start: 'Perioodi algus', end: 'Perioodi lõpp', reset: 'Kogu periood' };
export const MONTH_ABBR = ['jaan', 'veebr', 'märts', 'apr', 'mai', 'juuni', 'juuli', 'aug', 'sept', 'okt', 'nov', 'dets'];
/** Month names for what a screen reader says: the name, «from» (elative) and «until» (terminative). */
export const MONTH_NAME = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'];
export const MONTH_FROM = ['jaanuarist', 'veebruarist', 'märtsist', 'aprillist', 'maist', 'juunist', 'juulist', 'augustist', 'septembrist', 'oktoobrist', 'novembrist', 'detsembrist'];
export const MONTH_UNTIL = ['jaanuarini', 'veebruarini', 'märtsini', 'aprillini', 'maini', 'juunini', 'juulini', 'augustini', 'septembrini', 'oktoobrini', 'novembrini', 'detsembrini'];

/** Shown above a figure of «Teemad» that is wider than the screen, as on a phone. */
export const SCROLL_HINT = 'Joonis on ekraanist laiem: seda saab külgsuunas kerida.';

export const UA_KEY = 'Hall: okupeeritud ala, joonistatud nende asulate ümbrusena, mis olid VIINA andmetel 4. detsembril 2026 Venemaa kontrolli all; selle serv ei ole rindejoon. Katkendjoon: Krimm, mille Venemaa annekteeris 2014, ja neli oblastit, mille annekteerimisest Venemaa teatas 2022; viirutus näitab nende halduspiire. Märgid: oranž ring Ukraina oblastis tähendab Ukraina õhuväe teateid Venemaa droonidest või rakettidest, violetne ring Venemaa piirkonnas või okupeeritud Krimmis Venemaa kaitseministeeriumi teateid Ukraina droonide allatulistamisest; suurus näitab, mitmel päeval 61-st (1.10.–30.11.2026). Katkendring: rindejoon läbib oblastit ja loendus hõlmab ainult osa rünnakutest; küsimärgiga ring: ei ole teada, mitmel päeval droone oli. Punane ring tähistab rindelõiku. Kaarti suurendades ilmub ringi arv: Venemaa rünnakute keskmine arv päevas Ukraina kindralstaabi teadete järgi. Klõpsa märgil või alal, et lugeda lähemalt.';

export const KIND_NAME = {
  missile: { ua: 'Ukraina õhutõrjerakett', ru: 'Vene rakett', unk: 'kinnitamata päritoluga rakett' },
  ship: { ua: 'Ukraina droonid', ru: 'Vene droon', unk: 'kinnitamata päritoluga droonid' }
};
/** What happened, in the short line under an incident; `what` where a source only suspects it. */
export const resultName = (m) => m.what || RESULT_NAME[m.result];
export const originName = (m) => (m.label ? m.label : m.kind ? KIND_NAME[m.kind][m.origin] : ORIGIN_NAME[m.origin]);

/** Legend entries: [symbol, text, where it applies]. kaart: the map at rest; lend: while a flight is shown; euroopa: the widest view. */
export const LEGEND = [
  ['ab-ua', 'Ukraina droon', 'euroopa'],
  ['ab-ru', 'Vene droon', 'euroopa'],
  ['ab-ru', 'Vene droon lähiriigis, kuni 23.11.2026', 'regioon laht'],
  ['ab-ru-shot', 'Vene droon tulistati alla', 'regioon laht'],
  ['ab-unk', 'päritolu teadmata', 'euroopa'],
  ['ab-ua-shot', 'tulistati alla', 'euroopa'],
  ['abk-missile-ru', 'rakett', 'euroopa regioon laht'],
  ['abk-ship-unk', 'laev, mida tabasid droonid', 'euroopa'],
  ['ab-ru-sel', 'valitud märk', 'euroopa'],
  ['uaOccupied', 'okupeeritud ala: Venemaa kontrolli all olevad asulad (VIINA)', 'ukraina'],
  ['uaCrimea', 'Krimm, mille Venemaa annekteeris 2014', 'ukraina'],
  ['uaClaimed', 'neli oblastit, mille annekteerimisest Venemaa teatas 2022 (halduspiirid, mitte rindejoon)', 'ukraina'],
  // the air war's marks (fifty-fourth language pass)
  ['awUa', 'Ukraina oblast: päevad, mil Ukraina õhuvägi teatas Venemaa droonist või raketist', 'ukraina'],
  ['awRu', 'Venemaa piirkond või okupeeritud Krimm: päevad, mil Venemaa kaitseministeerium teatas Ukraina droonide allatulistamisest', 'ukraina'],
  ['awSize', 'mitmel päeval piirkonda nimetati, 1.10.–30.11.2026 (61 päeva)', 'ukraina'],
  ['awZero', 'ei nimetatud ühelgi päeval', 'ukraina'],
  ['awSector', 'rindelõik; arv ringis näitab, mitu korda päevas Venemaa seal keskmiselt ründas (Ukraina kindralstaabi teadete järgi)', 'ukraina'],
  ['awFront', 'rindejoon läbib oblastit: loendus hõlmab ainult osa rünnakutest', 'ukraina'],
  ['awOcc', 'okupeeritud osa: ei ole teada, mitmel päeval droone oli', 'ukraina'],
  ['poi', 'õhusõjaga seotud paik', 'ukraina'],
  ['drone', 'Ukraina droon, tegelik asukoht', 'lend'],
  ['drone-ghost', 'koht, kus droon enda arvates on', 'lend'],
  ['track', 'jälg Eesti õhupildis', 'lend'],
  ['track-coast', 'ennustatud jälg: droon ei ole praegu nähtav', 'lend'],
  ['drone-ru', 'Vene tüüpi droon', 'lend'],
  ['fighter', 'liitlaste hävitajapaar', 'lend'],
  ['target', 'sihtmärk', 'kaart lend regioon laht'],
  ['zone', 'Venemaa õhutõrje ja segamine, tinglik asukoht', 'kaart lend regioon laht'],
  ['band', 'Ukraina droonide üldine suund Venemaa sihtmärkide poole, tinglik', 'kaart lend regioon'],
  ['ruDrone', 'Venemaa droonide suund Ukraina pihta, Ukraina õhuväe teatel, 1.10.–30.11.2026', 'regioon'],
  ['ruMissile', 'Venemaa rakettide suund Ukraina pihta, Ukraina õhuväe teatel, 1.10.–30.11.2026', 'regioon'],
  ['limit', 'territoriaalmere piir', 'kaart lend laht'],
  ['border-ru', 'Eesti ja Venemaa piir', 'kaart lend laht'],
  ['base', 'lennubaas, kust tõusevad õhku NATO liitlaste hävitajad', 'kaart lend regioon laht'],
  ['poi', 'klõpsa märgil, et lugeda Valdai või kogu Ukraina kohta', 'regioon'],
  // the map «Soome laht» (fifty-fourth language pass)
  ['wreck', 'Ukraina droon kukkus Soomes alla', 'laht'],
  ['seen', 'Soome õhuvägi nägi piiri lähedal droone', 'laht'],
  ['hit-ua', 'Vene laev, mida tabasid Ukraina droonid', 'laht'],
  ['alert', 'maakond, kus kehtib ohuteavitus', 'lend'],
  ['wreck-ee', 'droon kukkus Eestis alla', 'lend'],
  ['wreck', 'droon kukkus alla väljaspool Eestit', 'lend'],
  ['gone', 'Venemaa õhutõrje hävitas drooni', 'lend'],
  ['hit', 'droon jõudis sihtmärgini', 'lend'],
  ['ab-ru', 'Vene tüüpi droon kukkus alla', 'lend'],
  ['miss', 'hävitaja rakett ei tabanud', 'lend'],
  ['inc-crash', 'juhtum: kukkus Eesti pinnale', 'kaart regioon laht'],
  ['inc-pass', 'juhtum: sisenes Eesti õhuruumi ja lahkus', 'kaart regioon laht'],
  ['inc-pass-approx', 'katkendlik kontuur: juhtumi koht on umbkaudne', 'kaart regioon laht'],
  ['inc-shot', 'juhtum: hävitaja tabamus', 'kaart regioon laht']
];

export const BASIS_LABEL = { allikas: 'allikas', taust: 'taust', oletus: 'oletus' };

export const GROUP_TITLE = { droon: 'Droon', eesti: 'Eesti õhupilt ja ohuteavitus', tuli: 'Tulistamise piirangud' };

// the tab «Eeldused»: what the simulation assumes. The counts are computed from PARAMS in panel.js.
export const ASSUME = {
  eyebrow: 'Simulatsiooni eeldused',
  title: 'Mida simulatsioonis eeldatakse',
  summary: (n, sourced, guessed, list) => `<p>Näidislennud ja vaba läbimäng on arvutatud simulatsiooniga, mille aluseks on ${n} arvu. Allikast pärineb neist ${sourced}: ${list}. Ülejäänud ${guessed} on oletused, näiteks pöördekiirus, suunaviga segamise ajal ja tabamise tõenäosus. Oletused ei põhine mõõtmistel, vaid need on valitud nii, et oleks näha, kuidas mehhanismid toimivad. Seepärast ei ole ükski läbimängu tulemus hinnang tegelikkusele.</p>`,
  mechTitle: 'Reeglid',
  mechIntro: 'Iga reegli juures on kirjas, millest see lähtub. «Allikas» tähendab, et reegel kordab kaitseminister Martin Heremi või kaitseväe selgitust. «Taust» on üldteada või avalikest allikatest lisatud teave. «Oletus» on selle ülevaate jaoks tehtud valik, mida ükski allikas ei kinnita. «Arvud: oletus» tähendab, et reegel pärineb allikast, kuid selle arvud on oletatud.',
  sourcedTitle: 'Allikast pärit arvud',
  guessedTitle: 'Oletatud arvud',
  guessedIntro: 'Need arvud on valitud selle ülevaate jaoks. Ükski allikas neid ei anna.'
};

// ---------- the accusations view: text of this model, beside the author's text in claims.js ----------

/** caution: the author's sentences on the claim that Russia steers drones on purpose. */
export const CLAIMS_ABOUT_RUSSIA = (caution) => `<p>Sama mõõdupuuga tuleb hinnata ka väiteid, mida Eesti, tema liitlased ja Ukraina esitavad Venemaa kohta. Neid on kolm ja need ei ole ühtviisi tõendatud.</p>
<ol class="checks">
<li><b>Droone eksitab Venemaa elektrooniline sõjapidamine.</b> Nii hindab kaitsevägi. Selle kasuks räägivad kaks asjaolu: droonid on Eesti õhuruumi sisenenud peamiselt idapiiri lähedal ja kaitsepolitsei hinnangul viis 2025. aasta augustis Eestisse kukkunud Ukraina drooni kursilt kõrvale Venemaa GPS-segamine ja muu elektrooniline võitlus. Ühegi üksiku drooni kohta ei ole avaldatud andmeid, mis seda põhjust tõendaksid. Kaitseminister nimetas võimalike põhjustena ka seadistusviga ja õhutõrje tabamust. 11. novembri juhtumi kohta ei olnud tema sõnul kellelgi tõendatud selgitust.</li>
<li><b>Venemaa suunab droone Balti riikidesse sihilikult.</b> ${caution}</li>
<li><b>Vene droonid naaberriikide kohal on tahtlik proovilepanek.</b> Leedus on seda väidetud kahel korral. 2025. aasta juuli juhtumi kohta kirjutas seda meedia nimetamata allikatele viidates. 2026. aasta septembris ütles president, et droonidel võidakse lasta kursilt kõrvale kalduda tahtlikult. Mõlemal korral oli ametlik hinnang siiski, et droon oli teel Ukrainasse ja sattus Leetu kogemata. Ülevaate koostamisel ei leitud tõendeid tahtlikkuse kohta.</li>
</ol>`;

export const CLAIM_WEIGHT = `<p>Väidete kaal ei ole võrdne. Venemaa väidet, et Eesti avas õhuruumi, saab kontrollida kauguse, arvude ja kohtade järgi ning need räägivad selle vastu. Hinnang elektroonilise sõjapidamise kohta sobib kokku sellega, kus droonid Eestisse satuvad, kuid toetub andmetele, mida kaitsevägi ei avalda. Sihilikku suunamist ega tahtlikku proovilepanekut ei ole seni tõendatud.</p>`;

export const CLAIMS_RU_SRC = ['errAakre', 'lrtLT', 'lrtPres26', 'tv3Pres26', 'lrtKaunas26'];
