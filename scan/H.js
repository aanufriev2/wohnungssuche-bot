const C={},b='/1-zimmer-wohnungen-und-wohnungen-in-Berlin.8.1+2.1.',q='.html?offer_filter=1&city_id=8&noDeact=1&categories[]=1&categories[]=2&rent_types[]=2&rMax='+CFG.warmNear+'&sMin='+Math.max(CFG.m2Min-5,0)+'&sort_column=0&sort_order=0';
for(let p=0;p<6;p++){const d=await D(b+p+q),cs=[...d.querySelectorAll('[id^="liste-details-ad-"]')];if(!cs.length)break;cs.forEach(c=>{const id=c.id.slice(17),a=c.querySelector('a[href$=".html"]')||d.querySelector('a[href$=".'+id+'.html"]');C[id]=C[id]||{h:a&&a.getAttribute('href'),t:c.textContent.replace(/\s+/g,' ')}})}
R.total=Object.keys(C).length;const neu=Object.keys(C).filter(i=>!S.has(i));R.neu=neu.length;
await P(neu,async id=>{const c=C[id];if(/Verifiziertes Unternehmen/.test(c.t)||!c.h)return rej(id,'firma');let d;try{d=await D(c.h)}catch(e){await W(1500);try{d=await D(c.h)}catch(e){return R.err.push(id+' '+c.t.slice(0,90))}}
const ds=((d.querySelector('#ad_description_text')||{}).textContent||'').replace(/\s+/g,' '),a=(d.title||'')+' '+ds;
if(/HousingAnywhere|Wunderflats|Verifiziertes Unternehmen/.test(d.body.textContent))return rej(id,'firma');
if(/Zwischenmiete|Untermiete|sublet|(?<!un)befristet|\{\d+\/\d+/i.test(a))return rej(id,'zwischen');
if(/WG-Zimmer|Mitbewohner|flat ?share|room in a|Zimmer in (einer|der)/i.test(a))return rej(id,'wg');
if(/\bSWAP\b|Wohnungstausch|Tauschwohnung|\bTausch\b/i.test(a))return rej(id,'tausch');
if(/keine Anmeldung|ohne Anmeldung|no registration|Anmeldung (ist )?nicht/i.test(a))return rej(id,'anmeldung');
const K={};d.querySelectorAll('.section_panel_detail').forEach(l=>{const k=l.textContent.trim().replace(/:$/,''),v=l.closest('.row')?.querySelector('.section_panel_value');if(v&&!(k in K))K[k]=N((v.textContent.match(/[\d.,]+/)||[])[0])});
const k=K['Miete'];chk(id,k,k==null?null:k+(K['Nebenkosten']||0)+(K['Sonstige Kosten']||0),{u:c.h,m2:QM(c.t),t:(d.title||'').slice(0,90),d:ds.slice(0,400)})},2);return end()
