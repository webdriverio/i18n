---
id: faq
title: FAQ
description: "Znajdź odpowiedzi na często zadawane pytania dotyczące instalacji, używania i rozwiązywania problemów z serwerem WebdriverIO MCP do automatyzacji przeglądarek i aplikacji mobilnych."
---

Często zadawane pytania dotyczące WebdriverIO MCP.

## Ogólne {#general}

### Czym jest MCP? {#what-is-mcp}

MCP (Model Context Protocol) to otwarty protokół, który umożliwia asystentom AI, takim jak Claude, interakcję z zewnętrznymi narzędziami i usługami. WebdriverIO MCP implementuje ten protokół, aby zapewnić możliwości automatyzacji przeglądarek i urządzeń mobilnych w Claude Desktop i Claude Code.

### Co mogę automatyzować za pomocą WebdriverIO MCP? {#what-can-i-automate-with-webdriverio-mcp}

Możesz automatyzować:
-   **Przeglądarki desktopowe** (Chrome, Firefox, Edge, Safari) - nawigacja, klikanie, wpisywanie tekstu, zrzuty ekranu
-   **Aplikacje iOS** - na symulatorach lub prawdziwych urządzeniach
-   **Aplikacje Android** - na emulatorach lub prawdziwych urządzeniach
-   **Aplikacje hybrydowe** - przełączanie między kontekstem natywnym a webowym
-   **Urządzenia w chmurze** - za pośrednictwem chmur urządzeń BrowserStack, Sauce Labs, TestMu, TestingBot i Digital.ai

### Czy muszę pisać kod? {#do-i-need-to-write-code}

Nie! To główna zaleta MCP. Możesz opisać, co chcesz zrobić, w języku naturalnym, a Claude użyje odpowiednich narzędzi, aby wykonać zadanie.

**Przykładowe polecenia:**
-   "Open Chrome and navigate to webdriver.io"
-   "Click the Get Started button"
-   "Take a screenshot of the current page"
-   "Start my iOS app and log in as test user"

## Instalacja i konfiguracja {#installation--setup}

### Jak zainstalować WebdriverIO MCP? {#how-do-i-install-webdriverio-mcp}

Nie musisz instalować go osobno. Serwer MCP uruchamia się automatycznie przez npx, gdy skonfigurujesz go w swoim środowisku (harness). Dodaj to do swojej konfiguracji:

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

### Gdzie znajduje się plik konfiguracyjny Claude Desktop? {#where-is-the-claude-desktop-config-file}

-   **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
-   **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

### Czy potrzebuję Appium do automatyzacji przeglądarek? {#do-i-need-appium-for-browser-automation}

Nie. Automatyzacja przeglądarek wymaga jedynie zainstalowania docelowej przeglądarki. WebdriverIO automatycznie zarządza sterownikami.

### Czy potrzebuję Appium do automatyzacji mobilnej? {#do-i-need-appium-for-mobile-automation}

Tak. Automatyzacja mobilna wymaga:
1. Uruchomionego serwera Appium (`npm install -g appium && appium`)
2. Zainstalowanych sterowników platformy (`appium driver install xcuitest` dla iOS, `appium driver install uiautomator2` dla Androida)
3. Odpowiednich narzędzi programistycznych (Xcode dla iOS, Android SDK dla Androida)

## Automatyzacja przeglądarek {#browser-automation}

### Które przeglądarki są obsługiwane? {#which-browsers-are-supported}

Obsługiwane są Chrome, Firefox, Edge i Safari. Użyj parametru `browser` w `start_session`:

```text
"Start a Firefox session"
"Start Chrome in headless mode"
```

### Czy mogę uruchomić przeglądarkę w trybie headless? {#can-i-run-the-browser-in-headless-mode}

Tak. Tryb headless jest domyślny (`headless: true`). Poproś Claude o uruchomienie w trybie z interfejsem (headed), jeśli chcesz widzieć przeglądarkę:

"Start Chrome in headed mode (not headless)"

### Czy mogę ustawić rozmiar okna przeglądarki? {#can-i-set-the-browser-window-size}

Tak. Możesz określić wymiary podczas uruchamiania przeglądarki:

"Start Chrome with a window size of 1920x1080"

Obsługiwane wymiary: szerokość 400–3840 pikseli, wysokość 400–2160 pikseli. Domyślnie 1280×800.

