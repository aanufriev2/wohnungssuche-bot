// The applicant's profile: profil.json in the repo folder (written by the setup interview, SETUP.md; format: profil.example.json).
// One source for the letters, the form scripts and the scan limits.
//   import { profile } from './profile.mjs'      profile(true) → {} when profil.json does not exist yet
//   node tools/profile.mjs env    → export P_PERSON_FIRSTNAME='…' lines; bash scripts start with: eval "$(node tools/profile.mjs env)"
//   node tools/profile.mjs check  → what is missing or inconsistent (profile, .env logins, docs); exit 0 = ready to run
// Page scripts run by `node br.mjs js` get the same object as the constant ME (ME.person.firstName …).
import fs from 'fs';
import { fileURLToPath } from 'url';
const dir = fileURLToPath(new URL('..', import.meta.url));
export function profile(optional = false) {
  if (!fs.existsSync(dir + 'profil.json')) {
    if (optional) return {};
    console.error('profil.json missing — do the setup interview first (SETUP.md)'); process.exit(2);
  }
  const p = JSON.parse(fs.readFileSync(dir + 'profil.json', 'utf8')), ph = String(p.person?.phone || '').replace(/[^\d+]/g, '');
  if (p.person) { p.person.phoneE164 = ph; p.person.phoneNat = ph.replace(/^\+49|^0/, ''); } // +491701234567 / 1701234567
  // plain = no WBS and every self-disclosure answer is "no"; the rentcard scripts leave those toggles OFF and therefore stop when it is false
  const l = String(p.report?.language || '').toLowerCase(); // "Deutsch" | "English" | "Русский"; older profiles may hold "Russian", "de" …
  p.lang = /^(de|ger)/.test(l) ? 'de' : /^(ru|рус)/.test(l) ? 'ru' : /^en/.test(l) ? 'en' : undefined; // undefined = not chosen yet
  p.plain = !(p.wbs?.has || ['insolvency', 'rentArrears', 'eviction', 'felony'].some(k => p.selfDisclosure?.[k]));
  return p;
}
const flat = (o, pre, out = {}) => {
  for (const [k, v] of Object.entries(o)) {
    if (Array.isArray(v)) continue;
    if (v && typeof v === 'object') flat(v, `${pre}_${k}`, out); else out[`${pre}_${k}`.toUpperCase().replace(/[^A-Z0-9_]/g, '_')] = String(v ?? '');
  }
  return out;
};
// async and not awaited: lib/letter.mjs imports this module, so a top-level await on that import would never settle
if (process.argv[1] && process.argv[1].endsWith('profile.mjs')) (async () => {
  const cmd = process.argv[2];
  if (cmd === 'env') {
    for (const [k, v] of Object.entries(flat(profile(), 'P'))) console.log(`export ${k}='${v.replace(/'/g, `'\\''`)}'`);
  } else if (cmd === 'check') {
    const p = profile(), bad = [], get = path => path.split('.').reduce((o, k) => o?.[k], p);
    for (const k of ['person.salutation', 'person.firstName', 'person.lastName', 'person.email', 'person.phone', 'person.street', 'person.houseNo', 'person.zip',
      'person.city', 'person.birthDate', 'person.birthPlace', 'household.persons', 'household.adults', 'income.net', 'income.max', 'search.kaltMax', 'search.warmMax',
      'search.kaltNear', 'search.warmNear', 'search.m2Min', 'letter.about', 'letter.household', 'letter.viewing', 'letter.signature', 'letter.short',
      'forms.is24', 'forms.immowelt', 'forms.dw', 'forms.everreal'])
      if (get(k) === undefined || get(k) === '') bad.push('missing: ' + k);
    if (!p.lang) bad.push('report.language must be "Deutsch", "English" or "Русский" (SETUP.md "Language")');
    if (!['Herr', 'Frau'].includes(p.person?.salutation)) bad.push('person.salutation must be "Herr" or "Frau"');
    if (!/^\+49\d{9,12}$/.test(p.person?.phoneE164 || '')) bad.push('person.phone must be a German number like "+49 170 1234567"');
    if (p.household && +p.household.persons !== +p.household.adults + +(p.household.children || 0)) bad.push('household.persons ≠ adults + children');
    if (p.search && (+p.search.kaltNear < +p.search.kaltMax || +p.search.warmNear < +p.search.warmMax)) bad.push('search.*Near must be ≥ search.*Max');
    if (p.letter?.short && p.letter.short.length > 180) bad.push(`letter.short has ${p.letter.short.length} chars (max 180: degewo notes field holds 255 incl. one sentence about the flat)`);
    for (const d of p.docs || []) if (!fs.existsSync(dir + d.file)) bad.push('docs: file not found: ' + d.file);
    const env = fs.existsSync(dir + '.env') ? fs.readFileSync(dir + '.env', 'utf8') : '';
    const noLogin = ['IS24', 'WGG', 'IMMOMIO', 'EVERREAL'].filter(s => !new RegExp(`^${s}_EMAIL=\\S+`, 'm').test(env) || !new RegExp(`^${s}_PASSWORD=\\S+`, 'm').test(env));
    if (p.letter?.about) { const { letter } = await import('./lib/letter.mjs'); console.log(`letter: ${letter('die Wohnung …', '').length} chars + first paragraph`); }
    console.log(noLogin.length ? `.env: no login for ${noLogin.join(', ')} (those sites are scanned, sending is skipped)` : '.env: all four logins set');
    console.log(`docs: ${(p.docs || []).length} listed · scan limits: Kalt ≤ ${p.search?.kaltMax} / Warm ≤ ${p.search?.warmMax}, ≥ ${p.search?.m2Min} m², WBS ${p.wbs?.has ? 'ja' : 'nein'}`);
    console.log(bad.length ? 'NOT READY:\n  ' + bad.join('\n  ') : 'PROFILE OK');
    process.exit(bad.length ? 1 : 0);
  } else { console.log('usage: profile.mjs env | check'); process.exit(2); }
})();
