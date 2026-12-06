// The border zone in three dimensions: the overview of «Piiriala» that places the radar, the forest, the gun and the
// villages. The two questions of the view are explained by the 2D figures (src/app/borderfig.js); this scene shows
// where things are. Nothing here is a real place, and the geometry and both rules come from src/sim/borderzone.js.
//
// Heights are multiplied by EXAGGERATION, because an 80 m flight altitude over a 48 km wide scene would be 1/600 of
// the width. Invariant: the picture and the line-of-sight calculation use the same geometry. The calculation works in
// the horizontal plane of the radar, where the ground at distance d lies dropM(d) lower; every point here is placed by
// P(), which subtracts that drop, so a straight line from the antenna to the drone is exactly the ray that is tested.
//
// Objects are symbols that a reader recognises at a few pixels, not models: conifers for the forest (inside a faint
// outline of the 45 m wall that the calculation uses), houses with gabled roofs, a gun whose barrel points along the
// line of fire, a dish on a mast. Their shading is baked into vertex colours under unlit materials, so the page's
// colour tokens stay exact in both themes. Axes: x east, y up, z south.

import { palette } from './theme.js';
import { dropM } from '../sim/horizon.js';
import { BZ } from '../content/borderzone.js';
import {
  EXT, borderX, RADAR, FOREST_M, FORESTS, GUN, FALL_KM, RUSSIA_DIR, VILLAGES, PATH, along, radarSees, gunRule, villageSectors
} from '../sim/borderzone.js';

const THREE = globalThis.THREE;
export const EXAGGERATION = 40;
const V = EXAGGERATION / 1000;          // scene units (km) per metre of height
const LIGHT = [-0.45, 0.8, 0.4];

/** How far the ground at (east, north) lies below the radar's horizontal plane, in scene units. */
const drop = (x, north) => dropM(Math.hypot(x - RADAR.x, north - RADAR.y)) * V;

