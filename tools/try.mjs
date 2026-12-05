// Print what a scenario does: node tools/try.mjs <name> [seed] [count]
import fs from 'node:fs';
import { makeWorld } from '../src/sim/world.js';
import { runScenario } from '../src/sim/sim.js';
import { buildScenario } from '../src/sim/scenarios.js';
const geo = JSON.parse(fs.readFileSync(new URL('../data/geo.json', import.meta.url), 'utf8'));
const world = makeWorld(geo);
const [name = 'wave', seed = '1', count = '40'] = process.argv.slice(2);
const t0 = performance.now();
const run = runScenario(world, buildScenario(name, { seed: Number(seed), count: Number(count) }));
const ms = performance.now() - t0;
const hm = (t) => String(Math.floor(t / 3600)).padStart(2, '0') + ':' + String(Math.floor(t % 3600 / 60)).padStart(2, '0');
const quiet = new Set(['launch', 'jam', 'spoof', 'destroyed', 'hit-target', 'reseek', 'wander', 'damaged']);
for (const e of run.events) {
  if (name === 'wave' && quiet.has(e.type)) continue;
  const { t, type, drone, p, ...rest } = e;
  console.log(hm(t), type.padEnd(15), drone == null ? '  ' : String(drone).padStart(2), p ? p.map((v) => v.toFixed(2)).join(',') : '', JSON.stringify(rest));
}
console.log(run.stats, 'frames', run.frames.length, ms.toFixed(0) + ' ms');
