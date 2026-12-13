// The letters in one place (CLAUDE.md §6); the fixed paragraphs come from profil.json › letter (written at setup).
// Used by tools/letter.mjs, tools/is24/mk.mjs, tools/adler_letter.js, tools/apply.mjs.
import { profile } from '../profile.mjs';
// p1 = the NEW first paragraph about this flat; d = move-in phrase: "1. Dezember" (a date) | "" (sofort / date passed) | "flex" (no date in the ad)
export function letter(p1, d = '') {
  const L = profile().letter;
  const ein = d === 'flex' ? 'Beim Einzugstermin bin ich völlig flexibel und richte mich gern nach Ihnen.'
    : d ? `Der ${d} passt mir sehr gut; ein früherer oder späterer Termin wäre aber ebenso möglich.`
    : 'Einziehen könnte ich sofort – ich bin völlig frei in der Terminwahl.';
  return ['Sehr geehrte Damen und Herren,', p1, L.about, L.household, `${ein} ${L.viewing}`, L.extra, `Viele Grüße\n${L.signature}`].filter(Boolean).join('\n\n');
}
// degewo notes field (max 255 chars): one sentence about the flat + the fixed tail letter.short (≤ 180 chars)
export const shortLetter = sentence => `${sentence} ${profile().letter.short}`;

const MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const p2 = n => String(n).padStart(2, '0');
// frei = the listing's "frei ab": "DD.MM.YYYY" | "sofort" | "" (unknown). Returns the letter phrase and the date for date fields
// (§6: past or sofort → next 1st of the month; unknown → next 1st of the month as well).
export function moveIn(frei = '', today = new Date()) {
  const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const next1 = new Date(t0.getFullYear(), t0.getMonth() + 1, 1);
  const m = String(frei).match(/(\d{1,2})\.(\d{1,2})\.(\d{2,4})/);
  let dt = null, phrase;
  if (m) { const y = +m[3] < 100 ? 2000 + +m[3] : +m[3]; dt = new Date(y, +m[2] - 1, +m[1]); }
  if (dt && dt > t0) phrase = `${dt.getDate()}. ${MON[dt.getMonth()]}`;
  else { phrase = dt || /sofort|bezugsfrei|ab sofort/i.test(frei) ? '' : 'flex'; dt = next1; }
  return { phrase, date: dt, de: `${p2(dt.getDate())}.${p2(dt.getMonth() + 1)}.${dt.getFullYear()}`,
    us: `${p2(dt.getMonth() + 1)}/${p2(dt.getDate())}/${dt.getFullYear()}`, days: Math.round((dt - t0) / 864e5) };
}
