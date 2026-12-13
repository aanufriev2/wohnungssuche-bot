const A=process.argv[2];console.log(`const t=document.body.innerText.split("\\n").map(x=>x.trim()).filter(Boolean);const i=t.findIndex(x=>x.includes(${JSON.stringify(A)}));return t[i-1]`);
