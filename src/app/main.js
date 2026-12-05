// Wiring: one state object, and functions that move the page from one state to the next.
//
// state.view      regioon | eesti | piiriala      what the stage shows
// state.scenario  juhtumid | a scenario id        what the menu «Näita» selects
// state.run       the recording of the scenario, or null
// state.t         playback time in seconds

import geo from '../../data/geo.json';
import { makeWorld } from '../sim/world.js';
import { runScenario } from '../sim/sim.js';
import { buildScenario } from '../sim/scenarios.js';
import { INCIDENTS } from '../content/incidents.js';
import { ABROAD, COUNTRY_NAME } from '../content/abroad.js';
import { createSound } from './sound.js';
import { heardAt, pickListener } from '../sim/listener.js';
import { CLAIMS, CLAIM_AFTER, CLAIM_CAUTION, CLAIM_CHECK, CLAIM_OPENING, CLAIM_SRC } from '../content/claims.js';
import { CLAIMS_ABOUT_RUSSIA, CLAIM_WEIGHT, CLAIMS_RU_SRC } from '../content/text.js';
import { GULF_COUNT, GULF_FINLAND, GULF_FINLAND_SRC, GULF_PLACES, GULF_TARGETS_INTRO, GULF_TARGETS_SRC } from '../content/gulf.js';
import { PLACES } from '../content/places.js';
import { SIZES_NOTE, SIZES_SRC, SIZES_SVG, TYPES, TYPES_INTRO, TYPES_MORE, TYPES_NOTE, TYPES_SRC } from '../content/dronetypes.js';
import { SOURCES, sourceShort } from '../content/sources.js';
import { LEGEND, ORIGIN_NAME, RESULT_NAME, SCENARIOS, TIMELINE_MARKS, VIEWS, eventText, hm } from '../content/text.js';
import { CAMERAS, createMapView } from './mapview.js';
import { createBorderScene, EXAGGERATION } from './border.js';
import { createPanel } from './panel.js';
import { onThemeChange } from './theme.js';

const $ = (id) => document.getElementById(id);
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const state = { view: 'eesti', scenario: 'juhtumid', run: null, spec: null, t: 0, playing: false, speed: 300, incident: null, seed: 127, border: null,
  abroad: { selected: null, show: { ua: true, ru: true, unk: true }, area: 'euroopa' },
  claim: null, listener: null,
  clock0: null };   // seconds to add to a run's time to get the time of day, for runs with a known clock time
const world = makeWorld(geo);
let mapView = null, border = null, panel = null;

function fail(message) { const el = $('fail'); el.textContent = message; el.hidden = false; }

// ---------- commentary ----------

function showCommentary() {
  if (state.view === 'piiriala') {
    const v = VIEWS.piiriala;
    panel.show({ eyebrow: 'Piiriala · väljamõeldud maastik', title: v.title, html: v.html + '<div id="readout"></div>' + v.after, src: v.src });
    showReadout();
    return;
  }
  if (state.view === 'euroopa') { showAbroad(false); return; }
  if (state.scenario === 'suudistused') { showClaims(false); return; }
  if (state.scenario === 'laht') { showGulf(); return; }
  if (state.scenario === 'tyybid') { showTypes(); return; }
  const sc = SCENARIOS.find((s) => s.id === state.scenario);
  if (state.run && sc) {
    panel.show({ eyebrow: sc.group + ' · ' + sc.label, title: sc.title, html: sc.html + statsHtml(), src: sc.src });
    return;
  }
  const inc = INCIDENTS.find((i) => i.id === state.incident);
  if (inc) {
    const more = inc.id === 'i1111' ? '<p class="ui"><button type="button" class="btn pri" data-scenario="nov11">Vaata rekonstruktsiooni</button></p>' : '';
    const background = inc.more ? '<h3>Aastaarv vajab ülekontrollimist</h3>' + inc.more : '';
    panel.show({ eyebrow: 'Juhtum · ' + inc.label + '.2026', title: inc.name, html: `<p>${inc.note.replace(/^<b>[^<]*<\/b>\s*/, '')}</p>${more}${background}`, src: inc.src });
    return;
  }
  const v = VIEWS[state.view];
  panel.show({ eyebrow: state.view === 'regioon' ? 'Regioon · Ukrainast Soome laheni' : 'Eesti · märts–november 2026', title: v.title, html: v.html, src: v.src });
}

/** Drone types by task: six cards, and under the map the same drones at one scale. */
function showTypes() {
  let cards = '<div class="types">';
  for (const c of TYPES) cards += `<div class="type">${c.svg}<p class="task">${c.task}</p><h3>${c.name}</h3><p>${c.text}</p><p class="ex">${c.examples}</p></div>`;
  cards += `</div><p class="ui">${TYPES_NOTE}</p><p class="ui">Kaardi all on samas mõõtkavas kolm suuremat drooni, inimene ja FPV-droon. ${SIZES_NOTE}</p>`;
  const more = TYPES_MORE.map((m) => `<details class="more"><summary>Taust: ${m.title}</summary><div>${m.html}</div></details>`).join('');
  panel.show({ eyebrow: 'Taust · avalikud allikad', title: 'Droonil on sõjas mitu ülesannet.', html: TYPES_INTRO + cards + more,
    src: [...new Set([...TYPES_SRC, ...SIZES_SRC, ...TYPES_MORE.flatMap((m) => m.src)])] });
}

