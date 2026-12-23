// The mode «Mootor» of «Droonitüübid»: the two kinds of engine, one above the other, seen from above on one general
// drone. What the engine does to the air answers three questions at once: width and arrows of the stream (speed),
// its filling (heat), and how the fuel burns (sound).
//
// Invariant: only the arrow in front of the nose is to scale (km/h from src/content/engines.js). The arrows of the stream
// are schematic, but always longer than the flight arrow of their lane, since a slower stream could not push the drone.
// The lanes do not move; the cutaways beside or below them (cutaway.js) run slowed down on a click. The sound starts
// only on a click and ends by itself, or when the reader leaves this mode or the browser's tab.

import { createCutaways, flash } from './cutaway.js';
import { setHtml } from './html.js';

const KINDS = ['piston', 'jet'];
const AHEAD = { piston: 1.15, jet: 1.45 };   // the stream against the flight arrow: a little faster, much faster; schematic
const TWO = 860;   // from this width on the cutaways stand beside the lanes
/** The scale of the drone and the room for the arrow at the nose, by the width of the lane. */
const size = (W) => (W < 340 ? { k: 0.9, fly: 56 } : W < 480 ? { k: 1, fly: 62 } : W < 700 ? { k: 1.3, fly: 112 } : { k: 1.62, fly: 170 });
const f = (v) => v.toFixed(1);

const arrow = (x, y, len, cls, h = 4) => {
  const d = Math.sign(len), e = x + len;
  return `<path class="${cls}" d="M${f(x)} ${f(y)}H${f(e - d * h)}"/><path class="${cls} hd" d="M${f(e)} ${f(y)}l${f(-d * h * 1.9)} ${f(-h)}v${f(2 * h)}z"/>`;
};
const text = (x, y, s, cls = '', end = 'start') => `<text class="${cls}" x="${f(x)}" y="${f(y)}" text-anchor="${end}">${s}</text>`;

