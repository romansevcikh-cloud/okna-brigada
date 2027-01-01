// Posuvník mezi špinavou a umytou terasou. Poprvé se kousek posune sám, aby bylo vidět, že to jde.
const porovnani = document.getElementById('porovnani');
const posuvnik = porovnani.querySelector('input');
const nastav = (p) => porovnani.style.setProperty('--p', `${p}%`);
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
  const hlidac = new IntersectionObserver(([z]) => {
    if (!z.isIntersecting) return;
    hlidac.disconnect();
    ukazka();
  }, { threshold: 0.5 });
  hlidac.observe(porovnani);
}
