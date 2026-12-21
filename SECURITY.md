# Security & release-audit

Status van de beveiligings- en privacychecks voor de **Beleggingsleeromgeving**.
Laatst uitgevoerd: **2026-12-15** (v6.3.1 — opgesplitst in losse bestanden, strikte CSP).

Dit project volgt dezelfde strenge privacy- en securityrichtlijnen als het
iRacing-project (`GridScheduler`): local-first, geen externe verzoeken, geen
tracking, XSS-escaping op alle uitvoer, een geheimenscan en expliciete
security headers.

## Samenvatting

| Check | Uitkomst |
|---|---|
| **Structuur** | `index.html` + `css/styles.css` + `js/app.js` (sinds v6.3.1; geen inline CSS/JS) — bewaakt door `tests/security.test.mjs` |
| **Externe verzoeken in de app** | **geen** — 0 `http(s)://`-verwijzingen, geen `fetch`/`XHR`/CDN; alleen lokale `js/app.js` en `css/styles.css`; systeemlettertypen (geen web-fonts) |
| **Tracking/cookies** | **geen** — geen cookies, geen analytics, geen advertenties |
| **Geheimenscan** (gitleaks) | config aanwezig (`.gitleaks.toml`); **gitleaks is op deze machine niet geïnstalleerd** — zie §2 om te draaien |
| **XSS** | alle `innerHTML`-sinks lopen via `esc()` (escaping van `& < > " '`); CSV-export is injectie-beschermd (prefix `'`) |
| **Security headers / CSP** | **strikt, geen `'unsafe-inline'`**: aangeleverd in `_headers` **en** als `<meta>`-CSP in `index.html` — **nog niet live geverifieerd** (zie §4) |
| **Dev-server** (`server.py`) | gehardend (zie §5) — `python` is op deze machine niet aanwezig, dus niet uitgevoerd |
| **Dependencies** | **0 runtime-dependencies** (de app is vanilla JS). Alleen `jsdom` als *dev*-dependency voor de tests |

## 1. Structuur en externe verzoeken

Sinds v6.3.1 is de app opgesplitst in **`index.html` + `css/styles.css` + `js/app.js`**
(geen inline CSS/JS meer). Gecontroleerd (regelscan op alle drie de bestanden):

- `https?://` → **0 treffers**;
- geen `fetch(`, geen `XMLHttpRequest`, geen `importScripts`, geen `WebSocket`;
- de enige `src`/`href`-verwijzingen zijn **lokaal** (`js/app.js`, `css/styles.css`);
- lettertypen zijn systeemlettertypen (`Segoe UI`, `Bahnschrift`) — er worden **geen**
  externe of ingebedde web-fonts geladen.

Gevolg: de app werkt volledig offline en kan achter een **strikte CSP** zonder
`'unsafe-inline'` (§4). Ook de pagina **Prestaties** (koersgrafieken) doet geen
extern verzoek: de koersdata komt via **CSV-import**, niet van internet.

## 2. Geheimenscan (gitleaks)

Config: `.gitleaks.toml` (sluit alleen `node_modules` en de niet-versiebeheerde
`Platformen`-map uit; alle eigen code/docs worden gescand).

```powershell
# eenmalig installeren (bijv. via winget of Scoop), daarna:
gitleaks detect --no-git -s . -c .gitleaks.toml -v
```

Handmatige bevinding op **2026-12-15**: geen API-keys, tokens, wachtwoorden of
private keys in de eigen bestanden. De app slaat **geen** inloggegevens op; de
LocalStorage bevat uitsluitend de door jou ingevoerde beleggingsgegevens.

## 3. XSS en uitvoerveiligheid

Alle plekken waar gegevens via `innerHTML` in de pagina komen (dashboard,
portfolio, dagboek, instrumenten, instellingen, leercentrum, tips, platformen)
gebruiken de functie `esc()`, die `&`, `<`, `>`, `"` en `'` vervangt. Getallen
gaan door `eur()`/`pct()`; de enige `innerHTML` met vaste HTML is de
kennisbanktekst (eigen, statische inhoud).

