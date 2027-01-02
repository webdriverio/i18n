---
id: configuration
title: Konfiguration
description: "Konfigurieren Sie den WebdriverIO MCP-Server, einschließlich Session-, Browser-, Mobile-, Cloud-Provider-, Elementerkennungs- und Appium-Optionen."
---

Diese Seite dokumentiert alle Konfigurationsoptionen für den WebdriverIO MCP-Server.

## MCP-Server-Konfiguration {#mcp-server-configuration}

Der MCP-Server wird über Konfigurationsdateien oder Befehle konfiguriert.

### Grundkonfiguration {#basic-configuration}

Bearbeiten Sie Ihre MCP-Konfigurationsdatei (z. B. `./.mcp.json`) und fügen Sie Folgendes hinzu:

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

## Umgebungsvariablen {#environment-variables}

Der Server liest diese Variablen aus der Umgebung, die ihn startet.

| Variable                | Standard      | Beschreibung                                                                                                                                                                                                                                                                                  |
| ----------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WDIO_MCP_TOOLS`        | nicht gesetzt | Auf `all` setzen, um alle Tools ab dem Start aufzulisten. Standardmäßig bleiben Tools, die nicht für die Plattform der aktuellen Session gelten, sowie Tools in optionalen Gruppen verborgen, bis eine passende Session startet oder der Client `enable_tools` aufruft. Verwenden Sie `all` für Clients, die Änderungen an der Tool-Liste ignorieren.    |
| `WDIO_MCP_NETWORK_LOGS` | `none`        | Standardwert für `networkLogs` bei `start_session`: `none`, `failures` oder `all`. Ein `networkLogs`-Argument beim Aufruf überschreibt ihn. Ein ungültiger Wert lässt den Serverstart fehlschlagen.                                                                                                                           |
| `WDIO_MCP_CACHE_DIR`    | `~/.wdio-mcp` | Verzeichnis für den zwischengespeicherten WebdriverIO-Dokumentationskorpus, der von `query_docs` und den `wdio://docs/*`-Ressourcen verwendet wird.                                                                                                                                                                                     |
| `APPIUM_URL`            | `127.0.0.1`   | Hostname des lokalen Appium-Servers, ohne Schema.                                                                                                                                                                                                                                       |
| `APPIUM_URL_PORT`       | `4723`        | Port des lokalen Appium-Servers.                                                                                                                                                                                                                                                             |
| `APPIUM_PATH`           | `/`           | Basispfad des lokalen Appium-Servers.                                                                                                                                                                                                                                                        |
| `APPIUM_PROTOCOL`       | `http`        | Protokoll des lokalen Appium-Servers.                                                                                                                                                                                                                                                         |

`appiumConfig` bei `start_session` überschreibt die `APPIUM_*`-Werte für diese Session.

## Session-Optionen {#session-options}

Alle Session-Optionen werden an das Tool `start_session` übergeben. Es gibt ein einziges einheitliches Tool für Browser- und Mobile-Sessions; der Parameter `platform` bestimmt den Session-Typ.

### Allgemeine Optionen {#common-options}

#### `platform` {#platform}

<Option type={`"browser" | "electron" | "ios" | "android"`} required="Ja">

