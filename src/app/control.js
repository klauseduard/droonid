// The mode «Juhtimine» of «Droonitüübid»: who steers a drone, and how far a command reaches.
//
// Every row shares one linear distance axis. A solid bar is the stretch over which a person's command reaches the
// drone, a dotted line the stretch that it flies on its own; the slider puts a drone at one distance in every row. Two
// reported exceptions stand apart: a command through a satellite, and one from drone to drone, which has no published
// distance and is therefore drawn off the axis.
//
// Invariant: a length on the axis comes from REACH in src/content/control.js, which names what it rests on; the drawing
// adds no distance of its own. Nothing moves unless the reader moves it, so reduced motion needs no variant.

import { CONTROL, REACH } from '../content/control.js';
import { setHtml } from './html.js';

const PLANE = 'M-11 -1.6L5 -1.6L11 0L5 1.6L-11 1.6Z M-1 -1.6L-6 -9L-2.6 -9L4 -1.6Z M-1 1.6L-6 9L-2.6 9L4 1.6Z M-11 -1.6L-13 -4.5L-10.5 -4.5L-8.5 -1.6Z M-11 1.6L-13 4.5L-10.5 4.5L-8.5 1.6Z';
const ROTOR = 'a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0';
const QUAD = `M-6 -6L6 6M6 -6L-6 6M-9.5 -6${ROTOR}M2.5 -6${ROTOR}M-9.5 6${ROTOR}M2.5 6${ROTOR}`;
const SAT = 'M-4 -4h8v8h-8z M-15 -2.5h9v5h-9z M6 -2.5h9v5h-9z';
const PAD_L = 24, PAD_R = 16;

/** How each row is drawn; side is the colour (ua, ru, or any for both). The order is the order on the page. */
const ROWS = [
  { id: 'fpv', group: 'usual', side: 'any', quad: true },
  { id: 'orlan', group: 'usual', side: 'ru' },
  { id: 'kaug', group: 'usual', side: 'any', waypoints: true },
  { id: 'sat', group: 'except', side: 'ua', via: 'sat', waypoints: true },
  { id: 'mesh', group: 'except', side: 'ru', via: 'drones' }
].map((r) => ({ ...r, ...CONTROL.rows[r.id], ...REACH[r.id] }));

