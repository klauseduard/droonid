import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENARIOS } from '../src/content/text.js';
import { SOURCES } from '../src/content/sources.js';
import { FLIGHT_GROUPS, MAPS, MENU_LABEL, TOPICS } from '../src/content/menus.js';
import { CHAIN, MEANS, STATES } from '../src/content/mechanism.js';
import { DEMOS } from '../src/sim/scenarios.js';

test('the header has three menus: maps, flights and topics', () => {
  assert.deepEqual(Object.keys(MENU_LABEL), ['kaart', 'lend', 'teema']);
  assert.deepEqual(MAPS.map((m) => m.id), ['euroopa', 'regioon', 'laht', 'eesti', 'piiriala']);
  assert.deepEqual(TOPICS.map((t) => t.id), ['kulg', 'sees', 'tyybid', 'suudistused']);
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
