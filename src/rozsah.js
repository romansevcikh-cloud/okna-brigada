// Safari přehraje video, jen když server umí poslat jeho část (Range). Statické soubory na Cloudflare to neumějí.
export async function castSouboru(req, soubor) {
  const [, od, po] = req.headers.get('Range')?.match(/^bytes=(\d+)-(\d*)$/) ?? [];
  if (req.method !== 'GET' || od === undefined || soubor.status !== 200) return soubor;
  // Prohlížeč má kus staršího filmu, nesmí k němu dostat kus nového.
  const ifRange = req.headers.get('If-Range');
  if (ifRange && ifRange !== soubor.headers.get('ETag')) return soubor;
  const data = await soubor.arrayBuffer();
  const zacatek = Number(od);
  const konec = Math.min(po ? Number(po) : Infinity, data.byteLength - 1);
  const headers = new Headers(soubor.headers);
  headers.set('Accept-Ranges', 'bytes');
  if (zacatek > konec) {
    headers.set('Content-Range', `bytes */${data.byteLength}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set('Content-Range', `bytes ${zacatek}-${konec}/${data.byteLength}`);
  headers.set('Content-Length', String(konec - zacatek + 1));
  return new Response(data.slice(zacatek, konec + 1), { status: 206, headers });
}
