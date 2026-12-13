#!/bin/bash
# tools/rentcard_finalize.sh '<address substring>': rentcard Finalize → full application; prints RESULT
A="$1"; S=$(dirname $0); B="node br.mjs"; eval "$(node tools/profile.mjs env)"
# all self-disclosure toggles stay OFF → only for profiles where that is true (profile.mjs: plain)
[ "$P_PLAIN" = true ] || { echo "RESULT $A MANUAL (self-disclosure not all 'no': do Finalize by hand, recipes/everreal-rentcard.md)"; exit 1; }
$B nav 'https://my.rentcard.app/customer-area/applications' 6000 >/dev/null
xy=$(A="$A" node -e 'console.log(`const btns=[...document.querySelectorAll("button,a")].filter(x=>/^Finalize$/.test(x.innerText.trim()));for(const b of btns){let c=b;for(let i=0;i<6;i++){c=c.parentElement;const m=c.innerText.match(/Finalize/g)||[];if(m.length>1)break;if(c.innerText.includes(${JSON.stringify(process.env.A)})){b.scrollIntoView({block:"center"});const r=b.getBoundingClientRect();return Math.round(r.x+r.width/2)+" "+Math.round(r.y+r.height/2)}}}return "none"`)' | $B js - | tr -d '"')
[ "$xy" = none ] && { echo "RESULT $A NO-FINALIZE"; exit 1; }
$B click $xy >/dev/null; $B wait 5000 >/dev/null
app=$(echo 'return (location.href.match(/application=([0-9a-f-]{36})/)||[])[1]||""' | $B js - | tr -d '"')
[ -n "$app" ] || { echo "RESULT $A NO-APP-ID"; exit 1; }
$B nav "https://my.rentcard.app/profile-assessment?application=$app" 7000 >/dev/null
t=$(echo 'return document.body.innerText.slice(0,300)' | $B js -); echo "$t" | grep -q "$A" || { echo "RESULT $A WRONG-PAGE"; exit 1; }
echo "app $app"
for i in 1 2 3 4 5 6; do
  st=$(echo 'const d=document.querySelector("[role=dialog]");const u=location.href;if(/thank-you/.test(u))return "DONE "+u;if(/Complete without an upgrade/.test(document.body.innerText))return "PREMIUM";if(!d)return "NODIALOG";if([...document.querySelectorAll("[role=dialog]")].some(x=>/know more about you/.test(x.innerText)))return "KNOW";if(d.querySelector("[name=sharePolicy]"))return "READY";return "OTHER"' | $B js - | tr -d '"')
  case "$st" in
    DONE*) [ -n "$sub" ] || { echo "RESULT $A THANKYOU-WITHOUT-SUBMIT"; exit 1; }
           $B nav 'https://my.rentcard.app/customer-area/applications' 6000 >/dev/null
           stat=$(node $S/rentcard_status.js "$A" | $B js - | tr -d '"')
           echo "RESULT $A SENT status=$stat"; exit 0;;
    KNOW) xy=$(echo 'const d=[...document.querySelectorAll("[role=dialog]")].find(x=>/know more about you/.test(x.innerText));const r=d.querySelector("input[type=text]").getBoundingClientRect();return Math.round(r.x+r.width/2)+" "+Math.round(r.y+r.height/2)' | $B js - | tr -d '"')
          $B click $xy >/dev/null; $B key Control+A >/dev/null; $B type "$P_PERSON_BIRTHPLACE" >/dev/null
          chk=$(echo 'const d=[...document.querySelectorAll("[role=dialog]")].find(x=>/know more about you/.test(x.innerText));return d.querySelector("input[type=text]").value+"|"+[...d.querySelectorAll("input[type=checkbox]")].filter(c=>c.checked).length' | $B js - | tr -d '"')
          [ "$chk" = "$P_PERSON_BIRTHPLACE|0" ] || { echo "RESULT $A KNOW-CHECK $chk"; exit 1; }
          $B clicksel '[role=dialog] button:has-text("Save")' >/dev/null;;
    READY) on=$(echo 'return document.querySelector("[role=dialog] [name=sharePolicy]").checked' | $B js -)
           [ "$on" = true ] || $B click $(echo 'const r=document.querySelector("[role=dialog] [name=sharePolicy]").getBoundingClientRect();return Math.round(r.x+r.width/2)+" "+Math.round(r.y+r.height/2)' | $B js - | tr -d '"') >/dev/null
           ok=$(echo 'const d=document.querySelector("[role=dialog]");return d.querySelector("[name=sharePolicy]").checked+"|"+d.querySelector("[name=allowAds]").checked' | $B js - | tr -d '"')
           [ "$ok" = "true|false" ] || { echo "RESULT $A CHECKBOX $ok"; exit 1; }
           $B clicksel '[role=dialog] button:has-text("Submit")' >/dev/null; sub=1;;
    PREMIUM) $B clicksel 'button:has-text("Complete without an upgrade")' >/dev/null; sub=1;;
    *) $B shot .work/fin_err.png >/dev/null; echo "RESULT $A STATE $st"; exit 1;;
  esac
  $B wait 5000 >/dev/null
done
echo "RESULT $A LOOP"; exit 1
