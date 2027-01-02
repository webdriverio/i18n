---
id: opentelemetry
title: OpenTelemetry
description: "Wysyłaj wyniki testów DevTools do backendu OpenTelemetry jako spany, z linkiem do odtworzenia archiwum zip śladu każdej próby, za pomocą @wdio/opentelemetry."
---

`@wdio/opentelemetry` wysyła wyniki testów do backendu OpenTelemetry przez OTLP, dzięki czemu znajdują się obok pozostałych danych telemetrycznych. Każda próba testu staje się spanem. Przy archiwach zip śladów każda akcja ostatniej próby staje się spanem podrzędnym. Archiwa zip pozostają w Twoim własnym buckecie i otwierają się w [Trace Player](/docs/devtools/trace-player) za pomocą linku do odtworzenia w spanie.

Pakiet eksportuje standardowe OTLP/HTTP, więc działa z dowolnym backendem OTLP. Przykładowy stos wykorzystuje Grafanę z Tempo.

## Instalacja {#install}

```sh
npm i -D @wdio/opentelemetry
```

`@wdio/opentelemetry` jest opcjonalną zależnością peer pakietu `@wdio/devtools-service`, w zakresie `>=1.0.0 <2`. Opcja `otel` wymaga `@wdio/devtools-service` w wersji 11.5.0 lub nowszej. Bez `@wdio/opentelemetry` ustawienie `otel` loguje komunikat `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`, a uruchomienie jest kontynuowane.

## WebdriverIO {#webdriverio}

Ustaw opcję usługi `otel`. Działa w `mode: 'trace'` oraz `mode: 'telemetry'`.

```ts title="wdio.conf.ts"
process.env.DEVTOOLS_RUN_ID ??= `local-${Date.now()}`

export const config = {
    // ... your existing config ...
    services: [['devtools', {
        mode: 'trace',
        traceGranularity: 'test',
        otel: {
            artifactBaseUrl: `https://bucket.example/traces/${process.env.DEVTOOLS_RUN_ID}`,
            traceZips: true
        }
    }]]
}
```

| Opcja | Typ | Domyślnie | Uwagi |
|---|---|---|---|
| `artifactBaseUrl` | `string` | - | Bazowy URL, z którego serwowane są archiwa zip śladów. Zobacz [Linki do odtworzenia](#replay-links). |
| `traceZips` | `boolean` | `false` | Odczytuje archiwum zip śladu każdego testu i wysyła jego akcje jako spany podrzędne. Tylko archiwa per test (`traceGranularity: 'test'`) zawierają akcje do odczytania. |
| `pushTimeoutMs` | `number` | `30000` | Jak długo uruchomienie czeka na wysłanie. |

- Wysyłanie odbywa się w launcherze `wdio` na końcu uruchomienia. Ustaw zmienne `OTEL_*` w procesie, który uruchamia `wdio`, a nie w workerze.
- Ustawienie `otel` wymusza włączenie manifestu artefaktów. Przy `emitArtifactsManifest: false` usługa ostrzega `emitArtifactsManifest: false is ignored because otel is set` i mimo to go zapisuje.
- Po zakończeniu wysyłania uruchomienie wypisuje jedną linię: `[devtools] pushed N test(s) from M manifest(s) across K run(s)`.
- Nieudane lub przekroczone czasowo wysyłanie jedynie loguje ostrzeżenie. Kod wyjścia uruchomienia się nie zmienia.
- W `mode: 'live'` opcja jest ignorowana z ostrzeżeniem `otel is ignored in live mode; use trace or telemetry`.

### Tryb telemetry {#telemetry-mode}

`mode: 'telemetry'` zapisuje manifest artefaktów, ale bez archiwów zip. Otrzymujesz span główny dla każdej próby, bez spanów akcji i bez `devtools.failed_action`. Używaj go, gdy potrzebujesz tylko wyników. `traceZips` nie ma w tym trybie żadnego efektu, a usługa ostrzega `telemetry mode writes no zips, so otel.traceZips has no effect`.

## Konfiguracja kolektora {#configure-the-collector}

Kolektor konfiguruje się za pomocą standardowych zmiennych OpenTelemetry, odczytywanych z `process.env`:

| Zmienna | Znaczenie |
|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Bazowy URL. Spany są wysyłane pod `/v1/traces` względem niego. |
| `OTEL_EXPORTER_OTLP_HEADERS` | Nagłówki uwierzytelniania, np. token. Przechowuj je w sekretach CI. |
| `OTEL_SERVICE_NAME` | Nazwa usługi. Domyślnie `devtools-tests`. |
| `OTEL_RESOURCE_ATTRIBUTES` | Pary `key=value` rozdzielone przecinkami, np. `deployment.environment.name=staging`. |

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
npx wdio run wdio.conf.ts
```

