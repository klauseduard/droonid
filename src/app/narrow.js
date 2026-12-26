// Charts on a phone. A chart made for a wide stage does not shrink and does not scroll sideways on a narrow screen: it
// is drawn anew, as wide as the screen, with text at its real size. NW is that width in the drawing's own units; on a
// phone 390 px wide one unit is about one pixel. Class «nw» on the svg lifts the least width of the wide drawing.
export const NW = 358;
const q = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(max-width: 600px)') : null;
/** Is the screen narrow now? */
export const isNarrow = () => !!(q && q.matches);
/** Call back when the screen becomes narrow or wide, for example when the reader turns the phone. */
export const onNarrow = (cb) => { if (q) q.addEventListener('change', cb); };

/**
 * Events from top to bottom on one line, for a phone: rows of { id, mark, when, head, sub }. mark is the drawing of the
 * mark at 0 0; x tells its column (default the first). Rows are evenly spaced, so the distance between two rows says
 * nothing about the time between them; the dates do. gapAfter draws a break after that row. under: a long head stands on
 * a line of its own under the date.
 */
export function rowsTimeline(rows, { label, pickable, rowH = 46, cls = '', cols = 1, under = false }) {
  const x0 = 14, H = rows.length * rowH + 8, tx = x0 + cols * 20 + 2;
  let h = `<svg class="cmp nw rows ${cls}" viewBox="0 0 ${NW} ${H}" role="group" aria-label="${label}">`, y0 = 14;
  rows.forEach((r, i) => {
    const y = 14 + i * rowH;
    if (r.gapAfter || i === rows.length - 1) { h += `<path class="axis" d="M${x0} ${y0}V${y}"/>`; if (r.gapAfter) h += `<path class="axis gap-line" d="M${x0} ${y}V${y + rowH}"/>`; y0 = y + rowH; }
  });
  rows.forEach((r, i) => {
    const y = 14 + i * rowH, x = x0 + (r.col || 0) * 20;
    h += pickable(r.id, `${r.when} ${r.head}`, `<rect class="hit" x="${-x}" y="${-rowH / 2 + 6}" width="${NW}" height="${rowH}"/>${r.col ? `<path class="axis thin" d="M${x0 - x} 0H0"/>` : ''}${r.mark}`
      + (under ? `<text class="nm" x="${tx - x}" y="4">${r.when}</text><text class="dim" x="${tx + 84 - x}" y="4">${r.sub}</text><text class="hd" x="${tx - x}" y="20">${r.head}</text>`
        : `<text class="nm" x="${tx - x}" y="4">${r.when}</text><text class="hd" x="${tx + 92 - x}" y="4">${r.head}</text>${r.sub ? `<text class="dim" x="${tx + 92 - x}" y="19">${r.sub}</text>` : ''}`), x, y);
  });
  return h + '</svg>';
}
