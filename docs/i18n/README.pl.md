# Token Year · Polski

<details>
<summary>🌐 Języki (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · **Polski** · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Strona internetowa](https://year.modelcost-ai.com/?lang=pl) · [Kod źródłowy](https://github.com/Han-1413141/token-year) · [Pełna instrukcja · en](../../README.md) · [Licencja · MIT](../../LICENSE)

Token Year tworzy interaktywny raport za 2026 rok na podstawie lokalnej historii sesji AI.

Znajdź dzień największej aktywności, prześledź zużycie godzina po godzinie i zobacz, z których modeli korzystasz najczęściej.

## Szybki start

Użyj komputera, na którym są zapisane sesje. Zainstaluj Git, Node.js 24 i npm. Opcjonalna analiza pierwszych poleceń wymaga Pythona w wersji 3.11 lub nowszej.

Instalacja zależności wymaga połączenia z internetem. Potem możesz wygenerować raport offline bez logowania.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Otwórz `my-year/token-year-2026.html` w Chrome lub Edge. Wybierz dzień na mapie cieplnej, by zobaczyć dane dla poszczególnych godzin.

Przy kolejnym uruchomieniu wybierz nowy katalog wyjściowy. W tym przykładzie pomijamy analizę wiadomości, ale nadal odczytujemy zdarzenia sesji, by policzyć tokeny.

```sh
node cli.mjs --out ./my-year/second --no-text
```

## Co wliczamy

Sumy obejmują zarejestrowane zużycie tokenów wejściowych, wyjściowych i pamięci podręcznej, także podczas pracy w tle. Usunięte pliki i sesje dostępne tylko w chmurze mogą powodować luki w danych.

Szacowany koszt API może się różnić od kwoty na rachunku.

## Prywatność

Zachowaj dla siebie plik HTML i pełny plik JSON. Jeśli chcesz dołączyć do rankingu, sprawdź i prześlij wyłącznie `my-year/token-year-2026.entry.json`.

## Polecenie dla lokalnego asystenta AI

Użyj asystenta, który przechowuje treść plików i wyniki z terminala wyłącznie na Twoim komputerze. W przeciwnym razie wykonaj polecenia samodzielnie.

```text
Zgodnie z instrukcją pod adresem https://github.com/Han-1413141/token-year wygeneruj lokalnie mój raport Token Year za 2026 rok.
Sprawdź zależności, przeskanuj obsługiwane sesje lokalne w trybie offline i otwórz plik HTML.
Podaj łączną liczbę tokenów, dzień największej aktywności i najczęściej używany model.
Wskaż luki w danych.
Nigdzie nie wysyłaj moich danych ani nie dołączaj do rankingu.
```

## Powiązany projekt

[ModelCost](https://modelcost-ai.com/?lang=pl) · [Kod źródłowy](https://github.com/Han-1413141/ModelCost)
