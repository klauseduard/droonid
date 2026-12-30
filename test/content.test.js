import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENARIOS } from '../src/content/text.js';
import { SOURCES } from '../src/content/sources.js';
import { FLIGHT_GROUPS, MAPS, MENU_LABEL, TOPICS } from '../src/content/menus.js';
import { CHAIN, MEANS, STATES } from '../src/content/mechanism.js';
import { DEMOS } from '../src/sim/scenarios.js';
import { STEPS, TREE, WAYS, WAY_TO } from '../src/content/flight.js';

test('the header has three menus: maps, flights and topics', () => {
  assert.deepEqual(Object.keys(MENU_LABEL), ['kaart', 'lend', 'teema']);
  assert.deepEqual(MAPS.map((m) => m.id), ['eesti', 'laht', 'regioon', 'euroopa', 'ukraina']);
  assert.deepEqual(TOPICS.map((t) => t.id), ['kulg', 'nafta', 'suudistused', 'torje', 'piiriala', 'tyybid', 'sees', 'ukraina']);
  // the core comes first: no item of the background stands before an item of the core
  for (const list of [MAPS, TOPICS]) assert.ok(list.findIndex((x) => x.bg) > 0 && list.slice(list.findIndex((x) => x.bg)).every((x) => x.bg), 'background items must come last');
  // every flight has a group heading, a view of the map and a camera; the maps are not flights
  const flights = SCENARIOS.filter((s) => s.group);
  assert.equal(flights.length, 10);   // five demo flights, four reconstructions, one free run
  for (const s of flights) {
    assert.ok(FLIGHT_GROUPS[s.group], `${s.id}: no heading for the group ${s.group}`);
    assert.ok(['eesti', 'regioon'].includes(s.view) && s.camera, `${s.id}: no view or camera`);
  }
  for (const s of SCENARIOS.filter((x) => !x.group)) assert.ok(['juhtumid', 'laht'].includes(s.id), `${s.id} is neither a map nor a flight`);
});

test('every state of «Drooni sees» is a demo flight of the map, with the same label', () => {
  for (const st of STATES) {
    assert.ok(DEMOS[st.id], `${st.id} is not a demo flight`);
    const sc = SCENARIOS.find((s) => s.id === st.id);
    assert.ok(sc && sc.label, `${st.id} has no entry in the menu`);
  }
  assert.deepEqual(STATES.map((s) => s.id), ['plaan', 'seadistus', 'segamine', 'voltsimine', 'tabamus']);
});

test('every source that «Lennu kulg» cites is in the list of sources', () => {
  const keys = [...CHAIN.flatMap((c) => c.src), ...MEANS.flatMap((m) => m.src)];
  assert.deepEqual(keys.filter((k) => !SOURCES[k]), []);
  assert.deepEqual(CHAIN.map((c) => c.n), [1, 2, 3, 4, 5, 6]);
});

test('every step of «Lennu kulg» can be reached, and names sources and flights that exist', () => {
  const ids = Object.keys(STEPS), a = { km: 32, enters: true, deg: 14, noticed: true };
  assert.deepEqual(Object.keys(WAY_TO).sort(), ids.slice().sort());
  // every step stands in the tree, but for the small error, which the slider opens, and the map of all six
  assert.deepEqual(ids.filter((id) => !TREE.some((r) => r[0] === id)), ['vaike', 'koik']);
  const next = new Set();
  for (const [id, st] of Object.entries(STEPS)) {
    assert.deepEqual((st.src || []).filter((k) => !SOURCES[k]), [], id);
    if (st.flight) assert.ok(DEMOS[st.flight], `${id}: no example flight ${st.flight}`);
    for (const n of st.more) assert.ok(CHAIN[n - 1], `${id}: no explanation ${n}`);
    for (const on of typeof st.next === 'function' ? [true, false].flatMap((noticed) => st.next({ ...a, noticed })) : st.next || []) { next.add(on); assert.equal(WAY_TO[on].at(-1), id, `${on} does not follow ${id}`); }
    // an ending says what can go otherwise: the examples are not all that can happen
    if (st.end) assert.ok(st.other, `${id}: nothing said about other outcomes`);
  }
  assert.deepEqual(ids.filter((id) => !next.has(id)), ['start', 'koik']);
  // every explanation opens under some step
  for (const c of CHAIN) assert.ok(Object.values(STEPS).some((s) => s.more.includes(c.n)), `explanation ${c.n} opens nowhere`);
  assert.equal(WAYS.length, 6);
});

