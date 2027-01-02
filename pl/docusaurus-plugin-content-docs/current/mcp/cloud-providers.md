---
id: cloud-providers
title: Dostawcy chmurowi
description: "Uruchamiaj sesje przeglądarkowe i mobilne WebdriverIO MCP w chmurowych farmach urządzeń, w tym poświadczenia, przesyłanie aplikacji, tunele i raportowanie."
---

Serwer WebdriverIO MCP natywnie obsługuje uruchamianie sesji automatyzacji przeglądarek i urządzeń mobilnych w chmurowych farmach urządzeń. Nie są wymagane lokalne sterowniki, emulatory ani symulatory. Obsługiwanych jest pięciu dostawców chmurowych:

- **BrowserStack** — [Automate](https://www.browserstack.com/automate) (przeglądarki) oraz [App Automate](https://www.browserstack.com/app-automate) (aplikacje mobilne)
- **Sauce Labs** — chmura rzeczywistych urządzeń i wirtualnych przeglądarek [Sauce Labs](https://saucelabs.com)
- **TestMu AI (dawniej LambdaTest)** — chmura rzeczywistych urządzeń i przeglądarek [TestMu AI](https://www.testmuai.com)
- **TestingBot** — chmura rzeczywistych urządzeń i grid przeglądarek [TestingBot](https://testingbot.com)
- **Digital.ai Testing** — sesje przeglądarkowe i mobilne na Twoim własnym hoście chmury Digital.ai

Wszyscy pięciu dostawców korzysta z tego samego przepływu pracy: ustaw poświadczenia, opcjonalnie prześlij aplikację mobilną, a następnie wywołaj `start_session` z nazwą dostawcy. Różnice, takie jak obsługa tuneli i etykiety raportowania, opisano w sekcji Uwagi dotyczące poszczególnych dostawców. Dla dowolnego innego punktu końcowego W3C WebDriver zobacz [Dostawca zewnętrzny](#external-provider).

## Wymagania wstępne {#prerequisites}

Przed uruchomieniem serwera MCP ustaw swoje poświadczenia jako zmienne środowiskowe:

```bash
# BrowserStack
export BROWSERSTACK_USERNAME="your_username"
export BROWSERSTACK_ACCESS_KEY="your_access_key"

# Sauce Labs
export SAUCE_USERNAME="your_username"
export SAUCE_ACCESS_KEY="your_access_key"

# TestMu
export TESTMU_USERNAME="your_username"
export TESTMU_ACCESS_KEY="your_access_key"

# TestingBot
export TESTINGBOT_KEY="your_key"
export TESTINGBOT_SECRET="your_secret"

# Digital.ai
export DIGITALAI_CLOUD_URL="https://cloud.example.com"
export DIGITALAI_ACCESS_KEY="your_access_key"
```

| Dostawca     | Zmienna nazwy użytkownika    | Zmienna klucza dostępu    | Gdzie znaleźć                                                      |
| ------------ | ---------------------------- | ------------------------- | ------------------------------------------------------------------ |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` | [Ustawienia konta](https://www.browserstack.com/accounts/settings) |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        | [Ustawienia użytkownika](https://app.saucelabs.com/user-settings)  |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       | [Ustawienia konta](https://accounts.lambdatest.com/detail/profile) |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       | [Ustawienia konta](https://testingbot.com/membership)              |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (host) | `DIGITALAI_ACCESS_KEY`    | Twoje konto Digital.ai Testing                                     |

## Automatyzacja przeglądarek {#browser-automation}

Uruchom sesję przeglądarkową u dowolnego dostawcy chmurowego, ustawiając `provider` w `start_session`:

```js
// BrowserStack — Windows + Chrome
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})

// Sauce Labs — macOS + Safari
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "safari",
  browserVersion: "latest",
  os: "macOS",
  osVersion: "15"
})

// TestMu — Linux + Firefox
start_session({
  provider: "testmu",
  platform: "browser",
  browser: "firefox",
  browserVersion: "latest",
  os: "Linux"
})

// TestingBot — Windows + Chrome
start_session({
  provider: "testingbot",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})
```

Wszyscy dostawcy obsługują `browser`: `"chrome"`, `"firefox"`, `"edge"`, `"safari"`. Jeśli pominiesz `os` / `osVersion`, dostawca użyje rozsądnych wartości domyślnych (zazwyczaj najnowszego Linuksa dla sesji przeglądarkowych).

### Wartości systemu operacyjnego {#operating-system-values}

`os` i `osVersion` są przekazywane do dostawcy bez zmian, więc używaj nazw stosowanych w API i dokumentacji danego dostawcy. Wartości są natywne dla dostawcy i nie są normalizowane między dostawcami:

| Dostawca     | macOS                                          | Windows                            |
| ------------ | ---------------------------------------------- | ---------------------------------- |
| BrowserStack | `os: "OS X"`, `osVersion: "Sequoia"`           | `os: "Windows"`, `osVersion: "11"` |
| Sauce Labs   | `os: "macOS"`, `osVersion: "15"`               | `os: "Windows"`, `osVersion: "11"` |
| TestMu       | `os: "macOS"`, `osVersion: "Sequoia"`          | `os: "Windows"`, `osVersion: "11"` |
| TestingBot   | `os: "SEQUOIA"`                                | `os: "WIN11"`                      |
| Digital.ai   | Użyj nazw podanych przez Twoją chmurę Digital.ai | `os: "Windows"`, `osVersion: "11"` |

BrowserStack wysyła `os` i `osVersion` jako osobne capabilities. Sauce Labs, TestMu, TestingBot i Digital.ai łączą je spacją w jedną nazwę platformy, więc `macOS` i `15` stają się `macOS 15`. Pusta wartość `osVersion` jest pomijana.

### Regiony Sauce Labs {#sauce-labs-regions}

Sauce Labs obsługuje wiele regionów centrów danych. Ustaw parametr `region` w `start_session`:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  region: "us-west-1"
})
```

Obsługiwane wartości: `"us-west-1"`, `"eu-central-1"` (domyślna), `"apac-southeast-1"`.

## Automatyzacja aplikacji mobilnych {#mobile-app-automation}

Przepływ pracy dla urządzeń mobilnych składa się z trzech kroków, identycznych dla wszystkich dostawców:

### Krok 1: Prześlij swoją aplikację {#step-1-upload-your-app}

```js
upload_app({ provider: "browserstack", path: "/absolute/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

Każde wywołanie zwraca referencję do aplikacji, której użyjesz w `start_session`:
- BrowserStack: `bs://abc123...`
- Sauce Labs: `storage:filename=MyApp.ipa`
- TestMu: `lt://abc123...`
- TestingBot: `app_url` w postaci `tb://…` zwrócony przez przesyłanie, używany dosłownie
- Digital.ai: `cloud:<name>`

Opcjonalnie możesz ustawić `customId`, aby uzyskać stabilne referencje między kolejnymi przesłaniami:

```js
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", customId: "MyApp-v2.1" })
```

W przypadku Sauce Labs dodaj `region` odpowiadający regionowi Twojego magazynu (domyślnie `"eu-central-1"`).

### Krok 2: Wyświetl dostępne aplikacje {#step-2-list-available-apps}

```js
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

Opcjonalne parametry dla wszystkich dostawców:
- `sortBy`: `"app_name"` lub `"uploaded_at"` (domyślnie)
- `limit`: maksymalna liczba wyników (domyślnie 20)

BrowserStack obsługuje również `organizationWide: true`, aby wyświetlić wszystkie przesłane pliki organizacji. Sauce Labs akceptuje `region`.

### Krok 3: Uruchom sesję {#step-3-start-the-session}

Użyj referencji do aplikacji z `upload_app` lub `customId`:

```js
// BrowserStack — Android
start_session({
  provider: "browserstack",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "bs://abc123..."
})

// Sauce Labs — iOS
start_session({
  provider: "saucelabs",
  platform: "ios",
  deviceName: "iPhone 15",
  platformVersion: "17.0",
  app: "storage:filename=MyApp.ipa"
})

// TestMu — Android
start_session({
  provider: "testmu",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "lt://abc123..."
})

// TestingBot — Android
start_session({
  provider: "testingbot",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "<app_url from upload_app>"
})
```

## Lokalny tunel {#local-tunnel}

BrowserStack, Sauce Labs, TestMu i TestingBot obsługują lokalny tunel, dzięki któremu sesje w chmurze mogą łączyć się z serwerami na Twojej maszynie (localhost, środowiska stagingowe, usługi wewnętrzne). Digital.ai nie obsługuje tuneli, a `tunnel` nie ma żadnego efektu przy `provider: "digitalai"` ani `provider: "external"`.

Serwer MCP używa **ujednoliconego parametru `tunnel`**, który działa identycznie u wszystkich dostawców:

### Tunel zarządzany automatycznie (zalecane) {#auto-managed-tunnel-recommended}

Serwer MCP automatycznie uruchamia i zatrzymuje tunel:

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  tunnel: true
})
```

Przed pierwszą sesją z `tunnel: true` serwer MCP zajmuje się pobraniem i uruchomieniem pliku binarnego tunelu. Jeśli chcesz ręcznie zweryfikować konfigurację, odczytaj zasób local-binary danego dostawcy:

- `wdio://browserstack/local-binary`
- `wdio://saucelabs/local-binary`
- `wdio://testmu/local-binary`
- `wdio://testingbot/local-binary`

Tunel zatrzymuje się automatycznie po zamknięciu sesji.

### Tunel zewnętrzny {#external-tunnel}

Jeśli tunel działa już w osobnym procesie:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  tunnel: "external",
  tunnelName: "my-sauce-tunnel"
})
```

`"external"` informuje serwer MCP, że tunel już działa; ustawia on odpowiednie flagi capabilities, ale nie uruchamia ani nie zatrzymuje żadnego procesu. Ustaw `tunnelName` tak, aby odpowiadał działającemu tunelowi.

### Ręczna konfiguracja tunelu {#manual-tunnel-setup}

Jeśli wolisz uruchamiać tunel ręcznie, odczytaj instrukcje konfiguracji z zasobu MCP dla swojego dostawcy i platformy. Na przykład:

```text
// Odczytaj instrukcje konfiguracji (z poziomu klienta AI)
wdio://saucelabs/local-binary
wdio://testingbot/local-binary
```

Każdy zasób zwraca adres URL pobierania, polecenia specyficzne dla platformy oraz instrukcje uruchamiania demona.

## Raportowanie {#reporting}

Oznaczaj sesje etykietami projektu, buildu i sesji na potrzeby panelu dostawcy. Działa to identycznie w BrowserStack, Sauce Labs, TestMu i TestingBot. Digital.ai używa etykiety sesji — lub etykiety projektu, gdy ta nie jest ustawiona — jako nazwy testu; `build` nie jest wysyłany.

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  reporting: {
    project: "My Project",
    build: "v2.1.0",
    session: "Login flow test"
  }
})
```

