// Skripty formuláře: kontrola telefonu a odeslání poptávky.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { odesliPoptavku } from '../web/odeslani.js';
import { telefonOk } from '../web/telefon.js';

test('úplné telefonní číslo projde v jakémkoli zápisu', () => {
  for (const cislo of ['777123456', '777 123 456', '+420 777 123 456', '(+420) 777 123 456', '+420 (777) 123 456', '00420777123456', '420 777 123 456', '777–123–456', 'tel. 777 123 456', '+421 905 123 456', '+49 (0)30 1234567'])
    assert.ok(telefonOk(cislo), cislo);
});

test('neúplné číslo neprojde', () => {
  for (const cislo of ['', '777 123 45', '+420 777 123 45', '420777123', '+ (420) 77712345', '777 123 456 7', '+421 905', 'zavolejte mi prosím'])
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
