import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { appIcon, paletteNames, root } from '../scripts/compile.js';

// Position, size and visibility helpers have no look of their own. inverse is .uk-light/.uk-dark (test/palette.test.js).
const helpers = ['variables', 'mixin', 'base', 'animation', 'height', 'column', 'background', 'align', 'svg', 'utility', 'transition', 'inverse', 'print', 'sticky', 'dropbar', 'form-range', 'form', 'link',
  'width', // used as uk-child-width-*
  'notification', // opened by the Notify buttons in demo.js
];

test('every UIkit component is on the demo page', () => {
  const imports = readFileSync(`${root}/node_modules/uikit/src/less/components/_import.less`, 'utf8');
  const demo = readFileSync(`${root}/demo/index.html`, 'utf8');
  const names = [...imports.matchAll(/^@import "(.+)\.less"/gm)].map((m) => m[1]);
  assert.ok(names.length > 60);
  const missing = names.filter((n) => !helpers.includes(n) && !new RegExp(n === 'visibility' ? 'uk-visible@' : `uk-${n}\\b`).test(demo));
  assert.deepEqual(missing, []);
});

test('every palette has a logo, and its icon is readable', async () => {
  for (const name of await paletteNames()) {
    const icon = await appIcon(name);
    assert.match(icon, /<rect [^>]*fill="#[0-9a-f]{6}"/);
    assert.match(icon, /<g color="#fff"/);
    assert.equal((icon.match(/<g /g) ?? []).length, 1, name);
  }
});
