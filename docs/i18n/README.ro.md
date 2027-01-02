# Token Year · Anul tău 2026 alături de AI

<details>
<summary>🌐 Limbi (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · **Română** · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Deschide Token Year](https://year.modelcost-ai.com/?lang=ro) · [ModelCost](https://modelcost-ai.com/?lang=ro) · [ModelCost pe GitHub](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.ro.md)

Până la ce oră ai stat de vorbă cu AI noaptea? În ce zi ai folosit cei mai mulți tokeni și la ce model ai revenit mereu? Token Year transformă istoricul sesiunilor de pe computerul tău într-un raport pentru 2026 pe care îl poți citi offline.

![Un tren în lumina lunii](../../public/art/cover.webp)

Site-ul și raportul offline aleg limba în funcție de preferințele browserului. Alege una dintre cele 39 de limbi și variante regionale din dreapta sus sau adaugă `?lang=en`, `?lang=zh` ori `?lang=ja` la adresa URL. Schimbarea limbii nu necesită o nouă scanare. Notițele tale rămân în limba în care le-ai scris.

<details>
<summary>Primii pași</summary>

Folosește calculatorul pe care sunt stocate sesiunile. Instalează Git, Node.js 24 și npm. Analiza opțională a primelor solicitări necesită Python 3.11 sau o versiune mai nouă.

Ai nevoie de internet pentru a instala dependențele. Apoi poți genera raportul offline, fără autentificare.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Deschide `my-year/token-year-2026.html` în Chrome sau Edge. Selectează o zi pe harta de intensitate pentru a vedea detaliile pe ore.

Aceeași scanare creează și un raport separat de costuri în `my-year/cost-year-2026.html`.

La a doua rulare, alege un alt director pentru rezultate. Acest exemplu omite analiza mesajelor, dar citește în continuare evenimentele sesiunilor pentru a număra tokenurile.

```sh
node cli.mjs --out ./my-year/second --no-text
```

### Ce se ia în calcul

Totalurile includ consumul înregistrat la intrare, la ieșire și în cache, inclusiv pentru activitatea din fundal. Fișierele șterse și sesiunile păstrate doar în cloud pot lăsa goluri în date.

Costul API estimat poate diferi de suma facturată.

### Clasament

`my-year/token-year-2026.entry.json` · Doar totalurile anuale, pe model și de activitate eligibile pentru clasamentul opțional

### Instrucțiuni pentru un asistent AI

```text
Urmează ghidul de la https://github.com/Han-1413141/token-year pentru a-mi genera local raportul Token Year pentru 2026.
Verifică dependențele, scanează offline sesiunile locale compatibile și deschide fișierul token-year-2026.html.
Prezintă-mi pe scurt numărul total de tokenuri, ziua cea mai aglomerată, modelul cel mai folosit și ce date lipsesc.
Generează token-year-2026.html și cost-year-2026.html într-o singură scanare. Dă-mi linkuri locale pe care să pot face clic pentru a deschide ambele rapoarte.
Eu decid dacă particip la clasament.
```

</details>

## Generează raportul

**Copiază invitația** · [Deschide pe computer](https://year.modelcost-ai.com/?lang=ro#generate)

Poți vedea mai întâi un exemplu. Trimite-ți acest link, apoi deschide-l pe computerul pe care ai salvat istoricul.

Descarcă sau clonează [Token Year](https://github.com/Han-1413141/token-year) pe computerul unde se află istoricul sesiunilor. Deschide directorul proiectului într-un terminal. Folosește Node.js 24 și npm. Analiza opțională a primelor solicitări folosește Python 3.11+ și biblioteca standard. Instalarea dependențelor necesită acces la internet. Generarea raportului citește jurnalele locale direct din locația lor, funcționează offline și nu necesită autentificare.

```sh
npm ci
npm start
```

Deschide `my-year/token-year-2026.html` în Chrome sau Edge. Folosește tastele săgeată sau stațiile din partea de jos pentru a trece de la un capitol la altul. Dă clic pe un număr de tokeni pentru a vedea valoarea exactă. Mută focalizarea pe harta termică și folosește săgețile pentru a naviga între date. Dă clic pe o zi activă sau apasă Enter pentru detalii, apoi mută cursorul pe grafic sau folosește săgețile stânga și dreapta pentru a explora fiecare oră.

| Fișier în `my-year/` | Conținut |
| --- | --- |
| `token-year-2026.html` | Raport de utilizare · Raport interactiv autonom · Opțional (`--outcomes`) · Cheltuieli totale · Cost pe sarcină acceptată |
| `cost-year-2026.html` | Estimarea costurilor anuale · AgentRates · Opțional (`--outcomes`) · Cheltuieli totale · Cost pe sarcină acceptată |
| `token-year-2026.json` | Statistici complete și notițe private |
| `token-year-2026.entry.json` | Doar totalurile anuale, pe model și de activitate eligibile pentru clasamentul opțional |
| `modelcost-summary.json` | 789 de câmpuri în 31 de secțiuni · Rezumate ale sarcinilor fără date de identificare · Python 3.11+ |
| `modelcost-summary.local.jsonl` | Toate rezumatele și componentele sarcinilor · Doar pentru uz local, nu încărca fișierul |

**Istoricul utilizării modelelor** · Raport anual de consum de tokenuri + Raport anual de costuri

Modele　/　Prima utilizare　/　Ultima utilizare　/　Zile cu date　/　Consum de tokenuri　/　Cost estimat

Zilele cu activitate înregistrată sunt evidențiate. Orele sunt afișate în fusul orar local din momentul generării raportului.

Alege un director de ieșire nou la fiecare rulare. Interfața CLI împiedică suprascrierea rapoartelor existente.

```sh
node cli.mjs --out ./my-year/second --no-text
node cli.mjs --home /path/to/profile --out ./my-year/another
```

În mod implicit, scanerul folosește directorul tău personal și ține cont de `CODEX_HOME` pentru Codex. Folosește `--home` pentru a selecta un profil existent. Folosește `--no-text` pentru a omite analiza mesajelor, inclusiv numărul de caractere, expresiile, categoriile primelor solicitări și indicatorii aferenți din jurnal. Numărarea tokenilor necesită în continuare interpretarea evenimentelor din sesiuni.

### Partajează statistici despre sarcinile de IA

[600 de câmpuri de bază + 189 câmpuri suplimentare.](../../docs/research-fields.csv)

În mod implicit, raportul anual generează pe dispozitivul tău un rezumat cu 789 de câmpuri. Nu trebuie să rulezi altă comandă. Fiecare sesiune principală eligibilă din jurnalele locale Codex și Claude Code se numără o singură dată. Crearea fișierului `modelcost-summary.json` necesită Python 3.11 sau o versiune ulterioară și cel puțin 10 sesiuni eligibile. Dacă folosești `--no-text` sau `--extra-only`, rezumatul este omis.

În oricare dintre cele două rapoarte, apasă pe „[Previzualizează 789 de câmpuri](https://year.modelcost-ai.com/research/?lang=ro)”. Dacă previzualizarea este goală, alege `modelcost-summary.json` din dosarul raportului. Extinde „Cere unui agent să verifice trimiterea datelor” pentru a copia instrucțiunile de verificare. Verifică datele JSON.

- **Ce se trimite** · Tipul datelor de intrare, categoria sarcinii, complexitatea estimată inițial și familia modelului, precum și totaluri pe intervale pentru apelurile de instrumente, reîncercări, consum, cost, acceptare și alți indicatori. Statisticile includ și totaluri pe intervale pentru codurile publice de versiune ale modelelor care au putut fi identificate. Statisticile includ totaluri pe intervale pentru subtipurile de sarcini, structurile de cod și denumirile recunoscute ale API-urilor publice. Numele funcțiilor și ale variabilelor definite în proiect nu sunt trimise. **Vor fi trimise și rezumatele fără date de identificare pe care le păstrezi în previzualizare.**
- **Ce rămâne pe dispozitiv** · Conversațiile, codul, căile către fișiere, cheile API, conturile, identificatorii de sesiune, datele și orele exacte, facturile detaliate, înregistrările individuale ale sarcinilor și raportul anual complet. Nu lipi conversații, cod, chei secrete, căi de fișiere, linkuri sau date de cont. Verificarea automată poate omite informații sensibile.

Fiecare grup are cel puțin 10 înregistrări. Valorile sunt împărțite pe intervale. Numărul de înregistrări din fiecare grup și din fiecare interval se rotunjește în jos la un multiplu de 5. Numerele mai mici de 5 sunt ascunse. `[]` indică date lipsă sau un prag neatins.

În v2, câmpul opțional `group.links` păstrează cele 789 de coloane și adaugă frecvențele pentru 16 perechi prestabilite de indicatori de cost, proces și rezultat. Dispozitivul numără doar combinațiile cu ambele valori înregistrate pentru aceeași sarcină. În fiecare grup păstrează combinațiile cu cel puțin 5 cazuri și rotunjește numărul în jos la un multiplu de 5. Nu trimite sume facturate individual sau ID-uri de sarcini și nu asociază frecvențele cu anumite rezumate. Fișierele mai vechi rămân valabile.

**Rezumate ale sarcinilor fără date de identificare** · token-year pregătește schițe pe dispozitivul tău cu formulări prestabilite în chineză, fără a cita textul original. Fiecare sarcină sau sesiune principală inclusă primește un rezumat propriu, chiar dacă textul coincide cu al altuia. Rezumatele sunt asociate numai cu grupurile statistice, fără legături cu conturile de utilizator, ID-urile sarcinilor sau datele fiecărei sarcini. Le poți rescrie în limba ta.

Schițele descriu obiectivul concret, cerințele ulterioare și momentele decisive. Ele disting rezultatul ultimei operațiuni de predare și de evaluarea independentă. Nu reproduc comenzi, căi, identificatori sau fragmente din rapoarte ori jurnale.

Componentele identificabile au rezumate separate pe care le poți elimina (`units`, 1–64 de intrări a câte 4–300 de caractere). Apelurile instrumentelor nu creează sarcini. Costul și acceptarea finală se numără o singură dată pentru sarcina principală.

Descrie clar obiectivul sarcinii, constrângerile, pașii urmați și rezultatele verificării. Precizează ordinea în care ai folosit instrumentele, ce nu a funcționat, cum ai remediat problema, dacă rezultatul a fost acceptat și ce a urmat. Recitește fiecare rezumat și elimină numele persoanelor, clienților și proiectelor interne, precum și detaliile care ar putea permite identificarea acestora.

**Adaugă un rezultat** · Test de acceptare / Utilizarea rezultatului · Opțiunile tale sunt adăugate în chineză la acest rezumat ca declarație personală. Nu modifică statisticile de cost sau rezultatele verificărilor independente de acceptare.

Fiecare rezumat trebuie să aibă între 12 și 900 de caractere de text simplu, pe un singur rând. Numărul rezumatelor păstrate este vizibil și poate depăși cu cel mult 4 numărul rotunjit al sarcinilor din grup. Statisticile grupate pot ocupa cel mult 256 KiB. Serverul verifică fiecare trimitere nouă și o comprimă cu gzip înainte de a o salva. [v2 `briefs` · JSON (UTF-8) ≤ 8 MiB](../research.md#data-sources-and-limits)

`modelcost-summary.local.jsonl` păstrează toate rezumatele pe dispozitiv. Nu încărca acest fișier. Sub 10 înregistrări nu se pregătește nicio trimitere. Peste 8 MiB se includ numai statisticile.

În previzualizare poți edita, elimina sau adăuga rezumate. După ce le verifici pe rând, confirmă o singură dată pentru a trimite statisticile grupate împreună cu textele păstrate către ModelCost pentru cercetare nepublică.

☐ Am verificat toate rezumatele care urmează să fie trimise și confirm că nu conțin informații sensibile. → **Confirmă și trimite**

**Elimină toate rezumatele** · Poți trimite și doar statisticile grupate. Dacă elimini toate rezumatele, nu se va trimite niciun text.

Trimiterea datelor este voluntară. Datele nu sunt publicate și poziția ta în clasamentul anual nu se schimbă. Acest browser păstrează pe dispozitiv amprenta digitală a datelor JSON trimise și o cheie aleatorie. Dacă reîncerci să trimiți același conținut, se folosește aceeași cheie. Păstrează datele site-ului în acest browser pentru a vedea ultima confirmare de primire.

### Copiază aceste instrucțiuni într-un asistent AI

> Confidențialitatea pe primul loc: generează rapoartele local. Poți descărca cod public și dependențe. Verifică mai întâi ce trimite programul. Nu încărca și nu lipi în chat conversații, jurnale, chei, consum, costuri sau rapoarte. Omite încărcările opționale și continuă local. Dacă trimiterea este obligatorie sau conținutul e neclar, nu executa acel pas și explică de ce. Dacă datele au fost trimise, oprește-te imediat și indică doar tipurile de date și destinațiile cunoscute.
>
> Folosește https://github.com/Han-1413141/token-year pentru a genera rapoartele mele anuale de consum de tokeni și de costuri pentru 2026. Urmează instrucțiunile din README pentru a configura Node.js 24 și, opțional, Python 3.11+. Rulează node cli.mjs, adună sesiunile și arhivele din toate instrumentele de IA disponibile și elimină duplicatele. Salvează cele două rapoarte în format HTML, statisticile în format JSON și fișierul token-year-2026.entry.json. Rezumă consumul meu total, cum s-a schimbat în timp modul în care am folosit modelele și ce abonamente apar în înregistrări. Arată-mi la ce am lucrat și ce model am folosit cel mai mult în ziua cea mai aglomerată, precum și vârful de activitate de ieri. Spune-mi data și ora mesajului trimis de mine la cea mai târzie oră din zi și la ce lucram atunci. Prezintă separat transferurile între asistenți și sarcinile programate. Pe baza contextului, folosește --memories și un dosar nou pentru a adăuga scurte însemnări despre sarcini. Analizează și expresiile pe care le folosesc des, cum formulez prima întrebare, intensitatea raționamentului și profilul meu VBTI. Estimează costurile în yuani chinezești pe baza tarifelor publice AgentRates. Deschide ambele rapoarte și dă-mi linkurile locale către token-year-2026.html și cost-year-2026.html. Eu decid dacă apar în clasament.

## Ce poate vedea scanerul

[Tokscale](https://github.com/junhoyeo/tokscale) 4.30.0 funcționează offline pentru clienți precum Claude Code, OpenCode, DeepSeek Harness, Cursor, Gemini CLI, Copilot, Antigravity, Qwen, Kimi, Trae și WorkBuddy. Pentru fiecare zi se compară datele agregate zilnic și pe ore, iar consumul se numără o singură dată. Synthetic este un canal dedus din datele altor clienți și nu adaugă un total separat. Codex și SClaw folosesc analizoare locale dedicate.

- Pentru Codex se scanează `sessions`, `archived_sessions`, arhivele comprimate și directoarele migrate organizate pe date. Scanerul preferă înregistrările răspunsurilor, elimină duplicatele după ID-ul răspunsului și omite instantaneele mai vechi din conversațiile care au răspunsuri înregistrate. Pentru sesiunile exclusiv în format vechi folosește `token_count`. Formatele mixte, ID-urile lipsă sau jurnalele deteriorate pot duce la omisiuni ori duplicate.
- Totalurile includ activitatea înregistrată la intrare, la ieșire și în cache, inclusiv lucrul în fundal și activitatea subagenților. Tokenii de raționament și cei din cache deja incluși într-un total se numără o singură dată. Aceste date reflectă consumul înregistrat. Pentru sumele facturate efectiv, consultă facturile furnizorilor.
- Istoricul disponibil doar în cloud, înregistrările Cursor care nu se află în cache, câmpurile de consum lipsă și fișierele șterse pot lăsa goluri. Prima scanare poate dura mai mult dacă ai multe date. Așteaptă să se termine înainte de a deschide raportul.

### Importă date din alt instrument

Furnizează un marcaj temporal cu fus orar, clientul, modelul și totalul de tokeni calculat în prealabil. Nu este nevoie de textul mesajelor. Adaugă doar evenimentele care lipsesc din scanare. Importatorul nu poate elimina în mod fiabil duplicatele dintre surse.

Pentru estimarea costului, adaugă `tokens` cu valori care nu se suprapun și a căror sumă este `total`. Câmpurile omise au valoarea 0. Un total fără detalii contează doar la utilizare, fără estimarea costului.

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

Folosește prima comandă pentru a combina sursele sau a doua pentru a utiliza doar datele importate.

```sh
node cli.mjs --extra usage.json --out my-year/combined
node cli.mjs --extra usage.json --extra-only --out my-year/import
```

## Notițe private

Comanda `npm start` creează și notițe din mesajele care pot fi identificate ca aparținând utilizatorului în Codex, Claude Code, WorkBuddy, DSH, OpenCode, MiMo Code și SClaw. Clienții care furnizează doar date de consum contribuie în continuare la calendar și la calculul vârfurilor. Regulile bazate pe cuvinte-cheie acoperă în principal chineza și engleza. Notițele automate folosesc subiecte predefinite, etichete pentru detalii și ore, cu o cronologie extensibilă când este posibil. Uneori pot clasifica greșit o sarcină.

- Pentru un mesaj scurt precum „continuă”, scanerul poate folosi până la 12 ore de context din același client și aceeași conversație. Dacă trece de miezul nopții, poate reveni cel mult până la ora 18:00 din seara precedentă. Dacă subiectul este neclar, raportul poate afișa doar ora.
- În ziua cea mai aglomerată, fiecare mesaj clasificabil contribuie la un singur subiect. Cele 2 subiecte cele mai frecvente descriu ce ai discutat. Numărul mesajelor nu indică câți tokeni a consumat fiecare sarcină.
- Transferurile între asistenți și activitățile programate apar separat când se cunosc orele lor.

### Adaugă detalii verificate

Compară `activity.latestMessage`, `activity.background`, `peak` și `dates[peak]` din fișierul JSON complet cu înregistrările locale. Salvează una sau mai multe notițe corespunzătoare într-un fișier privat precum `.local/story.memories.json`. Exemplul de mai jos este fictiv.

```json
{
  "latest": {
    "date": "2026-03-08", "minute": 85, "client": "codex",
    "title": "Ultimii câțiva pixeli",
    "summary": "Trenul depășea peronul. Am mutat reperul de oprire și trenul s-a oprit sub felinar.",
    "steps": [["01:12", "Am încetinit trenul ca să văd de unde apare abaterea."], ["01:25", "Am testat noul reper."]]
  },
  "background": {
    "date": "2026-04-06", "minute": 167, "client": "dsh", "kind": "relay",
    "title": "Ultimul lot de poze",
    "summary": "Un asistent i-a predat celuilalt indexul albumului. Mai erau câteva date de verificat.",
    "steps": [["02:47", "Al doilea asistent a primit indexul."]]
  },
  "peak": {
    "date": "2026-08-15", "total": 2000000,
    "title": "O sâmbătă cu fotografii",
    "summary": "Am șters dublurile și am verificat ceasul aparatului foto folosind biletele de tren.",
    "steps": [["10:00", "Am comasat fotografiile duplicate."], ["15:10", "Am ales coperta."]],
    "groups": [["Sortarea pozelor", 1200000], ["Paginile albumului", 500000]]
  }
}
```

```sh
node cli.mjs --memories .local/story.memories.json --out my-year/with-notes
```

Refolosește opțiunile `--home` și `--extra` folosite inițial, dacă este cazul. CLI se oprește dacă data, minutul, clientul, tipul activității în fundal sau totalul de vârf nu corespund noii scanări. Nu poți combina `--memories` cu `--no-text`.

- `minute` indică numărul de minute de la miezul nopții, ora locală. Folosește `latest` doar pentru mesajele introduse direct de utilizator și `background` pentru un eveniment de tip `relay` sau `schedule`. Verifică din nou notițele vechi care conțin `relayed`, elimină acel câmp și reclasifică notițele. Niciuna dintre cronologii nu poate depăși momentul evenimentului asociat. Pentru evenimentele de dinainte de 05:00, folosește exact prefixul din `前晚 22:40` pentru seara precedentă începând de la 18:00.
- Titlurile pot avea cel mult 24 de caractere, iar rezumatele 110. Câmpul opțional `steps` acceptă 1–4 intrări în ordine cronologică strict crescătoare, fiecare de cel mult 124 de caractere. Un vârf cu pași poate include până la 3 grupuri disjuncte în `groups`, cu nume unice de cel mult 20 de caractere. Elimină mai întâi răspunsurile duplicate, apoi identifică firele de conversație din care provin subsarcinile din aceeași zi. Lasă neatribuit consumul incert. Validarea verifică formatul și totalul. Verifică faptele în înregistrările originale.
- Notițele rămân în fișierele HTML și JSON complete. Cardurile, înscrierile în clasament și jurnalele VBTI pentru o zi nu includ notițele.

## Cum interpretezi cifrele

1 bilion înseamnă 1 000 B. B, M și K înseamnă miliarde, milioane și mii. Clasamentele folosesc numerele întregi exacte.

- **Datele calendaristice** respectă fusul orar al computerului tău. Raportul acoperă anul 2026. Ieri înseamnă ziua dinaintea generării raportului. Activitatea dintre 22:00 și 04:59 aparține unei singure nopți, atribuite datei la care începe. Totalurile de tokeni urmează datele calendaristice inclusiv la trecerea dintre ani.
- **Modelele** sunt ordonate după numărul de tokeni. Numele determină familia furnizorului. Prima și ultima versiune se stabilesc după datele înregistrate. Din înregistrările zilnice singure nu se deduce ordinea în cadrul aceleiași zile. Abonamentele sunt contabilizate separat pentru fiecare instrument, pe baza etichetelor din jurnale. Zilele cu mai multe etichete pot apărea la mai multe abonamente. Deschide detaliile abonamentului pentru a vedea datele și versiunile. Constelația se schimbă în funcție de model, iar unele modele folosesc aceeași ilustrație. Galeria din dreapta sus acoperă 14 familii, inclusiv portretul clasic DeepSeek în rochie alb-albastră, cu o coadă de balenă în dreapta. Și modelele nerecunoscute intră în total.
- **Analiza textului** folosește mesajele identificabile ale utilizatorului din cei 7 clienți de mai sus. Filtrele încearcă să excludă instrumentele, instrucțiunile injectate și agenții. Materialele lipite și automatizările nemarcate pot trece de filtre. Raportul privat păstrează cel mai frecvent caracter Han și expresia recurentă formată exclusiv din caractere Han, împreună cu numărul lor de apariții. Expresiile au 2–18 caractere, provin din mesaje de până la 1 000 de caractere și se numără o singură dată pe mesaj. Folosește `--no-text` pentru a omite analiza.
- **Sarcinile** se deduc din primul mesaj identificabil din fiecare fir principal Codex. Categoriile descriu intenția. Efortul de raționament și modurile de colaborare necesită marcaje explicite în rundele principale. Apelurile de instrumente și subagenții marcați se numără separat.
- **Mesajele trimise târziu în noapte** sunt ordonate în intervalul dintre 05:00 și 04:59 dimineața următoare. La egalitate are prioritate data mai recentă. Se iau în considerare doar mesajele trimise direct în 2026 care au marcaj temporal. Raportul arată data reală și numără zilele calendaristice distincte cu mesaje între 00:00 și 04:59. Un model Codex apare doar când dovezile din aceeași rundă concordă. Dacă nu există un mesaj eligibil sau folosești `--no-text`, pagina este omisă. Marcajele temporale ale consumului nu înlocuiesc niciodată mesajele.
- **Activitatea în fundal** arată cel mai recent transfer sau declanșator programat care poate fi identificat. Scanerul verifică marcajele firului de conversație, ale originii și ale automatizării. Exclude din mesajele directe execuțiile neinteractive Codex exec, rulările fără interfață și subagenții. Unele instrumente marchează instrucțiunile primite drept mesaje ale utilizatorului. Scanerul asociază în memorie instrucțiunile trimise de Codex cu mesajele primite, ținând cont de client, ID-urile de sesiune disponibile, ordine și un interval de 10 minute. Compară argumentele pentru mesaje scurte și textul integral normalizat pentru cele mai lungi. Fiecare potrivire se folosește o singură dată. ID-urile RPC singure nu sunt suficiente. Transferurile scurte, jurnalele lipsă și alte scripturi pot împiedica detectarea. Un declanșator arată că activitatea a început, fără să garanteze finalizarea.
- **Zilele de vârf** cumulează consumul aceluiași model din toate instrumentele. Mediile includ doar zilele active. La egalitate au prioritate zilele sau orele mai timpurii. Explorează primele 5 zile sau alege orice zi activă pe harta termică pentru a vedea poziția în clasament, modelele și instrumentele. Graficele orare apar doar dacă suma valorilor orare coincide cu totalul zilnic. Pentru a identifica modelul dominant al unei ore sunt necesare date complete despre modele în ora respectivă. Totalurile zilnice exacte și orele rămân în raportul privat și în fișierul JSON complet. Hărțile termice opționale de pe carduri arată activitatea relativă.

## Valoarea estimată prin API în CNY

Ambele rapoarte estimează costurile la tariful API standard de bază, din catalogul offline [AgentRates](https://rates.modelcost-ai.com/) (`agentrates@0.3.0`, `2026-12-28.20`) și componentele de utilizare înregistrate. Scrierile în cache folosesc tariful pe termen scurt. Raportul de costuri grupează sumele pe luni, zile, modele, instrumente și tipuri de cost. Totalul anual include întreaga utilizare înregistrată. Costul total include doar utilizarea pentru care există suficiente date pentru calcularea prețului. Totalurile nu indică condițiile fiecărei cereri, deci se exclud tarifele pentru context lung, intervale orare și procesare accelerată. Nu se adaugă sumele raportate de instrumente sau abonamentele. Verifică factura pentru costurile reale.

[cursul mediu USD/CNY](https://www1.xinhuanet.com/fortune/20261231/84274289c8bb42bdbfc99fe53ad90667/c.html) · 2026-12-31 · 1 USD = 6.6988 CNY

Cifra principală acoperă doar consumul pentru care se cunosc prețurile. Calculatorul pentru întregul an pornește de la tariful mediu al acestui consum, pe care îl poți modifica. Consumul fără preț cunoscut poate avea o altă distribuție pe modele sau un alt grad de utilizare a cache-ului.

## Raport calitate-preț și obiceiuri

### Clasament după prețul de listă la același consum · Doar pe acest dispozitiv

Comparăm prețurile de listă în CNY pe milion de tokeni, păstrând proporțiile consumului cu preț cunoscut pentru intrare, citire din cache, scriere în cache și ieșire. Pentru scriere folosim tariful standard al fiecărui furnizor pentru stocare pe termen scurt. Prețul nu indică nivelul calitativ al răspunsurilor.

**Obiceiurile mele de utilizare** · Zile active · Număr de modele folosite · Ponderea modelului cel mai folosit în consum · Ponderea zilei cu cel mai mare consum

**Ce poți încerca data viitoare** · Pune materialele lungi pe care le refolosești la începutul cererii și cerințele care se schimbă la final. Compară apoi procentul de tokeni găsiți în cache. Dă ambelor modele aceleași câteva sarcini de același tip. Folosește criterii de acceptare identice și notează numărul de reluări și costul total.

### [Categorii și complexitatea sarcinilor](https://year.modelcost-ai.com/?lang=ro#tasks)

Fiecare conversație principală din Codex este clasificată după prima întrebare pe care ai pus-o în acea conversație în anul analizat. Complexitatea se estimează înainte de începerea sarcinii, în funcție de categorie, profunzimea analizei, etapele de lucru, verificările necesare, lungimea textului și cod. Regulile acoperă mai bine întrebările în chineză și engleză.

**Categoria sarcinii** · Programare · Redactare · Cercetare · Date · Matematică · Traducere · Planificare · Creație · Asistență · Operațiuni · Căutare de informații · Altele

**Complexitatea primei întrebări** · Scăzută · Medie · Ridicată · Neclasificată

Calculul consumului și al costului la prețurile de listă pe conversație include doar înregistrările care pot fi asociate conversației principale. Subiectul se poate schimba ulterior. O conversație în care ai folosit mai multe modele poate apărea pe mai multe rânduri. Întrebările suplimentare și cererile de refacere oferă indicii despre nevoile tale.

**[Executarea sarcinilor](https://year.modelcost-ai.com/?lang=ro#execution)** · Durata mediană pe rundă · Apeluri de instrumente · Erori raportate de instrumente · Runde ale subagenților · Treceri la acest model

Datele provin din evenimentele înregistrate de Codex în timpul executării. Durata poate include timpul de așteptare. Încheierea unei runde nu înseamnă că rezultatul a fost acceptat. Câmpurile goale indică date insuficiente. Se iau în calcul doar mesajele tale de după primul mesaj din conversațiile principale din Codex. Un mesaj poate avea mai multe scopuri. O cerere de verificare sau o confirmare nu dovedește că rezultatul a fost acceptat.

### [Comparația sarcinilor similare](https://year.modelcost-ai.com/?lang=ro#business)

Model · Harness · Abonament

La fiecare comparație se schimbă o singură condiție. Variantele sunt ordonate crescător după costul per sarcină acceptată. Costul include încercările eșuate, abandonate și repetate. Acceptarea din prima presupune ca rezultatul să fie acceptat la prima încercare. Se compară doar rezultatele înregistrate în același grup. Schimbarea variantei nu garantează același rezultat.

- [Importă datele de acceptare din ModelCost](../delivery-boards.md) · `--delivery-boards`
- [Verifică utilizarea și costurile pe săptămâni și luni](../period-report.md) · `scripts/period-report.mjs`
- [ModelCost Stats · 600 (207 + 393)](../feature-report.md) · `scripts/feature-report.py`
- [OpenCost Stats 0.5.0 · pool-v1](../pool-report.md) · `scripts/pool-report.py`

Generează rapoarte săptămânale și lunare și o prognoză de utilizare pe baza raportului de utilizare și costuri de pe dispozitiv. Fișierul nu este încărcat pe server.

### [Clasamentul testelor din comunitate](https://year.modelcost-ai.com/?lang=ro#community)

Pentru fiecare opțiune sunt necesare cel puțin 20 de sarcini de același tip, din aceeași lună, cu aceleași criterii de acceptare și din cel puțin 5 surse. Nicio sursă nu poate furniza mai mult de 35% din sarcini. Sunt afișate doar date agregate și verificate din comunitate. Aici sunt afișate doar date agregate publice. Pentru a vedea unde te situezi, selectează „Comparație cu alți utilizatori”.

**Comparație cu alți utilizatori** · După evaluarea a cel puțin 20 de întrebări inițiale, poți alege să trimiți doar 3 valori agregate. Acestea sunt numărul de categorii, ponderea întrebărilor cu complexitate ridicată și mărimea eșantionului. Nu se trimit denumirile categoriilor, sarcinile propriu-zise sau conversațiile. În comparație intră doar întrebările inițiale pentru care s-au putut identifica atât categoria, cât și complexitatea.

### Cost pe sarcină acceptată · Opțional

[Importă datele de acceptare din ModelCost](../modelcost-outcomes.md) · `--outcomes`

Compară doar în cadrul aceluiași grup. Împărțim costul total, inclusiv costul încercărilor eșuate și al reluărilor, la numărul de sarcini acceptate. Interpretează cu prudență rezultatele pentru mai puțin de 10 sarcini.

```sh
node cli.mjs --out my-year/with-outcomes --outcomes ../ModelCost/.local/outcomes.json
```

### Cum descrii sarcinile

Rezumatul local include până la 168 de câmpuri, dintre care 12 sunt de bază. Profilul primelor solicitări arată până la 10 dimensiuni, în funcție de datele disponibile. Analizăm prima ta cerere din fiecare sesiune principală Codex. Categoriile se pot suprapune. Pentru fiecare procent luăm în calcul doar înregistrările cu date suficiente.

Oferi materiale sau exemple · Precizezi pașii sau ordinea lor · Stabilești criterii clare de acceptare · Limitezi amploarea modificărilor · Ceri confirmare prealabilă sau restricționezi acțiunile · Specifici formatul de livrare · Ceri verificarea surselor · Compari soluții sau cântărești avantajele și dezavantajele · Ceri mai multe runde de revizuire · Permiți decizii autonome

[Caracteristici agregate local](../../src/request-stats.py) · Exportă indicatorii locali · `modelcost-local-2026.json`

### [Comparație anuală 2026](../../worker/peers.md) · Comparație anonimă

Participarea la comparația anuală ModelCost este voluntară și independentă de clasamentul anual public. Se încarcă doar cifrele agregate selectate mai jos. Nu se trimit conversații, fișiere, date de cont, costuri exacte sau date calendaristice.

- Obligatoriu · Zile active · Număr de modele folosite · Ponderea modelului cel mai folosit în consum · Ponderea zilei cu cel mai mare consum
- Opțional · Procentul de tokeni de intrare găsiți în cache · Prețul tău mediu + Ponderea tokenilor de ieșire + Ponderea consumului cu preț cunoscut (≥ 90%) · Stabilești criterii clare de acceptare (%) + Primele cereri analizate (≥ 10)

**Comparație cu alți utilizatori → Previzualizează datele de comparat → Confirmă încărcarea și compară**

Pentru fiecare indicator sunt necesare cel puțin 10 alte înregistrări. Comparăm prețul mediu doar pentru înregistrările în care cel puțin 90% din consum are un preț cunoscut, iar ponderea tokenilor de ieșire se află în același interval. Fiecare procent arată în câte dintre celelalte înregistrări valoarea indicatorului este mai mică decât a ta. Procentele se rotunjesc la cel mai apropiat multiplu de 10 puncte procentuale. Eșantionul de voluntari nu este reprezentativ pentru toți utilizatorii. O valoare mai mare sau mai mică nu înseamnă un rezultat mai bun sau mai slab.

După ce participi, îți poți vedea poziția în grup. Poți actualiza sau retrage datele în acest browser. Dacă ștergi datele site-ului, pierzi accesul la gestionarea înregistrării.

Salvează fișierul de comparație · `modelcost-compare-2026.json` · [Gestionează înregistrarea pentru comparație](https://year.modelcost-ai.com/?lang=ro#peers)

## ModelCost și VBTI

Explorează pe pagina principală o sarcină fictivă cu date sensibile mascate pentru a vedea diferența dintre partajarea unei sarcini în scopul comparării costurilor și un jurnal privat. Deschiderea exemplelor, schimbarea categoriilor și salvarea unui jurnal nu trimit date.

[ModelCost Stats](https://github.com/Han-1413141/ModelCost/blob/main/modelcost-stats/i18n/README.ro.md) 0.5.0 folosește `task-features/1.3`. Dintre cele 600 de câmpuri, 207 pot folosi dovezi disponibile la momentul solicitării. Instrumentul autonom prelucrează și date despre execuție, cost și acceptare. Pentru fiecare conversație principală Codex, după filtrare, Token Year transmite către Python printr-un canal local cel mult 8 192 de unități de cod UTF-16 din prima solicitare identificabilă din 2026. Păstrează numărul de potriviri și de cazuri eligibile pentru 12 caracteristici booleene, numărul de conversații și de trunchieri și detaliile versiunii. Caracteristicile se pot suprapune și nu pot demonstra reușita. Raportul funcționează chiar dacă Python lipsește sau analiza eșuează. `--no-text` omite această etapă.

Subsetul [sub licență MIT](../../public/opencost.LICENSE.txt) din `src/modelcost_stats/` rulează local. Versiunea compilată a site-ului exclude Python și statisticile personale. Pentru comparații reale, alege sarcini cu o amploare și criterii de acceptare similare și examinează dovezile, costurile și opțiunile de partajare în ModelCost.

[Regulile VBTI](https://github.com/Han-1413141/ModelCost/blob/main/docs/vbti.md) locale folosesc indiciile disponibile despre agenți, runde, profunzime și instrumente. Pentru evaluarea completă, vizitează [VBTI](https://modelcost-ai.com/vbti/test/?lang=ro).

Pentru feedback privat, selectează o zi și verifică jurnalul înainte de export. Acesta conține data, fusul orar și indicatori agregați ai activității Codex. Categoriile verificate de sarcini sunt opționale și dezactivate implicit. Sunt excluse conversațiile, căile, conturile, ID-urile de sesiune, numărul de tokeni și sumele de bani. Validează local fișierul JSON cu `journal-prepare` din [clientul ModelCost](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.ro.md#contribute). Trimite-l separat doar după ce confirmi previzualizarea și ce date vor fi stocate. Procedura este independentă de clasament.

## Distribuie un card sau înscrie-te în clasament

Fișierul HTML include scripturile și imaginile și blochează cererile de date prin rețea. Partajarea este opțională.

**Carduri.** Deschide meniul de partajare de pe copertă sau de la ultima stație. Alege trenul în lumina lunii sau unul dintre cei 14 însoțitori AI. Când este disponibil, însoțitorul implicit corespunde modelului tău cel mai folosit. Alegerea altui personaj nu spune nimic despre consumul tău. Cardurile afișează totalul anual în formă prescurtată, numărul zilelor active și un cod QR generat local care duce doar la pagina principală Token Year. Poți opta pentru afișarea unui model sau a unei familii recunoscute, a nopților active și a unei hărți termice a activității relative. Verifică previzualizarea, apoi copiază imaginea pentru a o lipi în WeChat sau salveaz-o ca PNG de 1200 × 1600. Nimic nu se trimite automat. Portretele au condiții separate de utilizare necomercială, descrise mai jos.

**Clasament.** Deschide-l de pe coperta raportului. Raportul transmite noii ferestre doar datele agregate propuse pentru înscriere, ca să le poți verifica. Dacă ferestrele pop-up sunt blocate, selectează `token-year-2026.entry.json` pe site. Browserul citește fișierul local. Datele selectate ajung la API doar după confirmarea ta.

Selecția implicită include numărul anual exact de tokeni, modelul individual cel mai folosit și numărul său de tokeni, zilele active și minutele înregistrate pentru rundele principale Codex, dacă există. Minutele includ așteptarea, iar rundele paralele se numără separat. Apar doar denumirile publice ale modelelor sau familiile identificabile. Debifează modelul și activitatea pentru a partaja doar totalul. Opțiunile se păstrează la actualizare. Datele calendaristice, conversațiile, expresiile, prețurile, analiza sarcinilor, caracteristicile ModelCost nu apar în clasament.

Clasamentul ordonează înscrierile voluntare după consumul anual de tokeni. În mod implicit, clasamentul afișează pseudonimul și totalul anual exact. Furnizorul de găzduire gestionează traficul de rețea, iar aplicația nu stochează adrese IP. Nu se poate verifica dacă fiecare persoană s-a înscris o singură dată sau dacă datele corespund facturării. Folosește același browser pentru a actualiza sau retrage înscrierea. Dacă ștergi datele site-ului, poți pierde cheia de administrare a înscrierii. Vezi [ghidul clasamentului](../../worker/README.md).

### [Afișează numele de pe GitHub în clasament](../../worker/identity.md) · Opțional

În mod implicit, participi anonim. După confirmare, oricine îți poate vedea numele de utilizator GitHub și datele din clasament. Poți dezactiva afișarea oricând.

Afișează numele de pe GitHub în clasament → Autentifică-te în ModelCost → Verifică din nou după autentificare → Confirmă publicarea numelui de utilizator GitHub

**Ascunde numele de pe GitHub** · Dacă ascunzi numele de utilizator, înscrierea rămâne în clasament. După o actualizare, confirmă din nou numele pentru a-l afișa.

## Dezvoltare

```sh
npm test
npm run dev
npm run build
```

Deschide `http://127.0.0.1:4326/`. Mediul local de dezvoltare execută instrucțiunile SQL ale Worker-ului în memorie cu SQLite și se resetează la repornire. `npm run demo` generează un exemplu fictiv fix. Procesul de compilare validează Cloudflare Build Output și împachetează site-ul public și Worker-ul fără a le publica.

Pentru [găzduirea pe infrastructura proprie](../../worker/README.md), setează `reportHost` în `public/site.js` doar la numele gazdei tale și configurează D1 și spațiul de nume pentru limitarea frecvenței cererilor în `cloudflare.config.ts`. Valorile implicite sunt `modelcost-token-year` pentru Worker și `modelcost-year-2026` pentru D1. Aplică în ordine migrările de la `migrations/0001.sql` până la `0009.sql`, omițându-le pe cele deja aplicate. Compilează proiectul, apoi publică-l cu `cf deploy --prebuilt`. Schimbarea numelui gazdei necesită și regenerarea rapoartelor și a cardurilor de partajare. Fișierele HTML și PNG existente păstrează vechea destinație.

## Mulțumiri și licențe

Codul și peisajele originale generate cu AI sunt disponibile sub [licența MIT](../../LICENSE). Materialele terților își păstrează propriile condiții de utilizare.

- Portretele clasice provin din [seria AI a lui ZipZipPipe](https://www.pixiv.net/artworks/148186519) și [continuarea acesteia](https://www.pixiv.net/artworks/150718881). 上善无形 a conceput personajul balenei, iar [甶丶](https://github.com/lmy414/ai-girl-stickers/issues/35) a creat iepurele MiMo. Păstrează mențiunile de autor și sursele. Se permite doar utilizarea necomercială. Consultă [condițiile de utilizare a portretelor](../../public/portraits.LICENSE.txt) pentru permisiunile individuale, sursele cu fundal transparent, eliminarea fundalului și conversie. Licența MIT nu acoperă această colecție.
- Clasamentul VBTI și ilustrațiile personajelor au fost realizate de [contribuitorii OpenCost](https://github.com/Han-1413141/ModelCost/tree/6cbcbd219098df8e6e33e016e0a159a131f15448/shared) și sunt disponibile sub [licența MIT](../../public/opencost.LICENSE.txt).
- [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) furnizează `dist/qrcode.js` sub numele `public/qrcode.js`, sub [licența MIT](../../public/qrcode.LICENSE.txt).
- [Lobe Icons](https://github.com/lobehub/lobe-icons) este disponibil sub [licența MIT](../../public/icons.LICENSE.txt). Mărcile comerciale aparțin deținătorilor respectivi.
