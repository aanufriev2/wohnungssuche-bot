// Record what a run did, without opening the big state files:
//   node tools/record.mjs plus <SOURCE> "<id (address, date)>" ["<id ...>" ...]   → appends to the "+ <SOURCE>" line of state/applied.md
//   node tools/record.mjs seen <KEY> <id> [<id> ...]                               → marks scan cands as seen (state/seen/<host of scan/KEY.url>.json)
//     for cands rejected after reading the listing (befristet, Senioren, deaktiviert …), so the scan stops showing them
//   node tools/record.mjs history "<one line: N Anfragen raus (...)>"              → appends "- [<mode>] <date> <line>" to state/history.md
//   node tools/record.mjs ignore "<org>" "<street nr>" "<what>" "<the user's words>" [<id> ...]  → appends to state/ignore.json
//     (the user said to ignore a flat, viewing or request: never report, apply or act on it again; check.mjs finds it)
// SOURCE = start of the header after "+ ", case-insensitive (DEGEWO, GEWOBAG, BERLINOVO, DEUTSCHE WOHNEN, HOWOGE, WBM, ADLER, GESOBAU,
// STADT UND LAND, IMMOSCOUT, IMMOWELT, NEUES BERLIN, RENTCARD, WG-GESUCHT); an unknown SOURCE gets a new block.
import fs from 'fs';
import { fileURLToPath } from 'url';
const dir = fileURLToPath(new URL('..', import.meta.url)), [cmd, src, ...items] = process.argv.slice(2);
const mode = process.env.LAUF_MODE || (fs.existsSync('/opt/pw-browsers') ? 'cloud' : 'local');
const today = new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Berlin' });
if (cmd === 'plus' && src && items.length) {
  const f = dir + 'state/applied.md', L = fs.readFileSync(f, 'utf8').split('\n');
  let h = L.findIndex(l => l.toUpperCase().startsWith('+ ' + src.toUpperCase()));
  if (h < 0) { L.push('', '+ ' + src.toUpperCase(), '- [' + mode + ']'); h = L.length - 2; }
  L[h + 1] = L[h + 1].replace(/\s*$/, '') + ' ' + items.join(' ');
  fs.writeFileSync(f, L.join('\n'));
  console.log(`${L[h]}: ${items.length} added`);
} else if (cmd === 'history' && src) {
  fs.appendFileSync(dir + 'state/history.md', `- [${mode}] ${today} ${[src, ...items].join(' ')}\n`);
  console.log('history line added');
} else if (cmd === 'seen' && src && items.length) {
  const host = new URL(fs.readFileSync(`${dir}scan/${src.toUpperCase()}.url`, 'utf8').trim()).host, f = `${dir}state/seen/${host}.json`;
  const S = new Set(fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : []), n = S.size;
  items.forEach(i => S.add(i)); fs.writeFileSync(f, JSON.stringify([...S]));
  console.log(`${host}: ${S.size - n} marked seen`);
} else if (cmd === 'ignore' && src && items.length >= 3) {
  const f = dir + 'state/ignore.json', J = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : [];
  const [addr, what, said, ...ids] = items;
  J.push({ date: today, org: src, addr, ids, what, said });
  fs.writeFileSync(f, '[\n' + J.map(e => ' ' + JSON.stringify(e)).join(',\n') + '\n]\n');
  console.log(`ignore.json: ${J.length} entries`);
} else { console.log('usage: record.mjs plus <SOURCE> "<entry>"... | record.mjs history "<line>" | record.mjs seen <KEY> <id>... | record.mjs ignore <org> "<addr>" "<what>" "<said>" [id...]'); process.exit(2); }
