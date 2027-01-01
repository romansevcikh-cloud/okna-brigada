// Doplní údaje z udaje.json do textu stránky.
export const POPISKY = { domena: 'doména', jmeno: 'jméno', telefon: 'telefon', email: 'e-mail', ico: 'IČO', sidlo: 'sídlo' };

export function dopln(text, udaje) {
  const chybi = Object.keys(POPISKY).filter((k) => !udaje[k]);
  const hodnoty = {
    ...udaje,
    telefonOdkaz: String(udaje.telefon).replace(/\s/g, ''),
    web: udaje.domena ? `https://${udaje.domena}` : 'https://example.com',
    // Dokud něco chybí, vyhledávače web neindexují.
    robots: chybi.length ? 'noindex' : 'index, follow',
  };
  const hodnota = (k) => {
    if (!(k in hodnoty)) throw new Error(`Neznámý údaj {{${k}}}`);
    return hodnoty[k];
  };
  return text
    .replace(/\{\{=(\w+)\}\}/g, (_, k) => hodnota(k) || (POPISKY[k] ? `[${POPISKY[k]}]` : '')) // atributy a JSON
    .replace(/\{\{(\w+)\}\}/g, (_, k) => hodnota(k) || `<mark class="chybi">[${POPISKY[k]}]</mark>`); // viditelný text
}
