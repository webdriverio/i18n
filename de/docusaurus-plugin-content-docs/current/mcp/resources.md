---
id: resources
title: Ressourcen
description: "Lies den Live-Sitzungsstatus, den Sitzungsverlauf und Einrichtungsdetails für Cloud-Anbieter über die schreibgeschützten wdio://-Ressourcen des WebdriverIO MCP-Servers."
---

MCP-Ressourcen bieten schreibgeschützten Zugriff auf den Live-Sitzungsstatus. Im Gegensatz zu Tools werden Ressourcen vom KI-Modell nach Bedarf abgerufen; sie führen keine Aktionen aus. Alle Ressourcen verwenden das URI-Schema `wdio://`.

## Wann Ressourcen und wann Tools verwenden {#when-to-use-resources-vs-tools}

- **Ressourcen** — Umgebungszustand, der sich während der Interaktion ändert: aktuelle Elemente, Screenshot, Cookies, Accessibility-Baum. Lies sie, bevor du handelst, um zu verstehen, was auf dem Bildschirm zu sehen ist.
- **Tools** — Aktionen, die den Zustand verändern: Klicken, Navigieren, Werte setzen.

Bevorzuge `wdio://session/current/elements` gegenüber `get_screenshot` für die Elementerkennung; es liefert sofort verwendbare Selektoren und verbraucht deutlich weniger Tokens.

## Sitzungsverlauf {#session-history}

### `wdio://sessions` {#wdiosessions}

Index aller Browser- und App-Sitzungen mit Metadaten und Schrittanzahl.

```json
{
  "sessions": [
    {
      "sessionId": "abc-123",
      "type": "browser",
      "startedAt": "2024-01-15T10:00:00.000Z",
      "endedAt": "2024-01-15T10:05:00.000Z",
      "stepCount": 12,
      "isCurrent": false
    }
  ]
}
```

---

### `wdio://session/current/steps` {#wdiosessioncurrentsteps}

JSON-Schrittprotokoll für die aktuell aktive Sitzung. Enthält alle aufgezeichneten Automatisierungsschritte mit Tool-Namen, Parametern und Zeitstempeln.

---

### `wdio://session/current/code` {#wdiosessioncurrentcode}

Generiertes WebdriverIO-JavaScript für die aktuell aktive Sitzung. Wird automatisch aus den aufgezeichneten Schritten erzeugt. Füge es in eine WebdriverIO-Testdatei ein, um die Sitzung erneut abzuspielen.

---

### `wdio://session/{sessionId}/steps` {#wdiosessionsessionidsteps}

Schrittprotokoll für eine bestimmte Sitzung anhand ihrer ID. URI-Template — ersetze `{sessionId}` durch die ID aus `wdio://sessions`.

---

### `wdio://session/{sessionId}/code` {#wdiosessionsessionidcode}

Generiertes WebdriverIO-JavaScript für eine bestimmte Sitzung anhand ihrer ID. URI-Template — ersetze `{sessionId}` durch die ID aus `wdio://sessions`.

## Live-Seitenstatus (aktuelle Sitzung) {#live-page-state-current-session}

### `wdio://session/current/elements` {#wdiosessioncurrentelements}

Interagierbare Elemente auf der aktuellen Seite. Liefert sofort verwendbare Selektoren, Elementtext und Sichtbarkeitsinformationen.

**Dies ist die primäre Ressource, um zu verstehen, was auf dem Bildschirm zu sehen ist.** Lies sie, bevor du klickst oder tippst. Viel schneller und günstiger als ein Screenshot.

Für erweiterte Filterung (nur Viewport, Container, Bounding Boxes, Paginierung) verwende stattdessen das Tool `get_elements`.

---

### `wdio://session/current/accessibility` {#wdiosessioncurrentaccessibility}

Accessibility-Baum der aktuellen Seite. Liefert standardmäßig alle Knoten mit Rolle, Name, Selektor und Zustandsattributen. Nur für Browser. Verwende auf Mobilgeräten `wdio://session/current/elements`.

```json
{
  "total": 84,
  "showing": 84,
  "hasMore": false,
  "nodes": [
    {
      "role": "button",
      "name": "Submit",
      "selector": "button.submit-btn",
      "disabled": false
    }
  ]
}
```

Für gefilterte Ergebnisse (nach Rolle, paginiert) verwende das Tool `get_accessibility_tree`. Es wird nur für Electron-Sitzungen angeboten; verwende in Browsern `snapshot`.