/** The Gulf of Finland: what the drones aim at, and Finland's position. */
function showGulf() {
  const targets = [...PLACES.filter((p) => p.id === 'ustluga' || p.id === 'primorsk'), ...GULF_PLACES.filter((p) => p.kind === 'target')];
  const strip = (h) => h.replace(/<\/p><p>/g, ' ').replace(/<\/?p>/g, '');
  let list = '<h3>Sihtmärgid</h3><ul class="targets">';
  for (const p of targets) list += `<li data-place="${p.id}"><b>${p.title}</b> ${strip(p.html)}</li>`;
  list += '</ul><p class="ui">Klõpsa sihtmärgil, et näha seda kaardil. Ristid Soome alal tähistavad sinna kukkunud droone.</p>';
  const src = [...new Set([...GULF_TARGETS_SRC, ...targets.flatMap((p) => p.src), ...GULF_FINLAND_SRC])];
  panel.show({ eyebrow: 'Soome laht · 2025–2026', title: 'Droonid on teel Venemaa naftasadamate ja tehaste poole.',
    html: GULF_TARGETS_INTRO + list + GULF_COUNT + GULF_FINLAND, src });
  for (const li of document.getElementById('pane-selgitus').querySelectorAll('[data-place]')) li.addEventListener('click', () => mapView.openPlace(li.dataset.place));
}

/** Russia's accusation and the answers to it, in the order in which they were made. */
function showClaims(keepScroll) {
  let list = '<ul class="claims">';
  for (const c of CLAIMS) list += `<li class="${c.actor}${c.id === state.claim ? ' sel' : ''}" data-claim="${c.id}"><i></i><div><time>${c.when}</time>${c.text}</div></li>`;
  list += '</ul><p class="ui">Ruut tähistab Venemaa esitatud väidet või ähvardust, romb Eesti ja liitlaste ning ring Ukraina vastust. Märtsi sündmuste järjestus ja kellaajad pärinevad Re:Baltica uurimusest. Kanaleid, saateid ja isikuid ei ole siin nimetatud; nimed on allikates.</p>';
  panel.show({ eyebrow: 'Süüdistused · märts–detsember 2026', title: 'Venemaa süüdistab Eestit õhuruumi avamises. Eesti ja Ukraina lükkavad selle tagasi.',
    html: CLAIM_OPENING + list + CLAIM_AFTER + '<h3>Mida saab Venemaa väite kohta kontrollida</h3>' + CLAIM_CHECK
      + '<h3>Väited Venemaa kohta: sama mõõdupuu</h3>' + CLAIMS_ABOUT_RUSSIA(CLAIM_CAUTION.replace(/^.*?sihilikult\. /, '')) + CLAIM_WEIGHT,
    src: [...new Set([...CLAIM_SRC, ...CLAIMS_RU_SRC])], keepScroll });
  const pane = document.getElementById('pane-selgitus');
  for (const li of pane.querySelectorAll('[data-claim]')) li.addEventListener('click', () => selectClaim(li.dataset.claim));
  const sel = pane.querySelector('.claims li.sel');
  if (sel && keepScroll && pane.scrollHeight > pane.clientHeight + 4) pane.scrollTop = Math.max(0, sel.offsetTop - pane.offsetTop - 60);
}

function selectClaim(id) {
  state.claim = state.claim === id ? null : id;
  drawClaimTimeline();
  showClaims(true);
  panel.select('selgitus');
}

/** March to December 2026; a square is Russia, a diamond is Estonia and its allies, a disc is Ukraine. */
function drawClaimTimeline() {
  const W = 1000, x0 = 16, x1 = 984, t0 = Date.parse('2026-03-01T00:00:00Z'), t1 = Date.parse('2027-01-01T00:00:00Z'), AXIS = 72;
  const X = (iso) => x0 + (x1 - x0) * (Date.parse(iso + 'T00:00:00Z') - t0) / (t1 - t0);
  let h = `<svg viewBox="0 0 ${W} ${AXIS + 22}" role="group" aria-label="Väide ja vastused ajajoonel, märtsist detsembrini 2026"><line class="axis" x1="${x0}" y1="${AXIS}" x2="${x1}" y2="${AXIS}"/>`;
  ['märts', 'apr', 'mai', 'juuni', 'juuli', 'aug', 'sept', 'okt', 'nov', 'dets'].forEach((name, i) => {
    const m = String(i + 3).padStart(2, '0'), next = i === 9 ? '2027-01-01' : `2026-${String(i + 4).padStart(2, '0')}-01`;
    h += `<line class="tick" x1="${X(`2026-${m}-01`)}" y1="${AXIS - 6}" x2="${X(`2026-${m}-01`)}" y2="${AXIS + 6}"/><text x="${(X(`2026-${m}-01`) + X(next)) / 2}" y="${AXIS + 18}" text-anchor="middle">${name}</text>`;
  });
  h += `<line class="tick" x1="${x1}" y1="${AXIS - 6}" x2="${x1}" y2="${AXIS + 6}"/>`;
  const rows = [];
  for (const c of CLAIMS) {
    const x = X(c.date);
    let row = rows.findIndex((last) => x - last >= 13);
    if (row < 0) { row = rows.length; rows.push(0); }
    rows[row] = x;
    const y = AXIS - 11 - row * 12, sel = c.id === state.claim, r = sel ? 5.5 : 4.5;
    const shape = c.actor === 'ru' ? `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" fill="var(--amber)"/>`
      : c.actor === 'ee' ? `<path d="M${x} ${y - r - 1}L${x + r + 1} ${y}L${x} ${y + r + 1}L${x - r - 1} ${y}z" fill="var(--teal)"/>`
        : `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--violet)"/>`;
    h += `<g class="ev${sel ? ' sel' : ''}" data-id="${c.id}" tabindex="0" role="button" aria-pressed="${sel}" aria-label="${c.when}"><circle cx="${x}" cy="${y}" r="8" fill="transparent"/>${shape}`
      + `${sel ? `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="none" stroke="var(--pick)" stroke-width="2"/>` : ''}</g>`;
  }
  $('track').innerHTML = h + '</svg>';
  for (const g of $('track').querySelectorAll('.ev')) {
    g.addEventListener('click', () => selectClaim(g.dataset.id));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectClaim(g.dataset.id); } });
  }
}

