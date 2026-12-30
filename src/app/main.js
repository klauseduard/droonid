// Wiring: one state object, and functions that move the page from one state to the next.
//
// state.view      euroopa | regioon | eesti | piiriala | teema   what the stage shows; teema is a topic in place of the map
// state.topic     the topic of «Teemad»
// state.scenario  juhtumid | laht | a flight id      laht is the Regioon view with the Gulf of Finland
// state.run       the recording of a flight, or null
// state.t         playback time in seconds
//
// The page moves from one place to another only through go(menu, id), where menu is one of the three menus of the
// header: kaart (a map), lend (a flight) or teema (a topic). Clicks inside a view (an incident, a place) may change
// the camera or the panel, but not the place.

import geo from '../../data/geo.json';
import { makeWorld } from '../sim/world.js';
import { runScenario } from '../sim/sim.js';
import { buildScenario } from '../sim/scenarios.js';
import { INCIDENTS } from '../content/incidents.js';
import { ABROAD, COUNTRY_NAME } from '../content/abroad.js';
import { createSound } from './sound.js';
import { heardAt, pickListener } from '../sim/listener.js';
import { GULF_COUNT, GULF_EVENTS, GULF_PLACES, GULF_SHORE, GULF_TARGETS_INTRO, GULF_TARGETS_SRC } from '../content/gulf.js';
import { PLACES } from '../content/places.js';
import { UPDATES, addressOf } from '../content/updates.js';
import { ABROAD_MORE } from '../content/abroad-more.js';
import { createTopics, topicSourceKeys } from './topics.js';
import { STEPS } from '../content/flight.js';
import { TOUR } from '../content/mechanism.js';
import { FLIGHT_BG, FLIGHT_GROUPS, MAPS, MENU_BG, MENU_LABEL, TOPICS, WHERE } from '../content/menus.js';
import { setHtml } from './html.js';
import { onNarrow } from './narrow.js';
import { createRange } from './abroadrange.js';
import { ATTACKS, ATTACKS_TEXT } from '../content/ruattacks.js';
import { UA_STRIKES, UA_STRIKES_TEXT } from '../content/uastrikes.js';
import { GULF_FINLAND, GULF_FINLAND_SRC, GULF_GROUPS, GULF_NORTH } from '../content/gulf.js';
import { SOURCES, sourceShort } from '../content/sources.js';
import { ABROAD_RANGE_TEXT, MONTH_ABBR, MONTH_FROM, MONTH_NAME, MONTH_UNTIL, LEGEND, NOTICE, ORIGIN_NAME, resultName, SCENARIOS, SCROLL_HINT, UA_KEY, originName, TIMELINE_MARKS, RUN_ALT, VIEWS, LANDING, CONTENTS, bridge, eventText, hm } from '../content/text.js';
import { CAMERAS, createMapView } from './mapview.js';
import { EXAGGERATION } from './border.js';
import { createBorderView } from './borderview.js';
import { BZ } from '../content/borderzone.js';
import { neighbourSources } from '../content/neighbours.js';
import { createPanel } from './panel.js';
import { createFloatCard } from './floatcard.js';
import { initTerms } from './glossary.js';
import { GLOSSARY } from '../content/glossary.js';
import { onThemeChange } from './theme.js';
import { initLightbox } from './photos.js';
import { FRONT_SRC, FRONT_TEXT, SECTORS } from '../content/front.js';
import { AIRWAR, AIRWAR_SRC, AIRWAR_TEXT, CLASS_DAYS, CRIMEA, FRONT, HITS } from '../content/airwar.js';
import { airwarPanel, stripSvg } from './airwar.js';

const $ = (id) => document.getElementById(id);
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const state = { view: 'eesti', scenario: 'juhtumid', run: null, spec: null, t: 0, playing: false, speed: 300, incident: null, seed: 127, border: null,
  abroad: { selected: null, show: { ua: true, ru: true, unk: true }, area: 'euroopa', range: null },
  topic: 'kulg', gulfPanel: null, listener: null,
  clock0: null };   // seconds to add to a run's time to get the time of day, for runs with a known clock time
const world = makeWorld(geo);
let mapView = null, border = null, panel = null, topics = null, float = null;
const MAP_VIEWS = ['euroopa', 'ukraina', 'regioon', 'eesti'];

/** The notice that opens on every visit, as in the author's game «Auvere läheb katki»: who made the model and what it
 *  is not. The reader closes it with its button or with Escape. */
/** The paragraph on Russia's attack directions as the second paragraph of a map's text, where a reader still sees it. */
function withAttacks(html, view) {
  const i = html.indexOf('</p>') + 4;
  return html.slice(0, i) + ATTACKS_TEXT[view] + (view === 'ukraina' ? UA_STRIKES_TEXT.html : '') + html.slice(i);
}

// The notice shows once for each reader; the link «Projektist» in the header opens it again. Browser storage can be
// missing or refuse (a private window), and then the notice shows on every visit, as before.
const NOTICE_SEEN = 'droonid-notice-2026-12-13';
/** The end of an example flight's panel: the next stop of the tour, and the overview of all causes. */
function tourNav(id) {
  const i = TOUR.order.indexOf(id);
  if (i < 0) return '';
  const next = SCENARIOS.find((x) => x.id === TOUR.order[i + 1]);
  return '<p class="ui stepnav">' + (next ? `<button type="button" class="btn" data-scenario="${next.id}">${TOUR.next(next.label)}</button>` : '')
    + `<button type="button" class="btn" data-topic="kulg">${TOUR.back}</button></p>`;
}

/** An open window keeps the Tab key: from its last control to the first and back, never to the page behind it. */
function holdFocus(e) {
  const box = $('intro');
  if (e.key !== 'Tab' || box.hidden) return;
  const all = [...box.querySelectorAll('button, a[href], input, select')].filter((x) => x.offsetParent);
  if (!all.length) return;
  const i = all.indexOf(document.activeElement);
  if (i < 0 || (e.shiftKey && i === 0) || (!e.shiftKey && i === all.length - 1)) { e.preventDefault(); all[e.shiftKey ? (i <= 0 ? all.length - 1 : i - 1) : 0].focus(); }
}

function showIntro(again) {
  if (!again) { try { if (localStorage.getItem(NOTICE_SEEN)) return; } catch (e) { /* show it */ } }
  const box = $('intro');
  setHtml(box, `<div class="intro-box" role="dialog" aria-modal="true" aria-labelledby="intro-title"><h2 id="intro-title">${NOTICE.title}</h2>${NOTICE.html}`
    + `<p class="ui"><button type="button" class="btn pri" id="intro-ok">${NOTICE.ok}</button></p></div>`);
  box.hidden = false;
  box.onclick = null;   // the notice closes with its button only
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  const close = () => { box.hidden = true; document.removeEventListener('keydown', onKey); try { localStorage.setItem(NOTICE_SEEN, '1'); } catch (e) { /* nothing to keep */ } };
  $('intro-ok').addEventListener('click', close);
  document.addEventListener('keydown', onKey);
  $('intro-ok').focus();
}

/**
 * A figure of «Teemad» keeps a minimum width so that its text stays readable, so on a narrow screen it scrolls
 * sideways. A hint above each such figure says so. The observer sees every redraw of the stage; a resize checks again.
 */
function markWideFigures(stage) {
  const check = () => {
    for (const fig of stage.querySelectorAll('.fig-scroll')) {
      let hint = fig.previousElementSibling;
      if (!hint || !hint.classList.contains('scroll-hint')) {
        hint = document.createElement('p');
        hint.className = 'scroll-hint';
        hint.textContent = SCROLL_HINT;
        fig.before(hint);
      }
      hint.classList.toggle('on', fig.scrollWidth > fig.clientWidth + 4);
      // a time series that does not fit opens at its newest end, once, so that a phone shows 2026 first
      if (fig.scrollWidth > fig.clientWidth + 4 && !fig.dataset.end && fig.querySelector('svg.months, svg.claim-lanes')) { fig.scrollLeft = fig.scrollWidth; fig.dataset.end = '1'; }
    }
  };
  let queued = false;
  const later = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; check(); }); } };
  new MutationObserver(later).observe(stage, { childList: true, subtree: true });
  addEventListener('resize', later);
}

function fail(message) { const el = $('fail'); el.textContent = message; el.hidden = false; }

// ---------- commentary ----------

function showCommentary() {
  if (state.view === 'teema') { topics.commentary(); return; }
  if (state.view === 'piiriala') {
    const v = VIEWS.piiriala;
    panel.show({ eyebrow: 'Radar ja kahur · väljamõeldud piiriala', title: v.title, html: v.html + v.after, src: v.src });
    return;
  }
  if (state.view === 'euroopa') { showAbroad(false); return; }
  // the map of the war: the air war's marks first (the reason to open this map), then the occupied area
  if (state.view === 'ukraina') { const v = VIEWS.ukraina; panel.show({ eyebrow: MENU_BG + ' · Ukraina ja Venemaa', title: v.title, html: bridge('ukrainaMap') + airwarPanel() + v.html, src: [...v.src, ...FRONT_SRC, ...AIRWAR_SRC.ua, ...AIRWAR_SRC.ru, ...AIRWAR_SRC.missiles, ...(HITS ? HITS.src : [])] }); return; }
  if (state.scenario === 'laht') { showGulf(); return; }
  const sc = SCENARIOS.find((s) => s.id === state.scenario);
  if (state.run && sc) {
    // a flight of the background names itself so, and says how it relates to Estonia
    const bg = FLIGHT_BG.includes(sc.id);
    panel.show({ eyebrow: bg ? MENU_BG + ' · ' + sc.group : sc.group + ' · ' + sc.label, title: sc.title, html: (bg ? bridge(sc.id) : '') + sc.html + statsHtml() + tourNav(sc.id), src: sc.src });
    return;
  }
  const inc = INCIDENTS.find((i) => i.id === state.incident);
  if (inc) {
    // an incident with a reconstruction opens it
    const rec = { i1111: 'nov11', i0519: 'mai19' }[inc.id];
    const more = rec ? `<p class="ui"><button type="button" class="btn pri" data-scenario="${rec}">Vaata rekonstruktsiooni</button></p>` : '';
    panel.show({ eyebrow: 'Juhtum · ' + inc.date.split('-').reverse().join('.'), title: inc.name, html: `<p>${inc.note.replace(/^<b>[^<]*<\/b>\s*/, '')}</p>${more}`, src: inc.src });
    return;
  }
  const v = VIEWS[state.view];
  const regional = state.view === 'regioon';
  panel.show({ eyebrow: regional ? 'Regioon · Ukrainast Soome laheni' : 'Eesti · 2025–2026', title: v.title, html: regional ? withAttacks(v.html, 'regioon') : `<p class="alert-row in-panel">${LANDING.alertRow}</p>${v.html}`, src: regional ? [...v.src, ...ATTACKS_TEXT.src] : v.src });
}

