// «Tõrje»: how drones are countered near Estonia. Four modes, chosen in the bar:
//   kihid    Estonia's means and the allied fighters by reach, distance against height, with the distance on a
//            logarithmic axis; a click opens what the means is, who has it, and what one shot costs where a source says
//   alla     the shoot-downs and attempts over the Baltic states and Poland on a time axis; a click opens what was used
//   eelarve  defence spending of the region as a share of GDP, by one method for all countries
//   lend     four weapons from one start 300 km away, side view: altitude against distance, the radar horizon of a
//            radar at the target, markers moving at each weapon's speed, and a table of flight and warning times
//
// Invariant: a reach, a cost or a budget is drawn only when its source gives it; positions of units are never drawn.

import { DEFENCE, SHOOTDOWNS, LAYERS, BUDGETS, PROFILES } from '../content/defence.js';
import { minVisibleAltM } from '../sim/horizon.js';
import { setHtml } from './html.js';
import { NW, isNarrow, rowsTimeline } from './narrow.js';

/**
 * The flight of one weapon in the profile drawing: its altitude in metres at a distance dKm from the target, and the
 * distance left at minute t after the start. An arc weapon follows a parabola with its apex at mid-flight; the others
 * fly level at their marker altitude. The drawing is a sketch of the published figures, not a trajectory model.
 */
export function profileAltM(w, dKm, totalKm) {
  if (w.apexKm) { const u = dKm / totalKm; return Math.max(10, w.apexKm * 1000 * 4 * u * (1 - u)); }
  return w.markM;
}
export function profileDistKm(w, tMin, totalKm) { return Math.max(0, totalKm - w.kmh * tMin / 60); }

/**
 * How many minutes before arrival a weapon first rises above the radar horizon of a radar at the target: the
 * greatest distance from the target at which the weapon is in line of sight, divided by its speed. The search steps
 * from the start towards the target in 0.5 km steps, so the result is good to a few seconds; it is at most the
 * whole flight time.
 */
export function visibleBeforeMin(w, totalKm, radarM) {
  for (let d = totalKm; d >= 0; d -= 0.5) if (profileAltM(w, d, totalKm) >= minVisibleAltM(d, radarM)) return d / w.kmh * 60;
  return 0;
}

const fmt = (v, d = 0) => v.toFixed(d).replace('.', ',');