/** stage: the element to draw in; pick(id) when the reader clicks a row (null: the same row again). */
export function createControl(stage, pick) {
  const max = REACH.axis;
  let km = REACH.ref, sel = null, W = 0;
  const X = (d) => PAD_L + (W - PAD_L - PAD_R) * d / max;
  const man = (y) => `<path class="man" d="M8 ${y - 12}a4 4 0 1 1 .01 0zM2 ${y + 9}v-11q0 -7 6 -7t6 7v11z"/>`;
  const plane = (x, y, quad) => `<path class="plane${quad ? ' quad' : ''}" d="${quad ? QUAD : PLANE}" transform="translate(${x} ${y})"/>`;
  const text = (x, y, s, cls = '', end = 'start') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${end}">${s}</text>`;
  const state = (r) => (r.via === 'drones' ? r.st : km <= r.led ? CONTROL.led : km <= r.alone ? r.st || CONTROL.alone : CONTROL.none);
  const svg = (r, H, h) => `<svg width="${W}" height="${H}" class="${r.side}" aria-hidden="true">${h}</svg>`;

  /** From drone to drone: off the axis, with a gap, since neither the distance nor the number of drones is published. */
  function chainLane(r) {
    const y = 34, s = Math.min(74, (W - 60) / 4.6), xs = [1, 2, 3.4].map((k) => 14 + k * s);
    return svg(r, 92, `${man(y)}<path class="link" d="M20 ${y}H${xs[1] + s * 0.42}M${xs[2] - s * 0.42} ${y}H${xs[2]}"/>` + xs.map((x) => plane(x, y)).join('')
      + text((xs[1] + xs[2]) / 2, y + 4, '…', '', 'middle') + text(20, y + 36, r.note));
  }

  function lane(r) {
    if (r.via === 'drones') return chainLane(r);
    const sat = r.via === 'sat', H = sat ? 92 : 66, y = sat ? 68 : 42, end = Math.min(r.alone, max);
    let h = `<path class="refl" d="M${X(REACH.ref)} 0V${H}"/><path class="now" d="M${X(km)} 0V${H}"/>`;
    if (r.alone > r.led) h += `<path class="alone" d="M${X(r.led)} ${y}H${X(end)}"/>`;
    // four points stand for a route entered before the start; their places mean nothing
    if (r.waypoints) h += [0.12, 0.33, 0.52, 0.72].map((k) => `<circle class="wpt" cx="${X(k * max)}" cy="${y}" r="3.6"/>`).join('');
    if (r.alone > max) h += `<path class="stop" fill="none" d="M${X(max) + 3} ${y - 6}l8 6l-8 6"/>`;
    if (r.led) h += man(y) + `<path class="cmd" d="M${X(0)} ${y}H${X(r.led)}"/>`;
    if (r.led && r.alone > r.led) h += `<path class="stop" d="M${X(end)} ${y - 8}v16"/>` + text(X(r.led), y + 21, `${r.led} km`, 'dim', 'middle') + text(X(end), y + 21, `${r.alone} km`, 'dim', 'middle')
      + text(X(0), y - 13, r.note, 'on') + text((X(r.led) + X(end)) / 2, y - 13, r.note2, 'on', 'middle');
    else if (r.led) h += text(X(r.led) + 18, y + 4, r.note, 'on');
    if (sat) {
      const sx = X(0.43 * max), sy = 18, tx = X(km), lx = tx > sx ? 12 : tx < sx - 40 ? -6 : 0;
      h += `${man(y)}<path class="link" d="M${PAD_L - 6} ${y - 8}L${sx - 12} ${sy + 7}"/><path class="link maybe" d="M${sx + lx} ${sy + 7}L${tx} ${y - 11}"/>`
        + `<text class="q on" x="${(sx + lx + tx) / 2}" y="${(sy + y) / 2 + 4}" text-anchor="middle">?</text><path class="sat" d="${SAT}" transform="translate(${sx} ${sy})"/>` + text(sx + 22, sy + 1, r.note, 'on');
    } else if (!r.led) h += text(X(0.12 * max), y - 13, r.note, 'on');
    if (km <= Math.max(r.led, r.alone)) h += plane(X(km), r.quad ? y - 17 : y, r.quad);
    return svg(r, H, h);
  }

  const row = (r) => `<button type="button" class="ctl-row" data-row="${r.id}" aria-pressed="false"><span class="ctl-t"><b>${r.name}</b><span class="task">${r.task}</span><span class="vh">${r.say}</span><span class="st"></span></span><span class="ctl-lane"></span></button>`;
  const group = (g) => `<h3 class="ctl-h">${CONTROL[g]}</h3>` + ROWS.filter((r) => r.group === g).map(row).join('');
  setHtml(stage, `<div class="ctl"><p class="stage-hint">${CONTROL.hint}</p><div class="ctl-axis"><label class="ctl-now" for="ctl-km">${CONTROL.axis}<output id="ctl-out" for="ctl-km"></output></label>`
    + `<div class="ctl-scale"><svg width="100%" height="74" aria-hidden="true"></svg><input id="ctl-km" type="range" min="10" max="${max}" step="10" value="${km}"></div></div>${group('usual')}${group('except')}</div>`);
  const input = stage.querySelector('#ctl-km'), scale = stage.querySelector('.ctl-scale');

  function draw() {
    for (const r of ROWS) {
      const el = stage.querySelector(`[data-row="${r.id}"]`), st = el.querySelector('.st'), s = state(r);
      setHtml(el.querySelector('.ctl-lane'), lane(r));
      st.textContent = s;
      st.classList.toggle('off', s === CONTROL.none);
      el.setAttribute('aria-pressed', String(r.id === sel));
    }
    stage.querySelector('#ctl-out').textContent = `${km} km`;
    input.setAttribute('aria-valuetext', `${km} km. ` + ROWS.filter((r) => !r.via).map((r) => `${r.name}: ${state(r)}`).join('. '));
  }

  /** The drawing is laid out for its width, so that text keeps its size on a phone. */
  function layout() {
    W = scale.clientWidth;
    if (!W) return;
    input.style.left = `${PAD_L - 13}px`;
    input.style.width = `${W - PAD_L - PAD_R + 26}px`;
    const step = W < 420 ? 200 : 100, ticks = [];
    for (let d = step; d <= max; d += step) if (!(step === 200 && d === 800)) ticks.push(d);   // 800 would touch the mark at 860
    setHtml(scale.querySelector('svg'), `<path class="refl" d="M${X(REACH.ref)} 18V74"/>` + text(X(REACH.ref) + 14, 12, CONTROL.refLabel, 'reft', 'end')
      + ticks.map((d) => `<path class="tk" d="M${X(d)} 38v8"/>` + text(X(d) + (d === max ? 14 : 0), 62, d === max ? `${d} km` : d, 'dim', d === max ? 'end' : 'middle')).join(''));
    draw();
  }

  input.addEventListener('input', () => { km = Number(input.value); draw(); });
  for (const b of stage.querySelectorAll('.ctl-row')) b.addEventListener('click', () => pick(sel === b.dataset.row ? null : b.dataset.row));
  const ro = new ResizeObserver(layout);
  ro.observe(scale);
  layout();
  return { select(id) { sel = id; if (W) draw(); }, stop() { ro.disconnect(); } };
}
