// Příjem poptávky: kontrola, limity, odeslání přes Resend a odpověď prohlížeči.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker from '../src/worker.js';

const ZAKLAD = { jmeno: 'Jana', telefon: '+420 777 123 456', ulice: 'Vrážská 1' };
const poptavka = (pole = {}, hlavicky = {}) => {
  const body = new FormData();
  for (const [k, v] of Object.entries({ ...ZAKLAD, ...pole })) body.set(k, v);
  return new Request('https://web.cz/api/poptavka', { method: 'POST', body, headers: { Origin: 'https://web.cz', ...hlavicky } });
};
const env = (limit = async () => ({ success: true })) => ({
  LIMIT: { limit },
  EMAIL_KOMU: 'ja@web.cz',
  RESEND_API_KEY: 'tajny',
  ASSETS: { fetch: async () => new Response('soubor') },
});

// Falešný Resend: odpovídá postupně podle seznamu, poslední odpověď se opakuje. Error znamená výpadek sítě.
// Čekání mezi pokusy se jen zapíše do volani.cekani.
function resend(t, ...odpovedi) {
  const volani = Object.assign([], { cekani: [] });
  t.mock.method(globalThis, 'setTimeout', (akce, ms) => { volani.cekani.push(ms); queueMicrotask(akce); });
  t.mock.method(globalThis, 'fetch', async (url, pozadavek) => {
    volani.push({ url, ...pozadavek });
    const o = odpovedi[Math.min(volani.length, odpovedi.length) - 1];
    if (o instanceof Error) throw o;
    return Response.json({ name: o === 409 ? 'concurrent_idempotent_requests' : 'duvod' }, { status: o });
  });
  return volani;
}
async function posli(req, prostredi = env()) {
  const cekat = [];
  const res = await worker.fetch(req, prostredi, { waitUntil: (p) => cekat.push(p) });
  return { status: res.status, headers: res.headers, telo: await res.json().catch(() => null), cekat };
}

test('správná poptávka odejde jedním e-mailem', async (t) => {
  const volani = resend(t, 200);
  const limit = t.mock.method(AbortSignal, 'timeout');
  const { status, telo, cekat, headers } = await posli(poptavka({ poznamka: 'a\r\nb' }));
  assert.equal(status, 200);
  assert.deepEqual(telo, { ok: true });
  assert.equal(headers.get('Cache-Control'), 'no-store');
  assert.equal(cekat.length, 1, 'e-mail dojede, i když zákazník stránku zavře');
  assert.equal(volani.length, 1);
  assert.equal(volani[0].url, 'https://api.resend.com/emails');
  assert.equal(volani[0].method, 'POST');
  assert.equal(volani[0].headers.Authorization, 'Bearer tajny');
  assert.equal(volani[0].headers['Content-Type'], 'application/json');
  assert.ok(volani[0].signal instanceof AbortSignal);
  assert.deepEqual(limit.mock.calls[0].arguments, [6000]);
  const email = JSON.parse(volani[0].body);
  assert.deepEqual(email.to, ['ja@web.cz']);
  assert.match(email.text, /Telefon: \+420 777 123 456\n/);
  assert.match(email.text, /Poznámka: a\nb$/);
});

test('neúplný telefon poptávku zastaví', async (t) => {
  const volani = resend(t, 200);
  const { status, telo } = await posli(poptavka({ telefon: '777 123 45' }));
  assert.equal(status, 400);
  assert.match(telo.chyba, /9 číslic/);
  assert.equal(volani.length, 0);
});

test('v e-mailu je celá poptávka', async (t) => {
  const volani = resend(t, 200);
  const pole = { jmeno: 'Maximiliána Novotná-Černohorská', telefon: 'tel. (+420) 777 123 456', ulice: 'Karlštejnská 1234, Všenory', sluzba: 'Okna i terasa', odhad: 'Okna z obou stran: 2× malé okno, 8× běžné okno, 1× balkonové dveře, 2× velké prosklení, asi 3 050 Kč, terasa zvlášť', poznamka: 'V patře jsou žaluzie.' };
  await posli(poptavka(pole));
  const { text } = JSON.parse(volani[0].body);
  for (const hodnota of Object.values(pole)) assert.ok(text.includes(hodnota), hodnota);
});

test('jiná poptávka má jiný klíč, jinak by ji Resend odmítl', async (t) => {
  const volani = resend(t, 200);
  await posli(poptavka());
  await posli(poptavka({ jmeno: 'Petr' }));
  assert.notEqual(volani[0].headers['Idempotency-Key'], volani[1].headers['Idempotency-Key']);
});