/** The widest view: the commentary, the selected incident, and the list by country. */
function showAbroad(keepScroll) {
  const v = VIEWS.euroopa, a = state.abroad, esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const srcOf = (m) => m.src.map((k) => (SOURCES[k].u ? `<a href="${SOURCES[k].u}" rel="noopener">${esc(sourceShort(k))}</a>` : esc(sourceShort(k)))).join(' · ');
  const m = ABROAD.find((x) => x.id === a.selected);
  const picked = m ? `<div class="picked"><p><b>${esc(m.when)} ${COUNTRY_NAME[m.country]}, ${esc(m.place)}.</b> ${esc(m.text)}</p><p class="src">${ORIGIN_NAME[m.origin]} · ${RESULT_NAME[m.result]} · ${srcOf(m)}</p></div>` : '';
  let list = '<div class="inc-list">';
  for (const c of Object.keys(COUNTRY_NAME)) {
    const rows = ABROAD.filter((x) => x.country === c && a.show[x.origin]);
    if (!rows.length) continue;
    list += `<details${m && m.country === c ? ' open' : ''}><summary>${COUNTRY_NAME[c]} <span>${rows.length} ${rows.length === 1 ? 'kirje' : 'kirjet'}</span></summary><ul>`;
    for (const r of rows) list += `<li><button type="button" data-abroad="${r.id}" aria-pressed="${r.id === a.selected}"><span>${esc(r.when)}</span><span><b>${esc(r.place)}:</b> ${ORIGIN_NAME[r.origin]}, ${RESULT_NAME[r.result]}</span></button></li>`;
    list += '</ul></details>';
  }
  panel.show({ eyebrow: 'Euroopa · 2022–2026', title: v.title, html: picked + v.html + list + '</div>' + v.after, src: v.src, keepScroll });
}

function selectAbroad(id) {
  const a = state.abroad;
  a.selected = a.selected === id ? null : id;
  const m = ABROAD.find((x) => x.id === a.selected);
  if (m && !a.show[m.origin]) { a.show[m.origin] = true; syncAbroadButtons(); }
  mapView.setAbroad({ selected: a.selected, show: a.show });
  if (m) mapView.reveal(m.p);
  drawAbroadTimeline();
  showAbroad(false);
  panel.select('selgitus');
}

function syncAbroadButtons() {
  for (const b of document.querySelectorAll('[data-origin]')) b.setAttribute('aria-pressed', state.abroad.show[b.dataset.origin] ? 'true' : 'false');
  for (const b of document.querySelectorAll('[data-area]')) b.setAttribute('aria-pressed', b.dataset.area === state.abroad.area ? 'true' : 'false');
}

/** 2022 to 2026 on one axis; every incident is a mark in the shape and colour that it has on the map. */
function drawAbroadTimeline() {
  const a = state.abroad, W = 1000, x0 = 16, x1 = 984, t0 = Date.parse('2022-01-01T00:00:00Z'), t1 = Date.parse('2027-01-01T00:00:00Z');
  const X = (iso) => x0 + (x1 - x0) * (Date.parse(iso + 'T00:00:00Z') - t0) / (t1 - t0);
  // the tallest stack in 2026 has eight marks; the axis sits low enough for it
  const AXIS = 96;
  let h = `<svg viewBox="0 0 ${W} ${AXIS + 22}" role="group" aria-label="Juhtumid teistes riikides ajajoonel, 2022 kuni 2026"><line class="axis" x1="${x0}" y1="${AXIS}" x2="${x1}" y2="${AXIS}"/>`;
  for (let y = 2022; y <= 2027; y++) {
    h += `<line class="tick" x1="${X(y + '-01-01')}" y1="${AXIS - 6}" x2="${X(y + '-01-01')}" y2="${AXIS + 6}"/>`;
    if (y < 2027) h += `<text x="${X(y + '-07-02')}" y="${AXIS + 18}" text-anchor="middle">${y}</text>`;
  }
  const rows = [];   // the last x used in each row; a mark goes to the lowest row with room
  for (const m of [...ABROAD].sort((p, q) => (p.date < q.date ? -1 : 1))) {
    if (!a.show[m.origin]) continue;
    const x = X(m.date);
    let row = rows.findIndex((last) => x - last >= 11);
    if (row < 0) { row = rows.length; rows.push(0); }
    rows[row] = x;
    const y = AXIS - 10 - row * 10, sel = m.id === a.selected, r = sel ? 5 : 4;
    const shape = m.origin === 'ua' ? `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--violet)"/>`
      : m.origin === 'ru' ? `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" fill="var(--amber)"/>`
        : `<circle cx="${x}" cy="${y}" r="${r - 0.8}" fill="var(--paper)" stroke="var(--muted)" stroke-width="1.6" stroke-dasharray="2.4 2"/>`;
    h += `<g class="ev${sel ? ' sel' : ''}" data-id="${m.id}" tabindex="0" role="button" aria-pressed="${sel}" aria-label="${m.when} ${COUNTRY_NAME[m.country]}, ${m.place}">`
      + `<circle cx="${x}" cy="${y}" r="7" fill="transparent"/>${shape}${sel ? `<circle cx="${x}" cy="${y}" r="${r + 3.4}" fill="none" stroke="var(--pick)" stroke-width="2"/>` : ''}</g>`;
  }
  $('track').innerHTML = h + '</svg>';
  for (const g of $('track').querySelectorAll('.ev')) {
    g.addEventListener('click', () => selectAbroad(g.dataset.id));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectAbroad(g.dataset.id); } });
  }
}

