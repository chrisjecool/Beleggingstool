# Beleggingsleeromgeving (v6.3)

Een **persoonlijke beleggingsleeromgeving, handelsdagboek, kennisbank en broker-naslagwerk** voor beginnende beleggers die leren werken met **Trading 212 Invest**.

De applicatie draait **volledig lokaal in de browser**: een kleine statische bestandsset (`index.html` + `css/styles.css` + `js/app.js`), geopend via `index.html`. Geen backend, geen frameworks, geen runtime-afhankelijkheden en geen internetverbinding nodig.

---

## Snel starten

1. Open `index.html` in een moderne browser (Chrome, Edge, Firefox).
2. Ga naar **Instellingen** of **Dashboard** en stel je **eigen oefenbudget** en **platform-oefensaldo** in.
3. Leg je eerste transactie vast via **Transacties**.
4. Bekijk je voortgang in **Dashboard** en **Portfolio**.
5. Leer bij via **Trading212** (kennisbank) en **Leercentrum** (begrippen en uitleg).
6. Maak regelmatig een **back-up** (.json) via **Instellingen**.

> Tip: bewaar een kopie van de map (`index.html` + `css/` + `js/`) én je laatste JSON-back-up op een veilige plek.

---

## Wat is er in v6.3.1 – v6.5.0 nieuw?

