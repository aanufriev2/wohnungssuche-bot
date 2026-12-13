const q='?objekttyp%5B%5D=wohnung&bezirke_all=1&sort-by=',ids=new Set(),grab=d=>d.querySelectorAll('a[href*="/mietangebote/"]').forEach(a=>{const m=a.getAttribute('href').match(/mietangebote\/(\d{4}-\d{5}-\d{4}-\d{4})/);if(m)ids.add(m[1])});
grab(document);for(let p=2;p<15;p++){const r=await fetch('/fuer-mietinteressentinnen/suche/wohnung/page/'+p+'/'+q);if(!r.ok)break;const n=ids.size;grab(new DOMParser().parseFromString(await r.text(),'text/html'));if(ids.size==n)break}
R.total=ids.size;const neu=[...ids].filter(i=>!S.has(i));R.neu=neu.length;
await P(neu,async id=>{const d=await D('/fuer-mietinteressentinnen/mietangebote/'+id+'/'),ti=d.title||'';d.querySelectorAll('nav,header,footer').forEach(e=>e.remove());const t=(d.querySelector('main')||d.body).textContent.replace(/\s+/g,' ');
if(/ab \d\d|Senior|Wohnaktiv|Rentner/i.test(ti))return rej(id,'alter');
chk(id,N((t.match(/Grundmiete\s*([\d.,]+)\s*Euro/)||[])[1]),N((t.match(/Gesamtmiete\s*([\d.,]+)\s*Euro/)||[])[1]),{t:ti.slice(0,70),a:(t.match(/Anschrift (.{3,60}?\b1[0-4]\d{3} Berlin)/)||[])[1],m2:QM(t),koop:/Kooperationsvereinbarung/.test(t),x:X(t)})});return end()
