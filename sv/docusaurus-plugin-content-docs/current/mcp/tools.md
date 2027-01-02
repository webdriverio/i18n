---
id: tools
title: Verktyg
description: "Slå upp verktygen som WebdriverIO MCP-servern exponerar för sessioner, navigering, sidögonblicksbilder, elementinteraktion, Electron, mockning, skärmdumpar, gester och appens livscykel."
---

WebdriverIO MCP-servern exponerar 42 verktyg, ordnade efter funktion. Vilka av dem din klient ser beror på den aktiva sessionen och på vilka grupper du aktiverar, så läs [Verktygssynlighet](#tool-visibility) innan du räknar med att ett verktyg finns i listan. Varje avsnitt anger eventuella plattforms- eller gruppbegränsningar som gäller för dess verktyg.

Alla verktyg utom `start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs` och `enable_tools` tar också ett valfritt `session`-argument. Det anger en aktiv session, antingen med det `name` den startades med eller med dess sessions-ID, och du kan utelämna det för att använda standardsessionen. När du skickar `session`, eller när mer än en session är aktiv, börjar resultatet med en rad som `[session: admin (1a2b3c4d)]` så att du kan se vilken session som svarade. De sessionslösa verktygen tar inte `session`, eftersom de antingen skapar en session eller inte använder någon.

## Verktygssynlighet {#tool-visibility}

Varje verktygsdefinition skickas med varje modellförfrågan, så servern döljer verktyg som ännu inte kan användas. Tre saker avgör vad som listas.

**Plattform.** Vissa verktyg fungerar bara på vissa plattformar. De listas bara medan en session med matchande plattform är aktiv. När ingen session är aktiv gäller webbläsaruppsättningen. De plattformsbegränsade verktygen är:

| Plattform     | Verktyg                                                                                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `browser`     | `select_option`, `press_key`                                                                                                                                       |
| `electron`    | `execute_electron_script`, `trigger_electron_deeplink`, `get_accessibility_tree`, `get_elements`                                                                   |
| `ios`, `android` | `tap_element`, `swipe`, `drag_and_drop`, `switch_context`, `get_contexts`, `rotate_device`, `hide_keyboard`, `get_app_state`, `get_elements`                    |

Alla övriga verktyg listas på alla plattformar. `get_elements` listas inte i webbläsarsessioner, så läs resursen `wdio://session/current/elements` där i stället. Att anropa ett verktyg som inte gäller för den aktiva sessionen returnerar ett fel i stället för att köras.

**Grupper.** Verktyg som agenter sällan behöver är dolda tills deras grupp aktiveras med `enable_tools`. En grupps verktyg måste fortfarande matcha den aktuella plattformen för att visas.

| Grupp        | Verktyg                                                  | Omfattar                                                                                |
| ------------ | -------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `mocks`      | `mock`, `get_mock_calls`, `manage_mock`                  | Mocka nätverksförfrågningar eller Electron-API:er                                       |
| `cookies`    | `get_cookies`, `set_cookie`, `delete_cookies`            | Läsa, sätta och ta bort cookies                                                         |
| `device`     | `emulate_device`, `set_geolocation`                      | Emulera en telefon eller surfplatta, fejka positionen                                   |
| `extensions` | `open_web_extension`                                     | Installera och öppna ett webbläsartillägg                                               |
| `attach`     | `launch_chrome`, `attach_session`                        | Starta Chrome med fjärrfelsökning, anslut till en körande WebDriver- eller Appium-session |
| `elements`   | `get_elements`                                           | Rå elementlista med gränser                                                             |
| `cloud-apps` | `list_apps`, `upload_app`                                | Ladda upp och lista mobilappar på BrowserStack, Sauce Labs, TestMu, TestingBot och Digital.ai |

**Allt från början.** Vissa klienter ignorerar aviseringar om ändringar i verktygslistan. För dem, sätt `WDIO_MCP_TOOLS=all` i serverns miljö. Alla verktyg listas då från början, och plattforms- och gruppreglerna ovan döljer inte längre något. I detta läge registreras `enable_tools` inte alls, så servern exponerar 41 verktyg i stället för 42. Anrop till ett verktyg som inte gäller för den aktiva sessionen returnerar fortfarande ett fel.

### `enable_tools` {#enable_tools}

Lägger till verktygen från en eller flera grupper i listan. De aktiverade grupperna förblir aktiverade under resten av serverprocessen, och verktygen visas direkt i klienter som respekterar ändringar i verktygslistan. Skrivskyddat och sessionslöst.

| Parameter | Typ                                                                                               | Obligatorisk | Beskrivning                                            |
| --------- | ------------------------------------------------------------------------------------------------- | ------------ | ------------------------------------------------------ |
| `groups`  | array av `"mocks" \| "cookies" \| "device" \| "extensions" \| "attach" \| "elements" \| "cloud-apps"` | ✓            | Grupper att aktivera. Ange minst en.                   |

Resultatet namnger de verktyg som lades till. Om inget av verktygen i de begärda grupperna gäller för den aktuella sessionen anges det i stället, till exempel när du aktiverar `elements` i en webbläsarsession.

```js
// Mockar och cookies, för en webbläsarsession
enable_tools({ groups: ["mocks", "cookies"] })
```

## Sessionshantering {#session-management}

### `start_session` {#start_session}

Startar en session för en webbläsare, en Electron-app eller en mobilapp. Som standard stängs den aktiva sessionen först. Med `onExisting: "keep"` körs den nya sessionen parallellt med de sessioner som redan är aktiva, och du riktar dig till den via `name` med argumentet `session`. Webbläsare körs headless i 1280×800 som standard; ange `navigationUrl` för att öppna en sida direkt.

| Parameter              | Typ                                                                                                    | Obligatorisk | Standard         | Beskrivning                                                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------ | ------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`                 | string                                                                                                 | —            | —                | Namn på denna session, unikt bland aktiva sessioner. Rikta dig till den från andra verktyg med `session: <name>`                                             |
| `onExisting`           | `"close" \| "keep"`                                                                                    | —            | `"close"`        | `close` ersätter den aktiva sessionen. `keep` kör den nya sessionen parallellt med de befintliga och gör den inte till standard                              |
| `platform`             | `"browser" \| "electron" \| "ios" \| "android"`                                                        | ✓            | —                | Sessionens plattform                                                                                                                                         |
| `provider`             | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"`    | —            | `"local"`        | Sessionsleverantör. Molnleverantörer läser inloggningsuppgifter från miljön. `external` ansluter till en W3C WebDriver-slutpunkt som anges med `webdriverConfig` |
| `browser`              | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                          | endast webbläsare | —           | Webbläsare att starta                                                                                                                                        |
| `browserVersion`       | string                                                                                                 | —            | —                | Webbläsarversion hos molnleverantörer; Electron-version i `electron`-sessioner                                                                               |
| `os`                   | string                                                                                                 | —            | —                | Operativsystem (endast molnleverantörer). Leverantörsspecifikt; se [Cloud Providers](./cloud-providers#operating-system-values)                              |
| `osVersion`            | string                                                                                                 | —            | —                | OS-version (endast molnleverantörer). Leverantörsspecifik; se [Cloud Providers](./cloud-providers#operating-system-values)                                   |
| `headless`             | boolean                                                                                                | —            | `true`           | Kör webbläsaren headless                                                                                                                                     |
| `windowWidth`          | number                                                                                                 | —            | `1280`           | Webbläsarfönstrets bredd (400–3840)                                                                                                                          |
| `windowHeight`         | number                                                                                                 | —            | `800`            | Webbläsarfönstrets höjd (400–2160)                                                                                                                           |
| `navigationUrl`        | string                                                                                                 | —            | —                | URL att öppna efter start                                                                                                                                    |
| `electronRootDir`      | string                                                                                                 | villkorlig   | —                | Projektroten för Electron-appen, används för att hitta Electron Builder- eller Forge-konfiguration. Electron-sessioner behöver detta eller `capabilities["wdio:electronServiceOptions"].appBinaryPath` / `.appEntryPoint` |
| `electronDeeplinkScheme` | string                                                                                               | —            | —                | URI-schema utan kolon, till exempel `"myapp"`. Krävs innan `trigger_electron_deeplink` kan köras. Lagras med gemener                                         |
| `deviceName`           | string                                                                                                 | endast mobil | —                | Namn på enhet, emulator eller simulator                                                                                                                      |
| `deviceQuery`          | string                                                                                                 | —            | —                | Digital.ai-fråga för mobilenhet                                                                                                                              |
| `platformVersion`      | string                                                                                                 | —            | —                | Mobil OS-version (t.ex. `"17.0"`, `"14"`)                                                                                                                    |
| `appPath`              | string                                                                                                 | —            | —                | Lokal `.app`, `.apk` eller `.ipa` att installera                                                                                                             |
| `app`                  | string                                                                                                 | —            | —                | Moln-app-URL från `upload_app`: `bs://…` (BrowserStack), `storage:filename=…` (Sauce Labs), `lt://…` (TestMu), `tb://…` (TestingBot) eller `cloud:<name>` (Digital.ai) |
| `automationName`       | `"XCUITest" \| "UiAutomator2"`                                                                         | —            | —                | Automationsdrivrutin (endast mobil)                                                                                                                          |
| `autoGrantPermissions` | boolean                                                                                                | —            | `true`           | Bevilja appbehörigheter automatiskt (endast mobil)                                                                                                           |
| `autoAcceptAlerts`     | boolean                                                                                                | —            | `true`           | Acceptera varningar automatiskt (endast mobil)                                                                                                               |
| `autoDismissAlerts`    | boolean                                                                                                | —            | —                | Avvisa varningar automatiskt (endast mobil)                                                                                                                  |
| `appWaitActivity`      | string                                                                                                 | —            | —                | Android-aktivitet att vänta på vid start                                                                                                                     |
| `udid`                 | string                                                                                                 | —            | —                | UDID för riktig iOS-enhet                                                                                                                                    |
| `noReset`              | boolean                                                                                                | —            | —                | Bevara appdata mellan sessioner                                                                                                                              |
| `fullReset`            | boolean                                                                                                | —            | —                | Avinstallera appen före och efter sessionen                                                                                                                  |
| `newCommandTimeout`    | number                                                                                                 | —            | `300`            | Timeout för Appium-kommandon (sekunder)                                                                                                                      |
| `attach`               | boolean                                                                                                | —            | `false`          | Anslut till en körande Chrome via CDP med `attachConfig`. Kör `launch_chrome` först                                                                          |
| `attachConfig`         | object                                                                                                 | —            | `{ port: 9222, host: "localhost" }` | CDP-anslutning. Saknade nycklar faller tillbaka på dessa standardvärden                                                                   |
| `webdriverConfig`      | object                                                                                                 | endast `external` | `{ protocol: "http", hostname: "127.0.0.1", port: 4445, path: "/" }` | W3C WebDriver-slutpunkt för `provider: "external"`. Saknade nycklar faller tillbaka på dessa standardvärden |
| `appiumConfig`         | object                                                                                                 | —            | —                | Lokal Appium-server: `{ host, port, path, protocol }`                                                                                                        |
| `tunnel`               | `boolean \| "external"`                                                                                | —            | `false`          | Molnleverantörer. `true` startar en tunnel, `"external"` använder en som redan körs                                                                          |
| `tunnelName`           | string                                                                                                 | —            | —                | Tunnelns identifierande namn                                                                                                                                 |
| `reporting`            | object                                                                                                 | —            | —                | Rapporteringsetiketter för molnleverantör: `{ project, build, session }`                                                                                     |
| `trace`                | boolean                                                                                                | —            | `false`          | Spara en Playwright-kompatibel trace-zip i `.trace/` vid `close_session`                                                                                     |
| `networkLogs`          | `"none" \| "failures" \| "all"`                                                                        | —            | `"none"`         | Insamling av prestandaloggar för lokal Chromium. Standardvärdet hämtas från `WDIO_MCP_NETWORK_LOGS` när den är satt                                          |
| `region`               | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                                  | —            | `"eu-central-1"` | Sauce Labs datacenterregion                                                                                                                                  |
| `capabilities`         | object                                                                                                 | —            | —                | Ytterligare råa capabilities att slå samman, t.ex. `"wdio:electronServiceOptions"`                                                                           |

```js
// Lokal Chrome-webbläsare
start_session({ platform: "browser", browser: "chrome" })

// En namngiven webbläsarsession som körs parallellt med den aktiva
start_session({ platform: "browser", browser: "chrome", name: "admin", onExisting: "keep" })

// Webbläsarsession med WebDriver BiDi, krävs för mockar, emulate_device och open_web_extension
start_session({ platform: "browser", browser: "chrome", capabilities: { webSocketUrl: true } })

// Electron-app, med ett deeplink-schema för trigger_electron_deeplink
start_session({ platform: "electron", electronRootDir: "/path/to/app", electronDeeplinkScheme: "myapp" })

// iOS-simulator
start_session({ platform: "ios", deviceName: "iPhone 16", platformVersion: "18.0", appPath: "/path/to/app.app" })

// BrowserStack Android
start_session({ platform: "android", provider: "browserstack", deviceName: "Samsung Galaxy S24", app: "bs://abc123" })

// Sauce Labs iOS
start_session({ platform: "ios", provider: "saucelabs", deviceName: "iPhone 15", platformVersion: "17.0", app: "storage:filename=MyApp.ipa" })

// TestMu-webbläsare
start_session({ platform: "browser", provider: "testmu", browser: "chrome", os: "Windows", osVersion: "11" })

// TestingBot-webbläsare
start_session({ platform: "browser", provider: "testingbot", browser: "chrome", os: "Windows", osVersion: "11" })

// Digital.ai Android
start_session({ platform: "android", provider: "digitalai", app: "cloud:<name>" })

// Molnleverantör med tunnel
start_session({ platform: "browser", provider: "browserstack", browser: "chrome", tunnel: true })

// Anslut till befintlig Chrome (efter launch_chrome; gruppen attach måste vara aktiverad)
start_session({ platform: "browser", browser: "chrome", attach: true })
```

---

### `attach_session` {#attach_session}

Ansluter till en befintlig fjärrsession för WebDriver eller Appium via ID, utan att skapa en ny session. Den stänger den aktiva sessionen om du inte anger `onExisting: "keep"`. Om endast `name` anges, utan `sessionId`, letar den upp en session som redan är aktiv under det namnet. Namn gäller inom denna serverprocess. En externt hanterad session kopplas som standard från i stället för att avslutas när den stängs. Sessionslöst och dolt tills `enable_tools({ groups: ["attach"] })`. Electron-sessioner kan inte anslutas.

| Parameter       | Typ                                                                                            | Obligatorisk | Standard  | Beskrivning                                                                                                                                  |
| --------------- | ---------------------------------------------------------------------------------------------- | ------------ | --------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `sessionId`     | string                                                                                         | —            | —         | ID för befintlig fjärrsession för WebDriver eller Appium. Krävs om du inte bara letar upp en aktiv session via `name`                        |
| `name`          | string                                                                                         | —            | —         | Namn att registrera sessionen under, eller namnet på en aktiv session att leta upp när `sessionId` utelämnas                                 |
| `onExisting`    | `"close" \| "keep"`                                                                            | —            | `"close"` | `close` ersätter den aktiva sessionen. `keep` kör den anslutna sessionen parallellt med de befintliga                                        |
| `provider`      | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"` | —            | `"local"` | Leverantör som är värd för den befintliga sessionen. Använd `"external"` för en anpassad W3C WebDriver-slutpunkt                           |
| `platform`      | `"browser" \| "ios" \| "android"`                                                              | med `sessionId` | —      | Den befintliga sessionens plattform                                                                                                          |
| `browser`       | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                  | —            | `"chrome"` | Webbläsare för lokal kommandoregistrering (endast webbläsarplattform)                                                                       |
| `automationName` | `"XCUITest" \| "UiAutomator2"`                                                                | —            | —         | Appium-automationsdrivrutin för lokal kommandoregistrering (endast mobil)                                                                    |
| `webdriverConfig` | object                                                                                        | —            | `{ hostname: "127.0.0.1", port: 4445, path: "/", protocol: "http" }` | W3C WebDriver-slutpunkt, med `provider: "external"`                                         |
| `appiumConfig`  | object                                                                                         | —            | —         | Anslutning till Appium-server (endast lokal leverantör): `{ host, port, path, protocol }`                                                    |
| `region`        | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                          | —            | `"eu-central-1"` | Sauce Labs-region, med `provider: "saucelabs"`                                                                                        |
| `trace`         | boolean                                                                                        | —            | `false`   | Spela in en trace för efterföljande kommandon, sparas i `.trace/` vid `close_session`                                                        |
| `capabilities`  | object                                                                                         | —            | —         | Capabilities som används för att registrera rätt webbläsar- eller Appium-kommandouppsättning lokalt. De skickas inte till fjärrslutpunkten   |

```js
// Anslut till en session som redan körs på en lokal Appium-server
attach_session({ sessionId: "abc123", platform: "android", automationName: "UiAutomator2", name: "device" })

// Leta upp en session som redan är aktiv under ett namn
attach_session({ name: "device" })
```

---

### `close_session` {#close_session}

Stänger eller kopplar från den aktuella sessionen.

| Parameter | Typ     | Obligatorisk | Standard | Beskrivning                                                    |
| --------- | ------- | ------------ | -------- | -------------------------------------------------------------- |
| `detach`  | boolean | —            | `false`  | Koppla från utan att avsluta (bevarar apptillstånd på Appium)  |

Sessioner som startats med `noReset: true` kopplas som standard från automatiskt.

---

### `launch_chrome` {#launch_chrome}

Förbereder en Chrome-instans med fjärrfelsökning aktiverad så att `start_session({ attach: true })` kan ansluta. Sessionslöst och dolt tills `enable_tools({ groups: ["attach"] })`. Två lägen:

- `newInstance` (standard): öppnar Chrome parallellt med din befintliga med en separat profilkatalog; din nuvarande session påverkas inte.
- `freshSession`: startar Chrome med en tom profil (inga cookies, inga inloggningar). Använd `copyProfileFiles: true` för att ta med cookies och inloggningar.

| Parameter          | Typ                               | Obligatorisk | Standard        | Beskrivning                                                          |
| ------------------ | --------------------------------- | ------------ | --------------- | -------------------------------------------------------------------- |
| `port`             | number                            | —            | `9222`          | Port för fjärrfelsökning                                             |
| `mode`             | `"newInstance" \| "freshSession"` | —            | `"newInstance"` | Startläge                                                            |
| `copyProfileFiles` | boolean                           | —            | `false`         | Kopiera Chromes standardprofil (cookies, inloggningar) till felsökningssessionen |

När detta verktyg lyckats, anropa `start_session({ platform: "browser", browser: "chrome", attach: true })`.

## Navigering och flikar {#navigation--tabs}

### `navigate` {#navigate}

Läser in en URL i den aktuella fliken och väntar på sidans load-händelse. Återställer sidans tillstånd (DOM, JS-körmiljö). **Endast webbläsare.**

| Parameter | Typ    | Obligatorisk | Beskrivning            |
| --------- | ------ | ------------ | ---------------------- |
| `url`     | string | ✓            | URL att navigera till  |

---

### `get_tabs` {#get_tabs}

Listar alla webbläsarflikar med handle, titel, URL och vilken som är aktiv. Använd före `switch_tab` för att hitta mål-handle. **Endast webbläsare.**

Inga parametrar.

---

### `switch_tab` {#switch_tab}

Fokuserar en webbläsarflik via fönster-handle eller 0-baserat index. Alla efterföljande verktygsanrop verkar på den nyligen aktiva fliken. **Endast webbläsare.**

| Parameter | Typ    | Obligatorisk | Beskrivning                      |
| --------- | ------ | ------------ | -------------------------------- |
| `handle`  | string | —            | Fönster-handle att växla till    |
| `index`   | number | —            | 0-baserat flikindex (≥ 0)        |

Ange antingen `handle` eller `index`. Hämta handles från `get_tabs` eller `wdio://session/current/tabs`.

---

### `switch_frame` {#switch_frame}

Växlar WebDriver-ramkontexten in i en iframe via CSS/XPath-selektor, eller tillbaka till toppnivån om selektorn utelämnas. Ändringarna kvarstår; alla efterföljande anrop till `click_element`, `set_value` och `get_elements` verkar inom den växlade ramen tills du växlar tillbaka. Väntar upp till 5 s på iframen. **Endast webbläsare.**

| Parameter  | Typ    | Obligatorisk | Beskrivning                                                                                  |
| ---------- | ------ | ------------ | -------------------------------------------------------------------------------------------- |
| `selector` | string | —            | CSS/XPath-selektor för iframe-elementet. Utelämna för att växla tillbaka till toppnivåramen. |

```js
// Växla in i en iframe
switch_frame({ selector: "#my-iframe" })

// Interagera med element inuti iframen
click_element({ selector: "button.submit" })

// Växla tillbaka till toppnivån
switch_frame()
```

## Elementinteraktion {#element-interaction}

### `click_element` {#click_element}

Klickar på ett element. På webbsidor listar resultatet vad som ändrades: nya element med refs, eller den nya sidan. I appar gör det inte det, så ta en ögonblicksbild för att se den nya skärmen. Flera steg i följd hör hemma i ett enda `perform_actions`-anrop.

| Parameter  | Typ    | Obligatorisk | Standard | Beskrivning                                                                                             |
| ---------- | ------ | ------------ | -------- | ------------------------------------------------------------------------------------------------------- |
| `selector` | string | ✓            | —        | Ref från `snapshot` (t.ex. `e12`), eller en CSS-, XPath-, `button=Exact text`- eller `a*=Partial text`-selektor |

---

### `set_value` {#set_value}

Ersätter texten i ett input- eller textarea-element. På webbsidor listar resultatet vad som ändrades. I appar gör det inte det, så ta en ögonblicksbild för att se den nya skärmen. För att fylla i flera fält, eller fylla i och sedan klicka, använd ett enda `perform_actions`-anrop.

| Parameter  | Typ    | Obligatorisk | Standard | Beskrivning                                                                                             |
| ---------- | ------ | ------------ | -------- | ------------------------------------------------------------------------------------------------------- |
| `selector` | string | ✓            | —        | Ref från `snapshot` (t.ex. `e12`), eller en CSS-, XPath-, `button=Exact text`- eller `a*=Partial text`-selektor |
| `value`    | string | ✓            | —        | Text att skriva in i elementet                                                                          |

---

### `select_option` {#select_option}

Väljer ett alternativ i en `<select>` utifrån dess text. Resultatet listar vad som ändrades på sidan. **Endast webbläsare.**

| Parameter  | Typ    | Obligatorisk | Beskrivning                                                         |
| ---------- | ------ | ------------ | ------------------------------------------------------------------- |
| `selector` | string | ✓            | Ref från `snapshot` (t.ex. `e12`), eller en selektor för `<select>` |
| `value`    | string | ✓            | Text för alternativet som ska väljas                                |

---

### `press_key` {#press_key}

Trycker på en tangent eller kombination i det fokuserade elementet, till exempel `Enter`, `Tab`, `Escape` eller `Control+a`. Resultatet listar vad som ändrades på sidan. **Endast webbläsare.**

| Parameter | Typ     | Obligatorisk | Standard | Beskrivning                                                        |
| --------- | ------- | ------------ | -------- | ------------------------------------------------------------------ |
| `keys`    | string  | ✓            | —        | Tangent eller kombination                                          |
| `times`   | number  | —            | —        | Tryck så här många gånger, t.ex. för att flytta ett reglage (1–100) |

---

### `perform_actions` {#perform_actions}

Kör flera åtgärder i ett anrop, till exempel att fylla i ett formulär och sedan skicka det, på sidan eller appskärmen. På webbsidor returneras vad varje steg ändrade. Lägg alla steg i en sekvens i ett enda anrop i stället för att skicka ett verktygsanrop per steg.

Varje post i `actions` anger ett av dessa `action`-värden: `click`, `fill`, `select`, `check`, `uncheck` eller `press`. `value` är texten för `fill`, alternativet för `select` och tangenterna för `press`. `times` gäller endast `press`.

Körningen stoppar vid första fel, när ett steg läser in en ny sida, eller före ett tangenttryck som följer på en click, select, check eller uncheck som ändrade sidan. Fortsätt med refs från det nya resultatet. Steg som den aktuella sessionen inte stöder avvisas innan något steg körs.

| Parameter           | Typ      | Obligatorisk | Standard | Beskrivning                                                                 |
| ------------------- | -------- | ------------ | -------- | --------------------------------------------------------------------------- |
| `actions`           | object[] | ✓            | —        | Steg att köra i ordning. Minst ett                                          |
| `actions[].action`  | string   | ✓            | —        | `"click" \| "fill" \| "select" \| "check" \| "uncheck" \| "press"`          |
| `actions[].selector` | string  | —            | —        | Ref (t.ex. `e12`) eller selektor. Används inte av `press`                   |
| `actions[].value`   | string   | —            | —        | Text för `fill`, alternativ för `select`, tangenter för `press`             |
| `actions[].times`   | number   | —            | —        | Endast `press`: antal upprepningar (1–100)                                  |

```js
perform_actions({ actions: [
  { action: "fill", selector: "e4", value: "ada@example.com" },
  { action: "fill", selector: "e5", value: "correct horse" },
  { action: "click", selector: "e6" },
] })
```

---

### `scroll` {#scroll}

Scrollar sidan ett antal pixlar. **Endast webbläsare.** För mobil, använd `swipe`.

| Parameter   | Typ              | Obligatorisk | Standard | Beskrivning           |
| ----------- | ---------------- | ------------ | -------- | --------------------- |
| `direction` | `"up" \| "down"` | ✓            | —        | Scrollriktning        |
| `pixels`    | number           | —            | `500`    | Pixlar att scrolla    |

## Elementanalys {#element-analysis}

### `snapshot` {#snapshot}

Returnerar sidan eller appskärmen som ett tillgänglighetsträd med refs, till exempel `button "Save" [ref=e3]`. Detta är det primära sättet att läsa en sida: ta en ögonblicksbild och skicka sedan en ref som `e12` till `click_element`, `set_value`, `select_option` eller `perform_actions`. Refs från det senaste resultatet förblir giltiga tills sidan ändras.

Som standard listar ögonblicksbilden endast interaktiva element och utelämnar vanlig text. Ange `full: true` för att inkludera text. Ange `find` för att endast returnera de delar av sidan som innehåller texten, med sina refs. Ange `viewport: true` för att begränsa ögonblicksbilden till det som syns på skärmen. `find` kan inte kombineras med `viewport`. Ögonblicksbilder begränsas till 12 000 tecken, så använd `find` eller `scope` för att avgränsa en stor sida.

| Parameter  | Typ     | Obligatorisk | Standard | Beskrivning                                                                    |
| ---------- | ------- | ------------ | -------- | ------------------------------------------------------------------------------ |
| `find`     | string  | —            | —        | Text att leta efter. Returnerar endast de matchande delarna av sidan, med refs |
| `full`     | boolean | —            | `false`  | Inkludera text, inte bara interaktiva element                                  |
| `scope`    | string  | —            | —        | Endast delen under denna ref eller selektor                                    |
| `viewport` | boolean | —            | `false`  | Endast det som syns på skärmen (inte tillsammans med `find`)                   |

```js
// Läs sidan och agera sedan på en ref från resultatet
snapshot()
click_element({ selector: "e12" })

// Hitta den del av sidan som nämner en term
snapshot({ find: "Shipping address" })
```

---

### `get_elements` {#get_elements}

Returnerar interagerbara element på den aktuella sidan med färdiga selektorer. Föredra resursen `wdio://session/current/elements` för löpande överblick; använd detta verktyg när du behöver filtrering eller paginering.

**Plattform:** listas endast i `ios`-, `android`- och `electron`-sessioner. Det listas inte i webbläsarsessioner. **Grupp:** `elements`, så aktivera den först med `enable_tools({ groups: ["elements"] })`.

| Parameter           | Typ     | Obligatorisk | Standard | Beskrivning                                         |
| ------------------- | ------- | ------------ | -------- | --------------------------------------------------- |
| `inViewportOnly`    | boolean | —            | `false`  | Returnera endast element som syns i visningsytan    |
| `includeContainers` | boolean | —            | `false`  | Inkludera containerelement (divs, sections)         |
| `includeBounds`     | boolean | —            | `false`  | Inkludera koordinater för omgivande ruta            |
| `limit`             | number  | —            | `0`      | Max antal element att returnera (0 = obegränsat)    |
| `offset`            | number  | —            | `0`      | Element att hoppa över (paginering)                 |

---

### `get_accessibility_tree` {#get_accessibility_tree}

Returnerar tillgänglighetsträdet med roller, namn och selektorer. Stöder filtrering och paginering. **Listas i Electron-sessioner:** plattformsbegränsningen i [Verktygssynlighet](#tool-visibility) listar det endast i `electron`-sessioner. Det fungerar i alla webbkontexter, så med `WDIO_MCP_TOOLS=all` körs det även i webbläsarsessioner; det avvisar native iOS och Android.

| Parameter | Typ      | Obligatorisk | Standard | Beskrivning                                                      |
| --------- | -------- | ------------ | -------- | ---------------------------------------------------------------- |
| `limit`   | number   | —            | `0`      | Max antal noder att returnera (0 = obegränsat)                   |
| `offset`  | number   | —            | `0`      | Noder att hoppa över (paginering)                                |
| `roles`   | string[] | —            | —        | Filtrera efter ARIA-roller, t.ex. `["button", "link", "heading"]` |

## Skärmdumpar {#screenshots}

### `get_screenshot` {#get_screenshot}

Tar en skärmdump av den aktuella sidan eller skärmen. Returnerar en base64-kodad bild som automatiskt skalas om och komprimeras för att hålla sig inom modellens kontextgränser (max 1 MB, max 2000 px).

Inga parametrar. Föredra `wdio://session/current/elements` framför skärmdumpar för att hitta element; det är snabbare och använder betydligt färre tokens. Använd skärmdumpar för visuell verifiering eller felsökning av layout.

## Cookiehantering {#cookie-management}

Cookieverktygen är dolda tills `enable_tools({ groups: ["cookies"] })`.

### `get_cookies` {#get_cookies}

Returnerar alla cookies för den aktuella sessionen, eller en enskild cookie efter namn. **Endast webbläsare.**

| Parameter | Typ    | Obligatorisk | Beskrivning                                          |
| --------- | ------ | ------------ | ---------------------------------------------------- |
| `name`    | string | —            | Cookiens namn. Utelämna för att returnera alla cookies. |

---

### `set_cookie` {#set_cookie}

Sätter en webbläsarcookie. Webbläsaren måste redan befinna sig på måldomänen — cookies kan inte sättas mellan domäner. Använd för att injicera sessionstokens eller funktionsflaggor utan att gå igenom inloggningsflöden. **Endast webbläsare.**

| Parameter  | Typ                           | Obligatorisk | Beskrivning                                        |
| ---------- | ----------------------------- | ------------ | -------------------------------------------------- |
| `name`     | string                        | ✓            | Cookiens namn                                      |
| `value`    | string                        | ✓            | Cookiens värde                                     |
| `domain`   | string                        | —            | Cookiens domän (standard är aktuell domän)         |
| `path`     | string                        | —            | Cookiens sökväg (standard är `/`)                  |
| `expiry`   | number                        | —            | Utgångstid som Unix-tidsstämpel (sekunder)         |
| `httpOnly` | boolean                       | —            | HttpOnly-flagga                                    |
| `secure`   | boolean                       | —            | Secure-flagga                                      |
| `sameSite` | `"strict" \| "lax" \| "none"` | —            | SameSite-attribut                                  |

---

### `delete_cookies` {#delete_cookies}

Tar bort alla cookies eller en specifik cookie efter namn. **Endast webbläsare.**

| Parameter | Typ    | Obligatorisk | Beskrivning                                                  |
| --------- | ------ | ------------ | ------------------------------------------------------------ |
| `name`    | string | —            | Namn på cookien som ska tas bort. Utelämna för att ta bort alla cookies. |

## Pekgester (mobil) {#touch-gestures-mobile}

### `tap_element` {#tap_element}

Anropar `element.tap()` på ett matchat element eller trycker på absoluta skärmkoordinater. Använd på iOS när `click_element` ignoreras; tryck är den native-gest som iOS reagerar på. **Endast mobil.**

| Parameter  | Typ    | Obligatorisk | Beskrivning                                              |
| ---------- | ------ | ------------ | -------------------------------------------------------- |
| `selector` | string | —            | Elementselektor                                          |
| `x`        | number | —            | X-koordinat för tryck på skärmen (om ingen selektor)     |
| `y`        | number | —            | Y-koordinat för tryck på skärmen (om ingen selektor)     |

Ange antingen `selector` eller `x`/`y`-koordinater.

---

### `swipe` {#swipe}

Utför en svepgest över hela skärmen. Riktningen är innehållets rörelseriktning (t.ex. scrollar `"up"` en lista uppåt). Använd för att scrolla bortom synliga gränser. För att flytta ett specifikt element, använd `drag_and_drop`. **Endast mobil.** För webbläsare, använd `scroll`.

| Parameter   | Typ                                   | Obligatorisk | Standard       | Beskrivning                             |
| ----------- | ------------------------------------- | ------------ | -------------- | --------------------------------------- |
| `direction` | `"up" \| "down" \| "left" \| "right"` | ✓            | —              | Svepriktning                            |
| `duration`  | number                                | —            | `500`          | Svepets varaktighet (ms, 100–5000)      |
| `percent`   | number                                | —            | `0.5` / `0.95` | Andel av skärmen att svepa (0–1)        |

---

### `drag_and_drop` {#drag_and_drop}

Drar ett element till ett annat element eller till koordinater. **Endast mobil.**

| Parameter        | Typ    | Obligatorisk | Standard | Beskrivning                                   |
| ---------------- | ------ | ------------ | -------- | --------------------------------------------- |
| `sourceSelector` | string | ✓            | —        | Källelement att dra                           |
| `targetSelector` | string | —            | —        | Målelement att släppa på                      |
| `x`              | number | —            | —        | Mål-X-förskjutning (om ingen targetSelector)  |
| `y`              | number | —            | —        | Mål-Y-förskjutning (om ingen targetSelector)  |
| `duration`       | number | —            | —        | Dragningens varaktighet (ms, 100–5000)        |

## Kontextväxling (mobil) {#context-switching-mobile}

### `get_contexts` {#get_contexts}

Returnerar tillgängliga automationskontexter och den för närvarande aktiva. Använd före `switch_context` för att hitta `NATIVE_APP`- och `WEBVIEW_*`-mål. **Endast mobil.**

Inga parametrar.

---

### `switch_context` {#switch_context}

Växlar mellan native- och webview-automationskontexter i en hybridmobilapp. Krävs innan CSS/XPath-selektorer används inuti en inbäddad webview. **Endast mobil.**

| Parameter | Typ    | Obligatorisk | Beskrivning                                                          |
| --------- | ------ | ------------ | -------------------------------------------------------------------- |
| `context` | string | ✓            | Kontextnamn, t.ex. `"NATIVE_APP"`, `"WEBVIEW_com.example.app"`       |

Hämta tillgängliga kontextnamn från `get_contexts` eller `wdio://session/current/contexts`.

```js
// 1. Kontrollera vad som finns tillgängligt
get_contexts()
// → { contexts: ["NATIVE_APP", "WEBVIEW_com.example.app"], currentContext: "NATIVE_APP" }

// 2. Växla in i webviewen för CSS/XPath
switch_context({ context: "WEBVIEW_com.example.app" })

// 3. Interagera med webview-element med CSS-selektorer
click_element({ selector: "#login-button" })

// 4. Växla tillbaka till native för native-gränssnitt
switch_context({ context: "NATIVE_APP" })
```

## Enhetsstyrning (mobil) {#device-control-mobile}

### `rotate_device` {#rotate_device}

Roterar enheten till stående eller liggande läge och väntar på att operativsystemets rotation ska slutföras. Använd för att testa orienteringsberoende layouter. **Endast mobil.**

| Parameter     | Typ                         | Obligatorisk | Beskrivning        |
| ------------- | --------------------------- | ------------ | ------------------ |
| `orientation` | `"PORTRAIT" \| "LANDSCAPE"` | ✓            | Målorientering     |

---

### `hide_keyboard` {#hide_keyboard}

Stänger det virtuella tangentbordet. Anropa efter textinmatning när tangentbordet döljer element du behöver härnäst. Gör ingenting om det redan är dolt. **Endast mobil.**

Inga parametrar.

---

### `set_geolocation` {#set_geolocation}

Åsidosätter enhetens GPS-koordinater för sessionen. Påverkar `navigator.geolocation` på webben och platstjänster på mobil. Platsbehörigheter måste ha beviljats appen i förväg. Dolt tills `enable_tools({ groups: ["device"] })`.

| Parameter   | Typ    | Obligatorisk | Beskrivning                |
| ----------- | ------ | ------------ | -------------------------- |
| `latitude`  | number | ✓            | Latitud (−90 till 90)      |
| `longitude` | number | ✓            | Longitud (−180 till 180)   |
| `altitude`  | number | —            | Höjd i meter               |

## Appens livscykel (mobil) {#app-lifecycle-mobile}

### `get_app_state` {#get_app_state}

Returnerar det aktuella livscykeltillståndet för en mobilapp. **Endast mobil.**

| Parameter  | Typ    | Obligatorisk | Beskrivning                                                           |
| ---------- | ------ | ------------ | --------------------------------------------------------------------- |
| `bundleId` | string | ✓            | iOS-bundle-ID eller Android-paketnamn, t.ex. `"com.example.app"`      |

Returnerar ett av: `not installed`, `not running`, `background (suspended)`, `background`, `foreground`.

## Webbläsarverktyg {#browser-utilities}

### `emulate_device` {#emulate_device}

Emulerar en mobil- eller surfplatteenhet i den aktuella webbläsarsessionen (sätter viewport, DPR, user-agent, pekhändelser). Kräver en BiDi-aktiverad session: `start_session({ capabilities: { webSocketUrl: true } })`. **Endast webbläsare.** Dolt tills `enable_tools({ groups: ["device"] })`.

| Parameter | Typ    | Obligatorisk | Beskrivning                                                                                                                              |
| --------- | ------ | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `device`  | string | —            | Namn på enhetsförinställning (t.ex. `"iPhone 15"`, `"Pixel 7"`). Utelämna för att lista förinställningar. Ange `"reset"` för att återställa skrivbordsstandard. |

---

### `execute_script` {#execute_script}

Kör JavaScript i webbläsaren eller mobilkommandon via Appium.

| Parameter | Typ    | Obligatorisk | Beskrivning                                                         |
| --------- | ------ | ------------ | ------------------------------------------------------------------- |
| `script`  | string | ✓            | JS-kod (webbläsare) eller Appium-kommando som `"mobile: pressKey"`  |
| `args`    | any[]  | —            | Argument som skickas till skriptet eller kommandot                  |

**Webbläsare:** använd `return` för att få tillbaka värden.

```javascript
// Hämta sidans titel
execute_script({ script: "return document.title" })

// Scrolla elementet in i vyn
execute_script({ script: "arguments[0].scrollIntoView()", args: ["#my-element"] })
```

**Mobil (Appium):** använder syntaxen `mobile: <command>`.

```javascript
// Tryck på Androids bakåtknapp
execute_script({ script: "mobile: pressKey", args: [{ keycode: 4 }] })

// Aktivera app (iOS/Android)
execute_script({ script: "mobile: activateApp", args: [{ bundleId: "com.example.app" }] })

// Djuplänk (iOS)
execute_script({ script: "mobile: deepLink", args: [{ url: "myapp://route", bundleId: "com.example.app" }] })
```

---

### `open_web_extension` {#open_web_extension}

Installerar ett webbtillägg via WebDriver BiDi och öppnar en av dess tilläggssidor, så att de andra verktygen kan inspektera och styra dess gränssnitt. **Endast webbläsare.** Kräver en BiDi-aktiverad session: `start_session({ capabilities: { webSocketUrl: true } })`. Dolt tills `enable_tools({ groups: ["extensions"] })`.

Använd `base64`-formen för moln- eller fjärrsessioner där webbläsardrivrutinen inte kan läsa MCP-serverns filsystem.

| Parameter               | Typ                                                   | Obligatorisk | Beskrivning                                                                                  |
| ----------------------- | ----------------------------------------------------- | ------------ | -------------------------------------------------------------------------------------------- |
| `extensionData`         | object                                                | ✓            | En av `{ type: "path", path }` (uppackad katalog), `{ type: "archivePath", path }` (paketerat arkiv) eller `{ type: "base64", value }` (base64-kodat arkiv). Sökvägarna gäller på fjärrsidan |
| `path`                  | string                                                | ✓            | Sida inuti tillägget, till exempel `options.html` eller `popup.html`. Inledande snedstreck ignoreras |

```js
// Installera ett uppackat tillägg och öppna dess inställningssida
open_web_extension({ extensionData: { type: "path", path: "/tmp/my-extension" }, path: "options.html" })
```

## Electron {#electron}

Electron-verktyg körs endast i Electron-sessioner, som startas med `start_session({ platform: "electron" })`. De listas endast medan en sådan session är aktiv.

### `execute_electron_script` {#execute_electron_script}

Kör JavaScript i Electrons huvudprocess, med åtkomst till Electron-API:erna. Detta är privilegierad kodkörning, så använd det endast med betrodda skript. **Endast Electron.**

| Parameter | Typ    | Obligatorisk | Beskrivning                                                                                                  |
| --------- | ------ | ------------ | ------------------------------------------------------------------------------------------------------------ |
| `script`  | string | ✓            | JavaScript-kropp. `electron` ger Electron-API:erna, `args` de angivna värdena och `return` skickar tillbaka ett resultat |
| `args`    | any[]  | —            | Värden som görs tillgängliga för skriptet som `args[0]`, `args[1]` och så vidare                             |

```js
execute_electron_script({ script: "return electron.app.getName()" })

execute_electron_script({ script: "return args[0] + 1", args: [41] })
```

---

### `trigger_electron_deeplink` {#trigger_electron_deeplink}

Utlöser en djuplänk via den körande Electron-appen. Sessionen måste ha startats med `electronDeeplinkScheme`, och URL:ens schema måste matcha det. Paketerade binärer krävs för djuplänkar på Windows och Linux. **Endast Electron.**

| Parameter | Typ    | Obligatorisk | Beskrivning                                                                        |
| --------- | ------ | ------------ | ---------------------------------------------------------------------------------- |
| `url`     | string | ✓            | Djuplänks-URI, till exempel `myapp://route/settings`. Måste vara en giltig URL med sessionens schema |

## Mockning {#mocking}

Mockar är knutna till den session som skapade dem. De tre mockverktygen är dolda tills `enable_tools({ groups: ["mocks"] })`. En mock riktar sig antingen mot webbläsaren eller mot ett Electron-API, vilket väljs med `mockType`. `mockType` är som standard `browser` i WebDriver-sessioner och krävs i Electron-sessioner. Appium-sessioner stöder inte mockar.

| Parameter    | Typ                     | Obligatorisk              | Beskrivning                                                                       |
| ------------ | ----------------------- | ------------------------- | --------------------------------------------------------------------------------- |
| `mockType`   | `"browser" \| "electron"` | Electron-sessioner        | Vilken typ av mock som ska skapas eller läsas. Standard är `browser` i WebDriver-sessioner |
| `apiName`    | string                  | `electron`-mockar         | Electron-API-modul, till exempel `dialog`, `app` eller `clipboard`                |
| `funcName`   | string                  | `electron`-mockar         | API-funktion, till exempel `showOpenDialog` eller `getName`                       |
| `url`        | string                  | `browser`-mockar          | URL-glob att fånga upp, till exempel `**/api/todos`                               |
| `method`     | string                  | —                         | Endast webbläsarmockar: filter för förfrågningsmetod, till exempel `get`          |

### `mock` {#mock}

Konfigurerar en sessionsbunden mock. Webbläsarmockar fångar upp de nätverksförfrågningar som matchar `url`. De kräver en BiDi-aktiverad session, startad med `capabilities: { webSocketUrl: true }`. Electron-mockar ersätter en Electron-API-funktion i huvudprocessen och kräver en Electron-session.

Utelämna `behavior` för att observera. Mocken registrerar då matchande förfrågningar utan att ändra dem, och du läser dem med `get_mock_calls`. En befintlig mock behåller sitt konfigurerade beteende när du anropar `mock` igen utan något, så använd `manage_mock` med `action: "reset"` för att återställa den till att endast observera.

| Parameter    | Typ                                                                                                               | Obligatorisk | Standard                                             | Beskrivning                                                                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | ------------ | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `behavior`   | `"mockReturnValue" \| "mockReturnValueOnce" \| "mockResolvedValue" \| "mockResolvedValueOnce" \| "mockRejectedValue" \| "mockRejectedValueOnce"` (Electron), eller `"respond" \| "respondOnce" \| "abort" \| "abortOnce" \| "redirect" \| "redirectOnce"` (webbläsare) | — | Electron: `mockReturnValue`. Webbläsare: inget (observera) | Vad mocken gör. `Once`-beteenden gäller endast nästa matchande anrop          |
| `value`      | valfri JSON                                                                                                       | —            | —                                                    | Electron: värdet att returnera, resolva eller rejecta med. Webbläsare `respond`: svarskroppen, obligatorisk (`""` för en tom kropp). Webbläsare `redirect`: mål-URL:en, obligatorisk. Utelämna för `abort` och observation |
| `statusCode` | number                                                                                                            | —            | —                                                    | Endast webbläsarens `respond`-beteenden: svarets statuskod                                                                                             |
| `headers`    | objekt med strängar                                                                                               | —            | —                                                    | Endast webbläsarens `respond`-beteenden: åsidosättningar av svarshuvuden                                                                               |

Upprepade anrop behåller anropshistoriken. Köade `Once`-värden finns kvar vid ytterligare `Once`-anrop, men ett senare beständigt beteende (ett beteende som inte är `Once`, till exempel `respond`, `abort`, `redirect` eller `mockResolvedValue`) ersätter kön.

```js
// Observera varje förfrågan till API:et utan att ändra den
mock({ url: "**/api/**" })
get_mock_calls({ url: "**/api/**" })

// Besvara GET-förfrågningar till API:et med en tom lista
mock({ url: "**/api/todos", method: "get", behavior: "respond", value: "[]", statusCode: 200, headers: { "content-type": "application/json" } })

// Låt nästa dialog.showOpenDialog-anrop resolva som avbrutet, i en Electron-session
mock({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog", behavior: "mockResolvedValueOnce", value: { canceled: true, filePaths: [] } })
```

---

### `get_mock_calls` {#get_mock_calls}

Läser argumenten för varje registrerat anrop till en mock, med samma målfält som `mock`. Returnerar `{ "calls": [...], "callCount": n }` som JSON. Det misslyckas om ingen mock ännu finns för det målet. **Skrivskyddat.**

```js
get_mock_calls({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog" })
```

---

### `manage_mock` {#manage_mock}

Hanterar en befintlig mock, med samma målfält som `mock`. `action` avgör hur långt rensningen går:

| `action`  | Effekt                                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------------------------ |
| `clear`   | Tar bort anropshistoriken. Det konfigurerade beteendet ligger kvar                                                 |
| `reset`   | Tar bort anropshistoriken, det konfigurerade beteendet och eventuella köade `Once`-värden. Mocken fortsätter observera |
| `restore` | Återställer det ursprungliga beteendet och släpper mocken. Ett senare `mock`-anrop skapar den igen                 |

```js
manage_mock({ url: "**/api/todos", action: "restore" })
```

## Molnleverantörer {#cloud-providers}

### `list_apps` {#list_apps}

Listar appar som laddats upp till en molnleverantör (BrowserStack App Automate, Sauce Labs App Storage, TestMu, TestingBot Storage eller Digital.ai Applications). Läser leverantörsspecifika inloggningsuppgifter från miljön. Sessionslöst och dolt tills `enable_tools({ groups: ["cloud-apps"] })`.

| Parameter          | Typ                                                                                        | Obligatorisk | Standard         | Beskrivning                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------ | ------------ | ---------------- | ------------------------------------------------------------------------------------ |
| `provider`         | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓            | —                | Molnleverantör                                                                       |
| `sortBy`           | `"app_name" \| "uploaded_at"`                                                               | —            | `"uploaded_at"`  | Sorteringsordning                                                                    |
| `organizationWide` | boolean                                                                                    | —            | `false`          | (Endast BrowserStack) Lista appar som laddats upp av alla användare i organisationen |
| `limit`            | number                                                                                     | —            | `20`             | Max antal resultat. Gäller när `organizationWide` är `true`                          |
| `region`           | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —            | `"eu-central-1"` | Sauce Labs-region                                                                    |

```js
// Lista appar hos varje leverantör
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs", region: "us-west-1" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

---

### `upload_app` {#upload_app}

Laddar upp en lokal `.apk` eller `.ipa` till en molnleverantör (BrowserStack, Sauce Labs, TestMu, TestingBot eller Digital.ai). Returnerar app-URL:en för användning i `start_session`. Sessionslöst och dolt tills `enable_tools({ groups: ["cloud-apps"] })`.

| Parameter  | Typ                                                                                        | Obligatorisk | Standard         | Beskrivning                                                  |
| ---------- | ------------------------------------------------------------------------------------------ | ------------ | ---------------- | ------------------------------------------------------------ |
| `provider` | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓            | —                | Molnleverantör                                               |
| `path`     | string                                                                                     | ✓            | —                | Absolut sökväg till `.apk`- eller `.ipa`-filen               |
| `customId` | string                                                                                     | —            | —                | Valfritt anpassat ID för att referera till appen senare      |
| `region`   | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —            | `"eu-central-1"` | Sauce Labs-region                                            |

```js
// Ladda upp till varje leverantör
upload_app({ provider: "browserstack", path: "/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", region: "us-west-1" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

## Dokumentation {#documentation}

### `query_docs` {#query_docs}

Söker i den officiella WebdriverIO-dokumentationen och returnerar de mest relevanta utdragen, vart och ett med sidtitel, avsnittsspår, `path` och poäng. Korpusen hämtas vid första användningen och cachas lokalt. Sessionslöst, skrivskyddat och listas på alla plattformar. Resultaten returneras i TOON-format.

Sök med 2 till 3 utmärkande nyckelord, inte en mening. `appium setup`, `devtools trace.zip` och `allure reporter` returnerar var och en rätt sida först, medan en fullständig fråga späder ut rankningen. Ett ord kan också krocka med en orelaterad sida: `wire` matchar Wire Protocol, så om en sökning missar, försök igen med den exakta sidtiteln. För att bläddra i stället för att söka, läs resursen `wdio://docs/index` för alla sidtitlar och slugs, och sedan `wdio://docs/page/{slug}` för en enskild sida i sin helhet.

Ange `path` för varje sida du förlitar dig på.

| Parameter  | Typ     | Obligatorisk | Standard | Beskrivning                                                                          |
| ---------- | ------- | ------------ | -------- | ------------------------------------------------------------------------------------ |
| `query`    | string  | ✓            | —        | 2–3 utmärkande nyckelord: ett API-namn, en konfigurationsnyckel, en sidtitel eller en funktion |
| `limit`    | number  | —            | `5`      | Antal resultat (1–20)                                                                |
| `fullPage` | boolean | —            | `false`  | Returnera de fullständiga matchade sidorna i stället för utdrag                      |

```js
query_docs({ query: "appium setup" })
query_docs({ query: "devtools trace.zip", fullPage: true, limit: 3 })
```