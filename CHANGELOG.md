# Changelog

Alle noemenswaardige wijzigingen van de Beleggingsleeromgeving. Versieformaat:
`vMAJOR.MINOR`. Zie ook de roadmap in `ROADMAP.md`.

## [6.5.0] — 2026-12-15

### Toegevoegd (pagina Prestaties — methodiek)
- **Vergelijking: cumulatief óf per maand.** Nieuwe keuze: *Cumulatief vanaf basis* (bestaande
  lijn, herbaseert op de gekozen start) of **Relatief per maand** — elk punt toont het
  rendement **in die maand** t.o.v. de benchmark, **onafhankelijk van de startdatum**.
- **Y-as: lineair óf logaritmisch.** Op een **log-as** verschuift een andere startdatum de
  curves alleen **verticaal**; de vorm blijft gelijk (net als bij de ratio-grafieken die
  analisten gebruiken).
- Duidelijker uitleg in de app over het 0%-punt, de per-maand-weergave en de log-as.

## [6.4.9] — 2026-12-15

### Toegevoegd / verduidelijkt
- **Basis (0%-punt) instelbaar.** Nieuwe keuze onder de grafiek: *Begin van het venster*
  (standaard; herberekent als je het venster verschuift — net als het Colab-script) of
  *Begin van de reeks* (vaste waarden: een datum houdt altijd hetzelfde percentage,
  ongeacht het venster).
- **Muiswiel-zoom in de grafiek:** scroll over de grafiek om in/uit te zoomen rond de cursor.
- **Schuifjes naast elkaar** (binnen een flexibele rij) i.p.v. onder elkaar.
- **Duidelijker uitleg** onder de grafiek over het 0%-punt, mét de basisdatum, en een
  toelichting dat verschuiven van het venster de lijnen herbaseert.

## [6.4.8] — 2026-12-15

### Gewijzigd
- **Besturing staat nu ónder elke grafiek.** Onder de grafiek van *losse aandelen* én onder
  die van *groepen* staan nu de benchmark-keuze, periode (snelkeuze), weergave en de
  **tijdlijn-schuifjes**. Beide blokken delen dezelfde instellingen (via `data-ctl`), dus je
  kunt ze ook vanaf de groepen-grafiek aanpassen.
- **Aparte benchmark voor groepen** (`gbench`), zodat je groepen tegen een andere index kunt
  afzetten dan de losse aandelen (standaard dezelfde benchmark).
- **Meer kleuren (12 i.p.v. 8)** voor de lijnen, zodat kleuren minder snel herhalen bij veel
  symbolen.
- **Geen limiet op het aantal symbolen:** de keuzelijst toont *alle* symbolen uit je CSV
  (met zoekveld). Bij veel lijnen isoleer je via de legenda.

## [6.4.7] — 2026-12-15

### Opgelost / verbeterd
- **Cache-busting (belangrijkste fix).** `index.html` verwijst nu met `?v=6.4.7` naar
  `css/styles.css` en `js/app.js`. Hierdoor verdwijnen de klachten dat *schuifjes,
  legenda-klik en lijn-klik* niet werkten: de browser gebruikte een **oude `js/app.js` uit
  de cache** (op GitHub Pages worden `_headers` genegeerd, dus revalidatie werkte daar niet).
- **Klikken is nu voorspelbaar.** In de grafiek klik je altijd op de **dichtstbijzijnde
  lijn** (isoleren); naast het tekengebied klikken wist de selectie. In de legenda kun je
  items aan/uit zetten, en er is een **"Selectie wissen"**-knop.
- **Sectie 3 is inklapbaar.** *Symbolen indelen in groepen* zit nu in een `<details>`-blok
  (klik om uit/in te klappen) en de tabel scrolt binnen een vaste hoogte (max. 340px).

## [6.4.6] — 2026-12-15

### Toegevoegd (pagina Prestaties — grafiekinteractie)
- **Tijdlijn-schuifjes (x-as zoom).** Twee schuifjes (*van* / *tot*) bepalen het venster;
  de x-as zoomt mee. Snelkeuzes: 1 maand · 3 maanden · 6 maanden · 1 jaar · Alles · Aangepast.
- **Adaptieve x-as.** Aantal datumlabels en de notatie (MM-DD vs JJJJ-MM) passen zich aan de
  lengte van het venster aan.
