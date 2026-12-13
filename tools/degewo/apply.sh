#!/bin/bash
# tools/degewo/apply.sh <letters.json> <num> <workdir>: degewo short-letter form (recipes/degewo.md); json value = one SHORT sentence about the flat
# notes field has maxlength 255 (longer text → bouncer blocks the submit silently): sentence ≤ 70 chars + profil.json letter.short (≤ 180)
T=$(dirname $0); L=$1; n=$2; W=$3
node br.mjs nav "https://www.degewo.de/de/properties/$n" 5000 >/dev/null
o=$(node br.mjs js $T/open.js | tr -d '"'); [ "$o" = "captcha ok" ] || { echo "RESULT $n OPEN $o"; exit 1; }
m=$(node tools/letter.mjs $L $n)
[ $(printf '%s' "$m" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s).length))') -le 255 ] || { echo "RESULT $n LETTER-TOO-LONG (notes max 255)"; exit 1; }
node tools/tpl.mjs $T/fill.tpl $W/dg_$n.js "MSG=$m"
r=$(node br.mjs js $W/dg_$n.js 2>&1 | tr -d '"'); node br.mjs wait 8000 >/dev/null
u=$(printf '%s' 'return location.href' | node br.mjs js - | tr -d '"')
case "$u" in *erfolgsseite*) echo "RESULT $n OK";; *) echo "RESULT $n UNCLEAR fill=$r url=$u"; exit 1;; esac
