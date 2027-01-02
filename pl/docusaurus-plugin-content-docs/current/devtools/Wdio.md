---
id: wdio
title: WebDriverIO DevTools
description: "Zainstaluj i skonfiguruj usługę WebdriverIO DevTools, aby debugować testy za pomocą odtwarzania DOM, zrzutów ekranu, przechwytywania ruchu sieciowego i konsoli oraz nagrań ekranu."
---

Usługa WebdriverIO do debugowania testów WebdriverIO: dashboard na żywo oraz odtwarzalne pliki śladu (trace) ze zrzutem ekranu każdego kroku, a także DOM, żądaniami sieciowymi i konsolą w przeglądarkach lub drzewem elementów w natywnych aplikacjach Appium. Nagrywa również screencast każdej sesji i pozwala ponownie uruchomić pojedynczy test z poziomu dashboardu.

## Instalacja {#installation}

```sh
npm install @wdio/devtools-service --save-dev
```

Wymaga Node.js 22.23.4+, 24.22.1+ lub 26.15.1+, a także WebdriverIO v9.

## Użycie {#usage}

### Test Runner {#test-runner}

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

### Tryb standalone {#standalone}

```ts
import { remote } from 'webdriverio'
import { setupForDevtools } from '@wdio/devtools-service'

const browser = await remote(setupForDevtools({
  capabilities: { browserName: 'chrome' }
}))
await browser.url('https://example.com')
await browser.deleteSession()
```

Wymaga sesji przeglądarki z WebDriver BiDi (Chrome 114+, Firefox 130+), którą WebdriverIO włącza automatycznie. Sesje Appium pomijają przechwytywanie strony, które tego wymaga; ustaw `'wdio:enforceWebDriverClassic': true` w bloku capabilities Appium (zobacz [Testowanie mobilne](/docs/devtools/mobile)).

## Opcje usługi {#service-options}

```ts
services: [['devtools', options]]
```

