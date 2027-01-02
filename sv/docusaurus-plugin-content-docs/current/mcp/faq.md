---
id: faq
title: Vanliga frågor
description: "Hitta svar på vanliga frågor om installation, användning och felsökning av WebdriverIO MCP-servern för webbläsar- och mobilautomatisering."
---

Vanliga frågor om WebdriverIO MCP.

## Allmänt {#general}

### Vad är MCP? {#what-is-mcp}

MCP (Model Context Protocol) är ett öppet protokoll som gör det möjligt för AI-assistenter som Claude att interagera med externa verktyg och tjänster. WebdriverIO MCP implementerar detta protokoll för att tillhandahålla funktioner för webbläsar- och mobilautomatisering till Claude Desktop och Claude Code.

### Vad kan jag automatisera med WebdriverIO MCP? {#what-can-i-automate-with-webdriverio-mcp}

Du kan automatisera:
-   **Skrivbordswebbläsare** (Chrome, Firefox, Edge, Safari) - navigering, klick, inmatning av text, skärmdumpar
-   **iOS-appar** - på simulatorer eller riktiga enheter
-   **Android-appar** - på emulatorer eller riktiga enheter
-   **Hybridappar** - växling mellan native- och webbkontexter
-   **Molnenheter** - via enhetsmolnen BrowserStack, Sauce Labs, TestMu, TestingBot och Digital.ai

### Behöver jag skriva kod? {#do-i-need-to-write-code}

Nej! Det är den största fördelen med MCP. Du kan beskriva vad du vill göra med naturligt språk, och Claude använder lämpliga verktyg för att utföra uppgiften.

**Exempel på prompter:**
-   "Öppna Chrome och navigera till webdriver.io"
-   "Klicka på knappen Get Started"
-   "Ta en skärmdump av den aktuella sidan"
-   "Starta min iOS-app och logga in som testanvändare"

## Installation och konfiguration {#installation--setup}

### Hur installerar jag WebdriverIO MCP? {#how-do-i-install-webdriverio-mcp}

Du behöver inte installera den separat. MCP-servern körs automatiskt via npx när du konfigurerar den i din miljö. Lägg till detta i din konfiguration:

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

### Var finns konfigurationsfilen för Claude Desktop? {#where-is-the-claude-desktop-config-file}

-   **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
-   **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

### Behöver jag Appium för webbläsarautomatisering? {#do-i-need-appium-for-browser-automation}

Nej. Webbläsarautomatisering kräver bara att målwebbläsaren är installerad. WebdriverIO hanterar drivrutiner automatiskt.

### Behöver jag Appium för mobilautomatisering? {#do-i-need-appium-for-mobile-automation}

Ja. Mobilautomatisering kräver:
1. En körande Appium-server (`npm install -g appium && appium`)
2. Installerade plattformsdrivrutiner (`appium driver install xcuitest` för iOS, `appium driver install uiautomator2` för Android)
3. Lämpliga utvecklingsverktyg (Xcode för iOS, Android SDK för Android)

## Webbläsarautomatisering {#browser-automation}

### Vilka webbläsare stöds? {#which-browsers-are-supported}

Chrome, Firefox, Edge och Safari stöds alla. Använd parametern `browser` i `start_session`:

```text
"Start a Firefox session"
"Start Chrome in headless mode"
```

### Kan jag köra webbläsaren i headless-läge? {#can-i-run-the-browser-in-headless-mode}

Ja. Headless är standard (`headless: true`). Be Claude att köra med synligt fönster om du vill se webbläsaren:

"Starta Chrome i headed-läge (inte headless)"

### Kan jag ställa in webbläsarfönstrets storlek? {#can-i-set-the-browser-window-size}

Ja. Du kan ange dimensioner när du startar webbläsaren:

"Starta Chrome med fönsterstorleken 1920x1080"

