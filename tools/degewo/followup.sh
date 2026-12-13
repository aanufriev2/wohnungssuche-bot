#!/bin/bash
# tools/degewo/followup.sh <form-url>: degewo "Bitte füllen Sie das beigefügte Formular aus" form (recipes/degewo.md); prints RESULT
# Answers from profil.json: phone, persons, children, net income; WBS holders → fill by hand (the form then asks for the WBS details).
u=$1; eval "$(node tools/profile.mjs env)"
[ "$P_WBS_HAS" = true ] && { echo "RESULT MANUAL (WBS holder: fill this form by hand, recipes/degewo.md)"; exit 1; }
node br.mjs nav "$u" 8000 >/dev/null
node br.mjs clicksel '[id$="telefonnummer_0"]' >/dev/null; node br.mjs key ControlOrMeta+a >/dev/null; node br.mjs type "$P_PERSON_PHONE" >/dev/null
node br.mjs clicksel '[id$="numberPersonsTotal_0"]' >/dev/null; node br.mjs type "$P_HOUSEHOLD_PERSONS" >/dev/null; node br.mjs wait 1000 >/dev/null
if printf '%s' 'return !!document.querySelector("[id$=kids_1]")' | node br.mjs js - | grep -q true; then node br.mjs clicksel '[id$="kids_1"]' >/dev/null; node br.mjs type "$P_HOUSEHOLD_CHILDREN" >/dev/null; fi
if printf '%s' 'return !!document.querySelector("[id*=monthly_net_income]")' | node br.mjs js - | grep -q true; then node br.mjs clicksel '[id*="monthly_net_income"]' >/dev/null; node br.mjs type "$P_INCOME_NET" >/dev/null; fi
node br.mjs clicksel 'mat-select' >/dev/null; node br.mjs wait 800 >/dev/null; node br.mjs clicktext 'Für mich selbst' >/dev/null; node br.mjs wait 800 >/dev/null
st=$(printf '%s' 'return [...document.querySelectorAll("input,mat-select")].filter(e=>e.offsetParent&&e.type!="checkbox").map(e=>(e.id.split("_input_").pop()||e.id).slice(-30)+"="+(e.value||e.innerText||"")).join(" | ")' | node br.mjs js - | tr -d '"')
case "$st" in *"telefonnummer_0=$P_PERSON_PHONE"*"numberPersonsTotal_0=$P_HOUSEHOLD_PERSONS"*"Für mich selbst"*) ;; *) echo "RESULT FORM-MISMATCH $st"; exit 1;; esac
node br.mjs clicktext 'Absenden' >/dev/null; node br.mjs wait 6000 >/dev/null
r=$(printf '%s' 'return location.href+" "+(/erfolgreich abgeschickt/.test(document.body.innerText))' | node br.mjs js - | tr -d '"')
case "$r" in *true) echo "RESULT OK";; *) echo "RESULT UNCLEAR $r"; exit 1;; esac
