// Unwanted areas for the scan (state/zones.json; scan.mjs drops "no" flats and reports "maybe" flats as borderline).
//   node tools/zones.mjs list                      → the 12 Bezirke with their Ortsteile (names to use below)
//   node tools/zones.mjs no|maybe <name|PLZ> …     → mark a Bezirk, an Ortsteil (every PLZ it covers by half or more) or a single PLZ
//   node tools/zones.mjs clear [<name|PLZ> …]      → remove marks (no names = all)
//   node tools/zones.mjs show                      → current marks
// The same file is edited by clicking on the map: node tools/karte.mjs
import fs from 'fs';
import { fileURLToPath } from 'url';
const dir = fileURLToPath(new URL('../state/', import.meta.url)), G = JSON.parse(fs.readFileSync(dir + '../karte/ortsteile.json', 'utf8'));
const f = dir + 'zones.json', Z = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).plz || {} : {}, [cmd, ...names] = process.argv.slice(2);
const low = s => s.toLowerCase(), bez = [...new Set(Object.values(G.otBez))];
const plzOf = n => {
  if (/^\d{5}$/.test(n)) return G.plzOt[n] ? [n] : null;
  const b = bez.find(x => low(x) === low(n)), ots = b ? Object.keys(G.otBez).filter(o => G.otBez[o] === b) : Object.keys(G.otBez).filter(o => low(o) === low(n));
  return ots.length ? Object.keys(G.plzOt).filter(p => G.plzOt[p].some(([o, sh]) => ots.includes(o) && sh >= 50)) : null;
};
const show = () => { for (const st of ['no', 'maybe']) { const ps = Object.keys(Z).filter(p => Z[p] === st).sort(); console.log(`${st} (${ps.length}): ${ps.map(p => `${p} ${G.plzOt[p].map(x => x[0]).join('/')}`).join(' · ') || '—'}`); } };
if (cmd === 'list') for (const b of bez.sort()) console.log(`${b}: ${Object.keys(G.otBez).filter(o => G.otBez[o] === b).sort().join(', ')}`);
else if (cmd === 'show') show();
else if (['no', 'maybe', 'clear'].includes(cmd) && (names.length || cmd === 'clear')) {
  let bad = 0;
  if (cmd === 'clear' && !names.length) for (const p of Object.keys(Z)) delete Z[p];
  for (const n of names) { const ps = plzOf(n); if (!ps) { console.log(`UNKNOWN "${n}" (see: node tools/zones.mjs list)`); bad = 1; continue; }
    for (const p of ps) cmd === 'clear' ? delete Z[p] : Z[p] = cmd; console.log(`${cmd} ${n}: ${ps.join(' ')}`); }
  fs.writeFileSync(f, JSON.stringify({ plz: Z, updated: new Date().toISOString().slice(0, 10) })); show(); process.exit(bad);
} else { console.log('usage: zones.mjs list | show | no <name|PLZ>… | maybe <name|PLZ>… | clear [<name|PLZ>…]'); process.exit(2); }