W GitHub Actions i GitLab CI pipeline oraz gałąź są automatycznie dodawane jako atrybuty zasobu.

`DEVTOOLS_RUN_ID` grupuje uruchomienie: każdy span danego uruchomienia ma ten sam `devtools.run.id`. Ustaw go na identyfikator uruchomienia CI, aby uzyskać stabilną wartość. Powyższy fragment kodu uzupełnia go tylko wtedy, gdy nie jest ustawiony.

Jeśli proces uruchamiający testy ma zmienną `TRACEPARENT`, którą może ustawić zadanie CI, każda próba dołącza do tego śladu jako element podrzędny spanu CI, dzięki czemu całe zadanie stanowi jeden ślad. Nieprawidłowa wartość `TRACEPARENT` jest logowana i ignorowana.

## Nightwatch i Selenium {#nightwatch-and-selenium}

Żadne z nich nie ma opcji `otel`. Zapisz manifest podczas uruchomienia, a następnie wyślij go za pomocą CLI.

1. Ustaw tryb. `telemetry` zapisuje tylko manifest. `trace` zapisuje archiwa zip i manifest.
   - Nightwatch: `globals: nightwatchDevtools({ mode: 'telemetry' })`. W trybie trace ustaw `emitArtifactsManifest: true`; tam manifest jest opcjonalny. Aby uzyskać spany akcji, Cucumber wymaga również `traceGranularity: 'test'`. Dla testów `describe`/`it` oraz testów w formie obiektu exports pozostaw domyślną granularność; takie testy otrzymają wtedy tylko spany główne. Nightwatch uruchamia ich hooki per test raz na moduł, więc `'test'` zapisuje jeden fragment przypisany do pierwszego testu.
   - Selenium: `DevTools.configure({ mode: 'telemetry' })`, z `@wdio/selenium-devtools`. W trybie trace ustaw `traceGranularity: 'test'` oraz `emitArtifactsManifest: true`, chyba że manifest włącza środowisko uruchomieniowe Allure.
2. Wyślij po uruchomieniu. Pozostaw glob bez cudzysłowów, aby powłoka go rozwinęła:

```sh
npx --package=@wdio/opentelemetry wdio-otel push test-results/devtools-artifacts-*.json \
  --artifact-base-url https://bucket.example/traces/run-1 \
  --run-id run-1 \
  --trace-zips
```

Glob obejmuje także manifesty pozostawione w `test-results/` przez wcześniejsze uruchomienia, a `--run-id` oznacza je jako należące do bieżącego uruchomienia. Wyczyść `test-results/` przed uruchomieniem.

