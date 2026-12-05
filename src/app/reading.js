// The reading view: explanations that have nothing to show on the map and need more room than the panel beside it.
// It replaces the map, the bar and the panel with one wide page. Each topic is a function that writes its page.
//
// Invariant: a topic only writes into the page body and binds its own controls; it changes nothing outside the page.
// Anything that leads back to the map goes through the handlers, so main.js keeps the one state object.

import { CLAIMS, CLAIM_AFTER, CLAIM_CAUTION, CLAIM_CHECK, CLAIM_OPENING, CLAIM_SRC } from '../content/claims.js';
import { CLAIMS_ABOUT_RUSSIA, CLAIM_WEIGHT, CLAIMS_RU_SRC } from '../content/text.js';
import { GULF_FINLAND, GULF_FINLAND_SRC, GULF_GROUPS, GULF_PLACES } from '../content/gulf.js';
import { SIZES_NOTE, SIZES_SRC, SIZES_SVG, TYPES, TYPES_INTRO, TYPES_MORE, TYPES_NOTE, TYPES_SRC } from '../content/dronetypes.js';
import { TOPICS } from '../content/reading.js';
import { srcLine } from './panel.js';
import { setHtml } from './html.js';
import { createMechanism, mechanismSources } from './mechanism.js';

const uniq = (a) => [...new Set(a)];

/**
 * nav, body: the elements of the topic list and of the page.
 * handlers: { onScenario(id), onView(view), onShow(id), runDemo(id) -> { spec, run } }
 */
