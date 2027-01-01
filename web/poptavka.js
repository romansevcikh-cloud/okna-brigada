// Poptávka: zkontroluje formulář, odešle ho na /api/poptavka a ukáže výsledek.
import { odesliPoptavku } from './odeslani.js';
import { telefonOk } from './telefon.js';

const form = document.getElementById('poptavka');
const tlacitko = form.querySelector('button');
const hotovo = document.getElementById('hotovo');
const chyba = document.getElementById('chyba');

form.noValidate = true; // chyby vypisuje stránka sama, bez skriptu je hlídá prohlížeč

function oznac(pole) {
  if (pole.name === 'telefon') pole.setCustomValidity(telefonOk(pole.value) ? '' : 'neúplné číslo');
  pole.setAttribute('aria-invalid', String(!pole.validity.valid));
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const povinna = [...form.querySelectorAll('[required]')];
  for (const pole of povinna) {
    pole.value = pole.value.trim();
    oznac(pole);
  }
  const spatne = povinna.find((pole) => !pole.validity.valid);
  if (spatne) {
    spatne.focus();
    return;
  }

  chyba.hidden = true;
  tlacitko.disabled = true;
  tlacitko.textContent = 'Odesílám…';
  const text = await odesliPoptavku(form.action, new FormData(form));
  tlacitko.disabled = false;
  tlacitko.textContent = 'Domluvit termín';

  if (text) {
    document.getElementById('chyba-text').textContent = text;
    chyba.hidden = false;
    tlacitko.focus({ preventScroll: true }); // vypnuté tlačítko o fokus přišlo
  } else {
    form.hidden = true;
    document.getElementById('kontakt-hlava').hidden = true;
    hotovo.hidden = false;
    hotovo.focus({ preventScroll: true });
    hotovo.scrollIntoView({ block: 'center' });
  }
});

// Označená chyba zmizí, jakmile ji člověk opraví.
form.addEventListener('input', (e) => {
  if (e.target.getAttribute('aria-invalid') === 'true') oznac(e.target);
});
