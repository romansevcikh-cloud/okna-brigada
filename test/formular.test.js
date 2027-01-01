// Skripty formuláře: kontrola telefonu a odeslání poptávky.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { odesliPoptavku } from '../web/odeslani.js';
import { telefonOk } from '../web/telefon.js';

test('úplné telefonní číslo projde v jakémkoli zápisu', () => {
  for (const cislo of ['777123456', '777 123 456', '+420 777 123 456', '(+420) 777 123 456', '+420 (777) 123 456', '00420777123456', '420 777 123 456', '777–123–456', 'tel. 777 123 456', '+421 905 123 456', '+49 (0)30 1234567'])
    assert.ok(telefonOk(cislo), cislo);
});

test('neúplné číslo neprojde', () => {
  for (const cislo of ['', '777 123 45', '+420 777 123 45', '420777123', '+ (420) 77712345', '777 123 456 7', '+420 777 123 456 7', '+421 905', 'zavolejte mi prosím'])
    assert.ok(!telefonOk(cislo), cislo);
});

test('odeslání pošle celý formulář a chybu nevydává za úspěch', async (t) => {
  let odpoved = async () => Response.json({ ok: true });
  const fetch = t.mock.method(globalThis, 'fetch', () => odpoved());
  const pole = new FormData();
  assert.equal(await odesliPoptavku('/api/poptavka', pole), '');
  const [adresa, pozadavek] = fetch.mock.calls[0].arguments;
  assert.equal(adresa, '/api/poptavka');
  assert.equal(pozadavek.method, 'POST');
  assert.equal(pozadavek.headers.Accept, 'application/json');
  assert.equal(pozadavek.body, pole);

  odpoved = async () => Response.json({ chyba: 'Napište prosím ulici.' }, { status: 400 });
  assert.equal(await odesliPoptavku('/api/poptavka', pole), 'Napište prosím ulici.');
  const vypadky = [async () => Response.json({}), async () => new Response('<h1>502</h1>'), async () => { throw new Error('síť'); }];
  for (odpoved of vypadky) assert.match(await odesliPoptavku('/api/poptavka', pole), /nepodařilo/);
});

// Jen to z prohlížeče, co web/poptavka.js opravdu používá. Prvky vznikají podle id v index.html.
function stranka() {
  const html = readFileSync('web/index.html', 'utf8');
  const prvky = new Map();
  const prvek = (vlastnosti) => ({
    hidden: false, disabled: false, textContent: '', atributy: {}, posluchace: {}, fokus: 0,
    focus() { this.fokus++; },
    scrollIntoView() {},
    setAttribute(jmeno, hodnota) { this.atributy[jmeno] = hodnota; },
    getAttribute(jmeno) { return this.atributy[jmeno]; },
    addEventListener(udalost, akce) { this.posluchace[udalost] = akce; },
    ...vlastnosti,
  });
  const pole = (name, value) => {
    const p = prvek({ name, value, chyba: '', setCustomValidity(text) { this.chyba = text; } });
    return Object.defineProperty(p, 'validity', { get: () => ({ valid: p.value !== '' && !p.chyba }) });
  };
  const povinna = [pole('jmeno', ' Jana '), pole('telefon', '777 123 456'), pole('ulice', 'Vrážská 1')];
  const tlacitko = prvek();
  const document = {
    getElementById(id) {
      if (!html.includes(` id="${id}"`)) return null;
      if (!prvky.has(id)) prvky.set(id, prvek({ hidden: ['hotovo', 'chyba'].includes(id) }));
      return prvky.get(id);
    },
  };
  Object.assign(document.getElementById('poptavka'), {
    action: '/api/poptavka',
    querySelector: () => tlacitko,
    querySelectorAll: () => povinna,
  });
  return { document, povinna, tlacitko, id: (jmeno) => document.getElementById(jmeno) };
}

test('formulář ukáže chybu i poděkování ve správnou chvíli', async (t) => {
  const { document, povinna, tlacitko, id } = stranka();
  const telefon = povinna[1];
  globalThis.document = document;
  const puvodni = globalThis.FormData;
  globalThis.FormData = class { constructor(form) { this.form = form; } };
  t.after(() => { delete globalThis.document; globalThis.FormData = puvodni; });
  let odpoved = { chyba: 'Zkuste to za minutu.' };
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(odpoved));
  await import('../web/poptavka.js');
  const odesli = () => id('poptavka').posluchace.submit({ preventDefault() {} });

  telefon.value = '777 12';
  await odesli();
  assert.equal(fetch.mock.callCount(), 0, 'špatný telefon se neposílá');
  assert.equal(telefon.atributy['aria-invalid'], 'true');
  assert.equal(telefon.fokus, 1);
  telefon.value = '777 123 456';
  id('poptavka').posluchace.input({ target: telefon });
  assert.equal(telefon.atributy['aria-invalid'], 'false', 'opravená chyba zmizí');

  await odesli();
  assert.equal(fetch.mock.calls[0].arguments[1].body.form, id('poptavka'));
  assert.equal(povinna[0].value, 'Jana');
  assert.equal(id('chyba').hidden, false);
  assert.equal(id('chyba-text').textContent, 'Zkuste to za minutu.');
  assert.equal(id('hotovo').hidden, true, 'neodeslaná poptávka neděkuje');
  assert.equal(id('poptavka').hidden, false);
  assert.equal(tlacitko.disabled, false);

  odpoved = { ok: true };
  await odesli();
  assert.equal(id('chyba').hidden, true);
  assert.equal(id('hotovo').hidden, false);
  assert.equal(id('poptavka').hidden, true);
  assert.equal(id('kontakt-hlava').hidden, true);
  assert.equal(id('hotovo').fokus, 1);
});

test('každé id, které skripty hledají, na stránce je', () => {
  const html = readFileSync('web/index.html', 'utf8');
  for (const f of ['dum', 'kalkulacka', 'okno', 'pohyb', 'poptavka', 'terasa']) {
    const skript = readFileSync(`web/${f}.js`, 'utf8');
    for (const [, id] of skript.matchAll(/(?:getElementById|\$)\('([\w-]+)'\)/g)) assert.ok(html.includes(` id="${id}"`), `${f}.js: ${id}`);
  }
});
