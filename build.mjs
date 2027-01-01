// Doplní údaje z udaje.json do web/ a výsledek uloží do dist/.
// --ostra   skončí chybou, když některý údaj chybí (používá ji nasazení)
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { POPISKY, dopln } from './src/dopln.js';
import { fixHtml } from './src/typografie.mjs';

const udaje = JSON.parse(readFileSync('udaje.json', 'utf8'));
const chybi = Object.keys(POPISKY).filter((k) => !udaje[k]);
if (process.argv.includes('--ostra') && chybi.length) {
  console.error(`Web nejde spustit, v udaje.json chybí: ${chybi.map((k) => POPISKY[k]).join(', ')}`);
  process.exit(1);
}

rmSync('dist', { recursive: true, force: true });
cpSync('web', 'dist', { recursive: true });
for (const f of readdirSync('web').filter((f) => /\.(html|xml|txt)$/.test(f))) {
  const text = dopln(readFileSync(`web/${f}`, 'utf8'), udaje);
  writeFileSync(`dist/${f}`, f.endsWith('.html') ? fixHtml(text) : text);
}
mkdirSync('dist/pisma');
for (const rodina of ['sofia-sans', 'sofia-sans-condensed'])
  for (const sada of ['latin', 'latin-ext']) {
    const f = `${rodina}-${sada}-wght-normal.woff2`;
    cpSync(`node_modules/@fontsource-variable/${rodina}/files/${f}`, `dist/pisma/${f}`);
  }
if (chybi.length) console.log(`Zatím chybí: ${chybi.map((k) => POPISKY[k]).join(', ')}`);
