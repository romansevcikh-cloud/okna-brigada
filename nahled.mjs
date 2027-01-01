// Složí dist/ do jednoho souboru dist-nahled.html, který jde poslat na ukázku. Formulář v něm nic neodesílá.
import { readFileSync, writeFileSync } from 'node:fs';

const cti = (f) => readFileSync(`dist/${f}`, 'utf8');
const css = cti('styl.css').replace(
  /url\((pisma\/[^)]+)\)/g,
  (_, f) => `url(data:font/woff2;base64,${readFileSync(`dist/${f}`).toString('base64')})`,
);
const html = cti('index.html')
  .replace(/<link rel="(preload|icon)"[^>]*>\n/g, '')
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
  .replace('</head>', '<script>window.fetch = async () => Response.json({ ok: true });</script>\n</head>')
  .replace(/<script type="module" src="([^"]+)"><\/script>/g, (_, f) => `<script type="module">${cti(f)}</script>`);
writeFileSync('dist-nahled.html', html);