Dimensioner som stöds: 400–3840 pixlar breda, 400–2160 pixlar höga. Standard är 1280×800.

### Kan jag starta webbläsaren och navigera i ett steg? {#can-i-start-the-browser-and-navigate-in-one-step}

Ja! Använd parametern `navigationUrl`:

"Starta Chrome och navigera till https://webdriver.io"

Detta är effektivare än att starta webbläsaren och sedan navigera separat.

### Hur tar jag skärmdumpar? {#how-do-i-take-screenshots}

Fråga helt enkelt:

"Ta en skärmdump av den aktuella sidan"

Skärmdumpar optimeras automatiskt:
- Skalas till maximalt 2000px
- Komprimeras till maximalt 1MB filstorlek
- Format: PNG eller JPEG (väljs automatiskt för optimal kvalitet)

### Kan jag interagera med iframes? {#can-i-interact-with-iframes}

Ja. Använd verktyget `switch_frame` för att växla till en iframe med en CSS- eller XPath-selektor. Efterföljande verktyg agerar inuti den valda ramen tills du växlar tillbaka. Utelämna selektorn för att växla tillbaka till ramen på toppnivå. Iframes måste ha samma ursprung som huvudsidan.

### Kan jag köra anpassad JavaScript? {#can-i-execute-custom-javascript}

Ja! Använd verktyget `execute_script`:

"Kör skript för att hämta sidans titel"
"Kör skript: return document.querySelectorAll('button').length"

### Kan jag ansluta till en befintlig Chrome-session? {#can-i-attach-to-an-existing-chrome-session}

Ja. Använd först `launch_chrome` (öppnar Chrome med fjärrfelsökning) och sedan `start_session` med `attach: true`.

"Starta Chrome med fjärrfelsökning och anslut sedan till den"

### Kan jag arbeta med flera flikar? {#can-i-work-with-multiple-tabs}

Ja. Använd `get_tabs` för att lista öppna flikar och `switch_tab` för att fokusera på en specifik flik:

"Hämta alla öppna flikar"
"Växla till fliken med index 1"

## Mobilautomatisering {#mobile-automation}

### Hur startar jag en iOS- eller Android-session? {#how-do-i-start-an-ios-or-android-session}

Använd `start_session` med lämplig plattform:

"Starta min iOS-app som finns på /path/to/MyApp.app på iPhone 15-simulatorn"

"Starta min Android-app på /path/to/app.apk på Pixel 7-emulatorn"

Eller för en redan installerad app:

"Starta appen med noReset aktiverat på iPhone 15-simulatorn"

### Kan jag testa på riktiga enheter? {#can-i-test-on-real-devices}

Ja! För riktiga enheter behöver du enhetens UDID:

-   **iOS:** Anslut enheten, öppna Finder, klicka på enheten, klicka på serienumret för att visa UDID
-   **Android:** Kör `adb devices` i terminalen

Fråga sedan:

"Starta min iOS-app på den riktiga enheten med UDID abc123..."

### Hur hanterar jag behörighetsdialoger? {#how-do-i-handle-permission-dialogs}

Som standard beviljas behörigheter automatiskt (`autoGrantPermissions: true`). Om du behöver testa behörighetsflöden kan du inaktivera detta:

"Starta min app utan att automatiskt bevilja behörigheter"

### Vilka gester stöds? {#what-gestures-are-supported}

-   **Tryck:** Tryck på element eller koordinater (`tap_element`)
-   **Svep:** Svep uppåt, nedåt, åt vänster eller åt höger (`swipe`)
-   **Dra och släpp:** Dra från ett element till ett annat eller till koordinater (`drag_and_drop`)

`long_press` är inget verktyg. Kör Appiums `mobile:`-kommando för långtryck via `execute_script`.

### Hur scrollar jag i mobilappar? {#how-do-i-scroll-in-mobile-apps}

Använd svepgester:

