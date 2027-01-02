# Token Year · Il tuo 2026 con l’IA

<details>
<summary>🌐 Lingue (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · **Italiano** · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Apri Token Year](https://year.modelcost-ai.com/?lang=it) · [ModelCost](https://modelcost-ai.com/?lang=it) · [ModelCost su GitHub](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.it.md)

Fino a che ora hai fatto le ore piccole a parlare con l’IA? In quale giorno hai usato più token e a quale modello tornavi più spesso? Token Year trasforma la cronologia delle sessioni sul tuo computer in un rapporto sul 2026 che puoi leggere offline.

![Un treno al chiaro di luna](../../public/art/cover.webp)

Il sito e il rapporto offline scelgono la lingua in base alle preferenze del browser. In alto a destra puoi scegliere tra 39 lingue e varianti regionali, oppure puoi aggiungere `?lang=en`, `?lang=zh` o `?lang=ja` all’URL. Per cambiare lingua non serve una nuova scansione. Le tue note restano nella lingua in cui le hai scritte.

<details>
<summary>Guida rapida</summary>

Usa il computer su cui sono salvate le sessioni. Installa Git, Node.js 24 e npm. L’analisi facoltativa delle richieste iniziali richiede Python 3.11 o versioni successive.

Per installare le dipendenze serve una connessione a Internet. Poi puoi generare il resoconto offline senza effettuare l’accesso.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Apri `my-year/token-year-2026.html` in Chrome o Edge. Seleziona un giorno sulla mappa di calore per esplorare le singole ore.

La stessa scansione genera anche un rapporto separato sui costi in `my-year/cost-year-2026.html`.

Per una seconda esecuzione, scegli una nuova cartella di destinazione. Questo esempio salta l’analisi dei messaggi ma legge gli eventi delle sessioni per contare i token.

```sh
node cli.mjs --out ./my-year/second --no-text
```

### Cosa viene conteggiato

I totali comprendono i consumi registrati per input, output e cache, anche per le attività in background. I file eliminati e le sessioni salvate solo nel cloud possono lasciare lacune nei dati.

La stima dei costi API può differire dall’importo in fattura.

### Classifica

`my-year/token-year-2026.entry.json` · Solo i totali annuali, per modello e per attività ammessi alla classifica facoltativa

### Prompt per un assistente IA

```text
Segui la guida disponibile su https://github.com/Han-1413141/token-year per generare in locale il mio resoconto Token Year del 2026.
Verifica le dipendenze, analizza offline le sessioni locali supportate e apri il file token-year-2026.html.
Riassumi il totale dei token, il giorno di maggiore attività, il modello più usato e le eventuali lacune nei dati.
Genera token-year-2026.html e cost-year-2026.html con una sola scansione. Forniscimi i link locali cliccabili per aprire entrambi i rapporti.
Deciderò io se partecipare alla classifica.
```

</details>

## Genera il tuo rapporto

**Copia invito** · [Apri sul computer](https://year.modelcost-ai.com/?lang=it#generate)

Puoi prima dare un’occhiata a un esempio. Inviati questo link e aprilo sul computer dove è salvata la cronologia.

Sul computer che contiene la cronologia delle sessioni, scarica o clona [Token Year](https://github.com/Han-1413141/token-year). Apri la directory del progetto in un terminale. Usa Node.js 24 e npm. L’analisi facoltativa delle prime richieste usa Python 3.11+ con la libreria standard. Per installare le dipendenze serve una connessione a Internet. La generazione legge i registri locali dove si trovano, funziona offline e non richiede l’accesso a un account.

```sh
npm ci
npm start
```

Apri `my-year/token-year-2026.html` in Chrome o Edge. Usa i tasti freccia o le fermate in basso per passare da un capitolo all’altro. Fai clic su un conteggio di token per vedere il numero esatto. Porta il focus sulla mappa di calore e usa le frecce per spostarti tra le date. Fai clic su un giorno con attività o premi Invio per vedere i dettagli, quindi passa il puntatore sul grafico o usa le frecce sinistra e destra per esplorare le singole ore.

| File in `my-year/` | Contenuto |
| --- | --- |
| `token-year-2026.html` | Rapporto sull’utilizzo · Rapporto interattivo autonomo · Facoltativo (`--outcomes`) · Spesa totale · Costo per attività approvata |
| `cost-year-2026.html` | Stima dei costi annuali · AgentRates · Facoltativo (`--outcomes`) · Spesa totale · Costo per attività approvata |
| `token-year-2026.json` | Statistiche complete e note private |
| `token-year-2026.entry.json` | Solo i totali annuali, per modello e per attività ammessi alla classifica facoltativa |
| `modelcost-summary.json` | 789 campi in 31 sezioni · Riepiloghi delle attività senza dati identificativi · Python 3.11+ |
| `modelcost-summary.local.jsonl` | Tutti i riepiloghi e le relative attività secondarie · Solo per uso locale, non caricare |

**Cronologia di utilizzo dei modelli** · Riepilogo annuale dei Token + Rapporto annuale sui costi

Modelli　/　Primo utilizzo　/　Ultimo utilizzo　/　Giorni con dati　/　Token utilizzati　/　Costo stimato

Sono evidenziati i giorni in cui è stato usato il modello. Gli orari si riferiscono al fuso orario locale in vigore al momento della creazione del report.

Scegli una nuova directory di destinazione a ogni esecuzione. La CLI impedisce di sovrascrivere i rapporti esistenti.

```sh
node cli.mjs --out ./my-year/second --no-text
node cli.mjs --home /path/to/profile --out ./my-year/another
```

Per impostazione predefinita lo scanner usa la tua directory home e rispetta `CODEX_HOME` per Codex. Usa `--home` per selezionare un profilo esistente. Con `--no-text` puoi saltare l’analisi dei messaggi, compresi il conteggio dei caratteri, le espressioni, le categorie delle prime richieste e le relative metriche del diario. Per contare i token occorre comunque analizzare gli eventi delle sessioni.

### Condividi le statistiche sulle attività di IA

[600 campi di base + 189 campi aggiuntivi.](../../docs/research-fields.csv)

Per impostazione predefinita, il rapporto annuale genera un riepilogo di 789 campi sul tuo dispositivo. Non serve un altro comando. Ogni sessione principale idonea nei registri locali di Codex e Claude Code viene conteggiata una sola volta. La creazione di `modelcost-summary.json` richiede Python 3.11 o versioni successive e almeno 10 sessioni idonee. Se usi `--no-text` o `--extra-only`, il riepilogo viene omesso.

In uno dei due rapporti, fai clic su «[Anteprima dei 789 campi](https://year.modelcost-ai.com/research/?lang=it)». Se l’anteprima è vuota, seleziona `modelcost-summary.json` nella cartella del rapporto. Espandi «Chiedi a un agente di verificare l’invio» per copiare le istruzioni di verifica. Controlla il JSON.

- **Cosa viene inviato** · Tipo di input, categoria dell’attività, complessità stimata in partenza e famiglia del modello, oltre ai conteggi per intervallo relativi a chiamate agli strumenti, tentativi aggiuntivi, consumi, costi, accettazione e altre misure. Le statistiche includono anche i conteggi per intervallo relativi ai codici pubblici di versione dei modelli che è stato possibile riconoscere. Le statistiche includono i conteggi per intervallo relativi ai sottotipi di attività, alle strutture del codice e ai nomi riconosciuti delle API pubbliche. I nomi delle funzioni e delle variabili definite nel progetto non vengono inviati. **Verranno inviati anche i riepiloghi delle attività senza dati identificativi che conservi nell’anteprima.**
- **Cosa rimane sul dispositivo** · Conversazioni, codice, percorsi dei file, chiavi API, account, ID di sessione, date e ore esatte, fatture dettagliate, record delle singole attività e rapporto annuale completo. Non incollare conversazioni, codice, chiavi segrete, percorsi, link o dati degli account. Il controllo automatico potrebbe non rilevare alcune informazioni sensibili.

Ogni gruppo contiene almeno 10 record. I valori sono suddivisi in intervalli. I conteggi per gruppo e per intervallo sono arrotondati per difetto a multipli di 5. I conteggi inferiori a 5 sono nascosti. `[]` indica che i dati mancano o che la soglia non è stata raggiunta.

In v2 il campo facoltativo `group.links` lascia invariate le 789 colonne e aggiunge i conteggi per 16 coppie predefinite di indicatori di costo, processo ed esito. Il dispositivo conta solo le combinazioni con entrambi i valori registrati per la stessa attività. In ogni gruppo mantiene quelle con almeno 5 casi e arrotonda il conteggio per difetto a un multiplo di 5. I conteggi non contengono singoli addebiti o ID delle attività e non rimandano a riepiloghi specifici. I vecchi file restano validi.

**Riepiloghi delle attività senza dati identificativi** · token-year prepara le bozze sul tuo dispositivo usando frasi predefinite in cinese, senza citare il testo originale. Ogni attività o sessione principale inclusa ha un proprio riepilogo, anche quando il testo coincide con un altro. I riepiloghi sono associati solo ai gruppi statistici, senza collegamenti con gli account utente, gli ID delle singole attività o i dati di ciascuna attività. Puoi riscrivere i riepiloghi nella tua lingua.

Le bozze descrivono l’obiettivo preciso, le richieste successive e i passaggi decisivi. Distinguono l’esito dell’ultima operazione dalla consegna e dalla verifica indipendente. Omettono comandi, percorsi, identificativi ed estratti di rapporti o registri.

Le parti di lavoro identificabili hanno riepiloghi separati che puoi rimuovere (`units`, da 1 a 64 voci di 4–300 caratteri ciascuna). Le chiamate agli strumenti non creano attività. Costi e accettazione complessiva si contano una sola volta per l’attività principale.

Descrivi obiettivo, vincoli, passaggi e risultati delle verifiche. Indica l’ordine di utilizzo degli strumenti, i tentativi falliti e le correzioni, se il risultato è stato accettato e cosa è successo dopo. Rileggi ogni riepilogo ed elimina i nomi di persone, clienti e progetti interni, oltre a qualsiasi dettaglio che permetta di identificarli.

**Aggiungi esito** · Verifica di accettazione / Uso del risultato · Le tue scelte vengono aggiunte in cinese a questo riepilogo come dichiarazione personale. Non modificano le statistiche sui costi né le verifiche di accettazione indipendenti.

Per ciascuno usa una sola riga di testo semplice da 12 a 900 caratteri. Il numero dei riepiloghi conservati è visibile e può superare di 4 il numero arrotondato delle attività di ciascun gruppo. Le statistiche raggruppate possono occupare fino a 256 KiB. Il server verifica ogni nuovo invio e lo salva in formato compresso con gzip. [v2 `briefs` · JSON (UTF-8) ≤ 8 MiB](../research.md#data-sources-and-limits)

`modelcost-summary.local.jsonl` conserva tutti i riepiloghi sul dispositivo. Non caricare questo file. Con meno di 10 record non si prepara alcun invio. Oltre 8 MiB si includono solo le statistiche.

Nell’anteprima puoi modificare, eliminare o aggiungere riepiloghi. Dopo averli controllati uno per uno, conferma una sola volta per inviare a ModelCost le statistiche raggruppate insieme ai testi che hai mantenuto per scopi di ricerca non pubblica.

☐ Ho controllato tutti i riepiloghi da inviare e confermo che non contengono informazioni sensibili. → **Conferma e invia**

**Rimuovi tutti i riepiloghi** · Puoi anche inviare solo le statistiche raggruppate. Se rimuovi tutti i riepiloghi, non verrà inviato alcun testo.

L’invio dei dati è volontario. I dati restano riservati e la tua posizione nella classifica annuale non cambia. Il browser salva sul dispositivo l’impronta digitale del JSON inviato e una chiave casuale. Se riprovi a inviare lo stesso contenuto, viene riutilizzata la stessa chiave. Conserva i dati del sito in questo browser per consultare la ricevuta del tuo ultimo invio confermato.

### Copia questo prompt in un assistente IA

> Prima la privacy: crea i rapporti in locale. Puoi scaricare il codice pubblico e le dipendenze. Verifica prima cosa invia il programma. Non caricare né incollare in chat conversazioni, registri, chiavi, consumi, costi o rapporti. Salta gli invii facoltativi e continua in locale. Se l’invio è obbligatorio o il contenuto non è chiaro, non eseguire quel passaggio e spiegami perché. Se sono già stati inviati dati, fermati subito e indica solo i tipi di dati e le destinazioni note.
>
> Usa https://github.com/Han-1413141/token-year per generare i miei resoconti annuali sui token e sui costi del 2026. Segui il README per configurare Node.js 24 e, facoltativamente, Python 3.11+. Esegui node cli.mjs, raccogli le sessioni e gli archivi di tutti gli strumenti di IA disponibili ed elimina i duplicati. Salva i due resoconti in HTML, le statistiche in JSON e il file token-year-2026.entry.json. Riassumi il mio consumo totale, come è cambiato nel tempo il mio utilizzo dei modelli e quali piani risultano dai dati. Mostrami le attività e il modello più usato nella giornata più intensa, oltre al picco di ieri. Indicami la data e l’ora del messaggio che ho inviato personalmente più tardi nell’arco della giornata e dimmi a cosa stavo lavorando in quel momento. Elenca a parte i passaggi di consegne tra assistenti e le attività pianificate. In base al contesto, usa --memories e una nuova cartella per aggiungere brevi note sulle attività. Analizza anche le espressioni che uso spesso, come formulo la prima domanda, l’intensità del ragionamento e il mio profilo VBTI. Stima i costi in yuan cinesi in base alle tariffe pubbliche di AgentRates. Apri entrambi i resoconti e dammi i link locali a token-year-2026.html e cost-year-2026.html. Deciderò io se entrare in classifica.

## Cosa può rilevare lo scanner

[Tokscale](https://github.com/junhoyeo/tokscale) 4.30.0 funziona offline con client come Claude Code, OpenCode, DeepSeek Harness, Cursor, Gemini CLI, Copilot, Antigravity, Qwen, Kimi, Trae e WorkBuddy. Per ciascun giorno, i dati aggregati giornalieri e orari vengono confrontati e conteggiati una sola volta. Synthetic è un canale dedotto da altri client e non aggiunge un totale separato. Codex e SClaw usano analizzatori locali dedicati.

- Per Codex, lo scanner esamina `sessions`, `archived_sessions`, gli archivi compressi e le directory per data migrate. Privilegia i record delle risposte, elimina i duplicati in base all’ID della risposta e ignora le istantanee precedenti nelle conversazioni con record delle risposte. Per le sessioni disponibili solo nel vecchio formato usa `token_count`. Formati misti, ID mancanti o registri danneggiati possono causare omissioni o duplicati.
- I totali comprendono le operazioni registrate di input, output e cache, incluse le attività in background e quelle dei sottoagenti. I token di ragionamento e di cache già inclusi in un totale vengono conteggiati una sola volta. Questi dati descrivono i consumi. Per conoscere gli addebiti effettivi, consulta le fatture del fornitore.
- La cronologia disponibile solo nel cloud, i record di Cursor assenti dalla cache, i campi di consumo mancanti e i file eliminati possono lasciare lacune. Se i dati sono molti, la prima scansione può richiedere tempo. Aspetta che finisca prima di aprire il rapporto.

### Importa dati da un altro strumento

Fornisci data e ora con fuso orario, client, modello e totale dei token già calcolato. Non serve il testo dei messaggi. Aggiungi solo gli eventi che mancano nella scansione. Lo strumento di importazione non può eliminare in modo affidabile i duplicati tra fonti diverse.

Per stimare il costo, aggiungi `tokens` con voci che non si sovrappongano e la cui somma sia `total`. I campi omessi valgono 0. Un totale senza dettagli conta solo per l’utilizzo, senza stima del costo.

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

Usa il primo comando per combinare le fonti o il secondo per usare solo i dati importati.

```sh
node cli.mjs --extra usage.json --out my-year/combined
node cli.mjs --extra usage.json --extra-only --out my-year/import
```

## Note private

Eseguendo `npm start` si generano anche note dai messaggi identificabili come scritti dall’utente in Codex, Claude Code, WorkBuddy, DSH, OpenCode, MiMo Code e SClaw. I client con soli dati di consumo contribuiscono comunque al calendario e ai picchi. Le regole basate sulle parole chiave coprono soprattutto il cinese e l’inglese. Le note automatiche usano argomenti predefiniti, etichette di dettaglio e orari, con una cronologia espandibile quando possibile. Possono classificare erroneamente un’attività.

- Per interpretare un breve messaggio successivo come «continua», lo scanner può usare fino a 12 ore di contesto dello stesso client e della stessa conversazione. Se si supera la mezzanotte, può risalire fino alle 18:00 della sera precedente. Se l’argomento è incerto, il rapporto può mostrare solo l’ora.
- Nel giorno più intenso, ogni messaggio classificabile viene assegnato a un solo argomento. I due argomenti più frequenti descrivono ciò di cui hai parlato. Dal numero di messaggi non si può dedurre quanti token abbia consumato ogni attività.
- I passaggi di consegne tra assistenti e le attività programmate compaiono separatamente quando se ne conoscono gli orari.

### Aggiungi dettagli verificati

Confronta `activity.latestMessage`, `activity.background`, `peak` e `dates[peak]` del JSON completo con i registri locali. Salva una o più note corrispondenti in un file privato come `.local/story.memories.json`. L’esempio seguente è inventato.

```json
{
  "latest": {
    "date": "2026-03-08", "minute": 85, "client": "codex",
    "title": "Gli ultimi pixel",
    "summary": "Il treno superava la banchina. Spostando il segnale di arresto si è fermato sotto il lampione.",
    "steps": [["01:12", "Ho rallentato il treno per capire dove iniziava lo scarto."], ["01:25", "Ho provato il nuovo segnale."]]
  },
  "background": {
    "date": "2026-04-06", "minute": 167, "client": "dsh", "kind": "relay",
    "title": "L’ultimo gruppo di foto",
    "summary": "Un assistente ha passato all’altro l’indice dell’album. Restavano da verificare alcune date.",
    "steps": [["02:47", "Il secondo assistente ha ricevuto l’indice."]]
  },
  "peak": {
    "date": "2026-08-15", "total": 2000000,
    "title": "Un sabato tra le foto",
    "summary": "Ho eliminato i doppioni e verificato l’ora della fotocamera con i biglietti del treno.",
    "steps": [["10:00", "Ho unito le foto duplicate."], ["15:10", "Ho scelto una copertina."]],
    "groups": [["Riordino foto", 1200000], ["Pagine dell’album", 500000]]
  }
}
```

```sh
node cli.mjs --memories .local/story.memories.json --out my-year/with-notes
```

Riutilizza le eventuali opzioni originali `--home` e `--extra`. La CLI si interrompe se la data, il minuto, il client, il tipo di attività in background o il totale di picco non coincidono con la nuova scansione. Non puoi combinare `--memories` e `--no-text`.

- `minute` indica i minuti trascorsi dalla mezzanotte locale. Riserva `latest` ai messaggi diretti dell’utente e `background` agli eventi `relay` o `schedule`. Ricontrolla le vecchie note che contengono `relayed`, elimina quel campo e riclassificale. Nessuna delle due cronologie può proseguire oltre il rispettivo evento. Per gli eventi precedenti alle 05:00, indica gli orari della sera precedente dalle 18:00 in poi usando esattamente il prefisso mostrato in `前晚 22:40`.
- I titoli ammettono fino a 24 caratteri e i riepiloghi fino a 110. Il campo facoltativo `steps` accetta 1–4 voci in ordine temporale strettamente crescente, di massimo 124 caratteri ciascuna. Un picco con passaggi può includere fino a tre gruppi disgiunti in `groups`, con nomi univoci di massimo 20 caratteri. Elimina prima le risposte duplicate, poi riconduci le sottoattività dello stesso giorno alle conversazioni di origine. Lascia senza assegnazione i consumi incerti. La convalida controlla il formato e il totale. Verifica i fatti nei registri originali.
- Le note restano nei file HTML e JSON completi. Le schede, le voci della classifica e i diari VBTI di un solo giorno escludono le note.

## Come leggere i numeri

1 bilione equivale a 1.000 B. B, M e K indicano rispettivamente miliardi, milioni e migliaia. Le classifiche usano i numeri interi esatti.

- **Date**. Si usa il fuso orario del computer. Il rapporto copre il 2026. Ieri indica il giorno precedente alla generazione. Le attività dalle 22:00 alle 04:59 appartengono alla stessa notte, attribuita alla data di inizio. I totali dei token seguono le date di calendario anche a cavallo dell’anno.
- **Modelli**. L’ordine dipende dal numero di token. I nomi identificano le famiglie dei fornitori. La prima e l’ultima versione seguono le date registrate. Se ci sono solo dati giornalieri, non si deduce l’ordine all’interno della giornata. I piani vengono conteggiati separatamente per ogni strumento in base alle etichette dei registri. I giorni con più etichette possono sovrapporsi tra i piani. Apri i dettagli del piano per vedere date e versioni. La costellazione cambia a seconda del modello e alcuni modelli condividono la stessa illustrazione. La galleria in alto a destra copre 14 famiglie e include il ritratto classico di DeepSeek con abito bianco e blu e coda di balena sulla destra. Anche i modelli non riconosciuti rientrano nel conteggio.
- **Testo**. L’analisi usa i messaggi attribuibili all’utente nei sette client citati sopra. I filtri cercano di escludere strumenti, istruzioni inserite automaticamente e agenti. Possono sfuggire ai filtri i contenuti incollati e le automazioni prive di contrassegni. Il rapporto privato conserva il carattere Han più frequente e l’espressione ricorrente composta solo da caratteri Han, con i rispettivi conteggi. Le espressioni comprendono 2–18 caratteri in messaggi di massimo 1.000 caratteri e contano una sola volta per messaggio. Usa `--no-text` per saltare questa analisi.
- **Attività**. Lo scanner le deduce dal primo messaggio riconoscibile in ogni conversazione principale di Codex. Le categorie descrivono l’intento. Per identificare il livello di ragionamento e le modalità di collaborazione servono indicatori espliciti nei turni principali. Le chiamate agli strumenti e i sottoagenti contrassegnati vengono conteggiati separatamente.
- **Messaggi a tarda notte**. L’ordine va dalle 05:00 alle 04:59 del mattino successivo. A parità di orario prevale la data più recente. Sono ammessi solo i messaggi diretti inviati nel 2026 con data e ora registrate. Il rapporto mostra la data effettiva e conta le date di calendario distinte con messaggi tra le 00:00 e le 04:59. Un modello Codex compare solo se i riscontri dello stesso turno concordano. Se manca un messaggio idoneo o si usa `--no-text`, la pagina viene saltata. Gli orari dei consumi non sostituiscono mai quelli dei messaggi.
- **Attività in background**. Questa sezione mostra l’ultimo passaggio di consegne o avvio programmato identificabile. Lo scanner controlla gli indicatori di conversazione, origine e automazione ed esclude dai messaggi diretti le esecuzioni non interattive di Codex exec, quelle senza interfaccia e i sottoagenti. Alcuni strumenti contrassegnano le istruzioni in arrivo come messaggi dell’utente. Lo scanner abbina in memoria le istruzioni inviate da Codex ai messaggi ricevuti in base al client, agli ID di sessione disponibili, all’ordine e a una finestra di dieci minuti. Confronta anche gli argomenti per i messaggi brevi o il testo completo normalizzato per quelli più lunghi. Ogni corrispondenza viene usata una sola volta. Gli ID RPC da soli non bastano. Passaggi di consegne brevi, registri mancanti e altri script possono impedire il rilevamento. Un avvio indica che il lavoro è iniziato, senza garantirne il completamento.
- **Giorni di picco**. I consumi dello stesso modello si sommano tra gli strumenti. Le medie considerano solo i giorni con attività. A parità di valori prevale il giorno o l’ora precedente. Esplora i primi cinque giorni o scegli una data con attività nella mappa di calore per vederne posizione, modelli e strumenti. I grafici orari richiedono che la somma delle ore coincida con il totale giornaliero. Per indicare il modello più usato in un’ora servono dati completi sui modelli di quell’ora. I totali giornalieri esatti e gli orari restano nel rapporto privato e nel JSON completo. Le mappe di calore facoltative delle schede mostrano l’attività relativa.

## Stima del costo equivalente via API in CNY

Entrambi i rapporti stimano i costi alla tariffa base standard delle API usando il catalogo offline di [AgentRates](https://rates.modelcost-ai.com/) (`agentrates@0.3.0`, `2026-12-28.20`) e le componenti di utilizzo registrate. Le scritture in cache seguono la tariffa di breve durata. Il rapporto sui costi distingue mese, giorno, modello, strumento e voce di spesa. Il totale annuo comprende tutto l’utilizzo registrato. Il costo totale include solo l’utilizzo per cui i dati consentono di calcolare il prezzo. I dati aggregati non indicano le condizioni delle singole richieste, quindi si escludono le tariffe per contesti lunghi, fasce orarie e modalità accelerate. Non si sommano gli importi comunicati dagli strumenti né gli abbonamenti. Per gli addebiti effettivi consulta la fattura.

[tasso centrale USD/CNY](https://www1.xinhuanet.com/fortune/20261231/84274289c8bb42bdbfc99fe53ad90667/c.html) · 2026-12-31 · 1 USD = 6.6988 CNY

La cifra principale copre solo i consumi con prezzo noto. Il calcolatore per l’intero anno parte dalla loro tariffa media, che puoi modificare. I consumi senza prezzo potrebbero avere una diversa distribuzione tra modelli e utilizzo della cache.

## Convenienza e abitudini

### Prezzi di listino a parità di utilizzo · Solo su questo dispositivo

Confronta i prezzi di listino in CNY per milione di token in base alla distribuzione del tuo utilizzo a prezzo noto tra input, letture e scritture nella cache e output. Per le scritture si applica la tariffa predefinita di breve durata di ciascun fornitore. Il prezzo non indica la qualità delle risposte.

**Le mie abitudini d’uso** · Giorni di attività · Modelli utilizzati · Quota di utilizzo del modello principale · Quota di utilizzo nel giorno più attivo

**Da provare la prossima volta** · Metti i testi lunghi che riutilizzi all’inizio della richiesta e le istruzioni che cambiano alla fine. La prossima volta confronta la percentuale di riscontri nella cache. Affida a due modelli le stesse attività di un unico tipo. Applica gli stessi criteri di approvazione e annota i tentativi ripetuti e il costo totale.

### [Categoria e complessità delle attività](https://year.modelcost-ai.com/?lang=it#tasks)

Ogni conversazione principale di Codex viene classificata in base alla prima domanda che hai posto in quella conversazione nel corso dell’anno. La complessità viene stimata prima di iniziare, considerando la categoria, il livello di analisi, le fasi, le verifiche, la lunghezza e il codice richiesti. Le regole coprono meglio il cinese e l’inglese.

**Categoria di attività** · Programmazione · Scrittura · Ricerca · Dati · Matematica · Traduzione · Pianificazione · Creazione di contenuti · Assistenza · Operazioni · Ricerca di informazioni · Altro

**Complessità della prima domanda** · Bassa · Media · Alta · Non classificata

I dati di utilizzo e i prezzi di listino raggruppati per conversazione includono solo le voci associabili alla conversazione principale. L’argomento può cambiare in seguito. Le conversazioni con più modelli possono comparire su più righe. Le domande successive e le richieste di rifare il lavoro danno indicazioni sulle tue esigenze.

**[Esecuzione delle attività](https://year.modelcost-ai.com/?lang=it#execution)** · Durata mediana per turno · Chiamate agli strumenti · Errori segnalati esplicitamente dagli strumenti · Turni dei sottoagenti · Passaggi a questo modello

I dati provengono dagli eventi di esecuzione registrati da Codex. La durata può includere i tempi di attesa. La fine di un turno non implica che il lavoro sia stato verificato e approvato. I campi vuoti indicano che i dati non sono sufficienti. Si contano solo i tuoi messaggi successivi al primo nelle conversazioni principali di Codex. Un messaggio può avere più scopi. Chiedere una verifica o dare conferma non dimostra che il lavoro sia stato verificato e approvato.

### [Confronto tra attività simili](https://year.modelcost-ai.com/?lang=it#business)

Modello · Harness · Piano di abbonamento

Si cambia una sola condizione alla volta. Le opzioni sono ordinate per costo crescente per attività approvata, includendo tentativi falliti, abbandonati e ripetuti. Conta come approvazione al primo tentativo solo un’attività che supera subito la verifica. Il confronto riguarda solo i risultati registrati nello stesso gruppo. Cambiare opzione non garantisce gli stessi risultati.

- [Importa i dati di approvazione di ModelCost](../delivery-boards.md) · `--delivery-boards`
- [Rivedi consumi e costi per settimana e per mese](../period-report.md) · `scripts/period-report.mjs`
- [ModelCost Stats · 600 (207 + 393)](../feature-report.md) · `scripts/feature-report.py`
- [OpenCost Stats 0.5.0 · pool-v1](../pool-report.md) · `scripts/pool-report.py`

Genera resoconti settimanali e mensili e previsioni di utilizzo a partire dal report su utilizzo e costi salvato sul dispositivo. Nessun file viene caricato online.

### [Classifica basata sui dati reali della community](https://year.modelcost-ai.com/?lang=it#community)

Per ogni opzione servono almeno 20 attività dello stesso tipo, nello stesso mese e con gli stessi criteri di approvazione, provenienti da almeno 5 fonti. Nessuna fonte può superare il 35% del totale. Sono inclusi solo dati aggregati e verificati della community. Qui trovi solo dati aggregati pubblici. Per vedere come ti posizioni, seleziona «Confronto con gli altri».

**Confronto con gli altri** · Quando sono state classificate almeno 20 prime domande, puoi scegliere se condividere solo tre dati aggregati, ossia il numero di categorie, la percentuale di domande ad alta complessità e la dimensione del campione. Non vengono inviati i nomi delle categorie, le singole attività o le conversazioni. Il confronto include solo le prime domande per cui sono state determinate sia la categoria sia la complessità.

### Costo per attività approvata · Facoltativo

[Importa i dati di approvazione di ModelCost](../modelcost-outcomes.md) · `--outcomes`

Confronta solo i risultati dello stesso gruppo. La spesa totale, inclusi i tentativi falliti e quelli ripetuti, viene divisa per il numero di attività approvate. Interpreta i risultati con cautela se le attività sono meno di 10.

```sh
node cli.mjs --out my-year/with-outcomes --outcomes ../ModelCost/.local/outcomes.json
```

### Come descrivi le attività

Il riepilogo locale comprende fino a 168 campi, inclusi i 12 di base. Il profilo delle prime richieste mostra fino a 10 dimensioni in base ai dati disponibili. L’analisi considera la tua prima richiesta in ogni sessione principale di Codex. Le categorie possono sovrapporsi. Le percentuali includono solo le voci con dati sufficienti.

Fornisci materiali o esempi · Specifichi i passaggi o il loro ordine · Definisci i criteri di approvazione · Delimiti le modifiche · Richiedi conferma prima di procedere o limiti le operazioni · Specifichi il formato di consegna · Chiedi di verificare le fonti · Confronti alternative o valuti pro e contro · Richiedi più cicli di revisione · Consenti decisioni autonome

[Indicatori aggregati in locale](../../src/request-stats.py) · Esporta gli indicatori locali · `modelcost-local-2026.json`

### [Confronto annuale 2026](../../worker/peers.md) · Confronto anonimo

La partecipazione al confronto annuale di ModelCost è volontaria e indipendente dalla classifica annuale pubblica. Vengono inviati solo i dati numerici aggregati che selezioni qui sotto. Non vengono inviati conversazioni, file, account, costi esatti o date.

- Obbligatorio · Giorni di attività · Modelli utilizzati · Quota di utilizzo del modello principale · Quota di utilizzo nel giorno più attivo
- Facoltativo · Percentuale di riscontri nella cache di input · Il tuo prezzo medio + Quota di token di output + Quota di utilizzo a prezzo noto (≥ 90%) · Definisci i criteri di approvazione (%) + Richieste iniziali analizzate (≥ 10)

**Confronto con gli altri → Anteprima dei dati di confronto → Conferma l’invio e confronta**

Ogni indicatore richiede almeno 10 altre voci. Il confronto del prezzo medio include solo le voci con prezzo noto per almeno il 90% dell’utilizzo e con una quota di output nella stessa fascia. Ogni percentuale indica la quota delle altre voci con un valore inferiore al tuo, arrotondata al multiplo di 10 punti percentuali più vicino. Il campione volontario non rappresenta tutti gli utenti. Un valore più alto o più basso non indica un risultato migliore o peggiore.

Partecipa per vedere la tua posizione nel gruppo. Puoi aggiornare o ritirare i dati da questo browser. Se cancelli i dati del sito, perderai le credenziali per gestirli.

Salva il file di confronto · `modelcost-compare-2026.json` · [Gestisci la mia partecipazione](https://year.modelcost-ai.com/?lang=it#peers)

## ModelCost e VBTI

Nella pagina iniziale puoi esplorare un’attività fittizia con i dati sensibili oscurati per capire la differenza tra condividere un’attività per confrontare i costi e tenere un diario privato. Aprire gli esempi, cambiare categoria o salvare un diario non comporta alcun invio di dati.

[ModelCost Stats](https://github.com/Han-1413141/ModelCost/blob/main/modelcost-stats/i18n/README.it.md) 0.5.0 usa `task-features/1.3`. Dei 600 campi, 207 possono basarsi su informazioni disponibili al momento della richiesta. Lo strumento autonomo gestisce anche dati su esecuzione, costi e accettazione del risultato. Per ogni conversazione principale di Codex, Token Year filtra la prima richiesta riconoscibile del 2026 e ne passa a Python fino a 8.192 unità di codice UTF-16 tramite una pipe locale. Conserva il numero di riscontri e di casi valutabili per 12 caratteristiche booleane, il numero di conversazioni e di troncamenti e i dettagli sulle versioni. Le caratteristiche possono sovrapporsi e non dimostrano che l’attività sia riuscita. Il rapporto funziona anche se manca Python o l’analisi fallisce. Con `--no-text` si salta questa fase.

Il sottoinsieme di codice in `src/modelcost_stats/`, distribuito con [licenza MIT](../../public/opencost.LICENSE.txt), viene eseguito in locale. La build del sito esclude Python e le statistiche personali. Per confronti reali, scegli attività di portata simile con criteri di accettazione analoghi e controlla in ModelCost le prove, i costi e le opzioni di condivisione.

Le [regole VBTI](https://github.com/Han-1413141/ModelCost/blob/main/docs/vbti.md) locali utilizzano gli indicatori disponibili su agenti, turni, profondità e strumenti. Per la valutazione completa, visita [VBTI](https://modelcost-ai.com/vbti/test/?lang=it).

Per ricevere un riscontro privato, scegli un giorno e controlla il diario prima di esportarlo. Contiene la data, il fuso orario e le metriche aggregate delle attività di Codex. Le categorie di attività verificate sono facoltative e disattivate per impostazione predefinita. Sono esclusi conversazioni, percorsi, account, ID di sessione, conteggi dei token e importi. Convalida il JSON in locale con `journal-prepare` nel [client ModelCost](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.it.md#contribute). Invia i dati separatamente solo dopo aver confermato l’anteprima e quali dati saranno conservati. La procedura è indipendente dalla classifica.

## Condividi una scheda o partecipa alla classifica

Il file HTML incorpora script e immagini e blocca le richieste di dati in rete. La condivisione è facoltativa.

**Schede.** Apri il menu di condivisione dalla copertina o dall’ultima fermata. Scegli il treno al chiaro di luna o uno dei 14 compagni AI. Se disponibile, viene proposto il personaggio del modello che usi di più. La scelta di un altro personaggio non indica che tu abbia usato quel modello. Le schede mostrano il totale annuo abbreviato, i giorni di attività e un codice QR generato in locale che rimanda solo alla pagina iniziale di Token Year. Puoi aggiungere un modello o una famiglia riconosciuti, le notti di attività e una mappa di calore relativa. Controlla l’anteprima e copia l’immagine per incollarla in WeChat oppure salvala come PNG da 1200 × 1600 pixel. L’invio non è automatico. I ritratti sono soggetti alle condizioni separate per uso non commerciale riportate sotto.

**Classifica.** Aprila dalla copertina del rapporto. Il rapporto passa alla nuova finestra solo i dati aggregati da valutare prima dell’invio. Se i popup sono bloccati, seleziona `token-year-2026.entry.json` sul sito. Il browser legge il file in locale. Solo la conferma invia all’API i dati selezionati.

Per impostazione predefinita sono selezionati il totale annuale esatto dei token, il singolo modello più usato e i relativi token, i giorni di attività e gli eventuali minuti registrati dei turni principali di Codex. I minuti includono le attese e conteggiano separatamente i turni paralleli. Compaiono solo nomi pubblici di modelli o famiglie riconoscibili. Deseleziona modello e attività per condividere solo il totale. Gli aggiornamenti mantengono le scelte precedenti. Date, chat, frasi, prezzi, analisi delle attività, caratteristiche di ModelCost restano fuori dalla classifica.

La classifica ordina le partecipazioni volontarie per token annuali. Per impostazione predefinita, la classifica mostra il tuo pseudonimo e il totale annuo esatto. Il gestore dell’hosting tratta il traffico di rete e l’applicazione non conserva gli indirizzi IP. Non è possibile verificare l’unicità delle iscrizioni per persona o l’esattezza della fatturazione. Usa lo stesso browser per aggiornare o ritirare la tua iscrizione. Cancellando i dati del sito rischi di perdere la credenziale di gestione. Vedi la [guida alla classifica](../../worker/README.md).

### [Mostra GitHub in classifica](../../worker/identity.md) · Facoltativo

Per impostazione predefinita la partecipazione è anonima. Dopo la conferma, chiunque potrà vedere il tuo nome utente GitHub e i tuoi dati in classifica. Puoi nasconderli in qualsiasi momento.

Mostra GitHub in classifica → Accedi a ModelCost → Ricontrolla dopo l’accesso → Conferma la pubblicazione del mio nome utente GitHub

**Nascondi GitHub** · Se nascondi il nome utente, la voce rimane in classifica. Dopo ogni aggiornamento, conferma di nuovo il nome per mostrarlo.

## Sviluppo

```sh
npm test
npm run dev
npm run build
```

Apri `http://127.0.0.1:4326/`. In locale, SQLite esegue in memoria le istruzioni SQL del Worker e i dati vengono azzerati al riavvio. `npm run demo` genera un esempio fittizio sempre uguale. La build verifica Cloudflare Build Output e crea il pacchetto del sito pubblico e del Worker senza pubblicarlo.

Per [ospitare il sito autonomamente](../../worker/README.md), imposta `reportHost` in `public/site.js` con il solo nome host e configura D1 e il namespace per la limitazione delle richieste in `cloudflare.config.ts`. I nomi predefiniti sono `modelcost-token-year` per il Worker e `modelcost-year-2026` per D1. Applica in ordine le migrazioni da `migrations/0001.sql` a `0009.sql`, saltando quelle già applicate. Esegui la build e pubblica con `cf deploy --prebuilt`. Se cambi nome host devi anche rigenerare rapporti e schede da condividere. I file HTML e PNG già creati mantengono la destinazione precedente.

## Riconoscimenti e licenze

Il codice e i paesaggi originali generati con l’AI sono distribuiti con [licenza MIT](../../LICENSE). I materiali di terzi mantengono le proprie condizioni d’uso.

- I ritratti classici provengono dalla [serie AI di ZipZipPipe](https://www.pixiv.net/artworks/148186519) e dal [seguito](https://www.pixiv.net/artworks/150718881). 上善无形 ha ideato il personaggio della balena e [甶丶](https://github.com/lmy414/ai-girl-stickers/issues/35) ha creato il coniglio MiMo. Conserva i crediti e le fonti. Solo per uso non commerciale. Per i singoli permessi, le fonti con trasparenza, la rimozione dello sfondo e la conversione, consulta le [condizioni dei ritratti](../../public/portraits.LICENSE.txt). La licenza MIT non copre questa raccolta.
- La classifica VBTI e le illustrazioni dei personaggi sono opera dei [collaboratori di OpenCost](https://github.com/Han-1413141/ModelCost/tree/6cbcbd219098df8e6e33e016e0a159a131f15448/shared), con [licenza MIT](../../public/opencost.LICENSE.txt).
- [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) fornisce `dist/qrcode.js`, incluso come `public/qrcode.js` con [licenza MIT](../../public/qrcode.LICENSE.txt).
- [Lobe Icons](https://github.com/lobehub/lobe-icons) con [licenza MIT](../../public/icons.LICENSE.txt). I marchi appartengono ai rispettivi titolari.
