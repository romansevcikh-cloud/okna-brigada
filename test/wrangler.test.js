// Skutečný Worker ve wrangleru: odeslání formuláře prohlížečem bez JavaScriptu musí dojít až k němu.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { request } from 'node:http';
import { test } from 'node:test';
import { unstable_startWorker } from 'wrangler';

test('navigace na /api/poptavka spustí Worker, ne statické soubory', { timeout: 60_000 }, async () => {
  execFileSync('node', ['build.mjs'], { stdio: 'pipe' });
  const worker = await unstable_startWorker({ config: 'wrangler.jsonc', dev: { server: { port: 0 }, logLevel: 'none', watch: false } });
  try {
    const { origin } = await worker.url;
    const odeslat = () => new Promise((hotovo, chyba) => {
      const req = request(`${origin}/api/poptavka`, {
        method: 'POST',
        headers: { Origin: origin, Accept: 'text/html', 'Sec-Fetch-Mode': 'navigate', 'Content-Type': 'application/x-www-form-urlencoded' },
      }, hotovo).on('error', chyba);
      req.end('jmeno=Jana&telefon=1&ulice=A'); // špatný telefon, takže se nic neodešle
    });
    const res = await odeslat();
    assert.equal(res.statusCode, 303);
    assert.equal(res.headers.location, '/neodeslano');

    // Safari si film vyžádá po částech a bez odpovědi 206 ho nepřehraje.
    const cast = await fetch(`${origin}/obrazky/film.mp4`, { headers: { Range: 'bytes=0-99' } });
    assert.equal(cast.status, 206);
    assert.match(cast.headers.get('Content-Range'), /^bytes 0-99\/\d+$/);
    assert.equal((await cast.arrayBuffer()).byteLength, 100);
  } finally {
    await worker.dispose();
  }
});
