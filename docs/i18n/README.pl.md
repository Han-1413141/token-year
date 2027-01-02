# Token Year · Twój rok 2026 z AI

<details>
<summary>🌐 Języki (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · **Polski** · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Otwórz Token Year](https://year.modelcost-ai.com/?lang=pl) · [ModelCost](https://modelcost-ai.com/?lang=pl) · [ModelCost na GitHubie](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.pl.md)

Do której w nocy trwały Twoje rozmowy z AI? Którego dnia zużycie tokenów było największe i do którego modelu najczęściej zdarzało Ci się wracać? Token Year tworzy z historii sesji na komputerze raport za 2026 rok, który możesz przeczytać offline.

![Pociąg w świetle księżyca](../../public/art/cover.webp)

Witryna i raport offline wybierają język na podstawie ustawień przeglądarki. W prawym górnym rogu możesz wybrać jeden z 39 języków i wariantów regionalnych lub dodać do adresu URL `?lang=en`, `?lang=zh` albo `?lang=ja`. Zmiana języka nie wymaga ponownego skanowania. Twoje notatki pozostają w oryginalnym języku.

<details>
<summary>Szybki start</summary>

Użyj komputera, na którym są zapisane sesje. Zainstaluj Git, Node.js 24 i npm. Opcjonalna analiza pierwszych poleceń wymaga Pythona w wersji 3.11 lub nowszej.

Instalacja zależności wymaga połączenia z internetem. Potem możesz wygenerować raport offline bez logowania.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Otwórz `my-year/token-year-2026.html` w Chrome lub Edge. Wybierz dzień na mapie cieplnej, by zobaczyć dane dla poszczególnych godzin.

To samo skanowanie tworzy też osobny raport kosztów w pliku `my-year/cost-year-2026.html`.

Przy kolejnym uruchomieniu wybierz nowy katalog wyjściowy. W tym przykładzie pomijamy analizę wiadomości, ale nadal odczytujemy zdarzenia sesji, by policzyć tokeny.

```sh
node cli.mjs --out ./my-year/second --no-text
```

### Co wliczamy

Sumy obejmują zarejestrowane zużycie tokenów wejściowych, wyjściowych i pamięci podręcznej, także podczas pracy w tle. Usunięte pliki i sesje dostępne tylko w chmurze mogą powodować luki w danych.

Szacowany koszt API może się różnić od kwoty na rachunku.

### Ranking

`my-year/token-year-2026.entry.json` · Wyłącznie roczne sumy i zbiorcze dane o modelach i aktywności, które można zgłosić do opcjonalnego rankingu

### Polecenie dla asystenta AI

```text
Zgodnie z instrukcją pod adresem https://github.com/Han-1413141/token-year wygeneruj lokalnie mój raport Token Year za 2026 rok.
Sprawdź zależności, przeskanuj obsługiwane sesje lokalne w trybie offline i otwórz plik token-year-2026.html.
Podaj łączną liczbę tokenów, dzień największej aktywności i najczęściej używany model.
Wskaż luki w danych.
Wygeneruj token-year-2026.html i cost-year-2026.html podczas jednego skanowania. Podaj mi klikalne lokalne linki do obu raportów.
Samodzielnie zdecyduję, czy dołączyć do rankingu.
```

</details>

## Wygeneruj raport

**Kopiuj treść zaproszenia** · [Otwórz na komputerze](https://year.modelcost-ai.com/?lang=pl#generate)

Możesz najpierw zobaczyć przykład. Wyślij sobie ten link i otwórz go na komputerze z zapisaną historią.

Na komputerze z historią sesji pobierz lub sklonuj repozytorium [Token Year](https://github.com/Han-1413141/token-year). Otwórz katalog projektu w terminalu. Użyj Node.js 24 i npm. Opcjonalna analiza pierwszych próśb korzysta z Pythona 3.11+ i jego biblioteki standardowej. Instalacja zależności wymaga dostępu do internetu. Generowanie raportu odbywa się offline, bez logowania, a program odczytuje lokalne dzienniki bezpośrednio z ich lokalizacji.

```sh
npm ci
npm start
```

Otwórz `my-year/token-year-2026.html` w Chrome lub Edge. Przechodź między rozdziałami za pomocą klawiszy strzałek lub przystanków u dołu strony. Kliknij liczbę tokenów, aby zobaczyć dokładną wartość. Ustaw fokus na mapie cieplnej i przechodź między datami za pomocą strzałek. Kliknij aktywny dzień lub naciśnij Enter, aby zobaczyć szczegóły. Następnie wskaż miejsce na wykresie lub użyj strzałek w lewo i w prawo, aby sprawdzić poszczególne godziny.

| Plik w katalogu `my-year/` | Zawartość |
| --- | --- |
| `token-year-2026.html` | Raport użycia · Samodzielny raport interaktywny · Opcjonalnie (`--outcomes`) · Łączne wydatki · Koszt zaakceptowanego zadania |
| `cost-year-2026.html` | Szacunkowe koszty roczne · AgentRates · Opcjonalnie (`--outcomes`) · Łączne wydatki · Koszt zaakceptowanego zadania |
| `token-year-2026.json` | Pełne statystyki i prywatne notatki |
| `token-year-2026.entry.json` | Wyłącznie roczne sumy i zbiorcze dane o modelach i aktywności, które można zgłosić do opcjonalnego rankingu |
| `modelcost-summary.json` | 789 pól w 31 sekcjach · Podsumowania zadań bez danych identyfikujących · Python 3.11+ |
| `modelcost-summary.local.jsonl` | Wszystkie podsumowania i części zadań · Tylko lokalnie, nie przesyłaj |

**Historia użycia modeli** · Roczne zużycie tokenów + Roczny raport kosztów

Modele　/　Pierwsze użycie　/　Ostatnie użycie　/　Dni z danymi　/　Zużycie tokenów　/　Szacunkowy koszt

Wyróżniono dni, w których korzystano z modelu. Godziny podano według lokalnej strefy czasowej obowiązującej w chwili utworzenia raportu.

Przy każdym uruchomieniu wybierz nowy katalog wyjściowy. CLI chroni istniejące raporty przed nadpisaniem.

```sh
node cli.mjs --out ./my-year/second --no-text
node cli.mjs --home /path/to/profile --out ./my-year/another
```

Domyślnie skaner korzysta z katalogu domowego, a w przypadku Codex uwzględnia `CODEX_HOME`. Opcja `--home` pozwala wybrać istniejący profil. Użyj `--no-text`, aby pominąć analizę wiadomości, w tym liczenie znaków, analizę fraz, kategoryzację pierwszych próśb i powiązane wskaźniki dziennika. Liczenie tokenów nadal wymaga odczytu struktury zdarzeń sesji.

### Udostępnij statystyki zadań AI

[Pola podstawowe (600) + pola dodatkowe (189).](../../docs/research-fields.csv)

Podczas tworzenia podsumowania roku domyślnie powstaje lokalne zestawienie 789 pól statystycznych. Nie trzeba uruchamiać dodatkowego polecenia. Każda kwalifikująca się sesja główna w lokalnych dziennikach Codex i Claude Code liczy się raz. Utworzenie pliku `modelcost-summary.json` wymaga Pythona w wersji 3.11 lub nowszej i co najmniej 10 takich sesji. Użycie `--no-text` lub `--extra-only` pomija ten krok.

W dowolnym z obu raportów kliknij „[Podgląd 789 pól](https://year.modelcost-ai.com/research/?lang=pl)”. Jeśli podgląd jest pusty, wybierz `modelcost-summary.json` z folderu raportu. Rozwiń „Zleć agentowi audyt wysyłki”, aby skopiować instrukcje audytu. Sprawdź dane JSON.

- **Co zostanie wysłane** · Typ danych wejściowych, kategoria zadania, wstępnie oszacowana złożoność i rodzina modeli oraz liczebności w przedziałach dotyczących m.in. wywołań narzędzi, ponownych prób, zużycia, kosztów i akceptacji wyników. Statystyki obejmują też liczebności w przedziałach dla rozpoznanych publicznych identyfikatorów wersji modeli. Statystyki obejmują liczebności w przedziałach dla podtypów zadań, struktur kodu i rozpoznanych nazw publicznych interfejsów API. Nazwy funkcji i zmiennych zdefiniowanych w samym projekcie nie są wysyłane. **Wysłane zostaną również pozostawione w podglądzie podsumowania zadań bez danych identyfikujących.**
- **Co zostaje na urządzeniu** · Rozmowy, kod, ścieżki plików, klucze API, konta, identyfikatory sesji, dokładne znaczniki czasu, poszczególne pozycje rozliczeń, pojedyncze zadania i pełne podsumowanie roku. Nie wklejaj rozmów, kodu, tajnych kluczy, ścieżek, linków ani danych kont. Automatyczna kontrola może przeoczyć informacje poufne.

Każda grupa zawiera co najmniej 10 rekordów. Wartości dzielimy na przedziały. Liczebność grup i liczbę rekordów w każdym przedziale zaokrąglamy w dół do wielokrotności 5. Ukrywamy liczebności poniżej 5. Zapis `[]` oznacza brak danych lub nieosiągnięcie progu.

W v2 pozostaje 789 kolumn. Opcjonalne pole `group.links` zawiera liczebności kombinacji dla 16 ustalonych par wskaźników kosztów, przebiegu pracy i wyników. Urządzenie zlicza tylko te kombinacje, dla których obie wartości zapisano dla tego samego zadania. W każdej grupie zachowuje kombinacje występujące co najmniej 5 razy, a liczebności zaokrągla w dół do wielokrotności 5. Dane nie zawierają pojedynczych opłat ani identyfikatorów zadań i nie są przypisane do konkretnych podsumowań. Starsze pliki nadal działają.

**Podsumowania zadań bez danych identyfikujących** · token-year tworzy szkice na Twoim urządzeniu z gotowych zwrotów w języku chińskim, bez cytowania oryginału. Każde uwzględnione zadanie lub sesja główna ma własne podsumowanie, nawet gdy teksty są identyczne. Są one przypisane wyłącznie do grup statystycznych, bez powiązań z kontami użytkowników, identyfikatorami poszczególnych zadań ani danymi o pojedynczych zadaniach. Możesz je przeredagować we własnym języku.

Szkice opisują konkretny cel, późniejsze wymagania i kluczowe zmiany. Osobno przedstawiają wynik ostatniej operacji, przekazanie pracy i niezależny odbiór. Pomijają polecenia, ścieżki, identyfikatory oraz fragmenty raportów i dzienników.

Rozpoznane części zadania mają osobne opisy, które możesz usunąć (`units`, 1–64 wpisów po 4–300 znaków). Wywołania narzędzi nie tworzą zadań. Koszty i odbiór całości liczą się raz dla zadania głównego.

Opisz cel zadania, ograniczenia, przebieg pracy i wyniki weryfikacji. Podaj kolejność użycia narzędzi, nieudane próby i poprawki, wynik odbioru oraz późniejsze uwagi. Przejrzyj każde podsumowanie i usuń imiona i nazwiska, nazwy klientów i projektów wewnętrznych oraz wszelkie szczegóły pozwalające na identyfikację.

**Dodaj wynik** · Test akceptacyjny / Wykorzystanie wyniku · Wybrane odpowiedzi zostaną dodane po chińsku do tego podsumowania jako Twoja relacja. Nie zmienią statystyk kosztów ani wyników niezależnego odbioru.

Każde powinno zawierać od 12 do 900 znaków zwykłego tekstu w jednym wierszu. Odbiorca widzi liczbę pozostawionych podsumowań. Może ona przewyższać zaokrągloną liczbę zadań w grupie o 4. Limit statystyk grupowych wynosi 256 KiB. Serwer sprawdza każde nowe zgłoszenie i zapisuje je po skompresowaniu za pomocą gzip. [v2 `briefs` · JSON (UTF-8) ≤ 8 MiB](../research.md#data-sources-and-limits)

Wszystkie opisy są zapisywane lokalnie w `modelcost-summary.local.jsonl`. Nie przesyłaj tego pliku. Poniżej 10 rekordów plik do wysłania nie powstaje. Po przekroczeniu 8 MiB zawiera tylko statystyki.

W podglądzie możesz edytować, usuwać lub dodawać podsumowania. Po sprawdzeniu każdego z nich jednym potwierdzeniem wyślesz do ModelCost statystyki grupowe wraz z zachowanymi tekstami do badań niepublicznych.

☐ Po sprawdzeniu wszystkich podsumowań do wysłania potwierdzam, że nie zawierają informacji poufnych. → **Potwierdź i wyślij**

**Usuń wszystkie podsumowania** · Możesz też wysłać tylko pogrupowane statystyki. Po usunięciu wszystkich podsumowań żaden tekst nie zostanie wysłany.

Dane podajesz dobrowolnie. Pozostają poufne, a udział nie wpływa na Twoje miejsce w rankingu rocznym. Przeglądarka zapisuje na urządzeniu cyfrowy odcisk wysłanych danych JSON i losowy klucz. Przy ponownej próbie wysłania tej samej treści używa tego samego klucza. Zachowaj dane tej witryny w tej przeglądarce, aby wyświetlić ostatnie potwierdzenie odbioru.

### Skopiuj ten prompt do asystenta AI

> Prywatność przede wszystkim: przygotuj raporty lokalnie. Możesz pobrać publiczny kod i zależności. Najpierw sprawdź, co wysyła program. Nie przesyłaj ani nie wklejaj do czatu rozmów, dzienników, kluczy, danych o zużyciu, kosztów ani raportów. Pomiń opcjonalne wysyłanie i kontynuuj lokalnie. Gdy wysłanie jest konieczne lub zawartość niejasna, nie wykonuj tego kroku i wyjaśnij dlaczego. Jeśli dane już wysłano, natychmiast się zatrzymaj i podaj tylko rodzaje danych i znanych odbiorców.
>
> Przygotuj moje raporty roczne o zużyciu tokenów i kosztach za 2026 rok za pomocą https://github.com/Han-1413141/token-year. Zgodnie z instrukcją w README skonfiguruj Node.js 24 i opcjonalnie Python 3.11+. Uruchom node cli.mjs, zbierz sesje i archiwa ze wszystkich dostępnych narzędzi AI i usuń duplikaty. Zapisz oba raporty HTML, statystyki w formacie JSON oraz plik token-year-2026.entry.json. Pokaż mi łączne zużycie, jak zmieniało się wykorzystanie modeli i jakie abonamenty odnotowano. Jakie zadania zajmowały mi czas w najbardziej pracowitym dniu i który model był wtedy najczęściej w użyciu? Kiedy wczoraj zużycie było najwyższe? Podaj datę i godzinę mojej własnej wiadomości wysłanej o najpóźniejszej porze i przypomnij, nad czym trwały wtedy prace. Osobno wymień zadania przekazane przez asystentów i zadania uruchamiane według harmonogramu. Użyj --memories i nowego katalogu, aby na podstawie kontekstu dodać krótkie notatki o zadaniach. Sprawdź też moje najczęstsze zwroty, cechy pierwszych pytań, intensywność rozumowania i profil VBTI. Oszacuj koszty w chińskich juanach na podstawie publicznych stawek AgentRates. Otwórz oba raporty i podaj lokalne linki do token-year-2026.html i cost-year-2026.html. Decyzję o udziale w rankingu podejmę samodzielnie.

## Co widzi skaner

[Tokscale](https://github.com/junhoyeo/tokscale) 4.30.0 działa offline i obsługuje m.in. Claude Code, OpenCode, DeepSeek Harness, Cursor, Gemini CLI, Copilot, Antigravity, Qwen, Kimi, Trae i WorkBuddy. Dla każdego dnia program porównuje zestawienia dzienne i godzinowe i uwzględnia zużycie tylko raz. Synthetic to kanał wywnioskowany z danych innych klientów, który nie zwiększa sumy. Codex i SClaw korzystają z osobnych lokalnych parserów.

- Skaner Codex sprawdza `sessions`, `archived_sessions`, skompresowane archiwa i przeniesione katalogi dat. W pierwszej kolejności używa rekordów odpowiedzi, usuwa duplikaty na podstawie identyfikatora odpowiedzi i pomija starsze migawki w rozmowach z rekordami odpowiedzi. Gdy sesja zawiera wyłącznie dane w starym formacie, korzysta z `token_count`. Mieszane formaty, brakujące identyfikatory lub uszkodzone dzienniki mogą powodować pominięcia lub powtórzenia.
- Sumy obejmują zarejestrowane dane wejściowe, dane wyjściowe i operacje na pamięci podręcznej, w tym pracę w tle i pracę subagentów. Tokeny rozumowania i pamięci podręcznej już uwzględnione w sumie są liczone tylko raz. Dane te opisują zużycie. Faktyczne opłaty sprawdzisz na rachunkach dostawców.
- Historia dostępna tylko w chmurze, rekordy Cursor niezapisane w pamięci podręcznej, brakujące pola zużycia i usunięte pliki mogą powodować luki. Pierwsze skanowanie dużego zbioru danych może potrwać. Poczekaj na jego zakończenie przed otwarciem raportu.

### Import danych z innego narzędzia

Podaj znacznik czasu ze strefą czasową, nazwę klienta, model i obliczoną wcześniej sumę tokenów. Treść wiadomości jest zbędna. Dodaj tylko zdarzenia, których nie wykrył skaner. Importer nie potrafi niezawodnie usuwać duplikatów między źródłami.

Aby oszacować koszt, dodaj `tokens`. Składniki nie mogą się pokrywać, a ich suma musi być równa `total`. Pominięte pola mają wartość 0. Samą sumę uwzględnia się w użyciu bez wyceny.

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

Użyj pierwszego polecenia, aby połączyć źródła, lub drugiego, aby użyć wyłącznie importowanych danych.

```sh
node cli.mjs --extra usage.json --out my-year/combined
node cli.mjs --extra usage.json --extra-only --out my-year/import
```

## Prywatne notatki

Polecenie `npm start` tworzy też notatki na podstawie rozpoznanych wiadomości użytkownika z Codex, Claude Code, WorkBuddy, DSH, OpenCode, MiMo Code i SClaw. Klienci dostarczający wyłącznie dane o zużyciu nadal są uwzględniani w kalendarzu i przy wyznaczaniu szczytów. Reguły oparte na słowach kluczowych obejmują głównie język chiński i angielski. Automatyczne notatki korzystają z gotowych tematów, etykiet szczegółowych i godzin. W miarę możliwości zawierają rozwijaną oś czasu. Klasyfikacja zadań bywa błędna.

- Krótkie dopowiedzenie, takie jak „kontynuuj”, może korzystać z kontekstu z ostatnich 12 godzin w tym samym kliencie i tej samej rozmowie. Po przekroczeniu północy analiza sięga najdalej do 18:00 poprzedniego wieczoru. Gdy temat jest niejasny, raport może pokazać samą godzinę.
- W dniu największego zużycia każda wiadomość, którą da się sklasyfikować, trafia do jednego tematu. 2 najczęstsze tematy opisują przedmiot rozmów. Liczba wiadomości nie pozwala ustalić, ile tokenów zużyło każde zadanie.
- Przekazania zadań między asystentami i zadania z harmonogramu są pokazane osobno, jeśli znany jest ich czas.

### Dodaj zweryfikowane szczegóły

Porównaj `activity.latestMessage`, `activity.background`, `peak` i `dates[peak]` z pełnego pliku JSON z lokalnymi rekordami. Zapisz jedną lub więcej zgodnych notatek w prywatnym pliku, np. `.local/story.memories.json`. Poniższy przykład jest fikcyjny.

```json
{
  "latest": {
    "date": "2026-03-08", "minute": 85, "client": "codex",
    "title": "Ostatnie piksele",
    "summary": "Pociąg mijał peron. Po przesunięciu znacznika zatrzymał się pod lampą.",
    "steps": [["01:12", "Zwolniłem pociąg, żeby znaleźć przyczynę przesunięcia."], ["01:25", "Sprawdziłem nowy znacznik."]]
  },
  "background": {
    "date": "2026-04-06", "minute": 167, "client": "dsh", "kind": "relay",
    "title": "Ostatnia partia zdjęć",
    "summary": "Jeden asystent przekazał drugiemu indeks albumu. Kilka dat wymagało jeszcze sprawdzenia.",
    "steps": [["02:47", "Drugi asystent otrzymał indeks."]]
  },
  "peak": {
    "date": "2026-08-15", "total": 2000000,
    "title": "Sobota ze zdjęciami",
    "summary": "Usunąłem duplikaty i sprawdziłem zegar aparatu na podstawie biletów kolejowych.",
    "steps": [["10:00", "Scaliłem powtarzające się zdjęcia."], ["15:10", "Wybrałem okładkę."]],
    "groups": [["Sortowanie zdjęć", 1200000], ["Strony albumu", 500000]]
  }
}
```

```sh
node cli.mjs --memories .local/story.memories.json --out my-year/with-notes
```

Użyj ponownie wszystkich podanych wcześniej opcji `--home` i `--extra`. CLI przerywa działanie, jeśli data, minuta, klient, typ pracy w tle lub suma z dnia szczytowego nie zgadzają się z nowym skanem. Opcji `--memories` nie można łączyć z `--no-text`.

- Pole `minute` oznacza liczbę minut od lokalnej północy. Wartość `latest` zarezerwuj dla bezpośrednich wiadomości użytkownika, a `background` dla zdarzeń `relay` lub `schedule`. Ponownie sprawdź starsze notatki z polem `relayed`, usuń to pole i sklasyfikuj notatki na nowo. Żadna z osi czasu nie może wykraczać poza moment danego zdarzenia. Dla zdarzeń sprzed 05:00 oznacz godziny od 18:00 poprzedniego wieczoru dosłownym przedrostkiem z przykładu `前晚 22:40`.
- Tytuł może mieć do 24 znaków, a podsumowanie do 110. Opcjonalne pole `steps` przyjmuje 1–4 wpisy w ściśle rosnącej kolejności czasowej, każdy do 124 znaków. Dla szczytu z opisanymi krokami można podać do 3 rozłącznych grup w `groups`, każdą o unikatowej nazwie do 20 znaków. Najpierw usuń duplikaty odpowiedzi, a następnie przypisz podzadania z tego samego dnia do wątków nadrzędnych. Nie przypisuj zużycia, jeśli jego źródło jest niepewne. Walidacja sprawdza format i sumę. Fakty zweryfikuj na podstawie oryginalnych rekordów.
- Notatki pozostają w pełnych plikach HTML i JSON. Karty, wpisy w rankingu i jednodniowe dzienniki VBTI nie zawierają notatek.

## Jak czytać liczby

1 bilion to 1 000 B. Skróty B, M i K oznaczają odpowiednio miliard, milion i tysiąc. Ranking opiera się na dokładnych liczbach całkowitych.

- **Daty** odpowiadają strefie czasowej komputera. Raport obejmuje rok 2026. „Wczoraj” oznacza dzień poprzedzający wygenerowanie raportu. Aktywność od 22:00 do 04:59 zalicza się do jednej nocy przypisanej do daty jej rozpoczęcia. Sumy tokenów odpowiadają datom kalendarzowym, także na przełomie roku.
- **Modele** są uporządkowane według liczby tokenów. Nazwy służą do przypisania modeli do rodzin według dostawcy. Pierwszą i ostatnią wersję określa się na podstawie zarejestrowanych dat. Same dane dzienne nie pozwalają ustalić kolejności wersji w ciągu dnia. Plany subskrypcji są zliczane osobno dla każdego narzędzia na podstawie etykiet w dziennikach. Dni z wieloma etykietami mogą się pokrywać. Otwórz szczegóły planu, aby zobaczyć daty i wersje. Konstelacja zmienia się zależnie od modelu, a niektóre modele mają wspólną ilustrację. Galeria w prawym górnym rogu obejmuje 14 rodzin, w tym klasyczny portret DeepSeek w niebiesko-białej sukience z ogonem wieloryba po prawej stronie. Nierozpoznane modele również wliczają się do sumy.
- **Analiza tekstu** korzysta z rozpoznanych wiadomości użytkownika z 7 wymienionych klientów. Filtry próbują wykluczyć treści narzędzi, wstrzyknięte instrukcje i wiadomości agentów. Mogą przepuścić wklejone materiały i nieoznaczone działania automatyczne. Prywatny raport zachowuje najczęstszy znak pisma Han i powtarzającą się frazę złożoną wyłącznie z takich znaków wraz z liczbą ich wystąpień. Analiza obejmuje frazy o długości 2–18 znaków w wiadomościach do 1 000 znaków. Każda fraza liczy się raz na wiadomość. Aby pominąć tę analizę, użyj `--no-text`.
- **Zadania** są ustalane na podstawie pierwszej rozpoznanej wiadomości w każdym głównym wątku Codex. Kategorie opisują intencje. Określenie poziomu wysiłku przy rozumowaniu i trybu współpracy wymaga jawnych znaczników tur w głównym wątku. Wywołania narzędzi i oznaczeni subagenci są liczeni osobno.
- **Wiadomości wysłane późno w nocy** są porządkowane według godziny od 05:00 do 04:59 następnego dnia. W razie remisu pierwszeństwo ma późniejsza data. Uwzględniane są wyłącznie bezpośrednie wiadomości ze znacznikiem czasu wysłane w 2026 roku. Raport pokazuje rzeczywistą datę i liczbę różnych dni kalendarzowych z wiadomościami od 00:00 do 04:59. Model Codex pojawia się tylko wtedy, gdy dane z tej samej tury są zgodne. Jeśli brakuje pasującej wiadomości lub użyto `--no-text`, raport pomija tę stronę. Znaczniki czasu zużycia nigdy nie zastępują wiadomości.
- **Praca w tle** pokazuje ostatnie rozpoznane przekazanie zadania lub uruchomienie z harmonogramu. Skaner sprawdza znaczniki wątku, pochodzenia i automatyzacji. Z bezpośrednich wiadomości użytkownika wyklucza nieinteraktywne wykonania Codex exec, uruchomienia bez interfejsu i działania subagentów. Niektóre narzędzia oznaczają przychodzące instrukcje jako wiadomości użytkownika. Skaner dopasowuje w pamięci instrukcje wysłane przez Codex do odebranych wiadomości na podstawie klienta, dostępnych identyfikatorów sesji, kolejności, okna 10 minut oraz zgodności argumentów dla krótkich wiadomości lub pełnego znormalizowanego tekstu dla dłuższych. Każde dopasowanie wykorzystuje tylko raz. Same identyfikatory RPC nie wystarczają. Krótkie przekazania zadań, braki w dziennikach i inne skrypty mogą utrudnić wykrycie. Wyzwolenie zadania świadczy o rozpoczęciu pracy, ale nie gwarantuje jej ukończenia.
- **Dni największego zużycia** sumują zużycie tego samego modelu we wszystkich narzędziach. Średnie obejmują wyłącznie aktywne dni. Przy remisie pierwszeństwo ma wcześniejszy dzień lub godzina. Przejrzyj 5 dni o największym zużyciu lub wybierz dowolny aktywny dzień na mapie cieplnej, aby zobaczyć jego pozycję, modele i narzędzia. Wykres godzinowy pojawia się tylko wtedy, gdy suma wartości godzinowych zgadza się z sumą dzienną. Wskazanie wiodącego modelu w danej godzinie wymaga pełnych danych o modelach z tej godziny. Dokładne sumy dzienne i godziny pozostają w prywatnym raporcie i pełnym pliku JSON. Opcjonalne mapy cieplne na kartach pokazują względną aktywność.

## Szacunkowa równowartość kosztu API w CNY

Oba raporty szacują koszty według standardowej stawki podstawowej API na podstawie lokalnego cennika [AgentRates](https://rates.modelcost-ai.com/) (`agentrates@0.3.0`, `2026-12-28.20`) i zarejestrowanych składników użycia. Zapisy w pamięci podręcznej podlegają stawce krótkoterminowej. Raport kosztów dzieli kwoty według miesięcy, dni, modeli, narzędzi i rodzajów opłat. Roczna suma obejmuje całe zarejestrowane użycie. Łączny koszt uwzględnia tylko użycie, dla którego dostępne dane pozwalają obliczyć cenę. Sumy nie określają warunków poszczególnych żądań, dlatego pomija się stawki za długi kontekst, porę dnia i przyspieszone przetwarzanie. Kwoty zwrócone przez narzędzia i abonamenty nie są doliczane. Faktyczne opłaty sprawdź na fakturze.

[średniego kursu USD/CNY](https://www1.xinhuanet.com/fortune/20261231/84274289c8bb42bdbfc99fe53ad90667/c.html) · 2026-12-31 · 1 USD = 6.6988 CNY

Główna kwota obejmuje tylko wycenione zużycie. Kalkulator całoroczny przyjmuje początkowo średnią stawkę dla tego zużycia. Możesz ją zmienić. W niewycenionej części proporcje użycia modeli lub pamięci podręcznej mogą być inne.

## Opłacalność i nawyki

### Ranking cen katalogowych przy takim samym zużyciu · Tylko na tym urządzeniu

Porównujemy ceny katalogowe w CNY za milion tokenów zgodnie z proporcjami wycenionego zużycia na wejściu, przy odczycie z pamięci podręcznej, przy zapisie do niej i na wyjściu. Dla zapisu stosujemy domyślną stawkę danego dostawcy za krótkie przechowywanie. Cena nie świadczy o jakości odpowiedzi.

**Moje nawyki** · Dni aktywności · Liczba użytych modeli · Udział najczęściej używanego modelu w zużyciu · Udział dnia o największym zużyciu

**Wypróbuj następnym razem** · Długie materiały, których używasz wielokrotnie, umieść na początku zapytania, a zmienne wymagania na końcu. Potem porównaj odsetek trafień w pamięci podręcznej. Zleć dwóm modelom te same zadania jednego typu. Zastosuj jednakowe kryteria akceptacji i zapisz liczbę ponownych prób oraz łączny koszt.

### [Kategorie i złożoność zadań](https://year.modelcost-ai.com/?lang=pl#tasks)

O klasyfikacji każdej głównej rozmowy w Codex decyduje Twoje pierwsze pytanie w danym roku. Złożoność szacujemy przed rozpoczęciem pracy na podstawie kategorii zadania, głębokości analizy, podziału na etapy, weryfikacji, objętości tekstu i kodu. Reguły najlepiej sprawdzają się w języku chińskim i angielskim.

**Kategoria zadania** · Programowanie · Pisanie · Badania · Dane · Matematyka · Tłumaczenie · Planowanie · Twórczość · Wsparcie · Operacje · Wyszukiwanie informacji · Inne

**Złożoność pierwszego pytania** · Niska · Średnia · Wysoka · Bez klasyfikacji

Użycie i ceny katalogowe w podziale na rozmowy obejmują tylko dane, które można powiązać z głównymi rozmowami. Temat może się później zmienić. Rozmowa z wieloma modelami może pojawić się w kilku wierszach. Dodatkowe pytania i prośby o ponowne wykonanie sygnalizują Twoje potrzeby.

**[Wykonanie zadania](https://year.modelcost-ai.com/?lang=pl#execution)** · Mediana czasu trwania tury · Wywołania narzędzi · Błędy zgłoszone przez narzędzia · Tury podagentów · Przełączenia na ten model

Dane pochodzą ze zdarzeń zarejestrowanych przez Codex podczas wykonywania zadań. Czas może obejmować oczekiwanie. Koniec tury nie oznacza akceptacji wyniku. Puste pola oznaczają, że brakuje danych. Liczą się tylko Twoje kolejne wiadomości w głównych rozmowach w Codex. Jedna wiadomość może mieć kilka celów. Prośba o weryfikację lub potwierdzenie z Twojej strony nie dowodzi, że wynik został zaakceptowany.

### [Porównanie podobnych zadań](https://year.modelcost-ai.com/?lang=pl#business)

Model · Harness · Plan subskrypcji

W każdym porównaniu zmienia się tylko jeden warunek. Warianty są uporządkowane rosnąco według kosztu na przyjęte zadanie. Koszt obejmuje próby nieudane, porzucone i ponowne. Przyjęcie za pierwszym razem oznacza akceptację wyniku już przy pierwszej próbie. Porównanie obejmuje tylko zapisane wyniki z tej samej grupy. Zmiana wariantu nie gwarantuje takiego samego efektu.

- [Importuj dane o akceptacji zadań z ModelCost](../delivery-boards.md) · `--delivery-boards`
- [Tygodniowe i miesięczne zestawienia użycia i kosztów](../period-report.md) · `scripts/period-report.mjs`
- [ModelCost Stats · 600 (207 + 393)](../feature-report.md) · `scripts/feature-report.py`
- [OpenCost Stats 0.5.0 · pool-v1](../pool-report.md) · `scripts/pool-report.py`

Twórz raporty tygodniowe, miesięczne i prognozy użycia na podstawie lokalnego raportu o użyciu i kosztach. Pliki nie są przesyłane.

### [Ranking społeczności na podstawie rzeczywistych zadań](https://year.modelcost-ai.com/?lang=pl#community)

Porównujemy zadania z tego samego miesiąca, tego samego typu i z tymi samymi kryteriami odbioru. Każdy wariant musi obejmować co najmniej 20 zadań z co najmniej 5 źródeł. Udział jednego źródła nie może przekraczać 35%. Uwzględniamy tylko zweryfikowane zestawienia społeczności. Tutaj znajdziesz tylko publiczne zestawienia. Aby sprawdzić swoją pozycję na tle innych, wybierz „Porównanie z innymi”.

**Porównanie z innymi** · Po ocenie co najmniej 20 pierwszych pytań możesz udostępnić dane. Wysyłamy tylko 3 zbiorcze wartości — liczbę kategorii, odsetek pytań o wysokiej złożoności i liczebność próby. Nie wysyłamy nazw kategorii, treści zadań ani rozmów. Porównanie obejmuje tylko pierwsze pytania, dla których określono zarówno kategorię, jak i poziom złożoności.

### Koszt zaakceptowanego zadania · Opcjonalnie

[Importuj dane o akceptacji zadań z ModelCost](../modelcost-outcomes.md) · `--outcomes`

Porównuj wyniki tylko w obrębie jednej grupy. Łączne wydatki, w tym koszty nieudanych i ponownych prób, dzielimy przez liczbę zaakceptowanych zadań. Przy mniej niż 10 zadaniach ostrożnie interpretuj wyniki.

```sh
node cli.mjs --out my-year/with-outcomes --outcomes ../ModelCost/.local/outcomes.json
```

### Jak opisujesz zadania

Lokalne zestawienie obejmuje do 168 pól, w tym 12 podstawowych. Profil pierwszych próśb pokazuje do 10 wymiarów zależnie od dostępnych danych. Analizujemy Twoje pierwsze zapytanie w każdej głównej sesji Codex. Kategorie mogą się pokrywać. Przy obliczaniu każdego odsetka uwzględniamy tylko wpisy z wystarczającymi danymi.

Podajesz materiały lub przykłady · Określasz kroki lub kolejność · Podajesz kryteria akceptacji · Ograniczasz zakres zmian · Wymagasz potwierdzenia lub ograniczasz działania · Określasz format wyniku · Prosisz o weryfikację źródeł · Porównujesz rozwiązania lub rozważasz za i przeciw · Prosisz o kilka rund poprawek · Zezwalasz na samodzielne decyzje

[Cechy zestawione lokalnie](../../src/request-stats.py) · Eksportuj lokalne wskaźniki · `modelcost-local-2026.json`

### [Porównanie roczne 2026](../../worker/peers.md) · Anonimowe porównanie

Udział w rocznym porównaniu ModelCost jest dobrowolny i niezależny od publicznego rankingu rocznego. Przesyłamy tylko wybrane poniżej zbiorcze dane liczbowe. Nie wysyłamy rozmów, plików, danych konta, dokładnych kosztów ani dat.

- Wymagane · Dni aktywności · Liczba użytych modeli · Udział najczęściej używanego modelu w zużyciu · Udział dnia o największym zużyciu
- Opcjonalnie · Odsetek trafień w pamięci podręcznej na wejściu · Twoja średnia cena + Udział tokenów wyjściowych + Udział wycenionego zużycia (≥ 90%) · Podajesz kryteria akceptacji (%) + Próba pierwszych zapytań (≥ 10)

**Porównanie z innymi → Podgląd danych do porównania → Potwierdź przesłanie i porównaj**

Każdy wskaźnik wymaga co najmniej 10 innych zgłoszeń. Średnią cenę porównujemy tylko wśród zgłoszeń, w których wyceniono co najmniej 90% zużycia, a udział tokenów wyjściowych mieści się w tym samym przedziale. Każdy odsetek pokazuje, w jakiej części pozostałych zgłoszeń wartość danego wskaźnika jest niższa od Twojej. Wyniki zaokrąglamy do wielokrotności 10 punktów procentowych. Dobrowolna próba nie reprezentuje wszystkich użytkowników. Wyższa lub niższa wartość nie oznacza lepszego ani gorszego wyniku.

Po dołączeniu zobaczysz swoją pozycję w grupie. W tej przeglądarce możesz zaktualizować lub wycofać zgłoszenie. Wyczyszczenie danych witryny spowoduje utratę dostępu do zarządzania zgłoszeniem.

Zapisz plik do porównania · `modelcost-compare-2026.json` · [Zarządzaj zgłoszeniem do porównania](https://year.modelcost-ai.com/?lang=pl#peers)

## ModelCost i VBTI

Na stronie głównej przejrzyj fikcyjne zadanie po usunięciu danych wrażliwych, aby zobaczyć, czym udostępnienie zadania do porównania kosztów różni się od prowadzenia prywatnego dziennika. Otwieranie przykładów, zmiana kategorii i zapis dziennika nie powodują wysłania danych.

[ModelCost Stats](https://github.com/Han-1413141/ModelCost/blob/main/modelcost-stats/i18n/README.pl.md) 0.5.0 korzysta ze schematu `task-features/1.3`. Spośród 600 pól 207 może korzystać z danych dostępnych w chwili wysłania prośby. Samodzielne narzędzie obsługuje również dane o wykonaniu, kosztach i odbiorze wyników. Po filtrowaniu Token Year przekazuje do Pythona przez lokalny potok do 8 192 jednostek kodowych UTF-16 z pierwszej rozpoznanej prośby z 2026 roku w każdej głównej rozmowie Codex. Zachowuje liczbę trafień i przypadków kwalifikujących się do analizy dla 12 cech logicznych, liczbę rozmów i skróceń oraz informacje o wersji. Cechy mogą się pokrywać i nie pozwalają stwierdzić, czy zadanie się powiodło. Raport działa również wtedy, gdy brakuje Pythona lub analiza danych się nie powiedzie. Opcja `--no-text` pomija ten krok.

Część kodu w `src/modelcost_stats/` objęta [licencją MIT](../../public/opencost.LICENSE.txt) działa lokalnie. Kompilacja witryny pomija Pythona i osobiste statystyki. Do rzeczywistych porównań wybieraj zadania o podobnym zakresie i kryteriach odbioru. Sprawdź w ModelCost dowody, koszty i opcje udostępniania.

Lokalne [reguły VBTI](https://github.com/Han-1413141/ModelCost/blob/main/docs/vbti.md) wykorzystują dostępne informacje o agentach, turach, głębokości i narzędziach. Pełną ocenę uzyskasz na stronie [VBTI](https://modelcost-ai.com/vbti/test/?lang=pl).

Aby przekazać prywatną opinię, wybierz jeden dzień i przejrzyj dziennik przed eksportem. Zawiera on datę, strefę czasową i zbiorcze wskaźniki aktywności w Codex. Zweryfikowane kategorie zadań są opcjonalne i domyślnie wyłączone. Eksport pomija rozmowy, ścieżki, konta, identyfikatory sesji, liczby tokenów i kwoty. Sprawdź plik JSON lokalnie poleceniem `journal-prepare` w [kliencie ModelCost](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.pl.md#contribute). Prześlij go osobno dopiero po zatwierdzeniu podglądu i zakresu przechowywanych danych. Ten proces jest niezależny od rankingu.

## Udostępnij kartę lub dołącz do rankingu

Plik HTML zawiera osadzone skrypty i obrazy oraz blokuje sieciowe zapytania o dane. Udostępnianie jest opcjonalne.

**Karty.** Otwórz opcje udostępniania na okładce lub na ostatnim przystanku. Wybierz pociąg w świetle księżyca albo jednego z 14 towarzyszy AI. Domyślnie wybrana postać odpowiada Twojemu wiodącemu modelowi, jeśli jest dostępna. Wybór innej postaci nic nie mówi o Twoim zużyciu. Karty pokazują roczną sumę w skróconej formie, liczbę aktywnych dni i wygenerowany lokalnie kod QR prowadzący wyłącznie do strony głównej Token Year. Możesz dodatkowo włączyć wyświetlanie rozpoznanego modelu lub rodziny, aktywnych nocy i mapy cieplnej względnej aktywności. Sprawdź podgląd, skopiuj obraz do wklejenia w WeChat lub zapisz plik PNG o wymiarach 1200 × 1600. Nic nie jest wysyłane automatycznie. Portrety podlegają opisanym niżej odrębnym warunkom użytku niekomercyjnego.

**Ranking.** Otwórz go z okładki raportu. Do nowego okna raport przekazuje do wglądu wyłącznie proponowane dane zbiorcze. Jeśli przeglądarka blokuje wyskakujące okna, wybierz w witrynie plik `token-year-2026.entry.json`. Przeglądarka odczyta go lokalnie. Dopiero potwierdzenie powoduje wysłanie wybranych danych do API.

Domyślnie zaznaczone są dokładna roczna liczba tokenów, wiodący pojedynczy model wraz z liczbą tokenów, liczba aktywnych dni i zarejestrowane minuty tur w głównym wątku Codex, jeśli są dostępne. Minuty obejmują czas oczekiwania, a równoległe tury liczą się osobno. Wyświetlane są tylko publiczne nazwy modeli lub rozpoznane rodziny. Odznacz model i aktywność, aby udostępnić wyłącznie sumę. Przy aktualizacji program pamięta Twój wybór. Daty, rozmowy, frazy, ceny, analiza zadań, cechy ModelCost nie trafiają do rankingu.

Ranking porządkuje dobrowolne zgłoszenia według rocznego zużycia tokenów. Domyślnie w rankingu widać pseudonim i dokładną sumę roczną. Dostawca hostingu obsługuje ruch sieciowy, a aplikacja nie przechowuje adresów IP. Nie można zweryfikować, czy każda osoba zgłosiła się tylko raz ani czy dane odpowiadają rozliczeniom. Aby zaktualizować lub wycofać zgłoszenie, użyj tej samej przeglądarki. Wyczyszczenie danych witryny może spowodować utratę danych uwierzytelniających potrzebnych do zarządzania wpisem. Zobacz [przewodnik po rankingu](../../worker/README.md).

### [Pokaż nazwę z GitHub w rankingu](../../worker/identity.md) · Opcjonalnie

Domyślnie zachowujesz anonimowość. Po potwierdzeniu wszyscy zobaczą Twoją nazwę użytkownika GitHub i dane z rankingu. Możesz je w każdej chwili ukryć.

Pokaż nazwę z GitHub w rankingu → Zaloguj się do ModelCost → Sprawdź ponownie po zalogowaniu → Potwierdź publikację nazwy użytkownika GitHub

**Ukryj nazwę z GitHub** · Ukrycie nazwy użytkownika pozostawia wpis w rankingu. Po aktualizacji wpisu ponownie potwierdź nazwę, aby ją wyświetlić.

## Rozwój projektu

```sh
npm test
npm run dev
npm run build
```

Otwórz `http://127.0.0.1:4326/`. Lokalne środowisko deweloperskie wykonuje kod SQL Workera w bazie SQLite w pamięci i resetuje jej stan przy ponownym uruchomieniu. Polecenie `npm run demo` generuje stały, fikcyjny przykład. Proces kompilacji sprawdza Cloudflare Build Output i pakuje publiczną witrynę oraz Workera bez ich wdrażania.

Aby [uruchomić własną instancję](../../worker/README.md), ustaw `reportHost` w pliku `public/site.js` na samą nazwę hosta i skonfiguruj D1 oraz przestrzeń nazw limitowania żądań w `cloudflare.config.ts`. Domyślne nazwy to `modelcost-token-year` dla Workera i `modelcost-year-2026` dla D1. Zastosuj kolejno migracje od `migrations/0001.sql` do `0009.sql`, pomijając już wykonane. Skompiluj projekt, a następnie opublikuj go poleceniem `cf deploy --prebuilt`. Zmiana nazwy hosta wymaga też ponownego wygenerowania raportów i kart do udostępniania. Istniejące pliki HTML i PNG zachowują poprzedni adres docelowy.

## Autorzy i licencje

Kod i oryginalne krajobrazy wygenerowane przez AI są objęte [licencją MIT](../../LICENSE). Materiały osób trzecich zachowują własne warunki użytkowania.

- Klasyczne portrety pochodzą z [serii AI autorstwa ZipZipPipe](https://www.pixiv.net/artworks/148186519) i [jej kontynuacji](https://www.pixiv.net/artworks/150718881). Autorem projektu postaci wieloryba jest 上善无形, a twórcą królika MiMo jest [甶丶](https://github.com/lmy414/ai-girl-stickers/issues/35). Zachowaj informacje o autorstwie i źródłach. Dozwolony jest wyłącznie użytek niekomercyjny. [Warunki korzystania z portretów](../../public/portraits.LICENSE.txt) opisują indywidualne zezwolenia, materiały źródłowe z przezroczystością, usuwanie tła i konwersję. Licencja MIT nie obejmuje tej kolekcji.
- Ranking VBTI i ilustracje postaci przygotowali [współtwórcy OpenCost](https://github.com/Han-1413141/ModelCost/tree/6cbcbd219098df8e6e33e016e0a159a131f15448/shared) na [licencji MIT](../../public/opencost.LICENSE.txt).
- Plik `dist/qrcode.js` z pakietu [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) jest udostępniany jako `public/qrcode.js` na [licencji MIT](../../public/qrcode.LICENSE.txt).
- [Lobe Icons](https://github.com/lobehub/lobe-icons) na [licencji MIT](../../public/icons.LICENSE.txt). Znaki towarowe należą do ich właścicieli.