/** One lane as text, W pixels wide. X runs right in units of the drone from its tail; Y down from its axis. */
export function laneSvg(T, kind, W) {
  const L = T.lanes[kind], { k, fly } = size(W), narrow = W < 480, wide = W >= 700;
  const body = 126 * k, tail = W - fly - 14 - body, H = 124 * k + (narrow ? 24 : 12), cy = H / 2;
  const X = (u) => tail + u * k, Y = (u) => cy + u * k, P = (...pts) => pts.map(([u, v], i) => `${i ? 'L' : 'M'}${f(X(u))} ${f(Y(v))}`).join('');
  const fast = fly * L.kmh[1] / T.speedMax;   // the flight arrow
  // the general drone: the same outline in both lanes, without a tail, so that the streams stay visible
  let h = `<path class="body" d="${P([35, -14], [52, -60], [64, -60], [92, -14])}${P([35, 14], [52, 60], [64, 60], [92, 14])}"/>`
    + `<path class="body" d="${P([0, -14], [104, -14])}Q${f(X(122))} ${f(Y(-11))} ${f(X(126))} ${f(Y(0))}Q${f(X(122))} ${f(Y(11))} ${f(X(104))} ${f(Y(14))}${P([0, 14]).replace('M', 'L')}Z"/>`;
  // the speed in one or two lines above the arrow: the longer one would touch the wing if it stood in one line
  const nose = X(126) + 8, vx = f(wide ? nose : W), step = narrow ? 18 : 26, vy = cy - (wide ? 20 : 26) - step * (L.speed.length - 1);
  h += arrow(nose, cy, fast, 'fly', narrow ? 5 : 7) + `<text class="v" text-anchor="${wide ? 'start' : 'end'}">`
    + L.speed.map((s, i) => `<tspan x="${vx}" y="${f(vy + i * step)}">${s}</tspan>`).join('') + '<tspan class="u"> km/h</tspan></text>';
  if (kind === 'piston') {
    const x0 = X(-9), len = fast * AHEAD[kind], gap = len + (narrow ? 9 : 22), n = Math.floor((x0 - 2) / gap);
    h += `<path class="edge" d="M${f(x0)} ${f(Y(-46))}C${f(x0 - 24 * k)} ${f(Y(-42))} ${f(x0 - 30 * k)} ${f(Y(-41))} 0 ${f(Y(-41))}M${f(x0)} ${f(Y(46))}C${f(x0 - 24 * k)} ${f(Y(42))} ${f(x0 - 30 * k)} ${f(Y(41))} 0 ${f(Y(41))}"/>`;
    // the small amount of hot exhaust, carried off in the propeller's air; the arrows leave room for it
    h += `<path fill="url(#mot-puff)" d="${P([11, -30.5], [-6, -31])}Q${f(X(-22))} ${f(Y(-33))} ${f(X(-36))} ${f(Y(-28))}Q${f(X(-22))} ${f(Y(-22))} ${f(X(-6))} ${f(Y(-25))}${P([11, -25.5]).replace('M', 'L')}Z"/>`;
    for (const r of [-30, -15, 0, 15, 30]) for (let i = 0; i < n; i++) if (!(r === -30 && i < (narrow ? 2 : 1))) h += arrow(x0 - 6 - i * gap, Y(r), -len, 'air', narrow ? 3 : 4.5);
    // cylinder with one flash, piston, rod, and the crank seen edge-on: the shaft runs along the drone
    h += `<path class="part" d="${P([11, -15], [11, -46], [31, -46], [31, -15])}"/><path class="hot" d="${flash(X(21), Y(-41), 8.5 * k, 4 * k)}"/><path class="part" d="${P([11, -31], [6, -31])}${P([11, -25], [6, -25])}"/>`
      + `<path class="solid" d="${P([12, -36], [30, -36], [30, -22], [12, -22])}Z"/><path class="rod" d="${P([21, -24], [21, -9])}"/><path class="shaft" d="${P([-7, 0], [15, 0], [15, -8], [27, -8], [27, 0], [34, 0])}"/>`
      + `<ellipse class="prop" cx="${f(X(-7))}" cy="${f(cy)}" rx="${f(2.4 * k)}" ry="${f(47 * k)}"/>`;
  } else {
    const x0 = X(-6), len = fast * AHEAD[kind], gap = len + 24, n = Math.max(1, Math.floor((x0 + 10) / gap));
    h += `<path fill="url(#mot-jet)" d="M${f(x0)} ${f(Y(-8))}L0 ${f(Y(-13))}V${f(Y(13))}L${f(x0)} ${f(Y(8))}Z"/>`;
    for (let i = 0; i < n; i++) h += arrow(x0 - 6 - i * gap, cy, -len, 'air jet', narrow ? 5 : 8);
    // an open tube: air enters in front, a steady flame, the nozzle
    h += `<path class="tube" d="${P([56, -12], [16, -12], [-6, -8], [-6, 8], [16, 12], [56, 12])}Z"/>`
      + `<path class="hot" d="${P([-6, -7], [16, -10.5])}C${f(X(26))} ${f(Y(-12))} ${f(X(33))} ${f(Y(-9))} ${f(X(38))} ${f(Y(-4))}L${f(X(38))} ${f(Y(4))}C${f(X(33))} ${f(Y(9))} ${f(X(26))} ${f(Y(12))} ${f(X(16))} ${f(Y(10.5))}L${f(X(-6))} ${f(Y(7))}Z"/>`
      + arrow(X(77), Y(-5.5), -17 * k, 'air', narrow ? 3 : 4.5) + arrow(X(77), Y(5.5), -17 * k, 'air', narrow ? 3 : 4.5)
      + `<path class="wall" d="${P([56, -12], [16, -12], [-6, -8])}${P([56, 12], [16, 12], [-6, 8])}"/>`;
  }
  const top = kind === 'piston' ? Y(-46) - 9 : Y(-13) - 8, bot = kind === 'piston' ? Y(42) + 17 : Y(13) + 17;
  const tx = narrow ? 0 : X(-13), at = narrow ? 'start' : 'end';
  h += text(tx, top, L.heat, 'hotx', at) + text(tx, bot, L.air, '', at);
  const fill = kind === 'piston' ? '<linearGradient id="mot-puff" x1="1" x2="0"><stop offset=".25" class="s1"/><stop offset="1" class="s0"/></linearGradient>'
    : '<linearGradient id="mot-jet" x1="1" x2="0"><stop offset="0" class="s1"/><stop offset="1" class="s2"/></linearGradient>';
  return `<svg class="${narrow ? 'narrow' : ''}" width="${W}" height="${f(H)}" role="img" aria-label="${L.say}"><defs>${fill}</defs>${h}</svg>`;
}

