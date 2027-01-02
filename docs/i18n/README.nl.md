# Token Year · Jouw 2026 met AI

<details>
<summary>🌐 Talen (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · **Nederlands** · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Open Token Year](https://year.modelcost-ai.com/?lang=nl) · [ModelCost](https://modelcost-ai.com/?lang=nl) · [ModelCost op GitHub](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.nl.md)

Tot hoe laat bleef je op om met AI te praten? Op welke dag gebruikte je de meeste tokens en naar welk model keerde je steeds terug? Token Year maakt van de sessiegeschiedenis op je computer een jaaroverzicht van 2026 dat je offline kunt lezen.

![Een trein in het maanlicht](../../public/art/cover.webp)

De website en het offline rapport kiezen een taal op basis van je browservoorkeuren. Kies rechtsboven uit 39 talen en regionale varianten of voeg `?lang=en`, `?lang=zh` of `?lang=ja` toe aan de URL. Je hoeft niet opnieuw te scannen als je van taal wisselt. Je eigen notities blijven in de taal waarin je ze hebt geschreven.

<details>
<summary>Snel aan de slag</summary>

Gebruik de computer waarop je sessies zijn opgeslagen. Installeer Git, Node.js 24 en npm. Voor de optionele analyse van de eerste verzoeken heb je Python 3.11 of hoger nodig.

Voor de installatie van de benodigde pakketten heb je internet nodig. Daarna kun je het rapport offline maken zonder in te loggen.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Open `my-year/token-year-2026.html` in Chrome of Edge. Kies een dag op de heatmap om de afzonderlijke uren te bekijken.

Dezelfde scan maakt ook een apart kostenrapport aan in `my-year/cost-year-2026.html`.

Kies bij een tweede uitvoering een nieuwe uitvoermap. Dit voorbeeld slaat de berichtanalyse over, maar leest wel de sessiegebeurtenissen om tokens te tellen.

```sh
node cli.mjs --out ./my-year/second --no-text
```

### Wat telt mee?

De totalen omvatten het geregistreerde verbruik voor invoer, uitvoer en cache, ook bij achtergrondtaken. Door verwijderde bestanden en sessies die alleen in de cloud staan, kunnen gegevens ontbreken.

De geschatte API-kosten kunnen afwijken van je factuur.

### Ranglijst

`my-year/token-year-2026.entry.json` · Alleen de jaar-, model- en activiteitstotalen die je desgewenst op de ranglijst kunt delen

### Prompt voor een AI-assistent

```text
Volg de handleiding op https://github.com/Han-1413141/token-year om mijn Token Year-rapport over 2026 lokaal te maken.
Controleer de benodigde pakketten, scan ondersteunde lokale sessies offline en open het bestand token-year-2026.html.
Geef een overzicht van het totale aantal tokens, mijn drukste dag, mijn meest gebruikte model en eventuele hiaten in de gegevens.
Maak token-year-2026.html en cost-year-2026.html in één scan. Geef me aanklikbare lokale links naar beide rapporten.
Ik beslis zelf of ik aan de ranglijst deelneem.
```

</details>

## Je rapport maken

**Uitnodiging kopiëren** · [Openen op de computer](https://year.modelcost-ai.com/?lang=nl#generate)

Je kunt eerst een voorbeeld bekijken. Stuur deze link naar jezelf en open hem op de computer waarop je geschiedenis is opgeslagen.

Download of kloon [Token Year](https://github.com/Han-1413141/token-year) op de computer waarop je sessiegeschiedenis staat. Open de projectmap in een terminal. Gebruik Node.js 24 en npm. Voor de optionele analyse van eerste verzoeken heb je Python 3.11+ met de standaardbibliotheek nodig. Voor het installeren van afhankelijkheden is internettoegang nodig. Het rapport wordt offline aangemaakt door de lokale logboeken op hun oorspronkelijke locatie te lezen. Je hoeft je niet aan te melden.

```sh
npm ci
npm start
```

Open `my-year/token-year-2026.html` in Chrome of Edge. Ga met de pijltjestoetsen of de haltes onderaan van hoofdstuk naar hoofdstuk. Klik op een tokenaantal voor het exacte getal. Geef de heatmap de focus en navigeer met de pijltjestoetsen tussen datums. Klik op een actieve dag of druk op Enter voor details. Beweeg daarna de aanwijzer over de grafiek of gebruik de pijltjes naar links en rechts om afzonderlijke uren te bekijken.

| Bestand in `my-year/` | Inhoud |
| --- | --- |
| `token-year-2026.html` | Gebruiksrapport · Zelfstandig werkend interactief rapport · Optioneel (`--outcomes`) · Totale uitgaven · Kosten per goedgekeurde taak |
| `cost-year-2026.html` | Geschatte jaarkosten · AgentRates · Optioneel (`--outcomes`) · Totale uitgaven · Kosten per goedgekeurde taak |
| `token-year-2026.json` | Volledige statistieken en privénotities |
| `token-year-2026.entry.json` | Alleen de jaar-, model- en activiteitstotalen die je desgewenst op de ranglijst kunt delen |
| `modelcost-summary.json` | 789 velden in 31 rubrieken · Taaksamenvattingen zonder herleidbare gegevens · Python 3.11+ |
| `modelcost-summary.local.jsonl` | Alle taaksamenvattingen en deeltaken · Alleen lokaal gebruiken, niet uploaden |

**Gebruiksgeschiedenis van modellen** · Token-jaaroverzicht + Jaarlijks kostenoverzicht

Modellen　/　Eerste gebruik　/　Laatste gebruik　/　Dagen met gegevens　/　Token-verbruik　/　Geschatte kosten

Dagen met geregistreerd gebruik zijn gemarkeerd. Alle tijden volgen de lokale tijdzone die gold toen het rapport werd gegenereerd.

Kies voor elke uitvoering een nieuwe uitvoermap. De CLI voorkomt dat bestaande rapporten worden overschreven.

```sh
node cli.mjs --out ./my-year/second --no-text
node cli.mjs --home /path/to/profile --out ./my-year/another
```

De scanner gebruikt standaard je persoonlijke map en houdt voor Codex rekening met `CODEX_HOME`. Kies een bestaand profiel met `--home`. Gebruik `--no-text` om berichtanalyse over te slaan, inclusief het tellen van tekens, woordgroepen, categorieën van eerste verzoeken en bijbehorende dagboekstatistieken. Om tokens te tellen moet de scanner nog steeds sessiegebeurtenissen uitlezen.

### Statistieken over AI-taken delen

[600 basisvelden + 189 extra velden.](../../docs/research-fields.csv)

Bij het maken van je jaaroverzicht worden standaard 789 statistiekvelden lokaal voorbereid. Je hoeft geen extra opdracht uit te voeren. Elke hoofdsessie in de lokale logboeken van Codex en Claude Code die aan de voorwaarden voldoet, telt één keer mee. Voor `modelcost-summary.json` heb je Python 3.11 of hoger en minstens 10 geschikte sessies nodig. Met `--no-text` of `--extra-only` sla je deze stap over.

Klik in een van beide rapporten op ‘[Voorbeeld van 789 velden](https://year.modelcost-ai.com/research/?lang=nl)’. Blijft het voorbeeld leeg, kies dan `modelcost-summary.json` in de map van het rapport. Klap ‘Laat een agent de upload controleren’ open om de controle-instructies te kopiëren. Controleer de JSON.

- **Wat wordt verzonden** · Het type invoer, de taakcategorie, de vooraf geschatte complexiteit en de modelfamilie, plus gegroepeerde aantallen voor toolaanroepen, nieuwe pogingen, verbruik, kosten, acceptatie en andere kenmerken. De statistieken bevatten ook aantallen per interval voor herkende openbare versiecodes van modellen. De statistieken bevatten aantallen per interval voor taaksubtypen, codestructuren en herkende namen van openbare API’s. Namen van functies en variabelen die in het project zelf zijn gedefinieerd, worden niet verstuurd. **De taaksamenvattingen zonder herleidbare gegevens die je in het voorbeeld laat staan, worden ook verstuurd.**
- **Wat lokaal blijft** · Chats, code, bestandspaden, API-sleutels, accounts, sessie-ID’s, exacte tijdstippen, afzonderlijke factuurposten, individuele taken en het volledige jaaroverzicht. Plak geen gesprekken, code, geheime sleutels, bestandspaden, links of accountgegevens. De automatische controle kan gevoelige informatie missen.

Elke groep bevat minstens 10 records. Waarden worden ingedeeld in intervallen. De groepsgrootte en het aantal per interval worden naar beneden afgerond op een veelvoud van 5. Aantallen onder 5 blijven verborgen. `[]` betekent dat gegevens ontbreken of de drempel niet is gehaald.

In v2 blijven de 789 kolommen gelijk. Het optionele veld `group.links` bevat tellingen voor 16 vaste paren van gegevens over kosten, verloop en resultaat. Je apparaat telt een combinatie alleen als beide waarden voor dezelfde taak zijn vastgelegd. Per groep blijven alleen combinaties met minstens 5 gevallen over. De tellingen worden naar beneden afgerond op een veelvoud van 5. Ze bevatten geen afzonderlijke kostenposten of taak-ID’s en zijn niet gekoppeld aan specifieke samenvattingen. Oudere bestanden blijven bruikbaar.

**Taaksamenvattingen zonder herleidbare gegevens** · token-year maakt op je apparaat concepten met vaste Chinese formuleringen, zonder de oorspronkelijke tekst te citeren. Elke opgenomen taak of hoofdsessie krijgt een eigen samenvatting, ook als de teksten gelijk zijn. Ze zijn alleen gekoppeld aan statistische groepen en hebben geen koppeling met gebruikersaccounts, afzonderlijke taak-ID’s of gegevens per taak. Je kunt ze in je eigen taal herschrijven.

De concepten beschrijven het concrete doel, latere verzoeken en belangrijke wendingen. Ze onderscheiden het resultaat van de laatste handeling van de oplevering en de onafhankelijke beoordeling. Ze nemen geen opdrachten, paden, identificatiecodes of fragmenten uit rapporten of logboeken over.

Herkenbare deeltaken krijgen aparte samenvattingen die je kunt verwijderen (`units`, 1–64 onderdelen van elk 4–300 tekens). Aanroepen van hulpmiddelen maken geen nieuwe taken aan. Kosten en eindbeoordeling tellen één keer per hoofdtaak.

Beschrijf het doel, de beperkingen, de werkwijze en de resultaten van de controles. Beschrijf de volgorde waarin je hulpmiddelen gebruikte, wat er misging, hoe dat werd opgelost, of het resultaat werd geaccepteerd en wat er daarna gebeurde. Lees elke samenvatting na en verwijder namen van personen, klanten en interne projecten en alle andere herleidbare details.

**Resultaat toevoegen** · Acceptatietest / Gebruik van het resultaat · Je keuzes worden in het Chinees aan deze samenvatting toegevoegd als je eigen verklaring. De kostenstatistieken en onafhankelijke acceptatietests blijven ongewijzigd.

Gebruik per samenvatting één regel platte tekst van 12 tot 900 tekens. Het aantal bewaarde samenvattingen is zichtbaar en kan per groep tot 4 hoger zijn dan het afgeronde aantal taken. De gegroepeerde statistieken mogen maximaal 256 KiB groot zijn. De server controleert elke nieuwe inzending en slaat deze met gzip gecomprimeerd op. [v2 `briefs` · JSON (UTF-8) ≤ 8 MiB](../research.md#data-sources-and-limits)

`modelcost-summary.local.jsonl` bevat alle samenvattingen voor lokaal gebruik. Upload dit bestand niet. Bij minder dan 10 records is er geen inzending. Boven 8 MiB bevat het inzendbestand alleen statistieken.

In het voorbeeld kun je samenvattingen bewerken, verwijderen of toevoegen. Controleer ze één voor één en bevestig eenmaal om de gegroepeerde statistieken samen met de bewaarde tekst naar ModelCost te sturen voor niet-openbaar onderzoek.

☐ Ik heb alle te versturen samenvattingen gecontroleerd en bevestig dat ze geen gevoelige informatie bevatten. → **Bevestigen en verzenden**

**Alle samenvattingen verwijderen** · Je kunt ook alleen de gegroepeerde statistieken versturen. Als je alle samenvattingen verwijdert, wordt er geen tekst verstuurd.

Je verstrekt de gegevens vrijwillig. Ze blijven privé en je plaats op de jaarranglijst blijft gelijk. Deze browser bewaart een digitale vingerafdruk van de verzonden JSON-gegevens en een willekeurige sleutel op je apparaat. Bij een nieuwe poging met dezelfde inhoud gebruikt de browser dezelfde sleutel. Bewaar de sitegegevens in deze browser om het ontvangstbewijs van je laatst bevestigde inzending te bekijken.

### Kopieer deze prompt naar een AI-assistent

> Privacy voorop: maak de rapporten lokaal. Je mag openbare code en afhankelijkheden downloaden. Controleer eerst wat het programma verstuurt. Upload geen gesprekken, logboeken, sleutels, verbruik, kosten of rapporten en plak ze niet in de chat. Sla optionele uploads over en ga lokaal verder. Is verzending verplicht of de inhoud onduidelijk, voer die stap niet uit en leg uit waarom. Is er al iets verstuurd, stop dan meteen en meld alleen de gegevenstypen en bekende ontvangers.
>
> Maak met https://github.com/Han-1413141/token-year mijn jaaroverzichten van tokenverbruik en kosten voor 2026. Installeer volgens de README Node.js 24 en eventueel Python 3.11+. Voer node cli.mjs uit, voeg de sessies en archieven van alle beschikbare AI-tools samen en verwijder dubbele gegevens. Sla beide HTML-overzichten, de statistieken in JSON-formaat en token-year-2026.entry.json op. Laat me zien hoeveel tokens ik in totaal heb verbruikt, hoe mijn modelgebruik is veranderd en welke abonnementen zijn geregistreerd. Waar werkte ik op mijn drukste dag aan en welk model gebruikte ik toen het meest? Wanneer piekte mijn gebruik gisteren? Op welke datum en hoe laat stuurde ik zelf het bericht dat het laatst op de dag viel, en waar was ik toen mee bezig? Vermeld overdrachten door assistenten en geplande taken apart. Gebruik --memories en een nieuwe map om op basis van de context korte notities over de taken toe te voegen. Analyseer ook mijn veelgebruikte uitdrukkingen, wat opvalt aan mijn openingsvragen, de redeneerintensiteit en mijn VBTI-profiel. Schat de kosten in Chinese yuan op basis van de openbare tarieven van AgentRates. Open beide jaaroverzichten en geef me lokale links naar token-year-2026.html en cost-year-2026.html. Ik beslis zelf of ik op de ranglijst kom.

## Wat de scanner kan zien

[Tokscale](https://github.com/junhoyeo/tokscale) 4.30.0 werkt offline voor onder meer Claude Code, OpenCode, DeepSeek Harness, Cursor, Gemini CLI, Copilot, Antigravity, Qwen, Kimi, Trae en WorkBuddy. De scanner vergelijkt per dag de dag- en uurtotalen en telt het gebruik één keer. Synthetic is een kanaal dat uit andere clients wordt afgeleid en geen apart totaal toevoegt. Codex en SClaw hebben elk een eigen lokale parser.

- Voor Codex scant de tool `sessions`, `archived_sessions`, gecomprimeerde archieven en gemigreerde datummappen. De scanner geeft voorrang aan antwoordrecords, verwijdert dubbeltellingen op basis van de antwoord-ID en slaat oudere momentopnamen over in gesprekken met antwoordrecords. Voor sessies die alleen het oude formaat gebruiken, valt de scanner terug op `token_count`. Gemengde formaten, ontbrekende ID’s of beschadigde logboeken kunnen leiden tot hiaten of dubbeltellingen.
- De totalen omvatten geregistreerde invoer, uitvoer en cacheactiviteit, ook van achtergrondwerk en subagenten. Redeneer- en cachetokens die al in een totaal zitten, tellen maar één keer mee. Dit zijn gebruiksgegevens. Raadpleeg de facturen van de aanbieder voor de werkelijke kosten.
- Geschiedenis die alleen in de cloud staat, Cursor-gegevens buiten de cache, ontbrekende gebruiksvelden en verwijderde bestanden kunnen hiaten veroorzaken. Een grote eerste scan kan even duren. Wacht tot de scan klaar is voordat je het rapport opent.

### Gegevens uit een andere tool importeren

Geef een tijdstempel met tijdzone, de client, het model en het vooraf berekende tokentotaal op. Berichttekst is niet nodig. Voeg alleen gebeurtenissen toe die in de scan ontbreken. De importfunctie kan dubbele gegevens uit verschillende bronnen niet betrouwbaar herkennen.

Voeg `tokens` toe voor een kostenraming. De onderdelen mogen niet overlappen en moeten samen `total` vormen. Ontbrekende velden tellen als 0. Alleen een totaal telt mee voor het gebruik, zonder kostenraming.

```json
[{
  "timestamp": "2026-12-30T21:20:00+08:00",
  "client": "My CLI",
  "model": "gpt-6.3-astra",
  "subscriptionPlan": "Pro",
  "total": 182900,
  "tokens": {
    "input": 10000,
    "cacheRead": 170000,
    "cacheWrite": 0,
    "output": 2500,
    "reasoning": 400
  }
}]
```

Gebruik de eerste opdracht om bronnen te combineren of de tweede om alleen de geïmporteerde gegevens te gebruiken.

```sh
node cli.mjs --extra usage.json --out my-year/combined
node cli.mjs --extra usage.json --extra-only --out my-year/import
```

## Privénotities

Met `npm start` maak je ook notities op basis van herkenbare gebruikersberichten in Codex, Claude Code, WorkBuddy, DSH, OpenCode, MiMo Code en SClaw. Clients die alleen gebruiksgegevens leveren, tellen mee voor de kalender en de pieken. De trefwoordregels zijn vooral gericht op Chinees en Engels. Automatische notities gebruiken vooraf vastgestelde onderwerpen, labels voor details en tijdstippen, waar mogelijk met een uitklapbare tijdlijn. Soms wordt een taak verkeerd ingedeeld.

- Bij een kort vervolgbericht zoals ‘ga door’ kan de scanner tot 12 uur terugkijken binnen dezelfde client en hetzelfde gesprek. Over de middernachtgrens kijkt de scanner op zijn vroegst terug tot 18:00 op de vorige avond. Als het onderwerp onduidelijk is, kan het rapport alleen het tijdstip tonen.
- Op de drukste dag telt elk indeelbaar bericht mee voor één onderwerp. De twee meest voorkomende onderwerpen beschrijven waarover je sprak. Uit het aantal berichten kun je niet afleiden hoeveel tokens elke taak vergde.
- Overdrachten tussen assistenten en gepland werk staan apart vermeld als de tijdstippen bekend zijn.

### Geverifieerde details toevoegen

Vergelijk `activity.latestMessage`, `activity.background`, `peak` en `dates[peak]` uit het volledige JSON-bestand met de lokale gegevens. Bewaar een of meer bijpassende notities in een privébestand zoals `.local/story.memories.json`. Het voorbeeld hieronder is fictief.

```json
{
  "latest": {
    "date": "2026-03-08", "minute": 85, "client": "codex",
    "title": "De laatste paar pixels",
    "summary": "De trein reed het perron voorbij. Na het verplaatsen van de stopmarkering stopte hij onder de lamp.",
    "steps": [["01:12", "De trein langzamer laten rijden om de afwijking op te sporen."], ["01:25", "De nieuwe markering getest."]]
  },
  "background": {
    "date": "2026-04-06", "minute": 167, "client": "dsh", "kind": "relay",
    "title": "De laatste reeks foto’s",
    "summary": "Twee assistenten droegen de albumindex over. Een paar datums moesten nog worden gecontroleerd.",
    "steps": [["02:47", "De tweede assistent ontving de index."]]
  },
  "peak": {
    "date": "2026-08-15", "total": 2000000,
    "title": "Een zaterdag met foto’s",
    "summary": "Dubbele foto’s verwijderd en de cameraklok gecontroleerd aan de hand van treinkaartjes.",
    "steps": [["10:00", "Dubbele foto’s samengevoegd."], ["15:10", "Een omslag gekozen."]],
    "groups": [["Foto’s sorteren", 1200000], ["Albumpagina’s", 500000]]
  }
}
```

```sh
node cli.mjs --memories .local/story.memories.json --out my-year/with-notes
```

Gebruik de oorspronkelijke opties `--home` en `--extra` opnieuw als je die had opgegeven. De CLI stopt als de datum, minuut, client, het type achtergrondwerk of het piektotaal afwijkt van de nieuwe scan. Je kunt `--memories` niet combineren met `--no-text`.

- `minute` geeft het aantal minuten sinds lokale middernacht aan. Gebruik `latest` alleen voor directe gebruikersinvoer en `background` voor een gebeurtenis van het type `relay` of `schedule`. Controleer oudere notities met `relayed` opnieuw, verwijder dat veld en deel de notities opnieuw in. Geen van beide tijdlijnen mag voorbij het tijdstip van de bijbehorende gebeurtenis lopen. Gebruik bij gebeurtenissen vóór 05:00 het letterlijke voorvoegsel uit `前晚 22:40` voor tijdstippen vanaf 18:00 op de vorige avond.
- Titels mogen 24 tekens bevatten en samenvattingen 110. Het optionele veld `steps` bevat 1–4 items in strikt oplopende tijdsvolgorde, elk van maximaal 124 tekens. Een piek met stappen mag maximaal drie niet-overlappende `groups` bevatten met unieke namen van maximaal 20 tekens. Verwijder eerst dubbele antwoorden en koppel daarna deeltaken van dezelfde dag aan hun bovenliggende gesprekken. Laat onzeker gebruik zonder toewijzing. De validatie controleert het formaat en het totaal. Controleer de feiten aan de hand van de oorspronkelijke gegevens.
- Notities blijven in de volledige HTML- en JSON-bestanden. Kaarten, ranglijstvermeldingen en VBTI-dagboeken voor één dag bevatten geen notities.

## De cijfers lezen

1 biljoen is gelijk aan 1.000 B. B, M en K staan voor miljard, miljoen en duizend. De rangschikking gebruikt de exacte gehele getallen.

- **Datums** volgen de tijdzone van je computer. Het rapport gaat over 2026. Gisteren is de dag vóór de aanmaakdatum van het rapport. Activiteit van 22:00 tot en met 04:59 telt als één nacht en hoort bij de datum waarop die nacht begon. Tokentotalen volgen de kalenderdatums, ook rond de jaarwisseling.
- **Modellen** staan op volgorde van het aantal tokens. De naam bepaalt bij welke aanbiedersfamilie een model hoort. De eerste en laatste versie volgen uit de geregistreerde datums. Op basis van alleen daggegevens wordt geen volgorde binnen een dag bepaald. Abonnementen worden per hulpmiddel geteld op basis van de labels in de logboeken. Dagen met meerdere labels kunnen bij verschillende abonnementen meetellen. Open de abonnementsdetails voor de datums en versies. Het sterrenbeeld verschilt per model. Sommige modellen delen dezelfde illustratie. De galerij rechtsboven toont 14 families, waaronder het klassieke DeepSeek-portret met een blauwwitte jurk en rechts een walvisstaart. Ook niet-herkende modellen tellen mee.
- **Tekstanalyse** gebruikt herkenbare gebruikersberichten uit de zeven hierboven genoemde clients. Filters proberen berichten van tools en agenten en ingevoegde instructies uit te sluiten. Geplakte tekst en ongemarkeerde automatisering kunnen erdoorheen glippen. Het privérapport bewaart het meest voorkomende Han-teken en de meest voorkomende herhaalde woordgroep die uitsluitend uit Han-tekens bestaat, met de bijbehorende aantallen. Woordgroepen zijn 2–18 tekens lang, komen uit berichten van maximaal 1.000 tekens en tellen één keer per bericht mee. Gebruik `--no-text` om deze analyse over te slaan.
- **Taken** worden afgeleid uit het eerste herkenbare bericht in elk hoofdgesprek in Codex. De categorieën geven aan wat je wilde bereiken. Voor redeneerinspanning en samenwerkingsmodi zijn expliciete aanduidingen bij de beurt in het hoofdgesprek nodig. Aanroepen van tools en als zodanig gemarkeerde subagenten worden apart geteld.
- **Nachtelijke berichten** worden gerangschikt van 05:00 tot en met 04:59 de volgende ochtend. Bij gelijke tijdstippen krijgt de recentste datum voorrang. Alleen rechtstreeks in 2026 verstuurde berichten met een tijdstempel komen in aanmerking. Het rapport toont de werkelijke datum en telt het aantal afzonderlijke kalenderdagen met berichten tussen 00:00 en 04:59. Een Codex-model verschijnt alleen als de gegevens binnen de beurt overeenstemmen. Zonder passend bericht of met `--no-text` wordt deze pagina overgeslagen. Tijdstempels van gebruiksgegevens worden nooit als vervanging voor berichten gebruikt.
- **Achtergrondwerk** toont de laatste herkenbare overdracht of geplande start. De scanner controleert aanduidingen voor het gesprek, de herkomst en de automatisering. Niet-interactieve uitvoeringen van Codex exec, uitvoeringen zonder gebruikersinterface en subagenten tellen niet mee als directe invoer. Sommige tools markeren binnenkomende instructies als gebruikersberichten. De scanner koppelt uitgaande Codex-instructies in het geheugen aan ontvangen berichten op basis van de client, beschikbare sessie-ID’s, de volgorde en een tijdvenster van tien minuten. Bij korte berichten moeten de argumenten overeenkomen, bij langere de volledige genormaliseerde tekst. Elke overeenkomst wordt maar één keer gebruikt. RPC-ID’s alleen volstaan niet. Korte overdrachten, ontbrekende logboeken en andere scripts kunnen ervoor zorgen dat de scanner een overdracht mist. Een startsignaal geeft aan dat het werk is begonnen. Het garandeert niet dat het is voltooid.
- **Piekdagen** tonen het gebruik van hetzelfde model in verschillende tools bij elkaar opgeteld. Alleen actieve dagen tellen mee voor de gemiddelden. Bij gelijke aantallen krijgt de eerdere dag of het eerdere uur voorrang. Bekijk de vijf drukste dagen of kies een actieve datum op de heatmap om de positie, modellen en tools te zien. Uurgrafieken verschijnen alleen als de som van de uurtotalen gelijk is aan het dagtotaal. Het meest gebruikte model per uur wordt alleen getoond als voor dat hele uur bekend is welk gebruik bij welk model hoort. Exacte dagtotalen en tijdstippen blijven in het privérapport en het volledige JSON-bestand. De optionele heatmaps op kaarten tonen de relatieve activiteit.

## Geschatte API-waarde in CNY

Beide rapporten schatten de kosten tegen het standaardbasistarief van de API met de offline catalogus van [AgentRates](https://rates.modelcost-ai.com/) (`agentrates@0.3.0`, `2026-12-28.20`) en de vastgelegde gebruiksgegevens per onderdeel. Voor schrijfbewerkingen in de cache geldt het kortetermijntarief. Het kostenrapport toont bedragen per maand, dag, model, hulpmiddel en kostensoort. Al het geregistreerde gebruik telt mee voor het jaartotaal. De totale kosten omvatten alleen het gebruik waarvoor voldoende gegevens zijn om de prijs te berekenen. Totalen tonen niet de omstandigheden van elk verzoek. Tarieven voor lange contexten, tijdvakken en versnelde verwerking blijven daarom buiten beschouwing. Bedragen van tools en abonnementskosten worden niet opgeteld. Raadpleeg je factuur voor de werkelijke kosten.

[middenkoers van USD/CNY](https://www1.xinhuanet.com/fortune/20261231/84274289c8bb42bdbfc99fe53ad90667/c.html) · 2026-12-31 · 1 USD = 6.6988 CNY

Het hoofdbedrag omvat alleen gebruik waarvoor een prijs bekend is. De calculator voor het hele jaar neemt het gemiddelde tarief van dat gebruik als uitgangspunt. Je kunt dit tarief aanpassen. Bij gebruik zonder bekende prijs kan de verdeling over modellen of het aandeel cachegebruik anders zijn.

## Prijs-kwaliteit en gebruik

### Ranglijst van catalogusprijzen bij gelijk gebruik · Alleen op dit apparaat

We vergelijken catalogusprijzen in CNY per miljoen tokens op basis van de verhouding tussen invoer, lezen uit de cache, schrijven naar de cache en uitvoer waarvoor een prijs bekend is. Voor schrijven geldt het standaardtarief van elke aanbieder voor korte opslag. De prijs zegt niets over de kwaliteit van de antwoorden.

**Mijn gebruiksgewoonten** · Actieve dagen · Aantal gebruikte modellen · Gebruiksaandeel van het meest gebruikte model · Gebruiksaandeel van de drukste dag

**Probeer dit de volgende keer** · Zet lange stukken tekst die je vaker gebruikt vooraan in je vraag en wisselende eisen achteraan. Vergelijk daarna het percentage cachetreffers. Geef twee modellen dezelfde reeks soortgelijke taken. Gebruik dezelfde goedkeuringscriteria en noteer het aantal nieuwe pogingen en de totale kosten.

### [Taakcategorie en complexiteit](https://year.modelcost-ai.com/?lang=nl#tasks)

Elk hoofdgesprek in Codex wordt ingedeeld op basis van de eerste vraag die je dat jaar in dat gesprek hebt gesteld. De complexiteit wordt vooraf geschat op basis van de taakcategorie, de diepgang van de analyse, de stappen, de controles, de lengte van de tekst en de code. De regels werken het best voor Chinese en Engelse vragen.

**Taakcategorie** · Programmeren · Schrijven · Onderzoek · Gegevens · Wiskunde · Vertalen · Plannen · Creatief werk · Ondersteuning · Handelingen uitvoeren · Informatie opzoeken · Overig

**Complexiteit van de eerste vraag** · Laag · Gemiddeld · Hoog · Niet ingedeeld

De cijfers voor verbruik en catalogusprijzen per gesprek bevatten alleen gegevens die aan een hoofdgesprek te koppelen zijn. Het onderwerp kan later veranderen. Een gesprek met meerdere modellen kan in meerdere rijen voorkomen. Vervolgvragen en verzoeken om iets opnieuw te doen geven een indicatie van je behoeften.

**[Taakuitvoering](https://year.modelcost-ai.com/?lang=nl#execution)** · Mediane duur per beurt · Toolaanroepen · Expliciete foutmeldingen van tools · Beurten van subagenten · Overstappen naar dit model

Gebaseerd op uitvoeringsgegevens die Codex heeft vastgelegd. De duur kan wachttijd omvatten. Het einde van een beurt betekent niet dat het resultaat is goedgekeurd. Lege velden duiden op te weinig gegevens. Alleen je eigen vervolgberichten in de hoofdgesprekken van Codex tellen mee. Een bericht kan meerdere doelen hebben. Een verzoek om controle of een bevestiging bewijst niet dat het resultaat is goedgekeurd.

### [Vergelijking van soortgelijke taken](https://year.modelcost-ai.com/?lang=nl#business)

Model · Harness · Abonnement

Per vergelijking verandert één voorwaarde. De opties staan op volgorde van oplopende kosten per goedgekeurde taak. Mislukte, afgebroken en herhaalde pogingen tellen mee. Alleen goedkeuring bij de eerste poging telt als directe goedkeuring. De vergelijking gebruikt alleen vastgelegde resultaten uit dezelfde groep. Overstappen biedt geen garantie op hetzelfde resultaat.

- [Goedkeuringsgegevens van ModelCost importeren](../delivery-boards.md) · `--delivery-boards`
- [Verbruik en kosten per week en maand bekijken](../period-report.md) · `scripts/period-report.mjs`
- [ModelCost Stats · 600 (207 + 393)](../feature-report.md) · `scripts/feature-report.py`
- [OpenCost Stats 0.5.0 · pool-v1](../pool-report.md) · `scripts/pool-report.py`

Maak weekrapporten, maandrapporten en verbruiksprognoses op basis van het lokale rapport over verbruik en kosten. Er worden geen bestanden geüpload.

### [Ranglijst op basis van praktijktests van de community](https://year.modelcost-ai.com/?lang=nl#community)

We vergelijken alleen taken uit dezelfde maand, van hetzelfde type en met dezelfde goedkeuringscriteria. Elke optie moet minstens 20 taken uit minstens 5 bronnen omvatten. Geen enkele bron mag meer dan 35% bijdragen. Alleen geverifieerde overzichten van de community tellen mee. Hier zie je alleen openbare overzichten. Kies ‘Vergelijken met anderen’ om te zien hoe je het doet ten opzichte van anderen.

**Vergelijken met anderen** · Zodra er minstens 20 eerste vragen zijn beoordeeld, kun je ervoor kiezen gegevens te delen. Er worden dan alleen 3 samenvattende cijfers verstuurd — het aantal categorieën, het aandeel zeer complexe vragen en de steekproefgrootte. Namen van categorieën, specifieke taken en chatberichten worden niet verstuurd. Alleen eerste vragen waarvan zowel de categorie als de complexiteit bekend is, tellen mee voor de vergelijking.

### Kosten per goedgekeurde taak · Optioneel

[Goedkeuringsgegevens van ModelCost importeren](../modelcost-outcomes.md) · `--outcomes`

Vergelijk alleen binnen dezelfde groep. De totale kosten, inclusief mislukte en herhaalde pogingen, worden gedeeld door het aantal goedgekeurde taken. Wees voorzichtig met conclusies bij minder dan 10 taken.

```sh
node cli.mjs --out my-year/with-outcomes --outcomes ../ModelCost/.local/outcomes.json
```

### Zo beschrijf je taken

De lokale samenvatting bevat maximaal 168 velden, inclusief de 12 basisvelden. Het profiel van de eerste verzoeken toont maximaal 10 aspecten, afhankelijk van de beschikbare gegevens. We gebruiken je eerste eigen vraag uit elke hoofdsessie van Codex. Categorieën kunnen overlappen. Voor elk percentage tellen alleen gegevens mee die voldoende informatie bieden.

Materiaal of voorbeelden geven · Stappen of volgorde aangeven · Goedkeuringscriteria vastleggen · Omvang van wijzigingen beperken · Vooraf bevestiging vragen of handelingen beperken · Opleverformaat opgeven · Om broncontrole vragen · Opties vergelijken of afwegen · Meerdere correctierondes vragen · Zelfstandige beslissingen toestaan

[Lokaal samengevatte kenmerken](../../src/request-stats.py) · Lokale statistieken exporteren · `modelcost-local-2026.json`

### [Jaarvergelijking 2026](../../worker/peers.md) · Anonieme vergelijking

Deelname aan de jaarvergelijking van ModelCost is vrijwillig en staat los van de openbare jaarranglijst. Alleen de hieronder geselecteerde samenvattende cijfers worden geüpload. Chats, bestanden, accountgegevens, exacte kosten en datums worden niet verzonden.

- Verplicht · Actieve dagen · Aantal gebruikte modellen · Gebruiksaandeel van het meest gebruikte model · Gebruiksaandeel van de drukste dag
- Optioneel · Percentage cachetreffers bij invoer · Je gemiddelde prijs + Aandeel uitvoer + Aandeel gebruik met bekende prijs (≥ 90%) · Goedkeuringscriteria vastleggen (%) + Onderzochte eerste vragen (≥ 10)

**Vergelijken met anderen → Vergelijkingsgegevens bekijken → Upload bevestigen en vergelijken**

Per maatstaf zijn minstens 10 andere inzendingen nodig. Voor de gemiddelde prijs tellen alleen inzendingen mee waarbij voor minstens 90% van het gebruik een prijs bekend is en het aandeel uitvoer in dezelfde klasse valt. Elk percentage geeft aan welk deel van de andere inzendingen voor die maatstaf lager uitkomt dan jij, afgerond op 10 procentpunten. De vrijwillige steekproef is niet representatief voor alle gebruikers. Hoger of lager betekent niet beter of slechter.

Na deelname zie je je positie in de groep. In deze browser kun je je inzending bijwerken of intrekken. Als je de sitegegevens wist, verlies je de toegang tot het beheer van je inzending.

Vergelijkingsbestand opslaan · `modelcost-compare-2026.json` · [Inzending beheren](https://year.modelcost-ai.com/?lang=nl#peers)

## ModelCost en VBTI

Bekijk op de startpagina een fictieve taak waarin gevoelige gegevens zijn afgeschermd. Zo zie je het verschil tussen een taak delen om kosten te vergelijken en een privéwerkdagboek bijhouden. Als je voorbeelden opent, van categorie wisselt of een dagboek opslaat, worden er geen gegevens verstuurd.

[ModelCost Stats](https://github.com/Han-1413141/ModelCost/blob/main/modelcost-stats/i18n/README.nl.md) 0.5.0 gebruikt `task-features/1.3`. Van de 600 velden kunnen er 207 gebruikmaken van gegevens die al beschikbaar zijn bij het indienen van het verzoek. Het zelfstandige programma verwerkt ook gegevens over uitvoering, kosten en acceptatie. Token Year stuurt na filtering per Codex-hoofdgesprek maximaal 8.192 UTF-16-code-eenheden van het eerste herkenbare verzoek van 2026 via een lokale pipe naar Python. Voor elk van de 12 booleaanse kenmerken bewaart het hoeveel verzoeken aan het kenmerk voldeden en hoeveel voor beoordeling in aanmerking kwamen. Daarnaast bewaart het het aantal gesprekken en afkappingen en de versiegegevens. Kenmerken kunnen overlappen en tonen niet aan dat een taak is geslaagd. Het rapport blijft werken als Python ontbreekt of het ontleden van de gegevens mislukt. Met `--no-text` sla je deze stap over.

De [onder de MIT-licentie uitgebrachte](../../public/opencost.LICENSE.txt) onderdelen in `src/modelcost_stats/` werken lokaal. De websitebuild bevat geen Python of persoonlijke statistieken. Kies voor een echte vergelijking taken met een vergelijkbare omvang en vergelijkbare acceptatiecriteria. Bekijk in ModelCost het bewijsmateriaal, de kosten en de opties voor het delen van gegevens.

De lokale [VBTI-regels](https://github.com/Han-1413141/ModelCost/blob/main/docs/vbti.md) gebruiken beschikbare gegevens over agenten, beurten, diepgang en tools. Ga voor de volledige beoordeling naar [VBTI](https://modelcost-ai.com/vbti/test/?lang=nl).

Kies voor privéfeedback één dag en controleer het dagboek voordat je het exporteert. Het bevat de datum, de tijdzone en samengevoegde statistieken over je activiteit in Codex. Geverifieerde taakcategorieën zijn optioneel en staan standaard uit. Gesprekken, paden, accounts, sessie-ID’s, tokenaantallen en bedragen worden weggelaten. Valideer het JSON-bestand lokaal met `journal-prepare` in de [ModelCost-client](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.nl.md#contribute). Dien het pas in een aparte stap in nadat je het voorbeeld hebt gecontroleerd en hebt bevestigd welke gegevens mogen worden opgeslagen. Deze procedure staat los van de ranglijst.

## Een kaart delen of meedoen aan de ranglijst

Het HTML-bestand bevat alle scripts en afbeeldingen en blokkeert gegevensverzoeken via het netwerk. Je bepaalt zelf of je iets deelt.

**Kaarten.** Open het deelmenu op de omslag of bij de laatste halte. Kies de trein in het maanlicht of een van de 14 AI-metgezellen. Standaard wordt waar mogelijk de metgezel van je meest gebruikte model gekozen. Een andere figuur kiezen zegt niets over je gebruik. Kaarten tonen een verkort jaartotaal, het aantal actieve dagen en een lokaal gegenereerde QR-code die alleen naar de startpagina van Token Year verwijst. Je kunt zelf een herkend model of een herkende familie, het aantal actieve nachten en een heatmap van de relatieve activiteit toevoegen. Controleer het voorbeeld en kopieer de afbeelding om die in WeChat te plakken of sla een PNG van 1200 × 1600 pixels op. Er wordt niets automatisch verstuurd. Voor de portretten gelden aparte voorwaarden voor niet-commercieel gebruik. Je vindt ze hieronder.

**Ranglijst.** Open de ranglijst vanaf de omslag van het rapport. Het rapport geeft alleen de samengevoegde gegevens die je kunt delen ter controle door aan het nieuwe venster. Als pop-ups worden geblokkeerd, selecteer je op de website `token-year-2026.entry.json`. De browser leest het bestand lokaal. Pas na je bevestiging wordt je selectie naar de API gestuurd.

Standaard deel je het exacte aantal tokens voor het hele jaar, je meest gebruikte afzonderlijke model en het bijbehorende aantal tokens, het aantal actieve dagen en de eventueel geregistreerde minuten van beurten in Codex-hoofdgesprekken. Wachttijd telt mee en gelijktijdige beurten tellen afzonderlijk. Alleen openbare modelnamen of herkenbare families worden weergegeven. Schakel model en activiteit uit om alleen het totaal te delen. Bij updates blijven je keuzes bewaard. Datums, chats, woordgroepen, prijzen, taakanalyses, ModelCost-kenmerken verschijnen niet op de ranglijst.

De ranglijst rangschikt vrijwillige inzendingen op het jaarlijkse aantal tokens. Standaard toont de ranglijst je alias en het exacte jaartotaal. De hostingprovider handelt het netwerkverkeer af. De toepassing slaat geen IP-adressen op. Het is niet mogelijk om te controleren of iedereen maar één keer meedoet en of de cijfers kloppen met de facturen. Gebruik dezelfde browser om je inzending te wijzigen of in te trekken. Als je de sitegegevens wist, kun je de toegang tot het beheer van je inzending verliezen. Zie de [handleiding voor de ranglijst](../../worker/README.md).

### [GitHub-naam op de ranglijst tonen](../../worker/identity.md) · Optioneel

Standaard ben je anoniem. Na je bevestiging kan iedereen je GitHub-gebruikersnaam en je gegevens op de ranglijst zien. Je kunt de weergave op elk moment uitschakelen.

GitHub-naam op de ranglijst tonen → Inloggen bij ModelCost → Na het inloggen opnieuw controleren → Publicatie van GitHub-gebruikersnaam bevestigen

**GitHub-naam verbergen** · Je vermelding blijft staan als je je gebruikersnaam verbergt. Bevestig na een wijziging je naam opnieuw om hem te tonen.

## Ontwikkeling

```sh
npm test
npm run dev
npm run build
```

Open `http://127.0.0.1:4326/`. Bij lokale ontwikkeling voert SQLite de SQL van de Worker uit in het geheugen. Bij het opnieuw starten wordt de database teruggezet naar de begintoestand. Met `npm run demo` maak je een vast fictief voorbeeld. De build valideert Cloudflare Build Output en bundelt de openbare website en de Worker zonder ze te publiceren.

Wil je [zelf hosten](../../worker/README.md), vul dan bij `reportHost` in `public/site.js` alleen je hostnaam in en configureer D1 en de naamruimte voor verzoeklimieten in `cloudflare.config.ts`. De standaardnamen zijn `modelcost-token-year` voor de Worker en `modelcost-year-2026` voor D1. Pas de migraties van `migrations/0001.sql` tot en met `0009.sql` in volgorde toe en sla de al uitgevoerde migraties over. Maak eerst de build en publiceer die vervolgens met `cf deploy --prebuilt`. Bij een nieuwe hostnaam moet je ook de rapporten en deelkaarten opnieuw genereren. Bestaande HTML- en PNG-bestanden blijven naar de oude bestemming verwijzen.

## Bronvermeldingen en licenties

De [MIT-licentie](../../LICENSE) geldt voor de code en de oorspronkelijke met AI gegenereerde landschappen. Voor materiaal van derden blijven de eigen voorwaarden gelden.

- De klassieke portretten komen uit [de AI-serie van ZipZipPipe](https://www.pixiv.net/artworks/148186519) en [het vervolg](https://www.pixiv.net/artworks/150718881). 上善无形 ontwierp de walvisfiguur en [甶丶](https://github.com/lmy414/ai-girl-stickers/issues/35) maakte het MiMo-konijn. Behoud de naams- en bronvermeldingen. Alleen niet-commercieel gebruik is toegestaan. Zie de [voorwaarden voor de portretten](../../public/portraits.LICENSE.txt) voor afzonderlijke toestemmingen, transparante bronafbeeldingen, het verwijderen van achtergronden en conversie. De MIT-licentie geldt niet voor deze verzameling.
- De VBTI-rangschikking en de illustraties van de personages zijn gemaakt door [medewerkers van OpenCost](https://github.com/Han-1413141/ModelCost/tree/6cbcbd219098df8e6e33e016e0a159a131f15448/shared) en vallen onder de [MIT-licentie](../../public/opencost.LICENSE.txt).
- `dist/qrcode.js` uit [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) is opgenomen als `public/qrcode.js` onder de [MIT-licentie](../../public/qrcode.LICENSE.txt).
- [Lobe Icons](https://github.com/lobehub/lobe-icons) valt onder de [MIT-licentie](../../public/icons.LICENSE.txt). De handelsmerken zijn eigendom van hun respectieve eigenaren.
