// Drawings for the air war on the map «Ukraina ja Venemaa»: the strip of 61 days of one region, and the chart of days
// against distance from the other side's held land, one row for each side. Both return SVG text.

import { AIRWAR, AIRWAR_TEXT, CLASS_DAYS, HITS } from '../content/airwar.js';
import { FRONT_TEXT } from '../content/front.js';

/** The panel's part about the air war: the headline, the key, the chart with its caption, the paragraph on missiles,
 *  the method, and what the strikes hit. */
export function airwarPanel() {
  const t = AIRWAR_TEXT.panel;
  return t.head + t.legend + `<h3>${FRONT_TEXT.head}</h3>${FRONT_TEXT.panel}<h3>${t.chartTitle}</h3>` + chartSvg({ ...t.chart, names: AIRWAR_TEXT.names }, t.marked) + t.chartCaption
    + (t.missiles || '') + t.method
    + (HITS ? hitsHtml(HITS) : '');
}

/**
 * Two bars of one figure for the two sides, scaled to the larger. side: 'ru' (by Russia's forces, amber), 'ua' (by
 * Ukraine's forces, violet) or 'x' (no party named, ink); unverified: hatched.
 */
function bars(list) {
  const max = Math.max(...list.map((b) => b.value));
  return '<div class="hit-bars">' + list.map((b) => `<div class="hit-bar"><span class="hit-label">${b.label}</span>`
    + `<span class="hit-track"><span class="hit-fill ${b.side}${b.unverified ? ' unverified' : ''}" style="width:${(100 * b.value / max).toFixed(1)}%"></span></span>`
    + `<span class="hit-value">${b.shown || b.value.toLocaleString('et-EE')}</span></div>`).join('') + '</div>';
}

/** What the strikes hit: blocks of text, two pairs of bars and the table of attacks on health care. */
function hitsHtml(H) {
  let h = `<h3>${H.heading}</h3>`;
  for (const b of H.blocks) {
    h += (b.title ? `<h4 class="hit-title">${b.title}</h4>` : '') + (b.text || '') + (b.bars ? bars(b.bars) : '');
    if (b.table) {
      h += `<table class="hit-table"><caption>${b.table.caption}</caption><thead><tr>${b.table.head.map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>`
        + b.table.rows.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((x) => `<td>${typeof x === 'number' ? x.toLocaleString('et-EE') : x}</td>`).join('')}</tr>`).join('')
        + '</tbody></table>' + (b.table.note ? `<p class="note">${b.table.note}</p>` : '');
    }
    h += b.after || '';
  }
  return h;
}

const MONTHS = [['okt', 0], ['nov', 31]];

/** 61 cells, one per day from 1 October: filled on a day on which the region is named. */
export function stripSvg(strip, side) {
  const cell = 5, W = strip.length * cell, H = 30, c = side === 'ua' ? 'var(--amber)' : 'var(--violet)';
  let h = `<svg class="aw-strip" viewBox="0 0 ${W} ${H}" role="img" aria-label="nimetatud 61 päeva jooksul ${[...strip].filter((x) => x === '1').length} päeval">`;
  [...strip].forEach((x, i) => {
    h += `<rect x="${i * cell + 0.5}" y="2" width="${cell - 1}" height="12" fill="${x === '1' ? c : 'none'}" stroke="${x === '1' ? 'none' : 'var(--line)'}" stroke-width="0.8"/>`;
  });
  for (const [m, d] of MONTHS) h += `<line x1="${d * cell}" y1="0" x2="${d * cell}" y2="17" stroke="var(--muted)" stroke-width="0.8"/><text x="${d * cell + 1}" y="27">${m}</text>`;
  return h + '</svg>';
}

/**
 * Days against distance: one row for each side, sharing the axis of distance, each row with the four classes as bands.
 * Each dot is a region. The rows are kept apart because the two counts come from different kinds of report.
 * labels: { ua, ru } row titles, x the axis title; mark: the regions named next to their dots.
 */
export function chartSvg(labels, mark = []) {
  const W = 360, rowH = 112, top = 34, left = 34, right = 10, gap = 50, maxKm = Math.max(...AIRWAR.map((r) => r.km)) * 1.04;
  const X = (km) => left + (W - left - right) * km / maxKm;
  let h = `<svg class="aw-chart" viewBox="0 0 ${W} ${top + 2 * rowH + gap + 34}" role="img" aria-label="${labels.aria}">`;
  ['ua', 'ru'].forEach((side, k) => {
    const y0 = top + k * (rowH + gap), Y = (d) => y0 + rowH - (rowH - 6) * d / 61, c = side === 'ua' ? 'var(--amber)' : 'var(--violet)';
    // the row's title on two lines: what is over whom, then whose reports
    h += `<text class="aw-row" x="0" y="${y0 - 19}" fill="${c}">${labels[side][0]}</text><text class="aw-src" x="0" y="${y0 - 6}">${labels[side][1]}</text>`;
    CLASS_DAYS.forEach(([a, b], i) => { if (i % 2) h += `<rect x="${left}" y="${Y(b + 0.5)}" width="${W - left - right}" height="${Y(a - 0.5) - Y(b + 0.5)}" fill="var(--line)" opacity="0.35"/>`; });
    for (const d of [1, 19, 41, 54, 61]) h += `<text class="aw-tick" x="${left - 4}" y="${Y(d) + 3}" text-anchor="end">${d}</text>`;
    h += `<line x1="${left}" y1="${Y(0)}" x2="${W - right}" y2="${Y(0)}" stroke="var(--muted)" stroke-width="0.8"/>`;
    for (const r of AIRWAR.filter((x) => x.side === side)) {
      h += `<circle cx="${X(r.km).toFixed(1)}" cy="${Y(r.days).toFixed(1)}" r="3.2" fill="${r.days ? c : 'none'}" stroke="${r.days ? 'var(--paper)' : c}" stroke-width="0.8" data-iso="${r.iso}"><title>${labels.names[r.iso] || r.name}: ${r.days}</title></circle>`;
      if (mark.includes(r.iso)) h += `<text class="aw-lbl" x="${(X(r.km) + 5).toFixed(1)}" y="${(Y(r.days) - 4).toFixed(1)}">${labels.names[r.iso] || r.name}</text>`;
    }
  });
  const yAxis = top + 2 * rowH + gap + 8;
  for (let km = 0; km <= maxKm; km += 500) h += `<line x1="${X(km)}" y1="${yAxis - 4}" x2="${X(km)}" y2="${yAxis}" stroke="var(--muted)" stroke-width="0.8"/><text class="aw-tick" x="${X(km)}" y="${yAxis + 11}" text-anchor="middle">${km}</text>`;
  h += `<text class="aw-tick" x="${W - right}" y="${yAxis + 24}" text-anchor="end">${labels.x}</text>`;
  return h + '</svg>';
}
