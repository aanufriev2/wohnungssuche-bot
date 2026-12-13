const V=__V__;const out={};
for(const[n,v] of Object.entries(V)){const el=[...document.querySelectorAll('[name="'+n+'"]')].find(e=>e.offsetParent);if(!el){out[n]="-";continue}
el.focus();const p=el.tagName=="SELECT"?HTMLSelectElement.prototype:el.tagName=="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;
let val=v;if(el.tagName=="SELECT"){const o=v===""?null:[...el.options].find(o=>o.text.trim()==v||o.value==v);if(!o){out[n]="noopt:"+[...el.options].map(o=>o.text.trim()).join("/");continue}val=o.value}
Object.getOwnPropertyDescriptor(p,"value").set.call(el,val);el.dispatchEvent(new InputEvent("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));el.blur();out[n]=String(el.value).slice(0,30)}
return out;
