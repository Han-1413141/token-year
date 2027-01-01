# Token Year · ಕನ್ನಡ

<details>
<summary>🌐 ಭಾಷೆಗಳು (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · **ಕನ್ನಡ** · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[ಜಾಲತಾಣ](https://year.modelcost-ai.com/?lang=kn) · [ಮೂಲ ಕೋಡ್](https://github.com/Han-1413141/token-year) · [ಸಂಪೂರ್ಣ ಮಾರ್ಗದರ್ಶಿ · en](../../README.md) · [ಪರವಾನಗಿ · MIT](../../LICENSE)

Token Year ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿರುವ AI ಸೆಷನ್‌ಗಳ ಇತಿಹಾಸದಿಂದ 2026ರ ಸಂವಾದಾತ್ಮಕ ವರದಿಯನ್ನು ರಚಿಸುತ್ತದೆ.

ನೀವು ಹೆಚ್ಚು ಕೆಲಸ ಮಾಡಿದ ದಿನವನ್ನು ಹುಡುಕಿ, ಗಂಟೆವಾರು ಬಳಕೆಯನ್ನು ನೋಡಿ ಮತ್ತು ಹೆಚ್ಚು ಬಳಸಿದ ಮಾದರಿಗಳನ್ನು ತಿಳಿಯಿರಿ.

## ಆರಂಭಿಸುವುದು ಹೇಗೆ

ನಿಮ್ಮ ಸೆಷನ್‌ಗಳು ಸಂಗ್ರಹವಾಗಿರುವ ಕಂಪ್ಯೂಟರ್ ಬಳಸಿ. Git, Node.js 24 ಮತ್ತು npm ಸ್ಥಾಪಿಸಿ. ಮೊದಲ ವಿನಂತಿಗಳ ಐಚ್ಛಿಕ ವಿಶ್ಲೇಷಣೆಗೆ Python 3.11 ಅಥವಾ ನಂತರದ ಆವೃತ್ತಿ ಬೇಕು.

ಅಗತ್ಯ ಪ್ಯಾಕೇಜ್‌ಗಳನ್ನು ಸ್ಥಾಪಿಸಲು ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಬೇಕು. ನಂತರ ಸೈನ್ ಇನ್ ಮಾಡದೆ ಆಫ್‌ಲೈನ್‌ನಲ್ಲೇ ವರದಿ ರಚಿಸಬಹುದು.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Chrome ಅಥವಾ Edge ನಲ್ಲಿ `my-year/token-year-2026.html` ತೆರೆಯಿರಿ. ಪ್ರತಿ ಗಂಟೆಯ ವಿವರ ನೋಡಲು ಹೀಟ್‌ಮ್ಯಾಪ್‌ನಲ್ಲಿ ದಿನವೊಂದನ್ನು ಆಯ್ಕೆಮಾಡಿ.

ಎರಡನೇ ಬಾರಿ ಚಲಾಯಿಸಲು ಹೊಸ ಔಟ್‌ಪುಟ್ ಫೋಲ್ಡರ್ ಆಯ್ಕೆಮಾಡಿ. ಈ ಉದಾಹರಣೆಯಲ್ಲಿ ಸಂದೇಶಗಳನ್ನು ವಿಶ್ಲೇಷಿಸುವುದಿಲ್ಲ. ಟೋಕನ್ ಎಣಿಸಲು ಸೆಷನ್‌ನ ಘಟನೆಗಳನ್ನು ಓದಲಾಗುತ್ತದೆ.

```sh
node cli.mjs --out ./my-year/second --no-text
```

## ಏನೇನು ಲೆಕ್ಕಕ್ಕೆ ಬರುತ್ತದೆ

ಹಿನ್ನೆಲೆ ಕೆಲಸವೂ ಸೇರಿದಂತೆ ದಾಖಲಾದ ಇನ್‌ಪುಟ್, ಔಟ್‌ಪುಟ್ ಮತ್ತು ಕ್ಯಾಶ್ ಬಳಕೆ ಒಟ್ಟು ಲೆಕ್ಕಕ್ಕೆ ಸೇರುತ್ತದೆ. ಅಳಿಸಿದ ಫೈಲ್‌ಗಳು ಮತ್ತು ಕ್ಲೌಡ್‌ನಲ್ಲಿ ಮಾತ್ರ ಇರುವ ಸೆಷನ್‌ಗಳಿಂದ ಕೆಲವು ವಿವರಗಳು ತಪ್ಪಿಹೋಗಬಹುದು.

ಅಂದಾಜು API ವೆಚ್ಚವು ನಿಮ್ಮ ಬಿಲ್‌ಗಿಂತ ಭಿನ್ನವಾಗಿರಬಹುದು.

## ಗೌಪ್ಯತೆ

HTML ಮತ್ತು ಸಂಪೂರ್ಣ JSON ಅನ್ನು ಖಾಸಗಿಯಾಗಿಡಿ. ಶ್ರೇಯಾಂಕ ಪಟ್ಟಿಗೆ ಸೇರಲು ಬಯಸಿದರೆ `my-year/token-year-2026.entry.json` ಮಾತ್ರ ಪರಿಶೀಲಿಸಿ ಸಲ್ಲಿಸಿ.

## ಸ್ಥಳೀಯ AI ಸಹಾಯಕಕ್ಕೆ ಸೂಚನೆ

ಫೈಲ್‌ಗಳ ವಿಷಯ ಮತ್ತು ಟರ್ಮಿನಲ್‌ನ ಫಲಿತಾಂಶಗಳನ್ನು ನಿಮ್ಮ ಕಂಪ್ಯೂಟರ್‌ನಲ್ಲೇ ಇರಿಸುವ ಸಹಾಯಕವನ್ನು ಬಳಸಿ. ಇಲ್ಲದಿದ್ದರೆ ಆಜ್ಞೆಗಳನ್ನು ನೀವೇ ಚಲಾಯಿಸಿ.

```text
https://github.com/Han-1413141/token-year ನಲ್ಲಿನ ಮಾರ್ಗದರ್ಶಿಯಂತೆ ನನ್ನ 2026ರ Token Year ವರದಿಯನ್ನು ಸ್ಥಳೀಯವಾಗಿ ರಚಿಸು.
ಅಗತ್ಯ ಪ್ಯಾಕೇಜ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, ಬೆಂಬಲಿತ ಸ್ಥಳೀಯ ಸೆಷನ್‌ಗಳನ್ನು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ HTML ತೆರೆಯು.
ಒಟ್ಟು ಟೋಕನ್‌ಗಳು, ನಾನು ಹೆಚ್ಚು ಕೆಲಸ ಮಾಡಿದ ದಿನ, ಹೆಚ್ಚು ಬಳಸಿದ ಮಾದರಿ ಮತ್ತು ಲೆಕ್ಕಕ್ಕೆ ಸಿಗದ ವಿವರಗಳ ಸಾರಾಂಶ ನೀಡು.
ನನ್ನ ಡೇಟಾವನ್ನು ಎಲ್ಲಿಗೂ ಕಳುಹಿಸಬೇಡ ಅಥವಾ ಶ್ರೇಯಾಂಕ ಪಟ್ಟಿಗೆ ಸೇರಬೇಡ.
```

## ಸಂಬಂಧಿತ ಯೋಜನೆ

[ModelCost](https://modelcost-ai.com/?lang=kn) · [ಮೂಲ ಕೋಡ್](https://github.com/Han-1413141/ModelCost)
