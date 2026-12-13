# Documents and self-disclosure
The user's PDFs are in `docs/`, listed in `profil.json` › `docs`: `{file, kind, validUntil, note}` (written at setup, SETUP.md block 7).
Never send them anywhere except the landlord's/platform's own upload field of an application — or, with the user's OK for that flat, as
a reply to a landlord we applied to. Never in plain contact forms that did not ask for them.

Which file answers which request (`kind`):
- `schufa` — SCHUFA / Bonität / Kreditauskunft. `validUntil` passed → do not upload; tell the user it expired.
- `income` — Einkommensnachweis / Gehaltsnachweise / "Nachweise zu Ihrem Einkommen" / financial situation / Bewerbermappe.
- `job` — Arbeitsvertrag / Beschäftigungs- or Arbeitgebernachweis / Nachweis Selbstständigkeit / Immatrikulation / Rentenbescheid.
- `landlord` — Mietschuldenfreiheit / Vermieterbescheinigung / Vormieterbescheinigung.
- `id` — Ausweis / Pass / Aufenthaltstitel: ONLY where the form or the landlord explicitly asks for an identity document.
- `wbs` — Wohnberechtigungsschein. · `guarantee` — Bürgschaft. · `other` — as its `note` says ("Sonstige / weitere Unterlagen").
Several files of one kind → in the order of the list, as many as the field allows; one slot only → the first. A `note` on a file is
the user's rule for it ("never upload automatically", "always first" …) and wins.
A request the list cannot answer → do not upload something else instead; "?" and say in the report which document is missing.

Upload: `node br.mjs upload '<css of the input[type=file]>' <file> [<file> …]`, then check the page shows the file names.
Plain contact forms without uploads (immowelt, ImmoScout, WG-Gesucht) → no attachment, letter unchanged.
rentcard: profile → "Your uploads" (the user uploads there himself at setup; a missing slot → report it).

Self-disclosure answers: `profil.json` › `selfDisclosure`, `insurance`, `person.birthPlace`, `wbs` — always the true value.
A landlord's own Selbstauskunft / Bewerberbogen (PDF): download it, fill it from `profil.json`, save it to `upload/<Street>/`, show it
to the user; sending needs his OK for that flat (CLAUDE.md §7 "Applications only by e-mail").
Never pay (rentcard Premium verification stays off) and never connect a bank account.
