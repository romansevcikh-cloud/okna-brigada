// Odešle poptávku na server. Vrátí text chyby, nebo prázdný text, když poptávka odešla.
export async function odesliPoptavku(adresa, pole) {
  const nepovedloSe = 'Poptávku se nepodařilo odeslat.';
  try {
    const res = await fetch(adresa, { method: 'POST', headers: { Accept: 'application/json' }, body: pole });
    const telo = await res.json();
    return telo.ok ? '' : telo.chyba || nepovedloSe;
  } catch {
    return nepovedloSe;
  }
}
