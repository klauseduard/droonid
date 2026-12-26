// The views of the menu «Teemad». Each draws on the stage in place of the map, may put its controls in the bar, and
// shows its text in the panel: an overview when nothing is selected, and the text of a part when the reader clicks it.
//
// Invariant: a topic writes only into the stage, the bar track and the panel's first pane, and it moves nothing else
// on the page; leaving a topic goes through the handlers, so main.js keeps the one state object.

import { CLAIMS, CLAIM_AFTER, CLAIM_CAUTION, CLAIM_CHECK, CLAIM_OPENING, CLAIM_SRC } from '../content/claims.js';
import { CLAIMS_ABOUT_RUSSIA, CLAIM_WEIGHT, CLAIMS_RU_SRC, bridge } from '../content/text.js';
import { ALL_TYPES as TYPES } from '../content/moredrones.js';
import { SIZES_SRC, TYPES_INTRO, TYPES_MORE, TYPES_NOTE, TYPES_SRC } from '../content/dronetypes.js';
import { CHAIN, DRIFT, INSIDE, MEANS, MEANS_TITLE, MECH_LEAD, PARTS, TOPIC_TEXT, TOUR } from '../content/mechanism.js';
import { MENU_BG, TOPICS } from '../content/menus.js';
import { setHtml } from './html.js';
import { isNarrow, onNarrow, rowsTimeline } from './narrow.js';
import { createFlight } from './flight.js';
import { FLIGHT, STEPS } from '../content/flight.js';
import { srcLine } from './panel.js';
import { createInside, driftKm, driftParams, windKm, mechanismSources } from './mechanism.js';
import { createCompare } from './compare.js';
import { CONTROL } from '../content/control.js';
import { ENGINES } from '../content/engines.js';
import { blueprintSvg } from './planform.js';
import { COMPARE, MODELS, modelSources } from '../content/models.js';
import { DEFENCE, LAYERS, SHOOTDOWNS, BUDGETS, defenceSources } from '../content/defence.js';
import { createDefence } from './defence.js';
import { DESTROYED, MONTHLY, MONTH_NOTES, PORT_STRIKES, UKRAINE, ukraineSources } from '../content/ukraine.js';
import { OIL } from '../content/oil.js';
import { CALENDAR, OTHER_DAYS, PORT_NIGHTS } from '../content/portnights.js';
import { INCIDENTS } from '../content/incidents.js';
import { createUkraine } from './ukraine.js';
import { CLASS_PHOTO, MODEL_PHOTO, LAYER_PHOTO } from '../content/photos.js';
import { photoFigure } from './photos.js';

const uniq = (a) => [...new Set(a)];
/** The ISIS report that gives the figure of a month. */
const UKRAINE_MONTH_SRC = (m) => [m <= '2024-08' ? 'isis2024' : m <= '2024-12' ? 'isis2025' : m <= '2026-09' ? 'isisSep26' : 'isisOct26'];
const ACTOR = { ru: 'Venemaa', ee: 'Eesti ja liitlased', ua: 'Ukraina' };

/**
 * stage: the element that replaces the map; track: the bar's track; panel: the panel of main.js.
 * handlers: { onScenario(id), onMap(id), onTopic(id), runDemo(id) -> { spec, run }, sound() -> the page's one sound, world,
 *             onStep() after a new step of «Lennu kulg», toStage() }
 */
