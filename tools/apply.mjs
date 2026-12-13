// One entry point for applications: duplicate/ignore check → site script → one RESULT line → "+" record. Logs go to .work/apply.log.
//   node tools/apply.mjs info <url>                         → compact listing facts (address, prices, floor, frei ab, flags, description)
//   node tools/apply.mjs <site> <id> --addr "<Street Nr, Bezirk …>" [options]
// Sites (id = what goes into "+"):
// The applicant's data, the fixed letter paragraphs and the form answers come from profil.json (tools/profile.mjs).
//   degewo    <num W1140-…>        --short "<one sentence ≤ 70 chars about the flat>"
//   dw        <wrk_id>             --p1 "…" --path "<detail path from the scan, /mieten/…>" [--frei]
//   howoge    <1771-12918-7>       (no letter; afterwards the DOI mail must be opened — recipes/howoge.md)
//   is24      <Scout-ID>           --p1 "…" [--frei]          (slow mode built in; max 8 per run, one after another)
//   immowelt  <Online-ID>          --p1 "…" --url <exposé url> [--frei] [--move "<3 Monate"]
//   sul       <1001/6218/00065>    --p1 "…" --warm <€> [--frei]   (Stadt und Land)
//   gewobag   <0100-01114-0902-0324> --p1 "…" [--url <wohnungshelden form url>] [--dry]
//   berlinovo <3023-2114-75>       [--dry]                   (no letter field)
//   neuesberlin <1/A/B/C>          --p1 "…" [--dry]
//   adler     <listing id>         --p1 "…" --uuid <EverReal uuid> [--frei]   (+ rentcard Finalize when --addr is given)
//   everreal  <key>                --p1 "…" --src RENTCARD|IMMOWELT|… [--frei]   (tab must already be on the EverReal step1 form)
// --p1 = the NEW first paragraph (§6; starts lowercase, "die 2-Zimmer-Wohnung …"); the rest of the letter is added here.
// --frei = the listing's "frei ab" (DD.MM.YYYY | sofort); sets the letter's Einzug sentence and the date fields. Missing = "flexibel".
// --force = apply although check.mjs found the ADDRESS (clearly another flat; say so in the report); an id hit always stops.
// --no-record = do not write "+" (e.g. a test). Exit 0 = OK, 1 = failed/unclear (→ "?" or report), 3 = skipped (DUP/IGNORED/ADDR-SEEN).
import fs from 'fs';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { appliedIndex } from './check.mjs';
import { moveIn } from './lib/letter.mjs';
import { profile } from './profile.mjs';
const dir = fileURLToPath(new URL('..', import.meta.url)); process.chdir(dir);
const W = dir + '.work', LOG = W + '/apply.log'; fs.mkdirSync(W, { recursive: true });
const argv = process.argv.slice(2), pos = [], o = {};
for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (a.startsWith('--')) { const k = a.slice(2); if (['dry', 'force', 'no-record'].includes(k)) o[k] = true; else o[k] = argv[++i]; } else pos.push(a); }
const [site, id] = pos;
const log = s => fs.appendFileSync(LOG, s + '\n');
const sh = (args, timeoutMin = 15) => {
  log(`\n=== ${new Date().toISOString()} ${args.join(' ').slice(0, 300)}`);
  const r = spawnSync(args[0], args.slice(1), { encoding: 'utf8', timeout: timeoutMin * 60000, maxBuffer: 1 << 24 });
  const out = (r.stdout || '') + (r.stderr || '') + (r.error ? '\nERROR ' + r.error.message : ''); log(out); return out;
};
const br = (...a) => sh(['node', 'br.mjs', ...a], 3);

if (site === 'info') {
  if (!id) { console.log('usage: apply.mjs info <url>'); process.exit(2); }
  br('nav', id, '4000'); console.log(br('js', 'tools/info.js').trim().replace(/^"|"$/g, '').replace(/\\n/g, '\n')); process.exit(0);
}
const S = {
  degewo: { src: 'DEGEWO', need: ['short'] },
  dw: { src: 'DEUTSCHE WOHNEN', need: ['p1', 'path'] },
  howoge: { src: 'HOWOGE', need: [] },
  is24: { src: 'IMMOSCOUT', need: ['p1'] },
  immowelt: { src: 'IMMOWELT', need: ['p1', 'url'] },
  sul: { src: 'STADT UND LAND', need: ['p1', 'warm'] },
  gewobag: { src: 'GEWOBAG', need: ['p1'] },
  berlinovo: { src: 'BERLINOVO', need: [] },
  neuesberlin: { src: 'NEUES BERLIN', need: ['p1'] },
  adler: { src: 'ADLER', need: ['p1', 'uuid'] },
  everreal: { src: o.src, need: ['p1', 'src'] },
}[site];
const miss = S ? S.need.filter(k => !o[k]) : [];
if (!S || !id || miss.length) { console.log(`usage: see the header of tools/apply.mjs${miss.length ? ' — missing --' + miss.join(' --') : ''}`); process.exit(2); }
if (site === 'degewo' && o.short.length > 70) { console.log(`RESULT ${site} ${id} SHORT-TOO-LONG ${o.short.length} > 70`); process.exit(1); }
if (o.p1 && !/^[a-zäöü]/.test(o.p1)) { console.log(`RESULT ${site} ${id} P1-MUST-START-LOWERCASE ("die 2-Zimmer-Wohnung …")`); process.exit(1); }

