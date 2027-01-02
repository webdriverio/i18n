---
id: mcp
title: MCP (Model Context Protocol)
description: "Pozwól asystentom AI automatyzować przeglądarki i aplikacje mobilne za pomocą serwera WebdriverIO MCP, w tym instalacja, użycie z Claude i dostępne narzędzia."
---

## Co potrafi? {#what-can-it-do}

WebdriverIO MCP to **serwer Model Context Protocol (MCP)**, który umożliwia asystentom AI automatyzację i interakcję z przeglądarkami internetowymi oraz aplikacjami mobilnymi.

### Dlaczego WebdriverIO MCP? {#why-webdriverio-mcp}

-   **Mobile-First**: W przeciwieństwie do serwerów MCP obsługujących wyłącznie przeglądarki, WebdriverIO MCP wspiera automatyzację natywnych aplikacji iOS i Android za pośrednictwem Appium
-   **Selektory wieloplatformowe**: Inteligentne wykrywanie elementów automatycznie generuje wiele strategii lokalizatorów (accessibility ID, XPath, UiAutomator, predykaty iOS)
-   **Ekosystem WebdriverIO**: Zbudowany na sprawdzonym w boju frameworku WebdriverIO z bogatym ekosystemem usług i reporterów

Zapewnia ujednolicony interfejs dla:

-   🖥️ **Przeglądarek desktopowych** (Chrome, Firefox, Edge, Safari, w trybie z interfejsem lub headless)
-   **Aplikacji Electron** (automatyzacja renderera, skrypty procesu głównego i deeplinki)
-   📱 **Natywnych aplikacji mobilnych** (symulatory iOS / emulatory Android / prawdziwe urządzenia za pośrednictwem Appium)
-   📳 **Hybrydowych aplikacji mobilnych** (przełączanie kontekstu Native + WebView za pośrednictwem Appium)
-   ☁️ **Urządzeń w chmurze** (chmury prawdziwych urządzeń i przeglądarek BrowserStack, Sauce Labs, TestMu, TestingBot i Digital.ai)

