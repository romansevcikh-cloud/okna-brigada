// Pohyb, který začne, až když je vidět: stírání půleného okna a film o oknech v patře.
const klid = matchMedia('(prefers-reduced-motion: reduce)').matches;

function jednouPriZobrazeni(prvek, akce) {
  const hlidac = new IntersectionObserver(([z]) => {
    if (!z.isIntersecting) return;
    hlidac.disconnect();
    akce();
  }, { threshold: 0.45 });
  hlidac.observe(prvek);
}

for (const prvek of document.querySelectorAll('[data-prehraj]')) jednouPriZobrazeni(prvek, () => prvek.classList.add('hraje'));

const film = document.getElementById('film');
const tlacitko = document.getElementById('prehrat');
const popis = () => {
  tlacitko.textContent = film.ended ? 'Přehrát znovu' : film.paused ? 'Přehrát' : 'Zastavit';
};
for (const udalost of ['play', 'pause', 'ended']) film.addEventListener(udalost, popis);
// Když prohlížeč přehrání odmítne, zůstane úvodní obrázek a tlačítko.
const prehraj = () => film.play().catch(popis);
tlacitko.addEventListener('click', () => (film.paused ? prehraj() : film.pause()));
if (!klid) jednouPriZobrazeni(film, prehraj);
