---
id: configuration
title: Konfiguracja
description: "Skonfiguruj serwer WebdriverIO MCP, w tym opcje sesji, przeglądarki, urządzeń mobilnych, dostawców chmurowych, wykrywania elementów oraz Appium."
---

Ta strona dokumentuje wszystkie opcje konfiguracyjne serwera WebdriverIO MCP.

## Konfiguracja serwera MCP {#mcp-server-configuration}

Serwer MCP jest konfigurowany za pomocą plików konfiguracyjnych lub poleceń.

### Podstawowa konfiguracja {#basic-configuration}

Edytuj swój plik konfiguracyjny MCP (np. `./.mcp.json`) i dodaj następującą zawartość:

```json
{
    "mcpServers": {
        "wdio-mcp": {
            "command": "npx",
            "args": ["-y", "@wdio/mcp"]
        }
    }
}
```

## Zmienne środowiskowe {#environment-variables}

Serwer odczytuje te zmienne ze środowiska, które go uruchamia.

| Zmienna                 | Domyślnie     | Opis                                                                                                                                                                                                                                                                                         |
| ----------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WDIO_MCP_TOOLS`        | nieustawiona  | Ustaw na `all`, aby wyświetlać wszystkie narzędzia od momentu uruchomienia. Domyślnie narzędzia, które nie dotyczą platformy bieżącej sesji, oraz narzędzia z grup opcjonalnych pozostają ukryte, dopóki nie zostanie uruchomiona pasująca sesja lub klient nie wywoła `enable_tools`. Używaj `all` dla klientów, które ignorują zmiany listy narzędzi. |
| `WDIO_MCP_NETWORK_LOGS` | `none`        | Domyślna wartość `networkLogs` dla `start_session`: `none`, `failures` lub `all`. Argument `networkLogs` w wywołaniu nadpisuje tę wartość. Nieprawidłowa wartość powoduje błąd uruchomienia serwera.                                                                                        |
| `WDIO_MCP_CACHE_DIR`    | `~/.wdio-mcp` | Katalog dla zbuforowanego korpusu dokumentacji WebdriverIO używanego przez `query_docs` i zasoby `wdio://docs/*`.                                                                                                                                                                              |
| `APPIUM_URL`            | `127.0.0.1`   | Nazwa hosta lokalnego serwera Appium, bez schematu.                                                                                                                                                                                                                                           |
| `APPIUM_URL_PORT`       | `4723`        | Port lokalnego serwera Appium.                                                                                                                                                                                                                                                                |
| `APPIUM_PATH`           | `/`           | Ścieżka bazowa lokalnego serwera Appium.                                                                                                                                                                                                                                                      |
| `APPIUM_PROTOCOL`       | `http`        | Protokół lokalnego serwera Appium.                                                                                                                                                                                                                                                            |

`appiumConfig` w `start_session` nadpisuje wartości `APPIUM_*` dla danej sesji.

## Opcje sesji {#session-options}

Wszystkie opcje sesji są przekazywane do narzędzia `start_session`. Istnieje jedno ujednolicone narzędzie dla sesji przeglądarkowych i mobilnych; parametr `platform` określa typ sesji.

### Opcje wspólne {#common-options}

#### `platform` {#platform}

<Option type={`"browser" | "electron" | "ios" | "android"`} required="Tak">

