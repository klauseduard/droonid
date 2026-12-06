// The figure of a photo from src/content/photos.js: the image, its caption, and a credit line with the licence and a
// link to the file's page on Wikimedia Commons. The images are bundled as data URLs (tools/build.mjs).

import { PHOTOS, PHOTO_LICENCE, PHOTO_WORD } from '../content/photos.js';
import shahed from '../content/img/shahed136-osad.jpg';
import puma from '../content/img/puma.jpg';
import fpv from '../content/img/fpv.jpg';
import pyydur from '../content/img/pyydur.jpg';
import f16 from '../content/img/f16-bap.jpg';
import hornet from '../content/img/hornet.jpg';
import piorun from '../content/img/piorun.jpg';
import mistral from '../content/img/mistral.jpg';

const SRC = { shahed, puma, fpv, pyydur, f16, hornet, piorun, mistral };

/** HTML of the figure for one key of PHOTOS, or '' for no key. */
export function photoFigure(key) {
  const p = key && PHOTOS[key];
  if (!p) return '';
  return `<figure class="photo"><img src="${SRC[key]}" alt="${p.alt}" width="${p.w}" height="${p.h}" decoding="async">`
    + `<figcaption>${p.caption} <span class="photo-credit">${PHOTO_WORD}: ${p.credit} · ${PHOTO_LICENCE[p.licence]} · `
    + `<a href="${p.page}" target="_blank" rel="noopener">Wikimedia Commons</a></span></figcaption></figure>`;
}
