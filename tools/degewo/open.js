const EV=(el)=>{for(const t of ["pointerdown","mousedown","mouseup","click"])el.dispatchEvent(new MouseEvent(t,{bubbles:true}))};
const b=[...document.querySelectorAll("a,button")].find(x=>/Anfrage senden/.test(x.innerText)&&x.offsetParent);if(!b)return "no button";EV(b);
await new Promise(r=>setTimeout(r,2000));
const f=document.querySelector('input[id$="-firstname"]');if(!f)return "no form";f.focus();f.dispatchEvent(new FocusEvent("focus"));f.dispatchEvent(new FocusEvent("focusin",{bubbles:true}));
for(let i=0;i<30;i++){const c=document.querySelector('input[name="frc-captcha-response"]');if(c&&c.value.startsWith("AQQA"))return "captcha ok";await new Promise(r=>setTimeout(r,2000));}
return "captcha stuck";
