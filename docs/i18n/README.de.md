# Token Year · Dein Jahr 2026 mit KI

<details>
<summary>🌐 Sprachen (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · **Deutsch** · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Token Year öffnen](https://year.modelcost-ai.com/?lang=de) · [ModelCost](https://modelcost-ai.com/?lang=de) · [ModelCost auf GitHub](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.de.md)

Wie lange hast du nachts mit der KI gechattet? An welchem Tag hast du die meisten Token verbraucht und zu welchem Modell bist du immer wieder zurückgekehrt? Token Year erstellt aus dem Sitzungsverlauf auf deinem Computer einen Jahresrückblick für 2026, den du offline lesen kannst.

![Ein Zug im Mondschein](../../public/art/cover.webp)

Die Website und der Offline-Bericht richten sich nach den Spracheinstellungen deines Browsers. Wähle oben rechts aus 39 Sprachen und regionalen Varianten oder ergänze die URL um `?lang=en`, `?lang=zh` oder `?lang=ja`. Ein Sprachwechsel erfordert keinen neuen Scan. Deine eigenen Notizen bleiben in der Sprache, in der du sie verfasst hast.

<details>
<summary>Schnellstart</summary>

Verwende den Computer, auf dem deine Sitzungen gespeichert sind. Installiere Git, Node.js 24 und npm. Für die optionale Analyse der ersten Anfragen brauchst du Python ab Version 3.11.

Für die Installation der Abhängigkeiten brauchst du eine Internetverbindung. Danach kannst du den Bericht offline und ohne Anmeldung erstellen.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Öffne `my-year/token-year-2026.html` in Chrome oder Edge. Wähle in der Heatmap einen Tag aus, um die einzelnen Stunden anzusehen.

Derselbe Scan erstellt auch einen eigenen Kostenbericht unter `my-year/cost-year-2026.html`.

Wähle für den zweiten Durchlauf ein neues Ausgabeverzeichnis. Dieses Beispiel überspringt die Nachrichtenanalyse, liest aber weiterhin Sitzungsereignisse, um die Token zu zählen.

```sh
node cli.mjs --out ./my-year/second --no-text
```

### Was zählt mit?

Die Summen umfassen die erfasste Eingabe-, Ausgabe- und Cache-Nutzung einschließlich der Arbeit im Hintergrund. Gelöschte Dateien und nur in der Cloud gespeicherte Sitzungen können Lücken hinterlassen.

Die geschätzten API-Kosten können von deiner Rechnung abweichen.

### Datenschutz

Behalte beide HTML-Dateien und die vollständige JSON-Datei für dich. Wenn du an der Rangliste teilnehmen möchtest, prüfe und übermittle nur `my-year/token-year-2026.entry.json`.

### Prompt für einen lokalen KI-Assistenten

Verwende einen Assistenten, bei dem Dateiinhalte und Terminalausgaben auf deinem Computer bleiben. Führe die Befehle andernfalls selbst aus.

```text
Erstelle meinen Jahresrückblick 2026 mit Token Year lokal nach der Anleitung unter https://github.com/Han-1413141/token-year.
Prüfe die Abhängigkeiten, durchsuche die unterstützten lokalen Sitzungen offline und öffne die Datei token-year-2026.html.
Fasse zusammen, wie viele Token ich insgesamt verbraucht habe, wann ich am aktivsten war, welches Modell ich am häufigsten genutzt habe und wo Daten fehlen.
Versende meine Daten nicht und nimm nicht an der Rangliste teil.
Erstelle token-year-2026.html und cost-year-2026.html in einem Scan. Gib mir anklickbare lokale Links zu beiden Berichten und lade nichts hoch.
```

</details>

## Deinen Bericht erstellen

Lade [Token Year](https://github.com/Han-1413141/token-year) auf dem Computer herunter, auf dem dein Sitzungsverlauf liegt, oder klone dort das Repository. Öffne das Projektverzeichnis im Terminal. Verwende Node.js 24 und npm. Die optionale Analyse der ersten Anfragen verwendet Python 3.11+ mit der Standardbibliothek. Zum Installieren der Abhängigkeiten brauchst du Internetzugang. Die Berichtserstellung liest lokale Protokolle direkt an ihrem Speicherort, funktioniert offline und erfordert keine Anmeldung.

```sh
npm ci
npm start
```

Öffne `my-year/token-year-2026.html` in Chrome oder Edge. Wechsle mit den Pfeiltasten oder den Stationen am unteren Rand zwischen den Kapiteln. Klicke auf eine Tokenzahl, um den genauen Wert zu sehen. Setze den Fokus auf die Heatmap und wechsle mit den Pfeiltasten zwischen den Tagen. Klicke auf einen aktiven Tag oder drücke die Eingabetaste, um Details zu sehen. Bewege dann den Mauszeiger über das Diagramm oder nutze die linke und rechte Pfeiltaste, um einzelne Stunden zu erkunden.

Bewahre alle vier Dateien auf deinem Computer auf und halte sie aus öffentlichen Repositorys heraus.

| Datei in `my-year/` | Inhalt |
| --- | --- |
| `token-year-2026.html` | Nutzungsbericht · Eigenständiger interaktiver Bericht |
| `cost-year-2026.html` | Geschätzte Jahreskosten · AgentRates |
| `token-year-2026.json` | Vollständige Statistiken und private Notizen |
| `token-year-2026.entry.json` | Nur die Jahres-, Modell- und Aktivitätssummen, die für die freiwillige Rangliste infrage kommen |

**Nutzungsverlauf der Modelle** · Token-Jahresbericht + Jahreskostenbericht

Modelle　/　Erstmals verwendet　/　Zuletzt verwendet　/　Tage mit Daten　/　Token-Verbrauch　/　Geschätzte Kosten

Tage, an denen das Modell verwendet wurde, sind hervorgehoben. Alle Zeitangaben beziehen sich auf die lokale Zeitzone zum Zeitpunkt der Berichtserstellung.

Wähle für jeden Durchlauf ein neues Ausgabeverzeichnis. Die CLI schützt vorhandene Berichte vor dem Überschreiben.

```sh
node cli.mjs --out ./my-year/second --no-text
node cli.mjs --home /path/to/profile --out ./my-year/another
```

Standardmäßig verwendet der Scanner dein Home-Verzeichnis und berücksichtigt für Codex `CODEX_HOME`. Mit `--home` wählst du ein vorhandenes Profil aus. Mit `--no-text` überspringst du die Nachrichtenanalyse einschließlich Zeichenzählung, Formulierungen, Kategorien der ersten Anfragen und zugehöriger Tagebuchkennzahlen. Zum Zählen der Token müssen die Sitzungsereignisse weiterhin ausgewertet werden.

### Kopiere diesen Prompt in einen lokalen KI-Assistenten

Verwende einen Assistenten, der private Daten auf deinem Computer belassen kann. Falls er Dateiinhalte oder Terminalausgaben an einen Cloud-Dienst sendet, führe die Befehle oben selbst aus.

> Erstelle auf diesem Computer mit https://github.com/Han-1413141/token-year meinen Jahresrückblick für 2026 mit Token Year. Prüfe den Code und die Abhängigkeiten, kontrolliere Node.js 24 und optional Python 3.11+ und folge dann der README. Durchsuche alle unterstützten lokalen KI-Tools offline, einschließlich komprimierter und archivierter Sitzungen. Entferne nach Möglichkeit Duplikate aus der Auswertung. Erzeuge zuerst beide HTML-Dateien, die vollständige JSON-Datei und die separate Datei token-year-2026.entry.json. Prüfe anhand der Zeitstempel und Tools, welche Nachricht ich am spätesten in der Nacht gesendet habe und welche Aufgaben an meinem verbrauchsstärksten Tag im Mittelpunkt standen. Ziehe bei kurzen Anschlussnachrichten nur den bisherigen Verlauf desselben Gesprächs heran. Zähle Übergaben, geplante Ausführungen und Fortsetzungen im Hintergrund nicht zu meinen eigenen Nachrichten. Wenn du Einzelheiten verifizieren kannst, nutze --memories und ein neues Ausgabeverzeichnis und beschreibe die Aufgaben und Wendepunkte in eigenen Worten. Belasse Übergaben und geplante Ausführungen im Abschnitt zur Hintergrundarbeit. Öffne die Datei token-year-2026.html auf Deutsch. Fasse den jährlichen Tokenverbrauch, Datum, Uhrzeit und Aufgabe jener Nachricht, den aktivsten Tag mit seinem führenden Modell und den Spitzenstunden, den gestrigen Spitzenwert, das meistgenutzte Modell und die Datenabdeckung zusammen. Schätze die entsprechenden API-Kosten in CNY, aufgeschlüsselt nach Modell, Eingabe, Cache und Ausgabe. Gib an, für welchen Anteil Preise vorliegen und von wann sie stammen. Analysiere Formulierungen, erste Anfragen, Aufgabenzusammenfassungen, Denkaufwand, Formen der Zusammenarbeit und VBTI lokal. Lass alles weg, wofür Belege fehlen. Sende niemals Protokolle, Gespräche, Berichte oder persönliche Informationen an andere Stellen. Trage mich nicht in die Rangliste ein. Erstelle token-year-2026.html und cost-year-2026.html in einem Scan. Gib mir anklickbare lokale Links zu beiden Berichten und lade nichts hoch.

## Was der Scanner erfassen kann

[Tokscale](https://github.com/junhoyeo/tokscale) 4.30.0 arbeitet offline und unterstützt unter anderem Claude Code, OpenCode, DeepSeek Harness, Cursor, Gemini CLI, Copilot, Antigravity, Qwen, Kimi, Trae und WorkBuddy. Für jeden Tag werden Tages- und Stundensummen abgeglichen und nur einmal gezählt. Der Kanal Synthetic wird aus anderen Clients abgeleitet und fügt keine eigene Summe hinzu. Codex und SClaw verwenden eigene lokale Parser.

- Für Codex durchsucht der Scanner `sessions`, `archived_sessions`, komprimierte Archive und migrierte Datumsverzeichnisse. Er bevorzugt Antwortdatensätze, entfernt Duplikate anhand der Antwort-ID und überspringt ältere Momentaufnahmen in Gesprächen mit Antwortdatensätzen. Bei Sitzungen, die nur im alten Format vorliegen, greift er auf `token_count` zurück. Gemischte Formate, fehlende IDs oder beschädigte Protokolle können zu Lücken oder Doppelzählungen führen.
- Die Summen erfassen protokollierte Eingaben, Ausgaben und Cache-Aktivitäten einschließlich Hintergrundarbeit und Unteragenten. Bereits in einer Summe enthaltene Denk- und Cache-Token zählen nur einmal. Diese Daten dokumentieren den Verbrauch. Die tatsächlichen Kosten findest du auf den Rechnungen der Anbieter.
- Verläufe, die nur in der Cloud liegen, nicht lokal zwischengespeicherte Cursor-Daten, fehlende Verbrauchsfelder und gelöschte Dateien können Lücken hinterlassen. Der erste Scan kann bei großen Datenmengen dauern. Warte, bis er abgeschlossen ist, bevor du den Bericht öffnest.

### Daten aus einem weiteren Tool importieren

Gib einen Zeitstempel mit Zeitzone, den Client, das Modell und die vorab berechnete Tokensumme an. Nachrichtentext wird nicht benötigt. Ergänze nur Ereignisse, die im Scan fehlen. Der Importer kann Duplikate aus verschiedenen Quellen nicht zuverlässig erkennen.

Für die Kostenschätzung ergänze `tokens`. Die Posten dürfen sich nicht überschneiden und müssen zusammen `total` ergeben. Fehlende Felder zählen als 0. Eine Gesamtsumme allein zählt nur zum Verbrauch.

```json
[{
  "timestamp": "2026-12-30T21:20:00+08:00",
  "client": "My CLI",
  "model": "gpt-6.3-astra",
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

Mit dem ersten Befehl kombinierst du Quellen, mit dem zweiten verwendest du ausschließlich den Import.

```sh
node cli.mjs --extra usage.json --out my-year/combined
node cli.mjs --extra usage.json --extra-only --out my-year/import
```

## Private Notizen

`npm start` erstellt auch Notizen aus erkennbaren Nutzernachrichten in Codex, Claude Code, WorkBuddy, DSH, OpenCode, MiMo Code und SClaw. Clients mit reinen Verbrauchsdaten fließen weiterhin in den Kalender und die Spitzenwerte ein. Die Schlüsselwortregeln decken vor allem Chinesisch und Englisch ab. Automatische Notizen verwenden vorgegebene Themen, Detailbezeichnungen und Uhrzeiten sowie nach Möglichkeit eine ausklappbare Zeitleiste. Sie können Aufgaben falsch zuordnen.

- Bei einer kurzen Anschlussnachricht wie „weiter“ kann der Scanner bis zu 12 Stunden Kontext aus demselben Gespräch im selben Client heranziehen. Über Mitternacht reicht der Rückblick höchstens bis 18:00 Uhr am Vorabend. Bei unklarem Thema zeigt der Bericht gegebenenfalls nur die Uhrzeit.
- Am aktivsten Tag zählt jede zuordenbare Nachricht für genau ein Thema. Die beiden häufigsten Themen beschreiben, worüber du gesprochen hast. Aus der Anzahl der Nachrichten lässt sich der Tokenverbrauch einzelner Aufgaben nicht ableiten.
- Übergaben zwischen Assistenten und geplante Arbeiten erscheinen separat, sofern ihre Uhrzeiten bekannt sind.

### Überprüfte Details ergänzen

Gleiche `activity.latestMessage`, `activity.background`, `peak` und `dates[peak]` in deiner vollständigen JSON-Datei mit den lokalen Aufzeichnungen ab. Speichere eine oder mehrere passende Notizen in einer privaten Datei wie `.local/story.memories.json`. Das folgende Beispiel ist frei erfunden.

```json
{
  "latest": {
    "date": "2026-03-08", "minute": 85, "client": "codex",
    "title": "Die letzten Pixel",
    "summary": "Der Zug fuhr zu weit. Nach dem Versetzen der Haltemarke hielt er unter der Lampe.",
    "steps": [["01:12", "Ich bremste den Zug, um die Abweichung zu finden."], ["01:25", "Ich testete die neue Markierung."]]
  },
  "background": {
    "date": "2026-04-06", "minute": 167, "client": "dsh", "kind": "relay",
    "title": "Die letzten Fotos",
    "summary": "Ein Assistent übergab dem anderen das Albumverzeichnis. Einige Daten waren noch zu prüfen.",
    "steps": [["02:47", "Der zweite Assistent erhielt das Verzeichnis."]]
  },
  "peak": {
    "date": "2026-08-15", "total": 2000000,
    "title": "Ein Samstag mit Fotos",
    "summary": "Ich entfernte Duplikate und prüfte die Kamerauhr anhand der Zugtickets.",
    "steps": [["10:00", "Ich führte doppelte Fotos zusammen."], ["15:10", "Ich wählte ein Titelbild aus."]],
    "groups": [["Fotos sortieren", 1200000], ["Albumseiten", 500000]]
  }
}
```

```sh
node cli.mjs --memories .local/story.memories.json --out my-year/with-notes
```

Verwende erneut die ursprünglich angegebenen Optionen `--home` und `--extra`. Die CLI bricht ab, wenn Datum, Minute, Client, Art der Hintergrundarbeit oder Gesamtsumme des Spitzentags vom neuen Scan abweichen. `--memories` lässt sich nicht mit `--no-text` kombinieren.

- `minute` zählt die Minuten seit Mitternacht in der lokalen Zeitzone. Verwende `latest` nur für direkte Nutzereingaben und `background` für Ereignisse vom Typ `relay` oder `schedule`. Prüfe ältere Notizen mit `relayed` erneut, entferne das Feld und ordne sie neu zu. Keine der beiden Zeitleisten darf über ihr Ereignis hinausreichen. Bei Ereignissen vor 05:00 Uhr verwende für Zeiten ab 18:00 Uhr am Vorabend das Präfix genau wie in `前晚 22:40`.
- Titel dürfen bis zu 24 Zeichen lang sein, Zusammenfassungen bis zu 110. Das optionale Feld `steps` enthält 1–4 Einträge mit streng aufsteigenden Uhrzeiten und jeweils höchstens 124 Zeichen. Ein Spitzentag mit Schritten darf bis zu drei überschneidungsfreie `groups` mit eindeutigen Namen von höchstens 20 Zeichen enthalten. Entferne zuerst doppelte Antworten aus der Auswertung und ordne dann Teilaufgaben desselben Tages ihren übergeordneten Threads zu. Lass unklare Verbrauchswerte ohne Zuordnung. Die Validierung prüft Format und Summe. Überprüfe die Fakten anhand der Originalaufzeichnungen.
- Notizen bleiben in der vollständigen HTML- und JSON-Datei. Lass Zitate, Pfade, Namen, Konten und Zugangsdaten weg. Karten, Ranglisteneinträge und VBTI-Tagesprotokolle enthalten keine Notizen.

## Die Zahlen verstehen

1 Billion entspricht 1.000 B. B, M und K stehen für Milliarden, Millionen und Tausend. Für die Rangfolge zählen die exakten ganzzahligen Werte.

- **Datumsangaben** richten sich nach der Zeitzone deines Computers. Der Bericht umfasst 2026. Gestern bezeichnet den Tag vor der Erstellung. Aktivitäten von 22:00 bis 04:59 Uhr bilden eine Nacht, die dem Datum ihres Beginns zugeordnet wird. Die Tokensummen richten sich auch über den Jahreswechsel hinweg nach Kalendertagen.
- **Modelle** sind nach Tokenzahl sortiert. Die Namen bestimmen die Anbieterfamilien. Die erste und letzte Version ergeben sich aus den erfassten Daten. Aus reinen Tageswerten wird keine Reihenfolge innerhalb eines Tages abgeleitet. Codex-Tarife stammen aus den Kennzeichnungen im Protokoll. Tage mit mehreren Kennzeichnungen können sich überschneiden. Öffne die Tarifdetails, um Daten und Versionen zu sehen. Das Sternbild wechselt je nach Modell. Manche Modelle teilen sich ein Bild. Die Galerie oben rechts umfasst 14 Familien, darunter das klassische DeepSeek-Porträt im blau-weißen Kleid mit einer Walflosse rechts. Auch unbekannte Modelle zählen mit.
- **Text** wird anhand erkennbarer Nutzernachrichten aus den sieben genannten Clients analysiert. Filter versuchen, Tools, eingefügte Anweisungen und Agenten auszuschließen. Eingefügte Inhalte und nicht gekennzeichnete Automatisierungen können dennoch einfließen. Der private Bericht speichert das häufigste Han-Schriftzeichen und die häufigste wiederkehrende Zeichenfolge aus reinen Han-Schriftzeichen samt Häufigkeiten. Solche Folgen umfassen 2–18 Zeichen in Nachrichten mit höchstens 1.000 Zeichen und zählen einmal pro Nachricht. Namen oder sensible Angaben können die Filter passieren. Mit `--no-text` überspringst du diese Analyse.
- **Aufgaben** werden aus der ersten erkennbaren Nachricht jedes Codex-Hauptthreads abgeleitet. Die Kategorien beschreiben die Absicht. Denkaufwand und Formen der Zusammenarbeit erfordern ausdrückliche Kennzeichnungen im Hauptdialog. Toolaufrufe und gekennzeichnete Unteragenten werden separat gezählt.
- **Nächtliche Nachrichten** werden von 05:00 Uhr bis 04:59 Uhr am nächsten Morgen eingeordnet. Bei gleicher Uhrzeit hat das jüngere Datum Vorrang. Es zählen nur direkte Nachrichten mit Zeitstempel, die 2026 gesendet wurden. Der Bericht zeigt das tatsächliche Datum und zählt die verschiedenen Kalendertage mit Nachrichten zwischen 00:00 und 04:59 Uhr. Ein Codex-Modell erscheint nur bei übereinstimmenden Belegen innerhalb derselben Dialogrunde. Ohne passende Nachricht oder mit `--no-text` entfällt diese Seite. Verbrauchszeitstempel dienen nie als Ersatz für Nachrichten.
- **Hintergrundarbeit** zeigt die späteste erkennbare Übergabe oder geplante Auslösung. Der Scanner prüft Kennzeichnungen für Thread, Herkunft und Automatisierung. Nicht interaktive Ausführungen von Codex exec, Läufe ohne Bedienoberfläche und Unteragenten zählen nicht als direkte Eingaben. Einige Tools kennzeichnen eingehende Anweisungen als Nutzernachrichten. Der Scanner gleicht ausgehende Codex-Anweisungen im Arbeitsspeicher mit empfangenen Nachrichten ab. Dabei berücksichtigt er Client, verfügbare Sitzungs-IDs, Reihenfolge, ein Zeitfenster von zehn Minuten und bei kurzen Nachrichten übereinstimmende Argumente, bei längeren den normalisierten Volltext. Jede Übereinstimmung wird einmal verwendet. RPC-IDs allein reichen nicht aus. Kurze Übergaben, fehlende Protokolle und andere Skripte können die Erkennung erschweren. Eine Auslösung belegt den Start der Arbeit. Ob sie abgeschlossen wurde, bleibt offen.
- **Spitzentage** fassen dasselbe Modell über alle Tools hinweg zusammen. Durchschnittswerte beziehen sich nur auf aktive Tage. Bei Gleichstand haben frühere Tage oder Stunden Vorrang. Sieh dir die fünf stärksten Tage an oder wähle einen beliebigen aktiven Tag auf der Heatmap, um Rang, Modelle und Tools zu sehen. Stundendiagramme erscheinen nur, wenn die Stundensummen den Tageswert ergeben. Ein führendes Modell pro Stunde setzt vollständige Modelldaten für diese Stunde voraus. Genaue Tagessummen und Uhrzeiten bleiben im privaten Bericht und in der vollständigen JSON-Datei. Optionale Heatmaps auf Karten zeigen die relative Aktivität.

## Geschätzte API-Kosten in CNY

Beide Berichte verwenden den Offline-Katalog von [AgentRates](https://rates.modelcost-ai.com/) (`agentrates@0.3.0`, `2026-12-28.20`) und die erfassten Nutzungsanteile für eine Schätzung zum API-Standardbasistarif. Für Cache-Schreibvorgänge gilt der Kurzzeittarif. Der Kostenbericht gliedert die Schätzung nach Monat, Tag, Modell, Tool und Kostenart. Nutzung mit fehlenden Daten oder unklarem Abrechnungsweg erscheint gesondert. Summen belegen keine Bedingungen einzelner Anfragen. Daher entfallen Sondertarife für lange Kontexte, Tageszeiten und beschleunigte Verarbeitung. Vom Tool gemeldete Beträge und Abogebühren werden nicht addiert. Maßgeblich ist deine Rechnung.

[USD/CNY-Mittelkurs](https://www1.xinhuanet.com/fortune/20261231/84274289c8bb42bdbfc99fe53ad90667/c.html) · 2026-12-31 · 1 USD = 6.6988 CNY

Der Hauptwert erfasst nur den Verbrauch mit bekanntem Preis. Der Jahresrechner übernimmt zunächst dessen Durchschnittspreis, den du ändern kannst. Beim Verbrauch ohne Preisangaben können sich die Modellanteile oder die Cache-Nutzung unterscheiden.

## ModelCost und VBTI

Erkunde auf der Startseite eine fiktive Aufgabe mit unkenntlich gemachten sensiblen Angaben. So siehst du, wie sich das Teilen einer Aufgabe zum Kostenvergleich von einem privaten Tagebuch unterscheidet. Beim Öffnen der Beispiele, Wechseln der Kategorien und Speichern eines Tagebuchs werden keine Daten übermittelt.

[ModelCost Stats](https://github.com/Han-1413141/ModelCost/blob/main/modelcost-stats/i18n/README.de.md) 0.5.0 verwendet `task-features/1.3`. Von den 600 Feldern können 207 auf Informationen zurückgreifen, die zum Zeitpunkt der Anfrage vorliegen. Das eigenständige Tool verarbeitet auch Daten zu Ausführung, Kosten und Abnahme. Token Year übergibt pro Codex-Hauptgespräch nach der Filterung bis zu 8.192 UTF-16-Codeeinheiten der ersten erkennbaren Anfrage aus 2026 über eine lokale Pipe an Python. Gespeichert werden nur die Anzahl der Treffer und auswertbaren Fälle für 12 boolesche Merkmale, die Anzahl der Gespräche und Kürzungen sowie Versionsangaben. Merkmale können sich überschneiden und belegen keinen Erfolg. Der Bericht funktioniert auch, wenn Python fehlt oder die Verarbeitung fehlschlägt. `--no-text` überspringt diesen Schritt.

Der [MIT-lizenzierte](../../public/opencost.LICENSE.txt) Teil in `src/modelcost_stats/` läuft lokal. Der Website-Build enthält weder Python noch persönliche Statistiken. Wähle für echte Vergleiche Aufgaben mit ähnlichem Umfang und ähnlichen Abnahmekriterien und prüfe in ModelCost die Belege, Kosten und Freigabeoptionen.

Die lokalen [VBTI-Regeln](https://github.com/Han-1413141/ModelCost/blob/main/docs/vbti.md) nutzen verfügbare Hinweise zu Agenten, Dialogrunden, Tiefe und Tools. Die vollständige Auswertung findest du bei [VBTI](https://modelcost-ai.com/vbti/test/?lang=de).

Wähle für privates Feedback einen Tag aus und prüfe das Tagebuch vor dem Export. Es enthält Datum, Zeitzone und zusammengefasste Kennzahlen zur Codex-Aktivität. Überprüfte Aufgabenkategorien sind optional und standardmäßig deaktiviert. Gespräche, Pfade, Konten, Sitzungs-IDs, Tokenzahlen und Geldbeträge bleiben ausgeschlossen. Validiere die JSON-Datei lokal mit `journal-prepare` im [ModelCost-Client](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.de.md#contribute). Sende sie erst in einem gesonderten Schritt ab, nachdem du die Vorschau und den Umfang der Speicherung bestätigt hast. Halte Belege und Zugangsdaten privat. Dieser Ablauf ist unabhängig von der Rangliste.

## Eine Karte teilen oder an der Rangliste teilnehmen

Die HTML-Datei enthält eingebettete Skripte und Bilder und blockiert Datenanforderungen über das Netzwerk. Du entscheidest, ob du etwas teilst.

**Karten.** Öffne die Freigabe auf dem Titelbild oder an der letzten Station. Wähle den Zug im Mondschein oder einen von 14 KI-Begleitern. Wenn möglich, ist der Begleiter deines meistgenutzten Modells vorausgewählt. Die Wahl einer anderen Figur sagt nichts über deine Nutzung aus. Karten zeigen eine abgekürzte Jahressumme, die aktiven Tage und einen lokal erzeugten QR-Code, der nur zur Startseite von Token Year führt. Ein erkanntes Modell oder seine Familie, aktive Nächte und eine relative Heatmap lassen sich auf Wunsch einblenden. Prüfe die Vorschau und kopiere das Bild zum Einfügen in WeChat oder speichere es als PNG mit 1200 × 1600 Pixeln. Es wird nichts automatisch versendet. Für Porträts gelten die unten aufgeführten gesonderten Bedingungen zur nicht kommerziellen Nutzung.

**Rangliste.** Öffne sie über das Titelbild des Berichts. Der Bericht übergibt dem neuen Fenster nur die zur Auswahl stehenden Summen zur Prüfung. Falls Pop-ups blockiert sind, wähle auf der Website `token-year-2026.entry.json` aus. Der Browser liest die Datei lokal. Erst mit deiner Bestätigung wird die Auswahl an die API übermittelt.

Die Vorauswahl umfasst die genaue Jahressumme der Token, dein meistgenutztes Einzelmodell mit seiner Tokenzahl, die aktiven Tage und gegebenenfalls die erfassten Minuten der Codex-Hauptdialogrunden. Die Minuten schließen Wartezeiten ein und zählen parallele Runden separat. Es erscheinen nur öffentliche Modellnamen oder erkennbare Modellfamilien. Deaktiviere Modell und Aktivität, um nur die Gesamtsumme zu teilen. Bei Aktualisierungen bleibt deine Auswahl erhalten. Datumsangaben, Chats, Formulierungen, Preise, Aufgabenanalysen, ModelCost-Merkmale und Konten erscheinen nicht auf der Rangliste.

Die Rangliste sortiert freiwillige Einträge nach dem jährlichen Tokenverbrauch. Ein öffentlicher Alias und exakte Summen können dich erkennbar machen. Der Hostinganbieter verarbeitet den Netzwerkverkehr. Die Anwendung speichert keine IP-Adressen. Ob jede Person nur einmal teilnimmt und die Angaben mit der Abrechnung übereinstimmen, lässt sich nicht überprüfen. Verwende zum Aktualisieren oder Zurückziehen denselben Browser. Beim Löschen der Websitedaten kannst du den Zugang zur Verwaltung deines Eintrags verlieren. Siehe [Anleitung zur Rangliste](../../worker/README.md).

## Entwicklung

```sh
npm test
npm run dev
npm run build
```

Öffne `http://127.0.0.1:4326/`. Bei der lokalen Entwicklung führt SQLite die SQL-Anweisungen des Workers im Arbeitsspeicher aus. Beim Neustart werden die Daten zurückgesetzt. `npm run demo` erzeugt ein fest vorgegebenes fiktives Beispiel. Der Build prüft Cloudflare Build Output und bündelt die öffentliche Website und den Worker ohne Bereitstellung.

Für das [Selbsthosting](../../worker/README.md) trägst du in `public/site.js` unter `reportHost` ausschließlich deinen Hostnamen ein und konfigurierst D1 und den Namespace für die Ratenbegrenzung in `cloudflare.config.ts`. Die Standardnamen sind `modelcost-token-year` für den Worker und `modelcost-year-2026` für D1. Wende `migrations/0001.sql` bis `0003.sql` der Reihe nach an und überspringe bereits ausgeführte Migrationen. Erstelle den Build und veröffentliche ihn dann mit `cf deploy --prebuilt`. Bei einem neuen Hostnamen musst du auch Berichte und Karten zum Teilen neu erzeugen. Vorhandene HTML- und PNG-Dateien behalten das alte Ziel.

## Mitwirkende und Lizenzen

Für den Code und die eigens mit KI erzeugten Landschaften gilt die [MIT-Lizenz](../../LICENSE). Für Materialien Dritter gelten die jeweiligen Bedingungen.

- Die klassischen Porträts stammen aus [ZipZipPipes KI-Serie](https://www.pixiv.net/artworks/148186519) und ihrer [Fortsetzung](https://www.pixiv.net/artworks/150718881). 上善无形 entwarf die Walfigur und [甶丶](https://github.com/lmy414/ai-girl-stickers/issues/35) schuf das MiMo-Kaninchen. Behalte Urheber- und Quellenangaben bei. Nur nicht kommerzielle Nutzung ist gestattet. Die [Nutzungsbedingungen für Porträts](../../public/portraits.LICENSE.txt) erläutern einzelne Genehmigungen, transparente Originaldateien, Hintergrundentfernung und Konvertierung. Die MIT-Lizenz gilt nicht für diese Sammlung.
- VBTI-Rangfolge und Figurenillustrationen stammen von den [Mitwirkenden an OpenCost](https://github.com/Han-1413141/ModelCost/tree/6cbcbd219098df8e6e33e016e0a159a131f15448/shared) und stehen unter der [MIT-Lizenz](../../public/opencost.LICENSE.txt).
- [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) liefert `dist/qrcode.js`, hier als `public/qrcode.js` unter der [MIT-Lizenz](../../public/qrcode.LICENSE.txt).
- [Lobe Icons](https://github.com/lobehub/lobe-icons) stehen unter der [MIT-Lizenz](../../public/icons.LICENSE.txt). Marken gehören ihren jeweiligen Inhabern.
