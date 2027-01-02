---
id: dashboard
title: Panel
description: "Obserwuj przebieg testów na żywo w panelu DevTools, uruchamiaj ponownie pojedyncze testy lub zestawy oraz konfiguruj okno panelu i backend."
---

Tryb live otwiera interfejs DevTools w zewnętrznym oknie przeglądarki i przesyła przebieg testów w czasie rzeczywistym. Jest interaktywnym odpowiednikiem [Trace Mode](/docs/devtools/wdio/trace-mode), który pomija interfejs i zamiast tego zapisuje przenośny artefakt do użytku offline. Tryb live jest domyślnie włączony (`mode: 'live'`), więc samo uruchomienie testów WebdriverIO otwiera panel.

Po uruchomieniu testów interfejs DevTools automatycznie otwiera się w zewnętrznym oknie przeglądarki, a testy natychmiast zaczynają się wykonywać z wizualizacją w czasie rzeczywistym. Po zakończeniu pierwszego przebiegu użyj przycisków odtwarzania, aby ponownie uruchomić pojedyncze testy lub zestawy, oraz przycisku zatrzymania, aby w dowolnym momencie przerwać trwające testy.

## Co pokazuje panel {#what-the-dashboard-shows}

- **Podgląd przeglądarki na żywo** — obserwuj testowaną przeglądarkę podczas wykonywania poleceń.
- **Postęp testów** — zestawy i testy aktualizują się w trakcie działania.
- **Wykonywanie poleceń** — każda akcja pojawia się na bieżąco, w momencie wykonania. Oczekiwanie (wait) pojawia się, gdy tylko się rozpocznie, jako jeden wiersz z zagnieżdżonymi pod nim poleceniami wydawanymi przez jego warunek; zobacz [Waits](/docs/devtools/wdio/trace-mode#waits). W WebdriverIO ładowanie strony lub kliknięcie (`url`, `navigateTo`, `click`, `elementClick`) również pojawia się, gdy tylko się rozpocznie, więc wolno ładująca się pierwsza strona nie pozostawia pustej listy. Wiersz, który wciąż trwa, zamiast czasu trwania wyświetla „running”, dopóki się nie zakończy.
- **Zakładki obszaru roboczego** — Actions i Metadata, a także Source, Log, Console, Network i Errors (każda z licznikiem) oraz Compare po użyciu [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun).

## Funkcje trybu live {#live-mode-features}

- **[Interaktywne ponowne uruchamianie i wizualizacja testów](/docs/devtools/wdio/interactive-test-rerunning)** — podgląd przeglądarki w czasie rzeczywistym z możliwością ponownego uruchamiania testów
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** — zapisz migawkę nieudanego testu, uruchom go ponownie i porównaj oba przebiegi obok siebie
- **[Console Logs](/docs/devtools/wdio/console-logs)** — przechwytuj i przeglądaj wyjście konsoli przeglądarki
- **[Network Logs](/docs/devtools/wdio/network-logs)** — monitoruj wywołania API i aktywność sieciową
- **[Metadata](/docs/devtools/wdio/metadata)** — capabilities sesji, środowisko i czasy dla każdej sesji przeglądarki
- **[TestLens](/docs/devtools/wdio/testlens)** — przechodź do kodu źródłowego dzięki inteligentnej nawigacji po kodzie
- **[Obsługa wielu frameworków](/docs/devtools/wdio/multi-framework-support)** — działa z Mocha, Jasmine i Cucumber
- **[Session Screencast](/docs/devtools/wdio/screencast)** — automatyczne nagrywanie wideo sesji przeglądarki

## Maskowanie haseł {#password-masking}

Strona odtwarzana z przebiegu nigdy nie pokazuje tego, co wpisano w pole hasła — zarówno w trybie live, jak i trace, we wszystkich czterech adapterach. Kolektor zastępuje wartość każdego `<input type="password">` ciągiem `••••`, stałym symbolem zastępczym ukrywającym jej długość, zanim opuści ona przeglądarkę: w kotwicy DOM, w zapisach stanu pól i w każdej mutacji atrybutu `value`, naciśnięcie po naciśnięciu klawisza. Pole, które przełącznik „pokaż hasło” zamienił w pole tekstowe, pozostaje zamaskowane. Puste pole pozostaje puste, a każde inne pole (tekstowe, e-mail, wyszukiwania, textarea, regiony edytowalne) jest zapisywane tak, jak je wpisano.

Ten sam przełącznik usuwa wpisane hasło z wierszy, ruchu sieciowego, konsoli i śladu (trace), bez konieczności jego wymieniania: zobacz [Redagowanie sekretów](#secret-redaction). Wiersz, w którym je wpisano, wygląda tak: `setValue("#password", "••••")`.

`maskSelectors` maskuje większą część odtwarzanej strony: tekst, wartość oraz atrybuty `aria-label`, `title`, `alt` i `placeholder` każdego elementu dopasowanego przez selektor CSS oraz wszystkiego, co się w nim znajduje, niezależnie od tego, czy jest to hasło (numer konta, adres). Zakładka A11y nazywa taki element `••••`, nazwa elementu nadrzędnego zawiera `••••` w miejscu zamaskowanego tekstu, a ani zakładka A11y, ani lista elementów nie lokalizuje żadnego z nich po tekście. `maskInputs: false` wyłącza maskowanie haseł i automatyczne redagowanie; selektory podane w `maskSelectors` i wartości wymienione w `secrets` nadal obowiązują.

| Opcja | Wartości | Domyślnie | Opis |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | Maskuje pola haseł na odtwarzanej stronie oraz usuwa to, co w nie wpisano, a także wartości nagłówków i ciasteczek uwierzytelniających z tego, co adapter wysyła i zapisuje. `false` zapisuje je tak, jak je wpisano (bieżąca wartość hasła i tak nie trafia do kotwicy DOM). |
| `maskSelectors` | `string[]` | `[]` | Selektory CSS, których dopasowania również mają zamaskowany tekst i wartość na odtwarzanej stronie. |

Adapter Pythona przyjmuje te same opcje jako `enable(mask_inputs=..., mask_selectors=[...])`, `--devtools-no-mask-inputs` / `--devtools-mask-selector`, klucze ini `devtools_mask_inputs` / `devtools_mask_selectors` lub `DEVTOOLS_MASK_INPUTS=0` / `DEVTOOLS_MASK_SELECTORS=".a,.b"`.

**Nie obejmuje** maskowania strony: tekstu, który strona wyświetla sama z siebie, chyba że obejmuje go wpis w `maskSelectors` (pod selektorem atrybuty inne niż `value`, `aria-label`, `title`, `alt` i `placeholder`, takie jak `data-*` czy `href`, są odtwarzane w oryginalnej postaci); pola, które strona tworzy jako `type="password"` i zamienia w pole tekstowe, zanim kolektor je odczyta; polityki zmienionej przez `configure()` w Selenium po utworzeniu sterownika, która obowiązuje od następnej sesji; oraz aplikacji natywnych, które nie mają DOM. To, czego nie obejmuje redagowanie, wymieniono poniżej.

## Redagowanie sekretów {#secret-redaction}

**Hasła i dane uwierzytelniające są domyślnie redagowane.** Zanim test wpisze coś do `<input type="password">` (WebdriverIO `setValue` / `addValue`, Selenium `sendKeys`, Nightwatch `setValue` / `setPassword` / `sendKeys` / `updateValue`, Python `send_keys`), adapter odczytuje typ pola i w przypadku pola hasła dodaje wpisywaną wartość do zestawu redagowanych wartości przebiegu, więc wiersz, w którym jest wpisywana, już zawiera `••••` — stały symbol zastępczy ukrywający jej długość. Od tego momentu wartość jest zastępowana we wszystkim, co adapter wysyła lub zapisuje: w każdym wierszu, wyniku i błędzie (lista Actions, tytuły kroków po ponownym wysłaniu, sekcje Log i Errors), w `transcript.md` i zdarzeniach akcji śladu, w liniach konsoli i przechwyconym stdout, w adresach URL, nagłówkach i treściach żądań sieciowych, w kotwicy DOM i każdej mutacji, w przechwyconych danych elementów i dostępności, w kodzie źródłowym testu, drzewie zestawów i metadanych przebiegu. Niezależnie od wpisywania wartości nagłówków `Authorization`, `Proxy-Authorization`, `Cookie` i `Set-Cookie` są zastępowane w polach `headers`, `requestHeaders` i `responseHeaders` każdego wiersza sieciowego, a tym samym w pliku HAR śladu, z zachowaniem nazw nagłówków; wartość każdego ciasteczka w polu `cookies` wiersza nawigacji (`document.cookie`) jest zastępowana z zachowaniem jego nazwy, podobnie jak `value` każdego obiektu ciasteczka zwracanego przez polecenie (`getCookies`). Wszystko to zależy od `maskInputs`: `maskInputs: false` wyłącza to razem z maskowaniem strony.

Odczyt typu pola to jedno odwołanie do sterownika na każde polecenie wpisywania, którego wartość ma co najmniej 4 znaki i nie jest jeszcze znana, wykonywane przed wysłaniem klawiszy. WebdriverIO rozpoczyna go w `beforeCommand` polecenia `elementSendKeys` wydawanego przez `setValue` / `addValue` (odczytując właściwość `type` elementu), nie blokując tego hooka, i czeka na niego dopiero przed zapisaniem wiersza; Selenium czeka na `getProperty('type')` na elemencie, zanim `sendKeys` dotrze do sterownika; Nightwatch kolejkuje `perform` przed poleceniem wpisywania, które uruchamia jeden skrypt przez surowy transport WebDriver, rozwiązując selektor tak jak wyszukiwanie WebDriver: pierwsze dopasowanie, według argumentu `using` wywołania lub `locateStrategy` definicji, a w przeciwnym razie strategii klienta (`useXpath()` / `useCss()` w kolejności ostatniego wywołania przez test, następnie ustawienia `use_xpath`), wyłącznie CSS lub XPath; Python odczytuje `getElementProperty` przed uruchomieniem `sendKeysToElement`. Każdy odczyt jest ograniczony do 2 s. Ramki wysyłane przez adaptery JavaScript w trakcie odczytu są wstrzymywane, dopóki wszystkie trwające odczyty się nie zakończą, więc żadna nie może zawierać hasła, zanim zostanie ono poznane. Jeden odczyt wstrzymuje ramki maksymalnie na 2 s; nakładające się odczyty wstrzymują je do zakończenia ostatniego z nich. Powyżej 1000 wstrzymanych ramek kolejne ramki są odrzucane zamiast wstrzymywane. Wstrzymywanie odbywa się w warstwie przechwytywania wspólnej dla wszystkich trzech adapterów JavaScript i ma znaczenie tam, gdzie odczyt przebiega równolegle z wpisywaniem (WebdriverIO). Selenium czeka na odczyt, zanim `sendKeys` dotrze do sterownika. Python nie wstrzymuje ramek: jego odczyt jest wykonywany synchronicznie przed `sendKeysToElement` przez niezmodyfikowane `execute`, a jego mechanizm przechwytywania nie wstrzymuje żadnych ramek. Odczyt, który się nie powiedzie lub przekroczy limit czasu, albo pole, którego adapter nie może zlokalizować do odczytu (w Nightwatch — zlokalizowane strategią inną niż CSS lub XPath albo bez selektora), jest traktowane jako pole hasła: wpisana wartość jest redagowana, ponieważ zredagowanie wartości, która nie była hasłem, jest bezpieczniejszym błędem, a przebieg zapisuje jedno ostrzeżenie niezawierające żadnej wartości. `setPassword` w Nightwatch jest traktowane jako hasło bez odczytu. W Pythonie sesja, w której odczyt przekroczył limit czasu, nie wykonuje kolejnych odczytów, ponieważ porzucony odczyt wciąż działa w sesji, a to, co zostanie w niej później wpisane, jest redagowane w ten sam sposób. Pole, które nie zwraca żadnego typu (element niebędący kontrolką formularza), nie jest polem hasła, z wyjątkiem sesji mobile-web Appium w WebdriverIO, gdzie bezpośredni odczyt nie potrafi odróżnić takiej odpowiedzi od nieudanej i redaguje wartość. Sesje aplikacji natywnych pomijają odczyt we wszystkich adapterach; w sesji mobile-web Appium WebdriverIO odczytuje bezpośrednio ze sterownika zamiast przez `browser`, tak jak robią to inne sondy w jego hookach.

**`secrets` obejmuje każdą inną wartość**: token API, nazwę użytkownika, identyfikator sesji, tekst wpisany w pole, które nie jest polem hasła.

```ts
secrets: ['SuperSecretPassword!', { env: 'LOGIN_PASSWORD' }]
```

Ciąg znaków jest samą wartością. `{ env: 'NAME' }` odczytuje wartość z tej zmiennej środowiskowej przy uruchomieniu adaptera, dzięki czemu zatwierdzona konfiguracja zawiera nazwę zmiennej, a nie wartość. Wymieniona wartość jest redagowana od początku przebiegu, a nie dopiero po jej wpisaniu. `DevTools.configure()` w Selenium ponownie odczytuje `secrets` i zachowuje już poznane hasła, chyba że ustawia `maskInputs: false`.

Oba rodzaje są dopasowywane w ten sam sposób: zastępowana jest wartość wewnątrz dłuższego ciągu, a także jej formy ze znakami ucieczki JSON, zakodowane w URL, zakodowane jako formularz oraz ze znakami ucieczki XML (`SuperSecretPassword!` w treści żądania POST logowania to `SuperSecretPassword%21`, a `token&1234` w źródle strony aplikacji natywnej to `token&amp;1234`), ładunek W3C Send Keys zapisany po jednym znaku na element (redagowany jako tekst, który tworzy, więc tablica przyjmuje cztery elementy symbolu zastępczego) oraz wartość wpisana z klawiszami specjalnymi, np. Shift, wciśniętymi między jej częściami (`sendKeys('Super', Key.SHIFT, 'Secret')`), której wiersz jest zastępowany w całości. Prefiks wartości nigdy nie jest zastępowany: naciśnięcia klawiszy wpisywanego hasła trafiają do jego własnego pola, którego wartość kolektor strony już maskuje naciśnięcie po naciśnięciu, więc atrybut taki jak `type="password"`, `id`, nazwa użytkownika czy URL zaczynające się tak samo pozostają bez zmian. Wartość krótsza niż 4 znaki po przycięciu nigdy nie jest redagowana, ponieważ jej zastąpienie zmieniłoby niepowiązany tekst w całym śladzie; taka wymieniona wartość jest pomijana, podobnie jak nieustawiona zmienna, a jedno ostrzeżenie podaje liczbę pominiętych wpisów, nigdy wartość ani nazwę zmiennej. Redagowanie odbywa się w adapterze na kopii, która jest wysyłana lub zapisywana, więc test i sterownik nadal widzą prawdziwą wartość; objęte są nim panel na żywo, plik zip śladu lub `ndjson-directory` oraz archiwum adaptera Pythona (budowane przez backend z tego, co wysłał adapter). Archiwum dla specyfikacji lub testu zapisane, zanim późniejszy test wpisał hasło, jest przepisywane bez niego podczas finalizacji śladów przebiegu, ponieważ każdy fragment zawiera całe źródło specyfikacji. Ramka, w której nie ma nic do zredagowania, nie jest kopiowana: przejście alokuje tylko kontenery na ścieżce do zmienianej wartości.

| Opcja | Wartości | Domyślnie | Opis |
|---|---|---|---|
| `secrets` | `Array<string \| { env: string }>` | `[]` | Wartości zastępowane przez `••••` we wszystkim, co otrzymuje panel i ślad, oprócz tego, co redaguje `maskInputs`. |

Adapter Pythona przyjmuje `enable(secrets=["...", {"env": "LOGIN_PASSWORD"}])`, `--devtools-secret VALUE` i `--devtools-secret-env NAME` (obie opcje można powtarzać), klucz ini `devtools_secret_envs` (nazwy zmiennych, po jednej w wierszu) lub `DEVTOOLS_SECRET_ENVS=LOGIN_PASSWORD,API_TOKEN`. Wartość `--devtools-secret` jest usuwana z poleceń Run-all i rerun przechowywanych przez panel, więc ponowne uruchomienie wywołane z panelu jej nie redaguje: jeśli ponowne uruchomienia są istotne, użyj `--devtools-secret-env`, które ponowne uruchomienie dziedziczy przez środowisko. Adaptery JavaScript wysyłają swoje polecenia Run-all i rerun w metadanych przebiegu, które są redagowane jak każda ramka, więc sekret podany w ich wierszu poleceń trafia do Run-all i Rerun jako `••••`: zamiast tego przekaż go przez zmienną środowiskową.

**Nie obejmuje:**

- **Pikseli.** Zrzuty ekranu, screencast, filmstrip i wideo pokazują to, co wyrenderowała przeglądarka.
- **Tego, co przebieg na żywo wysłał przed wpisaniem hasła.** Panel już przechowuje te ramki: źródło specyfikacji (wysyłane przy uruchomieniu pierwszego polecenia testu, więc hasło zapisane jako literał jest widoczne w zakładce Source na żywo), drzewo zestawów zawierające kod testu lub tytuł kroku, który je zawiera, dopóki nie zostanie ponownie wysłane, oraz własny tekst strony logowania. Ślad jest zapisywany na końcu i nie zawiera żadnego z nich.
- **Surowego wejścia z klawiatury bez elementu docelowego**: WebdriverIO `browser.keys()`, Selenium `actions().sendKeys()`, Nightwatch `keys()` i Python `ActionChains`, które nie wskazują pola do odczytu. Wymień wartość w `secrets`.
- **Wartości wpisanych w pola, które nie są polami hasła**, pola hasła, które strona zamienia w pole tekstowe, zanim test coś wpisze, oraz w Nightwatch pola, którego selektor najpierw dopasowuje inny element. Wymień wartość w `secrets`; żadna wartość nie jest zastępowana jako prefiks naciśnięć klawiszy, więc częściowe wartości wpisane w pole, którego strona nie maskuje, pozostają w mutacjach jego wartości.
- **Hasła zapisanego w częściach w kodzie źródłowym testu**, np. `sendKeys('Super', Key.SHIFT, 'Secret')`: wiersz wpisywania jest redagowany, ale źródło zachowuje każdy literał, a żaden z nich z osobna nie jest wartością. Wymień wartość w `secrets` i wpisuj ją z tej zmiennej albo odczytuj ze środowiska.
- **Hasła wpisanego w aplikacji natywnej**, która nie ma typu pola do odczytu.
- **Załącznika Allure utworzonego, zanim późniejszy test wpisał hasło.** Ślad, zrzut ekranu i wideo testu są dołączane po jego zakończeniu; archiwum na dysku jest przepisywane na końcu przebiegu, kopia w wynikach Allure — nie. Wymień wartość w `secrets`, aby była redagowana od początku.
- **Danych binarnych i base64**: obrazu, czcionki, treści base64 o długości 256 znaków lub więcej oraz dowolnego ciągu pod kluczem `screenshot` lub pod kluczem `data` obok `mimeType` (zapisany arkusz stylów), niezależnie od długości — są one pozostawiane bez zmian, chyba że któryś z nich jest dokładnie sekretem, ponieważ krótki sekret może przypadkowo wystąpić w base64, a jego zastąpienie uszkodziłoby plik.
- **Innych kodowań** wartości niż wymienione powyżej, takich jak base64 w nagłówku innym niż cztery nagłówki uwierzytelniające, lub encji HTML.
- **Kluczy obiektów** w przechwyconych danych (klucz w treści JSON) i nazw plików, które są zachowywane, aby dane zachowały swoją strukturę.
- **Terminala.** To, co wypisuje sam test runner, należy do runnera, a nie do adaptera.

## Konfiguracja okna panelu {#configuring-the-dashboard-window}

Opcje `port`, `hostname` i `devtoolsCapabilities` sterują serwerem interfejsu DevTools i oknem, w którym się on otwiera. Szczegóły znajdziesz w [Configuration Reference](/docs/devtools/reference). W WebdriverIO launcher najpierw uruchamia serwer i otwiera okno równolegle z pierwszym testem, więc testy nie czekają na uruchomienie przeglądarki okna; to, co wyślą przed połączeniem okna, zostanie wyświetlone, gdy okno się połączy.

## Samodzielne uruchamianie backendu {#running-the-backend-on-its-own}

Adaptery uruchamiają serwer panelu w tym samym procesie, więc zwykle nie trzeba się nim zajmować. Jest on również dostępny jako samodzielny plik wykonywalny, co przydaje się, gdy panel ma działać dłużej niż pojedynczy przebieg — albo gdy testy nie są napisane w JavaScript, jak w przypadku adaptera Pythona (zobacz stronę [Selenium](/docs/devtools/selenium)).

```bash
npx @wdio/devtools-backend
```

```
Usage: devtools-backend [options]

Options:
  --port <number>     Preferred port; a free one is chosen if it is taken
  --hostname <host>   Host to bind (default: localhost)
  -h, --help          Show this message
```

Akceptowane są obie formy: `--port 8080` i `--port=8080`. `--port` jest *preferencją*, a nie gwarancją: jeśli port jest zajęty, serwer zamiast zakończyć się błędem, wiąże się z wolnym portem. Wypisuje port, z którym faktycznie się związał — to ten wiersz należy odczytać, a nie port, o który prosiłeś:

```
devtools-backend listening at http://localhost:3000
```

Adapter Pythona, gdy ustawiona jest zmienna `DEVTOOLS_PORT`, łączy się z już nasłuchującym serwerem zamiast uruchamiać drugi. Adaptery JavaScript uruchamiają swój backend w tym samym procesie; aby wybrać port, użyj ich opcji `port`.

Drugi plik wykonywalny, `show-trace`, otwiera archiwum śladu w odtwarzaczu offline; ten sam odtwarzacz działa również jako strona internetowa pod adresem [trace.webdriver.io](https://trace.webdriver.io). Zobacz [Trace Player](/docs/devtools/trace-player).