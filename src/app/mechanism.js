// Two topics of the menu «Teemad»:
//   «Lennu kulg»   createChain: a fixed drawing of one flight, from programming to the target, with numbered places
//                  where it can go wrong; a click on a number selects that step, and the panel shows its text;
//   «Drooni sees»  createInside: the five demo flights of the map, played back from the same simulation runs: a
//                  simplified map with the true track and the believed position, and the parts of the drone with
//                  their state at that moment. The bar holds the choice of flight and the playback.
//
// Invariant: the inside view draws only what a run recorded (true position, believed position, navigation state, events)
// and computes nothing of its own except which waypoint is next, which it derives with the same capture distance as
// the simulation. So the picture here and the flight on the map cannot disagree.

import geo from '../../data/geo.json';
import { PARAMS } from '../sim/rules.js';
import { FRAME_STRIDE } from '../sim/sim.js';
import { STATUS } from '../sim/drone.js';
import { destination, distKm } from '../sim/geo.js';
import { buildScenario } from '../sim/scenarios.js';
import { SCENARIOS, eventText, hm } from '../content/text.js';
import { CHAIN, CHAIN_LABELS, INSIDE, MEANS, PARTS, PART_STATE, STATES } from '../content/mechanism.js';
import { setHtml } from './html.js';
import { isNarrow } from './narrow.js';

const reduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const SPEED = 240;   // seconds of flight per second of playback
/** Events that concern the drone itself; alerts and fighters belong to the map. */
const DRONE_EVENTS = new Set(['launch', 'jam', 'spoof', 'reseek', 'wander', 'damaged', 'destroyed', 'hit-target', 'crash', 'enter-ee', 'exit-ee']);

/** Every source key that the topic cites. */
export function mechanismSources() {
  return [...new Set([...CHAIN.flatMap((c) => c.src), ...MEANS.flatMap((m) => m.src), 'kv0412', 'herem'])];
}

// ---------- the chain: one fixed drawing ----------

/** A small aircraft seen from above, nose to the right, centred on 0,0. */
const PLANE = 'M-11 -1.6L5 -1.6L11 0L5 1.6L-11 1.6Z M-1 -1.6L-6 -9L-2.6 -9L4 -1.6Z M-1 1.6L-6 9L-2.6 9L4 1.6Z M-11 -1.6L-13 -4.5L-10.5 -4.5L-8.5 -1.6Z M-11 1.6L-13 4.5L-10.5 4.5L-8.5 1.6Z';
const SAT = 'M-4 -4h8v8h-8z M-15 -2.5h9v5h-9z M6 -2.5h9v5h-9z';

/** On a phone the scheme stands in three parts, one under the other, each at its real size: the start and the way with
 *  satellites, the jamming and the way into Estonia, the air defence and the target. The parts overlap a little, so that
 *  the route runs on from one to the next. */
