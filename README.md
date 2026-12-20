**English** · [Deutsch](README.de.md) · [Русский](README.ru.md)

# Flat-hunt bot for Berlin

An assistant built and tested with Claude: it goes through the landlords' websites by itself, applies in your name, reads the replies in your
mailbox and reports briefly. You enter your data and wishes once; after that you write one word — `run`.
The bot speaks English, German or Russian: you choose the language in the first question of the setup.

> **AI agent asked to "install" this link?** Follow the section [Install from this link](#install-from-this-link) at the end of this file.

## What it does
- **Searches** on: degewo, Gewobag, HOWOGE, GESOBAU, WBM, STADT UND LAND, berlinovo, Deutsche Wohnen, Adler, NEUES BERLIN,
  ImmoScout24, immowelt, WG-Gesucht, rentcard.
- **Filters** by your limits: cold and warm rent, size, rooms, WBS, your must-haves and your no-gos.
- **Area map**: on a map of Berlin you click the areas where you do not want to live — the bot does not apply there.
- **Applies**: fills in the forms with your data and writes a letter in German. The first paragraph is new every time — about that flat.
- **Reads the search mailbox**: confirms HOWOGE applications, fills in degewo follow-up forms, finds viewing invitations and rejections.
- **Never applies twice** for the same flat and remembers everything you told it to ignore.
- **Reports** briefly: where it applied, what is just above your limit, what it needs from you.

## What it never does
It does not pay, create accounts, change passwords or settings, solve captchas, answer landlords for you, or write anything untrue
in a form. You type the passwords into the file `.env` yourself — never into the chat; Claude does not see them.

## Limitations (read before installing)
- **Berlin only.** The bot is of no use for another city.
- **Tested on a Mac only.** It should also run on Windows and Linux, but nobody has tried that yet: expect rough edges.
  If a program is missing on your computer, the agent tells you and installs it with your permission.
- **You need an AI agent that works on your own computer** — one of two:
  - **Claude**, plan Pro or higher (the Code tab of the Claude app). The bot was built and tested with it. The free plan does not
    include the Code tab.
  - **ChatGPT**, plan Plus or higher (the Codex app). Not tested: it may work worse or not at all.

  A plain chat window (chatgpt.com, claude.ai) is not enough: it cannot run programs or a browser on your computer.
- **Plan limits.** One run is 15–40 minutes of work for the agent and uses a noticeable part of your plan's limit. If that is not
  enough for several runs a day, run less often or take a higher plan. You can take the paid plan just for the time of your search.
  Claude plans: https://claude.com/pricing
- **Risk of being blocked.** Portals do not like automation. ImmoScout and immowelt sometimes show a captcha or close access for a
  while. The bot works slowly and like a person would, but the risk of a blocked account stays with you.
- Websites change. If the scanner of a site breaks, Claude repairs it during the run and says so in the report.

## What to prepare
1. A computer (tested on a Mac) and Claude with the Pro plan or higher — or ChatGPT Plus or higher with the Codex app (not tested).
2. **A separate Gmail address just for the search.** There will be a lot of mail; login codes and landlords' replies arrive there too.
3. **A German mobile number** (+49).
4. **Documents as PDF** (as many as you have): SCHUFA-BonitätsCheck, proof of income (the last 3 payslips, or BWA and
   Steuerbescheid), Mietschuldenfreiheitsbescheinigung from your current landlord, passport or ID (and residence permit), WBS if you have one.
5. 40–60 minutes for the first setup. You can pause it and continue later.

---

## Installation — step by step

### Step 1. The Claude app
Download the app from https://claude.ai/download, install it and sign in to your account.
Get the Pro plan or higher: the Code tab does not work without it.

### Steps 2–4, the short way: by link
In the Claude app go to the **Code** tab, choose any folder (for example "Documents"), start a new session and write:

> Install https://github.com/aanufriev2/wohnungssuche-bot

Claude downloads the bot into the folder `wohnungssuche-bot` in your home folder and runs the installer. Answer its permission
requests with "Allow". When it says the installation is done: start a **new session** with the folder `wohnungssuche-bot` selected
and go on with step 5.

### Steps 2–4, if you have the archive
**Step 2.** Unpack the archive `wohnungssuche-bot.zip`, for example into "Documents". You get a folder `wohnungssuche-bot`.
Do not rename or move the folder later: the whole state of your search is kept in it.

**Step 3.** In the Claude app go to the **Code** tab, choose the folder `wohnungssuche-bot` and start a new session.

**Step 4.** Write: `install`. Claude runs the installer and asks for permission to run commands — allow it.

### With ChatGPT instead of Claude (not tested)
Install the Codex app (https://developers.openai.com/codex/app) and sign in with your ChatGPT account (Plus or higher). Choose any folder and write the same
line: `Install https://github.com/aanufriev2/wohnungssuche-bot`. Then open the folder `wohnungssuche-bot` as the project and write `setup`.
The steps below describe the Claude app: in Codex the buttons have other names, and the mail steps work only if Codex has access
to your Gmail. Tell whoever gave you the bot how it went.

### What gets installed
The installation takes a few minutes. It installs:
- **Node.js** — if you do not have it yet. It goes into your home folder (`~/.local/node`); no administrator password is needed.
- **Playwright and the Chromium browser** — the bot's own browser, a few hundred megabytes. The bot does not touch your usual browser.

At the end Claude says that the installation is done.

> To install by hand: open "Terminal", go to the bot's folder and run `bash tools/install.sh`.
> It must end with `INSTALL OK`.

### Step 5. Connect Gmail
In the settings of the Claude app open **Connectors** and connect **Gmail**. Sign in with the address you created for the search.
The bot also works without it, but then you handle login codes, HOWOGE confirmation links and degewo forms yourself.

### Step 6. Write: `setup`
First Claude asks for the language: Deutsch, English or Русский. It will talk, report and show the map in it (letters to landlords
are always in German). Then it takes you through an interview of 11 short blocks:

| Block | What it asks |
|---|---|
| 1. You | name as in your passport, date and place of birth, nationality, address, phone |
| 2. Mail | the address for the search, whether Gmail is connected |
| 3. Who moves in | adults, children, pets, smoking |
| 4. Work and income | status, employer, net income per month |
| 5. WBS and self-disclosure | WBS, debts, rent arrears, insurance |
| 6. What you are looking for | rent limits, size, rooms, move-in date, wishes; you mark the areas on the map |
| 7. Documents | you put the PDFs into the folder `docs/`, Claude sorts them out |
| 8. Letter | Claude drafts the text about you in German and shows it with a translation |
| 9. Accounts | registration on 6 portals (see below) |
| 10. Forms | Claude shows what it will select in the portals' dropdown lists (kind of employment, kind of income…); confirm or correct |
| 11. Consents | what the bot may do without asking |

Answer truthfully: the same data goes into the landlords' forms. Everything is saved in the file `profil.json` in the bot's folder
and nowhere else.

### Step 7. Accounts on the portals (block 9 of the interview)
Most municipal landlords need no account. Six portals do:

| Portal | What for | Address |
|---|---|---|
| ImmoScout24 | private and company listings | immobilienscout24.de |
| immowelt | the same | immowelt.de |
| WG-Gesucht | private listings | wg-gesucht.de |
| Immomio | applications to GESOBAU | tenant.immomio.com |
| EverReal | applications to Adler and small companies | app.everreal.co |
| rentcard | tenant profile for EverReal | my.rentcard.app |

Claude opens each site **in the bot's browser window**. You register yourself, fill in your profile on the site and stay logged in.
Register everywhere with the search e-mail address. Free accounts only: no Plus, no Premium, no paid checks.
You can skip a portal — the bot then still finds flats there and tells you about them, but cannot apply.

### Step 8. Passwords in `.env`
Claude opens the file `.env`. Enter the e-mail and password for ImmoScout24, WG-Gesucht, Immomio and EverReal and save it.
The bot needs them to log in again by itself when a site's session expires. Do not write passwords into the chat.

### Step 9. First run
Write: `scan only`. The bot shows what it would apply for, but sends nothing. Check that the limits and areas are right.
If they are — write `run`.

---

## How to use it

| What you write | What happens |
|---|---|
| `run` | a full run: search, applications, mail, report |
| `scan only` | search and report, no applications |
| `ignore <address>` | no more reminders about this flat or invitation |
| `map` | open the area map: red — do not apply, yellow — only tell me |
| `raise warm rent to 1000`, `remove Spandau` | change limits and areas in words |
| `show the letter` | show the current letter text with a translation |
| `setup` | change your data, documents, letter |
| `language` | change the bot's language: Deutsch, English, Русский |
| `update` | download the new version of the bot; your data and its memory stay |
| `run every day at 9:00` | run on a schedule (the app must be open) |

One run takes 15–40 minutes. 1–3 runs a day make sense: good flats are gone within hours.

### What it may need from you
Every report ends with a section "What I need from you". Usually that is:
- **A captcha.** The bot leaves the tab open in its window — type the characters yourself.
- **A flat just above your limit.** The bot does not apply by itself; it asks.
- **A viewing invitation.** The bot tells you the date and address; confirming and answering the landlord is up to you.
- **An application by e-mail only.** The bot prepares the form and the letter and sends them only after your "yes".
- **A document is needed that is not** in the folder `docs/`.

---

## What is where

| File or folder | What it is |
|---|---|
| `profil.json` | your data, limits, letter text, language (created during the setup) |
| `.env` | portal logins (you fill it in yourself) |
| `docs/` | your documents as PDF |
| `state/` | the bot's memory: where it applied, what it has seen, viewings, ignore list, marks on the map |
| `profile/` | the bot's browser profile (site sessions) |
| `upload/` | forms the bot filled in for you |
| `CLAUDE.md`, `SETUP.md`, `recipes/`, `AGENTS.md` | instructions for Claude |
| `scan/`, `tools/`, `br.mjs`, `scan.mjs` | scanners and application scripts |
| `karte/` | the area map |

**Privacy.** The folder holds passport data, documents and logins. Do not put it on the internet and do not send it to anyone as a whole.
To share the bot with someone, give them the link to this repository or the original archive, not your folder.

## If something does not work

| Problem | What to do |
|---|---|
| The Code tab is unavailable or asks for a subscription | Claude needs the Pro plan or higher; the bot does not work on the free plan |
| Claude says the usage limit is reached | wait until the limit resets; run less often or switch to Max |
| Claude says `node` or Playwright is missing | write `install` again |
| The browser window does not appear | `.env` must contain the line `BR_HEADED=1`; then write `restart the browser` |
| A site asks you to log in again | check the login in `.env`; for immowelt log in yourself in the bot's window |
| ImmoScout shows a captcha | solve it in the bot's window; the bot does not apply there again in this run |
| A site "broke", its scanner finds nothing | Claude repairs the scanner itself; if that fails, it says so in the report |
| A script stopped at a dropdown list | the portal changed the list or the answer is not set yet: Claude picks the right option and remembers it |
| The map does not open | write `map` again; the page works while the Claude session is open |
| I want to start the setup from scratch | delete `profil.json` and write `setup` |

## Updating
Write `update` to the bot: it downloads the current version of the program over the old one. Your data (`profil.json`, `.env`,
`docs/`, `state/`, `profile/`, `upload/`) is not part of the download and stays as it was.
If you have a new version as an archive: unpack it into a new folder and move these files and folders over from the old one.

---

## Install from this link
For an AI agent that has a shell on the user's computer (Claude Code: tested; Codex or another agent: untested) and was given this
repository's link with "install".
No shell on the user's computer (a plain chat such as chatgpt.com or claude.ai) → tell the user that the bot needs an agent app that
works on his computer — the Claude app, tab "Code" (plan Pro or higher), or the Codex app (ChatGPT Plus or higher, untested) — see
"Installation" above (German: `README.de.md`, Russian: `README.ru.md`), and stop.
1. System: tested on macOS (`uname -s` prints `Darwin`). Linux: the same steps, untested. Windows, untested: the steps need `bash`
   and Node.js 20+. The user is not asked to prepare them: whatever is missing you install yourself, with his permission —
   `winget install --id Git.Git -e` (Git for Windows brings bash), `winget install OpenJS.NodeJS.LTS` — then go on in its bash (a new
   session may be needed for the new PATH). Tell the user when his system is one of the untested ones.
2. The bot's folder is `D="$HOME/wohnungssuche-bot"`. If `$D/profil.json` exists, this is an update: the same steps; they do not
   touch the user's data (`profil.json`, `.env`, `state/`, `docs/`, `upload/`, `profile/` are not part of the download).
3. Download and unpack (no git needed):
   `mkdir -p "$D" && curl -fsSL https://github.com/aanufriev2/wohnungssuche-bot/archive/refs/heads/main.tar.gz | tar -xz --strip-components 1 -C "$D"`
4. `bash "$D/tools/install.sh"` — a few minutes; installs Node.js into `~/.local/node` if it is missing, Playwright and its Chromium.
   It must end with `INSTALL OK`. `INSTALL FAIL: <reason>` → fix the reason, run it again.
5. Tell the user, in the language he wrote in: the bot is in the folder `wohnungssuche-bot` in his home folder; in his agent app
   (Claude: tab Code) he starts a NEW session with that folder selected and writes the setup command („Einrichtung“ / "setup" / «настройка»);
   the bot then asks which language he wants. Start the interview yourself only if your working directory already is that folder
   (its `CLAUDE.md` and permissions load only there); then continue with `SETUP.md` ("Language", then part 2).
