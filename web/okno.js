// Okno v úvodu: na skle je pěna (plátno) a stěrka ji stírá. Levé křídlo umyje sama, pravé nechá návštěvníkovi.
const sklo = document.getElementById('sklo');
const platno = document.getElementById('pena');
const sterka = document.getElementById('sterka');
const napoveda = document.getElementById('napoveda');
const ctx = platno.getContext('2d', { willReadFrequently: true });
const klid = matchMedia('(prefers-reduced-motion: reduce)').matches;
const KRIDLA = [[0, 0.4676], [0.5324, 1]]; // kde na šířku začíná a končí sklo každého křídla
const GUMA = 0.916; // šířka gumy proti šířce obrázku stěrky
let sirka, vyska, delka, minule;
let uhel = 0; // natočení stěrky, 0 = rukojeť míří dolů

// Plátno má velikost okna krát hustota displeje, kreslí se ale v bodech stránky.
function nastavRozmery() {
  sirka = sklo.clientWidth;
  vyska = sklo.clientHeight;
  const hustota = Math.min(devicePixelRatio, 2);
  platno.width = sirka * hustota;
  platno.height = vyska * hustota;
  ctx.scale(hustota, hustota);
  delka = sirka * 0.2453; // dva tahy na jedno křídlo
  sterka.style.width = `${delka / GUMA}px`;
}

function napen(pena) {
  ctx.beginPath();
  for (const [a, b] of KRIDLA) ctx.rect(a * sirka, 0, (b - a) * sirka, vyska);
  ctx.save();
  ctx.clip();
  const m = Math.max(sirka / pena.width, vyska / pena.height);
  ctx.drawImage(pena, 0, 0, pena.width * m, pena.height * m);
  ctx.restore();
}

function pripravStirani() {
  ctx.globalCompositeOperation = 'destination-out';
  ctx.lineWidth = 3;
}

function posun(x, y) {
  const dx = (Math.cos(uhel) * delka) / 2;
  const dy = (Math.sin(uhel) * delka) / 2;
  const ted = { ax: x - dx, ay: y - dy, bx: x + dx, by: y + dy, x, y };
  if (minule) {
    ctx.beginPath();
    ctx.moveTo(minule.ax, minule.ay);
    ctx.lineTo(minule.bx, minule.by);
    ctx.lineTo(ted.bx, ted.by);
    ctx.lineTo(ted.ax, ted.ay);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  minule = ted;
  const w = delka / GUMA;
  sterka.style.transform = `translate(${x - w / 2}px, ${y - w * (620 / 900) * 0.097}px) rotate(${uhel}rad)`;
}

// Rukojeť se natáčí po směru tahu, jako když stěrku vede ruka.
function natoc(dx, dy) {
  const krok = Math.hypot(dx, dy);
  if (krok < 1) return;
  const rozdil = Math.atan2(dy, dx) - Math.PI / 2 - uhel;
  uhel += Math.atan2(Math.sin(rozdil), Math.cos(rozdil)) * Math.min(1, krok / 60);
}

// Ukázka: dva svislé tahy přes levé křídlo.
const TAHY = [0.116, 0.352];
const TAH = 900;
const PRESUN = 350;
let prevzato = false;
function predved() {
  if (klid) {
    for (const x of TAHY) {
      minule = null;
      posun(x * sirka, 0);
      posun(x * sirka, vyska);
    }
    sterka.hidden = true;
    return;
  }
  const start = performance.now() + 500;
  let posledni = -1;
  requestAnimationFrame(function krok(ted) {
    if (prevzato) return;
    const cas = Math.max(0, ted - start);
    const i = Math.floor(cas / (TAH + PRESUN));
    if (i >= TAHY.length) {
      minule = null;
      posun(0.77 * sirka, vyska * 0.3);
      minule = null;
      return;
    }
    const t = Math.min(1, (cas - i * (TAH + PRESUN)) / TAH);
    if (i !== posledni) {
      minule = null;
      posun(TAHY[i] * sirka, 0);
    }
    posledni = i;
    posun(TAHY[i] * sirka, vyska * (1 - (1 - t) ** 2.2));
    requestAnimationFrame(krok);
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

function zkontroluj() {
  minule = null;
  if (sklo.classList.contains('cisto') || zbyva() > 0.05) return;
  ctx.clearRect(0, 0, sirka, vyska);
  ctx.fillRect(0, 0, sirka, vyska);
  sklo.classList.add('cisto');
  sterka.style.opacity = 0;
  napoveda.textContent = 'Čisto. Teď ta vaše.';
}

sklo.addEventListener('pointermove', (e) => {
  if (!prevzato) {
    prevzato = true;
    minule = null;
    sterka.hidden = false;
  }
  const r = platno.getBoundingClientRect();
  const [x, y] = [e.clientX - r.left, e.clientY - r.top];
  if (minule) natoc(x - minule.x, y - minule.y);
  posun(x, y);
});
sklo.addEventListener('pointerleave', zkontroluj);
sklo.addEventListener('pointerup', zkontroluj);

// Při změně velikosti se umytá místa jen přenesou do nových rozměrů.
function prekresli() {
  if (sklo.clientWidth === sirka && sklo.clientHeight === vyska) return;
  const kopie = document.createElement('canvas');
  kopie.width = platno.width;
  kopie.height = platno.height;
  kopie.getContext('2d').drawImage(platno, 0, 0);
  nastavRozmery();
  ctx.drawImage(kopie, 0, 0, sirka, vyska);
  pripravStirani();
  minule = null;
}

const pena = new Image();
pena.src = 'obrazky/pena.webp';
await Promise.all([pena.decode(), sterka.decode()]);
document.documentElement.classList.add('js');
nastavRozmery();
napen(pena);
pripravStirani();
sterka.hidden = false;
napoveda.textContent = 'Pravé křídlo si zkuste umýt sami.';
new ResizeObserver(prekresli).observe(sklo);
predved();
