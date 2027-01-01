# Token Year · Русский

<details>
<summary>🌐 Языки (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · **Русский** · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Сайт](https://year.modelcost-ai.com/?lang=ru) · [Исходный код](https://github.com/Han-1413141/token-year) · [Полное руководство · en](../../README.md) · [Лицензия · MIT](../../LICENSE)

Token Year превращает локальную историю сеансов ИИ в интерактивный отчёт за 2026 год.

Найдите самый активный день, изучите расход по часам и узнайте, какими моделями вы пользовались чаще всего.

## Быстрый старт

Работайте на компьютере, где хранятся ваши сеансы. Установите Git, Node.js 24 и npm. Для необязательного анализа первых запросов нужен Python 3.11 или новее.

Для установки зависимостей нужен интернет. Затем можно создать отчёт без подключения к сети и входа в аккаунт.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Откройте `my-year/token-year-2026.html` в Chrome или Edge. Выберите день на тепловой карте, чтобы посмотреть данные по часам.

Для повторного запуска выберите новую папку для результатов. В этом примере анализ сообщений пропускается, но программа по-прежнему читает события сеансов для подсчёта токенов.

```sh
node cli.mjs --out ./my-year/second --no-text
```

## Что учитывается

В итогах учтены зарегистрированные входные и выходные токены и использование кеша, в том числе при фоновой работе. Из-за удалённых файлов и сеансов, доступных только в облаке, данные могут быть неполными.

Расчётная стоимость API может отличаться от суммы в счёте.

## Конфиденциальность

Не публикуйте HTML и полный JSON. Если решите участвовать в рейтинге, проверьте и отправьте только `my-year/token-year-2026.entry.json`.

## Запрос для локального ИИ-помощника

Используйте помощника, который оставляет содержимое файлов и вывод терминала на вашем компьютере. В противном случае выполните команды самостоятельно.

```text
Следуя руководству по адресу https://github.com/Han-1413141/token-year, создай на моём компьютере отчёт Token Year за 2026 год.
Проверь зависимости, без подключения к сети найди и обработай поддерживаемые локальные сеансы и открой HTML.
Укажи общее число токенов, самый активный день, самую популярную у меня модель и пробелы в данных.
Никуда не отправляй мои данные и не включай меня в рейтинг.
```

## Связанный проект

[ModelCost](https://modelcost-ai.com/?lang=ru) · [Исходный код](https://github.com/Han-1413141/ModelCost)
