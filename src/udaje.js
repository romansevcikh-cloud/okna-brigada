// Údaje z udaje.json: co v nich chybí a jak se doplní do textu stránky.
const POPISKY = {
  domena: 'doména',
  jmeno: 'jméno',
  telefon: 'telefon',
  email: 'e-mail',
  ico: 'IČO',
  ulice: 'ulice sídla',
  psc: 'PSČ sídla',
  obec: 'obec sídla',
  odezva: 'do kdy se ozvu',
};
const TEXTY = ['nazev', ...Object.keys(POPISKY)];
const CENY = ['cenaObe', 'cenaVenku', 'minimum', 'site', 'zaluzie', 'terasa', 'terasaMech', 'terasaMinimum'];

// Plocha oken, která jsou v kalkulačce předvyplněná (2 malá, 8 běžných, 1 balkonové dveře). Shodu hlídá test.
export const UKAZKA = { oken: 11, m2: 17.46 };

// Znaky " < > & \ by rozbily stránku nebo data pro vyhledávače, v údajích nemají co dělat.
const textOk = (v) => typeof v === 'string' && v.trim() !== '' && !/["<>&\\]/.test(v);
const cenaOk = (v) => typeof v === 'number' && v > 0;

export const chybejici = (udaje) => [
  ...TEXTY.filter((k) => !textOk(udaje[k])),
  ...CENY.filter((k) => !cenaOk(udaje[k])),
].map((k) => POPISKY[k] ?? k);

export function dopln(text, udaje) {
  const chybi = new Set(chybejici(udaje));
  const hodnoty = {
    ...udaje,
    telefonOdkaz: String(udaje.telefon).replace(/\s/g, ''),
    web: udaje.domena ? `https://${udaje.domena}` : 'https://example.com',
    ukazkaOken: UKAZKA.oken,
    ukazkaCena: Math.round((UKAZKA.m2 * udaje.cenaObe) / 50) * 50,
    // Dokud něco chybí, vyhledávače web neindexují.
    robots: chybi.size ? 'noindex' : 'index, follow',
  };
  const hodnota = (k) => {
    if (!(k in hodnoty)) throw new Error(`Neznámý údaj {{${k}}}`);
    return chybi.has(POPISKY[k] ?? k) ? '' : hodnoty[k];
  };
  const viditelna = (v) => (typeof v === 'number' ? v.toLocaleString('cs-CZ') : v);
  return text
    .replace(/\{\{=(\w+)\}\}/g, (_, k) => hodnota(k) || `[${POPISKY[k] ?? k}]`) // atributy a JSON
    .replace(/\{\{(\w+)\}\}/g, (_, k) => viditelna(hodnota(k)) || `<mark class="chybi">[${POPISKY[k] ?? k}]</mark>`);
}
