# Droonide lennumudel

An interactive overview, in Estonian, of the Ukrainian long-range drones that have
strayed into Estonian airspace in 2026. It is an independent work that stands
on its own: it names its sources directly and does not refer to any other
page. It started from the author's earlier page «Ukraina droonid Eesti
õhuruumis». A snapshot of that page is kept locally as `reference/page.html`
and is not part of this repository. `tools/extract-content.cjs` copied the
incident lists and the source list from it into `src/content/`, which is
committed, so the page builds without the snapshot.

The header has three menus. Each lists the Estonian story and what explains it
first, and the background after the heading «Taust». **Kaardid** holds the map
views: Eesti, Soome laht and Regioon, then Euroopa and Ukraina ja
Venemaa under «Taust». **Euroopa** shows drone incidents in countries that are not at war,
2022–2026, and some missiles and ships hit by drones; a chosen incident opens
in a box over the map that the reader can drag aside. **Ukraina ja Venemaa**
shows the occupied area of Ukraine and the air war between the two countries,
measured the same way for both sides: one mark per region of the defending
country, coloured by the attacker and sized by the days, of the 61 from
1 October to 30 November 2026, on which the defending side's own reports name
the attacker's weapons over it. For Ukraine these are the Air Force's real-time
posts, which place a Russian drone or missile over an oblast; for Russia, the
Ministry of Defence's statements that it shot Ukrainian drones down over a
region. A chart sets the days against the distance from the other side's held
land, and a section on what the strikes hit gives figures from independent
sources (OHCHR, the UN Commission of Inquiry, WHO, UNESCO), each checked against
the original. The arrows that measured where Russia's attacks come from against
where Ukraine's reach are gone from this map; Russia's launch directions remain
on **Regioon**, which shows the route from Ukraine to the targets on the Gulf
of Finland on a globe, and **Soome laht** the targets themselves and the
incidents in Finland; a click on a Finnish mark shows Finland's position in
the panel. **Eesti** shows eight named incidents and their timeline: the seven of 2026
and the Aakre crash, which the minister's post lists among them and public
sources date to 24 August 2025; the timeline gives it a segment of its own.
**Radar ja kahur** (a topic) is an invented piece of border, with two questions: what a radar
sees (mode «Radar»), and where a gun may fire (mode «Kahur»). A 3D overview
places the radar, the forest, the gun and the villages; below it, a 2D figure
explains the mode: a cross-section from the radar in the drone's direction,
with the ground falling away with the Earth's curve, the forest, the line of
sight and the zone the radar cannot see; or a plan of the gun's surroundings
with the forbidden directions and where a missed shell would fall, and the
shell's path from the side. Guided steps set the decisive states, and a test
checks that each step shows what its sentence says. The geometry and both
rules are in `src/sim/borderzone.js`, shared by the scene, the figures and the
tests; the view works with the figures alone when WebGL is unavailable.

**Lennud** holds the simulated flights: five demo flights that each show one
fault, four reconstructions that follow their sources step by step (11 November
2026, the shoot-down of 19 May 2026 over Põltsamaa, and two Russian-type drones
over Lithuania, 28 July 2025 and 15 September 2026), and a free run of 40
drones.

