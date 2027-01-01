// Stránky: doplnění údajů, ostré sestavení a shoda formuláře se serverem.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { zprava } from '../src/poptavka.js';
import { fixHtml } from '../src/typografie.mjs';
import { nactiStranku } from '../src/stranka.js';
import { UKAZKA, chybejici, dopln } from '../src/udaje.js';

const udaje = JSON.parse(readFileSync('udaje.json', 'utf8'));
const html = nactiStranku('index.html');
const plne = { ...udaje, domena: 'okna.cz', jmeno: 'A', telefon: '777 123 456', email: 'a@b.cz', ico: '12345678', ulice: 'C 1', psc: '252 28', obec: 'D', odezva: 'do zítřka', slibyPotvrzene: true };

test('chybějící údaj se vyznačí a web se neindexuje, úplný ano', () => {
  const nehotovy = dopln(html, { ...plne, telefon: '' });
  assert.match(nehotovy, /content="noindex"/);
  assert.match(nehotovy, /<mark class="chybi">\[telefon\]/);
  const hotovy = dopln(html, plne);
  assert.match(hotovy, /content="index, follow"/);
  assert.match(hotovy, /tel:777123456/);
  assert.match(dopln(html, { ...plne, telefon: 'tel. +420 777–123–456' }), /"tel:\+420777123456"/);
  assert.doesNotMatch(hotovy, /\{\{/);
  const [web, firma] = [...hotovy.matchAll(/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  assert.equal(web.url, 'https://okna.cz/');
  assert.equal(firma.address.streetAddress, 'C 1');
  assert.equal(firma.hasOfferCatalog.itemListElement[0].priceSpecification.price, udaje.cenaObe);
});

test('nesmyslné údaje se berou jako chybějící', () => {
  assert.deepEqual(chybejici(plne), []);
  assert.deepEqual(chybejici({ ...plne, jmeno: ' ', nazev: 'Okna "U nás"', minimum: 0, cenaObe: '100' }), ['nazev', 'jméno', 'cenaObe', 'minimum']);
  for (const [k, v, popis] of [['domena', 'https://okna.cz/', 'doména'], ['telefon', '777 12', 'telefon'], ['email', 'x', 'e-mail'], ['ico', '123', 'IČO'], ['psc', '25', 'PSČ sídla'], ['slibyPotvrzene', false, 'potvrzení slibů']])
    assert.deepEqual(chybejici({ ...plne, [k]: v }), [popis], `${k}: ${v}`);
});

test('ostré sestavení projde jen úplné', () => {
  const kopie = mkdtempSync(join(tmpdir(), 'okna-'));
  for (const f of ['web', 'src', 'build.mjs', 'package.json']) cpSync(f, join(kopie, f), { recursive: true });
  symlinkSync(resolve('node_modules'), join(kopie, 'node_modules'), 'junction'); // na Windows jde bez práv správce
  const stranka = join(kopie, 'web/index.html');
  const sestav = (u) => {
    writeFileSync(join(kopie, 'udaje.json'), JSON.stringify(u));
    return execFileSync('node', ['build.mjs', '--ostra'], { cwd: kopie, stdio: 'pipe' });
  };
  const sFotkou = html.replace('<mark class="chybi">[fotka]</mark>', '<img src="og.jpg" alt="">');
  writeFileSync(stranka, sFotkou);
  sestav(plne);
  assert.throws(() => sestav({ ...plne, cenaVenku: '' }), /cenaVenku/);
  writeFileSync(stranka, `${sFotkou}[fotka]`);
  assert.throws(() => sestav(plne), /fotka/);
  writeFileSync(stranka, sFotkou);
  writeFileSync(join(kopie, 'web/obrazky/dum.webp'), '');
  assert.throws(() => sestav(plne), /soubor obrazky\/dum\.webp/);
  rmSync(join(kopie, 'web/obrazky/dum.webp'));
  assert.throws(() => sestav(plne), /soubor obrazky\/dum\.webp/);
});

test('cena v úvodu není nikdy pod nejmenší zakázkou', () => {
  assert.equal(dopln('{{=ukazkaCena}}', { ...plne, cenaObe: 10 }), String(plne.minimum));
});

test('kalkulačka: ukázková cena v úvodu sedí s předvyplněnými okny', () => {
  const okna = [...html.matchAll(/data-plocha="([\d.]+)"[\s\S]*?value="(\d+)"/g)].map(([, plocha, ks]) => [Number(plocha), Number(ks)]);
  assert.equal(okna.length, 4);
  assert.equal(okna.reduce((s, [, ks]) => s + ks, 0), UKAZKA.oken);
  assert.equal(okna.reduce((s, [plocha, ks]) => s + plocha * ks, 0).toFixed(2), UKAZKA.m2.toFixed(2));
});

test('formulář sedí se serverem i s kalkulačkou', () => {
  const formular = fixHtml(dopln(html, plne)).match(/<form id="poptavka"[\s\S]*?<\/form>/)[0];
  assert.match(formular, /action="\/api\/poptavka" method="post"/);
  const pole = [...formular.matchAll(/ name="(\w+)"/g)].map((m) => m[1]).sort();
  assert.deepEqual(pole, ['jmeno', 'odhad', 'past', 'poznamka', 'sluzba', 'telefon', 'ulice']);
  const moznosti = [...formular.matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]);
  const strany = [...html.matchAll(/name="strany" value="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(strany.length, 2);
  for (const s of strany) assert.ok(moznosti.includes(s), s);
});

test('e-mail obsahuje všechno, co zákazník napsal', () => {
  const data = { jmeno: 'Jana', telefon: '777 123 456', ulice: 'Vrážská\n1', sluzba: 'Okna i terasa', odhad: 'asi 1 750 Kč', poznamka: 'pes' };
  assert.deepEqual(zprava(data, 'ja@web.cz'), {
    from: 'Poptávka z webu <onboarding@resend.dev>',
    to: ['ja@web.cz'],
    subject: 'Okna: Jana, Vrážská 1',
    text: 'Jméno: Jana\nTelefon: 777 123 456\nUlice: Vrážská\n1\nChce: Okna i terasa\nOdhad z kalkulačky: asi 1 750 Kč\nPoznámka: pes',
  });
});
