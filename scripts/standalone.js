import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { readFile, writeFile } from 'node:fs/promises';

const web = new URL('../web/', import.meta.url);
const read = (name, encoding) => readFile(new URL(name, web), encoding);
const [template, styles, notebook, icon, bundle] = await Promise.all([
  read('index.html', 'utf8'),
  read('styles.css', 'utf8'),
  read('notebook.png', 'base64'),
  read('icon-192.png', 'base64'),
  build({
    entryPoints: [fileURLToPath(new URL('app.js', web))],
    bundle: true,
    write: false,
    format: 'iife',
    charset: 'utf8',
    target: 'es2022'
  })
]);
const script = bundle.outputFiles[0].text.replaceAll(
  './notebook.png',
  'data:image/png;base64,' + notebook
);
const html = template
  .replace('<html lang="en">', '<html lang="en" data-standalone>')
  .replace(/\s*<link rel="manifest"[^>]*>/, '')
  .replaceAll('./icon-192.png', 'data:image/png;base64,' + icon)
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>\n' + styles + '</style>')
  .replace(
    /<script type="module" src="\.\/app\.js"><\/script>/,
    () => '<script>\n' + script.replace(/<\/script/gi, '<\\/script') + '</script>'
  );
await writeFile(new URL('../tracker.html', import.meta.url), html);
