// Map symbols, drawn on a canvas in the colours of the current theme. Every symbol points north (up).
// The map rotates drone, track and fighter symbols to their heading.

const S = 32;   // logical size in CSS pixels
const R = 2;    // pixel ratio of the bitmap

function canvas(draw) {
  const c = document.createElement('canvas');
  c.width = c.height = S * R;
  const g = c.getContext('2d');
  g.scale(R, R);
  g.translate(S / 2, S / 2);
  g.lineJoin = 'round'; g.lineCap = 'round';
  draw(g);
  return c;
}

function dronePath(g) {            // straight wing, slim fuselage, V tail: a long-range piston drone seen from above
  g.beginPath();
  g.moveTo(0, -11); g.lineTo(1.8, -7); g.lineTo(1.8, -2.5); g.lineTo(11, -0.5); g.lineTo(11, 2); g.lineTo(1.8, 2.2);
  g.lineTo(1.4, 8); g.lineTo(5, 10.5); g.lineTo(5, 12); g.lineTo(0, 11); g.lineTo(-5, 12); g.lineTo(-5, 10.5); g.lineTo(-1.4, 8);
  g.lineTo(-1.8, 2.2); g.lineTo(-11, 2); g.lineTo(-11, -0.5); g.lineTo(-1.8, -2.5); g.lineTo(-1.8, -7);
  g.closePath();
}
function jetPath(g) {              // delta wing
  g.beginPath();
  g.moveTo(0, -12); g.lineTo(2, -5); g.lineTo(10, 8); g.lineTo(10, 10); g.lineTo(2, 9); g.lineTo(0, 12); g.lineTo(-2, 9);
  g.lineTo(-10, 10); g.lineTo(-10, 8); g.lineTo(-2, -5);
  g.closePath();
}
function fighterPath(g) {          // swept wing with tailplane
  g.beginPath();
  g.moveTo(0, -13); g.lineTo(1.8, -8); g.lineTo(2.2, -2); g.lineTo(11, 5); g.lineTo(11, 7.5); g.lineTo(2.4, 5.5); g.lineTo(2, 9);
  g.lineTo(6, 12); g.lineTo(6, 13.5); g.lineTo(0, 12.5); g.lineTo(-6, 13.5); g.lineTo(-6, 12); g.lineTo(-2, 9); g.lineTo(-2.4, 5.5);
  g.lineTo(-11, 7.5); g.lineTo(-11, 5); g.lineTo(-2.2, -2); g.lineTo(-1.8, -8);
  g.closePath();
}

function shape(path, fill, stroke, halo, dash) {
  return canvas((g) => {
    if (halo) { path(g); g.strokeStyle = halo; g.lineWidth = 4.5; g.stroke(); }
    path(g);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { if (dash) g.setLineDash(dash); g.strokeStyle = stroke; g.lineWidth = 1.5; g.stroke(); }
  });
}

function disc(r, fill, stroke, width, dash, halo) {
  return canvas((g) => {
    if (halo) { g.beginPath(); g.arc(0, 0, r + width / 2 + 1.2, 0, 7); g.fillStyle = halo; g.fill(); }
    g.beginPath(); g.arc(0, 0, r, 0, 7);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { if (dash) g.setLineDash(dash); g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
  });
}

/** An incident in Estonia: a disc fell, a ring flew through; approx: the place is known only roughly, so the outline is
 *  dashed. Whether an alert was given stands in the incident's text, not in the mark. */
function incident(kind, c, selected, approx = false) {
  // a selection keeps the mark's colour, which says whose drone it was, and adds an ink ring
  const main = c.violet;
  return canvas((g) => {
    const ring = (r, col, w, dash) => { g.beginPath(); g.setLineDash(dash || []); g.arc(0, 0, r, 0, 7); g.strokeStyle = col; g.lineWidth = w; g.stroke(); g.setLineDash([]); };
    const dot = (r, col) => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = col; g.fill(); };
    dot(selected ? 13 : 11.5, c.plate);
    if (kind === 'crash') { dot(approx ? 4 : 6.5, main); if (approx) ring(7.4, main, 1.8, [3.4, 2.8]); }
    else if (kind === 'pass') { dot(6, c.plate); ring(6, main, approx ? 2.2 : 2.4, approx ? [3.4, 2.8] : null); }
    else if (kind === 'shot') { dot(5.5, main); ring(10, c.teal, 2.4); }
    else if (kind === 'query') { dot(5.5, main); ring(10, c.muted, 1.8, [4.5, 3.5]); }
    if (selected) ring(kind === 'shot' || kind === 'query' ? 12.5 : 10, c.ink, 2.2);
  });
}