"Svep uppåt för att scrolla nedåt"
"Svep nedåt för att scrolla uppåt"

### Kan jag rotera enheten? {#can-i-rotate-the-device}

Ja:

"Rotera enheten till liggande läge"
"Rotera enheten till stående läge"

### Hur hanterar jag hybridappar? {#how-do-i-handle-hybrid-apps}

För appar med webbvyer kan du växla kontext:

"Hämta tillgängliga kontexter"
"Växla till webview-kontexten"
"Växla tillbaka till native-kontexten"

### Kan jag köra Appium-mobilkommandon? {#can-i-execute-appium-mobile-commands}

Ja! Använd verktyget `execute_script`:

```text
Execute script "mobile: pressKey" with args [{ keycode: 4 }]  // Tryck på BACK på Android
Execute script "mobile: activateApp" with args [{ bundleId: "com.example.app" }]
Execute script "mobile: terminateApp" with args [{ bundleId: "com.example.app" }]
```

## Elementval {#element-selection}

### Hur vet AI-assistenten vilket element den ska interagera med? {#how-does-the-ai-assistant-know-which-element-to-interact-with}

Den använder resursen `wdio://session/current/elements` eller, på mobil och Electron, verktyget `get_elements` för att identifiera interaktiva element på sidan/skärmen. Varje element levereras med färdiga selektorer. I webbläsare ger `snapshot` samma vy i form av ett tillgänglighetsträd med referenser.

### Vad händer om det finns för många element på sidan? {#what-if-there-are-too-many-elements-on-the-page}

Använd paginering för att hantera stora elementlistor:

"Hämta de första 20 elementen"
"Hämta element med offset 20 och limit 20"

Svaret innehåller `total`, `showing` och `hasMore` för att hjälpa dig att navigera bland elementen.

### Vad händer om Claude klickar på fel element? {#what-if-claude-clicks-the-wrong-element}

Du kan vara mer specifik:

-   Ange exakt text: "Klicka på knappen med texten 'Submit Order'"
-   Ange selektor: "Klicka på elementet med selektorn #submit-btn"
-   Ange tillgänglighets-ID: "Klicka på elementet med tillgänglighets-ID loginButton"

### Vilken är den bästa selektorstrategin för mobil? {#whats-the-best-selector-strategy-for-mobile}

1. **Accessibility ID** (bäst) - `~loginButton`
2. **Resource ID** (Android) - `id=login_button`
3. **Predicate String** (iOS) - `-ios predicate string:label == "Login"`
4. **XPath** (sista utväg) - långsammare men fungerar överallt

### Vad är tillgänglighetsträdet och när ska jag använda det? {#what-is-the-accessibility-tree-and-when-should-i-use-it}

Tillgänglighetsträdet tillhandahåller semantisk information om sidans element (roller, namn, tillstånd). I webbläsare returnerar `snapshot` det med referenser. Använd det när:
- Du behöver hitta element via text eller tillgänglighetsroll (button, link, textbox osv.)
- Du behöver detaljerad semantisk information om element

`get_accessibility_tree` listas endast för Electron-sessioner. Använd det där för att filtrera efter roll:

"Hämta tillgänglighetsträdet filtrerat på rollerna button och link"

## Sessionshantering {#session-management}

### Kan jag ha flera sessioner samtidigt? {#can-i-have-multiple-sessions-at-once}

Ja. Ge varje session ett `name` och starta de extra sessionerna med `onExisting: "keep"` så att standardsessionen fortsätter att köras. Rikta in dig på en session med `session: "<name>"` i valfritt verktyg. Resultat från en namngiven session börjar med `[session: <name> (<id8>)]` när du riktar in dig på den eller när mer än en session är aktiv.

"Starta en Firefox-session med namnet admin och låt Chrome-sessionen fortsätta köras"

### Vad händer när jag stänger en session? {#what-happens-when-i-close-a-session}

Det beror på sessionstyp och inställningar:

-   **Webbläsare:** Webbläsaren stängs helt
-   **Mobil med `noReset: false`:** Appen avslutas
-   **Mobil med `noReset: true` eller utan `appPath`:** Appen förblir öppen (sessionen kopplas från automatiskt)

### Kan jag bevara appens tillstånd mellan sessioner? {#can-i-preserve-app-state-between-sessions}

Ja! Använd alternativet `noReset`:

"Starta min app med noReset aktiverat"

Detta bevarar inloggningsstatus, inställningar och annan appdata.

### Vad är skillnaden mellan att stänga och att koppla från? {#whats-the-difference-between-close-and-detach}

-   **Stäng:** Avslutar webbläsaren/appen helt
-   **Koppla från:** Kopplar bort automatiseringen men låter webbläsaren/appen fortsätta köras

Att koppla från är användbart när du vill inspektera tillståndet manuellt efter automatiseringen.

### Min session får hela tiden timeout under felsökning {#my-session-keeps-timing-out-during-debugging}

Öka kommandots timeout:

"Starta min app med newCommandTimeout på 300 sekunder"

Standard är 300 sekunder. För mycket långa felsökningssessioner kan du prova 600 sekunder.

## Felsökning {#troubleshooting}

### Felet "Session not found" {#session-not-found-error}

Detta betyder att det inte finns någon aktiv session. Starta först en webbläsar- eller appsession:

"Starta Chrome och navigera till google.com"

### Felet "Element not found" {#element-not-found-error}

Elementet kanske inte är synligt eller har en annan selektor. Prova att:

1. Be Claude att först hämta alla synliga element
2. Ange en mer specifik selektor
3. Vänta tills sidan/appen har laddats helt
4. Leta efter element utanför skärmen: på mobil eller Electron, använd `get_elements` med `inViewportOnly: false`. I webbläsare är `snapshot` inte begränsat till visningsområdet om du inte anger `viewport: true`.

### Webbläsaren startar inte {#browser-wont-start}

1. Kontrollera att målwebbläsaren är installerad
2. Kontrollera om en annan process använder felsökningsporten (9222)
3. Prova headless-läge

### Anslutningen till Appium misslyckades {#appium-connection-failed}

Detta är det vanligaste problemet när man startar mobilautomatisering.

1. **Kontrollera att Appium körs**: `curl http://localhost:4723/status`
2. Starta Appium vid behov: `appium`
3. Kontrollera att din Appium-anslutning matchar servern (använd `appiumConfig` i `start_session`)
4. Kontrollera att drivrutinerna är installerade: `appium driver list --installed`

:::tip
MCP-servern kräver att Appium körs innan mobilsessioner startas. Se till att starta Appium först:
```sh
appium
```
Framtida versioner kan komma att innehålla automatisk hantering av Appium-tjänsten.
:::

### iOS-simulatorn startar inte {#ios-simulator-wont-start}

1. Kontrollera att Xcode är installerat: `xcode-select --install`
2. Lista tillgängliga simulatorer: `xcrun simctl list devices`
3. Leta efter specifika simulatorfel i Console.app

### Android-emulatorn startar inte {#android-emulator-wont-start}

1. Ställ in `ANDROID_HOME`: `export ANDROID_HOME=$HOME/Library/Android/sdk`
2. Kontrollera emulatorer: `emulator -list-avds`
3. Starta emulatorn manuellt: `emulator -avd <avd-name>`
4. Kontrollera att enheten är ansluten: `adb devices`

### Skärmdumpar fungerar inte {#screenshots-arent-working}

1. För mobil, kontrollera att sessionen är aktiv
2. För webbläsare, prova en annan sida (vissa sidor blockerar skärmdumpar)
3. Kontrollera Claude Desktops loggar efter fel

Skärmdumpar komprimeras automatiskt till maximalt 1MB, så stora skärmdumpar fungerar men kan ha lägre kvalitet.

