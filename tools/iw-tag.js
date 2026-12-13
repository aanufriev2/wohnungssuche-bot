// immowelt contact form: tags the react-aria controls with stable data-iw attributes (node br.mjs js tools/iw-tag.js)
const f=document.querySelector('form textarea[name=message]')?.closest('form');if(!f)return 'NO FORM (bereits kontaktiert? Login? → "?")';
const sb=f.querySelector('[data-testid^="cdp-contact-form-submit"]')||f.querySelector('button[type=submit]');if(sb)sb.dataset.iw='submit';
if(!f.querySelector('select[name=householdType]'))return 'SHORT FORM (logged in): only the letter, profile is sent; contacted='+/Kontaktiert/.test(document.body.innerText);
for(const n of ['householdType','workStatus','netMonthlyIncome','preferredMoveInDate']){let p=f.querySelector(`select[name=${n}]`).parentElement,b=null;for(let i=0;i<4&&!b;i++){b=p.querySelector('button');p=p.parentElement}b.dataset.iw=n}
(f.querySelector('input[type=tel],input[inputmode=tel],input[autocomplete=tel]')||[...f.querySelectorAll('input[type=text]:not([name])')].find(e=>!/Deutschland/.test(e.value))).dataset.iw='phone';f.querySelector('textarea[name=message]').dataset.iw='message';
f.querySelector('[data-testid^="cdp-contact-form-submit"]').dataset.iw='submit';
// salutation radio: value from profil.json forms.immowelt.salutation ("mr" = Herr); unknown value → the values that exist are reported
const sv=ME.forms.immowelt.salutation,se=f.querySelector('span[value="'+sv+'"]')||f.querySelector('input[value="'+sv+'"]');
if(!se)return 'ERROR salutation "'+sv+'" not on the form; values: '+[...f.querySelectorAll('input[name=salutation]')].map(e=>e.value).join('/');se.dataset.iw='salutation';
return 'tagged; contacted='+/Kontaktiert/.test(document.body.innerText)
