# EverReal (Adler + small firms) and rentcard
**Script (normal path):** Adler: `node tools/apply.mjs adler <listing id> --uuid <uuid> --p1 "…" --frei … --addr "<Street Nr, …>"` (form + Apply now + rentcard short flow + Finalize). Other EverReal firm with the step1 form already open (e.g. after a BIDDEX magic link): `node tools/apply.mjs everreal <key> --src RENTCARD|IMMOWELT --p1 "…" --addr "…"`. Logins, the Terms dialog and manual steps: below.
Mechanics: EV = dispatch pointerdown/mousedown/mouseup/click; inputs = native value setter + input/change/blur. REAL click = a real mouse click: `node br.mjs clicksel/clicktext/click`. "computer wait" = `node br.mjs wait`, screenshot = `node br.mjs shot`, find/ref = `clicktext`/`clicksel`.

RULE: on EVERY EverReal form submit ONLY via "Apply now" / "Jetzt bewerben"; NEVER "Submit a short inquiry instead" / "Stattdessen Kurzanfrage einreichen". Then make it a FULL rentcard application (Finalize below).

## Form fields (Adler: https://adler-ag.everreal.co/candidates/public/apply/<uuid>/applications/step1; other firms: https://<firma>.everreal.co/candidates/public/apply/<uuid>/applications/step1, same host+uuid as the exposé)
Adler (EverReal, React/MUI): https://adler-ag.everreal.co/candidates/public/apply/<uuid>/applications/step1. desiredStartDate DD.MM.YYYY; salutation: EV on div.MuiSelect-select, wait 1 s, click the role=option for person.salutation (English form, options read 13.12.2026: "Mr." [MR] · "Ms." [MS] · "Diverse" [DIVERSE] = profil.json forms.everreal.salutationOption / salutationValue); firstName, lastName, cellPhoneNumber, email, city, netMonthlyIncome = income.net, noTotalPeopleMovingIn = household.persons, message; checkboxes truthfulnessConfirmation + obligationConfirmation; the one yes/no toggle "Do you have pets?" = household.pets (button[value=true|false]). The rentcard steps after "Apply now" leave the WBS / insolvency / missed-rent toggles OFF, so the script runs only when wbs.has and selfDisclosure are all "no"; otherwise it prints MANUAL → do the application by hand with the true answers. 
rentcard → other EverReal firms (tested 04.10.2026 on savvy/Comood): https://<firma>.everreal.co/candidates/public/apply/<uuid>/applications/step1 (same host and uuid as the exposé). Fields differ per firm: list all input/textarea names first and fill whatever exists: desiredStartDate, firstName, lastName, cellPhoneNumber (person.phone without spaces), email, street, number, zipCode, city, country (plain text input) — all from profil.json person —, netMonthlyIncome = income.net, noTotalPeopleMovingIn = household.persons, message (full letter). MUI selects (EV on each div.MuiSelect-select, wait 1 s, EV on role=option, read options first): salutation = person.salutation; feedbackQuestion.selectedValue "Sonstige" → then textarea feedbackQuestion.additionalInfo = "rentcard.app"; custom.grundDesUmzugs "Ortswechsel"; an unknown required select → pick the closest neutral answer and mention it in the report. Ja/Nein toggle buttons: the question "Ist Ihr mtl. Haushaltseinkommen … ausreichend, um die mtl. Miete zu begleichen?" → "Ja"; any other yes/no (Haustiere, WBS, Raucher …) → the true answer from profil.json (household.pets, wbs.has, household.smoker); verify via aria-pressed. Tick every confirmation checkbox (truthfulnessConfirmation, dataPrivacyConfirmation, obligationConfirmation). 