### Czy mogę uruchomić przeglądarkę i przejść do strony w jednym kroku? {#can-i-start-the-browser-and-navigate-in-one-step}

Tak! Użyj parametru `navigationUrl`:

"Start Chrome and navigate to https://webdriver.io"

Jest to bardziej wydajne niż uruchamianie przeglądarki i osobna nawigacja.

### Jak robić zrzuty ekranu? {#how-do-i-take-screenshots}

Po prostu poproś:

"Take a screenshot of the current page"

Zrzuty ekranu są automatycznie optymalizowane:
- Skalowane do maksymalnego wymiaru 2000px
- Kompresowane do maksymalnego rozmiaru pliku 1MB
- Format: PNG lub JPEG (wybierany automatycznie dla optymalnej jakości)

### Czy mogę wchodzić w interakcję z ramkami iframe? {#can-i-interact-with-iframes}

Tak. Użyj narzędzia `switch_frame`, aby przełączyć się do ramki iframe za pomocą selektora CSS lub XPath. Kolejne narzędzia działają wewnątrz przełączonej ramki, dopóki nie przełączysz się z powrotem. Pomiń selektor, aby wrócić do ramki najwyższego poziomu. Ramki iframe muszą pochodzić z tego samego źródła (origin) co strona główna.

### Czy mogę wykonywać własny kod JavaScript? {#can-i-execute-custom-javascript}

Tak! Użyj narzędzia `execute_script`:

"Execute script to get the page title"
"Execute script: return document.querySelectorAll('button').length"

### Czy mogę podłączyć się do istniejącej sesji Chrome? {#can-i-attach-to-an-existing-chrome-session}

Tak. Najpierw użyj `launch_chrome` (otwiera Chrome ze zdalnym debugowaniem), a następnie `start_session` z `attach: true`.

"Launch Chrome with remote debugging, then attach to it"

### Czy mogę pracować z wieloma kartami? {#can-i-work-with-multiple-tabs}

Tak. Użyj `get_tabs`, aby wyświetlić listę otwartych kart, oraz `switch_tab`, aby przełączyć się na konkretną kartę:

"Get all open tabs"
"Switch to the tab at index 1"

## Automatyzacja mobilna {#mobile-automation}

### Jak rozpocząć sesję iOS lub Android? {#how-do-i-start-an-ios-or-android-session}

Użyj `start_session` z odpowiednią platformą:

"Start my iOS app located at /path/to/MyApp.app on the iPhone 15 simulator"

"Start my Android app at /path/to/app.apk on the Pixel 7 emulator"

Lub dla już zainstalowanej aplikacji:

"Start the app with noReset enabled on the iPhone 15 simulator"

### Czy mogę testować na prawdziwych urządzeniach? {#can-i-test-on-real-devices}

Tak! W przypadku prawdziwych urządzeń potrzebujesz UDID urządzenia:

-   **iOS:** Podłącz urządzenie, otwórz Finder, kliknij urządzenie, kliknij numer seryjny, aby wyświetlić UDID
-   **Android:** Uruchom `adb devices` w terminalu

Następnie poproś:

"Start my iOS app on the real device with UDID abc123..."

### Jak obsługiwać okna dialogowe uprawnień? {#how-do-i-handle-permission-dialogs}

Domyślnie uprawnienia są przyznawane automatycznie (`autoGrantPermissions: true`). Jeśli chcesz testować przepływy uprawnień, możesz to wyłączyć:

"Start my app without automatically granting permissions"

### Jakie gesty są obsługiwane? {#what-gestures-are-supported}

-   **Tap:** Stuknięcie w elementy lub współrzędne (`tap_element`)
-   **Swipe:** Przesunięcie w górę, w dół, w lewo lub w prawo (`swipe`)
-   **Drag and Drop:** Przeciągnięcie z jednego elementu do innego lub do współrzędnych (`drag_and_drop`)

`long_press` nie jest narzędziem. Uruchom polecenie Appium `mobile:` dla długiego naciśnięcia przez `execute_script`.

### Jak przewijać w aplikacjach mobilnych? {#how-do-i-scroll-in-mobile-apps}

Użyj gestów przesunięcia:

"Swipe up to scroll down"
"Swipe down to scroll up"

### Czy mogę obracać urządzenie? {#can-i-rotate-the-device}

Tak:

"Rotate the device to landscape"
"Rotate the device to portrait"

