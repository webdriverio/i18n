---
id: screencast
title: Nagrywanie ekranu sesji
description: "Nagrywaj sesje przeglądarki jako filmy .webm za pomocą funkcji screencast w DevTools, konfiguruj opcje przechwytywania i znajduj pliki wyjściowe."
---

Nagrywa sesje przeglądarki jako filmy `.webm`. Filmy są wyświetlane w interfejsie DevTools obok widoków migawek i mutacji DOM.

Dostępne we wszystkich trzech adapterach - **WebdriverIO**, **[Selenium WebDriver](/docs/devtools/selenium)** i **[Nightwatch.js](/docs/devtools/nightwatch#screencast)**. Tryb przechwytywania różni się w zależności od frameworka (CDP push tam, gdzie to możliwe, w przeciwnym razie odpytywanie - zobacz [Obsługa przeglądarek](#browser-support) poniżej).

## Demo {#demo}

![Screencast Demo](/img/devtools/screencast.gif)

## Konfiguracja wstępna {#setup}

Kodowanie nagrania wymaga pliku binarnego **ffmpeg** dostępnego w `PATH`. Wrapper `fluent-ffmpeg` instaluje się razem z adapterem, więc nie trzeba dodawać niczego więcej:

```sh
# Install ffmpeg - https://ffmpeg.org/download.html
brew install ffmpeg        # macOS
sudo apt install ffmpeg    # Ubuntu/Debian
```

Bez ffmpeg rejestrator nadal działa, ale krok kodowania zapisuje w logach ostrzeżenie i nie tworzy żadnego pliku.

## Konfiguracja {#configuration}

```ts
services: [
  [
    'devtools',
    {
      screencast: {
        enabled: true,
        captureFormat: 'jpeg',
        quality: 70,
        maxWidth: 1280,
        maxHeight: 720,
      }
    }
  ]
]
```

## Opcje {#options}

| Opcja | Typ | Domyślnie | Opis |
|---|---|---|---|
| `enabled` | `boolean` | `false` | Włącza nagrywanie sesji |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | Format obrazu klatek. **Tylko Chrome/Chromium** - określa format, w jakim Chrome wysyła klatki przez CDP. Ignorowane w trybie odpytywania (Firefox, Safari), w którym zrzuty ekranu są zawsze w formacie PNG. Nie wpływa na kontener wyjściowego filmu, który zawsze jest `.webm` |
| `quality` | `number` | `70` | Jakość kompresji JPEG w zakresie 0-100. Dotyczy tylko trybu CDP w Chrome/Chromium z `captureFormat: 'jpeg'` |
| `maxWidth` | `number` | `1280` | Maksymalna szerokość klatki w pikselach. **Tylko Chrome/Chromium** - Chrome skaluje klatki przed wysłaniem przez CDP. Ignorowane w trybie odpytywania |
| `maxHeight` | `number` | `720` | Maksymalna wysokość klatki w pikselach. **Tylko Chrome/Chromium** - jak wyżej |
| `pollIntervalMs` | `number` | `200` | Odstęp między zrzutami ekranu w milisekundach dla przeglądarek innych niż Chrome (tryb odpytywania). Niższa wartość = płynniejszy film, ale więcej wywołań WebDriver podczas wykonywania testów |
| `maxBufferFrames` | `number` | `2000` | Limit klatek przechowywanych w pamięci. Po jego przekroczeniu bufor jest przerzedzany w miejscu, z zachowaniem pierwszej i ostatniej klatki |

## Obsługa przeglądarek {#browser-support}

Nagrywanie działa we wszystkich głównych przeglądarkach dzięki automatycznemu wyborowi trybu:

| Przeglądarka | Tryb | Uwagi |
|---|---|---|
| Chrome / Chromium / Edge | **CDP push** | Chrome przesyła klatki przez DevTools Protocol. Wydajne - brak wpływu na czas wykonywania poleceń testowych |
| Firefox / Safari / inne | **BiDi polling** | Awaryjnie wywołuje `browser.takeScreenshot()` w odstępach `pollIntervalMs`. Działa wszędzie tam, gdzie obsługiwane są zrzuty ekranu WebDriver; wprowadza niewielki narzut proporcjonalny do odstępu |

Przełączanie trybów nie wymaga zmiany konfiguracji - usługa automatycznie wykrywa możliwości przeglądarki i zapisuje w logach, który tryb jest aktywny.

## Działanie {#behaviour}

- Nagrywanie rozpoczyna się po otwarciu sesji przeglądarki i kończy po jej zamknięciu.
- Początkowe puste klatki (przechwycone przed pierwszą nawigacją do URL) są automatycznie przycinane, dzięki czemu filmy zaczynają się od pierwszej istotnej akcji na stronie.
- Jeśli w trakcie działania zostanie wywołane `browser.reloadSession()`, usługa finalizuje bieżące nagranie i rozpoczyna nowe dla nowej sesji. Każda sesja tworzy własny plik `.webm`.
- Gdy istnieje wiele nagrań, interfejs DevTools wyświetla listę rozwijaną **Recording N**, która pozwala przełączać się między nimi.

### Gdzie trafiają pliki wyjściowe {#where-output-files-land}

Każdy adapter zapisuje pliki w folderze `test-results/`; katalog bazowy, w którym się on znajduje, jest różny, ponieważ adaptery korzystają z jednego wspólnego mechanizmu rozwiązywania ścieżek, ale przekazują mu różne dane wejściowe:

| Adapter | Lokalizacja wyjściowa |
|---|---|
| **WebdriverIO** | `<outputDir>/test-results/`, jeśli `outputDir` jest jawnie ustawione w `wdio.conf.ts`, w przeciwnym razie `<rootDir>/test-results/` (`rootDir` to katalog zawierający konfigurację). Unikaj ustawiania `outputDir` wyłącznie w celu kontrolowania ścieżek filmów - WDIO przekierowuje tam również logi workerów. |
| **Selenium** | `test-results/` w katalogu pliku testowego, który właśnie został uruchomiony, z `process.cwd()` jako wartością awaryjną. |
| **Nightwatch** | `test-results/` w katalogu pliku testowego, awaryjnie w katalogu zawierającym `nightwatch.conf.*`, a następnie `process.cwd()`. |

Katalogi w `node_modules/` są pomijane w przypadku Selenium/Nightwatch, aby dowiązane symbolicznie workspace'y nie zapisywały filmów w folderze zależności, a katalog bez uprawnień do zapisu jest pomijany na rzecz kolejnego kandydata.

## Pliki wyjściowe {#output-files}

Tryb na żywo przesyła przechwycone dane do panelu przez WebSocket i **nie zapisuje na dysku żadnego pliku trace** — aby uzyskać przenośny artefakt, użyj [trybu trace](/docs/devtools/wdio/trace-mode) (`trace.zip`). Jedynym plikiem zapisywanym w trybie na żywo jest film z nagrania ekranu i tylko wtedy, gdy `screencast.enabled: true`. Nazwy plików zależą od adaptera (nazwa frameworka pojawia się w prefiksie):

| Adapter | Film z nagrania ekranu |
|---|---|
| WebdriverIO | `wdio-video-{sessionId}.webm` |
| Selenium | `selenium-video-{sessionId}.webm` |
| Nightwatch | `nightwatch-video-{sessionId}.webm` |