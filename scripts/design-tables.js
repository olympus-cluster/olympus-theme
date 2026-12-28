// Rewrites the colour tables in DESIGN.md from the compiled palettes. Run it after changing a colour recipe.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { compilePalette, root } from './compile.js';
import { readTokens } from '../test/tokens.js';

const file = path.join(root, 'DESIGN.md');
let text = await readFile(file, 'utf8');
for (const mode of ['light', 'dark']) {
  const title = `**${mode[0].toUpperCase()}${mode.slice(1)}**\n\n`;
  const start = text.indexOf(title) + title.length;
  const end = text.indexOf('\n\n', start);
  const [head, rule, ...rows] = text.slice(start, end).split('\n');
  const names = head.split('|').slice(2, -1).map((c) => c.trim());
  const tokens = await Promise.all(names.map(async (n) => readTokens(await compilePalette(n))[mode]));
  const filled = rows.map((row) => {
    const token = row.match(/`([^`]+)`/)[1];
    return `| \`${token}\` | ${tokens.map((t) => `\`${t[token]}\``).join(' | ')} |`;
  });
  text = text.slice(0, start) + [head, rule, ...filled].join('\n') + text.slice(end);
}
await writeFile(file, text);
