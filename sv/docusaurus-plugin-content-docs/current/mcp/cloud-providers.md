---
id: cloud-providers
title: Molnleverantörer
description: "Kör WebdriverIO MCP-webbläsar- och mobilsessioner på molnbaserade enhetsfarmer, inklusive inloggningsuppgifter, appuppladdningar, tunnlar och rapportering."
---

WebdriverIO MCP-servern har inbyggt stöd för att köra automatiseringssessioner för webbläsare och mobil på molnbaserade enhetsfarmer. Inga lokala drivrutiner, emulatorer eller simulatorer krävs. Fem molnleverantörer stöds:

- **BrowserStack** — [Automate](https://www.browserstack.com/automate) (webbläsare) och [App Automate](https://www.browserstack.com/app-automate) (mobilappar)
- **Sauce Labs** — [Sauce Labs](https://saucelabs.com) moln med riktiga enheter och virtuella webbläsare
- **TestMu AI (tidigare LambdaTest)** — [TestMu AI](https://www.testmuai.com) moln med riktiga enheter och webbläsare
- **TestingBot** — [TestingBot](https://testingbot.com) moln med riktiga enheter och webbläsarnät
- **Digital.ai Testing** — webbläsar- och mobilsessioner på din egen Digital.ai-molnvärd

Alla fem leverantörer delar samma arbetsflöde: ange inloggningsuppgifter, ladda eventuellt upp en mobilapp och anropa sedan `start_session` med leverantörens namn. Skillnader, som tunnelstöd och rapporteringsetiketter, listas under Leverantörsspecifika anteckningar. För alla andra W3C WebDriver-endpoints, se [Extern leverantör](#external-provider).

## Förutsättningar {#prerequisites}

Ange dina inloggningsuppgifter som miljövariabler innan du startar MCP-servern:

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

| Leverantör   | Variabel för användarnamn    | Variabel för åtkomstnyckel | Var den finns                                                           |
| ------------ | ---------------------------- | -------------------------- | ----------------------------------------------------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY`  | [Kontoinställningar](https://www.browserstack.com/accounts/settings)    |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`         | [Användarinställningar](https://app.saucelabs.com/user-settings)        |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`        | [Kontoinställningar](https://accounts.lambdatest.com/detail/profile)    |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`        | [Kontoinställningar](https://testingbot.com/membership)                 |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (värd) | `DIGITALAI_ACCESS_KEY`     | Ditt Digital.ai Testing-konto                                           |

## Webbläsarautomatisering {#browser-automation}

Kör en webbläsarsession hos valfri molnleverantör genom att ange `provider` i `start_session`:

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

Alla leverantörer stöder `browser`: `"chrome"`, `"firefox"`, `"edge"`, `"safari"`. Om du utelämnar `os` / `osVersion` använder leverantören rimliga standardvärden (vanligtvis senaste Linux för webbläsarsessioner).

### Värden för operativsystem {#operating-system-values}

`os` och `osVersion` skickas oförändrade till leverantören, så använd de namn som leverantörens API och dokumentation använder. Värdena är leverantörsspecifika och normaliseras inte mellan leverantörer:

| Leverantör   | macOS                                          | Windows                            |
| ------------ | ---------------------------------------------- | ---------------------------------- |
| BrowserStack | `os: "OS X"`, `osVersion: "Sequoia"`           | `os: "Windows"`, `osVersion: "11"` |
| Sauce Labs   | `os: "macOS"`, `osVersion: "15"`               | `os: "Windows"`, `osVersion: "11"` |
| TestMu       | `os: "macOS"`, `osVersion: "Sequoia"`          | `os: "Windows"`, `osVersion: "11"` |
| TestingBot   | `os: "SEQUOIA"`                                | `os: "WIN11"`                      |
| Digital.ai   | Använd de namn som ditt Digital.ai-moln listar | `os: "Windows"`, `osVersion: "11"` |

BrowserStack skickar `os` och `osVersion` som separata capabilities. Sauce Labs, TestMu, TestingBot och Digital.ai sammanfogar dem med ett mellanslag till ett plattformsnamn, så `macOS` och `15` blir `macOS 15`. En tom `osVersion` utelämnas.

### Sauce Labs-regioner {#sauce-labs-regions}

Sauce Labs stöder flera datacenterregioner. Ange parametern `region` i `start_session`:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  region: "us-west-1"
})
```

Värden som stöds: `"us-west-1"`, `"eu-central-1"` (standard), `"apac-southeast-1"`.

## Automatisering av mobilappar {#mobile-app-automation}

Mobilarbetsflödet har tre steg, identiska för alla leverantörer:

### Steg 1: Ladda upp din app {#step-1-upload-your-app}

```js
upload_app({ provider: "browserstack", path: "/absolute/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

Varje anrop returnerar en appreferens som du använder i `start_session`:
- BrowserStack: `bs://abc123...`
- Sauce Labs: `storage:filename=MyApp.ipa`
- TestMu: `lt://abc123...`
- TestingBot: den `tb://…` `app_url` som returneras av uppladdningen, används ordagrant
- Digital.ai: `cloud:<name>`

Du kan valfritt ange ett `customId` för stabila referenser mellan uppladdningar:

```js
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", customId: "MyApp-v2.1" })
```

För Sauce Labs, lägg till `region` som matchar din lagringsregion (standard `"eu-central-1"`).

### Steg 2: Lista tillgängliga appar {#step-2-list-available-apps}

```js
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

Valfria parametrar för alla leverantörer:
- `sortBy`: `"app_name"` eller `"uploaded_at"` (standard)
- `limit`: max antal resultat (standard 20)

BrowserStack stöder även `organizationWide: true` för att lista alla uppladdningar i organisationen. Sauce Labs accepterar `region`.

### Steg 3: Starta sessionen {#step-3-start-the-session}

Använd appreferensen från `upload_app`, eller ett `customId`:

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

## Lokal tunnel {#local-tunnel}

BrowserStack, Sauce Labs, TestMu och TestingBot stöder en lokal tunnel så att molnsessioner kan nå servrar på din maskin (localhost, stagingmiljöer, interna tjänster). Digital.ai har inget tunnelstöd, och `tunnel` har ingen effekt med `provider: "digitalai"` eller `provider: "external"`.

MCP-servern använder en **enhetlig `tunnel`-parameter** som fungerar identiskt för alla leverantörer:

### Automatiskt hanterad tunnel (rekommenderas) {#auto-managed-tunnel-recommended}

MCP-servern startar och stoppar tunneln automatiskt:

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  tunnel: true
})
```

Inför din första session med `tunnel: true` hanterar MCP-servern nedladdning och start av tunnelns binärfil. Om du vill verifiera konfigurationen manuellt kan du läsa leverantörens local-binary-resurs:

- `wdio://browserstack/local-binary`
- `wdio://saucelabs/local-binary`
- `wdio://testmu/local-binary`
- `wdio://testingbot/local-binary`

Tunneln stoppas automatiskt när du stänger sessionen.

### Extern tunnel {#external-tunnel}

Om du redan kör tunneln i en separat process:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  tunnel: "external",
  tunnelName: "my-sauce-tunnel"
})
```

`"external"` talar om för MCP-servern att en tunnel redan körs; den sätter lämpliga capability-flaggor men startar eller stoppar inte någon process. Ange `tunnelName` så att det matchar den körande tunneln.

### Manuell tunnelkonfiguration {#manual-tunnel-setup}

Om du föredrar att köra tunneln manuellt kan du läsa konfigurationsinstruktionerna från MCP-resursen för din leverantör och plattform. Till exempel:

```text
// Läs konfigurationsinstruktioner (från din AI-klient)
wdio://saucelabs/local-binary
wdio://testingbot/local-binary
```

Varje resurs returnerar nedladdnings-URL, plattformsspecifika kommandon och instruktioner för att köra som daemon.

## Rapportering {#reporting}

Märk sessioner med projekt-, bygg- och sessionsetiketter för leverantörens dashboard. Detta fungerar identiskt för BrowserStack, Sauce Labs, TestMu och TestingBot. Digital.ai använder sessionsetiketten, eller projektetiketten om ingen är angiven, som testnamn; `build` skickas inte.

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

Sessioner visas i leverantörens dashboard under angivet projekt och bygge:
- BrowserStack: [Automate-dashboard](https://automate.browserstack.com)
- Sauce Labs: [Testresultat](https://app.saucelabs.com/dashboard/builds)
- TestMu: [Automatiseringsdashboard](https://automation.lambdatest.com)
- TestingBot: [Testresultat](https://testingbot.com/members)

## Leverantörsspecifika anteckningar {#provider-specific-notes}

### BrowserStack {#browserstack}

- Webbläsarsessioner: `os` accepterar `"Windows"` eller `"OS X"`. Windows-versioner: `"10"`, `"11"`. macOS-versioner: `"Ventura"`, `"Sonoma"`, `"Sequoia"`.
- API för apphantering: `organizationWide: true` på `list_apps` listar alla teamets uppladdningar.

### Sauce Labs {#sauce-labs}

- **Regioner spelar roll.** Standardregionen är `eu-central-1`. Om ditt konto finns i en annan region, ange `region` på `start_session`, `list_apps` och `upload_app` så att den matchar.
- Mobilsessioner stöder `automationName` (`"XCUITest"` eller `"UiAutomator2"`); standardvärdena är rimliga per plattform.
- `SAUCE_REGION` ändrar endast regionen i startkommandot som returneras av `wdio://saucelabs/local-binary` (standard `eu-central-1`). Den anger inte regionen för `start_session`; skicka `region` för det.
- Sauce Connect-tunneln hanteras automatiskt via npm-paketet `saucelabs`. Ingen extern binärfil behövs för `tunnel: true`.

### TestMu {#testmu}

- Leverantörsnamnet är `"testmu"` i `start_session`, `list_apps` och `upload_app`.
- Webbläsarsessioner ansluter till `hub.lambdatest.com`; mobilsessioner ansluter till `mobile-hub.lambdatest.com`; detta hanteras automatiskt.
- Tunneln hanteras automatiskt via npm-paketet `@lambdatest/node-tunnel`.
- Hantering av mobilappar hämtar både Android- och iOS-appar via separata API-anrop och slår sedan samman resultaten.

### TestingBot {#testingbot}

- Leverantörsnamnet är `"testingbot"` i `start_session`, `list_apps` och `upload_app`.
- Både webbläsar- och mobilsessioner ansluter till `hub.testingbot.com` på port 443 (hanteras automatiskt).
- Inloggningsuppgifter använder `TESTINGBOT_KEY` och `TESTINGBOT_SECRET` (inte ett par av användarnamn/åtkomstnyckel som de andra leverantörerna).
- Tunneln hanteras automatiskt via npm-paketet `testingbot-tunnel-launcher` (kräver Java 11+).
- Ingen regionparameter — TestingBots hub är global.
- Läget för mobilwebbläsare/emulator stöds: ange `platform: "android"` eller `"ios"` med ett `browser`-namn (t.ex. `"chrome"`) i stället för `app`.

### Digital.ai {#digitalai}

- **Värd.** `DIGITALAI_CLOUD_URL` är din molnvärd. Ett schema, ett avslutande `/wd/hub` och avslutande snedstreck tas bort, så både `https://cloud.example.com` och `cloud.example.com` fungerar. Sessioner ansluter till `https://<host>/wd/hub` på port 443.
- **Inloggningsuppgifter.** Sessioner skickar `DIGITALAI_ACCESS_KEY` som capability för åtkomstnyckeln. `list_apps` och `upload_app` skickar den som en Bearer-token.
- **Webbläsarsessioner.** Capabilities är platta: `digitalai:accessKey`, `browserName` och `digitalai:osName`. `edge` skickas som `MicrosoftEdge`. `digitalai:osName` sammanfogar `os` och `osVersion`, så `os: "Windows"` med `osVersion: "11"` blir `Windows 11`. `digitalai:testName` kommer från `reporting.session`, med `reporting.project` som reserv.
- **Mobilsessioner.** Digital.ai-capabilities är nästlade under `digitalai:options` (`accessKey`, `testName`, `deviceQuery`). Leverantören sätter `platformName`, `appium:automationName` (`XCUITest` för iOS, `UiAutomator2` för Android, om du inte skickar `automationName`) och `appium:newCommandTimeout` (300 som standard). Appium-versionen anges i Digital.ai-projektet, inte i `start_session`.
- **Enheter.** Skicka `deviceQuery` för att rikta in dig på en enhet. Utan den bygger leverantören en fråga från `platformVersion` och `deviceName`, till exempel `@os='android' and @version='14' and @name='Pixel 7'`. Om ingen av dem anges skickas ingen fråga. Riktiga enheter matchas som standard; `deviceQuery: "@emulator='true'"` väljer en emulator.
- **Appar.** Skicka `app: "cloud:<name>"` från `upload_app` eller `list_apps`. Med `browser` angivet på en mobilplattform körs sessionen i mobilwebbläsarläge och ingen app behövs.
- **Appar och listning.** `list_apps` och `upload_app` stöder `provider: "digitalai"`. `organizationWide` och `region` gäller inte.
- **Ingen tunnel.** `tunnel` har ingen effekt med Digital.ai.
- **Rapportering.** Vid stängning markerar leverantören testet som Passed eller Failed i molnet. Om Digital.ai returnerar en rapport-URL visar `start_session` den som `Report: <url>`.
- **Stängning.** Sessioner kopplas aldrig från automatiskt; `close_session` avslutar dem.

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

## Extern leverantör {#external-provider}

`provider: "external"` kör en webbläsarsession på valfri W3C WebDriver-endpoint, till exempel ett Selenium Grid eller en fristående drivrutin. Servern ansluter till endpointen och skickar dina `capabilities`. Den startar, stoppar eller tunnlar ingenting.

```js
start_session({
  provider: "external",
  platform: "browser",
  browser: "firefox",
  webdriverConfig: { hostname: "grid.internal", port: 4444, path: "/wd/hub" }
})
```

- **Endpoint.** Standard är `http://127.0.0.1:4445/`. Varje `webdriverConfig`-fält faller tillbaka på sitt eget standardvärde: `protocol` `http`, `hostname` `127.0.0.1`, `port` `4445`, `path` `/`.
- **Webbläsare.** `browser` har standardvärdet `chrome`, som skickas som `browserName`.
- **Capabilities.** `capabilities` slås samman ovanpå standardvärdena, så dina värden har företräde.
- **Plattform.** Endast webbläsare. Förfrågningar för mobil och Electron returnerar ett fel.
- **Stängning.** `close_session` kopplar från som standard, så fjärrsessionen fortsätter att köras. Skicka `detach: false` för att avsluta den.