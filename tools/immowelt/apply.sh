#!/bin/bash
# tools/immowelt/apply.sh <letters.json> <key> <url> <workdir> [moveIn option text]: immowelt apply, short or long form; prints RESULT
# Person and dropdown texts from profil.json (person, forms.immowelt). "OPTIONS <field>: a / b / …" = the profile's text is not an option
# of that dropdown (or still empty): put the right one into profil.json forms.immowelt.<field> and rerun.
L=$1; k=$2; u=$3; W=$4; MV=${5:-So bald wie möglich}; b(){ node br.mjs "$@"; }
eval "$(node tools/profile.mjs env)"; bad=0
pick(){ b clicksel "[data-iw=$1]" >/dev/null; [ -n "$2" ] && b clicksel "[role=option]:has-text(\"$2\")" 2>&1 | grep -q '^clicked' && return
  echo "OPTIONS $1: $(printf '%s' 'return [...document.querySelectorAll("[role=option]")].map(o=>o.innerText.trim()).join(" / ")' | b js - | tr -d '"')"; b key Escape >/dev/null; bad=1; }
b nav "$u" 5000 >/dev/null
printf '%s' 'const r=document.querySelector("#usercentrics-root")?.shadowRoot;if(r){r.querySelector("[data-testid=uc-customize-button]")?.click();await new Promise(x=>setTimeout(x,1500));r.querySelector("[data-testid=uc-deny-all-button]")?.click()}return 1' | b js - >/dev/null
tag=$(b js tools/iw-tag.js | tr -d '"'); echo "TAG $tag"
case "$tag" in *contacted=true*) echo "RESULT $k ALREADY-CONTACTED"; exit 0;; *"ERROR salutation"*) echo "OPTIONS $tag"; echo "RESULT $k OPTION-MISMATCH (profil.json forms.immowelt.salutation)"; exit 1;; *"NO FORM"*|*ERROR*) echo "RESULT $k NOFORM"; exit 1;; esac
node tools/letter.mjs $L $k | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>process.stdout.write(JSON.parse(s)))' > $W/iw_$k.txt
b clicksel 'form textarea[name=message]' >/dev/null; b key ControlOrMeta+a >/dev/null; b key Backspace >/dev/null; b type "$(cat $W/iw_$k.txt)" >/dev/null
case "$tag" in *SHORT*) ;; *)
b clicksel '[data-iw=salutation]' >/dev/null
for n in firstName lastName email; do case $n in firstName) v=$P_PERSON_FIRSTNAME;; lastName) v=$P_PERSON_LASTNAME;; email) v=$P_PERSON_EMAIL;; esac
  cur=$(printf '%s' "return document.querySelector('form input[name=$n]').value" | b js - | tr -d '"'); [ "$cur" = "$v" ] || { b clicksel "form input[name=$n]" >/dev/null; b key ControlOrMeta+a >/dev/null; b type "$v" >/dev/null; }; done
cur=$(printf '%s' "return document.querySelector('form input[name=phoneNumber]')?.value||''" | b js - | tr -d '"'); [ "$cur" = "$P_PERSON_PHONEE164" ] || { b clicksel '[data-iw=phone]' >/dev/null; b type "$P_PERSON_PHONENAT" >/dev/null; }
for n in street zipCode city; do case $n in street) v="$P_PERSON_STREET $P_PERSON_HOUSENO";; zipCode) v=$P_PERSON_ZIP;; city) v=$P_PERSON_CITY;; esac
  has=$(printf '%s' "const e=document.querySelector('form input[name=$n]');return e&&e.offsetParent?e.value||'EMPTY':'NONE'" | b js - | tr -d '"'); [ "$has" = EMPTY ] && { b clicksel "form input[name=$n]" >/dev/null; b type "$v" >/dev/null; }; done
pick householdType "$P_FORMS_IMMOWELT_HOUSEHOLDTYPE"
pick workStatus "$P_FORMS_IMMOWELT_WORKSTATUS"
pick netMonthlyIncome "$P_FORMS_IMMOWELT_NETMONTHLYINCOME"
pick preferredMoveInDate "$MV"
[ $bad = 0 ] || { echo "RESULT $k OPTION-MISMATCH"; exit 1; }
;; esac
chk=$(printf '%s' 'const f=document.querySelector("form textarea[name=message]").closest("form");const g=n=>f.querySelector("[name="+n+"]");const s=f.querySelector("select[name=householdType]");if(!s)return g("message").value.length+"|short|";const me=ME.person,sal=[...f.querySelectorAll("input[name=salutation]")].filter(e=>e.checked).map(e=>e.value)[0];return g("message").value.length+"|"+(sal==ME.forms.immowelt.salutation&&g("firstName").value==me.firstName&&g("lastName").value==me.lastName&&g("email").value==me.email&&g("phoneNumber").value==me.phoneE164&&[s,g("workStatus"),g("netMonthlyIncome"),g("preferredMoveInDate")].every(e=>e.value)?"full-ok":"MISMATCH "+[sal,g("firstName").value,g("lastName").value,g("email").value,g("phoneNumber").value,s.value,g("workStatus").value,g("netMonthlyIncome").value,g("preferredMoveInDate").value].join(","))+"|"' | b js - | tr -d '"'); echo "CHK $chk"
case "$chk" in *"|short|"*|*"|full-ok|"*) ;; *) echo "RESULT $k CHECK-FAIL"; exit 1;; esac
b clicksel "[data-iw=submit]" >/dev/null
b wait 6000 >/dev/null
r=$(printf '%s' 'return location.search+" "+/Kontaktanfrage gesendet/.test(document.body.innerText)+" "+(document.body.innerText.match(/erfolgreich an[^\n]*/)||[""])[0]' | b js - | tr -d '"')
case "$r" in *view=confirm*true*) echo "RESULT $k OK $r";; *) echo "RESULT $k UNCLEAR $r"; exit 1;; esac