/** The view without its drawings. reduced: the reader asked for less motion, so the control steps instead of running. */
export function enginesHtml(T, reduced) {
  const C = T.cut;
  const lane = (kind) => {
    const L = T.lanes[kind];
    return `<section class="mot-l ${kind}"><h3>${L.name}</h3><p class="task">${L.who}</p><div class="mot-d"></div>`
      + `<div class="mot-s"><button type="button" class="btn" data-snd="${kind}" aria-pressed="false" aria-label="${L.listen}">${T.play}</button><p>${L.sound}</p></div></section>`;
  };
  const cut = (kind) => `<section class="mot-c ${kind}"><h4>${C[kind].name}</h4><div data-cut="${kind}"></div><p>${C[kind].text}</p></section>`;
  return `<div class="mot"><p class="stage-hint">${T.hint}</p>${KINDS.map(lane).join('')}`
    + `<div class="mot-h"><h3>${C.title}</h3><button type="button" class="btn" data-run${reduced ? '' : ' aria-pressed="false"'}>${reduced ? C.step : C.run}</button><p>${C.slow}</p></div>`
    + `${KINDS.map(cut).join('')}<p class="note">${T.note}</p></div>`;
}

/**
 * stage: the element to draw in; T: ENGINES; sound(): the page's one sound (src/app/sound.js), asked for on the first
 * click. Returns { stop }.
 */
export function createEngines(stage, T, sound) {
  const C = T.cut, reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  setHtml(stage, enginesHtml(T, reduced));
  const root = stage.firstElementChild, lanes = [...stage.querySelectorAll('.mot-d')];

  // the samples: one at a time; hush ends the one that plays
  const buttons = [...stage.querySelectorAll('[data-snd]')];
  let hush = null;
  const mark = (kind) => { for (const b of buttons) { const me = b.dataset.snd === kind; b.setAttribute('aria-pressed', String(me)); b.textContent = me ? T.stop : T.play; } };
  const quiet = () => { if (hush) hush(); };
  for (const b of buttons) b.addEventListener('click', () => {
    const again = b.getAttribute('aria-pressed') === 'true';
    quiet();
    if (again) return;
    hush = sound().sample(b.dataset.snd, () => { hush = null; mark(null); });
    if (hush) mark(b.dataset.snd); else for (const x of buttons) x.disabled = true;   // this browser has no audio
  });

  // the slowed motion of both cutaways
  const cuts = createCutaways(Object.fromEntries(KINDS.map((kind) => [kind, stage.querySelector(`[data-cut="${kind}"]`)])), C), run = stage.querySelector('[data-run]');
  let going = false;
  const go = (on) => { going = on; if (on) cuts.run(); else cuts.stop(); run.setAttribute('aria-pressed', String(on)); run.textContent = on ? C.halt : C.run; };
  run.addEventListener('click', () => { if (reduced) cuts.step(); else go(!going); });

  const away = () => { if (!document.hidden) return; quiet(); if (going) go(false); };
  document.addEventListener('visibilitychange', away);

  /** The lanes are laid out for their width, so that text keeps its size on a phone. */
  let W = 0;
  const layout = () => {
    root.classList.toggle('two', root.clientWidth >= TWO);
    const w = Math.floor(lanes[0].clientWidth);
    if (!w || w === W) return;
    W = w;
    lanes.forEach((el, i) => setHtml(el, laneSvg(T, KINDS[i], W)));
  };
  const ro = new ResizeObserver(layout);
  ro.observe(root); ro.observe(lanes[0]);
  layout();
  return { stop() { ro.disconnect(); document.removeEventListener('visibilitychange', away); cuts.stop(); quiet(); } };
}
