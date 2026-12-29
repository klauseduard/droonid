// The figure of a photo from src/content/photos.js: the image, its caption, and a credit line with the licence and a
// link to the file's page on Wikimedia Commons; further photos of the same subject as small pictures under it. The
// imports give addresses of files on the site and data URLs in the single-file version (tools/build.mjs). A click on a photo opens it larger in a lightbox, from the 1280 px
// copy that the site serves under img/large/; where that copy is missing, as in the single-file version, the lightbox
// shows the bundled 640 px image.

import { PHOTOS, PHOTO_LICENCE, PHOTO_LICENCE_URL, PHOTO_CHANGED, PHOTO_WORD, PHOTO_UI } from '../content/photos.js';
import { setHtml } from './html.js';
import shahed from '../content/img/shahed136-osad.jpg';
import puma from '../content/img/puma.jpg';
import fpv from '../content/img/fpv.jpg';
import f16 from '../content/img/f16-bap.jpg';
import hornet from '../content/img/hornet.jpg';
import piorun from '../content/img/piorun.jpg';
import mistral from '../content/img/mistral.jpg';
import an196 from '../content/img/an196-kouvola.jpg';
import fp1 from '../content/img/fp1-mspo.jpg';
import geran5 from '../content/img/geran5-start.jpg';
import gerbera from '../content/img/gerbera-dpsu.jpg';
import sting from '../content/img/sting-114.jpg';
import shahedFoto from '../content/img/shahed-politsei.jpg';
import giraffe from '../content/img/giraffe-eesti.jpg';
import f35 from '../content/img/f35-amari.jpg';
import zu23 from '../content/img/zu23-ngu.jpg';
import irist from '../content/img/irist-kills.jpg';
import orlan from '../content/img/orlan-mvs.jpg';
import merops from '../content/img/merops-start.jpg';

const SRC = { shahed, puma, fpv, f16, hornet, piorun, mistral, an196, fp1, geran5, gerbera, sting, shahedFoto, giraffe, f35, zu23, irist, merops, orlan };
const LARGE = 'img/large/';

/** The licence as text, linked to the licence's own page where it has one (CC BY asks for that link). */
const licence = (p) => (PHOTO_LICENCE_URL[p.licence] ? `<a href="${PHOTO_LICENCE_URL[p.licence]}" target="_blank" rel="noopener">${PHOTO_LICENCE[p.licence]}</a>` : PHOTO_LICENCE[p.licence]);

/** The credit line of a photo: author, licence, what was changed, and the file page. */
const credit = (p) => `<span class="photo-credit">${PHOTO_WORD}: ${p.credit} · ${licence(p)}${p.changed ? ' · ' + PHOTO_CHANGED[p.changed] : ''} · `
  + `<a href="${p.page}" target="_blank" rel="noopener">Wikimedia Commons</a></span>`;

/** HTML of the figure for one key of PHOTOS or a list of keys, or '' for none. The first photo is shown in full; the
 *  others are small pictures that open in the lightbox with their own caption and credit. */
export function photoFigure(key) {
  const keys = (Array.isArray(key) ? key : [key]).filter((k) => k && PHOTOS[k]);
  if (!keys.length) return '';
  const [first, ...rest] = keys, p = PHOTOS[first];
  const more = rest.length
    ? `<div class="photo-more"><span>${PHOTO_UI.more}</span>${rest.map((k) => `<button type="button" class="photo-thumb" data-photo="${k}" aria-label="${PHOTO_UI.open}: ${PHOTOS[k].alt}">`
      + `<img src="${SRC[k]}" alt="" width="${PHOTOS[k].w}" height="${PHOTOS[k].h}" loading="lazy" decoding="async"></button>`).join('')}</div>`
    : '';
  return `<figure class="photo"><button type="button" class="photo-open" data-photo="${first}" aria-label="${PHOTO_UI.open}">`
    + `<img src="${SRC[first]}" alt="${p.alt}" width="${p.w}" height="${p.h}" loading="lazy" decoding="async"></button>`
    + `<figcaption>${p.caption} ${credit(p)}</figcaption>${more}</figure>`;
}

/**
 * The lightbox: a click on any [data-photo] opens that photo over the page, with its caption and credit. The arrows
 * (buttons or keys) step through the photos of the same panel; Esc, the close button or a click beside the photo
 * closes it, and the focus returns to the photo that opened it.
 */
export function initLightbox() {
  let box = null, img, cap, prev, next, close, group = [], at = 0, opener = null;

  function build() {
    box = document.createElement('div');
    box.className = 'lightbox'; box.hidden = true;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', PHOTO_WORD);
    setHtml(box, `<button type="button" class="btn lb-close">${PHOTO_UI.close}</button>`
      + `<button type="button" class="btn lb-prev" aria-label="${PHOTO_UI.prev}">‹</button><button type="button" class="btn lb-next" aria-label="${PHOTO_UI.next}">›</button>`
      + '<figure class="lb-fig"><img alt=""><figcaption class="lb-cap"></figcaption></figure>');
    document.body.append(box);
    [img, cap, prev, next, close] = ['img', '.lb-cap', '.lb-prev', '.lb-next', '.lb-close'].map((s) => box.querySelector(s));
    close.addEventListener('click', hide);
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    // a click on the dark area beside the photo closes the lightbox; a click on the photo or its caption does not
    box.addEventListener('click', (e) => { if (e.target === box || e.target.classList.contains('lb-fig')) hide(); });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); hide(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'Tab') {
        // the focus stays inside the lightbox while it is open
        const f = [close, prev, next, ...cap.querySelectorAll('a')].filter((x) => !x.hidden);
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
  }

  function show() {
    const k = group[at], p = PHOTOS[k];
    img.onerror = () => { img.onerror = null; img.src = SRC[k]; };
    img.src = LARGE + p.file; img.alt = p.alt;
    setHtml(cap, `${p.caption} ${credit(p)}`);
    prev.hidden = next.hidden = group.length < 2;
  }
  const step = (d) => { if (group.length > 1) { at = (at + d + group.length) % group.length; show(); } };

  function hide() {
    box.hidden = true; document.body.classList.remove('lb-open');
    if (opener && opener.isConnected) opener.focus();
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-photo]');
    if (!b || !PHOTOS[b.dataset.photo]) return;
    if (!box) build();
    const scope = b.closest('.pane') || document;
    group = [...new Set([...scope.querySelectorAll('[data-photo]')].map((x) => x.dataset.photo))];
    at = Math.max(0, group.indexOf(b.dataset.photo)); opener = b;
    show(); box.hidden = false; document.body.classList.add('lb-open'); close.focus();
  });
}