function statsHtml() {
  const s = state.run.stats, cell = (n, label) => `<div><b>${n}</b><span>${label}</span></div>`;
  if (s.drones > 1) {
    return '<div class="stats">' + cell(s.drones, 'drooni startis') + cell(s.hitTarget, 'jõudis sihtmärgini') + cell(s.destroyedByRussia, 'hävitas Venemaa õhutõrje')
      + cell(s.crashed, 'kukkus alla või sukeldus mööda') + cell(s.enteredEE, 'sisenes Eesti õhuruumi') + cell(s.endedInEE, 'lõpetas lennu Eestis') + '</div>'
      + `<p class="ui">Läbimäng nr ${state.seed}. Nupp «Uus läbimäng» annab teistsuguse tulemuse; sageli ei jõua Eestisse ükski droon.</p>`;
  }
  if (state.spec.scripted && !state.spec.scripted.alerts.length) return '';
  if (state.spec.scripted) return '<div class="stats">' + cell(s.minutesInEE, 'min Eesti õhuruumis') + cell(state.spec.scripted.alerts.length, 'maakonnas ohuteavitus') + cell(s.shotDown, s.shotDown === 1 ? 'droon tulistati alla' : 'drooni tulistati alla') + '</div>';
  return '<div class="stats">' + cell(s.minutesInEE, 'min Eesti õhuruumis') + cell(s.alerts, s.alerts === 1 ? 'ohuteavitus' : 'ohuteavitust') + cell(hm(s.endT - 600), 'lennu kestus') + '</div>';
}

function showReadout() {
  const el = document.getElementById('readout'), s = state.border;
  if (!el || !s) return;
  const km = (v) => v.toFixed(1).replace('.', ',') + ' km';
  const radar = s.seen ? '<span class="ok">näeb drooni</span>' : `<span class="no">ei näe drooni</span>: ${s.hiddenBy === 'mets' ? 'mets jääb vahele' : 'droon on maakera kumeruse taga'}`;
  const fire = s.fire === 'kaugel' ? `droon on laskeulatusest väljas (${km(s.gunKm)})`
    : s.fire === 'lubatud' ? '<span class="ok">suund on lubatud</span>'
      : `<span class="no">tulistada ei tohi</span>: ${s.fire === 'vene' ? 'droon on Venemaa suunas' : 'drooni taga on küla'}`;
  const fall = s.fire === 'kaugel' ? '' : ` Mürsk, mis drooni ei taba, lendab edasi ${s.fire === 'kula' ? 'küla poole' : s.fire === 'vene' ? 'Venemaa poole' : 'ja kukub alale, kus ei ole asustust'}.`;
  el.innerHTML = '<div class="readout">'
    + `<div><b>Droon</b><span>${s.inEstonia ? 'Eesti kohal' : 'Venemaa kohal'}, ${s.altM} m kõrgusel, lennu ${Math.round(s.minute)}. minutil</span></div>`
    + `<div><b>Radar</b><span>${radar}. Kaugus ${km(s.radarKm)}, antenni kõrgus ${s.antennaM} m.</span></div>`
    + `<div><b>Kahur</b><span>${fire}.${fall}</span></div></div>`;
}

// ---------- the bar: timeline, scrubber, sliders ----------

const MONTHS = ['märts', 'apr', 'mai', 'juuni', 'juuli', 'aug', 'sept', 'okt', 'nov'];
function dayOfSeason(date) { return (Date.parse(date + 'T00:00:00Z') - Date.parse('2026-03-01T00:00:00Z')) / 864e5; }

