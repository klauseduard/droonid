import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENGINES } from '../src/content/engines.js';
import { COMPARE, MODELS } from '../src/content/models.js';
import { PARTS } from '../src/content/mechanism.js';
import { SOURCES } from '../src/content/sources.js';
import { ENGINE, cutawaySvg, pistonAt } from '../src/app/cutaway.js';
import { enginesHtml, laneSvg } from '../src/app/engines.js';

const TURN = Array.from({ length: 360 }, (_, a) => a);
const source = (f) => readFileSync(new URL(`../src/app/${f}.js`, import.meta.url), 'utf8');

test('«Mootor»: every source exists, and the topic adds them to the list of sources', () => {
  assert.ok(ENGINES.panel.src.length > 0);
  assert.deepEqual(ENGINES.panel.src.filter((k) => !SOURCES[k]), []);
  assert.match(source('topics'), /export function topicSourceKeys\(\) \{[^}]*ENGINES\.panel\.src/);
});

test('«Mootor»: the bar has the mode, and part 8 of «Drooni sees» opens it', () => {
  assert.ok(COMPARE.modes.some((m) => m.id === 'mootor' && m.label === ENGINES.mode));
  const part = PARTS.find((p) => p.id === 'mootor');
  assert.ok(part.engine && part.html.includes(ENGINES.part));
});

test('«Mootor»: the speeds are those of the drone comparison', () => {
  const v = (id) => MODELS.find((m) => m.id === id).speed;
  assert.deepEqual(ENGINES.lanes.piston.kmh, [v('fp1').lo, v('geran2').v]);
  assert.deepEqual(ENGINES.lanes.jet.kmh, [v('geran3').lo, v('geran5').v]);
  assert.equal(ENGINES.speedMax, v('geran5').v);
  for (const L of Object.values(ENGINES.lanes)) {
    for (const n of L.kmh) assert.ok(L.speed.join(' ').includes(String(n)), `the label of «${L.name}» lacks ${n}`);
    assert.ok(L.say.includes(`Drooni kiirus on ${L.speed.join(' ')} km/h.`), `«${L.name}»: the label and the description differ`);
  }
});

test('«Mootor»: every text is used', () => {
  const drawn = [false, true].map((reduced) => enginesHtml(ENGINES, reduced)).join('') + ['piston', 'jet'].map((k) => laneSvg(ENGINES, k, 350) + cutawaySvg[k](ENGINES.cut)).join('');
  const app = ['engines', 'topics'].map(source).join('');
  // these are written by a click or stand outside the drawing, so the code must name them
  const named = { mode: 'ENGINES.mode', stop: 'T.stop', 'cut.halt': 'C.halt', 'panel.title': 'ENGINES.panel.title', 'panel.html': 'ENGINES.panel.html', open: 'ENGINES.open' };
  const walk = (o, path) => {
    for (const [k, v] of Object.entries(o)) {
      const at = [...path, k], key = at.join('.');
      if (key === 'panel.src' || key === 'part') continue;   // the two tests above
      if (typeof v === 'object') walk(v, at);
      else if (named[key]) assert.ok(app.includes(named[key]), `${key} is not used`);
      else if (typeof v === 'string') assert.ok(drawn.includes(v), `${key} is not drawn`);
    }
  };
  walk(ENGINES, []);
});

test('the piston engine: the piston stays in the cylinder and the rod keeps its length', () => {
  const { top, crown, r, rod, high, port, axis } = ENGINE;
  for (const a of TURN) {
    const p = pistonAt(a);
    assert.ok(p.crown >= top + crown - 1e-9 && p.crown <= port.low + 1e-9, `at ${a}° the crown stands at ${p.crown}`);
    // the drawing shows the crank edge-on: the rod's true length has a part along the line of sight
    assert.ok(Math.abs(Math.hypot(p.pin - p.wrist, r * Math.sin(a * Math.PI / 180)) - rod) < 1e-9, `at ${a}° the rod changes its length`);
  }
  assert.ok(Math.abs(pistonAt(0).crown - (top + crown)) < 1e-9 && Math.abs(pistonAt(180).crown - port.low) < 1e-9, 'the stroke ends elsewhere');
  assert.ok(pistonAt(180).crown + high < axis, 'the piston would touch the crankshaft');
});

test('the piston engine: one flash in each turn, at the top, with both ports closed; the outlet opens first', () => {
  const lit = TURN.map((a) => pistonAt(a).lit);
  assert.equal(TURN.filter((a) => lit[a] && !lit[(a + 359) % 360]).length, 1);
  assert.ok(lit[0] && !lit[180]);
  const { port, high } = ENGINE;
  for (const a of TURN.filter((x) => lit[x])) {
    const { crown } = pistonAt(a);
    assert.ok(crown < port.out && crown + high >= port.low - 1e-9, `at ${a}° a port is open during the flash`);
  }
  assert.ok(port.out < port.inn && port.inn < port.low);
  assert.deepEqual(pistonAt(-30), pistonAt(330));
});
