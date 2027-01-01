# Token Year · Deutsch

<details>
<summary>🌐 Sprachen (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · **Deutsch** · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Website](https://year.modelcost-ai.com/?lang=de) · [Quellcode](https://github.com/Han-1413141/token-year) · [Ausführliche Anleitung · en](../../README.md) · [Lizenz · MIT](../../LICENSE)

Token Year erstellt aus deinen lokal gespeicherten KI-Sitzungen einen interaktiven Jahresrückblick für 2026.

Entdecke deinen aktivsten Tag, sieh dir die Nutzung nach Uhrzeit an und finde heraus, welche Modelle du am häufigsten genutzt hast.

## Schnellstart

Verwende den Computer, auf dem deine Sitzungen gespeichert sind. Installiere Git, Node.js 24 und npm. Für die optionale Analyse der ersten Anfragen brauchst du Python ab Version 3.11.

Für die Installation der Abhängigkeiten brauchst du eine Internetverbindung. Danach kannst du den Bericht offline und ohne Anmeldung erstellen.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Öffne `my-year/token-year-2026.html` in Chrome oder Edge. Wähle in der Heatmap einen Tag aus, um die einzelnen Stunden anzusehen.

Wähle für den zweiten Durchlauf ein neues Ausgabeverzeichnis. Dieses Beispiel überspringt die Nachrichtenanalyse, liest aber weiterhin Sitzungsereignisse, um die Token zu zählen.

```sh
node cli.mjs --out ./my-year/second --no-text
```

## Was zählt mit?

Die Summen umfassen die erfasste Eingabe-, Ausgabe- und Cache-Nutzung einschließlich der Arbeit im Hintergrund. Gelöschte Dateien und nur in der Cloud gespeicherte Sitzungen können Lücken hinterlassen.

Die geschätzten API-Kosten können von deiner Rechnung abweichen.

## Datenschutz

Behalte die HTML-Datei und die vollständige JSON-Datei für dich. Wenn du an der Rangliste teilnehmen möchtest, prüfe und übermittle nur `my-year/token-year-2026.entry.json`.

## Prompt für einen lokalen KI-Assistenten

Verwende einen Assistenten, bei dem Dateiinhalte und Terminalausgaben auf deinem Computer bleiben. Führe die Befehle andernfalls selbst aus.

```text
Erstelle meinen Jahresrückblick 2026 mit Token Year lokal nach der Anleitung unter https://github.com/Han-1413141/token-year.
Prüfe die Abhängigkeiten, durchsuche die unterstützten lokalen Sitzungen offline und öffne die HTML-Datei.
Fasse zusammen, wie viele Token ich insgesamt verbraucht habe, wann ich am aktivsten war, welches Modell ich am häufigsten genutzt habe und wo Daten fehlen.
Versende meine Daten nicht und nimm nicht an der Rangliste teil.
```

## Verwandtes Projekt

[ModelCost](https://modelcost-ai.com/?lang=de) · [Quellcode](https://github.com/Han-1413141/ModelCost)