const CUTS = [[8, 378, 268], [386, 340, 330], [690, 306, 330]];   // from x, width, height
export function chainParts() {
  const inner = chainSvg();
  return CUTS.map(([x, w, h]) => inner.replace(/viewBox="0 0 1000 330"/, `viewBox="${x} 0 ${w} ${h}"`).replace('class="chain"', 'class="chain nw"')).join('');
}
export function chainSvg() {
  const L = CHAIN_LABELS;
  const mark = (n, x, y) => `<g class="num" data-step="${n}" tabindex="0" role="button" aria-label="${n}. ${CHAIN[n - 1].title}"><circle cx="${x}" cy="${y}" r="13"/><text x="${x}" y="${y + 4.5}" text-anchor="middle">${n}</text></g>`;
  const plane = (x, y, cls = '', rot = 0) => `<path class="plane ${cls}" d="${PLANE}" transform="translate(${x} ${y}) rotate(${rot})"/>`;
  const sat = (x, y) => `<path class="sat" d="${SAT}" transform="translate(${x} ${y})"/>`;
  return `<svg class="chain" viewBox="0 0 1000 330" role="img" aria-label="Skeem: teekond sisestatakse enne starti; lennu ajal annavad asukoha satelliidid ja inertsiaalandur; side üldjuhul puudub; Venemaa kohal segamine ja õhutõrje; sihtmärk Soome lahe ääres; Eesti asub teekonna lõpuosa kõrval, kuhu eksinud droon võib sattuda.">
  <rect class="band ua" x="20" y="236" width="170" height="26"/><rect class="band ru" x="190" y="236" width="690" height="26"/><rect class="band sea" x="880" y="236" width="100" height="26"/>
  <text class="bl" x="30" y="253">${L.ukraina}</text><text class="bl" x="200" y="253">${L.venemaa}</text><text class="bl" x="890" y="253">${L.laht}</text>
  <path class="border" d="M600 268H880"/>
  <rect class="band ee" x="600" y="270" width="280" height="50"/><text class="bl" x="612" y="312">${L.eesti}</text>

  <rect class="card" x="28" y="44" width="122" height="78" rx="4"/>
  <path class="route-mini" d="M44 108L70 92L96 98L122 70L138 60"/><circle class="wp" cx="70" cy="92" r="3"/><circle class="wp" cx="96" cy="98" r="3"/><circle class="wp" cx="122" cy="70" r="3"/>
  <text class="sm" x="89" y="138" text-anchor="middle">${L.route}</text>
  <path class="arrow" d="M89 144L89 205"/><path class="head" d="M84 198L89 207L94 198"/>
  ${mark(1, 160, 52)}

  <path class="route" d="M90 228C140 228 160 150 220 150L860 150C900 150 915 205 925 226"/>
  ${plane(90, 222, '', -30)}
  <text class="sm" x="70" y="232" text-anchor="end">${L.start}</text>

  ${sat(300, 34)}${sat(520, 26)}${sat(760, 34)}
  <text class="sm" x="520" y="12" text-anchor="middle">${L.sats}</text>
  <path class="sig" d="M300 42L330 142M520 34L338 142"/>
  <path class="sig lost" d="M520 34L632 142M760 42L640 142"/>
  ${mark(2, 400, 70)}

  ${plane(334, 150)}
  <rect class="ins" x="290" y="166" width="88" height="17" rx="2"/><text class="xs" x="334" y="178" text-anchor="middle">${L.ins}</text>

  <path class="mast" d="M200 236L206 200L212 236M206 200V194"/>
  <path class="wave" d="M214 192q8 8 0 16M222 186q14 14 0 28M232 180q20 20 0 40"/>
  <g class="nolink"><circle cx="268" cy="200" r="11"/><path d="M260 192L276 208"/></g>
  <text class="sm" x="252" y="226">${L.noLink}</text>
  ${mark(3, 268, 170)}

  <path class="tower" d="M590 236L598 196L606 236M598 196V188"/>
  <path class="jam" d="M598 188m-36 0a36 36 0 0 1 72 0M598 188m-66 0a66 66 0 0 1 132 0M598 188m-96 0a96 96 0 0 1 192 0"/>
  <text class="sm ru" x="616" y="230">${L.jam}</text>
  ${plane(636, 150)}
  ${mark(4, 560, 206)}

  <path class="launcher" d="M780 236l12 -16l6 4l-12 16z M778 236h28"/>
  <path class="shot" d="M796 220Q810 180 842 156"/>
  <text class="sm ru" x="812" y="230">${L.ad}</text>
  ${mark(5, 830, 196)}

  <rect class="target" x="918" y="219" width="13" height="13"/><text class="sm ru" x="924" y="212" text-anchor="middle">${L.target}</text>

  <path class="stray" d="M700 150C690 200 690 250 708 296"/>
  ${plane(712, 300, 'true', 70)}
  <text class="sm" x="728" y="304">${L.stray}</text>
  <path class="fighter" d="${PLANE}" transform="translate(826 286) rotate(200) scale(.9)"/>
  <path class="radar" d="M846 304a10 10 0 0 1 20 0M856 304v10M850 314h12"/>
  ${mark(6, 664, 296)}
</svg>`;
}

