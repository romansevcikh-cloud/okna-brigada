// Odeslání e-mailu přes Resend.
const pauza = (ms) => new Promise((hotovo) => { setTimeout(hotovo, ms); });

// Klíč vzniká z obsahu zprávy. Když zákazník stejnou poptávku pošle dvakrát, přijde e-mail jen jednou.
async function otisk(text) {
  const bajty = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(bajty)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Vrátí true, když Resend e-mail přijal. Výpadek zkusí po vteřině ještě jednou.
export async function posliEmail(email, klic) {
  const body = JSON.stringify(email);
  const pozadavek = {
    method: 'POST',
    headers: { Authorization: `Bearer ${klic}`, 'Content-Type': 'application/json', 'Idempotency-Key': await otisk(body) },
    body,
  };
  let duvod;
  for (let pokus = 1; pokus <= 2; pokus++) {
    if (pokus === 2) await pauza(1000);
    const res = await fetch('https://api.resend.com/emails', { ...pozadavek, signal: AbortSignal.timeout(6000) }).catch(() => null);
    if (res?.ok) return true;
    const chyba = await res?.json().catch(() => null);
    duvod = res ? `${res.status} ${chyba?.name ?? ''}`.trim() : 'bez odpovědi';
    const zkusitZnovu = !res || res.status >= 500 || res.status === 429 || res.status === 409;
    if (!zkusitZnovu) break; // špatný klíč nebo adresa, druhý pokus nepomůže
  }
  console.error('poptavka_neodeslana', duvod); // jen důvod, žádné osobní údaje
  return false;
}
