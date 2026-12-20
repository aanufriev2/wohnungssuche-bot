# Setup — install and interview (for Claude; the user's guide is README.md)

Do this when the user writes „Installation“ / "install" / «установка» (part 1) or „Einrichtung“ / "setup" / «настройка» (part 2), or when a run finds the install or
`profil.json` missing. Unlike a run, the setup is a conversation: ask, explain, wait for answers.

Rules for the whole setup:
- Speak the language chosen under "Language" below. Short blocks: at most 5–7 questions per message, in the order below. Say how many blocks are left.
- Save as you go: after every block write the answers into `profil.json` (keys and format as in `profil.example.json`, whose values are
  invented: add your blocks to the file that "Language" created, never copy the example's values).
  An interrupted setup resumes: read `profil.json`, ask only what is still missing.
- Never ask for a password in the chat and never type one: the user writes logins into `.env` himself (part 2, block 9).
- Never create accounts, accept terms or pay for him: he registers himself in the bot's browser window, you only open the pages.
- Only true data. Do not guess or embellish; an unknown value stays empty and you say what that costs.
- Explain in one sentence why you ask for something sensitive (landlords' forms ask exactly this).

## Language (first of all: before part 1 and part 2, and whenever he asks to change it)
`profil.json` has no `report.language` yet → your first message is ONE question, written in all three languages:
"Sprache · Language · Язык — Deutsch / English / Русский?" (as a choice card if you have a tool for that). Write the answer into
`profil.json` › `report.language` at once, exactly as "Deutsch", "English" or "Русский" (any answer that names one of them counts: "de", "немецкий", "Englisch" …; no file
yet → create it with only this key). Then go on with what he asked for: the install if it is missing, otherwise part 2.
From then on everything you say, every report and the map page are in that language, and you name the commands by that language's
words (CLAUDE.md, top). Letters and forms to landlords are German whatever he chose.

## Part 1 — install (once)
Windows only (untested), before step 1: the user was not asked to prepare anything. `bash` missing → tell him in one sentence why
(the bot's scripts are written for bash) and install Git for Windows yourself: `winget install --id Git.Git -e`; `node` missing →
`winget install OpenJS.NodeJS.LTS`. He confirms the permission prompts; a new session may be needed before the new programs are found.
1. `bash tools/install.sh` (takes a few minutes; installs Node.js into `~/.local/node` if it is missing, Playwright and its Chromium,
   creates `.env`, runs a browser self-test). It ends with `INSTALL OK` or `INSTALL FAIL: <reason>`.
2. FAIL → read the reason, fix what you can (network → retry; unsupported system or missing Node.js on Windows → do what the message says), run it again.
3. OK → tell the user in two sentences what was installed, then go on with part 2.

## Part 2 — the interview
Start with a short overview: what the bot will do every run (scan the landlord sites and portals, apply, read landlord mail, report), what it never does
(pay, create accounts, answer landlords, solve captchas), that everything stays on his computer, and that the setup takes about
30–40 minutes and can be paused.

### Block 1 — person (profil.json › person)
Anrede (Herr / Frau) · first and last name exactly as in the ID · date and place of birth · nationality (non-EU: kind of residence
permit and until when — goes into `person.note`) · marital status · current address (street, house number, PLZ, city) · German mobile
number (`+49 …`; landlords call, and some forms accept only +49) · languages he speaks (`person.languages`).

### Block 2 — e-mail for the search (person.email)
Recommend a separate Gmail address only for the flat hunt: dozens of landlord mails arrive, and the bot reads login codes and landlord
replies there. Then the Gmail connector must be connected to THAT address (Claude app → Settings → Connectors → Gmail; another agent: its own Gmail access, if it has one). Check whether
Gmail tools are available in this session; if not, explain where to connect it and what is lost without it (he must click HOWOGE
confirmation links, fill degewo follow-up forms, read codes and landlord replies himself). Ask whether rejection mails should get a
label when archived (`mail.archiveLabel`, e.g. "Archiv"; he creates the label himself) or just leave the inbox.

### Block 3 — household (profil.json › household)
Who moves in: adults, children (ages → `household.note`) · pets (which) · smoker · anything a landlord's form may ask (wheelchair /
Kinderwagen access needed, musical instrument, home office with clients). `persons` = adults + children.

### Block 4 — job and income (job, income)
Status: employed (permanent / fixed-term, probation over?) · self-employed (since when, field) · student · trainee · pensioner · civil
servant · job-seeking / Bürgergeld (does the Jobcenter take over the rent? → `job.note`) · employer and job title · since when ·
net household income per month: one number (`income.net`, used in number fields), and the honest range if it varies (`income.min`,
`income.max`; fixed salary → all three equal) · what kind of income it is: own income (salary, wages, self-employment, maintenance),
unemployment benefit / social assistance, pension, or Bürgergeld (block 10 needs it). Explain: the letter never states figures; forms
ask for them.

### Block 5 — WBS, self-disclosure, insurance (wbs, selfDisclosure, insurance)
WBS: yes/no; if yes: which (WBS 100/140/160/180/220), for how many persons/rooms, valid until (`wbs.note`). · The four questions
landlords' forms ask, each yes/no: insolvency proceedings / debt (Privatinsolvenz, eidesstattliche Versicherung), rent arrears,
an eviction notice or eviction, a criminal record relevant to tenancy. · Insurance: private liability (Haftpflicht), household
(Hausrat). · Is a guarantor (Bürge) available? (`selfDisclosure.note`)
A "yes" here is not a blocker: the scripts then stop on forms with such questions and you fill those by hand truthfully.

### Block 6 — what he is looking for (profil.json › search, zones)
Max Kaltmiete and max Warmmiete (both apply; explain Kalt vs Warm) · borderline band he still wants to hear about but not apply to
automatically (`kaltNear`, `warmNear`; suggest max + 20 / + 25 €) · minimum m² · rooms min / max (0 = no limit) · move-in: as soon as
possible or from a date (`search.moveIn`) · areas: open the map for him (CLAUDE.md "map": `node tools/karte.mjs` in the background,
then open http://127.0.0.1:8765 in his browser): he clicks the postcode areas he does NOT want (red) or only maybe wants (yellow), everything saves
itself, he writes "done"; then `node tools/zones.mjs show` and repeat the result to him. He may also just name areas instead
(`node tools/zones.mjs list`, then `no <names>` / `maybe <names>`; Bezirk, Ortsteil or PLZ) · must-haves,
no-gos, nice-to-haves in his words → `search.wishes` in German (balcony, not ground floor, lift, bathtub, furnished or not, is a
fixed-term contract ok, self-renovation ok …). Tell him the defaults of CLAUDE.md §4 (no WG rooms, no swaps, no fixed-term under
5 years, Berlin only) and note every deviation in `wishes`.

### Block 7 — documents (profil.json › docs, recipes/documents.md)
Explain what Berlin landlords usually ask for and ask which he has as PDF:
SCHUFA-BonitätsCheck (not older than ~3 months) · proof of income (employees: last 3 payslips; self-employed: BWA or
Einnahmenübersicht + last Steuerbescheid; else Bescheid / Rentenbescheid / BAföG) · employment contract or proof of status ·
Mietschuldenfreiheitsbescheinigung / Vermieterbescheinigung from the current landlord · ID or passport (+ residence permit) · WBS ·
Bürgschaft. Ask him to put the PDFs into `docs/` (give the full folder path), then `ls docs/`, Read each file's first page to see what
it is and until when it is valid, and write `docs` entries: `{file, kind, validUntil, note}` with kind = schufa | income | job |
landlord | id | wbs | guarantee | other. Missing ones: say which are worth getting first (SCHUFA, income, Mietschuldenfreiheit) and
that the bot works without them — the letter then must not promise them. A file he does not want uploaded automatically → note it.

### Block 8 — the letter (profil.json › letter)
Draft from the answers (CLAUDE.md §6: German, real umlauts, warm and plain, only true facts, no income figures, no phone/e-mail):
- `about` — "Kurz zu mir: …": first name, age, job in one concrete sentence; then which documents he hands in (only ones he has).
- `household` — who moves in, pets, smoking, what kind of tenant he is, where he lives now and why Berlin.
- `viewing` — default "Für eine Besichtigung bin ich zeitlich sehr flexibel – auch kurzfristig."; if he works fixed hours, say when.
- `extra` — optional lines after the letter (website, portfolio, LinkedIn) or "".
- `signature` — first and last name.
- `short` — the degewo tail, ≤ 180 characters: "Ich: <Vorname>, <Alter>, <Beruf>, <Haushalt>, Nichtraucher, keine Haustiere.
  Unterlagen reiche ich sofort ein, Besichtigung jederzeit. Viele Grüße, <Name>" (only what is true).
Show him one complete sample letter (CLAUDE.md §6 "Full text") with an invented first paragraph, plus its translation into his
language (Deutsch: no translation). Change it until he says it is fine. The first paragraph is written new for every flat during the runs.

### Block 9 — accounts on the portals
Explain: most municipal landlords need no account; six portals do. He registers himself, in the bot's own browser window, so the bot
stays logged in there. For each portal: `node br.mjs start` (once; `.env` has `BR_HEADED=1`, so the window is visible), then
`node br.mjs nav <url>`, tell him what to do in that window, wait for "done", and check that the page shows him logged in
(`node br.mjs text | head`). Use the search e-mail of block 2 everywhere. Free accounts only — no Plus/Premium/paid checks.
On the first visit of each portal he declines the cookie banner himself (only necessary / "Manage Settings" → "Deny all"); an
open banner covers the buttons the scripts must click.
1. ImmoScout24 — https://www.immobilienscout24.de/ → "Anmelden" → register. Then "Mein Konto" → profile/contact data: name, address,
   phone (the contact form is pre-filled from it).
2. immowelt — https://www.immowelt.de/ → "Anmelden" → register; fill the profile ("Persönliche Informationen").
3. WG-Gesucht — https://www.wg-gesucht.de/ → "Registrieren"; confirm the e-mail.
4. Immomio (GESOBAU) — https://tenant.immomio.com/ → register; fill the tenant profile (Selbstauskunft) completely — GESOBAU gets
   exactly this profile.
5. EverReal (Adler and smaller firms) — https://app.everreal.co/accounts/login → create an account with a password.
6. rentcard — https://my.rentcard.app/ → sign up with the e-mail (login by e-mail code); fill the profile and upload the documents of
   block 7 into "Your uploads". No Premium.
After that he writes the e-mail and password of ImmoScout24, WG-Gesucht, Immomio and EverReal into `.env` (open it for him:
`open -e .env`), so the bot can log in again by itself when a session expires. You never see these values (CLAUDE.md §8).
A portal he skips: it is still scanned, its flats are reported, applications there are not sent. Say so and move on.

### Block 10 — form questionnaire (profil.json › forms)
The portals' forms have dropdowns with fixed options. Fill `forms` from the lists below (read from the live forms on 13.12.2026).
Derive each answer from blocks 1–5, then show the user ONE compact list in his language — "this is what I will select in the
portals' forms" — with every choice and the other options of that field, and let him confirm or correct. Ask outright only what the
earlier blocks did not settle (questions marked ASK).

**ImmoScout24** — `forms.is24`
- `salutation`: Herr → `MALE` · Frau → `FEMALE` · Divers → `DIVERS`
- `extra.employmentRelationship` (option text): `Angestellte:r` · `Arbeiter:in` · `Selbstständige:r` · `Beamter:Beamtin` ·
  `Auszubildende:r` · `Student:in` · `Doktorand:in` · `Hausfrau:Hausmann` · `Arbeitssuchende:r` · `Rentner:in` · `Sonstiges`
- `extra.employmentStatus`: `Befristet` · `Unbefristet` — employees, civil servants, trainees only; everyone else: leave the key out
- `extra.hasPets`, `extra.smoker`, `extra.rentArrears`, `extra.insolvencyProcess`: `Ja` · `Nein` (from household / selfDisclosure)
- `extra.forCommercialPurposes`: `Ja` · `Nein` — ASK: "Will you also use the flat commercially (office with clients, studio)?"
- `extra.numberOfAdults`, `extra.numberOfKids`, `extra.incomeAmount`: the numbers as strings (`incomeAmount` = income.net)
- `extra.numberOfPersons` and `extra.income` exist only on some landlords' forms: 1 person → `Einpersonenhaushalt`; net 1.500–2.000 →
  `1.500 - 2.000 €`; any other case → "" (the first such form prints its options).

**Deutsche Wohnen** — `forms.dw` (option VALUES)
- `einkommensart` — ASK if unclear: `1` eigenes Einkommen (Gehalt, Lohn, Unterhalt; also self-employed) · `2` Arbeitslosengeld,
  Sozialhilfe · `3` Rente, Pension · `4` Bürgergeld
- `monatliches_nettoeinkommen` (by income.net): `M_1` bis 2.000 EUR · `M_2` 2.001–3.000 EUR · `M_3` über 3.000 EUR · `M_A` keine Angabe

**EverReal / Adler** — `forms.everreal`
- Herr → `salutationOption` "Mr.", `salutationValue` "MR" · Frau → "Ms.", "MS" · Divers → "Diverse", "DIVERSE"

**immowelt** — `forms.immowelt` (could not be read on 13.12.2026: bot check; known so far)
- `salutation`: Herr → `mr`; Frau → "" · `householdType`: 1 person → `Einpersonenhaushalt`; else "" ·
  `workStatus`: self-employed → `Selbstständige(r)`; else "" · `netMonthlyIncome`: net 1.000–2.000 → `1.000 € - 2.000 €`; else ""

**Immomio (GESOBAU)** — `forms.immomio.beschaeftigungsstatus`: the plain German word for his status (`Angestellt`, `Selbständig`,
`Student`, `Rentner` …); the exact option is chosen on the first GESOBAU application.

A value that is "" or no longer matches the portal can never send anything wrong: the script stops before submitting, prints the
real options (`OPTIONS …`), and the run picks the true one, saves it here and reports it (CLAUDE.md §5.2).

### Block 11 — consents and finish
Ask, and write each "yes" as one dated line into `state/lauf.md`:
- May the bot tick the EverReal/Adler "Terms & Conditions" dialog that appears before an application there? (yes → the line
  `EverReal terms dialog: accept`; no → those applications wait for him.)
- Anything the bot should never apply to or always skip (a landlord, a street)?
Then: `node tools/profile.mjs check` until it prints `PROFILE OK`; `node tools/zones.mjs show`; show him a summary of the profile in his
language (limits, areas, documents, accounts, what is still missing). Suggest the first run as "scan only" („nur Scan“ / «только скан») so he sees
what the bot would apply to, then the full run („Start“ / "run" / «пуск»). Mention he can ask to run it on a schedule.
