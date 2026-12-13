# Working state (read this at the start of every run; keep it short)
# "+" lines → state/applied.md, history → state/history.md (both only via tools/check.mjs / tools/record.mjs).

- "+" = application sent, NEVER send again (the scripts check; by hand: `node tools/check.mjs` first). "?" = try again next run.
- NEUES-BERLIN-ZAEHLER: 0
- Wishes the user states during the search (limits, areas, "never this landlord" …): limits and areas go into profil.json /
  `node tools/zones.mjs`; everything else is written here as one dated line and followed from then on.

? OPEN
