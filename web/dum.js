// Dům v kalkulačce: rozmístí okna na fasádu podle počtů z kalkulačky. Všechny rozměry jsou v metrech.
const dum = document.getElementById('dum');
const OKRAJ = 0.16; // kousek zdi se stínem kolem okna na obrázku
const ROZMERY = { o1: [0.6, 0.9], o2: [1.2, 1.5], o3: [0.9, 2.2], o4: [3, 2.2] };
const NEJVIC = 24; // víc oken by na fasádě nebylo vidět
const PATRO = { od: 3.6, do: 12.8, podlaha: 3.35 };
const PRIZEMI = { od: 3.6, do: 10.9, podlaha: 1 };
const MEZERA = 0.5;

// Dveře a velké prosklení patří do přízemí, okna jdou tam, kde je víc místa.
function rozdel(okna) {
  const patro = [];
  const prizemi = [];
  const plno = (rada, kde) => rada.reduce((s, o) => s + ROZMERY[o.druh][0] + MEZERA, 0) / (kde.do - kde.od);
  for (const druh of ['o4', 'o3', 'o2', 'o1']) {
    for (const okno of okna.filter((o) => o.druh === druh)) {
      const dolu = druh === 'o4' || druh === 'o3' || plno(prizemi, PRIZEMI) < plno(patro, PATRO);
      (dolu ? prizemi : patro).push(okno);
    }
  }
  return [[patro, PATRO], [prizemi, PRIZEMI]];
}

function postav({ klic, druh }, x, z, k) {
  let el = dum.querySelector(`[data-klic="${klic}"]`);
  const [w, h] = ROZMERY[druh];
  if (!el) {
    el = document.createElement('div');
    el.className = `okno-domu nove ${druh}`;
    el.dataset.klic = klic;
    el.innerHTML = '<i class="pena"></i>';
    el.style.cssText = `--w:${w + 2 * OKRAJ};--h:${h + 2 * OKRAJ}`;
    dum.append(el);
  }
  el.style.setProperty('--x', x - OKRAJ * k);
  el.style.setProperty('--z', z - OKRAJ * k);
  el.style.setProperty('--k', k);
}

export function ukazDum(okna) {
  const kusy = okna.flatMap(({ druh, ks }) => Array.from({ length: ks }, (_, i) => ({ druh, klic: `${druh}-${i}` }))).slice(0, NEJVIC);
  const klice = new Set(kusy.map((k) => k.klic));
  for (const el of dum.querySelectorAll('.okno-domu')) if (!klice.has(el.dataset.klic)) el.remove();
  for (const [rada, kde] of rozdel(kusy)) {
    const misto = kde.do - kde.od;
    const sirka = rada.reduce((s, o) => s + ROZMERY[o.druh][0], 0);
    const k = Math.min(1, misto / (sirka + MEZERA * (rada.length + 1)));
    const mezera = (misto - sirka * k) / (rada.length + 1);
    let x = kde.od;
    for (const okno of rada) {
      x += mezera;
      const dvere = okno.druh === 'o3' || okno.druh === 'o4';
      postav(okno, x, dvere ? 0.2 : kde.podlaha + (okno.druh === 'o1' ? 0.6 * k : 0), k);
      x += ROZMERY[okno.druh][0] * k;
    }
  }
}