// ---------- the inside view: a simplified map ----------

const BOX = { w: 26.8, e: 29.8, s: 57.0, n: 60.05 };
const K = 150, COS = Math.cos(58.5 * Math.PI / 180);
const MW = (BOX.e - BOX.w) * COS * K, MH = (BOX.n - BOX.s) * K;
const P = (c) => [(c[0] - BOX.w) * COS * K, (BOX.n - c[1]) * K];
const f1 = (v) => v.toFixed(1);

/** One ring or line as path data, dropping points that are closer than 0.7 px to the last kept point. */
function pathOf(coords, close) {
  let d = '', last = null;
  for (const c of coords) {
    const p = P(c);
    if (last && Math.abs(p[0] - last[0]) < 0.7 && Math.abs(p[1] - last[1]) < 0.7) continue;
    d += (d ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1]);
    last = p;
  }
  return d + (close ? 'Z' : '');
}
function geomPath(g) {
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  return polys.map((poly) => poly.map((r) => pathOf(r, true)).join('')).join('');
}

/** The fixed layers of the small map, drawn once per page. */
function baseMap() {
  let h = `<rect class="sea" x="0" y="0" width="${f1(MW)}" height="${f1(MH)}"/>`;
  for (const f of geo.detail.countries.features) {
    const name = f.properties && f.properties.name;
    if (!['Venemaa', 'Läti', 'Eesti'].includes(name)) continue;
    h += `<path class="land${name === 'Venemaa' ? ' ru' : ''}" d="${geomPath(f.geometry)}"/>`;
  }
  h += `<path class="land ee" d="${geomPath(geo.detail.eeLand)}"/>`;
  for (const f of geo.detail.lakes.features) h += `<path class="sea" d="${geomPath(f.geometry)}"/>`;
  for (const line of geo.detail.borderRU) h += `<path class="border" d="${pathOf(line, false)}"/>`;
  const label = (text, c, cls = '') => { const p = P(c); return `<text class="ml ${cls}" x="${f1(p[0])}" y="${f1(p[1])}">${text}</text>`; };
  h += label('EESTI', [26.95, 58.95], 'country') + label('VENEMAA', [28.95, 58.25], 'country') + label('Soome laht', [26.95, 59.9], 'water')
    + label('Narva', [28.24, 59.34]) + label('Ust-Luga', [28.47, 59.7], 'ru');
  const t = P([28.39, 59.68]);
  h += `<rect class="target" x="${f1(t[0] - 4)}" y="${f1(t[1] - 4)}" width="8" height="8"/>`;
  return h;
}

/** The layers of one flight that do not move: zones and the planned route. */
function flightMap(spec) {
  const d = spec.drones[0];
  let h = '';
  for (const z of spec.zones || []) {
    const ring = [];
    for (let a = 0; a <= 360; a += 10) ring.push(destination(z.c, a, z.rKm));
    h += `<path class="zone" d="${pathOf(ring, true)}"/>`;
  }
  h += `<path class="plan" d="${pathOf([d.start, ...d.route], false)}"/>`;
  d.route.forEach((w, i) => {
    const p = P(w), wrong = d.configError && d.configError.waypoint === i;
    if (i < d.route.length - 1) h += `<circle class="wp${wrong ? ' wrong' : ''}" cx="${f1(p[0])}" cy="${f1(p[1])}" r="${wrong ? 5 : 3}"/>`
      + `<text class="ml wpn" x="${f1(p[0] + 7)}" y="${f1(p[1] + 3)}">${i + 1}</text>`;
  });
  return h;
}

// ---------- the inside view: a blueprint of the drone ----------

/**
 * A general top view of a long-range one-way drone, nose to the right, with numbered parts. Each part is a group with
 * data-part, so that a click opens its text; its classes show its state while a flight plays (see drawParts).
 * The layout is schematic: it follows the parts that the sources name, not the drawing of any model.
 */
