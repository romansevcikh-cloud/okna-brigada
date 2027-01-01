// Obsah poptávky: kontrola polí z formuláře a e-mail, který z nich vznikne.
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

const zprava = (data, komu) => ({
  // Z adresy resend.dev jde psát jen na e-mail majitele účtu Resend, což tady stačí.
  from: 'Poptávka z webu <onboarding@resend.dev>',
  to: [komu],
  subject: `Okna: ${data.jmeno}, ${data.ulice}`.replace(/\s+/g, ' '),
  text: [
    `Jméno: ${data.jmeno}`,
    `Telefon: ${data.telefon}`,
    `Ulice: ${data.ulice}`,
    `Chce: ${data.sluzba || 'neuvedeno'}`,
    `Odhad z kalkulačky: ${data.odhad || 'nepočítal'}`,
    `Poznámka: ${data.poznamka || 'žádná'}`,
  ].join('\n'),
});

// Vrátí true, když Resend e-mail přijal. Výpadek zkusí jednou znovu se stejným klíčem, takže e-mail nepřijde dvakrát.
export async function posli(data, env) {
  const pozadavek = {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': crypto.randomUUID(),
    },
    body: JSON.stringify(zprava(data, env.EMAIL_KOMU)),
  };
  let stav;
  for (let pokus = 0; pokus < 2; pokus++) {
    const res = await fetch('https://api.resend.com/emails', { ...pozadavek, signal: AbortSignal.timeout(6000) }).catch(() => null);
    if (res?.ok) return true;
    stav = res?.status ?? 'bez odpovědi';
    if (res && res.status < 500 && res.status !== 429) break; // špatný klíč nebo adresa, druhý pokus nepomůže
  }
  console.error('poptavka_neodeslana', stav);
  return false;
}
