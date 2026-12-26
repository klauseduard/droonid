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

import { DESTROYED, MONTHLY, MONTH_NOTES, UKRAINE } from '../content/ukraine.js';
import { CALENDAR, OBLAST_DAYS, PORT_NIGHTS, PORT_UNTIL } from '../content/portnights.js';
import { INCIDENTS } from '../content/incidents.js';
import { BUDGET_SHARE, OIL } from '../content/oil.js';
import { setHtml } from './html.js';
import { NW, isNarrow } from './narrow.js';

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

  /** A calendar of 2026: a row for each month, a column for each day. In a day's cell the port strike stands above and
   *  the incident in Estonia below, so that equal dates meet and unequal ones are seen to stand apart. On one long axis
   *  the nights of late March would lie a few pixels from each other. */
  function drawStrikes() {
    const nw = isNarrow(), W = nw ? NW : 1000, x0 = nw ? 42 : 110, x1 = W - (nw ? 2 : 20), step = (x1 - x0) / 31, rowH = nw ? 42 : 50, top = 26, T = CALENDAR, r = nw ? 4.4 : 8;
    const H = top + T.months.length * rowH + 6, days = new Map(), over = new Set([...OBLAST_DAYS, ...PORT_NIGHTS.map((n) => n.date)]);
    for (const n of PORT_NIGHTS) days.set(n.date, { ...days.get(n.date), port: n });
    for (const n of INCIDENTS) if (n.date >= '2026-03') days.set(n.date, { ...days.get(n.date), ee: n });
    const X = (d) => x0 + step * (d - 0.5);
    let h = `<svg class="cmp cal-ports${nw ? ' nw' : ''}" viewBox="0 0 ${W} ${H}" role="group" aria-label="${T.label}">`;
    for (const d of [1, 5, 10, 15, 20, 25, 31]) h += `<text class="dim" x="${X(d)}" y="14" text-anchor="middle">${d}</text>`;
    T.months.forEach((name, i) => {
      const y = top + i * rowH, m = i + 3, iso = (d) => `2026-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, len = new Date(Date.UTC(2026, m, 0)).getUTCDate();
      h += `<text class="nm" x="${nw ? 0 : x0 - 14}" y="${y + rowH / 2 + 4}" text-anchor="${nw ? 'start' : 'end'}">${nw ? T.short[i] : name}</text>`;
      for (let d = 1; d <= len; d++) h += `<rect class="day${over.has(iso(d)) ? ' over' : iso(d) > PORT_UNTIL ? ' later' : ''}" x="${x0 + step * (d - 1) + 0.5}" y="${y + 1}" width="${step - 1}" height="${rowH - 6}"/>`;
      for (let d = 1; d <= len; d++) {
        const c = days.get(iso(d)); if (!c) continue;
        const cy = (rowH - 4) / 2, both = c.port && c.ee, inner = (both ? `<rect class="same" x="${-step / 2 - 1.5}" y="${-0.5}" width="${step + 3}" height="${rowH - 3}" rx="3"/>` : '')
          + (c.port ? `<rect class="port${c.port.claim ? ' claim' : ''}" x="${-r}" y="${cy / 2 + 1 - r}" width="${2 * r}" height="${2 * r}"/>` : '') + (c.ee ? `<circle class="ee-day${c.ee.inferred ? ' inferred' : ''}" cy="${cy * 1.5}" r="${r}"/>` : '')
          + `<rect class="hit" x="${-Math.max(step, 22) / 2}" y="0" width="${Math.max(step, 22)}" height="${rowH - 4}"/>`;
        h += pickable('d' + iso(d), `${d}. ${name}: ${[c.port && T.portHead(T.ports[c.port.where]), c.ee && T.eeHead(c.ee.name)].filter(Boolean).join('; ')}`, inner, X(d), y);
      }
    });
    const k = (cls, inner) => `<li><svg viewBox="0 0 22 22" aria-hidden="true">${inner}</svg>${T.key[cls]}</li>`;
    return h + '</svg></div><ul class="cal-key">' + k('port', '<rect class="port" x="4" y="4" width="14" height="14"/>') + k('claim', '<rect class="port claim" x="4" y="4" width="14" height="14"/>') + k('ee', '<circle class="ee-day" cx="11" cy="11" r="7.5"/>') + k('inferred', '<circle class="ee-day inferred" cx="11" cy="11" r="7"/>')
      + k('same', '<rect class="same" x="4" y="1.5" width="14" height="19" rx="3"/>') + k('oblast', '<rect class="day over" x="2" y="2" width="18" height="18"/>') + '</ul><div>';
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
