// The panel beside the map: commentary, the event log of a run, the assumptions of the model, and the sources.

import { RULES, PARAMS } from '../sim/rules.js';
import { SOURCES, sourceShort } from '../content/sources.js';
import { ALERT_SMS, ASSUME, BASIS_LABEL, GROUP_TITLE, eventText, hm } from '../content/text.js';
import { setHtml } from './html.js';
import { ALERT_RECORD, ALERT_SRC } from '../content/alert.js';
import { ALERT_BACKGROUND, ALERT_CARDS, ALERT_CARDS_SRC, ALERT_CHANNELS, ALERT_LEAD, ALERT_SMS_TITLE } from '../content/alertguide.js';
import { closeTerm, linkTerms } from './glossary.js';
import { NEIGHBOURS } from '../content/neighbours.js';
import { SAFETY } from '../content/safety.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function srcLine(keys) {
  if (!keys || !keys.length) return '';
  const items = keys.map((k) => { const s = SOURCES[k]; return s.u ? `<a href="${esc(s.u)}" rel="noopener">${esc(sourceShort(k))}</a>` : esc(sourceShort(k)); });
  return `<p class="src">Allikad: ${items.join(' · ')}</p>`;
}

/** Events of a wave that concern Estonia: these stay in the log when the reader has not asked for everything. */
const ESTONIAN = new Set(['enter-ee', 'exit-ee', 'alert', 'alert-end', 'no-alert-water', 'scramble', 'airborne', 'intercept', 'no-fire', 'fire-missed', 'shot-down', 'escort-ended', 'search-ended']);

