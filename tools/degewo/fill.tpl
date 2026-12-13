const set=(s,v)=>{const el=document.querySelector(s);if(!el)return s+"?";const p=el.tagName=="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(p,"value").set.call(el,v);for(const t of["input","change","blur"])el.dispatchEvent(new Event(t,{bubbles:true}));return ""};
const miss=[set('input[id$="-firstname"]',ME.person.firstName),set('input[id$="-lastname"]',ME.person.lastName),set('input[id$="-email"]',ME.person.email),set('input[id$="-telephone"]',ME.person.phone),set('[id$="-notes"]',__MSG__)].join("");
if(miss)return "MISS "+miss;
const form=document.querySelector('input[id$="-firstname"]').form;const b=form.querySelector("button[type=submit]");
setTimeout(()=>{for(const t of ["pointerdown","mousedown","mouseup","click"])b.dispatchEvent(new MouseEvent(t,{bubbles:true}))},300);return "submitted";
