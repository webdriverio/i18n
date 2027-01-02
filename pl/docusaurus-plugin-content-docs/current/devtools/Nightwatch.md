---
id: nightwatch
title: Nightwatch DevTools
description: "Dodaj interfejs debugowania DevTools do zestawu testów Nightwatch bez zmieniania testów i skonfiguruj nagrywanie ekranu, przechwytywanie BiDi oraz tryb śledzenia."
---

Adapter Nightwatch dla [WebdriverIO DevTools](https://github.com/webdriverio/devtools) do debugowania testów Nightwatch.js bez ich zmieniania: dashboard na żywo i odtwarzalne pliki śladu (trace) ze zrzutem ekranu każdego kroku, a także DOM, żądania sieciowe i konsola w przeglądarkach lub drzewo elementów w natywnych aplikacjach Appium.

Aby ustalić, dlaczego test kończy się niepowodzeniem na Twoim komputerze lub tylko w CI, skorzystaj z przewodnika [Debugowanie testów Nightwatch](/docs/devtools/debug-nightwatch-tests). Ta strona jest dokumentacją referencyjną wszystkich konfiguracji i opcji.

## Instalacja {#installation}

```bash
npm install @wdio/nightwatch-devtools
```

Wymaga Node.js 22.23.4+, 24.22.1+ lub 26.15.1+ oraz Nightwatch 3 lub nowszego. W przypadku Cucumbera pakiet `@cucumber/cucumber` musi być zainstalowany w Twoim projekcie; adapter korzysta z Twojej kopii zamiast dołączać własną.

## Konfiguracja {#setup}

### Standardowy Nightwatch (w stylu mocha) {#standard-nightwatch-mocha-style}

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // Wymagane do przechwytywania żądań sieciowych
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

Uruchom testy jak zwykle – interfejs DevTools otworzy się automatycznie w nowym oknie przeglądarki:

```bash
nightwatch
```

> Nie są potrzebne żadne zmiany w plikach testów.

W trybie na żywo uruchomienie pozostaje otwarte po zakończeniu testów, abyś mógł przejrzeć wyniki. Zamknij okno DevTools, aby je zakończyć, lub naciśnij Ctrl+C, aby wyjść i pozostawić okno otwarte.

### Cucumber / BDD {#cucumber--bdd}

Zaimportuj `cucumberHooksPath` obok głównego eksportu i przekaż go do opcji `require` Cucumbera. Rejestruje to hooki scenariuszy `Before` / `After` oraz hooki kroków `BeforeStep` / `AfterStep`, które odzwierciedlają zachowanie `beforeScenario` / `afterScenario` usługi WebdriverIO. Hook `After` wykonywany przed zamknięciem przeglądarki zapisuje ślad każdego scenariusza, gdy jego sesja przeglądarki jest jeszcze aktywna.

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default
const { cucumberHooksPath } = require('@wdio/nightwatch-devtools')

module.exports = {
  src_folders: ['features/step_definitions'],

  test_runner: {
    type: 'cucumber',
    options: {
      feature_path: 'features',
      require: [cucumberHooksPath] // <-- rejestracja hooków Cucumbera dla DevTools
    }
  },

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

## Opcje konfiguracji {#configuration-options}

| Opcja | Typ | Domyślnie | Opis |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | Port serwera backendu DevTools. Automatycznie zwiększany, jeśli jest już zajęty. |
| `hostname` | `string` | `'localhost'` | Nazwa hosta, na której nasłuchuje serwer backendu. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Nagrywanie wideo `.webm` dla każdej sesji, tylko w trybie na żywo. W trybie śledzenia użyj `filmstrip` / `video`. Zobacz [Screencast](#screencast) poniżej. |
| `bidi` | `boolean` | `false` | Włącza przechwytywanie WebDriver BiDi dla konsoli przeglądarki, wyjątków JS i sieci. Wymaga `webSocketUrl: true` w capabilities oraz chromedrivera obsługującego BiDi. Po podłączeniu ścieżka sieciowa oparta na logu wydajności Chrome dla każdej komendy jest wyłączana, aby żądania się nie duplikowały. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` otwiera interfejs DevTools; `trace` go pomija i zamiast tego zapisuje przenośny artefakt; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) zapisuje tylko manifest artefaktów, bez śladu. Zobacz [Tryb śledzenia](/docs/devtools/wdio/trace-mode). |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Układ artefaktu śladu. Ma zastosowanie tylko przy `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Jeden ślad na sesję / plik spec / test. `'test'` zapisuje każdy do `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Ma zastosowanie tylko przy `mode: 'trace'`. Zobacz [Tryb śledzenia](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). **Zastrzeżenie:** interfejs BDD `describe/it` sprowadza się do pojedynczego wycinka o zasięgu sesji (zobacz [Podział na testy](#per-test-slicing--the-bdd-describeit-caveat)). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Które ślady zachować. Łączy się z `traceGranularity: 'test'`. Ma zastosowanie tylko przy `mode: 'trace'`; ustawienie poza trybem śledzenia zapisuje ostrzeżenie w logu. **Zastrzeżenie:** w Nightwatch niezawodnie działa tylko `'retain-on-failure'`. Pozostałe polityki uwzględniające ponowienia degradują do niej, ponieważ `--retries` uruchamia przypadek testowy ponownie wewnętrznie, bez ponownego wywołania hooków pluginu dla poszczególnych testów. |
| `filmstrip` | `boolean` | `true` | Nagrywa gęsty, ciągły pasek klatek (filmstrip) do śladu, umożliwiający płynne przewijanie w odtwarzaczu śladów, a nie tylko jedną klatkę na akcję. Uruchamia rejestrator screencastu (w Nightwatch w trybie odpytywania) dla sesji. Rejestrator odpytujący pomija cykl, gdy komenda lub przechwytywanie dla akcji zajmuje sterownik (gdy najnowsza klatka ma już trzy interwały, odpytuje mimo to, więc najdłuższa przerwa wynosi około trzech interwałów plus jeden zrzut ekranu; nigdy podczas kliknięcia, pisania ani przechwytywania), i zachowuje zrzut ekranu każdego przechwycenia dla akcji jako klatkę, więc jego odpytania nie ustawiają się w kolejce przed testem. Ma zastosowanie tylko przy `mode: 'trace'`. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Zapisuje arkusze stylów i czcionki używane przez strony, aby odtwarzacz odtwarzał je z archiwum, a nie z witryny; `'none'` nie zapisuje niczego. Obrazy zawsze są odtwarzane z witryny. Ma zastosowanie tylko przy `mode: 'trace'`. Zobacz [Tryb śledzenia](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Zrzut ekranu dla każdego testu. Tylko tryb śledzenia + `traceGranularity: 'test'`. **Tylko generowanie** — plik PNG jest zapisywany w katalogu wyjściowym śladu (oraz w manifeście przy `emitArtifactsManifest: true`); nie jest dołączany bezpośrednio do Allure (zobacz uwagę poniżej). |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Wycinek wideo dla każdego testu, zachowywany zgodnie z podaną polityką (np. `'retain-on-failure'`). Tylko tryb śledzenia + `traceGranularity: 'test'`. Wartość inna niż `off` sama uruchamia rejestrator screencastu — **nie** potrzebujesz dodatkowo `filmstrip` ani `screencast.enabled`. **Tylko generowanie** — plik `.webm` jest zapisywany w katalogu wyjściowym śladu (oraz w manifeście przy `emitArtifactsManifest: true`); nie jest dołączany bezpośrednio do Allure. |
| `emitArtifactsManifest` | `boolean` | `false` | Zapisuje manifest `devtools-artifacts-<sessionId>.json` (ogólny indeks, z którego reportery/CI odczytują wygenerowane artefakty) obok śladu. **W Nightwatch wymaga jawnego włączenia** — nie ma tu sygnału Allure na żywo do automatycznego wykrycia, więc w przeciwieństwie do WDIO/Selenium nigdy nie włącza się automatycznie. Ma zastosowanie tylko przy `mode: 'trace'`. |
| `captureAssertions` | `boolean` | `true` | Przechwytuje asercje jako wiersze akcji śladu — `node:assert` oraz natywne `browser.assert`/`browser.verify`, w tym zanegowane matchery `.not.*`. Ustaw `false`, aby zrezygnować. |
| `recordOrder` | `boolean` | `false` | Rejestruje kolejność, w jakiej każda strona otrzymała odpowiedzi `fetch`/XHR, timery, klatki animacji i zdarzenia wejściowe, oraz miejsce każdej komendy w tej kolejności (jedno dodatkowe wywołanie strony na komendę); dane są przechowywane z zachowanym testem i w plikach śladu. Odtwarzanie sieci odtwarza je wtedy w tej kolejności. Zobacz [Rejestrowanie kolejności zdarzeń strony](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | Zastępuje wartość pól haseł przez `••••` na odtwarzanej stronie oraz ukrywa to, co w nie wpisano, a także wartości nagłówków `Authorization`, `Proxy-Authorization`, `Cookie` i `Set-Cookie` w wierszach komend, sieci, konsoli i śladzie, zarówno w trybie na żywo, jak i śledzenia. `false` wyłącza oba mechanizmy ([zobacz Maskowanie haseł](/docs/devtools/dashboard#password-masking) i [Ukrywanie sekretów](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Dodatkowo maskuje tekst i wartość każdego elementu dopasowanego przez te selektory CSS oraz całą jego zawartość na odtwarzanej stronie. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Wartości zastępowane przez `••••` we wszystkim, co otrzymuje dashboard i ślad, oprócz wpisanych haseł ukrywanych przez `maskInputs`: wiersze komend, konsola, sieć, DOM, źródła. `{ env: 'NAME' }` odczytuje wartość z tej zmiennej przy starcie; wartość krótsza niż 4 znaki jest ignorowana z ostrzeżeniem ([zobacz Ukrywanie sekretów](/docs/devtools/dashboard#secret-redaction)) |

> **Bezpośrednie dołączanie do Allure nie jest obsługiwane w Nightwatch.** Jego oficjalny reporter `nightwatch-allure` działa po fakcie (brak API dołączania na żywo), a `attachment()` z `allure-js-commons` nic nie robi podczas uruchomienia Nightwatch. Dlatego artefakty `screenshot` / `video` są *generowane* (pliki oraz manifest artefaktów przy `emitArtifactsManifest: true`) w katalogu wyjściowym śladu, ale nie są dołączane do testu Allure. Podział na testy — a więc i te artefakty — ma sens dla interfejsów Cucumber i exports-object; interfejs BDD `describe/it` sprowadza się do granularności sesji, więc bramka dla poszczególnych testów nic tam nie robi.

```js
globals: nightwatchDevtools({
  port: 3000,
  hostname: 'localhost',
  screencast: { enabled: true },
  bidi: true
})
```

## Screencast {#screencast}

Nagrywaj ciągłe wideo `.webm` sesji przeglądarki. Każda sesja WebDriver otrzymuje własne nagranie: wywołanie `browser.end()` w trakcie uruchomienia lub zamknięcie przeglądarki po każdym scenariuszu w Cucumberze finalizuje bieżące wideo i rozpoczyna nowe dla następnej sesji. Ostatnie nagranie jest finalizowane w hooku `after()` Nightwatch, a każde nagranie można wybrać z listy rozwijanej w zakładce Screencast.

**Tylko tryb odpytywania.** Nightwatch nie udostępnia stabilnego dostępu do CDP, tak jak WebdriverIO (`browser.getPuppeteer()`) i Selenium (`driver.createCDPConnection`), więc screencast przechwytuje klatki, żądając zrzutu ekranu WebDriver w stałych odstępach. Żądanie trafia bezpośrednio przez transport HTTP WebDriver, z pominięciem kolejki komend Nightwatch, więc nigdy nie czeka za komendami Twojego testu. Działa w każdej przeglądarce obsługiwanej przez Nightwatch.

```js
globals: nightwatchDevtools({
  port: 3000,
  screencast: { enabled: true, pollIntervalMs: 200 }
})
```

| Opcja | Typ | Domyślnie | Uwagi |
|--------|------|---------|-------|
| `enabled` | `boolean` | `false` | Główny przełącznik. |
| `pollIntervalMs` | `number` | `200` | Interwał zrzutów ekranu (ms). Niższy = płynniejsze wideo, więcej zapytań do WebDriver. 200 ms ≈ 5 fps. |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | Format pikseli każdej klatki przekazywany do enkodera ffmpeg przed końcowym złożeniem `.webm`. W trybie odpytywania źródłowe zrzuty ekranu są zawsze przechwytywane jako PNG, więc **nie** zmienia to przechwytywania – tylko format, jaki enkoder otrzymuje dla każdej klatki. |
| `maxBufferFrames` | `number` | `2000` | Limit klatek przechowywanych w pamięci. Po jego przekroczeniu bufor jest przerzedzany w miejscu, z zachowaniem pierwszej i ostatniej klatki. |
| `maxWidth` / `maxHeight` / `quality` | - | - | Opcje tylko dla CDP, ignorowane w trybie odpytywania. Wymienione dla zgodności kształtu z adapterami WDIO/Selenium. |

**Wymagania wstępne:** `fluent-ffmpeg` (już zależność uruchomieniowa pakietu) oraz plik binarny `ffmpeg` w PATH. macOS: `brew install ffmpeg`. Linux: `apt install ffmpeg`. Bez ffmpeg rejestrator nadal działa, ale krok kodowania zapisuje ostrzeżenie w logu i pomija zapis pliku.

**Wynik:** plik `nightwatch-video-<sessionId>.webm` jest zapisywany w folderze `test-results/` obok właśnie uruchomionego pliku testu, a w razie jego braku w katalogu `nightwatch.conf.*`, a następnie w `process.cwd()`. Katalogi w `node_modules/` są pomijane, a jeśli wybrany katalog nie jest zapisywalny, plik trafia do katalogu tymczasowego systemu. Pełna ścieżka pojawia się w linii logu Nightwatch `📹 Screencast video: <path>`, a wideo jest też przesyłane do zakładki Screencast w dashboardzie.

Pełną dokumentację funkcji screencastu (obsługa przeglądarek, ścieżki wyjściowe we wszystkich trzech adapterach) znajdziesz na [stronie Screencast](/docs/devtools/wdio/screencast).

## Przechwytywanie BiDi (opcjonalne) {#bidi-capture-opt-in}

Włącz przechwytywanie WebDriver BiDi dla komunikatów konsoli przeglądarki, wyjątków JS i żądań sieciowych. Odpowiada to ścieżce używanej przez selenium-devtools – oba adaptery współdzielą tę samą logikę podłączania w `@wdio/devtools-core`.

```js
globals: nightwatchDevtools({
  port: 3000,
  bidi: true
})
```

Potrzebujesz również `webSocketUrl: true` w capabilities, aby chromedriver faktycznie udostępnił kanał BiDi:

```js
desiredCapabilities: {
  browserName: 'chrome',
  webSocketUrl: true,                           // ← włącza BiDi
  'goog:chromeOptions': { /* ... */ }
}
```

Gdy BiDi jest podłączone, ścieżka przechwytywania sieci z logu wydajności Chrome dla każdej komendy jest wyłączana, aby żądania nie pojawiały się w dashboardzie dwukrotnie. Wywołanie `fetch` / `XMLHttpRequest` wykonane przez stronę jest wymienione raz: jego wiersz BiDi, z czasami i nagłówkami ze sterownika, zawiera też treści żądania i odpowiedzi odczytane przez własną łatkę strony, których BiDi nie raportuje. W przypadku przekierowanego wywołania treść żądania trafia do wiersza, w którym zostało wysłane, a treść odpowiedzi do wiersza strony, na której zakończyło się przekierowanie. Wiersz ładowania strony lub wysłania formularza zawiera również HTML, którym odpowiedziano, odczytany z przeglądarki przez kolektor danych WebDriver BiDi. Jeśli brakuje `webSocketUrl` lub wersja chromedrivera nie udostępnia BiDi, podłączanie zapisuje ostrzeżenie w logu, a awaryjna ścieżka oparta na logu wydajności nadal działa. Wstrzyknięty kolektor również wymienia każde żądanie, z dwóch własnych źródeł strony: wywołanie `fetch` / `XMLHttpRequest` przechodzi przez jego łatkę i zawiera metodę, nagłówki, status i treść, a każde inne ładowanie pochodzi z bufora Resource Timing strony wraz z czasami i rozmiarem. W Chrome log wydajności uzupełnia następnie te wiersze Resource Timing w miejscu o nagłówki i status; w Safari lub w dowolnej sesji obsługiwanej przez Appium pozostają takie, jakie widziała je strona, bez nagłówków i treści, a w Safari także bez statusu. Zobacz [Logi sieciowe](/docs/devtools/wdio/network-logs#without-webdriver-bidi).

**Ustaw `webSocketUrl: true` nawet bez `bidi: true`.** Dzięki temu adapter rejestruje swój kolektor strony na początku dokumentu na każdej stronie, więc podróż w czasie po DOM pozostaje dokładna między nawigacjami. Bez tego adapter wraca do wstrzykiwania kolektora po każdej nawigacji, co może pominąć pierwsze chwile nowej strony.

## Bezpośrednie odczyty WebDriver i zdalne gridy {#direct-webdriver-reads-and-remote-grids}

Niektóre odczyty wykonywane przez plugin trafiają bezpośrednio do sterownika przez transport HTTP WebDriver zamiast przez kolejkę komend Nightwatch: sondy i opróżnianie kolektora strony, sondy migawek i zrzuty ekranu dla akcji, zrzuty ekranu screencastu oraz, w sesji bez BiDi, log wydajności Chrome. Komenda wydana przez kolejkę w trakcie działania komendy testu stałaby się częścią tej komendy i pozwoliłaby jej `await` zakończyć się przed jej ukończeniem, dlatego te odczyty nigdy nie trafiają do kolejki i nigdy nie przerywają komendy testu.

Korzystają one z połączenia, z którym skonfigurowany jest sam Nightwatch: https, gdy ustawiono `webdriver.ssl`, lub gdy nie jest ustawione, a port to 443, oraz uwierzytelnianie podstawowe z `webdriver.username` i `webdriver.access_key`. Zdalny grid na https lub wymagający poświadczeń nie potrzebuje więc dodatkowej konfiguracji dla pluginu.

## Tryb śledzenia {#trace-mode}

Bezgłowa ścieżka przechwytywania — okno interfejsu DevTools się nie otwiera. Na końcu sesji adapter zapisuje przenośny plik `trace-<sessionId>.zip` (lub katalog) w folderze `test-results/` (obok ustalonego katalogu testu / konfiguracji), o tym samym kształcie co artefakt śladu WebdriverIO.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // opcjonalne; domyślnie 'zip'
})
```

### Granularność i Cucumber {#granularity-and-cucumber}

`traceGranularity` określa, co obejmuje jeden artefakt — `'session'` (domyślnie), `'spec'` lub `'test'`.

Nightwatch zamyka przeglądarkę po każdym scenariuszu Cucumbera. Ślad `'session'` to obejmuje: jeden zip dla całego uruchomienia, z każdym scenariuszem zagnieżdżonym pod swoją funkcjonalnością (feature). `'test'` zapisuje jeden zip na scenariusz w osobnym folderze, co jest zalecane dla Cucumbera — mniejsze artefakty oraz granularność, na której opiera się retencja `tracePolicy`.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceGranularity: 'test'  // jeden ślad na scenariusz Cucumbera
})
```

W interfejsie BDD `describe/it` wartość `'test'` sprowadza się do pojedynczego wycinka o zasięgu sesji: Nightwatch uruchamia każde `it()` wewnętrznie i wywołuje hook pluginu dla testu tylko raz na moduł. Drzewo akcji nadal pokazuje każde `it` jako osobną grupę.

W trybie śledzenia pomijane jest wiązanie portu backendu i okno interfejsu, a `screencast.enabled` jest ignorowane (ostrzeżenie jest zapisywane w logu, gdy nic innego nie potrzebuje rejestratora). Tryb śledzenia domyślnie nagrywa zamiast tego gęsty `filmstrip`, a pola strojenia screencastu (`pollIntervalMs`, `captureFormat`, `maxBufferFrames`) nadal dotyczą tego rejestratora. Pełną dokumentację funkcji (zawartość artefaktu, przeglądarka, testowanie mobilne, kiedy wybrać `zip`, a kiedy `ndjson-directory`) znajdziesz na [stronie Tryb śledzenia](/docs/devtools/wdio/trace-mode).

`DEVTOOLS_CAPTURE_TIMING=1` w uruchomieniu w trybie śledzenia mierzy czas każdego przechwytywania dla akcji. Po zapisaniu śladu uruchomienie wypisuje tabelę dla każdej sondy na stderr i dopisuje surowe rekordy do `capture-timing-<pid>.ndjson` obok śladu. Służy to wyłącznie do pomiaru; zobacz [Pomiar kosztu przechwytywania](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

Nightwatch współdzieli ten sam potok śladów co adaptery WebdriverIO i Selenium, więc kształt artefaktu jest identyczny niezależnie od tego, który adapter go wygenerował. Ślad Nightwatch zawiera pełne przechwycenie dla każdej akcji — zrzut ekranu, migawkę drzewa dostępności z wcięciami według głębokości, listę elementów interaktywnych oraz transkrypcję w Markdown — dzięki czemu otwiera się w odtwarzaczu `show-trace` z podróżą w czasie po DOM/migawkach, zakładkami **A11y**, **Transcript** i **Errors** (błędy z przejściem do źródła), nakładką elementu do wybierania lokatora oraz (dla Cucumbera) zagnieżdżeniem **Feature → Scenario**. Kroki są śledzone w dashboardzie na żywo, ale w śladzie nie są jeszcze zagnieżdżane jako osobne grupy. Kopiowane lokatory preferują zwykły CSS, który Nightwatch odczytuje domyślnie; tylko gdy nie istnieje unikalny selektor CSS, odtwarzacz podaje XPath z adnotacją `useXpath()` / `locateStrategy: 'xpath'`.

Otwórz ślad za pomocą polecenia `show-trace`, dostarczanego z `@wdio/nightwatch-devtools` (bez dodatkowych zależności):

```sh
npx show-trace test-results/trace-<sessionId>.zip   # w projekcie, który instaluje adapter
npx show-trace test-results/                        # folder zipów dla poszczególnych testów, wyświetlanych według testu
pnpm show-trace test-results/trace-<sessionId>.zip  # z monorepo devtools
```

Pełny przewodnik i skróty klawiszowe znajdziesz na stronie [Odtwarzacz śladów](/docs/devtools/trace-player).

Aby otworzyć ślad bez instalowania czegokolwiek lub udostępnić do niego link, użyj [hostowanego odtwarzacza](/docs/devtools/trace-player#hosted-player) pod adresem [trace.webdriver.io](https://trace.webdriver.io): parsuje on zip w karcie przeglądarki i niczego nie przesyła, otwiera zip z adresu URL za pomocą `?trace=<url>`, a [link](/docs/devtools/trace-player#links) może wskazywać akcję i zakładkę do otwarcia.

### Podział na testy i zastrzeżenie dotyczące BDD `describe/it` {#per-test-slicing--the-bdd-describeit-caveat}

Opcje dla poszczególnych testów — `traceGranularity: 'test'` oraz powiązane z nią opcje `tracePolicy`, `screenshot` i `video` — wymagają hooka dla testu, aby wyciąć wycinek każdego testu. Interfejs **exports-object (w stylu mocha)** i **Cucumber** (hooki dla scenariuszy) go udostępniają, więc uzyskują rzeczywisty podział na testy. Wyjątkiem jest interfejs **BDD `describe/it`**: Nightwatch uruchamia każde `it()` wewnętrznie i wywołuje hook pluginu dla testu tylko raz na moduł, więc `traceGranularity: 'test'` sprowadza się do pojedynczego wycinka **o zasięgu sesji**, powiązanego z pierwszym testem. Manifest artefaktów nadal wymienia każdy przypadek testowy z poprawnym stanem; scala się jedynie przypisanie wycinków/artefaktów do testów. Ślady o granularności sesji i spec nie są tym dotknięte.

## Przykłady {#examples}

Działające przykłady znajdują się w katalogu `examples/` najwyższego poziomu repozytorium. Zbuduj workspace raz (`pnpm install && pnpm build`), a następnie uruchamiaj z katalogu głównego repozytorium:

| Katalog | Runner | Polecenie |
|-----------|--------|---------|
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) | Nightwatch BDD `describe/it` (domyślnie tryb śledzenia; `DEVTOOLS_MODE=live` dla interfejsu) | `pnpm demo:nightwatch` (`pnpm demo:nightwatch:retry` dodaje `--retries 1`) |
| [`examples/nightwatch/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch/cucumber) | Nightwatch + Cucumber | `pnpm --filter @wdio/nightwatch-devtools example:cucumber` |
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) (`nightwatch.mobile.conf.cjs`) | Appium (aplikacja Zegar na Androidzie; Ustawienia iOS z `DEVTOOLS_MOBILE_PLATFORM=ios`) | `pnpm demo:nightwatch:mobile` |

