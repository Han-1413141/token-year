# Token Year · ગુજરાતી

<details>
<summary>🌐 ભાષાઓ (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · **ગુજરાતી** · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[વેબસાઇટ](https://year.modelcost-ai.com/?lang=gu) · [સોર્સ કોડ](https://github.com/Han-1413141/token-year) · [સંપૂર્ણ માર્ગદર્શિકા · en](../../README.md) · [લાઇસન્સ · MIT](../../LICENSE)

Token Year તમારા કમ્પ્યુટર પરના AI સત્રોના ઇતિહાસમાંથી 2026નો ઇન્ટરેક્ટિવ અહેવાલ બનાવે છે.

તમારો સૌથી વ્યસ્ત દિવસ શોધો, કલાકવાર વપરાશ તપાસો અને તમે કયાં મૉડલ સૌથી વધુ વાપર્યાં તે જુઓ.

## ઝડપી શરૂઆત

તમારાં સત્રો જે કમ્પ્યુટર પર સાચવેલાં છે તેનો ઉપયોગ કરો. Git, Node.js 24 અને npm ઇન્સ્ટૉલ કરો. પહેલી વિનંતીઓનું વૈકલ્પિક વિશ્લેષણ કરવા Python 3.11 કે તે પછીનું વર્ઝન જરૂરી છે.

જરૂરી પૅકેજ ઇન્સ્ટૉલ કરવા ઇન્ટરનેટ જોઈએ. પછી તમે સાઇન ઇન કર્યા વિના ઑફલાઇન અહેવાલ બનાવી શકો છો.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Chrome કે Edgeમાં `my-year/token-year-2026.html` ખોલો. કલાકવાર વિગતો જોવા હીટમૅપ પર કોઈ દિવસ પસંદ કરો.

ફરી ચલાવતી વખતે આઉટપુટ માટે નવી ડિરેક્ટરી પસંદ કરો. આ ઉદાહરણમાં સંદેશાઓનું વિશ્લેષણ થતું નથી, પણ ટોકન ગણવા સત્રની ઘટનાઓ વાંચવામાં આવે છે.

```sh
node cli.mjs --out ./my-year/second --no-text
```

## શું ગણાય છે

કુલ વપરાશમાં પૃષ્ઠભૂમિમાં થયેલા કામ સહિત નોંધાયેલ ઇનપુટ, આઉટપુટ અને કૅશનો વપરાશ ગણાય છે. કાઢી નાખેલી ફાઇલો અને માત્ર ક્લાઉડ પરનાં સત્રોને કારણે કેટલીક માહિતી ખૂટી શકે છે.

APIનો અંદાજિત ખર્ચ તમારા બિલથી અલગ હોઈ શકે છે.

## ગોપનીયતા

HTML અને સંપૂર્ણ JSON ખાનગી રાખો. જો તમે લીડરબોર્ડમાં જોડાવાનું પસંદ કરો તો માત્ર `my-year/token-year-2026.entry.json` તપાસીને સબમિટ કરો.

## સ્થાનિક AI સહાયક માટે પ્રોમ્પ્ટ

ફાઇલોની સામગ્રી અને ટર્મિનલનું આઉટપુટ તમારા કમ્પ્યુટર પર જ રાખે એવો સહાયક વાપરો. અન્યથા આદેશો જાતે ચલાવો.

```text
https://github.com/Han-1413141/token-year પરની માર્ગદર્શિકા પ્રમાણે મારો 2026નો Token Year અહેવાલ મારા કમ્પ્યુટર પર બનાવો.
જરૂરી પૅકેજ તપાસો, સપોર્ટ ધરાવતાં સ્થાનિક સત્રો ઑફલાઇન સ્કૅન કરો અને HTML ખોલો.
કુલ ટોકન, મારો સૌથી વ્યસ્ત દિવસ, સૌથી વધુ વપરાયેલું મૉડલ અને અહેવાલમાં રહી ગયેલી માહિતીનો સાર આપો.
મારો ડેટા ક્યાંય મોકલશો નહીં કે લીડરબોર્ડમાં જોડાશો નહીં.
```

## સંબંધિત પ્રોજેક્ટ

[ModelCost](https://modelcost-ai.com/?lang=gu) · [સોર્સ કોડ](https://github.com/Han-1413141/ModelCost)