test('every figure of the drone comparison names who states it, and every source exists', async () => {
  const { MODELS, modelSources } = await import('../src/content/models.js');
  for (const m of MODELS) {
    for (const key of ['speed', 'range', 'warhead', 'price']) {
      const f = m[key];
      if (!f) continue;
      // a phrase may stand in place of a number («lõhkepead ei ole»), but then it is a phrase and carries no range
      if (f.v == null) assert.ok(/[a-zõäöü]{4}/.test(f.text || '') && f.lo == null, `${m.id}.${key}: no value and no phrase`);
      else assert.equal(typeof f.v, 'number', `${m.id}.${key}: the value is not a number`);
      assert.ok(f.who && f.who.length > 3, `${m.id}.${key}: no source named`);
      if (f.lo != null) assert.ok(f.lo < f.v, `${m.id}.${key}: the lower end is not below the value`);
    }
    if (m.span) assert.ok(m.sizeWho, `${m.id}: a size without a source`);
    // an estimated dimension is drawn dashed and must be called an estimate where its source is named
    if (m.sizeEst) assert.ok(/hinnang/.test(m.sizeWho) && /hinnang/.test(m.planWho || ''), `${m.id}: an estimated size not called an estimate`);
    assert.ok(['ua', 'ru', 'def'].includes(m.origin), `${m.id}: origin ${m.origin}`);
  }
  assert.deepEqual(modelSources().filter((k) => !SOURCES[k]), []);
  // the two Ukrainian types that were identified after falling in Finland and Lithuania are in the comparison
  for (const id of ['an196', 'fp1', 'geran2']) assert.ok(MODELS.find((m) => m.id === id), id);
});

test('each own outline of a model is exactly as long and as wide as its stated size, and says what it rests on', async () => {
  const { MODELS } = await import('../src/content/models.js');
  const { planExtent } = await import('../src/app/planform.js');
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  for (const m of MODELS.filter((x) => x.plan)) {
    assert.ok(m.span && m.length, `${m.id}: an outline without a stated size`);
    assert.ok(m.planWho && m.planWho.length > 10, `${m.id}: the outline does not say what it rests on`);
    const [x0, x1, y1] = planExtent(m);
    assert.ok(near(x0, 0) && near(x1, 1), `${m.id}: the outline runs from ${x0} to ${x1} of the length, not 0 to 1`);
    assert.ok(near(y1, 0.5), `${m.id}: the outline reaches ${y1} of the span from the centre line, not 0.5`);
  }
});

