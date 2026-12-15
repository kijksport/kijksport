# KijkSport

Nederlandstalige sportkijkgids voor eigen gebruik: welke sport is er, wanneer begint die en waar is die in Nederland te zien.

**App:** https://kijksport.github.io/kijksport/speelveld/ (installeren op iPhone: open in Safari > Deel > Zet op beginscherm).

## Hoe het werkt

- Elke wijziging op `main` wordt automatisch getest, gebouwd en gepubliceerd via GitHub Actions (`.github/workflows/pages.yml`).
- De sportkalender staat in `src/data.json`, met per evenement een bron en controledatum.
- Persoonlijke voorkeuren (sporten, kijkdiensten, kijklijst, herinneringen) staan alleen op het toestel. Deel ze met een tweede telefoon via Sporten > Samen dezelfde selectie (link of QR-code); bewaar een back-up via Exporteer.

Nederlandstalige, lokaal gepersonaliseerde sportagenda voor één gezamenlijke selectie. Gebouwd met React 19, TypeScript en Vite. Geen backend of trackers. De privépreview vraagt mogelijk een ChatGPT-hostingaanmelding; de app zelf heeft geen accountmodel.

## Starten

Node 24+, npm. `npm ci`, `npm run dev`, `npm test`, `npm run build`. Publiceer de inhoud van `dist/` op HTTPS. Voor ontwikkelpreview is terminal.local toegestaan. Geen geheimen of API-sleutels nodig.

## Gebruik

- Vandaag toont gebeurtenissen voor de actuele Amsterdamse kalenderdag en aankomende sportmomenten.
- Agenda: Dag / Week / Maand / Jaar. Pijlen verplaatsen de periode. Klik op een dag voor de chronologische lijst; klik op een maand in Jaar voor detail. Het jaaroverzicht bevat alle opgenomen evenementen (maximaal vijf per maand plus doorklik).
- Sporten: elf categorieën en configureerbare competitieopties. Onderliggende filters voor races, kwalificaties, Grand Slams, titelgevechten en mannen/vrouwen.
- Elk profiel heeft eigen sportfilters, favorieten en herinneringen. Samen toont de vereniging van de drie kijklijsten. Persoonlijke favorieten verwijder je binnen het betreffende profiel. Samen gebruikt eigen sportfilters; die zijn niet de vereniging van persoonlijke sportfilters. Bij verschillende herinneringen gaat Samen voor.
- Evenementdetails: locatie, tijd, status, oorspronkelijke bron, controledatum, kijkmogelijkheid indien gecontroleerd. Geen verzonnen deelnemers of wedstrijdschema's. De dataset bevat voornamelijk overkoepelende toernooien; een volledige sessieagenda is nog niet aanwezig.
- Agenda-export: `.ics` met stabiele UID, UTC-tijd, correcte exclusieve einddatum bij meerdaagse evenementen en VALARM. Keuze uit 60/15 minuten, bij aanvang of een persoonlijk Nederlands tijdstip. Zonder starttijd alleen een persoonlijk tijdstip. Tijdalarm is de start van de sportsessie, niet van de voorbeschouwing. Een tijdgebonden gebeurtenis krijgt geen verzonnen eindtijd. Een geannuleerd evenement wordt niet geëxporteerd.
- Open het ICS-bestand met een agenda-app die import en VALARM ondersteunt. Sommige iOS-browseromgevingen bieden slechts een download/voorvertoning; gebruik dan Bestanden/delen of importeer via macOS Agenda. **Daadwerkelijke iOS-import en aflevering van een alarm zijn niet op een fysieke iPhone getest.** Het is een eenmalige export, geen automatisch bijgewerkt agenda-abonnement. Opnieuw importeren kan afhankelijk van de agenda-app duplicaten opleveren.
- Installeer via Safari > Deel > Zet op beginscherm. De serviceworker cachet na een succesvolle online sessie de app en bezochte assets; geen garantie bij de allereerste offline start of door het OS verwijderde caches. De hostingtoegangslaag kan offlinegebruik beperken.
- Lichte/donkere weergave, standaard systeemvoorkeur. Wissel via het maan/zon-icoon.
- Exporteer onder Sporten een JSON-back-up. Importeer om alle profielen te vervangen. Browseropslag synchroniseert niet en kan door wissen van websitegegevens verdwijnen. Geen v0.1-voorkeurenmigratie; de oude opslagstructuur wordt niet stilzwijgend ingelezen.

## Gegevens en grenzen

89 evenementen uit v0.1 blijven behouden, maar hun eerdere claim 'bevestigd' is vervangen door 'opnieuw controleren'. Oude ongevalideerde UFC-tijden worden niet als bevestigd aangeboden. Drie F1-sessies zijn handmatig nagekeken bij Formula 1 en Viaplay op 25-10-2026. Dit is **geen complete live tv-gids**. Het bruikbare ontwerp en de softwarefuncties zijn verder dan de dekking van de gegevens.

Eén werkende, toegestane automatische import: `node scripts/import-wikidata.mjs`. Haalt de expliciet gemapte editie Los Angeles 2028 op via Wikidata EntityData (CC0). We gebruiken geen logo's/afbeeldingen of tekst uit andere namespaces. De importer valideert entiteit, datumnauwkeurigheid, conflicten, rang en volgorde; bewaart ruwe data en revisie, werkt bestaande IDs bij en schrijft een wijzigingsrapport. Bij netwerk- of normalisatiefout blijft de centrale dataset intact. Verwijdering van een entiteit is **geen** bewijs van annulering en geeft daarom een fout. De importer bevestigt geen omroepen of sessietijden. Draaien gebeurt handmatig; er is geen scheduler op de hosting ingericht. Na import opnieuw testen, bouwen en publiceren. Voeg alleen gecontroleerde mappings toe. Wikidata is een secundaire bron met mogelijke fouten.

Zie `docs/SOURCES.md` voor het bronregister, `docs/ARCHITECTURE.md` voor uitbreidingen en `docs/VALIDATION.md` voor controlebevindingen.

## Kritieke tests

`npm test`: Amsterdamse zomer/wintertijd, de dubbele 02:30, onbestaande lokale tijd, 60/15/0-minuten VALARM, persoonlijk alarm, ICS-escaping en UTF-8-regelvouwing, meerdaagse grenzen, stabiele UIDs, geannuleerde events, ongeldige back-ups, importprecisie/conflicten, idempotentie en datumwijzigingen.

Webpush is onderzocht maar niet geïmplementeerd. Apple ondersteunt webpush vanaf iOS/iPadOS 16.4 voor geïnstalleerde beginschermapps, na een expliciete gebruikershandeling en toestemming. Nodig: Push API-subscripties, serviceworker-pushhandler, server/VAPID, beveiligde opslag en scheduler. Lokale timers bieden geen betrouwbare achtergrondmeldingen. Bron: https://developer.apple.com/documentation/usernotifications/sending-web-push-notifications-in-web-apps-and-browsers en https://webkit.org/blog/13878/.

