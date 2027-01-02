---
id: tools
title: Narzędzia
description: "Przegląd narzędzi udostępnianych przez serwer WebdriverIO MCP do obsługi sesji, nawigacji, migawek strony, interakcji z elementami, Electrona, mockowania, zrzutów ekranu, gestów i cyklu życia aplikacji."
---

Serwer WebdriverIO MCP udostępnia 42 narzędzia pogrupowane według funkcji. To, które z nich widzi Twój klient, zależy od aktywnej sesji i włączonych grup, dlatego zanim założysz, że dane narzędzie jest na liście, przeczytaj sekcję [Widoczność narzędzi](#tool-visibility). Każda sekcja podaje ograniczenia dotyczące platformy lub grupy, które obowiązują jej narzędzia.

Każde narzędzie poza `start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs` i `enable_tools` przyjmuje też opcjonalny argument `session`. Wskazuje on aktywną sesję, albo po nazwie `name`, z którą została uruchomiona, albo po jej ID. Możesz go pominąć, aby użyć sesji domyślnej. Gdy przekażesz `session` lub gdy aktywnych jest kilka sesji, wynik zaczyna się od wiersza takiego jak `[session: admin (1a2b3c4d)]`, dzięki czemu wiadomo, która sesja odpowiedziała. Narzędzia bezsesyjne nie przyjmują `session`, ponieważ albo tworzą sesję, albo z niej nie korzystają.

## Widoczność narzędzi {#tool-visibility}

Definicja każdego narzędzia jest wysyłana z każdym zapytaniem do modelu, dlatego serwer ukrywa narzędzia, których nie da się jeszcze zastosować. O tym, co jest na liście, decydują trzy rzeczy.

**Platforma.** Niektóre narzędzia działają tylko na określonych platformach. Są widoczne wyłącznie wtedy, gdy aktywna jest sesja pasującej platformy. Gdy żadna sesja nie jest aktywna, obowiązuje zestaw przeglądarkowy. Narzędzia zależne od platformy to:

| Platforma     | Narzędzia                                                                                                                                                          |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `browser`     | `select_option`, `press_key`                                                                                                                                       |
| `electron`    | `execute_electron_script`, `trigger_electron_deeplink`, `get_accessibility_tree`, `get_elements`                                                                   |
| `ios`, `android` | `tap_element`, `swipe`, `drag_and_drop`, `switch_context`, `get_contexts`, `rotate_device`, `hide_keyboard`, `get_app_state`, `get_elements`                    |

Wszystkie pozostałe narzędzia są widoczne na każdej platformie. `get_elements` nie jest widoczne w sesjach przeglądarkowych, więc tam odczytaj zamiast tego zasób `wdio://session/current/elements`. Wywołanie narzędzia, które nie dotyczy aktywnej sesji, zwraca błąd zamiast się wykonać.

**Grupy.** Narzędzia, których agenci rzadko potrzebują, są ukryte, dopóki ich grupa nie zostanie włączona za pomocą `enable_tools`. Narzędzia z grupy nadal muszą pasować do bieżącej platformy, aby się pojawić.

| Grupa        | Narzędzia                                                | Zakres                                                                                  |
| ------------ | -------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `mocks`      | `mock`, `get_mock_calls`, `manage_mock`                  | Mockowanie żądań sieciowych lub API Electrona                                           |
| `cookies`    | `get_cookies`, `set_cookie`, `delete_cookies`            | Odczyt, ustawianie i usuwanie ciasteczek                                                |
| `device`     | `emulate_device`, `set_geolocation`                      | Emulacja telefonu lub tabletu, podrabianie lokalizacji                                  |
| `extensions` | `open_web_extension`                                     | Instalacja i otwieranie rozszerzenia przeglądarki                                       |
| `attach`     | `launch_chrome`, `attach_session`                        | Uruchamianie Chrome ze zdalnym debugowaniem, dołączanie do działającej sesji WebDriver lub Appium |
| `elements`   | `get_elements`                                           | Surowa lista elementów z ich granicami                                                  |
| `cloud-apps` | `list_apps`, `upload_app`                                | Przesyłanie i wyświetlanie aplikacji mobilnych w BrowserStack, Sauce Labs, TestMu, TestingBot i Digital.ai |

**Wszystko od razu.** Niektórzy klienci ignorują powiadomienia o zmianie listy narzędzi. W takim przypadku ustaw `WDIO_MCP_TOOLS=all` w środowisku serwera. Wtedy wszystkie narzędzia są widoczne od początku, a powyższe reguły platform i grup niczego już nie ukrywają. W tym trybie `enable_tools` w ogóle nie jest rejestrowane, więc serwer udostępnia 41 narzędzi zamiast 42. Wywołania narzędzia, które nie dotyczy aktywnej sesji, nadal zwracają błąd.

### `enable_tools` {#enable_tools}

Dodaje do listy narzędzia z jednej lub kilku grup. Włączone grupy pozostają włączone do końca działania procesu serwera, a narzędzia pojawiają się natychmiast w klientach obsługujących zmiany listy narzędzi. Tylko do odczytu i bezsesyjne.

| Parametr  | Typ                                                                                               | Wymagany | Opis                                                   |
| --------- | ------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------ |
| `groups`  | tablica `"mocks" \| "cookies" \| "device" \| "extensions" \| "attach" \| "elements" \| "cloud-apps"` | ✓        | Grupy do włączenia. Podaj co najmniej jedną.           |

Wynik wymienia dodane narzędzia. Jeśli żadne z narzędzi w żądanych grupach nie dotyczy bieżącej sesji, wynik to sygnalizuje, na przykład gdy włączysz `elements` w sesji przeglądarkowej.

```js
// Mocki i ciasteczka dla sesji przeglądarkowej
enable_tools({ groups: ["mocks", "cookies"] })
```

## Zarządzanie sesjami {#session-management}

### `start_session` {#start_session}

Uruchamia sesję przeglądarki, aplikacji Electron lub aplikacji mobilnej. Domyślnie najpierw zamyka aktywną sesję. Z `onExisting: "keep"` nowa sesja działa obok już aktywnych sesji, a do wskazania jej służy `name` przekazywane w argumencie `session`. Przeglądarki domyślnie działają w trybie headless w rozdzielczości 1280×800; przekaż `navigationUrl`, aby od razu otworzyć stronę.

| Parametr               | Typ                                                                                                    | Wymagany     | Domyślnie        | Opis                                                                                                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------------------------ | ------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`                 | string                                                                                                 | —            | —                | Nazwa tej sesji, unikalna wśród aktywnych sesji. Wskazuj ją w innych narzędziach przez `session: <name>`                                                     |
| `onExisting`           | `"close" \| "keep"`                                                                                    | —            | `"close"`        | `close` zastępuje aktywną sesję. `keep` uruchamia nową sesję obok istniejących i nie czyni jej domyślną                                                      |
| `platform`             | `"browser" \| "electron" \| "ios" \| "android"`                                                        | ✓            | —                | Platforma sesji                                                                                                                                              |
| `provider`             | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"`    | —            | `"local"`        | Dostawca sesji. Dostawcy chmurowi odczytują dane uwierzytelniające ze środowiska. `external` łączy się z punktem końcowym W3C WebDriver ustawionym przez `webdriverConfig` |
| `browser`              | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                          | tylko przeglądarka | —          | Przeglądarka do uruchomienia                                                                                                                                 |
| `browserVersion`       | string                                                                                                 | —            | —                | Wersja przeglądarki u dostawców chmurowych; wersja Electrona w sesjach `electron`                                                                            |
| `os`                   | string                                                                                                 | —            | —                | System operacyjny (tylko dostawcy chmurowi). Wartości natywne dla dostawcy; zobacz [Dostawcy chmurowi](./cloud-providers#operating-system-values)            |
| `osVersion`            | string                                                                                                 | —            | —                | Wersja systemu (tylko dostawcy chmurowi). Wartości natywne dla dostawcy; zobacz [Dostawcy chmurowi](./cloud-providers#operating-system-values)               |
| `headless`             | boolean                                                                                                | —            | `true`           | Uruchom przeglądarkę w trybie headless                                                                                                                       |
| `windowWidth`          | number                                                                                                 | —            | `1280`           | Szerokość okna przeglądarki (400–3840)                                                                                                                       |
| `windowHeight`         | number                                                                                                 | —            | `800`            | Wysokość okna przeglądarki (400–2160)                                                                                                                        |
| `navigationUrl`        | string                                                                                                 | —            | —                | URL do otwarcia po uruchomieniu                                                                                                                              |
| `electronRootDir`      | string                                                                                                 | warunkowo    | —                | Katalog główny projektu aplikacji Electron, używany do znalezienia konfiguracji Electron Builder lub Forge. Sesje Electron wymagają tego parametru albo `capabilities["wdio:electronServiceOptions"].appBinaryPath` / `.appEntryPoint` |
| `electronDeeplinkScheme` | string                                                                                               | —            | —                | Schemat URI bez dwukropka, np. `"myapp"`. Wymagany, zanim będzie można użyć `trigger_electron_deeplink`. Zapisywany małymi literami                          |
| `deviceName`           | string                                                                                                 | tylko mobile | —                | Nazwa urządzenia, emulatora lub symulatora                                                                                                                   |
| `deviceQuery`          | string                                                                                                 | —            | —                | Zapytanie o urządzenie mobilne w Digital.ai                                                                                                                  |
| `platformVersion`      | string                                                                                                 | —            | —                | Wersja mobilnego systemu (np. `"17.0"`, `"14"`)                                                                                                              |
| `appPath`              | string                                                                                                 | —            | —                | Lokalny plik `.app`, `.apk` lub `.ipa` do zainstalowania                                                                                                     |
| `app`                  | string                                                                                                 | —            | —                | URL aplikacji w chmurze z `upload_app`: `bs://…` (BrowserStack), `storage:filename=…` (Sauce Labs), `lt://…` (TestMu), `tb://…` (TestingBot) lub `cloud:<name>` (Digital.ai) |
| `automationName`       | `"XCUITest" \| "UiAutomator2"`                                                                         | —            | —                | Sterownik automatyzacji (tylko mobile)                                                                                                                       |
| `autoGrantPermissions` | boolean                                                                                                | —            | `true`           | Automatyczne przyznawanie uprawnień aplikacji (tylko mobile)                                                                                                 |
| `autoAcceptAlerts`     | boolean                                                                                                | —            | `true`           | Automatyczne akceptowanie alertów (tylko mobile)                                                                                                             |
| `autoDismissAlerts`    | boolean                                                                                                | —            | —                | Automatyczne odrzucanie alertów (tylko mobile)                                                                                                               |
| `appWaitActivity`      | string                                                                                                 | —            | —                | Aktywność Androida, na którą należy czekać przy uruchomieniu                                                                                                 |
| `udid`                 | string                                                                                                 | —            | —                | UDID fizycznego urządzenia iOS                                                                                                                               |
| `noReset`              | boolean                                                                                                | —            | —                | Zachowaj dane aplikacji między sesjami                                                                                                                       |
| `fullReset`            | boolean                                                                                                | —            | —                | Odinstaluj aplikację przed sesją i po niej                                                                                                                   |
| `newCommandTimeout`    | number                                                                                                 | —            | `300`            | Limit czasu polecenia Appium (w sekundach)                                                                                                                   |
| `attach`               | boolean                                                                                                | —            | `false`          | Dołącz do działającego Chrome przez CDP, używając `attachConfig`. Najpierw uruchom `launch_chrome`                                                           |
| `attachConfig`         | object                                                                                                 | —            | `{ port: 9222, host: "localhost" }` | Połączenie CDP. Brakujące klucze przyjmują te wartości domyślne                                                                            |
| `webdriverConfig`      | object                                                                                                 | tylko `external` | `{ protocol: "http", hostname: "127.0.0.1", port: 4445, path: "/" }` | Punkt końcowy W3C WebDriver dla `provider: "external"`. Brakujące klucze przyjmują te wartości domyślne          |
| `appiumConfig`         | object                                                                                                 | —            | —                | Lokalny serwer Appium: `{ host, port, path, protocol }`                                                                                                      |
| `tunnel`               | `boolean \| "external"`                                                                                | —            | `false`          | Dostawcy chmurowi. `true` uruchamia tunel, `"external"` używa już działającego tunelu                                                                        |
| `tunnelName`           | string                                                                                                 | —            | —                | Nazwa identyfikująca tunel                                                                                                                                   |
| `reporting`            | object                                                                                                 | —            | —                | Etykiety raportowania u dostawcy chmurowego: `{ project, build, session }`                                                                                   |
| `trace`                | boolean                                                                                                | —            | `false`          | Zapisz archiwum zip ze śladem zgodnym z Playwright do `.trace/` przy `close_session`                                                                         |
| `networkLogs`          | `"none" \| "failures" \| "all"`                                                                        | —            | `"none"`         | Przechwytywanie logów wydajności lokalnego Chromium. Wartość domyślna pochodzi z `WDIO_MCP_NETWORK_LOGS`, jeśli jest ustawiona                               |
| `region`               | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                                  | —            | `"eu-central-1"` | Region centrum danych Sauce Labs                                                                                                                             |
| `capabilities`         | object                                                                                                 | —            | —                | Dodatkowe surowe capabilities do scalenia, np. `"wdio:electronServiceOptions"`                                                                               |

```js
// Lokalna przeglądarka Chrome
start_session({ platform: "browser", browser: "chrome" })

// Nazwana sesja przeglądarki działająca obok aktywnej
start_session({ platform: "browser", browser: "chrome", name: "admin", onExisting: "keep" })

// Sesja przeglądarki z WebDriver BiDi, wymagana dla mocków, emulate_device i open_web_extension
start_session({ platform: "browser", browser: "chrome", capabilities: { webSocketUrl: true } })

// Aplikacja Electron ze schematem deeplinków dla trigger_electron_deeplink
start_session({ platform: "electron", electronRootDir: "/path/to/app", electronDeeplinkScheme: "myapp" })

// Symulator iOS
start_session({ platform: "ios", deviceName: "iPhone 16", platformVersion: "18.0", appPath: "/path/to/app.app" })

// BrowserStack Android
start_session({ platform: "android", provider: "browserstack", deviceName: "Samsung Galaxy S24", app: "bs://abc123" })

// Sauce Labs iOS
start_session({ platform: "ios", provider: "saucelabs", deviceName: "iPhone 15", platformVersion: "17.0", app: "storage:filename=MyApp.ipa" })

// Przeglądarka w TestMu
start_session({ platform: "browser", provider: "testmu", browser: "chrome", os: "Windows", osVersion: "11" })

// Przeglądarka w TestingBot
start_session({ platform: "browser", provider: "testingbot", browser: "chrome", os: "Windows", osVersion: "11" })

// Digital.ai Android
start_session({ platform: "android", provider: "digitalai", app: "cloud:<name>" })

// Dostawca chmurowy z tunelem
start_session({ platform: "browser", provider: "browserstack", browser: "chrome", tunnel: true })

// Dołączenie do istniejącego Chrome (po launch_chrome; grupa attach musi być włączona)
start_session({ platform: "browser", browser: "chrome", attach: true })
```

---

### `attach_session` {#attach_session}

Dołącza do istniejącej zdalnej sesji WebDriver lub Appium po jej ID, bez tworzenia nowej sesji. Zamyka aktywną sesję, chyba że przekażesz `onExisting: "keep"`. Gdy podano tylko `name`, bez `sessionId`, wyszukuje sesję, która jest już aktywna pod tą nazwą. Nazwy obowiązują w obrębie tego procesu serwera. Sesja zarządzana zewnętrznie jest przy zamykaniu domyślnie odłączana, a nie kończona. Bezsesyjne i ukryte do czasu wywołania `enable_tools({ groups: ["attach"] })`. Do sesji Electron nie można dołączyć.

| Parametr        | Typ                                                                                            | Wymagany | Domyślnie | Opis                                                                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------- | -------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `sessionId`     | string                                                                                         | —        | —         | ID istniejącej zdalnej sesji WebDriver lub Appium. Wymagane, chyba że tylko wyszukujesz aktywną sesję po `name`                             |
| `name`          | string                                                                                         | —        | —         | Nazwa, pod którą sesja zostanie zarejestrowana, lub nazwa aktywnej sesji do wyszukania, gdy pominięto `sessionId`                          |
| `onExisting`    | `"close" \| "keep"`                                                                            | —        | `"close"` | `close` zastępuje aktywną sesję. `keep` uruchamia dołączoną sesję obok istniejących                                                         |
| `provider`      | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"` | —        | `"local"` | Dostawca hostujący istniejącą sesję. Użyj `"external"` dla własnego punktu końcowego W3C WebDriver                                          |
| `platform`      | `"browser" \| "ios" \| "android"`                                                              | z `sessionId` | —    | Platforma istniejącej sesji                                                                                                                  |
| `browser`       | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                  | —        | `"chrome"` | Przeglądarka do lokalnej rejestracji poleceń (tylko platforma przeglądarkowa)                                                               |
| `automationName` | `"XCUITest" \| "UiAutomator2"`                                                                | —        | —         | Sterownik automatyzacji Appium do lokalnej rejestracji poleceń (tylko mobile)                                                               |
| `webdriverConfig` | object                                                                                        | —        | `{ hostname: "127.0.0.1", port: 4445, path: "/", protocol: "http" }` | Punkt końcowy W3C WebDriver, z `provider: "external"`                                                  |
| `appiumConfig`  | object                                                                                         | —        | —         | Połączenie z serwerem Appium (tylko dostawca lokalny): `{ host, port, path, protocol }`                                                     |
| `region`        | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                          | —        | `"eu-central-1"` | Region Sauce Labs, z `provider: "saucelabs"`                                                                                          |
| `trace`         | boolean                                                                                        | —        | `false`   | Nagrywaj ślad kolejnych poleceń, zapisywany do `.trace/` przy `close_session`                                                               |
| `capabilities`  | object                                                                                         | —        | —         | Capabilities używane do lokalnej rejestracji właściwego zestawu poleceń przeglądarki lub Appium. Nie są wysyłane do zdalnego punktu końcowego |

```js
// Dołączenie do sesji działającej już na lokalnym serwerze Appium
attach_session({ sessionId: "abc123", platform: "android", automationName: "UiAutomator2", name: "device" })

// Wyszukanie sesji, która jest już aktywna pod daną nazwą
attach_session({ name: "device" })
```

---

### `close_session` {#close_session}

Zamyka bieżącą sesję lub się od niej odłącza.

| Parametr  | Typ     | Wymagany | Domyślnie | Opis                                                           |
| --------- | ------- | -------- | --------- | -------------------------------------------------------------- |
| `detach`  | boolean | —        | `false`   | Rozłącz bez kończenia sesji (zachowuje stan aplikacji w Appium) |

Sesje uruchomione z `noReset: true` domyślnie odłączają się automatycznie.

---

### `launch_chrome` {#launch_chrome}

Przygotowuje instancję Chrome z włączonym zdalnym debugowaniem, aby `start_session({ attach: true })` mogło się z nią połączyć. Bezsesyjne i ukryte do czasu wywołania `enable_tools({ groups: ["attach"] })`. Dwa tryby:

- `newInstance` (domyślny): otwiera Chrome obok istniejącej instancji, używając osobnego katalogu profilu; Twoja bieżąca sesja pozostaje nienaruszona.
- `freshSession`: uruchamia Chrome z pustym profilem (bez ciasteczek i zalogowań). Użyj `copyProfileFiles: true`, aby przenieść ciasteczka i zalogowania.

| Parametr           | Typ                               | Wymagany | Domyślnie       | Opis                                                             |
| ------------------ | --------------------------------- | -------- | --------------- | ---------------------------------------------------------------- |
| `port`             | number                            | —        | `9222`          | Port zdalnego debugowania                                        |
| `mode`             | `"newInstance" \| "freshSession"` | —        | `"newInstance"` | Tryb uruchomienia                                                |
| `copyProfileFiles` | boolean                           | —        | `false`         | Skopiuj domyślny profil Chrome (ciasteczka, zalogowania) do sesji debugowania |

Po pomyślnym wykonaniu tego narzędzia wywołaj `start_session({ platform: "browser", browser: "chrome", attach: true })`.

## Nawigacja i karty {#navigation--tabs}

### `navigate` {#navigate}

Wczytuje URL w bieżącej karcie i czeka na zdarzenie załadowania strony. Resetuje stan strony (DOM, środowisko uruchomieniowe JS). **Tylko przeglądarka.**

| Parametr  | Typ    | Wymagany | Opis                     |
| --------- | ------ | -------- | ------------------------ |
| `url`     | string | ✓        | URL, do którego przejść  |

---

### `get_tabs` {#get_tabs}

Wyświetla wszystkie karty przeglądarki wraz z uchwytem, tytułem, URL-em oraz informacją, która jest aktywna. Użyj przed `switch_tab`, aby znaleźć uchwyt docelowej karty. **Tylko przeglądarka.**

Brak parametrów.

---

### `switch_tab` {#switch_tab}

Ustawia fokus na karcie przeglądarki według uchwytu okna lub indeksu liczonego od 0. Wszystkie kolejne wywołania narzędzi działają na nowo aktywnej karcie. **Tylko przeglądarka.**

| Parametr  | Typ    | Wymagany | Opis                                  |
| --------- | ------ | -------- | ------------------------------------- |
| `handle`  | string | —        | Uchwyt okna, na które przełączyć      |
| `index`   | number | —        | Indeks karty liczony od 0 (≥ 0)       |

Podaj `handle` albo `index`. Uchwyty uzyskasz z `get_tabs` lub `wdio://session/current/tabs`.

---

### `switch_frame` {#switch_frame}

Przełącza kontekst ramki WebDriver do iframe'a według selektora CSS/XPath lub z powrotem do poziomu głównego, jeśli selektor zostanie pominięty. Zmiany są trwałe; wszystkie kolejne wywołania `click_element`, `set_value`, `get_elements` działają w przełączonej ramce, dopóki nie przełączysz się z powrotem. Czeka do 5 s na iframe. **Tylko przeglądarka.**

| Parametr   | Typ    | Wymagany | Opis                                                                                   |
| ---------- | ------ | -------- | -------------------------------------------------------------------------------------- |
| `selector` | string | —        | Selektor CSS/XPath elementu iframe. Pomiń, aby wrócić do ramki najwyższego poziomu.    |

```js
// Przełączenie do iframe'a
switch_frame({ selector: "#my-iframe" })

// Interakcja z elementami wewnątrz iframe'a
click_element({ selector: "button.submit" })

// Powrót do poziomu głównego
switch_frame()
```

## Interakcja z elementami {#element-interaction}

### `click_element` {#click_element}

Klika element. Na stronach internetowych wynik pokazuje, co się zmieniło: nowe elementy z refami lub nową stronę. W aplikacjach tak nie jest, więc wykonaj migawkę, aby zobaczyć nowy ekran. Kilka kroków z rzędu należy umieścić w jednym wywołaniu `perform_actions`.

| Parametr   | Typ    | Wymagany | Domyślnie | Opis                                                                                                   |
| ---------- | ------ | -------- | --------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —         | Ref z `snapshot` (np. `e12`) albo selektor CSS, XPath, `button=Exact text` lub `a*=Partial text`      |

---

### `set_value` {#set_value}

Zastępuje tekst w polu input lub textarea. Na stronach internetowych wynik pokazuje, co się zmieniło. W aplikacjach tak nie jest, więc wykonaj migawkę, aby zobaczyć nowy ekran. Aby wypełnić kilka pól albo wypełnić pole i następnie kliknąć, użyj jednego wywołania `perform_actions`.

| Parametr   | Typ    | Wymagany | Domyślnie | Opis                                                                                                   |
| ---------- | ------ | -------- | --------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —         | Ref z `snapshot` (np. `e12`) albo selektor CSS, XPath, `button=Exact text` lub `a*=Partial text`      |
| `value`    | string | ✓        | —         | Tekst do wpisania w element                                                                            |

---

### `select_option` {#select_option}

Wybiera opcję elementu `<select>` według jej tekstu. Wynik pokazuje, co zmieniło się na stronie. **Tylko przeglądarka.**

| Parametr   | Typ    | Wymagany | Opis                                                              |
| ---------- | ------ | -------- | ----------------------------------------------------------------- |
| `selector` | string | ✓        | Ref z `snapshot` (np. `e12`) lub selektor elementu `<select>`     |
| `value`    | string | ✓        | Tekst opcji do wybrania                                           |

---

### `press_key` {#press_key}

Naciska klawisz lub kombinację klawiszy w elemencie z fokusem, np. `Enter`, `Tab`, `Escape` lub `Control+a`. Wynik pokazuje, co zmieniło się na stronie. **Tylko przeglądarka.**

| Parametr  | Typ     | Wymagany | Domyślnie | Opis                                                             |
| --------- | ------- | -------- | --------- | ---------------------------------------------------------------- |
| `keys`    | string  | ✓        | —         | Klawisz lub kombinacja                                           |
| `times`   | number  | —        | —         | Naciśnij tyle razy, np. aby przesunąć suwak (1–100)              |

---

### `perform_actions` {#perform_actions}

Wykonuje kilka akcji w jednym wywołaniu, np. wypełnienie formularza, a następnie jego wysłanie, na stronie lub ekranie aplikacji. Na stronach internetowych zwraca, co zmienił każdy krok. Umieszczaj wszystkie kroki sekwencji w jednym wywołaniu zamiast wysyłać osobne wywołanie narzędzia dla każdego kroku.

Każdy wpis w `actions` wskazuje jedną z tych wartości `action`: `click`, `fill`, `select`, `check`, `uncheck` lub `press`. `value` to tekst dla `fill`, opcja dla `select` i klawisze dla `press`. `times` dotyczy tylko `press`.

Wykonywanie zatrzymuje się przy pierwszym błędzie, gdy krok wczytuje nową stronę, lub przed naciśnięciem klawisza następującym po kliknięciu, wyborze, zaznaczeniu lub odznaczeniu, które zmieniło stronę. Kontynuuj, używając refów z nowego wyniku. Kroki nieobsługiwane przez bieżącą sesję są odrzucane, zanim zostanie wykonany jakikolwiek krok.

| Parametr            | Typ      | Wymagany | Domyślnie | Opis                                                                        |
| ------------------- | -------- | -------- | --------- | --------------------------------------------------------------------------- |
| `actions`           | object[] | ✓        | —         | Kroki do wykonania po kolei. Co najmniej jeden                              |
| `actions[].action`  | string   | ✓        | —         | `"click" \| "fill" \| "select" \| "check" \| "uncheck" \| "press"`          |
| `actions[].selector` | string  | —        | —         | Ref (np. `e12`) lub selektor. Nieużywany przez `press`                      |
| `actions[].value`   | string   | —        | —         | Tekst dla `fill`, opcja dla `select`, klawisze dla `press`                  |
| `actions[].times`   | number   | —        | —         | Tylko `press`: liczba powtórzeń (1–100)                                     |

```js
perform_actions({ actions: [
  { action: "fill", selector: "e4", value: "ada@example.com" },
  { action: "fill", selector: "e5", value: "correct horse" },
  { action: "click", selector: "e6" },
] })
```

---

### `scroll` {#scroll}

Przewija stronę o określoną liczbę pikseli. **Tylko przeglądarka.** Na urządzeniach mobilnych użyj `swipe`.

| Parametr    | Typ              | Wymagany | Domyślnie | Opis                     |
| ----------- | ---------------- | -------- | --------- | ------------------------ |
| `direction` | `"up" \| "down"` | ✓        | —         | Kierunek przewijania     |
| `pixels`    | number           | —        | `500`     | Liczba pikseli do przewinięcia |

## Analiza elementów {#element-analysis}

### `snapshot` {#snapshot}

Zwraca stronę lub ekran aplikacji jako drzewo dostępności z refami, np. `button "Save" [ref=e3]`. To podstawowy sposób odczytywania strony: wykonaj migawkę, a następnie przekaż ref, np. `e12`, do `click_element`, `set_value`, `select_option` lub `perform_actions`. Refy z najnowszego wyniku pozostają ważne, dopóki strona się nie zmieni.

Domyślnie migawka zawiera tylko elementy interaktywne i pomija zwykły tekst. Przekaż `full: true`, aby uwzględnić tekst. Przekaż `find`, aby zwrócić tylko te części strony, które zawierają dany tekst, wraz z ich refami. Przekaż `viewport: true`, aby ograniczyć migawkę do tego, co jest widoczne na ekranie. `find` nie można łączyć z `viewport`. Migawki są ograniczone do 12 000 znaków, więc użyj `find` lub `scope`, aby zawęzić dużą stronę.

| Parametr   | Typ     | Wymagany | Domyślnie | Opis                                                                           |
| ---------- | ------- | -------- | --------- | ------------------------------------------------------------------------------ |
| `find`     | string  | —        | —         | Szukany tekst. Zwraca tylko pasujące części strony wraz z refami               |
| `full`     | boolean | —        | `false`   | Uwzględnij tekst, nie tylko elementy interaktywne                              |
| `scope`    | string  | —        | —         | Tylko część poniżej tego refu lub selektora                                    |
| `viewport` | boolean | —        | `false`   | Tylko to, co jest na ekranie (nie razem z `find`)                              |

```js
// Odczytaj stronę, a następnie wykonaj akcję na refie z wyniku
snapshot()
click_element({ selector: "e12" })

// Znajdź część strony, która wspomina dany termin
snapshot({ find: "Shipping address" })
```

---

### `get_elements` {#get_elements}

Zwraca elementy interaktywne na bieżącej stronie wraz z gotowymi do użycia selektorami. Do bieżącej orientacji lepiej używać zasobu `wdio://session/current/elements`; tego narzędzia używaj, gdy potrzebujesz filtrowania lub paginacji.

**Platforma:** widoczne tylko w sesjach `ios`, `android` i `electron`. Nie jest widoczne w sesjach przeglądarkowych. **Grupa:** `elements`, więc najpierw włącz ją za pomocą `enable_tools({ groups: ["elements"] })`.

| Parametr            | Typ     | Wymagany | Domyślnie | Opis                                             |
| ------------------- | ------- | -------- | --------- | ------------------------------------------------ |
| `inViewportOnly`    | boolean | —        | `false`   | Zwracaj tylko elementy widoczne w obszarze widoku |
| `includeContainers` | boolean | —        | `false`   | Uwzględnij elementy kontenerowe (divy, sekcje)   |
| `includeBounds`     | boolean | —        | `false`   | Uwzględnij współrzędne prostokąta ograniczającego |
| `limit`             | number  | —        | `0`       | Maksymalna liczba zwracanych elementów (0 = bez limitu) |
| `offset`            | number  | —        | `0`       | Liczba elementów do pominięcia (paginacja)       |

---

### `get_accessibility_tree` {#get_accessibility_tree}

Zwraca drzewo dostępności z rolami, nazwami i selektorami. Obsługuje filtrowanie i paginację. **Widoczne w sesjach Electron:** reguły platform opisane w sekcji [Widoczność narzędzi](#tool-visibility) pokazują je tylko w sesjach `electron`. Działa w każdym kontekście webowym, więc z `WDIO_MCP_TOOLS=all` działa też w sesjach przeglądarkowych; odrzuca natywne iOS i Androida.

| Parametr  | Typ      | Wymagany | Domyślnie | Opis                                                       |
| --------- | -------- | -------- | --------- | ---------------------------------------------------------- |
| `limit`   | number   | —        | `0`       | Maksymalna liczba zwracanych węzłów (0 = bez limitu)       |
| `offset`  | number   | —        | `0`       | Liczba węzłów do pominięcia (paginacja)                    |
| `roles`   | string[] | —        | —         | Filtrowanie według ról ARIA, np. `["button", "link", "heading"]` |

## Zrzuty ekranu {#screenshots}

### `get_screenshot` {#get_screenshot}

Wykonuje zrzut bieżącej strony lub ekranu. Zwraca obraz zakodowany w base64, automatycznie przeskalowany i skompresowany tak, aby mieścił się w limitach kontekstu modelu (maks. 1 MB, maks. 2000 px).

Brak parametrów. Do wyszukiwania elementów lepiej używać `wdio://session/current/elements` niż zrzutów ekranu; jest to szybsze i zużywa znacznie mniej tokenów. Zrzutów ekranu używaj do weryfikacji wizualnej lub debugowania układu.

## Zarządzanie ciasteczkami {#cookie-management}

Narzędzia do ciasteczek są ukryte do czasu wywołania `enable_tools({ groups: ["cookies"] })`.

### `get_cookies` {#get_cookies}

Zwraca wszystkie ciasteczka bieżącej sesji lub pojedyncze ciasteczko według nazwy. **Tylko przeglądarka.**

| Parametr  | Typ    | Wymagany | Opis                                                |
| --------- | ------ | -------- | --------------------------------------------------- |
| `name`    | string | —        | Nazwa ciasteczka. Pomiń, aby zwrócić wszystkie ciasteczka. |

---

### `set_cookie` {#set_cookie}

Ustawia ciasteczko przeglądarki. Przeglądarka musi już znajdować się w docelowej domenie — ciasteczek nie można ustawiać między domenami. Używaj do wstrzykiwania tokenów sesji lub flag funkcji bez przechodzenia przez proces logowania. **Tylko przeglądarka.**

| Parametr   | Typ                           | Wymagany | Opis                                             |
| ---------- | ----------------------------- | -------- | ------------------------------------------------ |
| `name`     | string                        | ✓        | Nazwa ciasteczka                                 |
| `value`    | string                        | ✓        | Wartość ciasteczka                               |
| `domain`   | string                        | —        | Domena ciasteczka (domyślnie bieżąca domena)     |
| `path`     | string                        | —        | Ścieżka ciasteczka (domyślnie `/`)               |
| `expiry`   | number                        | —        | Wygaśnięcie jako znacznik czasu Unix (w sekundach) |
| `httpOnly` | boolean                       | —        | Flaga HttpOnly                                   |
| `secure`   | boolean                       | —        | Flaga Secure                                     |
| `sameSite` | `"strict" \| "lax" \| "none"` | —        | Atrybut SameSite                                 |

---

### `delete_cookies` {#delete_cookies}

Usuwa wszystkie ciasteczka lub konkretne ciasteczko według nazwy. **Tylko przeglądarka.**

| Parametr  | Typ    | Wymagany | Opis                                                          |
| --------- | ------ | -------- | ------------------------------------------------------------- |
| `name`    | string | —        | Nazwa ciasteczka do usunięcia. Pomiń, aby usunąć wszystkie ciasteczka. |

## Gesty dotykowe (mobile) {#touch-gestures-mobile}

### `tap_element` {#tap_element}

Wywołuje `element.tap()` na dopasowanym elemencie lub stuka w bezwzględne współrzędne ekranu. Używaj na iOS, gdy `click_element` jest ignorowane; stuknięcie to natywny gest, na który reaguje iOS. **Tylko mobile.**

| Parametr   | Typ    | Wymagany | Opis                                                   |
| ---------- | ------ | -------- | ------------------------------------------------------ |
| `selector` | string | —        | Selektor elementu                                      |
| `x`        | number | —        | Współrzędna X stuknięcia w ekran (jeśli brak selektora) |
| `y`        | number | —        | Współrzędna Y stuknięcia w ekran (jeśli brak selektora) |

Podaj `selector` albo współrzędne `x`/`y`.

---

### `swipe` {#swipe}

Wykonuje gest przesunięcia na całym ekranie. Kierunek to kierunek ruchu treści (np. `"up"` przewija listę w górę). Używaj do przewijania poza widoczny obszar. Aby przesunąć konkretny element, użyj `drag_and_drop`. **Tylko mobile.** W przeglądarkach użyj `scroll`.

| Parametr    | Typ                                   | Wymagany | Domyślnie      | Opis                                      |
| ----------- | ------------------------------------- | -------- | -------------- | ----------------------------------------- |
| `direction` | `"up" \| "down" \| "left" \| "right"` | ✓        | —              | Kierunek przesunięcia                     |
| `duration`  | number                                | —        | `500`          | Czas trwania przesunięcia (ms, 100–5000)  |
| `percent`   | number                                | —        | `0.5` / `0.95` | Część ekranu do przesunięcia (0–1)        |

---

### `drag_and_drop` {#drag_and_drop}

Przeciąga element na inny element lub we wskazane współrzędne. **Tylko mobile.**

| Parametr         | Typ    | Wymagany | Domyślnie | Opis                                          |
| ---------------- | ------ | -------- | --------- | --------------------------------------------- |
| `sourceSelector` | string | ✓        | —         | Element źródłowy do przeciągnięcia            |
| `targetSelector` | string | —        | —         | Element docelowy, na który upuścić            |
| `x`              | number | —        | —         | Docelowe przesunięcie X (jeśli brak targetSelector) |
| `y`              | number | —        | —         | Docelowe przesunięcie Y (jeśli brak targetSelector) |
| `duration`       | number | —        | —         | Czas trwania przeciągania (ms, 100–5000)      |

## Przełączanie kontekstu (mobile) {#context-switching-mobile}

### `get_contexts` {#get_contexts}

Zwraca dostępne konteksty automatyzacji oraz aktualnie aktywny kontekst. Użyj przed `switch_context`, aby odkryć cele `NATIVE_APP` i `WEBVIEW_*`. **Tylko mobile.**

Brak parametrów.

---

### `switch_context` {#switch_context}

Przełącza między natywnym a webview'owym kontekstem automatyzacji w hybrydowej aplikacji mobilnej. Wymagane przed użyciem selektorów CSS/XPath wewnątrz osadzonego webview. **Tylko mobile.**

| Parametr  | Typ    | Wymagany | Opis                                                             |
| --------- | ------ | -------- | ---------------------------------------------------------------- |
| `context` | string | ✓        | Nazwa kontekstu, np. `"NATIVE_APP"`, `"WEBVIEW_com.example.app"` |

Nazwy dostępnych kontekstów uzyskasz z `get_contexts` lub `wdio://session/current/contexts`.

```js
// 1. Sprawdź, co jest dostępne
get_contexts()
// → { contexts: ["NATIVE_APP", "WEBVIEW_com.example.app"], currentContext: "NATIVE_APP" }

// 2. Przełącz się do webview, aby używać CSS/XPath
switch_context({ context: "WEBVIEW_com.example.app" })

// 3. Wykonuj interakcje z elementami webview za pomocą selektorów CSS
click_element({ selector: "#login-button" })

// 4. Wróć do kontekstu natywnego dla natywnego UI
switch_context({ context: "NATIVE_APP" })
```

## Sterowanie urządzeniem (mobile) {#device-control-mobile}

### `rotate_device` {#rotate_device}

Obraca urządzenie do orientacji pionowej lub poziomej i czeka na zakończenie obrotu przez system. Używaj do testowania układów zależnych od orientacji. **Tylko mobile.**

| Parametr      | Typ                         | Wymagany | Opis                  |
| ------------- | --------------------------- | -------- | --------------------- |
| `orientation` | `"PORTRAIT" \| "LANDSCAPE"` | ✓        | Docelowa orientacja   |

---

### `hide_keyboard` {#hide_keyboard}

Chowa klawiaturę programową. Wywołaj po wpisaniu tekstu, gdy klawiatura zasłania elementy, których potrzebujesz w następnej kolejności. Nic nie robi, jeśli klawiatura jest już schowana. **Tylko mobile.**

Brak parametrów.

---

### `set_geolocation` {#set_geolocation}

Nadpisuje współrzędne GPS urządzenia dla sesji. Wpływa na `navigator.geolocation` w sieci i usługi lokalizacji na urządzeniach mobilnych. Aplikacja musi mieć wcześniej przyznane uprawnienia do lokalizacji. Ukryte do czasu wywołania `enable_tools({ groups: ["device"] })`.

| Parametr    | Typ    | Wymagany | Opis                                |
| ----------- | ------ | -------- | ----------------------------------- |
| `latitude`  | number | ✓        | Szerokość geograficzna (od −90 do 90)   |
| `longitude` | number | ✓        | Długość geograficzna (od −180 do 180)   |
| `altitude`  | number | —        | Wysokość w metrach                  |

## Cykl życia aplikacji (mobile) {#app-lifecycle-mobile}

### `get_app_state` {#get_app_state}

Zwraca bieżący stan cyklu życia aplikacji mobilnej. **Tylko mobile.**

| Parametr   | Typ    | Wymagany | Opis                                                                  |
| ---------- | ------ | -------- | --------------------------------------------------------------------- |
| `bundleId` | string | ✓        | Bundle ID iOS lub nazwa pakietu Androida, np. `"com.example.app"`     |

Zwraca jedną z wartości: `not installed`, `not running`, `background (suspended)`, `background`, `foreground`.

## Narzędzia przeglądarkowe {#browser-utilities}

### `emulate_device` {#emulate_device}

Emuluje urządzenie mobilne lub tablet w bieżącej sesji przeglądarki (ustawia obszar widoku, DPR, user-agent, zdarzenia dotykowe). Wymaga sesji z włączonym BiDi: `start_session({ capabilities: { webSocketUrl: true } })`. **Tylko przeglądarka.** Ukryte do czasu wywołania `enable_tools({ groups: ["device"] })`.

| Parametr  | Typ    | Wymagany | Opis                                                                                                                              |
| --------- | ------ | -------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `device`  | string | —        | Nazwa predefiniowanego urządzenia (np. `"iPhone 15"`, `"Pixel 7"`). Pomiń, aby wyświetlić listę. Przekaż `"reset"`, aby przywrócić ustawienia desktopowe. |

---

### `execute_script` {#execute_script}

Wykonuje JavaScript w przeglądarce lub polecenia mobilne przez Appium.

| Parametr  | Typ    | Wymagany | Opis                                                               |
| --------- | ------ | -------- | ------------------------------------------------------------------ |
| `script`  | string | ✓        | Kod JS (przeglądarka) lub polecenie Appium, np. `"mobile: pressKey"` |
| `args`    | any[]  | —        | Argumenty przekazywane do skryptu lub polecenia                    |

**Przeglądarka:** użyj `return`, aby otrzymać wartości.

```javascript
// Pobierz tytuł strony
execute_script({ script: "return document.title" })

// Przewiń element do widoku
execute_script({ script: "arguments[0].scrollIntoView()", args: ["#my-element"] })
```

**Mobile (Appium):** używa składni `mobile: <command>`.

```javascript
// Naciśnij klawisz Wstecz na Androidzie
execute_script({ script: "mobile: pressKey", args: [{ keycode: 4 }] })

// Aktywuj aplikację (iOS/Android)
execute_script({ script: "mobile: activateApp", args: [{ bundleId: "com.example.app" }] })

// Deep link (iOS)
execute_script({ script: "mobile: deepLink", args: [{ url: "myapp://route", bundleId: "com.example.app" }] })
```

---

### `open_web_extension` {#open_web_extension}

Instaluje rozszerzenie przeglądarki przez WebDriver BiDi i otwiera jedną z jego stron, aby pozostałe narzędzia mogły badać i obsługiwać jego interfejs. **Tylko przeglądarka.** Wymaga sesji z włączonym BiDi: `start_session({ capabilities: { webSocketUrl: true } })`. Ukryte do czasu wywołania `enable_tools({ groups: ["extensions"] })`.

Używaj formy `base64` w sesjach chmurowych lub zdalnych, w których sterownik przeglądarki nie ma dostępu do systemu plików serwera MCP.

| Parametr                | Typ                                                   | Wymagany | Opis                                                                                         |
| ----------------------- | ----------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------- |
| `extensionData`         | object                                                | ✓        | Jedno z: `{ type: "path", path }` (rozpakowany katalog), `{ type: "archivePath", path }` (spakowane archiwum) lub `{ type: "base64", value }` (archiwum zakodowane w base64). Ścieżki dotyczą strony zdalnej |
| `path`                  | string                                                | ✓        | Strona wewnątrz rozszerzenia, np. `options.html` lub `popup.html`. Ukośniki na początku są ignorowane |

```js
// Zainstaluj rozpakowane rozszerzenie i otwórz jego stronę opcji
open_web_extension({ extensionData: { type: "path", path: "/tmp/my-extension" }, path: "options.html" })
```

## Electron {#electron}

Narzędzia Electron działają tylko w sesjach Electron, uruchamianych przez `start_session({ platform: "electron" })`. Są widoczne tylko wtedy, gdy taka sesja jest aktywna.

### `execute_electron_script` {#execute_electron_script}

Wykonuje JavaScript w głównym procesie Electrona, z dostępem do API Electrona. Jest to uprzywilejowane wykonywanie kodu, więc używaj go tylko z zaufanymi skryptami. **Tylko Electron.**

| Parametr  | Typ    | Wymagany | Opis                                                                                                         |
| --------- | ------ | -------- | ------------------------------------------------------------------------------------------------------------ |
| `script`  | string | ✓        | Treść JavaScript. `electron` daje dostęp do API Electrona, `args` do przekazanych wartości, a `return` odsyła wynik |
| `args`    | any[]  | —        | Wartości dostępne w skrypcie jako `args[0]`, `args[1]` itd.                                                  |

```js
execute_electron_script({ script: "return electron.app.getName()" })

execute_electron_script({ script: "return args[0] + 1", args: [41] })
```

---

### `trigger_electron_deeplink` {#trigger_electron_deeplink}

Wywołuje deeplink przez działającą aplikację Electron. Sesja musi zostać uruchomiona z `electronDeeplinkScheme`, a schemat URL-a musi do niego pasować. W systemach Windows i Linux deeplinki wymagają spakowanych plików binarnych. **Tylko Electron.**

| Parametr  | Typ    | Wymagany | Opis                                                                               |
| --------- | ------ | -------- | ---------------------------------------------------------------------------------- |
| `url`     | string | ✓        | URI deeplinku, np. `myapp://route/settings`. Musi być poprawnym URL-em ze schematem sesji |

## Mockowanie {#mocking}

Mocki są powiązane z sesją, która je utworzyła. Trzy narzędzia do mockowania są ukryte do czasu wywołania `enable_tools({ groups: ["mocks"] })`. Mock dotyczy przeglądarki albo API Electrona, co wybiera się za pomocą `mockType`. `mockType` domyślnie przyjmuje wartość `browser` w sesjach WebDriver i jest wymagany w sesjach Electron. Sesje Appium nie obsługują mocków.

| Parametr     | Typ                     | Wymagany                  | Opis                                                                              |
| ------------ | ----------------------- | ------------------------- | --------------------------------------------------------------------------------- |
| `mockType`   | `"browser" \| "electron"` | sesje Electron          | Rodzaj mocka do utworzenia lub odczytu. W sesjach WebDriver domyślnie `browser`   |
| `apiName`    | string                  | mocki `electron`          | Moduł API Electrona, np. `dialog`, `app` lub `clipboard`                          |
| `funcName`   | string                  | mocki `electron`          | Funkcja API, np. `showOpenDialog` lub `getName`                                   |
| `url`        | string                  | mocki `browser`           | Wzorzec glob URL-a do przechwycenia, np. `**/api/todos`                           |
| `method`     | string                  | —                         | Tylko mocki przeglądarkowe: filtr metody żądania, np. `get`                       |

### `mock` {#mock}

Konfiguruje mock powiązany z sesją. Mocki przeglądarkowe przechwytują żądania sieciowe pasujące do `url`. Wymagają sesji z włączonym BiDi, uruchomionej z `capabilities: { webSocketUrl: true }`. Mocki Electron zastępują funkcję API Electrona w procesie głównym i wymagają sesji Electron.

Pomiń `behavior`, aby tylko obserwować. Mock rejestruje wtedy pasujące żądania bez ich modyfikowania, a odczytujesz je za pomocą `get_mock_calls`. Istniejący mock zachowuje skonfigurowane zachowanie, gdy ponownie wywołasz `mock` bez niego, więc aby przywrócić tryb samej obserwacji, użyj `manage_mock` z `action: "reset"`.

| Parametr     | Typ                                                                                                               | Wymagany | Domyślnie                                            | Opis                                                                                                                                                  |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `behavior`   | `"mockReturnValue" \| "mockReturnValueOnce" \| "mockResolvedValue" \| "mockResolvedValueOnce" \| "mockRejectedValue" \| "mockRejectedValueOnce"` (Electron) lub `"respond" \| "respondOnce" \| "abort" \| "abortOnce" \| "redirect" \| "redirectOnce"` (przeglądarka) | — | Electron: `mockReturnValue`. Przeglądarka: brak (obserwacja) | Co robi mock. Zachowania `Once` dotyczą tylko następnego pasującego wywołania          |
| `value`      | dowolny JSON                                                                                                      | —        | —                                                    | Electron: wartość do zwrócenia, rozwiązania lub odrzucenia. Przeglądarka `respond`: treść odpowiedzi, wymagana (`""` dla pustej treści). Przeglądarka `redirect`: docelowy URL, wymagany. Pomiń dla `abort` i obserwacji |
| `statusCode` | number                                                                                                            | —        | —                                                    | Tylko zachowania przeglądarkowe `respond`: kod statusu odpowiedzi                                                                                      |
| `headers`    | obiekt stringów                                                                                                   | —        | —                                                    | Tylko zachowania przeglądarkowe `respond`: nadpisania nagłówków odpowiedzi                                                                             |

Kolejne wywołania zachowują historię wywołań. Zakolejkowane wartości `Once` przetrwają kolejne wywołania `Once`, ale późniejsze trwałe zachowanie (zachowanie inne niż `Once`, takie jak `respond`, `abort`, `redirect` lub `mockResolvedValue`) zastępuje kolejkę.

```js
// Obserwuj każde żądanie do API bez jego zmieniania
mock({ url: "**/api/**" })
get_mock_calls({ url: "**/api/**" })

// Odpowiadaj na żądania GET do API pustą listą
mock({ url: "**/api/todos", method: "get", behavior: "respond", value: "[]", statusCode: 200, headers: { "content-type": "application/json" } })

// Spraw, by następne wywołanie dialog.showOpenDialog zakończyło się anulowaniem, w sesji Electron
mock({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog", behavior: "mockResolvedValueOnce", value: { canceled: true, filePaths: [] } })
```

---

### `get_mock_calls` {#get_mock_calls}

Odczytuje argumenty każdego zarejestrowanego wywołania mocka, z tymi samymi polami docelowymi co `mock`. Zwraca `{ "calls": [...], "callCount": n }` jako JSON. Kończy się błędem, jeśli dla danego celu nie istnieje jeszcze żaden mock. **Tylko do odczytu.**

```js
get_mock_calls({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog" })
```

---

### `manage_mock` {#manage_mock}

Zarządza istniejącym mockiem, z tymi samymi polami docelowymi co `mock`. `action` decyduje o zakresie czyszczenia:

| `action`  | Efekt                                                                                                     |
| --------- | --------------------------------------------------------------------------------------------------------- |
| `clear`   | Usuwa historię wywołań. Skonfigurowane zachowanie pozostaje bez zmian                                     |
| `reset`   | Usuwa historię wywołań, skonfigurowane zachowanie i wszelkie zakolejkowane wartości `Once`. Mock nadal obserwuje |
| `restore` | Przywraca oryginalne zachowanie i zwalnia mock. Późniejsze wywołanie `mock` tworzy go ponownie            |

```js
manage_mock({ url: "**/api/todos", action: "restore" })
```

## Dostawcy chmurowi {#cloud-providers}

### `list_apps` {#list_apps}

Wyświetla aplikacje przesłane do dostawcy chmurowego (BrowserStack App Automate, Sauce Labs App Storage, TestMu, TestingBot Storage lub Digital.ai Applications). Odczytuje dane uwierzytelniające danego dostawcy ze środowiska. Bezsesyjne i ukryte do czasu wywołania `enable_tools({ groups: ["cloud-apps"] })`.

| Parametr           | Typ                                                                                        | Wymagany | Domyślnie        | Opis                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------ | -------- | ---------------- | --------------------------------------------------------------------------- |
| `provider`         | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | Dostawca chmurowy                                                           |
| `sortBy`           | `"app_name" \| "uploaded_at"`                                                               | —        | `"uploaded_at"`  | Kolejność sortowania                                                        |
| `organizationWide` | boolean                                                                                    | —        | `false`          | (Tylko BrowserStack) Wyświetl aplikacje przesłane przez wszystkich użytkowników organizacji |
| `limit`            | number                                                                                     | —        | `20`             | Maksymalna liczba wyników. Dotyczy sytuacji, gdy `organizationWide` ma wartość `true` |
| `region`           | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Region Sauce Labs                                                           |

```js
// Wyświetl aplikacje u każdego dostawcy
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs", region: "us-west-1" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

---

### `upload_app` {#upload_app}

Przesyła lokalny plik `.apk` lub `.ipa` do dostawcy chmurowego (BrowserStack, Sauce Labs, TestMu, TestingBot lub Digital.ai). Zwraca URL aplikacji do użycia w `start_session`. Bezsesyjne i ukryte do czasu wywołania `enable_tools({ groups: ["cloud-apps"] })`.

| Parametr   | Typ                                                                                        | Wymagany | Domyślnie        | Opis                                                        |
| ---------- | ------------------------------------------------------------------------------------------ | -------- | ---------------- | ----------------------------------------------------------- |
| `provider` | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | Dostawca chmurowy                                           |
| `path`     | string                                                                                     | ✓        | —                | Ścieżka bezwzględna do pliku `.apk` lub `.ipa`              |
| `customId` | string                                                                                     | —        | —                | Opcjonalny własny identyfikator do późniejszego odwoływania się do aplikacji |
| `region`   | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Region Sauce Labs                                           |

```js
// Prześlij do każdego dostawcy
upload_app({ provider: "browserstack", path: "/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", region: "us-west-1" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

## Dokumentacja {#documentation}

### `query_docs` {#query_docs}

Przeszukuje oficjalną dokumentację WebdriverIO i zwraca najtrafniejsze fragmenty, każdy z tytułem strony, ścieżką sekcji, `path` i wynikiem. Korpus jest pobierany przy pierwszym użyciu i przechowywany lokalnie w pamięci podręcznej. Bezsesyjne, tylko do odczytu i widoczne na każdej platformie. Wyniki są zwracane w formacie TOON.

Wyszukuj za pomocą 2–3 charakterystycznych słów kluczowych, a nie całego zdania. `appium setup`, `devtools trace.zip` i `allure reporter` zwracają właściwą stronę jako pierwszą, podczas gdy pełne pytanie rozmywa ranking. Słowo może też kolidować z niepowiązaną stroną: `wire` pasuje do Wire Protocol, więc jeśli zapytanie nie trafi, spróbuj ponownie z dokładnym tytułem strony. Aby przeglądać zamiast wyszukiwać, odczytaj zasób `wdio://docs/index` zawierający tytuły i slugi wszystkich stron, a następnie `wdio://docs/page/{slug}`, aby uzyskać pełną treść jednej strony.

Podawaj `path` każdej strony, na której się opierasz.

| Parametr   | Typ     | Wymagany | Domyślnie | Opis                                                                               |
| ---------- | ------- | -------- | --------- | ---------------------------------------------------------------------------------- |
| `query`    | string  | ✓        | —         | 2–3 charakterystyczne słowa kluczowe: nazwa API, klucz konfiguracji, tytuł strony lub funkcja |
| `limit`    | number  | —        | `5`       | Liczba wyników (1–20)                                                              |
| `fullPage` | boolean | —        | `false`   | Zwróć pełne dopasowane strony zamiast fragmentów                                   |

```js
query_docs({ query: "appium setup" })
query_docs({ query: "devtools trace.zip", fullPage: true, limit: 3 })
```