### Jak obsługiwać aplikacje hybrydowe? {#how-do-i-handle-hybrid-apps}

W przypadku aplikacji z widokami webview możesz przełączać konteksty:

"Get available contexts"
"Switch to the webview context"
"Switch back to native context"

### Czy mogę wykonywać polecenia mobilne Appium? {#can-i-execute-appium-mobile-commands}

Tak! Użyj narzędzia `execute_script`:

```text
Execute script "mobile: pressKey" with args [{ keycode: 4 }]  // Naciśnij BACK na Androidzie
Execute script "mobile: activateApp" with args [{ bundleId: "com.example.app" }]
Execute script "mobile: terminateApp" with args [{ bundleId: "com.example.app" }]
```

## Wybór elementów {#element-selection}

### Skąd asystent AI wie, z którym elementem wejść w interakcję? {#how-does-the-ai-assistant-know-which-element-to-interact-with}

Korzysta z zasobu `wdio://session/current/elements` lub, na urządzeniach mobilnych i w Electron, z narzędzia `get_elements`, aby zidentyfikować interaktywne elementy na stronie/ekranie. Każdy element zawiera gotowe do użycia selektory. W przeglądarkach `snapshot` daje ten sam widok w postaci drzewa dostępności z referencjami (refs).

### Co jeśli na stronie jest zbyt wiele elementów? {#what-if-there-are-too-many-elements-on-the-page}

Użyj paginacji, aby zarządzać dużymi listami elementów:

"Get the first 20 elements"
"Get elements with offset 20 and limit 20"

Odpowiedź zawiera `total`, `showing` i `hasMore`, aby ułatwić nawigację po elementach.

### Co jeśli Claude kliknie niewłaściwy element? {#what-if-claude-clicks-the-wrong-element}

Możesz być bardziej precyzyjny:

-   Podaj dokładny tekst: "Click the button that says 'Submit Order'"
-   Podaj selektor: "Click the element with selector #submit-btn"
-   Podaj identyfikator dostępności: "Click the element with accessibility ID loginButton"

### Jaka jest najlepsza strategia selektorów na urządzeniach mobilnych? {#whats-the-best-selector-strategy-for-mobile}

1. **Accessibility ID** (najlepsza) - `~loginButton`
2. **Resource ID** (Android) - `id=login_button`
3. **Predicate String** (iOS) - `-ios predicate string:label == "Login"`
4. **XPath** (ostateczność) - wolniejszy, ale działa wszędzie

### Czym jest drzewo dostępności i kiedy powinienem go używać? {#what-is-the-accessibility-tree-and-when-should-i-use-it}

Drzewo dostępności dostarcza informacji semantycznych o elementach strony (role, nazwy, stany). W przeglądarkach `snapshot` zwraca je wraz z referencjami (refs). Używaj go, gdy:
- Musisz znaleźć elementy po tekście lub po roli dostępności (button, link, textbox itp.)
- Potrzebujesz szczegółowych informacji semantycznych o elementach

`get_accessibility_tree` jest dostępne tylko dla sesji Electron. Użyj go tam, aby filtrować według roli:

"Get accessibility tree filtered to button and link roles"

## Zarządzanie sesjami {#session-management}

### Czy mogę mieć wiele sesji jednocześnie? {#can-i-have-multiple-sessions-at-once}

Tak. Nadaj każdej sesji nazwę (`name`) i uruchamiaj dodatkowe sesje z `onExisting: "keep"`, aby sesja domyślna nadal działała. Wskaż sesję za pomocą `session: "<name>"` w dowolnym narzędziu. Wyniki z nazwanej sesji zaczynają się od `[session: <name> (<id8>)]`, gdy ją wskazujesz lub gdy aktywna jest więcej niż jedna sesja.

"Start a Firefox session named admin and keep the Chrome session running"

### Co się dzieje, gdy zamykam sesję? {#what-happens-when-i-close-a-session}

Zależy to od typu sesji i ustawień:

-   **Przeglądarka:** Przeglądarka zostaje całkowicie zamknięta
-   **Mobilna z `noReset: false`:** Aplikacja zostaje zakończona
-   **Mobilna z `noReset: true` lub bez `appPath`:** Aplikacja pozostaje otwarta (sesja zostaje automatycznie odłączona)

### Czy mogę zachować stan aplikacji między sesjami? {#can-i-preserve-app-state-between-sessions}

