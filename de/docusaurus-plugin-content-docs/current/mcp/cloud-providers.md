---
id: cloud-providers
title: Cloud-Anbieter
description: "Führen Sie WebdriverIO MCP Browser- und Mobile-Sitzungen auf Cloud-Gerätefarmen aus, einschließlich Anmeldedaten, App-Uploads, Tunneln und Reporting."
---

Der WebdriverIO MCP-Server bietet native Unterstützung für die Ausführung von Browser- und Mobile-Automatisierungssitzungen auf Cloud-Gerätefarmen. Es sind keine lokalen Treiber, Emulatoren oder Simulatoren erforderlich. Fünf Cloud-Anbieter werden unterstützt:

- **BrowserStack** — [Automate](https://www.browserstack.com/automate) (Browser) und [App Automate](https://www.browserstack.com/app-automate) (mobile Apps)
- **Sauce Labs** — [Sauce Labs](https://saucelabs.com) Cloud mit echten Geräten und virtuellen Browsern
- **TestMu AI (ehemals LambdaTest)** — [TestMu AI](https://www.testmuai.com) Cloud mit echten Geräten und Browsern
- **TestingBot** — [TestingBot](https://testingbot.com) Cloud mit echten Geräten und Browser-Grid
- **Digital.ai Testing** — Browser- und Mobile-Sitzungen auf Ihrem eigenen Digital.ai Cloud-Host

Alle fünf Anbieter nutzen denselben Ablauf: Anmeldedaten festlegen, optional eine mobile App hochladen und dann `start_session` mit dem Anbieternamen aufrufen. Unterschiede, etwa bei der Tunnel-Unterstützung und den Reporting-Labels, sind unter Anbieterspezifische Hinweise aufgeführt. Für jeden anderen W3C-WebDriver-Endpunkt siehe [Externer Anbieter](#external-provider).

## Voraussetzungen {#prerequisites}

Legen Sie Ihre Anmeldedaten als Umgebungsvariablen fest, bevor Sie den MCP-Server starten:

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

| Anbieter     | Benutzername-Variable        | Access-Key-Variable       | Fundort                                                              |
| ------------ | ---------------------------- | ------------------------- | -------------------------------------------------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` | [Kontoeinstellungen](https://www.browserstack.com/accounts/settings) |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        | [Benutzereinstellungen](https://app.saucelabs.com/user-settings)     |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       | [Kontoeinstellungen](https://accounts.lambdatest.com/detail/profile) |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       | [Kontoeinstellungen](https://testingbot.com/membership)              |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (Host) | `DIGITALAI_ACCESS_KEY`    | Ihr Digital.ai Testing-Konto                                         |

## Browser-Automatisierung {#browser-automation}

Führen Sie eine Browser-Sitzung bei einem beliebigen Cloud-Anbieter aus, indem Sie `provider` in `start_session` festlegen:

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

Alle Anbieter unterstützen für `browser`: `"chrome"`, `"firefox"`, `"edge"`, `"safari"`. Wenn Sie `os` / `osVersion` weglassen, verwendet der Anbieter sinnvolle Standardwerte (typischerweise das neueste Linux für Browser-Sitzungen).

### Werte für Betriebssysteme {#operating-system-values}

`os` und `osVersion` werden unverändert an den Anbieter übergeben. Verwenden Sie daher die Namen, die in der API und Dokumentation des jeweiligen Anbieters genutzt werden. Die Werte sind anbieterspezifisch und werden nicht anbieterübergreifend vereinheitlicht:

| Anbieter     | macOS                                                  | Windows                            |
| ------------ | ------------------------------------------------------ | ---------------------------------- |
| BrowserStack | `os: "OS X"`, `osVersion: "Sequoia"`                   | `os: "Windows"`, `osVersion: "11"` |
| Sauce Labs   | `os: "macOS"`, `osVersion: "15"`                       | `os: "Windows"`, `osVersion: "11"` |
| TestMu       | `os: "macOS"`, `osVersion: "Sequoia"`                  | `os: "Windows"`, `osVersion: "11"` |
| TestingBot   | `os: "SEQUOIA"`                                        | `os: "WIN11"`                      |
| Digital.ai   | Verwenden Sie die Namen, die Ihre Digital.ai Cloud auflistet | `os: "Windows"`, `osVersion: "11"` |

BrowserStack sendet `os` und `osVersion` als separate Capabilities. Sauce Labs, TestMu, TestingBot und Digital.ai verbinden sie mit einem Leerzeichen zu einem Plattformnamen, sodass aus `macOS` und `15` der Wert `macOS 15` wird. Eine leere `osVersion` wird ausgelassen.

### Sauce Labs-Regionen {#sauce-labs-regions}

Sauce Labs unterstützt mehrere Rechenzentrumsregionen. Legen Sie den Parameter `region` in `start_session` fest:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  region: "us-west-1"
})
```

Unterstützte Werte: `"us-west-1"`, `"eu-central-1"` (Standard), `"apac-southeast-1"`.

## Mobile App-Automatisierung {#mobile-app-automation}

Der mobile Ablauf besteht aus drei Schritten, die bei allen Anbietern identisch sind:

### Schritt 1: App hochladen {#step-1-upload-your-app}

```js
upload_app({ provider: "browserstack", path: "/absolute/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

Jeder Aufruf gibt eine App-Referenz zurück, die Sie in `start_session` verwenden:
- BrowserStack: `bs://abc123...`
- Sauce Labs: `storage:filename=MyApp.ipa`
- TestMu: `lt://abc123...`
- TestingBot: die vom Upload zurückgegebene `tb://…` `app_url`, unverändert verwendet
- Digital.ai: `cloud:<name>`

Optional können Sie eine `customId` für stabile Referenzen über mehrere Uploads hinweg festlegen:

```js
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", customId: "MyApp-v2.1" })
```

Fügen Sie bei Sauce Labs `region` hinzu, passend zu Ihrer Speicherregion (Standard `"eu-central-1"`).

### Schritt 2: Verfügbare Apps auflisten {#step-2-list-available-apps}

```js
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

Optionale Parameter für alle Anbieter:
- `sortBy`: `"app_name"` oder `"uploaded_at"` (Standard)
- `limit`: maximale Anzahl an Ergebnissen (Standard 20)

BrowserStack unterstützt zusätzlich `organizationWide: true`, um alle Uploads der Organisation aufzulisten. Sauce Labs akzeptiert `region`.

### Schritt 3: Sitzung starten {#step-3-start-the-session}

Verwenden Sie die App-Referenz aus `upload_app` oder eine `customId`:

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

## Lokaler Tunnel {#local-tunnel}

BrowserStack, Sauce Labs, TestMu und TestingBot unterstützen einen lokalen Tunnel, damit Cloud-Sitzungen Server auf Ihrem Rechner erreichen können (localhost, Staging-Umgebungen, interne Dienste). Digital.ai bietet keine Tunnel-Unterstützung, und `tunnel` hat bei `provider: "digitalai"` oder `provider: "external"` keine Wirkung.

Der MCP-Server verwendet einen **einheitlichen `tunnel`-Parameter**, der bei allen Anbietern identisch funktioniert:

### Automatisch verwalteter Tunnel (empfohlen) {#auto-managed-tunnel-recommended}

Der MCP-Server startet und stoppt den Tunnel automatisch:

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  tunnel: true
})
```

Vor Ihrer ersten Sitzung mit `tunnel: true` übernimmt der MCP-Server das Herunterladen und Starten des Tunnel-Binaries. Wenn Sie die Einrichtung manuell überprüfen möchten, lesen Sie die Local-Binary-Ressource des Anbieters:

- `wdio://browserstack/local-binary`
- `wdio://saucelabs/local-binary`
- `wdio://testmu/local-binary`
- `wdio://testingbot/local-binary`

Der Tunnel wird automatisch beendet, wenn Sie die Sitzung schließen.

### Externer Tunnel {#external-tunnel}

Wenn Sie den Tunnel bereits in einem separaten Prozess ausführen:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  tunnel: "external",
  tunnelName: "my-sauce-tunnel"
})
```

`"external"` teilt dem MCP-Server mit, dass bereits ein Tunnel läuft; er setzt die entsprechenden Capability-Flags, startet oder stoppt aber keinen Prozess. Legen Sie `tunnelName` passend zum laufenden Tunnel fest.

### Manuelle Tunnel-Einrichtung {#manual-tunnel-setup}

Wenn Sie den Tunnel lieber manuell ausführen möchten, lesen Sie die Einrichtungsanleitung aus der MCP-Ressource für Ihren Anbieter und Ihre Plattform. Zum Beispiel:

```text
// Read setup instructions (from your AI client)
wdio://saucelabs/local-binary
wdio://testingbot/local-binary
```

Jede Ressource liefert die Download-URL, plattformspezifische Befehle und Anweisungen für den Daemon-Betrieb.

## Reporting {#reporting}

Versehen Sie Sitzungen mit Projekt-, Build- und Sitzungslabels für das Dashboard des Anbieters. Dies funktioniert bei BrowserStack, Sauce Labs, TestMu und TestingBot identisch. Digital.ai verwendet das Sitzungslabel – oder, falls keines gesetzt ist, das Projektlabel – als Testnamen; `build` wird nicht gesendet.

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

Sitzungen erscheinen im Dashboard des Anbieters unter dem angegebenen Projekt und Build:
- BrowserStack: [Automate-Dashboard](https://automate.browserstack.com)
- Sauce Labs: [Testergebnisse](https://app.saucelabs.com/dashboard/builds)
- TestMu: [Automatisierungs-Dashboard](https://automation.lambdatest.com)
- TestingBot: [Testergebnisse](https://testingbot.com/members)

## Anbieterspezifische Hinweise {#provider-specific-notes}

### BrowserStack {#browserstack}

- Browser-Sitzungen: `os` akzeptiert `"Windows"` oder `"OS X"`. Windows-Versionen: `"10"`, `"11"`. macOS-Versionen: `"Ventura"`, `"Sonoma"`, `"Sequoia"`.
- App-Management-API: `organizationWide: true` bei `list_apps` listet alle Uploads des Teams auf.

### Sauce Labs {#sauce-labs}

- **Regionen sind wichtig.** Die Standardregion ist `eu-central-1`. Wenn sich Ihr Konto in einer anderen Region befindet, setzen Sie `region` bei `start_session`, `list_apps` und `upload_app` entsprechend.
- Mobile Sitzungen unterstützen `automationName` (`"XCUITest"` oder `"UiAutomator2"`); die Standardwerte sind je Plattform sinnvoll gewählt.
- `SAUCE_REGION` ändert nur die Region im Startbefehl, der von `wdio://saucelabs/local-binary` zurückgegeben wird (Standard `eu-central-1`). Es legt nicht die Region für `start_session` fest; übergeben Sie dafür `region`.
- Der Sauce Connect-Tunnel wird automatisch über das npm-Paket `saucelabs` verwaltet. Für `tunnel: true` ist kein externes Binary erforderlich.

### TestMu {#testmu}

- Der Anbietername lautet `"testmu"` in `start_session`, `list_apps` und `upload_app`.
- Browser-Sitzungen verbinden sich mit `hub.lambdatest.com`; mobile Sitzungen verbinden sich mit `mobile-hub.lambdatest.com`; dies wird automatisch gehandhabt.
- Der Tunnel wird automatisch über das npm-Paket `@lambdatest/node-tunnel` verwaltet.
- Das Mobile-App-Management ruft Android- und iOS-Apps über separate API-Aufrufe ab und führt die Ergebnisse anschließend zusammen.

### TestingBot {#testingbot}

- Der Anbietername lautet `"testingbot"` in `start_session`, `list_apps` und `upload_app`.
- Browser- und mobile Sitzungen verbinden sich beide mit `hub.testingbot.com` auf Port 443 (wird automatisch gehandhabt).
- Die Anmeldedaten verwenden `TESTINGBOT_KEY` und `TESTINGBOT_SECRET` (kein Benutzername/Access-Key-Paar wie bei den anderen Anbietern).
- Der Tunnel wird automatisch über das npm-Paket `testingbot-tunnel-launcher` verwaltet (erfordert Java 11+).
- Kein Regionsparameter — der Hub von TestingBot ist global.
- Der mobile Browser-/Emulator-Modus wird unterstützt: Setzen Sie `platform: "android"` oder `"ios"` mit einem `browser`-Namen (z. B. `"chrome"`) anstelle von `app`.

### Digital.ai {#digitalai}

- **Host.** `DIGITALAI_CLOUD_URL` ist Ihr Cloud-Host. Ein Schema, ein abschließendes `/wd/hub` sowie abschließende Schrägstriche werden entfernt, sodass sowohl `https://cloud.example.com` als auch `cloud.example.com` funktionieren. Sitzungen verbinden sich mit `https://<host>/wd/hub` auf Port 443.
- **Anmeldedaten.** Sitzungen senden `DIGITALAI_ACCESS_KEY` als Access-Key-Capability. `list_apps` und `upload_app` senden ihn als Bearer-Token.
- **Browser-Sitzungen.** Die Capabilities sind flach: `digitalai:accessKey`, `browserName` und `digitalai:osName`. `edge` wird als `MicrosoftEdge` gesendet. `digitalai:osName` verbindet `os` und `osVersion`, sodass aus `os: "Windows"` mit `osVersion: "11"` der Wert `Windows 11` wird. `digitalai:testName` stammt aus `reporting.session`, mit `reporting.project` als Fallback.
- **Mobile Sitzungen.** Digital.ai-Capabilities sind unter `digitalai:options` verschachtelt (`accessKey`, `testName`, `deviceQuery`). Der Anbieter setzt `platformName`, `appium:automationName` (`XCUITest` für iOS, `UiAutomator2` für Android, sofern Sie kein `automationName` übergeben) und `appium:newCommandTimeout` (standardmäßig 300). Die Appium-Version wird im Digital.ai-Projekt festgelegt, nicht in `start_session`.
- **Geräte.** Übergeben Sie `deviceQuery`, um ein bestimmtes Gerät anzusprechen. Ohne diesen Parameter erstellt der Anbieter eine Abfrage aus `platformVersion` und `deviceName`, zum Beispiel `@os='android' and @version='14' and @name='Pixel 7'`. Ist keines von beiden angegeben, wird keine Abfrage gesendet. Standardmäßig werden echte Geräte ausgewählt; `deviceQuery: "@emulator='true'"` wählt einen Emulator.
- **Apps.** Übergeben Sie `app: "cloud:<name>"` aus `upload_app` oder `list_apps`. Ist `browser` auf einer mobilen Plattform gesetzt, läuft die Sitzung im mobilen Browser-Modus und es wird keine App benötigt.
- **Apps und Auflistung.** `list_apps` und `upload_app` unterstützen `provider: "digitalai"`. `organizationWide` und `region` gelten hier nicht.
- **Kein Tunnel.** `tunnel` hat bei Digital.ai keine Wirkung.
- **Reporting.** Beim Schließen markiert der Anbieter den Test in der Cloud als Passed oder Failed. Wenn Digital.ai eine Report-URL zurückgibt, zeigt `start_session` sie als `Report: <url>` an.
- **Schließen.** Sitzungen werden nie automatisch getrennt; `close_session` beendet sie.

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

## Externer Anbieter {#external-provider}

`provider: "external"` führt eine Browser-Sitzung auf einem beliebigen W3C-WebDriver-Endpunkt aus, etwa einem Selenium Grid oder einem eigenständigen Treiber. Der Server verbindet sich mit dem Endpunkt und sendet Ihre `capabilities`. Er startet, stoppt oder tunnelt nichts.

```js
start_session({
  provider: "external",
  platform: "browser",
  browser: "firefox",
  webdriverConfig: { hostname: "grid.internal", port: 4444, path: "/wd/hub" }
})
```

- **Endpunkt.** Standardmäßig `http://127.0.0.1:4445/`. Jedes `webdriverConfig`-Feld greift auf seinen eigenen Standardwert zurück: `protocol` `http`, `hostname` `127.0.0.1`, `port` `4445`, `path` `/`.
- **Browser.** `browser` ist standardmäßig `chrome` und wird als `browserName` gesendet.
- **Capabilities.** `capabilities` werden über die Standardwerte gelegt, sodass Ihre Werte Vorrang haben.
- **Plattform.** Nur Browser. Anfragen für Mobile und Electron geben einen Fehler zurück.
- **Schließen.** `close_session` trennt die Verbindung standardmäßig nur, sodass die Remote-Sitzung weiterläuft. Übergeben Sie `detach: false`, um sie zu beenden.