## Login, rentcard flow, Finalize
RULE:
on EVERY EverReal form (Adler, core-berlin, savvy, Haferkamp, any <firma>.everreal.co) submit ONLY via "Apply now" / "Jetzt bewerben".
NEVER click "Submit a short inquiry instead" / "Stattdessen Kurzanfrage einreichen". (Older notes said the opposite;
ignore them.) "Apply now" leads into the rentcard application flow: fill what it asks with the data from profil.json;
a step that needs data we don't have (ID, uploads …) →
leave the tab open, put the flat on "?" and report it. Never fall back to the short inquiry.
rentcard login (always log in yourself): "Apply now" → my.rentcard.app/auth/email-only-login
(e-mail pre-filled) → clicksel 'button:has-text("Log in")' → 6-digit code page → Gmail connector, search
`in:anywhere from:support@rentcard.app newer_than:15m` (includeTrash), newest "Your validation code: NNNNNN" → clicksel 'input',
type the code, click "Log in". No Gmail connector / no code within ~3 min → "?" and report. Then the rentcard wizard
(tested 17.10.2026; the user filled his rentcard profile at setup): "Anything else your landlord should know" — WBS / insolvency /
missed rent toggles = the true answers from profil.json (wbs.has, selfDisclosure; normally all OFF) → "Continue"; "Leave a lasting impression" (rentcard premium 19,99 €) → NEVER pay, click
"Continue without advantages"; "Verify your data" → NEVER connect a bank account or upload documents, click
"Proceed without verification" → /thank-you-short "Your application has been sent" = success. Ignore the "Complete application"
and paid credit-report offers on that page.
NOTE: /thank-you-short is only rentcard's SHORT application (list status "In progress" + "Finalize"). The FULL application
(always make it): my.rentcard.app/customer-area/applications → the flat's "Finalize" → profile-assessment?application=<id> →
dialog "Your landlord would like to know more about you": Place of birth = person.birthPlace, the 4 toggles = selfDisclosure (normally all OFF; the script stops with MANUAL if not) → "Save" →
dialog "Everything ready": tick ONLY "I accept the rentcard data sharing policy" (not the e-mail updates) → "Submit" →
Premium sheet → "Complete without an upgrade" → /thank-you ("Your application folder is currently being created") →
list status "Applied on <date>" = done. Uploads already in the profile go with it.
Gotchas (17.10.2026): the "Finalize" button often jumps straight to /thank-you?application=<id> WITHOUT submitting — take the id
from that URL and open https://my.rentcard.app/profile-assessment?application=<id> directly. Place of birth is asked per
application (type it with real keystrokes, the native setter is not kept). Two dialogs can be stacked ("know more" on top of
"Everything ready"); the sharePolicy checkbox needs a real mouse click at its coordinates. Scripts: `tools/adler_apply.sh <id> <uuid> <MM/DD/YYYY> <letters.json>`
(Adler form + Apply now; normally via tools/apply.mjs adler), `tools/rentcard_finalize.sh '<address>'` (Finalize → full application,
verifies "Applied on"). Both stop on any unexpected state.
Log in first (EverReal: `EVERREAL_EMAIL`, `EVERREAL_PASSWORD`, https://app.everreal.co/accounts/login?authMethod=password,
fillenv '#username' / '#password', clicksel 'button[type=submit]:has-text("Login")' → /candidates/home); the session also covers
<firma>.everreal.co and pre-fills name, phone, e-mail.
The form comes up in English: salutation option "Mr.", buttons "No"/"Yes", dialog checkbox
areTermsAccepted + "Accept & confirm" (real clicks via clicksel/clicktext work). desiredStartDate: click it, Control+a, type the digits MMDDYYYY
(if it opens a date-picker dialog instead: screenshot → click the year → arrow to the month → click the day → "OK").

EverReal login: EverReal candidate portal (Adler + rentcard firms; tested OK 17.10.2026): `EVERREAL_EMAIL`, `EVERREAL_PASSWORD`.
  https://app.everreal.co/accounts/login?authMethod=password → fillenv '#username' EVERREAL_EMAIL, fillenv '#password' EVERREAL_PASSWORD,
  clicksel 'button[type=submit]:has-text("Login")' → /candidates/home (shows the user's name); Privacy banner → REJECT. No code needed.
  Use it to check "My inquiries"/"Viewings" and to finish open EverReal applications. Fallback without
  password: "Continue with email" → 6-letter code from Gmail (no-reply@m.everreal.co).

Terms dialog (allowed only if the user said yes to it at setup — state/lauf.md has the line "EverReal terms dialog: accept"; otherwise "?" and report): after "Apply now" some firms (Adler, strabag-rps …) show a "Terms & Conditions" dialog ("I agree to the Terms & Conditions and to the Privacy policy", checkbox areTermsAccepted). Tick it (clicktext 'I agree to the Terms & Conditions') and click "Accept & confirm"; the flow then continues to rentcard short-application → thank-you → Finalize. This permission covers only this EverReal/Adler terms dialog — no other agreements, payments or account settings.
