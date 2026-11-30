import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const game = resolve(root, 'game');
const dist = resolve(game, 'c2/dist');
execFileSync(process.execPath, [resolve(game, 'node_modules/vite/bin/vite.js'), 'build', '--base', './'], {
  cwd: resolve(game, 'c2'),
  stdio: 'inherit',
});

let html = readFileSync(resolve(dist, 'index.html'), 'utf8');
let embedded = 0;
html = html.replace(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/g, (_, path) => {
  const scriptPath = resolve(dist, path);
  let js = readFileSync(scriptPath, 'utf8');
  js = js.replace(/new URL\("([^"\n]+\.webp)",import\.meta\.url\)\.href/g, (_, asset) => {
    const data = readFileSync(resolve(dirname(scriptPath), asset)).toString('base64');
    embedded += 1;
    return JSON.stringify(`data:image/webp;base64,${data}`);
  });
  if (js.includes('import.meta.url')) throw new Error('Unresolved module-relative asset in standalone preview.');
  return `<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>`;
});
html = html.replace(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, path) => {
  const css = readFileSync(resolve(dist, path), 'utf8');
  if (/@import|url\(/.test(css)) throw new Error('External CSS dependency in standalone preview.');
  return `<style>${css}</style>`;
});
if (embedded !== 6 || /(?:src|href)="\.\/assets\//.test(html)) {
  throw new Error(`Incomplete standalone build: ${embedded} character sheets embedded.`);
}
const output = resolve(root, 'docs/preview/GAELLVERSE-C2.html');
mkdirSync(dirname(output), { recursive: true });
html = html.replace(/[ \t]+$/gm, '').trimEnd() + '\n';
writeFileSync(output, html);
console.log(`Standalone preview: ${output} (${Buffer.byteLength(html)} bytes, ${embedded} character sheets)`);