Die zu automatisierende Plattform. Siehe [Electron-Session-Optionen](#electron-session-options) für `"electron"`.

</Option>
#### `provider` {#provider}

<Option type={`"local" | "browserstack" | "saucelabs" | "testmu" | "testingbot" | "digitalai" | "external"`} default={`"local"`} required="Nein">

Wo die Session läuft. Verwenden Sie einen Cloud-Provider-Namen für Remote-Geräte; jeder erfordert eigene Umgebungsvariablen. Verwenden Sie `external` für einen beliebigen W3C-WebDriver-Endpunkt. Siehe [Cloud-Provider](./cloud-providers) für Details.

</Option>
## Browser-Session-Optionen {#browser-session-options}

Optionen für Sessions mit `platform: "browser"`.

### `browser` {#browser}

<Option type={`"chrome" | "firefox" | "edge" | "safari"`} required="Ja (für Browser-Plattform)">

Zu startender Browser.

</Option>
### `browserVersion` {#browserversion}

<Option type="string" default={`"latest"`} required="Nein">

Browser-Version. Nur für Cloud-Provider (Standard: latest).

</Option>
### `os` / `osVersion` {#os--osversion}

<Option type="string" required="Nein">

Betriebssystem für Browser-Sessions bei Cloud-Providern. Die Werte sind providerspezifisch und werden unverändert weitergegeben; siehe [Werte für Betriebssysteme](./cloud-providers#operating-system-values).

</Option>
### `headless` {#headless}

<Option type="boolean" default="true" required="Nein">

Browser im Headless-Modus ausführen (kein sichtbares Fenster). Auf `false` setzen, um den Browser zu sehen.

</Option>
### `windowWidth` {#windowwidth}

<Option type="number" default="1280" required="Nein">

-   **Bereich:** `400` - `3840`

Anfängliche Breite des Browserfensters in Pixeln.

</Option>
### `windowHeight` {#windowheight}

<Option type="number" default="800" required="Nein">

-   **Bereich:** `400` - `2160`

Anfängliche Höhe des Browserfensters in Pixeln.

</Option>
### `navigationUrl` {#navigationurl}

<Option type="string" required="Nein">

URL, zu der direkt nach dem Start des Browsers navigiert wird. Effizienter, als `start_session` und anschließend separat `navigate` aufzurufen.

</Option>
### `attach` {#attach}

<Option type="boolean" default="false" required="Nein">

An eine bestehende Chrome-Instanz anhängen, anstatt eine neue zu starten. Nach `launch_chrome` verwenden, um sich über CDP zu verbinden.

</Option>
### `attachConfig` {#attachconfig}

<Option type={`{ port?: number; host?: string }`} default={`{ port: 9222, host: "localhost" }`} required="Nein">

Verbindungskonfiguration für das Chrome Remote Debugging. Gilt nur bei `attach: true`.

</Option>
## Mobile-Session-Optionen {#mobile-session-options}

Optionen für Sessions mit `platform: "ios"` oder `platform: "android"`.

### `deviceName` {#devicename}

<Option type="string" required="Ja (für mobile Plattformen)">

Name des Geräts, Simulators oder Emulators.

**Beispiele:**
-   iOS-Simulator: `"iPhone 16"`, `"iPad Air (5th generation)"`
-   Android-Emulator: `"Pixel 7"`, `"Nexus 5X"`
-   Echtes Gerät: Der Gerätename, wie er in Ihrem System angezeigt wird

</Option>
### `platformVersion` {#platformversion}

<Option type="string" required="Nein">

OS-Version des Geräts/Simulators/Emulators (z. B. `"18.0"` für iOS, `"14"` für Android).

</Option>
### `automationName` {#automationname}

<Option type={`"XCUITest" | "UiAutomator2"`} required="Nein">

Automatisierungstreiber. Standardmäßig `XCUITest` für iOS und `UiAutomator2` für Android.

</Option>
### `udid` {#udid}

<Option type="string" required="Nein (Erforderlich für echte iOS-Geräte)">

Unique Device Identifier. Erforderlich für echte iOS-Geräte (40-stellige Kennung).

**UDID ermitteln:**
-   **iOS:** Gerät verbinden, Finder öffnen, auf das Gerät klicken → Seriennummer (anklicken, um die UDID anzuzeigen)
-   **Android:** `adb devices` im Terminal ausführen

</Option>
### `appPath` {#apppath}

<Option type="string" required="Nein">

Pfad zur Anwendungsdatei, die installiert und gestartet werden soll.

**Unterstützte Formate:**
-   iOS-Simulator: `.app`-Verzeichnis
-   Echtes iOS-Gerät: `.ipa`-Datei
-   Android: `.apk`-Datei

Entweder muss `appPath` angegeben werden, oder `noReset: true`, um sich mit einer bereits laufenden App zu verbinden.

</Option>
### `app` {#app}

<Option type="string" required="Nein">

App-URL des Cloud-Providers (`bs://...` für BrowserStack, `storage:filename=` für Sauce Labs, `lt://...` für TestMu, TestingBot app_url, `cloud:<name>` für Digital.ai) oder `customId`. Wird anstelle von `appPath` für mobile Cloud-Sessions verwendet.

</Option>
### `appWaitActivity` {#appwaitactivity}

<Option type="string" required="Nein (nur Android)">

Activity, auf die beim App-Start gewartet wird. Wenn nicht angegeben, wird die Haupt-/Launcher-Activity der App verwendet.

**Beispiel:** `"com.example.app.MainActivity"`

</Option>
### Optionen für den Session-Zustand {#session-state-options}

#### `noReset` {#noreset}

<Option type="boolean" required="Nein">

Den App-Zustand zwischen Sessions beibehalten. Bei `true`:
-   App-Daten bleiben erhalten (Anmeldestatus, Einstellungen usw.)
-   Die Session wird **getrennt** statt geschlossen (die App läuft weiter)
-   Kann ohne `appPath` verwendet werden, um sich mit einer bereits laufenden App zu verbinden

</Option>
#### `fullReset` {#fullreset}

<Option type="boolean" required="Nein">

Die App vor der Session vollständig zurücksetzen:
-   iOS: Deinstalliert die App und installiert sie neu
-   Android: Löscht App-Daten und Cache

Setzen Sie `fullReset: false` zusammen mit `noReset: true`, um den App-Zustand vollständig zu erhalten.

</Option>
### Session-Timeout {#session-timeout}

#### `newCommandTimeout` {#newcommandtimeout}

<Option type="number" default="300" required="Nein">

Wie lange (in Sekunden) Appium auf einen neuen Befehl wartet, bevor die Session beendet wird. Für längere Debugging-Sessions erhöhen.

</Option>
### Automatische Behandlung {#automatic-handling}

#### `autoGrantPermissions` {#autograntpermissions}

<Option type="boolean" default="true" required="Nein">

App-Berechtigungen bei Installation/Start automatisch erteilen (Kamera, Mikrofon, Standort usw.).

:::note Nur Android
Diese Option betrifft hauptsächlich Android. iOS-Berechtigungen müssen aufgrund von Systemeinschränkungen anders behandelt werden.
:::

</Option>
#### `autoAcceptAlerts` {#autoacceptalerts}

<Option type="boolean" default="true" required="Nein">

Systemmeldungen (Dialoge) während der Automatisierung automatisch akzeptieren („Mitteilungen erlauben?“ usw.).

</Option>
#### `autoDismissAlerts` {#autodismissalerts}

<Option type="boolean" default="false" required="Nein">

Systemmeldungen ablehnen, anstatt sie zu akzeptieren. Hat bei `true` Vorrang vor `autoAcceptAlerts`.

</Option>
### Appium-Server-Verbindung {#appium-server-connection}

Überschreiben Sie die Appium-Server-Verbindung pro Session mit `appiumConfig`:

```js
start_session({
  platform: "ios",
  deviceName: "iPhone 16",
  appPath: "/path/to/app.app",
  appiumConfig: { host: "192.168.1.100", port: 4724, path: "/wd/hub" }
})
```

#### `appiumConfig` {#appiumconfig}

<Option type={`{ host?: string; port?: number; path?: string; protocol?: string }`} required="Nein">

Appium-Server-Verbindung. Standardmäßig werden die `APPIUM_*`-Umgebungsvariablen verwendet, oder `{ host: "127.0.0.1", port: 4723, path: "/" }`, wenn diese nicht gesetzt sind.

</Option>
## Electron-Session-Optionen {#electron-session-options}

Optionen für Sessions mit `platform: "electron"`. Electron läuft nur lokal (`provider: "local"`), und der Server verwaltet seinen Lebenszyklus: An Electron-Sessions kann nicht angehängt werden, und `close_session` kann sie nicht trennen.

Verweisen Sie die Session mit `electronRootDir` auf die App, oder mit `capabilities`, die `wdio:electronServiceOptions` mit `appBinaryPath` oder `appEntryPoint` enthalten.

### `electronRootDir` {#electronrootdir}

<Option type="string" required="Bedingt">

Projektstammverzeichnis, das zur Erkennung der Electron-Builder- oder Forge-Konfiguration verwendet wird. Erforderlich, sofern `capabilities` nicht `wdio:electronServiceOptions` mit `appBinaryPath` oder `appEntryPoint` setzt.

</Option>
### `electronDeeplinkScheme` {#electrondeeplinkscheme}

<Option type="string" required="Nein">

URI-Schema ohne Doppelpunkt (zum Beispiel `myapp`), das `trigger_electron_deeplink` verwendet. Wird in Kleinbuchstaben gespeichert.

</Option>
## Cloud-Provider-Optionen {#cloud-provider-options}

### Zugangsdaten {#credentials}

Jeder Cloud-Provider erfordert eigene Umgebungsvariablen:

| Provider     | Variable für Benutzername    | Variable für Access Key   |
| ------------ | ---------------------------- | ------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (Host) | `DIGITALAI_ACCESS_KEY`    |

Setzen Sie diese, bevor Sie den MCP-Server starten.

### `region` {#region}

<Option type={`"us-west-1" | "eu-central-1" | "apac-southeast-1"`} default={`"eu-central-1"`} required="Nein">

Rechenzentrumsregion von Sauce Labs. Wird bei anderen Providern ignoriert.

</Option>
### `tunnel` {#tunnel}

<Option type={`boolean | "external"`} default="false" required="Nein">

Lokales Tunnel-Routing für Cloud-Provider-Sessions aktivieren (Zugriff auf localhost, Staging-Umgebungen, interne Dienste). Nur BrowserStack, Sauce Labs, TestMu und TestingBot starten Tunnel; Digital.ai bietet keine Tunnel-Unterstützung, daher hat das Flag dort keine Wirkung.

-   `true` — Startet den Tunnel automatisch vor der Session und stoppt ihn beim Schließen
-   `"external"` — Der Tunnel läuft bereits extern; setzt nur die providerspezifischen Flags

Bevor Sie `true` verwenden, lesen Sie die Local-Binary-Ressource des Providers (`wdio://browserstack/local-binary`, `wdio://saucelabs/local-binary`, `wdio://testmu/local-binary` oder `wdio://testingbot/local-binary`) für Einrichtungsanweisungen, die auf Ihr Betriebssystem und Ihre Architektur zugeschnitten sind.

</Option>
### `tunnelName` {#tunnelname}

<Option type="string" required="Nein">

Name zur Identifizierung des Tunnels. Erforderlich bei `tunnel: "external"`, um den laufenden Tunnel zuzuordnen. Bei `tunnel: true` wird automatisch ein eindeutiger Name generiert, falls keiner angegeben ist.

</Option>
### `reporting` {#reporting}

<Option type={`{ project?: string; build?: string; session?: string }`} required="Nein">

Session-Labels des Cloud-Providers, die im Dashboard des Providers sichtbar sind. Funktioniert identisch bei BrowserStack, Sauce Labs, TestMu und TestingBot. Digital.ai verwendet das Session-Label, oder das Projekt-Label, wenn keines gesetzt ist, als Testnamen; `build` wird nicht gesendet.

</Option>
### `trace` {#trace}

<Option type="boolean" default="false" required="Nein">

Trace-Aufzeichnung aktivieren. Wenn die Session geschlossen wird oder ein späterer `start_session`-Aufruf sie ersetzt, schreibt der Server eine Playwright-kompatible Zip-Datei nach `.trace/` im Arbeitsverzeichnis mit dem Namen `<timestamp>-<id8>.zip`. `<timestamp>` ist die ISO-Zeit, in der `:` und `.` durch `-` ersetzt sind, und `<id8>` sind die ersten acht Zeichen der Session-ID. Siehe [Traces anzeigen](#viewing-traces).

</Option>
## Optionen zur Elementerkennung {#element-detection-options}

Optionen für das Tool `get_elements`.

### `inViewportOnly` {#inviewportonly}

<Option type="boolean" default="false" required="Nein">

Nur Elemente zurückgeben, die im aktuellen Viewport sichtbar sind. Auf `true` setzen, um die Ergebnisse auf langen Seiten zu reduzieren.

</Option>
### `includeContainers` {#includecontainers}

<Option type="boolean" default="false" required="Nein">

Container-/Layout-Elemente in die Ergebnisse einbeziehen:

**Android-Container:** `ViewGroup`, `FrameLayout`, `LinearLayout`, `RelativeLayout`, `ConstraintLayout`, `ScrollView`, `RecyclerView`

**iOS-Container:** `View`, `StackView`, `CollectionView`, `ScrollView`, `TableView`

</Option>
### `includeBounds` {#includebounds}

<Option type="boolean" default="false" required="Nein">

Koordinaten der Bounding Box des Elements (x, y, Breite, Höhe) in die Antwort aufnehmen.

</Option>
### Paginierung {#pagination}

#### `limit` {#limit}

<Option type="number" default="0 (unbegrenzt)" required="Nein">

Maximale Anzahl zurückzugebender Elemente.

</Option>
#### `offset` {#offset}

<Option type="number" default="0" required="Nein">

Anzahl der Elemente, die vor der Rückgabe der Ergebnisse übersprungen werden.

**Beispiel:** Elemente 21–40 abrufen:
```text
Get elements with limit 20 and offset 20
```

</Option>
## Optionen für den Accessibility Tree {#accessibility-tree-options}

Optionen für das Tool `get_accessibility_tree`, das nur für Electron-Sessions aufgelistet wird. Browser verwenden `snapshot`.

### `limit` {#limit-1}

<Option type="number" default="0 (unbegrenzt)" required="Nein">

Maximale Anzahl zurückzugebender Knoten.

</Option>
### `offset` {#offset-1}

<Option type="number" default="0" required="Nein">

Anzahl der Knoten, die für die Paginierung übersprungen werden.

</Option>
### `roles` {#roles}

<Option type="string[]" default="Alle Rollen" required="Nein">

Auf bestimmte Accessibility-Rollen filtern.

**Häufige Rollen:** `button`, `link`, `textbox`, `checkbox`, `radio`, `heading`, `img`, `listitem`

**Beispiel:** Nur Buttons und Links abrufen:
```text
Get accessibility tree filtered to button and link roles
```

</Option>
## Screenshot {#screenshot}

Das Tool `get_screenshot` nimmt keine Parameter entgegen. Screenshots werden automatisch verarbeitet:

| Optimierung        | Wert     | Beschreibung                                                  |
| ------------------ | -------- | ------------------------------------------------------------- |
| Max. Abmessung     | 2000px   | Bilder größer als 2000px werden verkleinert                   |
| Max. Dateigröße    | 1MB      | Bilder werden komprimiert, um unter 1MB zu bleiben            |
| Format             | PNG/JPEG | PNG mit maximaler Komprimierung; JPEG, falls für die Größe nötig |

## Traces anzeigen {#viewing-traces}

`wdio-show-trace` ist ein Bin des Pakets `@wdio/mcp`. Es stellt eine Trace-Zip-Datei auf einem lokalen Port bereit und öffnet sie im Trace-Viewer unter [player.vibium.dev](https://player.vibium.dev).

```sh
# Newest zip in ./.trace
npx -p @wdio/mcp wdio-show-trace

# A specific zip
npx -p @wdio/mcp wdio-show-trace path/to/trace.zip
```

Ohne Pfad öffnet es die neueste `.zip`-Datei in `./.trace` nach Änderungszeitpunkt. Drücken Sie Strg+C, um den Server zu stoppen.

## Session-Verhalten {#session-behavior}

### Session-Typen {#session-types}

| Typ        | Beschreibung          | Automatisches Trennen                          |
| ---------- | --------------------- | ---------------------------------------------- |
| `browser`  | Browser-Session       | Nein                                           |
| `electron` | Electron-App-Session  | Nein                                           |
| `ios`      | iOS-App-Session       | Ja (bei `noReset: true` oder ohne `appPath`)   |
| `android`  | Android-App-Session   | Ja (bei `noReset: true` oder ohne `appPath`)   |

### Benannte Sessions {#named-sessions}

Der Server kann mehrere Sessions gleichzeitig ausführen. Jede Session hat eine Session-ID und kann zusätzlich einen Namen haben.

-   Geben Sie einer Session in `start_session` oder `attach_session` einen `name`. Namen müssen unter den aktiven Sessions eindeutig sein.
-   `onExisting: "close"` (Standard) ersetzt die aktive Session. `onExisting: "keep"` lässt die bestehenden Sessions weiterlaufen. Eine beibehaltene Session wird nicht zur Standard-Session, wenn bereits eine existiert; sprechen Sie sie daher über ihren Namen an.
-   Übergeben Sie `session` (einen Namen oder eine Session-ID) an ein beliebiges Tool, um diese Session anzusprechen. Ohne diesen Parameter wirkt das Tool auf die Standard-Session.
-   Ergebnisse eines gezielten Aufrufs oder eines beliebigen Aufrufs, während mehr als eine Session aktiv ist, beginnen mit `[session: <name> (<id8>)]`. Unbenannte Sessions zeigen `[session: <id8>]`.
-   Ein Tool, das nicht für die Plattform einer Session gilt, gibt für diese Session einen Fehler zurück.
-   Namen bestehen nur, solange der Serverprozess läuft.

```js
start_session({ name: "shop", platform: "browser", browser: "chrome", navigationUrl: "https://example.com" })
start_session({ name: "admin", onExisting: "keep", platform: "browser", browser: "firefox" })
snapshot({ session: "admin" })
```

### Trennen vs. Schließen {#detach-vs-close}

| Aktion       | `detach: false` (Schließen)           | `detach: true` (Trennen)                          |
| ------------ | ------------------------------------- | ------------------------------------------------- |
| Browser      | Schließt den Browser vollständig      | Browser läuft weiter, WebDriver wird getrennt     |
| Mobile App   | Beendet die App                       | App läuft im aktuellen Zustand weiter             |
| Anwendungsfall | Sauberer Neustart für die nächste Session | Zustand erhalten, manuelle Inspektion        |

## Überlegungen zur Performance {#performance-considerations}

### Browser-Automatisierung {#browser-automation}

-   **Headless-Modus** ist schneller, rendert aber keine visuellen Elemente
-   **Kleinere Fenstergrößen** verkürzen die Zeit für Screenshot-Aufnahmen
-   **Elementerkennung** ist durch eine einzige Skriptausführung optimiert
-   **Screenshot-Optimierung** hält Bilder unter 1MB für eine effiziente Verarbeitung

### Mobile-Automatisierung {#mobile-automation}

-   **XML-Page-Source-Parsing** benötigt nur 2 HTTP-Aufrufe (gegenüber 600+ bei herkömmlichen Elementabfragen)
-   **Accessibility-ID-Selektoren** sind am schnellsten und zuverlässigsten
-   **XPath-Selektoren** sind am langsamsten; nur als letzte Möglichkeit verwenden
-   **Paginierung** (`limit` und `offset`) reduziert den Token-Verbrauch bei Bildschirmen mit vielen Elementen

### Tipps zum Token-Verbrauch {#token-usage-tips}

| Einstellung                | Auswirkung                                                          |
| -------------------------- | ------------------------------------------------------------------- |
| `inViewportOnly: true`     | Filtert Elemente außerhalb des Bildschirms und verkleinert die Antwort |
| `includeContainers: false` | Schließt Layout-Elemente aus (ViewGroup usw.)                       |
| `includeBounds: false`     | Lässt x/y/Breite/Höhe-Daten weg                                     |
| `limit` mit Paginierung    | Verarbeitet Elemente stapelweise statt alle auf einmal              |

## Einrichtung des Appium-Servers {#appium-server-setup}

Stellen Sie vor der Nutzung der Mobile-Automatisierung sicher, dass Appium korrekt konfiguriert ist.

### Grundlegende Einrichtung {#basic-setup}

```sh
# Appium global installieren
npm install -g appium

# Treiber installieren
appium driver install xcuitest    # iOS
appium driver install uiautomator2  # Android

# Server starten
appium
```

### Benutzerdefinierte Server-Konfiguration {#custom-server-configuration}

```sh
# Mit benutzerdefiniertem Host und Port starten
appium --address 0.0.0.0 --port 4724

# Mit Logging starten
appium --log-level debug

# Mit bestimmtem Basispfad starten
appium --base-path /wd/hub
```

### Installation überprüfen {#verify-installation}

```sh
# Installierte Treiber prüfen
appium driver list --installed

# Appium-Version prüfen
appium --version

# Verbindung testen
curl http://localhost:4723/status
```

## Fehlerbehebung bei der Konfiguration {#troubleshooting-configuration}

### MCP-Server startet nicht {#mcp-server-not-starting}

1. Prüfen Sie, ob npm/npx installiert ist: `npm --version`
2. Versuchen Sie, ihn manuell auszuführen: `npx @wdio/mcp`
3. Prüfen Sie die Logs Ihres Harness auf Fehler

### Probleme mit der Appium-Verbindung {#appium-connection-issues}

1. Prüfen Sie, ob Appium läuft: `curl http://localhost:4723/status`
2. Prüfen Sie, ob `appiumConfig` in `start_session` mit den Einstellungen des Appium-Servers übereinstimmt
3. Stellen Sie sicher, dass die Firewall Verbindungen auf dem Appium-Port zulässt

### Session startet nicht {#session-wont-start}

1. **Browser:** Stellen Sie sicher, dass der Zielbrowser installiert ist
2. **iOS:** Prüfen Sie, ob Xcode und Simulatoren verfügbar sind
3. **Android:** Prüfen Sie `ANDROID_HOME` und ob der Emulator läuft
4. Sehen Sie sich die Logs des Appium-Servers für detaillierte Fehlermeldungen an

### Session-Timeouts {#session-timeouts}

Wenn Sessions während des Debuggings in ein Timeout laufen:
1. Erhöhen Sie `newCommandTimeout` beim Starten der Session
2. Verwenden Sie `noReset: true`, um den Zustand zwischen Sessions zu erhalten
3. Verwenden Sie `detach: true` beim Schließen, damit die App weiterläuft