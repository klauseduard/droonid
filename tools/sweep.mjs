// Outcome shares of the free run over many seeds: node tools/sweep.mjs [seeds] [count]
import fs from 'node:fs';
import { makeWorld } from '../src/sim/world.js';
import { runScenario } from '../src/sim/sim.js';
import { waveScenario } from '../src/sim/scenarios.js';
const world = makeWorld(JSON.parse(fs.readFileSync(new URL('../data/geo.json', import.meta.url), 'utf8')));
const seeds = Number(process.argv[2] || 30), count = Number(process.argv[3] || 40);
const sum = {}; let ms = 0; const perSeed = [];
for (let s = 1; s <= seeds; s++) {
  const t0 = performance.now();
  const r = runScenario(world, waveScenario({ seed: s, count }));
  ms += performance.now() - t0;
  for (const [k, v] of Object.entries(r.stats)) sum[k] = (sum[k] || 0) + v;
  perSeed.push(r.stats.enteredEE + '/' + r.stats.endedInEE);
}
const n = seeds * count;
console.log('per drone:', Object.fromEntries(['hitTarget', 'destroyedByRussia', 'crashed', 'shotDown', 'left', 'stillFlying', 'enteredEE', 'endedInEE'].map((k) => [k, (sum[k] / n).toFixed(3)])));
console.log('per run: alerts', (sum.alerts / seeds).toFixed(2), 'minutes in EE', (sum.minutesInEE / seeds).toFixed(1), 'hours', (sum.endT / seeds / 3600).toFixed(1), 'ms', (ms / seeds).toFixed(0));
console.log('entered/ended in EE by seed:', perSeed.join(' '));
