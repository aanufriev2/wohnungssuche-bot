#!/bin/bash
# tools/adler_apply.sh <id> <uuid> <MM/DD/YYYY> <letters.json>: fill Adler form, Apply now, rentcard short flow; prints RESULT line
# (normally called by tools/apply.mjs adler …, which computes the date from the listing's "frei ab")
# The form's one yes/no toggle ("Do you have pets?", read 13.12.2026) is answered from household.pets. The rentcard steps after it leave the
# WBS / insolvency / missed-rent toggles OFF → only for profiles where that is true (profile.mjs: plain); else by hand (recipe).
id=$1; u=$2; want=$3; LJ=$4; S=$(dirname $0); B="node br.mjs"; eval "$(node tools/profile.mjs env)"
[ -n "$want" ] && [ -f "$LJ" ] || { echo "RESULT $id USAGE"; exit 2; }
[ "$P_PLAIN" = true ] || { echo "RESULT $id MANUAL (WBS or a self-disclosure 'yes': the rentcard toggles must be set by hand, recipes/everreal-rentcard.md)"; exit 1; }
$B nav "https://adler-ag.everreal.co/candidates/public/apply/$u/applications/step1" 6000 >/dev/null
node $S/adler_letter.js $id "$LJ"
$B js .work/f$id.js >/dev/null
$B clicksel 'div.MuiSelect-select' >/dev/null; $B wait 1000 >/dev/null
so=$(echo 'const os=[...document.querySelectorAll("[role=option]")],o=os.find(x=>x.innerText.trim()==ME.forms.everreal.salutationOption);if(!o)return "OPTIONS salutation: "+os.map(x=>x.innerText.trim()).join(" / ");for(const t of ["pointerdown","mousedown","mouseup","click"])o.dispatchEvent(new MouseEvent(t,{bubbles:true}));return "ok"' | $B js - | tr -d '"')
[ "$so" = ok ] || { echo "$so"; echo "RESULT $id OPTION-MISMATCH (profil.json forms.everreal.salutationOption)"; exit 1; }
$B wait 700 >/dev/null
$B clicktext 'Truthfulness confirmation' >/dev/null; $B clicktext 'Obligation confirmation' >/dev/null
$B clicksel "button[value=$P_HOUSEHOLD_PETS]" >/dev/null
# date field is a typeable MM/DD/YYYY sectioned input: focus it, select all sections, type the digits
$B clicksel '[name=desiredStartDate]' >/dev/null; $B wait 1000 >/dev/null
$B key Escape >/dev/null; $B clicksel '[name=desiredStartDate]' >/dev/null; $B wait 800 >/dev/null; $B key Control+a >/dev/null; $B type "${want//\//}" >/dev/null; $B wait 500 >/dev/null
st=$(echo 'const g=n=>document.querySelector("[name="+n+"]");const p=[...document.querySelectorAll("button[aria-pressed=true]")].map(b=>b.innerText).join(",");return [g("desiredStartDate").value,g("salutation").value==ME.forms.everreal.salutationValue?"sal-ok":"sal:"+g("salutation").value,g("city").value==ME.person.city,g("netMonthlyIncome").value.replace(/\D/g,"")==String(ME.income.net),g("noTotalPeopleMovingIn").value==String(ME.household.persons),g("truthfulnessConfirmation").checked,g("obligationConfirmation").checked,p==(ME.household.pets?"Yes":"No")?"pets-ok":"pets:"+p,g("message").value.length>300].join("|")' | $B js - | tr -d '"[] \n')
echo "$id form: $st"
case "$st" in "$want|sal-ok|true|true|true|true|true|pets-ok|true") ;; *) echo "RESULT $id FORM-MISMATCH (date|salutation|city|income|persons|truth|obligation|pets|letter)"; exit 1;; esac
$B clicksel 'button:has-text("Apply now")' >/dev/null; $B wait 9000 >/dev/null
for i in 1 2 3 4 5 6; do
  url=$(echo 'return location.href' | $B js - | tr -d '"')
  case "$url" in
    *thank-you*) echo "RESULT $id SENT $url"; exit 0;;
    *short-application*) $B clicksel 'button:has-text("Continue with complete application")' >/dev/null;;
    *further-info*) n=$(echo 'return [...document.querySelectorAll("input[type=checkbox]")].filter(c=>c.checked).length' | $B js -); [ "$n" = 0 ] || { echo "RESULT $id TOGGLE-ON $url"; exit 1; }; $B clicksel 'button:has-text("Continue")' >/dev/null;;
    *subscription*) $B clicksel 'button:has-text("Continue without advantages")' >/dev/null;;
    *verification-options*) $B clicksel 'button:has-text("Proceed without verification")' >/dev/null;;
    *) echo "RESULT $id STUCK $url"; $B shot .work/stuck$id.png >/dev/null; exit 1;;
  esac
  $B wait 6000 >/dev/null
done
echo "RESULT $id LOOP $url"; exit 1
