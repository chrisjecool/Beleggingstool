# Technisch ontwerp — Beleggingsleeromgeving v6.3

Dit document beschrijft **hoe** de applicatie is gebouwd. Voor het *wat* zie `FUNCTIONEEL_ONTWERP.md`; voor de gegevensstructuur zie `DOMEINMODEL.md`.

---

## 1. Uitgangspunten

- **Eén bestand:** `beleggingslogboek_v6_3.html` met ingebedde CSS (`<style>`) en JavaScript (`<script>`).
- **Geen build-stap, geen frameworks, geen externe bronnen.** Vanilla ES2020 in de browser.
- **Local-first:** werkt volledig offline. Enige opslag is `localStorage`.
- **Backwards compatible:** dezelfde opslagsleutels als v6.2 blijven in gebruik.

---

## 2. Bestandsopbouw

```
<!doctype html>
<html lang="nl">
<head>
  <meta charset/viewport>
  <title>
  <style> ... CSS met CSS-variabelen (light/dark) ... </style>
</head>
<body>
  <div class="app">
    <aside class="sidebar"> ... navigatie ... </aside>
    <div class="main">
      <header class="topbar"> ... paginatitel + acties ... </header>
      <div class="content">
        <section id="page-dashboard"  class="page"> ... </section>
        <section id="page-portfolio"  class="page" hidden> ... </section>
        <section id="page-transacties" class="page" hidden> ... </section>
        <section id="page-instrumenten" class="page" hidden> ... </section>
        <section id="page-trading212" class="page" hidden> ... </section>
        <section id="page-leercentrum" class="page" hidden> ... </section>
        <section id="page-platformen" class="page" hidden> ... </section>
        <section id="page-instellingen" class="page" hidden> ... </section>
      </div>
    </div>
  </div>
  <div id="melding" role="status"> ... toast ... </div>
  <script> ... applicatielogica ... </script>
</body>
</html>
```

---

## 3. Styling

- **CSS-variabelen** in `:root` (licht) en in `@media (prefers-color-scheme: dark)` (donker): kleuren, lijnen, accent, statuskleuren.
- **Layout:** CSS Grid (`grid-template-columns: 250px 1fr`) voor sidebar + content. Sidebar en topbar zijn `position: sticky`.
- **Kaarten:** `.card` met `border`, `border-radius`, subtiele `box-shadow`.
- **Responsive:** onder ~860px klapt de sidebar in (`.menu-toggle` toont een overlay-sidebar).
- Geen enkele externe stylesheet of web-font; systeemfonts (`Segoe UI`, `Bahnschrift`).

---

## 4. Applicatiestructuur (JavaScript)

De code is opgedeeld in logische secties (geen modules, één scope):

1. **Constanten & sleutels** — opslagsleutels en vaste datalijsten.
2. **State** — `regels`, `instrumenten`, `platformen`, `tips`, `instellingen`, UI-state (`actievePagina`, sortering, filters).
3. **Helpers** — `esc`, `getal`, `heeftGetal`, `eur`, `pct`, `kleur`, `opTijd`, `nu`, `isEigen`, `volledigeNaam`.
4. **Domeinlogica** — `orderGegevens`, `berekenPortefeuille`, afgeleide statistieken.
5. **Opslag** — `laad()`, `bewaarRegels()`, `bewaarInstrumenten()`, `bewaarPlatformen()`, `bewaarTips()`, `bewaarInstellingen()`.
6. **Migratie** — `migreer()` en `normaliseerRegel()`.
7. **Rendering per pagina** — `renderDashboard`, `renderPortfolio`, `renderTransacties`, `renderInstrumenten`, `renderPlatformen`, `renderInstellingen`, plus statische kennis-renderers.
8. **Navigatie** — `navigeer(id)`.
9. **Formulier** — `initForm`, `velden()`, `updateLiveCheck()`, `submit`.
10. **Import/export** — JSON, CSV.
11. **Init** — `laad() → migreer() → render statisch → navigeer('dashboard')`.

