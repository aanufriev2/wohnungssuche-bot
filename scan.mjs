// Runs the scan scripts scan/<K>.js (common.js + body) on their pages and writes scan-result.json.
// node scan.mjs [keys, default ABCDEFGHIJKM (M = immowelt); L = ImmoScout]   seen-ids: $STATE_DIR/seen/<host>.json (default state/)
import fs from 'fs';
import { fileURLToPath } from 'url';
import { appliedIndex } from './tools/check.mjs';
import { profile } from './tools/profile.mjs';
const PW = '/opt/node22/lib/node_modules/playwright/index.mjs';
const { chromium } = await import(fs.existsSync(PW) ? PW : 'playwright');
const dir = fileURLToPath(new URL('.', import.meta.url)), SD = process.env.STATE_DIR || dir + 'state';
// CFG = the search limits of profil.json (search.* + wbs), visible to scan/common.js and every scan/<K>.js; {name} in scan/<K>.url = CFG.name
const PR = profile(), CFG = { ...PR.search, wbs: !!PR.wbs?.has };
const keys = (process.argv[2] || 'ABCDEFGHIJKM').split(''), C = `const CFG=${JSON.stringify(CFG)};` + fs.readFileSync(dir + 'scan/common.js', 'utf8');
const sleep = m => new Promise(r => setTimeout(r, m));
const b = await chromium.connectOverCDP('http://127.0.0.1:9222'), ctx = b.contexts()[0];
const AP = appliedIndex();
// Zones (state/zones.json, written by `node tools/zones.mjs`): PLZ "no" = drop, "maybe" = borderline (report only).
// No PLZ in the listing → Ortsteil names from the address/title: all its PLZ "no" → drop; some "no"/"maybe" → borderline.
const ZJ = SD + '/zones.json', ZG = dir + 'karte/ortsteile.json';
const ZONES = fs.existsSync(ZJ) ? (JSON.parse(fs.readFileSync(ZJ, 'utf8')).plz || {}) : {};
const ZGEO = Object.keys(ZONES).length && fs.existsSync(ZG) ? JSON.parse(fs.readFileSync(ZG, 'utf8')) : null;
const OT_PLZ = {}; if (ZGEO) for (const [plz, l] of Object.entries(ZGEO.plzOt)) for (const [o, sh] of l) if (sh >= 15) (OT_PLZ[o] ??= []).push(plz);
const OT_NAMES = Object.keys(OT_PLZ).sort((a, b) => b.length - a.length);
function zoneOf(c) {
  if (!ZGEO) return null;
  const txt = `${c.a || ''} ${c.t || ''} ${c.l || ''}`, plz = (txt.match(/\b1[0-4]\d{3}\b/) || [])[0];
  if (plz) return ZONES[plz] ? { st: ZONES[plz], why: 'PLZ ' + plz } : null;
  let rest = txt; const ps = new Set(), names = [];
  for (const o of OT_NAMES) if (new RegExp('(^|[^\\p{L}-])' + o.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^\\p{L}-])', 'u').test(rest)) { names.push(o); OT_PLZ[o].forEach(p => ps.add(p)); rest = rest.split(o).join(' '); }
  if (!ps.size) return null;
  const st = [...ps].map(p => ZONES[p] || ''), why = names.join('/');
  if (st.every(x => x === 'no')) return { st: 'no', why };
  if (st.some(Boolean)) return { st: 'maybe', why: why + ' teilweise' };
  return null;
}
const res = fs.existsSync(dir + 'scan-result.json') ? JSON.parse(fs.readFileSync(dir + 'scan-result.json', 'utf8')) : {};
for (const k of keys) {
  // A (inberlinwohnen) in a cookie-less context: logged in, the public Wohnungsfinder redirects to the personal one
  const pctx = k === 'A' ? await b.newContext() : ctx;
  const page = await pctx.newPage(), url = fs.readFileSync(`${dir}scan/${k}.url`, 'utf8').trim().replace(/\{(\w+)\}/g, (_, n) => CFG[n]);
  let sf = null;
  let body = fs.readFileSync(`${dir}scan/${k}.js`, 'utf8');
  if (k === 'I') body = body.replace('const EXT=[];', `const EXT=${JSON.stringify(res.A?.how || [])};`);
  if (k === 'J') body = body.replace('const EXT=[];', `const EXT=${JSON.stringify(res.A?.deg || [])};`);
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(k === 'L' ? 8000 : k === 'C' ? 5000 : 3000);
    if (k === 'L' && /Roboter/.test(await page.title())) { await sleep(15000); if (/Roboter/.test(await page.title())) throw new Error('ImmoScout bot check (Ich bin kein Roboter)'); }
    sf = `${SD}/seen/${new URL(page.url()).host}.json`;
    await page.evaluate(v => { localStorage.cw_seen = v }, fs.existsSync(sf) ? fs.readFileSync(sf, 'utf8') : '[]');
    const r = await Promise.race([page.evaluate(`(async()=>{${C}\n${body}\n})()`), sleep(600000).then(() => ({ fatal: 'timeout 10 min' }))]);
    const seen = await page.evaluate(() => localStorage.cw_seen).catch(() => null);
    if (seen) { fs.mkdirSync(SD + '/seen', { recursive: true }); fs.writeFileSync(sf, seen); }
    res[k] = r;
  } catch (e) { res[k] = { fatal: String(e).split('\n')[0].slice(0, 300) }; }
  await page.close(); if (pctx !== ctx) await pctx.close();
  const r = res[k];
  if (r.cand) { const keyv = c => { const d = decodeURIComponent(String(c.id)); return [c.id, d, (d.match(/\d{3,}(?:[\/-]\d+)+/) || [])[0], c.num, c.uuid]; };
    const dup = r.cand.filter(c => keyv(c).some(v => v && String(v).length >= 3 && AP.find(v).length)); r.dup = dup.map(c => c.id); r.cand = r.cand.filter(c => !dup.includes(c));
    // cands are no longer marked seen by the scan scripts (they come back until applied); already-applied ones are marked here
    if (dup.length && sf && fs.existsSync(sf)) fs.writeFileSync(sf, JSON.stringify([...new Set([...JSON.parse(fs.readFileSync(sf, 'utf8')), ...r.dup])]));
    // zone map: not marked seen, so un-marking a zone brings the flat back next run
    r.zoneNo = []; r.zoneMaybe = [];
    r.cand = r.cand.filter(c => { const z = zoneOf(c); if (!z) return true;
      if (z.st === 'no') { r.zoneNo.push(c.id); return false; }
      (r.near ??= []).push({ ...c, x: [...(c.x || []), 'ZONE fraglich: ' + z.why] }); r.zoneMaybe.push(c.id); return false; }); }
  console.log(k, r.fatal ? 'FATAL ' + r.fatal : `total ${r.total} neu ${r.neu} cand ${r.cand?.length} near ${r.near?.length} err ${r.err?.length}${r.dup?.length ? ' already-applied ' + r.dup.length : ''}${r.zoneNo?.length ? ' zone-no ' + r.zoneNo.length : ''}${r.zoneMaybe?.length ? ' zone-maybe ' + r.zoneMaybe.length : ''} rej ${JSON.stringify(r.rej)}`);
  fs.writeFileSync(dir + 'scan-result.json', JSON.stringify(res, null, 1));
}
// Compact list: one line per candidate / borderline flat, so the run never has to read scan-result.json in full.
const line = (k, c) => [k, c.id, c.num || c.uuid || '', c.a || c.t || '', `k${c.k ?? '?'} w${c.w ?? '?'}`, c.zi ? c.zi + 'Zi' : '', c.m2 ? c.m2 + 'm²' : '',
  c.frei ? 'frei ' + c.frei : '', c.l || c.firm || '', c.u || c.imm || '', c.x?.length ? 'FLAGS: ' + c.x.join(' / ').replace(/\s+/g, ' ').slice(0, 220) : ''].filter(Boolean).join(' | ');
for (const k of keys) { const r = res[k] || {}; for (const c of r.cand || []) console.log('CAND ' + line(k, c)); for (const c of r.near || []) console.log('NEAR ' + line(k, c)); for (const e of r.err || []) console.log('ERR ' + k + ' ' + e); }
process.exit(0);