**Teemad** holds views that draw on the stage instead of the map and show their
text in the panel when the reader clicks something: **Ukraina** (Russia's
drones over Ukraine month by month, as Ukraine's Air Force reports them and
ISIS compiles them, and Ukraine's strikes on the oil ports near Estonia),
**Lennu kulg** (one flight
from the route that is loaded before launch to the target, with links to the
demo flights), **Drooni sees**
(a blueprint of a generic long-range drone whose parts change state as the
five demo flights play, from the same simulation runs as the map),
**Droonitüübid** (six classes of drones by task as cards, then seven drone
models, two Ukrainian and five Russian, at one
scale and as bars of speed, range, warhead and price, with the Sting
interceptor and, for price, two air-to-air missiles; every figure names who
states it; the mode «Mootor» shows why a piston drone rattles and flies slowly
and a jet drone hisses and flies fast, with a cutaway of each engine), **Tõrje** (Estonia's means by reach, the shoot-downs over Poland
and the Baltic states with what was used as far as the sources say, and
SIPRI's military expenditure of seven countries by one method), and **Süüdistused** (Russia's
claim that Estonia opened its airspace, the answers, and the claims about
Russia checked by the same standard).

Terms such as «peibutusdroon» or «Balti õhuturve» open a short explanation
where they first appear in a text (`src/content/glossary.js`). Three terms
explain the law: what airspace is and what a violation is (the Chicago
Convention and Estonian law), NATO's Articles 4 and 5, and who decides in
peacetime that a drone may be shot down (the Defence Forces Organisation Act
as amended on 19 July 2026). The term «rusud» gives the official instruction
for finding drone parts.

The panel's tab «Ohuteavitus» explains the two alert levels and, from
`src/content/safety.js`, what to do on seeing or hearing a drone and on
finding a drone or parts of one, in the wording of Päästeamet and kriis.ee.

A button «Heli» turns on a synthesised engine sound as a listener on the
ground would hear it; the listener's place is marked on the map.

The model was made by AI (Claude, Anthropic) on my request, from public
sources. No specialist has reviewed it. It is an independent visualisation and
is not material of the Ministry of Defence or of the Defence Forces.

## What the simulation is and is not

Every rule of the simulation names its origin in `src/sim/rules.js`: a
statement of the minister or of the Defence Forces (`allikas`), background
(`taust`), or an assumption of this model (`oletus`). The page shows the same
list under «Eeldused», which also counts how many of the numbers come from a
source (3 of 42) and lists the guessed numbers apart. Real drone routes, radar positions and air defence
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
  draws the border scene with three.js, `topics.js`, `mechanism.js` and
  `compare.js` draw the views of the menu «Teemad»; `compare.js` hands its modes
  «Juhtimine» and «Mootor» to `control.js` and to `engines.js` with
  `cutaway.js`. New code writes HTML only
  through `html.js`; all HTML comes from the fixed text in `src/content/`. A
  second map renderer (CesiumJS, for example) would replace `mapview.js` and
  `border.js` and reuse everything else.
- `src/content/`: Estonian text. `incidents.js`, `abroad.js`, `alert.js`,
  `claims.js`, `navigation.js`, `sensors.js`, `dronetypes.js` and `sources.js`
  are copied from the reference page by `tools/extract-content.cjs`. `models.js`
  holds the figures of the drone comparison, each with its source. `text.js`,
  `places.js` and `gulf.js` are text of this model. The script also adds the sources that
  only the model uses and corrects one entry of the list of incidents abroad.
- `data/geo.json`: map data, written by `tools/build-data.mjs`.
- `data/airwar/ua-by-day.json` and `ru-by-day.json`: for each of the 61 days of
  October and November 2026, the regions that the defending side's reports name,
  each with the URL of one report. They are this model's tally of the Ukrainian
  Air Force's real-time posts and of the Russian Ministry of Defence's
  statements. `tools/build-airwar.mjs` reads them with Natural Earth's admin-1
  outlines and writes `src/content/airwar-places.js` (the place of each mark and
  its distance from the other side's held land) and `src/content/airwar-days.js`
  (a string of 61 days for each region).
- `test/`: tests of the simulation, of the border scene's verdicts, of the
  sources that the text names, and of the distances in the comment on the
  1400 km claim, which `test/distances.test.js` recomputes from `data/geo.json`.
- `vendor-dl/`: libraries, fonts and their licences for the self-hosted build.

## Commands

Run the tests:

```
npm test
```

Success ends with `pass 60` and `fail 0`.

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
`data/raw/`, which is not committed; it downloads two Natural Earth files from
GitHub (one of 41 MB) and two VIINA files (35 MB and 32 MB), and sends 16
requests to Nominatim, 1.5 s apart. It needs the system command `unzip`.

```
node tools/fetch-raw.mjs
npm run data
```

The facts of the page age at different speeds. `UPKEEP.md` lists each part of
the page with its sources, how often to check it, and when it was last checked;
this command lists what is due today:

```
npm run upkeep
```

## Publication

The page is published at https://klauseduard.ee/droonid/ on the author's
server, deployed by hand from `site/`; the procedure is kept outside the
repository. A push to `main` runs the tests and the build
(`.github/workflows/pages.yml`). GitHub Pages serves only a small page
(`dist/pages/`) that leads readers of the old address,
https://klauseduard.github.io/droonid/, to the new one.

## Map data

Coastlines, lakes and countries come from Natural Earth (public domain). The
boundary of Estonia, which includes the territorial sea, and the 15 counties
come from OpenStreetMap through Nominatim (© OpenStreetMap contributors,
ODbL). Natural Earth alone is too coarse here: it puts the centre of Narva on
the Russian side of the border.

Natural Earth's default countries draw Crimea as part of Russia, the situation on
the ground since 2014. `tools/build-data.mjs` moves the peninsula to Ukraine,
because UN General Assembly resolution 68/262 affirms Ukraine's territorial
integrity; a test checks that Simferopol and Sevastopol lie in Ukraine.

The occupied area on the map «Ukraina ja Venemaa» contains information from VIINA
(Zhukov and Ayers, Georgetown University, https://github.com/zhukovyuri/VIINA),
which is made available under the Open Database License (ODbL 1.0). VIINA gives
a daily control status for each populated place; the model joins the cells of
the places marked as Russian-controlled on VIINA's latest day. Under the
share-alike term of the ODbL, the derived area in `data/geo.json`
(`region.ukraine.occupied`) is offered under the ODbL as well. The four oblasts
and Crimea are drawn from Natural Earth's public-domain admin-1 file.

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
- No reconstruction has a radar track behind it. Each path is drawn as straight
  segments between the places that the sources name; the place of every
  border crossing and the path of the fighters are assumptions. The comment
  above each scenario in `src/sim/scenarios.js` lists what is stated and what
  is assumed.
- For 19 May 2026 the sources disagree about the time of entry ("around noon"
  against the pilot's 33 minutes before 12:14). The model follows the pilot,
  because 14 minutes for 130 km would need 560 km/h.
- A fighter is modelled as a vehicle with a speed and a smallest turn radius.
  Beside a slow drone, and wherever it has to wait, it flies a long oval, and
  it keeps a set distance from the Russian border. The speed, the size of the
  oval, the turn radius and the distance from the border are assumptions; no
  source describes the pattern that the pilots flew.
- The sound is synthesised in the browser (`src/app/sound.js`) and is off until
  the reader turns it on. It is no recording of any drone. Pitch, timbre and
  the distance at which a drone stops being audible are assumptions.
- Text labels on the map are DOM elements and do not avoid each other. Labels
  appear by zoom level instead.
- The oldest browser the page is meant for is Safari 15.4 (iOS 15.4, the last
  system of the first iPhone SE is iOS 15.8). MapLibre GL JS uses `Array.at`
  and `Object.hasOwn`, which older Safari lacks. The page's own scripts use no
  regular-expression lookbehind (Safari 16.4) and no `color-mix()` (Safari
  16.2); a test checks both. The stylesheet does use `color-mix()`, and the
  build adds a plain colour before each such declaration for older browsers.
  The page has been checked in a desktop browser at 320, 375, 390, 1024 and
  1440 px wide, not on a real iPhone.

## Licences of third-party files

- MapLibre GL JS: BSD 3-Clause, `vendor-dl/licenses/maplibre-gl-LICENSE.txt`.
- three.js and OrbitControls: MIT, `vendor-dl/licenses/three.js-LICENSE.txt`.
- Bricolage Grotesque, JetBrains Mono and Literata: SIL Open Font License 1.1,
  `vendor-dl/licenses/*-OFL.txt`.
- Fourteen photos in the panel (drone classes, drone models, two missiles,
  three means of defence), all from Wikimedia Commons: public domain (mostly
  works of the US federal government, and one of the Finnish police), CC0, or
  CC BY 4.0. For a CC BY photo the credit line names the author, links the
  licence and says what was changed. `src/content/img/README.md` lists each
  file, its author and the basis; a test checks the licence, the credit and the
  link to the Commons page. `src/content/img/large/` holds 1280 px copies that
  the site loads only when a reader opens a photo.
- The portrait of Putin: CC BY 4.0, Kremlin; see `src/content/img/README.md`.
