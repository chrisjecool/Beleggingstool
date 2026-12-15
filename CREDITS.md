# Credits & herkomst

De Beleggingsleeromgeving is een **statische web-app** (`index.html` + eigen
`css/styles.css` + `js/app.js`) zonder externe afhankelijkheden. Er worden **geen**
third-party libraries, webfonts of afbeeldingen meegeleverd.

## Techniek

| Onderdeel | Herkomst / licentie |
|---|---|
| App-code (HTML/CSS/JS) | Eigen werk, geen licentie van derden |
| Lettertypen | **Systeemlettertypen** van het besturingssysteem (`Segoe UI`, `Bahnschrift`) — niets meegeleverd |
| Iconen/emoji | Emoji van het besturingssysteem — niets meegeleverd |
| Runtime-dependencies | **geen** |
| Dev-dependencies (tests) | `jsdom` (MIT) — alleen voor ontwikkeling, niet meegeleverd aan de app |

## Inhoud

De kennisbank (**Trading 212**), het **Leercentrum** en de tips zijn door de
eigenaar geschreven op basis van algemene, publiek beschikbare informatie en de
eigen ervaring. Ze zijn **algemeen educatief bedoeld** en vormen **geen
beleggingsadvies**. Merknamen (waaronder *Trading 212*) zijn eigendom van hun
respectievelijke eigenaren; deze tool is **onofficieel en niet gelieerd**.

## Brokerdocumentatie (niet meegeleverd)

De map `Platformen\` kan door de eigenaar bewaarde documenten van derden bevatten
(bijv. voorwaarden/PDF's van Trading 212). Deze:

- zijn **auteursrechtelijk materiaal van de betreffende partij**;
- worden **niet** door de app geladen;
- staan **niet** in versiebeheer (zie `.gitignore` en `SECURITY.md`, risico R-01).

## Voorbeeldback-up

`logboek-*.json` is een door de app gemaakte back-up met **persoonlijke
gegevens** van de eigenaar en staat daarom **niet** in versiebeheer.
