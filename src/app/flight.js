// «Lennu kulg»: one flight that the reader takes forward. The stage shows a small map with the flight; the panel shows the
// step's text, the slider or the hint for the movable point, and the list of examples as a tree, which is the only way
// to choose. The controls stand in the panel beside the choices; on a phone they are fixed to the lower edge.
//
// Every step is a run of the page's own simulation, cut into pieces: the runs are the same until the place where they
// part. Invariant: the view draws only what a run recorded, so it cannot disagree with the example flights of the map.
// No radar is drawn, and no text says where a drone is seen: the reader can change the way of the flight here.

import geo from '../../data/geo.json';
import { STATUS } from '../sim/drone.js';
import { FIRST, MAX_KM, RIGHT, SMALL, flightSpec } from '../sim/branches.js';
import { destination, distKm } from '../sim/geo.js';
import { runScenario } from '../sim/sim.js';
import { FLIGHT, STEPS, TREE, WAYS, WAY_TO } from '../content/flight.js';
import { setHtml } from './html.js';

const f1 = (v) => v.toFixed(1), K = 150, COS = Math.cos(58.5 * Math.PI / 180);   // K: map units in one degree of latitude
const P = (c) => [(c[0] - 26.8) * COS * K, (60.05 - c[1]) * K];
const PLANE = 'M-11 -1.6L5 -1.6L11 0L5 1.6L-11 1.6Z M-1 -1.6L-6 -9L-2.6 -9L4 -1.6Z M-1 1.6L-6 9L-2.6 9L4 1.6Z M-11 -1.6L-13 -4.5L-10.5 -4.5L-8.5 -1.6Z M-11 1.6L-13 4.5L-10.5 4.5L-8.5 1.6Z';
const path = (cs, z) => cs.map((c, i) => { const p = P(c); return (i ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1]); }).join('') + (z ? 'Z' : '');
const poly = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).map((q) => q.map((r) => path(r, true)).join('')).join('');
const ring = (c, rKm) => path(Array.from({ length: 37 }, (_, i) => destination(c, i * 10, rKm)), true);
const reduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = () => window.matchMedia('(max-width: 860px)').matches;

// ---------- the runs ----------

/** How much of the run belongs to a step. from, to: minutes, or a name of a moment; h: the height of the view in map
 *  units; whole: the whole way stands in view. */
const VIEW = {
  start: { from: 0, to: 0, h: 470, whole: true }, vale: { from: 0, h: 470, whole: true, drag: true }, teel: { from: 0, to: 28, h: 250 }, sihtmark: { from: 28, h: 330 },
  segamine: { from: 28, to: 'jamEnd', h: 230 }, vaike: { from: 'jamEnd', h: 330 }, tagasi: { from: 'jamEnd', h: 330 }, triiv: { from: 'jamEnd', h: 470, whole: true },
  volts: { from: 28, h: 330 }, tabamus: { from: 28, h: 330 }, koik: { from: 0, to: 0, h: 470, whole: true, all: true }
};
const val = (v, a) => (typeof v === 'function' ? v(a) : v);
const lastFlying = (R) => { let i = R.r.frames.length - 1; while (i > 0 && R.r.frames[i].s[0] !== STATUS.FLYING) i--; return i; };
const mine = (x) => x.drone == null || x.drone === 0;
const find = (R, type) => R.r.events.find((x) => x.type === type && mine(x));
const entersEstonia = (R) => !!find(R, 'enter-ee');

// what the reader has set and seen; it stays when the reader leaves the topic and comes back
const own = { off: FIRST.off.slice(), deg: FIRST.deg }, seen = new Set(['start']), runs = new Map();

