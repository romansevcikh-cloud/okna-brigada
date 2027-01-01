# Web pro mytí oken v Černošicích

Jedna stránka s kalkulačkou ceny a poptávkovým formulářem. Běží jako Cloudflare Worker, stejně jako Primajoga.

## Co doplnit před spuštěním

1. Údaje a ceny v `udaje.json`. Dokud některý chybí, na webu svítí růžově, vyhledávače web neindexují a `npm run deploy` ho odmítne nasadit.
2. Fotku: ulož ji jako `web/ja.jpg` a v `web/index.html` nahraď `<mark class="chybi">[fotka]</mark>` řádkem `<img src="ja.jpg" alt="Tvoje jméno s teleskopickou stěrkou" width="288" height="288" loading="lazy">`. Alt uprav podle toho, co na fotce je.
3. Poptávky chodí e-mailem přes Resend: `npx wrangler secret put RESEND_API_KEY` a `npx wrangler secret put EMAIL_KOMU`. Bez vlastní domény v Resendu musí být `EMAIL_KOMU` e-mail, na který je účet Resend založený.
4. Po prvním nasazení si z webu pošli zkušební poptávku a ověř, že ti přišla.

## Příkazy

| Příkaz | Co udělá |
| --- | --- |
| `npm install` | stáhne nástroje (jednou) |
| `npm run dev` | spustí web na počítači |
| `npm test` | zkontroluje doplňování údajů a formulář |
| `npm run nahled` | uloží do složky `nahled` stránky, které jdou otevřít bez serveru |
| `npm run deploy` | nasadí web na Cloudflare |

## Kde co je

- `web/` stránky, styl a skripty: `kalkulacka.js`, `poptavka.js`, `okno.js` (umývací okno v úvodu)
- `src/worker.js` příjem poptávky z formuláře
- `build.mjs` doplní údaje do stránek a uloží je do `dist/`
