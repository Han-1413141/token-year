# Token Year · Nederlands

<details>
<summary>🌐 Talen (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · **Nederlands** · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Website](https://year.modelcost-ai.com/?lang=nl) · [Broncode](https://github.com/Han-1413141/token-year) · [Volledige handleiding · en](../../README.md) · [Licentie · MIT](../../LICENSE)

Token Year maakt van je lokale AI-sessiegeschiedenis een interactief jaaroverzicht van 2026.

Ontdek je drukste dag, bekijk je verbruik per uur en zie welke modellen je het meest gebruikte.

## Snel aan de slag

Gebruik de computer waarop je sessies zijn opgeslagen. Installeer Git, Node.js 24 en npm. Voor de optionele analyse van de eerste verzoeken heb je Python 3.11 of hoger nodig.

Voor de installatie van de benodigde pakketten heb je internet nodig. Daarna kun je het rapport offline maken zonder in te loggen.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Open `my-year/token-year-2026.html` in Chrome of Edge. Kies een dag op de heatmap om de afzonderlijke uren te bekijken.

Kies bij een tweede uitvoering een nieuwe uitvoermap. Dit voorbeeld slaat de berichtanalyse over, maar leest wel de sessiegebeurtenissen om tokens te tellen.

```sh
node cli.mjs --out ./my-year/second --no-text
```

## Wat telt mee?

De totalen omvatten het geregistreerde verbruik voor invoer, uitvoer en cache, ook bij achtergrondtaken. Door verwijderde bestanden en sessies die alleen in de cloud staan, kunnen gegevens ontbreken.

De geschatte API-kosten kunnen afwijken van je factuur.

## Privacy

Houd het HTML-bestand en het volledige JSON-bestand privé. Wil je meedoen aan de ranglijst, controleer dan alleen `my-year/token-year-2026.entry.json` en dien uitsluitend dat bestand in.

## Prompt voor een lokale AI-assistent

Gebruik een assistent die de inhoud van bestanden en de uitvoer van de terminal op je computer houdt. Voer anders de opdrachten zelf uit.

```text
Volg de handleiding op https://github.com/Han-1413141/token-year om mijn Token Year-rapport over 2026 lokaal te maken.
Controleer de benodigde pakketten, scan ondersteunde lokale sessies offline en open het HTML-bestand.
Geef een overzicht van het totale aantal tokens, mijn drukste dag, mijn meest gebruikte model en eventuele hiaten in de gegevens.
Stuur mijn gegevens nergens heen en meld me niet aan voor de ranglijst.
```

## Verwant project

[ModelCost](https://modelcost-ai.com/?lang=nl) · [Broncode](https://github.com/Han-1413141/ModelCost)