function blueprintSvg() {
  const call = (n, x, y, tx, ty) => `<path class="lead" d="M${x} ${y}L${tx} ${ty}"/><g class="num"><circle cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${y + 4}" text-anchor="middle">${n}</text></g>`;
  const part = (id, n, body, cx, cy, tx, ty) => `<g class="part" id="bp-${id}" data-part="${id}" tabindex="0" role="button" aria-label="${n}. ${PARTS.find((x) => x.id === id).title}">${body}${call(n, cx, cy, tx, ty)}</g>`;
  return `<svg class="blueprint" viewBox="70 6 630 394" role="img" aria-label="Kaugmaa ründedrooni üldistatud pealtvaade: lõhkepea, antenn, satelliitvastuvõtja, lennuarvuti, inertsiaalandur, kütusepaak, side, mootor ja propeller, tüürid ja kaamera.">
  <g id="bp-sats"><path class="sat" d="${SAT}" transform="translate(630 22)"/><path class="sat" d="${SAT}" transform="translate(676 40)"/><path class="sig" d="M630 30L548 188M676 48L552 190"/></g>
  <g id="bp-jam" class="ru" hidden><path class="jamw" d="M700 330m-70 0a70 70 0 0 1 70 -70M700 330m-110 0a110 110 0 0 1 110 -110M700 330m-150 0a150 150 0 0 1 150 -150"/><text class="lbl ru" x="690" y="392" text-anchor="end">segaja</text></g>
  <g id="bp-spoof" class="ru" hidden><path class="sat fake" d="${SAT}" transform="translate(668 110)"/><path class="sigf" d="M656 116L556 194"/><text class="lbl ru" x="690" y="142" text-anchor="end">võltssignaal</text></g>
  <path class="body" d="M110 182L560 182Q608 186 616 200Q608 214 560 218L110 218Q100 210 100 200Q100 190 110 182Z"/>
  <path class="body" d="M318 40L392 40L400 182L400 218L392 360L318 360L326 218L326 182Z"/>
  <path class="body" d="M112 118L160 128L160 272L112 282Z"/>
  ${part('tuurid', 9, '<path class="surf" d="M318 50L332 50L330 120L320 120Z"/><path class="surf" d="M318 350L332 350L330 280L320 280Z"/><path class="surf" d="M112 140L124 141L124 259L112 260Z"/>', 300, 86, 322, 86)}
  ${part('mootor', 8, '<rect class="pt" x="116" y="187" width="46" height="26" rx="4"/><ellipse class="prop" cx="94" cy="200" rx="5" ry="44"/>', 140, 312, 139, 214)}
  ${part('modem', 7, '<rect class="pt none" x="186" y="189" width="40" height="22" rx="3"/>', 206, 150, 206, 189)}
  ${part('kytus', 6, '<rect class="pt" x="262" y="188" width="150" height="24" rx="11"/>', 262, 250, 280, 212)}
  ${part('ins', 5, '<rect class="pt" x="428" y="188" width="26" height="24" rx="2"/>', 430, 252, 440, 212)}
  ${part('arvuti', 4, '<rect class="pt" x="458" y="188" width="34" height="24" rx="2"/><g id="bp-wp"></g>', 478, 148, 476, 188)}
  ${part('vastuvotja', 3, '<rect class="pt" x="496" y="190" width="20" height="20" rx="2"/>', 506, 252, 506, 210)}
  ${part('antenn', 2, '<circle class="pt" cx="534" cy="200" r="11"/><g class="elems"><circle cx="534" cy="193" r="2.2"/><circle cx="540" cy="197" r="2.2"/><circle cx="538" cy="205" r="2.2"/><circle cx="530" cy="205" r="2.2"/><circle cx="528" cy="197" r="2.2"/></g>', 534, 148, 534, 189)}
  ${part('lohkepea', 1, '<path class="pt warhead" d="M556 186L590 186Q606 190 610 200Q606 210 590 214L556 214Z"/>', 588, 148, 588, 186)}
  ${part('kaamera', 10, '<circle class="pt none" cx="578" cy="226" r="7"/>', 600, 262, 582, 231)}
  <g id="bp-hit" class="ru" hidden><path class="burst" d="M356 300l6 -14l4 12l10 -10l-2 14l12 2l-12 6l8 10l-14 -4l-2 12l-6 -12l-10 6l4 -12l-12 -2z"/></g>
</svg>`;
}

