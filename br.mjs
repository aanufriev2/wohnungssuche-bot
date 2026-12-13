// Browser helper: one persistent Chromium (CDP :9222, profile ./profile), driven by short commands.
// Page scripts run by `js` see the applicant's profile (profil.json) as the local constant ME (never a page global).
// node br.mjs start | fillenv <selector> <ENV_VAR> | clicksel <css> | nav <url> [ms] | js <file|-> [timeoutSec] | text | shot [file] [scale] | upload <css> <file…> | click <x> <y> | clicktext <text> | key <key> | type <text> | url | tabs | tab <n> | wait <ms> | stop
import { spawn } from 'child_process';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { profile } from './tools/profile.mjs';
const PW = '/opt/node22/lib/node_modules/playwright/index.mjs';
const { chromium } = await import(fs.existsSync(PW) ? PW : 'playwright');
const dir = fileURLToPath(new URL('.', import.meta.url)), [cmd, ...a] = process.argv.slice(2);
// Local runs: KEY=VALUE lines from .env (repo folder) fill missing env variables; values are never printed.
if (fs.existsSync(dir + '.env')) for (const l of fs.readFileSync(dir + '.env', 'utf8').split('\n')) {
  const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/); if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
}
const CHROME = process.env.CHROME_PATH || (fs.existsSync('/opt/pw-browsers') ? fs.readdirSync('/opt/pw-browsers').filter(d => /^chromium-\d+$/.test(d)).map(d => `/opt/pw-browsers/${d}/chrome-linux/chrome`)[0] : chromium.executablePath());
const sleep = m => new Promise(r => setTimeout(r, m));
if (cmd === 'start') {
  // Disk hygiene: HTTP cache is capped by --disk-cache-size; the JS code cache has no flag, so drop it when it passes 200 MB.
  const cc = `${dir}profile/Default/Code Cache`, du = p => { let s = 0; for (const e of fs.readdirSync(p, { withFileTypes: true })) { const f = `${p}/${e.name}`; s += e.isDirectory() ? du(f) : fs.statSync(f).size; } return s; };
  try { if (fs.existsSync(cc) && du(cc) > 200 * 2 ** 20) fs.rmSync(cc, { recursive: true, force: true }); } catch {}
  const p = spawn(CHROME, ['--disk-cache-size=209715200',...(process.env.BR_HEADED === '1' ? [] : ['--headless=new']), '--remote-debugging-port=9222', `--user-data-dir=${dir}profile`, '--no-first-run', '--no-sandbox', ...(process.platform === 'darwin' ? ['--use-mock-keychain'] : []),
    '--window-size=1280,1000', '--lang=de-DE', ...(process.env.HTTPS_PROXY ? [`--proxy-server=${process.env.HTTPS_PROXY}`] : []), '--disable-blink-features=AutomationControlled',
    '--user-agent=Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36', 'about:blank'],
    { detached: true, stdio: 'ignore' });
  p.unref(); let up = false; for (let i = 0; i < 60 && !up; i++) { await sleep(500); try { await fetch('http://127.0.0.1:9222/json/version'); up = true; } catch (e) {} } console.log(up ? 'started pid ' + p.pid : 'ERROR: browser not reachable on :9222 after 30 s (pid ' + p.pid + ')'); process.exit(0);
}
if (cmd === 'stop') { try { const b = await chromium.connectOverCDP('http://127.0.0.1:9222'); const s = await b.newBrowserCDPSession(); await s.send('Browser.close'); } catch (e) {} console.log('stopped'); process.exit(0); }
const b = await chromium.connectOverCDP('http://127.0.0.1:9222');
const ctx = b.contexts()[0];
const st = fs.existsSync(dir + '.tab') ? +fs.readFileSync(dir + '.tab', 'utf8') : 0;
let pages = ctx.pages(); let page = pages[Math.min(st, pages.length - 1)] || await ctx.newPage();
const out = x => console.log(typeof x === 'string' ? x : JSON.stringify(x, null, 1));
try {
  switch (cmd) {
    case 'nav': await page.goto(a[0], { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(e => out('nav: ' + String(e).split('\n')[0])); await sleep(+(a[1] || 3000)); out(page.url() + ' | ' + await page.title()); break;
    case 'js': { const code = a[0] === '-' ? fs.readFileSync(0, 'utf8') : fs.readFileSync(a[0], 'utf8');
      const r = await Promise.race([page.evaluate(`(async()=>{const ME=${JSON.stringify(profile(true))};${code}\n})()`), sleep(1000 * (+(a[1] || 300))).then(() => 'TIMEOUT')]);
      out(r); break; }
    case 'text': out((await page.innerText('body')).replace(/\n{3,}/g, '\n\n').slice(0, +(a[0] || 20000))); break;
    case 'shot': { const f = a[0] || dir + 'shot.png'; await page.screenshot({ path: f, scale: 'css' }); out(f); break; }
    case 'click': await page.mouse.click(+a[0], +a[1]); await sleep(1500); out('clicked ' + page.url()); break;
    case 'clicktext': { const l = page.getByText(a[0], { exact: false }).filter({ visible: true }).first(); await l.scrollIntoViewIfNeeded(); await l.click({ timeout: 15000 }); await sleep(1500); out('clicked ' + page.url()); break; }
    case 'clicksel': { const l = page.locator(a[0]).filter({ visible: true }).first(); await l.scrollIntoViewIfNeeded(); await l.click({ timeout: 15000 }); await sleep(1500); out('clicked ' + page.url()); break; }
    case 'fillenv': { // fill a field from an env var without the value ever reaching the transcript
      const v = process.env[a[1]]; if (!v) { out('ENV ' + a[1] + ' missing'); break; }
      const l = page.locator(a[0]).filter({ visible: true }).first(); await l.click({ timeout: 15000 }); await l.fill(''); await l.pressSequentially(v, { delay: 50 }); out('filled ' + a[0] + ' from ' + a[1]); break; }
    case 'key': await page.keyboard.press(a[0]); out('ok'); break;
    case 'type': await page.keyboard.type(a[0], { delay: 40 }); out('ok'); break;
    case 'url': out(page.url() + ' | ' + await page.title()); break;
    case 'tabs': out(pages.map((p, i) => i + ': ' + p.url())); break;
    case 'upload': { await page.setInputFiles(a[0], a.slice(1)); out('uploaded ' + a.slice(1).join(' ')); break; }
    case 'tab': { let n = a[0] === 'new' ? (await ctx.newPage(), ctx.pages().length - 1) : +a[0]; fs.writeFileSync(dir + '.tab', String(n)); out('tab ' + n); break; }
    case 'wait': await sleep(+a[0]); out('ok'); break;
    default: out('unknown command');
  }
} catch (e) { out('ERROR: ' + String(e).slice(0, 500)); }
process.exit(0);
