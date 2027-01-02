---
id: configuration
title: Konfiguration
description: "Konfigurera WebdriverIO MCP-servern, inklusive alternativ för session, webbläsare, mobil, molnleverantör, elementdetektering och Appium."
---

Den här sidan dokumenterar alla konfigurationsalternativ för WebdriverIO MCP-servern.

## MCP-serverkonfiguration {#mcp-server-configuration}

MCP-servern konfigureras via konfigurationsfiler eller kommandon.

### Grundläggande konfiguration {#basic-configuration}

Redigera din MCP-konfigurationsfil (t.ex. `./.mcp.json`) och lägg till följande:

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

## Miljövariabler {#environment-variables}

Servern läser dessa variabler från miljön som startar den.

| Variabel                | Standard      | Beskrivning                                                                                                                                                                                                                                                                                  |
| ----------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WDIO_MCP_TOOLS`        | ej satt       | Sätt till `all` för att lista alla verktyg från start. Som standard förblir verktyg som inte gäller för den aktuella sessionens plattform, samt verktyg i valfria grupper, dolda tills en matchande session startar eller klienten anropar `enable_tools`. Använd `all` för klienter som ignorerar ändringar i verktygslistan. |
| `WDIO_MCP_NETWORK_LOGS` | `none`        | Standardvärde för `networkLogs` för `start_session`: `none`, `failures` eller `all`. Ett `networkLogs`-argument i anropet åsidosätter det. Ett ogiltigt värde gör att serverns start misslyckas.                                                                                          |
| `WDIO_MCP_CACHE_DIR`    | `~/.wdio-mcp` | Katalog för den cachade WebdriverIO-dokumentationskorpusen som används av `query_docs` och resurserna `wdio://docs/*`.                                                                                                                                                                      |
| `APPIUM_URL`            | `127.0.0.1`   | Värdnamn för den lokala Appium-servern, utan schema.                                                                                                                                                                                                                                       |
| `APPIUM_URL_PORT`       | `4723`        | Port för den lokala Appium-servern.                                                                                                                                                                                                                                                         |
| `APPIUM_PATH`           | `/`           | Bassökväg för den lokala Appium-servern.                                                                                                                                                                                                                                                    |
| `APPIUM_PROTOCOL`       | `http`        | Protokoll för den lokala Appium-servern.                                                                                                                                                                                                                                                    |

`appiumConfig` i `start_session` åsidosätter `APPIUM_*`-värdena för den sessionen.

## Sessionsalternativ {#session-options}

Alla sessionsalternativ skickas till verktyget `start_session`. Det finns ett enda enhetligt verktyg för webbläsar- och mobilsessioner; parametern `platform` avgör sessionstypen.

### Gemensamma alternativ {#common-options}

#### `platform` {#platform}

<Option type={`"browser" | "electron" | "ios" | "android"`} required="Yes">

