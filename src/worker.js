// Přijímá poptávky z formuláře na /api/poptavka, po částech posílá film, všechno ostatní jsou statické soubory z dist/.
import { zkontroluj, zprava } from './poptavka.js';
import { posliEmail } from './resend.js';
import { castSouboru } from './rozsah.js';

const NEJVIC_BAJTU = 20_000; // vyplněný formulář má nejvýš pár kilobajtů

// Skript na stránce čeká JSON. Bez JavaScriptu formulář odešle sám prohlížeč a ten dostane stránku.
function odpoved(req, status, telo) {
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  if (status === 405) headers.Allow = 'POST';
  if (req.method !== 'POST' || !req.headers.get('Accept')?.includes('text/html')) return Response.json(telo, { status, headers });
  return new Response(null, { status: 303, headers: { ...headers, Location: telo.ok ? '/odeslano' : '/neodeslano' } });
}

// Čte po kouscích a u moc dlouhého požadavku hned přestane. Vrátí null, když je moc dlouhý.
async function nactiTelo(req) {
  const kousky = [];
  let bajtu = 0;
  for await (const kousek of req.body ?? []) {
    bajtu += kousek.byteLength;
    if (bajtu > NEJVIC_BAJTU) return null;
    kousky.push(kousek);
  }
  return new Blob(kousky);
}

const jakoFormular = (telo, req) =>
  new Response(telo, { headers: { 'Content-Type': req.headers.get('Content-Type') ?? '' } }).formData().catch(() => null);

// Porucha počítadla nesmí zastavit skutečnou poptávku.
async function mocPoptavek(req, env) {
  const key = req.headers.get('CF-Connecting-IP') ?? 'neznama';
  const { success } = await env.LIMIT.limit({ key }).catch(() => ({ success: true }));
  return !success;
}

async function prijmi(req, env, ctx) {
  if (req.method !== 'POST') return [405, { chyba: 'Jen POST.' }];
  if (req.headers.get('Origin') !== new URL(req.url).origin) return [403, { chyba: 'Odešlete prosím formulář přímo z webu.' }];

  const telo = await nactiTelo(req);
  if (!telo) return [413, { chyba: 'Poptávka je moc dlouhá.' }];
  const form = await jakoFormular(telo, req);
  if (!form) return [400, { chyba: 'Formulář se nepodařilo přečíst.' }];
  const { data, chyba } = zkontroluj(form);
  if (chyba) return [400, { chyba }];
  if (await mocPoptavek(req, env)) return [429, { chyba: 'Odesláno moc poptávek za sebou. Zkuste to za minutu.' }];

  const odeslani = posliEmail(zprava(data, env.EMAIL_KOMU), env.RESEND_API_KEY);
  ctx.waitUntil(odeslani); // e-mail odejde, i když zákazník stránku mezitím zavře
  return (await odeslani) ? [200, { ok: true }] : [502, { chyba: 'Poptávku se nepodařilo odeslat.' }];
}

export default {
  async fetch(req, env, ctx) {
    if (new URL(req.url).pathname !== '/api/poptavka') return castSouboru(req, await env.ASSETS.fetch(req));
    return odpoved(req, ...(await prijmi(req, env, ctx)));
  },
};