export function createTopics(stage, track, panel, handlers) {
  // every text of a topic leaves unlinked the terms that lead back to the same topic
  const shown = panel;
  panel = Object.assign(Object.create(shown), { show: (c) => shown.show({ ...c, topic: current }) });
  let current = null, sel = null, live = null, defMode = 'kihid', uaMode = 'rynnakud', startMode = 'klassid', openAt = null;
  const pane = () => document.getElementById('pane-selgitus');
  const topicLabel = (id) => (TOPICS.find((t) => t.id === id) || {}).label;

  /** Bind the buttons that a topic puts into its panel text. */
  function bindPane(map) {
    for (const [attr, fn] of Object.entries(map)) for (const b of pane().querySelectorAll(`[data-${attr}]`)) b.addEventListener('click', () => fn(b.dataset[attr]));
  }

  // ---------- «Lennu kulg» ----------
  // the one view whose steps have addresses of their own: #teema/kulg/<step>
  const kulg = {
    stage() {
      live = createFlight(stage, { world: handlers.world, show: (c) => { panel.show(c); bindPane({ control: openControl }); }, pane, more: flightMore, frame: () => stage.closest('.stage'),
        changed: handlers.onStep, toTop: handlers.toStage });
    },
    bar() { setHtml(track, ''); },
    panel() { live.panel(); },
    select() {}
  };
  /** What opens under a step: the longer explanation, the example flight on the map, and on two steps the causes. */
  function flightMore(id) {
    const st = STEPS[id];
    let h = st.flight ? `<p class="ui"><button type="button" class="btn" data-scenario="${st.flight}">${FLIGHT.openMap}</button> ${FLIGHT.openMapNote}</p>` : '';
    if (st.alert) h += `<p class="ui"><button type="button" class="btn" data-pane="ohuteavitus">${FLIGHT.alertMore}</button></p>`;
    for (const n of st.more) { const c = CHAIN[n - 1]; h += `<details class="more"><summary>${FLIGHT.more}: ${c.title}</summary><div>${c.html}${c.control ? toControl : ''}${srcLine(c.src)}</div></details>`; }
    if (id === 'start' || id === 'koik') {
      const means = MEANS.map((m) => `<div class="mean ${m.who}"><p class="task">${m.kind}</p><h3>${m.title}</h3><p>${m.html}</p>`
        + (m.flight ? `<p class="ui"><button type="button" class="btn" data-scenario="${m.flight}">${TOUR.open}</button></p>` : '') + '</div>').join('');
      h += `<details class="more"><summary>${MEANS_TITLE}</summary><div>${MECH_LEAD}<div class="means">${means}</div>${TOUR.plain}${TOUR.all}${TOPIC_TEXT.toInside}${srcLine(mechanismSources())}</div></details>`;
    }
    return h;
  }

  // ---------- «Drooni sees» ----------
  const sees = {
    stage() {
      live = createInside(stage, track, {
        runDemo: handlers.runDemo,
        flight: (st) => { sees.flight = st; if (current === 'sees' && sel == null) sees.panel(); },
        part: (id) => pick(id)
      });
    },
    bar() {},   // the inside view writes its own bar
    panel() {
      const part = PARTS.find((x) => x.id === sel);
      if (part) {
        panel.show({ eyebrow: `Drooni sees · ${part.n}. osa`, title: part.title,
          html: part.html + (part.control ? toControl : '') + (part.engine ? toEngines : '') + `<p class="ui stepnav"><button type="button" class="btn" data-step="all">‹ ${TOPIC_TEXT.backToFlight}</button></p>`, src: part.src });
        bindPane({ step: () => pick(null), control: openControl, engine: openEngines });
        return;
      }
      const st = sees.flight;
      if (!st) return;
      const { sigma, demo, kmh } = driftParams();
      const drift = `<h3>${DRIFT.title}</h3><div class="drift"><label for="mx-deg">${DRIFT.slider} <output id="mx-deg-out"></output><input type="range" id="mx-deg" min="1" max="15" step="1" value="${sigma}"></label><p id="mx-drift"></p><label for="mx-wind">${DRIFT.windSlider} <output id="mx-wind-out"></output><input type="range" id="mx-wind" min="0" max="20" step="1" value="10"></label><p id="mx-wind-res"></p><p class="ui note">${DRIFT.note(sigma, demo, kmh)} ${DRIFT.windNote}</p></div>`;
      panel.show({ eyebrow: MENU_BG + ' · Drooni sees', title: st.label,
        html: bridge('sees') + st.html + `<p class="basis"><b>Allikas ja oletus</b> ${st.basis}</p>`
          + `<p class="ui"><button type="button" class="btn pri" data-scenario="${st.id}">${INSIDE.open}</button> ${INSIDE.openNote}</p>` + drift + TOPIC_TEXT.toTypes,
        src: ['kv0412', 'err1202', 'mtvKRP'] });
      bindPane({ part: (id) => pick(id) });
      const deg = document.getElementById('mx-deg');
      const out = () => { const v = Number(deg.value); document.getElementById('mx-deg-out').textContent = v + '°'; document.getElementById('mx-drift').textContent = DRIFT.result(v, driftKm(v, 100), driftKm(v, 300)); };
      deg.addEventListener('input', out);
      out();
      const wind = document.getElementById('mx-wind');
      const wout = () => { const v = Number(wind.value); document.getElementById('mx-wind-out').textContent = v + ' m/s'; document.getElementById('mx-wind-res').textContent = DRIFT.windResult(v, windKm(v, 100, kmh), windKm(v, 300, kmh)); };
      wind.addEventListener('input', wout);
      wout();
    },
    select() { if (sel == null && live && live.unselect) live.unselect(); }
  };

  // ---------- «Droonitüübid» ----------
  const tyybid = {
    stage() {
      // the modes «juht» and «mootor» have panel texts of their own, so a choice ends when the reader enters or leaves
      // one of them; between the other modes a chosen model stays chosen
      const own = (m) => m === 'juht' || m === 'mootor';
      let last = startMode;
      live = createCompare(stage, track, { model: (id) => pick(id), mode: (m) => { if (m !== last && (own(m) || own(last))) pick(null); last = m; }, sound: handlers.sound }, startMode);
      startMode = 'klassid';
    },
    bar() {},   // the comparison writes its own bar
    panel() {
      if (sel && sel.startsWith('cls-')) {
        const i = Number(sel.slice(4)), t = TYPES[i];
        const models = MODELS.filter((m) => m.role.toLowerCase().includes(t.name.toLowerCase()));
        const list = models.length ? `<h3>${COMPARE.classModels}</h3><p class="ui">${models.map((m) => `<button type="button" class="btn" data-cmpmodel="${m.id}">${m.name}</button>`).join(' ')}</p>` : `<p class="ui note">${COMPARE.classNoModels}</p>`;
        panel.show({ eyebrow: `Droonitüübid · ${t.task}`, title: t.name, html: `<div class="cls-panel">${t.svg}</div><p>${t.text}</p><p class="ex">${t.examples}</p>` + (t.html ? `<h3>${t.title}</h3>${t.figure ? `<figure class="sea-fig"><figcaption>${t.figure.title}</figcaption>${t.figure.svg}</figure>` : ''}${t.html}` : photoFigure(CLASS_PHOTO[t.name]) + list) + navButtons(i + 1, TYPES.length), src: t.src || TYPES_SRC });
        bindPane({ step: (n) => pick(n === 'all' ? null : 'cls-' + (Number(n) - 1)), cmpmodel: (id) => pick(id) });
        return;
      }
      if (live.mode === 'juht') { controlPanel(sel ? sel.slice(4) : 'all'); return; }
      if (live.mode === 'mootor') {
        panel.show({ eyebrow: `Droonitüübid · ${ENGINES.mode}`, title: ENGINES.panel.title, html: ENGINES.panel.html, src: ENGINES.panel.src });
        return;
      }
      const m = MODELS.find((x) => x.id === sel);
      if (m) {
        panel.show({ eyebrow: `Droonitüübid · ${COMPARE.origin[m.origin]}`, title: m.name,
          html: modelCard(m) + photoFigure(MODEL_PHOTO[m.id]) + `<p class="ui stepnav"><button type="button" class="btn" data-step="all">‹ ${COMPARE.back}</button></p>`, src: m.src });
        bindPane({ step: () => pick(null) });
        return;
      }
      const more = TYPES_MORE.map((x) => `<h3>${x.title[0].toUpperCase() + x.title.slice(1)}</h3>${x.html}`).join('');
      panel.show({ eyebrow: 'Teema · Droonitüübid', title: 'Droonidel on sõjas eri ülesanded',
        html: TYPES_INTRO + `<p class="ui">${COMPARE.panelHint}</p>` + more,
        src: uniq([...TYPES_SRC, ...TYPES.flatMap((t) => t.src || []), ...SIZES_SRC, ...TYPES_MORE.flatMap((x) => x.src), ...modelSources()]) });
    },
    select() { if (live && live.select) live.select(sel); }
  };

  /** The panel of the mode «juht»: a row's text, or the overview; the long-range drone also gets the table of jamming. */
  function controlPanel(id) {
    const p = CONTROL.panel[id], J = CONTROL.jam;
    const jam = id !== 'kaug' ? '' : `<h3 id="ctl-jam">${J.title}</h3><p>${J.lead}</p><table class="jamtab"><thead><tr><td></td>${J.cols.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead>`
      + `<tbody>${J.rows.map(([h, ...c]) => `<tr><th scope="row">${h}</th>${c.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`
      + `<p class="ui"><button type="button" class="btn" data-scenario="segamine">${J.cols[0]}</button> <button type="button" class="btn" data-scenario="voltsimine">${J.cols[1]}</button> <button type="button" class="btn" data-topic="sees">${CONTROL.toInside}</button></p>`;
    panel.show({ eyebrow: `Droonitüübid · ${CONTROL.mode}`, title: p.title,
      html: p.html + jam + (id === 'all' ? `<p class="ui"><button type="button" class="btn" data-row="kaug">${CONTROL.toJam}</button></p>` : `<p class="ui stepnav"><button type="button" class="btn" data-step="all">‹ ${CONTROL.all}</button></p>`), src: p.src });
    bindPane({ step: () => pick(null), row: (row) => { pick('ctl-' + row); const el = document.getElementById('ctl-jam'); if (el) el.scrollIntoView({ block: 'start' }); } });
  }

  /** The button that opens «Juhtimine» from the texts about the link, and what it does. */
  const toControl = `<p class="ui"><button type="button" class="btn" data-control>${CONTROL.open}</button></p>`;
  const openControl = () => { startMode = 'juht'; handlers.onTopic('tyybid'); };
  /** The same for «Mootor», from the engine's part in «Drooni sees». */
  const toEngines = `<p class="ui"><button type="button" class="btn" data-engine>${ENGINES.open}</button></p>`;
  const openEngines = () => { startMode = 'mootor'; handlers.onTopic('tyybid'); };
  /** Open a topic in one of its modes, and there one of its items (a drone model, for example). */
  const openMode = (topic, mode, item) => {
    if (topic === 'tyybid') startMode = mode; else openAt = mode;
    handlers.onTopic(topic);
    if (item) pick(item);
  };

  /** The card of one model: each figure with who states it. */
  function modelCard(m) {
    const row = (label, f, unit) => {
      if (!f) return '';
      const val = f.v == null ? f.text || COMPARE.noData : `${f.text || String(f.v).replace('.', ',')}${unit ? ' ' + unit : ''}`;
      return `<tr><th>${label}</th><td>${val}${f.who ? `<span class="who">${f.who}</span>` : ''}</td></tr>`;
    };
    const L = COMPARE.card;
    const drawing = m.plan && m.span && m.length ? `<figure class="plan-fig">${blueprintSvg(m, { span: m.kind === 'quad' ? COMPARE.dims.width : COMPARE.dims.span, length: COMPARE.dims.length })}<figcaption>${m.planWho}</figcaption></figure>` : '';
    return `<p class="task">${m.role}</p>${drawing}<table class="specs">`
      + row(L.engine, m.engine ? { v: 1, text: m.engine.text, who: m.engine.who } : null)
      + row(L.speed, m.speed, 'km/h') + row(L.range, m.range, 'km') + row(L.warhead, m.warhead, 'kg')
      + row(L.size, m.span ? { v: 1, text: m.sizeText ? m.sizeText : m.length ? `${String(m.span).replace('.', ',')} m × ${String(m.length).replace('.', ',')} m` : `${COMPARE.dims.span} ${String(m.span).replace('.', ',')} m`, who: m.sizeWho } : null)
      + row(L.price, m.price, COMPARE.priceUnit) + '</table>' + (m.html || '');
  }

  // ---------- «Süüdistused» ----------
  const suudistused = {
    stage() { live = null; drawClaims(); },
    bar() {
      setHtml(track, '<div class="claims-key"><span><i class="ru"></i> Venemaa väide või ähvardus</span><span><i class="ee"></i> Eesti ja liitlaste vastus</span><span><i class="ua"></i> Ukraina</span></div>');
    },
    panel() {
      const i = CLAIMS.findIndex((c) => c.id === sel);
      if (i >= 0) {
        const c = CLAIMS[i];
        panel.show({ eyebrow: `Süüdistused · ${c.when}`, title: ACTOR[c.actor], html: `<p>${c.text}${c.note ? ` <span class="claim-note">(${c.note})</span>` : ''}</p>` + navButtons(i + 1, CLAIMS.length), src: c.src || uniq([...CLAIM_SRC]) });
        bindPane({ step: (n) => pick(n === 'all' ? null : CLAIMS[Number(n) - 1].id) });
        return;
      }
      panel.show({ eyebrow: 'Teema · Süüdistused', title: 'Venemaa süüdistab Eestit õhuruumi avamises. Eesti ja Ukraina lükkavad selle tagasi.',
        html: CLAIM_OPENING + `<p class="ui">${TOPIC_TEXT.claimsHint}</p>` + CLAIM_AFTER + '<h3>Mida Venemaa väite kohta kontrollida saab</h3>' + CLAIM_CHECK
          + `<p class="ui"><button type="button" class="btn" data-map="regioon">Ava Regiooni kaart</button> ${TOPIC_TEXT.claimsMap}</p>`
          + `<h3>Väited Venemaa kohta</h3>${CLAIMS_ABOUT_RUSSIA(CLAIM_CAUTION.replace(/^.*?sihilikult\. /, ''))}${CLAIM_WEIGHT}`,
        src: uniq([...CLAIM_SRC, ...CLAIMS_RU_SRC]) });
    },
    select() { drawClaims(); }
  };

  // ---------- «Tõrje» ----------
  const torje = {
    stage() {
      defMode = openAt || 'kihid'; openAt = null;
      live = createDefence(stage, track, { pick: (id) => pick(id), mode: (m) => { defMode = m; pick(null); } }, defMode);
    },
    bar() {},   // the defence view writes its own bar
    panel() {
      const shot = SHOOTDOWNS.find((x) => x.id === sel);
      if (shot) {
        const i = SHOOTDOWNS.indexOf(shot);
        panel.show({ eyebrow: `${DEFENCE.label} · ${DEFENCE.modes.find((m) => m.id === 'alla').label}`, title: `${shot.when}: ${shot.aircraft}`,
          html: shot.html + navButtons(i + 1, SHOOTDOWNS.length), src: shot.src });
        bindPane({ step: (n) => pick(n === 'all' ? null : SHOOTDOWNS[Number(n) - 1].id) });
        return;
      }
      const layer = LAYERS.find((x) => x.id === sel);
      if (layer) {
        const i = LAYERS.indexOf(layer);
        panel.show({ eyebrow: `${DEFENCE.label} · ${DEFENCE.status[layer.status]}`, title: layer.name,
          html: `<p class="task">${layer.role}</p>` + layer.html + photoFigure(LAYER_PHOTO[layer.id]) + navButtons(i + 1, LAYERS.length), src: layer.src });
        bindPane({ step: (n) => pick(n === 'all' ? null : LAYERS[Number(n) - 1].id) });
        return;
      }
      const row = BUDGETS.rows.find((x) => x.id === sel);
      if (row) {
        panel.show({ eyebrow: `${DEFENCE.label} · ${DEFENCE.modes.find((m) => m.id === 'eelarve').label}`, title: row.country,
          html: row.html + `<p class="ui stepnav"><button type="button" class="btn" data-step="all">‹ ${DEFENCE.back}</button></p>`, src: row.src });
        bindPane({ step: () => pick(null) });
        return;
      }
      const o = DEFENCE.overview[defMode];
      panel.show({ eyebrow: `Teema · ${DEFENCE.label}`, title: o.title, html: o.html, src: o.src });
    },
    select() { if (live && live.select) live.select(sel); }
  };

  // ---------- «Ukraina» ----------
  const warTopic = (topic) => ({
    stage() {
      uaMode = openAt || UKRAINE.modes.find((x) => x.topic === topic).id; openAt = null;
      live = createUkraine(stage, track, { pick: (id) => pick(id), mode: (m) => { uaMode = m; pick(null); } }, topic, uaMode);
    },
    bar() {},   // the Ukraine view writes its own bar
    panel() {
      const m = MONTHLY.find((x) => x.id === sel);
      if (m) {
        const i = MONTHLY.indexOf(m), note = MONTH_NOTES[m.month];
        panel.show({ eyebrow: `${UKRAINE.topics[topic]} · ${UKRAINE.modes.find((x) => x.id === 'rynnakud').label}`, title: live.monthLabel(m.month),
          html: UKRAINE.monthCard(m.n) + (note ? note.html : '') + navButtons(i + 1, MONTHLY.length), src: [...(note ? note.src : []), ...UKRAINE_MONTH_SRC(m.month)] });
        bindPane({ step: (n) => pick(n === 'all' ? null : MONTHLY[Number(n) - 1].id) });
        return;
      }
      const d = DESTROYED.find((x) => 't' + x.month === sel);
      if (d) {
        const i = DESTROYED.indexOf(d);
        panel.show({ eyebrow: `${UKRAINE.topics[topic]} · ${UKRAINE.modes.find((x) => x.id === 'tyybid').label}`, title: live.monthLabel(d.month),
          html: UKRAINE.typeCard(d) + (d.post ? `<p class="note">${UKRAINE.typePost(d)} <a href="${d.post}" target="_blank" rel="noopener">${d.post.replace('https://', '')}</a></p>` : '') + navButtons(i + 1, DESTROYED.length), src: ['kpszsuMonthly'] });
        bindPane({ step: (n) => pick(n === 'all' ? null : 't' + DESTROYED[Number(n) - 1].month) });
        return;
      }
      const r = OIL.find((x) => 'o' + x.month === sel);
      if (r) {
        const i = OIL.indexOf(r), c = UKRAINE.oil.card, say = r.runs == null ? c.gap : r.first ? c.first : r.hits === 0 ? c.none : r.hits === 1 ? c.one : c.many;
        panel.show({ eyebrow: `${UKRAINE.topics[topic]} · ${UKRAINE.modes.find((x) => x.id === 'nafta').label}`, title: live.monthLabel(r.month),
          html: say.replace('{v}', r.runs == null ? '' : r.runs.toFixed(1).replace('.', ',')).replace('{n}', r.hits) + navButtons(i + 1, OIL.length), src: ['ieaRuns', 'ieaRefin', ...(r.first ? ['reutersIEA1211'] : [])] });
        bindPane({ step: (n) => pick(n === 'all' ? null : 'o' + OIL[Number(n) - 1].month) });
        return;
      }
      if (sel && sel.startsWith('d2026')) { dayPanel(sel.slice(1)); return; }
      const o = UKRAINE.overview[uaMode];
      panel.show({ eyebrow: `${topic === 'ukraina' ? MENU_BG : 'Teema'} · ${UKRAINE.topics[topic]}`, title: o.title, html: (topic === 'ukraina' ? bridge('ukrainaTopic') : '') + o.html, src: o.src });
      bindPane({});
    },
    select() { if (live && live.select) live.select(sel); }
  });
  /** A day of the calendar: what is known of the port, what of Estonia, and a way to the incident on the map. */
  function dayPanel(date) {
    const days = [...new Set([...PORT_NIGHTS.map((n) => n.date), ...INCIDENTS.map((n) => n.date).filter((d) => d >= '2026-03')])].sort(), i = days.indexOf(date);
    const port = PORT_NIGHTS.find((n) => n.date === date), ee = INCIDENTS.find((n) => n.date === date), other = OTHER_DAYS[date], more = PORT_STRIKES.find((x) => x.date === date), C = CALENDAR;
    const html = (port ? `<h3>${C.portHead(C.ports[port.where])}</h3>${more ? more.html : `<p>${port.text}</p>`}` : `<h3>${C.noPort}</h3><p>${other.text}</p>`)
      + (ee ? `<h3>${C.eeHead(ee.name)}</h3><p>${ee.note.replace(/^<b>.*?<\/b>\s*/, '')}</p><p class="ui"><button type="button" class="btn" data-recent="incident:${ee.id}">${C.open}</button></p>` : `<p class="note">${C.noEe}</p>`);
    panel.show({ eyebrow: `${UKRAINE.topics.nafta} · ${UKRAINE.modes.find((x) => x.id === 'loogid').label}`, title: `${Number(date.slice(8))}. ${C.months[Number(date.slice(5, 7)) - 3]} 2026`,
      html: html + navButtons(i + 1, days.length), src: uniq([...(port || other).src, ...(more ? more.src : []), ...(ee ? ee.src || [] : [])]) });
    bindPane({ step: (n) => pick(n === 'all' ? null : 'd' + days[Number(n) - 1]) });
  }
  const ukraina = warTopic('ukraina'), nafta = warTopic('nafta');

  const TOPIC = { ukraina, nafta, kulg, sees, tyybid, torje, suudistused };

  /** Previous, next and back to the overview; n counts from 1. */
  function navButtons(n, count) {
    return '<p class="ui stepnav">'
      + (n > 1 ? `<button type="button" class="btn" data-step="${n - 1}">‹ Eelmine</button>` : '')
      + (n < count ? `<button type="button" class="btn" data-step="${n + 1}">Järgmine ›</button>` : '')
      + '<button type="button" class="btn" data-step="all">Ülevaade</button></p>';
  }

  /** Select a part of the current topic (null: the overview), and show its text. */
  function pick(id) {
    sel = id;
    const t = TOPIC[current];
    t.select();
    t.panel();
    panel.select('selgitus');
    panel.revealChoice(!!id);
  }

  // ---------- the accusation timeline on the stage ----------

  /** Three lanes, March to December 2026: Russia, Estonia and its allies, Ukraine. */
  function drawClaims() {
    if (isNarrow()) {
      const col = { ru: 0, ee: 1, ua: 2 }, mark = { ru: '<rect class="m ru" x="-7" y="-7" width="14" height="14"/>', ee: '<path class="m ee" d="M0 -9L9 0L0 9L-9 0z"/>', ua: '<circle class="m ua" r="7"/>' };
      const pickable = (id, label, inner, x, y) => `<g class="ev mdl${id === sel ? ' sel' : ''}" data-claim="${id}" tabindex="0" role="button" aria-label="${label}" transform="translate(${x} ${y})">${inner}</g>`;
      const rows = CLAIMS.map((c) => ({ id: c.id, mark: mark[c.actor], col: col[c.actor], when: c.when.replace(/ kell .*|, .*| ja .*/, ''), head: c.short, sub: ACTOR[c.actor] }));
      setHtml(stage, `<div class="topic-scroll claims-stage"><p class="stage-hint">${TOPIC_TEXT.claimsStage}</p><div class="fig-scroll">${rowsTimeline(rows, { label: 'Väide ja vastused ajajoonel, märtsist detsembrini 2026', pickable, rowH: 42, cls: 'claim-lanes', cols: 3, under: true })}</div></div>`);
      bindClaims();
      return;
    }
    const W = 1000, H = 370, x0 = 160, x1 = 980, t0 = Date.parse('2026-03-01T00:00:00Z'), t1 = Date.parse('2027-01-01T00:00:00Z');
    const X = (iso) => x0 + (x1 - x0) * (Date.parse(iso + 'T00:00:00Z') - t0) / (t1 - t0);
    // the lanes leave room above them for marks that stack: four Russian statements fall within two weeks in March
    const LANE = { ru: 128, ee: 222, ua: 300 }, AXIS = 338;
    let h = `<svg class="claim-lanes" viewBox="0 0 ${W} ${H}" role="group" aria-label="Väide ja vastused ajajoonel, märtsist detsembrini 2026">`;
    for (const [k, y] of Object.entries(LANE)) h += `<line class="lane" x1="${x0}" y1="${y}" x2="${x1}" y2="${y}"/><text class="lane-name ${k}" x="${x0 - 14}" y="${y + 5}" text-anchor="end">${ACTOR[k]}</text>`;
    h += `<line class="axis" x1="${x0}" y1="${AXIS}" x2="${x1}" y2="${AXIS}"/>`;
    ['märts', 'apr', 'mai', 'juuni', 'juuli', 'aug', 'sept', 'okt', 'nov', 'dets'].forEach((name, i) => {
      const m = String(i + 3).padStart(2, '0'), next = i === 9 ? '2027-01-01' : `2026-${String(i + 4).padStart(2, '0')}-01`, x = X(`2026-${m}-01`);
      h += `<line class="grid" x1="${x}" y1="20" x2="${x}" y2="${AXIS + 6}"/><text class="month" x="${(x + X(next)) / 2}" y="${AXIS + 22}" text-anchor="middle">${name}</text>`;
    });
    const rows = { ru: [], ee: [], ua: [] };
    for (const c of CLAIMS) {
      const x = X(c.date), lane = rows[c.actor];
      let row = lane.findIndex((last) => x - last >= 40);
      if (row < 0) { row = lane.length; lane.push(0); }
      lane[row] = x;
      const y = LANE[c.actor] - row * 26, on = c.id === sel, r = on ? 8 : 7;
      const shape = c.actor === 'ru' ? `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" class="m ru"/>`
        : c.actor === 'ee' ? `<path d="M${x} ${y - r - 2}L${x + r + 2} ${y}L${x} ${y + r + 2}L${x - r - 2} ${y}z" class="m ee"/>`
          : `<circle cx="${x}" cy="${y}" r="${r}" class="m ua"/>`;
      h += `<g class="ev${on ? ' sel' : ''}" data-claim="${c.id}" tabindex="0" role="button" aria-pressed="${on}" aria-label="${c.when}, ${ACTOR[c.actor]}"><circle cx="${x}" cy="${y}" r="14" fill="transparent"/>${shape}`
        // a date at the right edge stands above its mark, where it still fits into the drawing
        + `<text class="when" x="${x > x1 - 40 ? x : x + 11}" y="${x > x1 - 40 ? y - 17 : y - 9}"${x > x1 - 40 ? ' text-anchor="middle"' : ''}>${c.when.replace(/ kell .*|, .*| ja .*/, '')}</text>`
        + `${on ? `<circle cx="${x}" cy="${y}" r="${r + 5}" class="ring"/>` : ''}</g>`;
    }
    setHtml(stage, `<div class="topic-scroll claims-stage"><p class="stage-hint">${TOPIC_TEXT.claimsStage}</p><div class="fig-scroll">${h}</svg></div></div>`);
    bindClaims();
  }
  function bindClaims() {
    for (const g of stage.querySelectorAll('[data-claim]')) {
      const go = () => pick(sel === g.dataset.claim ? null : g.dataset.claim);
      g.addEventListener('click', go);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    }
  }

  return {
    openMode,
    /** Open a topic: its stage, its bar and its overview in the panel. */
    show(id) {
      if (!TOPIC[id]) id = TOPICS[0].id;
      if (live) live.stop();
      current = id; sel = null; live = null;
      TOPIC[id].stage();
      TOPIC[id].bar();
      TOPIC[id].panel();
    },
    /** Write the topic's panel text again, for example after the reader came back from another tab. */
    commentary() { if (current) TOPIC[current].panel(); },
    hide() { if (live) live.stop(); },
    /** Draw the stage again, after the screen became narrow or wide; the choice and the mode stay. */
    redraw() { if (!current) return; if (live && live.redraw) live.redraw(); else TOPIC[current].stage(); },
    get current() { return current; },
    /** The step of «Lennu kulg», for the address; null at its start and in the other topics. */
    get step() { return current === 'kulg' && live && live.step !== 'start' ? live.step : null; },
    /** Show a step of «Lennu kulg» that an address names, at its end. */
    showStep(id) { if (current === 'kulg' && live && live.step !== id) live.enter(id, 'still'); },
    get live() { return live; },
    label: topicLabel,
    sourceKeys: () => topicSourceKeys()
  };
}

/** Every source key that the topics cite, for the list of sources; it needs no instance. */
export function topicSourceKeys() {
  return uniq([...TYPES_SRC, ...TYPES.flatMap((t) => t.src || []), ...SIZES_SRC, ...TYPES_MORE.flatMap((m) => m.src), ...CLAIM_SRC, ...CLAIMS_RU_SRC, ...mechanismSources(), ...modelSources(), ...ENGINES.panel.src, ...defenceSources(), ...ukraineSources(), ...PORT_NIGHTS.flatMap((n) => n.src), ...Object.values(OTHER_DAYS).flatMap((n) => n.src)]);
}
