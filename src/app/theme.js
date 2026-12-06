// Colours come from the CSS tokens of the page, so that the map and the 3D scene follow the theme.

const NAMES = ['paper', 'plate', 'ink', 'muted', 'line', 'teal', 'amber', 'violet', 'alert', 'pick', 'forest'];

function toRgb(hex) {
  const h = hex.trim().replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)];
}

/** Blend colour a towards colour b by the share t; both are #rrggbb. */
export function mix(a, b, t) {
  const x = toRgb(a), y = toRgb(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

export function rgba(hex, alpha) { const c = toRgb(hex); return `rgba(${c[0]},${c[1]},${c[2]},${alpha})`; }

/** The current token values, plus the colours that the map derives from them. */
export function palette() {
  const cs = getComputedStyle(document.documentElement), t = {};
  for (const n of NAMES) t[n] = cs.getPropertyValue('--' + n).trim() || '#888888';
  t.dark = toRgb(t.paper)[0] < 100;
  t.water = t.plate;
  t.land = mix(t.plate, t.ink, t.dark ? 0.085 : 0.07);
  t.landEE = mix(t.plate, t.teal, 0.2);
  t.landRU = mix(t.plate, t.amber, 0.09);
  t.landUA = mix(t.plate, t.violet, 0.09);
  t.border = mix(t.plate, t.ink, 0.36);
  t.faint = mix(t.plate, t.ink, 0.17);
  t.alertFill = mix(t.plate, t.alert, 0.3);
  return t;
}

/** Call fn whenever the theme may have changed: the system setting, or the data-theme attribute of the viewer. */
export function onThemeChange(fn) {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  if (mq.addEventListener) mq.addEventListener('change', fn); else if (mq.addListener) mq.addListener(fn);
  new MutationObserver(fn).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