## Nieuw in 0.3 — 27 oktober 2026

Vandaag heeft een nieuwe visuele identiteit met een uitgelicht evenement (vandaag, anders een aankomende sessie), sportmotief, grote begintijd, tijdlijn en horizontale evenementkaarten. Geen fictieve evenementen of live-indicatoren toegevoegd.

Mijn kijkdiensten is bereikbaar bovenaan Vandaag, onder Sporten en bij evenementdetails. Selectie per profiel; geen automatische vereniging van kijkdiensten in Samen. Beschikbaarheid vergelijkt uitsluitend de bevestigde provider met de eigen selectie. Het is geen technische controle van abonnementen of pakketrechten. Zonder configuratie wordt niet aangenomen dat een dienst ontbreekt. Zonder bevestigde provider blijft de status onbekend. Filter Mijn kijkdiensten toont alleen matches; Kijkinfo volgt toont onbekende providers. Kijkdiensten zitten ook in de bestaande v2-back-up; oudere back-ups blijven geldig. Geen team-/sportervolgen of spoilerfuncties toegevoegd.

## KijkSport 0.4.0

Via **3 ontwerpen** (of `?ontwerp=keuze`) kun je drie volledige weergaven uitproberen. De gebruikelijke startpagina verandert pas na een keuze. De illustraties zijn schematisch en volgen de sport, geen getrouwe plattegronden van locaties.

Instellingen hebben één huishouden (back-up v3). V2-back-ups en lokale instellingen worden ingelezen: de sport- en competitiekeuzes van Samen blijven gelden, favorieten en kijkdiensten worden samengevoegd, en bij dubbele herinneringen gaat Samen voor.

