// The border scene: an invented piece of border in three dimensions.
//
// It shows two things that a map cannot show: what the radar sees from its antenna, and what lies behind the drone
// from the gun. Nothing here is a real place. Distances are in km; heights are multiplied by EXAGGERATION, because an
// 80 m flight altitude over a 48 km wide scene would be 1/600 of the width.
//
// Invariant: the picture and the line-of-sight calculation use the same geometry. The calculation (sim/horizon.js)
// works in the horizontal plane of the radar, where the ground at distance d lies dropM(d) lower. So the scene draws
// the ground that much lower too: every point is placed by P(), which subtracts the drop. A straight line from the
// antenna to the drone in the scene is then exactly the ray that the calculation tests.
//
// Scene axes: x east, y up, z south. A ground point (east, north) is at (east, -drop, -north).

import { palette } from './theme.js';
import { hatch } from './icons.js';
import { dropM, hasLineOfSight, minVisibleAltM } from '../sim/horizon.js';

const THREE = globalThis.THREE;
export const EXAGGERATION = 40;
const V = EXAGGERATION / 1000;          // scene units (km) per metre of height

const EXT = { x0: -24, x1: 24, y0: -15, y1: 15 };
const borderX = (north) => 6 + 1.6 * Math.sin((north + 3) / 5.5);
const RADAR = { x: -19.5, y: 2 };
const FOREST_M = 45;
const FORESTS = [{ x0: -14.5, x1: -12.5, y0: -13.5, y1: -0.5 }, { x0: -14, x1: -12, y0: 3, y1: 14 }];
const GUN = { x: 0, y: 3, rangeKm: 7.6 };
/** Directions from the gun, in degrees anticlockwise from east. Fire is forbidden towards Russia and towards the village. */
const FORBIDDEN = [{ a0: -75, a1: 75, why: 'vene' }, { a0: 127, a1: 157, why: 'kula' }];
const ALLOWED = [{ a0: 75, a1: 127 }, { a0: 157, a1: 285 }];
const VILLAGES = [
  [[4.4, 8.4], [5.3, 9.3], [4.7, 9.9], [5.8, 8.5], [3.7, 9.2]],
  [[-7, 8.4], [-8.2, 9], [-7.4, 9.8], [-6.2, 9.4], [-8, 7.6], [-6.6, 7.6]],
  [[14, -4], [15, -3.2], [14.5, -5.2], [15.8, -4.4]]
];
const CONTROL = [[13, -15], [11.5, -10], [8, -5], [4, -1], [2.5, 3], [3.5, 7], [7, 10.5], [10.5, 13], [12, 15]];
const SPEED_KMH = 150;

/** How far the ground at (east, north) lies below the radar's horizontal plane, in scene units. */
const drop = (x, north) => dropM(Math.hypot(x - RADAR.x, north - RADAR.y)) * V;

