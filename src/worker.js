// Přijímá poptávky z formuláře na /api/poptavka, všechno ostatní jsou statické soubory z dist/.
import { posli, zkontroluj } from './poptavka.js';

const NEJVIC_BAJTU = 20_000; // vyplněný formulář má nejvýš pár kilobajtů

// Skript na stránce čeká JSON. Bez JavaScriptu formulář odešle sám prohlížeč a ten dostane stránku.
function odpoved(req, status, telo) {
  const hlavicky = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  if (!req.headers.get('Accept')?.includes('text/html')) return Response.json(telo, { status, headers: hlavicky });
  if (telo.ok) return new Response(null, { status: 303, headers: { ...hlavicky, Location: '/odeslano' } });
  return new Response(`${telo.chyba} Vraťte se prosím zpátky a zkuste to znovu.`, {
    status,
    headers: { ...hlavicky, 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

async function prijmi(req, env) {
  if (req.method !== 'POST') return [405, { chyba: 'Jen POST.' }];
  if (req.headers.get('Origin') !== new URL(req.url).origin) return [403, { chyba: 'Odešlete prosím formulář přímo z webu.' }];

  const { success } = await env.LIMIT.limit({ key: req.headers.get('CF-Connecting-IP') ?? 'neznama' });
  if (!success) return [429, { chyba: 'Odesláno moc poptávek za sebou. Zkuste to za minutu.' }];
  if (!(Number(req.headers.get('Content-Length')) <= NEJVIC_BAJTU)) return [413, { chyba: 'Poptávka je moc dlouhá.' }];

  const form = await req.formData().catch(() => null);
  if (!form) return [400, { chyba: 'Formulář se nepodařilo přečíst.' }];
  // Skryté pole vyplní jen robot; dostane „ok“, aby to nezkoušel znovu.
  // Past a limit na IP adresu na malý web stačí. Kdyby chodil spam, přidat Cloudflare Turnstile jako na Primajoze.
  if (form.get('web')) return [200, { ok: true }];

  const { data, chyba } = zkontroluj(form);
  if (chyba) return [400, { chyba }];
  if (!(await posli(data, env))) return [502, { chyba: 'Poptávku se nepodařilo odeslat.' }];
  return [200, { ok: true }];
}

export default {
  async fetch(req, env) {
    if (new URL(req.url).pathname !== '/api/poptavka') return env.ASSETS.fetch(req);
    return odpoved(req, ...(await prijmi(req, env)));
  },
};
