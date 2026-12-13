const M={};document.querySelectorAll('a[href*="listing%5D="]').forEach(a=>{const id=a.getAttribute('href').match(/listing%5D=(\d+)/)[1];if(M[id])return;let c=a;for(let i=0;i<6&&c&&!/€/.test(c.innerText);i++)c=c.parentElement;M[id]={h:a.href,t:c?c.innerText.replace(/\s+/g,' '):''}});
R.total=Object.keys(M).length;const neu=Object.keys(M).filter(i=>!S.has(i));R.neu=neu.length;
await P(neu,async id=>{const{h,t}=M[id],w=N((t.match(/([\d.,]+)\s*€\s*$/)||[])[1]);if(!/Berlin/.test(t))return rej(id,'brandenburg');if(w>CFG.warmNear)return rej(id,'preis');
const d=await D(h),x=d.body.textContent.replace(/\s+/g,' ');if(/keine Anzeige gefunden/.test(x))return rej(id,'weg');
chk(id,N((x.match(/Kaltmiete ([\d.,]+)/)||[])[1]),w,{a:(t.match(/Foto \d+ \/ \d+ (.*?\d{5} Berlin)/)||[])[1],u:h,m2:QM(x),uuid:(d.documentElement.innerHTML.match(/apply\/([\w-]{36})/)||[])[1],x:X(x)})});return end()
