---
id: mcp
title: MCP (Model Context Protocol)
description: "Lassen Sie KI-Assistenten Browser und mobile Apps über den WebdriverIO MCP-Server automatisieren, einschließlich Installation, Verwendung mit Claude und verfügbaren Tools."
---

## Was kann es? {#what-can-it-do}

WebdriverIO MCP ist ein **Model Context Protocol (MCP) Server**, der es KI-Assistenten ermöglicht, Webbrowser und mobile Anwendungen zu automatisieren und mit ihnen zu interagieren.

### Warum WebdriverIO MCP? {#why-webdriverio-mcp}

-   **Mobile-First**: Im Gegensatz zu reinen Browser-MCP-Servern unterstützt WebdriverIO MCP die Automatisierung nativer iOS- und Android-Apps über Appium
-   **Plattformübergreifende Selektoren**: Die intelligente Elementerkennung generiert automatisch mehrere Lokalisierungsstrategien (Accessibility ID, XPath, UiAutomator, iOS Predicates)
-   **WebdriverIO-Ökosystem**: Basiert auf dem bewährten WebdriverIO-Framework mit seinem reichhaltigen Ökosystem an Services und Reportern

Es bietet eine einheitliche Schnittstelle für:

-   🖥️ **Desktop-Browser** (Chrome, Firefox, Edge, Safari, mit oder ohne Benutzeroberfläche)
-   **Electron-Apps** (Renderer-Automatisierung, Main-Process-Skripte und Deeplinks)
-   📱 **Native mobile Apps** (iOS-Simulatoren / Android-Emulatoren / echte Geräte über Appium)
-   📳 **Hybride mobile Apps** (Wechsel zwischen Native- und WebView-Kontext über Appium)
-   ☁️ **Cloud-Geräte** (BrowserStack, Sauce Labs, TestMu, TestingBot und Digital.ai Clouds für echte Geräte und Browser)