## Prestanda {#performance}

### Varför är mobilautomatisering långsam? {#why-is-mobile-automation-slow}

Mobilautomatisering innefattar:
1. Nätverkskommunikation med Appium-servern
2. Appiums kommunikation med enheten/simulatorn
3. Enhetens rendering och svar

Tips för snabbare automatisering:
-   Använd emulatorer/simulatorer i stället för riktiga enheter under utveckling
-   Använd tillgänglighets-ID:n i stället för XPath
-   Aktivera `inViewportOnly: true` för elementdetektering
-   Använd paginering (`limit`) för att minska tokenanvändningen

### Hur kan jag snabba upp elementdetekteringen? {#how-can-i-speed-up-element-detection}

MCP-servern optimerar redan elementdetekteringen genom att tolka XML-sidkällan (2 HTTP-anrop jämfört med 600+ för traditionella elementförfrågningar). Ytterligare tips:

-   Ställ in `inViewportOnly: true` för att filtrera bort element utanför skärmen
-   Ställ in `includeContainers: false` (standard)
-   Använd `limit` och `offset` för paginering på stora skärmar
-   Använd specifika selektorer i stället för att hämta alla element

### Skärmdumpar är långsamma eller misslyckas {#screenshots-are-slow-or-failing}

Skärmdumpar optimeras automatiskt:
- Storleken ändras om de är större än 2000px
- Komprimeras för att hålla sig under 1MB
- Konverteras till JPEG om PNG är för stor

Denna optimering minskar bearbetningstiden och säkerställer att Claude kan hantera bilden.

## Begränsningar {#limitations}

### Vilka är de nuvarande begränsningarna? {#what-are-the-current-limitations}

-   **Sessionsnamn:** Namngivna sessioner finns bara så länge serverprocessen körs
-   **Stöd för iframes:** Iframes med samma ursprung stöds via `switch_frame`; iframes med annat ursprung är inte åtkomliga på grund av webbläsarens säkerhetsbegränsningar
-   **Filuppladdningar:** Stöds inte direkt via verktyg
-   **Ljud/video:** Kan inte interagera med mediauppspelning
-   **Webbläsartillägg:** Stöds inte

### Kan jag använda detta för produktionstestning? {#can-i-use-this-for-production-testing}

WebdriverIO MCP är utformat för interaktiv AI-assisterad automatisering. För produktionstestning i CI/CD bör du överväga att använda WebdriverIOs traditionella testkörare med full programmatisk kontroll.

## Säkerhet {#security}

### Är mina data säkra? {#is-my-data-secure}

MCP-servern körs lokalt på din dator. All automatisering sker via lokala webbläsar-/Appium-anslutningar. Inga data skickas till externa servrar utöver det du uttryckligen navigerar till.

När HTTP-transportläget (`--http`) används accepterar servern som standard endast anslutningar från `localhost`; använd `--allowedHosts` och `--allowedOrigins` för att styra åtkomsten. Se [Transport](./transport) för mer information.

### Kan Claude komma åt mina lösenord? {#can-claude-access-my-passwords}

Claude kan se sidinnehåll och interagera med element, men:
-   Lösenord i `<input type="password">`-fält är maskerade
-   Du bör undvika att automatisera känsliga inloggningsuppgifter
-   Använd testkonton för automatisering

## Bidra {#contributing}

### Hur kan jag bidra? {#how-can-i-contribute}

Besök [GitHub-repositoriet](https://github.com/webdriverio/mcp) för att:
-   Rapportera buggar
-   Önska funktioner
-   Skicka in pull requests

### Var kan jag få hjälp? {#where-can-i-get-help}

-   [WebdriverIO Discord](https://discord.webdriver.io/)
-   [GitHub Issues](https://github.com/webdriverio/mcp/issues)
-   [WebdriverIO-dokumentation](https://webdriver.io/)