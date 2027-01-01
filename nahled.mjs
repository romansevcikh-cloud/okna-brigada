// Složí stránky z dist/ do samostatných souborů v nahled/, které jdou otevřít nebo poslat bez serveru.
// Formulář v nich nic neodesílá.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const cti = (f) => readFileSync(`dist/${f}`, 'utf8');
const css = cti('styl.css').replace(
  /url\((pisma\/[^)]+)\)/g,
  (_, f) => `url(data:font/woff2;base64,${readFileSync(`dist/${f}`).toString('base64')})`,
);

mkdirSync('nahled', { recursive: true });
for (const stranka of ['index.html', 'ochrana-udaju.html']) {
  const html = cti(stranka)
    .replace(/<link rel="(preload|icon)"[^>]*>\n/g, '')
    .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
    .replace('</head>', '<script>window.fetch = async () => Response.json({ ok: true });</script>\n</head>')
    .replace(/<script type="module" src="([^"]+)"><\/script>/g, (_, f) => `<script type="module">${cti(f)}</script>`)
    .replaceAll('href="ochrana-udaju"', 'href="ochrana-udaju.html"')
    .replaceAll('href="/', 'href="index.html');
  writeFileSync(`nahled/${stranka}`, html);
}
