// generic wohnungshelden form: Gewobag, berlinovo, NEUES BERLIN (recipes/wohnungshelden.md); __MSG__ = JSON string or "" (no letter field)
// Answers from profil.json (ME): person, household, wbs.has, income.min/max. Nothing is answered that the profile does not back:
// an income range that cannot be read stays unanswered and a WBS "Ja" may open extra fields → the form is then NOT-VALID → fill by hand.
const EV=el=>{for(const t of ["pointerdown","mousedown","mouseup","click"])el.dispatchEvent(new MouseEvent(t,{bubbles:true}))};
const W=ms=>new Promise(r=>setTimeout(r,ms));
const set=(el,v)=>{if(!el)return false;const p=el.tagName=="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;el.focus();Object.getOwnPropertyDescriptor(p,"value").set.call(el,v);for(const t of["input","change","blur"])el.dispatchEvent(new Event(t,{bubbles:true}));return true};
const q=s=>document.querySelector(s),me=ME.person,hh=ME.household;
const pick=async(wrap,re)=>{const c=wrap&&wrap.querySelector(".ng-select-container");if(!c)return "nowrap";EV(c);await W(700);const o=[...document.querySelectorAll(".ng-option")].find(o=>re.test(o.innerText));if(!o)return "noopt:"+[...document.querySelectorAll(".ng-option")].map(o=>o.innerText).join("/");EV(o);await W(500);return "ok"};
const r={};
r.sal=await pick(q("#salutation-dropdown"),new RegExp("^"+me.salutation));
set(q("#firstName"),me.firstName);set(q("#lastName"),me.lastName);set(q("#email"),me.email);set(q("#phone-number"),me.phone);
set(q("#street"),me.street);set(q("#house-number"),me.houseNo);set(q("#zip-code"),me.zip);set(q("#city"),me.city);if(__MSG__)set(q("#applicant-message"),__MSG__);
for(const n of document.querySelectorAll("input[id^=formly]:not([type=radio]):not([type=checkbox])"))if(/personen|persons|erwachsene|kinder/i.test(n.id))set(n,String(/kinder/i.test(n.id)&&!/gesamtzahl|total/i.test(n.id)?hh.children||0:/erwachsene/i.test(n.id)?hh.adults:hh.persons));
await W(300);
const lab=re=>{const i=[...document.querySelectorAll("input[type=radio]")].find(x=>re.test(x.id));if(!i)return "none";const l=document.querySelector('label[for="'+i.id+'"]')||i.closest("label")||i;EV(l);return "ok"};
r.wbs=lab(ME.wbs.has?/wbs_available.*-Ja$/:/wbs_available.*-Nein$/);await W(800);
// "Haushaltsnettoeinkommen liegt in der Einkommensspanne" (shows after the WBS answer): Ja/Nein by overlap with income.min–max; unreadable → unanswered
r.spanne=(document.body.innerText.match(/[^\n]*Einkommensspanne[^\n]*/)||[""])[0].slice(0,200);
{const n=(r.spanne.match(/\d{1,2}\.\d{3}|\d{3,5}/g)||[]).map(x=>+x.replace(/\./g,"")).filter(x=>x>=300);
r.ein=n.length>=2?lab(new RegExp("einkommensspanne.*-"+(ME.income.min<=Math.max(n[0],n[1])&&ME.income.max>=Math.min(n[0],n[1])?"Ja":"Nein")+"$")):"range not readable: unanswered";await W(500)}
// "mehr als X € Netto-Haushaltseinkommen?" → Ja only if X ≤ income.max (CLAUDE.md §6)
r.inc=[];for(const ff of document.querySelectorAll("formly-field")){const rs=ff.querySelectorAll("input[type=radio]");if(!rs.length||ff.querySelector("formly-field formly-field"))continue;const m=ff.innerText.match(/mehr als ([\d.]+)(?:,\d+)?\s*€/);if(!m)continue;const x=+m[1].replace(/\./g,"");const want=x<=ME.income.max?"Ja":"Nein";const i=[...rs].find(z=>z.id.endsWith("-"+want));if(i&&!i.checked){const l=document.querySelector('label[for="'+i.id+'"]')||i;EV(l);await W(400)}r.inc.push(x+":"+want)}r.inc=r.inc.join(",");
r.fw=await pick([...document.querySelectorAll("ng-select")].find(s=>/fuer_wen/.test(s.id))?.parentElement,/selbst/i);
for(const t of document.querySelectorAll("input[id*=first_name]"))set(t,me.firstName);
for(const t of document.querySelectorAll("input[id*=last_name]"))set(t,me.lastName);
for(const t of document.querySelectorAll("input[id*=telephone_number]"))set(t,me.phone);
for(const c of document.querySelectorAll("input[type=checkbox][id^=formly]"))if(!c.checked){const l=document.querySelector('label[for="'+c.id+'"]')||c;EV(l);await W(200)}
await W(500);
r.radios=[...document.querySelectorAll("input[type=radio]:checked")].map(x=>x.id.replace(/formly_\d+_radio_/,"")).join(",");
r.cbs=[...document.querySelectorAll("input[type=checkbox][id^=formly]")].map(c=>c.checked).join(",");
r.msg=q("#applicant-message")?.value.length??"none";
return r;