test('chybějící jméno nebo ulice se vrátí s vysvětlením, dlouhý text se zkrátí', async (t) => {
  const volani = resend(t, 200);
  assert.match((await posli(poptavka({ jmeno: ' ' }))).telo.chyba, /jméno/);
  assert.match((await posli(poptavka({ ulice: '' }))).telo.chyba, /ulici/);
  assert.equal(volani.length, 0);
  await posli(poptavka({ poznamka: `${'x'.repeat(999)}KONEC` }));
  assert.match(JSON.parse(volani[0].body).text, /xK$/);
});

test('vyplněná past poptávku jen označí, nezahodí', async (t) => {
  const volani = resend(t, 200);
  assert.equal((await posli(poptavka({ past: 'https://spam.cz' }))).status, 200);
  assert.match(JSON.parse(volani[0].body).subject, /^\[možná robot\] Okna: Jana/);
});

test('cizí web, jiná metoda, obří požadavek a moc pokusů se odmítnou', async (t) => {
  const volani = resend(t, 200);
  assert.equal((await posli(poptavka({}, { Origin: 'https://jiny.cz' }))).status, 403);
  const get = await posli(new Request('https://web.cz/api/poptavka'));
  assert.equal(get.status, 405);
  assert.equal(get.headers.get('Allow'), 'POST');
  const zProhlizece = await posli(new Request('https://web.cz/api/poptavka', { headers: { Accept: 'text/html' } }));
  assert.equal(zProhlizece.status, 405, 'otevřená adresa netvrdí, že poptávka neodešla');
  assert.equal((await posli(poptavka({ poznamka: 'x'.repeat(50_000) }))).status, 413);
  const rozbity = new Request('https://web.cz/api/poptavka', { method: 'POST', body: 'x', headers: { Origin: 'https://web.cz' } });
  assert.equal((await posli(rozbity)).status, 400);
  const klice = [];
  const plno = env(async ({ key }) => { klice.push(key); return { success: false }; });
  assert.equal((await posli(poptavka({}, { 'CF-Connecting-IP': '1.2.3.4' }), plno)).status, 429);
  assert.deepEqual(klice, ['1.2.3.4']);
  assert.equal(volani.length, 0);
});

test('porucha počítadla poptávku nezastaví', async (t) => {
  resend(t, 200);
  assert.equal((await posli(poptavka(), env(async () => { throw new Error('limit'); }))).status, 200);
});

test('výpadek Resendu se zkusí jednou znovu se stejným klíčem', async (t) => {
  for (const vypadek of [503, 429, 409, new Error('síť')]) {
    const volani = resend(t, vypadek, 200);
    assert.equal((await posli(poptavka())).status, 200, String(vypadek));
    assert.equal(volani.length, 2);
    assert.deepEqual(volani.cekani, [vypadek === 409 ? 3000 : 1000]);
    assert.match(volani[0].headers['Idempotency-Key'], /^[0-9a-f]{64}$/);
    assert.equal(volani[0].headers['Idempotency-Key'], volani[1].headers['Idempotency-Key']);
  }
});

test('když e-mail neodejde, zákazník to ví a do logu nejdou osobní údaje', async (t) => {
  const log = t.mock.method(console, 'error', () => {});
  const volani = resend(t, 401);
  assert.equal((await posli(poptavka())).status, 502);
  assert.equal(volani.length, 1, 'špatný klíč se znovu nezkouší');
  const vypadek = resend(t, 500);
  assert.equal((await posli(poptavka())).status, 502);
  assert.equal(vypadek.length, 2, 'výpadek se zkouší jen dvakrát');
  assert.deepEqual(log.mock.calls.map((c) => c.arguments), [['poptavka_neodeslana', '401 duvod'], ['poptavka_neodeslana', '500 duvod']]);
});

test('bez JavaScriptu prohlížeč dostane stránku, ne JSON', async (t) => {
  resend(t, 200);
  const html = { Accept: 'text/html,application/xhtml+xml' };
  const ok = await posli(poptavka({}, html));
  assert.deepEqual([ok.status, ok.headers.get('Location')], [303, '/odeslano']);
  const chyba = await posli(poptavka({ telefon: '1' }, html));
  assert.deepEqual([chyba.status, chyba.headers.get('Location')], [303, '/neodeslano']);
});

test('ostatní adresy jsou statické soubory', async () => {
  const res = await worker.fetch(new Request('https://web.cz/'), env(), {});
  assert.equal(await res.text(), 'soubor');
});
