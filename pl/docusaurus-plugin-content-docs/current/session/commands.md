---
id: session-commands
title: Polecenia wdio session
description: Wszystkie akcje i flagi wdio session, od open po doctor i skill.
slug: /session-commands
---

<!-- Generated from packages/wdio-session/src/actions/specs.ts by `pnpm run docs:session-commands`. Do not edit by hand. -->

Wszystkie akcje `wdio session`. Flagi globalne dotyczą każdej z nich. Ten sam tekst wyświetla `npx wdio session <action> --help`. Pozostała część sekcji [WebdriverIO Session](/docs/session) omawia [cele](/docs/session/targets), [migawki](/docs/session/snapshots), [`exec`](/docs/session/exec), [eksport](/docs/session/export) i [debugowanie](/docs/session/debug).

```sh
npx wdio session <action> [arguments] [flags]
```

## Flagi globalne {#global-flags}

| Flaga | Opis |
| --- | --- |
| `-s, --session` | Nazwa sesji (zmienna środowiskowa WDIO_SESSION, domyślnie "default") |
| `--json` | Wyświetla jeden obiekt JSON (zmienna środowiskowa WDIO_SESSION_JSON=1) |
| `--timeout` | Limit czasu żądania w ms (maksymalnie 60000, z wyjątkiem wait) |
| `-q, --quiet` | Przy powodzeniu nie wyświetla niczego poza żądanymi danymi |
| `--color` | Użyj --no-color, aby wyłączyć kolory |

Kody wyjścia: 0 – powodzenie, 1 – akcja lub Twój kod zakończyły się błędem, 2 – błąd użycia, 3 – brakująca zależność lub dane uwierzytelniające, 4 – brak sesji o tej nazwie.

## `open` {#open}

Uruchamia sesję: przeglądarkę, android, ios, macos, windows, electron, tauri, dioxus lub plik konfiguracyjny wdio.

Uruchamia w tle demona, który utrzymuje sesję aż do `close` lub do momentu, gdy pozostaje bezczynna przez --idle-timeout (domyślnie 30m). Przeglądarki działają w trybie headless, chyba że przekażesz --headed. Wyświetla nazwę sesji, cel, katalog artefaktów, do którego trafiają migawki, zrzuty ekranu i eksporty, a w przypadku przeglądarki otwartej na adresie URL – interaktywną migawkę tej strony.

Jedna sesja na nazwę. Otwarcie nazwy, która już działa, kończy się błędem; użyj jej, zamknij ją lub przekaż --replace. Przekazuj `-s <name>` tylko wtedy, gdy potrzebujesz dwóch sesji jednocześnie.

```sh
npx wdio session open <target> [url]
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `target` | tak | chrome \| firefox \| edge \| safari \| android \| ios \| macos \| windows \| electron [app\|dir] \| tauri `<app>` \| dioxus `<app>` \| `<wdio.conf>` |
| `url` | nie | URL do otwarcia (przeglądarki), ścieżka aplikacji lub katalog projektu (aplikacje desktopowe) albo capability (konfiguracja) |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--replace` | Najpierw zamyka działającą sesję o tej samej nazwie |
| `--launch-timeout <n>` | Liczba milisekund oczekiwania na gotowość sesji |
| `--idle-timeout <value>` | Zamyka sesję po tak długim czasie bez żądań (np. 30m, 0 wyłącza) |
| `--capabilities <value>` | Dodatkowe capabilities jako JSON lub ścieżka do pliku JSON |
| `--hostname <value>` | Host zdalnego WebDrivera |
| `--port <n>` | Port zdalnego WebDrivera |
| `--path <value>` | Ścieżka zdalnego WebDrivera |
| `--protocol <value>` | Protokół zdalnego WebDrivera |
| `--log-level <value>` | Poziom logowania WebdriverIO zapisywany do daemon.log |
| `--bidi` | Żąda WebDriver BiDi (użyj --no-bidi, aby wyłączyć) |
| `--headed` | Pokazuje okno przeglądarki |
| `--headless` | Działa bez okna (domyślnie dla przeglądarek; nadpisuje --headed) |
| `--snapshot` | Wyświetla interaktywną migawkę otwartej strony (użyj --no-snapshot, aby pominąć) |
| `--selector-provider <value>` | Moduł eksportujący dostawcę selektorów migawki (można powtarzać) |
| `--viewport <value>` | Początkowy viewport, np. 1280x720 |
| `--browser-version <value>` | Wersja przeglądarki |
| `--binary <value>` | Plik binarny przeglądarki |
| `--arg <value>` | Dodatkowy argument przeglądarki. Wartość zaczynająca się od `-` wymaga `=`, np. `--arg=--disable-gpu` (można powtarzać) |
| `--profile <value>` | Katalog trwałego profilu |
| `--attach <value>` | Podłącza się do działającego Chrome/Edge (port debugowania lub URL) |
| `--app <value>` | Plik aplikacji lub URL aplikacji w chmurze |
| `--package <value>` | Pakiet aplikacji Android |
| `--activity <value>` | Aktywność aplikacji Android |
| `--bundle-id <value>` | Bundle id iOS/macOS |
| `--browser <value>` | Mobilna przeglądarka internetowa (chrome, safari) |
| `--device <value>` | Nazwa urządzenia |
| `--platform-version <value>` | Wersja platformy |
| `--udid <value>` | UDID urządzenia |
| `--reset` | Użyj --no-reset, aby zachować stan aplikacji (appium:noReset) |
| `--full-reset` | appium:fullReset |
| `--orientation <portrait\|landscape>` | Początkowa orientacja |
| `--appium-url <value>` | Używa działającego serwera Appium |
| `--app-arg <value>` | Argument przekazywany do aplikacji desktopowej. Wartość zaczynająca się od `-` wymaga `=`, np. `--app-arg=--no-sandbox` (można powtarzać) |
| `--chromedriver <value>` | Electron: plik binarny Chromedriver |
| `--electron-version <value>` | Electron: nadpisuje wykrywanie wersji |
| `--root-dir <value>` | Electron: katalog główny projektu, w którym @wdio/electron-service odczytuje package.json oraz konfigurację Forge lub electron-builder (domyślnie: katalog roboczy) |
| `--provider <browserstack\|saucelabs\|testingbot\|testmu>` | Dostawca chmury |
| `--os <value>` | Chmura: system operacyjny desktopu |
| `--os-version <value>` | Chmura: wersja systemu operacyjnego desktopu |
| `--region <value>` | Chmura: region Sauce Labs |
| `--tunnel <value>` | Chmura: uruchamia tunel dostawcy (lub "external") |
| `--tunnel-name <value>` | Chmura: identyfikator tunelu |
| `--project <value>` | Chmura: etykieta projektu |
| `--build <value>` | Chmura: etykieta buildu |
| `--name <value>` | Chmura: etykieta nazwy sesji |

**Przykłady**

