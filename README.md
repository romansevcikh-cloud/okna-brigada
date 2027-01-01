# Web pro mytí oken v Černošicích

Jedna stránka s kalkulačkou ceny a poptávkovým formulářem. Běží jako Cloudflare Worker, stejně jako Primajoga. Poptávky chodí e-mailem.

## Jak web spustit

Potřebuješ [Node.js](https://nodejs.org) 22.19 nebo novější. Všechny příkazy se píšou do terminálu otevřeného v téhle složce (ve Windows: pravým tlačítkem na složku, „Otevřít v Terminálu“).

1. **Příprava.** `npm install` stáhne nástroje. Stačí jednou.
2. **Údaje a ceny.** Doplň je v `udaje.json`. Co chybí, svítí na webu růžově, vyhledávače ho zatím neindexují a nasazení skončí chybou se seznamem, co doplnit. Doménu piš bez `https://`. Znaky `" < > & \` v údajích nepoužívej.
   - **Sliby.** Než nastavíš `"slibyPotvrzene": true`, přečti si na webu, co zákazníkům slibuješ: víkend bez příplatku, mytí hned po měření, asi tři hodiny na 11 oken, opravu šmouh zdarma, fotky po umytí, náhradu škody, mytí střešních oken a vlastní tlakový čistič na terasy. Co nechceš slíbit, v `web/index.html` přepiš.
3. **Fotka.** Ulož ji jako `web/ja.jpg` a v `web/index.html` nahraď `<mark class="chybi">[fotka]</mark>` řádkem `<img src="ja.jpg" alt="Tvoje jméno s teleskopickou stěrkou" width="288" height="288" loading="lazy">`. Popis v `alt` uprav podle toho, co na fotce je.
4. **E-maily.** Založ si účet na [resend.com](https://resend.com) s e-mailem, na který mají poptávky chodit. V části API Keys vytvoř klíč s právem Sending access. Klíč nikam neukládej ani neposílej, vložíš ho v dalším kroku.
5. **Cloudflare.** Založ si účet na [cloudflare.com](https://dash.cloudflare.com/sign-up) a přihlas se příkazem `npx wrangler login`. Pak zadej dvě tajné hodnoty, každou zvlášť:
   - `npx wrangler secret put RESEND_API_KEY` (klíč z kroku 4). Když se zeptá, jestli má Worker založit, odpověz `y`.
   - `npx wrangler secret put EMAIL_KOMU` (e-mail, na který je založený účet Resend)
6. **Doména.** Přidej ji v Cloudflare (Add a domain). Do `wrangler.jsonc` za řádek s `"main"` připiš `"routes": [{ "pattern": "tvojedomena.cz", "custom_domain": true }],` a stejnou doménu dej do `udaje.json`.
7. **Nasazení.** `npm run deploy` spustí testy, zkontroluje údaje a web zveřejní.
8. **Zkouška.** Pošli si z webu poptávku. Když e-mail nepřišel, podívej se do spamu a odesílatele `onboarding@resend.dev` si přidej do kontaktů.

Když web ukazuje, že se poptávka neodeslala: v Cloudflare otevři Workers, `okna-brigada`, Logs a hledej `poptavka_neodeslana`. Vedle je důvod, například `401` znamená špatný klíč.

## Zkoušení na počítači

`npm run dev` spustí web na adrese, kterou vypíše. Aby odcházely i e-maily, vytvoř soubor `.dev.vars` (do gitu se neukládá):

```
RESEND_API_KEY=tvuj_klic
EMAIL_KOMU=tvuj@email.cz
```

| Příkaz | Co udělá |
| --- | --- |
| `npm test` | zkontroluje stránky, formulář i odesílání |
| `npm run nahled` | uloží do složky `nahled` stránky, které jdou otevřít bez serveru |

## Kde co je

- `udaje.json` jméno, kontakt a ceny
- `web/` stránky, obrázky, styly (`styl.css` společné věci, `uvod.css` první obrazovka, zbytek úvodní stránky má soubor pro každou část: `kalkulacka.css`, `dum.css`, `cenik.css`, `film.css`, `postup.css`, `terasy.css`, `kontakt.css`, `otazky.css` a společné `stirani.css`) a skripty: `okno.js` (umývací okno v úvodu), `kalkulacka.js` a `dum.js` (cena a dům vedle ní), `poptavka.js` (formulář), `pohyb.js` (film a stírání), `terasa.js` (posuvník)
- `web/_headers` bezpečnostní hlavičky a ukládání do mezipaměti
- `src/worker.js` příjem poptávky, `src/poptavka.js` kontrola polí a text e-mailu, `src/resend.js` odeslání, `src/rozsah.js` posílá film po částech, jinak ho Safari nepřehraje
- `web/poptavka.js` formulář, `web/odeslani.js` jeho odeslání, `web/telefon.js` kontrola telefonu (používá ji i server)
- `web/zobrazeni.js` spustí animaci, až když je vidět
- `src/paticka.html` kontakty a řešení sporů v patičce všech stránek, vkládá je `src/stranka.js`
- `src/udaje.js` doplnění údajů do stránek, `src/typografie.mjs` pevné mezery
- `build.mjs` sestaví web do `dist/`, `nahled.mjs` z něj udělá náhled
- `wrangler.jsonc` nastavení Cloudflare
- `test/` testy
- `3d/` skripty, které vykreslily obrázky a film. Všechno spustí `3d/vse.sh`, trvá to asi tři hodiny. Jen `web/og.jpg` (obrázek pro sdílení) je snímek první obrazovky 1200 × 630 upravený ručně, po změně úvodu ho vyfoť znovu.
- `docs/kritika.md` výtky kritiků a co se s nimi stalo, `docs/znaky-ai.md` čemu se vzhled vyhýbá

## Známé omezení

Z jedné adresy projde nejvýš 10 poptávek za minutu a Resend zdarma pošle 100 e-mailů denně. Kdo by chtěl škodit, může denní počet vyčerpat a skutečný zákazník pak uvidí výzvu, ať zavolá. V logu je to vidět jako `429 daily_quota_exceeded`. Kdyby se to stalo, přidej do formuláře Cloudflare Turnstile jako na Primajoze.
