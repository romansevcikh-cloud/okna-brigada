// Doplní údaje z udaje.json do textu stránky.
const POPISKY = {
  domena: 'doména',
  jmeno: 'jméno',
  telefon: 'telefon',
  email: 'e-mail',
  ico: 'IČO',
  sidlo: 'sídlo',
  odezva: 'do kdy se ozvu',
};

export const chybejici = (udaje) =>
  Object.keys({ ...POPISKY, ...udaje })
    .filter((k) => udaje[k] === '' || udaje[k] == null)
    .map((k) => POPISKY[k] ?? k);

export function dopln(text, udaje) {
  const hodnoty = {
    ...udaje,
    telefonOdkaz: String(udaje.telefon).replace(/\s/g, ''),
    web: udaje.domena ? `https://${udaje.domena}` : 'https://example.com',
    // Dokud něco chybí, vyhledávače web neindexují.
    robots: chybejici(udaje).length ? 'noindex' : 'index, follow',
  };
  const hodnota = (k) => {
    if (!(k in hodnoty)) throw new Error(`Neznámý údaj {{${k}}}`);
    return hodnoty[k];
  };
  const viditelna = (v) => (typeof v === 'number' ? v.toLocaleString('cs-CZ') : v);
  return text
    .replace(/\{\{=(\w+)\}\}/g, (_, k) => hodnota(k) || `[${POPISKY[k] ?? k}]`) // atributy a JSON
    .replace(/\{\{(\w+)\}\}/g, (_, k) => viditelna(hodnota(k)) || `<mark class="chybi">[${POPISKY[k] ?? k}]</mark>`);
}
