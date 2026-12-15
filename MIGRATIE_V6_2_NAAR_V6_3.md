# Migratie v6.2 → v6.3

Dit document beschrijft hoe bestaande gebruikers **zonder dataverlies** overstappen van `beleggingslogboek_v6_2.html` naar de huidige versie (`index.html` + `css/styles.css` + `js/app.js`).

De migratie is **automatisch** en **niet-destructief**.

---

## 1. Uitgangspunten

1. **Geen dataverlies.** Bestaande regels, platformen, tips en instellingen blijven intact.
2. **Oude back-ups blijven werken.** Een JSON-export uit v6.2 is importeerbaar in v6.3.
3. **Niets wordt overschreven** zonder dat de nieuwe data meer informatie bevat.
4. **Rol terug mogelijk.** Zolang je `beleggingslogboek_v6_2.html` bewaart, kun je altijd terug; je data in localStorage is compatibel met beide.

---

## 2. Gegevens die bestaan (v6.2)

| localStorage-sleutel | Inhoud |
|----------------------|--------|
| `beleggingslogboek` | Array regels (transacties) |
| `beleggingslogboek-budget` | `{eigenBudget, platformSaldo}` |
| `beleggingslogboek-platformen` | Object `platform → string[10]` |
| `beleggingslogboek-tips` | Array tips |

JSON-export (v6.2) heeft de vorm:
```json
{ "regels": [...], "platformen": {...}, "tips": [...], "instellingen": {...} }
```

---

## 3. Wat verandert in v6.3

| Onderdeel | v6.2 | v6.3 |
|-----------|------|------|
| Opslagsleutels regels/budget/platformen/tips | ongewijzigd | **ongewijzigd** |
| Nieuwe sleutel | — | `beleggingslogboek-instrumenten` |
| Transactievelden | 24 velden | +`instrumentId`, `hypothese`, `leerdoel`, `houdperiode`, `evalHypothese`, `evalPlan`, `evalGeluk`, `evalLes` |
| Instellingen | `{eigenBudget, platformSaldo}` | +`standaardBroker`, `standaardValuta` |
| JSON-export | 4 secties | +`instrumenten` (superset) |

---

## 4. Migratiestappen (automatisch bij het laden)

De functie `migreer()` draait **eenmalig** bij het opstarten van v6.3:

1. **Lees bestaande sleutels** onveranderd in (`regels`, `budget`, `platformen`, `tips`).
2. **Normaliseer regels:** ontbrekende nieuwe velden worden op `''` gezet; `eigenBudget` wordt afgeleid als het ontbreekt (`rekening === 'Demo'`), net als in v6.2.
3. **Bouw de instrumentbibliotheek:** voor elke unieke ticker in `regels` wordt — als er nog geen profiel bestaat — een basisprofiel aangemaakt met naam, beurs, type en valuta uit de transacties.
4. **Vul instellingen aan:** ontbrekende `standaardBroker` (→ "Trading 212") en `standaardValuta` (→ "EUR") krijgen een default. Bestaande waarden blijven staan.
5. **Schrijf alleen terug wat nieuw/gewijzigd is.** Bestaande sleutels worden pas herschreven als er daadwerkelijk iets is aangevuld.

> Belangrijk: het aanmaken van instrumentprofielen **verandert bestaande transacties niet**. De transacties blijven de historische waarheid (zie ADR-009).

---

## 5. Back-up importeren (oud → nieuw)

Bij **Back-up terugzetten** accepteert v6.3:

- **v6.2-formaat** `{regels, platformen, tips, instellingen}` → `instrumenten` wordt ontbrekend; profielen worden uit de regels opgebouwd.
- **v6.3-formaat** `{regels, instrumenten, platformen, tips, instellingen}` → alles wordt samengevoegd.
- **Losse array** van regels (heel oude export) → regels worden gelezen, rest blijft ongewijzigd.

De import **voegt samen** (dedupliceert op `id`), overschrijft bestaande regels met dezelfde id **niet** zomaar, en wist nooit een bestaande sectie. Id's worden genormaliseerd (`\W` verwijderd), net als in v6.2.

---

## 6. Backward compatibility — controlelijst

Na de upgrade expliciet controleren:

- [ ] **Bestaande JSON-back-ups werken** — importeer `logboek-2026-12-14.json`; beide regels (VWCE, NVD) moeten verschijnen.
- [ ] **Bestaande localStorage-data werkt** — open v6.3 in dezelfde browser; de twee regels staan er al.
- [ ] **Bestaande transacties zichtbaar** — Portfolio toont posities; Transacties toont het dagboek.
- [ ] **Bestaande platforminformatie behouden** — Platformen toont "Trading 212" met alle 10 velden.
- [ ] **Oude transacties bewerkbaar** — klik Wijzig; nieuwe velden mogen leeg zijn en breken niets.
- [ ] **CSV-export** — bevat de oude kolommen en blijft openen in Excel.

---

## 7. Handmatige overstap (aanbevolen werkwijze)

1. Open v6.2 → **Back-up maken** (.json). Bewaar dit bestand veilig.
2. Open `index.html`.
3. Controleer dat je bestaande regels al zichtbaar zijn (localStorage-migratie).
4. Maak in v6.3 een **nieuwe back-up** (nu inclusief instrumenten).
5. Verrijk naar wens de **Instrumentbibliotheek** (TER, replicatie, sector, enz.).

---

## 8. Rollback

- Je data in localStorage is compatibel met v6.2. Open simpelweg `beleggingslogboek_v6_2.html` opnieuw.
- v6.2 negeert de nieuwe velden en de `-instrumenten`-sleutel; je transacties blijven leesbaar.
- Wil je volledig terug: zet de v6.2-back-up terug via **Back-up terugzetten** in v6.2.

---

## 9. Risico's en mitigaties

| Risico | Mitigatie |
|--------|-----------|
| Browsergegevens gewist | Regelmatige JSON-back-up op vaste plek |
| Verkeerde back-up geïmporteerd | Import voegt samen, overschrijft niet stilzwijgend |
| Nieuwe velden verwarrend | Velden zijn optioneel en hebben uitleg bij het veld |
| Data op twee computers | Per computer apart; back-up is de brug |
