// «Droonitüübid»: the drone classes and the models side by side. Eight modes, chosen in the bar:
//   klassid   the six classes of drones by task, as cards; a click opens the class and its models in the panel
//   mudelid   the silhouettes at one scale, Ukrainian and Russian apart; a click opens a model's card in the panel
//   kiirus    speed against the fighter's smallest speed, and the time that 860 km and 30 km take; a race plays it
//   mootor    the piston engine and the jet engine: speed, heat and sound (src/app/engines.js); nothing in it is picked
//   kaugus    range against the 860 km from Ukraine to Ust-Luga
//   juht      who steers a drone, and how far a command reaches (src/app/control.js); its rows are picked as «ctl-…»
//   lohkepea  warhead mass
//   hind      unit price, beside an interceptor drone and two air-to-air missiles, on a logarithmic scale
//
// Invariant: every bar and every time is computed from one published figure of MODELS and drawn only when the
// figure exists; a missing figure is drawn as «andmed puuduvad», never estimated.

import { ENGINES } from '../content/engines.js';
import { MODELS, COMPARE } from '../content/models.js';
import { TYPES_NOTE } from '../content/dronetypes.js';
import { ALL_TYPES as TYPES } from '../content/moredrones.js';
import { PARAMS } from '../sim/rules.js';
import { createControl } from './control.js';
import { createEngines } from './engines.js';
import { setHtml } from './html.js';
import { planParts } from './planform.js';

const reduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = (v, d = 0) => v.toFixed(d).replace('.', ',');
/** Hours and minutes of a duration in hours: «5 h 44 min», «12 min». */
export function hhmm(h) {
  const m = Math.round(h * 60);
  return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min` : `${m} min`;
}

/** A top view at scale: s pixels per metre, nose to the right, centred on 0,0. */
function silhouette(m, s) {
  // a model with its own outline is drawn from it; the others keep the generic outline of their class
  if (m.plan) return planParts(m, s);
  const L = m.length * s, W = m.span * s, h = L / 2, w = W / 2;
  if (m.kind === 'delta' || m.kind === 'jet') {
    // a delta wing that runs from the nose to the tail, with small fins at the tips
    const body = `M${h} 0L${-h * 0.75} ${-w}L${-h} ${-w}L${-h} ${w}L${-h * 0.75} ${w}Z`;
    const jet = m.kind === 'jet' ? `<rect x="${-h * 0.95}" y="${-W * 0.07}" width="${L * 0.38}" height="${W * 0.14}" rx="${W * 0.05}" class="eng"/>` : '';
    return `<path d="${body}"/>${jet}`;
  }
  if (m.kind === 'quad') {
    const r = Math.max(W, L) / 2;
    return `<path d="M${-r * 0.7} ${-r * 0.7}L${r * 0.7} ${r * 0.7}M${r * 0.7} ${-r * 0.7}L${-r * 0.7} ${r * 0.7}" class="arm"/>`
      + [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => `<circle cx="${a * r * 0.7}" cy="${b * r * 0.7}" r="${r * 0.3}"/>`).join('');
  }
  // a straight wing: a slim body, a wing at one third from the nose, a tail
  const bw = Math.max(2, W * 0.07);
  return `<rect x="${-h}" y="${-bw / 2}" width="${L}" height="${bw}" rx="${bw / 2}"/>`
    + `<path d="M${h * 0.05} ${-w}L${h * 0.32} ${-w}L${h * 0.36} ${w}L${h * 0.05} ${w}Z"/>`
    + `<path d="M${-h} ${-W * 0.16}L${-h * 0.78} ${-W * 0.16}L${-h * 0.78} ${W * 0.16}L${-h} ${W * 0.16}Z"/>`;
}

/**
 * stage, bar: the elements; ui.model(id) when the reader clicks a model, ui.mode(mode) when the mode changes, ui.sound()
 * the page's one sound.
 * start: the mode to open with. Returns { stop, select(id), mode }.
 */
export function createCompare(stage, bar, ui, start = 'klassid') {
  let mode = start, sel = null, raf = 0, control = null, engines = null;
  const models = MODELS;
  const shown = (key) => models.filter((m) => m[key] && m[key].v != null);

  setHtml(bar, `<div class="cmp-bar" role="group" aria-label="Võrdlus">${COMPARE.modes.map((x) => `<button type="button" class="btn" data-mode="${x.id}" aria-pressed="${x.id === mode}">${x.label}</button>`).join('')}`
    + `<button type="button" class="btn pri" id="cmp-play" hidden>${COMPARE.race.play}</button></div>`);
  for (const b of bar.querySelectorAll('[data-mode]')) b.addEventListener('click', () => { mode = b.dataset.mode; draw(); ui.mode(mode); });
  bar.querySelector('#cmp-play').addEventListener('click', race);

  const origin = (m) => `<tspan class="o ${m.origin}">${COMPARE.origin[m.origin]}</tspan>`;
  const pickable = (m, inner, x, y) => `<g class="mdl${m.id === sel ? ' sel' : ''}" data-model="${m.id}" tabindex="0" role="button" aria-label="${m.name}" transform="translate(${x} ${y})">${inner}</g>`;

  /** The classes of drones by task, the balloon, and the drones that do not fly, each a card with a drawing; id cls-0 … in the order of TYPES. */
  function drawClasses() {
    return `<div class="cls-grid">${TYPES.map((t, i) => `<div class="cls-card mdl${'cls-' + i === sel ? ' sel' : ''}" data-model="cls-${i}" tabindex="0" role="button" aria-label="${t.name}">`
      + `<div class="cls-sv">${t.svg}</div><p class="task">${t.task}</p><h3>${t.name}</h3></div>`).join('')}</div>`;
  }

  /** The silhouettes at one scale in rows: Ukrainian, Russian, and an interceptor for comparison. Each row is as tall
   *  as its widest wingspan, so that no drawing reaches into the next row. */
  function drawModels() {
    const s = 24;   // pixels per metre
    let y = 10, h = '', right = 0;   // right: the right edge of the widest row
    for (const o of ['ua', 'ru', 'def']) {
      const list = models.filter((m) => m.origin === o && !m.only);
      if (!list.length) continue;
      const tall = Math.max(60, ...list.map((m) => (m.span ? m.span * s : 60)));
      h += `<text class="row" x="10" y="${y + 14}">${COMPARE.rows[o]}</text>`;
      const cy = y + 30 + tall / 2;
      let x = 20;
      for (const m of list) {
        // a model without published dimensions gets an empty frame instead of an invented outline; with a span but no
        // length, the frame is as tall as the span at scale
        const known = m.span && m.length, W = known ? m.length * s : 128, half = m.span ? m.span * s / 2 : 30;
        const cell = Math.max(W, 130);
        const body = known ? `<g class="sil ${m.origin}${m.sizeEst ? ' est' : ''}">${silhouette(m, s)}</g>` : `<rect class="unknown" x="${-W / 2}" y="${-half}" width="${W}" height="${2 * half}" rx="6"/><text class="none" x="0" y="4" text-anchor="middle">${m.span ? COMPARE.noLength : COMPARE.noSize}</text>`;
        h += pickable(m, body + `<text class="nm" x="0" y="${tall / 2 + 20}" text-anchor="middle">${m.name}</text>`
          + `<text class="dim" x="0" y="${tall / 2 + 35}" text-anchor="middle">${m.sizeText ? m.sizeText : m.span && !known ? fmt(m.span, 1) + ' m × ?' : known ? fmt(m.span, 1) + ' m × ' + fmt(m.length, 1) + ' m' : ''}</text>`, x + cell / 2, cy);
        right = Math.max(right, x + cell);
        x += cell + 36;
      }
      y = cy + tall / 2 + 50;
    }
    // the drawing is as wide as its widest row, so that a long row scales down instead of being cut off
    const vw = Math.max(1000, Math.ceil(right + 20));
    // the scale bar in the top right corner, as on a map: two one-metre segments, the first filled, with 0, 1 and 2 m
    const sx = vw - 30 - 2 * s, sy = 16;
    h += `<g class="scalebar" aria-hidden="true"><text class="row" x="${sx - 12}" y="${sy + 6}" text-anchor="end">${COMPARE.scaleLabel}</text><rect class="sf" x="${sx}" y="${sy}" width="${s}" height="5"/><rect class="se" x="${sx + s}" y="${sy}" width="${s}" height="5"/>`
      + [0, 1, 2].map((m) => `<text class="dim" x="${sx + m * s}" y="${sy + 17}" text-anchor="middle">${m === 2 ? '2 m' : m}</text>`).join('') + '</g>';
    return `<svg class="cmp hangar" viewBox="0 0 ${vw} ${y + 16}" role="group" aria-label="${COMPARE.hangarLabel}">${h}</svg>`;
  }

  /**
   * Horizontal bars of one figure, with an optional reference line. A means of defence appears only where it has the
   * figure; an entry with `only` appears only in those modes. log: a logarithmic axis from 1000 upwards.
   */
  function drawBars(key, unit, ref, refLabel, extra, log) {
    const list = models.filter((m) => (!m.only || m.only.includes(mode)) && (m.origin !== 'def' || (m[key] && m[key].v != null)));
    const vmax = Math.max(...list.map((m) => (m[key] && m[key].v) || 0), ref || 0) * (log ? 1.6 : 1.08);
    const L0 = 3, L1 = log ? Math.log10(vmax) : 0;
    const x0 = 250, x1 = extra ? 640 : 800, rowH = 34;
    const X = (v) => (log ? x0 + (x1 - x0) * (Math.log10(Math.max(v, 1000)) - L0) / (L1 - L0) : x0 + (x1 - x0) * v / vmax);
    let h = `<svg class="cmp bars" viewBox="0 0 1000 ${list.length * rowH + 70}" role="group" aria-label="${COMPARE.modes.find((x) => x.id === mode).label}">`;
    // the reference line first, so that the bars and their labels lie over it
    if (ref) h += `<path class="ref" d="M${X(ref)} 18V${list.length * rowH + 30}"/><text class="reft" x="${X(ref) + 6}" y="${list.length * rowH + 48}">${refLabel}</text>`;
    list.forEach((m, i) => {
      const y = 30 + i * rowH, f = m[key];
      const label = `<text class="nm" x="${x0 - 12}" y="${y + 15}" text-anchor="end">${m.name} ${origin(m)}</text>`;
      const bar = f && f.v != null
        ? `<rect class="bar ${m.origin}${f.est ? ' est' : ''}" x="${x0}" y="${y + 3}" width="${Math.max(2, X(f.v) - x0)}" height="18"/>`
          + (f.lo != null ? `<path class="range" d="M${X(f.lo)} ${y + 12}H${X(f.v)}"/>` : '')
          + `<text class="val" x="${X(f.v) + 8}" y="${y + 16}">${f.text || fmt(f.v)} ${unit}${extra ? extra(m) : ''}</text>`
        : `<text class="none" x="${x0 + 4}" y="${y + 16}">${(f && f.text) || COMPARE.noData}</text>`;
      h += pickable(m, label + bar, 0, 0);
    });
    if (log) for (let e = 3; e <= Math.floor(L1); e++) {
      const x = X(10 ** e);
      h += `<path class="tick" d="M${x} 20V${list.length * rowH + 34}"/><text class="dim" x="${x}" y="${list.length * rowH + 48}" text-anchor="middle">${(10 ** e).toLocaleString('et-EE')}</text>`;
    }
    return h + '</svg>';
  }

  /** Speed: bars, the fighter's smallest speed, and the time for 860 km and 30 km after each bar. */
  function drawSpeed() {
    const minKmh = PARAMS.fighterMinKmh.value;
    return drawBars('speed', 'km/h', minKmh, COMPARE.fighterMin(minKmh), (m) => `  ·  860 km: ${hhmm(COMPARE.toTarget / m.speed.v)}  ·  30 km: ${hhmm(COMPARE.toBorder / m.speed.v)}`)
      + `<div class="race" id="cmp-race"></div>`;
  }

  /** The race: every model flies 860 km at its speed; one second of playback is one hour of flight. */
  function race() {
    const el = stage.querySelector('#cmp-race');
    if (!el) return;
    const list = shown('speed').filter((m) => m.origin !== 'def');   // an interceptor does not fly to Ust-Luga
    if (raf) cancelAnimationFrame(raf);
    const t0 = performance.now(), H = list.length * 26 + 40;
    const draw1 = (hours) => {
      let h = `<svg class="cmp race" viewBox="0 0 1000 ${H}" role="img" aria-label="${COMPARE.race.label}"><text class="dim" x="250" y="14">${COMPARE.race.start}</text><text class="dim" x="900" y="14" text-anchor="end">${COMPARE.race.end}</text><path class="track" d="M250 20V${H - 10}M900 20V${H - 10}"/>`;
      list.forEach((m, i) => {
        const y = 34 + i * 26, done = Math.min(1, hours * m.speed.v / COMPARE.toTarget), x = 250 + 650 * done;
        h += `<text class="nm" x="238" y="${y + 4}" text-anchor="end">${m.name}</text><path class="lane" d="M250 ${y}H900"/><circle class="dot ${m.origin}" cx="${x}" cy="${y}" r="6"/>`
          + (done >= 1 ? `<text class="val" x="910" y="${y + 4}">${hhmm(COMPARE.toTarget / m.speed.v)}</text>` : '');
      });
      setHtml(el, h + `<text class="clock" x="575" y="${H - 2}" text-anchor="middle">${COMPARE.race.clock(hhmm(hours))}</text></svg>`);
    };
    const slowest = Math.max(...list.map((m) => COMPARE.toTarget / m.speed.v));
    if (reduced) { draw1(slowest); return; }
    const tick = (now) => {
      const hours = Math.min(slowest, (now - t0) / 1000);
      draw1(hours);
      raf = hours < slowest ? requestAnimationFrame(tick) : 0;
    };
    raf = requestAnimationFrame(tick);
  }

  /** The row of the mode «juht» that a selection names, if it names one. */
  const rowOf = (id) => (id && id.startsWith('ctl-') ? id.slice(4) : null);

  function draw() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (control) { control.stop(); control = null; }
    if (engines) { engines.stop(); engines = null; }
    for (const b of bar.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', b.dataset.mode === mode ? 'true' : 'false');
    bar.querySelector('#cmp-play').hidden = mode !== 'kiirus';
    if (mode === 'juht') {
      control = createControl(stage, (row) => ui.model(row && 'ctl-' + row));
      control.select(rowOf(sel));
      return;
    }
    if (mode === 'mootor') { engines = createEngines(stage, ENGINES, ui.sound); return; }
    const body = mode === 'klassid' ? drawClasses()
      : mode === 'mudelid' ? drawModels()
      : mode === 'kiirus' ? drawSpeed()
        : mode === 'kaugus' ? drawBars('range', 'km', COMPARE.toTarget, COMPARE.toTargetLabel)
          : mode === 'lohkepea' ? drawBars('warhead', 'kg')
            : drawBars('price', COMPARE.priceUnit, null, null, null, true);
    const note = mode === 'klassid' ? TYPES_NOTE : COMPARE.note;
    setHtml(stage, `<div class="topic-scroll cmp-stage"><p class="stage-hint">${COMPARE.hint[mode]}</p>${mode === 'klassid' ? body : `<div class="fig-scroll">${body}</div>`}<p class="note">${note}</p></div>`);
    for (const g of stage.querySelectorAll('[data-model]')) {
      const go = () => ui.model(g.dataset.model === sel ? null : g.dataset.model);
      g.addEventListener('click', go);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    }
    if (mode === 'kiirus') race();
  }

  draw();
  return {
    stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } if (control) control.stop(); if (engines) engines.stop(); },
    start() {},
    select(id) { sel = id; if (control) { control.select(rowOf(id)); return; } for (const g of stage.querySelectorAll('[data-model]')) g.classList.toggle('sel', g.dataset.model === id); },
    get mode() { return mode; }
  };
}
