---
id: mcp
title: MCP (Model Context Protocol)
description: "Låt AI-assistenter automatisera webbläsare och mobilappar via WebdriverIO MCP-servern, inklusive installation, användning med Claude och tillgängliga verktyg."
---

## Vad kan den göra? {#what-can-it-do}

WebdriverIO MCP är en **Model Context Protocol (MCP)-server** som gör det möjligt för AI-assistenter att automatisera och interagera med webbläsare och mobilapplikationer.

### Varför WebdriverIO MCP? {#why-webdriverio-mcp}

-   **Mobile-First**: Till skillnad från MCP-servrar som bara stöder webbläsare har WebdriverIO MCP stöd för automatisering av inbyggda iOS- och Android-appar via Appium
-   **Plattformsoberoende selektorer**: Smart elementdetektering genererar automatiskt flera lokaliseringsstrategier (accessibility ID, XPath, UiAutomator, iOS-predikat)
-   **WebdriverIO-ekosystemet**: Byggd på det beprövade WebdriverIO-ramverket med dess rika ekosystem av tjänster och reportrar

Den tillhandahåller ett enhetligt gränssnitt för:

-   🖥️ **Skrivbordswebbläsare** (Chrome, Firefox, Edge, Safari, med eller utan grafiskt gränssnitt)
-   **Electron-appar** (automatisering av renderer, skript i huvudprocessen och deeplinks)
-   📱 **Inbyggda mobilappar** (iOS-simulatorer / Android-emulatorer / riktiga enheter via Appium)
-   📳 **Hybrida mobilappar** (växling mellan Native- och WebView-kontext via Appium)
-   ☁️ **Molnenheter** (molntjänster för riktiga enheter och webbläsare från BrowserStack, Sauce Labs, TestMu, TestingBot och Digital.ai)

