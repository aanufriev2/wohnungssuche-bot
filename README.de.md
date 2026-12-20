[English](README.md) · **Deutsch** · [Русский](README.ru.md)

# Bot für die Wohnungssuche in Berlin

Ein Assistent, gebaut und getestet mit Claude: Er geht die Seiten der Vermieter selbst durch, bewirbt sich in deinem Namen, liest die Antworten
in deinem Postfach und berichtet kurz. Du gibst deine Daten und Wünsche einmal ein, danach schreibst du nur noch ein Wort: `Start`.
Der Bot spricht Deutsch, Englisch oder Russisch: Die Sprache wählst du in der ersten Frage der Einrichtung.

## Was er kann
- **Sucht** auf: degewo, Gewobag, HOWOGE, GESOBAU, WBM, STADT UND LAND, berlinovo, Deutsche Wohnen, Adler, NEUES BERLIN,
  ImmoScout24, immowelt, WG-Gesucht, rentcard.
- **Filtert** nach deinen Grenzen: Kalt- und Warmmiete, Fläche, Zimmer, WBS, deine Muss-Kriterien und Ausschlüsse.
- **Gebietskarte**: Auf einer Berlin-Karte klickst du die Gegenden an, in denen du nicht wohnen möchtest – dort bewirbt sich der Bot nicht.
- **Bewirbt sich**: füllt die Formulare mit deinen Daten aus und schreibt ein Anschreiben. Der erste Absatz ist jedes Mal neu – passend zu dieser Wohnung.
- **Liest das Such-Postfach**: bestätigt HOWOGE-Anfragen, füllt degewo-Folgeformulare aus, findet Besichtigungseinladungen und Absagen.
- **Bewirbt sich nie doppelt** auf dieselbe Wohnung und merkt sich alles, was er ignorieren soll.
- **Berichtet** kurz: wo er sich beworben hat, was knapp über deiner Grenze liegt, was er von dir braucht.

## Was er nie tut
Er zahlt nichts, legt keine Konten an, ändert keine Passwörter oder Einstellungen, löst keine Captchas, antwortet Vermietern nicht
für dich und schreibt nichts Unwahres in ein Formular. Passwörter trägst du selbst in die Datei `.env` ein – nie in den Chat;
Claude sieht sie nicht.

## Einschränkungen (vor der Installation lesen)
- **Nur Berlin.** Für eine andere Stadt taugt der Bot nicht.
- **Nur auf dem Mac getestet.** Unter Windows und Linux sollte der Bot ebenfalls laufen, aber das hat noch niemand ausprobiert:
  Rechne mit Ecken und Kanten. Fehlt auf deinem Rechner ein Programm, sagt der Agent Bescheid und installiert es mit deiner Erlaubnis.
- **Du brauchst einen KI-Agenten, der auf deinem eigenen Rechner arbeitet** – einen von zweien:
  - **Claude**, Plan Pro oder höher (Tab „Code“ der Claude-App). Damit wurde der Bot gebaut und getestet. Im kostenlosen Plan fehlt
    der Tab „Code“.
  - **ChatGPT**, Plan Plus oder höher (die Codex-App). Nicht getestet: Es kann schlechter oder gar nicht funktionieren.

  Ein normales Chatfenster (chatgpt.com, claude.ai) reicht nicht: Es kann keine Programme und keinen Browser auf deinem Rechner starten.
- **Limits des Plans.** Ein Lauf bedeutet 15–40 Minuten Arbeit für den Agenten und verbraucht einen spürbaren Teil deines Limits.
  Reicht es nicht für mehrere Läufe am Tag, starte seltener oder nimm einen höheren Plan. Den bezahlten Plan kannst du nur für die
  Zeit der Suche buchen. Claude-Pläne: https://claude.com/pricing
- **Sperr-Risiko.** Portale mögen keine Automatisierung. ImmoScout und immowelt zeigen manchmal ein Captcha oder sperren den Zugang
  vorübergehend. Der Bot arbeitet langsam und wie ein Mensch, aber das Risiko einer Kontosperre trägst du.
- Websites ändern sich. Fällt der Scanner einer Seite aus, repariert Claude ihn während des Laufs und schreibt das in den Bericht.