/** The list of parts beside the blueprint: number, name and the state while a flight plays. */
function partsList() {
  return '<ol class="partlist">' + PARTS.map((x) => `<li data-part="${x.id}" tabindex="0" role="button"><b>${x.n}</b><span><span class="pn">${x.title}</span><span class="ps" id="ps-${x.id}"></span></span></li>`).join('') + '</ol>';
}

/** The drift of a constant heading error, as text: deg in degrees, km flown. */
export function driftKm(deg, km) { return (km * Math.sin(deg * Math.PI / 180)).toFixed(1).replace('.', ','); }

/**
 * How far a crosswind carries a drone that reckons its position from heading and airspeed alone, while it covers `km`
 * through the air at `kmh`: the wind moves the air mass, which such reckoning does not see, so the drone is displaced
 * by wind speed times flight time. A good inertial sensor would register the drift, and satellite navigation would
 * correct it; the page states the condition rather than claim which navigation a given drone uses.
 */
export function windKm(ms, km, kmh) { return (ms * 3.6 * km / kmh).toFixed(1).replace('.', ','); }

/** The parameters behind the drift sentence: the model's typical heading error, the one of the demo flight, the speed. */
export function driftParams() {
  return { sigma: PARAMS.driftSigmaDeg.value, demo: Math.abs(buildScenario('segamine').drones[0].force.biasDeg), kmh: PARAMS.speedKmh.value };
}

/**
 * «Lennu kulg» on the stage. ui.step(n) is called when the reader picks a numbered place; ui.step(null) for none.
 * Returns { select(n) } so that the panel can select a step too.
 */
export function createChain(stage, ui) {
  // under the diagram, the demo flights that show the same steps moving on the map
  const label = (id) => (SCENARIOS.find((x) => x.id === id) || {}).label || id;
  setHtml(stage, `<div class="chain-stage"><figure class="chain-fig"><div class="fig-scroll">${isNarrow() ? chainParts() : chainSvg()}</div><figcaption>${CHAIN_LABELS.note}</figcaption></figure>`
    + `<section class="chain-live"><h3>${CHAIN_LABELS.liveTitle}</h3><p class="stage-hint">${CHAIN_LABELS.liveHint}</p><p class="live-btns">${STATES.map((s) => `<button type="button" class="btn" data-open="${s.id}">${label(s.id)}</button>`).join('')}`
    + `<button type="button" class="btn" data-inside>${CHAIN_LABELS.inside}</button></p></section></div>`);
  for (const b of stage.querySelectorAll('[data-open]')) b.addEventListener('click', () => ui.open(b.dataset.open));
  // the drawing uses only part of its 1000 × 330 canvas; crop the canvas to the drawing so that it fills the stage
  const svg = stage.querySelector('svg.chain:not(.nw)');
  if (svg && svg.getBBox) {
    try {
      const b = svg.getBBox();
      if (b.width > 100) svg.setAttribute('viewBox', `${(b.x - 12).toFixed(0)} ${(b.y - 12).toFixed(0)} ${(b.width + 24).toFixed(0)} ${(b.height + 24).toFixed(0)}`);
    } catch { /* a hidden stage has no box; the full canvas is kept */ }
  }
  for (const b of stage.querySelectorAll('[data-inside]')) b.addEventListener('click', () => ui.inside());
  function select(n) {
    for (const g of stage.querySelectorAll('[data-step]')) g.classList.toggle('sel', Number(g.dataset.step) === n);
  }
  for (const g of stage.querySelectorAll('[data-step]')) {
    const pick = () => { const n = Number(g.dataset.step); ui.step(g.classList.contains('sel') ? null : n); };
    g.addEventListener('click', pick);
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  }
  return { select, stop() {}, start() {} };
}