- **v6.3.1:** opgesplitst in `index.html` + `css/styles.css` + `js/app.js` met een strikte CSP (geen `'unsafe-inline'`).
- **v6.3.2:** nieuwe pagina **Inzichten & leren** (leren van je transacties: evaluatie-analyse, lessen, leerdoelen, checklist, reflectievragen); de **bewerkingsbug** is opgelost (een ticker hernoemen maakt geen duplicaat meer); tickers met een beurs tussen haakjes worden automatisch gesplitst; duidelijkere en optionele velden.
- **v6.3.3:** de **checklist vóór elke aankoop** zit nu in het transactieformulier (echte afvinkvakjes, score per aankoop) en het **dagboek heeft losse kolommen** i.p.v. samengevoegde cellen.
- **v6.3.4:** het dagboek heeft **compacte rijen** (lange tekst ingekort met tooltip) en **altijd zichtbare Wijzig/Wis** (sticky kolom); checklist-punten zijn nu gelabeld als **invulveld of denk-check**; de live-check toont een **concentratie-hint** bij een aankoop.
- **v6.4.0:** nieuwe pagina **Prestaties** — importeer een CSV met koersen (bv. `normalized_prices.csv` uit je Colab-script) en bekijk de **relatieve prestatie** van je aandelen t.o.v. URTH/QQQ met dependency-vrije SVG-grafieken + kerncijfers. Volledig offline.
- **v6.4.1:** **type** (Aandeel/ETF/Fonds/…/Grondstof) en **groep** per symbool (uit de CSV of zelf te bewerken), plus een **groepenvergelijking** (gelijkgewogen mandjes, bijv. Tech vs Energie/Grondstoffen) t.o.v. de benchmark.
- **v6.4.3:** **weergave-schakelaar Relatief ↔ Absoluut** op Prestaties (relatief: 0% = benchmark; absoluut: eigen rendement + benchmarklijn) en een **contextregel** met het absolute rendement van de benchmark, zodat je ook ziet of de markt als geheel steeg of daalde.
- **v6.4.4:** Prestaties-pagina **duidelijker gestructureerd** (1. importeren · 2. losse aandelen/ETF's · 3. symbolen indelen in groepen · 4. groepen vergelijken · kerncijfers) met uitleg over het verschil tussen losse aandelen en mandjes/groepen, en met een **datalist met gangbare groepsnamen**.
- **v6.4.5:** **keuzelijst met checkboxes** (met zoekveld) voor het kiezen van aandelen; **namen** i.p.v. alleen tickers (naam-kolom uit de CSV + ingebouwde lookup voor ~200 bekende aandelen/ETF's); **sorteerbare kerncijfertabel** (standaard op prestatie) en een op prestatie gesorteerde legenda.
- **v6.4.6:** **grafiekinteractie**: tijdlijn-**schuifjes** (x-as zoomt mee) met snelkeuzes, **adaptieve x-as**, **klikbare legenda/klik op een lijn om te isoleren** (uitgrijsd, blijft staan) en hover die de dichtstbijzijnde lijn eerst toont.
- **v6.4.7:** **cache-busting** (`?v=` op css/js, zodat je browser niet een oude `app.js` blijft gebruiken), voorspelbaar klikken (dichtstbijzijnde lijn + "Selectie wissen"-knop) en een **inklappbare** sectie 3 met begrensde tabelhoogte.
- **v6.4.8:** **besturing onder beide grafieken** (benchmark, periode, weergave, tijdlijn-schuifjes), een **aparte benchmark voor groepen**, **12 lijnkleuren** en **geen limiet** op het aantal symbolen in de keuzelijst.
- **v6.4.9:** instelbare **basis (0%-punt)** — *begin van het venster* of *begin van de reeks* (vaste waarden) — plus **muiswiel-zoom**, schuifjes **naast elkaar** en duidelijkere uitleg over het herbaseren.
- **v6.5.0:** **Vergelijking: cumulatief óf relatief per maand** (laatste is startdatum-onafhankelijk) en **Y-as lineair óf logaritmisch** (op log verschuift een andere start de lijnen alleen verticaal).

## Versiehistorie

| Versie | Bestand | Omschrijving |
|--------|---------|--------------|
| v6.2 | `beleggingslogboek_v6_2.html` | Logboek met oefenbudget, tips, begrippen, platformen |
| v6.3 | `index.html` + `css/` + `js/` | Leeromgeving + handelsdagboek + kennisbank + broker-naslagwerk (huidige versie; sinds v6.3.1 opgesplitst) |

---

## Wat is er in v6.3 nieuw?

- **Nieuwe indeling:** sidebar links, content rechts (8 pagina's).
- **Dashboard** met overzichtskaarten (budget, portefeuille, resultaat, leerdoelen, inzichten).
- **Portfolio** met sorteerbare kolommen en zoekfunctie.
- **Transacties** uitgebreid met *Instrument*, *Hypothese*, *Leerdoel*, *Verwachte houdperiode* en een **evaluatiegedeelte** bij verkoop.
- **Instrumentbibliotheek:** één profiel per instrument (ticker, beurs, valuta, type, ETF- en aandeelkenmerken, notities, bronnen).
- **Trading212 kennisbank:** vaste, offline beschikbare uitleg over Invest, CFD, Crypto, ordertypes, FX, multivaluta, bescherming, handelstijden en beginnersfouten.
- **Leercentrum:** begrippen als kaarten, met categorieën, zoekfunctie en moeilijkheidsniveau.
- **Instellingen:** oefenbudget, platformsaldo, standaard broker, standaard valuta, back-up/export/import, applicatie-info.
- **Privacy & veiligheid (nieuw):** geen externe verzoeken, geen cookies/analytics/tracking, strikte Content-Security-Policy, XSS-escaping op alle uitvoer, een **LocalStorage-wis**-knop en een in-app privacyverklaring.
- **Visuele upgrade:** moderne SaaS-uitstraling met sticky sidebar en topbar, kaarten en subtiele schaduw.

---

## Bestandsstructuur

```
Beleggingstool/
├── beleggingslogboek_v6_2.html      Oude versie (blijft werken)
├── index.html                       Huidige versie — startpunt (strikte CSP)
├── css/styles.css                   Opmaak (v6.3.1)
├── js/app.js                        Applicatielogica (v6.3.1)
├── README.md                        Dit bestand
├── CHANGELOG.md                     Wijzigingen per versie
├── SECURITY.md                      Release-audit (scans, CSP, risico's)
├── PRIVACY.md                       Privacyverklaring (ook in de app)
├── CREDITS.md                       Herkomst en licenties
├── Ontwerpdocumenten                FUNCTIONEEL_ONTWERP, TECHNISCH_ONTWERP,
│                                    DOMEINMODEL, ARCHITECTURE_DECISIONS,
│                                    ROADMAP, MIGRATIE_V6_2_NAAR_V6_3
├── _headers                         Security headers (Netlify / Cloudflare Pages)
├── robots.txt                       Privé: niet indexeren
├── .well-known/security.txt         Security-contact (securitytxt.org)
├── .gitleaks.toml                   Config voor de geheimenscan
├── .gitignore / .gitattributes      Versiebeheer-instellingen
├── server.py                        Gehardende lokale dev-server (optioneel)
├── package.json                     Dev-dependency (jsdom) + testscript
├── tests/                           security, smoke, edit, prestaties (node --test)
├── tools/                           init_git.ps1, snapshot.ps1, publish_remote.ps1
├── logboek-2026-12-14.json          Persoonlijke back-up — NIET in versiebeheer
└── Platformen/                      Brokerdocumentatie (derden) — NIET in versiebeheer
```


---

## Opslag en privacy

- **Geen cookies, geen analytics, geen tracking, geen advertenties.**
- Alle gegevens blijven in **LocalStorage** van je browser.
- Er wordt **niets** verstuurd naar internet; de app doet **geen enkel extern verzoek**.
- **LocalStorage wissen** kan met één knop: **Instellingen → Privacy & veiligheid**.
- Maak **regelmatig een back-up** (.json). Bij het wissen van browsergegevens of het wisselen van browser/computer gaan gegevens anders verloren.
- Bestaande gegevens uit v6.2 worden **automatisch gemigreerd** (zie `MIGRATIE_V6_2_NAAR_V6_3.md`).
- Volledige verklaring: `PRIVACY.md`; beveiligingsaudit en CSP: `SECURITY.md`.

---

## Versiebeheer (lokale git-repo + privé remote)

Nieuwe versies worden als **snapshot (commit) op de `main`-branch** vastgelegd, in
dezelfde stijl als het iRacing-project. De repository is **privé**.

```powershell
# eenmalig (vereist Git for Windows:  winget install --id Git.Git -e)
powershell -File tools\init_git.ps1

# een privé remote koppelen en naar main pushen
powershell -File tools\publish_remote.ps1 -Remote https://github.com/<jouw>/<repo>.git

# daarna, na ELKE wijziging:
powershell -File tools\snapshot.ps1 -Message "korte omschrijving"

# geschiedenis / terugdraaien
git log --oneline              # geschiedenis
git restore <bestand>          # één bestand terugzetten
```

> Let op: staan op deze pc scripts geblokkeerd (*"running scripts is disabled"*), voeg
> dan `-NoProfile -ExecutionPolicy Bypass` toe, bijv.
> `powershell -NoProfile -ExecutionPolicy Bypass -File tools\snapshot.ps1 -Message "..."`.
>
> **Werkafspraak in dit project:** na **elke wijzigingsronde** wordt automatisch een
> snapshot gemaakt **en naar de privé remote (`origin`/`main`) gepusht**
> (`tools/snapshot.ps1` + `git push`).

- **Niet** in de repo: `Platformen/` (auteursrechtelijke brokerdocumentatie),
  `logboek-*.json` (persoonlijke back-ups), `node_modules/`, `_backups/`, `*.bak`,
  `*.zip`, `_*.txt`, `dist/`, `build/`, `.vscode/`.
- **Wel** gevolgd: de HTML-app, de docs, `SECURITY.md`/`PRIVACY.md`/`CREDITS.md`,
  `_headers`, `robots.txt`, `.well-known/`, de tools, `tests/`, `package.json` en
  `server.py`.
- **Geheimen scannen** vóór je publiceert: `gitleaks detect --no-git -s . -c .gitleaks.toml -v`.
- **Neutrale commit-identiteit** (standaard via `init_git.ps1`):
  `Beleggingslogboek <noreply@localhost>` — zo zit er geen persoonlijk e-mailadres
  in de git-geschiedenis.

### Laatste snapshots

Automatisch bijgewerkt door `tools/snapshot.ps1`. De meest recente snapshot is de
huidige commit (zie `git log --oneline`).

<!-- snapshots:start -->

```
ef80a67  feat(prestaties): instelbare basis (venster/reeks), muiswiel-zoom, schuifjes naast elkaar, uitleg 0%-punt
80c8d4d  feat(prestaties): besturing onder beide grafieken (benchmark/periode/schuifjes), aparte groeps-benchmark, 12 kleuren
e059de6  fix(prestaties): cache-busting ?v= voor css/js, voorspelbaar klikken/isoleren + Selectie wissen, sectie 3 inklapbaar
48ea843  feat(prestaties): tijdlijn-schuifjes (x-as zoom), klikbare legenda/isoleren, adaptieve x-as, hover dichtstbijzijnde lijn
a02a422  feat(prestaties): keuzelijst met checkboxes, namen (CSV + lookup), sorteerbare kerncijfertabel
8813a23  docs(prestaties): duidelijker secties (losse aandelen vs groepen) + groepsnamen-datalist
b3c81b2  feat(prestaties): weergave-schakelaar Relatief/Absoluut + contextregel (benchmark absoluut)
fe5de74  chore(deploy): .nojekyll voor GitHub Pages + documentatie over Pages/headers
32761af  chore(git): CSV-databestanden niet versiebeheren (gitignore); Colab-uitvoer niet meer meecommitten
7af0b44  feat(prestaties): type + groep per symbool en groepenvergelijking (gelijkgewogen mandjes) t.o.v. de benchmark
```

<!-- snapshots:end -->

---

## Deployen (optioneel)

De app is **statisch en heeft geen build-stap**:

| Instelling | Waarde |
|---|---|
| Build command | *(leeg laten)* |
| Publish / output directory | `/` (de repo-root) |
| Node-versie | niet nodig (jsdom is alleen voor ontwikkeling) |

Zet de **security headers** live via het meegeleverde **`_headers`**-bestand
(Netlify en Cloudflare Pages passen dit automatisch toe; Vercel: dezelfde waarden
in `vercel.json`). Zie `SECURITY.md` §4 voor de controlelijst.

### GitHub Pages

- Zet de bron op **Deploy from a branch → `main` → `/ (root)`**, of gebruik de door
  GitHub gegenereerde Pages-workflow. Het bestand **`.nojekyll`** staat in de repo zodat
  de bestanden **as-is** worden geserveerd (anders slaat Jekyll o.a. `_headers` en
  `.well-known/` over).
- **Let op:** GitHub Pages **negeert het `_headers`-bestand** en ondersteunt geen eigen
  response-headers. Op GitHub Pages geldt daarom alleen de **`<meta>`-CSP** uit
  `index.html`. Wil je de volledige set headers (NOSNIFF, Referrer-Policy, HSTS, …),
  gebruik dan Netlify of Cloudflare Pages.
- De pagina is `noindex` (meta + `robots.txt`), dus zoekmachines indexeren hem niet.
- Meldingen zoals `(node:…) [DEP0040] DeprecationWarning: punycode` en
  *"Canceling since a higher priority waiting request exists"* komen uit **GitHub's eigen
  Pages-acties** (niet uit deze repo) en zijn onschuldig.

---

## Publiceren & privacy

- De **site** bestaat uit `index.html` + `css/` + `js/`; er staan **geen** e-mailadressen,
  API-keys of tokens in.
- De **git-geschiedenis** bevat per commit een auteur + e-mail. Met de neutrale
  identiteit (zie boven) staat daar geen persoonlijk adres in. **Houd de remote
  privé.**
- Publiceer **zonder** de map `Platformen/` (auteursrechtelijk materiaal van derden)
  en zonder persoonlijke `logboek-*.json`-back-ups.
- De app doet **geen enkel extern verzoek**, dus geen third-party tracking en geen
  cookies.

---

## Tests

```powershell
npm install        # eenmalig: haalt jsdom op (dev-dependency)
npm test           # node --test tests/
```

- `tests/security.test.mjs` — statische checks: geen externe verzoeken, geen
  `eval`, CSP aanwezig, escaping correct (geen dependencies).
- `tests/smoke.test.mjs` — laadt de app in jsdom, navigeert langs alle pagina's en
  bewijst dat invoer geëscaped wordt en LocalStorage-wissen werkt (slaat over als
  jsdom ontbreekt).

---

## Documentatie

| Document | Inhoud |
|----------|--------|
| `FUNCTIONEEL_ONTWERP.md` | Wat de applicatie doet (functionaliteit per pagina) |
| `TECHNISCH_ONTWERP.md` | Hoe de applicatie is gebouwd (architectuur, opslag, rendering) |
| `DOMEINMODEL.md` | Entiteiten en hun velden (Instrument, Transactie, Positie, enz.) |
| `ARCHITECTURE_DECISIONS.md` | Architectuurbesluiten (ADR's) |
| `ROADMAP.md` | Geplande toekomstige versies |
| `MIGRATIE_V6_2_NAAR_V6_3.md` | Migratie- en backward-compatibilityplan |
| `SECURITY.md` | Release-audit: scans, CSP, risico's en hoe te herhalen |
| `PRIVACY.md` | Privacyverklaring (ook in de app) |
| `CREDITS.md` | Herkomst en licenties |
| `CHANGELOG.md` | Wijzigingen per versie |

---

## Disclaimer

Deze applicatie is een **leermiddel**. Hij geeft **geen beleggingsadvies** en **geen garanties**. Gebruik de oefenmodus (Demo/Practice) om te leren met virtueel geld. Beleggen met echt geld brengt risico op verlies met zich mee.
