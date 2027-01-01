// Poptávka: odešle formulář na /api/poptavka a ukáže výsledek.
document.getElementById('poptavka').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const tlacitko = form.querySelector('button');
  const stav = document.getElementById('stav');
  tlacitko.disabled = true;
  stav.className = 'stav siroke';
  stav.textContent = 'Odesílám…';
  let chyba = 'Poptávku se nepodařilo odeslat.';
  try {
    const res = await fetch(form.action, { method: 'POST', body: new FormData(form) });
    const telo = await res.json();
    chyba = telo.ok ? '' : telo.chyba;
  } catch {}
  tlacitko.disabled = false;
  if (chyba) {
    stav.classList.add('chyba');
    stav.textContent = `${chyba} Můžete to zkusit znovu, nebo mi zavolejte. Co jste vyplnili, zůstalo ve formuláři.`;
    return;
  }
  form.reset();
  stav.textContent = 'Mám to, děkuju. Zavolám vám a domluvíme den.';
});
