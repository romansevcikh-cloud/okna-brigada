// Načte stránku z web/ a vloží do ní společnou část patičky.
// Kontakty a řešení sporů tak jsou na všech stránkách stejné.
import { readFileSync } from 'node:fs';

const paticka = readFileSync('src/paticka.html', 'utf8').trim().replaceAll('\n', '\n  ');

export const nactiStranku = (soubor) => readFileSync(`web/${soubor}`, 'utf8').replace('{{paticka}}', paticka);