Er wordt **imperatief gerenderd** (innerHTML + event delegation), net als in v6.2. Geen virtual DOM.

---

## 5. Opslag (localStorage)

| Sleutel | Inhoud | Sinds |
|---------|--------|-------|
| `beleggingslogboek` | Array `regels` (transacties) | v6.2 (ongewijzigd) |
| `beleggingslogboek-budget` | `{eigenBudget, platformSaldo}` | v6.2 (ongewijzigd) |
| `beleggingslogboek-platformen` | Object platform → array van 10 velden | v6.2 (ongewijzigd) |
| `beleggingslogboek-tips` | Array tips | v6.2 (ongewijzigd) |
| `beleggingslogboek-instrumenten` | Object ticker → instrumentprofiel | **v6.3 nieuw** |

Alle writes zijn defensief (try/catch), met een melding als opslaan mislukt.

---

## 6. Backwards compatibility

- **Sleutels ongewijzigd:** v6.2-data wordt direct ingelezen.
- **Nieuwe velden optioneel:** ontbrekende velden worden bij het lezen als leeg/undefined beschouwd; de UI toont dan een streepje.
- **Migratie bij laden:** `migreer()` vult ontbrekende velden aan en bouwt de instrumentbibliotheek op uit bestaande transacties (unieke tickers).
- **Import tolerant:** accepteert zowel v6.2-formaat (`{regels, platformen, tips, instellingen}`) als v6.3-formaat (met `instrumenten`). Ontbrekende secties worden overgeslagen, niet gewist.
- **Export:** schrijft altijd het v6.3-formaat (superset), zodat nieuwe backups ook `instrumenten` bevatten.

Zie `MIGRATIE_V6_2_NAAR_V6_3.md` voor het volledige plan.

---

## 7. Berekeningen

- `orderGegevens(r)` → orderwaarde, stukprijs, limiet, winst-/verliesdoel in % en €, koersdoelen. Ongewijzigd t.o.v. v6.2.
- `berekenPortefeuille(lijst)` → posities per sleutel `naam (platform, rekening, budget)`, met gemiddelde aankoopprijs, papieren en gerealiseerde winst, dividend, kosten.
- **Gemiddelde aankoopprijs** nieuw: `inleg / aantal` (inleg inclusief kosten).
- Afgeleiden voor Dashboard: open posities, open orders (koop zonder latere verkoop), leerdoelen afgerond, concentratie.

---

## 8. Validatie

- Verplichte getallen bij Soort (Koop/Verkoop/Dividend/Koers) zoals in v6.2.
- Verkoop mag niet meer zijn dan bezit op dat moment.
- Waarschuwingen (niet-blokkerend) voor minimumorderwaarde, FX en budgetoverschrijding.

---

## 9. Foutafhandeling

- Alle JSON-parses in try/catch.
- Bij onleesbare localStorage: er wordt **niets overschreven** en de gebruiker krijgt een melding om een back-up te maken.
- Rendering van elke pagina is losstaand; een fout in één renderer blokkeert de rest niet.

---

## 10. Compatibiliteit en eisen

- Moderne browsers (Chrome/Edge/Firefox, 2021+).
- Gebruikt: spread/rest, optional chaining, `Object.fromEntries`, event delegation.
- Geen `fetch`, geen `import`, geen `Worker`, geen externe assets.

---

## 11. Uitbreidbaarheid

- **Instrumentprofielen:** velden toevoegen betekent alleen een extra invoerveld + een default in `normaliseerInstrument()`. Bestaande profielen blijven geldig.
- **Nieuwe pagina:** voeg een `<section class="page" id="page-x">` toe, een knop in de sidebar en een `renderX()` in de render-pijplijn.
- **Nieuwe kennis:** begrippen toevoegen aan de `BEGRIPPEN`-tabel; kennisbankpagina's aan de `KB`-tabel.

