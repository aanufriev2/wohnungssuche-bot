const EV=(el)=>{for(const t of ["pointerdown","mousedown","mouseup","click"])el.dispatchEvent(new MouseEvent(t,{bubbles:true}))};
const btn=[...document.querySelectorAll("a,button")].find(b=>/Anfrage senden/.test(b.innerText)&&b.offsetParent);if(btn)EV(btn);
await new Promise(r=>setTimeout(r,2500));
const fn=[...document.querySelectorAll("[name=firstname]")].find(x=>x.offsetParent);if(!fn)return "no visible form";const f=fn.form;
const set=(n,v)=>{const el=f.querySelector("[name="+n+"]");if(!el)return n+"?";if(el.tagName=="SELECT"&&(v===""||![...el.options].some(o=>o.value==v)))return n+" OPTIONS "+[...el.options].map(o=>o.value+"="+o.text.trim()).join("/")+" ";const proto=el.tagName=="TEXTAREA"?HTMLTextAreaElement.prototype:el.tagName=="SELECT"?HTMLSelectElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,"value").set.call(el,v);for(const t of["input","change","blur"])el.dispatchEvent(new Event(t,{bubbles:true}));return ""};
const D=ME.forms.dw,miss=[set("firstname",ME.person.firstName),set("surename",ME.person.lastName),set("telephone",ME.person.phoneE164),set("email",ME.person.email),set("einkommensart",D.einkommensart),set("monatliches_nettoeinkommen",D.monatliches_nettoeinkommen),set("message",__MSG__)].join("");
return miss||(f.checkValidity()?"ok":"invalid");
