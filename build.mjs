// Doplní údaje z udaje.json do web/ a výsledek uloží do dist/.
// --ostra skončí chybou, když na webu něco chybí (používá ji nasazení).
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { chybejici, dopln } from './src/dopln.js';
import { fixHtml } from './src/typografie.mjs';

const udaje = JSON.parse(readFileSync('udaje.json', 'utf8'));
const chybi = chybejici(udaje);

rmSync('dist', { recursive: true, force: true });
cpSync('web', 'dist', { recursive: true });
for (const f of readdirSync('web').filter((f) => /\.(html|xml|txt)$/.test(f))) {
  const text = dopln(readFileSync(`web/${f}`, 'utf8'), udaje);
  writeFileSync(`dist/${f}`, f.endsWith('.html') ? fixHtml(text) : text);
  if (text.includes('[fotka]')) chybi.push('fotka');
}
mkdirSync('dist/pisma');
for (const sada of ['latin', 'latin-ext']) {
  const f = `sofia-sans-${sada}-wght-normal.woff2`;
  cpSync(`node_modules/@fontsource-variable/sofia-sans/files/${f}`, `dist/pisma/${f}`);
}

if (chybi.length) console.log(`Na webu zatím chybí: ${chybi.join(', ')}`);
if (chybi.length && process.argv.includes('--ostra')) process.exit(1);