/** The flight path as points [east, north]: a Catmull–Rom curve through the control points. */
function flightPath() {
  const out = [], c = CONTROL;
  for (let i = 0; i < c.length - 1; i++) {
    const p0 = c[i - 1] || c[i], p1 = c[i], p2 = c[i + 1], p3 = c[i + 2] || p2;
    for (let k = 0; k < 12; k++) {
      const t = k / 12, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  out.push(c[c.length - 1]);
  return out;
}

const inForest = (x, y) => FORESTS.some((f) => x >= f.x0 && x <= f.x1 && y >= f.y0 && y <= f.y1);

/** What the radar and the gun can do about a drone at ground point p and altitude altM. */
export function assess(p, altM, antennaM) {
  const dKm = Math.hypot(p[0] - RADAR.x, p[1] - RADAR.y);
  const cover = (u) => (inForest(RADAR.x + (p[0] - RADAR.x) * u, RADAR.y + (p[1] - RADAR.y) * u) ? FOREST_M : 0);
  const seen = hasLineOfSight(dKm, antennaM, altM, cover, 96);
  const overHorizon = !seen && altM < minVisibleAltM(dKm, antennaM);
  const gunKm = Math.hypot(p[0] - GUN.x, p[1] - GUN.y);
  const ang = Math.atan2(p[1] - GUN.y, p[0] - GUN.x) * 180 / Math.PI;   // in (-180, 180]; both forbidden sectors lie inside that range
  const hit = FORBIDDEN.find((s) => ang >= s.a0 && ang <= s.a1);
  // A shell that misses flies on to the limit of the gun's range, in the direction of the drone. Schematic.
  const g = Math.max(gunKm, 0.01);
  const fall = [GUN.x + (p[0] - GUN.x) / g * GUN.rangeKm, GUN.y + (p[1] - GUN.y) / g * GUN.rangeKm];
  return {
    radarKm: dKm, seen, hiddenBy: seen ? null : overHorizon ? 'horisont' : 'mets',
    inEstonia: p[0] < borderX(p[1]),
    gunKm, inRange: gunKm <= GUN.rangeKm, fire: gunKm > GUN.rangeKm ? 'kaugel' : hit ? hit.why : 'lubatud',
    fall
  };
}

export function createBorderScene(root, canvas, labelBox, onState) {
  if (!THREE) throw new Error('three.js did not load');
  const path = flightPath();
  const lengths = [0];
  for (let i = 1; i < path.length; i++) lengths.push(lengths[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const total = lengths[lengths.length - 1];

  const state = { altM: 80, antennaM: 30, u: 0.42, playing: false, cam: 'kald', debris: false };
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 500);
  const controls = new THREE.OrbitControls(camera, canvas);
  controls.enableDamping = false; controls.maxPolarAngle = Math.PI / 2 - 0.03; controls.minDistance = 14; controls.maxDistance = 220;
  // The reader may turn and zoom the scene, not slide it away: without a fixed centre the ground is easily lost.
  controls.enablePan = false;
  let scene, dynamic, dish, labels = [], named = {}, colors, needs = true, raf = 0, visible = false, lastT = 0, sized = false;

  /** A point above the ground at (east, north): hM metres up, plus a small lift in scene units for things drawn on the ground. */
  const P = (x, north, hM = 0, lift = 0) => new THREE.Vector3(x, hM * V - drop(x, north) + lift, -north);
  const basic = (color, opts) => new THREE.MeshBasicMaterial(Object.assign({ color, side: THREE.DoubleSide }, opts || {}));
  const lineOf = (pts, color, dash) => {
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const m = dash ? new THREE.LineDashedMaterial({ color, dashSize: dash[0], gapSize: dash[1] }) : new THREE.LineBasicMaterial({ color });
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
  /** A box standing on the curved ground. Its footprint is cut into pieces of about 1 km, each lowered with the ground. */
  function boxAt(x0, x1, y0, y1, hUnits, top, side, edge) {
    const g = new THREE.Group();
    const geo = new THREE.BoxGeometry(x1 - x0, hUnits, y1 - y0, Math.max(1, Math.round(x1 - x0)), 1, Math.max(1, Math.round(y1 - y0)));
    geo.translate((x0 + x1) / 2, hUnits / 2, -(y0 + y1) / 2);
    const a = geo.attributes.position;
    for (let i = 0; i < a.count; i++) a.setY(i, a.getY(i) - drop(a.getX(i), -a.getZ(i)));
    const mats = [side, side, top, side, side, side].map((c) => new THREE.MeshBasicMaterial({ color: c }));
    g.add(new THREE.Mesh(geo, mats), new THREE.LineSegments(new THREE.EdgesGeometry(geo, 12), new THREE.LineBasicMaterial({ color: edge })));
    return g;
  }
  function sector(a0, a1, r, material, lift) {
    const rows = [];
    for (let k = 0; k <= 8; k++) {
      const row = [];
      for (let a = a0; a <= a1 + 0.01; a += (a1 - a0) / Math.max(4, Math.round((a1 - a0) / 6))) row.push([GUN.x + r * k / 8 * Math.cos(a * Math.PI / 180), GUN.y + r * k / 8 * Math.sin(a * Math.PI / 180)]);
      rows.push(row);
    }
    return gridMesh(rows, material, lift);
  }
  function label(key, text, pos, cls) {
    const el = document.createElement('span');
    el.textContent = text; if (cls) el.className = cls;
    labelBox.appendChild(el);
    const l = { el, pos };
    labels.push(l); named[key] = l;
    return l;
  }

  function build() {
    colors = palette();
    const c = colors, mixed = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
    scene = new THREE.Scene();
    labelBox.textContent = ''; labels = []; named = {};
    const wall = mixed(c.paper, c.ink, 0.22), estonia = mixed(c.plate, c.teal, 0.14), russia = mixed(c.plate, c.amber, 0.16);

    // the ground of the two countries, as grids that follow the curve
    const rowsOf = (from, to) => {
      const rows = [];
      for (let y = EXT.y0; y <= EXT.y1 + 0.001; y += 0.5) { const row = [], a = from(y), b = to(y); for (let i = 0; i <= 26; i++) row.push([a + (b - a) * i / 26, y]); rows.push(row); }
      return rows;
    };
    scene.add(gridMesh(rowsOf(() => EXT.x0, borderX), basic(estonia)));
    scene.add(gridMesh(rowsOf(borderX, () => EXT.x1), basic(russia)));
    // the cut edge of the ground, down to a flat bottom
    const rim = [[EXT.x0, EXT.y0], [EXT.x1, EXT.y0], [EXT.x1, EXT.y1], [EXT.x0, EXT.y1], [EXT.x0, EXT.y0]];
    const rimPts = groundLine(rim, 0), bottom = -drop(EXT.x1, EXT.y0 < 0 ? EXT.y0 : EXT.y1) - 1.4;
    const wp = [], wi = [];
    rimPts.forEach((p, i) => { wp.push(p.x, p.y, p.z, p.x, bottom, p.z); if (i) { const a = 2 * i - 2; wi.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } });
    const wg = new THREE.BufferGeometry();
    wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setIndex(wi);
    scene.add(new THREE.Mesh(wg, basic(wall)));
    scene.add(lineOf(groundLine(rim, 0.02), c.ink));
    const border = [];
    for (let y = EXT.y0; y <= EXT.y1 + 0.001; y += 0.5) border.push(P(borderX(y), y, 0, 0.03));
    scene.add(lineOf(border, c.ink, [0.5, 0.35]));

    // forests, houses, the gun
    for (const f of FORESTS) scene.add(boxAt(f.x0, f.x1, f.y0, f.y1, FOREST_M * V, mixed(c.plate, c.teal, 0.42), mixed(c.plate, c.teal, 0.6), c.ink));
    for (const village of VILLAGES) for (const h of village) scene.add(boxAt(h[0] - 0.42, h[0] + 0.42, h[1] - 0.42, h[1] + 0.42, 0.55, c.plate, wall, c.ink));
    scene.add(boxAt(GUN.x - 0.55, GUN.x + 0.55, GUN.y - 0.55, GUN.y + 0.55, 0.45, c.teal, mixed(c.teal, c.ink, 0.3), c.ink));

    // firing sectors on the ground
    for (const s of ALLOWED) scene.add(sector(s.a0, s.a1, GUN.rangeKm, basic(c.teal, { transparent: true, opacity: 0.22, depthWrite: false }), 0.04));
    for (const s of FORBIDDEN) {
      scene.add(sector(s.a0, s.a1, GUN.rangeKm, basic(c.alert, { transparent: true, opacity: 0.16, depthWrite: false }), 0.04));
      // stripes: radial lines inside the forbidden sector
      for (let a = s.a0; a <= s.a1 + 0.01; a += 6) {
        const rad = a * Math.PI / 180;
        scene.add(lineOf(groundLine([[GUN.x + 0.8 * Math.cos(rad), GUN.y + 0.8 * Math.sin(rad)], [GUN.x + GUN.rangeKm * Math.cos(rad), GUN.y + GUN.rangeKm * Math.sin(rad)]], 0.06), c.alert));
      }
    }
    const arc = [];
    for (let a = 0; a <= 360; a += 4) arc.push(P(GUN.x + GUN.rangeKm * Math.cos(a * Math.PI / 180), GUN.y + GUN.rangeKm * Math.sin(a * Math.PI / 180), 0, 0.06));
    scene.add(lineOf(arc, c.muted, [0.4, 0.4]));

    // the 100 m level above the ground: a frame, so that "below 100 m" has something to be below
    scene.add(lineOf(groundLine(rim, 0, 100), c.muted, [0.6, 0.6]));
    for (const p of rim.slice(0, 4)) scene.add(lineOf([P(p[0], p[1]), P(p[0], p[1], 100)], c.muted, [0.15, 0.4]));

    // ground track of the flight
    scene.add(lineOf(path.map((p) => P(p[0], p[1], 0, 0.05)), c.muted, [0.2, 0.45]));

    label('ee', 'EESTI', P(-9, -9, 0, 0.1), 'big');
    label('ru', 'VENEMAA', P(16, 6, 0, 0.1), 'big');
    label('mets', 'mets', P(-13.5, -7, FOREST_M + 20), 'minor');
    label('kula', 'küla', P(4.8, 10.9, 0, 0.9));
    label('kahur', 'õhutõrjekahur', P(GUN.x, GUN.y - 1.4, 0, 0.2));
    label('tase', '100 m', P(EXT.x0, EXT.y0, 100), 'minor');
    label('radar', 'radar', P(RADAR.x, RADAR.y, state.antennaM + 25));
    label('droon', 'droon', P(0, 0, 0));

    dynamic = new THREE.Group();
    scene.add(dynamic);
    rebuildDynamic();
  }

  /** Everything that depends on the sliders or on the place of the drone. */
  function rebuildDynamic() {
    const c = colors;
    while (dynamic.children.length) { const o = dynamic.children.pop(); o.traverse((n) => { if (n.geometry) n.geometry.dispose(); }); }
    // radar mast and antenna
    const top = P(RADAR.x, RADAR.y, state.antennaM);
    dynamic.add(lineOf([P(RADAR.x, RADAR.y), top], c.teal));
    dish = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 10), basic(c.teal));
    dish.scale.set(1, 0.45, 1); dish.position.copy(top);
    dynamic.add(dish);
    named.radar.pos = P(RADAR.x, RADAR.y, state.antennaM + 28);

    // the flight line: a tube where the radar has a line of sight, dashes where it has none
    const seen = path.map((p) => assess(p, state.altM, state.antennaM).seen);
    let a = 0;
    for (let i = 1; i <= path.length; i++) {
      if (i < path.length && seen[i] === seen[a]) continue;
      const pts = path.slice(a, Math.min(i + 1, path.length)).map((p) => P(p[0], p[1], state.altM));
      if (pts.length > 1) {
        if (seen[a]) dynamic.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 3, 0.13, 6), basic(c.violet)));
        else dynamic.add(lineOf(pts, c.violet, [0.45, 0.4]));
      }
      a = i;
    }

    // the drone, its stem to the ground, and the lines from the radar and from the gun
    const d = along(state.u), here = P(d.p[0], d.p[1], state.altM), s = assess(d.p, state.altM, state.antennaM);
    const drone = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.3, 8), basic(c.violet)); body.rotation.z = -Math.PI / 2;
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 2.0), basic(c.violet));
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.8), basic(c.violet)); tail.position.x = -0.56;
    drone.add(body, wing, tail);
    drone.position.copy(here);
    drone.rotation.y = Math.atan2(d.dir[1], d.dir[0]);
    dynamic.add(drone);
    dynamic.add(lineOf([P(d.p[0], d.p[1]), here], c.violet, [0.12, 0.2]));
    dynamic.add(lineOf([top, here], s.seen ? c.teal : c.muted, s.seen ? null : [0.35, 0.35]));
    if (s.inRange) {
      // the path of a shell: up through the drone and down again beyond it
      const col = s.fire === 'lubatud' ? c.teal : c.alert, arc = [];
      // a parabola from the gun through the drone to the limit of the range
      const g = Math.min(Math.max(s.gunKm, 0.9), GUN.rangeKm - 0.9) / GUN.rangeKm, top = state.altM / (4 * g * (1 - g));
      for (let k = 0; k <= 40; k++) { const t = k / 40; arc.push(P(GUN.x + (s.fall[0] - GUN.x) * t, GUN.y + (s.fall[1] - GUN.y) * t, 4 * top * t * (1 - t), 0.3 * (1 - t))); }
      dynamic.add(lineOf(arc, col, s.fire === 'lubatud' ? null : [0.3, 0.25]));
      const ring = [];
      for (let k = 0; k <= 24; k++) ring.push(P(s.fall[0] + 0.5 * Math.cos(k * Math.PI / 12), s.fall[1] + 0.5 * Math.sin(k * Math.PI / 12), 0, 0.1));
      dynamic.add(lineOf(ring, col));
    }
    state.dir = [d.p[0] - GUN.x, d.p[1] - GUN.y];
    if (state.debris) {
      const pts = [], ex = d.p[0] + d.dir[0] * 2.4, ey = d.p[1] + d.dir[1] * 2.4;
      for (let j = 0; j <= 40; j++) {
        const t = j / 40 * 2 * Math.PI, lx = 2.5 * Math.cos(t), ly = 1.25 * Math.sin(t);
        pts.push(P(ex + lx * d.dir[0] - ly * d.dir[1], ey + lx * d.dir[1] + ly * d.dir[0], 0, 0.08));
      }
      dynamic.add(lineOf(pts, c.alert, [0.3, 0.25]));
    }
    named.droon.pos = P(d.p[0], d.p[1], state.altM + 22);
    state.here = here; state.top = top;
    if (onState) onState(Object.assign({ altM: state.altM, antennaM: state.antennaM, minute: state.u * total / SPEED_KMH * 60, totalMin: total / SPEED_KMH * 60 }, s));
    needs = true;
  }

  /** Point and unit direction at share u of the flight path. */
  function along(u) {
    const s = Math.max(0, Math.min(1, u)) * total;
    let i = 1;
    while (i < lengths.length - 1 && lengths[i] < s) i++;
    const a = path[i - 1], b = path[i], seg = lengths[i] - lengths[i - 1] || 1, w = (s - lengths[i - 1]) / seg;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return { p: [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w], dir: [(b[0] - a[0]) / len, (b[1] - a[1]) / len] };
  }

  function placeCamera() {
    const follow = state.cam === 'radar' || state.cam === 'laskur';
    controls.enabled = !follow;
    // the distance grows on a narrow stage, so that the 48 km wide ground stays inside the picture
    const k = Math.max(1, 1.45 / Math.max(0.5, camera.aspect));
    if (state.cam === 'kald') { camera.fov = 34; camera.position.set(-20 * k, 34 * k, 60 * k); controls.target.set(0, -1.5, 1); }
    else if (state.cam === 'pealt') { camera.fov = 34; camera.position.set(0, 86 * k, 0.8); controls.target.set(0, -1.5, 0); }
    // zooming out stops at one and a half times the opening distance, where the whole ground is still readable
    if (!follow) controls.maxDistance = camera.position.distanceTo(controls.target) * 1.5;
    camera.updateProjectionMatrix();
    controls.update();
    needs = true;
  }
  /** The two views that look along a line: from the antenna, and from the gun. */
  function followCamera() {
    if (dish) dish.visible = state.cam !== 'radar';
    if (state.cam === 'radar') { camera.fov = 22; camera.position.copy(state.top); camera.lookAt(state.here); }
    else if (state.cam === 'laskur') {
      // From behind and above the gun, along the direction to the drone. A view through the gun sight would show only
      // sky: with heights exaggerated 40 times the drone stands almost overhead.
      const len = Math.hypot(state.dir[0], state.dir[1]) || 1, ux = state.dir[0] / len, uy = state.dir[1] / len;
      camera.fov = 38;
      camera.position.copy(P(GUN.x - ux * 15, GUN.y - uy * 15, 0, 9));
      camera.lookAt(P(GUN.x + ux * 9, GUN.y + uy * 9, 0, 0));
    }
    else return;
    camera.updateProjectionMatrix();
  }

  function resize() {
    const w = root.clientWidth, h = root.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    if (!sized && scene) { sized = true; placeCamera(); }
    needs = true;
  }

  function frame(now) {
    raf = visible ? requestAnimationFrame(frame) : 0;
    const dt = Math.min(0.1, (now - lastT) / 1000 || 0); lastT = now;
    if (state.playing) {
      state.u += dt / 26;
      if (state.u >= 1) { state.u = 1; state.playing = false; if (api.onStop) api.onStop(); }
      rebuildDynamic();
      if (api.onMove) api.onMove(state.u);
    }
    if (!needs) return;
    needs = false;
    followCamera();
    renderer.render(scene, camera);
    const w = root.clientWidth, h = root.clientHeight, v = new THREE.Vector3();
    for (const l of labels) {
      v.copy(l.pos).project(camera);
      const off = v.z > 1 || v.x < -1.05 || v.x > 1.05 || v.y < -1.05 || v.y > 1.05;
      l.el.hidden = off;
      if (!off) { l.el.style.left = ((v.x + 1) / 2 * w).toFixed(1) + 'px'; l.el.style.top = ((1 - v.y) / 2 * h).toFixed(1) + 'px'; }
    }
  }
  controls.addEventListener('change', () => { needs = true; });
  new ResizeObserver(resize).observe(root);

  const api = {
    show(on) {
      visible = on;
      if (on) { if (!scene) build(); resize(); needs = true; if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }
    },
    set(values) { Object.assign(state, values); if (scene) rebuildDynamic(); },
    get: () => state,
    camera(name) { state.cam = name; if (scene) { placeCamera(); needs = true; } },
    play(on) { if (on && state.u >= 1) state.u = 0; state.playing = on; },
    retheme() { if (scene) { build(); placeCamera(); } },
    onMove: null, onStop: null
  };
  return api;
}