über das Paket [`@wdio/mcp`](https://www.npmjs.com/package/@wdio/mcp).

Dies ermöglicht KI-Assistenten:

-   **Browser starten und steuern** mit konfigurierbaren Abmessungen, Headless-Modus und optionaler initialer Navigation
-   **Websites navigieren** und mit Elementen interagieren (klicken, tippen, scrollen)
-   **Seiteninhalte analysieren** über den Accessibility Tree und die Erkennung sichtbarer Elemente mit Paginierungsunterstützung
-   **Screenshots aufnehmen**, die automatisch optimiert werden (skaliert, auf max. 1MB komprimiert)
-   **Cookies verwalten** für die Sitzungsverwaltung
-   **Mobile Geräte steuern** einschließlich Gesten (Tippen, Wischen, Drag and Drop)
-   **Kontexte wechseln** in hybriden Apps zwischen Native und WebView
-   **Skripte ausführen** - JavaScript in Browsern, Appium-Mobile-Befehle auf Geräten
-   **Gerätefunktionen handhaben** wie Rotation, Tastatur, Geolokalisierung
-   und vieles mehr, siehe die Optionen unter [Tools](./mcp/tools) und [Konfiguration](./mcp/configuration)

:::info

HINWEIS für mobile Apps
Die mobile Automatisierung erfordert einen laufenden Appium-Server mit den entsprechend installierten Treibern. Siehe [Voraussetzungen](#prerequisites) für Anweisungen zur Einrichtung.

:::

## Installation {#installation}

Der einfachste Weg, `@wdio/mcp` zu verwenden, ist über npx ohne lokale Installation:

```sh
npx @wdio/mcp
```

Oder installieren Sie es global:

```sh
npm install -g @wdio/mcp
```

## Verwendung mit Claude {#usage-with-claude}

Um WebdriverIO MCP mit Claude zu verwenden, passen Sie die Konfigurationsdatei an:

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

Starten Sie Ihre Umgebung nach dem Hinzufügen der Konfiguration neu. Die WebdriverIO MCP-Tools stehen dann für Browser- und Mobile-Automatisierungsaufgaben zur Verfügung.

### Verwendung mit Claude Code {#usage-with-claude-code}

Claude Code erkennt MCP-Server automatisch. Sie können es in der Datei `.claude/settings.json` oder `.mcp.json` Ihres Projekts konfigurieren.

Oder fügen Sie es global zur .claude.json hinzu, indem Sie Folgendes ausführen:
```bash
claude mcp add --transport stdio wdio-mcp -- npx -y @wdio/mcp
```
Überprüfen Sie dies, indem Sie den Befehl `/mcp` in Claude Code ausführen.

## Schnellstart-Beispiele {#quick-start-examples}

### Browser-Automatisierung {#browser-automation}

Bitten Sie Claude, Browser-Aufgaben zu automatisieren:

```
"Open Chrome and navigate to https://webdriver.io"
"Click the 'Get Started' button"
"Take a screenshot of the page"
"Find all visible links on the page"
```

### Mobile-App-Automatisierung {#mobile-app-automation}

Bitten Sie Claude, mobile Apps zu automatisieren:

```
"Start my iOS app on the iPhone 15 simulator"
"Tap the login button"
"Swipe up to scroll down"
"Take a screenshot of the current screen"
```

## Fähigkeiten {#capabilities}

### Browser-Automatisierung {#browser-automation-1}

| Funktion | Beschreibung |
|---------|-------------|
| **Sitzungsverwaltung** | Chrome, Firefox, Edge oder Safari im Headed-/Headless-Modus mit benutzerdefinierten Abmessungen starten; an eine bestehende Chrome-Instanz über CDP anhängen |
| **Navigation** | Zu URLs navigieren; mehrere Tabs verwalten |
| **Element-Interaktion** | Elemente anklicken, Text eingeben, Elemente über verschiedene Selektoren finden |
| **Seitenanalyse** | Interagierbare Elemente (mit Paginierung) und Accessibility Tree (mit Rollenfilterung) abrufen |
| **Screenshots** | Screenshots aufnehmen (automatisch auf max. 1MB optimiert) |
| **Scrollen** | Um konfigurierbare Pixelwerte nach oben/unten scrollen |
| **Cookie-Verwaltung** | Cookies abrufen, setzen und löschen |
| **Geräte-Emulation** | Mobile/Tablet-Viewports im Browser emulieren (BiDi erforderlich) |
| **Skriptausführung** | Benutzerdefiniertes JavaScript im Browser-Kontext ausführen |

### Electron-Automatisierung {#electron-automation}

| Funktion | Beschreibung |
|---------|-------------|
| **Sitzungsverwaltung** | Eine Electron-App mit `platform: "electron"` starten; Deeplink-Schema und Projektstammverzeichnis werden beim Start festgelegt |
| **Renderer-Automatisierung** | Die Renderer-Benutzeroberfläche der App automatisieren |
| **Main-Process-Skripte** | JavaScript mit Zugriff auf die Electron-APIs im Main Process ausführen |
| **Deeplinks** | Deeplinks über die laufende App auslösen |
| **Mocking** | Electron-API-Funktionen mocken (erfordert `enable_tools` für die Gruppe `mocks`) |

### Mobile-App-Automatisierung (iOS/Android) {#mobile-app-automation-iosandroid}

| Funktion | Beschreibung |
|---------|-------------|
| **Sitzungsverwaltung** | Apps auf Simulatoren, Emulatoren oder echten Geräten starten |
| **Touch-Gesten** | Tippen (Element oder Koordinaten), Wischen, Drag and Drop |
| **Elementerkennung** | Intelligente Elementerkennung mit mehreren Lokalisierungsstrategien und Paginierung |
| **App-Lebenszyklus** | App-Status abrufen (Vordergrund, Hintergrund, nicht laufend, nicht installiert) |
| **Kontextwechsel** | Zwischen Native- und WebView-Kontexten in hybriden Apps wechseln |
| **Gerätesteuerung** | Gerät drehen, Tastatursteuerung, GPS-Überschreibung |
| **Berechtigungen** | Automatische Behandlung von Berechtigungen und Warnmeldungen |
| **Skriptausführung** | Appium-Mobile-Befehle ausführen (pressKey, deepLink, shell usw.) |

### Cloud-Anbieter {#cloud-providers}

| Funktion | Beschreibung |
|---------|-------------|
| **Browser-Sitzungen** | Browser-Sitzungen auf BrowserStack, Sauce Labs, TestMu, TestingBot oder Digital.ai ausführen (Windows, macOS, Linux) |
| **Mobile Sitzungen** | App-Sitzungen auf echten Geräten über BrowserStack, Sauce Labs, TestMu, TestingBot oder Digital.ai ausführen |
| **App-Verwaltung** | `.apk`/`.ipa`-Dateien hochladen; zuvor hochgeladene Apps bei allen fünf Anbietern auflisten |
| **Lokaler Tunnel** | Anbieterspezifische Tunnel-Binärdateien für den Zugriff auf localhost automatisch verwalten |
| **Reporting** | Sitzungen mit Projekt-/Build-/Sitzungs-Labels versehen (funktioniert bei allen Anbietern identisch) |

## Voraussetzungen {#prerequisites}

### Browser-Automatisierung {#browser-automation-2}

-   **Chrome, Firefox, Edge oder Safari** muss installiert sein
-   WebdriverIO übernimmt die automatisierte Treiberverwaltung

### Mobile-Automatisierung {#mobile-automation}

#### iOS {#ios}

1. **Installieren Sie Xcode** aus dem Mac App Store
2. **Installieren Sie die Xcode Command Line Tools**:
   ```sh
   xcode-select --install
   ```
3. **Installieren Sie Appium**:
   ```sh
   npm install -g appium
   ```
4. **Installieren Sie den XCUITest-Treiber**:
   ```sh
   appium driver install xcuitest
   ```
5. **Starten Sie den Appium-Server**:
   ```sh
   appium
   ```
6. **Für Simulatoren**: Öffnen Sie Xcode → Window → Devices and Simulators, um Simulatoren zu erstellen/verwalten
7. **Für echte Geräte**: Sie benötigen die UDID des Geräts (40-stellige eindeutige Kennung)

#### Android {#android}

1. **Installieren Sie Android Studio** und richten Sie das Android SDK ein
2. **Setzen Sie die Umgebungsvariablen**:
   ```sh
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```
3. **Installieren Sie Appium**:
   ```sh
   npm install -g appium
   ```
4. **Installieren Sie den UiAutomator2-Treiber**:
   ```sh
   appium driver install uiautomator2
   ```
5. **Starten Sie den Appium-Server**:
   ```sh
   appium
   ```
6. **Erstellen Sie einen Emulator** über Android Studio → Virtual Device Manager
7. **Starten Sie den Emulator**, bevor Sie Tests ausführen

## Architektur {#architecture}

### Funktionsweise {#how-it-works}

WebdriverIO MCP fungiert als Brücke zwischen KI-Assistenten und der Browser-/Mobile-Automatisierung:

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

### Sitzungsverwaltung {#session-management}

-   **Benannte Mehrfachsitzungen**: Geben Sie einer Sitzung in `start_session` oder `attach_session` einen `name`, und sie läuft parallel zu den anderen, wenn sie mit `onExisting: "keep"` gestartet wird. Ohne `keep` ersetzt eine neue Sitzung die aktive
-   **Zielauswahl**: Jedes Tool außer den sitzungslosen (`start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs`, `enable_tools`) akzeptiert ein `session`-Argument mit einem Sitzungsnamen oder einer ID. Ohne dieses verwendet das Tool die Standardsitzung. Ergebnisse erhalten das Präfix `[session: name (id8)]`, wenn ein Ziel übergeben wird oder mehr als eine Sitzung aktiv ist
-   **Der Sitzungsstatus** wird global über Tool-Aufrufe hinweg beibehalten
-   **Automatisches Trennen**: Sitzungen mit beibehaltenem Status (`noReset: true`) werden beim Schließen automatisch getrennt

### Elementerkennung {#element-detection}

#### Browser (Web) {#browser-web}

-   Verwendet ein optimiertes Browser-Skript, um alle sichtbaren, interagierbaren Elemente zu finden
-   Gibt Elemente mit CSS-Selektoren, IDs, Klassen und ARIA-Informationen zurück
-   Unterstützt Viewport-Filterung und Paginierung

#### Mobile (Native Apps) {#mobile-native-apps}

-   Verwendet effizientes Parsen des XML-Seitenquelltexts (2 HTTP-Aufrufe gegenüber 600+ bei herkömmlichen Abfragen)
-   Plattformspezifische Elementklassifizierung für Android und iOS
-   Generiert mehrere Lokalisierungsstrategien pro Element:
    -   Accessibility ID (plattformübergreifend, am stabilsten)
    -   Resource ID / Name-Attribut
    -   Text- / Label-Abgleich
    -   XPath (vollständig und vereinfacht)
    -   UiAutomator (Android) / Predicates (iOS)

## Selektor-Syntax {#selector-syntax}

Der MCP-Server unterstützt mehrere Selektor-Strategien. Siehe [Selektoren](./mcp/selectors) für eine ausführliche Dokumentation.

### Web (CSS/XPath) {#web-cssxpath}

```
# CSS-Selektoren
button.my-class
#element-id
[data-testid="login"]

# XPath
//button[@class='submit']
//a[contains(text(), 'Click')]

# Text-Selektoren (WebdriverIO-spezifisch)
button=Exact Button Text
a*=Partial Link Text
```

### Mobile (plattformübergreifend) {#mobile-cross-platform}

```
# Accessibility ID (empfohlen - funktioniert unter iOS & Android)
~loginButton

# Android UiAutomator
android=new UiSelector().text("Login")

# iOS Predicate String
-ios predicate string:label == "Login"

# iOS Class Chain
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# XPath (funktioniert auf beiden Plattformen)
//android.widget.Button[@text="Login"]
//XCUIElementTypeButton[@label="Login"]
```

## Verfügbare Tools {#available-tools}

Der MCP-Server stellt 42 Tools für die Browser-, Electron- und Mobile-Automatisierung bereit. Siehe [Tools](./mcp/tools) für die vollständige Referenz, einschließlich der Information, welche Tools verborgen sind, bis eine Gruppe mit `enable_tools` aktiviert wird (siehe [Tool-Sichtbarkeit](./mcp/tools#tool-visibility)).

### Empfohlener Arbeitsablauf {#recommended-workflow}

1. Erstellen Sie einen `snapshot`, um die Seite auszulesen. Dessen Refs, wie z. B. `e12`, sind das, was die anderen Tools als Selektoren akzeptieren.
2. Arbeiten Sie mit diesen Refs über `click_element`, `set_value` oder `select_option`.
3. Senden Sie bei mehreren aufeinanderfolgenden Schritten, etwa dem Ausfüllen und anschließenden Absenden eines Formulars, einen einzigen `perform_actions`-Aufruf statt eines Aufrufs pro Schritt.

Refs aus dem letzten Ergebnis bleiben gültig, bis sich die Seite ändert. Erstellen Sie danach einen neuen Snapshot.

| Tool | Plattform | Beschreibung |
|------|----------|-------------|
| `start_session` | all | Eine Browser-, Electron- oder Mobile-Sitzung starten (lokal oder Cloud-Anbieter) |
| `attach_session` | all | An eine bestehende WebDriver- oder Appium-Sitzung per ID oder Name anhängen (Gruppe `attach`) |
| `close_session` | all | Eine Sitzung schließen oder von ihr trennen |
| `launch_chrome` | browser | Chrome mit Remote-Debugging für CDP-Attach öffnen (Gruppe `attach`) |
| `navigate` | browser | Eine URL im aktuellen Tab laden |
| `get_tabs` | browser | Alle geöffneten Tabs auflisten |
| `switch_tab` | browser | Einen Tab per Handle oder Index fokussieren |
| `switch_frame` | browser | Per Selektor in einen iframe wechseln oder zurück zur obersten Ebene |
| `scroll` | browser | Die Seite nach oben oder unten scrollen |
| `click_element` | all | Ein Element anklicken (Ref oder Selektor) |
| `set_value` | all | Den Text eines Eingabefelds ersetzen (Ref oder Selektor) |
| `select_option` | browser | Eine `<select>`-Option anhand ihres Textes auswählen |
| `press_key` | browser | Eine Taste oder Tastenkombination im fokussierten Element drücken |
| `perform_actions` | all | Mehrere Klick-, Ausfüll-, Auswahl-, Anhak-, Abhak- oder Tastendruck-Schritte in einem Aufruf ausführen |
| `snapshot` | all | Accessibility Tree mit Refs für die Seite oder den App-Bildschirm |
| `get_elements` | ios, android, electron | Interagierbare Elemente abrufen (mit Filterung + Paginierung) (Gruppe `elements`) |
| `get_accessibility_tree` | electron | Accessibility Tree abrufen (mit Rollenfilterung) |
| `get_screenshot` | all | Screenshot aufnehmen (automatisch optimiert) |
| `get_cookies` | browser | Alle Cookies oder ein bestimmtes Cookie abrufen (Gruppe `cookies`) |
| `set_cookie` | browser | Ein Browser-Cookie setzen (Gruppe `cookies`) |
| `delete_cookies` | browser | Alle oder ein Cookie löschen (Gruppe `cookies`) |
| `emulate_device` | browser | Einen Mobile-/Tablet-Geräte-Viewport emulieren (Gruppe `device`) |
| `set_geolocation` | all | GPS-Koordinaten des Geräts überschreiben (Gruppe `device`) |
| `execute_script` | all | JavaScript (Browser) oder Appium-Befehle (Mobile) ausführen |
| `execute_electron_script` | electron | JavaScript im Electron Main Process ausführen |
| `trigger_electron_deeplink` | electron | Einen Deeplink über die laufende Electron-App auslösen |
| `mock` | all | Browser-Anfragen oder Electron-APIs mocken (Gruppe `mocks`) |
| `get_mock_calls` | all | Die aufgezeichneten Aufrufe eines Mocks auslesen (Gruppe `mocks`) |
| `manage_mock` | all | Einen Mock leeren, zurücksetzen oder wiederherstellen (Gruppe `mocks`) |
| `open_web_extension` | browser | Eine Web-Erweiterung installieren und eine ihrer Seiten öffnen (Gruppe `extensions`) |
| `query_docs` | all | Die WebdriverIO-Dokumentation nach Stichwörtern durchsuchen |
| `tap_element` | mobile | Auf ein Element oder Bildschirmkoordinaten tippen |
| `swipe` | mobile | Wischgeste in eine Richtung |
| `drag_and_drop` | mobile | Zwischen Elementen oder Koordinaten ziehen |
| `get_contexts` | mobile | Verfügbare Native-/WebView-Kontexte auflisten |
| `switch_context` | mobile | Zwischen Native- und WebView-Kontexten wechseln |
| `rotate_device` | mobile | In Hoch- oder Querformat drehen |
| `hide_keyboard` | mobile | Die Bildschirmtastatur ausblenden |
| `get_app_state` | mobile | Lebenszyklus-Status der App abrufen |
| `list_apps` | cloud | Hochgeladene Apps auflisten (BrowserStack, Sauce Labs, TestMu, TestingBot, Digital.ai) (Gruppe `cloud-apps`) |
| `upload_app` | cloud | Eine `.apk`/`.ipa` zu einem Cloud-Anbieter hochladen (Gruppe `cloud-apps`) |
| `enable_tools` | all | Die verborgenen Tools einer oder mehrerer Gruppen anzeigen |

## MCP-Ressourcen {#mcp-resources}

Zusätzlich zu den Tools stellt der Server den Live-Sitzungsstatus als MCP-Ressourcen bereit. Siehe [Ressourcen](./mcp/resources) für die vollständige Referenz.

| Ressourcen-URI | Beschreibung |
|-------------|-------------|
| `wdio://sessions` | Index aller Sitzungen |
| `wdio://session/current/elements` | Interagierbare Elemente (Screenshots vorzuziehen) |
| `wdio://session/current/screenshot` | Screenshot als base64 |
| `wdio://session/current/accessibility` | Accessibility Tree |
| `wdio://session/current/cookies` | Browser-Cookies |
| `wdio://session/current/tabs` | Geöffnete Browser-Tabs |
| `wdio://session/current/contexts` | Verfügbare mobile Kontexte |
| `wdio://session/current/context` | Aktiver mobiler Kontext |
| `wdio://session/current/app-state/{bundleId}` | Lebenszyklus-Status der mobilen App |
| `wdio://session/current/geolocation` | Aktuelle GPS-Überschreibung |
| `wdio://session/current/logs` | Sitzungsprotokolle (Browser-Konsole, logcat, crashlog) |
| `wdio://session/current/capabilities` | Rohe WebDriver-Capabilities |
| `wdio://session/current/code` | Generiertes WebdriverIO-JS |
| `wdio://session/current/steps` | Schrittprotokoll der Sitzung |
| `wdio://session/{sessionId}/code` | Generiertes JS für eine vergangene Sitzung |
| `wdio://session/{sessionId}/steps` | Schritte einer vergangenen Sitzung |
| `wdio://browserstack/local-binary` | Einrichtungsanweisungen für BrowserStack Local |
| `wdio://saucelabs/local-binary` | Einrichtungsanweisungen für Sauce Connect Proxy |
| `wdio://testmu/local-binary` | Einrichtungsanweisungen für TestMu Tunnel |
| `wdio://testingbot/local-binary` | Einrichtungsanweisungen für TestingBot Tunnel |

## Automatische Behandlung {#automatic-handling}

### Berechtigungen {#permissions}

Standardmäßig erteilt der MCP-Server App-Berechtigungen automatisch (`autoGrantPermissions: true`), sodass Berechtigungsdialoge während der Automatisierung nicht manuell behandelt werden müssen.

### Systemwarnungen {#system-alerts}

Systemwarnungen (wie „Benachrichtigungen erlauben?“) werden standardmäßig automatisch akzeptiert (`autoAcceptAlerts: true`). Dies kann mit `autoDismissAlerts: true` so konfiguriert werden, dass sie stattdessen abgelehnt werden.

## Transport {#transport}

Standardmäßig läuft der Server über **stdio** (vom KI-Client als Unterprozess gestartet). Für Clients, die kein unterprozessbasiertes MCP unterstützen (llama.cpp, Codex Secure Mode), verwenden Sie den **HTTP-Transport**:

```bash
npx @wdio/mcp --http --port 3000
```

Siehe [Transport](./mcp/transport) für alle Optionen, einschließlich `--allowedHosts` und `--allowedOrigins`.

## Leistungsoptimierung {#performance-optimization}

Der MCP-Server ist für eine effiziente Kommunikation mit KI-Assistenten optimiert:

-   **TOON-Format**: Verwendet Token-Oriented Object Notation für minimalen Token-Verbrauch
-   **XML-Parsing**: Die mobile Elementerkennung verwendet 2 HTTP-Aufrufe (gegenüber herkömmlich 600+)
-   **Screenshot-Komprimierung**: Bilder werden automatisch auf max. 1MB komprimiert
-   **Viewport-Filterung**: Standardmäßig werden nur sichtbare Elemente zurückgegeben
-   **Paginierung**: Große Elementlisten können paginiert werden, um die Antwortgröße zu reduzieren

## Fehlerbehandlung {#error-handling}

Alle Tools sind mit robuster Fehlerbehandlung ausgestattet:

-   Fehler werden als Textinhalt zurückgegeben (niemals geworfen), wodurch die Stabilität des MCP-Protokolls gewahrt bleibt
-   Aussagekräftige Fehlermeldungen helfen bei der Diagnose von Problemen
-   Der Sitzungsstatus bleibt auch dann erhalten, wenn einzelne Operationen fehlschlagen

## Anwendungsfälle {#use-cases}

### Qualitätssicherung {#quality-assurance}

-   KI-gestützte Ausführung von Testfällen
-   Visuelle Regressionstests mit Screenshots
-   Barrierefreiheitsprüfungen durch Analyse des Accessibility Tree

### Web Scraping & Datenextraktion {#web-scraping--data-extraction}

-   Durch komplexe, mehrseitige Abläufe navigieren
-   Strukturierte Daten aus dynamischen Inhalten extrahieren
-   Authentifizierung und Sitzungsverwaltung handhaben

### Testen mobiler Apps {#mobile-app-testing}

-   Plattformübergreifende Testautomatisierung (iOS + Android)
-   Validierung von Onboarding-Abläufen
-   Testen von Deep Linking und Navigation

### Integrationstests {#integration-testing}

-   End-to-End-Tests von Arbeitsabläufen
-   Überprüfung der API- + UI-Integration
-   Konsistenzprüfungen über mehrere Plattformen

## Fehlerbehebung {#troubleshooting}

### Browser startet nicht {#browser-wont-start}

-   Stellen Sie sicher, dass der Zielbrowser installiert ist
-   Prüfen Sie, dass kein anderer Prozess den Standard-Debugging-Port (9222) verwendet
-   Versuchen Sie den Headless-Modus, falls Anzeigeprobleme auftreten

### Appium-Verbindung fehlgeschlagen {#appium-connection-failed}

-   Überprüfen Sie, ob der Appium-Server läuft (`appium`)
-   Prüfen Sie Appium-Host und -Port in `appiumConfig`
-   Stellen Sie sicher, dass der passende Treiber installiert ist (`appium driver list`)

### Probleme mit dem iOS-Simulator {#ios-simulator-issues}

-   Stellen Sie sicher, dass Xcode installiert und auf dem neuesten Stand ist
-   Prüfen Sie, ob Simulatoren verfügbar sind (`xcrun simctl list devices`)
-   Überprüfen Sie bei echten Geräten, ob die UDID korrekt ist

### Probleme mit dem Android-Emulator {#android-emulator-issues}

-   Stellen Sie sicher, dass das Android SDK korrekt konfiguriert ist
-   Überprüfen Sie, ob der Emulator läuft (`adb devices`)
-   Prüfen Sie, ob die Umgebungsvariable `ANDROID_HOME` gesetzt ist

## Ressourcen {#resources}

-   [Tools-Referenz](./mcp/tools) - Vollständige Liste der verfügbaren Tools
-   [Ressourcen-Referenz](./mcp/resources) - MCP-Ressourcen für den Live-Sitzungsstatus
-   [Selektoren-Leitfaden](./mcp/selectors) - Dokumentation der Selektor-Syntax
-   [Konfiguration](./mcp/configuration) - Konfigurationsoptionen
-   [Transport](./mcp/transport) - Einrichtung des HTTP-Transports
-   [Cloud-Anbieter](./mcp/cloud-providers) - Cloud-Integration für BrowserStack, Sauce Labs, TestMu und TestingBot
-   [FAQ](./mcp/faq) - Häufig gestellte Fragen
-   [GitHub-Repository](https://github.com/webdriverio/mcp) - Quellcode und Issues
-   [NPM-Paket](https://www.npmjs.com/package/@wdio/mcp) - Paket auf npm
-   [Model Context Protocol](https://modelcontextprotocol.io/) - MCP-Spezifikation