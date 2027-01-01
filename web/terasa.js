// Posuvník mezi špinavou a umytou terasou. Poprvé se kousek posune sám, aby bylo vidět, že to jde.
import { azBudeVidet } from './zobrazeni.js';

const porovnani = document.getElementById('porovnani');
const posuvnik = porovnani.querySelector('input');
function nastav(p) {
  porovnani.style.setProperty('--p', `${p}%`);
  posuvnik.setAttribute('aria-valuetext', `${Math.round(p)} % terasy je umyté`);
}
let sahnuto = false;

posuvnik.addEventListener('input', () => {
  sahnuto = true;
  nastav(posuvnik.value);
});

function ukazka() {
  const start = performance.now();
  requestAnimationFrame(function krok(ted) {
    if (sahnuto) return;
    const t = Math.min(1, (ted - start) / 1800);
    posuvnik.value = 8 + 54 * (1 - (1 - t) ** 4);
    nastav(posuvnik.value);
    if (t < 1) requestAnimationFrame(krok);
  });
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  nastav(8);
  azBudeVidet(porovnani, ukazka, 0.5);
} else nastav(posuvnik.value);
