// node tools/letter.mjs <letters.json> <key> -> JSON string of the letter.
// json value = [p1, "1. November" | "" (sofort) | "flex"] → full letter; a plain string (degewo) → short letter (sentence + letter.short)
import fs from 'fs'; import { letter, shortLetter } from './lib/letter.mjs';
const [L, k] = process.argv.slice(2), v = JSON.parse(fs.readFileSync(L, 'utf8'))[k];
process.stdout.write(JSON.stringify(typeof v === 'string' ? shortLetter(v) : letter(v[0], v[1])));
