// Je telefonní číslo úplné? Ptá se formulář na stránce i server.
// Mezery, pomlčky, závorky ani slova kolem čísla nevadí, počítají se jen číslice.
export function telefonOk(text) {
  const sPredvolbou = /^\D*(\+|00)/.test(text);
  const cislice = text.replace(/\D/g, '').replace(/^00/, '');
  if (cislice.startsWith('420')) return cislice.length === 12; // české číslo s předvolbou
  if (sPredvolbou) return cislice.length >= 8 && cislice.length <= 15; // cizí číslo
  return cislice.length === 9;
}
