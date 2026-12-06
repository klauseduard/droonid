// The view «Piiriala»: its state and everything that shows it. Two modes, each a question for the reader:
//   radar   what the radar sees: the drone flies along its path; a cross-section shows the line of sight
//   kahur   where the gun may fire: the reader aims the gun; a plan and a side view show where a missed shell falls
// A status line says what holds now, and a few guided steps set the decisive states before free play. The 3D overview
// (src/app/border.js) only draws; if WebGL cannot start, the view works with its 2D figures alone.

import { createBorderScene } from './border.js';
import { radarFigure, gunFigure } from './borderfig.js';
import { setHtml } from './html.js';
import { BZ } from '../content/borderzone.js';
import { radarSees, gunRule, along, radarStep, gunStep, RADAR_STEPS, GUN_STEPS, PATH_KM, SPEED_KMH } from '../sim/borderzone.js';

const reduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The status of the state: { key, ok } with key a text of BZ.status. */
export function statusOf(st) {
  if (st.mode === 'radar') { const s = radarSees(along(st.u).p, st.altM, st.antennaM); return { key: s.seen ? 'naeb' : s.hiddenBy, ok: s.seen }; }
  const r = gunRule(st.aim).reasons;
  return { key: r.length === 2 ? 'veneKula' : r[0] || 'lubatud', ok: r.length === 0 };
}

export function createBorderView({ root, stage3d, canvas, labels, fig }) {
  const st = { mode: 'radar', u: 0.42, altM: 80, antennaM: 30, aim: gunStep('lubatud'), targetKm: 3.5, debris: false, reduced };
  let scene = null, step = null, playing = false, raf = 0, lastT = 0, visible = false;
  try { scene = createBorderScene(stage3d, canvas, labels); } catch (e) { root.classList.add('no3d'); }
  const steps = () => (st.mode === 'radar' ? RADAR_STEPS : GUN_STEPS);

  const phone = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(max-width: 600px)') : null;
  function render() {
    st.narrow = !!(phone && phone.matches);
    // the proportions of the space the figure gets on a wide screen, so that the cross-section can fill it
    const w = fig.clientWidth - 30, hAvail = root.clientHeight * 0.36 - (step ? 86 : 62);
    st.figRatio = w > 100 && hAvail > 60 ? hAvail / w : null;
    const s = statusOf(st), list = steps(), texts = BZ.steps[st.mode];
    let h = `<div class="bz-head"><p class="bz-status ${s.ok ? 'ok' : 'no'}" role="status">${BZ.status[s.key]}</p>`
      + `<div class="bz-steps" role="group" aria-label="${BZ.stepsLabel}"><span>${BZ.stepsLabel}</span>`
      + list.map((x, i) => `<button type="button" class="btn" data-bzstep="${x.id}" aria-pressed="${step === x.id}" title="${texts[x.id]}">${i + 1}</button>`).join('') + '</div>'
      + (scene ? `<button type="button" class="btn bz-toggle" data-bz3d>${BZ.show3d}</button>` : '') + '</div>';
    if (step) h += `<p class="bz-step-text">${texts[step]}</p>`;
    if (st.mode === 'radar') h += `<div class="bz-figs">${radarFigure(st)}</div>`;
    else { const g = gunFigure(st); h += `<div class="bz-figs two">${g.plan}${g.arc}</div>`; }
    if (!scene) h += `<p class="bz-note">${BZ.noWebgl}</p>`;
    setHtml(fig, h);
    for (const b of fig.querySelectorAll('[data-bzstep]')) b.addEventListener('click', () => api.step(b.dataset.bzstep));
    const t = fig.querySelector('[data-bz3d]');
    if (t) t.addEventListener('click', () => toggle3d(true));
    fit();
    if (scene) scene.update(st);
  }

  /** On a wide screen the figure may take at most 36 % of the stage: a figure that would be taller is drawn smaller,
   *  keeping its proportions, so that the 3D overview keeps the rest. A phone shows the figure at its natural size. */
  function fit() {
    const svgs = [...fig.querySelectorAll('.bz-svg')];
    for (const s of svgs) { s.style.height = ''; s.style.flex = ''; }
    if (st.narrow || root.classList.contains('no3d')) return;
    const figs = fig.querySelector('.bz-figs'), avail = root.clientHeight * 0.36 - (figs.getBoundingClientRect().top - fig.getBoundingClientRect().top) - 8;
    for (const s of svgs) {
      const vb = s.viewBox.baseVal, natural = s.getBoundingClientRect().width * vb.height / vb.width;
      if (natural > avail && avail > 60) { s.style.flex = `0 0 ${Math.round(avail * vb.width / vb.height)}px`; s.style.height = Math.round(avail) + 'px'; }
    }
  }
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => { if (visible) fit(); }).observe(root);

  /** On a phone the figure comes first; the 3D overview replaces it on request, with a button back. */
  function toggle3d(on) {
    root.classList.toggle('show3d', on);
    if (scene && on) scene.show(true);
  }
  root.querySelector('[data-bz2d]')?.addEventListener('click', () => toggle3d(false));
  // crossing the phone width redraws the figures in the proportions of the new screen
  if (phone) { const redraw = () => { if (visible) render(); }; if (phone.addEventListener) phone.addEventListener('change', redraw); else if (phone.addListener) phone.addListener(redraw); }

  function frame(now) {
    raf = playing ? requestAnimationFrame(frame) : 0;
    const dt = Math.min(0.1, (now - lastT) / 1000 || 0); lastT = now;
    st.u += dt / 26;
    if (st.u >= 1) { st.u = 1; playing = false; if (api.onStop) api.onStop(); }
    render();
    if (api.onMove) api.onMove(st.u);
  }

  const api = {
    show(on) {
      visible = on;
      if (scene) scene.show(on);
      if (!on) { playing = false; root.classList.remove('show3d'); } else render();
    },
    /** Change the state from a slider; a guided step ends when the reader moves a slider. */
    set(values) { Object.assign(st, values); step = null; if (visible) render(); },
    get: () => st,
    minute: () => Math.round(st.u * PATH_KM / SPEED_KMH * 60),
    mode(m) { if (st.mode === m) return; st.mode = m; step = null; playing = false; if (api.onStop) api.onStop(); render(); },
    step(id) {
      if (st.mode === 'radar') Object.assign(st, radarStep(id)); else st.aim = gunStep(id);
      step = id; playing = false; if (api.onStop) api.onStop();
      render(); if (api.onStep) api.onStep(st);
    },
    play(on) {
      if (st.mode !== 'radar') return;
      if (on && st.u >= 1) st.u = 0;
      playing = on; step = null;
      if (on && !raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); }
    },
    retheme() { if (scene) scene.retheme(); if (visible) render(); },
    onMove: null, onStop: null, onStep: null
  };
  return api;
}
