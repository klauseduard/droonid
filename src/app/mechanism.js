// The topic «Kuidas droon teab, kus ta on». Three figures:
//   the chain     a fixed drawing of one flight, from programming to the target, with the places where it can go wrong;
//   inside view   the five demo flights of the map, played back from the same simulation runs: on the left a simplified
//                 map with the true track and the believed position, on the right the parts of the drone and their
//                 state at that moment;
//   arithmetic    how far a constant heading error carries the drone, from the parameters of the model.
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
import { CHAIN, CHAIN_LABELS, DRIFT, INSIDE, MEANS, MEANS_TITLE, MECH_LEAD, MECH_TITLE, STATES } from '../content/mechanism.js';
import { srcLine } from './panel.js';
import { setHtml } from './html.js';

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

function chainSvg() {
  const L = CHAIN_LABELS;
  const mark = (n, x, y) => `<g class="num"><circle cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${y + 4.5}" text-anchor="middle">${n}</text></g>`;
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
  <text class="sm" x="272" y="226" text-anchor="middle">${L.noLink}</text>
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

// ---------- the inside view: the parts of the drone ----------

function insideSvg() {
  const I = INSIDE;
  const box = (id, x, y, w, h, title, sub = '') => `<g id="${id}" class="part"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>`
    + `<text class="pt" x="${x + 10}" y="${y + 20}">${title}</text><text class="ps" id="${id}-s" x="${x + 10}" y="${y + 38}">${sub}</text></g>`;
  return `<svg class="inside" viewBox="0 0 420 420" role="img" aria-label="Drooni osad: satelliitvastuvõtja, inertsiaalandur, mälu teekonnapunktidega, autopiloot, mootor ja tüürid; raadioside üldjuhul puudub.">
  <g id="in-sats"><path class="sat" d="${SAT}" transform="translate(60 24)"/><path class="sat" d="${SAT}" transform="translate(130 18)"/><path class="sat" d="${SAT}" transform="translate(200 24)"/>
    <text class="pt" x="230" y="30">${I.sats}</text>
    <path class="sig" d="M60 32L90 84M130 26L130 84M200 32L170 84"/></g>
  <g id="in-jam" class="ru" hidden><path class="tower" d="M372 92L380 56L388 92M380 56V50"/><path class="jamw" d="M366 50q-10 14 0 28M356 44q-18 20 0 40M346 38q-26 26 0 52"/><text class="ps ru" x="380" y="108" text-anchor="middle">${I.jammer}</text></g>
  <g id="in-spoof" class="ru" hidden><path class="sat fake" d="${SAT}" transform="translate(360 40)"/><path class="sigf" d="M344 54L262 104"/><text class="ps ru" x="360" y="72" text-anchor="middle">${I.spoofer}</text></g>
  ${box('in-rx', 20, 84, 240, 50, I.receiver)}
  ${box('in-ins', 20, 160, 240, 50, I.ins, I.insNote)}
  <g id="in-mem" class="part"><rect x="268" y="160" width="132" height="50" rx="5"/><text class="pt" x="278" y="180">${I.memory}</text><g id="in-mem-wp"></g></g>
  ${box('in-ap', 20, 244, 380, 50, I.autopilot)}
  ${box('in-ctl', 20, 336, 240, 44, I.controls)}
  <g class="part none"><rect x="280" y="336" width="120" height="44" rx="5"/><text class="pt" x="290" y="356">${I.radio}</text><text class="ps" x="290" y="372">${I.radioNone}</text></g>
  <path class="link" d="M140 134V244M140 210V244M340 210V244M140 294V336"/>
  <path class="head" d="M135 237L140 244L145 237M335 237L340 244L345 237M135 329L140 336L145 329"/>
  <g id="in-hit" class="ru" hidden><path class="burst" d="M232 330l6 -14l4 12l10 -10l-2 14l12 2l-12 6l8 10l-14 -4l-2 12l-6 -12l-10 6l4 -12l-12 -2z"/></g>
</svg>`;
}

// ---------- the topic ----------

export function createMechanism(body, handlers) {
  const states = STATES.map((s) => Object.assign({ label: (SCENARIOS.find((x) => x.id === s.id) || {}).label || s.id }, s));
  const sigma = PARAMS.driftSigmaDeg.value, kmh = PARAMS.speedKmh.value;
  const demoBias = Math.abs(buildScenario('segamine').drones[0].force.biasDeg);
  const drift = (deg, km) => (km * Math.sin(deg * Math.PI / 180)).toFixed(1).replace('.', ',');

  const chainCards = CHAIN.map((c) => `<div class="step"><span class="n">${c.n}</span><div><h3>${c.title}</h3>${c.html}${srcLine(c.src)}</div></div>`).join('');
  const means = MEANS.map((m) => `<div class="mean ${m.who}"><p class="task">${m.kind}</p><h3>${m.title}</h3><p>${m.html}</p>${srcLine(m.src)}</div>`).join('');
  setHtml(body, `<p class="eyebrow">Selgitus · avalikud allikad ja mudel</p><h2>${MECH_TITLE}</h2><div class="prose">${MECH_LEAD}</div>`
    + `<figure class="fig"><div class="fig-scroll">${chainSvg()}</div><figcaption>${CHAIN_LABELS.note}</figcaption></figure>`
    + `<div class="steps">${chainCards}</div>`
    + '<h3 class="sec">Drooni sees ja kaardil</h3>'
    + `<div class="states" role="group" aria-label="Näidislend">${states.map((s) => `<button type="button" class="btn" data-state="${s.id}" aria-pressed="false">${s.label}</button>`).join('')}</div>`
    + `<div class="inside-wrap"><figure class="minimap"><svg id="mm" viewBox="0 0 ${f1(MW)} ${f1(MH)}" role="img" aria-label="Lihtsustatud kaart: drooni tegelik teekond ja koht, kus droon enda arvates on."><g>${baseMap()}</g><g id="mm-flight"></g><g id="mm-move"></g></svg><figcaption>${INSIDE.mapNote}</figcaption></figure>`
    + `<div class="inside-col"><div class="fig-scroll">${insideSvg()}</div>`
    + `<div class="play"><button type="button" class="btn pri" id="mx-play" aria-pressed="false">${INSIDE.play}</button><input type="range" id="mx-t" min="0" max="100" step="10" value="0" aria-label="Lennu aeg"></div>`
    + '<dl class="readout" id="mx-read"></dl></div></div>'
    + '<div class="state-text" id="mx-text"></div>'
    + `<h3 class="sec">${DRIFT.title}</h3><div class="drift"><label for="mx-deg">${DRIFT.slider} <output id="mx-deg-out"></output><input type="range" id="mx-deg" min="1" max="15" step="1" value="${sigma}"></label><p id="mx-drift"></p><p class="ui note">${DRIFT.note(sigma, demoBias, kmh)}</p></div>`
    + `<h3 class="sec">${MEANS_TITLE}</h3><div class="means">${means}</div>`
    + srcLine(mechanismSources()));

  const $ = (sel) => body.querySelector(sel);

  // ---------- the drift arithmetic ----------
  const deg = $('#mx-deg');
  const showDrift = () => { const v = Number(deg.value); $('#mx-deg-out').textContent = v + '°'; $('#mx-drift').textContent = DRIFT.result(v, drift(v, 100), drift(v, 300)); };
  deg.addEventListener('input', showDrift);
  showDrift();

  // ---------- the inside view ----------
  let cur = null, t = 0, playing = false, raf = 0, last = 0;

  function load(id) {
    const st = states.find((s) => s.id === id) || states[0];
    const { spec, run } = handlers.runDemo(st.id);
    const d = spec.drones[0], n = run.drones.length;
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
    cur = { st, spec, run, wpAt, events, n, end: run.stats.endT, trail: run.frames.map((f) => P([f.d[0], f.d[1]])), believed: run.frames.map((f) => P([f.d[4], f.d[5]])) };
    t = Math.min(sc ? sc.start : 0, cur.end);
    setHtml($('#mm-flight'), flightMap(spec));
    setHtml($('#in-mem-wp'), d.route.slice(0, -1).map((w, i) => {
      const wrong = d.configError && d.configError.waypoint === i;
      return `<g class="mwp${wrong ? ' wrong' : ''}" data-i="${i}"><circle cx="${288 + i * 22}" cy="196" r="7"/><text x="${288 + i * 22}" y="199.5" text-anchor="middle">${i + 1}</text></g>`;
    }).join(''));
    const slider = $('#mx-t');
    slider.max = String(cur.end); slider.value = String(Math.round(t));
    for (const b of body.querySelectorAll('[data-state]')) b.setAttribute('aria-pressed', b.dataset.state === st.id ? 'true' : 'false');
    setHtml($('#mx-text'), `<h3>${st.label}</h3>${st.html}<p class="basis"><b>Allikas ja oletus</b> ${st.basis}</p>`
      + `<p class="ui"><button type="button" class="btn pri" data-scenario="${st.id}">${INSIDE.open}</button> ${INSIDE.openNote}</p>`);
    for (const b of $('#mx-text').querySelectorAll('[data-scenario]')) b.addEventListener('click', () => { stop(); handlers.onScenario(b.dataset.scenario); });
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
    const started = t >= (cur.run.drones[0].launchT || 0);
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
    if (!started) h = '';
    setHtml($('#mm-move'), h);

    // the parts of the drone
    const live = s.flying;
    const nav = live ? s.nav : 0;
    // SVG elements have no hidden property; the attribute and the page's [hidden] rule do the work
    $('#in-jam').toggleAttribute('hidden', !(live && nav === 1));
    $('#in-spoof').toggleAttribute('hidden', !(live && nav === 2));
    $('#in-hit').toggleAttribute('hidden', !(live && s.mode === 2));
    $('#in-sats').classList.toggle('off', live && nav !== 0);
    $('#in-rx').classList.toggle('bad', live && nav !== 0);
    $('#in-rx-s').textContent = INSIDE.rx[nav];
    $('#in-ins').classList.toggle('busy', live && nav === 1);
    $('#in-ins-s').textContent = live && nav === 1 ? INSIDE.insDrift(err.toFixed(1).replace('.', ',')) : INSIDE.insNote;
    $('#in-ctl').classList.toggle('bad', live && s.mode === 2);
    const wp = cur.wpAt[s.i], last = d.route.length - 1;
    const pilot = !live ? INSIDE.pilot.ended : s.mode === 2 ? INSIDE.pilot.damaged : s.mode === 1 ? INSIDE.pilot.wander : wp >= last ? INSIDE.pilot.target : INSIDE.pilot.route(wp + 1);
    $('#in-ap-s').textContent = pilot;
    $('#in-ap').classList.toggle('bad', live && (s.mode === 1 || s.mode === 2));
    for (const g of body.querySelectorAll('.mwp')) g.classList.toggle('now', live && s.mode === 0 && Number(g.dataset.i) === wp);

    // the readout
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

  for (const b of body.querySelectorAll('[data-state]')) b.addEventListener('click', () => { stop(); load(b.dataset.state); if (!reduced) setPlaying(true); });
  $('#mx-play').addEventListener('click', () => setPlaying(!playing));
  $('#mx-t').addEventListener('input', (e) => { t = Number(e.target.value); draw(); });

  load('segamine');
  if (!reduced) setPlaying(true);

  return { stop, start() { if (!reduced && cur && t < cur.end) setPlaying(true); }, get state() { return cur && cur.st.id; }, set(id) { stop(); load(id); } };
}
