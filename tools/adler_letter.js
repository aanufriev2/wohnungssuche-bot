// node tools/adler_letter.js <id> <letters.json> -> writes .work/f<id>.js (fills the EverReal/Adler form); json value = [p1, d] as for tools/letter.mjs
import fs from 'fs'; import { letter } from './lib/letter.mjs'; import { profile } from './profile.mjs';
const [id, L] = process.argv.slice(2), [p1, d] = JSON.parse(fs.readFileSync(L, 'utf8'))[id], P = profile();
const V = { city: P.person.city, netMonthlyIncome: String(P.income.net), noTotalPeopleMovingIn: String(P.household.persons), message: letter(p1, d) };
fs.mkdirSync(import.meta.dirname + '/../.work', { recursive: true });
fs.writeFileSync(import.meta.dirname + `/../.work/f${id}.js`, `const V=${JSON.stringify(V)};const r={};for(const[k,v] of Object.entries(V)){const e=document.querySelector('[name="'+k+'"]');if(!e){r[k]='MISSING';continue}if(e.value&&k!=='message'&&e.value===v){r[k]='ok';continue}const p=e.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(p,'value').set.call(e,v);for(const ev of['input','change','blur'])e.dispatchEvent(new Event(ev,{bubbles:true}));r[k]=e.value.length}return r`);
