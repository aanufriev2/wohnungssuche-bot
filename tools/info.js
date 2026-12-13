// node br.mjs js tools/info.js → compact facts of the open listing page (instead of `node br.mjs text`, which dumps up to 20 000 chars)
const t = document.body.innerText.replace(/ /g, ' '), one = s => s.replace(/\s+/g, ' ').trim();
const grab = (re, n = 1) => { const out = []; const g = new RegExp(re.source, 'gi'); let m; while ((m = g.exec(t)) && out.length < n) out.push(one(t.slice(Math.max(0, m.index - 25), m.index + 95))); return out; };
const facts = [/kaltmiete|nettokalt/, /warmmiete|gesamtmiete|bruttowarm/, /nebenkosten|betriebskosten/, /heizkosten/, /zimmer/, /wohnfl(ä|ae)che|fl(ä|ae)che/, /etage|geschoss|stockwerk/,
  /frei ab|bezugsfrei|verf(ü|ue)gbar ab|einzug/, /kaution/, /baujahr/].map(r => grab(r)[0]).filter(Boolean);
const flags = [/befrist/, /WBS|Wohnberechtigung/, /senior|ab \d\d jahren|wohnaktiv/, /servicewohn|betreutes/, /zwischenmiet|untermiet/, /studen|azubi/, /mindestmiet/, /nachmieter/,
  /tausch/, /m(ö|oe)bliert/, /renovier|selbstrenov|instandsetz/, /balkon|loggia|terrasse/, /aufzug|fahrstuhl|lift/, /badewanne|dusche|fenster im bad|tageslichtbad/, /einbauk(ü|ue)che|ebk/,
  /Einkommen|Haushaltseinkommen/, /deaktiviert|nicht mehr verf(ü|ue)gbar|bereits vermietet|nicht gefunden/].flatMap(r => grab(r, 2));
const addr = (t.match(/[^\n]*\b1[0-4]\d{3}\s+Berlin[^\n]*/) || [''])[0];
const di = t.search(/Beschreibung|Objektbeschreibung|Über die Wohnung|Wohnungsbeschreibung/);
return [location.href, document.title, 'ADDR: ' + one(addr), 'FACTS: ' + facts.join(' | '), 'FLAGS: ' + [...new Set(flags)].join(' | '),
  'DESC: ' + one(di >= 0 ? t.slice(di, di + 900) : t.slice(0, 600))].join('\n').slice(0, 3500);
