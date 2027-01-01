// Přijímá poptávky z formuláře na /api/poptavka, všechno ostatní jsou statické soubory z dist/.
const POLE = { jmeno: 80, telefon: 30, ulice: 120, sluzba: 60, odhad: 200, poznamka: 1000 };

export function zkontroluj(form) {
  const data = {};
  for (const [pole, max] of Object.entries(POLE)) {
    const v = form.get(pole);
    data[pole] = typeof v === 'string' ? v.trim().slice(0, max) : '';
  }
  if (!data.jmeno) return { chyba: 'Napište prosím jméno.' };
  if (data.telefon.replace(/\D/g, '').length < 9) return { chyba: 'Telefon má mít aspoň 9 číslic.' };
  if (!data.ulice) return { chyba: 'Napište prosím ulici.' };
  return { data };
}

const odpoved = (status, telo) => Response.json(telo, { status, headers: { 'Cache-Control': 'no-store' } });

export default {
  async fetch(req, env) {
    if (new URL(req.url).pathname !== '/api/poptavka') return env.ASSETS.fetch(req);
    if (req.method !== 'POST') return odpoved(405, { chyba: 'Jen POST.' });
    if (req.headers.get('Origin') !== new URL(req.url).origin) return odpoved(403, { chyba: 'Odešlete prosím formulář přímo z webu.' });

    const { success } = await env.LIMIT.limit({ key: req.headers.get('CF-Connecting-IP') ?? 'neznama' });
    if (!success) return odpoved(429, { chyba: 'Odesláno moc poptávek za sebou. Zkuste to za minutu.' });

    const form = await req.formData().catch(() => null);
    if (!form) return odpoved(400, { chyba: 'Formulář se nepodařilo přečíst.' });
    // Skryté pole vyplní jen robot; dostane „ok“, aby to nezkoušel znovu.
    // Past a limit na IP adresu na malý web stačí. Kdyby chodil spam, přidat Cloudflare Turnstile jako na Primajoze
    if (form.get('web')) return odpoved(200, { ok: true });

    const { data, chyba } = zkontroluj(form);
    if (chyba) return odpoved(400, { chyba });

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        // Z adresy resend.dev jde psát jen na e-mail majitele účtu Resend, což tady stačí.
        from: 'Poptávka z webu <onboarding@resend.dev>',
        to: [env.EMAIL_KOMU],
        subject: `Okna: ${data.jmeno}, ${data.ulice}`.replace(/\s+/g, ' '),
        text: [
          `Jméno: ${data.jmeno}`,
          `Telefon: ${data.telefon}`,
          `Ulice: ${data.ulice}`,
          `Chce: ${data.sluzba || 'neuvedeno'}`,
          `Odhad z kalkulačky: ${data.odhad || 'nepočítal'}`,
          `Poznámka: ${data.poznamka || 'žádná'}`,
        ].join('\n'),
      }),
      signal: AbortSignal.timeout(8000),
    }).catch(() => null);
    if (!res?.ok) {
      console.error('poptavka_neodeslana', res?.status ?? 'vyjimka');
      return odpoved(502, { chyba: 'Poptávku se nepodařilo odeslat.' });
    }
    return odpoved(200, { ok: true });
  },
};
