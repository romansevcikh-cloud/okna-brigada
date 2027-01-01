// Pohyb, který začne, až když je vidět: stírání půleného okna a film o oknech v patře.
import { azBudeVidet } from './zobrazeni.js';

const klid = matchMedia('(prefers-reduced-motion: reduce)').matches;

for (const prvek of document.querySelectorAll('[data-prehraj]')) azBudeVidet(prvek, () => prvek.classList.add('hraje'));

const film = document.getElementById('film');
const tlacitko = document.getElementById('prehrat');
const popis = () => {
  tlacitko.textContent = film.ended ? 'Přehrát znovu' : film.paused ? 'Přehrát' : 'Zastavit';
};
for (const udalost of ['play', 'pause', 'ended']) film.addEventListener(udalost, popis);
// Když prohlížeč přehrání odmítne, zůstane úvodní obrázek a tlačítko.
const prehraj = () => film.play().catch(popis);
tlacitko.addEventListener('click', () => (film.paused ? prehraj() : film.pause()));
// Při omezeném pohybu film sám nezačne, ať je vidět aspoň rozdělaná práce.
if (klid) film.poster = film.dataset.posterKlid;
else azBudeVidet(film, prehraj);
