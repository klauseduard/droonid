// Terms that open a short explanation where they first appear in a text. The explanations reuse text that the
// model already has: the author's drone type cards and the model's rules. Each entry names the topic that tells more.
//
// match: the stem of the term; any Estonian ending may follow, so «peibutusdroonid» and «peibutise» also match.

import { TYPES, TYPES_SRC } from './dronetypes.js';
import { RULES } from '../sim/rules.js';
import { SAFETY } from './safety.js';

const type = (name) => {
  const t = TYPES.find((x) => x.name === name);
  if (!t) throw new Error('no drone type card named ' + name);
  return `<p>${t.text}</p><p class="ex">${t.examples}</p>`;
};
const rule = (id) => {
  const r = RULES.find((x) => x.id === id);
  if (!r) throw new Error('no rule ' + id);
  return { html: `<p>${r.text}</p>`, src: r.src };
};

export const GLOSSARY = [
  { id: 'kaugdroon', match: ['kaugmaa ründedroon', 'kaugdroon'], title: 'Kaugmaa ründedroon', html: type('Kaugmaa ründedroon'), topic: 'tyybid', src: TYPES_SRC },
  { id: 'reaktiiv', match: ['reaktiivmootoriga ründedroon', 'reaktiivmootoriga droon', 'reaktiivdroon'], title: 'Reaktiivmootoriga ründedroon', html: type('Reaktiivmootoriga ründedroon'), topic: 'tyybid', src: TYPES_SRC },
  { id: 'peibutus', match: ['peibutusdroon', 'peibutis'], title: 'Peibutusdroon', html: type('Peibutusdroon'), topic: 'tyybid', src: TYPES_SRC },
  { id: 'luure', match: ['luuredroon'], title: 'Luuredroon', html: type('Luuredroon'), topic: 'tyybid', src: TYPES_SRC },
  { id: 'puudur', match: ['püüdurdroon'], title: 'Püüdurdroon', html: type('Püüdurdroon'), topic: 'tyybid', src: TYPES_SRC },
  // the author's wish, 27.12.2026: what a missile is launched from, in one place instead of in every text
  { id: 'tiibrakett', match: ['tiibraket'], title: 'Tiibrakett',
    html: '<p>Tiibrakett lendab nagu lennuk: tiivad hoiavad seda õhus ja reaktiivmootor annab tõukejõu. Rakett võib lennata madalal maapinna kohal ning järgib ette antud teekonda. Sõltuvalt mudelist lastakse see välja lennukilt, laevalt või maapinnalt.</p>'
      + '<p>CSIS-i andmetel lastakse Venemaa rakett H-101 välja pommituslennukilt ning Kalibr laevalt või allveelaevalt. Ukraina raketid Flamingo ja Neptun lastakse välja maapinnalt.</p>'
      + '<p>Tiibrakett juhib end ise ja pilooti sellel ei ole. Mõnda uuemat raketti saab operaator lennu lõpus kaamerapildi järgi suunata või ründe katkestada.</p>'
      + '<p>Ka kaugmaa ründedroon järgib ette antud teekonda, kuid lendab enamasti propelleri jõul. Tiibrakett on kiirem ja kannab raskemat lõhkepead.</p>',
    topic: 'torje', src: ['accRaketid', 'csisKh101', 'csisKalibr', 'csisFlamingo', 'csisNeptun'] },
  { id: 'ballistiline', match: ['ballistili[a-z]* raket'], title: 'Ballistiline rakett',
    html: '<p>Ballistilist raketti kiirendab mootor ainult lennu alguses. Edasi lendab rakett ilma mootori jõuta kõrges kaares ja langeb suure kiirusega sihtmärgile. Tiibrakett seevastu lendab kogu tee mootori jõul.</p>'
      + '<p>Venemaa ballistiline rakett Iskander-M lastakse CSIS-i andmetel välja stardiseadmelt, mis saab maanteel liikuda.</p>',
    topic: 'torje', src: ['accRaketid', 'csisIskander'] },
  { id: 'bap', match: ['Balti õhuturb', 'Balti õhuturve', 'Balti õhukaitsemissioon', 'NATO õhuturb'], title: 'Balti õhuturve',
    html: '<p>Eestil, Lätil ja Leedul endal hävitajaid ei ole. Seepärast kaitsevad nende õhuruumi NATO liitlaste hävitajad. Missioon algas 2004. aastal samal päeval, kui Balti riigid NATO-ga ühinesid. Liitlased vahetuvad tavaliselt iga nelja kuu järel. Hävitajad paiknevad Leedus Šiauliai lennubaasis ja 2014. aastast ka Eestis Ämaris ning on valmis õhku tõusma ööpäev läbi. Kaitseväe sõnul on see rahuaegne õhukaitseoperatsioon, mida võib võrrelda piirivalvega.</p>'
      + '<p>NATO Ankara tippkohtumise otsusel muutus õhuturve 1. augustil 2026 õhukaitsemissiooniks. Varem jälgiti õhuruumi ja reageeriti rikkumistele; nüüd saab vajaduse korral kasutada NATO integreeritud õhukaitsesüsteemi kõiki võimeid.</p>',
    topic: 'torje', src: ['milAmari', 'natoBap', 'milTurk'] },
  { id: 'ohuruum', match: ['õhuruum', 'õhupiir'], title: 'Õhuruum ja selle rikkumine',
    html: '<p>Rahvusvahelise tsiviillennunduse konventsiooni (Chicago, 1944) järgi on igal riigil täielik ja ainuõiguslik suveräänsus oma territooriumi kohal oleva õhuruumi üle. Territooriumi hulka kuuluvad maismaa ja territoriaalmeri. Eesti õhuruum ulatub seega ka territoriaalmere ja Peipsi järve Eesti osa kohale.</p>'
      + '<p>Konventsioon kehtib ainult tsiviilõhusõidukite kohta. Sõjaväe, tolli ja politsei õhusõidukid on riiklikud õhusõidukid ja tohivad teise riigi kohal lennata ainult selle riigi loal. Eestis annab välisriigi riiklikule õhusõidukile lennuloa kaitseminister või tema volitatud isik. Siseministri sõnul ei ole Eesti lubanud oma õhuruumi kasutada sõjategevuseks.</p>'
      + '<p>Eesti lennundusseaduse järgi ei pea õhusõidukis olema pilooti. Kas ühesuunaline ründedroon on rahvusvahelise õiguse mõttes õhusõiduk või pigem tiibraketiga sarnane laskemoon, selle kohta ülevaate koostamisel autoriteetset vastust ei leitud.</p>',
    topic: 'suudistused', src: ['icaoChicago', 'rtKrks', 'kk604', 'rtLennundus'] },
  { id: 'nato45', match: ['artikli 4', 'artikkel 4', 'artiklit 4', 'artikli 5', 'artikkel 5', 'artiklit 5'], title: 'NATO artiklid 4 ja 5',
    html: '<p>Põhja-Atlandi lepingu artikli 4 järgi peavad liitlased nõu, kui mõne liitlase arvates on ohus ükskõik millise liitlase territoriaalne terviklikkus, poliitiline sõltumatus või julgeolek. NATO andmetel on artiklit 4 kasutatud üheksa korda. Kaks viimast korda olid 2025. aasta septembris: Poola taotles konsultatsioone pärast Vene droonide tungimist Poola õhuruumi ja Eesti pärast seda, kui kolm Vene hävitajat rikkusid 19. septembril Eesti õhuruumi.</p>'
      + '<p>Artikli 5 järgi loetakse relvastatud rünnakut ühe või mitme liitlase vastu rünnakuks nende kõigi vastu. Iga liitlane abistab rünnatut nii, nagu peab vajalikuks, sealhulgas relvajõu kasutamisega. NATO andmetel on artiklit 5 rakendatud ainult üks kord, pärast 11. septembri 2001 rünnakuid USA vastu. NATO rõhutab, et konsultatsioonid artikli 4 alusel ei tähenda artikli 5 kaalumist.</p>'
      + '<p>NATO konsultatsioonide loetelu on viimati uuendatud 23. septembril 2025.</p>',
    topic: 'torje', src: ['natoTreaty', 'natoArt4', 'natoArt5'] },
  { id: 'otsus', match: ['allatulista', 'alla tulista', 'tulistas alla', 'tulistasid alla', 'tulistati alla', 'alla lask', 'lasti alla'], title: 'Kes otsustab Eestis drooni alla tulistada',
    html: '<p>Rahuajal kasutab kaitsevägi jõudu kaitseväe korralduse seaduse alusel. Alates 19. juulist 2026 lubab seadus jõudu kasutada «Eesti riigi vastu suunatud relvastatud ründe tõrjumisel». Seaduse muudatuse seletuskirja järgi on selle all mõeldud ka sõjalist drooni, mis jõuab Eesti õhuruumi tahtlikult või tahtmatult; seaduse tekst ise eksinud droone eraldi ei nimeta. Kui rünne tuleb väljastpoolt Eestit, otsustab kaitseminister, kas jõudu kasutama hakata. Kui ministrit ei jõuta õigel ajal teavitada, võib käsu anda rünnet vahetult tuvastav ülem või tema otsene ülem.</p>'
      + '<p>Samast kuupäevast võib kaitsevägi tõrjuda droonist lähtuvat vahetut ohtu ka siis, kui politsei ei saa seda õigel ajal teha.</p>'
      + '<p>Täpsemad jõu kasutamise reeglid ei ole toonase kaitseministri Hanno Pevkuri sõnul avalikud. Vastuse järgi, mille ta andis 19. mail 2026 Riigikogu liikme kirjalikule küsimusele, osalevad vajaduse korral droonitõrjes Eesti õhuruumis ka Balti õhuturbe lennukid. Kes andis samal päeval Põltsamaa kohal käsu drooni alla tulistada, ei selgu ülevaate jaoks loetud allikatest. Minister ütles, et otsus sõltub iga kord ohuhinnangust, eelkõige võimalikust kahjust Eesti territooriumile ja inimestele.</p>',
    topic: 'torje', src: ['rtKks', 'rtMaarus162', 'memo902', 'kk538', 'errPevkur1905'] },
  { id: 'rusud', match: ['rusu', 'droonitük', 'drooni tük', 'jäänus'], title: 'Kui leiad drooni tükke', html: SAFETY.term, pane: 'ohuteavitus#safety-found', src: SAFETY.found.src },
  // the words of the Defence Forces and of others for one activity; it stands before «segamine», which is a part of it
  { id: 'elektrooniline', match: ['elektroonili[a-z]* (?:sõjapidami|võitlu|sõjategevu)'], title: 'Elektrooniline sõjapidamine',
    html: '<p>Elektrooniline sõjapidamine ehk elektrooniline võitlus tähendab, et vastase sidet ja navigatsiooni häiritakse raadiosignaalidega. Signaale nii segatakse kui ka võltsitakse.</p><p>Droon määrab oma asukoha satelliitide nõrga signaali järgi. Segamine summutab selle signaali ja droon ei tea enam täpselt, kus ta on. Võltsimine annab droonile vale asukoha ja droon pöörab selle järgi valele kursile. Raadiosignaal drooni ei purusta, kuid droon võib selle tõttu teelt eksida. Selgitus on koostatud selle ülevaate jaoks ega pärine ühestki allikast.</p>', topic: 'kulg', src: ['mil1905', 'errTTJA', 'modLV'] },
  { id: 'inertsiaal', match: ['inertsiaalandur'], title: 'Inertsiaalandur', html: '<p>Inertsiaalandur mõõdab drooni kiirendusi ja pöördeid. Nende järgi arvutatakse, kui kaugele ja mis suunas droon on lennanud. Satelliitide signaali selleks vaja ei ole. Iga väike mõõteviga aga lisandub eelmistele, nii et arvutatud asukoht erineb tegelikust üha rohkem.</p>', topic: 'sees', src: ['errNewsGNSS'] },
  { id: 'segamine', match: ['segamis', 'segamine', 'segaja'], title: 'Segamine', ...rule('segamine'), topic: 'sees' },
  { id: 'voltsimine', match: ['võltsimi', 'võltsitud signaal', 'võltsitud asukoh'], title: 'Võltsimine', ...rule('voltsimine'), topic: 'sees' }
];

export const GLOSSARY_TEXT = { more: (label) => `Loe edasi: «${label}»`, close: 'Sulge', pane: { ohuteavitus: 'Ohuteavitus' } };