Sesje pojawiają się w panelu dostawcy pod wskazanym projektem i buildem:
- BrowserStack: [Panel Automate](https://automate.browserstack.com)
- Sauce Labs: [Wyniki testów](https://app.saucelabs.com/dashboard/builds)
- TestMu: [Panel automatyzacji](https://automation.lambdatest.com)
- TestingBot: [Wyniki testów](https://testingbot.com/members)

## Uwagi dotyczące poszczególnych dostawców {#provider-specific-notes}

### BrowserStack {#browserstack}

- Sesje przeglądarkowe: `os` akceptuje `"Windows"` lub `"OS X"`. Wersje Windows: `"10"`, `"11"`. Wersje macOS: `"Ventura"`, `"Sonoma"`, `"Sequoia"`.
- API zarządzania aplikacjami: `organizationWide: true` w `list_apps` wyświetla wszystkie pliki przesłane przez zespół.

### Sauce Labs {#sauce-labs}

- **Regiony mają znaczenie.** Domyślnym regionem jest `eu-central-1`. Jeśli Twoje konto znajduje się w innym regionie, ustaw odpowiednio `region` w `start_session`, `list_apps` i `upload_app`.
- Sesje mobilne obsługują `automationName` (`"XCUITest"` lub `"UiAutomator2"`); wartości domyślne są dobrane odpowiednio do platformy.
- `SAUCE_REGION` zmienia jedynie region w poleceniu uruchomienia zwracanym przez `wdio://saucelabs/local-binary` (domyślnie `eu-central-1`). Nie ustawia regionu dla `start_session`; w tym celu przekaż `region`.
- Tunel Sauce Connect jest zarządzany automatycznie za pomocą pakietu npm `saucelabs`. Dla `tunnel: true` nie jest potrzebny zewnętrzny plik binarny.

### TestMu {#testmu}

- Nazwa dostawcy to `"testmu"` w `start_session`, `list_apps` i `upload_app`.
- Sesje przeglądarkowe łączą się z `hub.lambdatest.com`; sesje mobilne łączą się z `mobile-hub.lambdatest.com`; jest to obsługiwane automatycznie.
- Tunel jest zarządzany automatycznie za pomocą pakietu npm `@lambdatest/node-tunnel`.
- Zarządzanie aplikacjami mobilnymi pobiera aplikacje Android i iOS za pomocą osobnych wywołań API, a następnie scala wyniki.

### TestingBot {#testingbot}

- Nazwa dostawcy to `"testingbot"` w `start_session`, `list_apps` i `upload_app`.
- Zarówno sesje przeglądarkowe, jak i mobilne łączą się z `hub.testingbot.com` na porcie 443 (obsługiwane automatycznie).
- Poświadczenia wykorzystują `TESTINGBOT_KEY` i `TESTINGBOT_SECRET` (a nie parę nazwa użytkownika/klucz dostępu jak u innych dostawców).
- Tunel jest zarządzany automatycznie za pomocą pakietu npm `testingbot-tunnel-launcher` (wymaga Java 11+).
- Brak parametru regionu — hub TestingBot jest globalny.
- Obsługiwany jest tryb mobilnej przeglądarki/emulatora: ustaw `platform: "android"` lub `"ios"` z nazwą `browser` (np. `"chrome"`) zamiast `app`.

### Digital.ai {#digitalai}

- **Host.** `DIGITALAI_CLOUD_URL` to host Twojej chmury. Schemat, końcowe `/wd/hub` oraz końcowe ukośniki są usuwane, więc działają zarówno `https://cloud.example.com`, jak i `cloud.example.com`. Sesje łączą się z `https://<host>/wd/hub` na porcie 443.
- **Poświadczenia.** Sesje wysyłają `DIGITALAI_ACCESS_KEY` jako capability klucza dostępu. `list_apps` i `upload_app` wysyłają go jako token Bearer.
- **Sesje przeglądarkowe.** Capabilities są płaskie: `digitalai:accessKey`, `browserName` i `digitalai:osName`. `edge` jest wysyłany jako `MicrosoftEdge`. `digitalai:osName` łączy `os` i `osVersion`, więc `os: "Windows"` z `osVersion: "11"` daje `Windows 11`. `digitalai:testName` pochodzi z `reporting.session`, a w razie jego braku z `reporting.project`.
- **Sesje mobilne.** Capabilities Digital.ai są zagnieżdżone w `digitalai:options` (`accessKey`, `testName`, `deviceQuery`). Dostawca ustawia `platformName`, `appium:automationName` (`XCUITest` dla iOS, `UiAutomator2` dla Androida, chyba że przekażesz `automationName`) oraz `appium:newCommandTimeout` (domyślnie 300). Wersja Appium jest ustawiana w projekcie Digital.ai, a nie w `start_session`.
- **Urządzenia.** Przekaż `deviceQuery`, aby wskazać urządzenie. Bez niego dostawca buduje zapytanie na podstawie `platformVersion` i `deviceName`, na przykład `@os='android' and @version='14' and @name='Pixel 7'`. Gdy brak obu, zapytanie nie jest wysyłane. Domyślnie dopasowywane są rzeczywiste urządzenia; `deviceQuery: "@emulator='true'"` wybiera emulator.
- **Aplikacje.** Przekaż `app: "cloud:<name>"` z `upload_app` lub `list_apps`. Gdy `browser` jest ustawiony na platformie mobilnej, sesja działa w trybie mobilnej przeglądarki i aplikacja nie jest potrzebna.
- **Aplikacje i ich wyświetlanie.** `list_apps` i `upload_app` obsługują `provider: "digitalai"`. `organizationWide` i `region` nie mają zastosowania.
- **Brak tunelu.** `tunnel` nie ma żadnego efektu w przypadku Digital.ai.
- **Raportowanie.** Przy zamknięciu dostawca oznacza test w chmurze jako Passed lub Failed. Jeśli Digital.ai zwróci adres URL raportu, `start_session` wyświetla go jako `Report: <url>`.
- **Zamykanie.** Sesje nigdy nie są automatycznie odłączane; kończy je `close_session`.

```js
start_session({
  provider: "digitalai",
  platform: "browser",
  browser: "edge",
  os: "Windows",
  osVersion: "11",
  reporting: { project: "Checkout", session: "Login flow" }
})

start_session({
  provider: "digitalai",
  platform: "android",
  deviceName: "Pixel 7",
  platformVersion: "14",
  app: "cloud:com.example.app"
})
```

## Dostawca zewnętrzny {#external-provider}

`provider: "external"` uruchamia sesję przeglądarkową na dowolnym punkcie końcowym W3C WebDriver, takim jak Selenium Grid lub samodzielny sterownik. Serwer łączy się z punktem końcowym i wysyła Twoje `capabilities`. Niczego nie uruchamia, nie zatrzymuje ani nie tuneluje.

```js
start_session({
  provider: "external",
  platform: "browser",
  browser: "firefox",
  webdriverConfig: { hostname: "grid.internal", port: 4444, path: "/wd/hub" }
})
```

- **Punkt końcowy.** Domyślnie `http://127.0.0.1:4445/`. Każde pole `webdriverConfig` ma własną wartość domyślną: `protocol` `http`, `hostname` `127.0.0.1`, `port` `4445`, `path` `/`.
- **Przeglądarka.** `browser` ma domyślnie wartość `chrome` i jest wysyłany jako `browserName`.
- **Capabilities.** `capabilities` są scalane z wartościami domyślnymi, przy czym pierwszeństwo mają Twoje wartości.
- **Platforma.** Tylko przeglądarka. Żądania dotyczące urządzeń mobilnych i Electrona zwracają błąd.
- **Zamykanie.** `close_session` domyślnie odłącza się od sesji, więc sesja zdalna nadal działa. Przekaż `detach: false`, aby ją zakończyć.