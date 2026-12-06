// Term links: the first appearance of each glossary term in a text becomes a button that opens a short explanation
// beside it. Text inside links, buttons, headings, source lines and drawings is left alone.
//
// Invariant: linking only splits text nodes and inserts buttons; it never parses HTML, so it cannot change what the
// text says or inject anything.

import { GLOSSARY, GLOSSARY_TEXT } from '../content/glossary.js';
import { TOPICS } from '../content/menus.js';
import { setHtml } from './html.js';
import { srcLine } from './panel.js';

// a term starts at a word boundary; JavaScript's \b does not know õ, ä, ö and ü, so the boundary is written out. The
// boundary is a group, not a lookbehind: Safari before 16.4 (any iPhone still on iOS 15) rejects lookbehind, and a
// pattern it cannot parse would stop the whole page.
const LETTER = '\\p{L}';
const PATTERNS = GLOSSARY.map((g) => ({ g, re: new RegExp(`(^|[^${LETTER}])((?:${g.match.join('|')})${LETTER}*)`, 'iu') }));
const SKIP = 'a,button,summary,h1,h2,h3,label,svg,figcaption,.src,.eyebrow,.ex,table th,.term-pop';

let pop = null, onTopic = null, onPane = null;

/** Link the first appearance of each term inside root. here: the topic now open; an explanation that would lead to it
 *  leaves out its «Loe edasi» button. */
export function linkTerms(root, here) {
  const seen = new Set();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement && !n.parentElement.closest(SKIP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT)
  });
  const queue = [];
  while (walker.nextNode()) queue.push(walker.currentNode);
  while (queue.length) {
    const node = queue.shift();
    let best = null;
    for (const { g, re } of PATTERNS) {
      if (seen.has(g.id)) continue;
      const m = node.nodeValue.match(re);
      if (m) {
        const at = m.index + m[1].length;
        if (!best || at < best.at) best = { g, at, text: m[2] };
      }
    }
    if (!best) continue;
    const { g, at, text } = best;
    const rest = document.createTextNode(node.nodeValue.slice(at + text.length));
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'term'; btn.dataset.term = g.id; btn.textContent = text;
    btn.setAttribute('aria-haspopup', 'dialog');
    if (here) btn.dataset.here = here;
    node.nodeValue = node.nodeValue.slice(0, at);
    node.after(btn, rest);
    seen.add(g.id);
    queue.unshift(rest);   // the rest of the same text may hold another term
  }
}

/** Open the explanation beside a term button. */
function open(btn) {
  const g = GLOSSARY.find((x) => x.id === btn.dataset.term);
  if (!g) return;
  if (!pop) {
    pop = document.createElement('div');
    pop.className = 'term-pop'; pop.setAttribute('role', 'dialog'); pop.hidden = true;
    document.body.append(pop);
    pop.addEventListener('click', (e) => {
      if (e.target.closest('.term-x')) close();
      const t = e.target.closest('[data-term-topic]');
      if (t && onTopic) { close(); onTopic(t.dataset.termTopic); }
      const pn = e.target.closest('[data-term-pane]');
      if (pn && onPane) { close(); onPane(pn.dataset.termPane); }
    });
  }
  const topic = g.topic !== btn.dataset.here ? TOPICS.find((t) => t.id === g.topic) : null;
  setHtml(pop, `<h3>${g.title}</h3><button type="button" class="term-x" aria-label="${GLOSSARY_TEXT.close}">×</button>${g.html}`
    + (topic ? `<p><button type="button" class="btn" data-term-topic="${topic.id}">${GLOSSARY_TEXT.more(topic.label)}</button></p>` : '')
    + (g.pane ? `<p><button type="button" class="btn" data-term-pane="${g.pane}">${GLOSSARY_TEXT.more(GLOSSARY_TEXT.pane[g.pane.split('#')[0]])}</button></p>` : '') + srcLine(g.src));
  pop.setAttribute('aria-label', g.title);
  pop.hidden = false;
  const r = btn.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
  const left = Math.max(8, Math.min(r.left, innerWidth - w - 8));
  const below = r.bottom + 6 + h < innerHeight - 8;
  pop.style.left = left + 'px';
  pop.style.top = (below ? r.bottom + 6 : Math.max(8, r.top - h - 6)) + 'px';
  pop.querySelector('.term-x').focus();
}

export function closeTerm() { if (pop) pop.hidden = true; }
const close = closeTerm;

/** Listen once for clicks on term buttons anywhere on the page. handler: opens a topic by its id; paneHandler: opens a
 * tab of the panel by its name. */
export function initTerms(handler, paneHandler) {
  onTopic = handler;
  onPane = paneHandler;
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button.term');
    if (btn) { e.preventDefault(); open(btn); return; }
    if (pop && !pop.hidden && !e.target.closest('.term-pop')) close();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
}