function drawCalendar() {
  const W = 1000, x0 = 24, x1 = 976, days = 275, X = (d) => x0 + (x1 - x0) * d / days;
  let h = `<svg viewBox="0 0 ${W} 74" role="group" aria-label="Juhtumid ajajoonel, märtsist novembrini 2026"><line class="axis" x1="${x0}" y1="52" x2="${x1}" y2="52"/>`;
  let d = 0;
  [31, 30, 31, 30, 31, 31, 30, 31, 30].forEach((len, i) => {
    h += `<line class="tick" x1="${X(d)}" y1="46" x2="${X(d)}" y2="58"/><text x="${X(d + len / 2)}" y="70" text-anchor="middle">${MONTHS[i]}</text>`;
    d += len;
  });
  h += `<line class="tick" x1="${X(d)}" y1="46" x2="${X(d)}" y2="58"/>`;
  let lastX = -99, row = 0;
  for (const inc of INCIDENTS) {
    const x = X(dayOfSeason(inc.date));
    row = x - lastX < 46 ? row + 1 : 0; lastX = x;
    const y = 30 - row * 13, sel = inc.id === state.incident;
    h += `<g class="ev${sel ? ' sel' : ''}" data-id="${inc.id}" tabindex="0" role="button" aria-pressed="${sel}" aria-label="${inc.label} ${inc.name}">`
      + `<line x1="${x}" y1="${y + 3}" x2="${x}" y2="52" stroke="var(${sel ? '--pick' : '--violet'})" stroke-width="1.2"/>`
      + `<circle cx="${x}" cy="52" r="${sel ? 6.5 : 5}" fill="var(${sel ? '--pick' : '--violet'})" stroke="var(--paper)" stroke-width="1.5"/>`
      + `<text x="${x}" y="${y}" text-anchor="middle">${inc.label}</text></g>`;
  }
  $('track').innerHTML = h + '</svg>';
  for (const g of $('track').querySelectorAll('.ev')) {
    g.addEventListener('click', () => selectIncident(g.dataset.id));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectIncident(g.dataset.id); } });
  }
}

const MARK_COLOR = { al: '--alert', cr: '--alert', ee: '--teal', ru: '--amber', vi: '--violet' };
function drawRunTimeline() {
  const run = state.run, end = run.stats.endT, W = 1000, x0 = 8, x1 = 992, X = (t) => x0 + (x1 - x0) * t / end;
  const entered = new Set(run.drones.filter((d) => d.eeEntries > 0).map((d) => d.id)), many = run.drones.length > 1;
  let h = `<svg viewBox="0 0 ${W} 40" aria-hidden="true"><line class="axis" x1="${x0}" y1="22" x2="${x1}" y2="22"/>`;
  const stepH = end > 5 * 3600 ? 3600 : end > 2 * 3600 ? 1800 : 900;
  // with a clock time the ticks stand on round times of day, so the first one is not at the start of the run
  const first = state.clock0 == null ? 0 : (stepH - state.clock0 % stepH) % stepH;
  for (let t = first; t <= end; t += stepH) h += `<line class="tick" x1="${X(t)}" y1="17" x2="${X(t)}" y2="27"/><text x="${X(t)}" y="38" text-anchor="${t === 0 ? 'start' : 'middle'}">${clockText(t)}</text>`;
  for (const e of run.events) {
    const cls = TIMELINE_MARKS[e.type];
    if (!cls) continue;
    if (many && e.drone != null && !entered.has(e.drone) && e.type !== 'crash') continue;   // a wave marks only what concerns Estonia
    if (e.type === 'crash' && e.where === 'outside') continue;
    const tall = cls === 'al' || cls === 'cr';
    h += `<line x1="${X(e.t)}" y1="${tall ? 4 : 10}" x2="${X(e.t)}" y2="22" stroke="var(${MARK_COLOR[cls]})" stroke-width="${tall ? 2.2 : 1.4}"/>`;
  }
  h += '</svg><label class="scrub"><input type="range" id="scrub" min="0" max="' + end + '" step="10" value="' + Math.round(state.t) + '" aria-label="Lennu aeg"></label>';
  $('track').innerHTML = '<div>' + h + '</div>';
  $('scrub').addEventListener('input', (e) => { state.t = Number(e.target.value); render(); });
}

function drawSceneControls() {
  const s = border.get();
  $('track').innerHTML = '<div class="sliders">'
    + `<label for="sc-u">Drooni asukoht teekonnal <output id="sc-u-out"></output><input type="range" id="sc-u" min="0" max="1000" step="1" value="${Math.round(s.u * 1000)}"></label>`
    + `<label for="sc-alt">Drooni lennukõrgus <output id="sc-alt-out"></output><input type="range" id="sc-alt" min="20" max="600" step="10" value="${s.altM}"></label>`
    + `<label for="sc-ant">Radari antenni kõrgus <output id="sc-ant-out"></output><input type="range" id="sc-ant" min="10" max="60" step="5" value="${s.antennaM}"></label>`
    + `<label class="check" for="sc-deb"><input type="checkbox" id="sc-deb"${s.debris ? ' checked' : ''}> Näita rusude langemisala</label></div>`;
  const out = () => { const v = border.get(); $('sc-alt-out').textContent = v.altM + ' m'; $('sc-ant-out').textContent = v.antennaM + ' m'; $('sc-u-out').textContent = state.border ? Math.round(state.border.minute) + '. minut' : ''; };
  $('sc-u').addEventListener('input', (e) => { border.set({ u: Number(e.target.value) / 1000 }); out(); });
  $('sc-alt').addEventListener('input', (e) => { border.set({ altM: Number(e.target.value) }); out(); });
  $('sc-ant').addEventListener('input', (e) => { border.set({ antennaM: Number(e.target.value) }); out(); });
  $('sc-deb').addEventListener('change', (e) => border.set({ debris: e.target.checked }));
  out();
}

