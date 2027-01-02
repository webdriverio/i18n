---
id: capabilities
title: Capabilities
description: "Zdefiniuj capabilities, aby wybrać przeglądarkę lub środowisko mobilne, w którym uruchamiane są Twoje testy, w tym niestandardowe capabilities dostawców i specjalne przypadki użycia."
---

Capability to definicja zdalnego interfejsu. Pomaga WebdriverIO zrozumieć, w jakiej przeglądarce lub w jakim środowisku mobilnym chcesz uruchamiać swoje testy. Capabilities mają mniejsze znaczenie podczas lokalnego tworzenia testów, ponieważ przez większość czasu uruchamiasz je na jednym zdalnym interfejsie, ale stają się ważniejsze przy uruchamianiu dużego zestawu testów integracyjnych w CI/CD.

:::info

Format obiektu capability jest dokładnie zdefiniowany przez [specyfikację WebDriver](https://w3c.github.io/webdriver/#capabilities). Testrunner WebdriverIO zakończy działanie na wczesnym etapie, jeśli capabilities zdefiniowane przez użytkownika nie są zgodne z tą specyfikacją.

:::

## Niestandardowe Capabilities {#custom-capabilities}

Choć liczba ściśle zdefiniowanych capabilities jest bardzo mała, każdy może dostarczać i akceptować niestandardowe capabilities, które są specyficzne dla sterownika automatyzacji lub zdalnego interfejsu:

### Rozszerzenia Capabilities specyficzne dla przeglądarek {#browser-specific-capability-extensions}

- `goog:chromeOptions`: rozszerzenia [Chromedriver](https://chromedriver.chromium.org/capabilities), mające zastosowanie tylko podczas testowania w Chrome
- `moz:firefoxOptions`: rozszerzenia [Geckodriver](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html), mające zastosowanie tylko podczas testowania w Firefox
- `ms:edgeOptions`: [EdgeOptions](https://learn.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options) do określania środowiska podczas używania EdgeDriver do testowania Chromium Edge

### Rozszerzenia Capabilities dostawców chmurowych {#cloud-vendor-capability-extensions}

- `sauce:options`: [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#w3c-webdriver-browser-capabilities--optional)
- `bstack:options`: [BrowserStack](https://www.browserstack.com/docs/automate/selenium/organize-tests)
- `tb:options`: [TestingBot](https://testingbot.com/support/other/test-options)
- `LT:Options`: [TestMu AI (dawniej LambdaTest)](https://www.testmuai.com/support/docs/javascript-with-selenium-running-javascript-automation-scripts-on-testmu-selenium-grid/?framework=webdriverio)
- i wiele innych...

### Rozszerzenia Capabilities silników automatyzacji {#automation-engine-capability-extensions}

- `appium:xxx`: [Appium](https://appium.io/docs/en/latest/guides/caps/)
- `selenoid:xxx`: [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)
- i wiele innych...

### Capabilities WebdriverIO do zarządzania opcjami sterownika przeglądarki {#webdriverio-capabilities-to-manage-browser-driver-options}

WebdriverIO zarządza instalacją i uruchamianiem sterownika przeglądarki za Ciebie. WebdriverIO używa niestandardowej capability, która pozwala przekazywać parametry do sterownika.

#### `wdio:chromedriverOptions` {#wdiochromedriveroptions}

Specyficzne opcje przekazywane do Chromedriver podczas jego uruchamiania.

#### `wdio:geckodriverOptions` {#wdiogeckodriveroptions}

Specyficzne opcje przekazywane do Geckodriver podczas jego uruchamiania. Na przykład `profileRoot` to folder, w którym Geckodriver tworzy tymczasowy profil Firefox. W systemie Windows w GitHub Actions WebdriverIO ustawia go na `RUNNER_TEMP`; zobacz [Firefox na runnerach Windows](githubactions#firefox-on-windows-runners).

#### `wdio:edgedriverOptions` {#wdioedgedriveroptions}

Specyficzne opcje przekazywane do Edgedriver podczas jego uruchamiania.

#### `wdio:safaridriverOptions` {#wdiosafaridriveroptions}

Specyficzne opcje przekazywane do Safari podczas jego uruchamiania.

#### `wdio:maxInstances` {#wdiomaxinstances}

<Option type="number">

Maksymalna łączna liczba równolegle działających workerów dla danej przeglądarki/capability. Ma pierwszeństwo przed [maxInstances](configuration/#maxinstances) i [maxInstancesPerCapability](configuration/#maxinstancespercapability).

</Option>

#### `wdio:specs` {#wdiospecs}

<Option type="(String | String[])[]">

Definiuje specyfikacje do wykonania testów dla danej przeglądarki/capability. Działa tak samo jak [zwykła opcja konfiguracyjna `specs`](configuration#specs), ale jest specyficzna dla przeglądarki/capability. Ma pierwszeństwo przed `specs`.

</Option>

#### `wdio:exclude` {#wdioexclude}

<Option type="String[]">

Wyklucza specyfikacje z wykonania testów dla danej przeglądarki/capability. Działa tak samo jak [zwykła opcja konfiguracyjna `exclude`](configuration#exclude), ale jest specyficzna dla przeglądarki/capability. Wyklucza po zastosowaniu globalnej opcji konfiguracyjnej `exclude`.

</Option>

#### `wdio:enforceWebDriverClassic` {#wdioenforcewebdriverclassic}

<Option type="boolean">

Domyślnie WebdriverIO próbuje nawiązać sesję WebDriver Bidi. Jeśli tego nie chcesz, możesz ustawić tę flagę, aby wyłączyć to zachowanie.

Dla Chrome na Androidzie przez Appium (sterownik UiAutomator2) WebdriverIO ustawia również `appium:chromedriverForwardBiDi: true`, aby Appium przekazywało WebDriver Bidi dalej do Chromedriver. Wymaga to Appium 3.9.0 lub nowszego oraz UiAutomator2 8.7.3 lub nowszego. Gdy serwer WebDriver Bidi sesji przeglądarki Appium nie może wykonywać poleceń przeglądarki (na przykład w starszych wersjach), WebdriverIO kontynuuje sesję z WebDriver Classic i zapisuje ostrzeżenie w logach.

</Option>

#### `wdio:experimentalBiDiCommands` {#wdioexperimentalbidicommands}

<Option type="boolean" default="false">

W sesji WebDriver BiDi wykonuje polecenia elementów oraz polecenia przeglądarki, takie jak `getTitle`, `getUrl`, `refresh` i `takeScreenshot`, przez WebDriver BiDi zamiast WebDriver Classic. Wymagane dla [testów równoległych w pliku specyfikacji](./ParallelTests.md). Eksperymentalne: zmienia zachowanie niektórych poleceń w każdym teście, np. `addValue` i `clearValue` wysyłają syntetyczne zdarzenia DOM, a `click` jest wysyłane przez Actions API. Zobacz [Zmiany w zachowaniu poleceń elementów BiDi](./ParallelTests.md#behavior-changes-of-the-bidi-element-commands).

```ts
{
    browserName: 'chrome',
    'wdio:experimentalBiDiCommands': true
}
```

Chrome i Edge w wersjach od 137 do 156 zwalniają po każdej dużej wiadomości BiDi, np. zrzucie ekranu ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). Używaj Chrome 157 lub Edge 158 i nowszych.

</Option>

#### `wdio:electronVersion` {#wdioelectronversion}

<Option type="string">

Pobiera Chromedriver dołączony do tego wydania Electron zamiast tego z Chrome for Testing, w celu testowania aplikacji Electron ustawionej jako `goog:chromeOptions.binary`. Jeśli ustawiono również `browserVersion`, WebdriverIO używa zamiast tego Chromedriver dla tej wersji, gdy wydania Electron nie można pobrać lub gdy ustawiono `CHROMEDRIVER_CDNURL`. Wersje nightly pochodzą z [electron/nightlies](https://github.com/electron/nightlies/releases). Usługa Electron ustawia tę wartość za Ciebie na podstawie wersji Electron aplikacji.

```ts
{
    browserName: 'chrome',
    'wdio:electronVersion': '33.2.1',
    // sesja BiDi zastępuje okno aplikacji przez `data:,`
    'wdio:enforceWebDriverClassic': true,
    'goog:chromeOptions': {
        binary: './out/my-app-darwin-arm64/my-app.app/Contents/MacOS/my-app'
    }
}
```

</Option>

#### Użycie Chromium z Playwright {#use-playwrights-chromium}

Mając zainstalowany `playwright-core` i pobraną jego przeglądarkę (`npx playwright-core install chromium`), wskaż jako plik binarny Chrome to Chromium, które zainstalował Playwright:

```ts
import { chromium } from 'playwright-core'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': { binary: chromium.executablePath() }
    }]
}
```

Ma to zastosowanie tylko wtedy, gdy WebdriverIO uruchamia sterownik przeglądarki lokalnie.

W systemie Windows WebdriverIO nie może odczytać wersji tego pliku binarnego, więc wybiera Chromedriver dla zainstalowanego Chrome, jeśli taki istnieje, a w przeciwnym razie najnowszą stabilną wersję. Ustaw `browserVersion` na wersję wypisywaną przez `npx playwright-core install --dry-run chromium`, np. `browserVersion: '160.0.8195.19'`, aby otrzymać pasujący Chromedriver.

#### Wspólne opcje sterowników {#common-driver-options}

Chociaż wszystkie sterowniki oferują różne parametry konfiguracyjne, istnieją pewne wspólne, które WebdriverIO rozumie i wykorzystuje do konfigurowania sterownika lub przeglądarki:

##### `cacheDir` {#cachedir}

<Option type="string" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

Ścieżka do katalogu głównego pamięci podręcznej. Ten katalog służy do przechowywania wszystkich sterowników pobieranych podczas próby uruchomienia sesji.

</Option>

##### `binary` {#binary}

<Option type="string">

Ścieżka do niestandardowego pliku binarnego sterownika. Jeśli jest ustawiona, WebdriverIO nie będzie próbował pobierać sterownika, lecz użyje tego wskazanego tą ścieżką. Upewnij się, że sterownik jest zgodny z używaną przeglądarką.

Możesz podać tę ścieżkę za pomocą zmiennych środowiskowych `CHROMEDRIVER_PATH`, `GECKODRIVER_PATH` lub `EDGEDRIVER_PATH`.

</Option>
:::caution

Jeśli ustawiono `binary` sterownika, WebdriverIO nie będzie próbował pobierać sterownika, lecz użyje tego wskazanego tą ścieżką. Upewnij się, że sterownik jest zgodny z używaną przeglądarką.

:::

#### Niestandardowy host pobierania sterowników {#custom-driver-download-host}

Jeśli publiczne CDN sterowników nie są osiągalne z Twojego środowiska, np. ponieważ uruchamiasz testy za firmowym proxy lub utrzymujesz kopię lustrzaną sterowników w wewnętrznym rejestrze artefaktów, możesz skierować pobieranie na niestandardowy host za pomocą następujących zmiennych środowiskowych:

- Chrome: `CHROMEDRIVER_CDNURL`, domyślnie `https://storage.googleapis.com/chrome-for-testing-public`
- Microsoft Edge: `EDGEDRIVER_CDNURL`, domyślnie `https://msedgedriver.microsoft.com`

Oczekuje się, że kopia lustrzana udostępnia archiwa sterowników pod tymi samymi ścieżkami co oryginalny CDN, np. dla Chrome:

```sh
CHROMEDRIVER_CDNURL=https://artifactory.company.com/chrome-for-testing npx wdio run wdio.conf.js
```

co rozwiązuje sterownik do `https://artifactory.company.com/chrome-for-testing/<buildId>/<platform>/chromedriver-<platform>.zip`, gdzie `<platform>` to jedna z wartości `linux64`, `linux-arm64`, `mac-x64`, `mac-arm64`, `win32` lub `win64`, np. `.../140.0.7339.207/mac-arm64/chromedriver-mac-arm64.zip`.

:::info Środowiska całkowicie offline

Te zmienne przekierowują wyłącznie pobieranie sterownika. Aby WebdriverIO w ogóle nie łączył się z publicznym internetem, muszą zostać spełnione jeszcze cztery warunki:

- **Przeglądarka musi być dostępna lokalnie.** Jeśli WebdriverIO nie może znaleźć zainstalowanego Chrome lub Firefox, pobiera również przeglądarkę, a to pobieranie nie uwzględnia tych zmiennych. Zainstaluj przeglądarkę na maszynie lub wskaż ją WebdriverIO za pomocą `goog:chromeOptions.binary` / `moz:firefoxOptions.binary`.
- **Używaj pełnego numeru wersji.** Jeśli `browserVersion` zostanie pominięte, WebdriverIO odczytuje dokładną wersję z lokalnej przeglądarki i żadne wyszukiwanie wersji nie jest potrzebne. Jeśli ją ustawiasz, użyj pełnej, czteroczęściowej wersji, np. `140.0.7339.207`. Kanał wydań (`stable`), kamień milowy (`140`) lub częściowa wersja (`140.0.7339`) wymagają wyszukania wersji w publicznym endpoincie Google, którego nie można przekierować.
- **Chromedriver musi pochodzić z Chrome for Testing.** Dla Chrome starszego niż `153.0.8001.0` na Linux ARM64 oraz przy użyciu `wdio:electronVersion` bez `browserVersion` Chromedriver jest pobierany z wydań Electron na GitHub, których te zmienne nie przekierowują.
- **Upewnij się, że kopia lustrzana faktycznie zawiera potrzebną wersję.** Jeśli sterownika nie można pobrać z Twojego hosta — ponieważ wersja nie jest w kopii lustrzanej, ale równie dobrze dlatego, że adres url jest błędny lub dane uwierzytelniające zostały odrzucone — WebdriverIO zapisuje ostrzeżenie w logach, a następnie wyszukuje najbliższą znaną dobrą wersję, co ponownie odpytuje publiczny endpoint. Sprawdź w ostrzeżeniu, z jakim hostem próbowano się połączyć, jeśli uruchomienie niespodziewanie łączy się z internetem lub wybiera wersję, o którą nie prosiłeś.

:::

#### Opcje sterowników specyficzne dla przeglądarek {#browser-specific-driver-options}

Aby przekazać opcje do sterownika, możesz użyć następujących niestandardowych capabilities:

- Chrome lub Chromium: `wdio:chromedriverOptions`
- Firefox: `wdio:geckodriverOptions`
- Microsoft Egde: `wdio:edgedriverOptions`
- Safari: `wdio:safaridriverOptions`

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'wdio:chromedriverOptions', value: 'chrome'},
    {label: 'wdio:geckodriverOptions', value: 'firefox'},
    {label: 'wdio:edgedriverOptions', value: 'msedge'},
    {label: 'wdio:safaridriverOptions', value: 'safari'},
  ]
}>
<TabItem value="chrome">

##### adbPort {#adbport}

<Option type="number">

Port, na którym powinien działać sterownik ADB.

Przykład: `9515`

</Option>

##### urlBase {#urlbase}

<Option type="string">

Prefiks bazowej ścieżki URL dla poleceń, np. `wd/url`.

Przykład: `/`

</Option>

##### logPath {#logpath}

<Option type="string">

Zapisuje log serwera do pliku zamiast do stderr, zwiększa poziom logowania do `INFO`

</Option>

##### logLevel {#loglevel}

<Option type="string">

Ustawia poziom logowania. Możliwe opcje: `ALL`, `DEBUG`, `INFO`, `WARNING`, `SEVERE`, `OFF`.

</Option>

##### verbose {#verbose}

<Option type="boolean">

Szczegółowe logowanie (odpowiednik `--log-level=ALL`)

</Option>

##### silent {#silent}

<Option type="boolean">

Brak logowania (odpowiednik `--log-level=OFF`)

</Option>

##### appendLog {#appendlog}

<Option type="boolean">

Dopisuje do pliku logu zamiast go nadpisywać.

</Option>

##### replayable {#replayable}

<Option type="boolean">

Szczegółowe logowanie bez obcinania długich ciągów znaków, aby log można było odtworzyć (eksperymentalne).

</Option>

##### readableTimestamp {#readabletimestamp}

<Option type="boolean">

Dodaje czytelne znaczniki czasu do logu.

</Option>

##### enableChromeLogs {#enablechromelogs}

<Option type="boolean">

Pokazuje logi z przeglądarki (nadpisuje inne opcje logowania).

</Option>

##### bidiMapperPath {#bidimapperpath}

<Option type="string">

Niestandardowa ścieżka do bidi mappera.

</Option>

##### allowedIps {#allowedips}

<Option type="string[]" default="['']">

Rozdzielona przecinkami lista dozwolonych zdalnych adresów IP, które mogą łączyć się z EdgeDriver.

</Option>

##### allowedOrigins {#allowedorigins}

<Option type="string[]" default="['*']">

Rozdzielona przecinkami lista dozwolonych źródeł żądań, które mogą łączyć się z EdgeDriver. Używanie `*` do zezwolenia na dowolne źródło hosta jest niebezpieczne!

</Option>

##### spawnOpts {#spawnopts}

<Option type="SpawnOptionsWithoutStdio | SpawnOptionsWithStdioTuple<StdioOption, StdioOption, StdioOption>" default="undefined">

Opcje przekazywane do procesu sterownika.

</Option>
</TabItem>
<TabItem value="firefox">

Zobacz wszystkie opcje Geckodriver w oficjalnym [pakiecie sterownika](https://github.com/webdriverio-community/node-geckodriver#options).

</TabItem>
<TabItem value="msedge">

Zobacz wszystkie opcje Edgedriver w oficjalnym [pakiecie sterownika](https://github.com/webdriverio-community/node-edgedriver#options).

</TabItem>
<TabItem value="safari">

Zobacz wszystkie opcje Safaridriver w oficjalnym [pakiecie sterownika](https://github.com/webdriverio-community/node-safaridriver#options).

</TabItem>
</Tabs>

## Specjalne Capabilities dla konkretnych przypadków użycia {#special-capabilities-for-specific-use-cases}

Oto lista przykładów pokazujących, jakie capabilities należy zastosować, aby osiągnąć określony przypadek użycia.

### Uruchamianie przeglądarki w trybie headless {#run-browser-headless}

Uruchomienie przeglądarki w trybie headless oznacza uruchomienie instancji przeglądarki bez okna ani interfejsu użytkownika. Jest to najczęściej stosowane w środowiskach CI/CD, w których nie jest używany wyświetlacz. Aby uruchomić przeglądarkę w trybie headless, zastosuj następujące capabilities:

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'Chrome', value: 'chrome'},
    {label: 'Firefox', value: 'firefox'},
    {label: 'Microsoft Edge', value: 'msedge'},
    {label: 'Safari', value: 'safari'},
  ]
}>
<TabItem value="chrome">

```ts
{
    browserName: 'chrome',   // lub 'chromium'
    'goog:chromeOptions': {
        args: ['headless', 'disable-gpu']
    }
}
```

</TabItem>
<TabItem value="firefox">

```ts
    browserName: 'firefox',
    'moz:firefoxOptions': {
        args: ['-headless']
    }
```

</TabItem>
<TabItem value="msedge">

```ts
    browserName: 'msedge',
    'ms:edgeOptions': {
        args: ['--headless']
    }
```

</TabItem>
<TabItem value="safari">

Wygląda na to, że Safari [nie obsługuje](https://discussions.apple.com/thread/251837694) uruchamiania w trybie headless.

</TabItem>
</Tabs>

### Automatyzacja różnych kanałów przeglądarek {#automate-different-browser-channels}

Jeśli chcesz przetestować wersję przeglądarki, która nie została jeszcze wydana jako stabilna, np. Chrome Canary, możesz to zrobić, ustawiając capabilities i wskazując przeglądarkę, którą chcesz uruchomić, np.:

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'Chrome', value: 'chrome'},
    {label: 'Firefox', value: 'firefox'},
    {label: 'Microsoft Edge', value: 'msedge'},
    {label: 'Safari', value: 'safari'},
  ]
}>
<TabItem value="chrome">

Podczas testowania w Chrome WebdriverIO automatycznie pobierze za Ciebie żądaną wersję przeglądarki i sterownika na podstawie zdefiniowanego `browserVersion`, np.:

```ts
{
    browserName: 'chrome', // lub 'chromium'
    browserVersion: '116' // lub '116.0.5845.96', 'stable', 'dev', 'canary', 'beta' albo 'latest' (to samo co 'canary')
}
```

Jeśli chcesz przetestować ręcznie pobraną przeglądarkę, możesz podać ścieżkę do pliku binarnego przeglądarki za pomocą:

```ts
{
    browserName: 'chrome',  // lub 'chromium'
    'goog:chromeOptions': {
        binary: '/Applications/Google\ Chrome\ Canary.app/Contents/MacOS/Google\ Chrome\ Canary'
    }
}
```

Dodatkowo, jeśli chcesz użyć ręcznie pobranego sterownika, możesz podać ścieżkę do pliku binarnego sterownika za pomocą:

```ts
{
    browserName: 'chrome', // lub 'chromium'
    'wdio:chromedriverOptions': {
        binary: '/path/to/chromdriver'
    }
}
```

</TabItem>
<TabItem value="firefox">

Podczas testowania w Firefox WebdriverIO automatycznie pobierze za Ciebie żądaną wersję przeglądarki i sterownika na podstawie zdefiniowanego `browserVersion`, np.:

```ts
{
    browserName: 'firefox',
    browserVersion: '119.0a1' // lub 'latest'
}
```

Jeśli chcesz przetestować ręcznie pobraną wersję, możesz podać ścieżkę do pliku binarnego przeglądarki za pomocą:

```ts
{
    browserName: 'firefox',
    'moz:firefoxOptions': {
        binary: '/Applications/Firefox\ Nightly.app/Contents/MacOS/firefox'
    }
}
```

Dodatkowo, jeśli chcesz użyć ręcznie pobranego sterownika, możesz podać ścieżkę do pliku binarnego sterownika za pomocą:

```ts
{
    browserName: 'firefox',
    'wdio:geckodriverOptions': {
        binary: '/path/to/geckodriver'
    }
}
```

</TabItem>
<TabItem value="msedge">

Podczas testowania w Microsoft Edge upewnij się, że masz zainstalowaną na swoim komputerze żądaną wersję przeglądarki. Możesz wskazać WebdriverIO przeglądarkę do uruchomienia za pomocą:

```ts
{
    browserName: 'msedge',
    'ms:edgeOptions': {
        binary: '/Applications/Microsoft\ Edge\ Canary.app/Contents/MacOS/Microsoft\ Edge\ Canary'
    }
}
```

WebdriverIO automatycznie pobierze za Ciebie żądaną wersję sterownika na podstawie zdefiniowanego `browserVersion`, np.:

```ts
{
    browserName: 'msedge',
    browserVersion: '109' // lub '109.0.1467.0', 'stable', 'dev', 'canary', 'beta'
}
```

Dodatkowo, jeśli chcesz użyć ręcznie pobranego sterownika, możesz podać ścieżkę do pliku binarnego sterownika za pomocą:

```ts
{
    browserName: 'msedge',
    'wdio:edgedriverOptions': {
        binary: '/path/to/msedgedriver'
    }
}
```

</TabItem>
<TabItem value="safari">

Podczas testowania w Safari upewnij się, że masz zainstalowaną na swoim komputerze [Safari Technology Preview](https://developer.apple.com/safari/technology-preview/). Możesz wskazać WebdriverIO tę wersję za pomocą:

```ts
{
    browserName: 'safari technology preview'
}
```

</TabItem>
</Tabs>

## Rozszerzanie niestandardowych Capabilities {#extend-custom-capabilities}

Jeśli chcesz zdefiniować własny zestaw capabilities, aby np. przechowywać dowolne dane do wykorzystania w testach dla danej capability, możesz to zrobić, ustawiając np.:

```js title=wdio.conf.ts
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'custom:caps': {
            // niestandardowe konfiguracje
        }
    }]
}
```

Zaleca się przestrzeganie [protokołu W3C](https://w3c.github.io/webdriver/#dfn-extension-capability) w zakresie nazewnictwa capabilities, który wymaga znaku `:` (dwukropka) oznaczającego przestrzeń nazw specyficzną dla implementacji. W swoich testach możesz uzyskać dostęp do niestandardowej capability np. poprzez:

```ts
browser.capabilities['custom:caps']
```

Aby zapewnić bezpieczeństwo typów, możesz rozszerzyć interfejs capabilities WebdriverIO za pomocą:

```ts
declare global {
    namespace WebdriverIO {
        interface Capabilities {
            'custom:caps': {
                // ...
            }
        }
    }
}
```