Tak! Użyj opcji `noReset`:

"Start my app with noReset enabled"

Zachowuje to stan zalogowania, preferencje i inne dane aplikacji.

### Jaka jest różnica między zamknięciem a odłączeniem? {#whats-the-difference-between-close-and-detach}

-   **Zamknięcie (close):** Całkowicie kończy działanie przeglądarki/aplikacji
-   **Odłączenie (detach):** Rozłącza automatyzację, ale pozostawia przeglądarkę/aplikację uruchomioną

Odłączenie jest przydatne, gdy chcesz ręcznie sprawdzić stan po zakończeniu automatyzacji.

### Moja sesja wygasa podczas debugowania {#my-session-keeps-timing-out-during-debugging}

Zwiększ limit czasu poleceń:

"Start my app with newCommandTimeout of 300 seconds"

Domyślnie wynosi on 300 sekund. W przypadku bardzo długich sesji debugowania spróbuj 600 sekund.

## Rozwiązywanie problemów {#troubleshooting}

### Błąd "Session not found" {#session-not-found-error}

Oznacza to, że nie istnieje żadna aktywna sesja. Najpierw uruchom sesję przeglądarki lub aplikacji:

"Start Chrome and navigate to google.com"

### Błąd "Element not found" {#element-not-found-error}

Element może nie być widoczny lub może mieć inny selektor. Spróbuj:

1. Poprosić Claude o pobranie najpierw wszystkich widocznych elementów
2. Podać bardziej precyzyjny selektor
3. Poczekać na pełne załadowanie strony/aplikacji
4. Poszukać elementów poza ekranem: na urządzeniach mobilnych lub w Electron użyj `get_elements` z `inViewportOnly: false`. W przeglądarkach `snapshot` nie jest ograniczony do obszaru widoku, chyba że przekażesz `viewport: true`.

### Przeglądarka nie uruchamia się {#browser-wont-start}

1. Upewnij się, że docelowa przeglądarka jest zainstalowana
2. Sprawdź, czy inny proces nie używa portu debugowania (9222)
3. Spróbuj trybu headless

### Nie udało się połączyć z Appium {#appium-connection-failed}

To najczęstszy problem podczas uruchamiania automatyzacji mobilnej.

1. **Sprawdź, czy Appium działa**: `curl http://localhost:4723/status`
2. W razie potrzeby uruchom Appium: `appium`
3. Sprawdź, czy połączenie z Appium odpowiada serwerowi (użyj `appiumConfig` w `start_session`)
4. Upewnij się, że sterowniki są zainstalowane: `appium driver list --installed`

:::tip
Serwer MCP wymaga, aby Appium było uruchomione przed rozpoczęciem sesji mobilnych. Pamiętaj, aby najpierw uruchomić Appium:
```sh
appium
```
Przyszłe wersje mogą zawierać automatyczne zarządzanie usługą Appium.
:::

### Symulator iOS nie uruchamia się {#ios-simulator-wont-start}

1. Upewnij się, że Xcode jest zainstalowany: `xcode-select --install`
2. Wyświetl dostępne symulatory: `xcrun simctl list devices`
3. Sprawdź błędy konkretnego symulatora w Console.app

### Emulator Androida nie uruchamia się {#android-emulator-wont-start}

1. Ustaw `ANDROID_HOME`: `export ANDROID_HOME=$HOME/Library/Android/sdk`
2. Sprawdź emulatory: `emulator -list-avds`
3. Uruchom emulator ręcznie: `emulator -avd <avd-name>`
4. Sprawdź, czy urządzenie jest podłączone: `adb devices`

### Zrzuty ekranu nie działają {#screenshots-arent-working}

1. W przypadku urządzeń mobilnych upewnij się, że sesja jest aktywna
2. W przypadku przeglądarki spróbuj innej strony (niektóre strony blokują zrzuty ekranu)
3. Sprawdź logi Claude Desktop pod kątem błędów

Zrzuty ekranu są automatycznie kompresowane do maksymalnie 1MB, więc duże zrzuty ekranu będą działać, ale mogą mieć niższą jakość.

## Wydajność {#performance}

### Dlaczego automatyzacja mobilna jest wolna? {#why-is-mobile-automation-slow}

