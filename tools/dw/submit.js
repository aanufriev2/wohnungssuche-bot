const EV=(el)=>{for(const t of ["pointerdown","mousedown","mouseup","click"])el.dispatchEvent(new MouseEvent(t,{bubbles:true}))};
const f=[...document.querySelectorAll("[name=firstname]")].find(x=>x.offsetParent).form;
const b=[...f.querySelectorAll("button,input[type=submit]")].find(x=>/Absenden/i.test(x.innerText||x.value));if(!b)return "no submit";EV(b);return "clicked";