export function createBorderScene(root, canvas, labelBox) {
  if (!THREE) throw new Error('three.js did not load');
  // a renderer that cannot start (no WebGL, a lost context) throws here, and the view falls back to its 2D figures
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 500);
  const controls = new THREE.OrbitControls(camera, canvas);
  controls.enableDamping = false; controls.maxPolarAngle = Math.PI / 2 - 0.03; controls.minDistance = 10; controls.maxDistance = 220;
  // the reader may turn and zoom the scene, not slide it away: without a fixed centre the ground is easily lost
  controls.enablePan = false;
  let scene, layers, dynamic, pathGroup, pathKey = '', barrel, dish, labels = [], named = {}, colors, needs = true, raf = 0, visible = false, sized = false;
  let st = null, mode = null;

  /** A point above the ground at (east, north): hM metres up, plus a small lift in scene units for things drawn on the ground. */
  const P = (x, north, hM = 0, lift = 0) => new THREE.Vector3(x, hM * V - drop(x, north) + lift, -north);
  const basic = (color, opts) => new THREE.MeshBasicMaterial(Object.assign({ color, side: THREE.DoubleSide }, opts || {}));
  const lineOf = (pts, color, dash, opacity) => {
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const o = opacity == null ? {} : { transparent: true, opacity };
    const m = dash ? new THREE.LineDashedMaterial(Object.assign({ color, dashSize: dash[0], gapSize: dash[1] }, o)) : new THREE.LineBasicMaterial(Object.assign({ color }, o));
    const l = new THREE.Line(g, m);
    if (dash) l.computeLineDistances();
    return l;
  };
  /** A straight ground line as many short pieces, so that it follows the curved ground. */
  const groundLine = (pts, lift, hM = 0) => {
    const out = [];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let k = i === 1 ? 0 : 1; k <= n; k++) out.push(P(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, hM, lift));
    }
    return out;
  };
  /** A mesh from a grid of ground points: rows[j][i] = [east, north]. */
  function gridMesh(rows, material, lift = 0) {
    const pos = [], idx = [], w = rows[0].length;
    for (const row of rows) for (const p of row) { const v = P(p[0], p[1], 0, lift); pos.push(v.x, v.y, v.z); }
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < w - 1; i++) {
      const a = j * w + i, b = a + 1, c = a + w, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    return new THREE.Mesh(g, material);
  }
  const rect = (x0, x1, y0, y1, step = 0.5) => {
    const rows = [];
    for (let y = y0; y <= y1 + 1e-9; y += step) { const row = []; for (let x = x0; x <= x1 + 1e-9; x += step) row.push([x, y]); rows.push(row); }
    return rows;
  };
  /** Flat shading baked into vertex colours: each face is lighter the more it faces the light. */
  function shaded(geo, color) {
    const g = geo.index ? geo.toNonIndexed() : geo, pos = g.attributes.position, col = [], c = new THREE.Color(color);
    const L = new THREE.Vector3(...LIGHT).normalize(), a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i < pos.count; i += 3) {
      a.fromBufferAttribute(pos, i + 1).sub(n.fromBufferAttribute(pos, i));
      b.fromBufferAttribute(pos, i + 2).sub(n.fromBufferAttribute(pos, i));
      n.copy(a).cross(b).normalize();
      const k = 0.72 + 0.28 * Math.max(0, n.dot(L));
      for (let j = 0; j < 3; j++) col.push(c.r * k, c.g * k, c.b * k);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return g;
  }
  const vcol = () => new THREE.MeshBasicMaterial({ vertexColors: true });
  /** A seeded random generator, so that the forest looks the same on every visit. */
  const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

  function label(key, text, pos, cls, prio = 1) {
    const el = document.createElement('span');
    el.textContent = text; if (cls) el.className = cls;
    labelBox.appendChild(el);
    const l = { el, pos, prio, modes: null };
    labels.push(l); named[key] = l;
    return l;
  }

  /**
   * The spruces of a forest: a trunk and two stacked cones, the shape a reader knows for a conifer, as high as the
   * 45 m wall that the calculation uses. Heights are exaggerated 40 times, so the cones are drawn wide and the trees
   * stand about 0.7 km apart, or they would read as thin spikes. One instanced mesh for all of them.
   */
  function trees(c) {
    const H = FOREST_M * V, parts = [
      shaded(new THREE.CylinderGeometry(0.05, 0.06, H * 0.2, 6).translate(0, H * 0.1, 0), new THREE.Color(c.forest).lerp(new THREE.Color(c.ink), 0.45)),
      shaded(new THREE.ConeGeometry(0.36, H * 0.55, 7).translate(0, H * 0.15 + H * 0.275, 0), c.forest),
      shaded(new THREE.ConeGeometry(0.26, H * 0.45, 7).translate(0, H * 0.55 + H * 0.225, 0), new THREE.Color(c.forest).lerp(new THREE.Color(c.plate), 0.08))
    ];
    const geo = new THREE.BufferGeometry();
    for (const name of ['position', 'color']) {
      const arr = []; for (const g of parts) arr.push(...g.attributes[name].array);
      geo.setAttribute(name, new THREE.Float32BufferAttribute(arr, 3));
    }
    const spots = [], r = rng(7);
    for (const f of FORESTS) for (let y = f.y0 + 0.35; y < f.y1; y += 0.7) for (let x = f.x0 + 0.35; x < f.x1; x += 0.65) spots.push([x + (r() - 0.5) * 0.22, y + (r() - 0.5) * 0.25, 0.82 + r() * 0.18]);
    const mesh = new THREE.InstancedMesh(geo, vcol(), spots.length), m = new THREE.Matrix4();
    // a smaller tree is scaled in width and height alike, so it stays below the 45 m wall
    spots.forEach(([x, y, k], i) => { m.makeScale(k, k, k); m.setPosition(P(x, y)); mesh.setMatrixAt(i, m); });
    return mesh;
  }

  /** Houses with gabled roofs: two instanced meshes, the walls and the roofs, at every house of every village. */
  function houses(c) {
    const w = 0.55, hw = 0.3, hr = 0.28;
    const walls = shaded(new THREE.BoxGeometry(w, hw, w).translate(0, hw / 2, 0), new THREE.Color(c.plate).lerp(new THREE.Color(c.ink), 0.1));
    // the roof: a prism with its ridge along x
    const q = w / 2 + 0.04, roof = new THREE.BufferGeometry();
    const v = [[-q, hw, -q], [q, hw, -q], [q, hw + hr, 0], [-q, hw + hr, 0], [-q, hw, q], [q, hw, q]];
    const tri = [0, 2, 1, 0, 3, 2, 3, 4, 5, 3, 5, 2, 0, 4, 3, 1, 2, 5];
    roof.setAttribute('position', new THREE.Float32BufferAttribute(tri.flatMap((i) => v[i]), 3));
    const roofs = shaded(roof, new THREE.Color(c.plate).lerp(new THREE.Color(c.ink), 0.55));
    const all = VILLAGES.flatMap((vl) => vl.houses), g = new THREE.Group(), m = new THREE.Matrix4(), r = rng(3);
    for (const geo of [walls, roofs]) {
      const mesh = new THREE.InstancedMesh(geo, vcol(), all.length);
      all.forEach(([x, y], i) => { m.makeRotationY((r() - 0.5) * 1.2); m.setPosition(P(x, y)); mesh.setMatrixAt(i, m); });
      g.add(mesh);
    }
    return g;
  }

  /** A wedge of forbidden directions on the ground: a faint fill and diagonal hatching clipped to the wedge. */
  function forbiddenWedge(a0, a1, c) {
    const g = new THREE.Group(), R = GUN.rangeKm;
    const rows = [];
    for (let k = 0; k <= 8; k++) {
      const row = [];
      for (let a = a0; a <= a1 + 0.01; a += (a1 - a0) / Math.max(4, Math.round((a1 - a0) / 6))) row.push([GUN.x + R * k / 8 * Math.cos(a * Math.PI / 180), GUN.y + R * k / 8 * Math.sin(a * Math.PI / 180)]);
      rows.push(row);
    }
    g.add(gridMesh(rows, basic(c.alert, { transparent: true, opacity: 0.12, depthWrite: false }), 0.04));
    // parallel lines at 45°, the map sign for a restricted area, kept where they lie inside the wedge
    const inside = (x, y) => {
      const dx = x - GUN.x, dy = y - GUN.y, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx) * 180 / Math.PI;
      return r > 0.6 && r < R && a >= a0 && a <= a1;
    };
    for (let s = -2 * R; s <= 2 * R; s += 0.7) {
      let run = [];
      for (let t = -R; t <= R + 1e-9; t += 0.1) {
        const x = GUN.x + t, y = GUN.y + t + s;   // the line y − x = s through the gun's frame
        if (inside(x, y)) run.push([x, y]);
        else { if (run.length > 1) g.add(lineOf(groundLine([run[0], run[run.length - 1]], 0.06), c.alert)); run = []; }
      }
      if (run.length > 1) g.add(lineOf(groundLine([run[0], run[run.length - 1]], 0.06), c.alert));
    }
    return g;
  }

  function build() {
    colors = palette();
    const c = colors, mixed = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
    scene = new THREE.Scene();
    labelBox.textContent = ''; labels = []; named = {};
    const wall = mixed(c.paper, c.ink, 0.22), estonia = mixed(c.plate, c.teal, 0.14), russia = mixed(c.plate, c.amber, 0.16);
    layers = { radar: new THREE.Group(), kahur: new THREE.Group() };

    // the ground of the two countries, as grids that follow the curve
    const rowsOf = (from, to) => {
      const rows = [];
      for (let y = EXT.y0; y <= EXT.y1 + 0.001; y += 0.5) { const row = [], a = from(y), b = to(y); for (let i = 0; i <= 26; i++) row.push([a + (b - a) * i / 26, y]); rows.push(row); }
      return rows;
    };
    scene.add(gridMesh(rowsOf(() => EXT.x0, borderX), basic(estonia)));
    scene.add(gridMesh(rowsOf(borderX, () => EXT.x1), basic(russia)));
    // the cut edge of the ground: a thin rim that follows the curved ground, so that it does not grow into a wall
    const rim = [[EXT.x0, EXT.y0], [EXT.x1, EXT.y0], [EXT.x1, EXT.y1], [EXT.x0, EXT.y1], [EXT.x0, EXT.y0]];
    const rimPts = groundLine(rim, 0), bottom = -drop(EXT.x1, EXT.y0 < 0 ? EXT.y0 : EXT.y1) - 0.5;
    const wp = [], wi = [];
    rimPts.forEach((p, i) => { wp.push(p.x, p.y, p.z, p.x, p.y - 0.5, p.z); if (i) { const a = 2 * i - 2; wi.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } });
    const wg = new THREE.BufferGeometry();
    wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setIndex(wi);
    scene.add(new THREE.Mesh(wg, basic(wall)));
    scene.add(lineOf(groundLine(rim, 0.02), c.ink));
    const border = [];
    for (let y = EXT.y0; y <= EXT.y1 + 0.001; y += 0.5) border.push(P(borderX(y), y, 0, 0.03));
    scene.add(lineOf(border, c.ink, [0.5, 0.35]));

    // the forest: a darker ground, conifers, and a faint outline of the 45 m wall that the calculation uses
    for (const f of FORESTS) {
      scene.add(gridMesh(rect(f.x0, f.x1, f.y0, f.y1), basic(mixed(c.plate, c.forest, 0.35)), 0.02));
      const top = groundLine([[f.x0, f.y0], [f.x1, f.y0], [f.x1, f.y1], [f.x0, f.y1], [f.x0, f.y0]], 0, FOREST_M);
      scene.add(lineOf(top, c.forest, null, 0.45));
    }
    scene.add(trees(c));
    scene.add(houses(c));

    // the gun: a mount, a turret and a barrel that the scene turns along the line of fire
    const gun = new THREE.Group();
    gun.add(new THREE.Mesh(shaded(new THREE.CylinderGeometry(0.5, 0.6, 0.22, 16).translate(0, 0.11, 0), mixed(c.teal, c.ink, 0.25)), vcol()));
    gun.add(new THREE.Mesh(shaded(new THREE.BoxGeometry(0.5, 0.3, 0.5).translate(0, 0.37, 0), c.teal), vcol()));
    barrel = new THREE.Group(); barrel.position.set(0, 0.45, 0);
    const tube = new THREE.Mesh(shaded(new THREE.CylinderGeometry(0.055, 0.07, 1.3, 8).translate(0, 0.65, 0), mixed(c.teal, c.ink, 0.4)), vcol());
    tube.rotation.z = -Math.PI / 2 + 0.7;   // raised about 40°
    barrel.add(tube); gun.add(barrel);
    gun.position.copy(P(GUN.x, GUN.y));
    scene.add(gun);

    // the gun's layer: the range, and the forbidden directions hatched
    const ring = [];
    for (let a = 0; a <= 360; a += 4) ring.push(P(GUN.x + GUN.rangeKm * Math.cos(a * Math.PI / 180), GUN.y + GUN.rangeKm * Math.sin(a * Math.PI / 180), 0, 0.06));
    layers.kahur.add(lineOf(ring, c.muted, [0.4, 0.4]));
    layers.kahur.add(forbiddenWedge(RUSSIA_DIR.a0, RUSSIA_DIR.a1, c));
    for (const [a0, a1] of villageSectors()) layers.kahur.add(forbiddenWedge(a0, a1, c));

    // the radar's layer: the 100 m level above the ground and the ground track of the flight
    layers.radar.add(lineOf(groundLine(rim, 0, 100), c.muted, [0.6, 0.6]));
    for (const p of rim.slice(0, 4)) layers.radar.add(lineOf([P(p[0], p[1]), P(p[0], p[1], 100)], c.muted, [0.15, 0.4]));
    layers.radar.add(lineOf(PATH.map((p) => P(p[0], p[1], 0, 0.05)), c.muted, [0.2, 0.45]));
    scene.add(layers.radar, layers.kahur);

    label('ee', 'EESTI', P(-9, -9, 0, 0.1), 'big ee', 0);
    label('ru', 'VENEMAA', P(19, -10, 0, 0.1), 'big ru', 1);
    label('piir', BZ.fig.border, P(borderX(-12), -12, 0, 0.3), 'minor', 0);
    label('mets', BZ.fig.forest, P(-13.5, -7, FOREST_M + 20), 'forest', 1);
    for (const v of VILLAGES) {
      const cx = v.houses.reduce((a, q) => a + q[0], 0) / v.houses.length, cy = v.houses.reduce((a, q) => a + q[1], 0) / v.houses.length;
      label(v.name, BZ.fig.village, P(cx, cy + 1.1, 0, 0.9), null, 2);
    }
    label('kahur', BZ.fig.gun, P(GUN.x, GUN.y - 1.4, 0, 0.2), 'ee', 2);
    label('radar', 'radar', P(RADAR.x, RADAR.y, 60), 'ee', 2);
    label('russiaDir', BZ.fig.russiaDir, P(GUN.x + 4.6, GUN.y - 0.4, 0, 0.3), 'warn', 1).modes = ['kahur'];
    label('droon', 'droon', P(0, 0, 0), 'ua', 3);

    dynamic = new THREE.Group(); pathGroup = new THREE.Group();
    scene.add(dynamic, pathGroup);
    pathKey = ''; mode = null;
    if (st) apply();
  }

  /** The flight path for the radar: thick where the radar sees the drone, dashed at the same width where it does not.
   *  It depends only on the altitude and the antenna, so it is rebuilt when they change, not on every frame. */
  function rebuildPath() {
    const c = colors;
    while (pathGroup.children.length) { const o = pathGroup.children.pop(); o.traverse((n) => { if (n.geometry) n.geometry.dispose(); }); }
    const seen = PATH.map((p) => radarSees(p, st.altM, st.antennaM).seen), mat = basic(c.violet);
    const tube = (pts) => pathGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(2, pts.length * 3), 0.1, 6), mat));
    let a = 0;
    for (let i = 1; i <= PATH.length; i++) {
      if (i < PATH.length && seen[i] === seen[a]) continue;
      const seg = PATH.slice(a, Math.min(i + 1, PATH.length));
      if (seg.length > 1) {
        if (seen[a]) tube(seg.map((p) => P(p[0], p[1], st.altM)));
        else {
          // dashes of 0.35 km with gaps of 0.3 km along the hidden stretch
          const pts = []; for (let k = 1; k < seg.length; k++) { const p = seg[k - 1], q = seg[k], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.05)); for (let j = 0; j < n; j++) pts.push([p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n]); }
          pts.push(seg[seg.length - 1]);
          let dash = [], acc = 0;
          for (let k = 1; k < pts.length; k++) {
            const step = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
            acc += step;
            if (acc % 0.65 < 0.35) dash.push(pts[k]); else if (dash.length) { if (dash.length > 1) tube(dash.map((p) => P(p[0], p[1], st.altM))); dash = []; }
          }
          if (dash.length > 1) tube(dash.map((p) => P(p[0], p[1], st.altM)));
        }
      }
      a = i;
    }
  }

  /** A small violet drone at position pos, nose along dirDeg. */
  function droneAt(pos, dirDeg) {
    const c = colors, g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.3, 8), basic(c.violet)); body.rotation.z = -Math.PI / 2;
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 2.0), basic(c.violet));
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.8), basic(c.violet)); tail.position.x = -0.56;
    g.add(body, wing, tail); g.position.copy(pos); g.rotation.y = dirDeg * Math.PI / 180;
    return g;
  }

  /** Everything that depends on the state: the mode's layer, the drone, the lines from the radar or the gun. */
  function apply() {
    const c = colors;
    if (mode !== st.mode) { mode = st.mode; placeCamera(); }
    layers.radar.visible = st.mode === 'radar'; layers.kahur.visible = st.mode === 'kahur';
    pathGroup.visible = st.mode === 'radar';
    if (st.mode === 'radar') { const key = st.altM + '/' + st.antennaM; if (key !== pathKey) { pathKey = key; rebuildPath(); } }
    while (dynamic.children.length) { const o = dynamic.children.pop(); o.traverse((n) => { if (n.geometry) n.geometry.dispose(); }); }
    // the radar: a mast with a dish that faces the drone
    const top = P(RADAR.x, RADAR.y, st.antennaM);
    dynamic.add(lineOf([P(RADAR.x, RADAR.y), top], c.teal));
    dish = new THREE.Mesh(shaded(new THREE.SphereGeometry(0.6, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), c.teal), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    dish.position.copy(top);
    named.radar.pos = P(RADAR.x, RADAR.y, st.antennaM + 30);
    if (st.mode === 'radar') {
      const d = along(st.u), here = P(d.p[0], d.p[1], st.altM), s = radarSees(d.p, st.altM, st.antennaM);
      dish.lookAt(here); dish.rotateX(Math.PI / 2);
      dynamic.add(droneAt(here, Math.atan2(d.dir[1], d.dir[0]) * 180 / Math.PI));
      dynamic.add(lineOf([P(d.p[0], d.p[1]), here], c.violet, [0.12, 0.2]));
      dynamic.add(lineOf([top, here], s.seen ? c.teal : c.muted, s.seen ? null : [0.35, 0.35]));
      barrel.rotation.y = Math.atan2(d.p[1] - GUN.y, d.p[0] - GUN.x);   // a turn about y by θ points +x to east-north (cos θ, sin θ)
      named.droon.pos = P(d.p[0], d.p[1], st.altM + 22);
    } else {
      // the gun aims; the drone flies on the line of fire; a missed shell flies on and comes down within FALL_KM
      const g = gunRule(st.aim), rad = st.aim * Math.PI / 180, no = g.reasons.length > 0, col = no ? c.alert : c.teal;
      const tp = [GUN.x + st.targetKm * Math.cos(rad), GUN.y + st.targetKm * Math.sin(rad)], here = P(tp[0], tp[1], st.altM);
      dish.rotation.set(0, 0, 0);
      barrel.rotation.y = rad;
      dynamic.add(droneAt(here, st.aim));
      const R = GUN.rangeKm, t = Math.min(Math.max(st.targetKm, 0.5), R - 0.5), k = st.altM / (t * (R - t)), arc = [];
      for (let i = 0; i <= 40; i++) { const x = R * i / 40; arc.push(P(GUN.x + x * Math.cos(rad), GUN.y + x * Math.sin(rad), k * x * (R - x), 0.3 * (1 - i / 40))); }
      dynamic.add(lineOf(arc, col, no ? [0.3, 0.25] : null));
      const ring = []; for (let i = 0; i <= 32; i++) ring.push(P(g.fall[0] + FALL_KM * Math.cos(i * Math.PI / 16), g.fall[1] + FALL_KM * Math.sin(i * Math.PI / 16), 0, 0.1));
      dynamic.add(lineOf(ring, col));
      if (st.debris) {
        const pts = [], ex = tp[0] + Math.cos(rad) * 0.8, ey = tp[1] + Math.sin(rad) * 0.8;
        for (let j = 0; j <= 40; j++) { const u = j / 40 * 2 * Math.PI, lx = 1.2 * Math.cos(u), ly = 0.6 * Math.sin(u); pts.push(P(ex + lx * Math.cos(rad) - ly * Math.sin(rad), ey + lx * Math.sin(rad) + ly * Math.cos(rad), 0, 0.08)); }
        dynamic.add(lineOf(pts, c.alert, [0.3, 0.25]));
      }
      named.droon.pos = P(tp[0], tp[1], st.altM + 22);
    }
    dynamic.add(dish);
    needs = true;
  }

  /**
   * Fit the camera to a box of the scene [x0, x1, y0, y1, z0, z1], looking along dir (from the target to the camera):
   * the shortest distance at which every corner projects inside the picture with a margin, and the target shifted so
   * that the box sits in the middle. Bisection on the distance, two passes for the centring.
   */
  function fitCamera(dir, box) {
    const corners = [];
    for (const x of [box[0], box[1]]) for (const y of [box[2], box[3]]) for (const z of [box[4], box[5]]) corners.push(new THREE.Vector3(x, y, z));
    const target = new THREE.Vector3((box[0] + box[1]) / 2, (box[2] + box[3]) / 2, (box[4] + box[5]) / 2), v = new THREE.Vector3();
    const at = (D) => { camera.position.copy(target).addScaledVector(dir, D); camera.lookAt(target); camera.updateMatrixWorld(); };
    const fits = (D) => { at(D); return corners.every((c) => { v.copy(c).project(camera); return v.z < 1 && Math.abs(v.x) <= 0.93 && Math.abs(v.y) <= 0.88; }); };
    let D = 60;
    for (let pass = 0; pass < 3; pass++) {
      let lo = 4, hi = 500;
      for (let k = 0; k < 32; k++) { const m = (lo + hi) / 2; if (fits(m)) hi = m; else lo = m; }
      D = hi; at(D);
      // the projected box's middle, moved to the middle of the picture
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const c of corners) { v.copy(c).project(camera); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      const hh = Math.tan(camera.fov * Math.PI / 360) * D, hw = hh * camera.aspect;
      const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
      target.addScaledVector(right, (x0 + x1) / 2 * hw).addScaledVector(up, (y0 + y1) / 2 * hh);
    }
    at(D);
    controls.target.copy(target);
    return D;
  }

  function placeCamera() {
    camera.fov = 34; camera.updateProjectionMatrix();
    const top = Math.max(100, st ? st.altM : 80) * V + 0.6;
    let D;
    if (st && st.mode === 'kahur') {
      // the gun's question is local: the box around the gun out to its range and a little beyond
      const r = GUN.rangeKm + 1.6;
      D = fitCamera(new THREE.Vector3(-26, 20, 12).normalize(), [GUN.x - r, GUN.x + r, -drop(GUN.x, GUN.y) - 0.6, top, -(GUN.y + r), -(GUN.y - r)]);
    } else {
      // the whole ground, from the bottom of its cut edge to the 100 m frame or the flight altitude
      const bottom = -drop(EXT.x1, EXT.y0) - 0.5;
      // from the south-west, behind the radar, looking north-east towards Russia about 30° down: close to the radar's own
      // line of sight, with the forest strips at an angle, so that they read as rows of trees and the ground stays large
      D = fitCamera(new THREE.Vector3(-45, 36, 42).normalize(), [EXT.x0, EXT.x1, bottom, top, -EXT.y1, -EXT.y0]);
    }
    controls.minDistance = D * 0.35; controls.maxDistance = D * 1.5;
    controls.update();
    needs = true;
  }

  function resize() {
    const w = root.clientWidth, h = root.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    if (scene && (!sized || !turned)) { sized = true; placeCamera(); }
    needs = true;
  }

  function frame() {
    raf = visible ? requestAnimationFrame(frame) : 0;
    if (!needs || !scene) return;
    needs = false;
    renderer.render(scene, camera);
    // labels: project, then hide any that would overlap a label of higher priority
    const w = root.clientWidth, h = root.clientHeight, v = new THREE.Vector3(), placed = [];
    for (const l of labels) {
      v.copy(l.pos).project(camera);
      const off = v.z > 1 || v.x < -1.05 || v.x > 1.05 || v.y < -1.05 || v.y > 1.05 || (l.modes && !l.modes.includes(st && st.mode));
      l.el.hidden = off;
      if (!off) { l.x = (v.x + 1) / 2 * w; l.y = (1 - v.y) / 2 * h; l.el.style.left = l.x.toFixed(1) + 'px'; l.el.style.top = l.y.toFixed(1) + 'px'; }
    }
    for (const l of labels.filter((x) => !x.el.hidden).sort((a, b) => b.prio - a.prio)) {
      const bw = l.el.offsetWidth / 2 + 2, bh = l.el.offsetHeight / 2 + 1;
      const box = [l.x - bw, l.y - bh, l.x + bw, l.y + bh];
      if (placed.some((q) => box[0] < q[2] && q[0] < box[2] && box[1] < q[3] && q[1] < box[3])) l.el.hidden = true;
      else placed.push(box);
    }
  }
  controls.addEventListener('change', () => { needs = true; });
  // once the reader has turned or zoomed the scene, a resize keeps their view; until then the camera fits the stage.
  // A button brings the fitted view back.
  let turned = false;
  const reset = root.querySelector('[data-bzreset]'), hint = root.querySelector('.bz-zoomhint');
  controls.addEventListener('start', () => { turned = true; if (reset) reset.hidden = false; });
  if (reset) { reset.textContent = BZ.resetView; reset.addEventListener('click', () => { turned = false; reset.hidden = true; placeCamera(); }); }
  // The mouse wheel scrolls the page, as everywhere else on it; the scene zooms only with Ctrl (or Cmd) held, so that
  // scrolling past the view does not zoom it by accident. The listener sits on the parent in the capture phase, so it
  // runs before the orbit controls on the canvas.
  let hintTimer = 0;
  root.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey) return;
    e.stopPropagation();
    if (hint) { hint.textContent = BZ.zoomHint; hint.hidden = false; clearTimeout(hintTimer); hintTimer = setTimeout(() => { hint.hidden = true; }, 2200); }
  }, { capture: true });
  new ResizeObserver(resize).observe(root);

  return {
    show(on) {
      visible = on;
      if (on) { if (!scene) build(); resize(); needs = true; if (!raf) raf = requestAnimationFrame(frame); }
    },
    /** Draw the state of the view: { mode, u, altM, antennaM, aim, targetKm, debris }. */
    update(state) { st = state; if (scene) apply(); },
    retheme() { if (scene) { build(); placeCamera(); } }
  };
}
