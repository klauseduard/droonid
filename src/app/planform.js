// A model's own top view, from `plan` in src/content/models.js, for the scale view and for the larger drawing in the
// model's panel.
//
// A plan is a list of parts drawn in order. Coordinates are fractions: x from the nose (0) to the tail (1) of the
// stated length, y from the centre line (0) to a wingtip (0.5) of the stated span. Every part is mirrored across the
// centre line, so a part gives only its starboard half:
//   { pts: [[x, y], …] }            a polygon: the half outline from the centre line out and back to it
//   { pts: [[x, y], …], apart: true }  a polygon off the centre line, drawn twice, such as a tail boom
//   { line: [[x, y], …] }           an open line, such as a wingtip fin seen from above or a propeller blade
//   { circle: [x, y, r] }           a circle, r a fraction of the span, such as a rotor
//   cls: 'eng' | 'prop' | 'fin' | 'ln'  how the part is styled (an engine, a propeller, a fin seen from above, a thin line)
// Invariant (checked by test/content.test.js): the parts reach x = 0 and x = 1 and |y| = 0.5 and never go beyond, so
// the drawing is exactly as long and as wide as the stated length and span.

const f1 = (v) => (Math.round(v * 10) / 10).toString();

/** The SVG elements of a plan at s pixels per metre, nose to the right, centred on 0,0. */
export function planParts(m, s) {
  const L = m.length * s, W = m.span * s, h = L / 2;
  const P = ([x, y]) => `${f1(h - x * L)} ${f1(y * W)}`;
  const mirror = (pts) => pts.map(([x, y]) => [x, -y]);
  return m.plan.map((p) => {
    const cls = p.cls ? ` class="${p.cls}"` : '';
    if (p.circle) {
      const [x, y, r] = p.circle;
      return [y, -y].filter((v, i) => i === 0 || v !== 0).map((yy) => `<circle${cls} cx="${f1(h - x * L)}" cy="${f1(yy * W)}" r="${f1(r * W)}"/>`).join('');
    }
    if (p.line) {
      const d = (pts) => 'M' + pts.map(P).join('L');
      return `<path${cls || ' class="ln"'} d="${d(p.line)}${p.line.every(([, y]) => y === 0) ? '' : d(mirror(p.line))}"/>`;
    }
    if (p.apart) return [p.pts, mirror(p.pts)].map((pts) => `<path${cls} d="M${pts.map(P).join('L')}Z"/>`).join('');
    const full = p.pts.concat(mirror(p.pts).reverse());
    return `<path${cls} d="M${full.map(P).join('L')}Z"/>`;
  }).join('');
}

/** The extent of a model's plan in its own fractions: [xmin, xmax, ymax]. A circle's radius is a fraction of the span,
 *  so along the length it counts as r × span / length. */
export function planExtent(m) {
  let x0 = Infinity, x1 = -Infinity, y1 = 0;
  const add = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y1 = Math.max(y1, Math.abs(y)); };
  for (const p of m.plan) {
    if (p.circle) {
      const [x, y, r] = p.circle, rx = r * m.span / m.length;
      add(x - rx, Math.abs(y) + r); add(x + rx, Math.abs(y) + r);
    } else for (const [x, y] of (p.pts || p.line)) add(x, y);
  }
  return [x0, x1, y1];
}

/**
 * The larger drawing for a model's panel: the top view with the nose up, so that the wings run across the panel, and
 * the span and the length drawn as dimension lines in the manner of a blueprint. label: { span, length } texts.
 */
export function blueprintSvg(m, label) {
  const s = Math.min(340 / m.span, 230 / m.length);   // the drawing fits 340 × 230 pixels
  const W = m.span * s, L = m.length * s;
  const left = 34, top = 8, vw = left + W + 8, vh = top + L + 34;
  const cx = left + W / 2, cy = top + L / 2;
  const fmt = (v) => String(v).replace('.', ',');
  // a dimension that is an estimate gets «≈» and a dashed line
  const est = (k) => (m.sizeEst || []).includes(k), ap = (k) => (est(k) ? '≈ ' : ''), dl = (k) => (est(k) ? 'dl est' : 'dl');
  const x0 = left, x1 = left + W, y0 = top, y1 = top + L;
  const dims = `<path class="${dl('span')}" d="M${f1(x0)} ${f1(y1 + 14)}H${f1(x1)}M${f1(x0)} ${f1(y1 + 8)}v12M${f1(x1)} ${f1(y1 + 8)}v12"/>`
    + `<text class="dim" x="${f1(cx)}" y="${f1(y1 + 30)}" text-anchor="middle">${label.span} ${ap('span')}${(m.dimText && m.dimText.span) || fmt(m.span)} m</text>`
    + `<path class="${dl('length')}" d="M${f1(x0 - 14)} ${f1(y0)}V${f1(y1)}M${f1(x0 - 20)} ${f1(y0)}h12M${f1(x0 - 20)} ${f1(y1)}h12"/>`
    + `<text class="dim" transform="translate(${f1(x0 - 20)} ${f1(cy)}) rotate(-90)" text-anchor="middle">${label.length} ${ap('length')}${(m.dimText && m.dimText.length) || fmt(m.length)} m</text>`;
  // planParts draws the nose to the right; a quarter turn to the left puts it up
  return `<svg class="cmp bp" width="${f1(vw)}" viewBox="0 0 ${f1(vw)} ${f1(vh)}" role="img" aria-label="${m.name}: ${label.span} ${fmt(m.span)} m, ${label.length} ${fmt(m.length)} m">`
    + `<g class="sil ${m.origin}${m.sizeEst ? ' est' : ''}" transform="translate(${f1(cx)} ${f1(cy)}) rotate(-90)">${planParts(m, s)}</g>${dims}</svg>`;
}