OpenFootball stelt de [Eredivisiegegevens](https://github.com/openfootball/football.json/blob/master/2026-27/nl.1.json) beschikbaar onder zijn [publiekdomeinverklaring](https://github.com/openfootball/football.json#license). Ververs desgewenst handmatig met `node scripts/import-openfootball.mjs 2026-11-08 2026-12-06`. Dit levert wedstrijden en geplande tijden, geen uitzendrechten. De laatste drie F1-weekenden van 2026 zijn gecontroleerd aan de hand van de officiële racepagina's en de Nederlandse Viaplay-gids. De app haalt die pagina's niet automatisch op. Wikidata CC0 blijft bruikbaar voor aanvullende evenementdatums; Jolpica is vanwege de niet-commerciële gegevenslicentie niet ingebouwd.

## KijkSport 0.4.1

De evenementdetails bevatten een circuitverkenner voor zes F1-locaties. De bewegende markering volgt de geïmporteerde baanvorm; het is geen live telemetrie of rondesimulatie. Het weekeindtabblad toont uitsluitend sessies uit de kalender. De locatieverwijzing voor overige evenementen opent OpenStreetMap als er een plaatsnaam bekend is. De aftelklok gebruikt de geplande starttijd en maakt geen uitspraak over de actuele wedstrijdstatus.

Baanvormen: [Tomislav Bacinger](https://github.com/bacinger/f1-circuits), geprojecteerd naar lokale SVG-coördinaten; MIT-licentie meegeleverd in `public/licenses/f1-circuits.txt`. Circuitlengte en aantal raceronden worden alleen getoond waar gecontroleerd op de officiële racepagina van Formula 1.

## KijkSport 0.5.0

Regiekamer is nu de standaardweergave (`?ontwerp=classic` toont de oude stijl). Nieuw: sportkleur als sfeerlicht en tijdlijnrand op kaarten, een aftelklok met rustige puls, een bewegende markering op de F1-baanvorm (met de tekst dat het geen live positie is), tennisbal- en dartsbordbeweging in het uitgelichte evenement en zachte paginaovergangen. Alle beweging staat uit bij 'verminder beweging'. De gegevens zijn ongewijzigd; er zijn geen evenementen, tijden of zenders toegevoegd.

## KijkSport 0.6.0

Twee nieuwe ontwerpen naast Regiekamer: **Stadionnacht** (`?ontwerp=floodlight`; baan, veld en court in perspectief met zwaaiende lichtbundels) en **Parcours** (`?ontwerp=parcours`; sportkleur als vlak en een bewegende routebalk met de komende momenten, uit de kalender). De oude ontwerpen Sportatlas en Tribunekaart zijn vervangen. Nieuwe installaties tonen standaard alleen Formule 1, tennis, wielrennen en voetbal; de andere sporten blijven onder Sporten aan te zetten. Beweging staat uit bij 'verminder beweging'; de routebalk is dan scrollbaar. De gegevens zijn ongewijzigd.

## KijkSport 0.7.0

Parcours is opnieuw uitgewerkt: tekst op een eigen vlak zodat strepen en sportillustratie er niet doorheen lopen, schuivende snelheidsstrepen, baan of veld dat zichzelf tekent bij het openen, tekst die in beeld glijdt, kaarten die bij het scrollen binnenkomen (waar de browser dat ondersteunt) en een routebalk met stippellijn en pulserende waypoints die pauzeert bij aanwijzen. Alles staat stil bij 'verminder beweging'. Het circuit is nog steeds een illustratie zonder live positie.

## KijkSport 0.8.0

Parcours is nu het enige ontwerp. Regiekamer, Stadionnacht, de oude standaardstijl en de ontwerpkeuze (`?ontwerp=`) zijn verwijderd. Nieuwe installaties starten donker; de lichte weergave blijft beschikbaar.

- **Podium.** Het uitgelichte evenement krijgt een eigen animatievlak boven de tekst, met daaronder de toelichting en een pauzeknop. F1: een komeet over de echte baanvorm (Bacinger, MIT). Voetbal: een abstract passpatroon over een veld. Tennis: een rally over een baan, met ondergrond alleen voor Roland Garros (gravel), Wimbledon (gras), Australian Open, US Open, ATP Finals en ABN AMRO Open (hardcourt). Wielrennen: een weg in perspectief, met kasseien voor Parijs-Roubaix en de Ronde van Vlaanderen. Overige sporten: een tekenende illustratie. Elke scène zegt in het bijschrift dat het een illustratie is.
- **Aftelling** met rollende cijfers tot de geplande start; in het laatste uur verschijnt een rode vlag. Zegt niets over de actuele wedstrijdstatus.
- **Raceweekend** in het podium: de sessies uit de kalender als haltes. 'Geweest' betekent alleen: geplande start voorbij.
- **Route van vandaag.** Het dagprogramma als route met een nu-markering op basis van de klok van het apparaat. De afstand tussen haltes volgt de tijd ertussen. Verstreken starts zijn gedimd en gemarkeerd als 'geplande start voorbij', niet als afgelopen.
- **Verder op de route.** De volgende acht evenementen als startnummers in een horizontale rij.
- **Overgangen.** Paginawissels en het bladeren in de agenda gebruiken View Transitions waar de browser dat ondersteunt; de onderbalk heeft een meeschuivende markering; het detail opent als sheet.
- **Beweging en energie.** Het podium animeert alleen als het in beeld is; animaties gebruiken transform, opacity en stroke-dashoffset. Bij 'verminder beweging' staat alles stil en blijft alle informatie leesbaar.
- **Lettertype.** Big Shoulders Display (OFL 1.1, via Fontsource) zit in `src/fonts`; licentie in `public/licenses/big-shoulders-ofl.txt`. Geen externe verzoeken.
- De gegevens zijn ongewijzigd: geen evenementen, tijden of zenders toegevoegd.

Preview als één bestand bouwen: `PREVIEW=1 npx vite build` zet lettertypen inline.

## KijkSport 0.9.0

- **Vandaag en verder.** De startpagina heet nu zo. Het uitgelichte evenement begint met de informatie; de animatie staat als miniatuur rechts naast de starttijd. Tik erop voor het grote podium.
- **Circuitfeiten.** Voor de zes F1-circuits in de app: baanlengte, raceronden, raceafstand, eerste Grand Prix en ronderecord in de race (tijd, coureur, jaar). Bron: de racepagina's 2026 op formula1.com, gecontroleerd op 8 november 2026. Het ronderecord is de snelste ronde in een race, niet in de kwalificatie.
- **Start/finish, bochtnummers en sectoren.** Datamodel en weergave zijn klaar (`markers` in `src/circuits.json`: `startFinish`, `corners`, `sectors`, `reverse`, met verplichte `source` en `checked`). Ze zijn nog niet ingevuld: de bron van de baanvormen zegt niet waar de coördinaten beginnen of in welke rijrichting ze lopen. Invullen gebeurt na controle tegen de officiële baankaart. Tot die tijd is ook de rijrichting van de animatie niet gecontroleerd.
- **Nieuwe sporten.** Zwemmen, MotoGP en WEC, elk met een eigen illustratie (zwembad, bocht met kerbs, wijzerplaat met de raceduur). Bestaande installaties krijgen ze eenmalig aangezet; uitzetten kan onder Sporten.
  - MotoGP: Portimão en Valencia 2026 (bijgewerkte kalender via crash.net) en de 22 racezondagen van 2027 (motogp.com).
  - WEC: de negen racedagen van 2027 (fiawec.com), met raceduur waar de bron die geeft.
  - Zwemmen: WK 25 m Beijing, 1 tot 6 december 2026, en de zwemonderdelen van de WK Budapest, 10 tot 18 juli 2027 (worldaquatics.com).
- **Wanneer op tv.** Per gekozen sport de eerstvolgende uitzending met zender. Bij MotoGP (Ziggo Sport) en WEC (Eurosport) staat "rechtenhouder": de zender heeft de Nederlandse rechten van de serie, de uitzending per race is niet afzonderlijk gecontroleerd. Voor WEC wordt Nederland in de rechtenaankondiging niet apart genoemd; Ziggo noemt Eurosport en HBO Max voor Le Mans.
- Geen sessietijden voor de nieuwe sporten: die staan als "Begintijd volgt".

## KijkSport 0.10.0

- **Baankaarten.** Interlagos, Las Vegas, Lusail en Yas Marina hebben start/finish, rijrichting, drie sectoren en bochtnummers. Bron: baankaarten uit de F1-app (screenshots, 8 november 2026), automatisch over de baanvorm gelegd (draaiing, schaal, verschuiving; geen spiegeling nodig) en visueel gecontroleerd. De punten van deze vier banen beginnen nu bij start/finish en lopen in rijrichting, zodat de animatie de goede kant op rijdt. Las Vegas: bij bocht 1 tot 3 wijkt de open baanvorm af van de F1-kaart; die bochten staan er bij benadering. Mexico en Austin hebben nog geen markeringen.
- **Noorden boven, met kompas.** De baanvormen zijn noord-boven geprojecteerd. Gecontroleerd met Las Vegas: de Strip loopt noord-zuid en Koval Lane ligt oostelijk ervan, wat overeenkomt met onze weergave. De F1-kaarten staan níet consequent met het noorden boven: na uitlijnen zijn ze 61 tot 99 graden gedraaid (Las Vegas: noorden wijst in de F1-kaart naar links).
- **Witte baanstijl.** Witte baanranden, sectorlijn in het midden, witte bochtbolletjes die elkaar ontwijken, geblokte start/finish en een pijl voor de rijrichting.
- **Meerdere kijkdiensten.** Een evenement kan meerdere diensten hebben (`broadcast.alt`). Bij alle komende F1-evenementen staat F1 TV, door de gebruiker opgegeven; Viaplay blijft waar die in de tv-gids gecontroleerd is. De diensten die je zelf hebt geselecteerd staan vooraan; één eigen dienst is genoeg voor 'Past bij jouw kijkdiensten'.

## KijkSport 0.11.0

- **Baankaart met info ernaast.** Het detailvenster van elke F1-sessie (ook toekomstige races) en het grote podium tonen de nieuwe baankaart, met baanlengte, raceronden, raceafstand, eerste Grand Prix, aantal bochten en ronderecord rechts naast de kaart. Het oude baanvenster blijft alleen voor evenementen zonder eigen illustratie (link naar OpenStreetMap).
- **Ronderecord: wie en wanneer.** Aanwijzen met de muis, toetsenbordfocus, tikken of vasthouden toont coureur en jaar.
- **Darts, langebaan en shorttrack.** Standaard aan, ook eenmalig voor bestaande installaties. Eigen illustraties: dartbord met drie pijlen in de triple 20 en "180", een 400 meterbaan waarop de rijder elke ronde op het overgangsrecht van baan wisselt, en een shorttrackbaan met blokjes in de bochten.
- **Wist je dat.** Gecontroleerde feiten per sport met bron (`src/sportfacts.ts`), roterend in het uitgelichte evenement en volledig in het podium.
- **Kalenders en zenders.** Langebaan en shorttrack 2026/27 gecontroleerd tegen de ISU-kalenders (27 april 2026); NOS als rechtenhouder tot en met 2026/2027. PDC: Grand Slam of Darts (14 tot 22 november) en Players Championship Finals (27 tot 29 november) toegevoegd, WK-datums gecontroleerd; Viaplay als rechtenhouder tot 2032. Viaplay Nederland is in juli 2026 verkocht aan DPG Media (Videoland); abonnementen blijven voorlopig werken.
- De overige PDC-evenementen van 2027 (Premier League en verder) staan nog op 'opnieuw controleren'.
- Geen logo's van organisaties: die zijn beschermd beeldmerk.

## KijkSport 0.12.0

- Draait op GitHub Pages onder `/kijksport/`; alle paden (service worker, manifest, licenties) volgen de basismap (`BASE_PATH`).
- Offline: de service worker bewaart bij installatie de startpagina met scripts en stijlen, zodat de app zonder internet opent.
- Selectie delen via link of QR-code; de ontvanger bevestigt eerst. De link bevat alleen voorkeuren, geen persoonsgegevens.
- Oude back-ups met aparte profielen worden zonder vaste namen ingelezen.

## KijkSport 1.0.0 (proefversie, branch `speelveld`)

- Interface volledig opnieuw geschreven als ontwerp **Speelveld**: elke sport staat op zijn eigen ondergrond, van bovenaf getekend met de gangbare reglementaire belijning (veld, baan, bad, ijsbaan, dartbord, startopstelling).
- Tekst staat nooit over een tekening; het veld staat boven, de gegevens eronder.
- Circuits met baangegevens vullen het beeld, met bochtnummers, sectoren en kompas in het detailscherm. Motorsport zonder baankaart toont een startopstelling.
- Dagweergave is de standaard; avondweergave blijft beschikbaar. Beweging stopt bij 'verminder beweging', buiten beeld en via de knop.
- Gegevenslaag, kalender, kijkdiensten, delen, back-up en agenda-export zijn ongewijzigd. Lettertype: Bricolage Grotesque (OFL).

## KijkSport 1.1.0

- Ontwerp Speelveld is nu de app op GitHub Pages.
- Nieuwe sporten: rugby (Six Nations 2027 met alle vijftien wedstrijden, WK 2027) en hockey (EK 2027). Olympische Spelen gesplitst in Zomerspelen en Winterspelen. Voetbal heeft de keuzes EK, WK en Eredivisie.
- World Cup langebaan in Beijing: uitzendingen op NPO 1 uit de tv-gids toegevoegd (gecontroleerd op 13 november 2026). De ISU-kalender is opnieuw gecontroleerd.
- Rechtenhouders toegevoegd: ESPN voor de Eredivisie, Eurosport en HBO Max voor de Australian Open, Ziggo Sport voor de Six Nations.

## KijkSport 1.1.1

- Twee versies naast elkaar op GitHub Pages: Parcours (branch `parcours`) op `/kijksport/` en Speelveld (main) op `/kijksport/speelveld/`. Beide gebruiken de kalender uit main; elke versie heeft een eigen cache.
- Tekeningen aangevuld: atletiekbaan met lopers, hockeyveld met spelers.
- Wekelijkse controle: `docs/WEKELIJKSE-CONTROLE.md` beschrijft wat er elke maandag wordt nagekeken.

## KijkSport 1.2.0

- Vandaag is korter: Uitgelicht, Vandaag, Daarna en Wanneer op tv zijn inklapbaar en onthouden hun stand. Wanneer op tv staat onder Daarna en begint ingeklapt; Daarna toont vijf momenten.
- Delen: de deelknop geeft alleen de link door, er is een aparte knop Kopieer link, en het plakveld haalt de link uit elke geplakte tekst.

## KijkSport 1.3.0 (Speelveld)

- Tabbalk onderaan staat los van de vastgezette kop, zodat hij op oudere iPhones niet meer meescrolt.
- Uitgelicht is compact: klein veld naast de titel in plaats van een groot veld erboven.
- Wanneer op tv: eerstvolgende evenement bovenaan, met filters op soort sport en periode en een keuze voor de volgorde.

## KijkSport 1.4.0 (Speelveld)

- Vormgeving in de stijl van tv-graphics, met een eigen vormtaal: regiebalk in Uitgelicht, tijdentoren met het weekendprogramma bij motorsport, en per evenement een scorebalk, toernooibord, tijdenbord of aftelbalk.
- Uitzenddagen van een toernooi staan als tijdenbord in het toernooi zelf en niet meer los in dezelfde lijst.
- Weergave per toestel (pagina Sporten): per sport kiezen of circuit, baan of veld in beeld komt (standaard alleen bij motorsport), en sportfeiten aan of uit.

## KijkSport 1.4.1 (Speelveld)

- Meerdaagse evenementen tonen een rij kleine vakjes, een per dag, in plaats van de blokken met dagnummers.
- Informatieknop per evenement: plaats, periode, Nederlandse deelname (alleen met bron), toelichting en controlestatus.

## KijkSport 1.5.0 (Speelveld)

- Informatieknop naast de knop voor licht en donker: een handleiding in uitklapbare onderwerpen (werking, een evenement lezen, instellingen, kijklijst, bijwerken, gegevens, privacy).
- Delen met een tweede telefoon en de back-up (export en import) staan nu in dat scherm in plaats van op de pagina Sporten.

## KijkSport 1.6.0 (Speelveld)

- Dartskaart: een dartbord in de hoek, waarin drie pijlen met het KijkSport-logo op de flights een voor een landen. Staat stil bij Verminder beweging of met de pauzeknop.
- Weekstrook bovenaan Vandaag: zeven dagen met een stip per sport; een tik toont die dag in het blok Vandaag.
- Markering Bijgewerkt bij evenementen die in de wekelijkse controle zijn gewijzigd of toegevoegd (veld `updated`).
- Per sport instelbaar of hij bij Uitgelicht mag staan (pagina Sporten).
- Het tijdenbord van een toernooi toont de uitzenddagen vanaf vandaag in plaats van de eerste vier.
- Colofon in het informatiescherm met de maker.

## KijkSport 1.6.1 (Speelveld)

- De nieuwe pijlen met het logo staan nu ook op het grote dartbord: bij Uitgelicht, in het detailscherm en bij Wanneer op tv.

## KijkSport 1.7.0 (Speelveld, opslag ook in Parcours)

- Kijklijst en voorkeuren blijven bij een nieuwe versie staan. Oorzaak van het wissen: één ongeldig onderdeel (bijvoorbeeld een herinnering met een leeggemaakt eigen tijdstip) liet de hele selectie afkeuren, waarna de standaard direct werd opgeslagen. Nu wordt per onderdeel gecontroleerd (`repairSettings` in `src/core.ts`); alleen wat niet klopt valt weg en de app meldt wat.
- Wat niet te lezen is wordt nooit overschreven: de oorspronkelijke tekst gaat eerst naar `kijksport-onleesbaar`.
- Automatische reservekopie (`src/opslag.ts`, sleutel `kijksport-reserve`): één per dag en per versie, de laatste zes. Een lege kijklijst vervangt nooit een gevulde kopie. Ontbreekt de opslag, dan wordt de nieuwste kopie automatisch teruggezet. Terugzetten met de hand via Informatie > Back-up.
- Een leeggemaakt eigen herinneringstijdstip zet de herinnering uit in plaats van een ongeldige waarde te bewaren. Tijden met seconden (zoals sommige iPhones die geven) worden geaccepteerd.
- De app vraagt de browser om de opslag als blijvend te behandelen (`navigator.storage.persist`).
- Dartspijlen trillen niet meer na; invliegen en de kring bij de inslag blijven.
- Scherm Nieuw in KijkSport na een update (`src/nieuw.tsx`), één keer per versie en niet bij een eerste start. Opnieuw te openen via het colofon.

## Testversie (vanaf 23 november 2026)

- Nieuwe versies gaan eerst naar de branch `test`. De workflow bouwt die onder https://kijksport.github.io/kijksport/test/ met `VITE_KANAAL=test` en `scripts/kanaal-test.sh` (alleen in de branch test): eigen opslag met voorvoegsel `proef:` (bij de eerste start één kopie van de echte stand), eigen cachenaam `proef-vN`, naam "KijkSport test" en een icoon met gele TEST-band.
- De testers gebruiken /kijksport/speelveld/ uit `main` en zien de testversie niet.
- Na akkoord van de maker gaat `test` naar `main`. De kalender (`src/data.json`) komt voor alle versies uit `main`.

## Kalender 23 november 2026

- Locaties ingevuld voor de 25 F1-evenementen van 2027 (wintertest en 24 raceweekenden), met bron in `venueSource` (F1 Experiences, officiële F1-kalender 2027, gecontroleerd 23 november 2026).

## KijkSport 1.7.1 (testversie)

- Agenda-export: wedstrijden met begintijd krijgen een eindtijd (uit de kalender, of geschat per soort sessie: F1-race 2 uur, overige F1-sessies en MotoGP 1 uur, voetbal, rugby en hockey 2 uur, darts en schaatsen 3 uur). De omschrijving meldt een geschatte eindtijd. Meerdaagse evenementen staan als hele dag op 'vrij'.
- Bij circuits met sectoren legt het bijschrift de kleuren uit. Bij een locatie met bron staat die bron in het detailscherm.
- Testkanaal (`src/kanaal.ts`, `scripts/kanaal-test.sh`, `public-test/`). Manifest verwijst naar iconen binnen de eigen map.

## KijkSport 1.7.2 (testversie)

- Baanvormen voor alle circuits van 2027 (18 nieuw) uit f1-circuits van Tomislav Bacinger, met `scripts/import-circuits.mjs` in dezelfde projectie als de bestaande banen. Baangegevens (lengte, ronden, record) alleen waar gecontroleerd; voor de nieuwe banen nog niet.
- Sporten-tab: sporten ingeklapt met samenvatting, Alles aan/uit per sport, en Volledig of Sober voor alle sporten tegelijk.
- Colofon uitgebreid: makers (Marco, ChatGPT, Claude) met links naar App Store, Google Play of website, plus gegevens, privacy, dank en broncode.

## KijkSport 1.7.3 (testversie)

- Baaninfo in de baankaart zelf (circuit en land bovenin, sectoren en baangegevens onderin); bronnen klein eronder.
- Vlag van het land achter het circuit, uit, stil of wapperend (instelling bij Formule 1 in de Sporten-tab; testversie standaard wapperend, gewone versie stil). Vlaggen uit flag-icons (MIT, `public/licenses/flag-icons.txt`). Wapperen staat uit bij Verminder beweging.
- F1 zonder eigen evenement (Sporten-tab): de baan van de eerstvolgende race, met label.
- Testbeeld bij een lege dag en bij een lege selectie.

## KijkSport 1.7.4 (testversie)

- Vlag 20 procent beter zichtbaar (stil 0,20, wapperend 0,26).
- Baankaart op ongeveer een kwart van het scherm; circuitnaam en land in de kaart, sectoren, kompas en baangegevens in een band direct eronder.

## KijkSport 1.7.5 (testversie)

- Ondersteunende teksten opgeschoond: statusregel (status, controledatum, bron) op één regel, kortere teksten bij zenders, herinneringen en in de handleiding, geen bijschriften bij tekeningen, één bronnenregel onder de baankaart.
- Baankaart en vlag vullen het beeldvlak; de vlag is een eigen laag over het hele vlak.

## KijkSport 1.7.6 (testversie)

- Staande banen (hoogte/breedte > 1,3, zoals Jeddah, Montréal, Portimão) liggen in het detailbeeld een kwartslag gedraaid; noorden wijst naar rechts en het kompas draait mee.
- Status bij een evenement als gekleurde stip met tekst in plaats van een omlijnd label dat op een knop leek.

## Live 24 november 2026

- 1.7.1 tot en met 1.7.6 live voor de testers (akkoord van de maker). Publicatie alleen nog bij een push op main of handmatig gestart; een nieuwe testversie: push op `test`, dan `gh workflow run Publiceren --ref main`.

## Parcours gearchiveerd (28 november 2026)

- Besluit van de maker: Speelveld is de enige versie die nog wordt bijgehouden. De eerste versie, Parcours (0.12.2, en de nooit gepubliceerde 0.12.3), is gearchiveerd buiten GitHub; de branches `parcours` en `parcours-0.12.3` gaan van GitHub af.
- Het oude adres `/kijksport/` stuurt door naar `/kijksport/speelveld/` (map `doorsturen/`, ook voor onbekende adressen via 404.html). Een toevoeging aan het adres gaat mee. De oude service worker en caches van dat adres (`kijksport-`, `sportkijk-`) worden opgeruimd; de opslag van het toestel (selectie, kijklijst) blijft staan.

## Live 28 november 2026

- 1.8.2 live voor de testers (akkoord van de maker).

## Live 15 december 2026: KijkSport 1.9.8

- 1.9.8 live voor de testers (akkoord van de maker, 15 dec). Alleen weergave; geen wijziging in de kalender. Cachenaam `speelveld-v43`.

## KijkSport 1.9.8 (test, 15 dec): zendernaam en darts-180

- Zenderregel (`providerLine` in `src/viewing.ts`): alleen zendernamen, zonder "(rechtenhouder)". De uitleg dat een zender alleen op de uitzendrechten berust, blijft bij de details en de kaart staan (`opRechtenBasis`).
- Darts (`src/velden.tsx`): het witte inslagrondje bij de pijlen is weg. Nieuw onderdeel `Honderdtachtig`: zodra de derde pijl in het bord zit, verschijnt "180" (onder het bord in de kaart, rechts naast het grote bord bij Uitgelicht en de details, klein onder het bord in de tegel bij Wanneer op tv; daar staat het bord iets kleiner en hoger). Hoekbord iets hoger (230×264), kaart met bord minimaal 304 px.
- Cachenaam `speelveld-v43`.

## Live 15 december 2026: KijkSport 1.9.7

- 1.9.7 live voor de testers (akkoord van de maker, 15 dec). Alleen snelheid; geen wijziging in kalender of schermen. Cachenaam `speelveld-v42`.

## KijkSport 1.9.7 (test, 15 dec): sneller openen

- Service worker (`public/sw.js`, cachenaam `speelveld-v42`): bestanden in `assets/` (unieke naam per versie) komen direct uit de cache, zonder netwerkvraag. De startpagina komt nog steeds eerst van het netwerk (altijd de nieuwste versie), met navigation preload; hangt het netwerk langer dan 3 seconden, dan opent de bewaarde versie en wordt de nieuwe op de achtergrond bewaard.
- `src/core.ts`: datumopmaak (`Intl.DateTimeFormat`) en vergelijker (`Intl.Collator`) worden één keer aangemaakt in plaats van bij elke datum (`opmaak`). Uitkomsten ongewijzigd.
- QR-code-bibliotheek wordt pas geladen bij "Toon QR-code" (aparte chunk van ca. 26 kB), zodat het startscript kleiner is.
- Meting lokaal (Chrome, telefoonformaat): opnieuw openen met 150 ms netwerkvertraging van ca. 470 naar 320 ms tot eerste beeld, met 800 ms vertraging van ca. 1,8 naar 1,0 s, bij een hangend netwerk van ruim 12 naar ruim 3 s. Rekenwerk van het startscherm (component `App`) ca. 35% lager (CPU 4x vertraagd). Schermen pixel-gelijk aan 1.9.6.

## Live 15 december 2026: KijkSport 1.9.6

- 1.9.6 live voor de testers (akkoord van de maker, 15 dec). De WK-dartssessies staan nu in `src/data.json`; `src/data-proef.json` is weer leeg.

## KijkSport 1.9.6 (test, 15 dec)

- Uitgelicht: is er vandaag niets meer met een tijd, dan het eerstvolgende moment van een volgende dag met uitzending, en pas daarna een toernooi van vandaag zonder tijd. Voorkomt dat Uitgelicht hetzelfde toont als de bovenkant van Vandaag.
- WK darts: vanaf 15 dec per speeldag een middag- en een avondsessie (`darts26-wk-MMDD` wordt `…, <dag> middag`; nieuw `darts26-wk-MMDD-avond`, 19.00 UTC). Bron: dezelfde Ziggo-programmapagina als de bestaande dagen; Nederlanders per sessie gesplitst. Staat in `src/data-proef.json`. Cachenaam `speelveld-v41`.

## 15 december 2026: colofon (1.9.5, live)

- Op verzoek van de maker direct live: in het colofon ook Doc (dot-agent van OpenAI, tester) en Roma (gedeelde takenlijst). Links naar de website van OpenAI over dots en naar roma.app. Cachenaam `speelveld-v39`. Daarna App Store-link van Roma (id6762153252, aangeleverd door de maker), cachenaam `speelveld-v40`.

## Live 13 december 2026: KijkSport 1.9.5

- 1.9.5 live voor de testers (akkoord van de maker, 13 dec; functionele smoketest in desktop-Chrome: GO). De proefkalender (24 uur van Daytona) staat nu in `src/data.json`; het EK veldlopen is daaruit verwijderd; `src/data-proef.json` is weer leeg.

## KijkSport 1.9.5 (test, 11 dec; bijgewerkt 13 dec)

- 13 dec, besluit van de maker: veldlopen hoort niet in KijkSport; bij atletiek alleen stadionatletiek. Nieuw in `src/data-proef.json`: lijst `weg` met ids die `src/kalender.ts` uit `data.json` weglaat (alleen op test). Nu: `ath26-ekcross` (EK veldlopen). Bij livegang die evenementen uit `data.json` verwijderen en `weg` leegmaken.
- 13 dec: nieuwe tekeningen voor Glory (`Ring`) en MMA (`Kooi`) in `src/velden.tsx`, op verzoek van de maker direct gebouwd om te testen (KNTD-47). Lichte stijl als zwemmen en kunstschaatsen, gedeelde achtergrondtint `#e3dacd` voor de vechtsporten. Glory: lowkick van rood, knie van blauw. MMA: takedown en submissie tegen de kooi. Twee labels per sport, als tv-bijschrift. Cachenaam `speelveld-v38`.
- Volgorde van een dag (`dagVolgorde` in `src/core.ts`): eerst toernooien zonder eigen tijd met een sessie die dag, op de tijd van die sessie; dan de overige toernooien zonder tijd; dan alles met een tijd. Geldt voor Vandaag en voor een dag uit de weekstrook (KNTD-45).
- Uitgelicht: na een hoogtepunt met tijd komt nu eerst een moment dat bezig is en een uitzending heeft, daarna pas het eerstvolgende moment (KNTD-45).
- WEC krijgt de optie 24 uur van Daytona (`imsa`). Proefkalender: het toernooi (28–31 jan 2027) en de race (za 30 jan, 19.40 uur Nederlandse tijd), Ziggo Sport. Tijd van de kwalificatie nog niet opgenomen (KNTD-44).
- Besluit van de maker (11 dec): F1 in Parcours-stijl (branch `f1-parcours`, 1.10.0) wordt niet verder ontwikkeld. Speelveld blijft het enige ontwerp.

## Live 10 december 2026: KijkSport 1.9.4

- Nieuwe sport Kickboksen met de optie Glory, direct na MMA onder Overig. Standaard uit, net als MMA. Tekening: ring van bovenaf met touwen en een rode en blauwe hoek (stilstaand).
- Kijkdienst Veronica / KIJK (`kijk`): zender Veronica en KIJK tellen daarvoor.
- Wielrennen in drie opties: Voorjaarsklassiekers (`klassiekers`), Grote rondes en WK op de weg (`all`, bestaande id) en Baanwielrennen (`baan`).
- Proefkalender (`src/data-proef.json`): Glory Collision 10 (12 dec, voorrondes op Veronica, hele avond op KIJK met ticket), zes extra voorjaarsklassiekers 2027, EK baan Berlijn en WK baan Saint-Quentin-en-Yvelines.
- De test met F1 in Parcours-stijl (1.10.0) staat geparkeerd in branch `f1-parcours`.

## Live 7 december 2026: KijkSport 1.9.3

- 1.9.2 en 1.9.3 live voor de testers (akkoord van de maker, 7 dec). De proefkalender (hockey-optie Pro League met de wedstrijden in Valencia, UFC 335) staat nu in `src/data.json`; `src/data-proef.json` is weer leeg.

## KijkSport 1.9.3 (test, 7 dec)

- Hockeytekening (KNTD-41, keuze maker: variant B): ingezoomd op de cirkel (`viewBox 212 82 180 135`) met een nagespeelde strafcorner in een lus van 7 seconden (SMIL, zoals de andere velden; pauzeert buiten beeld). Zonder beweging de beginstand. Hockey staat nu standaard met tekening (`metVeld`).
- Verder gelijk aan 1.9.2.

## KijkSport 1.9.2 (test, 6 dec)

- Tijdenbord van een toernooi (KNTD-38): geen wit kader meer om de tijd van vandaag. Afgelopen uitzenddag vager (`afgelopen()` met duur), bezig of nog vandaag gewone tekst met rode tijd; bezig toont *nu bezig*.
- Details van een toernooi tonen alle uitzenddagen (KNTD-3).
- Competitie naast de sport op de kaart en in de details bij voetbal, hockey en rugby, behalve als de titel de naam al bevat (KNTD-36).
- Tekening in de details kleiner bij veldsporten: 20dvh (150–220 px), veld in 4:3 midden in de balk; circuits ongewijzigd (KNTD-37).
- Delen neemt nu ook de weergave mee (`w` in de deellink; oudere versies negeren die). Licht of donker blijft per toestel (KNTD-4).
- Kijkdienst *HBO Max Sport* (`hbosport`): wie die kiest, heeft ook gewoon HBO Max. Zendernaam `HBO Max Sport` in de kalender (KNTD-39).
- Proefkalender (`src/data-proef.json`): hockey krijgt de optie *Pro League* (`proleague`, standaard aan) met de twaalf wedstrijden van Oranje in Valencia (14–22 dec, tijden van fih.hockey: begin uitzending, wedstrijd 10 minuten later; zender NOS volgens de KNHB, 30 nov). UFC 335 met tijd en HBO Max Sport. Bij livegang naar `data.json`.

## KijkSport 1.9.1 (live sinds 3 dec, akkoord maker)

- 1.9.1: kunstschaatsen toont de tekening standaard (net als motorsport en darts); in 1.9.0 stond die standaard uit, waardoor de details geen beeld hadden.

- Kunstschaatsen (`figure`) als nieuwe sport met de opties EK, WK en Grand Prix-finale. Kalender: Grand Prix-finale Chongqing (10–12 dec 2026, onder voorbehoud), EK Lausanne (27–31 jan 2027), WK Tampere (17–21 mrt 2027), bronnen ISU, gecontroleerd 2 dec.
- Kijken: EK en WK via NOS Live (de NOS heeft de live-rechten van EK en WK kunstrijden t/m seizoen 2026/27); Grand Prix-finale via het YouTube-kanaal van de ISU in landen zonder omroep, voor Nederland nog niet bevestigd.
- Kijkdienst YouTube toegevoegd; `NOS Live` en `YouTube` als zendernamen herkend.
- Graphic kunstschaatsen: ijsvloer van bovenaf, een acht met drie sprongen (lutz, flip, axel) en een pirouette. Graphic zwemmen opnieuw: één bad, snelsten in baan 4 en 5, wereldrecordlijn.
- WK zwemmen kortebaan Beijing: NOS Live als zender (stand 2 dec).
- Nieuw: `src/data-proef.json` voor kalenderonderdelen die eerst alleen op `test` te zien zijn; `src/kalender.ts` voegt ze samen met `src/data.json` uit `main`. Bij livegang van 1.9.1 is de inhoud naar `data.json` verhuisd en het proefbestand leeg. Grand Prix-finale bij livegang (3 dec) op 10–12 december gezet: zo staat het op de ISU-evenementpagina en de kijkpagina. Let op de test in `tests/circuit.test.ts` (zwemmen: `checked` en `basis`/`note`).

## KijkSport 1.8.9

- Voetbal: nieuwe competitie *Keuken Kampioen Divisie* (optie `kkd` in `src/data.json`, wens van de maker 29 nov). Standaard uit: bij de eerste start van 1.8.9 zet de app `football:kkd` één keer bij de uitgesloten onderdelen (sleutel `kijksport-optie-kkd`); wie hem aanzet, houdt hem aan.
- Kalender: speelronde 18 t/m 20 (4–19 december 2026) volgens het programma van de KNVB, gecontroleerd 29 nov; Ziggo en wedstrijdpagina's van fcupdate en voetbalkrant als controle. Kijken: alle wedstrijden live via ESPN Compleet (KPN). De wekelijkse controle vult volgende speelrondes aan.
- Let op: de testversie neemt `src/data.json` uit `main`. De KKD-wedstrijden mogen pas naar `main` als de code van 1.8.9 daar ook staat, anders ziet live 1.8.8 de nieuwe optie aan.

## Live 29 november 2026: KijkSport 1.8.8

- Live voor de testers (akkoord van de maker, 29 nov). Bevat 1.8.3 en de Nu-fix uit 1.8.7. Meld iets (1.8.4–1.8.6) is er op verzoek van de maker uitgehaald; de code staat nog in de geschiedenis van branch `test` (commits 5d6f5a5, ebe7d03, 0f4d512).
- Nu: een begonnen wedstrijd staat onder de Nu-lijn met *Nu bezig* zolang hij volgens de planning duurt (start plus `duur()`, standaardduur per sport; voetbal 2 uur). Daarna schuift hij boven de lijn, als voorbij.

## KijkSport 1.8.7 (test)

- Bug (melding tester 29 nov, Feyenoord – Ajax): een begonnen wedstrijd stond boven de Nu-lijn, grijs als voorbij. De Nu-lijn staat nu boven het eerste evenement dat nog niet afgelopen is (`afgelopen`: start plus `duur`, uit de kalender of de standaardduur per sport; voetbal 2 uur). Een lopend evenement krijgt een rode rand en *Nu bezig*; ook in Uitgelicht en de details staat dan *Nu bezig* in plaats van *Geplande starttijd is voorbij*.

## KijkSport 1.8.6 (test)

- Bug (melding maker 29 nov, na 1.8.5): ook alleen tekst via het deelmenu kwam niet aan in WhatsApp. Oorzaak niet vastgesteld. De tekst gaat nu niet meer via het deelmenu maar via WhatsApp's eigen link: knop *Stuur via WhatsApp* (`whatsapp://send?text=`), met als terugval de link `https://wa.me/?text=` (WhatsApp toont dan een contactenlijst). Het deelmenu blijft beschikbaar als 'andere app'. Foto's: *Deel of bewaar de foto's* (deelmenu met alleen bestanden); lukt WhatsApp daar niet, dan Bewaar afbeelding en in WhatsApp toevoegen.

## KijkSport 1.8.5 (test)

- Bug (melding maker 29 nov): delen naar WhatsApp met foto's verstuurde niets. De iPhone deelt geen afbeelding en tekst tegelijk naar WhatsApp (WebKit-bug 251500). Nu in twee stappen: *1. Deel de tekst* (alleen `text`), daarna *2. Deel de foto's* (alleen `files`, zonder tekst of titel), naar hetzelfde gesprek. Zonder foto's blijft het één knop *Delen*. *Kopieer tekst* staat altijd onder de knoppen.

## KijkSport 1.8.4 (test)

- Meld iets (KNTD-32, akkoord maker 29 nov): statistieken geparkeerd; in plaats daarvan actieve feedback. Knop met tekstballon rechtsboven, *Klopt dit niet?* in de details van een evenement, en *Meld iets* in de handleiding en het colofon.
- Formulier: soort (Fout, Gegevens kloppen niet, Idee, Iets anders), wat er gebeurde, optioneel de stappen, tot 3 foto's (Foto's, camera of Bestanden; `accept="image/*"`, geen `capture`). Foto's worden op het toestel verkleind (langste zijde 1600 px, JPEG 0,85, via canvas): daarmee vallen EXIF en locatie weg. Mislukt verkleinen, dan gaat de foto niet mee, nooit het origineel.
- Meegestuurde gegevens, elk weg te vinken: versie, scherm, evenement, toestel, browser of beginscherm, schermmaat, thema, weergave, beweging. Nooit kijklijst, voorkeuren of een vast toestel-id.
- Delen via `navigator.share` (tekst plus bestanden als `canShare` dat toestaat, anders alleen tekst; zonder deelmenu kopiëren). Daarna *Kopieer tekst* en *Deel alleen foto's* als terugval, omdat WhatsApp de tekst bij foto's kan laten vallen. De app zegt nooit 'verstuurd'.
- Elke melding begint met `KijkSport-melding KS-ddmm-uumm` (Nederlandse tijd), ook in de bestandsnaam van de foto's, zodat meldingen in WhatsApp te vinden zijn. Bedoeld voor de WhatsApp-groep KijkSport meldingen; geen telefoonnummer of groepslink in de code.
- Concept blijft op het toestel tot *Wis melding*: tekst onder `kijksport-melding`, foto's in IndexedDB (`kijksport-melding`, in de testversie `proef-kijksport-melding`). De app toont alleen 'Concept bewaard' als het opslaan gelukt is.
- Kern en tests: `src/melden-kern.ts`, `tests/melden.test.ts`. Privacytekst in handleiding en colofon aangevuld.

## KijkSport 1.8.3 (test)

- Bug (melding maker 28 nov): Uitgelicht toonde afgelopen evenementen. Een evenement telt als afgelopen als start plus duur (`duur()`, de schatting van de agenda-export) voorbij is; zonder tijd na de laatste dag (`afgelopen()` in core.ts). Uitgelicht kiest alleen uit wat nog komt of bezig is.
- Bug: het sessierijtje (toren) bij Uitgelicht nam ook sessies van hetzelfde circuit in een ander jaar mee (Qatar 2026 met het sprintweekend van 2027). Nu dezelfde regel als in de details (`zelfdeWeekend()`, hooguit 3 dagen verschil). In de toren staan alleen sessies die nog komen; in de details blijft het hele weekend zichtbaar, met afgelopen sessies gestreept.

## KijkSport 1.8.2

- F1 (keuze maker 28 nov): lichtspoor vervangen door een rode stip (SMIL animateMotion, 9 s per ronde). In de eerste ronde onthullen de sectoren zich achter de stip (stroke-dashoffset per sector, zelfde tijdlijn); daarna rijdt de stip door en blijven de sectoren staan. In tegels één ronde. Zonder beweging: stip stil op de start/finish, sectoren direct zichtbaar. Omdat alles nu SMIL is, pauzeert pauseAnimations de beweging buiten beeld ook echt.
- Shorttrack: tegen de klok in; start naast elkaar op de startlijn, na 1,6 s in één rij op de ideale lijn.

## KijkSport 1.8.1 (test, opgevolgd door 1.8.2)

- Bug: Raceweekend volgens de kalender toonde ook sessies van hetzelfde circuit in een ander jaar (Qatar 2026 kreeg de sprint van 2027). Nu alleen sessies binnen 3 dagen van het gekozen evenement.
- Baangegevens (lengte, eerste GP, ronderecord) voor 17 extra banen uit de F1-app-screenshots, ook zonder ronden en racedistantie (besluit maker 28 nov). Veld `statsFrom` geeft de bron; de test eist ronden en distantie samen of een `statsFrom`. Tegel Eerste GP waar ronden ontbreken.
- Oostenrijk: geen infoscherm in de screenshots, dus nog zonder baangegevens. Bahrein: baangegevens wel, sectoren niet (kaart in de F1-app zonder kleuren).

## KijkSport 1.8.0 (test, opgevolgd door 1.8.1)

- Sectoren en start/finish voor 23 van de 24 F1-banen, uit F1-app-screenshots van de maker (28 nov), automatisch over de baanvorm gelegd (gelijkvormigheids-ICP op kleurpixels) en visueel gecontroleerd. Bahrein: kaart zonder sectorkleuren, nog open. Singapore en Jeddah: baanvorm omgekeerd zodat hij in rijrichting loopt. Bron in markers.source en in het colofon.
- Baangegevens (lengte, eerste GP, record) uit dezelfde screenshots niet toegevoegd: aantal ronden en racedistantie ontbreken daar, en de test eist die compleet.
- Vlag ook bij MotoGP en WEC (land uit titel en plaats, `motorLand` in velden.tsx), alleen in de details.
- Vlag-instellingen verplaatst naar Weergave (geldt voor alle motorsport); standaard zichtbaarheid 90 %.

## KijkSport 1.7.9 (test, opgevolgd door 1.8.0)

- Keuze maker (28 nov): Vandaag-lijst variant A, tegel in de kaart. Testknoppen A/B weg. Voorlopig alleen F1-kaarten met tegel.
- Vlag achter het circuit: schuifje 0 tot 100 % zichtbaarheid (standaard 45 %) bij Formule 1 in Sporten. Lucht over de vlag lichter gemaakt.
- Lichtspoor trekt de ronde in 9 s in plaats van 2,4 s; sessielaag verschijnt na 1 s, sectoren na de ronde.
- Geen bochtnummers meer in het detail; alleen sectoren (die zijn er nu voor 4 van de 24 banen).
- Agenda opent standaard op Maand.

## KijkSport 1.7.8 (test, opgevolgd door 1.7.9)

- Formule 1, Broadcast 02: eigen ontwerp voor de baan. Asfalt met witte rand; de lucht volgt de zonshoogte op het circuit bij de start (dag, schemer, nacht, berekend uit lat/lon in circuits.json en de starttijd).
- Laag per sessie: maatlat (1 km of 500 m, uit baanlengte) bij vrije training, Q1–Q3 bij kwalificatie, vijf startlampen bij race en sprint. Heel raceweekend: geen laag.
- Beweging één keer: lichtspoor trekt een ronde, daarna sectoren en sessielaag; start opnieuw als de tekening weer in beeld komt. Geen bewegende stip meer (leek op een live positie). Pauze en Verminder beweging tonen meteen het eindbeeld.
- Testkeuze in de testbalk: Vandaag-lijst A (tegel bij F1-kaarten) of B (strak). De gewone versie blijft B tot de keuze is gemaakt.
- Uitgelicht met sessietoren iets hoger (240 px).

## KijkSport 1.7.7

- Kijklijst toont alleen wat nog komt; afgelopen evenementen staan compact en ingeklapt onder Gezien (nieuwste eerst, openen of van de lijst halen). Naar agenda en het getal op de tab tellen alleen wat nog komt.
- Dagteller van meerdaagse evenementen zegt na afloop "afgelopen" in plaats van bijvoorbeeld "dag 6 van 3".

## Live 26 november 2026

- 1.7.7 live voor de testers (akkoord van de maker).
