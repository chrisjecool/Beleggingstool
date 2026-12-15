# Changelog

Alle noemenswaardige wijzigingen van de Beleggingsleeromgeving. Versieformaat:
`vMAJOR.MINOR`. Zie ook de roadmap in `ROADMAP.md`.

## [6.3] — 2026-12-15

### Toegevoegd — leeromgeving, dagboek, kennisbank en privacy/security

- **Beleggingsleeromgeving (v6.3)** — refactor van het logboek naar leeromgeving +
  handelsdagboek + kennisbank + broker-naslagwerk, in één zelfstandig HTML-bestand.
  Zie `beleggingslogboek_v6_3.html`, `FUNCTIONEEL_ONTWERP.md`, `TECHNISCH_ONTWERP.md`,
  `DOMEINMODEL.md` en `MIGRATIE_V6_2_NAAR_V6_3.md`.
- **Nieuwe structuur:** sidebar met Dashboard, Portfolio, Transacties, Instrumenten,
  Trading 212, Leercentrum, Platformen, Instellingen.
- **Transacties:** nieuwe velden *Instrument*, *Hypothese*, *Leerdoel*,
  *Verwachte houdperiode* en evaluatiegedeelte bij verkoop.
- **Instrumentbibliotheek** als bron van waarheid (met ETF-/aandeelkenmerken).
- **Trading 212-kennisbank** en **Leercentrum** (kaarten, categorieën, niveau).
- **Dashboard** met KPI-kaarten en automatische inzichten.

### Privacy & security (afgestemd op de iRacing-richtlijnen)

- **CSP** toegevoegd als `<meta>` in het HTML-bestand én in `_headers`
  (met gedocumenteerde `'unsafe-inline'`-uitzondering voor de single-file opzet).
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
