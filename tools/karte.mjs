// Zone map: a local page to mark unwanted areas by clicking PLZ areas; it reads and writes state/zones.json (the scan uses that file).
//   node tools/karte.mjs   → serves http://127.0.0.1:8765 (this computer only), stops by itself after 30 min without requests
// Page: karte/karte.html (Leaflet; texts in de/en/ru, chosen by <html lang>, which this server sets), geodata: karte/geo.json (Geoportal Berlin, © OpenStreetMap contributors).
import http from 'http';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { profile } from './profile.mjs';
const dir = fileURLToPath(new URL('..', import.meta.url)), Z = dir + 'state/zones.json', PORT = 8765;
const files = { '/': ['karte/karte.html', 'text/html; charset=utf-8'], '/geo.json': ['karte/geo.json', 'application/json'] };
// page language = profil.json › report.language; no profile yet or a half-written file → English
const lang = () => { try { return profile(true).lang || 'en'; } catch (e) { return 'en'; } };
let idle; const alive = () => { clearTimeout(idle); idle = setTimeout(() => process.exit(0), 30 * 60000); };
const srv = http.createServer((req, res) => {
  alive();
  const end = (code, body, type = 'text/plain') => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(body); };
  const path = req.url.split('?')[0], o = req.headers.origin;
  // only this page may talk to the server (another site open in the browser must not change the zones)
  if (o && o !== `http://127.0.0.1:${PORT}` && o !== `http://localhost:${PORT}`) return end(403, 'forbidden');
  if (req.method === 'GET' && path === '/') return end(200, fs.readFileSync(dir + files[path][0], 'utf8').replace('<html lang="en">', `<html lang="${lang()}">`), files[path][1]);
  if (req.method === 'GET' && files[path]) return end(200, fs.readFileSync(dir + files[path][0]), files[path][1]);
  if (req.method === 'GET' && path === '/zones') return end(200, fs.existsSync(Z) ? fs.readFileSync(Z) : '{"plz":{}}', 'application/json');
  if (req.method === 'POST' && path === '/zones') {
    let b = ''; req.on('data', d => { b += d; if (b.length > 1e5) req.destroy(); });
    return req.on('end', () => {
      let plz; try { plz = JSON.parse(b).plz; } catch (e) {}
      // accept only {"12345": "no"|"maybe"}
      if (!plz || typeof plz !== 'object' || !Object.entries(plz).every(([k, v]) => /^\d{5}$/.test(k) && (v === 'no' || v === 'maybe'))) return end(400, 'bad zones');
      fs.writeFileSync(Z, JSON.stringify({ plz, updated: new Date().toISOString().slice(0, 10) })); end(200, 'ok');
    });
  }
  end(404, 'not found');
});
srv.on('error', e => { console.log(e.code === 'EADDRINUSE' ? `already running: http://127.0.0.1:${PORT}` : 'ERROR ' + e.message); process.exit(e.code === 'EADDRINUSE' ? 0 : 1); });
srv.listen(PORT, '127.0.0.1', () => { alive(); console.log(`map: http://127.0.0.1:${PORT}  (saves to state/zones.json; stops after 30 min idle)`); });
