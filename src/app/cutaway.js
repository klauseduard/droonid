// The two cutaways of the mode «Mootor»: what happens inside each engine. Both are seen from the side, the nose of the
// drone to the right, as in the lanes of engines.js, so the shaft runs from left to right and the crank is seen edge-on.
//
// Invariant: every position follows from one angle. In the piston engine the piston stands where the crank and a rod of
// fixed length put it, the ports open when the crown has passed them, and there is one flash in each turn (a two-stroke
// engine, which is what the sources name for Geran-2 and Gerbera). In the jet the flame does not change at all; only the
// wheels and the air move. The proportions are chosen for reading and belong to no engine.

import { setHtml } from './html.js';

const f = (v) => v.toFixed(1);
const RAD = Math.PI / 180;

// ---------- the piston engine ----------
/**
 * x: the cylinder's axis; top: its head; half: half the bore; r: the crank's radius; rod: the rod's length; crown: the
 * room above the piston at the top; high: the piston's height; pin: from its crown down to the rod's upper end; prop,
 * blade: the propeller's place and the length of a blade. axis: the crankshaft; port: the upper edges of the outlet and
 * the inlet, and the lower edge of both, where the crown stands at the bottom of its stroke.
 */
export const ENGINE = { x: 196, top: 14, half: 30, r: 27, rod: 84, crown: 20, high: 54, pin: 24, prop: 58, blade: 50 };
ENGINE.axis = ENGINE.top + ENGINE.crown + ENGINE.pin + ENGINE.rod + ENGINE.r;
ENGINE.port = { out: ENGINE.top + ENGINE.crown + 31, inn: ENGINE.top + ENGINE.crown + 37, low: ENGINE.top + ENGINE.crown + 2 * ENGINE.r };
const E = ENGINE;
const TIP = { piston: E.top + E.crown + 13, rod: E.axis - E.r - 14 };   // the heights of the two labels with a moving leader

/** The moving parts at a crank angle in degrees, 0 when the piston is at the top: heights in the drawing, and the flash. */
export function pistonAt(deg) {
  const a = ((deg % 360) + 360) % 360, pin = E.axis - E.r * Math.cos(a * RAD);
  // the crank also swings towards the reader, which the drawing does not show; the rod's true length covers both
  const wrist = pin - Math.sqrt(E.rod ** 2 - (E.r * Math.sin(a * RAD)) ** 2);
  return { a, pin, wrist, crown: wrist - E.pin, lit: a < 24 || a > 354 };
}
/** The angle at which the outlet begins to open. */
const OPEN = (() => { for (let a = 0; a < 180; a++) if (pistonAt(a).crown >= E.port.out) return a; return 180; })();

function pistonMove(deg) {
  const { a, pin, wrist, crown, lit } = pistonAt(deg), blade = Math.max(4, E.blade * Math.abs(Math.cos(a * RAD)));
  const x = E.x, h = E.half - 1.5;
  // the hot gas: full after the flash, thinner while it expands, gone when the ports have been open
  const heat = a < OPEN ? 1 - 0.45 * a / OPEN : Math.max(0, 0.55 * (1 - (a - OPEN) / (180 - OPEN)));
  // the puff in the exhaust: leaves when the port opens and thins out until the next one
  const since = (a - OPEN + 360) % 360, puff = Math.max(0, 1 - since / 440), go = Math.min(1, since / 70), w = 20 + 48 * go;
  let s = `<rect class="hot" x="${f(x - h)}" y="${E.top + 1}" width="${f(2 * h)}" height="${f(crown - E.top - 1)}" opacity="${heat.toFixed(2)}"/>`;
  if (lit) s += `<path class="flash" d="${flash(x, E.top + 11, 21, 9)}"/>`;
  s += `<path class="puff" opacity="${puff.toFixed(2)}" d="M${x - E.half - 2} ${E.port.out + 2}h${-30}q${f(-w * 0.5)} -9 ${f(-w)} 7q${f(w * 0.5)} 16 ${f(w)} 8h30z"/>`;
  // crank: two webs and the pin between them, seen edge-on; then rod, piston and propeller
  const lo = Math.min(pin, E.axis) - 6, hi = Math.max(pin, E.axis) + 6;
  s += `<path class="shaft" d="M${E.prop} ${E.axis}H${x - 13}M${x + 13} ${E.axis}H${x + 62}"/><rect class="solid" x="${x - 18}" y="${f(lo)}" width="7" height="${f(hi - lo)}" rx="2"/><rect class="solid" x="${x + 11}" y="${f(lo)}" width="7" height="${f(hi - lo)}" rx="2"/><path class="shaft" d="M${x - 14} ${f(pin)}H${x + 14}"/>`
    + `<path class="rod" d="M${x} ${f(wrist)}V${f(pin)}"/><path class="pist" d="M${f(x - h)} ${f(crown)}h${f(2 * h)}v${E.high}h-14v-20h${f(-2 * h + 28)}v20h-14z"/><circle class="hub" cx="${x}" cy="${f(wrist)}" r="4"/>`
    + `<ellipse class="solid" cx="${E.prop}" cy="${E.axis}" rx="4.5" ry="${f(blade)}"/><circle class="solid" cx="${E.prop}" cy="${E.axis}" r="7"/>`
    // the two leaders end on moving parts, so they move with them
    + `<path class="lead" d="M${x + 18} ${f(crown + 13)}L${x + E.half + 36} ${TIP.piston}M${x + 3} ${f(Math.max(crown + E.high + 6, pin - 14))}L${x + E.half + 36} ${TIP.rod}"/>`;
  return s;
}