/** The Gulf of Finland: what the drones aim at, or, after a click on a Finnish mark or the button, Finland's position. */
function showGulf() {
  if (state.gulfPanel === 'soome') { showFinland(); return; }
  const targets = [...PLACES.filter((p) => p.id === 'ustluga' || p.id === 'primorsk'), ...GULF_PLACES.filter((p) => p.kind === 'target')];
  const strip = (h) => h.replace(/<\/p><p>/g, ' ').replace(/<\/?p>/g, '');
  let list = '<h3>Sihtmärgid</h3><ul class="targets">';
  for (const p of targets) list += `<li data-place="${p.id}"><b>${p.title}</b> ${strip(p.html)}</li>`;
  list += '</ul><p class="ui">Klõpsa sihtmärgil, et näha seda kaardil. Ristid Soome alal tähistavad sinna kukkunud droone.</p>';
  const src = [...new Set([...GULF_TARGETS_SRC, ...targets.flatMap((p) => p.src)])];
  panel.show({ eyebrow: 'Soome laht · 2025–2026', title: 'Ukraina droonid on teel Venemaa naftasadamate ja tehaste poole',
    html: GULF_TARGETS_INTRO + list + GULF_COUNT + GULF_SHORE + '<h3>Soome</h3><p class="ui"><button type="button" class="btn" data-gulf="soome">Soome seisukoht</button> Mida Soome ametivõimud on öelnud ja mida mitte.</p>', src });
  const pane = $('pane-selgitus');
  for (const li of pane.querySelectorAll('[data-place]')) li.addEventListener('click', () => mapView.openPlace(li.dataset.place));
  for (const b of pane.querySelectorAll('[data-gulf]')) b.addEventListener('click', () => { state.gulfPanel = 'soome'; showGulf(); });
}

/** Finland: the incidents, the position, and what Finland has not said. Opens from the Gulf of Finland map. */
function showFinland() {
  const fi = GULF_PLACES.filter((p) => p.id.startsWith('fi-')), seen = new Set();
  let list = '<ul class="targets">';
  for (const p of fi) {
    const key = p.group || p.id;
    if (seen.has(key)) continue;
    seen.add(key);
    const text = p.group ? GULF_GROUPS[p.group].html : p.html;
    const title = p.group ? 'Kouvola, Luumäki, Parikkala ja Iitti, märts–aprill 2026' : p.title;
    list += `<li data-place="${p.id}"><b>${title}</b> ${text.replace(/<\/p><p>/g, ' ').replace(/<\/?p>/g, '')}</li>`;
  }
  const src = [...new Set([...GULF_FINLAND_SRC, ...fi.flatMap((p) => (p.group ? GULF_GROUPS[p.group].src : p.src) || [])])];
  panel.show({ eyebrow: 'Soome laht · Soome', title: 'Soome seisukoht ja see, mida Soome ei ole öelnud',
    html: '<p class="ui"><button type="button" class="btn" data-gulf="sihtmargid">‹ Sihtmärgid</button></p><h3>Juhtumid Soomes</h3>' + list + '</ul>' + GULF_NORTH + GULF_FINLAND, src });
  const pane = $('pane-selgitus');
  for (const li of pane.querySelectorAll('[data-place]')) li.addEventListener('click', () => mapView.openPlace(li.dataset.place));
  for (const b of pane.querySelectorAll('[data-gulf]')) b.addEventListener('click', () => { state.gulfPanel = null; showGulf(); });
  for (const b of pane.querySelectorAll('[data-map]')) b.addEventListener('click', () => go('kaart', b.dataset.map));
}

/** The widest view: the commentary, the selected incident, and the list by country. */
function showAbroad(keepScroll) {
  const v = VIEWS.euroopa, a = state.abroad, esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const srcOf = (m) => m.src.map((k) => (SOURCES[k].u ? `<a href="${SOURCES[k].u}" rel="noopener">${esc(sourceShort(k))}</a>` : esc(sourceShort(k)))).join(' · ');
  const m = ABROAD.find((x) => x.id === a.selected);
  // the chosen incident opens in the card over the map, so that the list here keeps its place
  if (m) float.show({ eyebrow: `${COUNTRY_NAME[m.country]} · ${m.when}`, title: m.place, html: `<p>${esc(m.text)}</p><p class="src">${originName(m)} · ${resultName(m)}</p>${ABROAD_MORE[m.id] ? `<p><button type="button" class="btn" data-update="${ABROAD_MORE[m.id].go}">${ABROAD_MORE[m.id].t}</button></p>` : ''}<p class="src">Allikad: ${srcOf(m)}</p>` });
  else float.hide();
  if (m && ABROAD_MORE[m.id]) float.body.querySelector('[data-update]').addEventListener('click', () => { const x = ABROAD_MORE[m.id].go; selectAbroad(m.id); openUpdate(x); });
  // the list shows what the map shows: the chosen origins, the area of the area buttons, and the period of the strip
  const box = a.area && a.area !== 'euroopa' && CAMERAS[a.area] ? CAMERAS[a.area].box : null;
  const inArea = (x) => !box || (x.p[0] >= box[0] && x.p[0] <= box[2] && x.p[1] >= box[1] && x.p[1] <= box[3]);
  const span = a.range ? [monthIso(a.range[0]), monthIso(a.range[1])] : null;
  const inPeriod = (x) => !span || (x.date >= span[0] && x.date < span[1]);
  let list = '<div class="inc-list">';
  for (const c of Object.keys(COUNTRY_NAME)) {
    const rows = ABROAD.filter((x) => x.country === c && a.show[x.origin] && inArea(x) && inPeriod(x));
    if (!rows.length) continue;
    list += `<details${m && m.country === c ? ' open' : ''}><summary>${COUNTRY_NAME[c]} <span>${rows.length} ${rows.length === 1 ? 'kirje' : 'kirjet'}</span></summary><ul>`;
    for (const r of rows) list += `<li><button type="button" data-abroad="${r.id}" aria-pressed="${r.id === a.selected}"><span>${esc(r.when)}</span><span><b>${esc(r.place)}:</b> ${originName(r)}, ${resultName(r)}</span></button></li>`;
    list += '</ul></details>';
  }
  panel.show({ eyebrow: MENU_BG + ' · Euroopa 2022–2026', title: v.title, html: bridge('euroopa') + v.html + list + '</div>' + v.after, src: v.src, keepScroll });
}

/** A red ring clicked on the map of the war: the attacks a day in that sector of the front. */
function openSector(id) {
  const x = SECTORS.find((s) => s.id === id), k = FRONT_TEXT;
  if (!x) return;
  const times = (n) => (n === 1 ? 'ühe korra' : n + ' korda');
  const say = (x.avg < 1 ? k.boxLow : k.box).replace('{n} korda', times(Math.round(x.avg))).replace('{max} korda', times(x.max));
  float.show({ eyebrow: k.eyebrow, title: k.names[id], html: `<p>${say}</p><p>${k.note}</p><p class="src">${k.countSrc}</p>` });
}

/** A mark of the air war clicked on the map «Ukraina ja Venemaa»: its region's days, as a strip of the 61 days. */
function openAirwar(iso) {
  if (iso === CRIMEA.iso) {
    const k = AIRWAR_TEXT.crimea;
    float.show({ eyebrow: k.eyebrow, title: k.title, html: `<p>${k.card.replace('{d}', CRIMEA.days)}</p><p>${k.note}</p>${stripSvg(CRIMEA.strip, 'ru')}<p class="src">${AIRWAR_TEXT.cardSrc.ru}</p>` });
    return;
  }
  const r = AIRWAR.find((x) => x.iso === iso);
  if (!r) return;
  float.show({ eyebrow: AIRWAR_TEXT.cardEyebrow[r.side], title: AIRWAR_TEXT.names[r.iso] || r.name,
    // a few regions carry a note that a reader would otherwise miss (St Petersburg inside the Leningrad oblast, Kaliningrad)
    html: `<p>${AIRWAR_TEXT.card[r.side](r.days)}</p>${FRONT.includes(r.iso) ? `<p>${AIRWAR_TEXT.frontNote}</p>` : ''}${AIRWAR_TEXT.cardNote[r.iso] ? `<p>${AIRWAR_TEXT.cardNote[r.iso]}</p>` : ''}`
      + `${stripSvg(r.strip, r.side)}<p class="src">${AIRWAR_TEXT.cardSrc[r.side]}</p>`
      + ((AIRWAR_TEXT.cardNoteSrc[r.iso] || []).length ? `<p class="src">${AIRWAR_TEXT.cardNoteSrc[r.iso].map((k) => `<a href="${SOURCES[k].u}" rel="noopener">${sourceShort(k)}</a>`).join(' · ')}</p>` : '') });
}

/** A marker abroad clicked on the map. In the regional view, which shows only the Russian drones, it opens the Baltic
 *  part of the Europe map with that incident, as the button «Näita Vene droone lähiriikides» does. */
function openAbroad(id) {
  if (state.view !== 'euroopa') {
    const a = state.abroad;
    a.show = { ua: true, ru: true, unk: true }; a.selected = null; a.area = 'laanemeri';
    syncAbroadButtons();
    go('kaart', 'euroopa');
  }
  selectAbroad(id);
}

function selectAbroad(id) {
  const a = state.abroad;
  a.selected = a.selected === id ? null : id;
  const m = ABROAD.find((x) => x.id === a.selected);
  if (m && !a.show[m.origin]) { a.show[m.origin] = true; syncAbroadButtons(); }
  mapView.setAbroad({ selected: a.selected, show: a.show });
  if (m) mapView.reveal(m.p);
  drawAbroadTimeline();
  showAbroad(true);
  panel.select('selgitus');
}

function syncAbroadButtons() {
  for (const b of document.querySelectorAll('[data-origin]')) b.setAttribute('aria-pressed', state.abroad.show[b.dataset.origin] ? 'true' : 'false');
  for (const b of document.querySelectorAll('[data-area]')) b.setAttribute('aria-pressed', b.dataset.area === state.abroad.area ? 'true' : 'false');
}

/** The Europe map's timeline spans the months from January 2022 to January 2027; a period is a pair of month indices. */
const SPAN_FROM = 2022, SPAN_MONTHS = 60;
const monthIso = (i) => `${SPAN_FROM + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}-01`;
const monthOf = (iso) => (Number(iso.slice(0, 4)) - SPAN_FROM) * 12 + Number(iso.slice(5, 7)) - 1 + (Number(iso.slice(8, 10)) - 1) / 31;
const yearOf = (i) => SPAN_FROM + Math.floor(i / 12);
const monthText = (i) => `${MONTH_ABBR[i % 12]} ${yearOf(i)}`;
/** What a screen reader says for a period [ma, mb): the end is the last month inside it, mb − 1. */
const periodText = (ma, mb) => (yearOf(ma) === yearOf(mb - 1) ? `${MONTH_FROM[ma % 12]} ${MONTH_UNTIL[(mb - 1) % 12]} ${yearOf(ma)}` : `${MONTH_FROM[ma % 12]} ${yearOf(ma)} ${MONTH_UNTIL[(mb - 1) % 12]} ${yearOf(mb - 1)}`);
let abroadRange = null;   // the strip under the axis, made once

/** The period of the Europe map: the timeline's axis and the marks on the map. A selected incident outside it is let go.
 *  final: the drag has ended, so the map follows too. */
function setAbroadRange(ma, mb, final) {
  const a = state.abroad;
  a.range = [ma, mb];
  const from = monthIso(ma), to = monthIso(mb);
  const m = ABROAD.find((x) => x.id === a.selected);
  if (m && !(m.date >= from && m.date < to)) a.selected = null;
  drawAbroadTimeline();
  if (final) { mapView.setAbroad({ period: { from, to }, selected: a.selected }); showAbroad(true); }
}