function drawBar() {
  const scene = state.view === 'piiriala', wide = state.view === 'euroopa';
  $('transport').hidden = scene || wide || !state.run;
  $('scene-ctl').hidden = !scene;
  $('abroad-ctl').hidden = !wide;
  $('again').hidden = state.scenario !== 'wave';
  if (scene) drawSceneControls();
  else if (wide) drawAbroadTimeline();
  else if (state.run) drawRunTimeline();
  else if (state.scenario === 'suudistused') drawClaimTimeline();
  else if (state.scenario === 'tyybid') $('track').innerHTML = `<div class="sizes">${SIZES_SVG}</div>`;
  else drawCalendar();
}

// ---------- playback ----------

let lastNow = 0, rafId = 0;

// ---------- sound ----------
let sound = null;
/** Show or hide the listener and the note beside the button, to match the state of the sound. */
function syncSound() {
  const on = !!(sound && sound.on), l = state.listener;
  $('sound').setAttribute('aria-pressed', on ? 'true' : 'false');
  $('sound').disabled = !l;
  $('sound').title = l ? '' : 'Selles lennus ei lenda droon ühegi kuulaja lähedalt mööda';
  mapView.setListener(on && state.run ? l : null);
  $('sound-note').hidden = !(on && l);
  if (on && l) $('sound-note').textContent = 'Sünteesitud heli, mitte salvestis. Kostab nii, nagu kuulaja seisaks ' + (l.name ? 'kaardil märgitud kohas (' + l.name + ').' : 'kaardil märgitud kohas.');
}
function hear() {
  if (!sound || !sound.on) return;
  const audible = state.playing && state.run && state.listener && state.view !== 'piiriala';
  sound.update(audible ? heardAt(state.run, state.t, state.listener.p, state.run.P) : [], !!audible, audible ? state.run.P : null);
}
/** A time of the run as the reader sees it: the time of day where the scenario knows it, otherwise time since the start. */
function clockText(t) { return state.clock0 == null ? hm(t) : hm(((t + state.clock0) % 86400 + 86400) % 86400); }

let noticeKey = null;
function showNotice() {
  const f = state.run.frames[Math.max(0, Math.min(state.run.frames.length - 1, Math.floor(state.t / state.run.dtS)))];
  const key = f.alerts.join('|');
  if (key === noticeKey) return;
  noticeKey = key;
  $('notice').hidden = !f.alerts.length;
  $('notice-where').textContent = f.alerts.slice().sort().join(', ');
  // in a reconstruction the alert is the one that was given that night; in the other flights the model's rule gives it
  const hour = state.clock0 == null ? 0 : ((state.t + state.clock0) % 86400 + 86400) % 86400 / 3600;
  $('notice-title').textContent = !(state.spec && state.spec.scripted) ? 'Ohuteavitus mudelis' : hour >= 6 && hour < 22 ? 'Ohuteavitus sel päeval' : 'Ohuteavitus sel ööl';
}

function render() {
  if (!state.run) return;
  mapView.renderFrame(state.t);
  $('clock').textContent = state.clock0 == null ? 'Lennu algusest ' + hm(state.t) : 'Kell ' + clockText(state.t) + ' (ligikaudu)';
  showNotice();
  const scrub = $('scrub');
  if (scrub && document.activeElement !== scrub) scrub.value = Math.round(state.t);
  panel.setTime(state.t);
  hear();
}
function tick(now) {
  rafId = 0;
  if (!state.playing || !state.run) return;
  const dt = Math.min(0.1, (now - lastNow) / 1000); lastNow = now;
  state.t += dt * state.speed;
  if (state.t >= state.run.stats.endT) { state.t = state.run.stats.endT; setPlaying(false); }
  render();
  if (state.playing) rafId = requestAnimationFrame(tick);
}
function setPlaying(on) {
  if (on && state.run && state.t >= state.run.stats.endT) state.t = 0;
  state.playing = on && !!state.run;
  $('play').setAttribute('aria-pressed', state.playing ? 'true' : 'false');
  $('play').textContent = state.playing ? 'Peata' : 'Esita';
  if (state.playing && !rafId) { lastNow = performance.now(); rafId = requestAnimationFrame(tick); }
  hear();
}

// ---------- state changes ----------

