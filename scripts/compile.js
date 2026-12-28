import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import less from 'less';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const paletteNames = async () =>
  (await readdir(path.join(root, 'palettes'))).filter((f) => f.endsWith('.less')).map((f) => f.slice(0, -5));

/** Compiles LESS written as if it were a file in palettes/. */
export async function compile(source, name = 'inline') {
  const { css } = await less.render(source, {
    filename: path.join(root, 'palettes', `${name}.less`),
    rewriteUrls: 'all',
    quietDeprecations: true, // @plugin is deprecated for LESS 5; the theme supports LESS 4
  });
  return css;
}

/** The app icon: the god's symbol from logos/ in white, on a tile in the app's own primary colour. */
export async function appIcon(name) {
  const [logo, palette] = await Promise.all(
    [`logos/${name}.svg`, `palettes/${name}.less`].map((f) => readFile(path.join(root, f), 'utf8')),
  );
  const primary = palette.match(/@olympus-primary:\s*(#[0-9a-f]{6})/i)[1];
  return logo.replace('<g id="logo" fill="currentColor">', `<rect width="64" height="64" rx="14" fill="${primary}"/>\n  <g color="#fff" fill="currentColor" transform="translate(10.5 10.5) scale(.672)">`);
}

export const compilePalette = async (name) =>
  compile(await readFile(path.join(root, 'palettes', `${name}.less`), 'utf8'), name);