za pośrednictwem pakietu [`@wdio/mcp`](https://www.npmjs.com/package/@wdio/mcp).

Dzięki temu asystenci AI mogą:

-   **Uruchamiać i kontrolować przeglądarki** z konfigurowalnymi wymiarami, trybem headless i opcjonalną początkową nawigacją
-   **Nawigować po stronach internetowych** i wchodzić w interakcję z elementami (klikanie, wpisywanie, przewijanie)
-   **Analizować zawartość strony** za pomocą drzewa dostępności i wykrywania widocznych elementów z obsługą paginacji
-   **Wykonywać zrzuty ekranu** automatycznie optymalizowane (zmiana rozmiaru, kompresja do maks. 1 MB)
-   **Zarządzać ciasteczkami** w celu obsługi sesji
-   **Kontrolować urządzenia mobilne**, w tym gesty (stuknięcie, przesunięcie, przeciągnij i upuść)
-   **Przełączać konteksty** w aplikacjach hybrydowych między natywnym a webview
-   **Wykonywać skrypty** - JavaScript w przeglądarkach, polecenia mobilne Appium na urządzeniach
-   **Obsługiwać funkcje urządzenia**, takie jak obrót, klawiatura, geolokalizacja
-   i wiele więcej, zobacz opcje [Narzędzia](./mcp/tools) oraz [Konfiguracja](./mcp/configuration)

:::info

UWAGA dotycząca aplikacji mobilnych
Automatyzacja mobilna wymaga uruchomionego serwera Appium z zainstalowanymi odpowiednimi sterownikami. Zobacz [Wymagania wstępne](#prerequisites), aby uzyskać instrukcje konfiguracji.

:::

## Instalacja {#installation}

Najprostszym sposobem użycia `@wdio/mcp` jest npx bez żadnej lokalnej instalacji:

```sh
npx @wdio/mcp
```

Lub zainstaluj go globalnie:

```sh
npm install -g @wdio/mcp
```

## Użycie z Claude {#usage-with-claude}

Aby używać WebdriverIO MCP z Claude, zmodyfikuj plik konfiguracyjny:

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

Po dodaniu konfiguracji uruchom ponownie swoje środowisko. Narzędzia WebdriverIO MCP będą dostępne do zadań automatyzacji przeglądarek i urządzeń mobilnych.

### Użycie z Claude Code {#usage-with-claude-code}

Claude Code automatycznie wykrywa serwery MCP. Możesz go skonfigurować w pliku `.claude/settings.json` lub `.mcp.json` swojego projektu.

Lub dodaj go globalnie do .claude.json, wykonując:
```bash
claude mcp add --transport stdio wdio-mcp -- npx -y @wdio/mcp
```
Zweryfikuj to, uruchamiając polecenie `/mcp` w Claude Code.

## Przykłady szybkiego startu {#quick-start-examples}

### Automatyzacja przeglądarki {#browser-automation}

Poproś Claude o automatyzację zadań w przeglądarce:

```
"Open Chrome and navigate to https://webdriver.io"
"Click the 'Get Started' button"
"Take a screenshot of the page"
"Find all visible links on the page"
```

### Automatyzacja aplikacji mobilnych {#mobile-app-automation}

Poproś Claude o automatyzację aplikacji mobilnych:

```
"Start my iOS app on the iPhone 15 simulator"
"Tap the login button"
"Swipe up to scroll down"
"Take a screenshot of the current screen"
```

## Możliwości {#capabilities}

### Automatyzacja przeglądarki {#browser-automation-1}

| Funkcja | Opis |
|---------|-------------|
| **Zarządzanie sesjami** | Uruchamianie Chrome, Firefox, Edge lub Safari w trybie z interfejsem/headless z niestandardowymi wymiarami; podłączanie do istniejącej instancji Chrome przez CDP |
| **Nawigacja** | Nawigacja do adresów URL; zarządzanie wieloma kartami |
| **Interakcja z elementami** | Klikanie elementów, wpisywanie tekstu, wyszukiwanie elementów za pomocą różnych selektorów |
| **Analiza strony** | Pobieranie elementów interaktywnych (z paginacją), drzewa dostępności (z filtrowaniem ról) |
| **Zrzuty ekranu** | Przechwytywanie zrzutów ekranu (automatycznie optymalizowanych do maks. 1 MB) |
| **Przewijanie** | Przewijanie w górę/w dół o konfigurowalną liczbę pikseli |
| **Zarządzanie ciasteczkami** | Pobieranie, ustawianie i usuwanie ciasteczek |
| **Emulacja urządzeń** | Emulacja widoków mobilnych/tabletowych w przeglądarce (wymagany BiDi) |
| **Wykonywanie skryptów** | Wykonywanie niestandardowego JavaScriptu w kontekście przeglądarki |

### Automatyzacja Electron {#electron-automation}

| Funkcja | Opis |
|---------|-------------|
| **Zarządzanie sesjami** | Uruchamianie aplikacji Electron z `platform: "electron"`; schemat deeplinków i katalog główny projektu są ustawiane przy starcie |
| **Automatyzacja renderera** | Automatyzacja interfejsu renderera aplikacji |
| **Skrypty procesu głównego** | Uruchamianie JavaScriptu z dostępem do API Electron w procesie głównym |
| **Deeplinki** | Wyzwalanie deeplinków przez działającą aplikację |
| **Mockowanie** | Mockowanie funkcji API Electron (wymaga `enable_tools` dla grupy `mocks`) |

### Automatyzacja aplikacji mobilnych (iOS/Android) {#mobile-app-automation-iosandroid}

| Funkcja | Opis |
|---------|-------------|
| **Zarządzanie sesjami** | Uruchamianie aplikacji na symulatorach, emulatorach lub prawdziwych urządzeniach |
| **Gesty dotykowe** | Stuknięcie (element lub współrzędne), przesunięcie, przeciągnij i upuść |
| **Wykrywanie elementów** | Inteligentne wykrywanie elementów z wieloma strategiami lokalizatorów i paginacją |
| **Cykl życia aplikacji** | Pobieranie stanu aplikacji (na pierwszym planie, w tle, nieuruchomiona, niezainstalowana) |
| **Przełączanie kontekstu** | Przełączanie między kontekstem natywnym a webview w aplikacjach hybrydowych |
| **Kontrola urządzenia** | Obracanie urządzenia, kontrola klawiatury, nadpisywanie GPS |
| **Uprawnienia** | Automatyczna obsługa uprawnień i alertów |
| **Wykonywanie skryptów** | Wykonywanie poleceń mobilnych Appium (pressKey, deepLink, shell itp.) |

### Dostawcy chmurowi {#cloud-providers}

| Funkcja | Opis |
|---------|-------------|
| **Sesje przeglądarki** | Uruchamianie sesji przeglądarki w BrowserStack, Sauce Labs, TestMu, TestingBot lub Digital.ai (Windows, macOS, Linux) |
| **Sesje mobilne** | Uruchamianie sesji aplikacji na prawdziwych urządzeniach przez BrowserStack, Sauce Labs, TestMu, TestingBot lub Digital.ai |
| **Zarządzanie aplikacjami** | Przesyłanie plików `.apk`/`.ipa`; wyświetlanie listy wcześniej przesłanych aplikacji u wszystkich pięciu dostawców |
| **Lokalny tunel** | Automatyczne zarządzanie plikami binarnymi tuneli specyficznymi dla dostawcy w celu dostępu do localhost |
| **Raportowanie** | Oznaczanie sesji etykietami projektu/buildu/sesji (działa identycznie u wszystkich dostawców) |

## Wymagania wstępne {#prerequisites}

### Automatyzacja przeglądarki {#browser-automation-2}

-   **Chrome, Firefox, Edge lub Safari** muszą być zainstalowane
-   WebdriverIO zajmuje się automatycznym zarządzaniem sterownikami

### Automatyzacja mobilna {#mobile-automation}

#### iOS {#ios}

1. **Zainstaluj Xcode** z Mac App Store
2. **Zainstaluj Xcode Command Line Tools**:
   ```sh
   xcode-select --install
   ```
3. **Zainstaluj Appium**:
   ```sh
   npm install -g appium
   ```
4. **Zainstaluj sterownik XCUITest**:
   ```sh
   appium driver install xcuitest
   ```
5. **Uruchom serwer Appium**:
   ```sh
   appium
   ```
6. **Dla symulatorów**: Otwórz Xcode → Window → Devices and Simulators, aby tworzyć symulatory i nimi zarządzać
7. **Dla prawdziwych urządzeń**: Będziesz potrzebować UDID urządzenia (40-znakowy unikalny identyfikator)

#### Android {#android}

1. **Zainstaluj Android Studio** i skonfiguruj Android SDK
2. **Ustaw zmienne środowiskowe**:
   ```sh
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```
3. **Zainstaluj Appium**:
   ```sh
   npm install -g appium
   ```
4. **Zainstaluj sterownik UiAutomator2**:
   ```sh
   appium driver install uiautomator2
   ```
5. **Uruchom serwer Appium**:
   ```sh
   appium
   ```
6. **Utwórz emulator** przez Android Studio → Virtual Device Manager
7. **Uruchom emulator** przed uruchomieniem testów

## Architektura {#architecture}

### Jak to działa {#how-it-works}

WebdriverIO MCP działa jako pomost między asystentami AI a automatyzacją przeglądarek/urządzeń mobilnych:

```
┌─────────────────┐     MCP Protocol      ┌─────────────────┐
│  Claude Desktop │ ◄──────────────────►  │    @wdio/mcp    │
│  or Claude Code │   (stdio or HTTP)     │     Server      │
└─────────────────┘                       └────────┬────────┘
                                                   │
                                             WebDriverIO API
                                                   │
                    ┌──────────────────────────────┼──────────────────────────────┐
                    │                              │                              │
            ┌───────▼───────┐             ┌───────▼───────┐             ┌───────▼───────┐
            │    Browser    │             │    Appium     │             │   Cloud        │
            │ (local/CDP)   │             │  (iOS/Android)│             │   Providers    │
            └───────────────┘             └───────────────┘             └───────────────┘
```

### Zarządzanie sesjami {#session-management}

-   **Wiele nazwanych sesji**: nadaj sesji `name` w `start_session` lub `attach_session`, a będzie działać równolegle z pozostałymi, jeśli zostanie uruchomiona z `onExisting: "keep"`. Bez `keep` nowa sesja zastępuje aktywną
-   **Wskazywanie sesji**: każde narzędzie z wyjątkiem bezsesyjnych (`start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs`, `enable_tools`) przyjmuje argument `session` z nazwą lub ID sesji. Bez niego narzędzie używa sesji domyślnej. Wyniki są poprzedzone prefiksem `[session: name (id8)]`, gdy przekazano cel lub gdy aktywna jest więcej niż jedna sesja
-   **Stan sesji** jest utrzymywany globalnie między wywołaniami narzędzi
-   **Automatyczne odłączanie**: Sesje z zachowanym stanem (`noReset: true`) są automatycznie odłączane przy zamknięciu

### Wykrywanie elementów {#element-detection}

#### Przeglądarka (Web) {#browser-web}

-   Używa zoptymalizowanego skryptu przeglądarki do znajdowania wszystkich widocznych, interaktywnych elementów
-   Zwraca elementy z selektorami CSS, identyfikatorami, klasami i informacjami ARIA
-   Obsługuje filtrowanie według widoku (viewport) i paginację

#### Urządzenia mobilne (aplikacje natywne) {#mobile-native-apps}

-   Używa wydajnego parsowania źródła strony XML (2 wywołania HTTP zamiast ponad 600 przy tradycyjnych zapytaniach)
-   Klasyfikacja elementów specyficzna dla platformy Android i iOS
-   Generuje wiele strategii lokalizatorów dla każdego elementu:
    -   Accessibility ID (wieloplatformowy, najbardziej stabilny)
    -   Resource ID / atrybut Name
    -   Dopasowanie Text / Label
    -   XPath (pełny i uproszczony)
    -   UiAutomator (Android) / Predicates (iOS)

## Składnia selektorów {#selector-syntax}

Serwer MCP obsługuje wiele strategii selektorów. Zobacz [Selektory](./mcp/selectors), aby uzyskać szczegółową dokumentację.

### Web (CSS/XPath) {#web-cssxpath}

```
# Selektory CSS
button.my-class
#element-id
[data-testid="login"]

# XPath
//button[@class='submit']
//a[contains(text(), 'Click')]

# Selektory tekstowe (specyficzne dla WebdriverIO)
button=Exact Button Text
a*=Partial Link Text
```

### Mobile (wieloplatformowe) {#mobile-cross-platform}

```
# Accessibility ID (zalecane - działa na iOS i Android)
~loginButton

# Android UiAutomator
android=new UiSelector().text("Login")

# iOS Predicate String
-ios predicate string:label == "Login"

# iOS Class Chain
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# XPath (działa na obu platformach)
//android.widget.Button[@text="Login"]
//XCUIElementTypeButton[@label="Login"]
```

## Dostępne narzędzia {#available-tools}

Serwer MCP udostępnia 42 narzędzia do automatyzacji przeglądarek, Electron i urządzeń mobilnych. Zobacz [Narzędzia](./mcp/tools), aby uzyskać pełne odniesienie, w tym informację, które narzędzia są ukryte, dopóki grupa nie zostanie włączona za pomocą `enable_tools` (zobacz [Widoczność narzędzi](./mcp/tools#tool-visibility)).

### Zalecany przepływ pracy {#recommended-workflow}

1. Wykonaj `snapshot`, aby odczytać stronę. Jego referencje, takie jak `e12`, są tym, co pozostałe narzędzia akceptują jako selektory.
2. Działaj na tych referencjach za pomocą `click_element`, `set_value` lub `select_option`.
3. W przypadku kilku kroków z rzędu, takich jak wypełnienie formularza, a następnie jego wysłanie, wyślij jedno wywołanie `perform_actions` zamiast jednego wywołania na krok.

Referencje z najnowszego wyniku pozostają ważne do momentu zmiany strony. Potem wykonaj nowy snapshot.

| Narzędzie | Platforma | Opis |
|------|----------|-------------|
| `start_session` | all | Uruchamia sesję przeglądarki, Electron lub mobilną (lokalnie lub u dostawcy chmurowego) |
| `attach_session` | all | Podłącza się do istniejącej sesji WebDriver lub Appium według ID lub nazwy (grupa `attach`) |
| `close_session` | all | Zamyka sesję lub odłącza się od niej |
| `launch_chrome` | browser | Otwiera Chrome ze zdalnym debugowaniem do podłączenia przez CDP (grupa `attach`) |
| `navigate` | browser | Ładuje adres URL w bieżącej karcie |
| `get_tabs` | browser | Wyświetla listę wszystkich otwartych kart |
| `switch_tab` | browser | Przełącza fokus na kartę według uchwytu lub indeksu |
| `switch_frame` | browser | Przełącza się do iframe według selektora lub z powrotem na najwyższy poziom |
| `scroll` | browser | Przewija stronę w górę lub w dół |
| `click_element` | all | Klika element (referencja lub selektor) |
| `set_value` | all | Zastępuje tekst pola wejściowego (referencja lub selektor) |
| `select_option` | browser | Wybiera opcję `<select>` według jej tekstu |
| `press_key` | browser | Naciska klawisz lub kombinację w elemencie z fokusem |
| `perform_actions` | all | Wykonuje kilka kroków click, fill, select, check, uncheck lub press w jednym wywołaniu |
| `snapshot` | all | Drzewo dostępności z referencjami dla strony lub ekranu aplikacji |
| `get_elements` | ios, android, electron | Pobiera elementy interaktywne (z filtrowaniem i paginacją) (grupa `elements`) |
| `get_accessibility_tree` | electron | Pobiera drzewo dostępności (z filtrowaniem ról) |
| `get_screenshot` | all | Przechwytuje zrzut ekranu (automatycznie optymalizowany) |
| `get_cookies` | browser | Pobiera wszystkie ciasteczka lub konkretne ciasteczko (grupa `cookies`) |
| `set_cookie` | browser | Ustawia ciasteczko przeglądarki (grupa `cookies`) |
| `delete_cookies` | browser | Usuwa wszystkie ciasteczka lub jedno (grupa `cookies`) |
| `emulate_device` | browser | Emuluje widok urządzenia mobilnego/tabletu (grupa `device`) |
| `set_geolocation` | all | Nadpisuje współrzędne GPS urządzenia (grupa `device`) |
| `execute_script` | all | Uruchamia JavaScript (przeglądarka) lub polecenia Appium (mobile) |
| `execute_electron_script` | electron | Uruchamia JavaScript w procesie głównym Electron |
| `trigger_electron_deeplink` | electron | Wyzwala deeplink przez działającą aplikację Electron |
| `mock` | all | Mockuje żądania przeglądarki lub API Electron (grupa `mocks`) |
| `get_mock_calls` | all | Odczytuje zarejestrowane wywołania mocka (grupa `mocks`) |
| `manage_mock` | all | Czyści, resetuje lub przywraca mock (grupa `mocks`) |
| `open_web_extension` | browser | Instaluje rozszerzenie przeglądarki i otwiera jedną z jego stron (grupa `extensions`) |
| `query_docs` | all | Przeszukuje dokumentację WebdriverIO według słowa kluczowego |
| `tap_element` | mobile | Stuka w element lub współrzędne ekranu |
| `swipe` | mobile | Gest przesunięcia w danym kierunku |
| `drag_and_drop` | mobile | Przeciąganie między elementami lub współrzędnymi |
| `get_contexts` | mobile | Wyświetla listę dostępnych kontekstów natywnych/webview |
| `switch_context` | mobile | Przełącza między kontekstem natywnym a webview |
| `rotate_device` | mobile | Obraca do orientacji pionowej lub poziomej |
| `hide_keyboard` | mobile | Ukrywa klawiaturę programową |
| `get_app_state` | mobile | Pobiera stan cyklu życia aplikacji |
| `list_apps` | cloud | Wyświetla listę przesłanych aplikacji (BrowserStack, Sauce Labs, TestMu, TestingBot, Digital.ai) (grupa `cloud-apps`) |
| `upload_app` | cloud | Przesyła plik `.apk`/`.ipa` do dostawcy chmurowego (grupa `cloud-apps`) |
| `enable_tools` | all | Pokazuje ukryte narzędzia jednej lub więcej grup |

## Zasoby MCP {#mcp-resources}

Oprócz narzędzi serwer udostępnia bieżący stan sesji jako zasoby MCP. Zobacz [Zasoby](./mcp/resources), aby uzyskać pełne odniesienie.

| URI zasobu | Opis |
|-------------|-------------|
| `wdio://sessions` | Indeks wszystkich sesji |
| `wdio://session/current/elements` | Elementy interaktywne (preferowane zamiast zrzutu ekranu) |
| `wdio://session/current/screenshot` | Zrzut ekranu w base64 |
| `wdio://session/current/accessibility` | Drzewo dostępności |
| `wdio://session/current/cookies` | Ciasteczka przeglądarki |
| `wdio://session/current/tabs` | Otwarte karty przeglądarki |
| `wdio://session/current/contexts` | Dostępne konteksty mobilne |
| `wdio://session/current/context` | Aktywny kontekst mobilny |
| `wdio://session/current/app-state/{bundleId}` | Stan cyklu życia aplikacji mobilnej |
| `wdio://session/current/geolocation` | Bieżące nadpisanie GPS |
| `wdio://session/current/logs` | Logi sesji (konsola przeglądarki, logcat, crashlog) |
| `wdio://session/current/capabilities` | Surowe capabilities WebDriver |
| `wdio://session/current/code` | Wygenerowany kod WebdriverIO JS |
| `wdio://session/current/steps` | Log kroków sesji |
| `wdio://session/{sessionId}/code` | Wygenerowany JS dla poprzedniej sesji |
| `wdio://session/{sessionId}/steps` | Kroki poprzedniej sesji |
| `wdio://browserstack/local-binary` | Instrukcje konfiguracji BrowserStack Local |
| `wdio://saucelabs/local-binary` | Instrukcje konfiguracji Sauce Connect Proxy |
| `wdio://testmu/local-binary` | Instrukcje konfiguracji TestMu Tunnel |
| `wdio://testingbot/local-binary` | Instrukcje konfiguracji TestingBot Tunnel |

## Automatyczna obsługa {#automatic-handling}

### Uprawnienia {#permissions}

Domyślnie serwer MCP automatycznie przyznaje uprawnienia aplikacji (`autoGrantPermissions: true`), eliminując potrzebę ręcznej obsługi okien dialogowych uprawnień podczas automatyzacji.

### Alerty systemowe {#system-alerts}

Alerty systemowe (takie jak „Zezwolić na powiadomienia?”) są domyślnie automatycznie akceptowane (`autoAcceptAlerts: true`). Można to skonfigurować tak, aby były zamiast tego odrzucane, za pomocą `autoDismissAlerts: true`.

## Transport {#transport}

Domyślnie serwer działa przez **stdio** (uruchamiany jako podproces przez klienta AI). W przypadku klientów, które nie obsługują MCP opartego na podprocesach (llama.cpp, tryb bezpieczny Codex), użyj **transportu HTTP**:

```bash
npx @wdio/mcp --http --port 3000
```

Zobacz [Transport](./mcp/transport), aby poznać pełne opcje, w tym `--allowedHosts` i `--allowedOrigins`.

## Optymalizacja wydajności {#performance-optimization}

Serwer MCP jest zoptymalizowany pod kątem wydajnej komunikacji z asystentem AI:

-   **Format TOON**: Używa Token-Oriented Object Notation w celu minimalnego zużycia tokenów
-   **Parsowanie XML**: Wykrywanie elementów mobilnych wykorzystuje 2 wywołania HTTP (zamiast tradycyjnie ponad 600)
-   **Kompresja zrzutów ekranu**: Obrazy są automatycznie kompresowane do maks. 1 MB
-   **Filtrowanie według widoku**: Domyślnie zwracane są tylko widoczne elementy
-   **Paginacja**: Duże listy elementów mogą być paginowane w celu zmniejszenia rozmiaru odpowiedzi

## Obsługa błędów {#error-handling}

Wszystkie narzędzia zostały zaprojektowane z solidną obsługą błędów:

-   Błędy są zwracane jako treść tekstowa (nigdy nie są rzucane), co zapewnia stabilność protokołu MCP
-   Opisowe komunikaty o błędach pomagają diagnozować problemy
-   Stan sesji jest zachowywany nawet wtedy, gdy poszczególne operacje się nie powiodą

## Przypadki użycia {#use-cases}

### Zapewnianie jakości {#quality-assurance}

-   Wykonywanie przypadków testowych wspierane przez AI
-   Wizualne testy regresji ze zrzutami ekranu
-   Audyt dostępności poprzez analizę drzewa dostępności

### Web scraping i ekstrakcja danych {#web-scraping--data-extraction}

-   Nawigacja po złożonych, wielostronicowych przepływach
-   Ekstrakcja ustrukturyzowanych danych z dynamicznej zawartości
-   Obsługa uwierzytelniania i zarządzania sesjami

### Testowanie aplikacji mobilnych {#mobile-app-testing}

-   Wieloplatformowa automatyzacja testów (iOS + Android)
-   Walidacja przepływu onboardingu
-   Testowanie deep linków i nawigacji

### Testy integracyjne {#integration-testing}

-   Testowanie przepływów pracy end-to-end
-   Weryfikacja integracji API + UI
-   Sprawdzanie spójności między platformami

## Rozwiązywanie problemów {#troubleshooting}

### Przeglądarka nie uruchamia się {#browser-wont-start}

-   Upewnij się, że docelowa przeglądarka jest zainstalowana
-   Sprawdź, czy żaden inny proces nie używa domyślnego portu debugowania (9222)
-   Spróbuj trybu headless, jeśli wystąpią problemy z wyświetlaniem

### Połączenie z Appium nie powiodło się {#appium-connection-failed}

-   Sprawdź, czy serwer Appium jest uruchomiony (`appium`)
-   Sprawdź host i port Appium w `appiumConfig`
-   Upewnij się, że zainstalowany jest odpowiedni sterownik (`appium driver list`)

### Problemy z symulatorem iOS {#ios-simulator-issues}

-   Upewnij się, że Xcode jest zainstalowany i aktualny
-   Sprawdź, czy symulatory są dostępne (`xcrun simctl list devices`)
-   W przypadku prawdziwych urządzeń sprawdź, czy UDID jest poprawny

### Problemy z emulatorem Android {#android-emulator-issues}

-   Upewnij się, że Android SDK jest poprawnie skonfigurowany
-   Sprawdź, czy emulator jest uruchomiony (`adb devices`)
-   Sprawdź, czy ustawiona jest zmienna środowiskowa `ANDROID_HOME`

## Zasoby {#resources}

-   [Dokumentacja narzędzi](./mcp/tools) - Pełna lista dostępnych narzędzi
-   [Dokumentacja zasobów](./mcp/resources) - Zasoby MCP dla bieżącego stanu sesji
-   [Przewodnik po selektorach](./mcp/selectors) - Dokumentacja składni selektorów
-   [Konfiguracja](./mcp/configuration) - Opcje konfiguracji
-   [Transport](./mcp/transport) - Konfiguracja transportu HTTP
-   [Dostawcy chmurowi](./mcp/cloud-providers) - Integracja z chmurami BrowserStack, Sauce Labs, TestMu i TestingBot
-   [FAQ](./mcp/faq) - Często zadawane pytania
-   [Repozytorium GitHub](https://github.com/webdriverio/mcp) - Kod źródłowy i zgłoszenia
-   [Pakiet NPM](https://www.npmjs.com/package/@wdio/mcp) - Pakiet w npm
-   [Model Context Protocol](https://modelcontextprotocol.io/) - Specyfikacja MCP