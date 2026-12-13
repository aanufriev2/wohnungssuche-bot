#!/bin/bash
# tools/wohnungshelden/apply.sh <letters.json> <key> <form-url> <workdir> [dry]: Gewobag / berlinovo / NEUES BERLIN wohnungshelden form
# (recipes/wohnungshelden.md). letters.json value = [p1, d] as for tools/letter.mjs (missing key = form without letter field).
# form-url = the app.wohnungshelden.de/public/listings/…/application?c=… address. dry = fill + check, no submit. Prints RESULT.
T=$(dirname $0); L=$1; k=$2; u=$3; W=$4; B="node br.mjs"
$B nav "$u" 7000 >/dev/null
g=$(printf '%s' 'const t=document.body.innerText;return /nicht gefunden|nicht mehr ver(ö|oe)ffentlicht/i.test(t)?"GONE":document.querySelector("#firstName")?"FORM":"NOFORM"' | $B js - | tr -d '"')
[ "$g" = FORM ] || { echo "RESULT $k $g"; exit 1; }
m=$(node -e 'const J=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));process.exit(J[process.argv[2]]?0:1)' $L $k && node $T/../letter.mjs $L $k || echo '""')
node tools/tpl.mjs $T/fill.tpl $W/wh_f.js "MSG=$m"
r=$($B js $W/wh_f.js | tr -d '\n' | tr -s ' '); echo "FILL $r"
case "$r" in *ERROR*) echo "RESULT $k FILL-ERROR"; exit 1;; esac
st=$(printf '%s' 'const inv=[...new Set([...document.querySelectorAll("form .ng-invalid[id], form input:invalid")].filter(e=>e.offsetParent).map(e=>e.id))];const b=[...document.querySelectorAll("button")].find(b=>/Anfrage versenden/.test(b.innerText));const s=document.querySelector("#salutation-dropdown");const rg={};for(const x of document.querySelectorAll("form input[type=radio]"))rg[x.name]=(rg[x.name]||0)+(x.checked?1:0);const nr=Object.keys(rg).filter(n=>!rg[n]);const cb=[...document.querySelectorAll("form input[type=checkbox][id^=formly]")].filter(c=>!c.checked).map(c=>c.id);inv.push(...nr.map(n=>"radio:"+n),...cb.map(i=>"unchecked:"+i));return (inv.length?"INVALID "+inv.join(","):"VALID")+(b&&!b.disabled?"":" BTN-DISABLED")+(s&&!s.innerText.includes(ME.person.salutation)?" NO-SALUTATION":"")' | $B js - | tr -d '"')
echo "STATE $st"
[ "$st" = VALID ] || { echo "RESULT $k NOT-VALID $st"; exit 1; }
[ "$5" = dry ] && { echo "RESULT $k DRY-OK"; exit 0; }
$B clicksel 'button:has-text("Anfrage versenden")' >/dev/null; $B wait 8000 >/dev/null
for i in 1 2 3; do
  s=$(printf '%s' 'const t=document.body.innerText;return /Vielen Dank f(ü|ue)r das (Ü|Ue)bermitteln/.test(t)?"OK":/existiert bereits eine Anfrage/.test(t)?"DUP":/nicht mehr ver(ö|oe)ffentlicht|nicht gefunden/i.test(t)?"GONE":/Fehler/.test(t)?"ERR "+(t.match(/[^\n]*Fehler[^\n]*/)||[""])[0].slice(0,120):"WAIT"' | $B js - | tr -d '"')
  [ "$s" = WAIT ] || break; $B wait 5000 >/dev/null
done
# never resubmit: wohnungshelden accepts a second submit as a new application (recipe)
case "$s" in OK) echo "RESULT $k OK";; WAIT) echo "RESULT $k UNCLEAR (no confirmation after 18 s; do NOT resubmit)"; exit 1;; *) echo "RESULT $k $s"; exit 1;; esac