- **Klikbare legenda = isoleren.** Klik een aandeel in de legenda (of op een lijn) om het te
  belichten; andere lijnen én legenda-items worden **uitgegrijsd maar blijven staan**.
  Nogmaals klikken heft de isolatie op; klikken naast alle lijnen wist de selectie.
- **Hover toont de dichtstbijzijnde lijn eerst** (met pijltje), zodat je meteen ziet welk
  aandeel bij een punt hoort.

## [6.4.5] — 2026-12-15

### Toegevoegd / verbeterd (pagina Prestaties)
- **Keuzelijst met checkboxes** (dropdown met zoekveld + "Alles/Niets" selecteren) i.p.v.
  losse knoppen — prettig bij een lange symbolenlijst.
- **Namen i.p.v. alleen tickers**: de tool leest optioneel een `naam`-kolom uit de CSV, toont
  namen in de keuzelijst, legenda en kerncijfertabel, en heeft een ingebouwde
  naam-/type-/groep-lookup voor ~200 bekende aandelen en ETF's. In *Symbolen indelen* kun je
  de naam ook zelf invullen.
- **Sorteren op prestatie**: de kerncijfertabel is standaard gesorteerd op *Verschil (rel.)*
  (beste eerst) en sorteerbaar door op een kolomkop te klikken; de **legenda** wordt op
  prestatie gesorteerd.

## [6.4.4] — 2026-12-15

### Verduidelijkt (pagina Prestaties)
- **Duidelijker secties en volgorde:** 1. Koersdata importeren · 2. **Aandelen & ETF's
  vergelijken (losse symbolen)** · 3. **Symbolen indelen in groepen** · 4. **Groepen
  vergelijken (mandjes)** · Kerncijfers.
- Uitleg in de app over het verschil tussen **losse aandelen** (elke lijn = één ticker) en
  **groepen** (elke lijn = een gelijkgewogen mandje van meerdere tickers).
- Vermelding dat je beschikbare symbolen **volledig afhangen van de CSV** (NVDA/ORCL pas na
  toevoegen in Colab), en dat meer tickers in Colab = meer vergelijkingsmateriaal.
- **Datalist met gangbare groepsnamen** bij het invullen van de groep (Tech, Energie, Goud, …).

## [6.4.3] — 2026-12-15

### Toegevoegd / verduidelijkt (pagina Prestaties)
- **Weergave-schakelaar Relatief ↔ Absoluut.**
  - *Relatief* (standaard): de benchmark is de **0%-lijn**; **+7%** = 7% **beter** dan de
    benchmark over de periode (samengesteld), −7% = 7% slechter.
  - *Absoluut*: **eigen rendement sinds de start** (0% = start), mét de benchmark als lijn —
    zo zie je of de markt als geheel **steeg of daalde**.
- **Contextregel** onder elke grafiek met het **absolute** rendement van de benchmark,
  zodat je ook in de relatieve weergave weet of de markt steeg of daalde.
- Duidelijke uitleg in de app over wat de percentages betekenen.

## [6.4.2] — 2026-12-15

### Toegevoegd / opgehelderd
- **`.nojekyll`** toegevoegd zodat **GitHub Pages** de bestanden **as-is** serveert
  (zonder Jekyll; anders worden `_headers` en `.well-known/` overgeslagen).
- Documentatie: GitHub Pages **negeert `_headers`** (daar geldt alleen de `<meta>`-CSP);
  de `punycode`-`DEP0040`-waarschuwing en *"Canceling since a higher priority waiting
  request exists"* komen uit **GitHub's eigen Pages-acties**, niet uit deze repo, en zijn
  onschuldig. De app zelf heeft **0 runtime-dependencies**.

## [6.4.1] — 2026-12-15

### Toegevoegd
- **Type en groep per symbool** op de pagina Prestaties. In de tabel *Symbolen & groepen*
  stel je per symbool het **type** in (Aandeel/ETF/Fonds/Index/Grondstof/Obligatie/Crypto/
  Overig) en de **groep**. Ze kunnen ook al in de CSV staan (kolommen `type` en `groep`).
  Bekende ETF's/sector-ETF's/grondstoffen krijgen een slimme standaardwaarde.
- **Groepen vergelijken:** elke groep is een **gelijkgewogen mandje**; één grafiek toont de
  relatieve prestatie van groepen (bijv. *Tech* vs *Energie* vs *Goud*) t.o.v. de benchmark.