---

### `wdio://session/current/screenshot` {#wdiosessioncurrentscreenshot}

Screenshot der aktuellen Seite bzw. des aktuellen Bildschirms als Base64-kodiertes Bild. Wird automatisch skaliert (max. 2000px) und komprimiert (max. 1 MB).

Verwende ihn zur visuellen Überprüfung oder zum Debuggen des Layouts. Für die Elementerkennung solltest du `wdio://session/current/elements` bevorzugen.

---

### `wdio://session/current/cookies` {#wdiosessioncurrentcookies}

Alle Cookies der aktuellen Browser-Sitzung.

```json
[
  {
    "name": "session_token",
    "value": "abc123",
    "domain": "example.com",
    "path": "/",
    "httpOnly": true,
    "secure": true
  }
]
```

---

### `wdio://session/current/tabs` {#wdiosessioncurrenttabs}

Alle geöffneten Browser-Tabs der aktuellen Sitzung. Nur für Browser.

```json
[
  {
    "handle": "CDwindow-ABC",
    "title": "My App",
    "url": "https://example.com/dashboard",
    "isActive": true
  }
]
```

Verwende dies vor `switch_tab`, um das Ziel-Handle oder den Index zu finden.

---

### `wdio://session/current/contexts` {#wdiosessioncurrentcontexts}

Verfügbare Automatisierungskontexte (NATIVE_APP, WEBVIEW). Nur für Mobilgeräte.

```json
["NATIVE_APP", "WEBVIEW_com.example.app"]
```

---

### `wdio://session/current/context` {#wdiosessioncurrentcontext}

Aktuell aktiver Automatisierungskontext. Nur für Mobilgeräte.

```json
"NATIVE_APP"
```

---

### `wdio://session/current/app-state/{bundleId}` {#wdiosessioncurrentapp-statebundleid}

App-Lebenszyklusstatus für eine bestimmte Bundle-ID. Nur für Mobilgeräte. URI-Template — ersetze `{bundleId}` durch eine iOS-Bundle-ID oder einen Android-Paketnamen.

Liefert einen der folgenden Werte:
- `0` — nicht installiert
- `1` — läuft nicht
- `2` — läuft im Hintergrund (angehalten)
- `3` — läuft im Hintergrund
- `4` — läuft im Vordergrund

Für eine Ausgabe mit Namen verwende stattdessen das Tool `get_app_state`.

---

### `wdio://session/current/geolocation` {#wdiosessioncurrentgeolocation}

Aktuelle Überschreibung der Geräte-Geolokalisierung, die durch `set_geolocation` gesetzt wurde.

```json
{
  "latitude": 51.5074,
  "longitude": -0.1278,
  "altitude": 0
}
```

---

### `wdio://session/current/logs` {#wdiosessioncurrentlogs}

Sitzungsprotokolle der aktuellen Sitzung. Liefert Browser-Konsolenmeldungen und JavaScript-Exceptions (Chromium-Sitzungen), Logcat-Ausgaben (Android) oder Crash-/Syslog-Ausgaben (iOS).

```json
{
  "type": "browser",
  "logs": [
    { "level": "SEVERE", "message": "Uncaught TypeError: ...", "source": "javascript" },
    { "level": "INFO", "message": "Page loaded", "source": "console" }
  ]
}
```

---

### `wdio://session/current/capabilities` {#wdiosessioncurrentcapabilities}

Rohe Capabilities, die vom WebDriver- oder Appium-Server für die aktuelle Sitzung zurückgegeben wurden. Zum Debuggen gedacht; zeigt die tatsächlichen Werte, die der Treiber akzeptiert hat, einschließlich der vom Cloud-Anbieter oder von Appium angewendeten Standardwerte.

## Cloud-Anbieter {#cloud-providers}

### `wdio://browserstack/local-binary` {#wdiobrowserstacklocal-binary}

Plattformspezifische Download-URL und Anleitung zur Daemon-Einrichtung für das BrowserStack Local Binary. Lies dies, bevor du `tunnel: true` oder `tunnel: "external"` mit `provider: "browserstack"` verwendest; es enthält die exakten Befehle für dein Betriebssystem und deine Architektur.

```json
{
  "platform": "macOS",
  "arch": "arm64",
  "downloadUrl": "https://...",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./BrowserStackLocal --key YOUR_KEY",
    "stop": "...",
    "status": "..."
  }
}
```

