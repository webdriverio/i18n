---
id: tools
title: Tools
description: "Übersicht der Tools, die der WebdriverIO MCP-Server bereitstellt: Sessions, Navigation, Seiten-Snapshots, Elementinteraktion, Electron, Mocking, Screenshots, Gesten und App-Lebenszyklus."
---

Der WebdriverIO MCP-Server stellt 42 Tools bereit, die nach Funktion gruppiert sind. Welche davon Ihr Client sieht, hängt von der aktiven Session und den aktivierten Gruppen ab. Lesen Sie daher [Tool-Sichtbarkeit](#tool-visibility), bevor Sie sich darauf verlassen, dass ein Tool aufgelistet wird. Jeder Abschnitt nennt die Plattform- oder Gruppenbeschränkungen, die für seine Tools gelten.

Jedes Tool außer `start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs` und `enable_tools` akzeptiert zusätzlich ein optionales Argument `session`. Es benennt eine laufende Session, entweder über den `name`, mit dem sie gestartet wurde, oder über ihre Session-ID. Lassen Sie es weg, wird die Standard-Session verwendet. Wenn Sie `session` übergeben oder mehr als eine Session läuft, beginnt das Ergebnis mit einer Zeile wie `[session: admin (1a2b3c4d)]`, damit Sie erkennen, welche Session geantwortet hat. Die sessionlosen Tools akzeptieren kein `session`, da sie entweder eine Session erstellen oder keine verwenden.

## Tool-Sichtbarkeit {#tool-visibility}

Jede Tool-Definition wird mit jeder Modellanfrage gesendet, daher blendet der Server Tools aus, die noch nicht anwendbar sind. Drei Faktoren bestimmen, was aufgelistet wird.

**Plattform.** Einige Tools funktionieren nur auf bestimmten Plattformen. Sie werden nur aufgelistet, solange eine Session mit passender Plattform aktiv ist. Ist keine Session aktiv, gilt der Browser-Satz. Die plattformgebundenen Tools sind:

| Plattform     | Tools                                                                                                                                                              |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `browser`     | `select_option`, `press_key`                                                                                                                                       |
| `electron`    | `execute_electron_script`, `trigger_electron_deeplink`, `get_accessibility_tree`, `get_elements`                                                                   |
| `ios`, `android` | `tap_element`, `swipe`, `drag_and_drop`, `switch_context`, `get_contexts`, `rotate_device`, `hide_keyboard`, `get_app_state`, `get_elements`                    |

Alle anderen Tools werden auf allen Plattformen aufgelistet. `get_elements` wird in Browser-Sessions nicht aufgelistet; lesen Sie dort stattdessen die Ressource `wdio://session/current/elements`. Der Aufruf eines Tools, das für die aktive Session nicht gilt, liefert einen Fehler, statt ausgeführt zu werden.

**Gruppen.** Tools, die Agenten selten benötigen, sind ausgeblendet, bis ihre Gruppe mit `enable_tools` aktiviert wird. Die Tools einer Gruppe müssen zusätzlich zur aktuellen Plattform passen, um zu erscheinen.

| Gruppe       | Tools                                                    | Umfasst                                                                                 |
| ------------ | -------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `mocks`      | `mock`, `get_mock_calls`, `manage_mock`                  | Netzwerkanfragen oder Electron-APIs mocken                                              |
| `cookies`    | `get_cookies`, `set_cookie`, `delete_cookies`            | Cookies lesen, setzen und löschen                                                       |
| `device`     | `emulate_device`, `set_geolocation`                      | Ein Smartphone oder Tablet emulieren, den Standort vortäuschen                          |
| `extensions` | `open_web_extension`                                     | Eine Browser-Erweiterung installieren und öffnen                                        |
| `attach`     | `launch_chrome`, `attach_session`                        | Chrome mit Remote-Debugging starten, an eine laufende WebDriver- oder Appium-Session anhängen |
| `elements`   | `get_elements`                                           | Rohe Elementliste mit Begrenzungsrahmen                                                 |
| `cloud-apps` | `list_apps`, `upload_app`                                | Mobile Apps auf BrowserStack, Sauce Labs, TestMu, TestingBot und Digital.ai hochladen und auflisten |

**Alles von Anfang an.** Manche Clients ignorieren Benachrichtigungen über Änderungen der Tool-Liste. Setzen Sie für diese `WDIO_MCP_TOOLS=all` in der Serverumgebung. Dann wird jedes Tool von Anfang an aufgelistet, und die obigen Plattform- und Gruppenregeln blenden nichts mehr aus. In diesem Modus wird `enable_tools` gar nicht registriert, sodass der Server 41 statt 42 Tools bereitstellt. Aufrufe eines Tools, das für die aktive Session nicht gilt, liefern weiterhin einen Fehler.

### `enable_tools` {#enable_tools}

Fügt die Tools einer oder mehrerer Gruppen zur Liste hinzu. Die aktivierten Gruppen bleiben für den Rest des Serverprozesses aktiviert, und die Tools erscheinen sofort in Clients, die Änderungen der Tool-Liste berücksichtigen. Nur lesend und sessionlos.

| Parameter | Typ                                                                                               | Erforderlich | Beschreibung                                           |
| --------- | ------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------ |
| `groups`  | Array aus `"mocks" \| "cookies" \| "device" \| "extensions" \| "attach" \| "elements" \| "cloud-apps"` | ✓        | Zu aktivierende Gruppen. Mindestens eine angeben.      |

Das Ergebnis nennt die hinzugefügten Tools. Wenn keines der Tools in den angeforderten Gruppen für die aktuelle Session gilt, wird stattdessen dies gemeldet, zum Beispiel wenn Sie `elements` in einer Browser-Session aktivieren.

```js
// Mocks und Cookies für eine Browser-Session
enable_tools({ groups: ["mocks", "cookies"] })
```

## Session-Verwaltung {#session-management}

### `start_session` {#start_session}

Startet eine Browser-, Electron-App- oder Mobile-App-Session. Standardmäßig wird zuerst die aktive Session geschlossen. Mit `onExisting: "keep"` läuft die neue Session neben den bereits laufenden Sessions, und Sie sprechen sie per `name` über das Argument `session` an. Browser laufen standardmäßig headless mit 1280×800; übergeben Sie `navigationUrl`, um sofort eine Seite zu öffnen.

| Parameter              | Typ                                                                                                    | Erforderlich | Standard         | Beschreibung                                                                                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------ | ------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`                 | string                                                                                                 | —            | —                | Name dieser Session, eindeutig unter den laufenden Sessions. Aus anderen Tools mit `session: <name>` ansprechbar                                             |
| `onExisting`           | `"close" \| "keep"`                                                                                    | —            | `"close"`        | `close` ersetzt die aktive Session. `keep` führt die neue Session neben den bestehenden aus und macht sie nicht zur Standard-Session                          |
| `platform`             | `"browser" \| "electron" \| "ios" \| "android"`                                                        | ✓            | —                | Plattform der Session                                                                                                                                        |
| `provider`             | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"`    | —            | `"local"`        | Session-Anbieter. Cloud-Anbieter lesen Zugangsdaten aus der Umgebung. `external` verbindet sich mit einem über `webdriverConfig` festgelegten W3C-WebDriver-Endpunkt |
| `browser`              | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                          | nur Browser  | —                | Zu startender Browser                                                                                                                                        |
| `browserVersion`       | string                                                                                                 | —            | —                | Browserversion bei Cloud-Anbietern; Electron-Version bei `electron`-Sessions                                                                                 |
| `os`                   | string                                                                                                 | —            | —                | Betriebssystem (nur Cloud-Anbieter). Anbieterspezifisch; siehe [Cloud Providers](./cloud-providers#operating-system-values)                                  |
| `osVersion`            | string                                                                                                 | —            | —                | Betriebssystemversion (nur Cloud-Anbieter). Anbieterspezifisch; siehe [Cloud Providers](./cloud-providers#operating-system-values)                           |
| `headless`             | boolean                                                                                                | —            | `true`           | Browser headless ausführen                                                                                                                                   |
| `windowWidth`          | number                                                                                                 | —            | `1280`           | Breite des Browserfensters (400–3840)                                                                                                                        |
| `windowHeight`         | number                                                                                                 | —            | `800`            | Höhe des Browserfensters (400–2160)                                                                                                                          |
| `navigationUrl`        | string                                                                                                 | —            | —                | Nach dem Start zu öffnende URL                                                                                                                               |
| `electronRootDir`      | string                                                                                                 | bedingt      | —                | Projektstammverzeichnis der Electron-App, um die Electron-Builder- oder Forge-Konfiguration zu finden. Electron-Sessions benötigen dies oder `capabilities["wdio:electronServiceOptions"].appBinaryPath` / `.appEntryPoint` |
| `electronDeeplinkScheme` | string                                                                                               | —            | —                | URI-Schema ohne Doppelpunkt, z. B. `"myapp"`. Erforderlich, bevor `trigger_electron_deeplink` ausgeführt werden kann. Wird in Kleinbuchstaben gespeichert    |
| `deviceName`           | string                                                                                                 | nur mobil    | —                | Name des Geräts, Emulators oder Simulators                                                                                                                   |
| `deviceQuery`          | string                                                                                                 | —            | —                | Digital.ai-Abfrage für mobile Geräte                                                                                                                         |
| `platformVersion`      | string                                                                                                 | —            | —                | Version des mobilen Betriebssystems (z. B. `"17.0"`, `"14"`)                                                                                                 |
| `appPath`              | string                                                                                                 | —            | —                | Lokale `.app`, `.apk` oder `.ipa` zur Installation                                                                                                           |
| `app`                  | string                                                                                                 | —            | —                | Cloud-App-URL aus `upload_app`: `bs://…` (BrowserStack), `storage:filename=…` (Sauce Labs), `lt://…` (TestMu), `tb://…` (TestingBot) oder `cloud:<name>` (Digital.ai) |
| `automationName`       | `"XCUITest" \| "UiAutomator2"`                                                                         | —            | —                | Automatisierungstreiber (nur mobil)                                                                                                                          |
| `autoGrantPermissions` | boolean                                                                                                | —            | `true`           | App-Berechtigungen automatisch erteilen (nur mobil)                                                                                                          |
| `autoAcceptAlerts`     | boolean                                                                                                | —            | `true`           | Alerts automatisch akzeptieren (nur mobil)                                                                                                                   |
| `autoDismissAlerts`    | boolean                                                                                                | —            | —                | Alerts automatisch verwerfen (nur mobil)                                                                                                                     |
| `appWaitActivity`      | string                                                                                                 | —            | —                | Android-Activity, auf die beim Start gewartet wird                                                                                                           |
| `udid`                 | string                                                                                                 | —            | —                | UDID eines echten iOS-Geräts                                                                                                                                 |
| `noReset`              | boolean                                                                                                | —            | —                | App-Daten zwischen Sessions beibehalten                                                                                                                      |
| `fullReset`            | boolean                                                                                                | —            | —                | App vor und nach der Session deinstallieren                                                                                                                  |
| `newCommandTimeout`    | number                                                                                                 | —            | `300`            | Appium-Befehls-Timeout (Sekunden)                                                                                                                            |
| `attach`               | boolean                                                                                                | —            | `false`          | Über CDP an ein laufendes Chrome anhängen, mit `attachConfig`. Zuerst `launch_chrome` ausführen                                                              |
| `attachConfig`         | object                                                                                                 | —            | `{ port: 9222, host: "localhost" }` | CDP-Verbindung. Fehlende Schlüssel fallen auf diese Standardwerte zurück                                                                   |
| `webdriverConfig`      | object                                                                                                 | nur `external` | `{ protocol: "http", hostname: "127.0.0.1", port: 4445, path: "/" }` | W3C-WebDriver-Endpunkt für `provider: "external"`. Fehlende Schlüssel fallen auf diese Standardwerte zurück              |
| `appiumConfig`         | object                                                                                                 | —            | —                | Lokaler Appium-Server: `{ host, port, path, protocol }`                                                                                                      |
| `tunnel`               | `boolean \| "external"`                                                                                | —            | `false`          | Cloud-Anbieter. `true` startet einen Tunnel, `"external"` verwendet einen bereits laufenden                                                                  |
| `tunnelName`           | string                                                                                                 | —            | —                | Kennung des Tunnels                                                                                                                                          |
| `reporting`            | object                                                                                                 | —            | —                | Reporting-Labels des Cloud-Anbieters: `{ project, build, session }`                                                                                          |
| `trace`                | boolean                                                                                                | —            | `false`          | Bei `close_session` ein Playwright-kompatibles Trace-Zip in `.trace/` speichern                                                                              |
| `networkLogs`          | `"none" \| "failures" \| "all"`                                                                        | —            | `"none"`         | Erfassung lokaler Chromium-Performance-Logs. Der Standardwert stammt aus `WDIO_MCP_NETWORK_LOGS`, wenn gesetzt                                               |
| `region`               | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                                  | —            | `"eu-central-1"` | Sauce-Labs-Rechenzentrumsregion                                                                                                                              |
| `capabilities`         | object                                                                                                 | —            | —                | Zusätzliche rohe Capabilities zum Zusammenführen, z. B. `"wdio:electronServiceOptions"`                                                                      |

```js
// Lokaler Chrome-Browser
start_session({ platform: "browser", browser: "chrome" })

// Eine benannte Browser-Session, die neben der aktiven läuft
start_session({ platform: "browser", browser: "chrome", name: "admin", onExisting: "keep" })

// Browser-Session mit WebDriver BiDi, benötigt für Mocks, emulate_device und open_web_extension
start_session({ platform: "browser", browser: "chrome", capabilities: { webSocketUrl: true } })

// Electron-App mit einem Deeplink-Schema für trigger_electron_deeplink
start_session({ platform: "electron", electronRootDir: "/path/to/app", electronDeeplinkScheme: "myapp" })

// iOS-Simulator
start_session({ platform: "ios", deviceName: "iPhone 16", platformVersion: "18.0", appPath: "/path/to/app.app" })

// BrowserStack Android
start_session({ platform: "android", provider: "browserstack", deviceName: "Samsung Galaxy S24", app: "bs://abc123" })

// Sauce Labs iOS
start_session({ platform: "ios", provider: "saucelabs", deviceName: "iPhone 15", platformVersion: "17.0", app: "storage:filename=MyApp.ipa" })

// TestMu-Browser
start_session({ platform: "browser", provider: "testmu", browser: "chrome", os: "Windows", osVersion: "11" })

// TestingBot-Browser
start_session({ platform: "browser", provider: "testingbot", browser: "chrome", os: "Windows", osVersion: "11" })

// Digital.ai Android
start_session({ platform: "android", provider: "digitalai", app: "cloud:<name>" })

// Cloud-Anbieter mit Tunnel
start_session({ platform: "browser", provider: "browserstack", browser: "chrome", tunnel: true })

// An bestehendes Chrome anhängen (nach launch_chrome; die Gruppe attach muss aktiviert sein)
start_session({ platform: "browser", browser: "chrome", attach: true })
```

---

### `attach_session` {#attach_session}

Hängt sich per ID an eine bestehende Remote-WebDriver- oder Appium-Session an, ohne eine neue Session zu erstellen. Die aktive Session wird geschlossen, sofern Sie nicht `onExisting: "keep"` übergeben. Wird nur ein `name` ohne `sessionId` angegeben, wird eine bereits unter diesem Namen laufende Session gesucht. Namen gelten nur innerhalb dieses Serverprozesses. Eine extern verwaltete Session wird beim Schließen standardmäßig getrennt statt beendet. Sessionlos und ausgeblendet bis `enable_tools({ groups: ["attach"] })`. An Electron-Sessions kann nicht angehängt werden.

| Parameter       | Typ                                                                                            | Erforderlich | Standard  | Beschreibung                                                                                                                                 |
| --------------- | ---------------------------------------------------------------------------------------------- | -------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `sessionId`     | string                                                                                         | —        | —         | ID einer bestehenden Remote-WebDriver- oder Appium-Session. Erforderlich, es sei denn, Sie suchen nur eine laufende Session per `name`       |
| `name`          | string                                                                                         | —        | —         | Name, unter dem die Session registriert wird, oder der Name einer laufenden Session, die gesucht wird, wenn `sessionId` fehlt                |
| `onExisting`    | `"close" \| "keep"`                                                                            | —        | `"close"` | `close` ersetzt die aktive Session. `keep` führt die angehängte Session neben den bestehenden aus                                            |
| `provider`      | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"` | —        | `"local"` | Anbieter, der die bestehende Session hostet. Verwenden Sie `"external"` für einen eigenen W3C-WebDriver-Endpunkt                            |
| `platform`      | `"browser" \| "ios" \| "android"`                                                              | mit `sessionId` | —    | Plattform der bestehenden Session                                                                                                            |
| `browser`       | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                  | —        | `"chrome"` | Browser für die lokale Befehlsregistrierung (nur Browser-Plattform)                                                                         |
| `automationName` | `"XCUITest" \| "UiAutomator2"`                                                                | —        | —         | Appium-Automatisierungstreiber für die lokale Befehlsregistrierung (nur mobil)                                                               |
| `webdriverConfig` | object                                                                                        | —        | `{ hostname: "127.0.0.1", port: 4445, path: "/", protocol: "http" }` | W3C-WebDriver-Endpunkt, mit `provider: "external"`                                                     |
| `appiumConfig`  | object                                                                                         | —        | —         | Verbindung zum Appium-Server (nur lokaler Anbieter): `{ host, port, path, protocol }`                                                        |
| `region`        | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                          | —        | `"eu-central-1"` | Sauce-Labs-Region, mit `provider: "saucelabs"`                                                                                        |
| `trace`         | boolean                                                                                        | —        | `false`   | Einen Trace für nachfolgende Befehle aufzeichnen, bei `close_session` in `.trace/` gespeichert                                              |
| `capabilities`  | object                                                                                         | —        | —         | Capabilities, um lokal die richtige Browser- oder Appium-Befehlsoberfläche zu registrieren. Sie werden nicht an den Remote-Endpunkt gesendet |

```js
// An eine Session anhängen, die bereits auf einem lokalen Appium-Server läuft
attach_session({ sessionId: "abc123", platform: "android", automationName: "UiAutomator2", name: "device" })

// Eine Session suchen, die bereits unter einem Namen läuft
attach_session({ name: "device" })
```

---

### `close_session` {#close_session}

Schließt die aktuelle Session oder trennt sich von ihr.

| Parameter | Typ     | Erforderlich | Standard | Beschreibung                                                   |
| --------- | ------- | -------- | ------- | -------------------------------------------------------------- |
| `detach`  | boolean | —        | `false` | Verbindung trennen, ohne zu beenden (erhält den App-Zustand bei Appium) |

Sessions, die mit `noReset: true` gestartet wurden, werden standardmäßig automatisch getrennt.

---

### `launch_chrome` {#launch_chrome}

Bereitet eine Chrome-Instanz mit aktiviertem Remote-Debugging vor, damit `start_session({ attach: true })` sich verbinden kann. Sessionlos und ausgeblendet bis `enable_tools({ groups: ["attach"] })`. Zwei Modi:

- `newInstance` (Standard): öffnet Chrome neben Ihrer bestehenden Instanz mit einem separaten Profilverzeichnis; Ihre aktuelle Sitzung bleibt unberührt.
- `freshSession`: startet Chrome mit einem leeren Profil (keine Cookies, keine Anmeldungen). Verwenden Sie `copyProfileFiles: true`, um Cookies und Anmeldungen zu übernehmen.

| Parameter          | Typ                               | Erforderlich | Standard        | Beschreibung                                                     |
| ------------------ | --------------------------------- | -------- | --------------- | ---------------------------------------------------------------- |
| `port`             | number                            | —        | `9222`          | Remote-Debugging-Port                                            |
| `mode`             | `"newInstance" \| "freshSession"` | —        | `"newInstance"` | Startmodus                                                       |
| `copyProfileFiles` | boolean                           | —        | `false`         | Chrome-Default-Profil (Cookies, Anmeldungen) in die Debug-Session kopieren |

Nachdem dieses Tool erfolgreich war, rufen Sie `start_session({ platform: "browser", browser: "chrome", attach: true })` auf.

## Navigation & Tabs {#navigation--tabs}

### `navigate` {#navigate}

Lädt eine URL im aktuellen Tab und wartet auf das Load-Event der Seite. Setzt den Seitenzustand (DOM, JS-Laufzeit) zurück. **Nur Browser.**

| Parameter | Typ    | Erforderlich | Beschreibung       |
| --------- | ------ | -------- | ------------------ |
| `url`     | string | ✓        | Aufzurufende URL   |

---

### `get_tabs` {#get_tabs}

Listet alle Browser-Tabs mit Handle, Titel, URL und Angabe des aktiven Tabs auf. Vor `switch_tab` verwenden, um das Ziel-Handle zu finden. **Nur Browser.**

Keine Parameter.

---

### `switch_tab` {#switch_tab}

Fokussiert einen Browser-Tab per Window-Handle oder 0-basiertem Index. Alle nachfolgenden Tool-Aufrufe wirken auf den neu aktiven Tab. **Nur Browser.**

| Parameter | Typ    | Erforderlich | Beschreibung               |
| --------- | ------ | -------- | -------------------------- |
| `handle`  | string | —        | Window-Handle, zu dem gewechselt wird |
| `index`   | number | —        | 0-basierter Tab-Index (≥ 0) |

Geben Sie entweder `handle` oder `index` an. Handles erhalten Sie über `get_tabs` oder `wdio://session/current/tabs`.

---

### `switch_frame` {#switch_frame}

Wechselt den WebDriver-Frame-Kontext per CSS-/XPath-Selektor in einen iframe oder zurück zur obersten Ebene, wenn der Selektor weggelassen wird. Änderungen bleiben bestehen; alle nachfolgenden Aufrufe von `click_element`, `set_value` und `get_elements` wirken innerhalb des gewechselten Frames, bis Sie zurückwechseln. Wartet bis zu 5 s auf den iframe. **Nur Browser.**

| Parameter  | Typ    | Erforderlich | Beschreibung                                                                           |
| ---------- | ------ | -------- | -------------------------------------------------------------------------------------- |
| `selector` | string | —        | CSS-/XPath-Selektor für das iframe-Element. Weglassen, um zum obersten Frame zurückzuwechseln. |

```js
// In einen iframe wechseln
switch_frame({ selector: "#my-iframe" })

// Mit Elementen im iframe interagieren
click_element({ selector: "button.submit" })

// Zurück zur obersten Ebene wechseln
switch_frame()
```

## Elementinteraktion {#element-interaction}

### `click_element` {#click_element}

Klickt auf ein Element. Auf Webseiten listet das Ergebnis auf, was sich geändert hat: neue Elemente mit Refs oder die neue Seite. In Apps geschieht das nicht, erstellen Sie daher einen Snapshot, um den neuen Bildschirm zu sehen. Mehrere aufeinanderfolgende Schritte gehören in einen einzigen `perform_actions`-Aufruf.

| Parameter  | Typ    | Erforderlich | Standard | Beschreibung                                                                                          |
| ---------- | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —       | Ref aus `snapshot` (z. B. `e12`) oder ein CSS-, XPath-, `button=Exact text`- oder `a*=Partial text`-Selektor |

---

### `set_value` {#set_value}

Ersetzt den Text eines Eingabefelds oder einer Textarea. Auf Webseiten listet das Ergebnis auf, was sich geändert hat. In Apps geschieht das nicht, erstellen Sie daher einen Snapshot, um den neuen Bildschirm zu sehen. Um mehrere Felder auszufüllen oder auszufüllen und dann zu klicken, verwenden Sie einen einzigen `perform_actions`-Aufruf.

| Parameter  | Typ    | Erforderlich | Standard | Beschreibung                                                                                          |
| ---------- | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —       | Ref aus `snapshot` (z. B. `e12`) oder ein CSS-, XPath-, `button=Exact text`- oder `a*=Partial text`-Selektor |
| `value`    | string | ✓        | —       | In das Element einzugebender Text                                                                      |

---

### `select_option` {#select_option}

Wählt eine Option eines `<select>` anhand ihres Textes aus. Das Ergebnis listet auf, was sich auf der Seite geändert hat. **Nur Browser.**

| Parameter  | Typ    | Erforderlich | Beschreibung                                                      |
| ---------- | ------ | -------- | ----------------------------------------------------------------- |
| `selector` | string | ✓        | Ref aus `snapshot` (z. B. `e12`) oder ein Selektor des `<select>` |
| `value`    | string | ✓        | Text der auszuwählenden Option                                    |

---

### `press_key` {#press_key}

Drückt eine Taste oder Tastenkombination im fokussierten Element, z. B. `Enter`, `Tab`, `Escape` oder `Control+a`. Das Ergebnis listet auf, was sich auf der Seite geändert hat. **Nur Browser.**

| Parameter | Typ     | Erforderlich | Standard | Beschreibung                                                 |
| --------- | ------- | -------- | ------- | ------------------------------------------------------------ |
| `keys`    | string  | ✓        | —       | Taste oder Tastenkombination                                 |
| `times`   | number  | —        | —       | So oft drücken, z. B. um einen Schieberegler zu bewegen (1–100) |

---

### `perform_actions` {#perform_actions}

Führt mehrere Aktionen in einem Aufruf aus, etwa ein Formular ausfüllen und dann absenden, auf der Seite oder dem App-Bildschirm. Auf Webseiten gibt es zurück, was jeder Schritt geändert hat. Fassen Sie jeden Schritt einer Abfolge in einem Aufruf zusammen, statt pro Schritt einen Tool-Aufruf zu senden.

Jeder Eintrag in `actions` nennt einen dieser `action`-Werte: `click`, `fill`, `select`, `check`, `uncheck` oder `press`. `value` ist der Text für `fill`, die Option für `select` und die Tasten für `press`. `times` gilt nur für `press`.

Die Ausführung stoppt beim ersten Fehler, wenn ein Schritt eine neue Seite lädt, oder vor einem Tastendruck, der auf ein click, select, check oder uncheck folgt, das die Seite verändert hat. Fahren Sie mit den Refs aus dem neuen Ergebnis fort. Schritte, die die aktuelle Session nicht unterstützt, werden abgelehnt, bevor irgendein Schritt ausgeführt wird.

| Parameter           | Typ      | Erforderlich | Standard | Beschreibung                                                                |
| ------------------- | -------- | -------- | ------- | --------------------------------------------------------------------------- |
| `actions`           | object[] | ✓        | —       | Der Reihe nach auszuführende Schritte. Mindestens einer                     |
| `actions[].action`  | string   | ✓        | —       | `"click" \| "fill" \| "select" \| "check" \| "uncheck" \| "press"`          |
| `actions[].selector` | string  | —        | —       | Ref (z. B. `e12`) oder Selektor. Wird von `press` nicht verwendet           |
| `actions[].value`   | string   | —        | —       | Text für `fill`, Option für `select`, Tasten für `press`                    |
| `actions[].times`   | number   | —        | —       | Nur `press`: Anzahl der Wiederholungen (1–100)                              |

```js
perform_actions({ actions: [
  { action: "fill", selector: "e4", value: "ada@example.com" },
  { action: "fill", selector: "e5", value: "correct horse" },
  { action: "click", selector: "e6" },
] })
```

---

### `scroll` {#scroll}

Scrollt die Seite um eine Anzahl von Pixeln. **Nur Browser.** Verwenden Sie auf Mobilgeräten `swipe`.

| Parameter   | Typ              | Erforderlich | Standard | Beschreibung     |
| ----------- | ---------------- | -------- | ------- | ---------------- |
| `direction` | `"up" \| "down"` | ✓        | —       | Scrollrichtung   |
| `pixels`    | number           | —        | `500`   | Zu scrollende Pixel |

## Elementanalyse {#element-analysis}

### `snapshot` {#snapshot}

Gibt die Seite oder den App-Bildschirm als Accessibility-Tree mit Refs zurück, z. B. `button "Save" [ref=e3]`. Dies ist der primäre Weg, eine Seite zu lesen: Erstellen Sie einen Snapshot und übergeben Sie dann eine Ref wie `e12` an `click_element`, `set_value`, `select_option` oder `perform_actions`. Refs aus dem neuesten Ergebnis bleiben gültig, bis sich die Seite ändert.

Standardmäßig listet der Snapshot nur interaktive Elemente auf und lässt reinen Text weg. Übergeben Sie `full: true`, um Text einzuschließen. Übergeben Sie `find`, um nur die Teile der Seite mit ihren Refs zurückzugeben, die den Text enthalten. Übergeben Sie `viewport: true`, um den Snapshot auf das zu beschränken, was auf dem Bildschirm sichtbar ist. `find` kann nicht mit `viewport` kombiniert werden. Snapshots sind auf 12.000 Zeichen begrenzt, verwenden Sie daher `find` oder `scope`, um eine große Seite einzugrenzen.

| Parameter  | Typ     | Erforderlich | Standard | Beschreibung                                                                   |
| ---------- | ------- | -------- | ------- | ------------------------------------------------------------------------------ |
| `find`     | string  | —        | —       | Zu suchender Text. Gibt nur die passenden Teile der Seite mit Refs zurück      |
| `full`     | boolean | —        | `false` | Text einschließen, nicht nur interaktive Elemente                              |
| `scope`    | string  | —        | —       | Nur den Teil unterhalb dieser Ref oder dieses Selektors                        |
| `viewport` | boolean | —        | `false` | Nur das, was auf dem Bildschirm sichtbar ist (nicht zusammen mit `find`)       |

```js
// Die Seite lesen und dann mit einer Ref aus dem Ergebnis agieren
snapshot()
click_element({ selector: "e12" })

// Den Teil der Seite finden, der einen Begriff erwähnt
snapshot({ find: "Shipping address" })
```

---

### `get_elements` {#get_elements}

Gibt interagierbare Elemente auf der aktuellen Seite mit sofort verwendbaren Selektoren zurück. Bevorzugen Sie die Ressource `wdio://session/current/elements` für den allgemeinen Überblick; verwenden Sie dieses Tool, wenn Sie Filterung oder Paginierung benötigen.

**Plattform:** nur in `ios`-, `android`- und `electron`-Sessions aufgelistet. In Browser-Sessions wird es nicht aufgelistet. **Gruppe:** `elements`, aktivieren Sie es also zuerst mit `enable_tools({ groups: ["elements"] })`.

| Parameter           | Typ     | Erforderlich | Standard | Beschreibung                                |
| ------------------- | ------- | -------- | ------- | ------------------------------------------- |
| `inViewportOnly`    | boolean | —        | `false` | Nur im Viewport sichtbare Elemente zurückgeben |
| `includeContainers` | boolean | —        | `false` | Container-Elemente (divs, sections) einschließen |
| `includeBounds`     | boolean | —        | `false` | Koordinaten der Begrenzungsrahmen einschließen |
| `limit`             | number  | —        | `0`     | Maximale Anzahl zurückgegebener Elemente (0 = unbegrenzt) |
| `offset`            | number  | —        | `0`     | Zu überspringende Elemente (Paginierung)    |

---

### `get_accessibility_tree` {#get_accessibility_tree}

Gibt den Accessibility-Tree mit Rollen, Namen und Selektoren zurück. Unterstützt Filterung und Paginierung. **In Electron-Sessions aufgelistet:** Die Plattformbeschränkung in [Tool-Sichtbarkeit](#tool-visibility) listet es nur in `electron`-Sessions auf. Es funktioniert in jedem Web-Kontext, daher läuft es mit `WDIO_MCP_TOOLS=all` auch in Browser-Sessions; natives iOS und Android werden abgelehnt.

| Parameter | Typ      | Erforderlich | Standard | Beschreibung                                               |
| --------- | -------- | -------- | ------- | ---------------------------------------------------------- |
| `limit`   | number   | —        | `0`     | Maximale Anzahl zurückgegebener Knoten (0 = unbegrenzt)    |
| `offset`  | number   | —        | `0`     | Zu überspringende Knoten (Paginierung)                     |
| `roles`   | string[] | —        | —       | Nach ARIA-Rollen filtern, z. B. `["button", "link", "heading"]` |

## Screenshots {#screenshots}

### `get_screenshot` {#get_screenshot}

Erstellt einen Screenshot der aktuellen Seite oder des aktuellen Bildschirms. Gibt ein base64-kodiertes Bild zurück, das automatisch verkleinert und komprimiert wird, um innerhalb der Kontextgrenzen des Modells zu bleiben (max. 1 MB, max. 2000 px).

Keine Parameter. Bevorzugen Sie für die Elementerkennung `wdio://session/current/elements` gegenüber Screenshots; das ist schneller und verbraucht weit weniger Tokens. Verwenden Sie Screenshots zur visuellen Überprüfung oder zum Debuggen des Layouts.

## Cookie-Verwaltung {#cookie-management}

Cookie-Tools sind ausgeblendet bis `enable_tools({ groups: ["cookies"] })`.

### `get_cookies` {#get_cookies}

Gibt alle Cookies der aktuellen Session oder ein einzelnes Cookie anhand des Namens zurück. **Nur Browser.**

| Parameter | Typ    | Erforderlich | Beschreibung                             |
| --------- | ------ | -------- | ---------------------------------------- |
| `name`    | string | —        | Cookie-Name. Weglassen, um alle Cookies zurückzugeben. |

---

### `set_cookie` {#set_cookie}

Setzt ein Browser-Cookie. Der Browser muss sich bereits auf der Zieldomain befinden — Cookies können nicht domainübergreifend gesetzt werden. Damit lassen sich Session-Tokens oder Feature-Flags einschleusen, ohne Login-Abläufe zu durchlaufen. **Nur Browser.**

| Parameter  | Typ                           | Erforderlich | Beschreibung                               |
| ---------- | ----------------------------- | -------- | ------------------------------------------ |
| `name`     | string                        | ✓        | Cookie-Name                                |
| `value`    | string                        | ✓        | Cookie-Wert                                |
| `domain`   | string                        | —        | Cookie-Domain (standardmäßig aktuelle Domain) |
| `path`     | string                        | —        | Cookie-Pfad (standardmäßig `/`)            |
| `expiry`   | number                        | —        | Ablauf als Unix-Zeitstempel (Sekunden)     |
| `httpOnly` | boolean                       | —        | HttpOnly-Flag                              |
| `secure`   | boolean                       | —        | Secure-Flag                                |
| `sameSite` | `"strict" \| "lax" \| "none"` | —        | SameSite-Attribut                          |

---

### `delete_cookies` {#delete_cookies}

Löscht alle Cookies oder ein bestimmtes Cookie anhand des Namens. **Nur Browser.**

| Parameter | Typ    | Erforderlich | Beschreibung                                       |
| --------- | ------ | -------- | -------------------------------------------------- |
| `name`    | string | —        | Name des zu löschenden Cookies. Weglassen, um alle Cookies zu löschen. |

## Touch-Gesten (Mobil) {#touch-gestures-mobile}

### `tap_element` {#tap_element}

Ruft `element.tap()` auf einem gefundenen Element auf oder tippt an absoluten Bildschirmkoordinaten. Unter iOS verwenden, wenn `click_element` ignoriert wird; Tippen ist die native Geste, auf die iOS reagiert. **Nur mobil.**

| Parameter  | Typ    | Erforderlich | Beschreibung                                 |
| ---------- | ------ | -------- | -------------------------------------------- |
| `selector` | string | —        | Element-Selektor                             |
| `x`        | number | —        | X-Koordinate für Bildschirmtipp (ohne Selektor) |
| `y`        | number | —        | Y-Koordinate für Bildschirmtipp (ohne Selektor) |

Geben Sie entweder `selector` oder `x`/`y`-Koordinaten an.

---

### `swipe` {#swipe}

Führt eine bildschirmweite Wischgeste aus. Die Richtung ist die Bewegungsrichtung des Inhalts (z. B. scrollt `"up"` eine Liste nach oben). Zum Scrollen über die sichtbaren Grenzen hinaus verwenden. Um ein bestimmtes Element zu verschieben, verwenden Sie `drag_and_drop`. **Nur mobil.** Verwenden Sie in Browsern `scroll`.

| Parameter   | Typ                                   | Erforderlich | Standard       | Beschreibung                      |
| ----------- | ------------------------------------- | -------- | -------------- | --------------------------------- |
| `direction` | `"up" \| "down" \| "left" \| "right"` | ✓        | —              | Wischrichtung                     |
| `duration`  | number                                | —        | `500`          | Wischdauer (ms, 100–5000)         |
| `percent`   | number                                | —        | `0.5` / `0.95` | Anteil des Bildschirms, über den gewischt wird (0–1) |

---

### `drag_and_drop` {#drag_and_drop}

Zieht ein Element auf ein anderes Element oder zu Koordinaten. **Nur mobil.**

| Parameter        | Typ    | Erforderlich | Standard | Beschreibung                           |
| ---------------- | ------ | -------- | ------- | -------------------------------------- |
| `sourceSelector` | string | ✓        | —       | Zu ziehendes Quellelement              |
| `targetSelector` | string | —        | —       | Zielelement zum Ablegen                |
| `x`              | number | —        | —       | Ziel-X-Versatz (ohne targetSelector)   |
| `y`              | number | —        | —       | Ziel-Y-Versatz (ohne targetSelector)   |
| `duration`       | number | —        | —       | Ziehdauer (ms, 100–5000)               |

## Kontextwechsel (Mobil) {#context-switching-mobile}

### `get_contexts` {#get_contexts}

Gibt die verfügbaren Automatisierungskontexte und den aktuell aktiven zurück. Vor `switch_context` verwenden, um `NATIVE_APP`- und `WEBVIEW_*`-Ziele zu ermitteln. **Nur mobil.**

Keine Parameter.

---

### `switch_context` {#switch_context}

Wechselt in einer hybriden mobilen App zwischen nativen und Webview-Automatisierungskontexten. Erforderlich, bevor CSS-/XPath-Selektoren in einer eingebetteten Webview verwendet werden. **Nur mobil.**

| Parameter | Typ    | Erforderlich | Beschreibung                                                   |
| --------- | ------ | -------- | -------------------------------------------------------------- |
| `context` | string | ✓        | Kontextname, z. B. `"NATIVE_APP"`, `"WEBVIEW_com.example.app"` |

Verfügbare Kontextnamen erhalten Sie über `get_contexts` oder `wdio://session/current/contexts`.

```js
// 1. Prüfen, was verfügbar ist
get_contexts()
// → { contexts: ["NATIVE_APP", "WEBVIEW_com.example.app"], currentContext: "NATIVE_APP" }

// 2. Für CSS/XPath in die Webview wechseln
switch_context({ context: "WEBVIEW_com.example.app" })

// 3. Mit Webview-Elementen über CSS-Selektoren interagieren
click_element({ selector: "#login-button" })

// 4. Für die native UI zurück zu nativ wechseln
switch_context({ context: "NATIVE_APP" })
```

## Gerätesteuerung (Mobil) {#device-control-mobile}

### `rotate_device` {#rotate_device}

Dreht das Gerät ins Hoch- oder Querformat und wartet, bis die Drehung durch das Betriebssystem abgeschlossen ist. Zum Testen ausrichtungsabhängiger Layouts verwenden. **Nur mobil.**

| Parameter     | Typ                         | Erforderlich | Beschreibung       |
| ------------- | --------------------------- | -------- | ------------------ |
| `orientation` | `"PORTRAIT" \| "LANDSCAPE"` | ✓        | Zielausrichtung    |

---

### `hide_keyboard` {#hide_keyboard}

Blendet die Bildschirmtastatur aus. Nach der Texteingabe aufrufen, wenn die Tastatur Elemente verdeckt, die Sie als Nächstes benötigen. Keine Wirkung, wenn sie bereits ausgeblendet ist. **Nur mobil.**

Keine Parameter.

---

### `set_geolocation` {#set_geolocation}

Überschreibt die GPS-Koordinaten des Geräts für die Session. Wirkt sich im Web auf `navigator.geolocation` und auf Mobilgeräten auf die Ortungsdienste aus. Der App müssen vorher Standortberechtigungen erteilt worden sein. Ausgeblendet bis `enable_tools({ groups: ["device"] })`.

| Parameter   | Typ    | Erforderlich | Beschreibung            |
| ----------- | ------ | -------- | ----------------------- |
| `latitude`  | number | ✓        | Breitengrad (−90 bis 90) |
| `longitude` | number | ✓        | Längengrad (−180 bis 180) |
| `altitude`  | number | —        | Höhe in Metern          |

## App-Lebenszyklus (Mobil) {#app-lifecycle-mobile}

### `get_app_state` {#get_app_state}

Gibt den aktuellen Lebenszykluszustand einer mobilen App zurück. **Nur mobil.**

| Parameter  | Typ    | Erforderlich | Beschreibung                                                    |
| ---------- | ------ | -------- | --------------------------------------------------------------- |
| `bundleId` | string | ✓        | iOS-Bundle-ID oder Android-Paketname, z. B. `"com.example.app"` |

Gibt einen der folgenden Werte zurück: `not installed`, `not running`, `background (suspended)`, `background`, `foreground`.

## Browser-Hilfsfunktionen {#browser-utilities}

### `emulate_device` {#emulate_device}

Emuliert ein Mobil- oder Tablet-Gerät in der aktuellen Browser-Session (setzt Viewport, DPR, User-Agent, Touch-Events). Erfordert eine BiDi-fähige Session: `start_session({ capabilities: { webSocketUrl: true } })`. **Nur Browser.** Ausgeblendet bis `enable_tools({ groups: ["device"] })`.

| Parameter | Typ    | Erforderlich | Beschreibung                                                                                                            |
| --------- | ------ | -------- | ----------------------------------------------------------------------------------------------------------------------- |
| `device`  | string | —        | Name der Gerätevorlage (z. B. `"iPhone 15"`, `"Pixel 7"`). Weglassen, um Vorlagen aufzulisten. `"reset"` übergeben, um die Desktop-Standardwerte wiederherzustellen. |

---

### `execute_script` {#execute_script}

Führt JavaScript im Browser oder mobile Befehle über Appium aus.

| Parameter | Typ    | Erforderlich | Beschreibung                                                  |
| --------- | ------ | -------- | ------------------------------------------------------------- |
| `script`  | string | ✓        | JS-Code (Browser) oder Appium-Befehl wie `"mobile: pressKey"` |
| `args`    | any[]  | —        | An das Skript oder den Befehl übergebene Argumente            |

**Browser:** Verwenden Sie `return`, um Werte zurückzuerhalten.

```javascript
// Seitentitel abrufen
execute_script({ script: "return document.title" })

// Element in den sichtbaren Bereich scrollen
execute_script({ script: "arguments[0].scrollIntoView()", args: ["#my-element"] })
```

**Mobil (Appium):** verwendet die Syntax `mobile: <command>`.

```javascript
// Android-Zurück-Taste drücken
execute_script({ script: "mobile: pressKey", args: [{ keycode: 4 }] })

// App aktivieren (iOS/Android)
execute_script({ script: "mobile: activateApp", args: [{ bundleId: "com.example.app" }] })

// Deep Link (iOS)
execute_script({ script: "mobile: deepLink", args: [{ url: "myapp://route", bundleId: "com.example.app" }] })
```

---

### `open_web_extension` {#open_web_extension}

Installiert eine Web-Erweiterung über WebDriver BiDi und öffnet eine ihrer Erweiterungsseiten, damit die anderen Tools deren UI untersuchen und steuern können. **Nur Browser.** Erfordert eine BiDi-fähige Session: `start_session({ capabilities: { webSocketUrl: true } })`. Ausgeblendet bis `enable_tools({ groups: ["extensions"] })`.

Verwenden Sie die `base64`-Form für Cloud- oder Remote-Sessions, in denen der Browsertreiber das Dateisystem des MCP-Servers nicht lesen kann.

| Parameter               | Typ                                                   | Erforderlich | Beschreibung                                                                                 |
| ----------------------- | ----------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------- |
| `extensionData`         | object                                                | ✓        | Eines von `{ type: "path", path }` (entpacktes Verzeichnis), `{ type: "archivePath", path }` (gepacktes Archiv) oder `{ type: "base64", value }` (base64-kodiertes Archiv). Pfade beziehen sich auf die Remote-Seite |
| `path`                  | string                                                | ✓        | Seite innerhalb der Erweiterung, z. B. `options.html` oder `popup.html`. Führende Schrägstriche werden ignoriert |

```js
// Eine entpackte Erweiterung installieren und ihre Optionsseite öffnen
open_web_extension({ extensionData: { type: "path", path: "/tmp/my-extension" }, path: "options.html" })
```

## Electron {#electron}

Electron-Tools laufen nur in Electron-Sessions, die mit `start_session({ platform: "electron" })` gestartet wurden. Sie werden nur aufgelistet, solange eine solche Session aktiv ist.

### `execute_electron_script` {#execute_electron_script}

Führt JavaScript im Electron-Hauptprozess aus, mit Zugriff auf die Electron-APIs. Dies ist privilegierte Codeausführung, verwenden Sie es daher nur mit vertrauenswürdigen Skripten. **Nur Electron.**

| Parameter | Typ    | Erforderlich | Beschreibung                                                                                                 |
| --------- | ------ | -------- | ------------------------------------------------------------------------------------------------------------ |
| `script`  | string | ✓        | JavaScript-Body. `electron` liefert die Electron-APIs, `args` die übergebenen Werte, und `return` gibt ein Ergebnis zurück |
| `args`    | any[]  | —        | Werte, die dem Skript als `args[0]`, `args[1]` usw. zur Verfügung stehen                                     |

```js
execute_electron_script({ script: "return electron.app.getName()" })

execute_electron_script({ script: "return args[0] + 1", args: [41] })
```

---

### `trigger_electron_deeplink` {#trigger_electron_deeplink}

Löst einen Deeplink über die laufende Electron-App aus. Die Session muss mit `electronDeeplinkScheme` gestartet worden sein, und das Schema der URL muss damit übereinstimmen. Für Deeplinks unter Windows und Linux sind gepackte Binärdateien erforderlich. **Nur Electron.**

| Parameter | Typ    | Erforderlich | Beschreibung                                                                       |
| --------- | ------ | -------- | ---------------------------------------------------------------------------------- |
| `url`     | string | ✓        | Deeplink-URI, z. B. `myapp://route/settings`. Muss eine gültige URL mit dem Schema der Session sein |

## Mocking {#mocking}

Mocks sind auf die Session beschränkt, die sie erstellt hat. Die drei Mock-Tools sind ausgeblendet bis `enable_tools({ groups: ["mocks"] })`. Ein Mock zielt entweder auf den Browser oder auf eine Electron-API, ausgewählt mit `mockType`. `mockType` ist in WebDriver-Sessions standardmäßig `browser` und in Electron-Sessions erforderlich. Appium-Sessions unterstützen keine Mocks.

| Parameter    | Typ                     | Erforderlich              | Beschreibung                                                                      |
| ------------ | ----------------------- | ------------------------- | --------------------------------------------------------------------------------- |
| `mockType`   | `"browser" \| "electron"` | Electron-Sessions         | Welche Art von Mock erstellt oder gelesen wird. Standardmäßig `browser` in WebDriver-Sessions |
| `apiName`    | string                  | `electron`-Mocks          | Electron-API-Modul, z. B. `dialog`, `app` oder `clipboard`                        |
| `funcName`   | string                  | `electron`-Mocks          | API-Funktion, z. B. `showOpenDialog` oder `getName`                               |
| `url`        | string                  | `browser`-Mocks           | Abzufangendes URL-Glob, z. B. `**/api/todos`                                      |
| `method`     | string                  | —                         | Nur Browser-Mocks: Filter für die Anfragemethode, z. B. `get`                     |

### `mock` {#mock}

Konfiguriert einen session-bezogenen Mock. Browser-Mocks fangen die Netzwerkanfragen ab, die zu `url` passen. Sie benötigen eine BiDi-fähige Session, gestartet mit `capabilities: { webSocketUrl: true }`. Electron-Mocks ersetzen eine Electron-API-Funktion im Hauptprozess und benötigen eine Electron-Session.

Lassen Sie `behavior` weg, um zu beobachten. Der Mock zeichnet dann passende Anfragen auf, ohne sie zu verändern, und Sie lesen sie mit `get_mock_calls` aus. Ein bestehender Mock behält sein konfiguriertes Verhalten, wenn Sie `mock` erneut ohne eines aufrufen; verwenden Sie daher `manage_mock` mit `action: "reset"`, um ihn wieder auf reines Beobachten zu setzen.

| Parameter    | Typ                                                                                                               | Erforderlich | Standard                                             | Beschreibung                                                                                                                                          |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `behavior`   | `"mockReturnValue" \| "mockReturnValueOnce" \| "mockResolvedValue" \| "mockResolvedValueOnce" \| "mockRejectedValue" \| "mockRejectedValueOnce"` (Electron) oder `"respond" \| "respondOnce" \| "abort" \| "abortOnce" \| "redirect" \| "redirectOnce"` (Browser) | — | Electron: `mockReturnValue`. Browser: keines (beobachten) | Was der Mock tut. `Once`-Verhalten gelten nur für den nächsten passenden Aufruf          |
| `value`      | beliebiges JSON                                                                                                   | —        | —                                                    | Electron: der zurückzugebende, aufzulösende oder abzulehnende Wert. Browser `respond`: der Response-Body, erforderlich (`""` für einen leeren Body). Browser `redirect`: die Ziel-URL, erforderlich. Für `abort` und Beobachten weglassen |
| `statusCode` | number                                                                                                            | —        | —                                                    | Nur Browser-`respond`-Verhalten: Statuscode der Antwort                                                                                               |
| `headers`    | Objekt aus Strings                                                                                                | —        | —                                                    | Nur Browser-`respond`-Verhalten: Überschreibungen der Antwort-Header                                                                                  |

Wiederholte Aufrufe behalten den Aufrufverlauf bei. In die Warteschlange gestellte `Once`-Werte überstehen weitere `Once`-Aufrufe, aber ein späteres dauerhaftes Verhalten (ein Nicht-`Once`-Verhalten wie `respond`, `abort`, `redirect` oder `mockResolvedValue`) ersetzt die Warteschlange.

```js
// Jede Anfrage an die API beobachten, ohne sie zu verändern
mock({ url: "**/api/**" })
get_mock_calls({ url: "**/api/**" })

// GET-Anfragen an die API mit einer leeren Liste beantworten
mock({ url: "**/api/todos", method: "get", behavior: "respond", value: "[]", statusCode: 200, headers: { "content-type": "application/json" } })

// Den nächsten dialog.showOpenDialog-Aufruf in einer Electron-Session als abgebrochen auflösen lassen
mock({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog", behavior: "mockResolvedValueOnce", value: { canceled: true, filePaths: [] } })
```

---

### `get_mock_calls` {#get_mock_calls}

Liest die Argumente jedes aufgezeichneten Aufrufs eines Mocks, mit denselben Zielfeldern wie `mock`. Gibt `{ "calls": [...], "callCount": n }` als JSON zurück. Schlägt fehl, wenn für dieses Ziel noch kein Mock existiert. **Nur lesend.**

```js
get_mock_calls({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog" })
```

---

### `manage_mock` {#manage_mock}

Verwaltet einen bestehenden Mock, mit denselben Zielfeldern wie `mock`. Die `action` bestimmt, wie weit die Bereinigung geht:

| `action`  | Wirkung                                                                                                   |
| --------- | --------------------------------------------------------------------------------------------------------- |
| `clear`   | Entfernt den Aufrufverlauf. Das konfigurierte Verhalten bleibt bestehen                                   |
| `reset`   | Entfernt den Aufrufverlauf, das konfigurierte Verhalten und alle wartenden `Once`-Werte. Der Mock beobachtet weiterhin |
| `restore` | Stellt das ursprüngliche Verhalten wieder her und gibt den Mock frei. Ein späterer `mock`-Aufruf erstellt ihn neu |

```js
manage_mock({ url: "**/api/todos", action: "restore" })
```

## Cloud-Anbieter {#cloud-providers}

### `list_apps` {#list_apps}

Listet Apps auf, die zu einem Cloud-Anbieter hochgeladen wurden (BrowserStack App Automate, Sauce Labs App Storage, TestMu, TestingBot Storage oder Digital.ai Applications). Liest anbieterspezifische Zugangsdaten aus der Umgebung. Sessionlos und ausgeblendet bis `enable_tools({ groups: ["cloud-apps"] })`.

| Parameter          | Typ                                                                                        | Erforderlich | Standard         | Beschreibung                                                                |
| ------------------ | ------------------------------------------------------------------------------------------ | -------- | ---------------- | --------------------------------------------------------------------------- |
| `provider`         | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | Cloud-Anbieter                                                              |
| `sortBy`           | `"app_name" \| "uploaded_at"`                                                               | —        | `"uploaded_at"`  | Sortierreihenfolge                                                          |
| `organizationWide` | boolean                                                                                    | —        | `false`          | (Nur BrowserStack) Apps aller Benutzer der Organisation auflisten           |
| `limit`            | number                                                                                     | —        | `20`             | Maximale Ergebnisse. Gilt, wenn `organizationWide` `true` ist               |
| `region`           | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Sauce-Labs-Region                                                           |

```js
// Apps bei jedem Anbieter auflisten
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs", region: "us-west-1" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

---

### `upload_app` {#upload_app}

Lädt eine lokale `.apk` oder `.ipa` zu einem Cloud-Anbieter hoch (BrowserStack, Sauce Labs, TestMu, TestingBot oder Digital.ai). Gibt die App-URL zur Verwendung in `start_session` zurück. Sessionlos und ausgeblendet bis `enable_tools({ groups: ["cloud-apps"] })`.

| Parameter  | Typ                                                                                        | Erforderlich | Standard         | Beschreibung                                     |
| ---------- | ------------------------------------------------------------------------------------------ | -------- | ---------------- | ------------------------------------------------ |
| `provider` | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | Cloud-Anbieter                                   |
| `path`     | string                                                                                     | ✓        | —                | Absoluter Pfad zur `.apk`- oder `.ipa`-Datei     |
| `customId` | string                                                                                     | —        | —                | Optionale benutzerdefinierte ID, um die App später zu referenzieren |
| `region`   | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Sauce-Labs-Region                                |

```js
// Zu jedem Anbieter hochladen
upload_app({ provider: "browserstack", path: "/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", region: "us-west-1" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

## Dokumentation {#documentation}

### `query_docs` {#query_docs}

Durchsucht die offizielle WebdriverIO-Dokumentation und gibt die relevantesten Auszüge zurück, jeweils mit Seitentitel, Abschnittspfad, `path` und Score. Der Korpus wird bei der ersten Verwendung abgerufen und lokal zwischengespeichert. Sessionlos, nur lesend und auf jeder Plattform aufgelistet. Ergebnisse werden im TOON-Format zurückgegeben.

Suchen Sie mit 2 bis 3 markanten Schlüsselwörtern, nicht mit einem Satz. `appium setup`, `devtools trace.zip` und `allure reporter` liefern jeweils die richtige Seite zuerst, während eine vollständige Frage das Ranking verwässert. Ein Wort kann auch mit einer nicht verwandten Seite kollidieren: `wire` trifft auf Wire Protocol. Wenn eine Suche danebengeht, versuchen Sie es daher erneut mit dem exakten Seitentitel. Um zu stöbern statt zu suchen, lesen Sie die Ressource `wdio://docs/index` für alle Seitentitel und Slugs und dann `wdio://docs/page/{slug}` für eine einzelne Seite vollständig.

Zitieren Sie den `path` jeder Seite, auf die Sie sich stützen.

| Parameter  | Typ     | Erforderlich | Standard | Beschreibung                                                                       |
| ---------- | ------- | -------- | ------- | ---------------------------------------------------------------------------------- |
| `query`    | string  | ✓        | —       | 2–3 markante Schlüsselwörter: ein API-Name, Konfigurationsschlüssel, Seitentitel oder Feature |
| `limit`    | number  | —        | `5`     | Anzahl der Ergebnisse (1–20)                                                       |
| `fullPage` | boolean | —        | `false` | Die vollständigen gefundenen Seiten statt Auszügen zurückgeben                     |

```js
query_docs({ query: "appium setup" })
query_docs({ query: "devtools trace.zip", fullPage: true, limit: 3 })
```