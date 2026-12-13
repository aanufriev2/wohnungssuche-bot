// node tools/tpl.mjs <in.tpl> <out.js> KEY=VALUE … → copies the template, replacing every __KEY__ by VALUE (verbatim; MSG is a JSON string)
import fs from 'fs';
const [i, o, ...kv] = process.argv.slice(2); let t = fs.readFileSync(i, 'utf8');
for (const a of kv) { const j = a.indexOf('='); t = t.split(`__${a.slice(0, j)}__`).join(a.slice(j + 1)); }
fs.writeFileSync(o, t);