| Opcja | Typ | Domyślnie | Opis |
|---|---|---|---|
| `port` | `number` | `3000` (jeśli jest zajęty, używany jest wolny port) | Port, na którym nasłuchuje serwer interfejsu DevTools |
| `hostname` | `string` | `'localhost'` | Nazwa hosta, do której wiąże się serwer interfejsu DevTools |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600x1200 | Capabilities używane do otwarcia okna interfejsu DevTools |
| `warmReruns` | `boolean` | `true` | Wykonuje ponowne uruchomienia z dashboardu w sesji przeglądarki utrzymywanej otwartej dla każdego pliku spec ([zobacz Interaktywne ponowne uruchamianie testów](/docs/devtools/wdio/interactive-test-rerunning)) |
| `screencast` | `ScreencastOptions` | - | Nagrywanie wideo sesji ([zobacz Screencast](/docs/devtools/wdio/screencast)) |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` otwiera interfejs DevTools; `trace` go pomija i zamiast tego zapisuje przenośny artefakt; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) zapisuje tylko manifest artefaktów na potrzeby wysyłki do OpenTelemetry ([zobacz Tryb trace](/docs/devtools/wdio/trace-mode)) |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Układ artefaktu śladu — pojedyncze archiwum lub rozpakowany katalog. Ma zastosowanie tylko przy `mode: 'trace'` |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Jeden ślad na sesję / plik spec / test. `'test'` zapisuje każdy do `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Ma zastosowanie tylko przy `mode: 'trace'` ([zobacz Tryb trace](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Które ślady zachować. Używane razem z `traceGranularity: 'test'`. Ma zastosowanie tylko przy `mode: 'trace'` |
| `filmstrip` | `boolean` | `true` | Nagrywa gęsty, ciągły filmstrip screencastu *do* śladu, zapewniając płynne odtwarzanie z możliwością przewijania w odtwarzaczu: gęste klatki obok klatek dla poszczególnych akcji, przerzedzane i adresowane treścią podczas eksportu. Uruchamia rejestrator screencastu (CDP push w Chrome, odpytywanie w pozostałych przeglądarkach). Rejestrator odpytujący pomija takt, gdy polecenie lub przechwytywanie dla akcji zajmuje sterownik (gdy najnowsza klatka ma już trzy interwały, odpytuje mimo to, więc najdłuższa przerwa to około trzech interwałów plus jeden zrzut ekranu; nigdy podczas kliknięcia, wpisywania ani przechwytywania), a zrzut ekranu każdego przechwycenia dla akcji zachowuje jako klatkę, dzięki czemu jego odpytywania nie ustawiają się w kolejce przed testem. Ma zastosowanie tylko przy `mode: 'trace'` |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Zapisuje arkusze stylów i czcionki używane przez strony, aby odtwarzacz odtwarzał je z archiwum, a nie ze strony; `'none'` nic nie zapisuje. Obrazy zawsze są odtwarzane ze strony. Ma zastosowanie tylko przy `mode: 'trace'` ([zobacz Tryb trace](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Zrzut ekranu dla każdego testu, dołączany bezpośrednio do Allure (`image/png`). Wymaga `mode: 'trace'` + `traceGranularity: 'test'` |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Wideo screencastu dla każdego testu, zachowywane zgodnie z podaną polityką i dołączane bezpośrednio do Allure (`video/webm`). Wymaga `mode: 'trace'` + `traceGranularity: 'test'` |
| `emitArtifactsManifest` | `boolean` | `false` | Zapisuje `devtools-artifacts-<sessionId>.json` — ogólny indeks wszystkich wygenerowanych artefaktów wraz ze stanem każdego testu, dla reporterów/CI. Włączane automatycznie, gdy w konfiguracji jest `@wdio/allure-reporter`, i wymuszane przez `otel`. Ignorowane w trybie live; tryb telemetry zawsze go zapisuje |
| `captureAssertions` | `boolean` | `true` | Przechwytuje asercje jako wiersze akcji w śladzie — `node:assert` oraz przechodzące/nieprzechodzące matchery `expect(...)`. Ustaw `false`, aby zrezygnować |
| `recordOrder` | `boolean` | `false` | Rejestruje kolejność, w jakiej każda strona otrzymywała odpowiedzi `fetch`/XHR, timery, klatki animacji i zdarzenia wejściowe, oraz miejsce każdego polecenia w tej kolejności (jedno dodatkowe wywołanie strony na polecenie); dane są przechowywane z zachowanym testem i w plikach śladu. Replay network odtwarza wtedy w tej kolejności ([zobacz Rejestrowanie kolejności zdarzeń strony](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)) |
| `maskInputs` | `boolean` | `true` | Zastępuje wartość pól haseł przez `••••` na odtwarzanej stronie oraz ukrywa to, co w nie wpisano, a także wartości nagłówków `Authorization`, `Proxy-Authorization`, `Cookie` i `Set-Cookie` w wierszach poleceń, sieci, konsoli i śladzie, zarówno w trybie live, jak i trace. `false` wyłącza oba mechanizmy ([zobacz Maskowanie haseł](/docs/devtools/dashboard#password-masking) i [Ukrywanie sekretów](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Dodatkowo maskuje tekst i wartość każdego elementu dopasowanego przez te selektory CSS oraz całą jego zawartość na odtwarzanej stronie |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Wartości zastępowane przez `••••` we wszystkim, co otrzymuje dashboard i ślad, oprócz wpisanych haseł ukrywanych przez `maskInputs`: wiersze poleceń, konsola, sieć, DOM, źródła. `{ env: 'NAME' }` odczytuje wartość z tej zmiennej przy starcie; wartość krótsza niż 4 znaki jest ignorowana z ostrzeżeniem ([zobacz Ukrywanie sekretów](/docs/devtools/dashboard#secret-redaction)) |
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Tryby trace i telemetry; w trybie live ignorowane z ostrzeżeniem. Wysyła manifesty tego uruchomienia do OpenTelemetry na końcu uruchomienia, za pośrednictwem opcjonalnej zależności peer `@wdio/opentelemetry`. `pushTimeoutMs` określa, jak długo uruchomienie czeka na wysyłkę (domyślnie `30000`). Zobacz [OpenTelemetry](/docs/devtools/opentelemetry). |

## Drzewo testów {#test-tree}

Pasek boczny wyświetla zestawy i testy każdego pliku spec (scenariusze i kroki każdej funkcjonalności Cucumber) w trakcie ich wykonywania, tak samo w WebdriverIO 9 i 10.

- **Ponowienia.** Ponawiany test to jeden wiersz. Jego kolejna próba zastępuje nieudaną w tym samym miejscu, a wiersz pokazuje wynik ostatniej próby wraz z liczbą ponowień; w przypadku scenariusza Cucumber ponawianego przez `cucumberOpts.retry` liczba ta widnieje przy scenariuszu. Nieudana próba jest nadal rejestrowana, więc uwzględniające ponowienia wartości `tracePolicy` ją widzą.
- **Nieudane hooki Cucumber.** Hook nie powoduje niepowodzenia żadnego kroku, dlatego nieudany `BeforeAll` lub `AfterAll` jest wyświetlany jako nieudany wiersz jego funkcjonalności (`AfterAll` poniżej scenariuszy), a nieudany `Before` lub `After` jako nieudany wiersz jego scenariusza, zawierający błąd hooka. Każdy nieudany hook to osobny wiersz, zatytułowany według jego pozycji wśród hooków tego samego rodzaju w tej samej funkcjonalności lub scenariuszu, niezależnie od tego, czy przeszły, czy nie: drugi hook `After` to `After #2`, nawet jeśli pierwszy przeszedł. Gdy ponawiany scenariusz jest uruchamiany ponownie, nieudane hooki wcześniejszej próby znikają z drzewa wraz z resztą tej próby. Hooki Mocha i Jasmine pozostawiono raportowaniu samego frameworka.

## Migawka w czasie wykonywania {#runtime-snapshot}

Usługa dodaje polecenie `browser.getSnapshot()`, które zwraca czytelne dla AI drzewo dostępności bieżącej strony (`text`) oraz mapę `elements` z krótkich odwołań (`e1`, `e2`, …) na selektory:

```ts
const { text, elements } = await browser.getSnapshot({ inViewportOnly: true })
```

Odczytuje ono bezpośrednio aktywną stronę, bez narzutu trybu trace. Jego lokatory zawsze używają przenośnego CSS / XPath, więc lokator tekstowy może różnić się od lokatora w dialekcie WebdriverIO, który pokazuje zakładka A11y odtwarzacza śladów.

## Pierwsze kroki {#getting-started}

1. Uruchom swoje testy WebdriverIO
2. Interfejs DevTools automatycznie otworzy się w zewnętrznym oknie przeglądarki
3. Testy zaczynają się wykonywać natychmiast, z wizualizacją w czasie rzeczywistym
4. Obserwuj podgląd przeglądarki na żywo, postęp testów i wykonywanie poleceń
5. Po zakończeniu pierwszego uruchomienia użyj przycisków odtwarzania, aby ponownie uruchomić poszczególne testy lub zestawy
6. Kliknij przycisk stop w dowolnym momencie, aby przerwać uruchomione testy
7. Przeglądaj akcje, metadane, logi konsoli i kod źródłowy w zakładkach obszaru roboczego

## Funkcje {#features}

Poznaj szczegółowo funkcje WebDriverIO DevTools:

- **[Interaktywne ponowne uruchamianie i wizualizacja testów](/docs/devtools/wdio/interactive-test-rerunning)** - Podgląd przeglądarki w czasie rzeczywistym z ponownym uruchamianiem testów
- **[Zachowaj i uruchom ponownie (porównanie)](/docs/devtools/wdio/preserve-and-rerun)** - Zapisz migawkę nieudanego testu, uruchom go ponownie i porównaj oba przebiegi obok siebie
- **[Obsługa wielu frameworków](/docs/devtools/wdio/multi-framework-support)** - Działa z Mocha, Jasmine i Cucumber
- **[Logi konsoli](/docs/devtools/wdio/console-logs)** - Przechwytuj i analizuj wyjście konsoli przeglądarki
- **[Logi sieciowe](/docs/devtools/wdio/network-logs)** - Monitoruj wywołania API i aktywność sieciową
- **[Metadane](/docs/devtools/wdio/metadata)** - Capabilities sesji, środowisko i czasy dla każdej sesji przeglądarki
- **[TestLens](/docs/devtools/wdio/testlens)** - Przechodź do kodu źródłowego dzięki inteligentnej nawigacji po kodzie
- **[Screencast sesji](/docs/devtools/wdio/screencast)** - Automatyczne nagrywanie wideo sesji przeglądarki
- **[Tryb trace](/docs/devtools/wdio/trace-mode)** - Bezinterfejsowa ścieżka przechwytywania tworząca przenośny artefakt `trace.zip` (bez okna UI); obsługuje formaty wyjściowe `zip` i `ndjson-directory`, granularność na sesję/spec/test, polityki przechowywania uwzględniające ponowienia oraz opcjonalny gęsty `filmstrip`, wszystko do przeglądania w natywnym odtwarzaczu `show-trace`. `DEVTOOLS_CAPTURE_TIMING=1` raportuje, na co przeznaczany jest czas przechwytywania; zobacz [Pomiar kosztu przechwytywania](/docs/devtools/wdio/trace-mode#measuring-capture-cost)

## Odtwarzacz śladów {#trace-player}

Ślad nagrany z `mode: 'trace'` otwiera się w natywnym odtwarzaczu `show-trace` (`npx show-trace path/to/trace.zip`) — podróże w czasie po DOM, zakładka A11y i nakładka elementów do wybierania lokatorów, zakładka Transcript z funkcją Copy-for-LLM, zakładki Errors / Console / Network / Source oraz przewijalna oś czasu (gęsty filmstrip, zagnieżdżenie Cucumber Scenario → Step).

Zobacz stronę **[Odtwarzacz śladów](/docs/devtools/trace-player)**, aby zapoznać się z pełnym omówieniem i innymi kompatybilnymi przeglądarkami śladów.

## Raportowanie Allure {#allure-reporting}

Gdy w konfiguracji jest `@wdio/allure-reporter`, artefakty trybu trace (plik zip śladu oraz zrzut ekranu i wideo dla każdego testu przy `traceGranularity: 'test'`) są automatycznie dołączane do raportu Allure, a `emitArtifactsManifest` jest włączane automatycznie.

Zobacz **[Integracja z Allure](/docs/devtools/allure)**, aby poznać szczegóły załączników i opcje wyciszania kroków reportera.

## OpenTelemetry {#opentelemetry}

Ustaw `otel`, aby po zakończeniu uruchomienia wysłać każdą próbę testu do backendu OpenTelemetry jako span. Wymaga zainstalowanego `@wdio/opentelemetry` (opcjonalna zależność peer) i działa w trybach trace i telemetry.

```ts title="wdio.conf.ts"
services: [['devtools', {
    mode: 'trace',
    traceGranularity: 'test',
    otel: { artifactBaseUrl: 'https://bucket.example/traces/run-1', traceZips: true }
}]]
```

Ustawienia kolektora, linki do odtwarzania i CLI opisano na stronie [OpenTelemetry](/docs/devtools/opentelemetry).