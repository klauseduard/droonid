// The two 2D figures of «Piiriala», as SVG strings from the shared geometry (src/sim/borderzone.js):
//   radarFigure  a cross-section from the radar in the drone's direction: the ground falling away with the curvature
//                of the Earth, the forest, the antenna, the drone, the line of sight, and the zone the radar cannot see
//   gunFigure    the gun's surroundings seen from above (directions, villages, where a missed shell would fall) and
//                the shell's path seen from the side
// They need no WebGL, so the view works where the 3D overview cannot be drawn. Colours come from the page's tokens.

import { dropM } from '../sim/horizon.js';
import { BZ } from '../content/borderzone.js';
import {
  RADAR, GUN, FALL_KM, RUSSIA_DIR, FOREST_M, VILLAGES, along, radarSees, blindZone, forestAlong, borderAlong, firstBlock,
  borderX, gunRule, villageSectors, FORESTS
} from '../sim/borderzone.js';

const f1 = (v) => (Math.round(v * 10) / 10).toString();
const XMAX = 45;   // km from the radar: the far edge of the invented ground in every direction the drone flies

/** The cross-section from the radar towards the drone at st.u. */
export function radarFigure(st) {
  // a phone gets a narrower drawing, so that its text stays readable when the figure is scaled to the screen
  const W = st.narrow ? 560 : 1000, H = st.narrow ? 380 : st.figRatio ? Math.round(Math.min(306, Math.max(165, 1000 * st.figRatio))) : 240, L = st.narrow ? 58 : 70, R = 20, T = 26, B = 46, PW = W - L - R, PH = H - T - B;
  const d = along(st.u), p = d.p, s = radarSees(p, st.altM, st.antennaM), dKm = s.radarKm;
  const ymin = -dropM(XMAX) - 15, ymax = Math.ceil(Math.max(160, st.altM * 1.25, st.antennaM + 80) / 50) * 50;
  const X = (x) => L + x / XMAX * PW, Y = (m) => T + (ymax - m) / (ymax - ymin) * PH;
  const ground = (x) => -dropM(x);
  const curve = (a, b, step = 0.5) => { const out = []; for (let x = a; x < b; x += step) out.push([x, ground(x)]); out.push([b, ground(b)]); return out; };
  const poly = (pts) => pts.map(([x, m]) => `${f1(X(x))},${f1(Y(m))}`).join(' ');
  let h = `<defs><pattern id="bz-blind" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" class="bz-blind-bg"/><line x1="0" y1="0" x2="0" y2="7" class="bz-blind-line"/></pattern></defs>`;

  // grid and axes
  for (let m = Math.ceil(ymin / 50) * 50; m <= ymax; m += 50) h += `<line class="bz-grid${m === 0 ? ' zero' : ''}" x1="${L}" y1="${f1(Y(m))}" x2="${W - R}" y2="${f1(Y(m))}"/><text class="bz-tick" x="${L - 8}" y="${f1(Y(m) + 4)}" text-anchor="end">${m}</text>`;
  for (let x = 0; x <= XMAX; x += 5) h += `<line class="bz-tickline" x1="${f1(X(x))}" y1="${H - B}" x2="${f1(X(x))}" y2="${H - B + 5}"/>` + (x % 10 === 0 ? `<text class="bz-tick" x="${f1(X(x))}" y="${H - B + 18}" text-anchor="middle">${x}</text>` : '');
  h += `<text class="bz-axis" x="${W - R}" y="${H - 6}" text-anchor="end">${BZ.fig.x}</text><text class="bz-axis" x="${L}" y="12">${BZ.fig.y}</text>`;

  // the ground: Estonia to the border, Russia beyond it
  const bx = borderAlong(p, XMAX), bottom = ymin;
  const land = (a, b, cls) => `<polygon class="${cls}" points="${poly([[a, bottom], ...curve(a, b), [b, bottom]])}"/>`;
  h += bx === null ? land(0, XMAX, 'bz-ee') : land(0, bx, 'bz-ee') + land(bx, XMAX, 'bz-ru');
  h += `<polyline class="bz-ground" points="${poly(curve(0, XMAX))}"/>`;
  if (bx !== null) h += `<line class="bz-border" x1="${f1(X(bx))}" y1="${f1(Y(ground(bx)))}" x2="${f1(X(bx))}" y2="${f1(Y(ground(bx) + 60))}"/><text class="bz-lbl" x="${f1(X(bx) + 5)}" y="${f1(Y(ground(bx) + 50))}">${BZ.fig.border}</text>`;

  // the zone the radar cannot see: from the ground up to the lowest altitude it sees
  const xs = []; for (let x = 0.25; x <= XMAX + 1e-9; x += 0.25) xs.push(x);
  const need = blindZone(p, st.antennaM, xs);
  let run = [], best = null;
  const flush = () => {
    if (run.length > 1) {
      h += `<polygon class="bz-blind" points="${poly([...run.map(([x, n]) => [x, ground(x) + n]), ...run.slice().reverse().map(([x]) => [x, ground(x)])])}"/>`;
      const area = run.reduce((a, [, n]) => a + n, 0);
      if (!best || area > best.area) best = { area, run: run.slice() };
    }
    run = [];
  };
  xs.forEach((x, i) => { if (need[i] > 0.5) run.push([x, need[i]]); else flush(); });
  flush();
  if (best) {
    // the label where the zone is tallest, inside it when there is room
    const [bxl, bn] = best.run.reduce((a, b) => (b[1] > a[1] ? b : a));
    // the label stays inside the plot: anchored at its end near the right edge, and above the zone when it is thin
    const right = X(bxl) > W - R - 80, ly = bn > 30 ? ground(bxl) + bn / 2 : ground(bxl) + bn + 12;
    h += `<text class="bz-lbl bz-blind-lbl" x="${f1(Math.min(X(bxl), W - R - 4))}" y="${f1(Y(Math.min(ly, ymax - 10)))}" text-anchor="${right ? 'end' : 'middle'}">${BZ.fig.blind}</text>`;
  }

  // the forest where the line crosses it
  for (const [a, b] of forestAlong(p, XMAX)) {
    h += `<polygon class="bz-forest" points="${poly([...curve(a, b, 0.1).map(([x, m]) => [x, m + FOREST_M]), ...curve(a, b, 0.1).reverse()])}"/>`;
    h += `<text class="bz-lbl forest" x="${f1(X((a + b) / 2))}" y="${f1(Y(ground(a) + FOREST_M) - 6)}" text-anchor="middle">${BZ.fig.forest}</text>`;
  }

  // the antenna and the drone
  const top = [0, st.antennaM], dz = ground(dKm) + st.altM;
  h += `<line class="bz-mast" x1="${f1(X(0))}" y1="${f1(Y(0))}" x2="${f1(X(0))}" y2="${f1(Y(st.antennaM))}"/><circle class="bz-dish" cx="${f1(X(0))}" cy="${f1(Y(st.antennaM))}" r="5"/>`;
  // on a phone the label goes below the ground line, where a forest near the radar cannot cover it
  h += st.narrow ? `<text class="bz-lbl ee" x="${f1(X(0) + 6)}" y="${f1(Y(0) + 22)}">${BZ.fig.antenna(st.antennaM)}</text>`
    : `<text class="bz-lbl ee" x="${f1(X(0) + 9)}" y="${f1(Y(st.antennaM) - 7)}">${BZ.fig.antenna(st.antennaM)}</text>`;
  const block = firstBlock(p, st.altM, st.antennaM);
  if (!block) h += `<line class="bz-sight" x1="${f1(X(0))}" y1="${f1(Y(top[1]))}" x2="${f1(X(dKm))}" y2="${f1(Y(dz))}"/>`;
  else {
    h += `<line class="bz-sight" x1="${f1(X(0))}" y1="${f1(Y(top[1]))}" x2="${f1(X(block.xKm))}" y2="${f1(Y(block.zM))}"/>`
      + `<line class="bz-sight-off" x1="${f1(X(block.xKm))}" y1="${f1(Y(block.zM))}" x2="${f1(X(dKm))}" y2="${f1(Y(dz))}"/>`
      + `<path class="bz-stop" d="M${f1(X(block.xKm) - 6)} ${f1(Y(block.zM) - 6)}l12 12m0 -12l-12 12"/>`;
  }
  h += `<line class="bz-stem" x1="${f1(X(dKm))}" y1="${f1(Y(ground(dKm)))}" x2="${f1(X(dKm))}" y2="${f1(Y(dz))}"/>`
    + `<circle class="bz-drone${s.seen ? '' : ' hidden'}" cx="${f1(X(dKm))}" cy="${f1(Y(dz))}" r="7"/>`
    + `<text class="bz-lbl ua" x="${f1(X(dKm) + 11)}" y="${f1(Y(dz) - 9)}">${BZ.fig.drone(st.altM)}</text>`;
  return `<svg class="bz-svg bz-radar${st.narrow ? ' narrow' : ''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${BZ.fig.radarAria}">${h}</svg>`;
}