test('every part of the blueprint has a text, and its sources exist', async () => {
  const { PARTS } = await import('../src/content/mechanism.js');
  assert.deepEqual(PARTS.map((p) => p.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  for (const p of PARTS) assert.ok(p.html.length > 40, p.id);
  assert.deepEqual(PARTS.flatMap((p) => p.src).filter((k) => !SOURCES[k]), []);
});

test('every number of the simulation is either sourced or an assumption', async () => {
  const { PARAMS } = await import('../src/sim/rules.js');
  for (const [k, p] of Object.entries(PARAMS)) assert.ok(p.basis === 'allikas' || p.basis === 'oletus', `${k}: ${p.basis}`);
});

test('every block on the neighbouring countries names sources that exist', async () => {
  const { NEIGHBOURS } = await import('../src/content/neighbours.js');
  assert.equal(NEIGHBOURS.countries.length, 4);
  for (const c of NEIGHBOURS.countries) {
    assert.ok(c.src.length > 0, c.id);
    for (const k of c.src) assert.ok(SOURCES[k], `${c.id}: source ${k} is missing`);
  }
});

test('every shoot-down names sources that exist and has a known result', async () => {
  const { SHOOTDOWNS, DEFENCE } = await import('../src/content/defence.js');
  for (const x of SHOOTDOWNS) {
    assert.ok(x.result === 'alla' || x.result === 'mööda', x.id);
    for (const k of x.src) assert.ok(SOURCES[k], `${x.id}: source ${k} is missing`);
  }
  const { defenceSources } = await import('../src/content/defence.js');
  for (const k of defenceSources()) assert.ok(SOURCES[k], `source ${k} is missing`);
  assert.ok(!JSON.stringify(DEFENCE).includes('TODO'), 'a text of the defence topic is unfinished');
});

test('no text names a menu that the page does not have', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const dirs = ['src/content', 'src/app'];
  const names = new Set(Object.values(MENU_LABEL));
  for (const d of dirs) for (const f of readdirSync(new URL(`../${d}/`, import.meta.url)).filter((n) => n.endsWith('.js'))) {
    const text = readFileSync(new URL(`../${d}/${f}`, import.meta.url), 'utf8');
    for (const m of text.matchAll(/menüüst «([^»]+)»/g)) assert.ok(names.has(m[1]), `${d}/${f} names the menu «${m[1]}»`);
  }
});

test('photos: public domain, CC0, CC BY 4.0 or CC BY-SA 4.0 with a note of changes, a Commons file page, the image present, and every mapped key known', async () => {
  const { existsSync } = await import('node:fs');
  const { PHOTOS, CLASS_PHOTO, MODEL_PHOTO, LAYER_PHOTO } = await import('../src/content/photos.js');
  const { TYPES } = await import('../src/content/dronetypes.js');
  const { MODELS } = await import('../src/content/models.js');
  const { LAYERS } = await import('../src/content/defence.js');
  for (const [k, p] of Object.entries(PHOTOS)) {
    assert.ok(['Public domain', 'CC0', 'CC BY 4.0', 'CC BY-SA 4.0'].includes(p.licence), `${k}: licence ${p.licence}`);
    // CC BY and CC BY-SA ask for the author and a note of what was changed
    if (/^CC BY/.test(p.licence)) assert.ok(p.credit && p.changed, `${k}: CC BY without the author or the changes`);
    // the lightbox opens the 1280 px copy, which the build copies to the site
    assert.ok(existsSync(new URL(`../src/content/img/large/${p.file}`, import.meta.url)), `${k}: no large copy of ${p.file}`);
    assert.match(p.page, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, k);
    assert.ok(existsSync(new URL(`../src/content/img/${p.file}`, import.meta.url)), `${k}: ${p.file} missing`);
    assert.ok(p.caption && p.alt && p.credit, k);
  }
  const used = [...Object.values(CLASS_PHOTO), ...Object.values(MODEL_PHOTO), ...Object.values(LAYER_PHOTO)].flat();
  for (const k of used) assert.ok(PHOTOS[k], `unknown photo ${k}`);
  for (const name of Object.keys(CLASS_PHOTO)) assert.ok(TYPES.some((t) => t.name === name), `class ${name}`);
  for (const id of Object.keys(MODEL_PHOTO)) assert.ok(MODELS.some((m) => m.id === id), `model ${id}`);
  for (const id of Object.keys(LAYER_PHOTO)) assert.ok(LAYERS.some((l) => l.id === id), `layer ${id}`);
  const imported = (await import('node:fs')).readFileSync(new URL('../src/app/photos.js', import.meta.url), 'utf8');
  for (const p of Object.values(PHOTOS)) assert.ok(imported.includes(`img/${p.file}'`), `${p.file} not imported in src/app/photos.js`);
});

test('glossary terms and safety texts name sources that exist, and their buttons lead to a topic or pane that exists', async () => {
  const { GLOSSARY, GLOSSARY_TEXT } = await import('../src/content/glossary.js');
  const { SAFETY } = await import('../src/content/safety.js');
  for (const g of GLOSSARY) {
    for (const k of g.src || []) assert.ok(SOURCES[k], `${g.id}: source ${k} is missing`);
    if (g.topic) assert.ok(TOPICS.some((t) => t.id === g.topic), `${g.id}: unknown topic ${g.topic}`);
    if (g.pane) assert.ok(GLOSSARY_TEXT.pane[g.pane.split('#')[0]], `${g.id}: unknown pane ${g.pane}`);
  }
  for (const [k, x] of Object.entries(SAFETY)) for (const s of x.src || []) assert.ok(SOURCES[s], `SAFETY.${k}: source ${s} is missing`);
});

test('scripts avoid what Safari 15 cannot run: regular-expression lookbehind and color-mix() in inline SVG', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  const files = (dir) => readdirSync(new URL(dir, import.meta.url), { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? files(`${dir}${e.name}/`) : e.name.endsWith('.js') ? [`${dir}${e.name}`] : []));
  for (const f of files('../src/')) {
    const text = readFileSync(new URL(f, import.meta.url), 'utf8');
    assert.ok(!/\(\?<[!=]/.test(text), `${f} uses a lookbehind, which Safari before 16.4 cannot parse`);
    assert.ok(!/color-mix\(/.test(text), `${f} uses color-mix(), which Safari before 16.2 ignores`);
  }
});

test('every record that a click looks up by id has an id of its own', async () => {
  // The panel finds a record with find(x => x.id === …), so a repeated id opens the first record for both marks.
  const lists = [['abroad', 'ABROAD'], ['incidents', 'INCIDENTS'], ['places', 'PLACES'], ['models', 'MODELS'], ['glossary', 'GLOSSARY'],
    ['defence', 'SHOOTDOWNS'], ['defence', 'LAYERS'], ['ruattacks', 'ATTACKS'], ['uastrikes', 'UA_STRIKES']];
  for (const [file, name] of lists) {
    const list = (await import(`../src/content/${file}.js`))[name];
    assert.ok(Array.isArray(list) && list.length, `${file}.js exports the list ${name}`);
    const seen = new Set(), twice = [];
    for (const { id } of list) { if (seen.has(id)) twice.push(id); seen.add(id); }
    assert.deepEqual(twice, [], `${name}: repeated ids`);
  }
});

test('«Viimati lisatud»: newest first, three on the first view, the latest incident named, every link leads somewhere', async () => {
  const { UPDATES } = await import('../src/content/updates.js');
  const { ABROAD } = await import('../src/content/abroad.js');
  const { INCIDENTS } = await import('../src/content/incidents.js');
  const { COMPARE, MODELS } = await import('../src/content/models.js');
  const { DEFENCE } = await import('../src/content/defence.js');
  const { UKRAINE, UA_PLACES } = await import('../src/content/ukraine.js');
  const { CONTROL } = await import('../src/content/control.js');
  const { AIRWAR_TEXT } = await import('../src/content/airwar.js');
  const { FRONT_TEXT } = await import('../src/content/front.js');
  const { GULF_COUNT, GULF_SHORE, GULF_TARGETS_INTRO } = await import('../src/content/gulf.js');
  const texts = JSON.stringify([CONTROL, AIRWAR_TEXT, FRONT_TEXT, GULF_TARGETS_INTRO, GULF_COUNT, GULF_SHORE]);
  const { SCENARIOS: flights } = await import('../src/content/text.js');
  const iso = (d) => d.split('.').reverse().join('-');
  const has = (list, id) => list.some((x) => x.id === id);
  const dates = UPDATES.items.map((x) => iso(x.date));
  assert.deepEqual(dates, [...dates].sort().reverse());
  assert.equal(UPDATES.items.filter((x) => x.first).length, 3);
  const modes = { tyybid: COMPARE.modes, torje: DEFENCE.modes, ukraina: UKRAINE.modes.filter((x) => x.topic === 'ukraina'), nafta: UKRAINE.modes.filter((x) => x.topic === 'nafta') };
  for (const x of UPDATES.items) {
    if (!x.go) { assert.ok(!x.first, x.t); continue; }
    const [kind, id] = x.go.split(':'), part = id.split('/');
    const ok = kind === 'pane' ? id === 'ohuteavitus' : kind === 'abroad' ? has(ABROAD, id) : kind === 'incident' ? has(INCIDENTS, id) : kind === 'kaart' ? has(MAPS, id)
      : kind === 'teema' ? has(TOPICS, id) : kind === 'lend' ? has(flights, id) : kind === 'place' ? part[0] === 'ukraina' && has(UA_PLACES, part[1])
        : kind === 'mode' && has(modes[part[0]] || [], part[1]) && (!part[2] || has(MODELS, part[2]) || /^cls-[0-8]$/.test(part[2]) || (part[1] === 'juht' && CONTROL.panel[part[2].replace('ctl-', '')]));
    assert.ok(ok, x.go);
    // the words to which a link scrolls stand in the text; a changed text would otherwise leave the reader searching
    if (x.see) assert.ok(texts.includes(x.see), x.see);
  }
  // an incident on the maps that is newer than everything in the list means that the list was forgotten
  const latest = ABROAD.reduce((a, b) => (b.date > a.date ? b : a));
  assert.ok(UPDATES.items.some((x) => x.go === 'abroad:' + latest.id) || latest.date < dates.at(-1), `missing: ${latest.id}, ${latest.date}`);
});

test('every mark of an incident in Estonia stands inside Estonia\'s airspace', async () => {
  const fs = await import('node:fs');
  const { INCIDENTS } = await import('../src/content/incidents.js');
  const ring = JSON.parse(fs.readFileSync(new URL('../data/geo.json', import.meta.url), 'utf8')).airspace.ring;
  const inside = ([x, y]) => { let s = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [c, d] = ring[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) s = !s; } return s; };
  for (const inc of INCIDENTS) for (const pin of inc.pins) assert.ok(inside(pin.p), `${inc.id} ${pin.p}`);
});

test('two entries of the list of additions never share an address, so that each link reaches its own words', async () => {
  const { UPDATES, addressOf } = await import('../src/content/updates.js');
  const seen = new Map();
  for (const x of UPDATES.items.filter((y) => y.see)) { const a = addressOf(x); assert.ok(!seen.has(a), `${x.t} / ${seen.get(a)}`); seen.set(a, x.t); assert.ok(a.endsWith('|' + x.see)); }
});

test('a card on the map of Europe that leads on names an incident and a shootdown that exist', async () => {
  const { ABROAD_MORE } = await import('../src/content/abroad-more.js');
  const { ABROAD } = await import('../src/content/abroad.js');
  const { SHOOTDOWNS } = await import('../src/content/defence.js');
  for (const [id, x] of Object.entries(ABROAD_MORE)) { assert.ok(ABROAD.some((a) => a.id === id), id); assert.ok(SHOOTDOWNS.some((s) => x.go === 'mode:torje/alla/' + s.id), x.go); assert.ok(x.t); }
});

test('the accusations stand in the order of their dates, and each has a source', async () => {
  const { CLAIMS } = await import('../src/content/claims.js');
  const { SOURCES } = await import('../src/content/sources.js');
  for (let i = 1; i < CLAIMS.length; i++) assert.ok(CLAIMS[i - 1].date <= CLAIMS[i].date, CLAIMS[i].id);
  for (const c of CLAIMS) for (const k of c.src || []) assert.ok(SOURCES[k], c.id + ' ' + k);
});

test('oil and the budget: yearly sums of the strikes, no value in the gap, shares that fit their status', async () => {
  const { BUDGET_SHARE, OIL, OIL_HITS } = await import('../src/content/oil.js');
  const { SOURCES } = await import('../src/content/sources.js');
  const { UKRAINE } = await import('../src/content/ukraine.js');
  const sum = (y) => OIL.filter((r) => r.month.startsWith(y)).reduce((a, r) => a + r.hits, 0);
  assert.equal(sum('2024'), OIL_HITS[2024]); assert.equal(sum('2025'), OIL_HITS[2025]);
  assert.ok(sum('2026') <= OIL_HITS[2026], 'December 2026 is not drawn');
  assert.deepEqual(OIL.filter((r) => r.runs == null).map((r) => r.month), ['2026-09', '2026-10']);
  for (const r of OIL) assert.ok(r.runs == null || (r.runs > 3 && r.runs < 6), r.month);
  for (const k of ['oil', 'war']) { assert.equal(BUDGET_SHARE[k].length, 9); assert.deepEqual(BUDGET_SHARE[k].filter((x) => x.is === 'part').map((x) => x.year), [2026]); }
  for (const m of UKRAINE.modes) { assert.ok(UKRAINE.hint[m.id] && UKRAINE.note[m.id], m.id); for (const s of UKRAINE.overview[m.id].src) assert.ok(SOURCES[s], s); }
  assert.ok(!JSON.stringify(UKRAINE).includes('AJUTINE'));
});

test('every kind of bar has a colour in the styles, and no Russian drone is violet', async () => {
  const fs = await import('node:fs');
  const css = fs.readFileSync(new URL('../src/page/style.css', import.meta.url), 'utf8');
  const { BUDGETS } = await import('../src/content/defence.js');
  const { MODELS } = await import('../src/content/models.js');
  for (const side of new Set([...BUDGETS.rows.map((r) => r.side), ...MODELS.map((m) => m.origin)])) assert.match(css, new RegExp(`svg\\.cmp \\.bar\\.${side}[,{]`), side);
  for (const rule of css.match(/\.bar\.ru[\w-]*[^{}]*\{[^}]*\}/g)) assert.ok(!rule.includes('--violet') || rule.includes('.bar.ua'), rule);
});

