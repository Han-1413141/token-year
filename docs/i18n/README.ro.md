# Token Year · Română

<details>
<summary>🌐 Limbi (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · **Română** · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Site web](https://year.modelcost-ai.com/?lang=ro) · [Cod sursă](https://github.com/Han-1413141/token-year) · [Ghid complet · en](../../README.md) · [Licență · MIT](../../LICENSE)

Token Year transformă istoricul sesiunilor AI de pe dispozitivul tău într-un raport interactiv pentru 2026.

Descoperă care a fost cea mai aglomerată zi, explorează consumul pe ore și vezi ce modele ai folosit cel mai des.

## Primii pași

Folosește calculatorul pe care sunt stocate sesiunile. Instalează Git, Node.js 24 și npm. Analiza opțională a primelor solicitări necesită Python 3.11 sau o versiune mai nouă.

Ai nevoie de internet pentru a instala dependențele. Apoi poți genera raportul offline, fără autentificare.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Deschide `my-year/token-year-2026.html` în Chrome sau Edge. Selectează o zi pe harta de intensitate pentru a vedea detaliile pe ore.

La a doua rulare, alege un alt director pentru rezultate. Acest exemplu omite analiza mesajelor, dar citește în continuare evenimentele sesiunilor pentru a număra tokenurile.

```sh
node cli.mjs --out ./my-year/second --no-text
```

## Ce se ia în calcul

Totalurile includ consumul înregistrat la intrare, la ieșire și în cache, inclusiv pentru activitatea din fundal. Fișierele șterse și sesiunile păstrate doar în cloud pot lăsa goluri în date.

Costul API estimat poate diferi de suma facturată.

## Confidențialitate

Păstrează confidențiale fișierul HTML și fișierul JSON complet. Dacă alegi să participi la clasament, verifică și trimite doar `my-year/token-year-2026.entry.json`.

## Instrucțiuni pentru un asistent AI local

Folosește un asistent care păstrează pe calculatorul tău conținutul fișierelor și rezultatele din terminal. În caz contrar, rulează chiar tu comenzile.

```text
Urmează ghidul de la https://github.com/Han-1413141/token-year pentru a-mi genera local raportul Token Year pentru 2026.
Verifică dependențele, scanează offline sesiunile locale compatibile și deschide fișierul HTML.
Prezintă-mi pe scurt numărul total de tokenuri, ziua cea mai aglomerată, modelul cel mai folosit și ce date lipsesc.
Nu trimite datele mele nicăieri și nu mă înscrie în clasament.
```

## Proiect asociat

[ModelCost](https://modelcost-ai.com/?lang=ro) · [Cod sursă](https://github.com/Han-1413141/ModelCost)
