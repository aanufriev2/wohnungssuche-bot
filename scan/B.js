const ids=new Set();for(let p=0;p<10;p++){const d=await D('/de/wohnungen/suche?page='+p),l=[...d.querySelectorAll('a[href^="/wohnung-id/"]')];if(!l.length)break;l.forEach(a=>ids.add(a.getAttribute('href').split('/wohnung-id/')[1].split(/[?#]/)[0].replace(/-0$/,'')))}
R.total=ids.size;const neu=[...ids].filter(i=>!S.has(i));R.neu=neu.length;
await P(neu,async id=>{const d=await D('/wohnung-id/'+id),ti=d.title||'',t=(d.querySelector('main')||d.body).textContent.replace(/\s+/g,' '),g=re=>(t.match(re)||[])[1];
if(/nicht mehr veröffentlicht|nicht gefunden/i.test(t))return rej(id,'weg');if(/ab \d\d Jahr|Senioren(wohn|resid)|für Senio/i.test(ti+t.slice(0,300)))return rej(id,'alter');
chk(id,N(g(/Kaltmiete[^\d]{0,20}([\d.,]+)/)),N(g(/Warmmiete[^\d]{0,20}([\d.,]+)/)),{t:ti.slice(0,60),zi:g(/Zimmer[^\d]{0,10}([\d,]+)/),m2:g(/Wohnfläche[^\d]{0,10}([\d,]+)/),frei:g(/Verfügbar ab[: ]*([\d.]+|sofort)/i),x:X(t)})});return end()
