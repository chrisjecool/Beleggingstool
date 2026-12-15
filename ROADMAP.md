# Roadmap — Beleggingsleeromgeving

Toekomstige versies en verbeteringen. Volgorde is indicatief; prioriteit hangt af van de gebruiker.

---

## v6.3 — Huidige versie (nieuwe structuur)

**Doel:** transformatie van een logboek naar een **leeromgeving + handelsdagboek + kennisbank + broker-naslagwerk**.

- Nieuwe informatie-architectuur: sidebar + content, 8 pagina's.
- Dashboard met overzichtskaarten en automatische inzichten.
- Portfolio met sorteerbare kolommen en zoekfunctie.
- Transacties uitgebreid: Instrument, Hypothese, Leerdoel, Verwachte houdperiode, automatische winst-/verliesberekening, evaluatie bij verkoop.
- Instrumentbibliotheek (profielen per instrument, ETF- en aandeelkenmerken).
- Trading212-kennisbank (vaste, offline pagina's).
- Leercentrum (begrippen als kaarten, categorieën, niveau, zoekfunctie).
- Instellingen (budget, standaardwaarden, back-up/export/import, app-info).
- Visuele upgrade: sticky sidebar/topbar, kaarten, subtiele schaduw, dark mode.
- Volledige backwards compatibility met v6.2 (localStorage + JSON).

---

## v6.4 — Verdieping en analyse

Kandidaten (kies/prioriteer naar behoefte):

1. **Prestatie- en rendementsanalyse met grafieken.**
   Ingebouwde, dependency-vrije SVG-grafieken: portefeuillewaarde in de tijd, resultaat per positie, verdeling naar type/sector/valuta. Plus klassieke kengetallen (totaalrendement, beste/slechtste positie) — allemaal op basis van bestaande logdata.

2. **Leerpaden en voortgang.**
   Gestructureerde leerpaden ("Eerste ETF", "Ordertypes begrijpen", "Dividend onderzoeken") die leercentrumkaarten, kennisbankpagina's en leerdoelen aan elkaar koppelen, met een voortgangsbalk en een afvinklijst. Koppelt het dashboard aan concreet leerwerk.

3. **Risico- en disciplinecoach.**
   Regels die je waarschuwen bij overtrading, concentratierisico, ontbrekende exitstrategie of afwijking van je plan (bijv. "je verkocht zonder winstdoel vast te leggen"). Gebruikt de data die er al is; geen extra invoer nodig.

---

## v6.5+ — Verkenningen (ideeën)

- **Multi-platform uitbreiding:** brokers vergelijken (kosten, dekking, handelstijden) op basis van het Platformen-naslagwerk.
- **Belasting- en dividendoverzicht:** jaaroverzicht van dividend en te verrekenen bronheffing (documentatie, geen advies).
- **Meertaligheid:** NL/EN naast elkaar voor wie Engelstalige bronnen gebruikt.
- **PWA/offline-installatie:** installeerbaar op het bureaublad met behoud van local-first karakter.
- **Versleutelde back-up:** optionele wachtwoordversleuteling van de JSON-export (Web Crypto, offline).

---

## Uitgesloten richtingen

- Geen live koersen of brokerkoppeling (zou backend/netwerk vereisen; breekt local-first).
- Geen CFD-/hefboomgerichte functies.
- Geen automatische orderuitvoering (de tool logt en leert, handelt niet).

---

## Onderhoud

- Houd de opslagsleutels stabiel; elke wijziging vereist een migratie + ADR.
- Voeg nieuwe kennis toe aan de `BEGRIPPEN`- en `KB`-tabellen, niet aan losse tekst.
- Test na elke versie: (1) laden met bestaande localStorage, (2) importeren oude JSON, (3) nieuwe regel opslaan, (4) export/import-rondje.
