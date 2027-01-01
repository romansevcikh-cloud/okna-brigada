import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { dopln } from '../src/dopln.js';
import { fixHtml } from '../src/typografie.mjs';
import { zkontroluj } from '../src/poptavka.js';
import worker from '../src/worker.js';

const udaje = JSON.parse(readFileSync(new URL('../udaje.json', import.meta.url)));
const html = readFileSync(new URL('../web/index.html', import.meta.url), 'utf8');
const plne = { ...udaje, domena: 'okna.cz', jmeno: 'A', telefon: '777 123 456', email: 'a@b.cz', ico: '1', sidlo: 'C', odezva: 'do zítřka' };
const poptavka = (pole, hlavicky = {}) => {
  const body = new FormData();
  for (const [k, v] of Object.entries({ jmeno: 'Jana', telefon: '+420 777 123 456', ulice: 'Vrážská 1', ...pole })) body.set(k, v);
  return new Request('https://web.cz/api/poptavka', { method: 'POST', body, headers: { Origin: 'https://web.cz', 'Content-Length': '900', ...hlavicky } });
};
const env = (success = true) => ({ LIMIT: { limit: async () => ({ success }) }, EMAIL_KOMU: 'ja@web.cz', RESEND_API_KEY: 'x' });

test('doplnění údajů: chybějící se vyznačí a web se neindexuje, úplné ne', () => {
  const nehotovy = dopln(html, { ...udaje, telefon: '' });
  assert.match(nehotovy, /content="noindex"/);
  assert.match(nehotovy, /<mark class="chybi">\[telefon\]/);
  const hotovy = dopln(html, plne);
  assert.match(hotovy, /content="index, follow"/);
  assert.match(hotovy, /tel:777123456/);
  assert.doesNotMatch(hotovy, /\{\{/);
  const ld = JSON.parse(hotovy.match(/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(ld.hasOfferCatalog.itemListElement[0].priceSpecification.price, udaje.cenaObe);
});

test('kalkulačka umí nastavit službu ve formuláři i po úpravě typografie', () => {
  const hotovy = fixHtml(dopln(html, plne));
  const moznosti = [...hotovy.matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]);
  const strany = [...hotovy.matchAll(/name="strany" value="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(strany.length, 2);
  for (const s of strany) assert.ok(moznosti.includes(s), s);
});

test('ostré sestavení odmítne chybějící cenu i fotku', () => {
  const kopie = mkdtempSync(join(tmpdir(), 'okna-'));
  for (const f of ['web', 'src', 'build.mjs', 'package.json']) cpSync(f, join(kopie, f), { recursive: true });
  symlinkSync(resolve('node_modules'), join(kopie, 'node_modules'));
  const stranka = join(kopie, 'web/index.html');
  const sestav = (u) => {
    writeFileSync(join(kopie, 'udaje.json'), JSON.stringify(u));
    return execFileSync('node', ['build.mjs', '--ostra'], { cwd: kopie, stdio: 'pipe' });
  };
  writeFileSync(stranka, html.replace('<mark class="chybi">[fotka]</mark>', ''));
  sestav(plne);
  assert.throws(() => sestav({ ...plne, cenaVenku: '' }));
  writeFileSync(stranka, html.includes('[fotka]') ? html : `${html}[fotka]`);
  assert.throws(() => sestav(plne));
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
  assert.equal((await worker.fetch(poptavka({}, { 'Content-Length': '50000' }), env())).status, 413);
  assert.equal(posta.mock.callCount(), 1);

  t.mock.method(console, 'error', () => {});
  posta.mock.mockImplementation(async () => new Response('', { status: 401 }));
  assert.equal((await worker.fetch(poptavka({}), env())).status, 502);
  assert.equal(posta.mock.callCount(), 2, 'špatný klíč se znovu nezkouší');
});

test('poptávka: výpadek Resendu zkusí jednou znovu se stejným klíčem', async (t) => {
  const posta = t.mock.method(globalThis, 'fetch', async () => new Response('{}'));
  posta.mock.mockImplementationOnce(async () => new Response('', { status: 503 }));
  assert.equal((await worker.fetch(poptavka({}), env())).status, 200);
  const klice = posta.mock.calls.map((c) => c.arguments[1].headers['Idempotency-Key']);
  assert.equal(klice.length, 2);
  assert.equal(klice[0], klice[1]);
});

test('poptávka bez JavaScriptu: prohlížeč dostane stránku, ne JSON', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('{}'));
  const html = { Accept: 'text/html,application/xhtml+xml' };
  const ok = await worker.fetch(poptavka({}, html), env());
  assert.equal(ok.status, 303);
  assert.equal(ok.headers.get('Location'), '/odeslano');
  const chyba = await worker.fetch(poptavka({ telefon: '1' }, html), env());
  assert.equal(chyba.status, 400);
  assert.match(await chyba.text(), /9 číslic/);
});