/** The key under the timeline of Europe: the marks of the timeline in the words of the map's key. */
function timelineKey() {
  const word = (icon) => LEGEND.find((x) => x[0] === icon && x[2].includes('euroopa'))[1];
  const item = (svg, icon) => `<li><svg viewBox="-9 -9 18 18" aria-hidden="true">${svg}</svg>${word(icon)}</li>`;
  return '<ul class="tl-key">' + item('<circle r="4.4" fill="var(--violet)"/>', 'ab-ua') + item('<rect x="-4.2" y="-4.2" width="8.4" height="8.4" fill="var(--amber)"/>', 'ab-ru')
    + item('<circle r="3.8" fill="var(--paper)" stroke="var(--muted)" stroke-width="1.6" stroke-dasharray="2.4 2"/>', 'ab-unk')
    + item('<path d="M0 -5L4.4 4H-4.4Z" fill="var(--amber)"/>', 'abk-missile-ru') + item('<path d="M-5.4 -2H5.4L2.6 3.6H-2.6Z" fill="none" stroke="var(--muted)" stroke-width="1.5"/>', 'abk-ship-unk')
    + item('<circle r="6.6" fill="none" stroke="var(--teal)" stroke-width="1.9"/>', 'ab-ua-shot') + '</ul>';
}

/** The chosen period on one axis; every incident is a mark in the shape and colour that it has on the map. Below the
 *  axis, the strip with two handles chooses the period; with a mouse, a drag across the axis does the same. */
function drawAbroadTimeline() {
  const a = state.abroad, [ma, mb] = a.range || [0, SPAN_MONTHS], span = mb - ma;
  const W = 1000, x0 = 16, x1 = 984, from = monthIso(ma), to = monthIso(mb);
  const X = (iso) => x0 + (x1 - x0) * (monthOf(iso) - ma) / span;
  // the axis sits low enough for the tallest stack of 2026; a mark that was shot down has a ring, so the rows keep apart
  const AXIS = 128, ROW = 12.5;
  let h = `<svg class="tl-detail" viewBox="0 0 ${W} ${AXIS + 22}" role="group" aria-label="Juhtumid teistes riikides ajajoonel, ${periodText(ma, mb)}"><rect class="brush" x="0" y="0" width="0" height="${AXIS}" hidden/><line class="axis" x1="${x0}" y1="${AXIS}" x2="${x1}" y2="${AXIS}"/>`;
  if (span <= 24) {
    // months; with more than 14 of them every third is named; January and the first month carry the year
    for (let i = ma; i <= mb; i++) {
      const x = X(monthIso(i));
      h += `<line class="tick" x1="${x}" y1="${AXIS - 4}" x2="${x}" y2="${AXIS + 4}"/>`;
      if (i < mb && (span <= 14 || (i - ma) % 3 === 0)) {
        const name = i % 12 === 0 || i === ma ? monthText(i) : MONTH_ABBR[i % 12];
        h += `<text x="${(x + X(monthIso(i + 1))) / 2}" y="${AXIS + 18}" text-anchor="middle">${name}</text>`;
      }
    }
  } else {
    for (let y = SPAN_FROM + Math.ceil(ma / 12); y * 12 <= (SPAN_FROM * 12) + mb; y++) {
      const x = X(`${y}-01-01`);
      h += `<line class="tick" x1="${x}" y1="${AXIS - 6}" x2="${x}" y2="${AXIS + 6}"/>`;
      if ((y - SPAN_FROM + 1) * 12 <= mb) h += `<text class="yr" data-year="${y}" role="button" tabindex="0" x="${X(`${y}-07-02`)}" y="${AXIS + 18}" text-anchor="middle">${y}</text>`;
    }
  }
  const rows = [];   // the last x used in each row; a mark goes to the lowest row with room
  for (const m of [...ABROAD].sort((p, q) => (p.date < q.date ? -1 : 1))) {
    if (!a.show[m.origin] || m.date < from || m.date >= to) continue;
    const x = X(m.date);
    let row = rows.findIndex((last) => x - last >= 13);
    if (row < 0) { row = rows.length; rows.push(0); }
    rows[row] = x;
    const y = AXIS - 11 - row * ROW, sel = m.id === a.selected, r = sel ? 5 : 4;
    // a missile is a triangle and a ship a boat, in the colour of its origin; a drone keeps the shape of the map
    const paint = m.origin === 'ua' ? 'fill="var(--violet)"' : m.origin === 'ru' ? 'fill="var(--amber)"' : 'fill="var(--paper)" stroke="var(--muted)" stroke-width="1.4"';
    const shape = m.kind === 'missile' ? `<path d="M${x} ${y - r - 1}L${x + r} ${y + r}H${x - r}Z" ${paint}/>`
      : m.kind === 'ship' ? `<path d="M${x - r - 1} ${y - 1}H${x + r + 1}L${x + r * 0.5} ${y + r}H${x - r * 0.5}Z" ${paint}/>`
        : m.origin === 'ua' ? `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--violet)"/>`
          : m.origin === 'ru' ? `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" fill="var(--amber)"/>`
            : `<circle cx="${x}" cy="${y}" r="${r - 0.8}" fill="var(--paper)" stroke="var(--muted)" stroke-width="1.6" stroke-dasharray="2.4 2"/>`;
    h += `<g class="ev${sel ? ' sel' : ''}" data-id="${m.id}" tabindex="0" role="button" aria-pressed="${sel}" aria-label="${m.when} ${COUNTRY_NAME[m.country]}, ${m.place}">`
      + `<circle cx="${x}" cy="${y}" r="7" fill="transparent"/>${shape}${m.result === 'shot' ? `<circle cx="${x}" cy="${y}" r="${r + 2.4}" fill="none" stroke="var(--teal)" stroke-width="1.7"/>` : ''}${sel ? `<circle cx="${x}" cy="${y}" r="${r + (m.result === 'shot' ? 4.6 : 3.4)}" fill="none" stroke="var(--ink)" stroke-width="2"/>` : ''}</g>`;
  }
  // the axis is redrawn on every change; the strip below it is made once, so that a handle keeps its drag
  let detail = $('track').querySelector('svg.tl-detail');
  if (!abroadRange || !$('track').contains(abroadRange.el)) {
    $('track').textContent = '';
    abroadRange = createRange($('track'), {
      months: SPAN_MONTHS, label: (i, end) => (end ? `${MONTH_NAME[(i - 1) % 12]} ${yearOf(i - 1)}` : `${MONTH_NAME[i % 12]} ${yearOf(i)}`),
      marks: ABROAD.map((m) => ({ month: monthOf(m.date), colour: m.origin === 'ua' ? 'var(--violet)' : m.origin === 'ru' ? 'var(--amber)' : 'var(--muted)' })),
      years: [2022, 2023, 2024, 2025, 2026].map((y) => ({ month: (y - SPAN_FROM) * 12 + 6, text: String(y) })),
      text: ABROAD_RANGE_TEXT, start: [ma, mb], onChange: setAbroadRange
    });
    abroadRange.el = $('track').querySelector('.tl-range');
    detail = null;
  }
  const holder = document.createElement('div'); setHtml(holder, h + '</svg>');
  const first = !detail;
  if (detail) detail.replaceWith(holder.firstChild); else $('track').prepend(holder.firstChild);
  // on a phone the timeline is wider than the screen: the newest end shows first
  if (first) { $('track').insertAdjacentHTML('beforeend', timelineKey()); requestAnimationFrame(() => { const el = $('track'); if (el.scrollWidth - el.clientWidth > 40) el.scrollLeft = el.scrollWidth; }); }
  const svgEl = $('track').querySelector('svg.tl-detail');
  for (const t of svgEl.querySelectorAll('text.yr')) {
    const y = Number(t.dataset.year), go = () => abroadRange.set((y - SPAN_FROM) * 12, (y - SPAN_FROM + 1) * 12);
    t.addEventListener('click', go);
    t.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  }
  // with a mouse, a drag across the axis chooses a period (on a touch screen the drag scrolls, so the handles do it)
  svgEl.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('.ev, text.yr')) return;
    const r = svgEl.getBoundingClientRect(), toX = (cx) => Math.max(x0, Math.min(x1, (cx - r.left) / r.width * W));
    const toMonth = (x) => ma + (x - x0) / (x1 - x0) * span, brush = svgEl.querySelector('.brush'), sx = toX(e.clientX);
    svgEl.setPointerCapture(e.pointerId);
    const move = (ev) => { const x = toX(ev.clientX); brush.hidden = false; brush.setAttribute('x', Math.min(sx, x)); brush.setAttribute('width', Math.abs(x - sx)); };
    const up = (ev) => {
      svgEl.removeEventListener('pointermove', move); svgEl.removeEventListener('pointerup', up); brush.hidden = true;
      const p = Math.floor(toMonth(Math.min(sx, toX(ev.clientX)))), q = Math.ceil(toMonth(Math.max(sx, toX(ev.clientX))));
      if (q - p >= 1 && Math.abs(toX(ev.clientX) - sx) > 8) abroadRange.set(p, q);
    };
    svgEl.addEventListener('pointermove', move); svgEl.addEventListener('pointerup', up);
  });
  for (const g of $('track').querySelectorAll('.ev')) {
    g.addEventListener('click', () => selectAbroad(g.dataset.id));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectAbroad(g.dataset.id); } });
  }
}

function statsHtml() {
  const s = state.run.stats, cell = (n, label) => `<div><b>${n}</b><span>${label}</span></div>`;
  if (s.drones > 1) {
    return '<div class="stats">' + cell(s.drones, 'drooni startis') + cell(s.hitTarget, 'jõudis sihtmärgini') + cell(s.destroyedByRussia, 'hävitas Venemaa õhutõrje')
      + cell(s.crashed, 'kukkus alla või sööstis sihtmärgist mööda') + cell(s.enteredEE, 'sisenes Eesti õhuruumi') + cell(s.endedInEE, 'lõpetas lennu Eestis') + '</div>'
      + `<p class="ui">Läbimäng nr ${state.seed}. Nupuga «Uus läbimäng» saab uue tulemuse. Sageli ei jõua Eestisse ükski droon.</p>`;
  }
  if (state.spec.scripted && !state.spec.scripted.alerts.length) return '';
  if (state.spec.scripted) return '<div class="stats">' + cell(s.minutesInEE, 'min Eesti õhuruumis') + cell(state.spec.scripted.alerts.length, 'maakonnas ohuteavitus') + cell(s.shotDown, s.shotDown === 1 ? 'droon tulistati alla' : 'drooni tulistati alla') + '</div>';
  return '<div class="stats">' + cell(s.minutesInEE, 'min Eesti õhuruumis') + cell(s.alerts, s.alerts === 1 ? 'ohuteavitus' : 'ohuteavitust') + cell(hm(s.endT - 600), 'lennuaeg näidislennu algusest') + '</div>'
    + '<p class="ui note">Näidislend algab Venemaal Pihkva oblastis, umbes 65 km kaugusel Läti piirist. Kogu lennuaeg Ukrainast oleneb stardikohast ja on mitu tundi pikem.</p>';
}

// ---------- the bar: timeline, scrubber, sliders ----------

