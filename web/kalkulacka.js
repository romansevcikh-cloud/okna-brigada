// Kalkulačka: z počtu oken spočítá orientační cenu a předá ji do poptávky.
const $ = (id) => document.getElementById(id);
const kc = (n) => `${n.toLocaleString('cs-CZ')} Kč`;
const kalk = $('kalkulacka');

function spocitej() {
  const strany = kalk.querySelector('[name=strany]:checked');
  let plocha = 0;
  const popis = [];
  for (const li of kalk.querySelectorAll('li')) {
    const ks = Math.min(99, Math.max(0, Math.floor(li.querySelector('input').valueAsNumber || 0)));
    plocha += ks * li.dataset.plocha;
    if (ks) popis.push(`${ks}× ${li.dataset.nazev}`);
  }
  const minimum = Number(kalk.dataset.minimum);
  const cena = Math.round((plocha * strany.dataset.sazba) / 50) * 50;
  const castka = `asi ${kc(Math.max(cena, minimum))}`;
  const m2 = plocha.toLocaleString('cs-CZ', { maximumFractionDigits: 1 });
  $('castka').textContent = plocha ? castka : 'Přidejte okno';
  $('vypocet').textContent = !plocha
    ? 'Stačí přibližný počet.'
    : cena < minimum
      ? `Vychází ${m2} m², nejmenší zakázka je ${kc(minimum)}.`
      : `${m2} m² oken krát ${strany.dataset.sazba} Kč, zaokrouhleno`;
  return plocha ? { text: `${popis.join(', ')}, ${strany.value}, ${castka}`, strany: strany.value } : null;
}

// Ukázkový odhad se do poptávky přenese, až když ho návštěvník upraví nebo potvrdí tlačítkem.
function zmena() {
  const odhad = spocitej();
  $('odhad').hidden = !odhad;
  $('odhad').textContent = odhad ? `Váš odhad: ${odhad.text}` : '';
  $('odhad-pole').value = odhad ? odhad.text : '';
  if (odhad) $('sluzba').value = `Okna ${odhad.strany}`;
}

kalk.addEventListener('submit', (e) => e.preventDefault());
kalk.addEventListener('input', zmena);
kalk.addEventListener('click', (e) => {
  const krok = e.target.dataset.krok;
  if (!krok) return;
  const pole = e.target.parentElement.querySelector('input');
  if (krok > 0) pole.stepUp();
  else pole.stepDown();
  zmena();
});
$('domluvit').addEventListener('click', zmena);
spocitej();
