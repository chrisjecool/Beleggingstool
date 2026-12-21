# Domeinmodel — Beleggingsleeromgeving v6.3

Beschrijving van de entiteiten, hun velden en onderlinge relaties. Dit model is de basis voor de opslag én voor de documentatie van de leeromgeving.

```
        ┌────────────┐         gekozen voor        ┌──────────────┐
        │ Instrument │◄───────────────────────────│  Transactie  │
        │ (profiel)  │  instrumentId → ticker      │  (regel)     │
        └────────────┘                             └──────┬───────┘
               ▲  levert data aan                        │ leidt af
               │                                         ▼
        ┌──────┴───────┐                          ┌──────────────┐
        │ Platform     │                          │   Positie    │
        │ (naslag)     │                          │ (afgeleid)   │
        └──────────────┘                          └──────────────┘
        Tip · Begrip(kaart) · Leerdoel · Instellingen
```

---

## 1. Instrument

Bron van waarheid voor alles wat je van een product moet weten. Eén profiel per ticker.

| Veld | Type | Verplicht | Omschrijving |
|------|------|-----------|--------------|
| `ticker` | string | ja | Korte beurscode (sleutel, uniek, hoofdletters) |
| `naam` | string | ja | Volledige naam van bedrijf/fonds |
| `beurs` | string | nee | MIC-code (XETR, XAMS, NASDAQ, …) |
| `valuta` | enum | ja | EUR / USD / GBP / Overig |
| `type` | enum | ja | Aandeel / ETF / ETN / ETC / Overig |
| `isin` | string | nee | ISIN-code |
| `risico` | 1–5 | nee | Eigen inschatting risicoscore |
| `houdperiode` | enum | nee | Aanbevolen houdperiode |
| `notities` | string | nee | Eigen notities |
| `bronnen` | string | nee | Bronnen (links/namen) |
| *ETF:* `dividendbeleid` | enum | nee | Accumulerend / Uitkerend |
| *ETF:* `replicatie` | enum | nee | Fysiek / Synthetisch |
| *ETF:* `beheerstijl` | enum | nee | Passief / Actief |
| *ETF:* `ucits` | boolean | nee | UCITS-conform |
| *ETF:* `ter` | string | nee | Totale kostenratio (%) |
| *ETF:* `trackingDifference` | string | nee | Trackingverschil (%) |
| *ETF:* `aum` | string | nee | Fondsgrootte |
| *Aandeel:* `sector` | string | nee | Sector |
| *Aandeel:* `land` | string | nee | Land |
| *Aandeel:* `dividendhistorie` | string | nee | Dividendhistorie |

**Uitbreidbaar:** extra velden mogen later worden toegevoegd; onbekende velden blijven bewaard.

---

## 2. Transactie (regel)

Eén vastgelegde handeling of notitie in het dagboek. Sleutelveld `id` (uniek, string).

### Kernvelden (v6.2 — blijven bestaan)
`id`, `soort` (Koop/Verkoop/Dividend/Koers/Gebeurtenis), `datum` (ISO `YYYY-MM-DDTHH:mm`), `naam` (ticker), `volledigeNaam`, `beurs`, `type`, `platform`, `rekening` (Demo/Echt), `eigenBudget` (bool), `valuta`, `order`, `aantal`, `koers`, `kosten`, `bedrag`, `limietPrijs`, `winstPct`, `verliesPct`, `reden`, `plan`, `terugblik`, `tekst`, `bron`.

### Nieuwe velden (v6.3)
| Veld | Type | Omschrijving |
|------|------|--------------|
| `instrumentId` | string | Ticker-sleutel naar de Instrumentbibliotheek |
| `hypothese` | string | Waarom verwacht ik dat deze investering slaagt? |
| `leerdoel` | enum | Ordertype leren / ETF leren begrijpen / Valutarisico ervaren / Koersschommelingen volgen / Dividend onderzoeken / Eigen keuze |
| `houdperiode` | enum | 1 dag / 1 week / 1 maand / 3 maanden / 1 jaar / 5 jaar / Onbekend |
| `evalHypothese` | enum | Ja / Nee / Gedeeltelijk (bij verkoop) |
| `evalPlan` | enum | Ja / Nee (plan gevolgd?) |
| `evalGeluk` | enum | Ja / Nee (geluk speelde mee?) |
| `evalLes` | string | Belangrijkste les (vrij tekstveld) |
| `checks` | string | Komma-lijst van afgevinkte checklistpunten vóór een aankoop (bijv. `hypothese,exitplan`) |

---

## 3. Positie (afgeleid)

Wordt **niet opgeslagen**, maar bij elke render berekend uit de transacties.