export function createDefence(stage, bar, ui, start = 'kihid') {
  let mode = start, sel = null, unit = 'pct';
  const modes = DEFENCE.modes.filter((m) => m.id !== 'eelarve' || BUDGETS.rows.length);
  setHtml(bar, `<div class="cmp-bar" role="group" aria-label="${DEFENCE.label}">${modes.map((x) => `<button type="button" class="btn" data-mode="${x.id}" aria-pressed="${x.id === mode}">${x.label}</button>`).join('')}</div>`);
  for (const b of bar.querySelectorAll('[data-mode]')) b.addEventListener('click', () => { mode = b.dataset.mode; sel = null; draw(); ui.mode(mode); });

  const pickable = (id, label, inner, x, y) => `<g class="mdl${id === sel ? ' sel' : ''}" data-pick="${id}" tabindex="0" role="button" aria-label="${label}" transform="translate(${x} ${y})">${inner}</g>`;

  /** A side view of the airspace at true scale, the same for distance and height: the reach of each means as an area with
   *  a rounded edge, since no missile reaches its greatest distance and its greatest height at once. The layer below
   *  100 m, in which the drones that reached Estonia flew, is a line at the ground, and that is the point of the
   *  drawing. Means without a published reach are listed by name under it; fighters are not bound to a place. */
  function drawLayers() {
    const nw = isNarrow(), W = nw ? NW : 1000, x0 = nw ? 34 : 60, k = (W - x0 - (nw ? 4 : 40)) / 45, y1 = 26, y0 = y1 + 22 * k;
    const X = (km) => x0 + km * k, Y = (km) => y0 - km * k;
    const ground = LAYERS.filter((l) => l.reachKm && l.heightKm).sort((a, b) => b.reachKm - a.reachKm);
    const other = LAYERS.filter((l) => !(l.reachKm && l.heightKm));
    const perRow = nw ? 1 : 4, step = nw ? 34 : 34, top = y0 + (nw ? 100 : 62), H = top + 24 + Math.ceil(other.length / perRow) * step;
    let h = `<svg class="cmp layers${nw ? ' nw' : ''}" viewBox="0 0 ${W} ${H}" role="group" aria-label="${DEFENCE.layersLabel}">`;
    for (const km of [5, 10, 15, 20]) h += `<path class="grid" d="M${x0} ${Y(km)}H${W - (nw ? 4 : 40)}"/><text class="dim" x="${x0 - 7}" y="${Y(km) + 4}" text-anchor="end">${km}</text>`;
    // the widest first, so that the small ones lie on top; a name stands inside its area when that is wide, else beside it
    let beside = null;
    ground.forEach((l) => {
      const xr = X(l.reachKm), yt = Y(l.heightKm), rx = (xr - x0) * 0.55, ry = (y0 - yt) * 0.62, wide = l.reachKm > 20;
      const area = `<path class="dome ${l.status}" d="M${x0} ${y0}V${yt}H${xr - rx}Q${xr} ${yt} ${xr} ${yt + ry}V${y0}Z"/>`;
      const reach = `${String(l.reachKm).replace('.', ',')} km · ${l.heightKm} km`, status = DEFENCE.status[l.status];
      let lab;
      if (wide) lab = `<text class="nm" x="${x0 + (xr - x0) * 0.42}" y="${yt + 34}">${l.name}</text><text class="dim" x="${x0 + (xr - x0) * 0.42}" y="${yt + 50}">${reach}</text><text class="dim" x="${x0 + (xr - x0) * 0.42}" y="${yt + 65}">${status}</text>`;
      else {
        const lx = X(nw ? 12 : 10.5), ly = beside == null ? yt + (nw ? -16 : 4) : beside + 40;
        beside = ly;
        lab = `<path class="lead" d="M${xr - rx * 0.3} ${yt + ry * 0.35}L${lx - 6} ${ly - 4}"/><text class="nm halo" x="${lx}" y="${ly}">${l.name}</text><text class="dim halo" x="${lx}" y="${ly + 15}">${reach} · ${status}</text>`;
      }
      h += pickable(l.id, `${l.name}: ${l.reachKm} km, ${l.heightKm} km`, area + lab, 0, 0);
    });
    h += `<path class="axis" d="M${x0} ${y0}H${W - (nw ? 4 : 40)}M${x0} ${y0}V${y1}"/><path class="low" d="M${x0} ${y0 - Math.max(1.5, 0.1 * k / 2)}H${W - (nw ? 4 : 40)}" style="stroke-width:${Math.max(3, 0.1 * k)}"/>`;
    for (const km of [0, 10, 20, 30, 40]) h += `<path class="tick" d="M${X(km)} ${y0}v6"/><text class="dim" x="${X(km)}" y="${y0 + 20}" text-anchor="middle">${km}</text>`;
    h += `<text class="dim" x="${W - (nw ? 4 : 40)}" y="${y0 + 20}" text-anchor="end">${nw ? '' : DEFENCE.axisDistance}</text><text class="dim" x="${nw ? 0 : x0 - 26}" y="14">${DEFENCE.axisHeight}</text>`;
    if (nw) h += `<text class="dim" x="${W - 4}" y="${y0 + 34}" text-anchor="end">${DEFENCE.axisDistance}</text>`;
    // what the thin line is: its label stands over it, on a phone under the axis in two lines
    const band = nw ? [DEFENCE.band.split(': ')[0] + ':', DEFENCE.band.split(': ')[1]] : [DEFENCE.band];
    h += band.map((b, i) => `<text class="band-t halo" x="${nw ? 0 : X(39)}" y="${nw ? y0 + 54 + i * 14 : y0 - 12}" text-anchor="${nw ? 'start' : 'end'}">${b}</text>`).join('');
    h += `<text class="row" x="${nw ? 0 : x0}" y="${top}">${DEFENCE.noReach}</text>`;
    other.forEach((l, i) => {
      h += pickable(l.id, l.name, `<rect class="chip-r ${l.status}" x="0" y="-16" width="${nw ? NW - 2 : 218}" height="26" rx="5"/><text class="nm" x="10" y="2">${l.name}</text>`, (nw ? 1 : x0) + (i % perRow) * 226, top + 26 + Math.floor(i / perRow) * step);
    });
    return h + '</svg>';
  }

  /** One mark per shoot-down or attempt on a time axis. A filled ring is a drone shot down, an empty ring a miss.
   *  The axis is broken between October 2025 and March 2026, where nothing happened, so that the 2026 marks get
   *  the width; labels alternate above and below the axis so that close dates do not overlap. */
  function drawShootdowns() {
    if (isNarrow()) return rowsTimeline(SHOOTDOWNS.map((x) => ({ id: x.id, mark: `<circle class="shot ${x.result}" r="8"/>`, when: x.when, head: x.country, sub: x.aircraft })), { label: DEFENCE.axisLabel, pickable, cls: 'shots' });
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
    const nw = isNarrow(), rows = BUDGETS.rows, rowH = nw ? 42 : 34, x0 = nw ? 0 : 160, x1 = nw ? NW - 44 : 760, H = rows.length * rowH + (nw ? 80 : 60);
    const pct = unit === 'pct', cap = 10, L0 = 0, L1 = Math.log10(300);
    const X = pct ? (v) => x0 + (x1 - x0) * Math.min(v, cap) / cap : (v) => x0 + (x1 - x0) * (Math.log10(Math.max(v, 1)) - L0) / (L1 - L0);
    let h = `<svg class="cmp bars${nw ? ' nw' : ''}" viewBox="0 0 ${nw ? NW : 1000} ${H}" role="group" aria-label="${pct ? DEFENCE.budgetLabel : DEFENCE.budgetUsdLabel}">`;
    const ticks = pct ? [0, 2, 4, 6, 8, 10].map((v) => [v, `${v} %`]) : [1, 3, 10, 30, 100, 300].map((v) => [v, `${v} mld`]);
    for (const [v, t] of ticks) h += `<path class="tick" d="M${X(v)} 14V${rows.length * rowH + 24}"/><text class="dim" x="${X(v)}" y="${rows.length * rowH + 42}" text-anchor="${nw && X(v) === 0 ? 'start' : 'middle'}">${nw ? t.replace(' mld', '') : t}</text>`;
    if (pct && DEFENCE.goal) h += `<path class="ref" d="M${X(DEFENCE.goal.pct)} 8V${rows.length * rowH + 28}"/>${nw ? DEFENCE.goal.label.split(': ').map((g, i) => `<text class="reft" x="0" y="${rows.length * rowH + 56 + i * 15}">${g}${i ? '' : ':'}</text>`).join('') : `<text class="reft" x="${X(DEFENCE.goal.pct) + 6}" y="${rows.length * rowH + 56}">${DEFENCE.goal.label}</text>`}`;
    rows.forEach((r, i) => {
      const y = 20 + i * rowH, v = pct ? r.pct : r.usdBn, cut = pct && v > cap, xe = cut ? x1 + 40 : X(v);
      const value = pct ? `${fmt(r.pct, 1)} %  ·  ${r.usd}` : `${r.usd}  ·  ${fmt(r.pct, 1)} %`;
      const inner = nw ? `<rect class="hit" x="0" y="${y - 14}" width="${NW}" height="${rowH}"/><text class="nm halo" x="0" y="${y}">${r.country}</text><text class="val halo" x="${NW}" y="${y}" text-anchor="end">${value}</text>`
        + `<rect class="bar ${r.side}${r.est ? ' est' : ''}" x="0" y="${y + 6}" width="${Math.max(2, xe)}" height="13"/>` + (cut ? `<path class="cut" d="M${x1 + 8} ${y + 24}l7 -22M${x1 + 18} ${y + 24}l7 -22"/>` : '')
        : `<text class="nm" x="${x0 - 12}" y="${y + 15}" text-anchor="end">${r.country}</text>`
        + `<rect class="bar ${r.side}${r.est ? ' est' : ''}" x="${x0}" y="${y + 3}" width="${Math.max(2, xe - x0)}" height="18"/>`
        + (cut ? `<path class="cut" d="M${x1 + 8} ${y + 26}l8 -28M${x1 + 18} ${y + 26}l8 -28"/>` : '')
        + `<text class="val" x="${xe + 8}" y="${y + 16}">${value}</text>`;
      h += pickable(r.id, `${r.country}: ${fmt(r.pct, 1)} %, ${r.usd}`, inner, 0, 0);
    });
    return `<p class="unit-toggle" role="group" aria-label="${DEFENCE.unitLabel}">${DEFENCE.units.map((u) => `<button type="button" class="btn" data-unit="${u.id}" aria-pressed="${u.id === unit}">${u.label}</button>`).join('')}</p>` + h + '</svg>';
  }

  /**
   * Four weapons start 300 km from the target at the same moment. Distance runs from the start on the left to the
   * target on the right; altitude is logarithmic from 10 m to 100 km. The grey area under the radar horizon is where a
   * radar at the target cannot see; the markers move with the time slider at each weapon's speed.
   */
  let tMin = 0, rafId = 0;
  const P = PROFILES, T = P.text, D = P.distanceKm;
  // the frame of the drawing, set anew at each drawing for a wide stage or a phone
  let PW = 1000, px0 = 120, px1 = 940;
  const py0 = 330, py1 = 24;
  const PX = (dKm) => px0 + (px1 - px0) * (1 - dKm / D);
  const PY = (m) => py0 - (py0 - py1) * (Math.log10(Math.max(m, 10)) - 1) / (5 - 1);
  const endMin = Math.max(...P.weapons.map((w) => D / w.kmh * 60));
  function drawProfiles() {
    const nw = isNarrow();
    [PW, px0, px1] = nw ? [NW, 48, NW - 10] : [1000, 120, 940];
    let h = `<p class="prof-controls"><button type="button" class="btn" id="prof-play">${T.play}</button> <label for="prof-t">${T.time} <output id="prof-t-out">0 min</output></label><input type="range" id="prof-t" min="0" max="${Math.ceil(endMin)}" step="0.5" value="${tMin}"></p>`;
    // the key: what the grey area, the colours, the bands, the dashes and the dots mean
    const sw = {
      shadow: '<rect class="shadow" x="0" y="2" width="22" height="12"/>',
      clear: '<rect class="clear" x="0" y="2" width="22" height="12"/>',
      ru: '<line class="path ru" x1="0" x2="22" y1="8" y2="8"/>',
      ua: '<line class="path ua" x1="0" x2="22" y1="8" y2="8"/>',
      band: '<rect class="band-w ru key" x="0" y="2" width="22" height="12"/>',
      assumed: '<line class="path ua assumed" x1="0" x2="22" y1="8" y2="8"/>',
      dot: '<circle class="mk ru" cx="11" cy="8" r="5"/>'
    };
    h += `<ul class="prof-key">${T.key.map(([k, t]) => `<li><svg class="prof-sw" viewBox="0 0 22 16" width="22" height="16" aria-hidden="true">${sw[k]}</svg>${t}</li>`).join('')}</ul>`;
    h += `<svg class="cmp profiles${nw ? ' nw' : ''}" viewBox="0 0 ${PW} ${py0 + 52}" role="group" aria-label="${T.label}">`;
    // the area under the radar horizon
    const pts = [];
    for (let d = 0; d <= D; d += 2) pts.push(`${PX(d).toFixed(1)},${PY(minVisibleAltM(d, P.radarM)).toFixed(1)}`);
    h += `<path class="shadow" d="M${PX(0)} ${py0}L${pts.join('L')}L${PX(D)} ${py0}Z"/><text class="shadow-t" x="${PX(D) + 8}" y="${py0 - 8}">${T.shadow}</text>`;
    // above the horizon line the radar sees; the label sits right of mid-distance, above the curve
    h += `<text class="shadow-t" x="${PX(D * 0.3)}" y="${PY(minVisibleAltM(D * 0.3, P.radarM)) - 10}" text-anchor="middle">${T.sees} ↑</text>`;
    // the weapons: a band where the sources give a range, the path the marker follows, and the marker
    P.weapons.forEach((w) => {
      if (w.apexKm) {
        const arc = []; for (let d = D; d >= 0; d -= 3) arc.push(`${PX(d).toFixed(1)},${PY(profileAltM(w, d, D)).toFixed(1)}`);
        h += `<polyline class="path ${w.side}" points="${arc.join(' ')}"/>`;
      } else {
        if (w.highM > w.lowM) h += `<rect class="band-w ${w.side}" x="${PX(D)}" y="${PY(w.highM)}" width="${PX(0) - PX(D)}" height="${PY(w.lowM) - PY(w.highM)}"/>`;
        h += `<line class="path ${w.side}${w.assumed ? ' assumed' : ''}" x1="${PX(D)}" x2="${PX(0)}" y1="${PY(w.markM)}" y2="${PY(w.markM)}"/>`;
      }
      // a label above its line, except the lowest flight, whose label goes below so that it does not touch the next line up
      const lowest = !w.apexKm && w.markM === Math.min(...P.weapons.filter((x) => !x.apexKm).map((x) => x.markM));
      const y = w.apexKm ? PY(profileAltM(w, D / 2, D)) - 8 : PY(w.markM) + (lowest ? 17 : -6);
      h += `<text class="w-name ${w.side}" x="${w.apexKm ? PX(D / 2) : PX(D) + (nw ? 10 : 22)}" y="${y}" text-anchor="${w.apexKm ? 'middle' : 'start'}">${w.name}${w.assumed ? ' (' + T.assumed + ')' : ''}</text>`;
      h += `<circle class="mk ${w.side}" id="pm-${w.id}" r="6" cx="${PX(D)}" cy="${PY(profileAltM(w, D, D))}"/>`;
    });
    // axes: distance to the target, altitude; the radar and the target at the right end
    h += `<path class="axis" d="M${px0} ${py0}H${px1}M${px0} ${py0}V${py1}"/>`;
    for (const d of nw ? [300, 200, 100, 0] : [300, 250, 200, 150, 100, 50, 0]) h += `<path class="tick" d="M${PX(d)} ${py0}v6"/><text class="dim" x="${PX(d)}" y="${py0 + 22}" text-anchor="middle">${d}</text>`;
    for (const [m, t] of [[10, '10 m'], [100, '100 m'], [1000, '1 km'], [10000, '10 km'], [100000, '100 km']]) h += `<path class="tick" d="M${px0} ${PY(m)}h-6"/><text class="dim" x="${px0 - 10}" y="${PY(m) + 4}" text-anchor="end">${t}</text>`;
    h += `<text class="dim" x="${(px0 + px1) / 2}" y="${py0 + 44}" text-anchor="middle">${T.axisDistance}</text><text class="dim" x="${px0}" y="${py1 - 8}">${T.axisHeight}</text>`;
    h += `<path class="radar" d="M${px1} ${py0}l-6 -16h12z"/><text class="dim" x="${px1 - 10}" y="${py0 - 22}" text-anchor="end">${T.radar} · ${T.target}</text>`;
    h += '</svg>';
    // the table: flight time over 300 km and how long before arrival each weapon is above the radar horizon
    const fmtMin = (m) => (m < 10 ? fmt(m, 1) : fmt(m, 0)) + ' min';
    h += `<div class="fig-scroll"><table class="prof-table"><thead><tr>${T.head.map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>`;
    for (const w of P.weapons) h += `<tr><th scope="row" class="${w.side}">${w.name}</th><td>${fmtMin(D / w.kmh * 60)}</td><td>${fmtMin(visibleBeforeMin(w, D, P.radarM))}</td><td>${w.alt}</td><td>${w.speed}</td></tr>`;
    return h + '</tbody></table></div>';
  }
  function placeMarkers() {
    for (const w of P.weapons) {
      const el = stage.querySelector(`#pm-${w.id}`);
      if (!el) continue;
      const d = profileDistKm(w, tMin, D);
      el.setAttribute('cx', PX(d).toFixed(1)); el.setAttribute('cy', PY(profileAltM(w, d, D)).toFixed(1));
      el.classList.toggle('arrived', d === 0);
    }
    const out = stage.querySelector('#prof-t-out'), inp = stage.querySelector('#prof-t');
    if (out) out.textContent = fmt(tMin, 0) + ' min';
    if (inp && document.activeElement !== inp) inp.value = String(tMin);
  }
  function stopPlay() { if (rafId) cancelAnimationFrame(rafId); rafId = 0; const b = stage.querySelector('#prof-play'); if (b) b.textContent = T.play; }
  function bindProfiles() {
    const inp = stage.querySelector('#prof-t'), play = stage.querySelector('#prof-play');
    inp.addEventListener('input', () => { stopPlay(); tMin = Number(inp.value); placeMarkers(); });
    // playback: four minutes of flight per second, so that the ballistic missile is visible and the drones arrive in about half a minute
    play.addEventListener('click', () => {
      if (rafId) { stopPlay(); return; }
      if (tMin >= endMin) tMin = 0;
      play.textContent = T.pause;
      let last = performance.now();
      const step = (now) => {
        tMin = Math.min(endMin, tMin + (now - last) / 1000 * 4); last = now;
        placeMarkers();
        rafId = tMin < endMin ? requestAnimationFrame(step) : 0;
        if (!rafId) stopPlay();
      };
      rafId = requestAnimationFrame(step);
    });
    placeMarkers();
  }

  function draw() {
    stopPlay();
    for (const b of bar.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', b.dataset.mode === mode ? 'true' : 'false');
    const body = mode === 'kihid' ? drawLayers() : mode === 'alla' ? drawShootdowns() : mode === 'lend' ? drawProfiles() : drawBudgets();
    setHtml(stage, `<div class="topic-scroll cmp-stage"><p class="stage-hint">${DEFENCE.hint[mode]}</p><div class="fig-scroll">${body}</div><p class="note">${DEFENCE.note[mode]}</p></div>`);
    for (const b of stage.querySelectorAll('[data-unit]')) b.addEventListener('click', () => { unit = b.dataset.unit; draw(); });
    if (mode === 'lend') bindProfiles();
    for (const g of stage.querySelectorAll('[data-pick]')) {
      const go = () => ui.pick(g.dataset.pick === sel ? null : g.dataset.pick);
      g.addEventListener('click', go);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    }
  }

  draw();
  return {
    redraw: draw,
    stop() { stopPlay(); },
    start() {},
    select(id) { sel = id; for (const g of stage.querySelectorAll('[data-pick]')) g.classList.toggle('sel', g.dataset.pick === id); },
    get mode() { return mode; }
  };
}
