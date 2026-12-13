// node tools/is24/mk.mjs <letters.json> <id> <step> <outdir> -> writes <outdir>/is_<id>_<step>.js
// Steps 1–3 from profil.json person, step 4 (extra fields some landlords add) = forms.is24.extra as it stands (field name → option text/value).
import fs from 'fs'; import { letter as mkLetter } from '../lib/letter.mjs'; import { profile } from '../profile.mjs';
const [L, id, step, O] = process.argv.slice(2), D = import.meta.dirname, P = profile(), me = P.person;
const [p1, d] = JSON.parse(fs.readFileSync(L, 'utf8'))[id];
const steps = { 1: { message: mkLetter(p1, d) }, 2: { salutation: P.forms.is24.salutation, firstName: me.firstName, lastName: me.lastName },
  3: { emailAddress: me.email, phoneNumber: me.phoneE164, street: me.street, houseNumber: me.houseNo, postcode: me.zip, city: me.city },
  4: P.forms.is24.extra || {} };
fs.writeFileSync(`${O}/is_${id}_${step}.js`, fs.readFileSync(D + '/set.tpl', 'utf8').replace('__V__', () => JSON.stringify(steps[step])));