function pistonStill(L) {
  const { x, half: b, top, port, axis } = E, l = x - b, r = x + b, base = port.low + 22, mid = (port.inn + port.low) / 2;
  return `<path class="wall" d="M${l} ${port.out}H${l - 32}M${l} ${port.low}H${l - 32}M${r} ${port.inn}H${r + 28}M${r} ${port.low}H${r + 28}"/>`
    + `<path class="wall" d="M${l} ${port.out}V${top}H${r}V${port.inn}M${l} ${port.low}V${base}H${l - 14}V${axis - 7}M${l - 14} ${axis + 7}V${axis + 34}H${r + 14}V${axis + 7}M${r + 14} ${axis - 7}V${base}H${r}V${port.low}"/>`
    + `<path class="air" d="M${r + 42} ${mid}H${r + 20}"/><path class="air hd" d="M${r + 12} ${mid}l10 -5v10z"/>`
    + lead(r + 1, top + 6, r + 36, L.cylinder) + label(r + 40, TIP.rod + 4, L.rod) + label(r + 47, mid + 4, L.inlet) + label(x + 68, axis + 4, L.crank)
    + label(r + 40, TIP.piston + 4, L.piston) + label(l - 34, port.out - 8, L.exhaust, 'end') + label(E.prop, axis - E.blade - 8, L.prop, 'middle');
}

// ---------- the jet engine: an open tube, symmetrical about its axis ----------
const J = { y: 92, wheels: [[290, 45, 13], [272, 43, 16], [254, 41, 19], [236, 39, 21], [138, 41, 21], [120, 42, 21]] };   // x, tip, hub

/** A wheel of blades seen from the side: the gaps between the blades travel as the front half of a turning ring. */
function wheel([x, tip, hub], deg) {
  let s = `<rect class="solid" x="${x - 5}" y="${J.y - tip + 2}" width="10" height="${2 * tip - 4}"/>`;
  for (let i = 0; i < 24; i++) {
    const a = (i * 360 / 24 + deg) * RAD, y = J.y + (tip - 2) * Math.sin(a);
    if (Math.cos(a) > 0.1 && Math.abs(y - J.y) > hub - 3) s += `<path class="gap" d="M${x - 5} ${f(y + 1.6)}L${x + 5} ${f(y - 1.6)}"/>`;
  }
  return s;
}

/** deg: the angle of the wheels; flow: seconds since the start, or null in the still picture, which has no streaks. */
function jetMove(deg, flow) {
  const s = J.wheels.map((w) => wheel(w, deg)).join('');
  if (flow == null) return s;
  // the hot streaks are longer and faster, since the gas has sped up
  const both = (d) => d(-1) + d(1), y = J.y;
  return s + `<g class="streak" stroke-dashoffset="${f(-flow * 60)}">${both((q) => `<path d="M354 ${y + q * 34}Q320 ${y + q * 32} 300 ${y + q * 31}L228 ${y + q * 31}"/>`)}</g>`
    + `<g class="streak hotter" stroke-dashoffset="${f(-flow * 190)}">${both((q) => `<path d="M176 ${y + q * 31}L108 ${y + q * 32}Q84 ${y + q * 20} 62 ${y + q * 13}L0 ${y + q * 14}"/>`)}</g>`;
}

