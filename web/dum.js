// Dům v kalkulačce: rozmístí okna na fasádu podle počtů z kalkulačky. Všechny rozměry jsou v metrech.
const dum = document.getElementById('dum');
const OKRAJ = 0.16; // kousek zdi se stínem kolem okna na obrázku
const ROZMERY = { o1: [0.6, 0.9], o2: [1.2, 1.5], o3: [0.9, 2.2], o4: [3, 2.2] };
const DVERE = ['o3', 'o4']; // sahají k zemi, patří vždycky do přízemí
const NEJVIC = 16; // víc oken by na fasádě bylo nepřehledných
const NEJMENSI = 0.55; // víc už se okna nezmenší, přebytečná se nenakreslí
const MEZERA = 0.25; // nejmenší zeď mezi okny
const OSY = 4; // kolik sloupců oken má prázdná fasáda
// Od kdy do kdy je na podlaží volná zeď a v jaké výšce začínají nejvyšší okna.
const PATRO = { od: 3.4, do: 12.8, spodek: 3.35, nejvyssi: 1.5 };
const PRIZEMI = { od: 3.4, do: 10.95, spodek: 0.2, nejvyssi: 2.2 };

const podlazi = new Map(); // kam bylo které okno umístěné, aby se při přidání dalšího nestěhovalo
const potreba = (rada) => rada.reduce((soucet, o) => soucet + ROZMERY[o.druh][0] + MEZERA, MEZERA);
const plno = (rada, kde) => potreba(rada) / (kde.do - kde.od);

const vsechna = (okna) =>
  okna.flatMap(({ druh, ks }) =>
    Array.from({ length: Math.min(ks, NEJVIC) }, (_, i) => ({ druh, klic: `${druh}-${i}` })),
  );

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

const meritko = (patra) => Math.min(1, ...patra.map(([rada, kde]) => 1 / plno(rada, kde)));

// Když je oken moc, ubírá v plnějším podlaží z toho druhu, který tam zabírá nejvíc. Od každého aspoň jedno zůstane.
function vejdeSe(okna) {
  let kusy = vsechna(okna);
  for (;;) {
    const patra = rozdel(kusy);
    if (kusy.length <= NEJVIC && meritko(patra) >= NEJMENSI) return patra;
    const [rada] = patra.reduce((a, b) => (plno(...b) > plno(...a) ? b : a));
    const pocet = (druh, kde) => kde.filter((o) => o.druh === druh).length;
    const zabira = (o) => (pocet(o.druh, kusy) > 1 ? pocet(o.druh, rada) * ROZMERY[o.druh][0] : 0);
    const navic = rada.reduce((a, b) => (zabira(b) >= zabira(a) ? b : a));
    kusy = kusy.filter((o) => o !== navic);
  }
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

// Kolik zdi zbývá mezi okny, když se na podlaží rozmístí rovnoměrně.
function rozestup([rada, kde], k) {
  const misto = kde.do - kde.od;
  const volne = Math.floor((misto - potreba(rada) * k) / (ROZMERY.o2[0] + MEZERA));
  const prazdne = Math.max(0, Math.min(OSY - rada.length, volne));
  const okna = rada.reduce((soucet, o) => soucet + ROZMERY[o.druh][0] * k, 0) + prazdne * ROZMERY.o2[0];
  return (misto - okna) / (rada.length + prazdne + 1);
}

// Obě podlaží mají stejné měřítko a dokud je místo, i rozestupy, takže okna stojí pod sebou. Horní hrany jsou v rovině.
function rozmisti(patra) {
  const k = meritko(patra);
  const spolecna = Math.min(...patra.map((p) => rozestup(p, k)));
  for (const [rada, kde] of patra) {
    const mezera = k < 1 ? rozestup([rada, kde], k) : spolecna;
    let x = kde.od + mezera;
    for (const okno of rada) {
      const [w, h] = ROZMERY[okno.druh];
      postav(okno, x, kde.spodek + (kde.nejvyssi - h) * k, k);
      x += w * k + mezera;
    }
  }
}

export function ukazDum(okna) {
  const patra = vejdeSe(okna);
  for (const el of dum.querySelectorAll('.okno-domu')) if (!podlazi.has(el.dataset.klic)) el.remove();
  rozmisti(patra);
}