function setView(view, keepCamera) {
  // The widest view shows incidents only. A flight that is on the map ends when the reader goes there.
  // The accusation is shown on the Regioon view only; any other view returns to the incidents.
  if ((state.scenario === 'suudistused' || state.scenario === 'laht') && view !== 'regioon') { state.scenario = 'juhtumid'; $('scenario').value = 'juhtumid'; }
  if (view === 'euroopa' && state.run) { setPlaying(false); state.scenario = 'juhtumid'; $('scenario').value = 'juhtumid'; state.run = null; state.spec = null; mapView.setRun(null); panel.setRun(null); }
  state.view = view;
  hear();
  $('app').dataset.view = view;
  for (const b of document.querySelectorAll('.views .btn')) b.setAttribute('aria-pressed', b.dataset.view === view ? 'true' : 'false');
  const scene = view === 'piiriala';
  $('map').hidden = scene; $('border').hidden = !scene;
  $('legend').hidden = scene; $('credit').hidden = scene;
  $('clock').hidden = scene || !state.run;
  if (scene || view === 'euroopa' || !state.run) $('notice').hidden = true; else noticeKey = null;
  if (scene) {
    setPlaying(false);
    try {
      if (!border) {
        border = createBorderScene($('border'), $('border-canvas'), $('border-labels'), (s) => { state.border = s; showReadout(); const o = $('sc-u-out'); if (o) o.textContent = Math.round(s.minute) + '. minut'; });
        border.onMove = (u) => { const el = $('sc-u'); if (el) el.value = Math.round(u * 1000); };
        border.onStop = () => { $('scene-play').setAttribute('aria-pressed', 'false'); $('scene-play').textContent = 'Esita'; };
      }
      border.show(true);
    } catch (err) { fail('Ruumilist vaadet ei õnnestunud avada: brauser ei luba WebGL-i kasutada.'); }
  } else {
    if (border) { border.play(false); border.show(false); }
    const wide = view === 'euroopa';
    mapView.resize();
    mapView.setAbroad({ visible: wide, show: state.abroad.show, selected: state.abroad.selected });
    const claims = state.scenario === 'suudistused';
    const gulf = state.scenario === 'laht';
    if (!keepCamera) mapView.fly(CAMERAS[wide ? state.abroad.area : gulf ? 'laht' : view]);
    if (wide) mapView.setLayers({ scheme: false, nov11: state.abroad.show.unk, incidents: false });
    else if (claims) mapView.setLayers({ scheme: true, nov11: false, incidents: false });
    else if (gulf) mapView.setLayers({ scheme: false, nov11: false, incidents: true, gulf: true });
    else mapView.setLayers({ scheme: !state.run || state.scenario === 'wave', nov11: !state.run || state.scenario === 'nov11', incidents: !state.run });
  }
  buildLegend();
  drawBar();
  showCommentary();
}

function selectIncident(id) {
  state.incident = state.incident === id ? null : id;
  mapView.selectIncident(state.incident);
  const inc = INCIDENTS.find((i) => i.id === state.incident);
  if (state.view === 'piiriala' || state.scenario !== 'juhtumid') return;
  if (inc) {
    if (state.view !== 'eesti') setView('eesti', true);
    const p = inc.pins[0].p;
    mapView.fly({ box: [p[0] - 1.5, p[1] - 0.55, p[0] + 1.1, p[1] + 0.55], pitch: 20 });
  }
  drawCalendar();
  showCommentary();
  panel.select('selgitus');
}

function setScenario(id) {
  setPlaying(false);
  state.scenario = id;
  $('scenario').value = id;
  if (id === 'juhtumid' || id === 'suudistused' || id === 'laht' || id === 'tyybid') {
    state.run = null; state.spec = null; state.clock0 = null; state.listener = null;
    syncSound();
    mapView.setRun(null);
    panel.setRun(null);
    setView(id === 'juhtumid' || id === 'tyybid' ? (state.view === 'piiriala' ? 'eesti' : state.view) : 'regioon');
    panel.select('selgitus');
    return;
  }
  const sc = SCENARIOS.find((s) => s.id === id);
  state.incident = null; mapView.selectIncident(null);
  state.spec = buildScenario(id, { seed: state.seed, count: 40 });
  state.run = runScenario(world, state.spec);
  state.t = Math.min(sc.start, state.run.stats.endT);
  state.speed = sc.speed; $('speed').value = String(sc.speed);
  mapView.setRun(state.run, state.spec);
  state.listener = pickListener(world, state.run, state.spec);
  if (sound && sound.on && !state.listener) sound.stop();
  syncSound();
  const entry = state.run.events.find((e) => e.type === 'enter-ee');
  state.clock0 = state.spec.clock0S != null ? state.spec.clock0S : state.spec.clockAtEntryS != null && entry ? state.spec.clockAtEntryS - entry.t : null;
  noticeKey = null;
  panel.setRun(state.run, clockText);
  setView(sc.view, true);
  mapView.fly(sc.camera);
  panel.select('selgitus');
  render();
  if (!reduced) setPlaying(true);
}

// ---------- start ----------

function buildLegend() {
  const icons = mapView.icons(), ul = $('legend-list');
  const mode = state.view === 'euroopa' ? 'euroopa' : state.run ? 'lend' : 'kaart';
  ul.textContent = '';
  const swatch = {
    zone: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="color-mix(in srgb,var(--amber) 12%,transparent)" stroke="var(--amber)" stroke-width="1.6" stroke-dasharray="4 3"/></svg>',
    band: '<svg viewBox="0 0 24 24"><path d="M1 8h13V4l9 8l-9 8v-4H1z" fill="var(--violet)" opacity=".3"/></svg>',
    limit: '<svg viewBox="0 0 24 24"><path d="M1 12h22" stroke="var(--teal)" stroke-width="1.8" stroke-dasharray="5 3"/></svg>',
    alert: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" fill="color-mix(in srgb,var(--alert) 30%,var(--plate))" stroke="var(--alert)" stroke-width="1.2"/><path d="M3 14l10-10M7 20l14-14M15 20l6-6" stroke="var(--alert)" stroke-width="1.2" opacity=".6"/></svg>'
  };
  for (const [key, text, where] of LEGEND) {
    if (!where.split(' ').includes(mode)) continue;
    const li = document.createElement('li');
    if (swatch[key]) li.innerHTML = swatch[key];
    else {
      const c = document.createElement('canvas'); c.width = c.height = 48;
      c.getContext('2d').drawImage(icons[key], 8, 8, 48, 48, 0, 0, 48, 48);
      li.appendChild(c);
    }
    const span = document.createElement('span'); span.textContent = text;
    li.appendChild(span);
    ul.appendChild(li);
  }
}

