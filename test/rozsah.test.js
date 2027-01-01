// Části filmu pro Safari.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { castSouboru } from '../src/rozsah.js';

const cast = (range, dalsi = {}, method = 'GET') => castSouboru(
  new Request('https://a.cz/film.mp4', { method, headers: { ...(range && { Range: range }), ...dalsi } }),
  new Response('0123456789', { headers: { 'Content-Type': 'video/mp4', ETag: '"novy"' } }),
);

test('vrátí jen požadovanou část', async () => {
  for (const [range, telo, rozsah] of [
    ['bytes=0-1', '01', 'bytes 0-1/10'],
    ['bytes=7-', '789', 'bytes 7-9/10'],
    ['bytes=8-99', '89', 'bytes 8-9/10'],
  ]) {
    const res = await cast(range);
    assert.equal(res.status, 206);
    assert.equal(res.headers.get('Content-Range'), rozsah);
    assert.equal(res.headers.get('Content-Length'), String(telo.length));
    assert.equal(res.headers.get('Accept-Ranges'), 'bytes');
    assert.equal(res.headers.get('Content-Type'), 'video/mp4');
    assert.equal(await res.text(), telo);
  }
});

test('část za koncem souboru odmítne, bez rozsahu pošle všechno', async () => {
  const mimo = await cast('bytes=10-');
  assert.equal(mimo.status, 416);
  assert.equal(mimo.headers.get('Content-Range'), 'bytes */10');
  const cely = await cast();
  assert.equal(cely.status, 200);
  assert.equal(await cely.text(), '0123456789');
});

test('po výměně filmu pošle celý nový soubor, ne jen část', async () => {
  assert.equal((await cast('bytes=5-', { 'If-Range': '"stary"' })).status, 200);
  assert.equal((await cast('bytes=5-', { 'If-Range': '"novy"' })).status, 206);
});

test('na dotaz HEAD se nic nekrájí', async () => {
  assert.equal((await cast('bytes=5-', {}, 'HEAD')).status, 200);
});
