R.deg=[];R.how=[];R.total=(document.body.innerText.match(/(\d+) Wohnungen/)||[])[1];
for(let p=0;p<5;p++){let hit=0;for(const c of [...document.querySelectorAll('div.list__details')].filter(c=>/Eingestellt am/.test(c.innerText))){const h=[...c.querySelectorAll('a[href^="http"]')].map(a=>a.href).find(x=>!x.includes('inberlinwohnen'));if(!h)continue;if(S.has(h)){hit=1;continue}R.neu++;const t=c.innerText.replace(/\s+/g,' '),g=re=>(t.match(re)||[])[1];
if(/degewo/.test(h)){S.add(h);R.deg.push((h.match(/W[\d-]{20,}/)||[])[0]);continue}
if(/howoge/.test(h)){S.add(h);R.how.push((h.match(/detail\/([\d-]+)/)||[])[1]);continue}
if(/gewobag|wbm\.de|gesobau|berlinovo|deutsche-wohnen/.test(h)){S.add(h);continue}
if(!CFG.wbs&&/WBS: erforderlich/.test(t)){rej(h,'wbs');continue}
chk(h,N(g(/Kaltmiete: ([\d.,]+)/)),N(g(/Gesamtmiete: ([\d.,]+)/)),{a:g(/Adresse: (.*?) Zimmer/),zi:g(/Zimmeranzahl: ([\d,]+)/),m2:g(/Wohnfläche: ([\d,]+)/),frei:g(/Bezugsfertig ab: (\S+)/)})}
if(hit)break;const nx=[...document.querySelectorAll('a,button')].find(b=>b.innerText.trim()=='Vor');if(!nx)break;['pointerdown','mousedown','mouseup','click'].forEach(e=>nx.dispatchEvent(new MouseEvent(e,{bubbles:true})));await W(3000)}return end()