export function createReading(nav, body, handlers) {
  let current = null, claim = null, mechanism = null;

  setHtml(nav, '<ul>' + TOPICS.map((t) => `<li><button type="button" data-topic="${t.id}" aria-pressed="false"><b>${t.label}</b><span>${t.hint}</span></button></li>`).join('') + '</ul>');
  nav.addEventListener('click', (ev) => { const b = ev.target.closest('[data-topic]'); if (b) show(b.dataset.topic); });

  const head = (eyebrow, title) => `<p class="eyebrow">${eyebrow}</p><h2>${title}</h2>`;

  /** Buttons inside a page that lead elsewhere: data-scenario opens a map entry, data-view a map view, data-goto a topic. */
  function bindLinks() {
    for (const b of body.querySelectorAll('[data-scenario]')) b.addEventListener('click', () => handlers.onScenario(b.dataset.scenario));
    for (const b of body.querySelectorAll('[data-view]')) b.addEventListener('click', () => handlers.onView(b.dataset.view));
    for (const b of body.querySelectorAll('[data-goto]')) b.addEventListener('click', () => show(b.dataset.goto));
  }

  // ---------- topics ----------

  const write = {
    mehhanism() {
      mechanism = createMechanism(body, handlers);
    },

    tyybid() {
      let cards = '<div class="types">';
      for (const c of TYPES) cards += `<div class="type">${c.svg}<p class="task">${c.task}</p><h3>${c.name}</h3><p>${c.text}</p><p class="ex">${c.examples}</p></div>`;
      cards += `</div><p class="ui note">${TYPES_NOTE}</p>`;
      const sizes = `<figure class="fig"><div class="fig-scroll sizes">${SIZES_SVG}</div><figcaption>${SIZES_NOTE}</figcaption></figure>`;
      const more = TYPES_MORE.map((m) => `<h3>${m.title[0].toUpperCase() + m.title.slice(1)}</h3>${m.html}`).join('');
      setHtml(body, head('Selgitus · avalikud allikad', 'Droonil on sõjas mitu ülesannet.') + `<div class="prose">${TYPES_INTRO}</div>`
        + cards + '<h3>Suurused samas mõõtkavas</h3>' + sizes + `<div class="prose">${more}</div>`
        + srcLine(uniq([...TYPES_SRC, ...SIZES_SRC, ...TYPES_MORE.flatMap((m) => m.src)])));
    },

    suudistused() {
      const cards = CLAIMS.map((c) => `<li class="${c.actor}${c.id === claim ? ' sel' : ''}" data-claim="${c.id}" tabindex="0"><i></i><div><time>${c.when}</time>${c.text}</div></li>`).join('');
      setHtml(body, head('Süüdistused · märts–detsember 2026', 'Venemaa süüdistab Eestit õhuruumi avamises. Eesti ja Ukraina lükkavad selle tagasi.')
        + `<div class="prose">${CLAIM_OPENING}</div>`
        + '<figure class="fig"><div class="fig-scroll" id="claim-line"></div><figcaption>Ruut tähistab Venemaa esitatud väidet või ähvardust, romb Eesti ja liitlaste ning ring Ukraina vastust. Klõpsa märgil, et näha vastavat kirjet loendis. Märtsi sündmuste järjestus ja kellaajad pärinevad Re:Baltica uurimusest. Kanaleid, saateid ja isikuid ei ole siin nimetatud; nimed on allikates.</figcaption></figure>'
        + `<ul class="claims wide">${cards}</ul>`
        + `<div class="prose">${CLAIM_AFTER}<h3>Mida saab Venemaa väite kohta kontrollida</h3>${CLAIM_CHECK}`
        + '<p class="ui"><button type="button" class="btn" data-view="regioon">Ava Regiooni kaart</button> Kaardil on mõõdetud lühim tee lähimast Ukraina alast Ust-Lugani.</p>'
        + `<h3>Väited Venemaa kohta: sama mõõdupuu</h3>${CLAIMS_ABOUT_RUSSIA(CLAIM_CAUTION.replace(/^.*?sihilikult\. /, ''))}${CLAIM_WEIGHT}</div>`
        + srcLine(uniq([...CLAIM_SRC, ...CLAIMS_RU_SRC])));
      drawClaimLine();
      for (const li of body.querySelectorAll('[data-claim]')) {
        li.addEventListener('click', () => pickClaim(li.dataset.claim));
        li.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickClaim(li.dataset.claim); } });
      }
    },

    soome() {
      const fi = GULF_PLACES.filter((p) => p.id.startsWith('fi-'));
      const seen = new Set();
      let list = '<ul class="targets static">';
      for (const p of fi) {
        const key = p.group || p.id;
        if (seen.has(key)) continue;
        seen.add(key);
        const text = p.group ? GULF_GROUPS[p.group].html : p.html;
        const title = p.group ? 'Kouvola, Luumäki, Parikkala ja Iitti, märts–aprill 2026' : p.title;
        list += `<li><b>${title}</b> ${text.replace(/<\/p><p>/g, ' ').replace(/<\/?p>/g, '')}</li>`;
      }
      list += '</ul>';
      const src = uniq([...GULF_FINLAND_SRC, ...fi.flatMap((p) => (p.group ? GULF_GROUPS[p.group].src : p.src) || [])]);
      setHtml(body, head('Soome · 2026', 'Soome seisukoht ja see, mida Soome ei ole öelnud')
        + '<div class="prose"><p>Ka Soome asub Ukraina droonide sihtmärkide lähedal: Primorsk ja Võssotsk on Soome lahe põhjakaldal. 2026. aastal kukkus Soomes alla neli Ukraina drooni ja Soome lahel rünnati kahte Vene laeva.</p>'
        + '<p class="ui"><button type="button" class="btn" data-scenario="laht">Ava Soome lahe kaart</button> Kaardil on sihtmärgid ja Soome juhtumid.</p>'
        + '<h3>Juhtumid Soomes</h3>' + list + GULF_FINLAND + '</div>' + srcLine(src));
    }
  };

  // ---------- the accusation timeline ----------

  function pickClaim(id) {
    claim = claim === id ? null : id;
    for (const li of body.querySelectorAll('[data-claim]')) li.classList.toggle('sel', li.dataset.claim === claim);
    drawClaimLine();
    const li = claim && body.querySelector(`[data-claim="${claim}"]`);
    if (li && li.scrollIntoView) li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  /** March to December 2026; a square is Russia, a diamond is Estonia and its allies, a disc is Ukraine. */
  function drawClaimLine() {
    const el = body.querySelector('#claim-line');
    if (!el) return;
    const W = 1000, x0 = 16, x1 = 984, t0 = Date.parse('2026-03-01T00:00:00Z'), t1 = Date.parse('2027-01-01T00:00:00Z'), AXIS = 72;
    const X = (iso) => x0 + (x1 - x0) * (Date.parse(iso + 'T00:00:00Z') - t0) / (t1 - t0);
    let h = `<svg class="line" viewBox="0 0 ${W} ${AXIS + 22}" role="group" aria-label="Väide ja vastused ajajoonel, märtsist detsembrini 2026"><line class="axis" x1="${x0}" y1="${AXIS}" x2="${x1}" y2="${AXIS}"/>`;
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
      const y = AXIS - 11 - row * 12, sel = c.id === claim, r = sel ? 5.5 : 4.5;
      const shape = c.actor === 'ru' ? `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" fill="var(--amber)"/>`
        : c.actor === 'ee' ? `<path d="M${x} ${y - r - 1}L${x + r + 1} ${y}L${x} ${y + r + 1}L${x - r - 1} ${y}z" fill="var(--teal)"/>`
          : `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--violet)"/>`;
      h += `<g class="ev${sel ? ' sel' : ''}" data-id="${c.id}" tabindex="0" role="button" aria-pressed="${sel}" aria-label="${c.when}"><circle cx="${x}" cy="${y}" r="8" fill="transparent"/>${shape}`
        + `${sel ? `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="none" stroke="var(--pick)" stroke-width="2"/>` : ''}</g>`;
    }
    setHtml(el, h + '</svg>');
    for (const g of el.querySelectorAll('.ev')) {
      g.addEventListener('click', () => pickClaim(g.dataset.id));
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickClaim(g.dataset.id); } });
    }
  }

  // ---------- showing and hiding ----------

  function show(id) {
    if (!write[id]) id = TOPICS[0].id;
    // the same topic again: keep the page as the reader left it, and let the inside view play on
    if (id === current && body.firstChild) { if (mechanism) mechanism.start(); return; }
    if (mechanism) { mechanism.stop(); mechanism = null; }
    current = id;
    if (handlers.onShow) handlers.onShow(id);
    for (const b of nav.querySelectorAll('[data-topic]')) b.setAttribute('aria-pressed', b.dataset.topic === id ? 'true' : 'false');
    write[id]();
    bindLinks();
    body.scrollTop = 0;
  }

  return {
    show,
    /** Stop anything that moves; the page stays as it is for when the reader comes back. */
    hide() { if (mechanism) mechanism.stop(); },
    get current() { return current; },
    /** Every source key that the topics cite, for the list of sources. */
    sourceKeys: () => uniq([...TYPES_SRC, ...SIZES_SRC, ...TYPES_MORE.flatMap((m) => m.src), ...CLAIM_SRC, ...CLAIMS_RU_SRC, ...GULF_FINLAND_SRC, ...mechanismSources()])
  };
}
