#!/usr/bin/env node
// Build the page from src/. Run with: npm run build
//
//   dist/droonide-lennumudel.html  the page for the claude.ai artifact: page content only (the publish tool adds the
//                                  document skeleton), libraries from the two CDNs that the artifact's policy allows
//   site/index.html                the same page as a full document with every file local, for any static server;
//                                  a visitor's browser then contacts no other host
//   dist/pages/                    what GitHub Pages serves: a page that leads to the public address
//
// The app is bundled into one classic script. MapLibre GL JS and three.js stay outside the bundle and define globals.
// MapLibre is pinned to 5.24.1, the last release line with a single-file build whose worker starts from a blob:
// that is what the artifact's content security policy allows without further files.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import * as SHARE from '../src/content/share.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

const FONT_URL = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&family=JetBrains+Mono:wght@400;600;700&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;1,7..72,400&display=swap';
const CDN = {
  maplibre: 'https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/5.24.1/maplibre-gl.js',
  three: 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  orbit: 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js'
};
const LOCAL = { maplibre: 'vendor/maplibre-gl.js', three: 'vendor/three.min.js', orbit: 'vendor/OrbitControls.js' };

/** The app as one script. The artifact is a single file, so its photos are data URLs. On the site they are files that a
 *  browser asks for when a photo comes into view: a reader who only opens the map does not wait for them. */
const PHOTO_DIR = 'img/small/';
const asFiles = { name: 'photos-as-files', setup(b) { b.onLoad({ filter: /\.jpg$/ }, (a) => ({ contents: `export default ${JSON.stringify(PHOTO_DIR + path.basename(a.path))}`, loader: 'js' })); } };
async function app(photosAsFiles) {
  const out = await esbuild.build({
    entryPoints: [path.join(ROOT, 'src/app/main.js')], bundle: true, format: 'iife', write: false,
    target: ['es2020'], legalComments: 'none', loader: { '.jpg': 'dataurl' }, plugins: photosAsFiles ? [asFiles] : [], minify: process.argv.includes('--minify'), charset: 'utf8'
  });
  const text = out.outputFiles[0].text;
  if (text.includes('</script')) throw new Error('the bundle contains a closing script tag');
  return text;
}
const [js, siteJs] = await Promise.all([app(false), app(true)]);

// MapLibre's stylesheet cannot come from a CDN under the artifact's policy, so it is inlined. Its control icons are
// data URIs inside the stylesheet, so no further request follows.
/**
 * Safari before 16.2 (any iPhone still on iOS 15) ignores color-mix(), and an ignored SVG fill turns black. Before each
 * declaration that mixes two colours, add one with the colour that makes up most of the mix; an old browser keeps that
 * one and drops the mix, a current browser lets the mix override it.
 */
