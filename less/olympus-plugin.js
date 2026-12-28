// The colour engine behind Olympus. See DESIGN.md section 2.
//
// 1. olympus(<token>, <scope>, <primary>, <accent>) works out one colour or control image.
// 2. UIkit's darken(), fade() and friends accept CSS variables: darken(var(--x), 5%) becomes a color-mix().

// Colour maths on [h 0-360, s 0-100, l 0-100]
const clamp = (n, max = 100) => Math.min(max, Math.max(0, n));

function toRgb([h, s, l]) {
  s = clamp(s) / 100;
  l = clamp(l) / 100;
  const f = (n) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return [f(0), f(8), f(4)];
}

function toHsl(rgb) {
  const [r, g, b] = rgb.map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  if (!d) return [0, 0, l * 100];
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, (d / (1 - Math.abs(2 * l - 1))) * 100, l * 100];
}

const fromHex = (hex) => toHsl([1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
const hex = (c) => '#' + toRgb(c).map((v) => v.toString(16).padStart(2, '0')).join('');
const alpha = (c, a) => `rgba(${toRgb(c).join(', ')}, ${a})`;

function luma(c) {
  const [r, g, b] = toRgb(c).map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [hi, lo] = [luma(a), luma(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const WHITE = [0, 0, 100];
const lighter = ([h, s, l], by) => [h, s, clamp(l + by)];
const saturationUpTo = ([h, s, l], max) => [h, Math.min(s, max), l];

/** Moves lightness one point at a time until `done`. */
function stepUntil(colour, dir, done) {
  while (!done(colour) && (dir < 0 ? colour[2] > 0 : colour[2] < 100)) colour = lighter(colour, dir);
  return colour;
}

const reaches = (against, ratio) => (c) => against.every((other) => contrast(c, other) >= ratio);

const STATUS = {
  light: { success: '#1b6338', warning: '#754a00', danger: '#a82a10', 'success-tint': '#d7eadf', 'warning-tint': '#f1e4c6', 'danger-tint': '#f6e0da', 'on-status': '#ffffff' },
  dark: { success: '#74c691', warning: '#e2b050', danger: '#f79a84', 'success-tint': '#1b3224', 'warning-tint': '#362b12', 'danger-tint': '#3f2018', 'on-status': '#14100f' },
};

function modeTokens(mode, P, A) {
  const light = mode === 'light';
  const dir = light ? -1 : 1;
  const [h, S] = P;
  const s = light ? Math.min(S * 0.45, 24) : Math.min(S * 0.35, 18);
  const si = Math.min(S * 0.4, 30);
  const stone = (l, sat = s) => [h, sat, l];
  const DARK = stone(8, si);

  const label = (fill) => [WHITE, DARK].find((c) => contrast(c, fill) >= 4.5);
  /** Hover and active fills move away from the label. */
  const pressed = (fill, by) => {
    if (label(fill) === WHITE) return lighter(fill, fill[2] >= 11 ? -by[0] : by[1]);
    return lighter(fill, fill[2] <= 90 ? by[2] : -by[0]);
  };

  const t = {
    page: stone(light ? 95 : 10),
    sheet: light ? WHITE : stone(15),
    field: light ? WHITE : stone(8),
    sunken: stone(light ? 90 : 7),
    slab: stone(light ? 18 : 22),
    line: stone(light ? 84 : 29),
    ink: light ? stone(12, si) : stone(92),
    'cut-shade': stone(light ? 66 : 2),
    'cut-light': light ? WHITE : stone(34),
    'primary-tint': stone(light ? 90 : 17, Math.min(S, light ? 45 : 35)),
  };
  const surfaces = [t.page, t.sheet, t.field, t.sunken, t['primary-tint'], ...(light ? [] : [t.slab])];
  const step = (c, ratio) => stepUntil(c, dir, reaches(surfaces, ratio));

  t.quiet = step(stone(light ? 42 : 60), 4.5);
  t['control-line'] = step(stone(light ? 58 : 40), 3);

  t.primary = light
    ? stepUntil(P, dir, label)
    : stepUntil(saturationUpTo(P, 70), dir, (c) => reaches([t.page, t.sheet, t.sunken], 3)(c) && label(c));
  t['on-primary'] = label(t.primary);
  t['on-primary-hover'] = t['on-primary']; // differs only on painted surfaces, where the button inverts
  t['primary-hover'] = pressed(t.primary, [6, 8, 5]);
  t['primary-active'] = pressed(t.primary, [10, 14, 8]);
  t.paint = step(light ? [h, t.primary[1], Math.max(t.primary[2], 22)] : t.primary, 3);
  t['paint-deep'] = lighter(t.paint, light ? -12 : -18);
  t['primary-text'] = step(light ? t.primary : saturationUpTo(t.primary, 60), 4.5);
  t.focus = t['primary-text'];

  t.accent = stepUntil(light ? A : saturationUpTo(A, 70), dir, (c) => reaches(surfaces, 3)(c) && label(c));
  t['on-accent'] = label(t.accent);
  t['accent-text'] = step(light ? t.accent : saturationUpTo(t.accent, 60), 4.5);

  for (const [name, value] of Object.entries(STATUS[mode])) t[name] = fromHex(value);

  return {
    colours: t,
    extra: {
      scheme: light ? 'light' : 'dark',
      recess: light ? alpha(t['cut-shade'], 0.45) : hex(t['cut-shade']),
      overlay: light ? alpha(DARK, 0.6) : 'rgba(0, 0, 0, 0.7)',
      lift: light ? `0 1px 2px ${alpha(DARK, 0.08)}, 0 3px 10px ${alpha(DARK, 0.07)}` : '0 1px 2px rgba(0, 0, 0, 0.4), 0 3px 10px rgba(0, 0, 0, 0.25)',
      float: light ? `0 8px 24px ${alpha(DARK, 0.18)}` : '0 8px 24px rgba(0, 0, 0, 0.6)',
    },
  };
}

/** Tokens inside a surface filled with the primary: everything is the label colour on the fill. */
function paintedTokens({ colours: outer }) {
  const on = outer['on-primary'];
  const fill = outer.primary;
  const pick = (names, value) => Object.fromEntries(names.split(' ').map((n) => [n, value]));
  return {
    colours: {
      ...pick('ink quiet control-line primary-text focus paint accent accent-text success warning danger primary on-primary-hover', on),
      ...pick('on-primary on-accent on-status page sheet primary-tint success-tint warning-tint danger-tint', fill),
      ...pick('field sunken primary-hover primary-active', outer['primary-active']),
    },
    extra: { scheme: on === WHITE ? 'dark' : 'light', line: alpha(on, 0.35), 'cut-shade': 'rgba(0, 0, 0, 0.45)', 'cut-light': 'rgba(255, 255, 255, 0.35)', 'paint-deep': alpha(on, 0.6), recess: 'rgba(0, 0, 0, 0.45)' },
  };
}

const svg = (size, colour, body) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" fill="none" stroke="${colour}" stroke-width="2">${body}</svg>`)}")`;

function images({ colours: t }) {
  const on = hex(t['on-primary']);
  const quiet = hex(t.quiet);
  const check = '<path d="M3 8.5l3.5 3.5L13 4.5"/>';
  const bar = '<path d="M3.5 8h9"/>';
  const dot = (c) => `<rect x="5" y="5" width="6" height="6" rx="3" fill="${c}" stroke="none"/>`;
  const key = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 12" width="16" height="12" fill="none" stroke="${hex(t.paint)}" stroke-width="2"><path d="M0 11H16M2 11V1H14V8H6V5H10"/></svg>`;
  return {
    'img-key': `url("data:image/svg+xml,${encodeURIComponent(key)}")`,
    'img-check': svg(16, on, check),
    'img-indeterminate': svg(16, on, bar),
    'img-radio': svg(16, on, dot(on)),
    'img-check-off': svg(16, quiet, check),
    'img-indeterminate-off': svg(16, quiet, bar),
    'img-radio-off': svg(16, quiet, dot(quiet)),
    'img-select': svg(16, hex(t.ink), '<path d="M4 6l4 4 4-4" stroke-width="1.5"/>'),
    'img-select-off': svg(16, quiet, '<path d="M4 6l4 4 4-4" stroke-width="1.5"/>'),
  };
}

const cache = new Map();

function scopes(primary, accent) {
  const key = primary + accent;
  if (!cache.has(key)) {
    const P = fromHex(primary);
    const A = fromHex(accent);
    const light = modeTokens('light', P, A);
    const dark = modeTokens('dark', P, A);
    const slab = { colours: { ...dark.colours, sheet: dark.colours.slab }, extra: dark.extra };
    const all = { light, dark, slab, 'painted-light': paintedTokens(light), 'painted-dark': paintedTokens(dark) };
    cache.set(key, Object.fromEntries(Object.entries(all).map(([name, scope]) => [
      name,
      { ...Object.fromEntries(Object.entries(scope.colours).map(([k, v]) => [k, hex(v)])), ...scope.extra, ...images(scope) },
    ])));
  }
  return cache.get(key);
}

module.exports = {
  install(less, pluginManager, functions) {
    const { Anonymous, Color } = less.tree;
    const css = (node) => node.toCSS({});
    const asHex = (node) => '#' + node.rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

    functions.add('olympus', (token, scope, primary, accent) => {
      for (const [name, c] of [['@olympus-primary', primary], ['@olympus-accent', accent]]) {
        if (!(c instanceof Color)) throw new Error(`${name} must be a plain colour such as #0b5f66`);
      }
      const value = scopes(asHex(primary), asHex(accent))[css(scope)][css(token)];
      if (value === undefined) throw new Error(`Olympus has no token "${css(token)}" in scope "${css(scope)}"`);
      return new Anonymous(value);
    });

    const runtime = {
      darken: (c, n) => `color-mix(in srgb, ${c}, #000 ${n.value}%)`,
      lighten: (c, n) => `color-mix(in srgb, ${c}, #fff ${n.value}%)`,
      tint: (c, n) => `color-mix(in srgb, ${c}, #fff ${n.value}%)`,
      fade: (c, n) => `color-mix(in srgb, ${c} ${n.value}%, transparent)`,
      // These only nudge colours that are already see-through; the theme sets the ones that matter itself.
      fadein: (c) => c,
      fadeout: (c) => c,
    };
    for (const [name, build] of Object.entries(runtime)) {
      const original = less.functions.functionRegistry.get(name);
      functions.add(name, function (colour, ...rest) {
        return colour instanceof Color ? original.call(this, colour, ...rest) : new Anonymous(build(css(colour), ...rest));
      });
    }
  },
};
