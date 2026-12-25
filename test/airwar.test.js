import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { AIRWAR_PLACES } from '../src/content/airwar-places.js';
import { AIRWAR_DAYS } from '../src/content/airwar-days.js';
import { AIRWAR, ARROW_STEPS, CLASS_DAYS, airwarClass, AIRWAR_TEXT } from '../src/content/airwar.js';

test('every region with a mark has 61 days, so that no region is blank by omission', () => {
  for (const iso of Object.keys(AIRWAR_PLACES)) {
    assert.ok(AIRWAR_DAYS[iso], `${iso} has no days`);
    assert.match(AIRWAR_DAYS[iso], /^[01]{61}$/, iso);
  }
  for (const r of AIRWAR) assert.equal(r.days, [...r.strip].filter((c) => c === '1').length, r.iso);
});

test('the classes of the marks are the classes of the arrows\' width', () => {
  assert.deepEqual(ARROW_STEPS, [true, true, true]);
  for (const [a, b] of CLASS_DAYS) assert.equal(airwarClass(a), airwarClass(b));
  assert.equal(airwarClass(0), -1);
  for (let d = 1; d < 61; d++) assert.ok(airwarClass(d + 1) >= airwarClass(d));
});

test('marks stand in the defending country: Ukraine\'s outside the occupied area, Russia\'s not in Crimea', () => {
  const geo = JSON.parse(fs.readFileSync(new URL('../data/geo.json', import.meta.url), 'utf8'));
  const polys = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
  const inRing = (x, y, r) => { let s = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) s = !s; } return s; };
  const inside = (p, g) => polys(g).some((poly) => inRing(p[0], p[1], poly[0]) && !poly.slice(1).some((h) => inRing(p[0], p[1], h)));
  const occ = geo.region.ukraine.occupied.geometry, crimea = geo.region.ukraine.crimea.geometry;
  for (const [iso, pl] of Object.entries(AIRWAR_PLACES)) {
    if (pl.side === 'ua') assert.ok(!inside(pl.p, occ), `${iso} lies in the occupied area`);
    assert.ok(!inside(pl.p, crimea), `${iso} lies in Crimea`);
  }
});

test('every source that the map of the war cites exists, since one missing key blanks the whole panel', async () => {
  const { SOURCES } = await import('../src/content/sources.js');
  const { AIRWAR_SRC, HITS } = await import('../src/content/airwar.js');
  const { AIRWAR_TEXT: T } = await import('../src/content/airwar.js');
  const { UA_PLACES } = await import('../src/content/ukraine.js');
  for (const k of [...AIRWAR_SRC.ua, ...AIRWAR_SRC.ru, ...AIRWAR_SRC.missiles, ...(HITS ? HITS.src : []), ...Object.values(T.cardNoteSrc).flat(), ...UA_PLACES.flatMap((p) => p.src)]) {
    assert.ok(SOURCES[k], `source ${k} is missing`);
  }
});

test('every region with a mark has an Estonian name, and the card has a sentence for no days', () => {
  for (const iso of Object.keys(AIRWAR_PLACES)) assert.ok(AIRWAR_TEXT.names[iso], `${iso} has no Estonian name`);
  for (const side of ['ua', 'ru']) assert.doesNotMatch(AIRWAR_TEXT.card[side](0), /\b0 päeval/);
});

test('distances to the other side\'s land: a few that can be checked on any map, in km', () => {
  // the wrong ones until 25.12.2026 were Rostov 115, Krasnodar 217, Kaliningrad 683 and Lviv 627
  const known = { 'RU-ROS': 277, 'RU-KDA': 360, 'RU-KGD': 336, 'RU-BEL': 58, 'UA-46': 530, 'UA-07': 370, 'UA-65': 7 };
  for (const [iso, km] of Object.entries(known)) assert.ok(Math.abs(AIRWAR_PLACES[iso].km - km) <= 15, `${iso}: ${AIRWAR_PLACES[iso].km}, expected about ${km}`);
});

test('occupied Crimea has a mark of its own, outside Russia\'s regions and Ukraine\'s', async () => {
  const { CRIMEA } = await import('../src/content/airwar.js');
  assert.equal(CRIMEA.days, 55);
  assert.ok(!AIRWAR.some((r) => r.iso === CRIMEA.iso));
  assert.match(AIRWAR_TEXT.crimea.card, /okupeeritud Krimmi .*\{d\} päeval/);
});

test('the dashed rings: the front\'s oblasts have marks, and the question marks stand in the occupied area', async () => {
  const { FRONT, OCCUPIED } = await import('../src/content/airwar.js');
  for (const iso of FRONT) assert.ok(AIRWAR.some((r) => r.iso === iso && r.side === 'ua'), iso);
  const occ = JSON.parse(fs.readFileSync(new URL('../data/geo.json', import.meta.url), 'utf8')).region.ukraine.occupied.geometry;
  const inRing = ([x, y], r) => { let s = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [c, d] = r[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) s = !s; } return s; };
  const polys = occ.type === 'Polygon' ? [occ.coordinates] : occ.coordinates;
  for (const o of OCCUPIED) assert.ok(polys.some((p) => inRing(o.p, p[0])), o.iso);
});

test('the front\'s sectors: a name, a place and a count for each, and no day with more attacks than clashes', async () => {
  const { SECTORS, FRONT_TEXT, FRONT_SRC, ringText } = await import('../src/content/front.js');
  const { SOURCES } = await import('../src/content/sources.js');
  assert.equal(SECTORS.length, 12);
  for (const x of SECTORS) { assert.ok(FRONT_TEXT.names[x.id], x.id); assert.ok(x.avg >= 0 && x.max >= x.avg, x.id); assert.ok(x.p[0] > 30 && x.p[0] < 40 && x.p[1] > 45 && x.p[1] < 52, x.id); }
  for (const k of FRONT_SRC) assert.ok(SOURCES[k], k);
  assert.equal(ringText(0.4), '<1'); assert.equal(ringText(21.8), '22');
  const { days } = JSON.parse(fs.readFileSync(new URL('../data/airwar/front-by-day.json', import.meta.url), 'utf8'));
  for (const d of days) assert.ok(Object.values(d.sectors).reduce((a, b) => a + b, 0) <= d.clashes, d.date);
});