```sh
# Otwórz Chrome w trybie headless na lokalnej aplikacji
npx wdio session open chrome http://localhost:3000

# Otwórz Firefoksa z widocznym oknem
npx wdio session open firefox http://localhost:3000 --headed

# Otwórz aplikację Android przez Appium
npx wdio session open android --app ./app.apk

# Otwórz zainstalowaną aplikację iOS
npx wdio session open ios --bundle-id com.example.shop

# Otwórz aplikację Electron
npx wdio session open electron ./main.js

# Otwórz aplikację Forge lub electron-builder zbudowaną z tego projektu
npx wdio session open electron .

# Otwórz pierwszą capability z konfiguracji
npx wdio session open ./wdio.conf.ts 0

# Otwórz Chrome w chmurowym gridzie
npx wdio session open chrome https://example.com --provider browserstack
```

Zobacz także: [`snapshot`](#snapshot), [`close`](#close), [`doctor`](#doctor).

## `close` {#close}

Kończy sesję i zatrzymuje jej demona.

W sesji otwartej przez `wdio run --debug=agent` powoduje to niepowodzenie wstrzymanego testu; użyj `resume`, aby pozwolić mu kontynuować.

```sh
npx wdio session close
```

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--all` | Zamyka wszystkie sesje |
| `--clean` | Usuwa także katalog artefaktów |

**Przykłady**

```sh
# Zamknij domyślną sesję
npx wdio session close

# Zamknij wszystkie sesje i usuń ich artefakty
npx wdio session close --all --clean
```

Zobacz także: [`open`](#open), [`list`](#list).

## `list` {#list}

Wyświetla listę działających sesji.

Wyświetla jedną linię na sesję: nazwę, cel, URL i czas działania. Usuwa stan pozostawiony przez sesje, które zakończyły działanie.

```sh
npx wdio session list
```

**Przykłady**

```sh
# Pokaż wszystkie działające sesje
npx wdio session list
```

Zobacz także: [`info`](#info), [`status`](#status).

## `info` {#info}

Pokazuje szczegóły sesji.

Wyświetla cel, przeglądarkę i jej wersję, obsługę BiDi, katalog artefaktów oraz bieżący URL, tytuł, rozmiar okna i ramkę (web) lub kontekst i aktywność (mobile).

```sh
npx wdio session info
```

**Przykłady**

```sh
# Pokaż, gdzie jest sesja i co uruchamia
npx wdio session info
```

Zobacz także: [`list`](#list), [`get`](#get).

## `restart` {#restart}

Zamyka i ponownie otwiera sesję z tym samym celem i flagami.

Zachowuje zarejestrowaną historię, więc `export` nadal obejmuje kroki sprzed restartu.

```sh
npx wdio session restart
```

**Przykłady**

```sh
# Zacznij od nowa ze świeżą przeglądarką
npx wdio session restart
```

Zobacz także: [`open`](#open), [`close`](#close).

## `status` {#status}

Kończy się kodem 0, jeśli sesja działa, lub 4, jeśli nie.

```sh
npx wdio session status
```

**Przykłady**

```sh
# Otwórz sesję tylko wtedy, gdy żadna nie działa
npx wdio session status || npx wdio session open chrome http://localhost:3000
```

Zobacz także: [`list`](#list), [`open`](#open).

## `exec` {#exec}

Uruchamia kod WebdriverIO ze stdin, -e lub z pliku.

Działa jako funkcja asynchroniczna z `browser`, `$`, `$$`, `expect` i `ref('e3')` w zasięgu. Zmienne najwyższego poziomu są zachowywane między wywołaniami. `wdio session` bez akcji uruchamia `exec`, gdy kod zostanie przekazany potokiem na stdin.

Zawsze używaj `await` przy poleceniach. `$` zwraca dokładnie jeden element i rzuca StrictSelectorError, gdy pasuje więcej niż jeden. Preferuj pojedynczą akcję (click, fill, …), gdy wystarcza; używaj `exec` do pętli, warunków i asercji.

Przy użyciu args `args` jest tablicą wartości JSON; w zarejestrowanym kodzie wartości są wstawione bezpośrednio.

```sh
npx wdio session exec [file]
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `file` | nie | Plik skryptu (.js, .ts, .mjs) |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `-e, --eval <value>` | Kod do uruchomienia |
| `--history` | Rejestruje kod w historii (użyj --no-history, aby pominąć) |
| `--args <value>` | Tablica JSON odczytywana przez kod jako args, np. --args '["a@b.c", 3]' |

**Przykłady**

```sh
# Uruchom jednolinijkowiec
npx wdio session exec -e "await browser.getTitle()"

# Asercja na stronie (pojedyncze cudzysłowy chronią $ przed powłoką)
npx wdio session exec -e 'await expect($("h1")).toHaveText("Cart")'

# Przekaż kilka kroków potokiem na stdin
npx wdio session <<'JS'
await $('aria/Sign in').click()
await expect(browser).toHaveUrl(expect.stringContaining('/dashboard'))
JS

# Przekaż wartości w args
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'

# Uruchom plik skryptu
npx wdio session exec ./scripts/login.ts
```

Zobacz także: [`helpers`](#helpers), [`history`](#history), [`export`](#export).

## `helpers` {#helpers}

Wyświetla listę helperów projektu z .wdio/helpers.

Każdy plik w .wdio/helpers eksportuje domyślnie funkcję, która otrzymuje przeglądarkę i rejestruje niestandardowe polecenia za pomocą addCommand. Helpery są ładowane przy otwarciu sesji i stają się niestandardowymi poleceniami w wyeksportowanym teście.

```sh
npx wdio session helpers
```

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--reload` | Ponownie importuje helpery |

**Przykłady**

```sh
# Wyświetl helpery i dodawane przez nie polecenia
npx wdio session helpers

# Wczytaj zmiany w helperze
npx wdio session helpers --reload
```

Zobacz także: [`exec`](#exec), [`export`](#export).

## `snapshot` {#snapshot}

Migawka dostępności z refami. Dotyczy: web, natywnych aplikacji mobilnych, natywnych aplikacji desktopowych.

Wyświetla drzewo dostępności, jeden węzeł na linię, np. `button "Add to cart" [ref=e3]`. Przekaż ref do click, fill, get i innych akcji. Refy pozostają ważne, dopóki element istnieje; akcja na usuniętym elemencie kończy się błędem REF_STALE.

Każda migawka jest zapisywana w katalogu artefaktów. Wynik dłuższy niż --max-chars jest wyświetlany w częściach: najpierw pierwsza część, a następnie `--offset <line>` dla kolejnej. `find` przeszukuje całość.

Układ tekstu i struktura --json są eksperymentalne i mogą się zmienić w wydaniu minor. Składnia refów i akcje przyjmujące ref pozostają stabilne.

`--diff` zamiast całego drzewa wyświetla ujednolicony diff względem poprzedniej migawki, czyli punktu odniesienia używanego przez `diff`. Wymaga tych samych --scope, -i, --all i --urls co tamta migawka, w przeciwnym razie wyświetlane jest całe drzewo. --offset większy niż 1 oraz webowy --viewport są błędami użycia. Diff dłuższy niż --max-chars jest ucinany na granicy linii i podaje nazwę pliku migawki. Bez poprzedniej migawki wyświetlane jest całe drzewo. Plik nadal otrzymuje całą migawkę.

```sh
npx wdio session snapshot
```

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--depth <n>` | Maksymalna głębokość |
| `--scope <value>` | Migawka tylko poniżej tego refa lub selektora |
| `-i, --interactive` | Tylko elementy interaktywne |
| `--all` | Uwzględnia ukryte elementy |
| `--boxes` | Dołącza obszary ograniczające (bounding boxes) |
| `--viewport` | Tylko to, co znajduje się w viewporcie (web: nie aktualizuje punktu odniesienia dla diff) |
| `--selectors` | Kończy każdą linię z refem jego najlepszym selektorem |
| `--diff` | Wyświetla tylko to, co zmieniło się od poprzedniej migawki, jako ujednolicony diff |
| `--compact` | Pomija nienazwane węzły bez zawartości |
| `-u, --urls` | Uwzględnia atrybuty href linków |
| `--file-only` | Tylko zapisuje plik |
| `--max-chars <n>` | Wyświetla jednorazowo co najwyżej tyle znaków (domyślnie 8000) |
| `--offset <n>` | Wyświetla od tej linii, dla kolejnej części długiej migawki |

**Przykłady**

```sh
# Tylko elementy interaktywne, typowy pierwszy rzut oka
npx wdio session snapshot -i

# Cała strona z celami linków
npx wdio session snapshot --compact --urls

# Tylko część strony
npx wdio session snapshot --scope "#checkout" --depth 4

# Co jest teraz na ekranie
npx wdio session snapshot --viewport -i

# Każdy ref z selektorem do umieszczenia w teście
npx wdio session snapshot --selectors -i

# Wykonaj akcję, potem spójrz ponownie
npx wdio session click e3 && npx wdio session snapshot -i

# Wykonaj akcję, potem zobacz tylko zmiany
npx wdio session click e3 && npx wdio session snapshot -i --diff
```

Zobacz także: [`find`](#find), [`diff`](#diff), [`screenshot`](#screenshot).

## `read` {#read}

Odczytuje tekst strony jako Markdown. Dotyczy: web.

Nagłówki, akapity, elementy list, wiersze tabel i linki wraz z ich URL – z głównej treści, jeśli strona ją oznacza (main, article), w przeciwnym razie z całej strony; nawigacja, stopki i ukryty tekst są pomijane. Ucinane przy --max-chars (domyślnie 6000); informacja o ucięciu podaje, który --offset odczyta kolejną część. Z --scope sekcja jest przewijana do widoku. Używaj tego, aby odpowiedzieć na pytanie „co jest napisane na stronie”; do uzyskania refów, na których można wykonywać akcje, używaj snapshot lub find.

```sh
npx wdio session read
```

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--scope <value>` | Odczytuje tylko poniżej tego refa lub selektora |
| `--max-chars <n>` | Wyświetla co najwyżej tyle znaków (domyślnie 6000) |
| `--offset <n>` | Zaczyna od tego znaku tekstu, dla kolejnej części długiej strony |

**Przykłady**

```sh
# Odczytaj główną treść
npx wdio session read

# Odczytaj jedną sekcję
npx wdio session read --scope e12
```

Zobacz także: [`find`](#find), [`snapshot`](#snapshot), [`get`](#get).

## `find` {#find}

Przeszukuje świeżą migawkę pod kątem tekstu. Dotyczy: web, natywnych aplikacji mobilnych, natywnych aplikacji desktopowych.

Wykonuje nową migawkę i wyświetla każde dopasowanie wraz z otaczającym je węzłem (np. całym elementem listy, aby uwzględnić wartość obok dopasowania), z numerami linii i refami, a także przewija pierwsze dopasowanie do widoku. Dopasowywanie ignoruje wielkość liter, potem spacje ("SO2" znajduje "SO 2"), a następnie szuka wszystkich słów i słów do nich podobnych. Tekst znajdujący się wyłącznie w ukrytych częściach strony (zamknięte menu, karty, „Pokaż więcej”) jest oznaczany jako taki. Tańsze niż odczytywanie całej migawki dużej strony. -A/-B/-C zamiast tego wyświetlają zwykły kontekst linii, jak grep.

```sh
npx wdio session find <text>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `text` | tak | Szukany tekst |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--regex` | Traktuje tekst jako wyrażenie regularne |
| `--scope <value>` | Przeszukuje tylko poniżej tego refa lub selektora |
| `-C, --context <n>` | Liczba linii kontekstu przed i po zamiast otaczającego węzła |
| `-A, --after-context <n>` | Liczba linii kontekstu po każdym dopasowaniu |
| `-B, --before-context <n>` | Liczba linii kontekstu przed każdym dopasowaniem |
| `--offset <n>` | Pomija tyle dopasowań, aby uzyskać kolejne, gdy wynik jest ucięty |

**Przykłady**

```sh
# Znajdź ref przycisku
npx wdio session find "Add to cart"

# Wyświetl wszystkie linki
npx wdio session find "^\s*link" --regex --context 0
```

Zobacz także: [`snapshot`](#snapshot), [`wait`](#wait).

## `diff` {#diff}

Porównuje świeżą migawkę z poprzednią. Dotyczy: web, natywnych aplikacji mobilnych, natywnych aplikacji desktopowych.

Wyświetla ujednolicony diff zmian od ostatniej migawki lub "No changes". Pierwsze wywołanie zapisuje punkt odniesienia. Używaj go po akcji, aby zobaczyć, co zrobiła, bez ponownego odczytywania całej strony. W przypadku web punktem odniesienia jest ostatnia migawka wykonana bez `--viewport`.

```sh
npx wdio session diff
```

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--baseline <value>` | Plik migawki do porównania |
| `--scope <value>` | Migawka tylko w obrębie tego refa lub selektora, jak `snapshot --scope` |
| `--interactive` | Tylko elementy interaktywne, jak `snapshot -i` |

**Przykłady**

```sh
# Zobacz, co zmieniło kliknięcie
npx wdio session click e7 && npx wdio session diff

# Porównaj z zapisaną migawką
npx wdio session diff --baseline before.yml
```

Zobacz także: [`snapshot`](#snapshot), [`find`](#find).

## `screenshot` {#screenshot}

Zapisuje plik PNG viewportu, elementu lub całej strony. Dotyczy: web, natywnych aplikacji mobilnych, natywnych aplikacji desktopowych.

Wyświetla ścieżkę pliku i rozmiar obrazu. Rób zrzut ekranu, gdy pytanie dotyczy układu lub wyglądu; tekst i stan odczytuj za pomocą `snapshot` i `get`.

```sh
npx wdio session screenshot [target]
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `target` | nie | Ref lub selektor elementu do przechwycenia |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--full` | Cała strona (web) |
| `--path <value>` | Plik wyjściowy |

**Przykłady**

```sh
# Przechwyć viewport
npx wdio session screenshot

# Przechwyć jeden element
npx wdio session screenshot e5 --path card.png

# Przechwyć całą stronę
npx wdio session screenshot --full
```

Zobacz także: [`visual`](#visual), [`pdf`](#pdf), [`snapshot`](#snapshot).

## `pdf` {#pdf}

Zapisuje bieżącą stronę jako PDF. Dotyczy: web.

Wywołuje `browser.savePDF`. Sesja BiDi drukuje za pomocą `browsingContext.print`, w trybie headed lub headless, w Chrome, Edge i Firefoksie. Sesja Classic używa `printPage`, które starsze wersje Chrome obsługują tylko w trybie headless.

```sh
npx wdio session pdf [file]
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `file` | nie | Plik wyjściowy (musi kończyć się na .pdf) |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--path <value>` | Plik wyjściowy (musi kończyć się na .pdf) |

**Przykłady**

```sh
# Zapisz report.pdf w bieżącym katalogu
npx wdio session pdf report.pdf
```

Zobacz także: [`screenshot`](#screenshot).

## `source` {#source}

Zapisuje HTML strony lub XML aplikacji. Dotyczy: web, natywnych aplikacji mobilnych, natywnych aplikacji desktopowych.

Zapisuje plik i wyświetla jego ścieżkę oraz rozmiar. Używaj, gdy migawka ukrywa to, czego potrzebujesz, np. atrybuty dla selektora.

```sh
npx wdio session source
```

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--path <value>` | Plik wyjściowy |

**Przykłady**

```sh
# Zapisz HTML w bieżącym katalogu
npx wdio session source --path page.html
```

Zobacz także: [`snapshot`](#snapshot), [`get`](#get).

## `get` {#get}

Odczytuje tekst, html, wartość, atrybut, tytuł, URL, liczbę elementów lub obszar. Dotyczy: web.

Wyświetla wartość, a następnie uruchomiony kod WebdriverIO (`→ …`). Przekaż -q, aby wyświetlić tylko wartość, np. do przechwycenia jej w zmiennej powłoki. Odczytaj wartość, zanim napiszesz dla niej asercję.

```sh
npx wdio session get <sub> [target] [name]
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `sub` | tak | text \| html \| value \| attr \| title \| url \| count \| box |
| `target` | nie | Ref lub selektor (nieużywany dla title i url) |
| `name` | nie | Nazwa atrybutu (tylko attr) |

**Przykłady**

```sh
# Tekst refa
npx wdio session get text e1

# Bieżący URL
npx wdio session get url

# Tylko wartość, do zmiennej powłoki
url=$(npx wdio session get url -q)

# href linku
npx wdio session get attr e3 href

# Ile elementów pasuje
npx wdio session get count "aria/Remove"
```

Zobacz także: [`is`](#is), [`wait`](#wait), [`exec`](#exec).

## `is` {#is}

Sprawdza, czy element jest widoczny, włączony lub zaznaczony. Dotyczy: web.

Wyświetla true lub false, a następnie uruchomiony kod WebdriverIO; przekaż -q, aby wyświetlić tylko wartość. Kod wyjścia wynosi 0 w obu przypadkach.

```sh
npx wdio session is <sub> <target>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `sub` | tak | visible \| enabled \| checked |
| `target` | tak | Ref lub selektor |

**Przykłady**

```sh
# Wyświetl true lub false
npx wdio session is visible e1

# Sprawdź przycisk po jego etykiecie
npx wdio session is enabled "aria/Place order"
```

Zobacz także: [`get`](#get), [`wait`](#wait).

## `logs` {#logs}

Wyświetla logi konsoli, błędy strony, logi sieciowe i logi urządzenia od ostatniego wywołania. Dotyczy: web, natywnych aplikacji mobilnych.

Każde wywołanie przesuwa kursor odczytu, więc następne wywołanie pokazuje tylko nowe wpisy. Uruchom po akcji, aby zobaczyć błędy, które ta akcja spowodowała.

```sh
npx wdio session logs
```

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--errors` | Tylko błędy |
| `--network` | Tylko wpisy sieciowe |
| `--since <value>` | Tylko wpisy nowsze niż podany czas (np. 30s) |
| `--peek` | Nie przesuwa kursora odczytu |
| `--source <browser\|driver\|logcat\|syslog\|main>` | Źródło logów |

**Przykłady**

```sh
# Błędy spowodowane kliknięciem
npx wdio session click e4 && npx wdio session logs --errors

# Ostatnie wpisy, zachowane na następne wywołanie
npx wdio session logs --since 30s --peek
```

Zobacz także: [`requests`](#requests).

## `navigate` {#navigate}

Otwiera URL. Dotyczy: web.

Akceptuje `example.com`, pełne adresy URL oraz ścieżki względne wobec baseUrl. Najpierw opuszcza ewentualną ramkę. Wyświetla nowy URL i tytuł.

```sh
npx wdio session navigate <url>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `url` | tak | URL (względne adresy URL używają baseUrl) |

**Przykłady**

```sh
# Przejdź na stronę i przyjrzyj się jej
npx wdio session navigate /cart && npx wdio session snapshot -i

# Otwórz inną witrynę
npx wdio session navigate example.com
```

Zobacz także: [`back`](#back), [`reload`](#reload), [`wait`](#wait).

## `back` {#back}

Przechodzi wstecz. Dotyczy: web.

```sh
npx wdio session back
```

**Przykłady**

```sh
# Cofnij się o jedną stronę
npx wdio session back
```

Zobacz także: [`forward`](#forward), [`navigate`](#navigate).

## `forward` {#forward}

Przechodzi dalej. Dotyczy: web.

```sh
npx wdio session forward
```

**Przykłady**

```sh
# Przejdź o jedną stronę dalej
npx wdio session forward
```

Zobacz także: [`back`](#back), [`navigate`](#navigate).

## `reload` {#reload}

Przeładowuje stronę. Dotyczy: web.

```sh
npx wdio session reload
```

**Przykłady**

```sh
# Przeładuj i poczekaj, aż sieć się uspokoi
npx wdio session reload && npx wdio session wait --load networkidle
```

Zobacz także: [`navigate`](#navigate), [`wait`](#wait).

## `wait` {#wait}

Czeka na element, tekst, URL, stan ładowania, warunek lub kilka milisekund. Dotyczy: web.

Przekaż dokładnie jedno z: ref lub selektor, --text, --url, --load, --fn lub liczbę milisekund. Po przekroczeniu --limit kończy się kodem wyjścia 1.

Preferuj warunek zamiast pauzy, zarówno tutaj, jak i zamiast `sleep` w łańcuchu. Pauza dłuższa niż 30 sekund jest odrzucana.

```sh
npx wdio session wait [target]
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `target` | nie | Ref, selektor lub liczba milisekund |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--text <value>` | Czeka, aż strona będzie zawierać ten tekst |
| `--url <value>` | Czeka, aż URL będzie pasować (podciąg lub wzorce glob * i **) |
| `--load <value>` | domcontentloaded, load lub networkidle |
| `--fn <value>` | Czeka, aż to wyrażenie JavaScript będzie prawdziwe |
| `--state <value>` | Z celem: visible (domyślnie), hidden, enabled lub disabled |
| `--limit <n>` | Liczba milisekund oczekiwania (domyślnie 10000) |

**Przykłady**

```sh
# Poczekaj, aż ref będzie widoczny
npx wdio session wait e1

# Poczekaj, aż zniknie spinner
npx wdio session wait "aria/Loading" --state hidden

# Wykonaj akcję, poczekaj na wynik, spójrz ponownie
npx wdio session click e3 && npx wdio session wait --text "Cart (1)" && npx wdio session snapshot -i

# Poczekaj na URL
npx wdio session wait --url "**/dashboard"

# Poczekaj, aż żadne żądanie nie będzie w toku
npx wdio session wait --load networkidle

# Pauza 500ms
npx wdio session wait 500
```

Zobacz także: [`find`](#find), [`is`](#is), [`get`](#get).

## `click` {#click}

Klika element. Dotyczy: web, natywnych aplikacji mobilnych, natywnych aplikacji desktopowych.

Wyświetla, co zostało kliknięte, a jeśli kliknięcie spowodowało nawigację – nowy URL. Wykonaj nową migawkę, zanim użyjesz refów na następnej stronie. Kliknięcie ukrytego lub zasłoniętego elementu od razu kończy się błędem z informacją, co przeszkadza. `x,y` klika punkt viewportu (piksele od lewego górnego rogu, jak na zrzucie ekranu) w przypadku czegoś, co nie ma refa, np. canvas lub mapy.

```sh
npx wdio session click <target>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `target` | tak | Ref (e12), selektor WebdriverIO lub współrzędne viewportu x,y |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--double` | Dwukrotne kliknięcie |
| `--right` | Kliknięcie prawym przyciskiem |
| `--new-tab` | Otwiera link w nowej karcie i przełącza się na nią |

**Przykłady**

```sh
# Kliknij ref z ostatniej migawki
npx wdio session click e3

# Kliknij po nazwie dostępnej
npx wdio session click "aria/Add to cart"

# Kliknij, poczekaj, spójrz ponownie
npx wdio session click e3 && npx wdio session wait --load networkidle && npx wdio session snapshot -i

# Otwórz link w nowej karcie
npx wdio session click e8 --new-tab

# Kliknij punkt viewportu, np. na mapie
npx wdio session click 320,480
```

Zobacz także: [`tap`](#tap), [`fill`](#fill), [`wait`](#wait), [`snapshot`](#snapshot).

## `tap` {#tap}

Stuka w element (mobile). Dotyczy: natywnych aplikacji mobilnych.

```sh
npx wdio session tap <target>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `target` | tak | Ref (e12) lub selektor WebdriverIO |

**Przykłady**

```sh
# Stuknij w ref z ostatniej migawki
npx wdio session tap e2
```

Zobacz także: [`click`](#click), [`long-press`](#long-press), [`swipe`](#swipe).

## `fill` {#fill}

Zastępuje wartość pola wejściowego. Dotyczy: web, natywnych aplikacji mobilnych, natywnych aplikacji desktopowych.

Najpierw czyści pole. Aby pisać w elemencie, który ma fokus, użyj `type`; aby wysłać klawisze takie jak Enter, użyj `press`.

```sh
npx wdio session fill <target> <text..>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `target` | tak | Ref (e12) lub selektor WebdriverIO |
| `text` | tak | Tekst (słowa po celu są łączone spacjami) |

**Przykłady**

```sh
# Wypełnij pole
npx wdio session fill e2 ada@example.com

# Wypełnij formularz i go wyślij
npx wdio session fill e2 ada@example.com && npx wdio session fill e4 secret && npx wdio session press Enter
```

Zobacz także: [`type`](#type), [`press`](#press), [`select`](#select), [`check`](#check).

## `type` {#type}

Wpisuje tekst w element lub w element z fokusem. Dotyczy: web, natywnych aplikacji mobilnych, natywnych aplikacji desktopowych.

Wysyła tekst jako naciśnięcia klawiszy bez czyszczenia czegokolwiek: `type e2 Ada` wpisuje w e2, `type Ada` w element, który ma fokus. Aby zastąpić wartość, użyj `fill`.

```sh
npx wdio session type <text..>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `text` | tak | Tekst (słowa są łączone spacjami). Zacznij od refa, np. `type e2 Ada`, aby wpisać w ten element zamiast w element z fokusem |

**Przykłady**

```sh
# Wpisz w pole
npx wdio session type e5 hello

# Wpisz w element, który ma fokus
npx wdio session focus e5 && npx wdio session type "hello"
```

Zobacz także: [`fill`](#fill), [`press`](#press), [`focus`](#focus).

## `press` {#press}

Naciska klawisze, np. Enter, Control+a. Dotyczy: web, natywnych aplikacji desktopowych.

Łącz klawisze za pomocą +. Nazwy ignorują wielkość liter; akceptowane są skróty ctrl, cmd, esc, up, down, left i right.

```sh
npx wdio session press <keys>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `keys` | tak | Kombinacja klawiszy |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--times <n>` | Naciska tyle razy (do 100), np. aby przesunąć suwak |

**Przykłady**

```sh
# Wyślij formularz
npx wdio session press Enter

# Przesuń suwak z fokusem o pięć kroków
npx wdio session press ArrowRight --times 5

# Zaznacz wszystko
npx wdio session press Control+a

# Przenieś fokus wstecz
npx wdio session press Shift+Tab
```

Zobacz także: [`type`](#type), [`fill`](#fill).

## `select` {#select}

Wybiera opcję elementu `<select>`. Dotyczy: web.

```sh
npx wdio session select <target> <value>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `target` | tak | Ref (e12) lub selektor WebdriverIO |
| `value` | tak | Tekst, wartość lub indeks opcji |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--by <text\|value\|index>` | Sposób dopasowania opcji (domyślnie text) |

**Przykłady**

```sh
# Wybierz po widocznym tekście
npx wdio session select e6 Germany

# Wybierz po wartości
npx wdio session select e6 de --by value
```

Zobacz także: [`fill`](#fill), [`check`](#check).

## `upload` {#upload}

Ustawia pole wyboru pliku. Dotyczy: web.

Ścieżka jest względna wobec katalogu roboczego. Wskaż sam element `<input type="file">`, a nie przycisk otwierający okno wyboru.

```sh
npx wdio session upload <target> <file>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `target` | tak | Ref (e12) lub selektor WebdriverIO |
| `file` | tak | Plik do przesłania |

**Przykłady**

```sh
# Dołącz plik
npx wdio session upload e9 ./fixtures/avatar.png
```

Zobacz także: [`fill`](#fill).

## `hover` {#hover}

Przesuwa wskaźnik nad element. Dotyczy: web, natywnych aplikacji desktopowych.

```sh
npx wdio session hover <target>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `target` | tak | Ref (e12) lub selektor WebdriverIO |

**Przykłady**

```sh
# Otwórz menu po najechaniu i przyjrzyj się mu
npx wdio session hover e4 && npx wdio session snapshot -i
```

Zobacz także: [`click`](#click).

## `focus` {#focus}

Ustawia fokus na elemencie. Dotyczy: web.

```sh
npx wdio session focus <target>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `target` | tak | Ref (e12) lub selektor WebdriverIO |

**Przykłady**

```sh
# Ustaw fokus na polu przed `type`
npx wdio session focus e5
```

Zobacz także: [`type`](#type), [`press`](#press).

## `check` {#check}

Zaznacza pole wyboru lub przycisk radiowy. Dotyczy: web.

Nic nie robi, jeśli element jest już zaznaczony, i kończy się błędem, jeśli ostatecznie nie zostanie zaznaczony.

```sh
npx wdio session check <target>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `target` | tak | Ref (e12) lub selektor WebdriverIO |

**Przykłady**

```sh
# Zaakceptuj regulamin
npx wdio session check e7
```

Zobacz także: [`uncheck`](#uncheck), [`is`](#is).

## `uncheck` {#uncheck}

Odznacza pole wyboru. Dotyczy: web.

Nic nie robi, jeśli pole jest już odznaczone. Zaznaczonego przycisku radiowego nie można odznaczyć.

```sh
npx wdio session uncheck <target>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `target` | tak | Ref (e12) lub selektor WebdriverIO |

**Przykłady**

```sh
# Zrezygnuj z newslettera
npx wdio session uncheck e7
```

Zobacz także: [`check`](#check), [`is`](#is).

## `drag` {#drag}

Przeciąga element na inny. Dotyczy: web, natywnych aplikacji mobilnych, natywnych aplikacji desktopowych.

```sh
npx wdio session drag <from> <to>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `from` | tak | Ref lub selektor elementu do przeciągnięcia |
| `to` | tak | Ref lub selektor miejsca upuszczenia |

**Przykłady**

```sh
# Przenieś kartę do innej kolumny
npx wdio session drag e3 e9
```

Zobacz także: [`scroll`](#scroll).

## `scroll` {#scroll}

Przewija element do widoku lub przewija stronę. Dotyczy: web.

Bez celu przewija w dół o 600px. Treść ładowana leniwie pojawia się w następnej migawce.

```sh
npx wdio session scroll [target]
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `target` | nie | Ref, selektor, up, down, top lub bottom |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--px <n>` | Liczba pikseli dla up/down (domyślnie 600) |

**Przykłady**

```sh
# Przewiń element do widoku
npx wdio session scroll e40

# Załaduj więcej wyników i przyjrzyj się im
npx wdio session scroll bottom && npx wdio session snapshot -i

# Przewiń o dwa ekrany
npx wdio session scroll down --px 1200
```

Zobacz także: [`swipe`](#swipe), [`snapshot`](#snapshot).

## `swipe` {#swipe}

Przesuwa palcem po ekranie (mobile). Dotyczy: natywnych aplikacji mobilnych.

```sh
npx wdio session swipe <direction>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `direction` | tak | up \| down \| left \| right |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--percent <n>` | Długość przesunięcia 0..1 |

**Przykłady**

```sh
# Przewiń listę i przyjrzyj się jej
npx wdio session swipe up && npx wdio session snapshot
```

Zobacz także: [`scroll`](#scroll), [`tap`](#tap).

## `long-press` {#long-press}

Długo naciska element (mobile). Dotyczy: natywnych aplikacji mobilnych.

```sh
npx wdio session long-press <target>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `target` | tak | Ref (e12) lub selektor WebdriverIO |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--duration <n>` | Milisekundy |

**Przykłady**

```sh
# Otwórz menu kontekstowe
npx wdio session long-press e4 --duration 1500
```

Zobacz także: [`tap`](#tap).

## `tabs` {#tabs}

Wyświetla, otwiera, przełącza lub zamyka karty. Dotyczy: web.

Bez podpolecenia wyświetla listę kart z ich indeksami; bieżąca karta jest oznaczona. `new` otwiera kartę i przełącza się na nią. `switch` i `close` przyjmują indeks lub uchwyt.

```sh
npx wdio session tabs [sub] [arg]
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `sub` | nie | switch \| new \| close |
| `arg` | nie | Indeks, uchwyt lub URL |

**Przykłady**

```sh
# Wyświetl karty
npx wdio session tabs

# Otwórz kartę
npx wdio session tabs new http://localhost:3000/help

# Wróć do pierwszej karty
npx wdio session tabs switch 0

# Zamknij drugą kartę
npx wdio session tabs close 1
```

Zobacz także: [`windows`](#windows), [`frame`](#frame).

## `windows` {#windows}

Wyświetla lub przełącza okna. Dotyczy: web, natywnych aplikacji desktopowych.

```sh
npx wdio session windows [sub] [arg]
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `sub` | nie | switch |
| `arg` | nie | Indeks lub uchwyt |

**Przykłady**

```sh
# Wyświetl okna
npx wdio session windows

# Przełącz na drugie okno
npx wdio session windows switch 1
```

Zobacz także: [`tabs`](#tabs).

## `frame` {#frame}

Przełącza do iframe, do ramki nadrzędnej lub na najwyższy poziom. Dotyczy: web.

Migawka strony już pokazuje zawartość jej elementów iframe, z refami, których akcje mogą używać bezpośrednio, więc `frame` jest potrzebne tylko do pracy przez dłuższy czas wewnątrz jednej ramki lub do obejrzenia ramki, którą migawka skróciła. Migawki i akcje dotyczą bieżącej ramki, dopóki nie przełączysz się z powrotem. `navigate` wraca do dokumentu najwyższego poziomu.

```sh
npx wdio session frame <target>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `target` | tak | Ref, selektor, parent lub top |

**Przykłady**

```sh
# Wejdź do iframe i zajrzyj do środka
npx wdio session frame e12 && npx wdio session snapshot -i

# Wróć do strony
npx wdio session frame top
```

Zobacz także: [`tabs`](#tabs), [`snapshot`](#snapshot).

## `contexts` {#contexts}

Wyświetla lub przełącza konteksty native/webview. Dotyczy: natywnych aplikacji mobilnych.

```sh
npx wdio session contexts [sub] [name]
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `sub` | nie | switch |
| `name` | nie | Nazwa kontekstu |

**Przykłady**

```sh
# Wyświetl konteksty NATIVE_APP i WEBVIEW
npx wdio session contexts

# Steruj webview
npx wdio session contexts switch WEBVIEW_com.example.shop
```

Zobacz także: [`snapshot`](#snapshot).

## `dialog` {#dialog}

Akceptuje, odrzuca lub raportuje otwarte okno dialogowe. Dotyczy: web, natywnych aplikacji mobilnych.

Otwarte okno alert, confirm lub prompt blokuje inne akcje, które kończą się błędem ze wskazówką, aby uruchomić to polecenie.

```sh
npx wdio session dialog <sub>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `sub` | tak | accept \| dismiss \| status |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--text <value>` | Tekst dla prompt (tylko accept) |

**Przykłady**

```sh
# Pokaż otwarte okno dialogowe
npx wdio session dialog status

# Potwierdź
npx wdio session dialog accept

# Odpowiedz na prompt
npx wdio session dialog accept --text "Ada"
```

Zobacz także: [`click`](#click).

## `app` {#app}

Uruchamia, zamyka, instaluje lub odpytuje aplikację. Dotyczy: natywnych aplikacji mobilnych, natywnych aplikacji desktopowych.

```sh
npx wdio session app <sub> <id>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `sub` | tak | launch \| terminate \| install \| state |
| `id` | tak | Id aplikacji, bundle id lub plik |

**Przykłady**

```sh
# Uruchom ponownie aplikację
npx wdio session app terminate com.example.shop && npx wdio session app launch com.example.shop

# Czy działa?
npx wdio session app state com.example.shop
```

Zobacz także: [`deeplink`](#deeplink), [`background`](#background).

## `deeplink` {#deeplink}

Otwiera deep link. Dotyczy: natywnych aplikacji mobilnych.

```sh
npx wdio session deeplink <url>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `url` | tak | URL |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--package <value>` | Pakiet Android lub bundle id iOS |

**Przykłady**

```sh
# Otwórz ekran produktu
npx wdio session deeplink shop://product/42 --package com.example.shop
```

Zobacz także: [`app`](#app).

## `rotate` {#rotate}

Obraca urządzenie. Dotyczy: natywnych aplikacji mobilnych.

```sh
npx wdio session rotate <orientation>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `orientation` | tak | portrait \| landscape |

**Przykłady**

```sh
# Obróć urządzenie bokiem
npx wdio session rotate landscape
```

## `keyboard` {#keyboard}

Ukrywa klawiaturę ekranową. Dotyczy: natywnych aplikacji mobilnych.

```sh
npx wdio session keyboard <sub>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `sub` | tak | hide |

**Przykłady**

```sh
# Odsłoń elementy pod klawiaturą
npx wdio session keyboard hide
```

## `background` {#background}

Przenosi aplikację do tła. Dotyczy: natywnych aplikacji mobilnych.

```sh
npx wdio session background <seconds>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `seconds` | tak | Sekundy (-1 pozostawia ją w tle) |

**Przykłady**

```sh
# Przenieś aplikację do tła na 3 sekundy
npx wdio session background 3
```

Zobacz także: [`app`](#app).

## `lock` {#lock}

Blokuje urządzenie. Dotyczy: natywnych aplikacji mobilnych.

```sh
npx wdio session lock
```

**Przykłady**

```sh
# Zablokuj ekran
npx wdio session lock
```

Zobacz także: [`unlock`](#unlock).

## `unlock` {#unlock}

Odblokowuje urządzenie. Dotyczy: natywnych aplikacji mobilnych.

```sh
npx wdio session unlock
```

**Przykłady**

```sh
# Odblokuj ekran
npx wdio session unlock
```

Zobacz także: [`lock`](#lock).

## `geolocation` {#geolocation}

Ustawia geolokalizację. Dotyczy: web, natywnych aplikacji mobilnych.

```sh
npx wdio session geolocation <lat> <lon>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `lat` | tak | Szerokość geograficzna |
| `lon` | tak | Długość geograficzna |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--accuracy <n>` | Dokładność w metrach |

**Przykłady**

```sh
# Udawaj, że jesteś w Berlinie
npx wdio session geolocation 52.52 13.405
```

Zobacz także: [`emulate`](#emulate).

## `emulate` {#emulate}

Emuluje urządzenie, viewport, sieć, procesor, zegar lub zakres emulacji BiDi. Dotyczy: web.

Emulacja obowiązuje do `emulate reset` lub do zakończenia sesji; ponowne ustawienie tego samego rodzaju ją zastępuje. `emulate device` bez wartości wyświetla nazwy urządzeń. Presety sieci i dławienie procesora wymagają przeglądarki opartej na Chromium.

```sh
npx wdio session emulate <sub> [value]
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `sub` | tak | device \| viewport \| network \| cpu \| clock \| color-scheme \| user-agent \| media \| locale \| timezone \| touch \| orientation \| screen \| viewport-meta \| text-layout \| scripting \| scrollbar \| forced-colors \| reset |
| `value` | nie | Wartość dla emulacji |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--dpr <n>` | Współczynnik pikseli urządzenia (viewport) |
| `--tick <n>` | Przesuwa emulowany zegar o podaną liczbę ms (clock) |

**Przykłady**

```sh
# Emuluj telefon
npx wdio session emulate device "iPhone 15"

# Ustaw viewport
npx wdio session emulate viewport 375x812 --dpr 3

# Przejdź w tryb offline
npx wdio session emulate network offline

# Tryb ciemny
npx wdio session emulate color-scheme dark

# Zamroź datę
npx wdio session emulate clock 2030-01-01T00:00:00Z

# Ogranicz animacje
npx wdio session emulate media prefersReducedMotion=reduce

# Cofnij wszystkie emulacje
npx wdio session emulate reset
```

Zobacz także: [`geolocation`](#geolocation), [`screenshot`](#screenshot).

## `requests` {#requests}

Wyświetla przechwycone żądania sieciowe (BiDi). Dotyczy: web.

```sh
npx wdio session requests
```

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--filter <value>` | Podciąg lub wzorzec glob |
| `--failed` | Tylko nieudane żądania |
| `--since <value>` | Tylko żądania nowsze niż podany czas |
| `--limit <n>` | Maksymalna liczba linii (domyślnie 50) |

**Przykłady**

```sh
# Tylko wywołania API
npx wdio session requests --filter "**/api/**"

# Żądania, które zepsuło kliknięcie
npx wdio session click e3 && npx wdio session requests --failed --since 10s
```

Zobacz także: [`mock`](#mock), [`logs`](#logs).

## `mock` {#mock}

Mockuje odpowiedzi dla wzorca URL (BiDi). Dotyczy: web.

Wyświetla id mocka (m1, m2, …). Ponowne mockowanie tego samego wzorca zastępuje wcześniejszy mock.

```sh
npx wdio session mock <pattern>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `pattern` | tak | Wzorzec URL |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--status <n>` | Kod statusu |
| `--body <value>` | Treść jako JSON/tekst lub ścieżka do pliku |
| `--header <value>` | Nagłówek k:v (można powtarzać) |
| `--abort` | Przerywa pasujące żądania |
| `--method <value>` | Tylko ta metoda |
| `--once` | Tylko następne żądanie |

**Przykłady**

```sh
# Zwróć stały JSON
npx wdio session mock "**/api/user" --body '{"name":"Mocked"}'

# Spraw, by następne żądanie się nie powiodło
npx wdio session mock "**/api/cart" --status 500 --once

# Blokuj obrazy
npx wdio session mock "**/*.png" --abort
```

Zobacz także: [`unmock`](#unmock), [`requests`](#requests).

## `unmock` {#unmock}

Usuwa mocki. Dotyczy: web.

```sh
npx wdio session unmock [pattern]
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `pattern` | nie | Wzorzec lub id mocka |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--all` | Usuwa wszystkie mocki |

**Przykłady**

```sh
# Usuń jeden mock
npx wdio session unmock m1

# Usuń wszystkie mocki
npx wdio session unmock --all
```

Zobacz także: [`mock`](#mock).

## `cookies` {#cookies}

Pobiera, ustawia lub czyści ciasteczka. Dotyczy: web.

Bez podpolecenia wyświetla wszystkie ciasteczka jako name=value. `clear` bez nazwy usuwa wszystkie ciasteczka.

```sh
npx wdio session cookies [sub] [name] [value]
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `sub` | nie | get \| set \| clear |
| `name` | nie | Nazwa ciasteczka |
| `value` | nie | Wartość ciasteczka |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--domain <value>` | Domena ciasteczka (set) |
| `--path <value>` | Ścieżka ciasteczka (set) |
| `--http-only` | Ciasteczko HttpOnly (set) |
| `--secure` | Ciasteczko Secure (set) |
| `--same-site <value>` | lax, strict, none lub default (set) |
| `--expiry <n>` | Wygaśnięcie jako znacznik czasu Unix w sekundach (set) |

**Przykłady**

```sh
# Wyświetl ciasteczka
npx wdio session cookies

# Wartość jednego ciasteczka
npx wdio session cookies get session

# Ustaw ciasteczko i przeładuj
npx wdio session cookies set session abc && npx wdio session reload

# Usuń wszystkie ciasteczka
npx wdio session cookies clear
```

Zobacz także: [`storage`](#storage), [`state`](#state).

## `storage` {#storage}

Pobiera, ustawia lub czyści localStorage (lub sessionStorage). Dotyczy: web.

Bez podpolecenia wyświetla wszystkie wpisy. `clear` bez klucza opróżnia magazyn.

```sh
npx wdio session storage [sub] [key] [value]
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `sub` | nie | get \| set \| clear |
| `key` | nie | Klucz |
| `value` | nie | Wartość |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--session-storage` | Używa sessionStorage |

**Przykłady**

```sh
# Wyświetl localStorage
npx wdio session storage

# Ustaw klucz
npx wdio session storage set token abc

# Opróżnij sessionStorage
npx wdio session storage clear --session-storage
```

Zobacz także: [`cookies`](#cookies), [`state`](#state).

## `state` {#state}

Zapisuje lub wczytuje ciasteczka i magazyn. Dotyczy: web.

`save` zapisuje ciasteczka, localStorage i sessionStorage bieżącego originu do pliku JSON. `load` otwiera ten origin i je przywraca, np. aby pominąć logowanie.

```sh
npx wdio session state <sub> <file>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `sub` | tak | save \| load |
| `file` | tak | Plik stanu |

**Przykłady**

```sh
# Zapisz stan zalogowania
npx wdio session state save .wdio/logged-in.json

# Zacznij jako zalogowany
npx wdio session state load .wdio/logged-in.json && npx wdio session reload
```

Zobacz także: [`cookies`](#cookies), [`storage`](#storage).

## `visual` {#visual}

Migawki wizualne przez @wdio/visual-service. Dotyczy: web, natywnych aplikacji mobilnych, natywnych aplikacji desktopowych.

`save` zapisuje obraz bazowy w .wdio/visual/baseline, `check` porównuje z nim i wyświetla różnicę, `accept` zamienia ostatni rzeczywisty obraz w obraz bazowy, `list` pokazuje tagi. Wymaga @wdio/visual-service w projekcie.

```sh
npx wdio session visual <sub> [tag]
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `sub` | tak | save \| check \| accept \| list |
| `tag` | nie | Tag obrazu |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--element <value>` | Tylko ten element |
| `--full` | Cała strona |
| `--tabbable` | Strona z elementami osiągalnymi klawiszem Tab |
| `--threshold <n>` | Dopuszczalna różnica w procentach (domyślnie 0) |
| `--all` | accept: wszystkie tagi |

**Przykłady**

```sh
# Zapisz obraz bazowy
npx wdio session visual save cart

# Porównaj z nim
npx wdio session visual check cart --threshold 0.5

# Zaakceptuj zamierzoną zmianę
npx wdio session visual accept cart
```

Zobacz także: [`screenshot`](#screenshot).

## `trace` {#trace}

Rejestruje każdy krok ze zrzutami ekranu i migawkami.

`stop` wyświetla katalog śladu i transkrypcję kroków.

```sh
npx wdio session trace <sub>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `sub` | tak | start \| stop |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--screenshots` | Zrzut ekranu po każdym kroku (użyj --no-screenshots, aby pominąć) |
| `--snapshots` | Migawka po każdym kroku (użyj --no-snapshots, aby pominąć) |

**Przykłady**

```sh
# Rozpocznij śledzenie
npx wdio session trace start

# Zatrzymaj i wyświetl transkrypcję
npx wdio session trace stop
```

Zobacz także: [`record`](#record), [`history`](#history).

## `record` {#record}

Nagrywa wideo. Dotyczy: web, natywnych aplikacji mobilnych.

```sh
npx wdio session record <sub>
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `sub` | tak | start \| stop |

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--fps <n>` | Klatki na sekundę (domyślnie 5) |
| `--path <value>` | Plik wyjściowy |

**Przykłady**

```sh
# Rozpocznij nagrywanie
npx wdio session record start

# Zatrzymaj i zapisz wideo
npx wdio session record stop --path checkout.mp4
```

Zobacz także: [`trace`](#trace), [`screenshot`](#screenshot).

## `history` {#history}

Wyświetla zarejestrowane kroki.

Każda akcja zmieniająca stronę rejestruje uruchomiony kod WebdriverIO. `export` zamienia tę historię w specyfikację testu.

```sh
npx wdio session history
```

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--clear` | Czyści historię |

**Przykłady**

```sh
# Pokaż dotychczasowe kroki
npx wdio session history

# Zacznij rejestrowanie od nowa przed krokami, które chcesz zachować
npx wdio session history --clear
```

Zobacz także: [`export`](#export), [`exec`](#exec).

## `export` {#export}

Generuje specyfikację testu z historii.

Zapisuje specyfikację describe/it z zarejestrowanymi krokami. Refy stają się stabilnymi selektorami, a helpery – niestandardowymi poleceniami. Bez --out plik trafia do katalogu artefaktów. Uruchom go za pomocą `wdio run`, aby potwierdzić, że przechodzi.

```sh
npx wdio session export
```

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--out <value>` | Plik wyjściowy |
| `--title <value>` | Tytuł zestawu testów |
| `--page-objects` | Generuje page objects |
| `--framework <mocha\|jasmine>` | Framework (domyślnie mocha) |

**Przykłady**

```sh
# Zapisz specyfikację
npx wdio session export --out test/specs/cart.e2e.ts

# Zapisz specyfikację i ją uruchom
npx wdio session export --out test/specs/cart.e2e.ts && npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

Zobacz także: [`history`](#history), [`helpers`](#helpers).

## `resume` {#resume}

Wznawia test wstrzymany przez wdio run --debug=agent.

`wdio run --debug=agent` wstrzymuje niepowodzący test i udostępnia go jako sesję debug-`<worker>`. Zbadaj go dowolną akcją, a następnie wznów. `close` na tej sesji zamiast tego powoduje niepowodzenie testu.

```sh
npx wdio session resume
```

**Przykłady**

```sh
# Przyjrzyj się wstrzymanemu testowi, a potem pozwól mu kontynuować
npx wdio session -s debug-0-0 snapshot -i && npx wdio session -s debug-0-0 resume
```

Zobacz także: [`close`](#close), [`list`](#list).

## `doctor` {#doctor}

Sprawdza Twoje środowisko.

Wyświetla jedną linię na sprawdzenie wraz z poprawką dla każdego niepowodzenia. Kończy się kodem 1, gdy któreś sprawdzenie się nie powiedzie.

```sh
npx wdio session doctor [target]
```

**Argumenty**

| Nazwa | Wymagany | Opis |
| --- | --- | --- |
| `target` | nie | Sprawdza tylko to, czego potrzebuje ten cel |

**Przykłady**

```sh
# Sprawdź wszystko
npx wdio session doctor

# Sprawdź, czego potrzebuje sesja Android
npx wdio session doctor android
```

Zobacz także: [`open`](#open).

## `skill` {#skill}

Wyświetla skill agenta.

```sh
npx wdio session skill
```

**Flagi**

| Flaga | Opis |
| --- | --- |
| `--install <value>` | Zapisuje go do .agents/skills/wdio-session/SKILL.md (lub do tego katalogu) |

**Przykłady**

```sh
# Wyświetl skill
npx wdio session skill

# Dodaj go do tego projektu
npx wdio session skill --install .
```