---

### `wdio://saucelabs/local-binary` {#wdiosaucelabslocal-binary}

Plattformspezifische Download-URL und Anleitung zur Daemon-Einrichtung für Sauce Connect Proxy. Lies dies, bevor du `tunnel: "external"` mit `provider: "saucelabs"` verwendest; bei `tunnel: true` verwaltet das SDK Sauce Connect automatisch.

```json
{
  "platform": "Linux",
  "arch": "x64",
  "downloadUrl": "https://saucelabs.com/downloads/sc-4.9.2-linux.tar.gz",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./sc -u YOUR_USERNAME -k YOUR_ACCESS_KEY --region eu-central-1",
    "stop": "./sc --stop",
    "status": "./sc --status"
  }
}
```

---

### `wdio://testmu/local-binary` {#wdiotestmulocal-binary}

Plattformspezifische Download-URL und Anleitung zur Daemon-Einrichtung für TestMu Tunnel. Nur erforderlich für `tunnel: "external"` mit `provider: "testmu"` — bei `tunnel: true` verwaltet das SDK den Tunnel automatisch über `@lambdatest/node-tunnel`.

```json
{
  "platform": "Linux",
  "arch": "x64",
  "downloadUrl": "https://downloads.lambdatest.com/tunnel/v4/linux/64bit/LT_Linux.zip",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./LT --user YOUR_USERNAME --key YOUR_ACCESS_KEY",
    "stop": "./LT --user YOUR_USERNAME --key YOUR_ACCESS_KEY --stop",
    "status": "./LT --status"
  }
}
```

---

### `wdio://testingbot/local-binary` {#wdiotestingbotlocal-binary}

Download-URL und Anleitung zur Daemon-Einrichtung für TestingBot Tunnel. Der Tunnel ist ein plattformübergreifendes Java-JAR (erfordert Java 11+). Nur erforderlich für `tunnel: "external"` mit `provider: "testingbot"` — bei `tunnel: true` verwaltet das SDK den Tunnel automatisch über `testingbot-tunnel-launcher`.

```json
{
  "requirement": "MUST start the TestingBot Tunnel BEFORE calling start_session with tunnel: \"external\".",
  "runtime": "Java 11+ (17 LTS recommended)",
  "downloadUrl": "https://testingbot.com/downloads/testingbot-tunnel.zip",
  "setup": [
    "1. Download: curl -O https://testingbot.com/downloads/testingbot-tunnel.zip",
    "2. Unzip: unzip testingbot-tunnel.zip",
    "3. Start: java -jar testingbot-tunnel.jar YOUR_KEY YOUR_SECRET"
  ],
  "commands": {
    "start": "java -jar testingbot-tunnel.jar YOUR_KEY YOUR_SECRET",
    "stop": "Press Ctrl+C in the tunnel terminal, or kill the java process."
  }
}
```

## WebdriverIO-Dokumentation {#webdriverio-documentation}

Die Docs-Ressourcen stellen die offizielle WebdriverIO-Dokumentation bereit. Der Korpus wird von `https://webdriver.io/llms-full.txt` abgerufen und lokal zwischengespeichert; mit `WDIO_MCP_CACHE_DIR` lässt sich der Cache-Speicherort ändern. Verwende diese Ressourcen, wenn ein Auszug aus `query_docs` nicht ausreicht.

### `wdio://docs/index` {#wdiodocsindex}

Jede Dokumentationsseite als tabulatorgetrennte Zeile: Titel, Quellpfad und Slug. Suche hier den exakten Titel, bevor du mit `query_docs` suchst, und lies dann die Seite über `wdio://docs/page/{slug}`. Seiten ohne Pfad auf der Docs-Website werden ausgelassen, da sie Abschnitte von Seiten zu Drittanbieter-Paketen sind und keinen Slug haben.

---

### `wdio://docs/page/{slug}` {#wdiodocspageslug}

URI-Template: Ersetze `{slug}` durch einen Slug aus `wdio://docs/index`. Liefert die Seite als Markdown, gekürzt auf 40.000 Zeichen mit einem entsprechenden Hinweis. Ein Slug ist der Seitenpfad ohne das führende `/`, wobei jedes verbleibende `/` durch `~` ersetzt wird. Zum Beispiel wird `/docs/appium.md` zu `docs~appium.md`. Ein unbekannter Slug liefert eine Nur-Text-Meldung.