import fs from 'node:fs';
import { makeWorld } from '../src/sim/world.js';
export const geo = JSON.parse(fs.readFileSync(new URL('../data/geo.json', import.meta.url), 'utf8'));
export const world = makeWorld(geo);
