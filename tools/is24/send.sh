#!/bin/bash
# tools/is24/send.sh <letters.json> <id> <workdir>: slow read, open form, fill in 4 steps, send, verify contactedDate (recipes/immoscout.md)
# OPTION-MISMATCH = a select has no option with the text/value from profil.json forms.is24 (the OPTIONS line lists them): fix the profile, rerun.
T=$(dirname $0); L=$1; id=$2; W=$3; B="node br.mjs"
node br.mjs nav "https://www.immobilienscout24.de/expose/$id" 8000 >/dev/null
printf '%s' 'document.scrollingElement.scrollBy(0,500);return 1' | node br.mjs js - >/dev/null; node br.mjs wait 7000 >/dev/null
printf '%s' 'document.scrollingElement.scrollBy(0,-500);return 1' | node br.mjs js - >/dev/null; node br.mjs wait 3000 >/dev/null
node br.mjs clicksel 'button:has-text("Nachricht"):visible >> nth=0' >/dev/null; node br.mjs wait 4000 >/dev/null
o=$(printf '%s' 'const t=document.querySelector("textarea#message");return t&&t.offsetParent?"ok":"none"' | node br.mjs js - | tr -d '"'); [ "$o" = ok ] || { echo "RESULT $id FORM-NOT-OPEN"; exit 1; }
for st in 1 2 3 4; do node $T/mk.mjs $L $id $st $W; r=$(node br.mjs js $W/is_${id}_$st.js 2>&1 | tr -d '\n' | tr -s ' ')
  case "$r" in *noopt:*) echo "OPTIONS $r"; echo "RESULT $id OPTION-MISMATCH"; exit 1;; esac; node br.mjs wait 4500 >/dev/null; done
chk=$(node br.mjs js $T/check.js | tr -d '\n ')
case "$chk" in *'"CHECK":"PASS"'*) ;; *) echo "RESULT $id CHECK-FAIL $chk"; exit 1;; esac
node br.mjs wait 3000 >/dev/null; node br.mjs clicktext 'Abschicken' >/dev/null; node br.mjs wait 8000 >/dev/null
r=$(printf '%s' "const h=await (await fetch('/expose/$id',{credentials:'include'})).text();return ((h.match(/\"contactedDate\":\"?[^,}]*/)||['none'])[0])+' captcha:'+/Sicherheitsabfrage/.test(document.body.innerText)" | node br.mjs js - | tr -d '\\"')
echo "RESULT $id $r"