// 1. duplicate / ignore guard (CLAUDE.md §5.1)
const AP = appliedIndex(), idHits = AP.find(id), adHits = o.addr ? AP.find(o.addr.split(',')[0]) : [];
const ig = [...idHits, ...adHits].find(h => h.startsWith('ignore'));
if (ig) { console.log(`RESULT ${site} ${id} IGNORED ${ig}`); process.exit(3); }
if (idHits.length) { console.log(`RESULT ${site} ${id} DUP ${idHits[0]}`); process.exit(3); }
if (adHits.length && !o.force) { console.log(`RESULT ${site} ${id} ADDR-SEEN ${adHits[0]}\n  → same flat: skip; clearly another flat: rerun with --force (report it as an address applied to before)`); process.exit(3); }

// 2. letter + dates
const mi = moveIn(o.frei || ''), key = site === 'sul' ? encodeURIComponent(id) : id, L = `${W}/letters.json`;
fs.writeFileSync(L, JSON.stringify({ [key]: site === 'degewo' ? o.short : [o.p1 || '', mi.phrase] }));
const wh = c => `https://app.wohnungshelden.de/public/listings/${encodeURIComponent(id.replace(/-/g, '/'))}/application?c=${c}`;
const run = {
  degewo: () => ['bash', 'tools/degewo/apply.sh', L, id, W],
  dw: () => ['bash', 'tools/dw/apply.sh', L, id, o.path, W],
  howoge: () => ['bash', 'tools/howoge/apply.sh', id],
  is24: () => ['bash', 'tools/is24/send.sh', L, id, W],
  immowelt: () => ['bash', 'tools/immowelt/apply.sh', L, id, o.url, W, o.move || (mi.days > 21 && mi.phrase && mi.phrase !== 'flex' ? '<3 Monate' : 'So bald wie möglich')],
  sul: () => ['bash', 'tools/stadtundland/apply.sh', L, key, mi.de, W, +o.warm <= 0.35 * profile().income.max ? 'Ja' : 'Nein'],
  gewobag: () => ['bash', 'tools/wohnungshelden/apply.sh', L, id, o.url || wh('78f041a8-0c9d-45ba-b290-e1e366cf2e27'), W, o.dry ? 'dry' : ''],
  berlinovo: () => ['bash', 'tools/wohnungshelden/apply.sh', L, 'none', o.url || wh('6cd678f5-036a-44fa-970f-65224c4d4506'), W, o.dry ? 'dry' : ''],
  neuesberlin: () => ['bash', 'tools/wohnungshelden/apply.sh', L, id, o.url || `https://app.wohnungshelden.de/public/listings/${encodeURIComponent(id)}/application?c=aaa23b8f-275f-49b5-9bac-9781c82f69a7`, W, o.dry ? 'dry' : ''],
  adler: () => ['bash', 'tools/adler_apply.sh', id, o.uuid, mi.us, L],
  everreal: () => ['bash', 'tools/everreal_step1.sh', id, L, mi.us],
}[site]().filter(x => x !== '');

// 3. run the site script, keep only its RESULT line (+ a few diagnostic lines when it fails)
const out = sh(run), lines = out.trim().split('\n'), res = [...lines].reverse().find(l => l.startsWith('RESULT')) || 'RESULT (none) ' + (lines.at(-1) || '').slice(0, 200);
let ok = /^RESULT (\S+ )?(OK|SENT)\b/.test(res) || (site === 'is24' && /contactedDate:\d/.test(res)), extra = '';
if (site === 'is24' && /captcha:true/.test(res)) { ok = false; extra = ' — CAPTCHA "Sicherheitsabfrage": stop ImmoScout for this run, rest → "?"'; }
if (/ALREADY-CONTACTED/.test(res)) { ok = true; extra = ' (already contacted earlier — recorded)'; }
if (o.dry) { console.log(`RESULT ${site} ${id} ${/DRY-OK/.test(res) ? 'DRY-OK' : 'DRY-FAIL ' + res}`); process.exit(/DRY-OK/.test(res) ? 0 : 1); }
if (ok && (site === 'adler' || site === 'everreal') && o.addr) {
  const f = sh(['bash', 'tools/rentcard_finalize.sh', o.addr.split(',')[0]], 6), fr = f.trim().split('\n').reverse().find(l => l.startsWith('RESULT')) || '';
  extra += /SENT/.test(fr) ? ' · rentcard full' : ` · rentcard Finalize not done (${fr.slice(0, 120)}) → "?" for the Finalize step`;
}
if (site === 'howoge' && ok) extra += ' · DOI mail must be opened (recipes/howoge.md)';
console.log(`RESULT ${site} ${id} ${ok ? 'OK' : 'FAIL'} :: ${res.replace(/^RESULT\s+/, '').slice(0, 300)}${extra}`);
if (!ok) { lines.filter(l => /^(FILL|STATE|CHK|TAG|FORM|STILL|OPTIONS|[a-z0-9]+ form:)/.test(l)).slice(-4).forEach(l => console.log('  ' + l.slice(0, 300))); console.log('  full log: .work/apply.log'); }

// 4. record "+" (CLAUDE.md §9.1); the history line stays one per run (record.mjs history)
if (ok && !o['no-record']) {
  if (!o.addr) console.log('  NOT RECORDED (no --addr): node tools/record.mjs plus ' + S.src + ' "<id> (<address>, <date>)"');
  else { const d = new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Berlin' });
    console.log('  ' + sh(['node', 'tools/record.mjs', 'plus', S.src, `${id} (${o.addr}, ${d})`], 1).trim()); }
}
process.exit(ok ? 0 : 1);
