// Kalkulačka: z počtu oken spočítá orientační cenu a předá ji do poptávky. Dům vedle kreslí dum.js.
import { ukazDum } from './dum.js';

const $ = (id) => document.getElementById(id);
const kalkulacka = $('kalkulacka');
const sluzba = $('sluzba');
const minimum = Number(kalkulacka.dataset.minimum);
const kc = (n) => `${n.toLocaleString('cs-CZ')} Kč`;

// Ukázkový odhad jde do poptávky, až když ho návštěvník upraví nebo potvrdí tlačítkem.
let potvrzeno = false;

const pocet = (pole) => Math.min(99, Math.max(0, Math.floor(pole.valueAsNumber || 0)));

function spocitej() {
  const strany = kalkulacka.querySelector('[name=strany]:checked');
  const okna = [...kalkulacka.querySelectorAll('li')]
    .map((li) => ({
      ks: pocet(li.querySelector('input')),
      plocha: Number(li.dataset.plocha),
      nazev: li.dataset.nazev,
      druh: li.dataset.druh,
    }))
    .filter((o) => o.ks);
  const plocha = okna.reduce((soucet, o) => soucet + o.ks * o.plocha, 0);
  const cena = Math.round((plocha * strany.dataset.sazba) / 50) * 50;
  return { strany, okna, plocha, cena };
}

function ukaz() {
  const { strany, okna, plocha, cena } = spocitej();
  const castka = `asi ${kc(Math.max(cena, minimum))}`;
  const m2 = `${plocha.toLocaleString('cs-CZ', { maximumFractionDigits: 1 })} m²`;
  // Užší mezera mezi tisíci, ve velkém písmu by obyčejná číslo roztrhla.
  $('castka').textContent = plocha ? castka.replace(/(\d)\s(?=\d)/g, '$1\u202f') : 'Přidejte okno';
  $('vypocet').classList.toggle('minimum', cena < minimum);
  if (!plocha) $('vypocet').textContent = 'Stačí přibližný počet.';
  else if (cena < minimum) $('vypocet').textContent = `Vychází ${m2}, nejmenší zakázka je ${kc(minimum)}.`;
  else $('vypocet').textContent = `${m2} krát ${strany.dataset.sazba} Kč, bez sítí a žaluzií`;

  ukazDum(okna);

  const poslat = potvrzeno && plocha && sluzba.value !== 'Terasa';
  const terasa = sluzba.value === 'Okna i terasa' ? ', terasa podle změření' : '';
  const odhad = `${strany.value}: ${okna.map((o) => `${o.ks}× ${o.nazev}`).join(', ')}, ${castka}${terasa}`;
  $('odhad').hidden = !poslat;
  $('odhad').textContent = odhad;
  $('odhad-pole').value = poslat ? odhad : '';
}

function potvrd() {
  potvrzeno = true;
  // Volbu s terasou kalkulačka oken nepřepisuje.
  if (sluzba.value.startsWith('Okna') && sluzba.value !== 'Okna i terasa') sluzba.value = spocitej().strany.value;
  ukaz();
}

kalkulacka.addEventListener('submit', (e) => e.preventDefault());
kalkulacka.addEventListener('input', potvrd);
kalkulacka.addEventListener('change', (e) => {
  if (e.target.type === 'number') e.target.value = pocet(e.target);
});
kalkulacka.addEventListener('click', (e) => {
  const { krok } = e.target.dataset;
  if (!krok) return;
  const pole = e.target.parentElement.querySelector('input');
  pole.value = pocet(pole) + Number(krok);
  pole.value = pocet(pole);
  potvrd();
});
$('domluvit').addEventListener('click', potvrd);

sluzba.addEventListener('change', () => {
  const volba = [...kalkulacka.elements.strany].find((r) => r.value === sluzba.value);
  if (volba) volba.checked = true;
  ukaz();
});

ukaz();