| Veld | Omschrijving |
|------|--------------|
| `sleutel` | `naam (platform, rekening, budget)` |
| `naam`, `volledigeNaam`, `beurs`, `type` | Instrumentgegevens |
| `platform`, `rekening`, `eigen` | Herkomst |
| `aantal` | Openstaand aantal |
| `inleg` | Openstaande inleg (incl. kosten) |
| `gemiddeldePrijs` | `inleg / aantal` |
| `laatsteKoers` | Laatst bekende koers |
| `waarde` | `aantal × laatsteKoers` |
| `papierWinst` | `waarde − inleg` |
| `gerealiseerd` | Winst/verlies na verkoop |
| `dividend` | Ontvangen dividend |
| `risico`, `notitie` | Uit het instrumentprofiel |

---

## 4. Platform

Broker-naslagwerk. Object `platform → string[10]` (posities vast vanwege v6.2-compatibiliteit).

| Index | Veld |
|-------|------|
| 0 | Bedrijf en vestiging |
| 1 | Toezichthouder en vergunning |
| 2 | Banken voor mijn geld |
| 3 | Bescherming |
| 4 | Kosten |
| 5 | Ordertypes en handelstijden |
| 6 | Contact en klantenservice |
| 7 | Waar bewaar ik de documenten |
| 8 | Vragen en afwijkingen |
| 9 | Laatst gecontroleerd |

---

## 5. Tip

Persoonlijk aandachtspunt/les.

| Veld | Type | Omschrijving |
|------|------|--------------|
| `id` | string | Unieke sleutel |
| `bij` | enum | Algemeen / Koop / Verkoop / Dividend / Koers / Gebeurtenis |
| `tekst` | string | De tip |
| `bron` | string | Bron (optioneel) |

---

## 6. Begrip (Leercentrum-kaart)

Kennisitem in het leercentrum. Statisch gedefinieerd in de applicatie.

| Veld | Type | Omschrijving |
|------|------|--------------|
| `term` | string | Naam van het begrip |
| `uitleg` | string | Uitleg in gewone taal |
| `categorie` | enum | Producten / Orders / Markt & Resultaat / Risico / Fondsen & Zekerheden / Trading212 / Psychologie |
| `niveau` | enum | Beginner / Gevorderd / Expert |

---

## 7. Leerdoel

Herbruikbare set leerdoelen die aan transacties wordt gehangen.

| Veld | Omschrijving |
|------|--------------|
| `naam` | Omschrijving van het leerdoel |
| `afgerond` | Afgeleid: bestaat er een verkoop/evaluatie met dit leerdoel? |

De vaste lijst: Ordertype leren · ETF leren begrijpen · Valutarisico ervaren · Koersschommelingen volgen · Dividend onderzoeken · Eigen keuze.

---

## 8. Instellingen

| Veld | Type | Omschrijving |
|------|------|--------------|
| `eigenBudget` | number | Beoogd startbedrag (default 10) |
| `platformSaldo` | number | Virtueel oefensaldo (default 5000) |
| `standaardBroker` | string | Standaard platform (default "Trading 212") |
| `standaardValuta` | enum | Standaard valuta (default EUR) |

Opgeslagen onder `beleggingslogboek-budget`. Onbekende velden blijven bewaard (toekomstbestendig).

---

## 9. Relaties en regels

- Een **Transactie** verwijst optioneel naar een **Instrument** via `instrumentId` (= ticker).
- Een **Positie** is de som van Koop/Verkoop per sleutel en leent `risico`/`notitie` uit het **Instrument**.
- Een **Tip** hoort bij een Soort en verschijnt tijdens het invullen.
- **Leerdoelen** zijn afgerond zodra er een evaluatie aan hangt.
- **Platformen** en **Instellingen** zijn losse naslag/voorkeuren.

---

## 11. Marktdata (pagina Prestaties)

Geïmporteerde koersdata (geen externe bron; CSV-import). Opgeslagen onder
`beleggingslogboek-marktdata`.

| Veld | Omschrijving |
|------|--------------|
| `symbols` | Lijst van tickers (inclusief benchmarks) |
| `dates` | Gesorteerde lijst datums (ISO `YYYY-MM-DD`) |
| `series` | Object `ticker → [koersen]` (uitgelijnd op `dates`) |
| `meta` | Object `ticker → {type, groep}`; type ∈ Aandeel/ETF/Fonds/Index/Grondstof/Obligatie/Crypto/Overig, groep = vrije groepsnaam (bv. `Tech`) |
| `formaat` | `breed` of `lang` (herkend uit de CSV) |
| `geladen` | Tijdstip van import |

De pagina **Prestaties** berekent hieruit de **relatieve sterkte** t.o.v. een benchmark:
`rel(t) = (P_sym(t)/P_sym(0)) / (P_bench(t)/P_bench(0)) − 1`, weergegeven in procenten met
de benchmark als 0%-lijn.

- `regels`: naar verwachting honderden regels (menselijk ingevoerd) — geen prestatieprobleem.
- `instrumenten`: tientallen profielen.
- Alles wordt in één keer in het geheugen gehouden en per pagina gerenderd.