## Was du vorbereitest
1. Einen Rechner (getestet auf dem Mac) und Claude mit dem Plan Pro oder höher – oder ChatGPT Plus oder höher mit der Codex-App (nicht getestet).
2. **Eine eigene Gmail-Adresse nur für die Suche.** Es kommt viel Post; auch Login-Codes und Antworten der Vermieter landen dort.
3. **Eine deutsche Handynummer** (+49).
4. **Unterlagen als PDF** (so viele du hast): SCHUFA-BonitätsCheck, Einkommensnachweis (die letzten 3 Gehaltsabrechnungen oder BWA
   und Steuerbescheid), Mietschuldenfreiheitsbescheinigung vom jetzigen Vermieter, Pass oder Ausweis (und Aufenthaltstitel), WBS, falls vorhanden.
5. 40–60 Minuten für die erste Einrichtung. Du kannst sie unterbrechen und später fortsetzen.

---

## Installation – Schritt für Schritt

### Schritt 1. Die Claude-App
Lade die App von https://claude.ai/download, installiere sie und melde dich an.
Buche den Plan Pro oder höher: Ohne ihn funktioniert der Tab „Code“ nicht.

### Schritte 2–4, der kurze Weg: per Link
Wechsle in der Claude-App in den Tab **Code**, wähle einen beliebigen Ordner (zum Beispiel „Dokumente“), starte eine neue Sitzung und schreib:

> Installiere https://github.com/aanufriev2/wohnungssuche-bot

Claude lädt den Bot in den Ordner `wohnungssuche-bot` in deinem Benutzerordner und startet das Installationsprogramm. Bestätige seine
Rückfragen mit „Erlauben“ (Allow). Sobald er schreibt, dass die Installation fertig ist: Starte eine **neue Sitzung** mit dem
Ordner `wohnungssuche-bot` und mach bei Schritt 5 weiter.

### Schritte 2–4, wenn du das Archiv hast
**Schritt 2.** Entpacke das Archiv `wohnungssuche-bot.zip`, zum Beispiel in „Dokumente“. Es entsteht der Ordner `wohnungssuche-bot`.
Benenne den Ordner später nicht um und verschiebe ihn nicht: Darin liegt der gesamte Stand deiner Suche.

**Schritt 3.** Wechsle in der Claude-App in den Tab **Code**, wähle den Ordner `wohnungssuche-bot` und starte eine neue Sitzung.

**Schritt 4.** Schreib: `Installation`. Claude startet das Installationsprogramm und bittet um Erlaubnis für Befehle – erlaube sie.