Automatyzacja mobilna obejmuje:
1. Komunikację sieciową z serwerem Appium
2. Komunikację Appium z urządzeniem/symulatorem
3. Renderowanie i odpowiedź urządzenia

Wskazówki dotyczące szybszej automatyzacji:
-   Używaj emulatorów/symulatorów zamiast prawdziwych urządzeń podczas programowania
-   Używaj identyfikatorów dostępności zamiast XPath
-   Włącz `inViewportOnly: true` do wykrywania elementów
-   Używaj paginacji (`limit`), aby ograniczyć zużycie tokenów

### Jak mogę przyspieszyć wykrywanie elementów? {#how-can-i-speed-up-element-detection}

Serwer MCP już optymalizuje wykrywanie elementów, parsując źródło strony w formacie XML (2 wywołania HTTP w porównaniu z ponad 600 w przypadku tradycyjnych zapytań o elementy). Dodatkowe wskazówki:

-   Ustaw `inViewportOnly: true`, aby odfiltrować elementy poza ekranem
-   Ustaw `includeContainers: false` (domyślnie)
-   Używaj `limit` i `offset` do paginacji na dużych ekranach
-   Używaj konkretnych selektorów zamiast wyszukiwania wszystkich elementów

### Zrzuty ekranu są wolne lub nie działają {#screenshots-are-slow-or-failing}

Zrzuty ekranu są automatycznie optymalizowane:
- Zmniejszane, jeśli są większe niż 2000px
- Kompresowane, aby nie przekraczały 1MB
- Konwertowane do JPEG, jeśli PNG jest zbyt duży

Ta optymalizacja skraca czas przetwarzania i zapewnia, że Claude poradzi sobie z obrazem.

## Ograniczenia {#limitations}

### Jakie są obecne ograniczenia? {#what-are-the-current-limitations}

-   **Nazwy sesji:** Nazwane sesje istnieją tylko podczas działania procesu serwera
-   **Obsługa iframe:** Ramki iframe z tego samego źródła są obsługiwane przez `switch_frame`; ramki iframe z innych źródeł (cross-origin) nie są dostępne ze względu na ograniczenia bezpieczeństwa przeglądarki
-   **Przesyłanie plików:** Nie jest bezpośrednio obsługiwane przez narzędzia
-   **Audio/Wideo:** Brak możliwości interakcji z odtwarzaniem multimediów
-   **Rozszerzenia przeglądarki:** Nieobsługiwane

### Czy mogę używać tego do testów produkcyjnych? {#can-i-use-this-for-production-testing}

WebdriverIO MCP jest przeznaczony do interaktywnej automatyzacji wspomaganej przez AI. Do produkcyjnych testów CI/CD rozważ użycie tradycyjnego test runnera WebdriverIO z pełną kontrolą programistyczną.

## Bezpieczeństwo {#security}

### Czy moje dane są bezpieczne? {#is-my-data-secure}

Serwer MCP działa lokalnie na Twoim komputerze. Cała automatyzacja odbywa się przez lokalne połączenia z przeglądarką/Appium. Żadne dane nie są wysyłane do zewnętrznych serwerów poza tymi, do których jawnie nawigujesz.

W przypadku korzystania z trybu transportu HTTP (`--http`) serwer domyślnie akceptuje tylko połączenia z `localhost`; użyj `--allowedHosts` i `--allowedOrigins`, aby kontrolować dostęp. Szczegóły znajdziesz w sekcji [Transport](./transport).

### Czy Claude ma dostęp do moich haseł? {#can-claude-access-my-passwords}

Claude widzi zawartość strony i może wchodzić w interakcję z elementami, ale:
-   Hasła w polach `<input type="password">` są maskowane
-   Należy unikać automatyzacji z użyciem wrażliwych danych uwierzytelniających
-   Do automatyzacji używaj kont testowych

## Współtworzenie {#contributing}

### Jak mogę się przyczynić? {#how-can-i-contribute}

Odwiedź [repozytorium GitHub](https://github.com/webdriverio/mcp), aby:
-   Zgłaszać błędy
-   Proponować nowe funkcje
-   Przesyłać pull requesty

### Gdzie mogę uzyskać pomoc? {#where-can-i-get-help}

-   [WebdriverIO Discord](https://discord.webdriver.io/)
-   [GitHub Issues](https://github.com/webdriverio/mcp/issues)
-   [Dokumentacja WebdriverIO](https://webdriver.io/)