/**
 * An incident in another country. The shape says whose drone it was: a disc for a Ukrainian drone, a square for a
 * Russian one, a dashed ring where the origin is unknown. A teal ring means it was shot down; the orange ring marks
 * the reader's selection and leaves the mark's own colour as it is.
 */
function abroad(origin, shot, selected, c) {
  return canvas((g) => {
    const r = selected ? 6.2 : 5;
    const ring = (rad, col, w, dash) => { g.beginPath(); g.setLineDash(dash || []); g.arc(0, 0, rad, 0, 7); g.strokeStyle = col; g.lineWidth = w; g.stroke(); g.setLineDash([]); };
    g.beginPath(); g.arc(0, 0, r + (shot ? 6 : 2.2), 0, 7); g.fillStyle = c.plate; g.fill();
    if (origin === 'ua') { g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = c.violet; g.fill(); }
    else if (origin === 'ru') { g.fillStyle = c.amber; g.fillRect(-r, -r, 2 * r, 2 * r); }
    else ring(r - 0.6, c.muted, 1.8, [3, 2.4]);
    if (shot) ring(r + 4.2, c.teal, 2.2);
    if (selected) ring(r + (shot ? 7.6 : 4.4), c.ink, 2.2);
  });
}

/** A missile (triangle) or a ship hit by drones (boat), in the colour of its origin, as on the timeline; shot: with the
 *  ring of an incident that was shot down. */
function abroadKind(kind, origin, selected, c, shot = false) {
  return canvas((g) => {
    const r = selected ? 6.4 : 5.4;
    const path = () => {
      g.beginPath();
      if (kind === 'missile') { g.moveTo(0, -r - 1); g.lineTo(r, r); g.lineTo(-r, r); }
      else { g.moveTo(-r - 1.5, -1); g.lineTo(r + 1.5, -1); g.lineTo(r * 0.55, r); g.lineTo(-r * 0.55, r); }
      g.closePath();
    };
    path(); g.strokeStyle = c.plate; g.lineWidth = 5; g.stroke();
    path();
    if (origin === 'ua') { g.fillStyle = c.violet; g.fill(); }
    else if (origin === 'ru') { g.fillStyle = c.amber; g.fill(); }
    else { g.fillStyle = c.plate; g.fill(); g.setLineDash([3, 2.4]); g.strokeStyle = c.muted; g.lineWidth = 1.6; g.stroke(); g.setLineDash([]); }
    if (shot) { g.beginPath(); g.arc(0, 0, r + 4.6, 0, 7); g.strokeStyle = c.teal; g.lineWidth = 2.2; g.stroke(); }
    if (selected) { g.beginPath(); g.arc(0, 0, r + (shot ? 7.2 : 5), 0, 7); g.strokeStyle = c.ink; g.lineWidth = 2.2; g.stroke(); }
  });
}

function cross(col, halo) {
  return canvas((g) => {
    const p = () => { g.beginPath(); g.moveTo(-6, -6); g.lineTo(6, 6); g.moveTo(-6, 6); g.lineTo(6, -6); };
    p(); g.strokeStyle = halo; g.lineWidth = 6; g.stroke();
    p(); g.strokeStyle = col; g.lineWidth = 2.6; g.stroke();
  });
}

function square(col, halo, size) {
  return canvas((g) => {
    g.fillStyle = halo; g.fillRect(-size - 2, -size - 2, 2 * size + 4, 2 * size + 4);
    g.fillStyle = col; g.fillRect(-size, -size, 2 * size, 2 * size);
  });
}