const MONTHS = ['märts', 'apr', 'mai', 'juuni', 'juuli', 'aug', 'sept', 'okt', 'nov'];
const CALENDAR_ARIA = (early) => (early ? 'Juhtumid ajajoonel: august 2025 ning märtsist novembrini 2026' : 'Juhtumid ajajoonel, märtsist novembrini 2026');
function dayOfSeason(date) { return (Date.parse(date + 'T00:00:00Z') - Date.parse('2026-03-01T00:00:00Z')) / 864e5; }

/**
 * Centres of labels on one row for points xs (sorted), at least gap apart and inside [lo, hi]. Labels that would
 * overlap form a group, spaced gap apart and centred on the mean of their points; groups merge until none overlap.
 * Invariant: every pass either ends with no overlap or merges two groups, so it ends after at most xs.length passes.
 */
export function spreadLabels(xs, gap, lo, hi) {
  let groups = xs.map((x) => [x]);
  const place = (g) => {
    const mean = g.reduce((a, b) => a + b, 0) / g.length, w = (g.length - 1) * gap;
    const start = Math.min(Math.max(mean - w / 2, lo), hi - w);
    return g.map((_, i) => start + i * gap);
  };
  for (let pass = 0; pass <= xs.length; pass++) {
    const pos = groups.map(place);
    const k = pos.findIndex((p, i) => i > 0 && p[0] - pos[i - 1][pos[i - 1].length - 1] < gap);
    if (k < 0) return pos.flat();
    groups.splice(k - 1, 2, groups[k - 1].concat(groups[k]));
  }
  return groups.map(place).flat();
}

// on a phone the timeline fits the screen's width instead of scrolling sideways
const calNarrow = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(max-width: 600px)') : null;

function drawCalendar() {
  // An incident before the season (Aakre, 24 August 2025) stands on a short segment of its own, marked with its year
  // and cut off from the season's axis by a break, so that the months keep their scale. On a phone the drawing is
  // narrower with larger text, the date labels stand on two alternating rows, and each year stands under its month.
  const early = INCIDENTS.filter((inc) => dayOfSeason(inc.date) < 0), narrow = !!(calNarrow && calNarrow.matches);
  // under the map «Soome laht» the events in Finland and on the Gulf hang below the axis, and the months stand under them
  const gulf = state.scenario === 'laht' && !state.run, low = gulf ? (narrow ? 58 : 46) : 0;
  const W = narrow ? 560 : 1000, H = (narrow ? 100 : 74) + low, ya = narrow ? 64 : 52, ym = (narrow ? 82 : 70) + low, gap = narrow ? 66 : 40;
  const e0 = narrow ? 14 : 24, e1 = narrow ? 62 : 96, x0 = early.length ? (narrow ? 88 : 124) : e0, x1 = W - e0, days = 275;
  const X = (d) => x0 + (x1 - x0) * d / days;
  let h = `<svg class="cal${narrow ? ' narrow' : ''}" viewBox="0 0 ${W} ${H}" role="group" aria-label="${CALENDAR_ARIA(early.length > 0)}"><line class="axis" x1="${x0}" y1="${ya}" x2="${x1}" y2="${ya}"/>`;
  if (early.length) {
    const yr = early[0].date.slice(0, 4), mid = (e0 + e1) / 2;
    h += `<line class="axis" x1="${e0}" y1="${ya}" x2="${e1}" y2="${ya}"/>`
      + (narrow ? `<text x="${mid}" y="${ym}" text-anchor="middle">${MONTH_ABBR[Number(early[0].date.slice(5, 7)) - 1]}</text><text x="${mid}" y="${ym + 15}" text-anchor="middle">${yr}</text>`
        : `<text x="${mid}" y="${ym}" text-anchor="middle">${yr}</text>`)
      + `<path class="axis" d="M${e1 + 6} ${ya + 6}l6 -12M${e1 + 14} ${ya + 6}l6 -12" fill="none"/>`;
  }
  let d = 0;
  [31, 30, 31, 30, 31, 31, 30, 31, 30].forEach((len, i) => {
    const name = i === 0 && early.length && !narrow ? MONTHS[0] + ' 2026' : MONTHS[i];
    h += `<line class="tick" x1="${X(d)}" y1="${ya - 6}" x2="${X(d)}" y2="${ya + 6}"/><text x="${X(d + len / 2)}" y="${ym}" text-anchor="middle">${name}</text>`;
    if (i === 0 && early.length && narrow) h += `<text x="${X(d + len / 2)}" y="${ym + 15}" text-anchor="middle">2026</text>`;
    d += len;
  });
  h += `<line class="tick" x1="${X(d)}" y1="${ya - 6}" x2="${X(d)}" y2="${ya + 6}"/>`;
  // the labels stay on their row: a group of dates too close for their labels spreads sideways around its dates, and a
  // slanted line ties each label to its dot (25, 27 and 31 March lie within 14 units of the axis). On the timeline a
  // label shows the day and month; the year stands under the axis.
  const at = (inc) => (dayOfSeason(inc.date) < 0 ? e0 + (e1 - e0) * (early.indexOf(inc) + 1) / (early.length + 1) : X(dayOfSeason(inc.date)));
  const items = INCIDENTS.map((inc) => ({ inc, x: at(inc) })).sort((a, b) => a.x - b.x);
  const rows = narrow ? [0, 1] : [0], lx = [], ly = [];
  for (const r of rows) {
    const idx = items.map((_, i) => i).filter((i) => i % rows.length === r);
    const xs = spreadLabels(idx.map((i) => items[i].x), gap, e0 + gap / 2 - 2, x1 - gap / 2 + 2);
    idx.forEach((i, k) => { lx[i] = xs[k]; ly[i] = narrow ? (r ? 42 : 20) : 30; });
  }
  items.forEach(({ inc, x }, i) => {
    // a selection keeps the violet of a Ukrainian drone and adds an ink ring
    const y = ly[i], sel = inc.id === state.incident, c = 'var(--violet)', hw = gap / 2 - 1;
    h += `<g class="ev${sel ? ' sel' : ''}" data-id="${inc.id}" tabindex="0" role="button" aria-pressed="${sel}" aria-label="${inc.label} ${inc.name}">`
      + `<polyline points="${lx[i]},${y + 4} ${lx[i]},${y + 8} ${x},${y + 15} ${x},${ya}" fill="none" stroke="${c}" stroke-width="1.2"/>`
      + `<circle cx="${x}" cy="${ya}" r="${sel ? 6.5 : 5}" fill="${c}" stroke="var(${sel ? '--ink' : '--paper'})" stroke-width="${sel ? 2.2 : 1.5}"/>`
      + `<text x="${lx[i]}" y="${y}" text-anchor="middle">${inc.label.slice(0, 5)}</text>`
      + `<rect class="hit" x="${lx[i] - hw}" y="${y - 16}" width="${2 * hw}" height="${narrow ? 22 : 22}" fill="transparent"/><circle class="hit" cx="${x}" cy="${ya}" r="10" fill="transparent"/></g>`;
  });
  if (gulf) {
    const ev = GULF_EVENTS.map((e) => ({ e, x: X(dayOfSeason(e.date)) })), gx = [], gy = [], gw = narrow ? 58 : 74;
    for (const r of narrow ? [0, 1] : [0]) {
      const idx = ev.map((_, i) => i).filter((i) => i % (narrow ? 2 : 1) === r);
      const xs = spreadLabels(idx.map((i) => ev[i].x), narrow ? 62 : gw + 6, e0 + gw / 2, x1 - gw / 2 + 2);
      idx.forEach((i, k) => { gx[i] = xs[k]; gy[i] = ya + (narrow ? (r ? 62 : 38) : 36); });
    }
    ev.forEach(({ e, x }, i) => {
      const my = ya + 11, y = gy[i], day = `${e.date.slice(8)}.${e.date.slice(5, 7)}`;
      const shape = e.mark === 'wreck' ? `<path d="M${x - 4} ${my - 4}l8 8M${x + 4} ${my - 4}l-8 8" stroke="var(--violet)" stroke-width="2.2"/>`
        : e.mark === 'seen' ? `<circle cx="${x}" cy="${my}" r="3.6" fill="var(--paper)" stroke="var(--muted)" stroke-width="1.8"/>`
          : e.mark === 'ru' ? `<rect x="${x - 4}" y="${my - 4}" width="8" height="8" fill="var(--amber)"/>`
            : `<path d="M${x} ${my - 6}v12M${x - 6} ${my}h12M${x - 4.2} ${my - 4.2}l8.4 8.4M${x + 4.2} ${my - 4.2}l-8.4 8.4" stroke="var(--violet)" stroke-width="1.7"/>`;
      h += `<g class="gev" data-i="${i}" tabindex="0" role="button" aria-label="${day} ${e.name}"><polyline points="${x},${my + 6} ${x},${my + 8} ${gx[i]},${y - 11}" fill="none" stroke="var(--muted)" stroke-width="1"/>${shape}`
        + `<text x="${gx[i]}" y="${y}" text-anchor="middle">${day}</text>${narrow ? '' : `<text class="nm" x="${gx[i]}" y="${y + 12}" text-anchor="middle">${e.name.split(' ja ')[0]}</text>`}`
        + `<rect class="hit" x="${gx[i] - gw / 2}" y="${y - 12}" width="${gw}" height="${narrow ? 18 : 28}" fill="transparent"/><circle class="hit" cx="${x}" cy="${my}" r="9" fill="transparent"/></g>`;
    });
  }
  $('track').innerHTML = h + '</svg>';
  for (const g of $('track').querySelectorAll('.gev')) {
    const e = GULF_EVENTS[Number(g.dataset.i)], open = () => (e.abroad ? openAbroad(e.abroad) : mapView.openPlace(e.place));
    g.addEventListener('click', open);
    g.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); open(); } });
  }
  for (const g of $('track').querySelectorAll('.ev')) {
    g.addEventListener('click', () => selectIncident(g.dataset.id));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectIncident(g.dataset.id); } });
  }
}

const MARK_COLOR = { al: '--alert', cr: '--alert', ee: '--teal', ru: '--amber', vi: '--violet' };
/**
 * The band above the timeline: the altitude of one drone over the run, on one time scale with the marks below, and the
 * stretches when the Estonian air picture holds a track of it. The drone is the only one, or in a wave the first that
 * entered Estonia. A reconstruction has no computed air picture, and its altitude is an assumption that no source
 * gives, so a reconstruction gets no band: drawn, the assumed altitude would read as a known fact.
 * The scale's top is a round 100 m above the highest altitude, so the line never touches the band's top.
 */
