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
  { id: 'bap', match: ['Balti õhuturb', 'Balti õhuturve', 'Balti õhukaitsemissioon', 'NATO õhuturb'], title: 'Balti õhuturve',
    html: '<p>Eestil, Lätil ja Leedul endal hävitajaid ei ole. Seepärast kaitsevad nende õhuruumi NATO liitlaste hävitajad. Missioon algas 2004. aastal samal päeval, kui Balti riigid NATO-ga ühinesid. Liitlased vahetuvad tavaliselt iga nelja kuu järel. Hävitajad paiknevad Leedus Šiauliai lennubaasis ja 2014. aastast ka Eestis Ämaris ning on valmis õhku tõusma ööpäev läbi. Kaitseväe sõnul on see rahuaegne õhukaitseoperatsioon, mida võib võrrelda piirivalvega.</p>'
      + '<p>NATO Ankara tippkohtumise otsusel muutus õhuturve 1. augustil 2026 õhukaitsemissiooniks. Varem jälgiti õhuruumi ja reageeriti rikkumistele; nüüd saab vajaduse korral kasutada NATO integreeritud õhukaitsesüsteemi kõiki võimeid.</p>',
    topic: 'torje', src: ['milAmari', 'natoBap', 'milTurk'] },
  { id: 'rusud', match: ['rusu', 'droonitük', 'drooni tük', 'jäänus'], title: 'Kui leiad drooni tükke', html: SAFETY.term, pane: 'ohuteavitus#safety-found', src: SAFETY.found.src },
  { id: 'segamine', match: ['segamis', 'segamine', 'segaja'], title: 'Segamine', ...rule('segamine'), topic: 'sees' },
  { id: 'voltsimine', match: ['võltsimi', 'võltsitud signaal', 'võltsitud asukoh'], title: 'Võltsimine', ...rule('voltsimine'), topic: 'sees' }
];

export const GLOSSARY_TEXT = { more: (label) => `Loe edasi: «${label}»`, close: 'Sulge', pane: { ohuteavitus: 'Ohuteavitus' } };
