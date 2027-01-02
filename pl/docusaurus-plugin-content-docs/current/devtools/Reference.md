---
id: reference
title: Dokumentacja konfiguracji
description: "Sprawdź wszystkie opcje DevTools dla trybu na żywo i trybu śledzenia w adapterach WebdriverIO, Selenium i Nightwatch, wraz z wartościami domyślnymi."
---

Wszystkie opcje DevTools w jednym miejscu, dla wszystkich trzech adapterów. Wspólne opcje mają te same **nazwy, typy i wartości domyślne** w każdym adapterze; tam, gdzie zachowanie lub dostępność się różnią, zostało to zaznaczone, a opcje specyficzne dla danego adaptera wymieniono osobno. Adapter Pythona nie przyjmuje obiektu opcji; zobacz zakładki Python na stronie [Selenium](/docs/devtools/selenium#configuration-options). Pełne wyjaśnienie każdej opcji śledzenia znajdziesz w podlinkowanej sekcji strony [Trace Mode](/docs/devtools/wdio/trace-mode).

Przekazuj opcje w sposób, w jaki przyjmuje je dany adapter:

- **WebdriverIO** — `services: [['devtools', { … }]]`
- **Selenium** — `DevTools.configure({ … })`
- **Nightwatch** — `globals: nightwatchDevtools({ … })`

## Opcje trybu i trybu na żywo {#mode--live-mode-options}

| Opcja | Typ / wartości | Domyślnie | Uwagi |
|---|---|---|---|
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `'live'` otwiera panel interfejsu DevTools; `'trace'` pomija go i zapisuje przenośny artefakt; `'telemetry'` zapisuje tylko manifest artefaktów, na potrzeby wysyłki do OpenTelemetry. Tryby wzajemnie się wykluczają. |
| `port` | `number` | `3000` (jeśli jest zajęty, używany jest wolny port) | Port, na którym nasłuchuje interfejs / backend DevTools. Tylko tryb na żywo. |
| `hostname` | `string` | `'localhost'` | Nazwa hosta, na której nasłuchuje serwer. Tylko tryb na żywo. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Ciągłe nagranie wideo sesji (`.webm`). Tylko tryb na żywo — w trybie śledzenia użyj `video`. Zawiera `maxBufferFrames` (domyślnie `2000`), limit klatek przechowywanych w pamięci. Zobacz [Screencast](/docs/devtools/wdio/screencast). |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600×1200 | Capabilities używane do otwarcia okna interfejsu DevTools. WebdriverIO, tylko tryb na żywo. |
| `warmReruns` | `boolean` | `true` | Uruchamiaj ponowne przebiegi z panelu w sesji przeglądarki utrzymywanej dla każdego pliku spec. WebdriverIO, tylko tryb na żywo: Mocha i Jasmine z jednym capability w lokalnym runnerze. Zobacz [Interactive Test Rerunning](/docs/devtools/wdio/interactive-test-rerunning). |
| `recordOrder` | `boolean` | `false` | Rejestruj kolejność, w jakiej każda strona otrzymywała odpowiedzi `fetch`/XHR, timery, klatki animacji i zdarzenia wejścia, oraz miejsce każdego polecenia testu w tej kolejności (jedno dodatkowe wywołanie strony na polecenie); dane są przechowywane z zachowanym testem i w plikach śledzenia. Odtwarzanie sieci odtwarza wtedy zdarzenia w tej kolejności. Adapter Pythona przyjmuje ją jako `record_order`. [Recording the order of page events](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) |

## Opcje maskowania {#masking-options}

Działają zarówno w trybie na żywo, jak i w trybie śledzenia. Zobacz [Password masking](/docs/devtools/dashboard#password-masking), aby dowiedzieć się, co jest, a co nie jest objęte maskowaniem.

| Opcja | Typ / wartości | Domyślnie | Uwagi |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | Zastępuje wartość pól hasła ciągiem `••••` na odtwarzanej stronie oraz ukrywa to, co w nie wpisano, a także wartości nagłówków `Authorization`, `Proxy-Authorization`, `Cookie` i `Set-Cookie` w wierszach poleceń, sieci, konsoli i śladzie — zarówno w trybie na żywo, jak i w trybie śledzenia. `false` wyłącza oba mechanizmy ([zobacz Password masking](/docs/devtools/dashboard#password-masking) i [Secret redaction](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Dodatkowo maskuje tekst, wartość i atrybuty zawierające tekst każdego elementu pasującego do tych selektorów CSS, a także całą jego zawartość, na odtwarzanej stronie. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Wartości zastępowane ciągiem `••••` we wszystkim, co otrzymuje panel i ślad, oprócz wpisanych haseł ukrywanych przez `maskInputs`: w wierszach poleceń, konsoli, sieci, DOM i źródłach. `{ env: 'NAME' }` odczytuje wartość z tej zmiennej przy starcie; wartość krótsza niż 4 znaki jest ignorowana z ostrzeżeniem ([zobacz Secret redaction](/docs/devtools/dashboard#secret-redaction)) |

## Opcje trybu śledzenia {#trace-mode-options}

Mają zastosowanie tylko przy `mode: 'trace'`.

| Opcja | Typ / wartości | Domyślnie | Szczegóły |
|---|---|---|---|
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Pojedyncze archiwum lub rozpakowany katalog. [Output format](/docs/devtools/wdio/trace-mode#output-format--traceformat) |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Jeden ślad na sesję / plik spec / test. `'test'` jest wymagane dla zrzutów ekranu/wideo per test oraz bezpośredniego dołączania do Allure. [Trace granularity](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Które ślady zachować. Używane razem z `traceGranularity: 'test'`. [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy) |
| `filmstrip` | `boolean` | `true` | Gęsty, ciągły screencast zapisywany w śladzie dla płynnego przewijania; `false` rejestruje jedną klatkę na akcję. Przy eksporcie przerzedzany do klatek oddalonych od siebie o co najmniej 100 ms, maksymalnie około 600. Bez CDP rejestrator odpytuje o zrzut ekranu, pomijając cykl, gdy sterownik jest zajęty. [Dense filmstrip](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Zapisuje arkusze stylów i czcionki używane przez strony, aby odtwarzanie nie wczytywało ich z witryny; obrazy są zawsze wczytywane z witryny. Limit 1 MiB na zasób i 8 MiB na archiwum. [Stylesheets and fonts](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Zrzut ekranu per test (wymaga `traceGranularity: 'test'`). Dołączany bezpośrednio do Allure w WebdriverIO i Selenium; w Nightwatch tylko generowany. [Per-test screenshot & video](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `video` | `'off' \| <tracePolicy value>` | `'off'` | Fragment wideo per test (wymaga `traceGranularity: 'test'`; kodowanie wymaga `ffmpeg` w `PATH`). Dołączany bezpośrednio do Allure w WebdriverIO i Selenium; w Nightwatch tylko generowany. [Per-test screenshot & video](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `emitArtifactsManifest` | `boolean` | `false` | Zapisuje `devtools-artifacts-<sessionId>.json`. Włączane automatycznie po wykryciu reportera Allure (w Nightwatch wymaga jawnego włączenia). Tryb telemetry zawsze go zapisuje; w WebdriverIO `otel` wymusza jego włączenie. [Artifacts manifest](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest) |
| `captureAssertions` | `boolean` | `true` | Rejestruje `node:assert` (oraz matchery `expect` frameworka, tam gdzie są obsługiwane) jako akcje śladu. [Assertions](/docs/devtools/wdio/trace-mode#assertions--captureassertions) |

## Tylko WebdriverIO {#webdriverio-only}

| Opcja | Typ / wartości | Domyślnie | Uwagi |
|---|---|---|---|
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Tryby trace i telemetry; w trybie na żywo ignorowana z ostrzeżeniem. Wymusza włączenie manifestu artefaktów. Na końcu przebiegu wysyła jego manifesty do OpenTelemetry za pośrednictwem opcjonalnej zależności peer `@wdio/opentelemetry`. `pushTimeoutMs` (domyślnie `30000`) ogranicza czas oczekiwania. [OpenTelemetry](/docs/devtools/opentelemetry) |

## Tylko Selenium (JavaScript) {#selenium-only-javascript}

| Opcja | Typ / wartości | Domyślnie | Uwagi |
|---|---|---|---|
| `openUi` | `boolean` | `true` | Automatycznie otwiera okno panelu. Ustaw `false` w CI. |
| `headless` | `boolean` | `false` | Uruchamia przeglądarkę testową w trybie headless (`--headless=old`). Nie wpływa na okno panelu. |
| `rerunCommand` | `string` | auto | Szablon polecenia do ponownego uruchomienia pojedynczego testu; `{{testName}}` jest podstawiane. Jeśli nie podano, jest wyprowadzany z argv runnera. |

## Tylko Nightwatch {#nightwatch-only}

| Opcja | Typ / wartości | Domyślnie | Uwagi |
|---|---|---|---|
| `bidi` | `boolean` | `false` | Włącza przechwytywanie przez WebDriver BiDi (konsola + wyjątki JS + sieć). Wymaga `webSocketUrl: true` w capabilities. W WebdriverIO i Selenium BiDi jest podłączane automatycznie. Zobacz [Nightwatch → BiDi capture](/docs/devtools/nightwatch#bidi-capture-opt-in). |

## Różnice między adapterami {#per-adapter-differences}

Niektóre możliwości śledzenia działają w ograniczonym zakresie w określonych adapterach — pełny obraz znajdziesz w [macierzy obsługi frameworków](/docs/devtools/cross-framework). Najważniejsze z nich:

- **Retencja uwzględniająca ponowienia w Nightwatch** — niezawodnie działa tylko `retain-on-failure`; pozostałe wartości `tracePolicy` są do niej sprowadzane.
- **BDD `describe/it` w Nightwatch** — `traceGranularity: 'test'` sprowadza się do jednego fragmentu obejmującego całą sesję.
- **Dołączanie do Allure w Nightwatch** — `screenshot`/`video` per test są tylko generowane (pliki + manifest), a nie dołączane bezpośrednio.