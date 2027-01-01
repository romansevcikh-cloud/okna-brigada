// Okno v úvodu: na skle je pěna (plátno) a stěrka ji stírá. Levé křídlo umyje sama, pravé nechá návštěvníkovi.
import { azBudeVidet } from './zobrazeni.js';

const sklo = document.getElementById('sklo');
const platno = document.getElementById('pena');
const sterka = document.getElementById('sterka');
const napoveda = document.getElementById('napoveda');
const ctx = platno.getContext('2d', { willReadFrequently: true });
const klid = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Svislý tah prstem posouvá stránku, na dotyku se proto stírá do strany.
const dotyk = matchMedia('(pointer: coarse)').matches;

const KRIDLA = [
  [0, 0.4676],
  [0.5324, 1],
]; // kde na šířku začíná a končí sklo každého křídla (stejně --kridla v uvod.css)
const GUMA = 0.916; // šířka gumy proti šířce obrázku stěrky
const VYSKA_STERKY = 620 / 900; // poměr stran obrázku stěrky
const OSA_GUMY = 0.097; // kde na výšku obrázku je guma
const HOTOVO = 0.09; // zbytek pěny, který se už bere jako umyté okno

// Tahy ukázky: odkud kam, v podílech šířky a výšky skla.
const TAHY = dotyk
  ? [0.17, 0.5, 0.83].map((y) => ({ od: [0, y], kam: [KRIDLA[0][1], y] }))
  : [0.116, 0.352].map((x) => ({ od: [x, 0], kam: [x, 1] }));
const UHEL_TAHU = dotyk ? -Math.PI / 2 : 0;
const ODPOCINEK = [0.77, 0.3]; // tady stěrka po ukázce čeká na návštěvníka

let sirka, vyska, delka;
let minule; // poslední poloha gumy na skle, null = stěrka je zvednutá
let uhel = UHEL_TAHU; // natočení stěrky, 0 = rukojeť míří dolů
let prevzato = false;

// Plátno má velikost okna krát hustota displeje, kreslí se ale v bodech stránky.
function nastavRozmery() {
  sirka = sklo.clientWidth;
  vyska = sklo.clientHeight;
  const hustota = Math.min(devicePixelRatio, 2);
  platno.width = sirka * hustota;
  platno.height = vyska * hustota;
  ctx.scale(hustota, hustota);
  delka = dotyk ? vyska * 0.36 : sirka * 0.2453; // tři tahy přes výšku, nebo dva přes šířku křídla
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

function umisti(x, y) {
  const w = delka / GUMA;
  sterka.style.transform = `translate(${x - w / 2}px, ${y - w * VYSKA_STERKY * OSA_GUMY}px) rotate(${uhel}rad)`;
}

// Setře plochu mezi minulou a novou polohou gumy.
function setri(x, y) {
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
}

// Rukojeť se natáčí po směru tahu, jako když stěrku vede ruka.
function natoc(dx, dy) {
  const krok = Math.hypot(dx, dy);
  if (krok < 1) return;
  const rozdil = Math.atan2(dy, dx) - Math.PI / 2 - uhel;
  uhel += Math.atan2(Math.sin(rozdil), Math.cos(rozdil)) * Math.min(1, krok / 60);
}

// Ukázka se skládá z tahů po skle a přesunů, při kterých je stěrka zvednutá.
function sestavUseky() {
  const useky = [];
  for (const [i, { od, kam }] of TAHY.entries()) {
    useky.push({ od, kam, ms: 900, stira: true });
    useky.push({ od: kam, kam: TAHY[i + 1]?.od ?? ODPOCINEK, ms: 480, stira: false });
  }
  return useky;
}

const zpomal = (t) => 1 - (1 - t) ** 2.2;
const rozjedAZastav = (t) => t * t * (3 - 2 * t);

function predved() {
  const useky = sestavUseky();
  let zacatek = performance.now() + 400;
  requestAnimationFrame(function krok(ted) {
    if (prevzato) return;
    const [usek] = useky;
    const t = Math.min(1, Math.max(0, ted - zacatek) / usek.ms);
    const e = usek.stira ? zpomal(t) : rozjedAZastav(t);
    const x = (usek.od[0] + (usek.kam[0] - usek.od[0]) * e) * sirka;
    const y = (usek.od[1] + (usek.kam[1] - usek.od[1]) * e) * vyska;
    sterka.classList.toggle('zvednuta', !usek.stira && t < 1);
    if (usek.stira) {
      if (!minule) setri(usek.od[0] * sirka, usek.od[1] * vyska); // tah začíná přesně u kraje skla
      setri(x, y);
    } else if (useky.length === 1) uhel = UHEL_TAHU * (1 - e);
    umisti(x, y);
    if (t === 1) {
      minule = null;
      useky.shift();
      zacatek = ted;
    }
    if (useky.length) requestAnimationFrame(krok);
  });
}

// Při omezeném pohybu je levé křídlo umyté rovnou.
function umyjHned() {
  for (const { od, kam } of TAHY) {
    minule = null;
    setri(od[0] * sirka, od[1] * vyska);
    setri(kam[0] * sirka, kam[1] * vyska);
  }
  minule = null;
  uhel = 0;
  umisti(ODPOCINEK[0] * sirka, ODPOCINEK[1] * vyska);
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

let kontrolaV = 0;
function zkontroluj(cas) {
  if (cas - kontrolaV < 150) return;
  kontrolaV = cas;
  if (zbyva() > HOTOVO) return;
  sklo.classList.add('cisto');
  napoveda.textContent = 'Čisto. Teď ta vaše.';
}

sklo.addEventListener('pointerenter', () => {
  prevzato = true;
  minule = null;
  // Stěrka ke kurzoru doklouže, neskočí.
  sterka.classList.remove('zvednuta');
  sterka.classList.add('prebira');
  setTimeout(() => sterka.classList.remove('prebira'), 160);
});
sklo.addEventListener('pointermove', (e) => {
  if (sklo.classList.contains('cisto')) return;
  const r = platno.getBoundingClientRect();
  const [x, y] = [e.clientX - r.left, e.clientY - r.top];
  if (minule) natoc(x - minule.x, y - minule.y);
  setri(x, y);
  umisti(x, y);
  zkontroluj(e.timeStamp);
});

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
nastavRozmery();
napen(pena);
pripravStirani();
umisti(TAHY[0].od[0] * sirka, TAHY[0].od[1] * vyska);
if (klid) umyjHned();
sterka.hidden = false;
sklo.classList.add('kresli'); // pěnu z CSS nahradí plátno
napoveda.textContent = dotyk ? 'Pravé křídlo umyjte prstem do strany.' : 'Pravé křídlo si zkuste umýt sami.';
new ResizeObserver(prekresli).observe(sklo);
if (!klid) azBudeVidet(sklo, predved, 0.5);