function start() {
  const select = $('scenario');
  let group = null, og = null;
  for (const sc of SCENARIOS) {
    const o = document.createElement('option'); o.value = sc.id; o.textContent = sc.label;
    if (sc.group !== group) { group = sc.group; og = group ? document.createElement('optgroup') : null; if (og) { og.label = group; select.appendChild(og); } }
    (og || select).appendChild(o);
  }
  panel = createPanel({
    onJump: (t) => { state.t = t; render(); },
    onScenario: (id) => setScenario(id),
    onAbroad: (id) => selectAbroad(id),
    /** Open a flight at the moment of its first event of the given type, two minutes before it. */
    onExample: (id, jump) => {
      setScenario(id);
      const e = jump && state.run.events.find((x) => x.type === jump);
      if (e) { state.t = Math.max(0, e.t - 120); render(); }
    },
    onIncidentOpen: (id) => {
      if (state.scenario !== 'juhtumid') setScenario('juhtumid');
      if (state.view !== 'eesti') setView('eesti', true);
      if (state.incident !== id) selectIncident(id);
    },
    /** The widest view with one origin only, on the Baltic area. */
    onOriginOnly: (origin) => {
      const a = state.abroad;
      a.show = { ua: false, ru: false, unk: false }; a.show[origin] = true; a.selected = null; a.area = 'laanemeri';
      syncAbroadButtons();
      setView('euroopa');
    },
    sourceKeys: [...INCIDENTS.flatMap((i) => i.src), ...SCENARIOS.flatMap((s) => s.src || []), ...ABROAD.flatMap((m) => m.src), ...Object.values(VIEWS).flatMap((v) => v.src),
      ...CLAIM_SRC, ...CLAIMS_RU_SRC, ...PLACES.flatMap((p) => p.src), ...GULF_PLACES.flatMap((p) => p.src || []), ...GULF_TARGETS_SRC, ...GULF_FINLAND_SRC, 'mtvKRP',
      ...TYPES_SRC, ...SIZES_SRC, ...TYPES_MORE.flatMap((m) => m.src)]
  });
  try {
    mapView = createMapView($('map'), geo, { onIncident: selectIncident, onAbroad: selectAbroad, onReady: () => { if (state.run) render(); } });
  } catch (err) {
    console.error(String((err && err.stack) || err));
    fail('Kaarti ei õnnestunud avada: brauser ei luba WebGL-i kasutada või kaarditeek jäi laadimata.');
    showFallback();
    return;
  }
  buildLegend();
  select.addEventListener('change', () => setScenario(select.value));
  for (const b of document.querySelectorAll('.views .btn')) b.addEventListener('click', () => setView(b.dataset.view));
  $('play').addEventListener('click', () => setPlaying(!state.playing));
  $('sound').addEventListener('click', () => {
    if (!sound) sound = createSound();
    if (sound.on) sound.stop(); else if (!sound.start()) { $('sound').disabled = true; $('sound').title = 'See brauser ei võimalda heli esitada'; return; }
    syncSound();
    hear();
  });
  $('speed').addEventListener('change', (e) => { state.speed = Number(e.target.value); });
  $('again').addEventListener('click', () => { state.seed++; setScenario('wave'); });
  $('notice-more').addEventListener('click', () => panel.select('ohuteavitus'));
  $('scene-play').addEventListener('click', () => {
    const on = $('scene-play').getAttribute('aria-pressed') !== 'true';
    border.play(on);
    $('scene-play').setAttribute('aria-pressed', on ? 'true' : 'false'); $('scene-play').textContent = on ? 'Peata' : 'Esita';
  });
  for (const b of document.querySelectorAll('[data-area]')) b.addEventListener('click', () => {
    state.abroad.area = b.dataset.area; syncAbroadButtons();
    mapView.fly(CAMERAS[b.dataset.area]);
  });
  for (const b of document.querySelectorAll('[data-origin]')) b.addEventListener('click', () => {
    const a = state.abroad, k = b.dataset.origin;
    a.show[k] = !a.show[k];
    const m = ABROAD.find((x) => x.id === a.selected);
    if (m && !a.show[m.origin]) a.selected = null;
    syncAbroadButtons();
    mapView.setAbroad({ show: a.show, selected: a.selected });
    mapView.setLayers({ scheme: false, nov11: a.show.unk, incidents: false });
    drawAbroadTimeline(); showAbroad(true);
  });
  for (const b of document.querySelectorAll('[data-cam]')) b.addEventListener('click', () => {
    border.camera(b.dataset.cam);
    for (const x of document.querySelectorAll('[data-cam]')) x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
  });
  onThemeChange(() => { mapView.retheme(); buildLegend(); if (border) border.retheme(); if (state.run) render(); });
  window.addEventListener('resize', () => mapView.resize());
  panel.setRun(null);
  drawBar();
  showCommentary();
}

/** Without WebGL the commentary still works; say so instead of leaving an empty stage. */
function showFallback() {
  const v = VIEWS.eesti;
  panel.show({ eyebrow: 'Eesti · märts–november 2026', title: v.title, html: v.html, src: v.src });
}

// exported for tests in the browser console
window.__droonid = { state, world, setScenario, setView, EXAGGERATION, eventText, map: () => mapView && mapView.map, sound: () => sound };
start();
