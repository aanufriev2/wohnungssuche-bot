const arr=await(await fetch('/mieten/wohnungssuche/?resultsPerPage=10000&resultsPage=0&resultAsJSON=1')).json(),L={};R.total=arr.length;
arr.forEach(o=>{const r=o.raw||{},id=(o.detail.match(/10-\d{5}-\d{5}-\d{4}/)||[])[0];if(r.nutzungsart_stringS=='WOHNEN'&&id)L[id]={id,u:o.detail,r}});
const neu=Object.values(L).filter(o=>!S.has(o.id)),todo=[];R.wohn=Object.keys(L).length;R.neu=neu.length;
for(const o of neu){const r=o.r;if(r.sozialwohnung_boolS&&!CFG.wbs)rej(o.id,'wbs');else if(r.fuerSenioren_boolS)rej(o.id,'alter');else if(r.fuerStudierende_boolS)rej(o.id,'status');else if(r.warmmiete_floatS>CFG.warmNear)rej(o.id,'preis');else todo.push(o)}
await P(todo,async o=>{const h=await(await fetch(o.u)).text(),d=new DOMParser().parseFromString(h,'text/html');d.querySelectorAll('script,style,nav,header,footer').forEach(e=>e.remove());const t=d.body.textContent.replace(/\s+/g,' '),ti=d.title||'';
if(/ab \d\d|Senior/i.test(ti))return rej(o.id,'alter');
chk(o.id,N((t.match(/Kaltmiete: ([\d.,]+)/)||[])[1]),o.r.warmmiete_floatS,{a:o.r.adresse_stringS,zi:o.r.zimmer_intS,m2:o.r.wohnflaeche_floatS,t:ti.slice(0,60),imm:(h.match(/https:\/\/tenant\.immomio\.com\/apply\/[\w-]+/)||[])[0],x:X(t)})});return end()
