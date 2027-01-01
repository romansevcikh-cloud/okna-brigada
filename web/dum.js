// Dům v kalkulačce: rozmístí okna na fasádu podle počtů z kalkulačky. Všechny rozměry jsou v metrech.
const dum = document.getElementById('dum');
const OKRAJ = 0.16; // kousek zdi se stínem kolem okna na obrázku
const ROZMERY = { o1: [0.6, 0.9], o2: [1.2, 1.5], o3: [0.9, 2.2], o4: [3, 2.2] };
const DVERE = ['o3', 'o4']; // sahají k zemi, patří vždycky do přízemí
const NEJVIC = 16; // víc oken by na fasádě bylo moc malých
const MEZERA = 0.5;
const OSY = 4; // kolik sloupců oken má prázdná fasáda
// Od kdy do kdy je na podlaží volná zeď a v jaké výšce začínají nejvyšší okna.
const PATRO = { od: 3.6, do: 12.8, spodek: 3.35, nejvyssi: 1.5 };
const PRIZEMI = { od: 3.6, do: 10.9, spodek: 0.2, nejvyssi: 2.2 };

const podlazi = new Map(); // kam bylo které okno umístěné, aby se při přidání dalšího nestěhovalo
const potreba = (rada) => rada.reduce((soucet, o) => soucet + ROZMERY[o.druh][0] + MEZERA, MEZERA);
const plno = (rada, kde) => potreba(rada) / (kde.do - kde.od);

// Když je oken moc, ubere vždy z toho druhu, kterého je nejvíc. Od každého tak zůstane aspoň jedno.
function vyber(okna) {
  const pocty = okna.map(({ druh, ks }) => ({ druh, ks }));
  while (pocty.reduce((soucet, o) => soucet + o.ks, 0) > NEJVIC) pocty.reduce((a, b) => (b.ks > a.ks ? b : a)).ks--;
  return pocty.flatMap(({ druh, ks }) => Array.from({ length: ks }, (_, i) => ({ druh, klic: `${druh}-${i}` })));
}

function rozdel(kusy) {
  for (const klic of podlazi.keys()) if (!kusy.some((o) => o.klic === klic)) podlazi.delete(klic);
  const rada = (kde) => kusy.filter((o) => podlazi.get(o.klic) === kde);
  for (const druh of ['o4', 'o3', 'o2', 'o1']) {
    for (const { klic } of kusy.filter((o) => o.druh === druh && !podlazi.has(o.klic))) {
      const dolu = DVERE.includes(druh) || plno(rada(PRIZEMI), PRIZEMI) < plno(rada(PATRO), PATRO);
      podlazi.set(klic, dolu ? PRIZEMI : PATRO);
    }
  }
  return [PATRO, PRIZEMI].map((kde) => [rada(kde), kde]);
}

function postav({ klic, druh }, x, z, k) {
  let el = dum.querySelector(`[data-klic="${klic}"]`);
  const [w, h] = ROZMERY[druh];
  if (!el) {
    el = document.createElement('div');
    el.className = `okno-domu hraje ${druh}`;
    el.dataset.klic = klic;
    el.innerHTML = '<div class="stirani"><i></i></div>';
    el.style.cssText = `--w:${w + 2 * OKRAJ};--h:${h + 2 * OKRAJ}`;
    dum.append(el);
  }
  el.style.setProperty('--x', x - OKRAJ * k);
  el.style.setProperty('--z', z - OKRAJ * k);
  el.style.setProperty('--k', k);
}

// Okna jdou zleva v pravidelných sloupcích, horní hrany mají v jedné rovině. Když se nevejdou, celá řada se zmenší.
function rozmisti(rada, kde) {
  const misto = kde.do - kde.od;
  const k = Math.min(1, misto / potreba(rada));
  const sirkaBeznehoOkna = ROZMERY.o2[0];
  const volne = Math.floor((misto - potreba(rada)) / (sirkaBeznehoOkna + MEZERA));
  const prazdne = Math.max(0, Math.min(OSY - rada.length, volne));
  const okna = rada.reduce((soucet, o) => soucet + ROZMERY[o.druh][0] * k, 0) + prazdne * sirkaBeznehoOkna;
  const mezera = (misto - okna) / (rada.length + prazdne + 1);
  let x = kde.od;
  for (const okno of rada) {
    const [w, h] = ROZMERY[okno.druh];
    x += mezera;
    postav(okno, x, kde.spodek + (kde.nejvyssi - h) * k, k);
    x += w * k;
  }
}

export function ukazDum(okna) {
  const kusy = vyber(okna);
  for (const el of dum.querySelectorAll('.okno-domu')) if (!kusy.some((o) => o.klic === el.dataset.klic)) el.remove();
  for (const [rada, kde] of rozdel(kusy)) rozmisti(rada, kde);
}