## Urządzenia mobilne (Appium) {#mobile-appium}

Sesje Appium są przechwytywane w trybie na żywo i w trybie śledzenia. Zadeklaruj Appium w sekcji `selenium` z `use_appium: true`, `start_process: false` i `default_path_prefix: ''`. Dla aplikacji natywnej ustaw `browserName: null`; w przeciwnym razie Nightwatch uzupełni Firefoksa, a adapter potraktuje sesję tak, jakby zawierała stronę internetową. Pozostaw `bidi` wyłączone, ponieważ Appium nie obsługuje BiDi. Ruch sieciowy aplikacji natywnej jest przechwytywany, gdy `desiredCapabilities` ustawia `'appium:intercept': true`, a Appium uruchamia plugin appium-interceptor; zobacz [Sieć aplikacji natywnej](/docs/devtools/mobile#native-app-network).

```js
// nightwatch.mobile.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  selenium: {
    start_process: false,
    use_appium: true,
    host: '127.0.0.1',
    port: 4723,
    default_path_prefix: ''
  },
  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: null,
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2'
      },
      globals: nightwatchDevtools({ mode: 'trace', bidi: false })
    }
  }
}
```

Sesje natywne rejestrują komendy, zrzuty ekranu i dane elementów z drzewa XML platformy, bez DOM: w trybie śledzenia lista elementów i drzewo dostępności każdej akcji są budowane ze źródła strony aplikacji, odczytywanego obok zrzutu ekranu, co na iOS stanowi większość kosztu przechwytywania. Widok webview aplikacji hybrydowej jest przechwytywany tak, jakby nadal był natywny. Wypróbuj to poleceniem `pnpm demo:nightwatch:mobile`, uruchomionym z katalogu głównego zbudowanej kopii repozytorium devtools (kroki konfiguracji w [Uruchamianie przykładu](/docs/devtools/mobile#running-an-example)). Pełną dokumentację dotyczącą urządzeń mobilnych znajdziesz na [stronie Testowanie mobilne](/docs/devtools/mobile).

## Funkcje {#features}

Adapter Nightwatch zapewnia to samo doświadczenie interfejsu DevTools co WebdriverIO. Każda z poniższych funkcji jest przechwytywana automatycznie przy podstawowej konfiguracji `globals: nightwatchDevtools({ port: 3000 })` — bez konfiguracji dla poszczególnych funkcji (logi sieciowe wymagają dodatkowo `'goog:loggingPrefs': { performance: 'ALL' }`, pokazanego w sekcji [Konfiguracja](#setup)). Linki prowadzą do pełnej dokumentacji każdej funkcji.

- **[Interaktywne ponowne uruchamianie testów i wizualizacja](/docs/devtools/wdio/interactive-test-rerunning)** - Podgląd przeglądarki na żywo, zrzuty ekranu dla każdej komendy i ponowne uruchamianie testu/zestawu jednym kliknięciem
- **[Zachowaj i uruchom ponownie (porównanie)](/docs/devtools/wdio/preserve-and-rerun)** - Zapisz migawkę nieudanego testu, uruchom go ponownie i porównaj oba uruchomienia obok siebie. Ponowne uruchomienia w Nightwatch uruchamiają Twoją konfigurację z ustawionym `DEVTOOLS_RERUN_LABEL` i zawężają ją do tego testu; wymagają wykrywalnego pliku `nightwatch.conf.*`, bez którego plugin wyświetla ostrzeżenie, a ponowne uruchomienie jest niedostępne
- **[Obsługa wielu frameworków](/docs/devtools/wdio/multi-framework-support)** - Runnery standardowe (w stylu mocha) oraz Cucumber/BDD
- **[Logi konsoli](/docs/devtools/wdio/console-logs)** - Przechwytywanie i przeglądanie wyjścia konsoli przeglądarki (w czasie rzeczywistym z `bidi: true`)
- **[Logi sieciowe](/docs/devtools/wdio/network-logs)** - Monitorowanie wywołań API i aktywności sieciowej
- **[Metadane](/docs/devtools/wdio/metadata)** - Capabilities sesji, środowisko i czasy dla każdej sesji przeglądarki
- **[TestLens](/docs/devtools/wdio/testlens)** - Przejście od dowolnej komendy do linii źródłowej, która ją wywołała
- **[Screencast sesji](/docs/devtools/wdio/screencast)** - Ciągłe nagrywanie `.webm` sesji przeglądarki
- **[Tryb śledzenia](/docs/devtools/wdio/trace-mode)** - Bezgłowe przechwytywanie tworzące przenośny `trace.zip` (bez okna interfejsu)

Screencast to jedyna funkcja z własnymi opcjami (pełna lista w sekcji [Screencast](#screencast)):

```js
globals: nightwatchDevtools({ port: 3000, screencast: { enabled: true, pollIntervalMs: 200 } })
```

## Ograniczenia {#limitations}

Nightwatch nie zapewnia tak rozbudowanych hooków frameworka jak WebdriverIO, dlatego istnieje kilka różnic w porównaniu z usługą WDIO DevTools:

| Ograniczenie | Szczegóły |
|-----------|--------|
| Brak natywnych hooków komend | Nightwatch nie ma hooków `beforeCommand` / `afterCommand`. Komendy są zamiast tego przechwytywane przez wrapper proxy przeglądarki. |
| Ograniczony kontekst testu | `browser.currentTest` dostarcza mniej metadanych niż kontekst runnera WDIO; nazwy testów i ścieżki plików wymagają dodatkowych heurystyk. |
| Płaskie zagnieżdżenie zestawów | Nightwatch natywnie nie obsługuje wielokrotnie zagnieżdżonych bloków `describe`; plugin raportuje maksymalnie dwa poziomy. |
| Opóźniona dostępność wyników | Wyniki testów są finalizowane dopiero w `afterEach` i nie są dostępne w trakcie testu. |
| Screencast tylko w trybie odpytywania | W przeciwieństwie do WDIO (push CDP przez `browser.getPuppeteer()`) i Selenium (push CDP przez `driver.createCDPConnection`) Nightwatch nie ma stabilnego dostępu do CDP, więc klatki są przechwytywane przez odpytywanie endpointu zrzutów ekranu WebDriver. Działa w każdej przeglądarce obsługiwanej przez Nightwatch; niewielki koszt na klatkę, proporcjonalny do interwału odpytywania. |
| Podział śladu na testy (BDD `describe/it`) | Interfejs BDD wywołuje hook pluginu dla testu raz na moduł, więc `traceGranularity: 'test'` sprowadza się do jednego wycinka o zasięgu sesji. Interfejsy exports-object (w stylu mocha) i Cucumber uzyskują rzeczywisty podział na testy. Zobacz [Podział na testy](#per-test-slicing--the-bdd-describeit-caveat). |
| Retencja uwzględniająca ponowienia | Niezawodnie działa tylko `tracePolicy: 'retain-on-failure'`; pozostałe polityki uwzględniające ponowienia degradują do niej. |
| Oczekiwania na elementy nie pokazują odpytań | Oczekiwanie `waitForElement*` to jeden wiersz bez zagnieżdżonych elementów: Nightwatch odpytuje o element przez własny transport, którego plugin nie widzi. Wiersz `waitUntil` zagnieżdża komendy wydane przez jego warunek. Zobacz [Oczekiwania](/docs/devtools/wdio/trace-mode#waits). |
| Oczekiwanie, które nigdy się nie wykonało, jest nieudanym wierszem | Nightwatch kolejkuje wszystkie komendy z góry, więc oczekiwanie umieszczone w kolejce za nieudanym `assert` nigdy się nie wykonuje. Jego wiersz jest zamykany na końcu testu jako nieudany, „nie uruchomiono”, zamiast wyglądać, jakby zakończył się powodzeniem. |
| Artefakty śladu tylko generowane | Pliki `screenshot` / `video` dla poszczególnych testów są zapisywane w katalogu wyjściowym śladu (oraz w manifeście przy `emitArtifactsManifest: true`), ale nie są dołączane bezpośrednio do Allure — Nightwatch nie ma API dołączania do Allure na żywo. |

Ogólny parytet funkcji z usługą WebdriverIO DevTools wynosi około **80-90%**.