# Privacyverklaring — Beleggingsleeromgeving

Deze pagina beschrijft wat de Beleggingsleeromgeving met je gegevens doet. Dezelfde
tekst staat in de app onder **Instellingen → Privacy & veiligheid**.

## Kort samengevat

- **Geen cookies, geen analytics, geen tracking en geen advertenties.**
- **Al je gegevens blijven in je eigen browser** (LocalStorage, geen cookies).
- **De app stuurt niets naar buiten.** Er zijn geen externe verzoeken; het is een
  statische web-app (`index.html` + eigen CSS/JS) die volledig offline werkt.
- **De verantwoordelijke**: [TODO-OWNER: naam/e-mail van de eigenaar] — dit is een
  persoonlijk, niet-commercieel oefentooltje.

## Welke gegevens worden opgeslagen?

Uitsluitend de gegevens die je zelf invoert, in de LocalStorage van je browser:

| Sleutel | Inhoud |
|---|---|
| `beleggingslogboek` | je transacties/dagboekregels |
| `beleggingslogboek-budget` | je instellingen (oefenbudget, platformsaldo, standaardwaarden) |
| `beleggingslogboek-platformen` | je broker-naslagwerk |
| `beleggingslogboek-tips` | je eigen tips/lessen |
| `beleggingslogboek-instrumenten` | je instrumentprofielen |

Deze gegevens worden **niet** verstuurd, **niet** gedeeld en **niet** gesynchroniseerd.
Ze staan alleen op de computer en in het browserprofiel waarop je de app gebruikt.

## Risico's (eerlijk benoemd)

- **Iedereen met toegang tot je computer/browserprofiel kan de gegevens lezen.**
  LocalStorage is niet versleuteld. Bewaar dus **geen** wachtwoorden of andere
  geheimen in dit tooltje.
- **Browsergegevens wissen = gegevensverlies.** Maak daarom regelmatig een
  **JSON-back-up** (Instellingen → Back-ups) en bewaar die op een veilige plek.
- **Ruwe brokerdocumenten** in de map `Platformen\` (bijv. PDF's van Trading 212)
  worden **niet** door de app geladen en staan **niet** in versiebeheer.

## Je gegevens wissen

- **Alles in één keer wissen:** Instellingen → **Privacy & veiligheid** →
  **LocalStorage wissen**. Dit verwijdert alle hierboven genoemde sleutels.
- **Losse onderdelen:** verwijder transacties in het dagboek, of zet een eerdere
  back-up terug (Instellingen → Back-ups → Back-up terugzetten).

## Externe links

De app bevat geen externe links en doet geen extern verzoek. Verwijzingen in de
documentatie (bijv. naar de website van een broker) zijn beschrijvend; ze worden
niet door de app geopend.
