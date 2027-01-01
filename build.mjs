// Doplní údaje z udaje.json do web/ a výsledek uloží do dist/.
// --ostra skončí chybou, když na webu něco chybí (používá ji nasazení).
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { fixHtml } from './src/typografie.mjs';
import { chybejici, dopln } from './src/udaje.js';

const udaje = JSON.parse(readFileSync('udaje.json', 'utf8'));
const chybi = chybejici(udaje);
// Kontakty a řešení sporů musí být v patičce všech stránek stejné.
const paticka = readFileSync('src/paticka.html', 'utf8').trim().replaceAll('\n', '\n  ');

rmSync('dist', { recursive: true, force: true });
cpSync('web', 'dist', { recursive: true });
for (const f of readdirSync('web').filter((f) => /\.(html|xml|txt)$/.test(f))) {
  const text = dopln(readFileSync(`web/${f}`, 'utf8').replace('{{paticka}}', paticka), udaje);
  writeFileSync(`dist/${f}`, f.endsWith('.html') ? fixHtml(text) : text);
  if (text.includes('[fotka]')) chybi.push('fotka');
}
mkdirSync('dist/pisma');
for (const sada of ['latin', 'latin-ext']) {
  const f = `sofia-sans-${sada}-wght-normal.woff2`;
  cpSync(`node_modules/@fontsource-variable/sofia-sans/files/${f}`, `dist/pisma/${f}`);
}

// Každý obrázek, skript a styl, na který web odkazuje, musí v dist/ opravdu být a nesmí být prázdný.
const ODKAZ = /["'(](?:\.?\/)?((?:obrazky\/|pisma\/)?[\w-]+\.(?:webp|avif|mp4|jpe?g|png|svg|woff2|css|js))["')]/gi;
const odkazy = readdirSync('dist')
  .filter((f) => /\.(html|css|js)$/.test(f))
  .flatMap((f) => [...readFileSync(`dist/${f}`, 'utf8').matchAll(ODKAZ)].map(([, soubor]) => soubor));
for (const soubor of new Set(odkazy))
  if (!statSync(`dist/${soubor}`, { throwIfNoEntry: false })?.size) chybi.push(`soubor ${soubor}`);

if (chybi.length) console.error(`Na webu chybí nebo je špatně napsané: ${chybi.join(', ')}`);
if (chybi.length && process.argv.includes('--ostra')) process.exit(1);
