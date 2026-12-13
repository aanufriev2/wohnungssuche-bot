#!/bin/bash
# tools/stadtundland/apply.sh <letters.json> <urlencoded nr> <date DD.MM.YYYY> <workdir> <Ja|Nein>: wohnungshelden form (recipes/stadtundland.md)
# letters.json value = [p1, d] as for tools/letter.mjs; 5th arg = answer to "Warmmiete höchstens 35 % des Netto-Einkommens" (tools/apply.mjs: Ja if warm ≤ 35 % of income.max)
T=$(dirname $0); L=$1; n=$2; D=$3; W=$4; p35=$5; eval "$(node tools/profile.mjs env)"; SAL=$P_PERSON_SALUTATION
node br.mjs nav "https://app.wohnungshelden.de/public/listings/$n/application?c=a2cd1bb4-85f1-4cee-b259-1d7606552194" 7000 >/dev/null
m=$(node $T/../letter.mjs $L $n)
node tools/tpl.mjs $T/fill.tpl $W/sul_f.js "MSG=$m" "DATE=$D"
r=$(node br.mjs js $W/sul_f.js | tr -d '"'); [ "$r" = ok ] || { echo "RESULT $n FILL $r"; exit 1; }
node br.mjs clicksel 'mat-select[formcontrolname=salutation]' >/dev/null; node br.mjs wait 700 >/dev/null; node br.mjs clicksel "mat-option:has-text(\"$SAL\")" >/dev/null; node br.mjs wait 500 >/dev/null
node br.mjs clicksel "mat-radio-button:has-text(\"$p35\") label" >/dev/null || node br.mjs clicktext "$p35" >/dev/null
node br.mjs clicksel 'mat-select[id*=wie_aufmerksam]' >/dev/null; node br.mjs wait 700 >/dev/null; node br.mjs clicksel 'mat-option:has-text("Inberlinwohnen")' >/dev/null; node br.mjs wait 500 >/dev/null
node br.mjs clicksel 'label[for*=bestaetigung_datenschutzhinweis]' >/dev/null; node br.mjs wait 500 >/dev/null
node br.mjs js $T/wbs.js >/dev/null
st=$(printf '%s' 'const q=s=>document.querySelector(s);return [q("mat-select[formcontrolname=salutation]").innerText.trim(),q("mat-radio-button.mat-mdc-radio-checked, mat-radio-button.mat-radio-checked")?.innerText.trim(),q("mat-select[id*=wie_aufmerksam]").innerText.trim(),q("[id*=bestaetigung_datenschutzhinweis][type=checkbox]").checked,q("[formcontrolname=applicantMessage]").value.length].join("|")' | node br.mjs js - | tr -d '"')
echo "STATE $st"
case "$st" in "$SAL|$p35|Inberlinwohnen"*"|true|"[1-9][0-9][0-9]*) ;; *) echo "RESULT $n MISMATCH"; exit 1;; esac
node br.mjs clicksel 'button:has-text("Anfrage versenden")' >/dev/null; node br.mjs wait 7000 >/dev/null
printf '%s' 'return /Vielen Dank für das Übermitteln/.test(document.body.innerText)' | node br.mjs js - | grep -q true && echo "RESULT $n OK" || { node br.mjs shot $W/sul_err.png >/dev/null; echo "RESULT $n UNCLEAR"; }
