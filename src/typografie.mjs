// Česká typografie: jednopísmenné předložky a spojky (k, s, v, z, o, u, a, i) nesmí zůstat na konci řádku.
// Mezeru za nimi nahradí pevnou mezerou – jen v textu (ne ve skriptech, stylech a atributech).
// Převzato z webu Primajoga (src/lib/typografie.mjs).
const NBSP_RE = /(^|[\s(„>])([ksvzouaiKSVZOUAI])[ \t\n\r]+(?=\S)/g;
// Číslo se nesmí oddělit od slova, které za ním následuje („3 večery“, „21 cviků“),
// a pomlčka nesmí začínat řádek („seminář – 3 večery“).
const CISLO_RE = /(\d)[ \t\n\r]+(?=\p{L})/gu;
const POMLCKA_RE = /(\S)[ \t\n\r]+–(?=[ \t\n\r])/g;
// Tisíce („3 100 Kč“) a rozsahy („11:00–17:00“) se nesmí rozdělit na dva řádky.
const TISICE_RE = /(\d) (?=\d{3}(?!\d))/g;
const ROZSAH_RE = /(\d)–(?=\d)/g;
const NBSP = '\u00a0';
const fixText = (t) =>
  t
    .replace(NBSP_RE, `$1$2${NBSP}`)
    .replace(NBSP_RE, `$1$2${NBSP}`)
    .replace(CISLO_RE, `$1${NBSP}`)
    .replace(POMLCKA_RE, `$1${NBSP}–`)
    .replace(TISICE_RE, `$1${NBSP}`)
    .replace(ROZSAH_RE, '$1\u2060–\u2060');

export function fixHtml(html) {
  let skip = false;
  return html
    .split(/(<[^>]+>)/)
    .map((part) => {
      if (part.startsWith('<')) {
        if (/^<(script|style|textarea)\b/i.test(part)) skip = true;
        else if (/^<\/(script|style|textarea)>/i.test(part)) skip = false;
        return part;
      }
      return skip ? part : fixText(part);
    })
    .join('');
}