function altitudeBand(run, X, x0, x1, many) {
  if (!run.frames.some((f) => f.tracks.length)) { altNowX = null; return { svg: '', height: 0 }; }
  const i = Math.max(0, many ? run.drones.findIndex((d) => d.eeEntries > 0) : 0), id = run.drones[i].id;
  // on a phone's narrow strip the two labels stand on two rows
  const two = x1 - x0 < 600, fr = run.frames, H = two ? 60 : 46, top = two ? 28 : 14, bottom = H - 4;
  let maxAlt = 0;
  const aloft = (f) => f.s[i] === 1 || f.s[i] === 2;   // flying, or falling after a hit
  for (const f of fr) if (aloft(f)) maxAlt = Math.max(maxAlt, f.d[i * 6 + 3]);
  const scaleTop = Math.max(100, Math.ceil((maxAlt + 1) / 100) * 100), Y = (a) => bottom - (bottom - top) * a / scaleTop;
  // tracked stretches, from the frames' track lists
  const spans = []; let from = null;
  for (const f of fr) {
    const held = f.tracks.some((tr) => tr[0] === id);
    if (held && from == null) from = f.t;
    if (!held && from != null) { spans.push([from, f.t]); from = null; }
  }
  if (from != null) spans.push([from, fr[fr.length - 1].t]);
  // at most one point per pixel of the band's width
  const step = Math.max(1, Math.floor(fr.length / (x1 - x0))), pts = [];
  for (let k = 0; k < fr.length; k += step) if (aloft(fr[k])) pts.push(`${X(fr[k].t).toFixed(1)},${Y(fr[k].d[i * 6 + 3]).toFixed(1)}`);
  let svg = `<g class="alt-band">`;
  for (const [a, b] of spans) svg += `<rect class="alt-held" x="${X(a).toFixed(1)}" y="${top}" width="${Math.max(1, X(b) - X(a)).toFixed(1)}" height="${bottom - top}"/>`;
  svg += `<line class="alt-base" x1="${x0}" x2="${x1}" y1="${bottom}" y2="${bottom}"/>`;
  if (pts.length > 1) svg += `<polyline class="alt-line" points="${pts.join(' ')}"/>`;
  svg += `<text x="${x0}" y="10">${RUN_ALT.label(scaleTop)}${many ? ' · ' + RUN_ALT.wave(i + 1) : ''}</text>`;
  if (spans.length) svg += two ? `<text x="${x0}" y="23">${RUN_ALT.tracked}</text>` : `<text x="${x1}" y="10" text-anchor="end">${RUN_ALT.tracked}</text>`;
  svg += `<line class="alt-now" id="alt-now" x1="${x0}" x2="${x0}" y1="${top - 2}" y2="${bottom}"/></g>`;
  altNowX = X;
  return { svg, height: H };
}
let altNowX = null;
function drawRunTimeline() {
  const run = state.run, end = run.stats.endT, narrow = !!(calNarrow && calNarrow.matches);
  // on a phone the strip is as wide as the screen, so that the whole flight and its slider stay in view
  const W = narrow ? Math.max(260, $('track').clientWidth) : 1000, x0 = 8, x1 = W - 8, X = (t) => x0 + (x1 - x0) * t / end;
  const entered = new Set(run.drones.filter((d) => d.eeEntries > 0).map((d) => d.id)), many = run.drones.length > 1;
  const AH = altitudeBand(run, X, x0, x1, many);
  let h = `<svg viewBox="0 0 ${W} ${40 + AH.height}" aria-hidden="true">${AH.svg}<g transform="translate(0 ${AH.height})"><line class="axis" x1="${x0}" y1="22" x2="${x1}" y2="22"/>`;
  const stepH = narrow ? [900, 1800, 3600, 7200, 10800, 14400].find((s) => (x1 - x0) * s / end >= 52) || 21600 : end > 5 * 3600 ? 3600 : end > 2 * 3600 ? 1800 : 900;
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
  h += '</g></svg><label class="scrub"><input type="range" id="scrub" min="0" max="' + end + '" step="10" value="' + Math.round(state.t) + '" aria-label="Lennu aeg"></label>';
  $('track').innerHTML = `<div${narrow ? ' class="fit"' : ''}>` + h + '</div>';
  $('scrub').addEventListener('input', (e) => { state.t = Number(e.target.value); render(); });
}