| Flaga | Znaczenie |
|---|---|
| `--artifact-base-url <url>` | Bazowy URL, z którego serwowane są archiwa zip. Zobacz [Linki do odtworzenia](#replay-links). |
| `--run-id <id>` | Identyfikator uruchomienia dla każdego spanu. Domyślnie: `runId` każdego manifestu, a w przeciwnym razie jego `sessionId`, z ostrzeżeniem. |
| `--trace-zips` | Odczytuje archiwum zip ostatniej próby każdego testu i wysyła jego akcje jako spany podrzędne. |
| `--console-messages` | Wysyła ostrzeżenia i błędy konsoli jako zdarzenia spanu. Wymaga `--trace-zips`. |
| `--ignore-parent-sampling` | Wysyła mimo wszystko manifesty zapisane pod niepróbkowanym `TRACEPARENT`. |
| `--dry-run` | Wypisuje spany na stdout zamiast je eksportować. Nie wymaga kolektora. |

Nieczytelny lub nieprawidłowy manifest zatrzymuje całe wysyłanie, zanim cokolwiek zostanie wyeksportowane, a CLI kończy działanie z niezerowym kodem.

## Linki do odtworzenia {#replay-links}

Prześlij `test-results/` do bucketu z zachowaniem struktury folderów. `devtools.artifact.url` archiwum zip to bazowy URL z dołączoną ścieżką archiwum względem folderu manifestu. Zapytanie w bazowym URL, np. token SAS dla całego kontenera, pozostaje w każdym linku. Tylko ostatnia próba otrzymuje `devtools.artifact.url`.

Wysyłanie odczytuje archiwa zip z dysku, więc nie czeka na przesłanie. Odtwarzanie otwiera archiwum zip w hostowanym odtwarzaczu: `https://trace.webdriver.io/?trace=<zip URL>`. Odtwarzacz otwiera tylko archiwa `https:`, a bucket musi zezwalać na anonimowe `GET` oraz CORS z originu odtwarzacza. W przypadku lokalnego bucketu `http` pobierz archiwum zip i upuść je na [Trace Player](/docs/devtools/trace-player).

:::warning
Zapytanie bazowego URL jest eksportowane w każdym atrybucie `devtools.artifact.url`. Używaj tokenu o zasięgu kontenera, nigdy wstępnie podpisanego URL dla pojedynczego obiektu, który nie może pełnić roli bazy. Wysyłanie nie dodaje własnego maskowania: tekst spanów jest maskowany tylko tam, gdzie `maskInputs` i `secrets` już objęły go w manifeście i archiwach zip. Eksportowane są: komunikaty nieudanych testów i nieudanych akcji, tytuł i selektor każdej akcji (z `traceZips` / `--trace-zips`), ścieżki nieudanych żądań oraz tekst konsoli (z `--console-messages`). Każdy, kto ma dostęp do bucketu, może pobrać jego archiwa zip bez poświadczeń. Archiwa zip zawierają to, co uruchomienie wpisało i wyświetliło, a `maskInputs` i `secrets` maskują tylko to, co obejmują ([Maskowanie sekretów](/docs/devtools/dashboard#secret-redaction)).
:::

## Wypróbuj lokalnie {#try-it-locally}

[Przykład o11y](https://github.com/webdriverio/devtools/tree/main/examples/o11y) w repozytorium devtools uruchamia cały stos. Z jego folderu:

```sh
docker compose up -d
```

Używaj `127.0.0.1`, a nie `localhost`. Porty to:

- Grafana: `127.0.0.1:3001`
- OTLP: `127.0.0.1:4317` (gRPC), `127.0.0.1:4318` (HTTP)
- API S3 bucketu: `127.0.0.1:9000` (`devtools` / `devtools-secret`, tylko do użytku lokalnego)

Otwórz dashboard „WebdriverIO DevTools - Test Results”. Jego panele to Results by status, Test executions, Failures, Flaky (tylko ponowienia w procesie), Executions by status, p95 test duration, Top failing actions, Failing test traces (Tempo) oraz Test results. Kolumna Replay otwiera archiwa zip pod adresem ze zmiennej `player_base`, która domyślnie wynosi `https://trace.webdriver.io`. Panel Flaky zlicza każdy test, który przeszedł po ponowieniu, w tym ponowne uruchomienia `specFileRetries`, mimo że jego tytuł i opis mówią tylko o ponowieniach w procesie. Ustaw zakres czasu dashboardu na okres, w którym uruchamiano testy; domyślnie są to ostatnie 6 godzin.

## Rozwiązywanie problemów {#troubleshooting}

- `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`: zainstaluj pakiet. Zobacz [Instalacja](#install).
- `OpenTelemetry push timed out after <ms> ms; it may be partial or incomplete`: zwiększ `pushTimeoutMs` lub sprawdź kolektor. Ponowne uruchomienie wysyłania wysyła cały zestaw jeszcze raz.
- `[devtools] OpenTelemetry push failed: ...`: wysyłanie z opcją `otel` zgłosiło wyjątek. Usuń przyczynę i uruchom testy ponownie.
- `wdio-otel: export failed: ...`: CLI nie mogło wyeksportować spanów, więc kolektor nie przyjął partii. Napraw kolektor i ponów wysyłanie.
- `Could not open the trace URL: Only https URLs can be opened`: archiwum zip znajduje się w buckecie `http`. Użyj bucketu `https` lub pobierz archiwum zip lokalnie.

## Dokumentacja {#reference}

Tabela atrybutów znajduje się w [README pakietu](https://github.com/webdriverio/devtools/tree/main/packages/otel#stable-attributes). Te klucze są najbardziej przydatne przy odpytywaniu uruchomień:

- `devtools.run.id`: uruchomienie. Jedna wartość na uruchomienie.
- `test.case.result.status`: `pass`, `fail`, `skipped` lub stan próby.
- `devtools.failed_action`: klucz pierwszej nieudanej akcji w ostatniej próbie. Wymaga `--trace-zips`.
- `devtools.artifact.url`: link do archiwum zip do odtworzenia. Tylko ostatnia próba.

Ponawiany test ma jeden span główny na każdą próbę. Filtruj po `devtools.test.final_attempt=true`, aby policzyć go raz.

Informacje o zawartości śladu znajdziesz w [Trace Mode](/docs/devtools/wdio/trace-mode). Wszystkie opcje opisano w [Reference](/docs/devtools/reference).