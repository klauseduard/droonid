// Geometry on a spherical Earth. Points are [lon, lat] in degrees, distances in km, bearings in degrees clockwise from north.

export const R_EARTH = 6371;
export const D2R = Math.PI / 180;
export const R2D = 180 / Math.PI;

export function norm360(a) { a %= 360; return a < 0 ? a + 360 : a; }

/** Signed smallest turn from heading a to heading b, in (-180, 180]. */
export function angDiff(a, b) { let d = norm360(b - a); if (d > 180) d -= 360; return d; }

export function distKm(a, b) {
  const la1 = a[1] * D2R, la2 = b[1] * D2R, dla = la2 - la1, dlo = (b[0] - a[0]) * D2R;
  const h = Math.sin(dla / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dlo / 2) ** 2;
  return 2 * R_EARTH * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function bearingDeg(a, b) {
  const la1 = a[1] * D2R, la2 = b[1] * D2R, dlo = (b[0] - a[0]) * D2R;
  const y = Math.sin(dlo) * Math.cos(la2), x = Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(dlo);
  return norm360(Math.atan2(y, x) * R2D);
}

export function destination(a, brg, dKm) {
  const la1 = a[1] * D2R, lo1 = a[0] * D2R, th = brg * D2R, dr = dKm / R_EARTH;
  const la2 = Math.asin(Math.sin(la1) * Math.cos(dr) + Math.cos(la1) * Math.sin(dr) * Math.cos(th));
  const lo2 = lo1 + Math.atan2(Math.sin(th) * Math.sin(dr) * Math.cos(la1), Math.cos(dr) - Math.sin(la1) * Math.sin(la2));
  return [lo2 * R2D, la2 * R2D];
}

/** Move a point by a local east/north offset in km. Exact enough for offsets of tens of km. */
export function offsetKm(a, eastKm, northKm) {
  const d = Math.hypot(eastKm, northKm);
  return d === 0 ? [a[0], a[1]] : destination(a, Math.atan2(eastKm, northKm) * R2D, d);
}

/** Point at fraction t of the great circle from a to b. */
export function interpolate(a, b, t) {
  const d = distKm(a, b);
  return d === 0 ? [a[0], a[1]] : destination(a, bearingDeg(a, b), d * t);
}

export function lineLengthKm(line) {
  let s = 0;
  for (let i = 1; i < line.length; i++) s += distKm(line[i - 1], line[i]);
  return s;
}

/** Point and bearing at distance dKm along a polyline. Clamps at both ends. */
export function along(line, dKm) {
  let left = Math.max(0, dKm);
  for (let i = 1; i < line.length; i++) {
    const seg = distKm(line[i - 1], line[i]);
    if (left <= seg || i === line.length - 1) {
      const t = seg === 0 ? 0 : Math.min(1, left / seg);
      const p = interpolate(line[i - 1], line[i], t);
      return { point: p, bearing: t < 1 ? bearingDeg(p, line[i]) : bearingDeg(line[i - 1], line[i]), index: i - 1 };
    }
    left -= seg;
  }
  return { point: line[0].slice(), bearing: 0, index: 0 };
}

/** Points along a great circle, about stepKm apart, both ends included. */
export function densify(a, b, stepKm) {
  const n = Math.max(1, Math.ceil(distKm(a, b) / stepKm)), out = [];
  for (let i = 0; i <= n; i++) out.push(interpolate(a, b, i / n));
  return out;
}

// ---------- planar tests in lon/lat (valid for regions a few hundred km across) ----------

export function inRing(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function ringBox(ring) {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const p of ring) { if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0]; if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1]; }
  return [a, b, c, d];
}

/** Tester for a GeoJSON Polygon or MultiPolygon geometry: (point) => boolean. Holes are respected. */
export function polygonTester(geom) {
  const polys = (geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates).map((rings) => ({ rings, box: ringBox(rings[0]) }));
  return (p) => {
    const x = p[0], y = p[1];
    for (const { rings, box } of polys) {
      if (x < box[0] || x > box[2] || y < box[1] || y > box[3]) continue;
      if (!inRing(x, y, rings[0])) continue;
      let hole = false;
      for (let k = 1; k < rings.length; k++) if (inRing(x, y, rings[k])) { hole = true; break; }
      if (!hole) return true;
    }
    return false;
  };
}

/** Shortest distance in km from a point to a polyline, with a local flat approximation around the point. */
export function distToLineKm(p, line) {
  const kx = 111.32 * Math.cos(p[1] * D2R), ky = 110.57;
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const ax = (line[i - 1][0] - p[0]) * kx, ay = (line[i - 1][1] - p[1]) * ky;
    const bx = (line[i][0] - p[0]) * kx, by = (line[i][1] - p[1]) * ky;
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / l2));
    const d = Math.hypot(ax + t * dx, ay + t * dy);
    if (d < best) best = d;
  }
  return best;
}

export function distToLinesKm(p, lines) {
  let best = Infinity;
  for (const l of lines) { const d = distToLineKm(p, l); if (d < best) best = d; }
  return best;
}
