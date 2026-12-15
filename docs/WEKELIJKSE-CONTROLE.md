# Controle van de kalender

Drie geplande controles houden de kalender bij:

- **Maandag 07.47 uur:** alle evenementen van vandaag tot en met veertien dagen vooruit, plus evenementen in die periode die nog ontbreken.
- **Donderdag 07.47 uur:** alle evenementen van vandaag tot en met zeven dagen vooruit, met nadruk op het weekend: begintijden en zenders per dag zo volledig mogelijk, omdat zenders hun uitzendtijden vaak pas een paar dagen vooraf publiceren.
- **De eerste van de maand 10.13 uur:** grote toernooien (WK's, EK's, Olympische Spelen, grand slams, grote rondes, motorsportkalenders) voor de komende twaalf maanden: datums, plaats, rechthebbende en ontbrekende toernooien. Geen uitzendtijden per dag.

## Regels

- Nooit iets invullen dat niet in een bron staat. Geen bron betekent: laten staan zoals het is en melden.
- Elke wijziging krijgt de bron (`source` of `broadcast.url`) en de controledatum (`checked`).
- Een evenement waarvan datum, tijd, zender, deelname of beschrijving wijzigt, of dat nieuw wordt toegevoegd, krijgt ook `updated` met de datum van de controle. De app toont dan ruim een week de markering Bijgewerkt. Alleen `checked` bijwerken zonder inhoudelijke wijziging zet `updated` niet.
- `basis: "gids"` alleen als de uitzending met datum, tijd en zender in een tv-gids of op de site van de zender staat. Anders `"rechten"`.
- Een tijd die het begin van een tv-uitzending is en niet de start van de wedstrijd, staat zo in `desc`.
- Geeft de zender bij een meerdaags toernooi de tijd per dag, dan komt er een evenement per uitzenddag (titel van het toernooi, een komma en de dag). Dat geldt ook bij een handmatige zenderwijziging buiten de vaste controle: tijden alleen in `broadcast.note` zetten is niet genoeg, want de app toont ze dan niet als begintijd.
- Bij tegenstrijdige bronnen gaat de organisator of bond voor; de afwijking wordt gemeld.
- Tijden in `iso` zijn UTC; de app toont Nederlandse tijd.
- Veldrijden komt niet in de kalender en hoeft niet als ontbrekend te worden gemeld (besluit maker 7 dec). Veldlopen (cross) komt ook niet in de kalender (besluit maker 13 dec): bij atletiek alleen wedstrijden in het stadion (EK, WK, Diamond League en dergelijke). Niet toevoegen en niet als ontbrekend melden. Het EK veldlopen 2026 (`ath26-ekcross`) wordt bij de livegang van 1.9.5 uit `src/data.json` verwijderd; tot dan laten staan.
- Darts (besluit maker 15 dec): bij het WK en andere toernooien met een middag- en een avondsessie komt elke sessie als apart evenement in de kalender (titel van het toernooi, een komma, de dag en `middag` of `avond`; id van de middag `darts26-wk-MMDD`, van de avond `darts26-wk-MMDD-avond`), elk met de begintijd van de sessie en de Nederlanders van die sessie in `nl`. Zolang versie 1.9.6 op test staat, staan de WK-sessies vanaf 15 december in `src/data-proef.json` op branch `test`; werk ze daar bij, niet in `main`.
- Wielrennen (besluit maker 10 dec): de voorjaarsklassiekers horen er altijd in, met alle zenders die ze uitzenden (NOS, HBO Max/Eurosport). Baanwielrennen alleen als het live op een Nederlandse zender of NOS Live te zien is; komt een baanwedstrijd daar niet, dan niet toevoegen of weghalen en melden. Zolang de opties `klassiekers` en `baan` nog niet in `src/data.json` staan (versie 1.9.4 staat dan nog op test), werk je die evenementen bij in `src/data-proef.json` op branch `test`, niet in `main`.
- Kickboksen (Glory, besluit maker 10 dec): zodra de sport `kickboxing` in `src/data.json` staat, Glory-avonden toevoegen en controleren zoals de andere sporten (bron glorykickboxing.com; zender op talpa.com, kijk.nl/glory of veronicatv.nl). Tot dan staan ze in `src/data-proef.json` op branch `test`.
- Veronica en KIJK (Talpa) horen bij elke sport bij de zenders die je nakijkt, net als NOS, Ziggo, Viaplay, ESPN en HBO Max. Providernaam `Veronica` of `KIJK`; zet in `broadcast.note` als iets alleen met een los ticket te zien is.
- Nederlandse deelname staat in het veld `nl` (`text`, `source`, `label`, `checked`). Alleen invullen als een bron de deelnemers noemt, bijvoorbeeld een loting, startlijst of selectie. Geen bron: het veld weglaten.

## Teksten voor gebruikers (vanaf 23 november 2026)

`desc` en `broadcast.note` zijn teksten die de testers lezen. Schrijf ze kort en in gewone taal, zonder werkaantekeningen:

- Geen controledatums of 'gezien op' in de tekst; die staan al in `checked`.
- Geen namen van bronnen of hulpsites in de tekst (zoals WaarOpTV, DartsKing, OpenFootball); de bron staat in `source` of `broadcast.url`.
- Geen 'niet afzonderlijk gecontroleerd' of 'door jou opgegeven': de app zet zelf de regel 'Zender heeft de rechten; uitzending niet apart nagekeken' bij `basis: "rechten"`.
- Wel: wat de kijker moet weten, zoals 'Op ESPN 2.', 'Ook via F1 TV.', 'Begintijd van de sessie, niet van de voorbeschouwing.', 'Tijden volgen.' of een tegenstrijdigheid die ertoe doet ('Ziggo noemt 07.00 uur.').
- Voetbal: 'Eredivisie 2026/27, speelronde 13.' of 'Keuken Kampioen Divisie 2026/27, speelronde 18.'

## Werkwijze

1. Lees `src/data.json` in `main` en selecteer de evenementen waarvan `end` binnen veertien dagen valt, plus alles met status `review` in die periode.
2. Controleer per sport de kalender bij de bond of organisator en de uitzending in een tv-gids (tvgids.nl, de site van de zender, ook Veronica/KIJK).
3. Werk `src/data.json` bij. Keuken Kampioen Divisie (tag `kkd`, sinds 29 nov): vul speelrondes aan tot veertien dagen vooruit vanaf het programma van de KNVB (https://www.knvb.nl/competities/keuken-kampioen-divisie/programma); Ziggo of KPN voor de zender. Voeg bij meerdaagse toernooien een evenement per uitzenddag toe als de gids dat geeft.
4. Draai `npm test` en `npx tsc --noEmit`. Zoek in de wijziging naar persoonsnamen; die horen niet in deze openbare repository.
5. Commit op `main` en push. De workflow publiceert beide versies van de app.
6. Meld kort: wat is gewijzigd, wat kon niet worden bevestigd, welke bronnen spraken elkaar tegen.
