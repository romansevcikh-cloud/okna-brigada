// Složí stránky z dist/ do samostatných souborů v nahled/, které jdou otevřít nebo poslat bez serveru.
// Obrázky, písma, styl i skripty jsou uvnitř. Formulář v nich nic neodesílá.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname } from 'node:path';

const TYPY = { '.webp': 'image/webp', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const cti = (f) => readFileSync(`dist/${f}`, 'utf8');
const data = (f) => `data:${TYPY[extname(f)]};base64,${readFileSync(`dist/${f}`).toString('base64')}`;
const vloz = (text) => text.replace(/(?:obrazky|pisma)\/[\w-]+\.\w+/g, data);

// Každý obrázek je v náhledu jednou jako CSS proměnná, ať se stejný soubor neopakuje.
function styl(html) {
  const soubory = new Set();
  const css = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)]
    .map(([, f]) => cti(f))
    .join('\n')
    .replace(/url\(['"]?(obrazky\/[\w-]+\.webp)['"]?\)/g, (_, f) => {
      soubory.add(f);
      return `var(--${f.replace(/\W/g, '-')})`;
    });
  const promenne = [...soubory].map((f) => `--${f.replace(/\W/g, '-')}: url(${data(f)});`).join('\n');
  return `:root {\n${promenne}\n}\n${vloz(css)}`;
}

// Skripty s importy se spojí do jednoho modulu. Každý importovaný soubor jen jednou, i když ho chce víc skriptů.
function skript(f, hotove = new Set()) {
  if (hotove.has(f)) return '';
  hotove.add(f);
  return vloz(
    cti(f).replace(/^import .*'\.\/([\w-]+\.js)';$/gm, (_, g) => skript(g, hotove).replace(/^export /gm, '')),
  );
}

mkdirSync('nahled', { recursive: true });
for (const stranka of ['index.html', 'ochrana-udaju.html']) {
  const zdroj = cti(stranka);
  const html = vloz(
    zdroj
      .replace(/<link rel="(preload|icon)"[^>]*>\n/g, '')
      .replace('</head>', '<script>window.fetch = async () => Response.json({ ok: true });</script>\n</head>'),
  )
    .replace(/<link rel="stylesheet" href="styl.css">/, () => `<style>${styl(zdroj)}</style>`)
    .replace(/<link rel="stylesheet"[^>]*>\n/g, '')
    .replace(/<script type="module" src="([^"]+)"><\/script>/g, (_, f) => `<script type="module">${skript(f)}</script>`)
    .replaceAll('href="/ochrana-udaju"', 'href="ochrana-udaju.html"')
    .replaceAll('href="/', 'href="index.html');
  writeFileSync(`nahled/${stranka}`, html);
}
