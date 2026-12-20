# For AI coding agents
This project is operated by an AI agent on the user's computer. Read `CLAUDE.md` (the run instructions) and `SETUP.md` (install and the
setup interview) and follow them; `README.md` is the user's guide (German: `README.de.md`, Russian: `README.ru.md`) and has the section "Install from this link".
The user chooses the bot's language (Deutsch / English / Русский) in the first question of the setup.
Written for and tested with Claude Code on macOS. With another agent (Codex …) it is untested; then:
- `.claude/settings.json` (pre-approved commands) does not apply: ask the user once to allow `node br.mjs …`, `node scan.mjs …`,
  `node tools/…` and `bash tools/…` in this folder.
- The Gmail steps need access to the user's search mailbox — without it, skip them exactly as CLAUDE.md §7 says and tell the user
  what he must then do by hand.
- Tell the user plainly when something does not work with your tools instead of improvising around the rules in CLAUDE.md §7.
