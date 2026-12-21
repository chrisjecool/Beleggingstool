# Functioneel ontwerp — Beleggingsleeromgeving v6.3

Dit document beschrijft **wat** de applicatie doet: de pagina's, hun functies en de gebruikersstromen. Voor het *hoe* (techniek) zie `TECHNISCH_ONTWERP.md`.

---

## 1. Doel en doelgroep

**Doel:** een beginnende belegger begeleiden van *eerste oefenorder* tot *bewuste, vastgelegde beslissing*, met de kennis om dat te doen binnen de applicatie zelf.

**Doelgroep:** beginnende beleggers die leren werken met **Trading 212 Invest** (aandelen, ETF's, dividend, beleggingskennis, ordertypes, handelspsychologie).

**Buiten scope:** CFD-trading, daytrading, hefboomproducten als hoofddoel.

**Kernprincipe:** educatie zit *ín* de workflow. Kennis staat naast de plek waar je hem nodig hebt (bij het invullen van een order, niet in een losse handleiding).

---

## 2. Informatie-architectuur

Vaste sidebar links, content rechts. Actieve pagina wordt gemarkeerd; de scrollpositie van elke pagina blijft behouden.

```
Dashboard      Startoverzicht en inzichten
Portfolio      Huidige posities, sorteerbaar en doorzoekbaar
Transacties    Nieuwe/gewijzigde regels vastleggen + dagboek
Instrumenten   Instrumentbibliotheek (profiel per ticker)
Trading212     Kennisbank (vaste uitleg over het platform)
Leercentrum    Begrippen, categorieën, zoekfunctie, niveau
Platformen     Broker-naslagwerk (entiteit, toezicht, dekking, kosten)
Instellingen   Budget, standaardwaarden, back-up, app-info
```

---

## 3. Dashboard

Startpagina met overzichtskaarten en inzichten.

**Kaarten:** eigen oefenbudget (doel), nog vrij budget, virtuele portefeuillewaarde, resultaat (absoluut + %), open posities, open orders, aantal transacties, aantal leerdoelen afgerond, laatste activiteit, belangrijkste inzichten.

**Inzichten (automatisch):** grootste positie en concentratie (% in één instrument), verdeling Demo vs. Echt, meest gebruikte leerdoelen, waarschuwingen (budget overschreden, weinig vrij budget).

---

## 4. Portfolio

Vervangt "Wat ik nu heb". Toont per positie: Ticker · Naam · Beurs · Type · Aantal · Gemiddelde aankoopprijs · Laatste bekende koers · Waarde · Papieren winst/verlies · Gerealiseerde winst/verlies · Dividend · Risicoscore · Eigen notitie.

**Extra:** zoekfunctie (ticker/naam/beurs/type), **sorteerbare kolommen** (klik op kop), filter op weergave (eigen oefenbudget / alle Demo / Echt / alles).

---

## 5. Transacties

Verbeterde invoer én dagboek (chronologische lijst, nieuwste bovenaan).

### Bestaande velden (blijven werken)
Soort, datum/tijd, ticker, volledige naam, beurs, type, platform, rekening, eigen budget, valuta, ordertype, aantal, koers, kosten, bedrag (dividend), limietprijs, winstdoel %, verliesgrens %, reden, plan, terugblik, tekst, bron.

### Nieuwe velden
- **Instrument** — keuzelijst gekoppeld aan de **Instrumentbibliotheek**. Kiezen vult ticker, naam, beurs, type en valuta automatisch in.
- **Hypothese** — "Waarom verwacht ik dat deze investering succesvol wordt?"
- **Leerdoel** — keuzelijst: Ordertype leren, ETF leren begrijpen, Valutarisico ervaren, Koersschommelingen volgen, Dividend onderzoeken, Eigen keuze.
- **Verwachte houdperiode** — 1 dag / 1 week / 1 maand / 3 maanden / 1 jaar / 5 jaar / Onbekend.

### Automatische berekeningen (live)
- **Winstdoel:** percentage → koersdoel → verwacht winstbedrag.
- **Verliesgrens:** percentage → stopkoers → verwacht verliesbedrag.
- Waarschuwing bij minimale orderwaarde (€ 1) en bij overschrijding oefenbudget.

### Evaluatiegedeelte bij verkoop
- **Was de hypothese juist?** Ja / Nee / Gedeeltelijk
- **Plan gevolgd?** Ja / Nee
- **Speelde geluk mee?** Ja / Nee
- **Belangrijkste les** (vrij tekstveld)

---

## 6. Instrumentbibliotheek

Eén profiel per instrument. Bron van waarheid voor instrumentgegevens.

**Algemeen:** Ticker, volledige naam, beurs, valuta, type, ISIN (optioneel), risicoscore (1–5), aanbevolen houdperiode, eigen notities, bronnen.

**Extra voor ETF's:** Accumulerend/Uitkerend, Fysiek/Synthetisch, Passief/Actief, UCITS (ja/nee), TER, Tracking difference, AUM, Dividendbeleid.

**Extra voor aandelen:** Sector, Land, Valuta, Dividendhistorie.

Profielen zijn later uitbreidbaar (extra velden zonder migratie van bestaande profielen).

---

## 7. Trading212 kennisbank

Vast geïntegreerde, offline beschikbare uitleg. Pagina's: Trading212 overzicht, Invest-account, CFD-account, Crypto-account, Ordertypes, Fractioneel beleggen, FX-kosten, Multivaluta, Deposito- en beleggersbescherming, Handelstijden, Praktische beginnersfouten.

---

## 8. Leercentrum

Begrippen en uitleg als **kaarten** in plaats van platte definities.

**Categorieën:** Producten · Orders · Markt & Resultaat · Risico · Fondsen & Zekerheden · Trading212 · Psychologie.

**Per kaart:** term, uitleg, categorie en **moeilijkheidsniveau** (Beginner / Gevorderd / Expert).

**Extra:** zoekfunctie (term + uitleg) en filter op niveau.

---

## 9. Platformen

Broker-naslagwerk (uit v6.2, behouden). Per platform 10 vaste velden: bedrijf/vestiging, toezichthouder, banken, bescherming, kosten, ordertypes & handelstijden, contact, documenten, open vragen, laatst gecontroleerd. Platformen toevoegen/verwijderen.

---

## 10. Instellingen

Eigen oefenbudget, platform-oefensaldo, standaard broker, standaard valuta, back-ups (back-up maken .json, CSV exporteren, back-up terugzetten), applicatie-info (versie, opslagsleutels, opslaggebruik) en versiebeheer.

---

## 11. Visueel en responsief

- Moderne SaaS-uitstraling: kaarten, subtiele schaduw, moderne kleuren.
- Sticky sidebar en sticky topbar.
- Desktop-first, bruikbaar op tablet/mobiel (sidebar klapt in).
- Dark mode volgt de systeeminstelling (`prefers-color-scheme`).

---

## 12. Belangrijkste gebruikersstromen

1. **Eerste keer:** instellingen → budget instellen → eerste Koop vastleggen → dashboard bekijken.
2. **Order voorbereiden:** Transacties → Instrument kiezen → hypothese + leerdoel + houdperiode → winstdoel/verliesgrens invullen → live check lezen.
3. **Positie volgen:** Portfolio → sorteren/zoeken → notities bijwerken.
4. **Verkopen en evalueren:** Transacties → Verkoop → evaluatiegedeelte invullen → leerdoel afronden.
5. **Leren:** Leercentrum (begrippen) of Trading212 (platformspecifiek).

▪ **Inzichten & leren** — leeranalyse van je eigen transacties (hypothese juist?, plan
gevolgd?, geluk?), je belangrijkste lessen, leerdoel-voortgang, een checklist vóór elke
aankoop en reflectievragen na een verkoop.

▪ **Prestaties** — relatieve sterkte van je aandelen t.o.v. een benchmark (URTH/QQQ).
De app haalt zelf geen koersen op (privacy/local-first): je **importeert een CSV** met
koersen en de tool tekent de grafiek (dependency-vrije SVG), met periodekeuze, benchmark-
keuze en kerncijfers (rendement per aandeel + verschil t.o.v. de benchmark).

---

## 13. Backward compatibility (functioneel)

- Bestaande transacties, platformen, tips en instellingen blijven zichtbaar.
- Oude JSON-backups kunnen worden geïmporteerd.
- Nieuwe velden zijn optioneel; niets breekt als ze leeg zijn.