Platforma do automatyzacji. Zobacz [Opcje sesji Electron](#electron-session-options) dla `"electron"`.

</Option>
#### `provider` {#provider}

<Option type={`"local" | "browserstack" | "saucelabs" | "testmu" | "testingbot" | "digitalai" | "external"`} default={`"local"`} required="Nie">

Miejsce uruchomienia sesji. Użyj nazwy dostawcy chmurowego dla zdalnych urządzeń; każdy z nich wymaga własnych zmiennych środowiskowych. Użyj `external` dla dowolnego punktu końcowego W3C WebDriver. Szczegóły znajdziesz w sekcji [Dostawcy chmurowi](./cloud-providers).

</Option>
## Opcje sesji przeglądarki {#browser-session-options}

Opcje dla sesji `platform: "browser"`.

### `browser` {#browser}

<Option type={`"chrome" | "firefox" | "edge" | "safari"`} required="Tak (dla platformy przeglądarkowej)">

Przeglądarka do uruchomienia.

</Option>
### `browserVersion` {#browserversion}

<Option type="string" default={`"latest"`} required="Nie">

Wersja przeglądarki. Tylko dla dostawców chmurowych (domyślnie: najnowsza).

</Option>
### `os` / `osVersion` {#os--osversion}

<Option type="string" required="Nie">

System operacyjny dla sesji przeglądarkowych u dostawców chmurowych. Wartości są natywne dla dostawcy i przekazywane bez zmian; zobacz [Wartości systemu operacyjnego](./cloud-providers#operating-system-values).

</Option>
### `headless` {#headless}

<Option type="boolean" default="true" required="Nie">

Uruchom przeglądarkę w trybie headless (bez widocznego okna). Ustaw na `false`, aby widzieć przeglądarkę.

</Option>
### `windowWidth` {#windowwidth}

<Option type="number" default="1280" required="Nie">

-   **Zakres:** `400` - `3840`

Początkowa szerokość okna przeglądarki w pikselach.

</Option>
### `windowHeight` {#windowheight}

<Option type="number" default="800" required="Nie">

-   **Zakres:** `400` - `2160`

Początkowa wysokość okna przeglądarki w pikselach.

</Option>
### `navigationUrl` {#navigationurl}

<Option type="string" required="Nie">

URL, do którego należy przejść natychmiast po uruchomieniu przeglądarki. Bardziej wydajne niż osobne wywołanie `start_session`, a następnie `navigate`.

</Option>
### `attach` {#attach}

<Option type="boolean" default="false" required="Nie">

Podłącz się do istniejącej instancji Chrome zamiast uruchamiać nową. Używaj po `launch_chrome`, aby połączyć się przez CDP.

</Option>
### `attachConfig` {#attachconfig}

<Option type={`{ port?: number; host?: string }`} default={`{ port: 9222, host: "localhost" }`} required="Nie">

Konfiguracja połączenia zdalnego debugowania Chrome. Ma zastosowanie tylko przy `attach: true`.

</Option>
## Opcje sesji mobilnej {#mobile-session-options}

Opcje dla sesji `platform: "ios"` lub `platform: "android"`.

### `deviceName` {#devicename}

<Option type="string" required="Tak (dla platform mobilnych)">

Nazwa urządzenia, symulatora lub emulatora.

**Przykłady:**
-   Symulator iOS: `"iPhone 16"`, `"iPad Air (5th generation)"`
-   Emulator Android: `"Pixel 7"`, `"Nexus 5X"`
-   Prawdziwe urządzenie: nazwa urządzenia wyświetlana w Twoim systemie

</Option>
### `platformVersion` {#platformversion}

<Option type="string" required="Nie">

Wersja systemu operacyjnego urządzenia/symulatora/emulatora (np. `"18.0"` dla iOS, `"14"` dla Android).

</Option>
### `automationName` {#automationname}

<Option type={`"XCUITest" | "UiAutomator2"`} required="Nie">

Sterownik automatyzacji. Domyślnie `XCUITest` dla iOS i `UiAutomator2` dla Android.

</Option>
### `udid` {#udid}

<Option type="string" required="Nie (Wymagane dla prawdziwych urządzeń iOS)">

Unikalny identyfikator urządzenia (Unique Device Identifier). Wymagany dla prawdziwych urządzeń iOS (identyfikator 40-znakowy).

**Jak znaleźć UDID:**
-   **iOS:** Podłącz urządzenie, otwórz Finder, kliknij urządzenie → Numer seryjny (kliknij, aby wyświetlić UDID)
-   **Android:** Uruchom `adb devices` w terminalu

</Option>
### `appPath` {#apppath}

<Option type="string" required="Nie">

Ścieżka do pliku aplikacji, który ma zostać zainstalowany i uruchomiony.

**Obsługiwane formaty:**
-   Symulator iOS: katalog `.app`
-   Prawdziwe urządzenie iOS: plik `.ipa`
-   Android: plik `.apk`

Należy podać `appPath` albo ustawić `noReset: true`, aby połączyć się z już uruchomioną aplikacją.

</Option>
### `app` {#app}

<Option type="string" required="Nie">

URL aplikacji u dostawcy chmurowego (`bs://...` dla BrowserStack, `storage:filename=` dla Sauce Labs, `lt://...` dla TestMu, app_url TestingBot, `cloud:<name>` dla Digital.ai) lub `customId`. Używane zamiast `appPath` w chmurowych sesjach mobilnych.

</Option>
### `appWaitActivity` {#appwaitactivity}

<Option type="string" required="Nie (tylko Android)">

Aktywność, na którą należy czekać przy uruchamianiu aplikacji. Jeśli nie zostanie określona, używana jest główna aktywność (launcher) aplikacji.

**Przykład:** `"com.example.app.MainActivity"`

</Option>
### Opcje stanu sesji {#session-state-options}

#### `noReset` {#noreset}

<Option type="boolean" required="Nie">

Zachowuje stan aplikacji między sesjami. Gdy ustawione na `true`:
-   Dane aplikacji są zachowywane (stan logowania, preferencje itp.)
-   Sesja zostanie **odłączona** zamiast zamknięta (aplikacja pozostaje uruchomiona)
-   Może być używane bez `appPath`, aby połączyć się z już uruchomioną aplikacją

</Option>
#### `fullReset` {#fullreset}

<Option type="boolean" required="Nie">

Całkowicie resetuje aplikację przed sesją:
-   iOS: Odinstalowuje i ponownie instaluje aplikację
-   Android: Czyści dane i pamięć podręczną aplikacji

Ustaw `fullReset: false` razem z `noReset: true`, aby całkowicie zachować stan aplikacji.

</Option>
### Limit czasu sesji {#session-timeout}

#### `newCommandTimeout` {#newcommandtimeout}

<Option type="number" default="300" required="Nie">

Jak długo (w sekundach) Appium będzie czekać na nowe polecenie przed zakończeniem sesji. Zwiększ tę wartość dla dłuższych sesji debugowania.

</Option>
### Automatyczna obsługa {#automatic-handling}

#### `autoGrantPermissions` {#autograntpermissions}

<Option type="boolean" default="true" required="Nie">

Automatycznie przyznaje uprawnienia aplikacji podczas instalacji/uruchomienia (kamera, mikrofon, lokalizacja itp.).

:::note Tylko Android
Ta opcja dotyczy przede wszystkim Androida. Uprawnienia w iOS muszą być obsługiwane inaczej ze względu na ograniczenia systemowe.
:::

</Option>
#### `autoAcceptAlerts` {#autoacceptalerts}

<Option type="boolean" default="true" required="Nie">

Automatycznie akceptuje alerty systemowe (okna dialogowe) podczas automatyzacji („Zezwolić na powiadomienia?” itp.).

</Option>
#### `autoDismissAlerts` {#autodismissalerts}

<Option type="boolean" default="false" required="Nie">

Odrzuca alerty systemowe zamiast je akceptować. Ma pierwszeństwo przed `autoAcceptAlerts`, gdy ustawione na `true`.

</Option>
### Połączenie z serwerem Appium {#appium-server-connection}

Nadpisz połączenie z serwerem Appium dla poszczególnych sesji za pomocą `appiumConfig`:

```js
start_session({
  platform: "ios",
  deviceName: "iPhone 16",
  appPath: "/path/to/app.app",
  appiumConfig: { host: "192.168.1.100", port: 4724, path: "/wd/hub" }
})
```

#### `appiumConfig` {#appiumconfig}

<Option type={`{ host?: string; port?: number; path?: string; protocol?: string }`} required="Nie">

Połączenie z serwerem Appium. Domyślnie używane są zmienne środowiskowe `APPIUM_*` lub `{ host: "127.0.0.1", port: 4723, path: "/" }`, gdy nie są ustawione.

</Option>
## Opcje sesji Electron {#electron-session-options}

Opcje dla sesji `platform: "electron"`. Electron działa wyłącznie lokalnie (`provider: "local"`), a serwer zarządza jego cyklem życia: do sesji Electron nie można się podłączyć, a `close_session` nie może ich odłączyć.

Wskaż aplikację za pomocą `electronRootDir` lub za pomocą `capabilities` zawierających `wdio:electronServiceOptions` z `appBinaryPath` lub `appEntryPoint`.

### `electronRootDir` {#electronrootdir}

<Option type="string" required="Warunkowo">

Katalog główny projektu używany do wykrycia konfiguracji Electron Builder lub Forge. Wymagany, chyba że `capabilities` ustawiają `wdio:electronServiceOptions` z `appBinaryPath` lub `appEntryPoint`.

</Option>
### `electronDeeplinkScheme` {#electrondeeplinkscheme}

<Option type="string" required="Nie">

Schemat URI bez dwukropka (na przykład `myapp`), którego używa `trigger_electron_deeplink`. Przechowywany małymi literami.

</Option>
## Opcje dostawców chmurowych {#cloud-provider-options}

### Dane uwierzytelniające {#credentials}

Każdy dostawca chmurowy wymaga własnych zmiennych środowiskowych:

| Dostawca     | Zmienna nazwy użytkownika    | Zmienna klucza dostępu    |
| ------------ | ---------------------------- | ------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (host) | `DIGITALAI_ACCESS_KEY`    |

Ustaw je przed uruchomieniem serwera MCP.

### `region` {#region}

<Option type={`"us-west-1" | "eu-central-1" | "apac-southeast-1"`} default={`"eu-central-1"`} required="Nie">

Region centrum danych Sauce Labs. Ignorowany dla innych dostawców.

</Option>
### `tunnel` {#tunnel}

<Option type={`boolean | "external"`} default="false" required="Nie">

Włącza lokalne tunelowanie dla sesji u dostawców chmurowych (dostęp do localhost, środowisk stagingowych, usług wewnętrznych). Tunele uruchamiają tylko BrowserStack, Sauce Labs, TestMu i TestingBot; Digital.ai nie obsługuje tuneli, więc ta flaga nie ma tam żadnego efektu.

-   `true` — Automatycznie uruchamia tunel przed sesją i zatrzymuje go przy zamknięciu
-   `"external"` — Tunel jest już uruchomiony zewnętrznie; ustawia jedynie odpowiednie flagi dostawcy

Przed użyciem `true` zapoznaj się z zasobem lokalnego pliku binarnego dostawcy (`wdio://browserstack/local-binary`, `wdio://saucelabs/local-binary`, `wdio://testmu/local-binary` lub `wdio://testingbot/local-binary`), aby uzyskać instrukcje konfiguracji specyficzne dla Twojego systemu operacyjnego i architektury.

</Option>
### `tunnelName` {#tunnelname}

<Option type="string" required="Nie">

Nazwa identyfikująca tunel. Wymagana przy `tunnel: "external"`, aby dopasować uruchomiony tunel. Przy `tunnel: true` unikalna nazwa jest generowana automatycznie, jeśli nie zostanie podana.

</Option>
### `reporting` {#reporting}

<Option type={`{ project?: string; build?: string; session?: string }`} required="Nie">

Etykiety sesji widoczne w panelu dostawcy chmurowego. Działa identycznie w BrowserStack, Sauce Labs, TestMu i TestingBot. Digital.ai używa etykiety sesji, a gdy nie jest ustawiona — etykiety projektu, jako nazwy testu; `build` nie jest wysyłany.

</Option>
### `trace` {#trace}

<Option type="boolean" default="false" required="Nie">

Włącza nagrywanie śladu (trace). Gdy sesja zostanie zamknięta lub zastąpiona przez późniejsze `start_session`, serwer zapisuje zgodne z Playwright archiwum zip w katalogu `.trace/` w katalogu roboczym, o nazwie `<timestamp>-<id8>.zip`. `<timestamp>` to czas w formacie ISO, w którym `:` i `.` zastąpiono `-`, a `<id8>` to pierwsze osiem znaków identyfikatora sesji. Zobacz [Przeglądanie śladów](#viewing-traces).

</Option>
## Opcje wykrywania elementów {#element-detection-options}

Opcje dla narzędzia `get_elements`.

### `inViewportOnly` {#inviewportonly}

<Option type="boolean" default="false" required="Nie">

Zwraca tylko elementy widoczne w bieżącym obszarze widoku. Ustaw na `true`, aby ograniczyć liczbę wyników na długich stronach.

</Option>
### `includeContainers` {#includecontainers}

<Option type="boolean" default="false" required="Nie">

Uwzględnia w wynikach elementy kontenerów/układu:

**Kontenery Android:** `ViewGroup`, `FrameLayout`, `LinearLayout`, `RelativeLayout`, `ConstraintLayout`, `ScrollView`, `RecyclerView`

**Kontenery iOS:** `View`, `StackView`, `CollectionView`, `ScrollView`, `TableView`

</Option>
### `includeBounds` {#includebounds}

<Option type="boolean" default="false" required="Nie">

Uwzględnia w odpowiedzi współrzędne prostokąta ograniczającego element (x, y, szerokość, wysokość).

</Option>
### Paginacja {#pagination}

#### `limit` {#limit}

<Option type="number" default="0 (bez limitu)" required="Nie">

Maksymalna liczba zwracanych elementów.

</Option>
#### `offset` {#offset}

<Option type="number" default="0" required="Nie">

Liczba elementów do pominięcia przed zwróceniem wyników.

**Przykład:** Pobierz elementy 21–40:
```text
Get elements with limit 20 and offset 20
```

</Option>
## Opcje drzewa dostępności {#accessibility-tree-options}

Opcje dla narzędzia `get_accessibility_tree`, które jest dostępne tylko dla sesji Electron. Przeglądarki używają `snapshot`.

### `limit` {#limit-1}

<Option type="number" default="0 (bez limitu)" required="Nie">

Maksymalna liczba zwracanych węzłów.

</Option>
### `offset` {#offset-1}

<Option type="number" default="0" required="Nie">

Liczba węzłów do pominięcia przy paginacji.

</Option>
### `roles` {#roles}

<Option type="string[]" default="Wszystkie role" required="Nie">

Filtruje do określonych ról dostępności.

**Typowe role:** `button`, `link`, `textbox`, `checkbox`, `radio`, `heading`, `img`, `listitem`

**Przykład:** Pobierz tylko przyciski i linki:
```text
Get accessibility tree filtered to button and link roles
```

</Option>
## Zrzut ekranu {#screenshot}

Narzędzie `get_screenshot` nie przyjmuje parametrów. Zrzuty ekranu są przetwarzane automatycznie:

| Optymalizacja          | Wartość  | Opis                                                          |
| ---------------------- | -------- | ------------------------------------------------------------- |
| Maks. wymiar           | 2000px   | Obrazy większe niż 2000px są pomniejszane                     |
| Maks. rozmiar pliku    | 1MB      | Obrazy są kompresowane, aby nie przekraczały 1MB              |
| Format                 | PNG/JPEG | PNG z maksymalną kompresją; JPEG, jeśli wymaga tego rozmiar   |

## Przeglądanie śladów {#viewing-traces}

`wdio-show-trace` to plik wykonywalny (bin) pakietu `@wdio/mcp`. Udostępnia jedno archiwum zip ze śladem na lokalnym porcie i otwiera je w przeglądarce śladów pod adresem [player.vibium.dev](https://player.vibium.dev).

```sh
# Newest zip in ./.trace
npx -p @wdio/mcp wdio-show-trace

# A specific zip
npx -p @wdio/mcp wdio-show-trace path/to/trace.zip
```

Bez podania ścieżki otwiera najnowszy plik `.zip` w `./.trace` według czasu modyfikacji. Naciśnij Ctrl+C, aby zatrzymać serwer.

## Zachowanie sesji {#session-behavior}

### Typy sesji {#session-types}

| Typ        | Opis                     | Automatyczne odłączanie                  |
| ---------- | ------------------------ | ---------------------------------------- |
| `browser`  | Sesja przeglądarki       | Nie                                      |
| `electron` | Sesja aplikacji Electron | Nie                                      |
| `ios`      | Sesja aplikacji iOS      | Tak (jeśli `noReset: true` lub brak `appPath`) |
| `android`  | Sesja aplikacji Android  | Tak (jeśli `noReset: true` lub brak `appPath`) |

### Nazwane sesje {#named-sessions}

Serwer może obsługiwać kilka sesji jednocześnie. Każda sesja ma identyfikator sesji i może mieć również nazwę.

-   Nadaj sesji nazwę (`name`) w `start_session` lub `attach_session`. Nazwy muszą być unikalne wśród aktywnych sesji.
-   `onExisting: "close"` (domyślnie) zastępuje aktywną sesję. `onExisting: "keep"` pozostawia istniejące sesje uruchomione. Zachowana sesja nie staje się domyślną, jeśli taka już istnieje, więc odwołuj się do niej po nazwie.
-   Przekaż `session` (nazwę lub identyfikator sesji) do dowolnego narzędzia, aby wskazać tę sesję. Bez tego narzędzie działa na sesji domyślnej.
-   Wyniki wywołania ze wskazaną sesją lub dowolnego wywołania, gdy aktywna jest więcej niż jedna sesja, zaczynają się od `[session: <name> (<id8>)]`. Sesje bez nazwy wyświetlają `[session: <id8>]`.
-   Narzędzie, które nie dotyczy platformy danej sesji, zwraca błąd dla tej sesji.
-   Nazwy istnieją tylko tak długo, jak działa proces serwera.

```js
start_session({ name: "shop", platform: "browser", browser: "chrome", navigationUrl: "https://example.com" })
start_session({ name: "admin", onExisting: "keep", platform: "browser", browser: "firefox" })
snapshot({ session: "admin" })
```

### Odłączanie a zamykanie {#detach-vs-close}

| Akcja              | `detach: false` (Zamknięcie)       | `detach: true` (Odłączenie)                           |
| ------------------ | ---------------------------------- | ----------------------------------------------------- |
| Przeglądarka       | Całkowicie zamyka przeglądarkę     | Pozostawia przeglądarkę uruchomioną, rozłącza WebDriver |
| Aplikacja mobilna  | Kończy działanie aplikacji         | Pozostawia aplikację uruchomioną w bieżącym stanie    |
| Zastosowanie       | Czysty start dla następnej sesji   | Zachowanie stanu, ręczna inspekcja                    |

## Kwestie wydajności {#performance-considerations}

### Automatyzacja przeglądarki {#browser-automation}

-   **Tryb headless** jest szybszy, ale nie renderuje elementów wizualnych
-   **Mniejsze rozmiary okna** skracają czas wykonywania zrzutów ekranu
-   **Wykrywanie elementów** jest zoptymalizowane dzięki pojedynczemu wykonaniu skryptu
-   **Optymalizacja zrzutów ekranu** utrzymuje obrazy poniżej 1MB dla wydajnego przetwarzania

### Automatyzacja mobilna {#mobile-automation}

-   **Parsowanie źródła strony XML** wymaga tylko 2 wywołań HTTP (w porównaniu z ponad 600 przy tradycyjnych zapytaniach o elementy)
-   **Selektory Accessibility ID** są najszybsze i najbardziej niezawodne
-   **Selektory XPath** są najwolniejsze; używaj ich tylko w ostateczności
-   **Paginacja** (`limit` i `offset`) zmniejsza zużycie tokenów na ekranach z wieloma elementami

### Wskazówki dotyczące zużycia tokenów {#token-usage-tips}

| Ustawienie                 | Wpływ                                                       |
| -------------------------- | ----------------------------------------------------------- |
| `inViewportOnly: true`     | Odfiltrowuje elementy poza ekranem, zmniejszając rozmiar odpowiedzi |
| `includeContainers: false` | Wyklucza elementy układu (ViewGroup itp.)                   |
| `includeBounds: false`     | Pomija dane x/y/width/height                                |
| `limit` z paginacją        | Przetwarza elementy partiami zamiast wszystkich naraz       |

## Konfiguracja serwera Appium {#appium-server-setup}

Przed użyciem automatyzacji mobilnej upewnij się, że Appium jest prawidłowo skonfigurowane.

### Podstawowa konfiguracja {#basic-setup}

```sh
# Zainstaluj Appium globalnie
npm install -g appium

# Zainstaluj sterowniki
appium driver install xcuitest    # iOS
appium driver install uiautomator2  # Android

# Uruchom serwer
appium
```

### Niestandardowa konfiguracja serwera {#custom-server-configuration}

```sh
# Uruchom z niestandardowym hostem i portem
appium --address 0.0.0.0 --port 4724

# Uruchom z logowaniem
appium --log-level debug

# Uruchom z określoną ścieżką bazową
appium --base-path /wd/hub
```

### Weryfikacja instalacji {#verify-installation}

```sh
# Sprawdź zainstalowane sterowniki
appium driver list --installed

# Sprawdź wersję Appium
appium --version

# Przetestuj połączenie
curl http://localhost:4723/status
```

## Rozwiązywanie problemów z konfiguracją {#troubleshooting-configuration}

### Serwer MCP nie uruchamia się {#mcp-server-not-starting}

1. Sprawdź, czy npm/npx jest zainstalowany: `npm --version`
2. Spróbuj uruchomić ręcznie: `npx @wdio/mcp`
3. Sprawdź logi swojego narzędzia (harness) pod kątem błędów

### Problemy z połączeniem z Appium {#appium-connection-issues}

1. Sprawdź, czy Appium działa: `curl http://localhost:4723/status`
2. Sprawdź, czy `appiumConfig` w `start_session` odpowiada ustawieniom serwera Appium
3. Upewnij się, że zapora sieciowa zezwala na połączenia na porcie Appium

### Sesja nie uruchamia się {#session-wont-start}

1. **Przeglądarka:** Upewnij się, że docelowa przeglądarka jest zainstalowana
2. **iOS:** Sprawdź, czy Xcode i symulatory są dostępne
3. **Android:** Sprawdź `ANDROID_HOME` i czy emulator jest uruchomiony
4. Przejrzyj logi serwera Appium w poszukiwaniu szczegółowych komunikatów o błędach

### Przekroczenie limitu czasu sesji {#session-timeouts}

Jeśli sesje wygasają podczas debugowania:
1. Zwiększ `newCommandTimeout` przy uruchamianiu sesji
2. Użyj `noReset: true`, aby zachować stan między sesjami
3. Użyj `detach: true` przy zamykaniu, aby aplikacja pozostała uruchomiona