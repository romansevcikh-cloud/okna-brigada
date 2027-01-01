// Okno v úvodu: pěna je nakreslená na plátně a stěrka ji stírá.
const sklo = document.getElementById('sklo');
const platno = document.getElementById('pena');
const sterka = document.getElementById('sterka');
const ctx = platno.getContext('2d', { willReadFrequently: true });
const UHEL = -0.6; // sklon stěrky, aby brala vodorovný i svislý tah
let sirka, vyska, delka, minule;

// Plátno má velikost okna krát hustota displeje, kreslí se ale v bodech stránky.
function nastavRozmery() {
  sirka = sklo.clientWidth;
  vyska = sklo.clientHeight;
  const hustota = Math.min(devicePixelRatio, 2);
  platno.width = sirka * hustota;
  platno.height = vyska * hustota;
  ctx.scale(hustota, hustota);
  delka = Math.min(sirka, vyska) * 0.48;
  sterka.style.width = `${(delka * 220) / 200}px`;
}

function pripravStirani() {
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = ctx.strokeStyle = '#000';
  ctx.lineWidth = 8;
}

function napen() {
  let s = 7;
  const nahoda = () => (s = (s * 16807) % 2147483647) / 2147483647; // pokaždé stejná pěna
  ctx.fillStyle = 'rgba(196, 208, 203, .8)';
  ctx.fillRect(0, 0, sirka, vyska);
  for (let i = 0; i < 90; i++) {
    const r = 20 + nahoda() * 90;
    const x = nahoda() * sirka;
    const y = nahoda() * vyska;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, nahoda() < 0.3 ? 'rgba(140, 140, 118, .3)' : 'rgba(255, 255, 255, .5)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  ctx.lineCap = 'round';
  for (let i = 0; i < sirka / 16; i++) {
    const x = nahoda() * sirka;
    const y = nahoda() * vyska * 0.8;
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.25 + nahoda() * 0.4})`;
    ctx.lineWidth = 1 + nahoda() * 4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + nahoda() * 4, y + 30 + nahoda() * 120);
    ctx.stroke();
  }
  for (let i = 0; i < (sirka * vyska) / 420; i++) {
    const r = 1 + nahoda() ** 3 * 9;
    ctx.beginPath();
    ctx.arc(nahoda() * sirka, nahoda() * vyska, r, 0, 7);
    ctx.fillStyle = 'rgba(255, 255, 255, .45)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, .8)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function posun(x, y) {
  const dx = (Math.cos(UHEL) * delka) / 2;
  const dy = (Math.sin(UHEL) * delka) / 2;
  if (minule) {
    ctx.beginPath();
    ctx.moveTo(minule.x - dx, minule.y - dy);
    ctx.lineTo(minule.x + dx, minule.y + dy);
    ctx.lineTo(x + dx, y + dy);
    ctx.lineTo(x - dx, y - dy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  minule = { x, y };
  const w = (delka * 220) / 200;
  sterka.style.transform = `translate(${x - w / 2}px, ${y - w * (30 / 220)}px) rotate(${UHEL}rad)`;
}

// První tah udělá stěrka sama: shora doleva dolů a zpátky, asi půlka skla zůstane na návštěvníka.
const TRASA = [[-0.1, 0.2], [1.02, 0.2], [0.78, 0.56], [0.36, 0.66]];
function naTrase(t) {
  const useky = TRASA.length - 1;
  const i = Math.min(useky - 1, Math.floor(t * useky));
  const u = t * useky - i;
  const [a, b] = [TRASA[i], TRASA[i + 1]];
  return [(a[0] + (b[0] - a[0]) * u) * sirka, (a[1] + (b[1] - a[1]) * u) * vyska];
}

let prevzato = false;
function predved() {
  const klid = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (klid) {
    for (let t = 0; t <= 1; t += 0.01) posun(...naTrase(t));
    return;
  }
  const start = performance.now() + 350;
  let hotovo = 0;
  requestAnimationFrame(function krok(ted) {
    if (prevzato) return;
    const t = Math.min(1, Math.max(0, (ted - start) / 2000));
    for (; hotovo <= t; hotovo += 0.01) posun(...naTrase(hotovo));
    if (t < 1) requestAnimationFrame(krok);
  });
}

function zbyva() {
  const d = ctx.getImageData(0, 0, platno.width, platno.height).data;
  let spina = 0;
  let bodu = 0;
  for (let i = 3; i < d.length; i += 4 * 97) {
    bodu++;
    if (d[i] > 40) spina++;
  }
  return spina / bodu;
}

sklo.addEventListener('pointermove', (e) => {
  if (!prevzato) {
    prevzato = true;
    minule = null;
  }
  const r = platno.getBoundingClientRect();
  posun(e.clientX - r.left, e.clientY - r.top);
});
sklo.addEventListener('pointerleave', () => {
  minule = null;
  if (zbyva() < 0.06) document.getElementById('napoveda').textContent = 'Čisto. Teď ta vaše.';
});

// Při změně velikosti se umytá místa jen přenesou do nových rozměrů.
new ResizeObserver(() => {
  if (sklo.clientWidth === sirka && sklo.clientHeight === vyska) return;
  const kopie = document.createElement('canvas');
  kopie.width = platno.width;
  kopie.height = platno.height;
  kopie.getContext('2d').drawImage(platno, 0, 0);
  nastavRozmery();
  ctx.drawImage(kopie, 0, 0, sirka, vyska);
  pripravStirani();
  minule = null;
}).observe(sklo);

nastavRozmery();
napen();
pripravStirani();
sterka.removeAttribute('hidden');
document.getElementById('napoveda').textContent = 'Zkuste to, sklo se dá umýt';
predved();
