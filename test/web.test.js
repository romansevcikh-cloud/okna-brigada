import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { dopln } from '../src/dopln.js';
import worker, { zkontroluj } from '../src/worker.js';

const udaje = JSON.parse(readFileSync(new URL('../udaje.json', import.meta.url)));
const html = readFileSync(new URL('../web/index.html', import.meta.url), 'utf8');
const poptavka = (pole, hlavicky = { Origin: 'https://web.cz' }) => {
  const body = new FormData();
  for (const [k, v] of Object.entries({ jmeno: 'Jana', telefon: '+420 777 123 456', ulice: 'Vrážská 1', ...pole })) body.set(k, v);
  return new Request('https://web.cz/api/poptavka', { method: 'POST', body, headers: hlavicky });
};
const env = (success = true) => ({ LIMIT: { limit: async () => ({ success }) }, EMAIL_KOMU: 'ja@web.cz', RESEND_API_KEY: 'x' });

test('doplnění údajů: chybějící se vyznačí a web se neindexuje, úplné ne', () => {
  const nehotovy = dopln(html, { ...udaje, telefon: '' });
  assert.match(nehotovy, /content="noindex"/);
  assert.match(nehotovy, /<mark class="chybi">\[telefon\]/);
  const plne = { ...udaje, domena: 'okna.cz', jmeno: 'A', telefon: '777 123 456', email: 'a@b.cz', ico: '1', sidlo: 'C' };
  const hotovy = dopln(html, plne);
  assert.match(hotovy, /content="index, follow"/);
  assert.match(hotovy, /tel:777123456/);
  assert.doesNotMatch(hotovy, /\{\{/);
  const ld = JSON.parse(hotovy.match(/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(ld.hasOfferCatalog.itemListElement[0].priceSpecification.price, udaje.cenaObe);
});

test('kontrola formuláře', () => {
  const f = new FormData();
  f.set('jmeno', 'Jana');
  f.set('telefon', '123');
  f.set('ulice', 'Vrážská');
  assert.match(zkontroluj(f).chyba, /9 číslic/);
  f.set('telefon', '777 123 456');
  assert.equal(zkontroluj(f).data.telefon, '777 123 456');
});

test('poptávka: odešle e-mail, robota a cizí web ne, chybu přizná', async (t) => {
  const posta = t.mock.method(globalThis, 'fetch', async () => new Response('{}'));
  assert.equal((await worker.fetch(poptavka({}), env())).status, 200);
  assert.match(JSON.parse(posta.mock.calls[0].arguments[1].body).text, /Telefon: \+420 777 123 456/);
  assert.equal((await worker.fetch(poptavka({ web: 'spam' }), env())).status, 200);
  assert.equal((await worker.fetch(poptavka({}, { Origin: 'https://jiny.cz' }), env())).status, 403);
  assert.equal((await worker.fetch(poptavka({}), env(false))).status, 429);
  assert.equal(posta.mock.callCount(), 1);
  posta.mock.mockImplementation(async () => new Response('', { status: 401 }));
  t.mock.method(console, 'error', () => {});
  assert.equal((await worker.fetch(poptavka({}), env())).status, 502);
});