- **Type- en groepkolom** in de kerncijfertabel.

## [6.4.0] — 2026-12-15

### Toegevoegd — pagina "Prestaties" (relatieve sterkte t.o.v. een benchmark)
- **Dependency-vrije SVG-grafiek** met de **relatieve prestatie** van je aandelen t.o.v.
  één of twee benchmarks (bijv. URTH en QQQ): baseline op 0%, legenda en hover-details.
- **CSV-import (plakken of uploaden)** — breed formaat (`Date,ASML,MSFT,URTH,QQQ`) of lang
  formaat (`datum,symbool,koers`); komma- én puntkomma-CSV (met komma-decimals) worden
  herkend. Data blijft **lokaal** (`localStorage`, sleutel `beleggingslogboek-marktdata`).
- **Bediening:** benchmark(s), periode (30/90/180/365 datapunten of alles), aandelen
  aan/uit zetten, en een **kerncijfertabel** (rendement per aandeel, benchmark en het
  relatieve verschil).
- **Privacy behouden.** De app haalt géén koersen van internet (geen externe verzoeken,
  strikte CSP). Het ophalen van ruwe koersen doe je buiten de app (bijv. in je Colab-script
  → `normalized_prices.csv`); de tool tekent en analyseert die data volledig offline.

## [6.3.4] — 2026-12-15

### Verbeterd
- **Duidelijker wat de checklist-punten zijn.** In het transactieformulier en op
  *Inzichten & leren* staat nu welke punten een **eigen invulveld** hebben (hypothese,
  exitplan, budget, ordertype, leerdoel) en welke **denk-checks** zijn (begrijp ik het?,
  risico, geen FOMO). Er zijn dus geen aparte velden voor spreiding/concentratie nodig.
- **Live concentratie-hint bij een aankoop:** de live-check toont nu hoeveel van je
  belegde waarde in dit instrument komt te zitten (met waarschuwing boven 40%). Zo krijgt
  het checklistpunt *risico* (spreiding/concentratie) concrete feedback.

## [6.3.3] — 2026-12-15

### Toegevoegd
- **Checklist vóór elke aankoop staat nu in het transactieformulier** (bij Soort = Koop):
  8 echte afvinkvakjes. De score (bijv. `6/8`) wordt per aankoop opgeslagen in het veld
  `checks` en is zichtbaar in het dagboek en op **Inzichten & leren** (gemiddelde score +
  hoeveel aankopen een checklist hebben).
- **Het dagboek heeft nu losse kolommen** i.p.v. samengevoegde cellen: Wanneer, Soort,
  Naam, Type, Platform, Rekening, Ordertype, Aantal, Koers, Bedrag, Kosten, Limiet,
  Doelen, Checklist, Hypothese, Plan, Reden, Leerdoel en Evaluatie (horizontaal scrollbaar).

### Opmerking
- De checklist op *Inzichten & leren* is een **naslaglijst**; afvinken gebeurt bij het
  vastleggen van een Koop in **Transacties**.

## [6.3.2] — 2026-12-15

### Opgelost
- **Bewerken/hernoemen van een logregel maakte een duplicaat** en de bewerkingsmodus
  stopte halverwege (het formulier-`id` botste met het regelveld `id`, `FORM.id`). De
  bewerkingsloop gebruikt nu een expliciete veldenlijst.
- **Beurs-code tussen haakjes in de ticker** ("NVD (XETR)") wordt nu automatisch
  gesplitst naar het aparte *Beurs*-veld; bestaande regels en instrumentprofielen worden
  eenmalig opgeschoond (geen duplicaten meer).
- **Instrumentprofiel hernoemen** ruimt het oude profiel op i.p.v. een duplicaat te maken.

### Toegevoegd
- **Nieuwe pagina "Inzichten & leren"**: leeranalyse van je verkopen (hypothese juist?,
  plan gevolgd?, geluk?), je belangrijkste lessen, leerdoel-voortgang, een **checklist
  vóór elke aankoop** en **reflectievragen na een verkoop**.

### Verbeterd
- Duidelijker velduitleg: het instrumentprofiel is nu expliciet **optioneel** (behalve de
  ticker) en risicoscore/houdperiode leggen uit wat ze doen — en dat leeglaten mag.