Plattformen som ska automatiseras. Se [Sessionsalternativ för Electron](#electron-session-options) för `"electron"`.

</Option>
#### `provider` {#provider}

<Option type={`"local" | "browserstack" | "saucelabs" | "testmu" | "testingbot" | "digitalai" | "external"`} default={`"local"`} required="No">

Var sessionen körs. Använd ett molnleverantörsnamn för fjärrenheter; var och en kräver sina egna miljövariabler. Använd `external` för valfri W3C WebDriver-slutpunkt. Se [Molnleverantörer](./cloud-providers) för detaljer.

</Option>
## Sessionsalternativ för webbläsare {#browser-session-options}

Alternativ för sessioner med `platform: "browser"`.

### `browser` {#browser}

<Option type={`"chrome" | "firefox" | "edge" | "safari"`} required="Yes (for browser platform)">

Webbläsare som ska startas.

</Option>
### `browserVersion` {#browserversion}

<Option type="string" default={`"latest"`} required="No">

Webbläsarversion. Endast molnleverantörer (standard: senaste).

</Option>
### `os` / `osVersion` {#os--osversion}

<Option type="string" required="No">

Operativsystem för webbläsarsessioner hos molnleverantörer. Värdena är leverantörsspecifika och skickas vidare oförändrade; se [Värden för operativsystem](./cloud-providers#operating-system-values).

</Option>
### `headless` {#headless}

<Option type="boolean" default="true" required="No">

Kör webbläsaren i headless-läge (inget synligt fönster). Sätt till `false` för att se webbläsaren.

</Option>
### `windowWidth` {#windowwidth}

<Option type="number" default="1280" required="No">

-   **Intervall:** `400` - `3840`

Initial bredd på webbläsarfönstret i pixlar.

</Option>
### `windowHeight` {#windowheight}

<Option type="number" default="800" required="No">

-   **Intervall:** `400` - `2160`

Initial höjd på webbläsarfönstret i pixlar.

</Option>
### `navigationUrl` {#navigationurl}

<Option type="string" required="No">

URL att navigera till direkt efter att webbläsaren startats. Effektivare än att anropa `start_session` följt av `navigate` separat.

</Option>
### `attach` {#attach}

<Option type="boolean" default="false" required="No">

Anslut till en befintlig Chrome-instans i stället för att starta en ny. Använd efter `launch_chrome` för att ansluta via CDP.

</Option>
### `attachConfig` {#attachconfig}

<Option type={`{ port?: number; host?: string }`} default={`{ port: 9222, host: "localhost" }`} required="No">

Anslutningskonfiguration för Chromes fjärrfelsökning. Gäller endast när `attach: true`.

</Option>
## Sessionsalternativ för mobil {#mobile-session-options}

Alternativ för sessioner med `platform: "ios"` eller `platform: "android"`.

### `deviceName` {#devicename}

<Option type="string" required="Yes (for mobile platforms)">

Namn på enheten, simulatorn eller emulatorn.

**Exempel:**
-   iOS-simulator: `"iPhone 16"`, `"iPad Air (5th generation)"`
-   Android-emulator: `"Pixel 7"`, `"Nexus 5X"`
-   Riktig enhet: Enhetsnamnet som det visas i ditt system

</Option>
### `platformVersion` {#platformversion}

<Option type="string" required="No">

OS-version för enheten/simulatorn/emulatorn (t.ex. `"18.0"` för iOS, `"14"` för Android).

</Option>
### `automationName` {#automationname}

<Option type={`"XCUITest" | "UiAutomator2"`} required="No">

Automationsdrivrutin. Standard är `XCUITest` för iOS och `UiAutomator2` för Android.

</Option>
### `udid` {#udid}

<Option type="string" required="No (Required for real iOS devices)">

Unik enhetsidentifierare (Unique Device Identifier). Krävs för riktiga iOS-enheter (40 tecken lång identifierare).

**Hitta UDID:**
-   **iOS:** Anslut enheten, öppna Finder, klicka på enheten → Serienummer (klicka för att visa UDID)
-   **Android:** Kör `adb devices` i terminalen

</Option>
### `appPath` {#apppath}

<Option type="string" required="No">

Sökväg till applikationsfilen som ska installeras och startas.

**Format som stöds:**
-   iOS-simulator: `.app`-katalog
-   Riktig iOS-enhet: `.ipa`-fil
-   Android: `.apk`-fil

Antingen måste `appPath` anges, eller `noReset: true` för att ansluta till en app som redan körs.

</Option>
### `app` {#app}

<Option type="string" required="No">

Molnleverantörens app-URL (`bs://...` för BrowserStack, `storage:filename=` för Sauce Labs, `lt://...` för TestMu, TestingBot app_url, `cloud:<name>` för Digital.ai) eller `customId`. Används i stället för `appPath` för mobilsessioner i molnet.

</Option>
### `appWaitActivity` {#appwaitactivity}

<Option type="string" required="No (Android only)">

Aktivitet att vänta på vid appstart. Om den inte anges används appens huvud-/startaktivitet.

**Exempel:** `"com.example.app.MainActivity"`

</Option>
### Alternativ för sessionstillstånd {#session-state-options}

#### `noReset` {#noreset}

<Option type="boolean" required="No">

Bevara apptillståndet mellan sessioner. När `true`:
-   Appdata bevaras (inloggningsstatus, inställningar osv.)
-   Sessionen **kopplas från** i stället för att stängas (appen fortsätter köras)
-   Kan användas utan `appPath` för att ansluta till en app som redan körs

</Option>
#### `fullReset` {#fullreset}

<Option type="boolean" required="No">

Återställ appen helt före sessionen:
-   iOS: Avinstallerar och installerar om appen
-   Android: Rensar appdata och cache

Sätt `fullReset: false` tillsammans med `noReset: true` för att bevara apptillståndet helt.

</Option>
### Sessionstimeout {#session-timeout}

#### `newCommandTimeout` {#newcommandtimeout}

<Option type="number" default="300" required="No">

Hur länge (i sekunder) Appium väntar på ett nytt kommando innan sessionen avslutas. Öka för längre felsökningssessioner.

</Option>
### Automatisk hantering {#automatic-handling}

#### `autoGrantPermissions` {#autograntpermissions}

<Option type="boolean" default="true" required="No">

Bevilja automatiskt appbehörigheter vid installation/start (kamera, mikrofon, plats osv.).

:::note Endast Android
Det här alternativet påverkar främst Android. iOS-behörigheter måste hanteras på annat sätt på grund av systembegränsningar.
:::

</Option>
#### `autoAcceptAlerts` {#autoacceptalerts}

<Option type="boolean" default="true" required="No">

Acceptera automatiskt systemvarningar (dialogrutor) under automatisering ("Tillåt notiser?" osv.).

</Option>
#### `autoDismissAlerts` {#autodismissalerts}

<Option type="boolean" default="false" required="No">

Avvisa systemvarningar i stället för att acceptera dem. Har företräde framför `autoAcceptAlerts` när `true`.

</Option>
### Anslutning till Appium-server {#appium-server-connection}

Åsidosätt anslutningen till Appium-servern per session med `appiumConfig`:

```js
start_session({
  platform: "ios",
  deviceName: "iPhone 16",
  appPath: "/path/to/app.app",
  appiumConfig: { host: "192.168.1.100", port: 4724, path: "/wd/hub" }
})
```

#### `appiumConfig` {#appiumconfig}

<Option type={`{ host?: string; port?: number; path?: string; protocol?: string }`} required="No">

Anslutning till Appium-servern. Standard är miljövariablerna `APPIUM_*`, eller `{ host: "127.0.0.1", port: 4723, path: "/" }` när de inte är satta.

</Option>
## Sessionsalternativ för Electron {#electron-session-options}

Alternativ för sessioner med `platform: "electron"`. Electron körs endast lokalt (`provider: "local"`), och servern hanterar dess livscykel: Electron-sessioner kan inte anslutas till, och `close_session` kan inte koppla från dem.

Peka sessionen mot appen med `electronRootDir`, eller med `capabilities` som innehåller `wdio:electronServiceOptions` med `appBinaryPath` eller `appEntryPoint`.

### `electronRootDir` {#electronrootdir}

<Option type="string" required="Conditional">

Projektrot som används för att hitta Electron Builder- eller Forge-konfigurationen. Krävs om inte `capabilities` anger `wdio:electronServiceOptions` med `appBinaryPath` eller `appEntryPoint`.

</Option>
### `electronDeeplinkScheme` {#electrondeeplinkscheme}

<Option type="string" required="No">

URI-schema utan kolon (till exempel `myapp`) som `trigger_electron_deeplink` använder. Lagras med gemener.

</Option>
## Alternativ för molnleverantörer {#cloud-provider-options}

### Autentiseringsuppgifter {#credentials}

Varje molnleverantör kräver sina egna miljövariabler:

| Leverantör   | Variabel för användarnamn    | Variabel för åtkomstnyckel |
| ------------ | ---------------------------- | -------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY`  |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`         |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`        |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`        |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (värd) | `DIGITALAI_ACCESS_KEY`     |

Sätt dessa innan du startar MCP-servern.

### `region` {#region}

<Option type={`"us-west-1" | "eu-central-1" | "apac-southeast-1"`} default={`"eu-central-1"`} required="No">

Region för Sauce Labs datacenter. Ignoreras för andra leverantörer.

</Option>
### `tunnel` {#tunnel}

<Option type={`boolean | "external"`} default="false" required="No">

Aktivera lokal tunnelroutning för sessioner hos molnleverantörer (åtkomst till localhost, stagingmiljöer, interna tjänster). Endast BrowserStack, Sauce Labs, TestMu och TestingBot startar tunnlar; Digital.ai saknar tunnelstöd, så flaggan har ingen effekt där.

-   `true` — Startar tunneln automatiskt före sessionen och stoppar den vid stängning
-   `"external"` — Tunneln körs redan externt; sätter endast leverantörsspecifika flaggor

Innan du använder `true`, läs leverantörens local-binary-resurs (`wdio://browserstack/local-binary`, `wdio://saucelabs/local-binary`, `wdio://testmu/local-binary` eller `wdio://testingbot/local-binary`) för installationsinstruktioner specifika för ditt operativsystem och din arkitektur.

</Option>
### `tunnelName` {#tunnelname}

<Option type="string" required="No">

Tunnelns identifierarnamn. Krävs när `tunnel: "external"` för att matcha den körande tunneln. När `tunnel: true` genereras ett unikt namn automatiskt om inget anges.

</Option>
### `reporting` {#reporting}

<Option type={`{ project?: string; build?: string; session?: string }`} required="No">

Sessionsetiketter hos molnleverantören som visas i leverantörens instrumentpanel. Fungerar identiskt för BrowserStack, Sauce Labs, TestMu och TestingBot. Digital.ai använder sessionsetiketten, eller projektetiketten om ingen är satt, som testnamn; `build` skickas inte.

</Option>
### `trace` {#trace}

<Option type="boolean" default="false" required="No">

Aktivera spårningsinspelning. När sessionen stängs, eller när ett senare `start_session` ersätter den, skriver servern en Playwright-kompatibel zip-fil till `.trace/` i arbetskatalogen, med namnet `<timestamp>-<id8>.zip`. `<timestamp>` är ISO-tiden där `:` och `.` ersatts med `-`, och `<id8>` är de första åtta tecknen i sessions-ID:t. Se [Visa spårningar](#viewing-traces).

</Option>
## Alternativ för elementdetektering {#element-detection-options}

Alternativ för verktyget `get_elements`.

### `inViewportOnly` {#inviewportonly}

<Option type="boolean" default="false" required="No">

Returnera endast element som är synliga i den aktuella vyn. Sätt till `true` för att minska resultaten på långa sidor.

</Option>
### `includeContainers` {#includecontainers}

<Option type="boolean" default="false" required="No">

Inkludera container-/layoutelement i resultaten:

**Android-containrar:** `ViewGroup`, `FrameLayout`, `LinearLayout`, `RelativeLayout`, `ConstraintLayout`, `ScrollView`, `RecyclerView`

**iOS-containrar:** `View`, `StackView`, `CollectionView`, `ScrollView`, `TableView`

</Option>
### `includeBounds` {#includebounds}

<Option type="boolean" default="false" required="No">

Inkludera elementens begränsningsrutekoordinater (x, y, bredd, höjd) i svaret.

</Option>
### Paginering {#pagination}

#### `limit` {#limit}

<Option type="number" default="0 (unlimited)" required="No">

Maximalt antal element att returnera.

</Option>
#### `offset` {#offset}

<Option type="number" default="0" required="No">

Antal element att hoppa över innan resultat returneras.

**Exempel:** Hämta element 21–40:
```text
Get elements with limit 20 and offset 20
```

</Option>
## Alternativ för tillgänglighetsträd {#accessibility-tree-options}

Alternativ för verktyget `get_accessibility_tree`, som endast listas för Electron-sessioner. Webbläsare använder `snapshot`.

### `limit` {#limit-1}

<Option type="number" default="0 (unlimited)" required="No">

Maximalt antal noder att returnera.

</Option>
### `offset` {#offset-1}

<Option type="number" default="0" required="No">

Antal noder att hoppa över för paginering.

</Option>
### `roles` {#roles}

<Option type="string[]" default="All roles" required="No">

Filtrera på specifika tillgänglighetsroller.

**Vanliga roller:** `button`, `link`, `textbox`, `checkbox`, `radio`, `heading`, `img`, `listitem`

**Exempel:** Hämta endast knappar och länkar:
```text
Get accessibility tree filtered to button and link roles
```

</Option>
## Skärmdump {#screenshot}

Verktyget `get_screenshot` tar inga parametrar. Skärmdumpar bearbetas automatiskt:

| Optimering      | Värde    | Beskrivning                                          |
| --------------- | -------- | ---------------------------------------------------- |
| Max dimension   | 2000px   | Bilder större än 2000px skalas ned                   |
| Max filstorlek  | 1MB      | Bilder komprimeras för att hålla sig under 1MB       |
| Format          | PNG/JPEG | PNG med maximal komprimering; JPEG vid behov för storlek |

## Visa spårningar {#viewing-traces}

`wdio-show-trace` är en bin i paketet `@wdio/mcp`. Den serverar en spårnings-zip på en lokal port och öppnar den i spårningsvisaren på [player.vibium.dev](https://player.vibium.dev).

```sh
# Newest zip in ./.trace
npx -p @wdio/mcp wdio-show-trace

# A specific zip
npx -p @wdio/mcp wdio-show-trace path/to/trace.zip
```

Utan sökväg öppnas den senaste `.zip`-filen i `./.trace` baserat på ändringstid. Tryck Ctrl+C för att stoppa servern.

## Sessionsbeteende {#session-behavior}

### Sessionstyper {#session-types}

| Typ        | Beskrivning           | Automatisk frånkoppling                  |
| ---------- | --------------------- | ---------------------------------------- |
| `browser`  | Webbläsarsession      | Nej                                      |
| `electron` | Electron-appsession   | Nej                                      |
| `ios`      | iOS-appsession        | Ja (om `noReset: true` eller ingen `appPath`) |
| `android`  | Android-appsession    | Ja (om `noReset: true` eller ingen `appPath`) |

### Namngivna sessioner {#named-sessions}

Servern kan köra flera sessioner samtidigt. Varje session har ett sessions-ID, och den kan även ha ett namn.

-   Ge en session ett `name` i `start_session` eller `attach_session`. Namn måste vara unika bland aktiva sessioner.
-   `onExisting: "close"` (standard) ersätter den aktiva sessionen. `onExisting: "keep"` låter befintliga sessioner fortsätta köras. En behållen session blir inte standard när en sådan redan finns, så rikta in dig på den via namn.
-   Skicka `session` (ett namn eller ett sessions-ID) till valfritt verktyg för att rikta in dig på den sessionen. Utan det agerar verktyget på standardsessionen.
-   Resultat från ett riktat anrop, eller från valfritt anrop medan mer än en session är aktiv, börjar med `[session: <name> (<id8>)]`. Namnlösa sessioner visar `[session: <id8>]`.
-   Ett verktyg som inte gäller för en sessions plattform returnerar ett fel för den sessionen.
-   Namn finns bara kvar medan serverprocessen körs.

```js
start_session({ name: "shop", platform: "browser", browser: "chrome", navigationUrl: "https://example.com" })
start_session({ name: "admin", onExisting: "keep", platform: "browser", browser: "firefox" })
snapshot({ session: "admin" })
```

### Koppla från vs stänga {#detach-vs-close}

| Åtgärd         | `detach: false` (Stäng)          | `detach: true` (Koppla från)                          |
| -------------- | -------------------------------- | ----------------------------------------------------- |
| Webbläsare     | Stänger webbläsaren helt         | Låter webbläsaren köras, kopplar från WebDriver       |
| Mobilapp       | Avslutar appen                   | Låter appen köras i nuvarande tillstånd               |
| Användningsfall | Rent blad inför nästa session   | Bevara tillstånd, manuell inspektion                  |

## Prestandaöverväganden {#performance-considerations}

### Webbläsarautomatisering {#browser-automation}

-   **Headless-läge** är snabbare men renderar inte visuella element
-   **Mindre fönsterstorlekar** minskar tiden för att ta skärmdumpar
-   **Elementdetektering** är optimerad med en enda skriptkörning
-   **Skärmdumpsoptimering** håller bilder under 1MB för effektiv bearbetning

### Mobilautomatisering {#mobile-automation}

-   **Tolkning av XML-sidkälla** använder endast 2 HTTP-anrop (jämfört med 600+ för traditionella elementförfrågningar)
-   **Accessibility ID-selektorer** är snabbast och mest tillförlitliga
-   **XPath-selektorer** är långsammast; använd endast som sista utväg
-   **Paginering** (`limit` och `offset`) minskar tokenanvändningen för skärmar med många element

### Tips för tokenanvändning {#token-usage-tips}

| Inställning                | Effekt                                                  |
| -------------------------- | ------------------------------------------------------- |
| `inViewportOnly: true`     | Filtrerar bort element utanför skärmen, minskar svarsstorleken |
| `includeContainers: false` | Exkluderar layoutelement (ViewGroup osv.)               |
| `includeBounds: false`     | Utelämnar x/y/bredd/höjd-data                           |
| `limit` med paginering     | Bearbeta element i omgångar i stället för alla på en gång |

## Konfiguration av Appium-server {#appium-server-setup}

Innan du använder mobilautomatisering, se till att Appium är korrekt konfigurerat.

### Grundläggande konfiguration {#basic-setup}

```sh
# Installera Appium globalt
npm install -g appium

# Installera drivrutiner
appium driver install xcuitest    # iOS
appium driver install uiautomator2  # Android

# Starta servern
appium
```

### Anpassad serverkonfiguration {#custom-server-configuration}

```sh
# Starta med anpassad värd och port
appium --address 0.0.0.0 --port 4724

# Starta med loggning
appium --log-level debug

# Starta med specifik bassökväg
appium --base-path /wd/hub
```

### Verifiera installationen {#verify-installation}

```sh
# Kontrollera installerade drivrutiner
appium driver list --installed

# Kontrollera Appium-version
appium --version

# Testa anslutningen
curl http://localhost:4723/status
```

## Felsökning av konfiguration {#troubleshooting-configuration}

### MCP-servern startar inte {#mcp-server-not-starting}

1. Verifiera att npm/npx är installerat: `npm --version`
2. Prova att köra manuellt: `npx @wdio/mcp`
3. Kontrollera din miljös loggar efter fel

### Problem med Appium-anslutning {#appium-connection-issues}

1. Verifiera att Appium körs: `curl http://localhost:4723/status`
2. Kontrollera att `appiumConfig` i `start_session` matchar Appium-serverns inställningar
3. Se till att brandväggen tillåter anslutningar på Appium-porten

### Sessionen startar inte {#session-wont-start}

1. **Webbläsare:** Se till att målwebbläsaren är installerad
2. **iOS:** Verifiera att Xcode och simulatorer är tillgängliga
3. **Android:** Kontrollera `ANDROID_HOME` och att emulatorn körs
4. Granska Appium-serverns loggar för detaljerade felmeddelanden

### Sessionstimeouts {#session-timeouts}

Om sessioner får timeout under felsökning:
1. Öka `newCommandTimeout` när sessionen startas
2. Använd `noReset: true` för att bevara tillstånd mellan sessioner
3. Använd `detach: true` vid stängning för att låta appen fortsätta köras