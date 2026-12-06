#!/usr/bin/env node
// Build the page from src/. Run with: npm run build
//
//   dist/droonide-lennumudel.html  the page for the claude.ai artifact: page content only (the publish tool adds the
//                                  document skeleton), libraries from the two CDNs that the artifact's policy allows
//   site/index.html                the same page as a full document with every file local, for any static server;
//                                  a visitor's browser then contacts no other host
//
// The app is bundled into one classic script. MapLibre GL JS and three.js stay outside the bundle and define globals.
// MapLibre is pinned to 5.24.1, the last release line with a single-file build whose worker starts from a blob:
// that is what the artifact's content security policy allows without further files.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

const FONT_URL = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&family=JetBrains+Mono:wght@400;600;700&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;1,7..72,400&display=swap';
const CDN = {
  maplibre: 'https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/5.24.1/maplibre-gl.js',
  three: 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  orbit: 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js'
};
const LOCAL = { maplibre: 'vendor/maplibre-gl.js', three: 'vendor/three.min.js', orbit: 'vendor/OrbitControls.js' };

const bundle = await esbuild.build({
  entryPoints: [path.join(ROOT, 'src/app/main.js')], bundle: true, format: 'iife', write: false,
  target: ['es2020'], legalComments: 'none', loader: { '.jpg': 'dataurl' }, minify: process.argv.includes('--minify'), charset: 'utf8'
});
const js = bundle.outputFiles[0].text;
if (js.includes('</script')) throw new Error('the bundle contains a closing script tag');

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

function page(libs, fonts) {
  const scripts = [libs.maplibre, libs.three, libs.orbit].map((u) => `<script src="${u}"></script>`).join('\n');
  // function replacements: the inserted text contains "$" sequences that String.replace would otherwise interpret
  const html = template.replace('<!--FONTS-->', () => fonts).replace('/*STYLE*/', () => css).replace('<!--LIBS-->', () => scripts).replace('/*SCRIPT*/', () => js);
  for (const mark of ['<!--FONTS-->', '/*STYLE*/', '<!--LIBS-->', '/*SCRIPT*/']) if (html.includes(mark)) throw new Error('placeholder left in the page: ' + mark);
  return html;
}

// --- the artifact ---
fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
const artifact = page(CDN, `<link href="${FONT_URL}" rel="stylesheet">`);
fs.writeFileSync(path.join(ROOT, 'dist/droonide-lennumudel.html'), artifact);

// --- the self-hosted site ---
const SITE = path.join(ROOT, 'site');
fs.rmSync(SITE, { recursive: true, force: true });
fs.mkdirSync(path.join(SITE, 'vendor'), { recursive: true });
for (const f of ['maplibre-gl.js', 'three.min.js', 'OrbitControls.js']) fs.copyFileSync(path.join(ROOT, 'vendor-dl', f), path.join(SITE, 'vendor', f));
fs.cpSync(path.join(ROOT, 'vendor-dl/fonts'), path.join(SITE, 'fonts'), { recursive: true });
fs.cpSync(path.join(ROOT, 'vendor-dl/licenses'), path.join(SITE, 'licenses'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'vendor-dl/fonts.local.css'), path.join(SITE, 'fonts.css'));
const local = page(LOCAL, '<link href="fonts.css" rel="stylesheet">');
for (const host of ['fonts.googleapis.com', 'cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'unpkg.com']) {
  if (local.includes('src="https://' + host) || local.includes('href="https://' + host)) throw new Error('the site build still loads from ' + host);
}
fs.writeFileSync(path.join(SITE, 'index.html'),
  '<!DOCTYPE html>\n<html lang="et">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
  + local.replace(/^<title>/m, '<title>').replace('\n<div class="app"', '\n</head>\n<body>\n<div class="app"') + '\n</body>\n</html>\n');

const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(0) + ' KB';
console.log(`built dist/droonide-lennumudel.html (${kb(artifact)}) and site/index.html; app bundle ${kb(js)}, styles ${kb(css)}`);
