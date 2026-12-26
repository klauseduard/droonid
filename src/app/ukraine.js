// The topics «Droonisõda arvudes» (rynnakud, tyybid) and «Nafta ja sõda» (loogid, nafta), whose modes are chosen in the bar:
//   rynnakud  Russia's drones over Ukraine month by month, January 2024 to October 2026; a click on a bar opens the
//             month, with what else the sources say about it
//   loogid    Ukraine's strikes on the Russian oil ports on the Gulf of Finland on a time axis; a click opens what each
//             side reported
//   tyybid    Shahed-type drones the Air Force reports destroyed each month, by type where its summaries give types
//             (jet-powered Shahed-238 apart from August 2026); a month without a summary is drawn as an empty frame
//   nafta     Russia's oil refining and the confirmed strikes on refineries by month, and two shares of its federal budget
//
// Invariant: every bar is one published monthly figure of MONTHLY; nothing is interpolated or estimated.

import { DESTROYED, MONTHLY, MONTH_NOTES, PORT_STRIKES, UKRAINE } from '../content/ukraine.js';
import { BUDGET_SHARE, OIL } from '../content/oil.js';
import { setHtml } from './html.js';
import { NW, isNarrow, rowsTimeline } from './narrow.js';

export function createUkraine(stage, bar, ui, topic, start) {
  const modes = UKRAINE.modes.filter((x) => x.topic === topic);
  let mode = start || modes[0].id, sel = null;
  setHtml(bar, `<div class="cmp-bar" role="group" aria-label="${UKRAINE.topics[topic]}">${modes.map((x) => `<button type="button" class="btn" data-mode="${x.id}" aria-pressed="${x.id === mode}">${x.label}</button>`).join('')}</div>`);
  for (const b of bar.querySelectorAll('[data-mode]')) b.addEventListener('click', () => { mode = b.dataset.mode; sel = null; draw(); ui.mode(mode); });

  const pickable = (id, label, inner, x, y) => `<g class="mdl${id === sel ? ' sel' : ''}" data-pick="${id}" tabindex="0" role="button" aria-label="${label}" transform="translate(${x} ${y})">${inner}</g>`;
  const monthLabel = (m) => `${UKRAINE.monthName[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}`;

  /** One bar per month; a month with more in its sources has a dot above its bar. */
  function drawMonths() {
    const nw = isNarrow(), W = nw ? NW : 1000, H = nw ? 290 : 340, x0 = nw ? 36 : 70, x1 = W - (nw ? 2 : 20), y0 = H - 50, y1 = 30, vmax = 9000;
    const step = (x1 - x0) / MONTHLY.length, w = step * 0.72;
    const Y = (n) => y0 - (y0 - y1) * n / vmax;
    let h = `<svg class="cmp months${nw ? ' nw' : ''}" viewBox="0 0 ${W} ${H}" role="group" aria-label="${UKRAINE.axisLabel}">`;
    for (const n of [0, 2000, 4000, 6000, 8000]) h += `<path class="grid" d="M${x0} ${Y(n)}H${x1}"/><text class="dim" x="${x0 - 8}" y="${Y(n) + 4}" text-anchor="end">${n.toLocaleString('et-EE')}</text>`;
    MONTHLY.forEach((m, i) => {
      const x = x0 + i * step + (step - w) / 2, y = Y(m.n), note = MONTH_NOTES[m.month];
      const inner = `<rect class="bar ru" x="0" y="${y - y0}" width="${w}" height="${y0 - y}"/>`
        + (note ? `<circle class="note-dot" cx="${w / 2}" cy="${y - y0 - 9}" r="${nw ? 3 : 4}"/>` : '')
        + `<rect class="hit" x="${-(step - w) / 2}" y="${y1 - y0}" width="${step}" height="${y0 - y1}"/>`;
      h += pickable(m.id, `${monthLabel(m.month)}: ${m.n}`, inner, x, y0);
      if (m.month.endsWith('-01')) h += `<path class="tick" d="M${x0 + i * step} ${y0}v8"/><text class="dim" x="${x0 + i * step + 4}" y="${y0 + 24}">${m.month.slice(0, 4)}</text>`;
    });
    h += `<path class="axis" d="M${x0} ${y0}H${x1}"/>`;
    return h + '</svg>';
  }

  /** One stacked bar per month of DESTROYED: piston (or all types) below, jet above, S8000 on top; the jet share is
   *  written above the bars that have it. A month without a summary is an empty dashed frame, never a zero bar. */
  function drawTypes() {
    const nw = isNarrow(), W = nw ? NW : 1000, H = nw ? 300 : 380, x0 = nw ? 36 : 70, x1 = W - (nw ? 2 : 20), y0 = nw ? 256 : 300, y1 = 40, vmax = 8000;
    const step = (x1 - x0) / DESTROYED.length, w = step * 0.7;
    const Y = (n) => y0 - (y0 - y1) * n / vmax;
    const sw = { all: 'bar ru-all', piston: 'bar ru', jet: 'bar ru-jet', s8000: 'bar ru-s8', missing: 'gap' };
    let h = `<ul class="prof-key">${UKRAINE.typeKey.map(([k, t]) => `<li><svg class="prof-sw" viewBox="0 0 22 16" aria-hidden="true"><rect class="${sw[k]}" x="1" y="2" width="20" height="12"/></svg>${t}</li>`).join('')}${nw ? `<li>${UKRAINE.typeShare}</li>` : ''}</ul>`;
    h += `<svg class="cmp months types${nw ? ' nw' : ''}" viewBox="0 0 ${W} ${H}" role="group" aria-label="${UKRAINE.typesLabel}">`;
    for (const n of [0, 2000, 4000, 6000, 8000]) h += `<path class="grid" d="M${x0} ${Y(n)}H${x1}"/><text class="dim" x="${x0 - 8}" y="${Y(n) + 4}" text-anchor="end">${n.toLocaleString('et-EE')}</text>`;
    DESTROYED.forEach((r, i) => {
      const x = x0 + i * step + (step - w) / 2;
      let inner;
      if (r.missing) inner = `<rect class="gap" x="0" y="${Y(2000) - y0}" width="${w}" height="${y0 - Y(2000)}"/>`;
      else if (r.jet) {
        const a = Y(r.piston), b = Y(r.piston + r.jet), c = Y(r.piston + r.jet + r.s8000);
        inner = `<rect class="bar ru" x="0" y="${a - y0}" width="${w}" height="${y0 - a}"/><rect class="bar ru-jet" x="0" y="${b - y0}" width="${w}" height="${a - b}"/>`
          + `<rect class="bar ru-s8" x="0" y="${c - y0}" width="${w}" height="${b - c}"/>`
          + `<text class="share" x="${w / 2}" y="${c - y0 - 8}" text-anchor="middle">${Math.round(100 * r.jet / (r.jet + r.piston))}${nw ? '' : ' %'}</text>`;
      } else { const a = Y(r.all); inner = `<rect class="bar ru-all" x="0" y="${a - y0}" width="${w}" height="${y0 - a}"/>`; }
      inner += `<rect class="hit" x="${-(step - w) / 2}" y="${y1 - y0}" width="${step}" height="${y0 - y1}"/>`;
      h += pickable('t' + r.month, monthLabel(r.month), inner, x, y0);
      if (r.month.endsWith('-01')) h += `<path class="tick" d="M${x0 + i * step} ${y0}v8"/><text class="dim" x="${x0 + i * step + 4}" y="${y0 + 24}">${r.month.slice(0, 4)}</text>`;
    });
    h += `<path class="axis" d="M${x0} ${y0}H${x1}"/>`;
    return h + '</svg>';
  }

  /** The port strikes on a time axis from August 2025 to December 2026. */
  function drawStrikes() {
    if (isNarrow()) return rowsTimeline(PORT_STRIKES.map((x, i) => ({ id: x.id, mark: '<circle class="shot ua" r="8"/>', when: x.when, head: x.place })), { label: UKRAINE.strikesLabel, pickable: (id, l, inner, x, y) => pickable(id, l, inner, x, y), rowH: 38, cls: 'shots' });
    const W = 1000, H = 250, x0 = 60, x1 = 960, AX = 125;
    const t0 = Date.parse('2025-08-01T00:00:00Z'), t1 = Date.parse('2027-01-01T00:00:00Z');
    const X = (iso) => x0 + (x1 - x0) * (Date.parse(iso + 'T00:00:00Z') - t0) / (t1 - t0);
    let h = `<svg class="cmp shots" viewBox="0 0 ${W} ${H}" role="group" aria-label="${UKRAINE.strikesLabel}"><path class="axis" d="M${x0} ${AX}H${x1}"/>`;
    for (let y = 2025, m = 8; y < 2027; m === 12 ? (y++, m = 1) : m++) {
      const x = X(`${y}-${String(m).padStart(2, '0')}-01`);
      h += `<path class="tick" d="M${x} ${AX - 4}V${AX + 4}"/>` + (m === 1 || (y === 2025 && m === 8) ? `<text class="dim" x="${x + 3}" y="${AX + 30}">${y}</text>` : '');
    }
    PORT_STRIKES.forEach((s, i) => {
      const up = i % 2 === 0;
      const inner = `<path class="stem" d="M0 ${up ? -12 : 12}V${up ? -40 : 34}"/><circle class="shot ua" r="9"/>`
        + `<text class="nm" y="${up ? -64 : 52}" text-anchor="middle">${s.when}</text>`
        + `<text class="dim" y="${up ? -48 : 68}" text-anchor="middle">${s.place}</text>`;
      h += pickable(s.id, `${s.when} ${s.place}`, inner, X(s.date), AX);
    });
    return h + '</svg>';
  }

  /** Russia's oil refining as a line, and below it the confirmed strikes on refineries as bars, on one axis of months. */
  function drawOil() {
    const nw = isNarrow(), W = nw ? NW : 1000, up = nw ? 16 : 0, H = 440 + 2 * up, x0 = nw ? 26 : 64, x1 = W - (nw ? 2 : 28), step = (x1 - x0) / OIL.length, t0 = 44 + up, t1 = 246 + up, b0 = 296 + up, b1 = 392 + up, T = UKRAINE.oil;
    const X = (i) => x0 + step * (i + 0.5), Y = (v) => t1 - (t1 - t0) * v / 6, B = (n) => b1 - (b1 - b0) * n / 25;
    const num = (v) => v.toFixed(1).replace('.', ',');
    let h = `<svg class="cmp months oil${nw ? ' nw' : ''}" viewBox="0 0 ${W} ${H}" role="group" aria-label="${T.label}">`
      + (nw ? `<text class="nm" x="0" y="16">${T.runsNarrow[0]}</text><text class="dim" x="0" y="32">${T.runsNarrow[1]}</text><text class="nm" x="0" y="${b0 - 18}">${T.hits}</text>` : `<text class="nm" x="${x0}" y="24">${T.runs}</text><text class="nm" x="${x0}" y="${b0 - 18}">${T.hits}</text>`);
    for (const v of [0, 2, 4, 6]) h += `<path class="grid" d="M${x0} ${Y(v)}H${x1}"/><text class="dim" x="${x0 - 10}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
    h += `<path class="grid" d="M${x0} ${B(20)}H${x1}"/><text class="dim" x="${x0 - 10}" y="${B(20) + 4}" text-anchor="end">20</text><path class="axis" d="M${x0} ${b1}H${x1}"/>`;
    OIL.forEach((r, i) => { if (r.month.endsWith('-01')) h += `<path class="tick" d="M${x0 + i * step} ${t0 - 6}V${b1 + 8}"/><text class="dim" x="${x0 + i * step + 5}" y="${b1 + 24}">${r.month.slice(0, 4)}</text>`; });
    // the line breaks where the source gives no value; a first estimate stands alone as an open ring
    let pen = false, d = '';
    OIL.forEach((r, i) => { if (r.runs == null || r.first) { pen = false; return; } d += `${pen ? 'L' : 'M'}${X(i)} ${Y(r.runs)}`; pen = true; });
    h += `<path class="run-line" d="${d}"/>`;
    const gap = OIL.map((r, i) => (r.runs == null ? i : -1)).filter((i) => i >= 0);
    h += `<text class="dim" x="${X((gap[0] + gap.at(-1)) / 2)}" y="${Y(nw ? 5.95 : 4.9)}" text-anchor="${nw ? 'end' : 'middle'}">${T.gap[0]}</text><text class="dim" x="${X((gap[0] + gap.at(-1)) / 2)}" y="${Y(nw ? 5.95 : 4.9) + (nw ? 13 : 15)}" text-anchor="${nw ? 'end' : 'middle'}">${T.gap[1]}</text>`;
    OIL.forEach((r, i) => {
      let inner = r.hits ? `<rect class="bar oil-hit" x="${-step * 0.34}" y="${B(r.hits) - b1}" width="${step * 0.68}" height="${b1 - B(r.hits)}"/>` : '';
      if (r.runs != null) inner += `<circle class="run-pt${r.first ? ' first' : ''}" cx="0" cy="${Y(r.runs) - b1}" r="${r.first ? (nw ? 4 : 5) : nw ? 2.2 : 3}"/>`;
      if (r.first || i === 0 || r.month === '2026-07') inner += `<text class="nm" x="0" y="${Y(r.runs) - b1 + (i === 0 ? -12 : 22)}" text-anchor="${r.first ? 'end' : i === 0 && nw ? 'start' : 'middle'}">${num(r.runs)}</text>`;
      inner += `<rect class="hit" x="${-step / 2}" y="${t0 - b1}" width="${step}" height="${b1 - t0}"/>`;
      h += pickable('o' + r.month, monthLabel(r.month), inner, X(i), b1);
    });
    return h + '</svg>';
  }

  /** Two shares of Russia's federal budget side by side, one bar a year; a part of a year is an open bar. */
  function drawBudget() {
    // side by side on a wide stage, one under the other on a phone
    const nw = isNarrow(), PH = 300, W = nw ? NW : 1000, H = nw ? 2 * PH : PH, y0 = 236, y1 = 56, T = UKRAINE.oil, Y = (v) => y0 - (y0 - y1) * v / 50;
    let h = `<svg class="cmp budget${nw ? ' nw' : ''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${T.budgetLabel}">`;
    for (const [key, x0, x1, dy] of nw ? [['oil', 26, W - 2, 0], ['war', 26, W - 2, PH]] : [['oil', 64, 488, 0], ['war', 548, 972, 0]]) {
      h += `<g transform="translate(0 ${dy})">`;
      const rows = BUDGET_SHARE[key], step = (x1 - x0) / rows.length, w = step * 0.7;
      h += `<text class="nm" x="${x0}" y="22">${T.budget[key][0]}</text><text class="dim" x="${x0}" y="38">${T.budget[key][1]}</text>`;
      for (const v of [0, 25, 50]) h += `<path class="${v ? 'grid' : 'axis'}" d="M${x0} ${Y(v)}H${x1}"/><text class="dim" x="${x0 - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
      rows.forEach((r, i) => {
        const x = x0 + step * i + (step - w) / 2;
        h += `<rect class="bar sh-${key} ${r.is}" x="${x}" y="${Y(r.share)}" width="${w}" height="${y0 - Y(r.share)}"/><text class="nm" x="${x + w / 2}" y="${Y(r.share) - 6}" text-anchor="middle">${Math.round(r.share)}</text>`
          + `<text class="dim" x="${x + w / 2}" y="${y0 + 18}" text-anchor="middle">${r.year}</text>` + (r.is === 'part' ? `<text class="dim" x="${x + w / 2}" y="${y0 + 34}" text-anchor="middle">${T.part[key]}</text>` : '');
      });
      h += '</g>';
    }
    return h + '</svg>';
  }

  function draw() {
    for (const b of bar.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', b.dataset.mode === mode ? 'true' : 'false');
    // «nafta» closes the first box that scrolls sideways and opens a second, so that the text between them stays in view
    const body = mode === 'rynnakud' ? drawMonths() : mode === 'tyybid' ? drawTypes() : mode === 'nafta' ? `${drawOil()}</div><p class="note">${UKRAINE.oil.note}</p><h3 class="fig-h">${UKRAINE.oil.budgetTitle}</h3><div class="fig-scroll">${drawBudget()}` : drawStrikes();
    setHtml(stage, `<div class="topic-scroll cmp-stage"><p class="stage-hint">${UKRAINE.hint[mode]}</p><div class="fig-scroll">${body}</div><p class="note">${UKRAINE.note[mode]}</p></div>`);
    for (const g of stage.querySelectorAll('[data-pick]')) {
      const go = () => ui.pick(g.dataset.pick === sel ? null : g.dataset.pick);
      g.addEventListener('click', go);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    }
  }

  draw();
  return {
    redraw: draw,
    stop() {},
    start() {},
    select(id) { sel = id; for (const g of stage.querySelectorAll('[data-pick]')) g.classList.toggle('sel', g.dataset.pick === id); },
    get mode() { return mode; },
    monthLabel
  };
}
