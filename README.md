# Droonide lennumudel

An educational model, in Estonian, of the Ukrainian long-range drones that have
strayed into Estonian airspace in 2026. It is an independent work that stands
on its own: it names its sources directly and does not refer to any other
page. It started from the author's earlier page «Ukraina droonid Eesti
õhuruumis», which is kept as `reference/page.html` for development only; the
incident lists and the source list were copied from it by a script.

The model has four views, from wide to narrow. **Euroopa** shows drone
incidents in countries that are not at war, 2022–2026. **Regioon** shows the
route from Ukraine to the targets on the Gulf of Finland on a globe. **Eesti**
shows the eight named incidents and the timeline of 2026. **Piiriala** is an
invented piece of border in three dimensions, which shows what a radar sees
from its antenna and why a gun may not fire in some directions. On the Regioon
and Eesti views a simulation flies drones: single flights that each show one
fault, a reconstruction of 11 November, and a free run of 40 drones. Two
further entries of the «Näita» menu use the Regioon view. **Süüdistused** shows
Russia's claim that Estonia opened its airspace, and the answers to it, as a
timeline of 14 entries. **28. juuli 2025, Vilnius** is a reconstruction of a
Russian-type drone that flew from Belarus across Lithuania, for comparison.

The model was made by AI (Claude, Anthropic) on my request, from public
sources. No specialist has reviewed it. It is an independent visualisation and
is not material of the Ministry of Defence or of the Defence Forces.

## What the simulation is and is not

Every rule of the simulation names its origin in `src/sim/rules.js`: a
statement of the minister or of the Defence Forces (`allikas`), background
(`taust`), or an assumption of this model (`oletus`). The page shows the same
list under «Reeglid». Real drone routes, radar positions and air defence
positions are not published, and the model does not contain them.

A run is therefore an illustration of mechanisms. The numbers that decide how
often a drone strays are assumptions, so the share of drones that enter
Estonia in a run is not an estimate and must not be quoted as one.

## Layout

- `src/sim/`: the simulation, with no dependency on a browser or a renderer. A
  fixed time step and a seeded random generator make every run repeatable.
  `sim.js` runs a scenario to its end and returns a recording; the page plays
  the recording back.
- `src/app/`: the page. `mapview.js` draws with MapLibre GL JS, `border.js`
  draws the border scene with three.js. A second renderer (CesiumJS, for
  example) would replace these two files and reuse everything else.
- `src/content/`: Estonian text. `incidents.js`, `abroad.js`, `alert.js`,
  `claims.js` and `sources.js` are copied from the reference page by
  `tools/extract-content.cjs`.
- `data/geo.json`: map data, written by `tools/build-data.mjs`.
- `test/`: tests of the simulation and of the border scene's verdicts.
- `vendor-dl/`: libraries, fonts and their licences for the self-hosted build.

## Commands

Run the tests:

```
npm test
```

Success ends with `pass 41` and `fail 0`.

Build the page:

```
npm run build
```

Success prints `built dist/droonide-lennumudel.html ... and site/index.html`.
`dist/droonide-lennumudel.html` is the page for the claude.ai artifact; it
loads MapLibre GL JS and three.js from cdnjs and jsDelivr. `site/` is the same
page with every file local, so that a visitor's browser contacts no other
host.

View the self-hosted build at http://127.0.0.1:8765/:

```
npm run serve
```

Print the events of one scenario, or the outcome shares of the free run over
many seeds:

```
node tools/try.mjs segamine
node tools/sweep.mjs 40 40
```

Rebuild the map data. The first command downloads the raw inputs into
`data/raw/`, which is not committed; it sends 16 requests to Nominatim, 1.5 s
apart.

```
node tools/fetch-raw.mjs
npm run data
```

## Map data

Coastlines, lakes and countries come from Natural Earth (public domain). The
boundary of Estonia, which includes the territorial sea, and the 15 counties
come from OpenStreetMap through Nominatim (© OpenStreetMap contributors,
ODbL). Natural Earth alone is too coarse here: it puts the centre of Narva on
the Russian side of the border.

## Known limits

- MapLibre GL JS is pinned to 5.24.1. Version 6 ships as ES modules with a
  separate worker file, which needs one more published file under the
  artifact's content security policy. I have not tried that.
- The claude.ai artifact published on 2026-12-05 is no longer updated. The
  build still writes `dist/droonide-lennumudel.html` in the artifact's format.
- The reader cannot move the map outside the area that the model describes,
  nor zoom out beyond the widest view. `maxBounds` of MapLibre does not work on
  the globe projection, so `mapview.js` clamps the camera itself.
- The path of 11 November follows the reference page's approximate line,
  moved by up to 6 km so that it crosses the border once.
- The reconstruction of 28 July 2025 has no radar track behind it. Its path
  is three straight segments between the places that the sources name, and
  the place of the border crossing is an assumption.
- Beside a slow drone a fighter flies a racetrack that travels with the
  drone. The speed, the leg length and the turn radius are assumptions; no
  source describes the pattern that the pilots flew.
- The sound is synthesised in the browser (`src/app/sound.js`) and is off until
  the reader turns it on. It is no recording of any drone. Pitch, timbre and
  the distance at which a drone stops being audible are assumptions.
- Text labels on the map are DOM elements and do not avoid each other. Labels
  appear by zoom level instead.

## Licences of third-party files

- MapLibre GL JS: BSD 3-Clause, `vendor-dl/licenses/maplibre-gl-LICENSE.txt`.
- three.js and OrbitControls: MIT, `vendor-dl/licenses/three.js-LICENSE.txt`.
- Bricolage Grotesque, JetBrains Mono and Literata: SIL Open Font License 1.1,
  `vendor-dl/licenses/*-OFL.txt`.