De app gebruikt **geen** `eval`, `new Function`, inline `on*=`-attributen in
HTML, of externe scripts. De CSV-export beschermt tegen formule-injectie in Excel
(waarde die met `= + - @` begint krijgt een `'`-prefix).

## 4. Security headers / CSP

`_headers` zet CSP, `X-Content-Type-Options`, `Referrer-Policy`,
`Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`
en `X-Frame-Options`. Dezelfde CSP staat als `<meta>` in `index.html`.

De CSP is **strikt**:
`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self';
font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none';
form-action 'none'; frame-ancestors 'none'; worker-src 'none'`.
Er staat **geen** `'unsafe-inline'` of `'unsafe-eval'` in: de app heeft geen inline
`<style>`/`<script>` en geen inline `style`-attributen (de test
`tests/security.test.mjs` bewaakt dit).

Na deploy zelf controleren: [securityheaders.com](https://securityheaders.com),
[Mozilla Observatory](https://developer.mozilla.org/observatory), **Lighthouse**
en **OWASP ZAP baseline** (`zap-baseline.py -t <url>`).

**GitHub Pages:** dit platform **negeert `_headers`** en ondersteunt geen eigen
response-headers. Host je op GitHub Pages, dan geldt alleen de **`<meta>`-CSP** in
`index.html` (die dekt script-/style-/connect-/frame-beperkingen). Voor de volledige
headerset: Netlify of Cloudflare Pages. Het bestand `.nojekyll` staat in de repo zodat
GitHub Pages de bestanden as-is serveert.

## 5. Review dev-server (`server.py`)

Alleen voor lokaal gebruik; gepubliceerde app heeft geen server nodig. Gehardend:

| Punt | Maatregel |
|---|---|
| Blootstelling | luistert op **`127.0.0.1`** (alleen lokaal) |
| Map-listing | **uit** (403) |
| Verborgen/gevoelige bestanden | deny-list (`.git`, `.vscode`, `.gitleaks.toml`, `node_modules`, `Platformen`, `tools`, `tests`, `package*.json`) |
| Concurrency | `ThreadingTCPServer` |

## 6. Privacy

- **Geen cookies, geen analytics, geen tracking, geen advertenties.**
- Alle gegevens staan in **LocalStorage** van je eigen browser en worden
  **nergens** naartoe gestuurd.
- **LocalStorage wissen** kan met één knop in de app (Instellingen → Privacy &
  veiligheid).
- Zie `PRIVACY.md` en het in-app paneel **Instellingen → Privacy & veiligheid**.

## 7. Openstaande risico's (eerlijk benoemd)

| ID | Risico | Mitigatie |
|---|---|---|
| **R-01** | De map `Platformen\` bevat auteursrechtelijke PDF's van Trading 212 (derden). | **Buiten versiebeheer** (`.gitignore`) en buiten de app. Publicatie van die bestanden vermijden. |
| **R-02** | LocalStorage is **niet versleuteld**. | Geen geheimen/wachtwoorden in de app; regelmatig JSON-back-up; browserprofiel beveiligen. |
| **R-03** | ~~Single-file app ⇒ `'unsafe-inline'` in de CSP~~ **opgelost in v6.3.1**: opgesplitst in losse bestanden ⇒ strikte CSP zonder `'unsafe-inline'`. | Zie §4; bewaakt door `tests/security.test.mjs`. |
| **R-04** | De CSP is nog niet live getest. | Controlelijst in §4. |
| **R-05** | In `security.txt` staat nog een `[TODO-OWNER]`-placeholder. | Invullen vóór publicatie. |

## Hoe te herhalen

```powershell
# geheimen
gitleaks detect --no-git -s . -c .gitleaks.toml -v

# tests (statisch + DOM-smoke; jsdom is een dev-dependency)
npm install       # eenmalig
npm test          # node --test tests/
```