### Mit ChatGPT statt Claude (nicht getestet)
Installiere die Codex-App (https://developers.openai.com/codex/app) und melde dich mit deinem ChatGPT-Konto an (Plus oder höher). Wähle einen beliebigen Ordner
und schreib dieselbe Zeile: `Installiere https://github.com/aanufriev2/wohnungssuche-bot`. Öffne danach den Ordner `wohnungssuche-bot` als Projekt und schreib `Einrichtung`.
Die Schritte unten beschreiben die Claude-App: In Codex heißen die Schaltflächen anders, und die E-Mail-Schritte funktionieren
nur, wenn Codex Zugriff auf dein Gmail hat. Sag der Person, von der du den Bot hast, wie es gelaufen ist.

### Was installiert wird
Die Installation dauert ein paar Minuten. Installiert wird:
- **Node.js** – falls noch nicht vorhanden. Es landet in deinem Benutzerordner (`~/.local/node`); ein Administrator-Passwort ist nicht nötig.
- **Playwright und der Browser Chromium** – der eigene Browser des Bots, ein paar hundert Megabyte. Deinen normalen Browser rührt der Bot nicht an.

Am Ende schreibt Claude, dass die Installation fertig ist.

> Von Hand installieren: Öffne das „Terminal“, wechsle in den Ordner des Bots und führe `bash tools/install.sh` aus.
> Am Ende muss `INSTALL OK` stehen.

### Schritt 5. Gmail verbinden
Öffne in den Einstellungen der Claude-App den Bereich **Connectors** und verbinde **Gmail**. Melde dich mit der Adresse an, die du
für die Suche angelegt hast. Der Bot funktioniert auch ohne, aber dann kümmerst du dich selbst um Login-Codes,
HOWOGE-Bestätigungslinks und degewo-Formulare.

### Schritt 6. Schreib: `Einrichtung`
Zuerst fragt Claude nach der Sprache: Deutsch, English oder Русский. In ihr spricht er, schreibt die Berichte und zeigt die Karte
(Anschreiben an Vermieter sind immer auf Deutsch). Danach führt er dich durch einen Fragebogen aus 11 kurzen Blöcken:

| Block | Wonach er fragt |
|---|---|
| 1. Du | Name wie im Ausweis, Geburtsdatum und -ort, Staatsangehörigkeit, Adresse, Telefon |
| 2. E-Mail | die Adresse für die Suche, ob Gmail verbunden ist |
| 3. Wer einzieht | Erwachsene, Kinder, Haustiere, Rauchen |
| 4. Arbeit und Einkommen | Status, Arbeitgeber, Nettoeinkommen pro Monat |
| 5. WBS und Selbstauskunft | WBS, Schulden, Mietrückstände, Versicherungen |
| 6. Was du suchst | Mietgrenzen, Fläche, Zimmer, Einzugstermin, Wünsche; die Gegenden markierst du auf der Karte |
| 7. Unterlagen | du legst die PDFs in den Ordner `docs/`, Claude ordnet sie zu |
| 8. Anschreiben | Claude entwirft den Text über dich und zeigt ihn dir |
| 9. Konten | Registrierung auf 6 Portalen (siehe unten) |
| 10. Formulare | Claude zeigt, was er in den Auswahllisten der Portale wählt (Beschäftigungsart, Einkommensart …); bestätige oder korrigiere |
| 11. Zustimmungen | was der Bot ohne Rückfrage tun darf |

Antworte wahrheitsgemäß: Dieselben Daten gehen in die Formulare der Vermieter. Alles wird in der Datei `profil.json` im Ordner des
Bots gespeichert und nirgends sonst.

### Schritt 7. Konten auf den Portalen (Block 9 des Fragebogens)
Die meisten städtischen Gesellschaften brauchen kein Konto. Sechs Portale schon:

| Portal | Wofür | Adresse |
|---|---|---|
| ImmoScout24 | private und gewerbliche Anzeigen | immobilienscout24.de |
| immowelt | dasselbe | immowelt.de |
| WG-Gesucht | private Anzeigen | wg-gesucht.de |
| Immomio | Bewerbungen bei der GESOBAU | tenant.immomio.com |
| EverReal | Bewerbungen bei Adler und kleinen Firmen | app.everreal.co |
| rentcard | Mieterprofil für EverReal | my.rentcard.app |

Claude öffnet jede Seite **im Browserfenster des Bots**. Du registrierst dich selbst, füllst dein Profil auf der Seite aus und
bleibst angemeldet. Registriere dich überall mit der E-Mail-Adresse für die Suche. Nur kostenlose Konten: kein Plus, kein Premium,
keine bezahlten Prüfungen. Du kannst ein Portal auslassen – dann findet der Bot dort weiterhin Wohnungen und meldet sie dir, kann
sich aber nicht bewerben.

### Schritt 8. Passwörter in `.env`
Claude öffnet die Datei `.env`. Trag E-Mail und Passwort für ImmoScout24, WG-Gesucht, Immomio und EverReal ein und speichere.
Der Bot braucht sie, um sich selbst neu anzumelden, wenn die Sitzung einer Seite abläuft. Schreib Passwörter nicht in den Chat.

### Schritt 9. Erster Lauf
Schreib: `nur Scan`. Der Bot zeigt, worauf er sich bewerben würde, schickt aber nichts ab. Prüfe, ob Grenzen und Gegenden stimmen.
Wenn ja – schreib `Start`.

---

## So benutzt du ihn

| Was du schreibst | Was passiert |
|---|---|
| `Start` | ein voller Lauf: Suche, Bewerbungen, Post, Bericht |
| `nur Scan` | Suche und Bericht, keine Bewerbungen |
| `ignoriere <Adresse>` | nicht mehr an diese Wohnung oder Einladung erinnern |
| `Karte` | die Gebietskarte öffnen: rot – nicht bewerben, gelb – nur melden |
| `Warmmiete bis 1000`, `Spandau raus` | Grenzen und Gegenden in Worten ändern |
| `zeig das Anschreiben` | den aktuellen Text des Anschreibens zeigen |
| `Einrichtung` | Daten, Unterlagen, Anschreiben ändern |
| `Sprache` | die Sprache des Bots ändern: Deutsch, English, Русский |
| `Update` | die neue Version des Bots laden; deine Daten und sein Gedächtnis bleiben |
| `starte jeden Tag um 9:00` | Lauf nach Zeitplan (die App muss geöffnet sein) |

Ein Lauf dauert 15–40 Minuten. Sinnvoll sind 1–3 Läufe am Tag: Gute Wohnungen sind binnen Stunden weg.

### Was er von dir brauchen kann
Jeder Bericht endet mit dem Abschnitt „Was ich von dir brauche“. Meist ist das:
- **Ein Captcha.** Der Bot lässt den Tab in seinem Fenster offen – gib die Zeichen selbst ein.
- **Eine Wohnung knapp über deiner Grenze.** Der Bot bewirbt sich nicht von selbst, sondern fragt.
- **Eine Besichtigungseinladung.** Der Bot nennt Termin und Adresse; bestätigen und dem Vermieter antworten musst du selbst.
- **Eine Bewerbung nur per E-Mail.** Der Bot bereitet Formular und Anschreiben vor und schickt sie erst nach deinem „Ja“ ab.
- **Eine Unterlage fehlt** im Ordner `docs/`.

---

## Was wo liegt

| Datei oder Ordner | Was es ist |
|---|---|
| `profil.json` | deine Daten, Grenzen, Text des Anschreibens, Sprache (entsteht bei der Einrichtung) |
| `.env` | Logins der Portale (füllst du selbst aus) |
| `docs/` | deine Unterlagen als PDF |
| `state/` | das Gedächtnis des Bots: wo er sich beworben hat, was er gesehen hat, Besichtigungen, Ignorierliste, Markierungen der Karte |
| `profile/` | das Browserprofil des Bots (Sitzungen der Seiten) |
| `upload/` | Formulare, die der Bot für dich ausgefüllt hat |
| `CLAUDE.md`, `SETUP.md`, `recipes/`, `AGENTS.md` | Anweisungen für Claude |
| `scan/`, `tools/`, `br.mjs`, `scan.mjs` | Scanner und Bewerbungsskripte |
| `karte/` | die Gebietskarte |

**Datenschutz.** Im Ordner liegen Ausweisdaten, Unterlagen und Logins. Stell ihn nicht ins Internet und schick ihn niemandem als Ganzes.
Wenn du den Bot weitergeben möchtest, gib den Link zu diesem Repository oder das ursprüngliche Archiv weiter, nicht deinen Ordner.

## Wenn etwas nicht funktioniert

| Problem | Was tun |
|---|---|
| Der Tab „Code“ ist nicht verfügbar oder verlangt ein Abo | Claude braucht den Plan Pro oder höher; im kostenlosen Plan läuft der Bot nicht |
| Claude schreibt, dass das Nutzungslimit erreicht ist | warte, bis sich das Limit erneuert; starte seltener oder wechsle zu Max |
| Claude schreibt, dass `node` oder Playwright fehlt | schreib noch einmal `Installation` |
| Das Browserfenster erscheint nicht | in `.env` muss die Zeile `BR_HEADED=1` stehen; schreib dann `Browser neu starten` |
| Eine Seite verlangt eine neue Anmeldung | prüfe den Login in `.env`; bei immowelt melde dich selbst im Fenster des Bots an |
| ImmoScout zeigt ein Captcha | löse es im Fenster des Bots; in diesem Lauf bewirbt sich der Bot dort nicht mehr |
| Eine Seite ist „kaputt“, der Scanner findet nichts | Claude repariert den Scanner selbst; gelingt das nicht, steht es im Bericht |
| Ein Skript hält bei einer Auswahlliste an | das Portal hat die Liste geändert oder die Antwort ist noch nicht gesetzt: Claude wählt die richtige Option und merkt sie sich |
| Die Karte öffnet sich nicht | schreib noch einmal `Karte`; die Seite läuft, solange die Claude-Sitzung offen ist |
| Ich möchte die Einrichtung neu beginnen | lösche `profil.json` und schreib `Einrichtung` |

## Aktualisieren
Schreib dem Bot `Update`: Er lädt die aktuelle Version des Programms über die alte. Deine Daten (`profil.json`, `.env`, `docs/`,
`state/`, `profile/`, `upload/`) gehören nicht zum Download und bleiben, wie sie waren.
Hast du eine neue Version als Archiv: Entpacke sie in einen neuen Ordner und übernimm diese Dateien und Ordner aus dem alten.