export function createPanel(handlers) {
  const tabs = ['selgitus', 'sundmused', 'ohuteavitus', 'reeglid', 'allikad'];
  function select(name) {
    for (const t of tabs) {
      const on = t === name;
      $('tab-' + t).setAttribute('aria-selected', on ? 'true' : 'false');
      $('pane-' + t).hidden = !on;
    }
  }
  for (const t of tabs) $('tab-' + t).addEventListener('click', () => select(t));

  // ---------- the alert guide, rules and sources: written once ----------
  // a real alert as it looked on a phone (the author's idea, 14.12.2026), with its source under it
  const sms = `<figure class="sms"><div class="sms-phone" aria-hidden="true"><div class="sms-bar"></div><div class="sms-bubble">${ALERT_SMS.text}</div></div>`
    + `<figcaption>${ALERT_SMS.caption}</figcaption></figure>`;
  setHtml($('pane-ohuteavitus'), '<p class="eyebrow">Ohuteavitus</p><h2>Mida ohuteavitus tähendab ja kuidas tegutseda</h2>'
    + ALERT_LEAD + ALERT_CARDS + srcLine(ALERT_CARDS_SRC)
    + [SAFETY.seen, SAFETY.found].map((x) => `<h3 id="safety-${x === SAFETY.seen ? 'seen' : 'found'}">${x.title}</h3>${x.html}${srcLine(x.src)}`).join('')
    + `<h3>${ALERT_CHANNELS.title}</h3>${ALERT_CHANNELS.html}${srcLine(ALERT_CHANNELS.src)}`
    + '<h3>Näited kaardil</h3><p class="ui">Kui klõpsad näitel, avaneb kaardil lend või juhtum, kus on näha, millal ohuteavitus antakse ja millal mitte.</p><ul class="examples">'
    + '<li><button type="button" data-example="tabamus" data-jump="alert"><b>Teavitus enne piiri ületamist.</b> Jälg liigub maismaa poole ja maakond saab teavituse, kui droon on veel Venemaa kohal. Näidislend «Õhutõrje tabamus».</button></li>'
    + '<li><button type="button" data-example="segamine" data-jump="alert"><b>Teavitus liigub drooniga kaasa.</b> Esmalt saab teavituse üks maakond, siis järgmine. Näidislend «Segamine».</button></li>'
    + '<li><button type="button" data-example="seadistus" data-jump="no-alert-water"><b>Teavitust ei anta.</b> Droon on Eesti õhuruumis Peipsi järve kohal ega liigu maismaa poole. Näidislend «Vale teekonnapunkt».</button></li>'
    + '<li><button type="button" data-example="nov11"><b>Teavitus kaheksas maakonnas.</b> 11. novembri öö rekonstruktsioon.</button></li>'
    + '<li><button type="button" data-incident="i0327"><b>27. märts, Peipsi järv.</b> Droonid rikkusid lühiajaliselt õhupiiri. Teavitust ei antud.</button></li>'
    + '<li><button type="button" data-incident="i0718"><b>18. juuli, Narva laht.</b> Droonid rikkusid lühiajaliselt õhupiiri. Teavitust ei antud.</button></li>'
    + `</ul><h3>${ALERT_BACKGROUND.title}</h3>${ALERT_BACKGROUND.html}<h3>${ALERT_SMS_TITLE}</h3>${sms}`
    + '<h3>Teavitused 20. detsembri 2026 seisuga</h3>' + ALERT_RECORD + srcLine(ALERT_SRC)
    + `<h3>${NEIGHBOURS.title}</h3>` + NEIGHBOURS.lead
    + NEIGHBOURS.countries.map((c) => `<details class="more nb" id="nb-${c.id}"><summary>${c.name}</summary><div>${c.html}${srcLine(c.src)}</div></details>`).join(''));
  $('pane-ohuteavitus').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.example) handlers.onExample(b.dataset.example, b.dataset.jump || null);
    else if (b.dataset.incident) handlers.onIncidentOpen(b.dataset.incident);
  });
  (function rules() {
    const params = Object.values(PARAMS);
    // every number is 'allikas' or 'oletus' (test/content.test.js), so the two lists cover all of them
    const sourced = params.filter((p) => p.basis === 'allikas'), guessed = params.filter((p) => p.basis === 'oletus');
    const num = (p) => `${esc(p.label)}: <b>${String(p.value).replace('.', ',')}${p.unit ? ' ' + esc(p.unit) : ''}</b>`;
    const list = sourced.map((p) => `${esc(p.label[0].toLowerCase() + p.label.slice(1))} (${String(p.value).replace('.', ',')}${p.unit ? ' ' + esc(p.unit) : ''})`).join('; ');
    let h = `<p class="eyebrow">${ASSUME.eyebrow}</p><h2>${ASSUME.title}</h2>` + ASSUME.summary(params.length, sourced.length, guessed.length, list);
    h += `<h3>${ASSUME.sourcedTitle}</h3><ul class="srclist">` + sourced.map((p) => `<li>${num(p)} <span class="chip ${p.basis}">${BASIS_LABEL[p.basis]}</span></li>`).join('') + '</ul>';
    h += `<h3>${ASSUME.mechTitle}</h3><p class="ui">${ASSUME.mechIntro}</p>`;
    for (const g of ['droon', 'eesti', 'tuli']) {
      h += `<h3>${GROUP_TITLE[g]}</h3>`;
      for (const r of RULES.filter((x) => x.group === g)) {
        h += `<div class="rule"><h3>${esc(r.title)} <span class="chip ${r.basis}">${BASIS_LABEL[r.basis]}</span>${r.numbers ? ` <span class="chip oletus">arvud: oletus</span>` : ''}</h3><p>${esc(r.text)}</p>${srcLine(r.src)}</div>`;
      }
    }
    h += `<h3>${ASSUME.guessedTitle}</h3><p class="ui">${ASSUME.guessedIntro}</p><ul class="srclist">` + guessed.map((p) => `<li>${num(p)}</li>`).join('') + '</ul>';
    $('pane-reeglid').innerHTML = h;
    linkTerms($('pane-reeglid'));
  })();
  (function sources() {
    const used = new Set(['herem', 'kv0412', 'osm', 'ne', ...ALERT_CARDS_SRC, ...ALERT_CHANNELS.src]);
    for (const r of RULES) for (const k of r.src) used.add(k);
    for (const k of handlers.sourceKeys || []) used.add(k);
    let h = '<p class="eyebrow">Allikad ja märkused</p><h2>Millele ülevaade toetub</h2>'
      + '<p>Ülevaade toetub kahele ametlikule selgitusele. Üks on kaitseminister Martin Heremi postitus novembri ja detsembri vahetuselt. Suurema osa postitusest avaldas ka ERR. Teine on õhuväe ülema Riivo Valge ja kaitseväe strateegilise kommunikatsiooni osakonna ülema Uku Aroldi artikkel 4. detsembrist 2026. Ülejäänu pärineb avalikest allikatest, mis on nimetatud iga väite juures ja loetletud allpool.</p>'
      + '<p>Ülevaade on isiklik projekt, mitte ametlik väljaanne. Selle koostas tehisintellekt (Claude, Anthropic) avalike allikate põhjal ja ükski erialaasjatundja ei ole seda üle vaadanud.</p>'
      + '<p>Droonide tegelikke teekondi, radarite asukohti ega õhutõrje paiknemist ei avaldata ning simulatsioonis neid ei kujutata. Rekonstruktsioonide teekonnad on ligikaudsed, sest teada on vaid üksikud kohad ja kellaajad. Läbimängu tulemus ei tõenda ühtegi väidet.</p><ul class="srclist">';
    for (const k of Object.keys(SOURCES)) {
      if (!used.has(k)) continue;
      const s = SOURCES[k];
      h += `<li>${s.u ? `<a href="${esc(s.u)}" rel="noopener">${esc(s.t)}</a>` : esc(s.t)}</li>`;
    }
    $('pane-allikad').innerHTML = h + '</ul>';
  })();

  // ---------- event log ----------
  let logItems = [], logRun = null, logClock = hm, showAll = false, lastNow = -1;
  function renderLog() {
    const pane = $('pane-sundmused');
    if (!logRun) {
      pane.innerHTML = '<p class="eyebrow">Sündmused</p><h2>Lennu sündmused</h2><p class="ui">Sündmused ilmuvad siia, kui valid menüüst «Lennud» näidislennu, rekonstruktsiooni või läbimängu.</p>';
      logItems = [];
      return;
    }
    const many = logRun.drones.length > 1;
    const entered = new Set(logRun.drones.filter((d) => d.eeEntries > 0).map((d) => d.id));
    let h = '<p class="eyebrow">Sündmused</p><h2>Lennu sündmused</h2>';
    if (many) h += `<p class="ui"><label><input type="checkbox" id="log-all"${showAll ? ' checked' : ''}> Näita ka sündmusi, mis Eestit ei puuduta</label></p>`;
    h += '<p class="ui">Klõpsa sündmusel, et liikuda selle hetkeni.</p><ul class="log">';
    logItems = [];
    for (const e of logRun.events) {
      if (many && !showAll) {
        const estonian = ESTONIAN.has(e.type) || (e.where && e.where !== 'outside') || (entered.has(e.drone) && e.type !== 'launch');
        if (!estonian) continue;
      }
      if (many && !showAll && (e.type === 'detected' || e.type === 'track-lost') && !entered.has(e.drone)) continue;
      const x = eventText(e, many);
      if (!x) continue;
      logItems.push(e.t);
      h += `<li data-t="${e.t}"><button type="button"><time>${logClock(e.t)}</time><span class="${x.cls || ''}">${x.html}</span></button></li>`;
    }
    if (!logItems.length) h += '<li><time></time><span>Selles läbimängus ei jõudnud ükski droon Eesti lähedale.</span></li>';
    pane.innerHTML = h + '</ul>';
    lastNow = -1;
    const all = $('log-all');
    if (all) all.addEventListener('change', () => { showAll = all.checked; renderLog(); });
    pane.querySelector('.log').addEventListener('click', (ev) => {
      const li = ev.target.closest('li[data-t]');
      if (li && handlers.onJump) handlers.onJump(Number(li.dataset.t));
    });
  }

  /** On a phone the panel lies below the stage: after a choice on the stage its text comes into view, and after the
   *  choice ends the stage, if the reader has left it. */
  const revealChoice = (chosen) => {
    if (chosen) { reveal(document.querySelector('.tabs')); return; }
    const r = document.querySelector('.stage').getBoundingClientRect();
    if (r.bottom < 80) reveal(document.querySelector('.stage'));
  };
  const reveal = (el) => {
    if (!el || !window.matchMedia('(max-width: 860px)').matches) return;
    el.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  return {
    select, revealChoice,
    /** Commentary: { eyebrow, title, html, src }. */
    show(c) {
      $('pane-selgitus').innerHTML = `<p class="eyebrow">${esc(c.eyebrow || '')}</p><h2>${esc(c.title)}</h2>${c.html}${srcLine(c.src)}`;
      if (!c.keepScroll) $('pane-selgitus').scrollTop = 0;
      closeTerm();
      linkTerms($('pane-selgitus'), c.topic);
      for (const b of $('pane-selgitus').querySelectorAll('[data-scenario]')) b.addEventListener('click', () => handlers.onScenario(b.dataset.scenario));
      for (const b of $('pane-selgitus').querySelectorAll('[data-abroad]')) b.addEventListener('click', () => handlers.onAbroad(b.dataset.abroad));
      for (const b of $('pane-selgitus').querySelectorAll('[data-recent]')) b.addEventListener('click', () => handlers.onRecent(b.dataset.recent));
      for (const b of $('pane-selgitus').querySelectorAll('[data-updates]')) b.addEventListener('click', () => handlers.onUpdates());
      for (const b of $('pane-selgitus').querySelectorAll('[data-origin-only]')) b.addEventListener('click', () => handlers.onOriginOnly(b.dataset.originOnly));
      for (const b of $('pane-selgitus').querySelectorAll('[data-topic]')) b.addEventListener('click', () => handlers.onTopic(b.dataset.topic));
      for (const b of $('pane-selgitus').querySelectorAll('[data-map]')) b.addEventListener('click', () => handlers.onMap(b.dataset.map));
      for (const b of $('pane-selgitus').querySelectorAll('[data-pane]')) b.addEventListener('click', () => { const [pane, at] = b.dataset.pane.split('#'); select(pane); const el = at && $(at); if (el) el.scrollIntoView({ block: 'start' }); else reveal(document.querySelector('.tabs')); });
      // on a narrow screen the panel lies below the stage, so a button that changes the stage brings the stage into view
      for (const b of $('pane-selgitus').querySelectorAll('[data-map],[data-topic],[data-scenario],[data-origin-only],[data-engine],[data-recent]')) b.addEventListener('click', () => reveal(document.querySelector('.stage')));
    },
    /** clock: how a time in seconds is written, for runs that show the time of day. */
    setRun(run, clock) { logRun = run; logClock = clock || hm; renderLog(); },
    /** Mark what has happened by time t. */
    setTime(t) {
      if (!logItems.length) return;
      let now = -1;
      for (let i = 0; i < logItems.length; i++) if (logItems[i] <= t) now = i; else break;
      if (now === lastNow) return;
      lastNow = now;
      const lis = $('pane-sundmused').querySelectorAll('.log li');
      lis.forEach((li, i) => { li.classList.toggle('future', i > now); li.classList.toggle('now', i === now); });
      // Keep the current event in view by scrolling the pane itself. On a phone the pane does not scroll, the page
      // does, and the page must not move under the reader's finger during playback.
      const pane = $('pane-sundmused'), li = lis[now];
      if (now >= 0 && li && !pane.hidden && pane.scrollHeight > pane.clientHeight + 4) {
        const top = li.offsetTop - pane.offsetTop;
        if (top < pane.scrollTop + 40) pane.scrollTop = Math.max(0, top - 40);
        else if (top + li.offsetHeight > pane.scrollTop + pane.clientHeight - 20) pane.scrollTop = top + li.offsetHeight - pane.clientHeight + 20;
      }
    }
  };
}
