import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compilePalette } from '../scripts/compile.js';

const css = (await compilePalette('hera')).replace(/\/\*[^]*?\*\//g, '');
/** Everything set by the rules with exactly this selector. */
const rule = (selector) => css.split('}').filter((r) => r.split('{')[0].trim() === selector).map((r) => r.split('{')[1]).join('');

test('a navbar toggle can be a button without the browser\'s own look', () => {
  assert.match(rule('.uk-navbar-toggle'), /background: none/);
  assert.match(rule('.uk-navbar-toggle'), /border: 0/);
});

test('words that need attention, such as "Overdue", have a class', () => {
  assert.match(rule('.ol-attention'), /color: var\(--ol-accent-text\)/);
  assert.match(rule('.ol-attention'), /font-weight: 600/);
});