function jetStill() {
  const y = J.y, both = (d) => d(-1) + d(1);
  const hot = both((q) => `<path class="hot" d="M224 ${y + q * 31}Q214 ${y + q * 43} 196 ${y + q * 43}H160L108 ${y + q * 41}Q84 ${y + q * 32} 60 ${y + q * 23}V${y}H84L108 ${y + q * 21}H160Q206 ${y + q * 20} 224 ${y + q * 31}Z"/>`);
  const wall = both((q) => `<path class="wall" d="M322 ${y + q * 52}Q306 ${y + q * 49} 296 ${y + q * 48}L240 ${y + q * 42}Q232 ${y + q * 42} 226 ${y + q * 48}H156Q150 ${y + q * 45} 144 ${y + q * 45}H110Q84 ${y + q * 36} 60 ${y + q * 25}"/>`);
  const fire = both((q) => `<path class="flash" d="M214 ${y + q * 32}Q204 ${y + q * 38} 192 ${y + q * 37}Q182 ${y + q * 37} 162 ${y + q * 31}Q182 ${y + q * 26} 192 ${y + q * 26}Q206 ${y + q * 26} 214 ${y + q * 32}Z"/>`);
  return `<path fill="url(#cut-jet)" d="M60 ${y - 23}L0 ${y - 29}V${y + 29}L60 ${y + 23}Z"/>${hot}${fire}`
    + `<path class="hubs" d="M316 ${y}Q306 ${y - 11} 292 ${y - 12}L228 ${y - 21}V${y - 5}H146V${y - 20}H110Q92 ${y - 10} 82 ${y}Q92 ${y + 10} 110 ${y + 20}H146V${y + 5}H228V${y + 21}L292 ${y + 12}Q306 ${y + 11} 316 ${y}Z"/>${wall}`;
}

function jetLabels(L) {
  const y = J.y;
  const up = (x, s, h, at = x, end = 'middle') => `<path class="lead" d="M${x} ${y - h}V26"/>` + label(at, 20, s, end);
  const down = (x, h, s) => `<path class="lead" d="M${x} ${y + h}V160"/>` + label(x, 174, s, 'middle');
  return `<path class="air" d="M356 ${y - 22}H336M356 ${y + 22}H336"/><path class="air hd" d="M328 ${y - 22}l10 -5v10zM328 ${y + 22}l10 -5v10z"/><path class="air big" d="M52 ${y}H18"/><path class="air hd" d="M4 ${y}l17 -8v16z"/>`
    + up(263, L.compressor, 47, 248, 'start') + up(188, L.chamber, 49) + up(129, L.turbine, 47, 134, 'end') + down(318, 52, L.inlet) + down(187, 0, L.shaft) + `<circle class="dot" cx="187" cy="${y}" r="2.4"/>` + down(76, 32, L.nozzle);
}

// ---------- shared ----------
function label(x, y, s, end = 'start') { return `<text x="${f(x)}" y="${f(y)}" text-anchor="${end}">${s}</text>`; }
function lead(x, y, to, s) { return `<path class="lead" d="M${f(x)} ${f(y)}H${f(to)}"/>` + label(to + 4, y + 4, s); }
/** The outline of a flash: a star of eight points, centred on x, y. */
export function flash(x, y, rx, ry) {
  let d = '';
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, q = i % 2 ? 0.5 : i % 4 ? 0.8 : 1; d += `${i ? 'L' : 'M'}${f(x + rx * q * Math.cos(a))} ${f(y + ry * q * Math.sin(a))}`; }
  return d + 'Z';
}

/** The two drawings as text; createCutaways() fills the groups with data-move. T: ENGINES.cut. */
export const cutawaySvg = {
  piston: (T) => `<svg viewBox="0 0 360 ${E.axis + 60}" role="img" aria-label="${T.piston.say}"><g data-move></g>${pistonStill(T.piston.parts)}</svg>`,
  jet: (T) => `<svg viewBox="0 0 360 182" role="img" aria-label="${T.jet.say}"><defs><linearGradient id="cut-jet" x1="1" x2="0"><stop offset="0" class="s1"/><stop offset="1" class="s3"/></linearGradient></defs>${jetStill()}<g data-move></g>${jetLabels(T.jet.parts)}</svg>`
};

/** Draws both cutaways into the elements els.piston and els.jet; returns { run, stop, step } for the one control. */
export function createCutaways(els, T) {
  const REST = 6, TURN = 2.4;             // the crank angle of the still picture; seconds for one slowed turn
  let deg = REST, sec = 0, raf = 0, last = 0;
  for (const kind of ['piston', 'jet']) setHtml(els[kind], cutawaySvg[kind](T));
  const mp = els.piston.querySelector('[data-move]'), mj = els.jet.querySelector('[data-move]');
  const draw = (moving) => { setHtml(mp, pistonMove(deg)); setHtml(mj, jetMove(sec * 75, moving ? sec : null)); };
  const tick = (now) => {
    const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
    last = now; sec += dt; deg += 360 * dt / TURN;
    draw(true);
    raf = requestAnimationFrame(tick);
  };
  draw(false);
  return {
    run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } },
    /** Stop, and return to the still picture. */
    stop() { if (raf) cancelAnimationFrame(raf); raf = 0; deg = REST; sec = 0; draw(false); },
    /** For readers who asked for less motion: the next quarter of the turn, without anything in between. */
    step() { deg += 90; sec += 0.3; draw(false); }
  };
}