function triangle(col, halo) {
  return canvas((g) => {
    const p = () => { g.beginPath(); g.moveTo(0, -8); g.lineTo(8, 7); g.lineTo(-8, 7); g.closePath(); };
    p(); g.strokeStyle = halo; g.lineWidth = 4; g.stroke();
    p(); g.fillStyle = col; g.fill();
  });
}

function diamond(fill, stroke, halo, dash) {
  return canvas((g) => {
    const p = () => { g.beginPath(); g.moveTo(0, -11); g.lineTo(11, 0); g.lineTo(0, 11); g.lineTo(-11, 0); g.closePath(); };
    p(); g.strokeStyle = halo; g.lineWidth = 5; g.stroke();
    p(); if (fill) { g.fillStyle = fill; g.fill(); }
    if (dash) g.setLineDash(dash);
    g.strokeStyle = stroke; g.lineWidth = 2; g.stroke();
  });
}

function burst(col, halo) {
  return canvas((g) => {
    const p = () => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.moveTo(3.5 * Math.cos(a), 3.5 * Math.sin(a)); g.lineTo(10 * Math.cos(a), 10 * Math.sin(a)); } };
    p(); g.strokeStyle = halo; g.lineWidth = 5.5; g.stroke();
    p(); g.strokeStyle = col; g.lineWidth = 2.2; g.stroke();
  });
}