test('labels for a phone fit its width', async () => {
  const { CLAIMS } = await import('../src/content/claims.js');
  const { UKRAINE } = await import('../src/content/ukraine.js');
  for (const c of CLAIMS) assert.ok(c.short && c.short.length <= 34, `${c.id}: ${c.short}`);
  assert.ok(UKRAINE.oil.runsNarrow.every((x) => x.length <= 36));
});

test('the calendar of port strikes agrees with the incidents and with the numbers in its text', async () => {
  const { CALENDAR, OBLAST_DAYS, OTHER_DAYS, PORT_NIGHTS, PORT_UNTIL } = await import('../src/content/portnights.js');
  const { INCIDENTS } = await import('../src/content/incidents.js');
  const { UKRAINE } = await import('../src/content/ukraine.js');
  const nights = PORT_NIGHTS.map((n) => n.date), ee = INCIDENTS.map((n) => n.date).filter((d) => d >= '2026-03');
  assert.deepEqual(nights, [...new Set(nights)].sort());
  assert.ok(nights.at(-1) <= PORT_UNTIL);
  assert.deepEqual(OBLAST_DAYS.filter((d) => nights.includes(d)), [], 'a day stands in both lists');
  for (const n of [...PORT_NIGHTS, ...Object.values(OTHER_DAYS)]) assert.deepEqual(n.src.filter((k) => !SOURCES[k]), []);
  for (const n of PORT_NIGHTS) assert.ok(CALENDAR.ports[n.where], n.date);
  // an incident without a port strike has its own words, and drones were reported over the oblast on that day too
  const alone = ee.filter((d) => !nights.includes(d));
  assert.deepEqual(Object.keys(OTHER_DAYS).sort(), alone);
  assert.ok(alone.every((d) => OBLAST_DAYS.includes(d)));
  assert.equal(PORT_NIGHTS.filter((n) => n.claim && !ee.includes(n.date)).length, 2);   // «millest kahe kohta on ainult Ukraina teade»
  // the sentence above the calendar counts the same days
  assert.deepEqual([ee.length, ee.length - alone.length, nights.length - (ee.length - alone.length)], [9, 6, 9]);
  assert.match(UKRAINE.hint.loogid, /üheksal päeval\. Kuuel neist.*Üheksal rünnakupäeval, millest kahe kohta/);
});

test('every view outside the map «Eesti» says in the header where its events lie', async () => {
  const { WHERE } = await import('../src/content/menus.js');
  const { DEFENCE } = await import('../src/content/defence.js');
  const { UKRAINE } = await import('../src/content/ukraine.js');
  const keys = [...MAPS.filter((m) => m.id !== 'eesti').map((m) => 'kaart:' + m.id), ...TOPICS.filter((t) => !['torje', 'nafta'].includes(t.id)).map((t) => 'teema:' + t.id),
    ...DEFENCE.modes.map((m) => 'teema:torje/' + m.id), ...UKRAINE.modes.filter((m) => m.topic === 'nafta').map((m) => 'teema:nafta/' + m.id)];
  assert.deepEqual(keys.filter((k) => !WHERE[k]), []);
  // no line is left over from a view that is gone
  assert.deepEqual(Object.keys(WHERE).filter((k) => !keys.includes(k) && !SCENARIOS.some((x) => 'lend:' + x.id === k)), []);
});
