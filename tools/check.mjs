// Duplicate guard: node tools/check.mjs <id|"street nr"> [...]
// Searches state/applied.md ("+"), state/history.md and state/ignore.json (flats/requests he said to ignore);
// prints matches, exit 0 = found (already applied or ignored), 1 = not found. "IGNORE …" lines come from ignore.json.
// Also used by scan.mjs (import { appliedIndex }).
import fs from 'fs';
import { fileURLToPath } from 'url';
const dir = fileURLToPath(new URL('..', import.meta.url));
export const norm = s => String(s).toLowerCase().replace(/ß/g, 'ss').replace(/strasse\b/g, 'str').replace(/straße/g, 'str')
  .replace(/\./g, ' ').replace(/\s+/g, ' ').trim();
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function appliedIndex() {
  const lines = ['state/applied.md', 'state/history.md'].flatMap(f => fs.existsSync(dir + f) ? fs.readFileSync(dir + f, 'utf8').split('\n').map(l => [f, l]) : []);
  const ig = dir + 'state/ignore.json';
  if (fs.existsSync(ig)) for (const e of JSON.parse(fs.readFileSync(ig, 'utf8')))
    lines.push(['state/ignore.json', `IGNORE ${e.date} ${e.org} ${e.addr} ${(e.ids || []).join(' ')} — ${e.what} («${e.said}»)`]);
  const find = needle => {
    const n = norm(needle); if (n.length < 3) return [];
    const re = new RegExp('(^|[^\\w-])' + esc(n) + '($|[^\\w-])');
    const hits = [];
    for (const [f, l] of lines) { const nl = norm(l), m = nl.match(re); if (m) { const i = Math.max(0, m.index - 90); hits.push(f.replace('state/', '') + ': …' + nl.slice(i, m.index + n.length + 90) + '…'); } }
    return hits.sort((a, b) => b.startsWith('ignore') - a.startsWith('ignore')); // ignore hits first
  };
  return { find };
}
if (process.argv[1] && process.argv[1].endsWith('check.mjs')) {
  const { find } = appliedIndex(); let any = false;
  for (const q of process.argv.slice(2)) {
    const h = find(q);
    if (h.length) { any = true; console.log(`FOUND ${q} (${h.length}):`); h.slice(0, 4).forEach(x => console.log('  ' + x)); }
    else console.log(`NOT FOUND ${q}`);
  }
  process.exit(any ? 0 : 1);
}
