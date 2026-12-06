// The overview strip under the Europe map's timeline: the whole span of months with a tick for every incident, and two
// handles that choose the period the axis above shows. The handles are HTML elements sized in screen pixels, so that a
// thumb can take them on a phone even where the timeline itself is drawn small; each is a slider for the keyboard
// (arrow keys one month, Shift with an arrow one year). Dragging between the handles moves the whole period.
//
// Invariant: 0 <= a < b <= months, in whole months from the start of the span; every change goes through set(), which
// keeps the invariant and reports it.

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/**
 * host: the element that receives the strip. months: the length of the span in months. label(i, end): the text of the
 * start handle at month i, or (end true) of the end handle, whose period ends just before month i.
 * marks: [{ month (fractional), colour }]. years: [{ month, text }]. text: { start, end, reset }. start: the first period.
 * onChange(a, b, final): the period changed; final is true when a drag ends or a key is released.
 */
export function createRange(host, { months, label, marks, years, text, start = [0, months], onChange }) {
  const wrap = document.createElement('div'); wrap.className = 'tl-range';
  const strip = document.createElement('div'); strip.className = 'tl-strip';
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${months} 10`); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
  const base = document.createElementNS(ns, 'line');
  Object.entries({ x1: 0, y1: 9.5, x2: months, y2: 9.5, class: 'tl-base' }).forEach(([k, v]) => base.setAttribute(k, v));
  svg.append(base);
  for (const m of marks) {
    const l = document.createElementNS(ns, 'line');
    Object.entries({ x1: m.month, y1: 1, x2: m.month, y2: 9, stroke: m.colour, class: 'tl-mark' }).forEach(([k, v]) => l.setAttribute(k, v));
    svg.append(l);
  }
  strip.append(svg);
  for (const y of years) {
    const s = document.createElement('span'); s.className = 'tl-year'; s.textContent = y.text; s.style.left = (100 * y.month / months) + '%';
    strip.append(s);
  }
  const sel = document.createElement('div'); sel.className = 'tl-sel';
  const ha = document.createElement('button'), hb = document.createElement('button');
  for (const [h, name] of [[ha, text.start], [hb, text.end]]) {
    h.type = 'button'; h.className = 'tl-h'; h.setAttribute('role', 'slider'); h.setAttribute('aria-label', name);
    h.setAttribute('aria-valuemin', '0'); h.setAttribute('aria-valuemax', String(months));
  }
  strip.append(sel, ha, hb);
  const reset = document.createElement('button'); reset.type = 'button'; reset.className = 'btn tl-reset'; reset.textContent = text.reset;
  wrap.append(strip, reset);
  host.append(wrap);

  let [a, b] = start;
  function place() {
    const pa = 100 * a / months, pb = 100 * b / months;
    ha.style.left = pa + '%'; hb.style.left = pb + '%';
    sel.style.left = pa + '%'; sel.style.width = (pb - pa) + '%';
    ha.setAttribute('aria-valuenow', String(a)); ha.setAttribute('aria-valuetext', label(a));
    hb.setAttribute('aria-valuenow', String(b)); hb.setAttribute('aria-valuetext', label(b, true));
    reset.hidden = a === 0 && b === months;
  }
  function set(na, nb, final) {
    na = clamp(Math.round(na), 0, months - 1); nb = clamp(Math.round(nb), na + 1, months);
    if (na === a && nb === b && !final) return;
    a = na; b = nb; place(); onChange(a, b, final);
  }
  const monthAt = (clientX) => { const r = strip.getBoundingClientRect(); return clamp((clientX - r.left) / r.width, 0, 1) * months; };

  // a handle or the selection follows the pointer; the pointer is captured, so a drag may leave the strip
  function drag(el, move) {
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault(); el.classList.add('drag');
      // capture keeps the drag when the finger leaves the handle; without it the drag still works over the handle
      try { el.setPointerCapture(e.pointerId); } catch { /* no active pointer, as in a synthetic event */ }
      const start = { x: monthAt(e.clientX), a, b };
      const onMove = (ev) => move(monthAt(ev.clientX), start, false);
      const onUp = (ev) => { el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerup', onUp); el.removeEventListener('pointercancel', onUp); el.classList.remove('drag'); move(monthAt(ev.clientX), start, true); };
      el.addEventListener('pointermove', onMove); el.addEventListener('pointerup', onUp); el.addEventListener('pointercancel', onUp);
    });
  }
  drag(ha, (m, s, final) => set(Math.min(m, b - 1), b, final));
  drag(hb, (m, s, final) => set(a, Math.max(m, a + 1), final));
  drag(sel, (m, s, final) => { const w = s.b - s.a, d = clamp(m - s.x, -s.a, months - s.b); set(s.a + d, s.a + d + w, final); });

  for (const [h, isA] of [[ha, true], [hb, false]]) {
    h.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 12 : 1;
      const delta = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step, PageDown: -12, PageUp: 12 }[e.key];
      let na = a, nb = b;
      if (delta != null) { if (isA) na = Math.min(a + delta, b - 1); else nb = Math.max(b + delta, a + 1); }
      else if (e.key === 'Home') { if (isA) na = 0; else nb = a + 1; }
      else if (e.key === 'End') { if (isA) na = b - 1; else nb = months; }
      else return;
      e.preventDefault(); set(na, nb, true);
    });
  }
  reset.addEventListener('click', () => set(0, months, true));
  place();
  return { set: (na, nb) => set(na, nb, true), get: () => [a, b] };
}
