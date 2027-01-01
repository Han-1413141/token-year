# Token Year · Українська

<details>
<summary>🌐 Мови (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · **Українська** · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Сайт](https://year.modelcost-ai.com/?lang=uk) · [Вихідний код](https://github.com/Han-1413141/token-year) · [Повний посібник · en](../../README.md) · [Ліцензія · MIT](../../LICENSE)

Token Year перетворює локальну історію ваших сеансів із ШІ на інтерактивний звіт за 2026 рік.

Знайдіть свій найактивніший день, перегляньте активність за годинами й дізнайтеся, які моделі ви використовували найчастіше.

## Швидкий старт

Скористайтеся комп’ютером, на якому зберігаються ваші сеанси. Установіть Git, Node.js 24 і npm. Для необов’язкового аналізу перших запитів потрібен Python 3.11 або новішої версії.

Для встановлення залежностей потрібен доступ до інтернету. Після цього можна створити звіт без підключення до мережі та входу в обліковий запис.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Відкрийте `my-year/token-year-2026.html` у Chrome або Edge. Виберіть день на тепловій карті, щоб переглянути дані за годинами.

Для повторного запуску виберіть іншу папку для результатів. У цьому прикладі аналіз повідомлень пропускається, а події сеансів зчитуються для підрахунку токенів.

```sh
node cli.mjs --out ./my-year/second --no-text
```

## Що враховується

Підсумки охоплюють зафіксоване використання вхідних і вихідних токенів та кешу, зокрема у фонових завданнях. Через видалені файли й сеанси, що зберігаються лише в хмарі, дані можуть бути неповними.

Оцінка вартості API може відрізнятися від суми у вашому рахунку.

## Конфіденційність

Не поширюйте HTML і повний JSON. Якщо вирішите долучитися до рейтингу, перевірте й надішліть лише `my-year/token-year-2026.entry.json`.

## Запит для локального ШІ-помічника

Використовуйте помічника, який залишає вміст файлів і вивід термінала на вашому комп’ютері. Інакше виконайте команди самостійно.

```text
За інструкцією з https://github.com/Han-1413141/token-year створи на моєму комп’ютері звіт Token Year за 2026 рік.
Перевір залежності, без підключення до мережі проскануй локальні сеанси підтримуваних типів і відкрий HTML.
Стисло підсумуй загальну кількість токенів, мій найактивніший день, найуживанішу модель і прогалини в даних.
Нікуди не надсилай мої дані й не долучай мене до рейтингу.
```

## Пов’язаний проєкт

[ModelCost](https://modelcost-ai.com/?lang=uk) · [Вихідний код](https://github.com/Han-1413141/ModelCost)
