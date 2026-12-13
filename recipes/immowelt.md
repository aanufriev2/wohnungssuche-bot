# immowelt (scan key M)
**Script (normal path):** `node tools/apply.mjs immowelt <Online-ID> --url <exposé> --p1 "…" --frei … --addr "…"` (wraps tools/immowelt/apply.sh). The steps below are for when it fails.
Aggregator: private landlords, Hausverwaltungen, Genossenschaften. The exposé contact form IS the application.
Login: the user logs in himself at setup in the bot's browser window (session lives in `profile/`, no .env variables). Logged in = no "Anmelden" in the header.
Logged out still works (form without address fields); never log in yourself.
Scan: `node scan.mjs M` reads all result pages (~70 × 30 cards; ~2/3 are Tauschwohnungen, dropped), opens only new plausible
exposés. Firms we scan directly (degewo, Gewobag, GESOBAU, WBM, HOWOGE, Deutsche Wohnen, Adler…) are dropped. id = Online-ID
(e.g. 23WX8WGRLM45), link = cand.u. Same rules as ImmoScout: only > 30 m²; private offers with scam signs → reject; befristet
(e.g. "kann befristet bis 48 Monate") / WG → reject (möbliert is fine) even if the scanner kept it (check FLAGS and the headline).

## Apply (real Playwright clicks + typing; react-aria form)
1. `node br.mjs nav <cand.u> 4000`. Cookie banner (usercentrics, shadow DOM): js
   `const r=document.querySelector('#usercentrics-root').shadowRoot;r.querySelector('[data-testid=uc-customize-button]').click();`
   wait 1.5 s, then `r.querySelector('[data-testid=uc-deny-all-button]').click()` ("Alles ablehnen").
2. Logged in, the form is usually SHORT: only the letter + "Mein Profil mitsenden" (checked, keep it); name, e-mail, phone, address come
   from his immowelt profile (shown under "Persönliche Informationen"). Then only: letter into `form textarea[name=message]` (clicksel, Meta+a,
   Backspace, type) → step 7. Long form (selects present) → continue with iw-tag below.
   `node br.mjs js tools/iw-tag.js` → "tagged; contacted=false". contacted=true ("Kontaktiert" badge) → already sent: add to "+", skip.
3. Letter (§6 full version): `clicksel '[data-iw=message]'`, `key Meta+a`, `key Backspace`, `type "$(cat <letterfile>)"`.
4. `clicksel '[data-iw=salutation]'` (iw-tag.js tags the radio whose value is profil.json forms.immowelt.salutation: "mr" = Herr; for "Frau" the tag
   step reports the values that exist — save the right one); `clicksel 'form input[name=firstName]'` type person.firstName; lastName; email;
   `clicksel '[data-iw=phone]'` type the number without +49 (+49 is preset). E-mail is prefilled when logged in: check it, don't retype.
   Logged in → also address fields: street "<street houseNo>", zipCode, city (clicksel 'form input[name=street]' + type …).
   Salutation defaults to "diverse" when logged in → always click [data-iw=salutation].
5. Dropdowns: `clicksel '[data-iw=<name>]'` then `clicksel '[role=option]:has-text("<text>")'`:
   householdType · workStatus · netMonthlyIncome = the option TEXTS in profil.json forms.immowelt (e.g. "Einpersonenhaushalt" · "Selbstständige(r)" ·
   "1.000 € - 2.000 €"); empty or unknown → the script prints `OPTIONS <field>: a / b / …` and RESULT OPTION-MISMATCH: save the fitting text, rerun ·
   preferredMoveInDate "So bald wie möglich" (a later "frei ab" → "<3 Monate"). "Ich bin Eigentümer" stays unchecked.
6. Check by js: all fields set (the four selects non-empty, name/e-mail/phone = profile, letter length).
7. `clicksel '[data-iw=submit]'`, wait 5 s → URL `?view=confirm` and "Kontaktanfrage gesendet … erfolgreich an <Anbieter> versendet".
   Anything else (captcha, error, login wall) → "?" with id, link, reason; never resend blindly.
SCHUFA-Bonitätscheck / Nebenkosten-Rechner / Strom offers on the page = paid upsell, never touch.
Record: `node tools/record.mjs plus IMMOWELT "<Online-ID> (<address>, <date>)"`.

Script: `bash tools/immowelt/apply.sh <letters.json> <Online-ID> <url> <workdir> ["<Einzug option>"]` does steps 1–7 for the short and the long form
(letters.json as for tools/letter.mjs; fills street/zipCode/city when a landlord makes them required — Vonovia does). Prints RESULT … OK / UNCLEAR.

BIDDEX (and other EverReal firms) answer an immowelt inquiry with "ACTION REQUIRED: Complete your real estate inquiry" (no-reply@m.everreal.co):
open the "Complete inquiry" magic link (biddex.everreal.co, from get_message FULL_CONTENT) → "Continue" → step1 form → `node tools/apply.mjs everreal <key> --src IMMOWELT --p1 "…" --frei … --addr "<street nr>"`
(date from --frei, letter, Apply now → rentcard → Finalize). Tested 09.11.2026.