- Tests uitgebreid (`tests/edit.test.mjs`) voor hernoemen/splitsen + de Inzichten-pagina.

## [6.3.1] — 2026-12-15

### Gewijzigd — opgesplitst in losse bestanden + strikte CSP

- **Opgesplitst** van één HTML-bestand naar **`index.html` + `css/styles.css` +
  `js/app.js`** (beter onderhoudbaar, zoals het iRacing-project).
- **Strikte Content-Security-Policy zonder `'unsafe-inline'`**: alle 47 inline
  `style="..."`-attributen zijn vervangen door utility-klassen in `css/styles.css`;
  CSS en JS staan nu extern. Dezelfde strikte CSP staat in `_headers` én als `<meta>`.
- **Tests bijgewerkt** (`tests/security.test.mjs`, `tests/smoke.test.mjs`) om de nieuwe
  structuur en de strikte CSP te bewaken; de smoke-test laadt `index.html` op een
  http-origin met de identieke css/js.
- Documentatie bijgewerkt: `README`, `SECURITY`, `TECHNISCH_ONTWERP`,
  `ARCHITECTURE_DECISIONS` (ADR-008 herzien), `CREDITS`, `PRIVACY`, `MIGRATIE`.
- **Werkafspraak** vastgelegd: na elke wijziging automatisch een snapshot + push naar de
  privé remote (`origin`/`main`).
- De single-file `beleggingslogboek_v6_3.html` is verwijderd;
  `beleggingslogboek_v6_2.html` blijft als oude versie.

## [6.3] — 2026-12-15

### Toegevoegd — leeromgeving, dagboek, kennisbank en privacy/security

- **Beleggingsleeromgeving (v6.3)** — refactor van het logboek naar leeromgeving +
  handelsdagboek + kennisbank + broker-naslagwerk (in v6.3.1 opgesplitst in losse bestanden).
  Zie `index.html`, `FUNCTIONEEL_ONTWERP.md`, `TECHNISCH_ONTWERP.md`,
  `DOMEINMODEL.md` en `MIGRATIE_V6_2_NAAR_V6_3.md`.
- **Nieuwe structuur:** sidebar met Dashboard, Portfolio, Transacties, Instrumenten,
  Trading 212, Leercentrum, Platformen, Instellingen.
- **Transacties:** nieuwe velden *Instrument*, *Hypothese*, *Leerdoel*,
  *Verwachte houdperiode* en evaluatiegedeelte bij verkoop.
- **Instrumentbibliotheek** als bron van waarheid (met ETF-/aandeelkenmerken).
- **Trading 212-kennisbank** en **Leercentrum** (kaarten, categorieën, niveau).
- **Dashboard** met KPI-kaarten en automatische inzichten.

### Privacy & security (afgestemd op de iRacing-richtlijnen)

- **CSP** toegevoegd als `<meta>` én in `_headers`. In v6.3.1 vervangen door een
  **strikte** CSP zonder `'unsafe-inline'` (zie de v6.3.1-sectie hierboven).
- **In-app paneel** *Instellingen → Privacy & veiligheid*, inclusief
  **LocalStorage wissen**-knop.
- Nieuwe bestanden: `SECURITY.md`, `PRIVACY.md`, `CREDITS.md`, `_headers`,
  `robots.txt`, `.well-known/security.txt`, `.gitleaks.toml`, `.gitignore`,
  `.gitattributes`, gehardende `server.py`.
- `CHANGELOG.md` toegevoegd.

### Kwaliteit

- **Testsuite** (`tests/`) met Node's ingebouwde testrunner: statische
  beveiligingschecks (geen externe verzoeken, escaping aanwezig) en een
  DOM-smoke-test (jsdom).

### Versiebeheer

- **Lokale git-repo** op branch `main` (init via `tools/init_git.ps1`), met een
  remote-publisher (`tools/publish_remote.ps1`) voor een privé GitHub/GitLab-remote.
- **Workflow-script** `tools/snapshot.ps1` voor een snapshot na elke wijziging.
- `Platformen\` en persoonlijke `logboek-*.json`-back-ups worden **niet**
  versiebeheerd (privacy/auteursrecht).

## [6.2] — 2026-12-14

- Beleggingslogboek met oefenbudget, tips, begrippen, platformen, JSON/CSV-export.
- Bestand: `beleggingslogboek_v6_2.html` (blijft werken; data is compatibel).
