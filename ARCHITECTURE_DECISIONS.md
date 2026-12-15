# Architecture Decision Records (ADR's) — Beleggingsleeromgeving v6.3

Elke ADR beschrijft een besluit, de context, de keuze en de gevolgen. Formaat: **Context → Besluit → Status → Gevolgen**.

---

## ADR-001 — Local-first opslag

**Context.** De applicatie wordt door één persoon gebruikt, op één computer, zonder server. Er mogen geen gegevens naar buiten lekken en hij moet offline werken (bijv. in de trein).

**Besluit.** Alle gegevens worden uitsluitend opgeslagen in `localStorage` van de browser. Er is geen netwerklaag.

**Status.** Geaccepteerd (voortgezet vanuit v6.2).

**Gevolgen.**
- (+) Volledig offline, privacy-vriendelijk, geen kosten.
- (+) Snel en simpel; geen server te beheren.
- (−) Gebonden aan één browser/profiel; wissen van browsergegevens = dataverlies.
- (−) Geen synchronisatie tussen apparaten.
- **Mitigatie:** expliciete JSON-back-up (export/import) op een vaste plek.

---

## ADR-002 — Geen backend

**Context.** Een backend zou synchronisatie en multi-device mogelijk maken, maar voegt hosting, onderhoud, beveiliging en kosten toe. De doelgroep is één beginnende belegger die lokaal oefent.

**Besluit.** Geen backend. De applicatie is een statische set bestanden (HTML/CSS/JS).

**Status.** Geaccepteerd.

**Gevolgen.**
- (+) Statische bestanden, overal te openen zonder installatie.
- (+) Geen beveiligingsrisico's rond een server met persoonlijke financiële data.
- (−) Geen cross-device synchronisatie (bewust geaccepteerd; de gebruiker beheert back-ups).

---

## ADR-003 — Geen frameworks

**Context.** Frameworks (React/Vue) brengen een build-stap, afhankelijkheden en update-risico's mee. Het bestand moet jaren later nog werken, ook offline.

**Besluit.** Vanilla HTML/CSS/JavaScript (losse bestanden: `index.html`, `css/styles.css`, `js/app.js`), met imperatieve rendering (`innerHTML` + event delegation).

**Status.** Geaccepteerd (voortgezet vanuit v6.2).

**Gevolgen.**
- (+) Geen afhankelijkheden, geen build, direct te openen.
- (+) Onveranderlijk: werkt ook zonder internet/package-registry.
- (−) Meer handmatige rendering-code; geen componentmodel.
- **Mitigatie:** heldere secties en render-functies per pagina (`TECHNISCH_ONTWERP.md`).

---

## ADR-004 — Instrumentbibliotheek als bron van waarheid

**Context.** In v6.2 werden naam, beurs, type en valuta bij elke transactie opnieuw ingevoerd. Dat is foutgevoelig en vervuilt gegevens.

**Besluit.** Introduceren van een **Instrumentbibliotheek**: één profiel per ticker met alle vaste kenmerken. Transacties verwijzen via `instrumentId` naar dat profiel; kiezen vult de velden automatisch.

**Status.** Geaccepteerd (nieuw in v6.3).

**Gevolgen.**
- (+) Één plek om instrumentgegevens te onderhouden; consistentie.
- (+) ETF-/aandeelkenmerken (TER, replicatie, sector) worden herbruikbaar.
- (−) Er moet een migratie zijn die bestaande tickers omzet naar profielen.
- **Besluit:** transactievelden blijven *ook* bestaan (denormalisatie), zodat oude data en losse invoer blijven werken en een transactie altijd zelfstandig leesbaar is.

---

## ADR-005 — Educatie geïntegreerd in de workflow

**Context.** Kennis in losse documentatie wordt niet gelezen op het moment dat het relevant is.

**Besluit.** Kennis staat **naast** de handeling: tips bij de invoer, live-check bij orderbedragen, leerdoel per transactie, kennisbank en leercentrum als vaste pagina's.

**Status.** Geaccepteerd (nieuw in v6.3).

**Gevolgen.**
- (+) De gebruiker leert terwijl hij logt; betere beslissingen.
- (+) Leerdoelen maken leren meetbaar (dashboard).
- (−) Meer content in de app (acceptabel: statische, lokale bestanden).

