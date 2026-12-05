// «Droonitüübid»: the models side by side. Six modes, chosen in the bar:
//   mudelid   the silhouettes at one scale, Ukrainian and Russian apart; a click opens a model's card in the panel
//   kiirus    speed against the fighter's smallest speed, and the time that 860 km and 30 km take; a race plays it
//   kaugus    range against the 860 km from Ukraine to Ust-Luga
//   lohkepea  warhead mass
//   hind      unit price, beside an interceptor drone and two air-to-air missiles, on a logarithmic scale
//   torje     the shoot-downs over the Baltic states and Poland on a time axis; a click opens what was used
//
// Invariant: every bar and every time is computed from one published figure of MODELS and drawn only when the
// figure exists; a missing figure is drawn as «andmed puuduvad», never estimated.

import { MODELS, COMPARE } from '../content/models.js';
import { DEFENCE, SHOOTDOWNS } from '../content/defence.js';
import { PARAMS } from '../sim/rules.js';
import { setHtml } from './html.js';

const reduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = (v, d = 0) => v.toFixed(d).replace('.', ',');
/** Hours and minutes of a duration in hours: «5 h 44 min», «12 min». */
export function hhmm(h) {
  const m = Math.round(h * 60);
  return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min` : `${m} min`;
}

/** A top view at scale: s pixels per metre, nose to the right, centred on 0,0. */
function silhouette(m, s) {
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
 * stage, bar: the elements; ui.model(id) when the reader clicks a model, ui.mode(mode) when the mode changes.
 * Returns { stop, select(id) }.
 */
export function createCompare(stage, bar, ui) {
  let mode = 'mudelid', sel = null, raf = 0;
  const models = MODELS;
  const shown = (key) => models.filter((m) => m[key] && m[key].v != null);

  setHtml(bar, `<div class="cmp-bar" role="group" aria-label="Võrdlus">${COMPARE.modes.map((x) => `<button type="button" class="btn" data-mode="${x.id}" aria-pressed="${x.id === mode}">${x.label}</button>`).join('')}`
    + `<button type="button" class="btn pri" id="cmp-play" hidden>${COMPARE.race.play}</button></div>`);
  for (const b of bar.querySelectorAll('[data-mode]')) b.addEventListener('click', () => { mode = b.dataset.mode; draw(); ui.mode(mode); });
  bar.querySelector('#cmp-play').addEventListener('click', race);

  const origin = (m) => `<tspan class="o ${m.origin}">${COMPARE.origin[m.origin]}</tspan>`;
  const pickable = (m, inner, x, y) => `<g class="mdl${m.id === sel ? ' sel' : ''}" data-model="${m.id}" tabindex="0" role="button" aria-label="${m.name}" transform="translate(${x} ${y})">${inner}</g>`;

  /** The silhouettes at one scale in rows: Ukrainian, Russian, and an interceptor for comparison. Each row is as tall
   *  as its widest wingspan, so that no drawing reaches into the next row. */
  function drawModels() {
    const s = 24;   // pixels per metre
    let y = 10, h = '';
    for (const o of ['ua', 'ru', 'def']) {
      const list = models.filter((m) => m.origin === o && !m.only);
      if (!list.length) continue;
      const tall = Math.max(60, ...list.map((m) => (m.span ? m.span * s : 60)));
      h += `<text class="row" x="10" y="${y + 14}">${COMPARE.rows[o]}</text>`;
      const cy = y + 30 + tall / 2;
      let x = 20;
      for (const m of list) {
        // a model without published dimensions gets an empty frame instead of an invented outline
        const known = m.span && m.length, W = known ? m.length * s : 110, half = known ? m.span * s / 2 : 30;
        const cell = Math.max(W, 130);
        const body = known ? `<g class="sil ${m.origin}">${silhouette(m, s)}</g>` : `<rect class="unknown" x="${-W / 2}" y="${-half}" width="${W}" height="${2 * half}" rx="6"/><text class="none" x="0" y="4" text-anchor="middle">${COMPARE.noSize}</text>`;
        h += pickable(m, body + `<text class="nm" x="0" y="${tall / 2 + 20}" text-anchor="middle">${m.name}</text>`
          + `<text class="dim" x="0" y="${tall / 2 + 35}" text-anchor="middle">${known ? fmt(m.span, 1) + ' m × ' + fmt(m.length, 1) + ' m' : ''}</text>`, x + cell / 2, cy);
        x += cell + 36;
      }
      y = cy + tall / 2 + 50;
    }
    h += `<path class="scale" d="M20 ${y}h${s * 2}M20 ${y - 5}v10M${20 + s * 2} ${y - 5}v10"/><text class="dim" x="${28 + s * 2}" y="${y + 4}">2 m</text>`;
    return `<svg class="cmp hangar" viewBox="0 0 1000 ${y + 16}" role="group" aria-label="${COMPARE.hangarLabel}">${h}</svg>`;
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
        : `<text class="none" x="${x0 + 4}" y="${y + 16}">${COMPARE.noData}</text>`;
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

  /** «Allatulistamised»: one mark per shoot-down or attempt on a time axis. A filled ring is a drone shot down, an
   *  empty ring a miss. The axis is broken between October 2025 and March 2026, where nothing happened, so that the
   *  2026 marks get the width; labels alternate above and below the axis so that close dates do not overlap. */
  function drawShootdowns() {
    const W = 1000, H = 330, x0 = 60, x1 = 960, AX = 165;
    const day = (iso) => Date.parse(iso + 'T00:00:00Z');
    // two pieces of the axis: [from, to] in time onto [a, b] in pixels
    const parts = [{ from: day('2025-08-15'), to: day('2025-10-15'), a: x0, b: x0 + 110 },
      { from: day('2026-03-01'), to: day('2027-01-01'), a: x0 + 170, b: x1 }];
    const X = (iso) => { const t = day(iso), q = parts.find((r) => t < r.to) || parts[1]; return q.a + (q.b - q.a) * (t - q.from) / (q.to - q.from); };
    let h = `<svg class="cmp shots" viewBox="0 0 ${W} ${H}" role="group" aria-label="${DEFENCE.axisLabel}">`;
    for (const q of parts) h += `<path class="axis" d="M${q.a} ${AX}H${q.b}"/>`;
    h += `<path class="axis" d="M${x0 + 128} ${AX + 8}l8 -16M${x0 + 144} ${AX + 8}l8 -16"/>`;   // the break
    for (const [y, m0, m1] of [[2025, 9, 10], [2026, 3, 12]]) {
      for (let m = m0; m <= m1; m++) {
        const x = X(`${y}-${String(m).padStart(2, '0')}-01`);
        h += `<path class="tick" d="M${x} ${AX - 4}V${AX + 4}"/>` + (m === m0 ? `<text class="dim" x="${x + 3}" y="${AX + 34}">${y}</text>` : '');
      }
    }
    SHOOTDOWNS.forEach((s, i) => {
      const x = X(s.date), up = i % 2 === 0;
      const inner = `<path class="stem" d="M0 ${up ? -12 : 12}V${up ? -48 : 40}"/><circle class="shot ${s.result}" r="9"/>`
        + `<text class="nm" y="${up ? -94 : 58}" text-anchor="middle">${s.when}</text>`
        + `<text class="dim" y="${up ? -78 : 74}" text-anchor="middle">${s.country}</text>`
        + `<text class="dim" y="${up ? -62 : 90}" text-anchor="middle">${s.aircraft}</text>`;
      h += `<g class="mdl${s.id === sel ? ' sel' : ''}" data-model="${s.id}" tabindex="0" role="button" aria-label="${s.when} ${s.country}, ${s.aircraft}" transform="translate(${x} ${AX})">${inner}</g>`;
    });
    return h + '</svg>';
  }

  function draw() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    for (const b of bar.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', b.dataset.mode === mode ? 'true' : 'false');
    bar.querySelector('#cmp-play').hidden = mode !== 'kiirus';
    const body = mode === 'mudelid' ? drawModels()
      : mode === 'kiirus' ? drawSpeed()
        : mode === 'kaugus' ? drawBars('range', 'km', COMPARE.toTarget, COMPARE.toTargetLabel)
          : mode === 'lohkepea' ? drawBars('warhead', 'kg')
            : mode === 'hind' ? drawBars('price', COMPARE.priceUnit, null, null, null, true)
              : drawShootdowns();
    const hint = mode === 'torje' ? DEFENCE.hint : COMPARE.hint[mode], note = mode === 'torje' ? DEFENCE.note : COMPARE.note;
    setHtml(stage, `<div class="topic-scroll cmp-stage"><p class="stage-hint">${hint}</p><div class="fig-scroll">${body}</div><p class="note">${note}</p></div>`);
    for (const g of stage.querySelectorAll('[data-model]')) {
      const go = () => ui.model(g.dataset.model === sel ? null : g.dataset.model);
      g.addEventListener('click', go);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    }
    if (mode === 'kiirus') race();
  }

  draw();
  return {
    stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } },
    start() {},
    select(id) { sel = id; for (const g of stage.querySelectorAll('[data-model]')) g.classList.toggle('sel', g.dataset.model === id); },
    get mode() { return mode; }
  };
}
