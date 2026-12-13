#!/bin/bash
# tools/howoge/apply.sh <id>: HOWOGE 4-step visit wizard (recipes/howoge.md); prints RESULT
id=$1
node br.mjs nav "https://www.howoge.de/immobiliensuche/wohnungssuche/detail/$id.html" 5000 >/dev/null
h=$(printf '%s' 'return ([...document.querySelectorAll("a")].find(a=>/Besichtigung anfragen/i.test(a.innerText))||{}).href||""' | node br.mjs js - | tr -d '"')
[ -n "$h" ] || { echo "RESULT $id NO-LINK"; exit 1; }
node br.mjs nav "$h" 5000 >/dev/null
for k in wbs net-income schufa; do
  c=$(printf '%s' "return !!document.querySelector('#checkbox--$k:checked')" | node br.mjs js -)
  [ "$c" = true ] || { node br.mjs clicksel "label[for=checkbox--$k]:visible" >/dev/null 2>&1 || node br.mjs clicktext "zur Kenntnis genommen" >/dev/null 2>&1; }
  node br.mjs wait 700 >/dev/null
  c=$(printf '%s' "return !!document.querySelector('#checkbox--$k:checked')" | node br.mjs js -); [ "$c" = true ] || { echo "RESULT $id CHECKBOX-$k"; exit 1; }
  node br.mjs clicksel 'button:has-text("Weiter"):visible' >/dev/null; node br.mjs wait 1500 >/dev/null
done
st=$(printf '%s' 'return ["wbs","net-income","schufa"].map(k=>k+"="+!!document.querySelector("#checkbox--"+k+":checked"))+" fn:"+!!document.querySelector("[name=\"tx_howrealestate_visitform[visitRequest][firstName]\"]")' | node br.mjs js - | tr -d '"')
echo "STATE $st"
case "$st" in *fn:true*) ;; *) echo "RESULT $id NOT-AT-STEP4"; exit 1;; esac
printf '%s' 'const s=(n,v)=>{const e=document.querySelector("[name=\"tx_howrealestate_visitform[visitRequest]["+n+"]\"]");Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(e,v);for(const t of["input","change","blur"])e.dispatchEvent(new Event(t,{bubbles:true}))};s("firstName",ME.person.firstName);s("lastName",ME.person.lastName);s("email",ME.person.email);return 1' | node br.mjs js - >/dev/null
node br.mjs clicksel 'button:has-text("Anfrage senden"):visible' >/dev/null; node br.mjs wait 6000 >/dev/null
r=$(printf '%s' 'return location.href+" "+/Vielen Dank/.test(document.body.innerText)' | node br.mjs js - | tr -d '"')
case "$r" in *error=success*|*true) echo "RESULT $id OK";; *) echo "RESULT $id UNCLEAR $r"; exit 1;; esac