/** The sliders of the mode: the radar's place, altitude and antenna; the gun's direction, altitude and debris. */
function drawSceneControls() {
  const s = border.get(), radar = s.mode === 'radar', L = BZ.sliders;
  const slider = (id, label, min, max, step, value) => `<label for="${id}">${label} <output id="${id}-out"></output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
  setHtml($('track'), '<div class="sliders">'
    + (radar ? slider('sc-u', L.u, 0, 1000, 1, Math.round(s.u * 1000)) : slider('sc-aim', L.aim, -180, 180, 1, s.aim))
    + slider('sc-alt', L.alt, 20, 600, 10, s.altM)
    + (radar ? slider('sc-ant', L.ant, 10, 60, 5, s.antennaM) : `<label class="check" for="sc-deb"><input type="checkbox" id="sc-deb"${s.debris ? ' checked' : ''}> ${L.debris}</label>`)
    + '</div>');
  // a direction is written as a compass point and degrees from north, as a reader would say it
  const compass = (deg) => { const b = ((90 - deg) % 360 + 360) % 360; return `${['põhi', 'kirre', 'ida', 'kagu', 'lõuna', 'edel', 'lääs', 'loode'][Math.round(b / 45) % 8]}, ${Math.round(b)}°`; };
  const out = () => {
    const v = border.get();
    $('sc-alt-out').textContent = v.altM + ' m';
    if (radar) { $('sc-ant-out').textContent = v.antennaM + ' m'; $('sc-u-out').textContent = BZ.minute(border.minute()); }
    else $('sc-aim-out').textContent = compass(v.aim);
  };
  if (radar) {
    $('sc-u').addEventListener('input', (e) => { border.set({ u: Number(e.target.value) / 1000 }); out(); });
    $('sc-ant').addEventListener('input', (e) => { border.set({ antennaM: Number(e.target.value) }); out(); });
  } else {
    $('sc-aim').addEventListener('input', (e) => { border.set({ aim: Number(e.target.value) }); out(); });
    $('sc-deb').addEventListener('change', (e) => border.set({ debris: e.target.checked }));
  }
  $('sc-alt').addEventListener('input', (e) => { border.set({ altM: Number(e.target.value) }); out(); });
  $('scene-play').hidden = !radar;
  out();
}

function drawBar() {
  $('app').classList.toggle('landing', state.view === 'eesti' && !state.run && state.scenario === 'juhtumid');
  const scene = state.view === 'piiriala', wide = state.view === 'euroopa', topic = state.view === 'teema';
  $('transport').hidden = scene || wide || topic || !state.run;
  $('scene-ctl').hidden = !scene;
  $('abroad-ctl').hidden = !wide;
  $('again').hidden = state.scenario !== 'wave';
  if (topic) return;   // a topic writes its own bar
  if (scene) drawSceneControls();
  else if (wide) drawAbroadTimeline();
  else if (state.view === 'ukraina') $('track').innerHTML = `<p class="ua-key">${UA_KEY}</p>`;
  else if (state.run) drawRunTimeline();
  else drawCalendar();
}

// ---------- playback ----------

let lastNow = 0, rafId = 0;

// ---------- sound ----------
let sound = null;
/** The page's one sound, made on the first click that needs it. */
const theSound = () => (sound = sound || createSound());
/** Show or hide the listener and the note beside the button, to match the state of the sound. */
function syncSound() {
  const on = !!(sound && sound.on), l = state.listener;
  $('sound').setAttribute('aria-pressed', on ? 'true' : 'false');
  $('sound').disabled = !l;
  $('sound').title = l ? '' : 'Sellel lennul heli ei ole, sest droon ei jõua Eesti maismaa kohale';
  mapView.setListener(on && state.run ? l : null);
  $('sound-note').hidden = !(on && l);
  if (on && l) $('sound-note').textContent = 'Sünteesitud heli, mitte salvestis. Nii kuuleks seda inimene, kes seisab ' + (l.name ? 'kaardil märgitud kohas (' + l.name + ').' : 'kaardil märgitud kohas.');
}
function hear() {
  if (!sound || !sound.on) return;
  const audible = state.playing && state.run && state.listener && MAP_VIEWS.includes(state.view);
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
  $('notice-count').textContent = ` · ${f.alerts.length} ${f.alerts.length === 1 ? 'maakond' : 'maakonda'}`;
  // in a reconstruction the alert is the one that was given that night; in the other flights the model's rule gives it
  $('notice-title').textContent = !(state.spec && state.spec.scripted) ? 'Ohuteavitus simulatsioonis' : 'Rekonstruktsioon: ohuteavitus ' + (SCENARIOS.find((x) => x.id === state.scenario) || {}).date;
}

function render() {
  if (!state.run) return;
  mapView.renderFrame(state.t);
  $('clock').textContent = state.clock0 == null ? 'Lennu algusest ' + hm(state.t) : 'Rekonstruktsioon · umbes kell ' + clockText(state.t);
  showNotice();
  const scrub = $('scrub');
  if (scrub && document.activeElement !== scrub) scrub.value = Math.round(state.t);
  const now = $('alt-now');
  if (now && altNowX) { const x = altNowX(state.t).toFixed(1); now.setAttribute('x1', x); now.setAttribute('x2', x); }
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

/**
 * Show a view: a map view, the border scene, or a topic. It changes only what is shown; go() decides which flight and
 * which map mode belong to it.
 */
function showView(view, keepCamera) {
  state.view = view;
  $('app').dataset.view = view;
  $('app').dataset.topic = view === 'teema' ? state.topic : '';
  syncMenus();
  const scene = view === 'piiriala', topic = view === 'teema';
  $('map').hidden = scene || topic; $('border').hidden = !scene; $('topic').hidden = !topic;
  $('legend').hidden = scene || topic; $('credit').hidden = scene || topic; $('credit-viina').hidden = view !== 'ukraina';
  $('clock').hidden = scene || topic || !state.run;
  if (scene || topic || view === 'euroopa' || !state.run) $('notice').hidden = true; else noticeKey = null;
  if (!topic) topics.hide();
  if (view !== 'euroopa' && float) float.hide();
  if (scene || topic) setPlaying(false);
  if (border && !scene) { border.play(false); border.show(false); }
  hear();
  if (topic) {
    topics.show(state.topic);
    drawBar();
    syncHere();
    return;
  }
  if (scene) {
    // the view works without WebGL: its 2D figures stand alone when the 3D overview cannot start
    if (!border) {
      border = createBorderView({ root: $('border'), stage3d: $('border-3d'), canvas: $('border-canvas'), labels: $('border-labels'), fig: $('border-fig') });
      border.onMove = (u) => { const el = $('sc-u'); if (el) el.value = Math.round(u * 1000); const o = $('sc-u-out'); if (o) o.textContent = BZ.minute(border.minute()); };
      border.onStop = () => { $('scene-play').setAttribute('aria-pressed', 'false'); $('scene-play').textContent = 'Esita'; };
      border.onStep = () => drawSceneControls();
    }
    border.show(true);
  } else {
    const wide = view === 'euroopa';
    // the bar first: its timeline takes height from the map, and the camera must fit the frame that is left
    drawBar();
    mapView.resize();
    mapView.setAbroad({ visible: wide, show: state.abroad.show, selected: state.abroad.selected });
    mapView.setRuNear(view === 'regioon');
    // Russia's launch directions stay on the regional map; the map «Ukraina ja Venemaa» shows where each side's weapons
    // are reported, one mark per region, instead of arrows that measured different things for the two sides
    mapView.setAttacks(view === 'regioon', false);
    mapView.setAirwar(view === 'ukraina');
    mapView.setUkraine(view === 'ukraina');
    const gulf = state.scenario === 'laht';
    if (!keepCamera) mapView.fly(CAMERAS[wide ? state.abroad.area : gulf ? 'laht' : view]);
    // the path of 11 November belongs to its reconstruction only: on the other maps it stood alone among the marks
    if (wide) mapView.setLayers({ scheme: false, nov11: false, incidents: false });
    else if (view === 'ukraina') mapView.setLayers({ scheme: false, nov11: false, incidents: false });
    else if (gulf) mapView.setLayers({ scheme: false, nov11: false, incidents: true, gulf: true });
    else mapView.setLayers({ measure: view === 'regioon' && !state.run, scheme: !state.run || state.scenario === 'wave', nov11: !!state.run && state.scenario === 'nov11', incidents: !state.run });
  }
  buildLegend();
  if (scene) drawBar();
  showCommentary();
}

/** Remove the flight from the map and the panel; the view stays. */
function clearRun() {
  setPlaying(false);
  state.run = null; state.spec = null; state.clock0 = null; state.listener = null;
  syncSound();
  mapView.setRun(null);
  panel.setRun(null);
}

/**
 * The one way to move between places of the page. menu 'kaart': id is a map of MAPS; 'lend': a flight of SCENARIOS;
 * 'teema': a topic of TOPICS. A map or a topic ends the flight that was on the map.
 */
function go(menu, id) {
  if (id === 'piiriala') menu = 'teema';   // a topic with a stage of its own; old links name it among the maps
  closeMenus();
  // every choice from a menu closes the legend: it explains one view, and on a phone it covers a third of the map
  $('legend').open = false;
  if (menu === 'lend') { openFlight(id); remember(); return; }
  clearRun();
  if (menu === 'teema' && id !== 'piiriala') { state.topic = id; showView('teema'); panel.select('selgitus'); remember(); return; }
  state.scenario = id === 'laht' ? 'laht' : 'juhtumid';
  state.gulfPanel = null;
  // an incident chosen on the map «Eesti» does not follow the reader to another map
  if (id !== 'eesti' && state.incident) { state.incident = null; mapView.selectIncident(null); drawCalendar(); }
  showView(id === 'laht' ? 'regioon' : id);
  panel.select('selgitus');
  remember();
}

/** Where the page is, as a menu and an item: for the header. */
function where() {
  if (state.view === 'teema') return ['teema', state.topic];
  if (state.view === 'piiriala') return ['teema', 'piiriala'];
  if (state.run) return ['lend', state.scenario];
  if (state.scenario === 'laht') return ['kaart', 'laht'];
  return ['kaart', state.view];
}

function selectIncident(id) {
  state.incident = state.incident === id ? null : id;
  mapView.selectIncident(state.incident);
  const inc = INCIDENTS.find((i) => i.id === state.incident);
  if (state.view === 'piiriala' || state.scenario !== 'juhtumid') return;
  if (inc) {
    if (state.view !== 'eesti') showView('eesti', true);
    const p = inc.pins[0].p;
    mapView.fly({ box: [p[0] - 1.5, p[1] - 0.55, p[0] + 1.1, p[1] + 0.55], pitch: 20 });
  }
  drawCalendar();
  showCommentary();
  panel.select('selgitus');
  remember();
}

// ---------- the browser's history ----------
// Each choice of a view, a flight or an incident is a step in the browser's history, written in the address's hash
// (#kaart/piiriala, #lend/mai19, #kaart/eesti/i0519, #teema/kulg/segamine), so that Back returns to the previous step, as a reader expects in
// the browser of Facebook or Messenger, and a link can open one view. Choosing another incident while one is chosen
// replaces the step instead of adding one. The first visit keeps an address without a hash.
let restoring = false;
/** Where the page and the panel stood at the reader's last click; the click itself may already change their height. */
const left = { y: 0, p: 0 };
function notePlace() { left.y = scrollY; left.p = $('pane-selgitus').scrollTop; }
/** After Back: the place that the step kept, once the view has its height again. */
function returnToPlace(s) {
  const put = () => { scrollTo({ top: (s && s.y) || 0, behavior: 'instant' }); $('pane-selgitus').scrollTop = (s && s.p) || 0; };
  requestAnimationFrame(() => { put(); requestAnimationFrame(put); });
}
const VALID = {
  kaart: new Set([...MAPS.map((m) => m.id), 'laht', 'piiriala']),
  lend: new Set(SCENARIOS.filter((x) => x.view).map((x) => x.id)),
  teema: new Set(TOPICS.map((t) => t.id))
};
function hashOf() {
  const [menu, id] = where();
  return '#' + menu + '/' + id + (menu === 'kaart' && id === 'eesti' && state.incident ? '/' + state.incident : menu === 'teema' && id === 'kulg' && topics.step ? '/' + topics.step : '');
}
function remember() {
  if (typeof history === 'undefined') return;
  markSeen();
  if (restoring) return;
  const h = hashOf();
  if (h === location.hash || (!location.hash && h === '#kaart/eesti')) return;
  const view = (x) => x.split('/').slice(0, 2).join('/'), inc = (x) => x.split('/').length > 2;
  const swap = h.startsWith('#kaart') && inc(h) && inc(location.hash) && view(h) === view(location.hash);
  // each step carries its depth, so that the Back button shows only when a step inside the page lies behind
  const i = (history.state && history.state.i) || 0;
  // the step that the reader leaves keeps its place on the page and in the panel, as they were at the click
  try { if (!swap) history.replaceState({ ...history.state, i, y: left.y, p: left.p }, '', location.href); } catch (e) { /* a sandboxed page */ }
  try { if (swap) history.replaceState({ i }, '', h); else history.pushState({ i: i + 1 }, '', h); } catch (e) { /* a sandboxed page keeps its address */ }
  syncBack();
}
/** Show the step that the address names; an unknown address shows the first view. */
function restore() {
  const m = /^#(kaart|lend|teema)\/([\w-]+)(?:\/(\w+))?$/.exec(location.hash);
  const ok = m && VALID[m[1]].has(m[2]) && (!m[3] || (m[1] === 'teema' ? m[2] === 'kulg' && m[3] in STEPS : INCIDENTS.some((i) => i.id === m[3])));
  restoring = true;
  try {
    const flight = ok && m[1] === 'teema' && m[2] === 'kulg';
    // a step back inside «Lennu kulg» keeps the view, with what the reader has set there
    if (!(flight && state.view === 'teema' && state.topic === 'kulg')) { if (ok) go(m[1], m[2]); else go('kaart', 'eesti'); }
    if (flight) { topics.showStep(m[3] || 'start'); return; }
    const want = ok && m[3] ? m[3] : null;
    if (state.view === 'eesti' && !state.run && state.incident !== want) selectIncident(want || state.incident);
  } finally { restoring = false; }
}

/** Run a flight and show it on the map view and with the camera that the flight names. */
function openFlight(id) {
  setPlaying(false);
  const sc = SCENARIOS.find((x) => x.id === id);
  if (!sc || !sc.view) { go('kaart', 'eesti'); return; }
  state.scenario = id; state.gulfPanel = null;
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
  showView(sc.view, true);
  mapView.fly(sc.camera);
  panel.select('selgitus');
  render();
  if (!reduced) setPlaying(true);
}

// ---------- the menus of the header ----------

/** Three disclosure menus: a button that opens a list of places. Escape or a click elsewhere closes them. */
/** The items of the three menus as list HTML, { kaart, lend, teema }; the menus and the table of contents share them.
 *  cls: the class of an item's button. */
function menuLists(cls = 'menu-item') {
  const item = (menu, id, label, hint) => `<li><button type="button" class="${cls}" data-go="${menu}:${id}"><b>${label}</b>${hint ? `<span>${hint}</span>` : ''}</button></li>`;
  const heading = (text) => `<li class="menu-group" role="presentation">${text}</li>`;
  // the core items first; the heading «Taust» before the first item of the background
  const withBg = (list, menu) => list.map((x, i) => (x.bg && !(list[i - 1] || {}).bg ? heading(MENU_BG) : '') + item(menu, x.id, x.label, x.hint)).join('');
  // the first item opens the overview that explains what the example flights show
  let flights = item('teema', 'kulg', TOUR.menu.label, TOUR.menu.hint), group = null;
  for (const sc of SCENARIOS) {
    if (!sc.group || FLIGHT_BG.includes(sc.id)) continue;
    if (sc.group !== group) { group = sc.group; flights += heading(FLIGHT_GROUPS[group] || group); }
    flights += item('lend', sc.id, sc.label);
  }
  const bgFlights = SCENARIOS.filter((sc) => sc.group && FLIGHT_BG.includes(sc.id));
  if (bgFlights.length) flights += heading(MENU_BG) + bgFlights.map((sc) => item('lend', sc.id, sc.label)).join('');
  return { kaart: withBg(MAPS, 'kaart'), lend: flights, teema: withBg(TOPICS, 'teema') };
}

// ---------- the table of contents, the Back button, and the views already seen ----------
// The table of contents lists every view of the three menus in one window, marks the current one, and marks with a
// tick the views that this browser has already opened (kept in browser storage, which may be missing; then nothing is
// ticked). The Back button in the header shows once the reader has taken a step inside the page, and steps back in the
// browser's history, which in the browsers of Facebook and Messenger is often out of sight.
const SEEN = 'droonid-seen';
function seenSet() { try { return new Set(JSON.parse(localStorage.getItem(SEEN) || '[]').map((x) => (x === 'kaart:piiriala' ? 'teema:piiriala' : x))); } catch (e) { return new Set(); } }
function markSeen() {
  const [m, id] = where(), s = seenSet();
  if (s.has(m + ':' + id)) return;
  s.add(m + ':' + id);
  try { localStorage.setItem(SEEN, JSON.stringify([...s])); } catch (e) { /* nothing to keep */ }
}
function syncBack() { const b = $('back'); if (b) b.hidden = !(history.state && history.state.i > 0); }

function showContents() {
  const box = $('intro'), lists = menuLists('toc-item'), seen = seenSet(), [cm, cid] = where();
  setHtml(box, `<div class="intro-box toc-box" role="dialog" aria-modal="true" aria-labelledby="toc-title"><button type="button" class="intro-x" aria-label="${CONTENTS.close}">×</button><h2 id="toc-title">${CONTENTS.title}</h2><p class="note">${CONTENTS.intro}</p>`
    // one column for each menu on a wide screen, one after another on a narrow one
    + '<div class="toc-cols">' + Object.keys(MENU_LABEL).map((m) => `<section class="toc-col"><h3>${MENU_LABEL[m]}</h3><ul class="toc-list">${lists[m]}</ul></section>`).join('') + '</div>'
    + `<p class="ui"><button type="button" class="btn" id="toc-close">${CONTENTS.close}</button></p></div>`);
  const items = [...box.querySelectorAll('.toc-item')];
  for (const b of items) {
    if (seen.has(b.dataset.go)) { b.classList.add('seen'); b.insertAdjacentHTML('beforeend', `<i class="toc-seen" title="${CONTENTS.seen}" aria-label="${CONTENTS.seen}">✓</i>`); }
    if (b.dataset.go === cm + ':' + cid) b.setAttribute('aria-current', 'true');
    b.addEventListener('click', () => { close(); const [m, id] = b.dataset.go.split(':'); go(m, id); });
  }
  box.hidden = false;
  const onKey = (e) => {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const i = items.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus();
  };
  const close = () => { box.hidden = true; document.removeEventListener('keydown', onKey); $('contents').focus(); };
  $('toc-close').addEventListener('click', close);
  box.querySelector('.intro-x').addEventListener('click', close);
  box.onclick = (e) => { if (e.target === box) close(); };
  document.addEventListener('keydown', onKey);
  (box.querySelector('.toc-item[aria-current="true"]') || items[0]).focus();
}

// ---------- «Viimati lisatud» ----------

/** Open the place that an entry of the list of additions names; the kinds are listed in src/content/updates.js. */
function openUpdate(address) {
  // an address may name the words to scroll to, after «|»
  const [target, words] = address.split('|'), [kind, id] = target.split(':'), part = id.split('/');
  if (kind === 'pane') { go('kaart', 'eesti'); panel.select(id); $('pane-' + id).scrollTop = 0; if (matchMedia('(max-width: 860px)').matches) setTimeout(() => document.querySelector('.tabs').scrollIntoView({ block: 'start' }), 700); }
  else if (kind === 'mode') topics.openMode(...part);
  else if (kind === 'incident') { go('kaart', 'eesti'); if (state.incident !== id) selectIncident(id); }
  else if (kind === 'place') { go('kaart', part[0]); mapView.openPlace(part[1]); }
  else if (kind === 'attack') {
    // the frame holds the start of the ribbon, Estonia and the place of the shoot-down in Finland, from which the reader comes
    go('kaart', 'regioon'); mapView.openAttack(id); mapView.fly({ box: [22, 55.5, 42, 65], pitch: 0 });
  }
  else if (kind === 'abroad') {
    const a = state.abroad;
    a.show = { ua: true, ru: true, unk: true }; a.area = 'euroopa'; a.range = null; a.selected = null;
    syncAbroadButtons();
    go('kaart', 'euroopa');
    openAbroad(id);
    // the reader comes from the map of Estonia, so the frame shows where the place lies
    const p = ABROAD.find((x) => x.id === id).p;
    mapView.fly({ box: [p[0] - 9, p[1] - 5.5, p[0] + 9, p[1] + 3], pitch: 0 });
  } else {
    // a view opens as a whole, without an incident that the reader chose there earlier
    if (id === 'euroopa') { Object.assign(state.abroad, { selected: null, area: 'euroopa', range: null, show: { ua: true, ru: true, unk: true } }); syncAbroadButtons(); }
    go(kind, id);
  }
  // the paragraph that the entry speaks of, when it does not stand at the top; after the panel and the stage have settled
  if (words) setTimeout(() => {
    const p = [...$('pane-selgitus').querySelectorAll('h3, h4, p, li')].find((x) => x.textContent.includes(words));
    if (!p) return;
    // on a phone the link first brings the stage into view by a smooth scroll, which this one has to outlast
    p.style.scrollMarginTop = '56px';
    p.scrollIntoView({ block: 'start', behavior: 'auto' });
  }, matchMedia('(max-width: 860px)').matches ? 700 : 120);
}

/** The whole list of additions in a window like the table of contents, by date, newest first. */
function showUpdates() {
  const box = $('intro'), days = [...new Set(UPDATES.items.map((x) => x.date))];
  const row = (x) => `<li>${x.go ? `<button type="button" class="toc-item" data-update="${addressOf(x)}"><b>${x.t}</b></button>` : `<span class="toc-item"><b>${x.t}</b></span>`}</li>`;
  setHtml(box, `<div class="intro-box toc-box" role="dialog" aria-modal="true" aria-labelledby="upd-title"><button type="button" class="intro-x" aria-label="${CONTENTS.close}">×</button><h2 id="upd-title">${UPDATES.title}</h2>`
    + (UPDATES.intro ? `<p class="note">${UPDATES.intro}</p>` : '')
    + '<div class="upd-days">' + days.map((d) => `<section class="upd-day"><h3>${d}</h3><ul class="toc-list">${UPDATES.items.filter((x) => x.date === d).map(row).join('')}</ul></section>`).join('') + '</div>'
    + `<p class="ui"><button type="button" class="btn" id="upd-close">${CONTENTS.close}</button></p></div>`);
  const close = () => { box.hidden = true; document.removeEventListener('keydown', onKey); };
  const back = () => { close(); const b = document.querySelector('[data-updates]'); if (b) b.focus(); };
  const items = [...box.querySelectorAll('[data-update]')];
  const onKey = (e) => {
    if (e.key === 'Escape') { back(); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const i = items.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus();
  };
  for (const b of items) b.addEventListener('click', () => { close(); openUpdate(b.dataset.update); });
  $('upd-close').addEventListener('click', back);
  box.querySelector('.intro-x').addEventListener('click', back);
  box.onclick = (e) => { if (e.target === box) back(); };
  document.addEventListener('keydown', onKey);
  box.hidden = false;
  items[0].focus();
}

function buildMenus() {
  const lists = menuLists();
  // the Back button stands first in the row of menus
  // on a phone the Back button shows only its arrow; its label stays for screen readers
  setHtml($('menus'), `<button type="button" class="btn back-btn" id="back" aria-label="${CONTENTS.backAria}" hidden>‹<span class="back-word">${CONTENTS.back.replace(/^‹\s*/, ' ')}</span></button>` + Object.keys(MENU_LABEL).map((m) => `<div class="menu" data-menu="${m}"><button type="button" class="btn menu-btn" aria-expanded="false" aria-controls="menu-${m}"><span class="menu-name">${MENU_LABEL[m]}</span><span class="menu-now" id="menu-now-${m}"></span></button>`
    + `<ul class="menu-list" id="menu-${m}" hidden>${lists[m]}</ul></div>`).join(''));
  for (const btn of document.querySelectorAll('.menu-btn')) btn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    const open = btn.getAttribute('aria-expanded') !== 'true';
    closeMenus();
    if (!open) return;
    const list = $(btn.getAttribute('aria-controls'));
    btn.setAttribute('aria-expanded', 'true'); list.hidden = false;
    const cur = list.querySelector('[aria-current="true"]') || list.querySelector('.menu-item');
    if (cur) cur.focus();
  });
  for (const b of document.querySelectorAll('.menu-item')) b.addEventListener('click', () => { const [m, id] = b.dataset.go.split(':'); go(m, id); });
  document.addEventListener('click', (ev) => { if (!ev.target.closest('.menu')) closeMenus(); });
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape') return;
    const open = document.querySelector('.menu-btn[aria-expanded="true"]');
    if (open) { closeMenus(); open.focus(); }
  });
  // arrow keys move inside an open list
  $('menus').addEventListener('keydown', (ev) => {
    if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
    const list = ev.target.closest('.menu-list');
    if (!list) return;
    const items = [...list.querySelectorAll('.menu-item')], i = items.indexOf(ev.target);
    if (i < 0) return;
    ev.preventDefault();
    items[(i + (ev.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus();
  });
}
function closeMenus() {
  for (const b of document.querySelectorAll('.menu-btn')) { b.setAttribute('aria-expanded', 'false'); $(b.getAttribute('aria-controls')).hidden = true; }
}
/** Mark the menu and the item of the place where the page is. */
/** The header names the view the reader is in, and where its events lie; on the map «Eesti» the page's title does. */
function syncHere() {
  const [menu, id] = where(), away = !(menu === 'kaart' && id === 'eesti'), key = `${menu}:${id}`, mode = menu === 'teema' && topics && topics.live && topics.live.mode;
  $('app').classList.toggle('away', away); $('here').hidden = !away;
  if (!away) return;
  const sc = menu === 'lend' && SCENARIOS.find((x) => x.id === id), item = sc || (menu === 'kaart' ? MAPS : TOPICS).find((x) => x.id === id);
  $('here-name').textContent = item ? item.label : '';
  $('here-where').textContent = WHERE[`${key}/${mode}`] || WHERE[key] || (sc ? sc.group : '');
}

function syncMenus() {
  syncHere();   // before the map measures its frame: the header may change its height
  const [menu, id] = where();
  for (const m of Object.keys(MENU_LABEL)) {
    const on = m === menu, el = document.querySelector(`.menu[data-menu="${m}"]`);
    if (!el) continue;
    el.classList.toggle('on', on);
    const b = el.querySelector(`[data-go="${m}:${id}"]`);
    $('menu-now-' + m).textContent = on && b ? b.querySelector('b').textContent : '';
    for (const x of el.querySelectorAll('.menu-item')) x.setAttribute('aria-current', on && x === b ? 'true' : 'false');
  }
}

// ---------- start ----------

function buildLegend() {
  const icons = mapView.icons(), ul = $('legend-list');
  // the map «Soome laht» is the regional view with the Gulf's places, so it has a key of its own
  const mode = state.view === 'euroopa' ? 'euroopa' : state.view === 'ukraina' ? 'ukraina' : state.run ? 'lend' : state.scenario === 'laht' ? 'laht' : state.view === 'regioon' ? 'regioon' : 'kaart';
  ul.textContent = '';
  const swatch = {
    zone: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="var(--amber)" fill-opacity=".12" stroke="var(--amber)" stroke-width="1.6" stroke-dasharray="4 3"/></svg>',
    band: '<svg viewBox="0 0 24 24"><path d="M1 8h13V4l9 8l-9 8v-4H1z" fill="var(--violet)" opacity=".3"/></svg>',
    ruDrone: '<svg viewBox="0 0 24 24"><path d="M1 8h13V4l9 8l-9 8v-4H1z" fill="var(--amber)" opacity=".35"/></svg>',
    ruMissile: '<svg viewBox="0 0 24 24"><path d="M1 11h15V7.5l7 4.5l-7 4.5V13H1z" fill="var(--amber)" opacity=".55"/></svg>',
    uaStrike: '<svg viewBox="0 0 24 24"><path d="M1 8h13V4l9 8l-9 8v-4H1z" fill="var(--violet)" opacity=".38"/></svg>',
    'border-ru': '<svg viewBox="0 0 24 24"><path d="M1 12h22" stroke="var(--ink)" stroke-width="2" stroke-dasharray="5 3"/></svg>',
    limit: '<svg viewBox="0 0 24 24"><path d="M1 12h22" stroke="var(--teal)" stroke-width="1.8" stroke-dasharray="5 3"/></svg>',
    alert: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" fill="var(--alert)" fill-opacity=".3" stroke="var(--alert)" stroke-width="1.2"/><path d="M3 14l10-10M7 20l14-14M15 20l6-6" stroke="var(--alert)" stroke-width="1.2" opacity=".6"/></svg>',
    uaOccupied: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" fill="var(--ink)" fill-opacity=".2" stroke="var(--ink)" stroke-opacity=".75" stroke-width="1.2"/></svg>',
    uaCrimea: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" fill="var(--plate)" stroke="var(--muted)" stroke-width="1.4" stroke-dasharray="3 2"/></svg>',
    awUa: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="var(--amber)" fill-opacity=".82" stroke="var(--paper)"/></svg>',
    awRu: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="var(--violet)" fill-opacity=".82" stroke="var(--paper)"/></svg>',
    awSector: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="var(--plate)" stroke="var(--alert)" stroke-width="2.2"/><text x="12" y="16" text-anchor="middle" font-size="11" font-weight="700" fill="var(--alert)">9</text></svg>',
    awFront: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill="var(--amber)" fill-opacity=".82"/><circle cx="12" cy="12" r="9.6" fill="none" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="3.2 2.6"/></svg>',
    awOcc: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="var(--plate)" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="3.2 2.6"/><text x="12" y="16" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)">?</text></svg>',
    awZero: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="none" stroke="var(--muted)" stroke-width="1.4"/></svg>',
    uaClaimed: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" fill="var(--plate)" stroke="var(--muted)" stroke-width="1.4" stroke-dasharray="3 2"/><path d="M3 14l10-10M7 20l14-14M15 20l6-6" stroke="var(--muted)" stroke-width="1.3"/></svg>'
  };
  for (const [key, text, where] of LEGEND) {
    if (!where.split(' ').includes(mode)) continue;
    const li = document.createElement('li');
    if (key === 'awSize') {
      // the four circles at the size that they have when the map opens (zoom 4 of the layer «airwar»), each over its range
      li.className = 'aw-size';
      const head = document.createElement('span'); head.textContent = text;
      const row = document.createElement('div'); row.className = 'aw-size-row';
      row.innerHTML = CLASS_DAYS.map(([a, b], i) => { const rad = [4.3, 6.7, 9.3, 12][i]; return `<span><svg viewBox="-13 -13 26 26" width="26" height="26" aria-hidden="true"><circle r="${rad}" fill="var(--muted)"/></svg>${a}–${b}</span>`; }).join('');
      li.append(head, row); ul.appendChild(li);
      continue;
    }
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
  buildMenus();
  $('about').textContent = LANDING.about;
  // the date of the last check of the parts that are checked every week (UPKEEP.md), one constant for the header and
  // the link preview
  // the date of the newest addition; until when the incidents have been checked stands in the text of the map of Estonia
  $('as-of').textContent = LANDING.updated(UPDATES.items[0].date);
  setHtml($('alert-row'), LANDING.alertRow);
  $('alert-row').querySelector('button').addEventListener('click', () => { panel.select('ohuteavitus'); $('safety-seen').scrollIntoView({ block: 'start' }); });
  $('about').addEventListener('click', () => showIntro(true));
  $('contents').textContent = CONTENTS.link;
  $('contents').addEventListener('click', showContents);
  $('lede').textContent = LANDING.lede;
  showIntro();
  if (calNarrow && calNarrow.addEventListener) calNarrow.addEventListener('change', () => drawBar());
  initLightbox();
  initTerms((id) => go('teema', id), (target) => { const [pane, part] = target.split('#'); panel.select(pane); $(part || 'pane-' + pane).scrollIntoView({ block: 'start', behavior: 'smooth' }); });
  // a button in a map infobox opens a topic, as the same button does in the panel
  document.addEventListener('click', (e) => { const b = e.target.closest('.maplibregl-popup [data-topic]'); if (b) go('teema', b.dataset.topic); });
  // closing the card clears the chosen incident, as a second click on its line does
  float = createFloatCard($('float'), () => { if (state.abroad.selected) selectAbroad(state.abroad.selected); });
  panel = createPanel({
    onJump: (t) => { state.t = t; render(); },
    onScenario: (id) => go('lend', id),
    onTopic: (id) => go('teema', id),
    onMap: (id) => go('kaart', id),
    onAbroad: (id) => selectAbroad(id),
    /** Open a flight at the moment of its first event of the given type, two minutes before it. */
    onExample: (id, jump) => {
      go('lend', id);
      const e = jump && state.run.events.find((x) => x.type === jump);
      if (e) { state.t = Math.max(0, e.t - 120); render(); }
    },
    onIncidentOpen: (id) => {
      if (state.run || state.scenario !== 'juhtumid' || state.view !== 'eesti') go('kaart', 'eesti');
      if (state.incident !== id) selectIncident(id);
    },
    onRecent: openUpdate,
    onUpdates: showUpdates,
    /** The widest view with one origin only, on the Baltic area. */
    onOriginOnly: (origin) => {
      const a = state.abroad;
      a.show = { ua: false, ru: false, unk: false }; a.show[origin] = true; a.selected = null; a.area = 'laanemeri';
      syncAbroadButtons();
      go('kaart', 'euroopa');
    },
    sourceKeys: [...INCIDENTS.flatMap((i) => i.src), ...SCENARIOS.flatMap((s) => s.src || []), ...ABROAD.flatMap((m) => m.src), ...Object.values(VIEWS).flatMap((v) => v.src),
      ...PLACES.flatMap((p) => p.src), ...GULF_PLACES.flatMap((p) => p.src || []), ...GULF_TARGETS_SRC, 'mtvKRP', ...GULF_FINLAND_SRC, ...topicSourceKeys(), ...neighbourSources(), ...GLOSSARY.flatMap((g) => g.src || []), ...ATTACKS.flatMap((a) => a.src), ...ATTACKS_TEXT.src, ...UA_STRIKES.flatMap((a) => a.src), ...UA_STRIKES_TEXT.src,
      ...AIRWAR_SRC.ua, ...AIRWAR_SRC.ru, ...AIRWAR_SRC.missiles, ...FRONT_SRC, ...(HITS ? HITS.src : [])]
  });
  try {
    mapView = createMapView($('map'), geo, { onIncident: selectIncident, onAbroad: openAbroad, onAirwar: openAirwar, onSector: openSector, onInfobox: () => { if (float) float.hide(); }, onPlaceCard: (c) => float.show({ eyebrow: '', ...c }), onReady: () => { if (state.run) render(); },
      /** A Finnish mark on the Gulf of Finland map also opens Finland's text in the panel. */
      onPlace: (id) => { if (id.startsWith('fi-') && state.scenario === 'laht' && !state.run) { state.gulfPanel = 'soome'; showGulf(); panel.select('selgitus'); } } });
    markWideFigures($('topic'));
    onNarrow(() => { if (state.view === 'teema') topics.redraw(); });
    topics = createTopics($('topic'), $('track'), panel, {
      onTopic: (id) => go('teema', id),
      onScenario: (id) => go('lend', id),
      onMap: (id) => go('kaart', id),
      runDemo: (id) => { const spec = buildScenario(id, { seed: state.seed, count: 40 }); return { spec, run: runScenario(world, spec) }; },
      sound: theSound, world,
      onStep: remember,
      // on a phone a new step starts with the map at the upper edge
      toStage: () => { if (matchMedia('(max-width: 860px)').matches) scrollTo({ top: document.querySelector('.head').offsetHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); }
    });
  } catch (err) {
    console.error(String((err && err.stack) || err));
    fail('Kaarti ei õnnestunud avada: brauser ei luba WebGL-i kasutada või kaarditeek jäi laadimata.');
    showFallback();
    return;
  }
  buildLegend();
  $('track').addEventListener('click', () => syncHere());   // a mode of a topic has a line of its own
  $('play').addEventListener('click', () => setPlaying(!state.playing));
  $('sound').addEventListener('click', () => {
    theSound();
    if (sound.on) sound.stop(); else if (!sound.start()) { $('sound').disabled = true; $('sound').title = 'See brauser ei võimalda heli esitada'; return; }
    syncSound();
    hear();
  });
  $('speed').addEventListener('change', (e) => { state.speed = Number(e.target.value); });
  $('again').addEventListener('click', () => { state.seed++; go('lend', 'wave'); });
  $('notice-more').addEventListener('click', () => panel.select('ohuteavitus'));
  // on a phone the box shows one line without the button; a tap on it opens the tab and brings the panel into view
  $('notice').addEventListener('click', (e) => {
    if (e.target.closest('#notice-more') || !window.matchMedia('(max-width: 600px)').matches) return;
    panel.select('ohuteavitus'); $('pane-ohuteavitus').scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
  $('scene-play').addEventListener('click', () => {
    const on = $('scene-play').getAttribute('aria-pressed') !== 'true';
    border.play(on);
    $('scene-play').setAttribute('aria-pressed', on ? 'true' : 'false'); $('scene-play').textContent = on ? 'Peata' : 'Esita';
  });
  for (const b of document.querySelectorAll('[data-area]')) b.addEventListener('click', () => {
    state.abroad.area = b.dataset.area; syncAbroadButtons();
    mapView.fly(CAMERAS[b.dataset.area]);
    if (state.view === 'euroopa') showAbroad(true);
  });
  for (const b of document.querySelectorAll('[data-origin]')) b.addEventListener('click', () => {
    const a = state.abroad, k = b.dataset.origin;
    a.show[k] = !a.show[k];
    const m = ABROAD.find((x) => x.id === a.selected);
    if (m && !a.show[m.origin]) a.selected = null;
    syncAbroadButtons();
    mapView.setAbroad({ show: a.show, selected: a.selected });
    drawAbroadTimeline(); showAbroad(true);
  });
  for (const b of document.querySelectorAll('[data-bzmode]')) b.addEventListener('click', () => {
    border.mode(b.dataset.bzmode);
    for (const x of document.querySelectorAll('[data-bzmode]')) x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
    drawSceneControls();
  });
  onThemeChange(() => { mapView.retheme(); buildLegend(); if (border) border.retheme(); if (state.run) render(); });
  window.addEventListener('resize', () => mapView.resize());
  // The map's frame also changes without a change of the window: when the bar under it grows, or a font arrives late.
  // MapLibre's own observer skips its first notice, so a change just after the start would leave the canvas too tall and
  // the country names, which follow the frame, over the wrong countries.
  if (typeof ResizeObserver !== 'undefined') {
    const frame = mapView.map.getContainer();
    new ResizeObserver(() => { const c = mapView.map.getCanvas(); if (frame.clientHeight && (c.clientHeight !== frame.clientHeight || c.clientWidth !== frame.clientWidth)) mapView.resize(); }).observe(frame);
  }
  panel.setRun(null);
  drawBar();
  showCommentary();
  syncMenus();
  try { history.scrollRestoration = 'manual'; } catch (e) { /* the browser keeps its own way */ }
  document.addEventListener('click', notePlace, true);
  document.addEventListener('keydown', holdFocus);
  addEventListener('popstate', (e) => { restore(); syncBack(); returnToPlace(e.state); });
  if (location.hash) restore();
  // the first step of this page in the history has depth 0; a link from outside opens at depth 0 as well
  try { if (!history.state) history.replaceState({ i: 0 }, '', location.href); } catch (e) { /* a sandboxed page */ }
  $('back').addEventListener('click', () => history.back());
  // the title leads to the first view from everywhere (the author's idea, 23.12.2026); with a modifier key the browser
  // opens the page anew
  $('home').title = CONTENTS.home;
  $('home').addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (state.incident) { state.incident = null; mapView.selectIncident(null); drawCalendar(); }
    go('kaart', 'eesti');
    scrollTo(0, 0);
  });
  syncBack();
  markSeen();
}

/** Without WebGL the commentary still works; say so instead of leaving an empty stage. */
function showFallback() {
  const v = VIEWS.eesti;
  panel.show({ eyebrow: 'Eesti · 2025–2026', title: v.title, html: v.html, src: v.src });
}

// exported for tests in the browser console
window.__droonid = { state, world, go, EXAGGERATION, eventText, map: () => mapView && mapView.map, sound: () => sound, topics: () => topics };
start();