/** The gun's surroundings from above, and the shell's path from the side. st.aim in degrees anticlockwise from east. */
export function gunFigure(st) {
  const g = gunRule(st.aim), forbidden = g.reasons.length > 0, rad = st.aim * Math.PI / 180;
  const target = [GUN.x + st.targetKm * Math.cos(rad), GUN.y + st.targetKm * Math.sin(rad)];
  // ---- the plan: the gun in the middle, 18 px per km
  const S = 18, C = 175, VB = 350, view = (C - 6) / S;
  const PX = (x) => C + (x - GUN.x) * S, PY = (y) => C - (y - GUN.y) * S;
  let h = `<defs><clipPath id="bz-clip"><rect x="0" y="0" width="${VB}" height="${VB}" rx="6"/></clipPath>`
    + `<pattern id="bz-no" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" class="bz-no-line"/></pattern></defs><g clip-path="url(#bz-clip)">`;
  // land: Estonia west of the border, Russia east of it
  const ys = []; for (let y = GUN.y - view - 1; y <= GUN.y + view + 1; y += 0.25) ys.push(y);
  const left = GUN.x - view - 1, right = GUN.x + view + 1;
  h += `<polygon class="bz-ee" points="${[[left, ys[0]], ...ys.map((y) => [borderX(y), y]), [left, ys[ys.length - 1]]].map(([x, y]) => `${f1(PX(x))},${f1(PY(y))}`).join(' ')}"/>`;
  h += `<polygon class="bz-ru" points="${[[right, ys[0]], ...ys.map((y) => [borderX(y), y]), [right, ys[ys.length - 1]]].map(([x, y]) => `${f1(PX(x))},${f1(PY(y))}`).join(' ')}"/>`;
  h += `<polyline class="bz-border" points="${ys.map((y) => `${f1(PX(borderX(y)))},${f1(PY(y))}`).join(' ')}"/>`;
  for (const f of FORESTS) h += `<rect class="bz-forest" x="${f1(PX(f.x0))}" y="${f1(PY(f.y1))}" width="${f1((f.x1 - f.x0) * S)}" height="${f1((f.y1 - f.y0) * S)}"/>`;
  // forbidden directions: hatched wedges out to the range
  const wedge = (a0, a1) => {
    const pts = [[GUN.x, GUN.y]];
    for (let a = a0; a <= a1 + 0.01; a += 2) pts.push([GUN.x + GUN.rangeKm * Math.cos(a * Math.PI / 180), GUN.y + GUN.rangeKm * Math.sin(a * Math.PI / 180)]);
    return `<polygon class="bz-no" points="${pts.map(([x, y]) => `${f1(PX(x))},${f1(PY(y))}`).join(' ')}"/>`;
  };
  h += wedge(RUSSIA_DIR.a0, RUSSIA_DIR.a1);
  for (const [a0, a1] of villageSectors()) h += wedge(a0, a1);
  h += `<text class="bz-lbl bz-no-lbl" x="${f1(PX(GUN.x + 4.6))}" y="${f1(PY(GUN.y - 0.4))}" text-anchor="middle">${BZ.fig.russiaDir}</text>`;
  h += `<circle class="bz-range" cx="${C}" cy="${C}" r="${f1(GUN.rangeKm * S)}"/>`
    + `<text class="bz-tick" x="${C}" y="${f1(C + GUN.rangeKm * S + 13)}" text-anchor="middle">${BZ.fig.range(String(GUN.rangeKm).replace('.', ','))}</text>`;
  // villages: house pictograms, each village labelled
  for (const v of VILLAGES) {
    for (const [x, y] of v.houses) h += `<path class="bz-house" d="M${f1(PX(x) - 3.5)} ${f1(PY(y) + 3)}v-4l3.5 -3l3.5 3v4z"/>`;
    const cx = v.houses.reduce((a, q) => a + q[0], 0) / v.houses.length, cy = Math.max(...v.houses.map((q) => q[1]));
    h += `<text class="bz-lbl" x="${f1(PX(cx))}" y="${f1(PY(cy) - 8)}" text-anchor="middle">${BZ.fig.village}</text>`;
  }
  // the line of fire, the drone, and where a missed shell would come down
  const f = g.fall;
  h += `<line class="bz-fire${forbidden ? ' no' : ''}" x1="${C}" y1="${C}" x2="${f1(PX(f[0]))}" y2="${f1(PY(f[1]))}"/>`
    + `<circle class="bz-fall${forbidden ? ' no' : ''}" cx="${f1(PX(f[0]))}" cy="${f1(PY(f[1]))}" r="${f1(FALL_KM * S)}"/>`;
  // the label above the fall area, kept inside the plan: anchored towards the middle of the plan
  const east = PX(f[0]) < C, ly = PY(f[1]) < 40 ? PY(f[1]) + FALL_KM * S + 14 : PY(f[1]) - FALL_KM * S - 5;
  h += `<text class="bz-lbl" x="${f1(Math.min(Math.max(PX(f[0]), 6), VB - 6))}" y="${f1(ly)}" text-anchor="${east ? 'start' : 'end'}">${BZ.fig.fall}</text>`;
  if (st.debris) {
    // the wreckage of a hit drone comes down near the drone, on its course: a dashed ellipse ahead of it (schematic)
    const ex = target[0] + Math.cos(rad) * 0.8, ey = target[1] + Math.sin(rad) * 0.8;
    h += `<ellipse class="bz-debris" cx="${f1(PX(ex))}" cy="${f1(PY(ey))}" rx="${f1(1.2 * S)}" ry="${f1(0.6 * S)}" transform="rotate(${f1(-st.aim)} ${f1(PX(ex))} ${f1(PY(ey))})"/>`
      + `<text class="bz-lbl" x="${f1(PX(ex))}" y="${f1(PY(ey) + 0.6 * S + 12)}" text-anchor="middle">${BZ.fig.debris}</text>`;
  }
  h += `<path class="bz-plane" d="M${f1(PX(target[0]) + 7)} ${f1(PY(target[1]))}l-12 -5v10z" transform="rotate(${f1(-st.aim)} ${f1(PX(target[0]))} ${f1(PY(target[1]))})"/>`;
  // the gun: a mount and a barrel along the line of fire
  h += `<circle class="bz-gun" cx="${C}" cy="${C}" r="6"/><line class="bz-barrel" x1="${C}" y1="${C}" x2="${f1(C + 13 * Math.cos(rad))}" y2="${f1(C - 13 * Math.sin(rad))}"/>`
    + `<text class="bz-lbl ee" x="${C - 9}" y="${C + 18}" text-anchor="end">${BZ.fig.gun}</text></g>`;
  const plan = `<svg class="bz-svg bz-plan${st.narrow ? ' narrow' : ''}" viewBox="0 0 ${VB} ${VB}" role="img" aria-label="${BZ.fig.planAria}">${h}</svg>`;

  // ---- the side view: from the gun up through the drone and down where the range ends (schematic parabola)
  const W = st.narrow ? 430 : 640, H = st.narrow ? 290 : 220, L = 52, R = 22, T = 26, B = 42, PW = W - L - R, PH = H - T - B;
  const Rk = GUN.rangeKm, t = Math.min(Math.max(st.targetKm, 0.5), Rk - 0.5), k = st.altM / (t * (Rk - t));
  const peak = k * Rk * Rk / 4, ymax = Math.ceil(Math.max(120, peak * 1.15) / 50) * 50;
  const X = (x) => L + x / (Rk + 0.4) * PW, Y = (m) => T + (ymax - m) / ymax * PH;
  const pts = []; for (let i = 0; i <= 48; i++) { const x = Rk * i / 48; pts.push([X(x), Y(k * x * (Rk - x))]); }
  const d = 'M' + pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L');
  let a = '';
  for (let m = 0; m <= ymax; m += 50) a += `<line class="bz-grid${m === 0 ? ' zero' : ''}" x1="${L}" y1="${f1(Y(m))}" x2="${W - R}" y2="${f1(Y(m))}"/><text class="bz-tick" x="${L - 8}" y="${f1(Y(m) + 4)}" text-anchor="end">${m}</text>`;
  for (let x = 0; x <= Rk; x += 1) a += `<text class="bz-tick" x="${f1(X(x))}" y="${H - B + 18}" text-anchor="middle">${x}</text>`;
  a += `<text class="bz-axis" x="${W - R}" y="${H - 6}" text-anchor="end">${BZ.fig.arcX}</text><text class="bz-axis" x="${L}" y="12">${BZ.fig.y}</text>`;
  a += `<path class="bz-arc${forbidden ? ' no' : ''}" d="${d}"/>`
    + `<path class="bz-plane" d="M${f1(X(t) + 8)} ${f1(Y(st.altM))}l-13 -5v10z"/><text class="bz-lbl ua" x="${f1(X(t))}" y="${f1(Y(st.altM) - 12)}" text-anchor="middle">${BZ.fig.drone(st.altM)}</text>`
    + `<circle class="bz-gun" cx="${f1(X(0))}" cy="${f1(Y(0))}" r="6"/><text class="bz-lbl ee" x="${f1(X(0) + 10)}" y="${f1(Y(0) - 8)}">${BZ.fig.gun}</text>`
    + `<circle class="bz-fall-pt${forbidden ? ' no' : ''}" cx="${f1(X(Rk))}" cy="${f1(Y(0))}" r="6"/><text class="bz-lbl" x="${f1(X(Rk))}" y="${f1(Y(0) - 12)}" text-anchor="end">${BZ.fig.fall}</text>`;
  // a shell that flies the whole arc and lands: it says that everything fired comes down (no motion when reduced)
  a += st.reduced
    ? `<circle class="bz-shell" cx="${f1(X(Rk))}" cy="${f1(Y(0))}" r="4"/>`
    : `<circle class="bz-shell" r="4"><animateMotion dur="2.4s" fill="freeze" path="${d}"/></circle>`;
  const arc = `<svg class="bz-svg bz-arcfig${st.narrow ? ' narrow' : ''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${BZ.fig.arcAria}">${a}</svg>`;
  return { plan, arc };
}
