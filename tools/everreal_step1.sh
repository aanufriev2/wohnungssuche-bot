#!/bin/bash
# tools/everreal_step1.sh <key> <letters.json> [MM/DD/YYYY, default next 1st]: fill current EverReal step1 (date, letter), Apply now, run rentcard flow
k=$1; want=${3:-$(node -e 'import("./tools/lib/letter.mjs").then(m=>console.log(m.moveIn("sofort").us))')}; S=$(dirname $0); B="node br.mjs"; eval "$(node tools/profile.mjs env)"
[ "$P_PLAIN" = true ] || { echo "RESULT MANUAL (WBS or a self-disclosure 'yes': the rentcard toggles must be set by hand, recipes/everreal-rentcard.md)"; exit 1; }
m=$(node tools/letter.mjs $2 $k)
printf '%s' "const e=document.querySelector('[name=message]');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(e,$m);for(const t of ['input','change','blur'])e.dispatchEvent(new Event(t,{bubbles:true}));return e.value.length" | $B js - >/dev/null
$B clicksel '[name=desiredStartDate]' >/dev/null; $B wait 800 >/dev/null; $B key Control+a >/dev/null; $B type "${want//\//}" >/dev/null; $B wait 500 >/dev/null; $B key Escape >/dev/null
st=$(printf '%s' 'const g=n=>document.querySelector("[name="+n+"]");return [g("desiredStartDate").value,g("salutation").value==ME.forms.everreal.salutationValue?"sal-ok":"sal:"+g("salutation").value,g("firstName").value==ME.person.firstName&&g("lastName").value==ME.person.lastName?"name-ok":"name:"+g("firstName").value+" "+g("lastName").value,g("message").value.length>300].join("|")' | $B js - | tr -d '"')
echo "FORM $st"
case "$st" in "$want|sal-ok|name-ok|true") ;; *) echo "RESULT MISMATCH (date|salutation|name|letter; the form is pre-filled from the EverReal account)"; exit 1;; esac
$B clicksel 'button:has-text("Apply now")' >/dev/null; $B wait 9000 >/dev/null
for i in 1 2 3 4 5 6 7; do
  url=$(echo 'return location.href' | $B js - | tr -d '"')
  case "$url" in
    *thank-you*) echo "RESULT SENT $url"; exit 0;;
    *short-application*) $B clicksel 'button:has-text("Continue with complete application")' >/dev/null;;
    *further-info*) n=$(echo 'return [...document.querySelectorAll("input[type=checkbox]")].filter(c=>c.checked).length' | $B js -); [ "$n" = 0 ] || { echo "RESULT TOGGLE-ON $url"; exit 1; }; $B clicksel 'button:has-text("Continue")' >/dev/null;;
    *subscription*) $B clicksel 'button:has-text("Continue without advantages")' >/dev/null;;
    *verification-options*) $B clicksel 'button:has-text("Proceed without verification")' >/dev/null;;
    *everreal.co*) t=$(echo 'return document.body.innerText.slice(0,600)' | $B js -); echo "STILL EVERREAL: $t"; if echo "$t" | grep -q "I agree to the Terms"; then $B clicktext 'I agree to the Terms & Conditions' >/dev/null; $B clicksel 'button:has-text("Accept & confirm")' >/dev/null; else echo "RESULT STUCK $url"; $B shot .work/bxstuck.png >/dev/null; exit 1; fi;;
    *) echo "RESULT STUCK $url"; $B shot .work/bxstuck.png >/dev/null; exit 1;;
  esac
  $B wait 6000 >/dev/null
done
echo "RESULT LOOP $url"; exit 1
