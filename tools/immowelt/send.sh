#!/bin/bash
# tools/immowelt/send.sh <letters.json> <key> <expose-url> <workdir>: logged-in short form only (recipes/immowelt.md); prints RESULT
T=$(dirname $0); L=$1; k=$2; u=$3; W=$4
node br.mjs nav "$u" 5000 >/dev/null
printf '%s' 'const r=document.querySelector("#usercentrics-root")?.shadowRoot;if(r){r.querySelector("[data-testid=uc-customize-button]")?.click();await new Promise(x=>setTimeout(x,1500));r.querySelector("[data-testid=uc-deny-all-button]")?.click()}return 1' | node br.mjs js - >/dev/null
tag=$(node br.mjs js tools/iw-tag.js | tr -d '"')
case "$tag" in *contacted=true*) echo "RESULT $k ALREADY-CONTACTED"; exit 0;; *SHORT*) ;; *) echo "RESULT $k NOT-SHORT-FORM $tag"; exit 1;; esac
node $T/../letter.mjs $L $k | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>process.stdout.write(JSON.parse(s)))' > $W/iw_$k.txt
node br.mjs clicksel 'form textarea[name=message]' >/dev/null; node br.mjs key ControlOrMeta+a >/dev/null; node br.mjs key Backspace >/dev/null; node br.mjs type "$(cat $W/iw_$k.txt)" >/dev/null
n=$(printf '%s' 'return document.querySelector("form textarea[name=message]").value.length' | node br.mjs js -); [ "$n" -gt 300 ] || { echo "RESULT $k LETTER-SHORT $n"; exit 1; }
node br.mjs clicksel 'form button[type=submit]:has-text("Nachricht senden")' >/dev/null; node br.mjs wait 6000 >/dev/null
r=$(printf '%s' 'return location.search+" "+/Kontaktanfrage gesendet/.test(document.body.innerText)' | node br.mjs js - | tr -d '"')
case "$r" in *view=confirm*true) echo "RESULT $k OK";; *) echo "RESULT $k UNCLEAR $r"; exit 1;; esac
