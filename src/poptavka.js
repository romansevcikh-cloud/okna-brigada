// Obsah poptávky: kontrola polí z formuláře a e-mail, který z nich vznikne.
const POLE = { jmeno: 80, telefon: 30, ulice: 120, sluzba: 60, odhad: 250, poznamka: 1000 };

// České číslo má přesně 9 číslic, s předvolbou i bez ní. Cizí musí začínat předvolbou.
// Stejný výraz je v atributu pattern ve formuláři, shodu hlídá test.
export const TELEFON = String.raw`((\+|00)?\s*420[\s\-.\/]*)?(\d[\s\-.\/]*){9}|(\+|00)(?!\s*420)(\s*[\s\-.\/\(\)]*\d){8,15}`;
const telefonRe = new RegExp(`^(?:${TELEFON})$`, 'v');

export function zkontroluj(form) {
  const data = {};
  for (const [pole, max] of Object.entries(POLE)) {
    const v = form.get(pole);
    // Prohlížeč počítá konec řádku jako jeden znak, ale posílá dva.
    data[pole] = typeof v === 'string' ? v.replaceAll('\r\n', '\n').trim().slice(0, max) : '';
  }
  if (!data.jmeno) return { chyba: 'Napište prosím jméno.' };
  if (!telefonRe.test(data.telefon)) return { chyba: 'Zkontrolujte prosím telefon, má mít 9 číslic.' };
  if (!data.ulice) return { chyba: 'Napište prosím ulici.' };
  // Skryté pole vyplní robot, ale občas i správce hesel. Poptávka se proto nezahodí, jen se označí.
  data.moznaRobot = Boolean(form.get('past'));
  return { data };
}

export const zprava = (data, komu) => ({
  // Z adresy resend.dev jde psát jen na e-mail majitele účtu Resend, což tady stačí.
  from: 'Poptávka z webu <onboarding@resend.dev>',
  to: [komu],
  subject: `${data.moznaRobot ? '[možná robot] ' : ''}Okna: ${data.jmeno}, ${data.ulice}`.replace(/\s+/g, ' '),
  text: [
    `Jméno: ${data.jmeno}`,
    `Telefon: ${data.telefon}`,
    `Ulice: ${data.ulice}`,
    `Chce: ${data.sluzba || 'neuvedeno'}`,
    `Odhad z kalkulačky: ${data.odhad || 'nepočítal'}`,
    `Poznámka: ${data.poznamka || 'žádná'}`,
  ].join('\n'),
});
