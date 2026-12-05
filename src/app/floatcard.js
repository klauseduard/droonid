// A card over the map that the reader can move aside: the text of a chosen incident abroad, so that the panel keeps
// the list and the map stays in view. It opens at the top left of the stage. Dragging its head, or the arrow keys
// while the head has focus, moves it; it always stays inside the stage. On a narrow screen it sits at the bottom of
// the stage and does not move.

import { setHtml } from './html.js';
import { linkTerms } from './glossary.js';

const NARROW = '(max-width: 860px)';

export function createFloatCard(el, onClose) {
  const head = el.querySelector('.float-head'), body = el.querySelector('.float-body');
  const eyebrow = el.querySelector('.float-eyebrow'), title = el.querySelector('.float-title');
  let pos = null;   // the reader's position {x, y} in stage pixels, once the card has been moved

  /** Keep the card inside the stage, at the reader's position or at its starting corner. */
  function place() {
    if (!pos || matchMedia(NARROW).matches) { el.style.left = ''; el.style.top = ''; return; }
    const s = el.parentElement.getBoundingClientRect(), r = el.getBoundingClientRect();
    pos = { x: Math.min(Math.max(0, pos.x), s.width - r.width), y: Math.min(Math.max(0, pos.y), s.height - head.offsetHeight) };
    el.style.left = pos.x + 'px'; el.style.top = pos.y + 'px';
  }

  head.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('button') || matchMedia(NARROW).matches) return;
    const r = el.getBoundingClientRect(), s = el.parentElement.getBoundingClientRect();
    const dx = e.clientX - r.left, dy = e.clientY - r.top;
    try { head.setPointerCapture(e.pointerId); } catch { /* a pointer that cannot be captured still drags while it stays on the head */ }
    el.classList.add('moving');
    const move = (ev) => { pos = { x: ev.clientX - s.left - dx, y: ev.clientY - s.top - dy }; place(); };
    const up = () => { el.classList.remove('moving'); head.removeEventListener('pointermove', move); head.removeEventListener('pointerup', up); head.removeEventListener('pointercancel', up); };
    head.addEventListener('pointermove', move);
    head.addEventListener('pointerup', up);
    head.addEventListener('pointercancel', up);
  });
  head.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
    if (!step || matchMedia(NARROW).matches) return;
    e.preventDefault();
    const r = el.getBoundingClientRect(), s = el.parentElement.getBoundingClientRect();
    pos = { x: (pos ? pos.x : r.left - s.left) + step[0], y: (pos ? pos.y : r.top - s.top) + step[1] };
    place();
  });
  const close = () => { hide(); if (onClose) onClose(); };
  el.querySelector('.float-x').addEventListener('click', close);
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  window.addEventListener('resize', () => { if (!el.hidden) place(); });

  function show(card) {
    eyebrow.textContent = card.eyebrow || '';
    title.textContent = card.title;
    setHtml(body, card.html);
    linkTerms(body);
    el.hidden = false;
    body.scrollTop = 0;
    place();
  }
  function hide() { el.hidden = true; }
  return { show, hide, body, get open() { return !el.hidden; } };
}
