// «Tõrje»: how drones are countered near Estonia. Three modes, chosen in the bar:
//   kihid    Estonia's means and the allied fighters by reach, distance against height, with the distance on a
//            logarithmic axis; a click opens what the means is, who has it, and what one shot costs where a source says
//   alla     the shoot-downs and attempts over the Baltic states and Poland on a time axis; a click opens what was used
//   eelarve  defence spending of the region as a share of GDP, by one method for all countries
//
// Invariant: a reach, a cost or a budget is drawn only when its source gives it; positions of units are never drawn.

import { DEFENCE, SHOOTDOWNS, LAYERS, BUDGETS } from '../content/defence.js';
import { setHtml } from './html.js';

const fmt = (v, d = 0) => v.toFixed(d).replace('.', ',');

export function createDefence(stage, bar, ui) {
  let mode = 'kihid', sel = null, unit = 'pct';
  const modes = DEFENCE.modes.filter((m) => m.id !== 'eelarve' || BUDGETS.rows.length);
  setHtml(bar, `<div class="cmp-bar" role="group" aria-label="${DEFENCE.label}">${modes.map((x) => `<button type="button" class="btn" data-mode="${x.id}" aria-pressed="${x.id === mode}">${x.label}</button>`).join('')}</div>`);
  for (const b of bar.querySelectorAll('[data-mode]')) b.addEventListener('click', () => { mode = b.dataset.mode; sel = null; draw(); ui.mode(mode); });

  const pickable = (id, label, inner, x, y) => `<g class="mdl${id === sel ? ' sel' : ''}" data-pick="${id}" tabindex="0" role="button" aria-label="${label}" transform="translate(${x} ${y})">${inner}</g>`;

  /** Reach of each means: a block from the ground to its height over its distance. Both axes are logarithmic,
   *  distance from 0.5 km to 100 km and height from 10 m to 30 km, so that a machine gun and a medium-range missile
   *  fit in one drawing and the band below 100 m, where the drones that reached Estonia flew, stays visible. Means
   *  without a published reach are listed by name under the drawing; fighters are not bound to a place. */
  function drawLayers() {
    const W = 1000, x0 = 110, x1 = 960, y0 = 330, y1 = 30;
    const lg = Math.log10;
    const X = (km) => x0 + (x1 - x0) * (lg(Math.max(km, 0.5)) - lg(0.5)) / (lg(100) - lg(0.5));
    const Y = (km) => y0 - (y0 - y1) * (lg(Math.max(km, 0.01)) - lg(0.01)) / (lg(30) - lg(0.01));
    const ground = LAYERS.filter((l) => l.reachKm && l.heightKm).sort((a, b) => b.reachKm - a.reachKm);
    const other = LAYERS.filter((l) => !(l.reachKm && l.heightKm));
    const perRow = 4, rows = Math.ceil(other.length / perRow), H = y0 + 70 + rows * 34;
    let h = `<svg class="cmp layers" viewBox="0 0 ${W} ${H}" role="group" aria-label="${DEFENCE.layersLabel}">`;
    // the band in which the drones flew, under everything else
    h += `<rect class="band" x="${x0}" y="${Y(0.1)}" width="${x1 - x0}" height="${y0 - Y(0.1)}"/><text class="band-t" x="${x1 - 6}" y="${y0 - 6}" text-anchor="end">${DEFENCE.band}</text>`;
    // blocks, widest first so that the small ones lie on top
    // labels sit right of each block's top corner; going down from the highest block, each keeps 36 px from the last
    const labelY = new Map();
    let last = -Infinity;
    for (const l of [...ground].sort((a, b) => b.heightKm - a.heightKm)) { const y = Math.max(Y(l.heightKm) + 14, last + 36); labelY.set(l.id, y); last = y; }
    ground.forEach((l) => {
      const xr = X(l.reachKm), yt = Y(l.heightKm), ly = labelY.get(l.id);
      const block = `<rect class="dome ${l.status}" x="${x0}" y="${yt}" width="${xr - x0}" height="${y0 - yt}" rx="6"/>`;
      const lab = `<path class="lead" d="M${xr} ${yt + 6}L${xr + 10} ${ly - 4}"/><text class="nm" x="${xr + 14}" y="${ly}">${l.name}</text><text class="dim" x="${xr + 14}" y="${ly + 15}">${String(l.reachKm).replace('.', ',')} km · ${l.heightKm} km</text>`;
      h += pickable(l.id, `${l.name}: ${l.reachKm} km, ${l.heightKm} km`, block + lab, 0, 0);
    });
    // axes over the blocks
    h += `<path class="axis" d="M${x0} ${y0}H${x1}M${x0} ${y0}V${y1}"/>`;
    for (const km of [0.5, 1, 2, 5, 10, 20, 50, 100]) h += `<path class="tick" d="M${X(km)} ${y0}v6"/><text class="dim" x="${X(km)}" y="${y0 + 22}" text-anchor="middle">${String(km).replace('.', ',')} km</text>`;
    for (const [km, t] of [[0.01, '10 m'], [0.1, '100 m'], [1, '1 km'], [5, '5 km'], [20, '20 km']]) h += `<path class="tick" d="M${x0} ${Y(km)}h-6"/><text class="dim" x="${x0 - 10}" y="${Y(km) + 4}" text-anchor="end">${t}</text>`;
    h += `<text class="dim" x="${x1}" y="${y0 + 44}" text-anchor="end">${DEFENCE.axisDistance}</text><text class="dim" x="${x0 - 10}" y="${y1 - 12}" text-anchor="end">${DEFENCE.axisHeight}</text>`;
    // means without a published reach
    h += `<text class="row" x="${x0}" y="${y0 + 62}">${DEFENCE.noReach}</text>`;
    other.forEach((l, i) => {
      const x = x0 + (i % perRow) * 212, y = y0 + 86 + Math.floor(i / perRow) * 34;
      h += pickable(l.id, l.name, `<rect class="chip-r ${l.status}" x="0" y="-16" width="204" height="26" rx="5"/><text class="nm" x="10" y="2">${l.name}</text>`, x, y);
    });
    return h + '</svg>';
  }

  /** One mark per shoot-down or attempt on a time axis. A filled ring is a drone shot down, an empty ring a miss.
   *  The axis is broken between October 2025 and March 2026, where nothing happened, so that the 2026 marks get
   *  the width; labels alternate above and below the axis so that close dates do not overlap. */
  function drawShootdowns() {
    const W = 1000, H = 330, x0 = 60, x1 = 960, AX = 165;
    const day = (iso) => Date.parse(iso + 'T00:00:00Z');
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
      const up = i % 2 === 0;
      const inner = `<path class="stem" d="M0 ${up ? -12 : 12}V${up ? -48 : 40}"/><circle class="shot ${s.result}" r="9"/>`
        + `<text class="nm" y="${up ? -94 : 58}" text-anchor="middle">${s.when}</text>`
        + `<text class="dim" y="${up ? -78 : 74}" text-anchor="middle">${s.country}</text>`
        + `<text class="dim" y="${up ? -62 : 90}" text-anchor="middle">${s.aircraft}</text>`;
      h += pickable(s.id, `${s.when} ${s.country}, ${s.aircraft}`, inner, X(s.date), AX);
    });
    return h + '</svg>';
  }

  /** Military expenditure, one bar per country, from one compiler for all, either as a share of GDP or as an amount in
   *  US dollars. The share axis runs to 10 % and a bar beyond it (Ukraine, about 40 %) is cut and marked with a break;
   *  the amount axis is logarithmic, because Russia spends over a hundred times what Estonia spends. A reference line
   *  shows NATO's goal where DEFENCE.goal gives one. */
  function drawBudgets() {
    const rows = BUDGETS.rows, rowH = 34, x0 = 160, x1 = 760, H = rows.length * rowH + 60;
    const pct = unit === 'pct', cap = 10, L0 = 0, L1 = Math.log10(300);
    const X = pct ? (v) => x0 + (x1 - x0) * Math.min(v, cap) / cap : (v) => x0 + (x1 - x0) * (Math.log10(Math.max(v, 1)) - L0) / (L1 - L0);
    let h = `<svg class="cmp bars" viewBox="0 0 1000 ${H}" role="group" aria-label="${pct ? DEFENCE.budgetLabel : DEFENCE.budgetUsdLabel}">`;
    const ticks = pct ? [0, 2, 4, 6, 8, 10].map((v) => [v, `${v} %`]) : [1, 3, 10, 30, 100, 300].map((v) => [v, `${v} mld`]);
    for (const [v, t] of ticks) h += `<path class="tick" d="M${X(v)} 14V${rows.length * rowH + 24}"/><text class="dim" x="${X(v)}" y="${rows.length * rowH + 42}" text-anchor="middle">${t}</text>`;
    if (pct && DEFENCE.goal) h += `<path class="ref" d="M${X(DEFENCE.goal.pct)} 8V${rows.length * rowH + 28}"/><text class="reft" x="${X(DEFENCE.goal.pct) + 6}" y="${rows.length * rowH + 56}">${DEFENCE.goal.label}</text>`;
    rows.forEach((r, i) => {
      const y = 20 + i * rowH, v = pct ? r.pct : r.usdBn, cut = pct && v > cap, xe = cut ? x1 + 40 : X(v);
      const inner = `<text class="nm" x="${x0 - 12}" y="${y + 15}" text-anchor="end">${r.country}</text>`
        + `<rect class="bar ${r.side}${r.est ? ' est' : ''}" x="${x0}" y="${y + 3}" width="${Math.max(2, xe - x0)}" height="18"/>`
        + (cut ? `<path class="cut" d="M${x1 + 8} ${y + 26}l8 -28M${x1 + 18} ${y + 26}l8 -28"/>` : '')
        + `<text class="val" x="${xe + 8}" y="${y + 16}">${pct ? `${fmt(r.pct, 1)} %  ·  ${r.usd}` : `${r.usd}  ·  ${fmt(r.pct, 1)} %`}</text>`;
      h += pickable(r.id, `${r.country}: ${fmt(r.pct, 1)} %, ${r.usd}`, inner, 0, 0);
    });
    return `<p class="unit-toggle" role="group" aria-label="${DEFENCE.unitLabel}">${DEFENCE.units.map((u) => `<button type="button" class="btn" data-unit="${u.id}" aria-pressed="${u.id === unit}">${u.label}</button>`).join('')}</p>` + h + '</svg>';
  }

  function draw() {
    for (const b of bar.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', b.dataset.mode === mode ? 'true' : 'false');
    const body = mode === 'kihid' ? drawLayers() : mode === 'alla' ? drawShootdowns() : drawBudgets();
    setHtml(stage, `<div class="topic-scroll cmp-stage"><p class="stage-hint">${DEFENCE.hint[mode]}</p><div class="fig-scroll">${body}</div><p class="note">${DEFENCE.note[mode]}</p></div>`);
    for (const b of stage.querySelectorAll('[data-unit]')) b.addEventListener('click', () => { unit = b.dataset.unit; draw(); });
    for (const g of stage.querySelectorAll('[data-pick]')) {
      const go = () => ui.pick(g.dataset.pick === sel ? null : g.dataset.pick);
      g.addEventListener('click', go);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    }
  }

  draw();
  return {
    stop() {},
    start() {},
    select(id) { sel = id; for (const g of stage.querySelectorAll('[data-pick]')) g.classList.toggle('sel', g.dataset.pick === id); },
    get mode() { return mode; }
  };
}
