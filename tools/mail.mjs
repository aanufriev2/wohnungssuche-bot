// Processed-mail log, so a run opens only mails it has not handled yet (state/mail-seen.json, entries older than 21 days are pruned).
//   node tools/mail.mjs new <msgId> [<msgId> ...]          → "NEW <id> …" (open these), "WAIT <id> <note>" (pending: decide from the note,
//                                                            reopen only if the note says what to recheck), done ids are counted, not listed
//   node tools/mail.mjs done <msgId> "<note>" [<msgId> "<note>" ...]  → handled for good (reported, archived, form filled, nothing to do …)
//   node tools/mail.mjs wait <msgId> "<note>" [...]         → handled but pending (e.g. action mail without confirmation yet; viewing to add later)
//   node tools/mail.mjs show <msgId> [...]                  → prints the stored entries
// Notes: one short line (sender · address · what was done), e.g. "degewo · Greizer Str. 9 · Formular ausgefüllt". Ids = Gmail message ids
// from search_threads; for WG-Gesucht conversations use "wgg-<conversation id>-<date of the last landlord message>".
import fs from 'fs';
import { fileURLToPath } from 'url';
const f = fileURLToPath(new URL('../state/mail-seen.json', import.meta.url)), [cmd, ...a] = process.argv.slice(2);
const S = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
const now = Date.now(), save = () => {
  for (const [k, v] of Object.entries(S)) if (now - Date.parse(v.at) > 21 * 864e5) delete S[k];
  fs.writeFileSync(f, '{\n' + Object.entries(S).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n');
};
if (cmd === 'new' && a.length) {
  let done = 0;
  for (const id of [...new Set(a)]) {
    const e = S[id];
    if (!e) console.log('NEW ' + id);
    else if (e.st === 'wait') console.log(`WAIT ${id} ${e.note}`);
    else done++;
  }
  if (done) console.log(`(${done} already done)`);
} else if ((cmd === 'done' || cmd === 'wait') && a.length >= 2 && a.length % 2 === 0) {
  for (let i = 0; i < a.length; i += 2) S[a[i]] = { st: cmd, at: new Date().toISOString(), note: a[i + 1] };
  save(); console.log(`${a.length / 2} marked ${cmd}`);
} else if (cmd === 'show' && a.length) {
  for (const id of a) console.log(id + ' ' + (S[id] ? JSON.stringify(S[id]) : '-'));
} else {
  console.log('usage: mail.mjs new <id>... | done <id> "<note>"... | wait <id> "<note>"... | show <id>...'); process.exit(2);
}
