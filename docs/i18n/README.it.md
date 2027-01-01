# Token Year · Italiano

<details>
<summary>🌐 Lingue (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · **Italiano** · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Sito web](https://year.modelcost-ai.com/?lang=it) · [Codice sorgente](https://github.com/Han-1413141/token-year) · [Guida completa · en](../../README.md) · [Licenza · MIT](../../LICENSE)

Token Year trasforma la cronologia locale delle tue sessioni con l’IA in un resoconto interattivo del 2026.

Scopri il giorno di maggiore attività, esplora i consumi ora per ora e guarda quali modelli hai usato di più.

## Guida rapida

Usa il computer su cui sono salvate le sessioni. Installa Git, Node.js 24 e npm. L’analisi facoltativa delle richieste iniziali richiede Python 3.11 o versioni successive.

Per installare le dipendenze serve una connessione a Internet. Poi puoi generare il resoconto offline senza effettuare l’accesso.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Apri `my-year/token-year-2026.html` in Chrome o Edge. Seleziona un giorno sulla mappa di calore per esplorare le singole ore.

Per una seconda esecuzione, scegli una nuova cartella di destinazione. Questo esempio salta l’analisi dei messaggi ma legge gli eventi delle sessioni per contare i token.

```sh
node cli.mjs --out ./my-year/second --no-text
```

## Cosa viene conteggiato

I totali comprendono i consumi registrati per input, output e cache, anche per le attività in background. I file eliminati e le sessioni salvate solo nel cloud possono lasciare lacune nei dati.

La stima dei costi API può differire dall’importo in fattura.

## Privacy

Mantieni privati il file HTML e il JSON completo. Se decidi di partecipare alla classifica, controlla e invia solo `my-year/token-year-2026.entry.json`.

## Prompt per un assistente IA locale

Usa un assistente che mantenga sul tuo computer il contenuto dei file e l’output del terminale. Altrimenti esegui i comandi in autonomia.

```text
Segui la guida disponibile su https://github.com/Han-1413141/token-year per generare in locale il mio resoconto Token Year del 2026.
Verifica le dipendenze, analizza offline le sessioni locali supportate e apri il file HTML.
Riassumi il totale dei token, il giorno di maggiore attività, il modello più usato e le eventuali lacune nei dati.
Non inviare i miei dati a nessuno e non iscrivermi alla classifica.
```

## Progetto correlato

[ModelCost](https://modelcost-ai.com/?lang=it) · [Codice sorgente](https://github.com/Han-1413141/ModelCost)
