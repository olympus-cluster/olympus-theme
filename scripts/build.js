// Compiles every palette to dist/<name>.css, for the demo page and for apps without a LESS build,
// and draws dist/<name>-icon.svg, the app's favicon.
import { cp, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { appIcon, compilePalette, paletteNames, root } from './compile.js';

const dist = path.join(root, 'dist');
await mkdir(dist, { recursive: true });
await cp(path.join(root, 'fonts'), path.join(dist, 'fonts'), { recursive: true });
await Promise.all(
  (await paletteNames()).map(async (name) => {
    const css = (await compilePalette(name)).replace(/url\((["']?)[^"')]*?\/fonts\//g, 'url($1fonts/');
    await writeFile(path.join(dist, `${name}.css`), css);
    await writeFile(path.join(dist, `${name}-icon.svg`), await appIcon(name));
    console.log(`${name}.css  ${Math.round(css.length / 1024)} kB`);
  }),
);
