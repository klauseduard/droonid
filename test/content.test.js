import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENARIOS } from '../src/content/text.js';
import { SOURCES } from '../src/content/sources.js';
import { TOPICS } from '../src/content/reading.js';
import { CHAIN, MEANS, STATES } from '../src/content/mechanism.js';
import { DEMOS } from '../src/sim/scenarios.js';

test('the reading view has its four topics, and they are no longer in the menu of the map', () => {
  assert.deepEqual(TOPICS.map((t) => t.id), ['mehhanism', 'tyybid', 'suudistused', 'soome']);
  const menu = new Set(SCENARIOS.map((s) => s.id));
  for (const id of ['suudistused', 'tyybid']) assert.ok(!menu.has(id), `${id} is still in the menu «Näita»`);
});

test('every state of the inside view is a demo flight of the map, and each opens with the same label', () => {
  for (const st of STATES) {
    assert.ok(DEMOS[st.id], `${st.id} is not a demo flight`);
    const sc = SCENARIOS.find((s) => s.id === st.id);
    assert.ok(sc && sc.label, `${st.id} has no entry in the menu`);
  }
  assert.deepEqual(STATES.map((s) => s.id), ['plaan', 'seadistus', 'segamine', 'voltsimine', 'tabamus']);
});

test('every source that the topic on navigation cites is in the list of sources', () => {
  const keys = [...CHAIN.flatMap((c) => c.src), ...MEANS.flatMap((m) => m.src)];
  assert.deepEqual(keys.filter((k) => !SOURCES[k]), []);
  assert.deepEqual(CHAIN.map((c) => c.n), [1, 2, 3, 4, 5, 6]);
});