export function createFlight(stage, ui) {
  /** The run of a step as the reader has set it; first: with the first settings, for the map of all six ways. */
  function get(step, first) {
    const set = first ? FIRST : own, kind = ['segamine', 'triiv'].includes(step) ? 'triiv' : ['tagasi', 'vaike'].includes(step) ? 'tagasi' : step;
    const key = step === 'vale' ? `vale ${set.off}` : kind === 'triiv' || kind === 'tagasi' ? `${kind} ${set.deg}` : ['volts', 'tabamus'].includes(step) ? step : 'plaan';
    if (!runs.has(key)) { const spec = flightSpec(step, set); runs.set(key, { spec, r: runScenario(ui.world, spec) }); }
    return runs.get(key);
  }
  /** Whether the error after the jamming is large enough for the drone to notice it. */
  const noticed = () => !!find(get('triiv'), 'wander');
  const info = () => ({ km: Math.round(Math.hypot(...own.off)), enters: entersEstonia(get('vale')), deg: own.deg, noticed: noticed() });
  const jamEnd = () => { const e = find(get('triiv'), 'wander'); return e ? e.t / 60 - 0.2 : 63; };
  const minute = (m) => (m === 'jamEnd' ? jamEnd() : m);
  /** The end of the flight and a moment more; a run without an end stops where it was cut. */
  const endOf = (step) => { if (VIEW[step].to != null) return minute(VIEW[step].to); const R = get(step), e = R.r.events.find((x) => ['hit-target', 'crash', 'destroyed'].includes(x.type)); return e ? e.t / 60 + 1.5 : R.r.stats.endT / 60; };
  const isOpen = (R) => !R.r.events.some((x) => ['hit-target', 'crash', 'destroyed'].includes(x.type));

  let step = 'start', t = 0, cam = null, raf = 0, hot = null, drag = false, U = 1, done = true, drawnAt = 0;

  // ---------- the stage ----------
  const M = FLIGHT.map;
  setHtml(stage, `<div class="fl"><svg class="fl-map" preserveAspectRatio="xMidYMid slice" role="group" aria-label="${FLIGHT.aria}"><g class="fl-base">${base()}</g><g class="fl-move"></g>`
    + `<g class="fl-grip" tabindex="0" role="slider" aria-label="${FLIGHT.grip}" aria-valuemin="0" aria-valuemax="${MAX_KM}" aria-valuenow="0" style="display:none"><circle class="hitz" r="26"/><circle class="gr" r="10"/><path class="gr-a" d="M-16 0h-5m2 -3l-3 3l3 3M16 0h5m-2 -3l3 3l-3 3M0 -16v-5m-3 2l3 -3l3 3M0 16v5m-3 -2l3 3l3 -3"/></g></svg>`
    + `<p class="fl-illu">${FLIGHT.illustration}</p><p class="fl-read"><span>${FLIGHT.signal}: <b data-r="sig">–</b></span><span>${FLIGHT.error}: <b data-r="err">–</b></span><span>${FLIGHT.inside}: <b data-r="ee">–</b></span></p><p class="fl-alert" hidden></p></div>`);
  const $ = (s) => stage.querySelector(s), svg = $('.fl-map'), move = $('.fl-move'), grip = $('.fl-grip'), read = $('.fl-read'), alertBox = $('.fl-alert');
  const cell = Object.fromEntries([...read.querySelectorAll('[data-r]')].map((b) => [b.dataset.r, b]));
  const inPane = (s) => ui.pane().querySelector(s);

  function base() {
    let h = '';
    for (const f of geo.detail.countries.features) if (['Venemaa', 'Läti', 'Eesti'].includes(f.properties.name)) h += `<path class="land${f.properties.name === 'Venemaa' ? ' ru' : ''}" d="${poly(f.geometry)}"/>`;
    h += `<path class="land ee" d="${poly(geo.detail.eeLand)}"/>`;
    for (const f of geo.detail.lakes.features) h += `<path class="sea" d="${poly(f.geometry)}"/>`;
    for (const l of geo.detail.borderRU) h += `<path class="border" d="${path(l)}"/>`;
    for (const l of geo.airspace.limit) h += `<path class="border sea-b" d="${path(l)}"/>`;
    return h;
  }
  const LABELS = [['ee', 26.95, 58.95, 'big ee'], ['ru', 29.05, 58.95, 'big'], ['lv', 27.0, 57.25, 'big'], ['peipsi', 27.42, 58.68, ''], ['target', 28.5, 59.66, 'tg'], ['narva', 28.0, 59.33, '']];
  const TARGET = P([28.39, 59.68]);

  function sample(R, min) {
    const fr = R.r.frames, x = Math.max(0, Math.min(fr.length - 1, min * 60 / R.r.dtS)), i = Math.floor(x), a = fr[i], b = fr[Math.min(fr.length - 1, i + 1)], w = x - i;
    const fly = a.s[0] === STATUS.FLYING, L = (o) => (fly && b.s[0] === STATUS.FLYING ? a.d[o] + (b.d[o] - a.d[o]) * w : a.d[o]);
    return { i, fly, pos: [L(0), L(1)], est: [L(4), L(5)], hdg: a.d[2], nav: a.m[0] & 3, mode: (a.m[0] >> 2) & 7, ee: (a.m[0] & 32) !== 0 };
  }

  function draw() {
    const box = svg.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const v = VIEW[step], R = get(step), s = sample(R, t), ar = box.width / box.height, p = P(s.pos), q = P(s.est), err = distKm(s.pos, s.est);
    // the camera: the whole way, or the drone and the place where it believes itself to be
    const H = v.whole ? Math.max(470, 250 / ar) : Math.max(v.h, 300 / ar), goal = v.whole ? [118, 228, H] : [(p[0] + q[0]) / 2, Math.min((p[1] + q[1]) / 2, 455 - H / 2 + 40), H];
    if (v.drag && done) { const r = MAX_KM * K / 111.2 * 2.5, c = P(RIGHT); goal[0] = c[0] - r * 0.08; goal[1] = c[1] + r * 0.05; goal[2] = Math.max(r, r / ar); }   // close enough to see the crossing
    // it follows by time and not by frame, so that a slow device sees the same movement
    const now = performance.now(), k = 1 - Math.exp(-Math.min(200, now - drawnAt) / 175); drawnAt = now;
    cam = drag && cam ? cam : cam && !reduced ? cam.map((x, i) => x + (goal[i] - x) * k) : goal;
    const [cx, cy, h] = cam, w = h * ar, u = h / box.height; U = u;   // u: map units in one pixel, so that marks and text keep their size
    svg.setAttribute('viewBox', `${f1(cx - w / 2)} ${f1(cy - h / 2)} ${f1(w)} ${f1(h)}`);
    const T = (x, y, txt, cls, dx = 0, dy = 0, an = 'start') => `<text class="${cls}" transform="translate(${f1(x)} ${f1(y)}) scale(${u.toFixed(3)})" x="${dx}" y="${dy}" text-anchor="${an}">${txt}</text>`;
    const at = (c, inner, k = 1) => `<g transform="translate(${f1(c[0])} ${f1(c[1])}) scale(${(k * u).toFixed(3)})">${inner}</g>`;
    const line = (a, b, cls, dash) => `<path class="${cls}"${dash ? ` stroke-dasharray="${dash.map((x) => f1(x * u)).join(' ')}"` : ''} d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}"/>`;
    const circle = (c, r, cls, op) => `<circle class="${cls}" cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}"${op != null ? ` style="opacity:${op.toFixed(2)}"` : ''}/>`;
    const d = R.spec.drones[0], target = at(TARGET, '<circle class="tgt" r="7"/><circle class="tgt in" r="2.5"/>');
    const names = (skip) => LABELS.filter((l) => l[0] !== skip).map(([k, x, y, c]) => T(...P([x, y]), M[k], 'lb ' + c)).join('');
    const plan = `<path class="plan" stroke-dasharray="${f1(2 * u)} ${f1(5 * u)}" d="${path([d.start, ...d.route])}"/>`;
    read.hidden = !!v.all || step === 'start'; grip.style.display = 'none';
    if (v.all) { alertBox.hidden = true; setHtml(move, plan + names() + allWays(u, at) + target); return; }

    const fell = find(R, 'crash');
    let g = '';
    const zones = step === 'volts' || step === 'tabamus' || step === 'segamine' || WAY_TO[step].includes('segamine') ? R.spec.zones : [];
    for (const z of zones) {
      const c = P(z.c), r = c[1] - P(destination(z.c, 0, z.rKm))[1], ad = step === 'tabamus';
      g += `<path class="zone" d="${ring(z.c, z.rKm)}"/>`;
      if ((step === 'segamine' || step === 'volts') && s.nav > 0 && s.fly && !done && !reduced) for (const n of [0, 1, 2]) { const k = (t / 9 + n / 3) % 1; g += circle(c, r * k, 'wv', 0.55 * (1 - k)); }
      g += T(c[0], ad ? c[1] + r : c[1] - r, ad ? M.ad : step === 'volts' ? M.spoof : M.jam, 'tg', 0, ad ? 17 : -6, 'middle');
    }
    g += plan;
    d.route.slice(0, -1).forEach((c, i) => { const bad = d.configError && d.configError.waypoint === i; g += circle(P(c), (bad ? 6 : 3.5) * u, 'wp' + (bad ? ' bad' : '')); });
    if (v.drag) {
      const a = P(d.route[2]), b = P(RIGHT);
      if (done || drag) { grip.style.display = ''; grip.setAttribute('transform', `translate(${f1(a[0])} ${f1(a[1])}) scale(${u.toFixed(3)})`); grip.setAttribute('aria-valuenow', Math.round(Math.hypot(...own.off))); }
      g += `<path class="lim" d="${ring(RIGHT, MAX_KM)}"/>` + line(a, b, 'tie') + circle(b, 4 * u, 'right') + T(...b, M.right, 'lb', 12, own.off[0] > -14 && own.off[0] < 30 ? -14 : 4) + T(...a, M.wrong, 'al', -28, 5, 'end');
    }
    g += names(v.drag || step === 'volts' ? 'narva' : null) + target;
    const fr = R.r.frames.slice(0, s.i + 1), every = Math.max(1, Math.floor(fr.length / 260)), way = (o) => path(fr.filter((_, i) => i % every === 0 || i === fr.length - 1).map((f) => [f.d[o], f.d[o + 1]]));
    if (t > 0 && !drag) {
      g += `<path class="bel" stroke-dasharray="${f1(6 * u)} ${f1(4 * u)}" d="${way(4)}"/><path class="tr" d="${way(0)}"/>` + marks();
      if (s.fly) g += drone();
      else if (fell) g += at(p, '<path class="x" d="M-7 -7L7 7M7 -7L-7 7"/>') + burst(fell, 2, 34) + T(...p, step === 'volts' ? M.fellSea : M.fell, 'al', step === 'volts' ? 0 : -14, step === 'volts' ? -14 : 5, step === 'volts' ? 'middle' : 'end');
    } else if (!drag) g += drone();
    setHtml(move, g);
    strip();

    // what happened on the way, as marks that stay: the hit, the crossing of the border, the arrival
    function since(x) { return x ? t - x.t / 60 : -1; }
    function burst(x, len, r) { const k = since(x) / len; return k >= 0 && k < 1 ? circle(P(sample(R, x.t / 60).pos), r * k * u, 'fl-flash', 1 - k) : ''; }
    function marks() {
      let m = '';
      const hit = find(R, 'damaged'), inEE = find(R, 'enter-ee'), arr = find(R, 'hit-target');
      if (hit) {
        const from = P(R.spec.zones[0].c), c = P(sample(R, hit.t / 60).pos), a = since(hit);
        m += at(from, '<path class="gun" d="M-8 8h16M-5 8l3 -9h4l3 9M0 -1l-7 -9"/>');
        if (a > -5 && a < 0) { const k = 1 + a / 5, x = [from[0] + (c[0] - from[0]) * k, from[1] + (c[1] - from[1]) * k]; m += line(from, x, 'shot') + circle(x, 3.5 * u, 'shot-h'); }
        if (a >= 0) {
          const k = Math.min(1, a / 6), big = k < 1 && !reduced ? 1.5 + 2.2 * Math.sin(k * Math.PI) : 1.15, i0 = Math.round(hit.t / R.r.dtS);
          m += line(from, c, 'shot old', [3, 4]) + burst(hit, 6, 46) + at(c, '<path class="hitm" d="M0 -13L3.5 -4.5L12 -7L6.5 0L12 7L3.5 4.5L0 13L-3.5 4.5L-12 7L-6.5 0L-12 -7L-3.5 -4.5Z"/>', big) + T(...c, M.hit, 'al', 17, 5);
          const puffs = fr.filter((_, i) => i > i0 && (i - i0) % 9 === 0);
          m += puffs.map((f, i) => { const age = (puffs.length - i) / 14, z = P([f.d[0], f.d[1]]); return circle([z[0], z[1] - age * 3 * u], (3 + age * 5) * u, 'smoke', Math.max(0.12, 0.55 - age * 0.35)); }).join('');
        }
      }
      if (since(inEE) >= 0) {
        const c = P(sample(R, inEE.t / 60).pos), k = Math.min(1, since(inEE) / 7), left = step === 'triiv', low = left || step === 'volts';
        m += (k < 1 ? circle(c, (8 + 34 * k) * u, 'cross', 1 - k) : '') + circle(c, 5 * u, 'inm') + T(...c, M.entered, 'ee', left ? -4 : low ? 6 : 10, low ? 20 : 16, left ? 'end' : 'start');
      }
      if (since(arr) >= 0) { const k = Math.min(1, since(arr) / 8); m += circle(TARGET, (9 + (k < 1 ? 26 * k : 3)) * u, 'goal', k < 1 ? 1 - k * 0.6 : 1) + T(...TARGET, M.arrived, 'al', -14, 5, 'end'); }
      return m;
    }
    function drone() {
      const plane = (c, cls) => `<path class="pl ${cls}" d="${PLANE}" transform="translate(${f1(c[0])} ${f1(c[1])}) scale(${(1.5 * u).toFixed(3)}) rotate(${(s.hdg - 90).toFixed(0)})"/>`;
      let m = '';
      if (err > 1.5) m += line(p, q, 'tie') + plane(q, 'gh') + (box.width < 600 ? T(...q, M.believes[0], 'say', 20, -2) + T(...q, M.believes[1], 'say', 20, 14) : T(...q, M.believes.join(' '), 'say', 20, 4));
      // the link to the satellites: whole, cut, or false
      if (t > 0 && !v.whole && step !== 'tabamus') {
        const x = [p[0] + 62 * u, p[1] - 66 * u], cls = ['ok', 'no', 'fake'][s.nav];
        m += line([x[0] - 8 * u, x[1] + 9 * u], [p[0] + 9 * u, p[1] - 11 * u], 'link ' + cls) + at(x, `<path class="satl ${cls}" transform="rotate(-20)" d="M-4 -3h8v6h-8zM-14 -3h8v6h-8zM6 -3h8v6h-8z"/>`, 1.25);
        if (s.nav === 1) m += at([(x[0] + p[0]) / 2, (x[1] + p[1]) / 2], '<path class="x" d="M-6 -6L6 6M6 -6L-6 6"/>');
      }
      if (done && isOpen(R) && !v.to) m += line(p, P(destination(s.pos, s.hdg, 45)), 'on-q', [3, 6]) + T(...p, M.unknown, 'say', 0, -45, 'middle');
      if (s.mode === 1) m += at([p[0], p[1] - 26 * u], '<circle class="qm" r="12"/><text class="qm" y="6" text-anchor="middle">?</text>');
      return m + plane(p, s.mode === 2 ? 'hurt' : '') + (err > 1.5 ? T(...p, M.here, 'say', -20, 4, 'end') : '');
    }
    /** The strip: live values while the drone flies; after the end the last ones, and whether it was in Estonia. */
    function strip() {
      const over = done && v.to == null, l = over ? sample(R, lastFlying(R) * R.r.dtS / 60) : s, live = over || (s.fly && t > 0), e = over ? distKm(l.pos, l.est) : err, was = over ? entersEstonia(R) : s.ee, I = FLIGHT.insideEnd;
      const put = (k, text, cls) => { cell[k].textContent = live ? text : '–'; cell[k].className = live && cls ? cls : ''; };
      put('sig', FLIGHT.signals[l.nav], l.nav ? 'warn' : ''); put('err', e < 0.5 ? FLIGHT.noError : e.toFixed(0) + ' km', e >= 0.5 ? 'warn' : '');
      put('ee', !over ? FLIGHT.insideNow[was ? 1 : 0] : !was ? I.never : fell ? I.fell : l.ee ? I.still : I.was, was ? 'al' : '');
      // the counties that get an alert in the finished flights; not where the reader changes the way
      const al = v.drag || !live ? [] : over ? [...new Set(R.r.frames.flatMap((x) => x.alerts))] : fr.at(-1).alerts;
      alertBox.hidden = !al.length;
      if (al.length) setHtml(alertBox, `<b>${FLIGHT.alert}</b> ${al.slice().sort((a, b) => a.localeCompare(b, 'et')).join(', ')}`);
    }
  }
  function allWays(u, at) {
    const one = (W, i) => {
      const R = get(W.step, true), F = R.r.frames.filter((f) => f.s[0] === STATUS.FLYING), l = F.at(-1), z = P([l.d[0], l.d[1]]);
      return `<g class="way${W.ee ? ' in-ee' : ''}${hot === i ? ' hot' : hot != null ? ' off' : ''}"><path d="${path(F.filter((_, j) => j % 4 === 0 || j === F.length - 1).map((f) => [f.d[0], f.d[1]]))}"/>`
        + (find(R, 'crash') ? at(z, '<path class="x" d="M-6 -6L6 6M6 -6L-6 6"/>') : isOpen(R) ? at(z, '<circle class="qm" r="9"/><text class="qm sm" y="4.5" text-anchor="middle">?</text>') : '')
        + at(P(sample(R, W.at).pos), `<circle class="no" r="11"/><text class="no" y="4.5" text-anchor="middle">${i + 1}</text>`) + '</g>';
    };
    return WAYS.map((W, i) => [i === hot, one(W, i)]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).join('');
  }

  // ---------- the panel ----------
  const nextOf = (k) => val(STEPS[k].next, info()) || [];
  function tree() {
    const next = nextOf(step), rows = TREE.flatMap((r) => (r[0] === 'tagasi' && (step === 'vaike' || next.includes('vaike')) ? [['vaike', 3], r] : [r]));
    const row = ([k, d], i) => {
      const after = rows.slice(i + 1), stop = after.findIndex((r) => r[1] < d), last = !(stop < 0 ? after : after.slice(0, stop)).some((r) => r[1] === d), here = k === step, old = seen.has(k) && !here, n = next.includes(k);
      return `<li class="d${d}${last ? ' last' : ''}${here ? ' here' : ''}${old ? ' old' : ''}${n ? ' next' : ''}"><button type="button" data-fl="${k}"${here ? ' aria-current="step"' : ''}><i></i><span>${STEPS[k].row || STEPS[k].title}</span>${here ? `<em>${FLIGHT.here}</em>` : old && k !== 'start' ? `<em>${FLIGHT.seen}</em>` : ''}${n ? '<b>›</b>' : ''}</button></li>`;
    };
    return `<nav class="fl-tree" aria-label="${FLIGHT.others}"><h3>${next.length ? FLIGHT.choose : FLIGHT.others}</h3><p class="fl-few">${FLIGHT.few}</p><ul>${rows.map(row).join('')}</ul>${step === 'koik' ? '' : `<button type="button" class="btn fl-all" data-fl="koik">${FLIGHT.all}</button>`}</nav>`;
  }
  const isIn = () => (step === 'vale' ? info().enters : (WAYS.find((w) => w.step === step) || {}).ee);
  const endHtml = (st) => `<b>${val(st.end, info())}</b>`;
  function panel() {
    const st = STEPS[step];
    let h = `<div class="fl-body${done ? '' : ' wait'}"><p>${val(st.text, info())}</p>`;
    if (st.after) h += `<p class="fl-after later">${val(st.after, info())}</p>`;
    if (st.tip) h += `<p class="fl-tip later">${st.tip}</p>`;
    if (st.end) h += `<p class="fl-end later${isIn() ? ' in-ee' : ''}">${endHtml(st)}</p>`;
    if (st.other) h += `<p class="fl-other later"><b>${FLIGHT.otherwise}</b> ${st.other}</p>`;
    if (st.slide) h += `<label class="fl-slide later"><span>${FLIGHT.slider}: <output>${own.deg}°</output></span><input type="range" min="0" max="20" step="1" value="${own.deg}"></label>`;
    if (step === 'koik') h += `<ol class="fl-ways">${WAYS.map((w, i) => `<li><button type="button" data-way="${i}" aria-pressed="${hot === i}"><b class="${w.ee ? 'in-ee' : ''}">${i + 1}</b><span>${w.text}<small>${w.end}</small></span></button></li>`).join('')}</ol>`;
    h += tree() + `<p class="basis"><b>${FLIGHT.basis}</b> ${st.basis}</p>`;
    ui.show({ eyebrow: FLIGHT.eyebrow, title: st.title, html: h + ui.more(step), src: st.src });
    const pane = ui.pane(), ctl = document.createElement('div');
    ctl.className = 'fl-ctl'; ctl.setAttribute('role', 'group'); ctl.setAttribute('aria-label', FLIGHT.eyebrow);
    ctl.innerHTML = [['play', FLIGHT.again], ['start', FLIGHT.restart], ['list', FLIGHT.list]].map(([k, l]) => `<button type="button" class="btn" data-ctl="${k}">${l}</button>`).join('');
    pane.prepend(ctl);
    ctl.querySelector('[data-ctl=play]').onclick = () => { if (done) enter(step); else { finish(); draw(); settle(); } };
    ctl.querySelector('[data-ctl=start]').onclick = () => { own.off = FIRST.off.slice(); own.deg = FIRST.deg; cam = null; enter('start'); };
    ctl.querySelector('[data-ctl=list]').onclick = () => { const el = inPane('.fl-tree'), held = getComputedStyle(ui.frame()).position === 'sticky' ? ui.frame().offsetHeight : 0; scrollTo({ top: el.getBoundingClientRect().top + scrollY - held - 4, behavior: reduced ? 'auto' : 'smooth' }); };
    for (const b of pane.querySelectorAll('[data-way]')) b.onclick = () => { const i = Number(b.dataset.way); hot = hot === i ? null : i; for (const x of pane.querySelectorAll('[data-way]')) x.setAttribute('aria-pressed', String(Number(x.dataset.way) === hot)); draw(); };
    const slider = pane.querySelector('.fl-slide input');
    if (slider) slider.oninput = () => {
      own.deg = Number(slider.value); pane.querySelector('.fl-slide output').textContent = own.deg + '°';
      clearTimeout(slider.wait); slider.wait = setTimeout(() => { if (step !== 'segamine') return; halt(); t = endOf(step); finish(); inPane('.fl-after').textContent = val(st.after, info()); inPane('.fl-tree').outerHTML = tree(); bindTree(); call(); draw(); settle(); }, 60);
    };
    bindTree(); state();
  }
  function bindTree() { for (const b of ui.pane().querySelectorAll('[data-fl]')) b.onclick = () => { if (b.dataset.fl !== step) enter(b.dataset.fl); }; }
  /** The controls and the hidden parts of the panel follow the flight. */
  function state() {
    const c = (k) => inPane(`[data-ctl=${k}]`), body = inPane('.fl-body');
    if (!body) return;
    body.classList.toggle('wait', !done);
    c('start').disabled = step === 'start'; c('play').disabled = step === 'start' || step === 'koik'; c('play').textContent = done ? FLIGHT.again : FLIGHT.toEnd;
    call();
  }
  /** On a phone the button of the list stands out while the next choices lie below the edge. */
  function call() { const n = [...ui.pane().querySelectorAll('.fl-tree .next')].at(-1), b = inPane('[data-ctl=list]'); if (b) b.classList.toggle('pri', phone() && done && !!n && n.getBoundingClientRect().bottom > innerHeight - 62); }

  // ---------- the flight in time ----------
  function halt() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  function finish() { done = true; t = endOf(step); state(); }
  /** After the end the camera comes to rest. */
  function settle() { halt(); if (reduced) return; const t0 = performance.now(), go = (now) => { draw(); raf = now - t0 < 1600 ? requestAnimationFrame(go) : 0; }; raf = requestAnimationFrame(go); }

  /** Go to a step. how: 'still' shows its end at once (Back, a link); a step that lies before this one is not played again. */
  function enter(k, how) {
    const from = step, before = WAY_TO[from].includes(k);
    // the two ways after the jamming need an error that the drone notices, the third one an error that it does not
    if ((k === 'triiv' || k === 'tagasi') && !noticed()) own.deg = FIRST.deg;
    if (k === 'vaike' && noticed()) own.deg = SMALL;
    // a reader who jumps past the jamming sees it on the way
    const jump = WAY_TO[k].includes('segamine') && from !== k && from !== 'segamine' && !WAY_TO[from].includes('segamine');
    halt(); step = k; seen.add(k); hot = null; drag = false;
    const T0 = jump ? 28 : minute(VIEW[k].from), T1 = endOf(k);
    done = how === 'still' || before || T1 <= T0; t = done ? T1 : T0;
    const focus = ui.pane().contains(document.activeElement);
    panel();
    if (focus) { const head = inPane('h2'); head.tabIndex = -1; head.focus({ preventScroll: true }); }
    if (from !== k && how !== 'still') { ui.changed(); ui.toTop(); }
    if (done) { draw(); settle(); return; }
    // the flight slows down where something happens, so that the eye can follow it
    const keys = get(k).r.events.filter((x) => ['jam', 'spoof', 'wander', 'reseek', 'damaged', 'enter-ee', 'crash', 'hit-target'].includes(x.type) && mine(x)).map((x) => x.t / 60);
    let last = performance.now();
    if (reduced) {   // a few still pictures instead of motion
      const stops = [T0, ...keys.map((m) => m + 1).filter((m) => m > T0 && m < T1 - 2), T1].filter((m, i, all) => !i || m - all[i - 1] > 3); let n = -1;
      const show = (now) => { raf = 0; if (done) return; const m = Math.floor((now - last) / 1500); if (m !== n) { n = m; if (n >= stops.length - 1) finish(); else t = stops[n]; draw(); } if (!done) raf = requestAnimationFrame(show); };
      raf = requestAnimationFrame(show); return;
    }
    const rate = Math.max(9, (T1 - T0) / 6.5);
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000); last = now;
      t = Math.min(T1, t + dt * rate * (keys.some((m) => t > m - 5 && t < m + 6) ? 0.42 : 1));
      if (t >= T1) { finish(); draw(); settle(); return; }
      draw(); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  // ---------- the point that the reader moves ----------
  function put(e, n) { const r = Math.hypot(e, n), k = r > MAX_KM ? MAX_KM / r : 1; own.off = [Math.round(e * k), Math.round(n * k)]; }
  function moved() {
    drag = false; finish();
    const st = STEPS.vale, end = inPane('.fl-end');
    if (end) { inPane('.fl-after').textContent = val(st.after, info()); setHtml(end, endHtml(st)); end.classList.toggle('in-ee', isIn()); }
    draw(); settle();
  }
  /** While the point moves only the planned way is shown, without a new run. */
  function preview() {
    const key = `vale ${own.off}`;
    if (runs.has(key)) { draw(); return; }
    runs.set(key, { spec: flightSpec('vale', own), r: get('sihtmark').r }); draw(); runs.delete(key);
  }
  // a finger on the point moves the point; anywhere else on the map it scrolls the page
  grip.addEventListener('touchstart', (ev) => ev.preventDefault(), { passive: false });
  grip.addEventListener('pointerdown', (ev) => {
    ev.preventDefault(); halt(); drag = true; grip.setPointerCapture(ev.pointerId);
    const o = own.off.slice(), x0 = ev.clientX, y0 = ev.clientY, km = 111.2 / K;
    const mv = (e) => { put(o[0] + (e.clientX - x0) * U * km, o[1] - (e.clientY - y0) * U * km); preview(); };
    const up = () => { for (const [n, f] of on) grip.removeEventListener(n, f); moved(); }, on = [['pointermove', mv], ['pointerup', up], ['pointercancel', up]];
    for (const [n, f] of on) grip.addEventListener(n, f);
  });
  grip.addEventListener('keydown', (ev) => {
    const d = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[ev.key];
    if (d) { ev.preventDefault(); put(own.off[0] + d[0], own.off[1] + d[1]); moved(); }
  });

  const size = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => { if (!raf) { cam = null; draw(); } call(); });
  if (size) size.observe(svg);
  addEventListener('scroll', call, { passive: true });
  draw();
  return {
    panel, enter, get step() { return step; }, start() {}, redraw() { cam = null; draw(); state(); },
    stop() { halt(); if (size) size.disconnect(); removeEventListener('scroll', call); },
    /** For checks: a step at one minute of its flight; without a minute, at its end. */
    jump(k, min) { enter(k, 'still'); halt(); cam = null; if (min != null) { done = false; t = min; state(); } draw(); }, get now() { return { step, t, done, ...info(), off: own.off }; }
  };
}