function colorMixFallback(text) {
  const mix = /color-mix\(in srgb,\s*([^,()]+(?:\([^()]*\))?)\s+(\d+)%,\s*([^,()]+(?:\([^()]*\))?)\s*\)/g;
  return text.replace(/([{;]\s*)([a-z-]+)\s*:\s*([^;{}]*color-mix\([^;{}]*)/g, (all, lead, prop, value) =>
    `${lead}${prop}:${value.replace(mix, (_, a, pct, b) => (Number(pct) >= 50 ? a : b))};${prop}:${value}`);
}
const css = read('node_modules/maplibre-gl/dist/maplibre-gl.css') + '\n' + colorMixFallback(read('src/page/style.css'));
if (/\(\?<[!=]/.test(read('src/app/glossary.js'))) throw new Error('glossary.js uses a regular-expression lookbehind, which Safari before 16.4 cannot parse');
const template = read('src/page/page.html');

function page(libs, fonts, script) {
  const scripts = [libs.maplibre, libs.three, libs.orbit].map((u) => `<script src="${u}"></script>`).join('\n');
  // function replacements: the inserted text contains "$" sequences that String.replace would otherwise interpret
  const html = template.replace('<!--FONTS-->', () => fonts).replace('/*STYLE*/', () => css).replace('<!--LIBS-->', () => scripts).replace('/*SCRIPT*/', () => script);
  for (const mark of ['<!--FONTS-->', '/*STYLE*/', '<!--LIBS-->', '/*SCRIPT*/']) if (html.includes(mark)) throw new Error('placeholder left in the page: ' + mark);
  return html;
}

// --- the artifact ---
fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
const artifact = page(CDN, `<link href="${FONT_URL}" rel="stylesheet">`, js);
fs.writeFileSync(path.join(ROOT, 'dist/droonide-lennumudel.html'), artifact);

// --- the self-hosted site ---
const SITE = path.join(ROOT, 'site');
fs.rmSync(SITE, { recursive: true, force: true });
fs.mkdirSync(path.join(SITE, 'vendor'), { recursive: true });
for (const f of ['maplibre-gl.js', 'three.min.js', 'OrbitControls.js']) fs.copyFileSync(path.join(ROOT, 'vendor-dl', f), path.join(SITE, 'vendor', f));
fs.cpSync(path.join(ROOT, 'vendor-dl/fonts'), path.join(SITE, 'fonts'), { recursive: true });
fs.cpSync(path.join(ROOT, 'vendor-dl/licenses'), path.join(SITE, 'licenses'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'vendor-dl/fonts.local.css'), path.join(SITE, 'fonts.css'));
// the 1280 px copies of the photos, which the lightbox loads only when a reader opens a photo
fs.cpSync(path.join(ROOT, 'src/content/img/large'), path.join(SITE, 'img/large'), { recursive: true });
// the 640 px photos of the panel
const photos = [...new Set([...siteJs.matchAll(/"img\/small\/([\w.-]+\.jpg)"/g)].map((m) => m[1]))];
fs.mkdirSync(path.join(SITE, PHOTO_DIR), { recursive: true });
for (const f of photos) fs.copyFileSync(path.join(ROOT, 'src/content/img', f), path.join(SITE, PHOTO_DIR, f));
if (!photos.length || siteJs.includes('data:image/jpeg')) throw new Error('the site still carries its photos inside the page');
// The link preview and the canonical address belong to the public page only; see src/content/share.js.
const attr = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const shareTags = [
  `<meta name="description" content="${attr(SHARE.SHARE_DESCRIPTION)}">`,
  `<link rel="canonical" href="${SHARE.PUBLIC_URL}">`,
  '<meta property="og:type" content="website">',
  '<meta property="og:locale" content="et_EE">',
  `<meta property="og:url" content="${SHARE.PUBLIC_URL}">`,
  `<meta property="og:title" content="${attr(SHARE.SHARE_TITLE)}">`,
  `<meta property="og:description" content="${attr(SHARE.SHARE_DESCRIPTION)}">`,
  `<meta property="og:image" content="${SHARE.PUBLIC_URL}${SHARE.SHARE_IMAGE}">`,
  '<meta property="og:image:type" content="image/jpeg">',
  '<meta property="og:image:width" content="2400">',
  '<meta property="og:image:height" content="1260">',
  `<meta property="og:image:alt" content="${attr(SHARE.SHARE_IMAGE_ALT)}">`,
  '<meta name="twitter:card" content="summary_large_image">'
].join('\n');
const local = page(LOCAL, '<link href="fonts.css" rel="stylesheet">', siteJs).replace('</title>', () => '</title>\n' + shareTags);
if (!local.includes('og:image')) throw new Error('the link preview tags were not inserted');
if (fs.existsSync(path.join(ROOT, 'share', SHARE.SHARE_IMAGE))) fs.copyFileSync(path.join(ROOT, 'share', SHARE.SHARE_IMAGE), path.join(SITE, SHARE.SHARE_IMAGE));
else console.warn('warning: share/' + SHARE.SHARE_IMAGE + ' is missing; the link preview will have no image');
for (const host of ['fonts.googleapis.com', 'cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'unpkg.com']) {
  if (local.includes('src="https://' + host) || local.includes('href="https://' + host)) throw new Error('the site build still loads from ' + host);
}
fs.writeFileSync(path.join(SITE, 'index.html'),
  '<!DOCTYPE html>\n<html lang="et">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
  + local.replace(/^<title>/m, '<title>').replace('\n<div class="app"', '\n</head>\n<body>\n<div class="app"') + '\n</body>\n</html>\n');

// --- the old address ---
// GitHub Pages cannot answer with a redirect of its own, so this small page leads on at once. The script keeps the part
// after «#», which names the view; the refresh works without scripts. The preview tags stay for links shared earlier.
const moved = `<!DOCTYPE html>
<html lang="et">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${attr(SHARE.SHARE_TITLE)}</title>
<script>location.replace(${JSON.stringify(SHARE.PUBLIC_URL)} + location.search + location.hash);</script>
<noscript><meta http-equiv="refresh" content="0; url=${SHARE.PUBLIC_URL}"></noscript>
${shareTags}
</head>
<body>
<p>Leht asub aadressil <a href="${SHARE.PUBLIC_URL}">${SHARE.PUBLIC_URL.replace(/^https:\/\/|\/$/g, '')}</a>.</p>
</body>
</html>
`;
fs.mkdirSync(path.join(ROOT, 'dist/pages'), { recursive: true });
for (const f of ['index.html', '404.html']) fs.writeFileSync(path.join(ROOT, 'dist/pages', f), moved);

const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(0) + ' KB';
console.log(`built dist/droonide-lennumudel.html (${kb(artifact)}) and site/index.html; app bundle ${kb(js)}, on the site ${kb(siteJs)} and ${photos.length} photos beside it, styles ${kb(css)}`);
