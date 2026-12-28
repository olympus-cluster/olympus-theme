import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { compile, compilePalette, paletteNames, root } from '../scripts/compile.js';
import { readTokens } from './tokens.js';

const luma = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luma(a), luma(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

function checkContrast(css, name) {
  const failures = [];
  for (const [scope, t] of Object.entries(readTokens(css))) {
    const need = (fg, bgs, ratio) => {
      for (const bg of bgs) {
        const got = contrast(t[fg], t[bg]);
        if (got < ratio) failures.push(`${name} ${scope}: ${fg} on ${bg} is ${got.toFixed(2)}, needs ${ratio}`);
      }
    };
    const surfaces = ['page', 'sheet', 'field', 'sunken', 'primary-tint'];
    const tints = ['success-tint', 'warning-tint', 'danger-tint'];
    need('ink', [...surfaces, ...tints], 4.5);
    for (const text of ['quiet', 'primary-text', 'accent-text', 'success', 'warning', 'danger']) need(text, surfaces, 4.5);
    for (const status of ['success', 'warning', 'danger']) { need(status, [`${status}-tint`], 4.5); need('on-status', [status], 4.5); }
    for (const shape of ['control-line', 'paint', 'accent', 'focus']) need(shape, surfaces, 3);
    need('on-primary', ['primary'], 4.5);
    need('on-primary-hover', ['primary-hover', 'primary-active'], 4.5);
    need('on-accent', ['accent'], 4.5);
  }
  assert.deepEqual(failures, []);
}

for (const name of await paletteNames()) {
  test(`${name}: readable in every mode and scope`, async () => checkContrast(await compilePalette(name), name));
}

const awkward = { 'pale yellow': '#fff3b0', 'near black': '#0a0a0c', white: '#ffffff', 'mid grey': '#777777', 'pure yellow': '#ffff00', 'pure blue': '#0000ff' };
for (const [name, colour] of Object.entries(awkward)) {
  test(`awkward input, ${name}: still readable`, async () => {
    const css = await compile(`@import "../less/olympus.less"; @olympus-primary: ${colour}; @olympus-accent: ${colour};`);
    checkContrast(css, name);
  });
}

// The spec's tables were rounded by a different tool, so allow one step per channel.
const near = (a, b) => [1, 3, 5].every((i) => Math.abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)) <= 1);

test('computed colours match the tables in DESIGN.md', async () => {
  const design = await readFile(path.join(root, 'DESIGN.md'), 'utf8');
  const wrong = [];
  for (const mode of ['light', 'dark']) {
    const title = `**${mode[0].toUpperCase()}${mode.slice(1)}**`;
    const table = design.slice(design.indexOf(`${title}\n`)).split('\n\n')[1].split('\n');
    const names = table[0].split('|').slice(2, -1).map((c) => c.trim());
    const tokens = await Promise.all(names.map(async (n) => readTokens(await compilePalette(n))[mode === 'dark' ? 'dark' : 'light']));
    for (const row of table.slice(2)) {
      const [token, ...values] = row.split('|').slice(1, -1).map((c) => c.trim().replaceAll('`', ''));
      // Slab is not repeated in every scope, so it is read like any other token here.
      values.forEach((v, i) => near(tokens[i][token], v) || wrong.push(`${mode} ${names[i]} ${token}: ${tokens[i][token]}, DESIGN.md says ${v}`));
    }
  }
  assert.deepEqual(wrong, []);
});

test('a CSS variable as an app colour gives a clear error', async () => {
  await assert.rejects(compile('@import "../less/olympus.less"; @olympus-primary: var(--x);'), /@olympus-primary must be a plain colour/);
});
