#!/usr/bin/env node
// Download the raw inputs of tools/build-data.mjs into data/raw/ (not committed). Run with: node tools/fetch-raw.mjs
//
//   Natural Earth 1:10m lakes                    public domain, https://www.naturalearthdata.com
//   Natural Earth 1:10m admin-1 regions (41 MB)  public domain; the Leningrad oblast and Ukraine's regions are used
//   VIINA territorial control (35 MB zip) and the cells of Ukraine's populated places (32 MB), ODbL 1.0,
//                                                https://github.com/zhukovyuri/VIINA; only the latest day is kept
//                                                (needs the system command unzip)
//   OpenStreetMap boundary of Estonia (relation 79510) and of the 15 counties, through Nominatim
//                                                © OpenStreetMap contributors, ODbL 1.0
// Nominatim allows one request per second; this script waits 1.5 s between requests. Existing files are kept.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import readline from 'node:readline';
import { COUNTIES } from './county-names.mjs';

const RAW = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/raw');
const UA = 'droonid-data-build/0.1 (educational map model)';
const NE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';
const NOMINATIM = 'https://nominatim.openstreetmap.org/search?format=jsonv2&polygon_geojson=1&limit=1';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url, file) {
  const out = path.join(RAW, file);
  if (fs.existsSync(out) && fs.statSync(out).size > 100) { console.log('have', file); return false; }
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  console.log('got ', file, fs.statSync(out).size, 'bytes');
  return true;
}

fs.mkdirSync(RAW, { recursive: true });
await get(NE + 'ne_10m_lakes.geojson', 'ne_10m_lakes.geojson');
await get(NE + 'ne_10m_admin_1_states_provinces.geojson', 'ne_10m_admin_1_states_provinces.geojson');
// VIINA: the daily control status of every populated place in Ukraine. The yearly table is 800 MB unpacked; only the
// rows of its latest day are kept, in viina-control-latest.csv.
const VIINA = 'https://raw.githubusercontent.com/zhukovyuri/VIINA/master/Data/';
await get(VIINA + 'gn_UA_tess.geojson', 'viina-gn_UA_tess.geojson');
const year = new Date().getUTCFullYear();
if (await get(VIINA + `control_latest_${year}.zip`, 'viina-control.zip') || !fs.existsSync(path.join(RAW, 'viina-control-latest.csv'))) {
  // streamed line by line: the unpacked table is too large for one string
  const unzip = spawn('unzip', ['-p', path.join(RAW, 'viina-control.zip')]);
  let header = null, last = '', keep = [];
  for await (const line of readline.createInterface({ input: unzip.stdout, crlfDelay: Infinity })) {
    if (!header) { header = line; continue; }
    const date = line.split(',', 2)[1];
    if (date > last) { last = date; keep = []; }
    if (date === last) keep.push(line);
  }
  fs.writeFileSync(path.join(RAW, 'viina-control-latest.csv'), [header, ...keep].join('\n') + '\n');
  console.log('kept VIINA day', last, keep.length, 'places');
}
if (await get(NOMINATIM + '&country=Estonia&featureType=country&polygon_threshold=0.0003', 'osm-ee.json')) await sleep(1500);
for (const c of COUNTIES) {
  const q = encodeURIComponent(c + ' maakond');
  if (await get(`${NOMINATIM}&county=${q}&country=Estonia&polygon_threshold=0.001`, `osm-county-${c}.json`)) await sleep(1500);
}