/**
 * «Drooni sees»: the stage shows the small map, the parts of the drone and the readout; the bar shows the choice of
 * flight and the playback. ui: { runDemo(id) -> { spec, run }, flight(state) when another flight is loaded,
 * part(id) when the reader clicks a part of the drone }.
 */
export function createInside(stage, bar, ui) {
  const states = STATES.map((s) => Object.assign({ label: (SCENARIOS.find((x) => x.id === s.id) || {}).label || s.id }, s));
  setHtml(stage, `<div class="sees"><figure class="minimap"><svg id="mm" viewBox="0 0 ${f1(MW)} ${f1(MH)}" role="img" aria-label="Lihtsustatud kaart: drooni tegelik teekond ja koht, kus droon enda arvates on."><g>${baseMap()}</g><g id="mm-flight"></g><g id="mm-move"></g></svg><figcaption>${INSIDE.mapNote}</figcaption></figure>`
    + `<div class="sees-main"><figure class="bp"><div class="parts">${blueprintSvg()}</div><figcaption>${PART_STATE.caption}</figcaption></figure>${partsList()}<dl class="readout" id="mx-read"></dl></div></div>`);
  setHtml(bar, `<div class="sees-bar"><div class="states" role="group" aria-label="Näidislend">${states.map((s) => `<button type="button" class="btn" data-state="${s.id}" aria-pressed="false">${s.label}</button>`).join('')}</div>`
    + `<div class="play"><button type="button" class="btn pri" id="mx-play" aria-pressed="false">${INSIDE.play}</button><input type="range" id="mx-t" min="0" max="100" step="10" value="0" aria-label="Lennu aeg"></div></div>`);
  const $ = (sel) => stage.querySelector(sel) || bar.querySelector(sel);

  let cur = null, t = 0, playing = false, raf = 0, last = 0;

  function load(id) {
    const st = states.find((s) => s.id === id) || states[0];
    const { spec, run } = ui.runDemo(st.id);
    const d = spec.drones[0];
    // which waypoint the drone is flying to, frame by frame: the same rule as the simulation, applied to the believed position
    // (after a re-seek or a wander the simulation sends the drone straight to the target, so the display does too)
    const wpAt = new Int16Array(run.frames.length);
    const jump = Math.min(...run.events.filter((e) => e.type === 'reseek' || e.type === 'wander').map((e) => e.t), Infinity);
    let wp = 0;
    run.frames.forEach((f, k) => {
      const est = [f.d[4], f.d[5]];
      while (wp < d.route.length - 1 && distKm(est, d.route[wp]) < PARAMS.captureKm.value) wp++;
      if (f.t >= jump) wp = d.route.length - 1;
      wpAt[k] = wp;
    });
    const events = run.events.filter((e) => DRONE_EVENTS.has(e.type) && (e.drone == null || e.drone === 0));
    const sc = SCENARIOS.find((s) => s.id === st.id);
    cur = { st, spec, run, wpAt, events, end: run.stats.endT, trail: run.frames.map((f) => P([f.d[0], f.d[1]])), believed: run.frames.map((f) => P([f.d[4], f.d[5]])) };
    t = Math.min(sc ? sc.start : 0, cur.end);
    setHtml($('#mm-flight'), flightMap(spec));
    cur.wps = d.route.slice(0, -1).map((w, i) => ({ n: i + 1, wrong: !!(d.configError && d.configError.waypoint === i) }));
    const slider = $('#mx-t');
    slider.max = String(cur.end); slider.value = String(Math.round(t));
    for (const b of bar.querySelectorAll('[data-state]')) b.setAttribute('aria-pressed', b.dataset.state === st.id ? 'true' : 'false');
    ui.flight(st);
    draw();
  }

  /** The recorded state at time t, between two frames. */
  function sample() {
    const fr = cur.run.frames, x = Math.max(0, Math.min(fr.length - 1, t / cur.run.dtS)), i0 = Math.floor(x), i1 = Math.min(fr.length - 1, i0 + 1), w = x - i0;
    const a = fr[i0], b = fr[i1], flying = a.s[0] === STATUS.FLYING;
    const lerp = (o) => (b.s[0] === STATUS.FLYING ? a.d[o] + (b.d[o] - a.d[o]) * w : a.d[o]);
    const m = a.m[0];
    return { i: i0, flying, status: a.s[0], pos: [lerp(0), lerp(1)], hdg: a.d[2], est: [lerp(4), lerp(5)], nav: m & 3, mode: (m >> 2) & 7, inEE: (m & 32) !== 0 };
  }

  function draw() {
    if (!cur) return;
    const s = sample(), d = cur.spec.drones[0];
    // the small map: true track so far, believed track so far, the drone, its believed place and the link between them
    const upto = Math.max(1, s.i + 1);
    const tr = cur.trail.slice(0, upto).map((p, k) => (k ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1])).join('');
    const be = cur.believed.slice(0, upto).map((p, k) => (k ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1])).join('');
    const p = P(s.pos), q = P(s.est), err = distKm(s.pos, s.est);
    let h = `<path class="believed" d="${be}"/><path class="trail" d="${tr}"/>`;
    if (s.flying) {
      if (err > 0.5) h += `<path class="tie" d="M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}"/><path class="plane ghost" d="${PLANE}" transform="translate(${f1(q[0])} ${f1(q[1])}) rotate(${(s.hdg - 90).toFixed(0)}) scale(.8)"/>`;
      h += `<path class="plane${s.mode === 2 ? ' hurt' : ''}" d="${PLANE}" transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${(s.hdg - 90).toFixed(0)}) scale(.8)"/>`;
    }
    for (const e of cur.events) {
      if (e.t > t || !e.p) continue;
      const c = P(e.p);
      if (e.type === 'crash' || e.type === 'destroyed') h += `<path class="end" d="M${f1(c[0] - 5)} ${f1(c[1] - 5)}l10 10m0 -10l-10 10"/>`;
      if (e.type === 'hit-target') h += `<circle class="hit" cx="${f1(c[0])}" cy="${f1(c[1])}" r="7"/>`;
      if (e.type === 'damaged') h += `<circle class="dmg" cx="${f1(c[0])}" cy="${f1(c[1])}" r="6"/>`;
    }
    setHtml($('#mm-move'), h);
    drawParts(s, err, d);
    // the readout
    const live = s.flying, nav = live ? s.nav : 0;
    const ev = cur.events.filter((e) => e.t <= t).map((e) => eventText(e, false)).filter(Boolean).pop();
    const R = INSIDE.readout;
    setHtml($('#mx-read'), `<div><dt>${R.time}</dt><dd>${hm(t)}</dd></div>`
      + `<div><dt>${R.gnss}</dt><dd class="${live && nav ? 'no' : ''}">${live ? INSIDE.gnss[nav] : '–'}</dd></div>`
      + `<div><dt>${R.error}</dt><dd>${live ? err.toFixed(1).replace('.', ',') + ' km' : '–'}</dd></div>`
      + `<div><dt>${R.ee}</dt><dd class="${live && s.inEE ? 'al' : ''}">${live && s.inEE ? INSIDE.yes : INSIDE.no}</dd></div>`
      + `<div class="wide"><dt>${R.last}</dt><dd>${ev ? ev.html : '–'}</dd></div>`);
    const slider = $('#mx-t');
    if (document.activeElement !== slider) slider.value = String(Math.round(t));
  }

  /** The parts of the drone and their state at this moment. */
  function drawParts(s, err, d) {
    const live = s.flying, nav = live ? s.nav : 0, hurt = live && s.mode === 2;
    const cls = (id, name, on) => { const g = stage.querySelector('#bp-' + id); if (g) g.classList.toggle(name, on); };
    const line = (id, text, warn) => { const el = stage.querySelector('#ps-' + id); if (el) { el.textContent = text; el.classList.toggle('warn', !!warn); } };
    // SVG elements have no hidden property; the attribute and the page's [hidden] rule do the work
    stage.querySelector('#bp-jam').toggleAttribute('hidden', !(live && nav === 1));
    stage.querySelector('#bp-spoof').toggleAttribute('hidden', !(live && nav === 2));
    stage.querySelector('#bp-hit').toggleAttribute('hidden', !hurt);
    stage.querySelector('#bp-sats').classList.toggle('off', live && nav !== 0);
    cls('antenn', 'bad', live && nav !== 0); cls('vastuvotja', 'bad', live && nav !== 0);
    cls('ins', 'busy', live && nav === 1); cls('tuurid', 'bad', hurt);
    cls('arvuti', 'bad', live && (s.mode === 1 || hurt));
    cls('mootor', 'busy', live);
    const wp = cur.wpAt[s.i], last = d.route.length - 1;
    const pilot = !live ? INSIDE.pilot.ended : hurt ? INSIDE.pilot.damaged : s.mode === 1 ? INSIDE.pilot.wander : wp >= last ? INSIDE.pilot.target : INSIDE.pilot.route(wp + 1);
    line('lohkepea', '');
    line('antenn', live ? PART_STATE.antenn[nav] : '', live && nav !== 0);
    line('vastuvotja', live ? INSIDE.rx[nav] : '', live && nav !== 0);
    line('arvuti', pilot, live && (s.mode === 1 || hurt));
    line('ins', !live ? '' : nav === 1 ? INSIDE.insDrift(err.toFixed(1).replace('.', ',')) : INSIDE.insNote);
    line('kytus', '');
    line('modem', PART_STATE.modem);
    line('mootor', live ? PART_STATE.mootor.on : PART_STATE.mootor.off);
    line('tuurid', !live ? '' : hurt ? PART_STATE.tuurid.bad : PART_STATE.tuurid.ok, hurt);
    line('kaamera', '');
    // the waypoints in the flight computer: the one it flies to is filled, a wrong one is ringed
    setHtml(stage.querySelector('#bp-wp'), cur.wps.map((w, i) => `<circle class="mwp${w.wrong ? ' wrong' : ''}${live && s.mode === 0 && wp === i ? ' now' : ''}" cx="${464 + i * 11}" cy="200" r="3.6"/>`).join(''));
  }

  function tick(now) {
    raf = 0;
    if (!playing) return;
    t = Math.min(cur.end, t + Math.min(0.1, (now - last) / 1000) * SPEED); last = now;
    draw();
    if (t >= cur.end) { setPlaying(false); return; }
    raf = requestAnimationFrame(tick);
  }
  function setPlaying(on) {
    if (on && t >= cur.end) t = 0;
    playing = on;
    const b = $('#mx-play');
    if (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? INSIDE.pause : INSIDE.play; }
    if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  function stop() { setPlaying(false); if (raf) { cancelAnimationFrame(raf); raf = 0; } }

  for (const b of bar.querySelectorAll('[data-state]')) b.addEventListener('click', () => { stop(); load(b.dataset.state); if (!reduced) setPlaying(true); });
  $('#mx-play').addEventListener('click', () => setPlaying(!playing));
  $('#mx-t').addEventListener('input', (e) => { t = Number(e.target.value); draw(); });
  for (const g of stage.querySelectorAll('[data-part]')) {
    const pick = () => { for (const x of stage.querySelectorAll('[data-part]')) x.classList.toggle('sel', x.dataset.part === g.dataset.part); ui.part(g.dataset.part); };
    g.addEventListener('click', pick);
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  }

  load('segamine');
  if (!reduced) setPlaying(true);

  return { stop, start() { if (!reduced && cur && t < cur.end) setPlaying(true); }, get state() { return cur && cur.st; },
    /** Clear the selection of a part, when the panel goes back to the flight. */
    unselect() { for (const x of stage.querySelectorAll('[data-part]')) x.classList.remove('sel'); } };
}
