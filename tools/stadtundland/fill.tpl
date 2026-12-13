const set=(sel,v)=>{const e=document.querySelector(sel);if(!e)return sel+"?";const p=e.tagName=="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;e.focus();Object.getOwnPropertyDescriptor(p,"value").set.call(e,v);for(const t of["input","change","blur"])e.dispatchEvent(new Event(t,{bubbles:true}));return ""};
const f=n=>'[formcontrolname='+n+']',me=ME.person;
const miss=[set(f("firstName"),me.firstName),set(f("lastName"),me.lastName),set(f("email"),me.email),set(f("phoneNumber"),me.phone),set(f("street"),me.street),set(f("houseNumber"),me.houseNo),set(f("zipCode"),me.zip),set(f("city"),me.city),set(f("applicantMessage"),__MSG__),
set('[id*=anzahl_einziehende_personen]',String(ME.household.persons)),set('[id*=anzahl_kinder]',String(ME.household.children||0)),set('[id*=ab_wann_kann]',"__DATE__")].join("");
return miss||"ok";
