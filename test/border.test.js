import test from 'node:test';
import assert from 'node:assert/strict';
import { assess } from '../src/app/border.js';

test('the forest hides a low drone and a higher one clears it', () => {
  const low = assess([7, 10.5], 80, 30);
  assert.equal(low.seen, false); assert.equal(low.hiddenBy, 'mets');
  assert.equal(assess([7, 10.5], 300, 30).seen, true);
});

test('through the gap in the forest, only the curvature of the Earth hides a drone', () => {
  // due east of the radar, 42.5 km away: a 30 m antenna sees down to about 23 m there
  const low = assess([23, 2], 20, 30);
  assert.equal(low.seen, false); assert.equal(low.hiddenBy, 'horisont');
  assert.equal(assess([23, 2], 40, 30).seen, true);
  assert.equal(assess([23, 2], 20, 60).seen, true, 'a higher antenna sees farther');
});

test('firing sectors of the gun', () => {
  assert.equal(assess([3, 3], 80, 30).fire, 'vene', 'east of the gun');
  assert.equal(assess([-4, 6], 80, 30).fire, 'kula', 'north-west, towards the village');
  assert.equal(assess([-3, -2], 80, 30).fire, 'lubatud', 'south-west');
  assert.equal(assess([12, 12], 80, 30).fire, 'kaugel');
});