genom paketet [`@wdio/mcp`](https://www.npmjs.com/package/@wdio/mcp).

Detta gör det möjligt för AI-assistenter att:

-   **Starta och styra webbläsare** med konfigurerbara dimensioner, headless-läge och valfri initial navigering
-   **Navigera på webbplatser** och interagera med element (klicka, skriva, scrolla)
-   **Analysera sidinnehåll** via tillgänglighetsträd och detektering av synliga element med stöd för paginering
-   **Ta skärmbilder** som automatiskt optimeras (storleksändras, komprimeras till max 1 MB)
-   **Hantera cookies** för sessionshantering
-   **Styra mobila enheter** inklusive gester (tryck, svep, dra och släpp)
-   **Växla kontexter** i hybridappar mellan native och webview
-   **Köra skript** - JavaScript i webbläsare, Appium-mobilkommandon på enheter
-   **Hantera enhetsfunktioner** som rotation, tangentbord, geolokalisering
-   och mycket mer, se alternativen för [Verktyg](./mcp/tools) och [Konfiguration](./mcp/configuration)

:::info

OBS för mobilappar
Mobilautomatisering kräver en körande Appium-server med lämpliga drivrutiner installerade. Se [Förutsättningar](#prerequisites) för installationsinstruktioner.

:::

## Installation {#installation}

Det enklaste sättet att använda `@wdio/mcp` är via npx utan någon lokal installation:

```sh
npx @wdio/mcp
```

Eller installera det globalt:

```sh
npm install -g @wdio/mcp
```

## Användning med Claude {#usage-with-claude}

För att använda WebdriverIO MCP med Claude, ändra konfigurationsfilen:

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

Efter att du har lagt till konfigurationen, starta om din harness. WebdriverIO MCP-verktygen kommer då att vara tillgängliga för automatiseringsuppgifter i webbläsare och på mobil.

### Användning med Claude Code {#usage-with-claude-code}

Claude Code upptäcker automatiskt MCP-servrar. Du kan konfigurera den i ditt projekts `.claude/settings.json` eller `.mcp.json`.

Eller lägg till den globalt i .claude.json genom att köra:
```bash
claude mcp add --transport stdio wdio-mcp -- npx -y @wdio/mcp
```
Verifiera det genom att köra kommandot `/mcp` i Claude Code.

## Snabbstartsexempel {#quick-start-examples}

### Webbläsarautomatisering {#browser-automation}

Be Claude att automatisera webbläsaruppgifter:

```
"Open Chrome and navigate to https://webdriver.io"
"Click the 'Get Started' button"
"Take a screenshot of the page"
"Find all visible links on the page"
```

### Automatisering av mobilappar {#mobile-app-automation}

Be Claude att automatisera mobilappar:

```
"Start my iOS app on the iPhone 15 simulator"
"Tap the login button"
"Swipe up to scroll down"
"Take a screenshot of the current screen"
```

## Funktioner {#capabilities}

### Webbläsarautomatisering {#browser-automation-1}

| Funktion | Beskrivning |
|---------|-------------|
| **Sessionshantering** | Starta Chrome, Firefox, Edge eller Safari i headed-/headless-läge med anpassade dimensioner; anslut till en befintlig Chrome-instans via CDP |
| **Navigering** | Navigera till URL:er; hantera flera flikar |
| **Elementinteraktion** | Klicka på element, skriva text, hitta element med olika selektorer |
| **Sidanalys** | Hämta interagerbara element (med paginering), tillgänglighetsträd (med rollfiltrering) |
| **Skärmbilder** | Ta skärmbilder (automatiskt optimerade till max 1 MB) |
| **Scrollning** | Scrolla upp/ner med konfigurerbart antal pixlar |
| **Cookiehantering** | Hämta, sätta och ta bort cookies |
| **Enhetsemulering** | Emulera mobil-/surfplattevisningsytor i webbläsaren (kräver BiDi) |
| **Skriptkörning** | Köra anpassad JavaScript i webbläsarkontexten |

### Electron-automatisering {#electron-automation}

| Funktion | Beskrivning |
|---------|-------------|
| **Sessionshantering** | Starta en Electron-app med `platform: "electron"`; deeplink-schema och projektrot anges vid start |
| **Renderer-automatisering** | Automatisera appens renderer-gränssnitt |
| **Skript i huvudprocessen** | Köra JavaScript med åtkomst till Electron-API:erna i huvudprocessen |
| **Deeplinks** | Utlösa deeplinks via den körande appen |
| **Mockning** | Mocka Electron API-funktioner (kräver `enable_tools` för gruppen `mocks`) |

### Automatisering av mobilappar (iOS/Android) {#mobile-app-automation-iosandroid}

| Funktion | Beskrivning |
|---------|-------------|
| **Sessionshantering** | Starta appar på simulatorer, emulatorer eller riktiga enheter |
| **Pekgester** | Tryck (element eller koordinater), svep, dra och släpp |
| **Elementdetektering** | Smart elementdetektering med flera lokaliseringsstrategier och paginering |
| **Appens livscykel** | Hämta appens tillstånd (förgrund, bakgrund, körs inte, inte installerad) |
| **Kontextväxling** | Växla mellan native- och webview-kontexter i hybridappar |
| **Enhetskontroll** | Rotera enheten, tangentbordskontroll, åsidosättning av GPS |
| **Behörigheter** | Automatisk hantering av behörigheter och varningar |
| **Skriptkörning** | Köra Appium-mobilkommandon (pressKey, deepLink, shell, etc.) |

### Molnleverantörer {#cloud-providers}

| Funktion | Beskrivning |
|---------|-------------|
| **Webbläsarsessioner** | Köra webbläsarsessioner på BrowserStack, Sauce Labs, TestMu, TestingBot eller Digital.ai (Windows, macOS, Linux) |
| **Mobilsessioner** | Köra appsessioner på riktiga enheter via BrowserStack, Sauce Labs, TestMu, TestingBot eller Digital.ai |
| **Apphantering** | Ladda upp `.apk`/`.ipa`-filer; lista tidigare uppladdade appar hos alla fem leverantörer |
| **Lokal tunnel** | Automatisk hantering av leverantörsspecifika tunnelbinärer för åtkomst till localhost |
| **Rapportering** | Tagga sessioner med projekt-/bygg-/sessionsetiketter (fungerar likadant hos alla leverantörer) |

## Förutsättningar {#prerequisites}

### Webbläsarautomatisering {#browser-automation-2}

-   **Chrome, Firefox, Edge eller Safari** måste vara installerad
-   WebdriverIO hanterar drivrutinerna automatiskt

### Mobilautomatisering {#mobile-automation}

#### iOS {#ios}

1. **Installera Xcode** från Mac App Store
2. **Installera Xcode Command Line Tools**:
   ```sh
   xcode-select --install
   ```
3. **Installera Appium**:
   ```sh
   npm install -g appium
   ```
4. **Installera XCUITest-drivrutinen**:
   ```sh
   appium driver install xcuitest
   ```
5. **Starta Appium-servern**:
   ```sh
   appium
   ```
6. **För simulatorer**: Öppna Xcode → Window → Devices and Simulators för att skapa/hantera simulatorer
7. **För riktiga enheter**: Du behöver enhetens UDID (unik identifierare på 40 tecken)

#### Android {#android}

1. **Installera Android Studio** och konfigurera Android SDK
2. **Ställ in miljövariabler**:
   ```sh
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```
3. **Installera Appium**:
   ```sh
   npm install -g appium
   ```
4. **Installera UiAutomator2-drivrutinen**:
   ```sh
   appium driver install uiautomator2
   ```
5. **Starta Appium-servern**:
   ```sh
   appium
   ```
6. **Skapa en emulator** via Android Studio → Virtual Device Manager
7. **Starta emulatorn** innan du kör tester

## Arkitektur {#architecture}

### Hur det fungerar {#how-it-works}

WebdriverIO MCP fungerar som en brygga mellan AI-assistenter och automatisering av webbläsare/mobil:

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

### Sessionshantering {#session-management}

-   **Namngivna multisessioner**: ge en session ett `name` i `start_session` eller `attach_session`, så körs den parallellt med de andra när den startas med `onExisting: "keep"`. Utan `keep` ersätter en ny session den aktiva
-   **Målval**: alla verktyg utom de sessionslösa (`start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs`, `enable_tools`) tar ett `session`-argument med ett sessionsnamn eller ID. Utan det använder verktyget standardsessionen. Resultaten får prefixet `[session: name (id8)]` när ett mål anges eller när mer än en session är aktiv
-   **Sessionstillståndet** bibehålls globalt mellan verktygsanrop
-   **Automatisk frånkoppling**: Sessioner med bevarat tillstånd (`noReset: true`) kopplas automatiskt från vid stängning

### Elementdetektering {#element-detection}

#### Webbläsare (webb) {#browser-web}

-   Använder ett optimerat webbläsarskript för att hitta alla synliga, interagerbara element
-   Returnerar element med CSS-selektorer, ID:n, klasser och ARIA-information
-   Stöder filtrering efter visningsyta och paginering

#### Mobil (inbyggda appar) {#mobile-native-apps}

-   Använder effektiv parsning av XML-sidkällan (2 HTTP-anrop jämfört med 600+ för traditionella frågor)
-   Plattformsspecifik elementklassificering för Android och iOS
-   Genererar flera lokaliseringsstrategier per element:
    -   Accessibility ID (plattformsoberoende, mest stabil)
    -   Resource ID / Name-attribut
    -   Matchning av text / etikett
    -   XPath (fullständig och förenklad)
    -   UiAutomator (Android) / Predikat (iOS)

## Selektorsyntax {#selector-syntax}

MCP-servern stöder flera selektorstrategier. Se [Selektorer](./mcp/selectors) för detaljerad dokumentation.

### Webb (CSS/XPath) {#web-cssxpath}

```
# CSS-selektorer
button.my-class
#element-id
[data-testid="login"]

# XPath
//button[@class='submit']
//a[contains(text(), 'Click')]

# Textselektorer (WebdriverIO-specifika)
button=Exact Button Text
a*=Partial Link Text
```

### Mobil (plattformsoberoende) {#mobile-cross-platform}

```
# Accessibility ID (rekommenderas - fungerar på iOS och Android)
~loginButton

# Android UiAutomator
android=new UiSelector().text("Login")

# iOS Predicate String
-ios predicate string:label == "Login"

# iOS Class Chain
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# XPath (fungerar på båda plattformarna)
//android.widget.Button[@text="Login"]
//XCUIElementTypeButton[@label="Login"]
```

## Tillgängliga verktyg {#available-tools}

MCP-servern tillhandahåller 42 verktyg för automatisering av webbläsare, Electron och mobil. Se [Verktyg](./mcp/tools) för den fullständiga referensen, inklusive vilka verktyg som är dolda tills en grupp aktiveras med `enable_tools` (se [Verktygssynlighet](./mcp/tools#tool-visibility)).

### Rekommenderat arbetsflöde {#recommended-workflow}

1. Ta en `snapshot` för att läsa sidan. Dess referenser, som `e12`, är vad de andra verktygen accepterar som selektorer.
2. Agera på dessa referenser med `click_element`, `set_value` eller `select_option`.
3. För flera steg i följd, som att fylla i ett formulär och sedan skicka det, skicka ett enda `perform_actions`-anrop i stället för ett anrop per steg.

Referenser från det senaste resultatet förblir giltiga tills sidan ändras. Ta därefter en ny snapshot.

| Verktyg | Plattform | Beskrivning |
|------|----------|-------------|
| `start_session` | all | Starta en webbläsar-, Electron- eller mobilsession (lokal eller molnleverantör) |
| `attach_session` | all | Anslut till en befintlig WebDriver- eller Appium-session via ID eller namn (gruppen `attach`) |
| `close_session` | all | Stäng eller koppla från en session |
| `launch_chrome` | browser | Öppna Chrome med fjärrfelsökning för CDP-anslutning (gruppen `attach`) |
| `navigate` | browser | Ladda en URL i den aktuella fliken |
| `get_tabs` | browser | Lista alla öppna flikar |
| `switch_tab` | browser | Fokusera en flik via handle eller index |
| `switch_frame` | browser | Växla in i en iframe via selektor, eller tillbaka till toppnivån |
| `scroll` | browser | Scrolla sidan upp eller ner |
| `click_element` | all | Klicka på ett element (referens eller selektor) |
| `set_value` | all | Ersätt texten i ett inmatningsfält (referens eller selektor) |
| `select_option` | browser | Välj ett `<select>`-alternativ via dess text |
| `press_key` | browser | Tryck på en tangent eller kombination i det fokuserade elementet |
| `perform_actions` | all | Kör flera steg av typen click, fill, select, check, uncheck eller press i ett anrop |
| `snapshot` | all | Tillgänglighetsträd med referenser för sidan eller appskärmen |
| `get_elements` | ios, android, electron | Hämta interagerbara element (med filtrering + paginering) (gruppen `elements`) |
| `get_accessibility_tree` | electron | Hämta tillgänglighetsträd (med rollfiltrering) |
| `get_screenshot` | all | Ta skärmbild (automatiskt optimerad) |
| `get_cookies` | browser | Hämta alla cookies eller en specifik cookie (gruppen `cookies`) |
| `set_cookie` | browser | Sätt en webbläsarcookie (gruppen `cookies`) |
| `delete_cookies` | browser | Ta bort alla cookies eller en cookie (gruppen `cookies`) |
| `emulate_device` | browser | Emulera visningsytan för en mobil/surfplatta (gruppen `device`) |
| `set_geolocation` | all | Åsidosätt enhetens GPS-koordinater (gruppen `device`) |
| `execute_script` | all | Kör JavaScript (webbläsare) eller Appium-kommandon (mobil) |
| `execute_electron_script` | electron | Kör JavaScript i Electrons huvudprocess |
| `trigger_electron_deeplink` | electron | Utlös en deeplink via den körande Electron-appen |
| `mock` | all | Mocka webbläsarförfrågningar eller Electron-API:er (gruppen `mocks`) |
| `get_mock_calls` | all | Läs de registrerade anropen för en mock (gruppen `mocks`) |
| `manage_mock` | all | Rensa, återställ eller återupprätta en mock (gruppen `mocks`) |
| `open_web_extension` | browser | Installera ett webbtillägg och öppna en av dess sidor (gruppen `extensions`) |
| `query_docs` | all | Sök i WebdriverIO-dokumentationen efter nyckelord |
| `tap_element` | mobile | Tryck på ett element eller skärmkoordinater |
| `swipe` | mobile | Svepgest i en riktning |
| `drag_and_drop` | mobile | Dra mellan element eller koordinater |
| `get_contexts` | mobile | Lista tillgängliga native-/webview-kontexter |
| `switch_context` | mobile | Växla mellan native- och webview-kontexter |
| `rotate_device` | mobile | Rotera till stående eller liggande läge |
| `hide_keyboard` | mobile | Stäng programvarutangentbordet |
| `get_app_state` | mobile | Hämta appens livscykeltillstånd |
| `list_apps` | cloud | Lista uppladdade appar (BrowserStack, Sauce Labs, TestMu, TestingBot, Digital.ai) (gruppen `cloud-apps`) |
| `upload_app` | cloud | Ladda upp en `.apk`/`.ipa` till en molnleverantör (gruppen `cloud-apps`) |
| `enable_tools` | all | Visa de dolda verktygen i en eller flera grupper |

## MCP-resurser {#mcp-resources}

Utöver verktyg exponerar servern det aktuella sessionstillståndet som MCP-resurser. Se [Resurser](./mcp/resources) för den fullständiga referensen.

| Resurs-URI | Beskrivning |
|-------------|-------------|
| `wdio://sessions` | Index över alla sessioner |
| `wdio://session/current/elements` | Interagerbara element (föredra framför skärmbild) |
| `wdio://session/current/screenshot` | Skärmbild som base64 |
| `wdio://session/current/accessibility` | Tillgänglighetsträd |
| `wdio://session/current/cookies` | Webbläsarcookies |
| `wdio://session/current/tabs` | Öppna webbläsarflikar |
| `wdio://session/current/contexts` | Tillgängliga mobilkontexter |
| `wdio://session/current/context` | Aktiv mobilkontext |
| `wdio://session/current/app-state/{bundleId}` | Mobilappens livscykeltillstånd |
| `wdio://session/current/geolocation` | Aktuell GPS-åsidosättning |
| `wdio://session/current/logs` | Sessionsloggar (webbläsarkonsol, logcat, crashlog) |
| `wdio://session/current/capabilities` | Råa WebDriver-capabilities |
| `wdio://session/current/code` | Genererad WebdriverIO JS |
| `wdio://session/current/steps` | Sessionens steglogg |
| `wdio://session/{sessionId}/code` | Genererad JS för tidigare session |
| `wdio://session/{sessionId}/steps` | Steg för tidigare session |
| `wdio://browserstack/local-binary` | Installationsinstruktioner för BrowserStack Local |
| `wdio://saucelabs/local-binary` | Installationsinstruktioner för Sauce Connect Proxy |
| `wdio://testmu/local-binary` | Installationsinstruktioner för TestMu Tunnel |
| `wdio://testingbot/local-binary` | Installationsinstruktioner för TestingBot Tunnel |

## Automatisk hantering {#automatic-handling}

### Behörigheter {#permissions}

Som standard beviljar MCP-servern automatiskt appbehörigheter (`autoGrantPermissions: true`), vilket eliminerar behovet av att manuellt hantera behörighetsdialoger under automatiseringen.

### Systemvarningar {#system-alerts}

Systemvarningar (som "Tillåt aviseringar?") accepteras automatiskt som standard (`autoAcceptAlerts: true`). Detta kan konfigureras så att de i stället avvisas med `autoDismissAlerts: true`.

## Transport {#transport}

Som standard körs servern över **stdio** (startas som en underprocess av AI-klienten). För klienter som inte stöder underprocessbaserad MCP (llama.cpp, Codex secure mode), använd **HTTP-transport**:

```bash
npx @wdio/mcp --http --port 3000
```

Se [Transport](./mcp/transport) för alla alternativ, inklusive `--allowedHosts` och `--allowedOrigins`.

## Prestandaoptimering {#performance-optimization}

MCP-servern är optimerad för effektiv kommunikation med AI-assistenter:

-   **TOON-format**: Använder Token-Oriented Object Notation för minimal tokenanvändning
-   **XML-parsning**: Mobil elementdetektering använder 2 HTTP-anrop (jämfört med 600+ traditionellt)
-   **Skärmbildskomprimering**: Bilder komprimeras automatiskt till max 1 MB
-   **Filtrering efter visningsyta**: Endast synliga element returneras som standard
-   **Paginering**: Stora elementlistor kan pagineras för att minska svarsstorleken

## Felhantering {#error-handling}

Alla verktyg är utformade med robust felhantering:

-   Fel returneras som textinnehåll (kastas aldrig), vilket bibehåller MCP-protokollets stabilitet
-   Beskrivande felmeddelanden hjälper till att diagnostisera problem
-   Sessionstillståndet bevaras även när enskilda operationer misslyckas

## Användningsområden {#use-cases}

### Kvalitetssäkring {#quality-assurance}

-   AI-driven körning av testfall
-   Visuell regressionstestning med skärmbilder
-   Tillgänglighetsgranskning via analys av tillgänglighetsträdet

### Webbskrapning och dataextrahering {#web-scraping--data-extraction}

-   Navigera i komplexa flöden över flera sidor
-   Extrahera strukturerad data från dynamiskt innehåll
-   Hantera autentisering och sessionshantering

### Testning av mobilappar {#mobile-app-testing}

-   Plattformsoberoende testautomatisering (iOS + Android)
-   Validering av onboarding-flöden
-   Testning av deep linking och navigering

### Integrationstestning {#integration-testing}

-   Testning av arbetsflöden från början till slut
-   Verifiering av API- + UI-integration
-   Konsistenskontroller över flera plattformar

## Felsökning {#troubleshooting}

### Webbläsaren startar inte {#browser-wont-start}

-   Se till att målwebbläsaren är installerad
-   Kontrollera att ingen annan process använder standardporten för felsökning (9222)
-   Prova headless-läge om visningsproblem uppstår

### Anslutningen till Appium misslyckades {#appium-connection-failed}

-   Verifiera att Appium-servern körs (`appium`)
-   Kontrollera Appium-värden och porten i `appiumConfig`
-   Se till att lämplig drivrutin är installerad (`appium driver list`)

### Problem med iOS-simulatorn {#ios-simulator-issues}

-   Se till att Xcode är installerat och uppdaterat
-   Kontrollera att simulatorer är tillgängliga (`xcrun simctl list devices`)
-   För riktiga enheter, verifiera att UDID är korrekt

### Problem med Android-emulatorn {#android-emulator-issues}

-   Se till att Android SDK är korrekt konfigurerat
-   Verifiera att emulatorn körs (`adb devices`)
-   Kontrollera att miljövariabeln `ANDROID_HOME` är satt

## Resurser {#resources}

-   [Verktygsreferens](./mcp/tools) - Fullständig lista över tillgängliga verktyg
-   [Resursreferens](./mcp/resources) - MCP-resurser för aktuellt sessionstillstånd
-   [Selektorguide](./mcp/selectors) - Dokumentation av selektorsyntax
-   [Konfiguration](./mcp/configuration) - Konfigurationsalternativ
-   [Transport](./mcp/transport) - Konfiguration av HTTP-transport
-   [Molnleverantörer](./mcp/cloud-providers) - Molnintegration med BrowserStack, Sauce Labs, TestMu och TestingBot
-   [Vanliga frågor](./mcp/faq) - Vanliga frågor och svar
-   [GitHub-repository](https://github.com/webdriverio/mcp) - Källkod och ärenden
-   [NPM-paket](https://www.npmjs.com/package/@wdio/mcp) - Paketet på npm
-   [Model Context Protocol](https://modelcontextprotocol.io/) - MCP-specifikation