/** All symbols as canvases, keyed by the image name that the map layers use. c: palette(). */
export function makeIcons(c) {
  const icons = {
    'drone': shape(dronePath, c.violet, null, c.plate),
    'drone-in': shape(dronePath, c.violet, c.ink, c.plate),          // inside Estonia's airspace: dark outline
    'drone-ghost': shape(dronePath, null, c.violet, null, [2.2, 2.2]),
    'drone-ru': shape(jetPath, c.amber, null, c.plate),          // a Russian drone, in a reconstruction
    'jet': shape(jetPath, c.violet, null, c.plate),
    'jet-in': shape(jetPath, c.violet, c.ink, c.plate),
    'fighter': shape(fighterPath, c.teal, null, c.plate),
    'track': diamond(null, c.teal, c.plate),
    'track-coast': diamond(null, c.teal, null, [3, 3]),
    'target': canvas((g) => { g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fillStyle = c.plate; g.fill(); g.beginPath(); g.arc(0, 0, 5.6, 0, 7); g.strokeStyle = c.amber; g.lineWidth = 2.4; g.stroke(); g.beginPath(); g.arc(0, 0, 2, 0, 7); g.fillStyle = c.amber; g.fill(); }),
    'base': triangle(c.teal, c.plate),
    'wreck': cross(c.violet, c.plate),
    'wreck-ee': cross(c.alert, c.plate),
    'gone': cross(c.amber, c.plate),
    'hit': burst(c.amber, c.plate),
    'hit-ua': burst(c.violet, c.plate),   // a ship that Ukraine's drones hit: the colour of the attacker, as on the map of Europe
    'miss': burst(c.teal, c.plate),
    'tick': disc(3.2, c.plate, c.violet, 1.6),
    'seen': disc(3.6, c.plate, c.muted, 1.8),
    'poi': canvas((g) => { const p = () => { g.beginPath(); g.moveTo(0, -6.5); g.lineTo(6.5, 0); g.lineTo(0, 6.5); g.lineTo(-6.5, 0); g.closePath(); }; p(); g.strokeStyle = c.plate; g.lineWidth = 4; g.stroke(); p(); g.fillStyle = c.ink; g.fill(); })
  };
  for (const k of ['crash', 'pass', 'shot', 'query']) for (const a of [false, true]) for (const s of [false, true]) icons['inc-' + k + (a ? '-approx' : '') + (s ? '-sel' : '')] = incident(k, c, s, a);
  for (const o of ['ua', 'ru', 'unk']) for (const shot of [false, true]) for (const sel of [false, true]) {
    icons['ab-' + o + (shot ? '-shot' : '') + (sel ? '-sel' : '')] = abroad(o, shot, sel, c);
  }
  for (const k of ['missile', 'ship']) for (const o of ['ua', 'ru', 'unk']) for (const sel of [false, true]) icons[`abk-${k}-${o}${sel ? '-sel' : ''}`] = abroadKind(k, o, sel, c);
  // the front line on the map of the war: a dashed ring around a mark of each class (its radius at zoom 4), and a dashed
  // ring with a question mark on the occupied side
  const dashed = (rad, q) => canvas((g) => {
    g.beginPath(); g.arc(0, 0, rad, 0, 7); if (q) { g.fillStyle = c.plate; g.globalAlpha = 0.9; g.fill(); g.globalAlpha = 1; }
    g.setLineDash([3.2, 2.6]); g.strokeStyle = c.ink; g.lineWidth = 1.5; g.stroke(); g.setLineDash([]);
    if (q) { g.fillStyle = c.ink; g.font = '700 11px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, 0.5); }
  });
  [4.3, 6.7, 9.3, 12].forEach((rad, i) => { icons['front-' + i] = dashed(rad + 3, false); });
  icons['front-occ'] = dashed(7.5, true);
  for (const o of ['ua', 'ru', 'unk']) for (const sel of [false, true]) icons[`abk-missile-${o}-shot${sel ? '-sel' : ''}`] = abroadKind('missile', o, sel, c, true);
  return icons;
}

/** Diagonal stripes for areas under a prohibition or an alert. */
export function hatch(col) {
  const n = 16, c = document.createElement('canvas');
  c.width = c.height = n * R;
  const g = c.getContext('2d');
  g.scale(R, R); g.strokeStyle = col; g.lineWidth = 1.6; g.globalAlpha = 0.55;
  for (let k = -n; k <= 2 * n; k += 8) { g.beginPath(); g.moveTo(k, n); g.lineTo(k + n, 0); g.stroke(); }
  return c;
}

export const ICON_PIXEL_RATIO = R;
/** A front sector: a red ring that grows with the attacks a day. With text, the number stands in it; without, on the
 *  widest view, it is a small ring only. */
export function sectorImage(avg, text, c) {
  const rad = text ? 8 + Math.sqrt(avg) * 2.2 : 3 + Math.sqrt(avg) * 1.05, half = Math.ceil(rad + 3), el = document.createElement('canvas');
  el.width = el.height = 2 * half * R;
  const g = el.getContext('2d'); g.scale(R, R); g.translate(half, half);
  g.beginPath(); g.arc(0, 0, rad, 0, 7); g.fillStyle = c.plate; g.globalAlpha = text ? 0.82 : 0.35; g.fill(); g.globalAlpha = 1;
  g.strokeStyle = c.alert; g.lineWidth = text ? 2.4 : 1.9; g.stroke();
  if (text) { g.fillStyle = c.alert; g.font = '700 11px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 0.5); }
  return el;
}
/** A country's name as an image, so that it can lie under the marks: labels made of page elements always lie over them. */
export function nameImage(text, home, c) {
  const el = document.createElement('canvas'), g = el.getContext('2d'), font = '600 12px "JetBrains Mono",ui-monospace,Menlo,Consolas,monospace', gap = 1.7;
  g.font = font;
  const chars = [...text.toUpperCase()], w = chars.reduce((s, ch) => s + g.measureText(ch).width + gap, 0) + 8;
  el.width = Math.ceil(w * R); el.height = 20 * R;
  g.scale(R, R); g.font = font; g.textBaseline = 'middle'; g.lineJoin = 'round';
  for (const pass of [0, 1]) {
    let x = 4;
    for (const ch of chars) {
      if (pass === 0) { g.strokeStyle = c.plate; g.lineWidth = 3; g.globalAlpha = 0.85; g.strokeText(ch, x, 10); } else { g.globalAlpha = 1; g.fillStyle = home ? c.teal : c.muted; g.fillText(ch, x, 10); }
      x += g.measureText(ch).width + gap;
    }
  }
  return el;
}
export function imageData(c) { return c.getContext('2d').getImageData(0, 0, c.width, c.height); }
