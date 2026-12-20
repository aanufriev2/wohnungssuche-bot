#!/bin/bash
# One-time install (tested on macOS; Linux; Windows in Git Bash with Node.js already there — both untested): Node.js if missing (official build into ~/.local/node — no admin password), Playwright + its
# Chromium, .env, folders, browser self-test. Run by Claude on "install" (SETUP.md) or by hand: bash tools/install.sh
# Safe to run again. Ends with "INSTALL OK" or "INSTALL FAIL: <reason>".
cd "$(dirname "$0")/.." || exit 1
fail(){ echo "INSTALL FAIL: $*"; exit 1; }
export PATH="$HOME/.local/node/bin:$PATH"
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then
  case "$(uname -s)-$(uname -m)" in Darwin-arm64) a=darwin-arm64;; Darwin-x86_64) a=darwin-x64;; Linux-x86_64) a=linux-x64;; Linux-aarch64) a=linux-arm64;;
    MINGW*|MSYS*|CYGWIN*) fail "Windows: install Node.js 20 or newer first (winget install OpenJS.NodeJS.LTS, or https://nodejs.org), start a new session, run this again";;
    *) fail "unsupported system $(uname -sm) (macOS, Linux, or Windows with Git for Windows)";; esac
  base=https://nodejs.org/dist/latest-v22.x; t=$(mktemp -d)
  curl -fsSL "$base/SHASUMS256.txt" -o "$t/sums" || fail "cannot reach nodejs.org (network?)"
  f=$(grep -o "node-v[0-9.]*-$a\.tar\.gz" "$t/sums" | head -1); [ -n "$f" ] || fail "no Node.js build for $a"
  echo "Node.js: downloading $f from nodejs.org …"
  curl -fsSL "$base/$f" -o "$t/$f" || fail "Node.js download failed"
  (cd "$t" && grep " $f\$" sums | { command -v shasum >/dev/null && shasum -a 256 -c - || sha256sum -c -; }) >/dev/null || fail "Node.js checksum mismatch"
  mkdir -p "$HOME/.local/node" && tar -xzf "$t/$f" -C "$HOME/.local/node" --strip-components 1 || fail "cannot unpack Node.js"
  rm -rf "$t"
  # new shells (also Claude's) must find node
  rc="$HOME/.zprofile"; [ "$(uname -s)" = Darwin ] || rc="$HOME/.profile"
  grep -qs '.local/node/bin' "$rc" || printf '\n# Node.js for wohnungssuche-bot\nexport PATH="$HOME/.local/node/bin:$PATH"\n' >> "$rc"
fi
echo "Node.js $(node -v)"
npm install --no-fund --no-audit --loglevel=error || fail "npm install (network?)"
npx playwright install chromium || fail "Chromium download (network?)"
[ -f .env ] || cp .env.example .env
mkdir -p state/seen docs upload .work
# the bot's memory (state/) is the user's data: create only what is missing, never overwrite (also on updates)
for f in tools/state-init/*; do [ -e "state/$(basename "$f")" ] || cp "$f" state/; done
# self-test: start the browser hidden, load a blank page, stop it
BR_HEADED= node br.mjs start | grep -q '^started' || fail "the browser does not start (see: BR_HEADED= node br.mjs start)"
BR_HEADED= node br.mjs nav about:blank 300 | grep -q 'about:blank' || { node br.mjs stop >/dev/null; fail "the browser started but does not answer"; }
node br.mjs stop >/dev/null
echo "INSTALL OK"
