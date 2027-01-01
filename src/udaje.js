// Údaje z udaje.json: co v nich chybí a jak se doplní do textu stránky.
import { telefonOk } from '../web/telefon.js';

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
  slibyPotvrzene: 'potvrzení slibů',
};
const TEXTY = ['nazev', 'domena', 'jmeno', 'telefon', 'email', 'ico', 'ulice', 'psc', 'obec', 'odezva'];
const CENY = ['cenaObe', 'cenaVenku', 'minimum', 'site', 'zaluzie', 'terasa', 'terasaMech', 'terasaMinimum'];

// Plocha oken, která jsou v kalkulačce předvyplněná (2 malá, 8 běžných, 1 balkonové dveře). Shodu hlídá test.
export const UKAZKA = { oken: 11, m2: 17.46 };

// Znaky " < > & \ by rozbily stránku nebo data pro vyhledávače, v údajích nemají co dělat.
const textOk = (v) => typeof v === 'string' && v.trim() !== '' && !/["<>&\\]/.test(v);
// Údaje, u kterých jde poznat i překlep.
const TVARY = {
  domena: (v) => /^([a-z\d\-]+\.)+[a-z]{2,}$/.test(v), // bez https:// a bez lomítka
  telefon: telefonOk,
  email: (v) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v),
  ico: (v) => /^\d{8}$/.test(v),
  psc: (v) => /^\d{3} ?\d{2}$/.test(v),
};
const cenaOk = (v) => typeof v === 'number' && v > 0;

export const chybejici = (udaje) => [
  ...TEXTY.filter((k) => !textOk(udaje[k]) || (TVARY[k] && !TVARY[k](udaje[k]))),
  ...CENY.filter((k) => !cenaOk(udaje[k])),
  ...(udaje.slibyPotvrzene === true ? [] : ['slibyPotvrzene']),
].map((k) => POPISKY[k] ?? k);

const cislo = (v) => v.toLocaleString('cs-CZ');

export function dopln(text, udaje) {
  const chybi = new Set(chybejici(udaje));
  const ukazkaCena = Math.max(udaje.minimum, Math.round((UKAZKA.m2 * udaje.cenaObe) / 50) * 50);
  const hodnoty = {
    ...udaje,
    telefonOdkaz: String(udaje.telefon).replace(/[^\d+]/g, ''),
    web: udaje.domena ? `https://${udaje.domena}` : 'https://example.com',
    ukazkaOken: UKAZKA.oken,
    ukazkaCena,
    ukazkaCenaText: cislo(ukazkaCena), // do popisu stránky s mezerou, pro výpočty bez ní
    // Dokud něco chybí, vyhledávače web neindexují.
    robots: chybi.size ? 'noindex' : 'index, follow',
  };
  const hodnota = (k) => {
    if (!(k in hodnoty)) throw new Error(`Neznámý údaj {{${k}}}`);
    return chybi.has(POPISKY[k] ?? k) ? '' : hodnoty[k];
  };
  const viditelna = (v) => (typeof v === 'number' ? cislo(v) : v);
  return text
    .replace(/\{\{=(\w+)\}\}/g, (_, k) => hodnota(k) || `[${POPISKY[k] ?? k}]`) // atributy a JSON
    .replace(/\{\{(\w+)\}\}/g, (_, k) => viditelna(hodnota(k)) || `<mark class="chybi">[${POPISKY[k] ?? k}]</mark>`);
}