---

## ADR-006 — Trading212-focus

**Context.** De gebruiker leert specifiek Trading 212 Invest. Generieke broker-informatie leidt af.

**Besluit.** Ontwerp, kennisbank en voorbeelden richten zich op **Trading 212 Invest** (aandelen, ETF's, dividend). CFD/Crypto worden *uitgelegd* maar zijn geen focus; hefboomproducten worden afgeraden waar relevant.

**Status.** Geaccepteerd (nieuw in v6.3).

**Gevolgen.**
- (+) Gerichte, toepasbare kennis.
- (−) Minder bruikbaar voor andere brokers — acceptabel gezien de doelgroep.
- Platformen blijven generiek opgeslagen, zodat andere brokers later kunnen worden toegevoegd.

---

## ADR-007 — Backwards compatibility

**Context.** Er bestaat al data: localStorage uit v6.2 en JSON-back-ups (zoals `logboek-2026-12-14.json`). Gebruikers mogen **niets** kwijtraken.

**Besluit.**
1. **Opslagsleutels blijven ongewijzigd** (`beleggingslogboek`, `-budget`, `-platformen`, `-tips`). Alleen `-instrumenten` is nieuw.
2. **Nieuwe velden zijn optioneel**; ontbrekende velden breken niets.
3. **Automatische migratie** bij het laden: ontbrekende velden aanvullen en de instrumentbibliotheek opbouwen uit bestaande transacties.
4. **Import accepteert zowel v6.2- als v6.3-formaat**; onbekende/ontbrekende secties worden nooit stilzwijgend gewist.
5. **Export schrijft een superset** (v6.3-formaat met `instrumenten`).

**Status.** Geaccepteerd (kernels in v6.3).

**Gevolgen.**
- (+) Geen dataverlies bij een upgrade; oude back-ups blijven importeerbaar.
- (+) Nieuwe functies sluiten naadloos aan op oude data.
- (−) Extra compatibiliteitscode (normalisatie) — een bewuste, afgebakende kostenpost.

---

## ADR-008 — Losse bestanden (HTML + CSS + JS) met strikte CSP

**Context.** In v6.3.0 zat alles in één bestand. Dat is draagbaar, maar vereist
`'unsafe-inline'` in de CSP (inline `<style>`/`<script>` én inline `style`-attributen).
Voor een privacy-/security-first project weegt een strikte CSP zwaarder.

**Besluit.** Splitsen in `index.html` + `css/styles.css` + `js/app.js`: géén inline
CSS/JS en géén inline `style`-attributen meer, geen externe URL's, geen web-fonts en
geen frameworks. Dit **vervangt** het eerdere "één bestand"-besluit (v6.3.0).

**Status.** Geaccepteerd (gewijzigd in v6.3.1).

**Gevolgen.**
- (+) Strikte CSP zonder `'unsafe-inline'` → betere XSS-wering (zie `SECURITY.md` §4).
- (+) Beter onderhoudbaar (editor-ondersteuning, scheiding van concerns).
- (−) Distributie is nu een mapje in plaats van één bestand. De app blijft volledig
  offline werken; `index.html` verwijst relatief naar `css/` en `js/`, dus ook via
  `file://` (dubbelklik) werkt het.

---

## ADR-009 — Denormalisatie van instrumentgegevens in transacties

**Context.** Zie ADR-004: de instrumentbibliotheek is de bron van waarheid, maar transacties moeten ook los leesbaar en historisch correct blijven (een instrument kan later van naam/valuta veranderen).

**Besluit.** Transacties **kopiëren** bij het invoeren de kernvelden (naam, beurs, type, valuta) uit het instrument. De `instrumentId` legt de koppeling vast voor latere verrijking (risico, kenmerken).

**Status.** Geaccepteerd.

**Gevolgen.**
- (+) Historische juistheid; oude regels blijven leesbaar ook zonder bibliotheek.
- (+) Import van oude back-ups zonder bibliotheek werkt direct.
- (−) Mogelijke divergentie tussen profiel en transactie — acceptabel, want de transactie is een historisch feit.
