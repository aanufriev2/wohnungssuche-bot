#!/bin/bash
# tools/dw/apply.sh <letters.json> <id> <path-from-scan> <workdir>: Deutsche Wohnen form (recipes/deutsche-wohnen.md); prints RESULT
# FILL-FAIL "<name> OPTIONS value=text/…" = profil.json forms.dw.<name> is empty or not an option of that select: pick one, save it, rerun.
T=$(dirname $0); L=$1; id=$2; u=$3; W=$4
node br.mjs nav "https://www.deutsche-wohnen.com$u" 4000 >/dev/null
m=$(node $T/../letter.mjs $L $id)
node tools/tpl.mjs $T/fill.tpl $W/dw_$id.js "MSG=$m"
r=$(node br.mjs js $W/dw_$id.js | tr -d '"\n'); [ "$r" = ok ] || { echo "RESULT $id FILL-FAIL $r"; exit 1; }
for attempt in 1 2 3; do
  node br.mjs js $T/submit.js >/dev/null
  for i in 1 2 3 4 5 6 7; do node br.mjs wait 5000 >/dev/null; st=$(node br.mjs js $T/status.js | tr -d '" \n'); [ "$st" = OK ] && { echo "RESULT $id OK"; exit 0; }; [ "$st" = ERR ] && break; done
  [ "$st" = ERR ] || { echo "RESULT $id UNCLEAR $st"; exit 1; }
done
echo "RESULT $id ERR3"; exit 1
