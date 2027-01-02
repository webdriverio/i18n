---
id: faq
title: FAQ
description: "Antworten auf häufige Fragen zur Installation, Nutzung und Fehlerbehebung des WebdriverIO MCP-Servers für Browser- und Mobile-Automatisierung."
---

Häufig gestellte Fragen zu WebdriverIO MCP.

## Allgemein {#general}

### Was ist MCP? {#what-is-mcp}

MCP (Model Context Protocol) ist ein offenes Protokoll, das KI-Assistenten wie Claude ermöglicht, mit externen Tools und Diensten zu interagieren. WebdriverIO MCP implementiert dieses Protokoll, um Claude Desktop und Claude Code Funktionen zur Browser- und Mobile-Automatisierung bereitzustellen.

### Was kann ich mit WebdriverIO MCP automatisieren? {#what-can-i-automate-with-webdriverio-mcp}

Sie können Folgendes automatisieren:
-   **Desktop-Browser** (Chrome, Firefox, Edge, Safari) - Navigation, Klicken, Tippen, Screenshots
-   **iOS-Apps** - auf Simulatoren oder echten Geräten
-   **Android-Apps** - auf Emulatoren oder echten Geräten
-   **Hybrid-Apps** - Wechsel zwischen nativen und Web-Kontexten
-   **Cloud-Geräte** - über die Device Clouds von BrowserStack, Sauce Labs, TestMu, TestingBot und Digital.ai

### Muss ich Code schreiben? {#do-i-need-to-write-code}

Nein! Das ist der Hauptvorteil von MCP. Sie können in natürlicher Sprache beschreiben, was Sie tun möchten, und Claude verwendet die passenden Tools, um die Aufgabe zu erledigen.

**Beispiel-Prompts:**
-   "Öffne Chrome und navigiere zu webdriver.io"
-   "Klicke auf den Get Started-Button"
-   "Mache einen Screenshot der aktuellen Seite"
-   "Starte meine iOS-App und melde dich als Testbenutzer an"

## Installation & Einrichtung {#installation--setup}

### Wie installiere ich WebdriverIO MCP? {#how-do-i-install-webdriverio-mcp}

Sie müssen es nicht separat installieren. Der MCP-Server läuft automatisch über npx, wenn Sie ihn in Ihrem Harness konfigurieren. Fügen Sie dies zu Ihrer Konfiguration hinzu:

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

### Wo befindet sich die Konfigurationsdatei von Claude Desktop? {#where-is-the-claude-desktop-config-file}

-   **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
-   **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

### Benötige ich Appium für die Browser-Automatisierung? {#do-i-need-appium-for-browser-automation}

Nein. Für die Browser-Automatisierung muss nur der Zielbrowser installiert sein. WebdriverIO übernimmt die Treiberverwaltung automatisch.

### Benötige ich Appium für die Mobile-Automatisierung? {#do-i-need-appium-for-mobile-automation}

Ja. Die Mobile-Automatisierung erfordert:
1. Einen laufenden Appium-Server (`npm install -g appium && appium`)
2. Installierte Plattformtreiber (`appium driver install xcuitest` für iOS, `appium driver install uiautomator2` für Android)
3. Passende Entwicklungstools (Xcode für iOS, Android SDK für Android)

## Browser-Automatisierung {#browser-automation}

### Welche Browser werden unterstützt? {#which-browsers-are-supported}

Chrome, Firefox, Edge und Safari werden alle unterstützt. Verwenden Sie den Parameter `browser` in `start_session`:

```text
"Start a Firefox session"
"Start Chrome in headless mode"
```

### Kann ich den Browser im Headless-Modus ausführen? {#can-i-run-the-browser-in-headless-mode}

Ja. Headless ist der Standard (`headless: true`). Bitten Sie Claude, den Browser im Headed-Modus zu starten, wenn Sie ihn sehen möchten:

"Starte Chrome im Headed-Modus (nicht headless)"

### Kann ich die Größe des Browserfensters festlegen? {#can-i-set-the-browser-window-size}

Ja. Sie können die Abmessungen beim Starten des Browsers angeben:

"Starte Chrome mit einer Fenstergröße von 1920x1080"

Unterstützte Abmessungen: 400–3840 Pixel breit, 400–2160 Pixel hoch. Der Standard ist 1280×800.

### Kann ich den Browser starten und in einem Schritt navigieren? {#can-i-start-the-browser-and-navigate-in-one-step}

Ja! Verwenden Sie den Parameter `navigationUrl`:

"Starte Chrome und navigiere zu https://webdriver.io"

Das ist effizienter, als den Browser zu starten und anschließend separat zu navigieren.

### Wie mache ich Screenshots? {#how-do-i-take-screenshots}

Fragen Sie einfach:

"Mache einen Screenshot der aktuellen Seite"

Screenshots werden automatisch optimiert:
- Skaliert auf maximal 2000px Kantenlänge
- Komprimiert auf maximal 1MB Dateigröße
- Format: PNG oder JPEG (automatisch für optimale Qualität ausgewählt)

### Kann ich mit iframes interagieren? {#can-i-interact-with-iframes}

Ja. Verwenden Sie das Tool `switch_frame`, um per CSS- oder XPath-Selektor in ein iframe zu wechseln. Nachfolgende Tools agieren innerhalb des gewechselten Frames, bis Sie zurückwechseln. Lassen Sie den Selektor weg, um zum obersten Frame zurückzukehren. Iframes müssen denselben Ursprung wie die Hauptseite haben.

### Kann ich eigenes JavaScript ausführen? {#can-i-execute-custom-javascript}

Ja! Verwenden Sie das Tool `execute_script`:

"Führe ein Skript aus, um den Seitentitel zu erhalten"
"Führe Skript aus: return document.querySelectorAll('button').length"

### Kann ich mich an eine bestehende Chrome-Session anhängen? {#can-i-attach-to-an-existing-chrome-session}

Ja. Verwenden Sie zuerst `launch_chrome` (öffnet Chrome mit Remote-Debugging) und dann `start_session` mit `attach: true`.

"Starte Chrome mit Remote-Debugging und hänge dich dann daran an"

### Kann ich mit mehreren Tabs arbeiten? {#can-i-work-with-multiple-tabs}

Ja. Verwenden Sie `get_tabs`, um geöffnete Tabs aufzulisten, und `switch_tab`, um einen bestimmten Tab zu fokussieren:

"Hole alle geöffneten Tabs"
"Wechsle zum Tab mit Index 1"

## Mobile-Automatisierung {#mobile-automation}

### Wie starte ich eine iOS- oder Android-Session? {#how-do-i-start-an-ios-or-android-session}

Verwenden Sie `start_session` mit der passenden Plattform:

"Starte meine iOS-App unter /path/to/MyApp.app auf dem iPhone 15 Simulator"

"Starte meine Android-App unter /path/to/app.apk auf dem Pixel 7 Emulator"

Oder für eine bereits installierte App:

"Starte die App mit aktiviertem noReset auf dem iPhone 15 Simulator"

### Kann ich auf echten Geräten testen? {#can-i-test-on-real-devices}

Ja! Für echte Geräte benötigen Sie die UDID des Geräts:

-   **iOS:** Gerät verbinden, Finder öffnen, auf das Gerät klicken, auf die Seriennummer klicken, um die UDID anzuzeigen
-   **Android:** `adb devices` im Terminal ausführen

Fragen Sie dann:

"Starte meine iOS-App auf dem echten Gerät mit der UDID abc123..."

### Wie gehe ich mit Berechtigungsdialogen um? {#how-do-i-handle-permission-dialogs}

Standardmäßig werden Berechtigungen automatisch erteilt (`autoGrantPermissions: true`). Wenn Sie Berechtigungsabläufe testen müssen, können Sie dies deaktivieren:

"Starte meine App, ohne automatisch Berechtigungen zu erteilen"

### Welche Gesten werden unterstützt? {#what-gestures-are-supported}

-   **Tap:** Auf Elemente oder Koordinaten tippen (`tap_element`)
-   **Swipe:** Nach oben, unten, links oder rechts wischen (`swipe`)
-   **Drag and Drop:** Von einem Element zu einem anderen oder zu Koordinaten ziehen (`drag_and_drop`)

`long_press` ist kein Tool. Führen Sie den Appium-`mobile:`-Long-Press-Befehl über `execute_script` aus.

### Wie scrolle ich in mobilen Apps? {#how-do-i-scroll-in-mobile-apps}

Verwenden Sie Wischgesten:

"Wische nach oben, um nach unten zu scrollen"
"Wische nach unten, um nach oben zu scrollen"

### Kann ich das Gerät drehen? {#can-i-rotate-the-device}

Ja:

"Drehe das Gerät ins Querformat"
"Drehe das Gerät ins Hochformat"

### Wie gehe ich mit Hybrid-Apps um? {#how-do-i-handle-hybrid-apps}

Bei Apps mit Webviews können Sie den Kontext wechseln:

"Hole die verfügbaren Kontexte"
"Wechsle zum Webview-Kontext"
"Wechsle zurück zum nativen Kontext"

### Kann ich Appium-Mobile-Befehle ausführen? {#can-i-execute-appium-mobile-commands}

Ja! Verwenden Sie das Tool `execute_script`:

```text
Execute script "mobile: pressKey" with args [{ keycode: 4 }]  // Drückt BACK auf Android
Execute script "mobile: activateApp" with args [{ bundleId: "com.example.app" }]
Execute script "mobile: terminateApp" with args [{ bundleId: "com.example.app" }]
```

## Elementauswahl {#element-selection}

### Woher weiß der KI-Assistent, mit welchem Element er interagieren soll? {#how-does-the-ai-assistant-know-which-element-to-interact-with}

Er verwendet die Ressource `wdio://session/current/elements` oder, auf Mobilgeräten und in Electron, das Tool `get_elements`, um interaktive Elemente auf der Seite bzw. dem Bildschirm zu identifizieren. Jedes Element wird mit sofort verwendbaren Selektoren geliefert. In Browsern liefert `snapshot` dieselbe Ansicht als Accessibility Tree mit Refs.

### Was ist, wenn es zu viele Elemente auf der Seite gibt? {#what-if-there-are-too-many-elements-on-the-page}

Verwenden Sie Paginierung, um große Elementlisten zu verwalten:

"Hole die ersten 20 Elemente"
"Hole Elemente mit Offset 20 und Limit 20"

Die Antwort enthält `total`, `showing` und `hasMore`, um die Navigation durch die Elemente zu erleichtern.

### Was ist, wenn Claude auf das falsche Element klickt? {#what-if-claude-clicks-the-wrong-element}

Sie können präziser sein:

-   Exakten Text angeben: "Klicke auf den Button mit der Aufschrift 'Submit Order'"
-   Selektor angeben: "Klicke auf das Element mit dem Selektor #submit-btn"
-   Accessibility ID angeben: "Klicke auf das Element mit der Accessibility ID loginButton"

### Was ist die beste Selektorstrategie für Mobilgeräte? {#whats-the-best-selector-strategy-for-mobile}

1. **Accessibility ID** (am besten) - `~loginButton`
2. **Resource ID** (Android) - `id=login_button`
3. **Predicate String** (iOS) - `-ios predicate string:label == "Login"`
4. **XPath** (letzter Ausweg) - langsamer, funktioniert aber überall

### Was ist der Accessibility Tree und wann sollte ich ihn verwenden? {#what-is-the-accessibility-tree-and-when-should-i-use-it}

Der Accessibility Tree liefert semantische Informationen über Seitenelemente (Rollen, Namen, Zustände). In Browsern gibt `snapshot` ihn mit Refs zurück. Verwenden Sie ihn, wenn:
- Sie Elemente anhand von Text oder Accessibility-Rolle (button, link, textbox usw.) finden müssen
- Sie detaillierte semantische Informationen über Elemente benötigen

`get_accessibility_tree` wird nur für Electron-Sessions aufgeführt. Verwenden Sie es dort, um nach Rolle zu filtern:

"Hole den Accessibility Tree gefiltert nach den Rollen button und link"

## Session-Verwaltung {#session-management}

### Kann ich mehrere Sessions gleichzeitig haben? {#can-i-have-multiple-sessions-at-once}

Ja. Geben Sie jeder Session einen `name` und starten Sie die zusätzlichen Sessions mit `onExisting: "keep"`, damit die Standard-Session weiterläuft. Sprechen Sie eine Session mit `session: "<name>"` bei jedem beliebigen Tool an. Ergebnisse einer benannten Session beginnen mit `[session: <name> (<id8>)]`, wenn Sie diese gezielt ansprechen oder wenn mehr als eine Session aktiv ist.

"Starte eine Firefox-Session namens admin und lass die Chrome-Session weiterlaufen"

### Was passiert, wenn ich eine Session schließe? {#what-happens-when-i-close-a-session}

Das hängt vom Session-Typ und den Einstellungen ab:

-   **Browser:** Der Browser wird vollständig geschlossen
-   **Mobile mit `noReset: false`:** Die App wird beendet
-   **Mobile mit `noReset: true` oder ohne `appPath`:** Die App bleibt geöffnet (die Session trennt sich automatisch)

### Kann ich den App-Zustand zwischen Sessions beibehalten? {#can-i-preserve-app-state-between-sessions}

Ja! Verwenden Sie die Option `noReset`:

"Starte meine App mit aktiviertem noReset"

Dadurch bleiben Anmeldestatus, Einstellungen und andere App-Daten erhalten.

### Was ist der Unterschied zwischen Schließen und Trennen (Detach)? {#whats-the-difference-between-close-and-detach}

-   **Schließen:** Beendet den Browser bzw. die App vollständig
-   **Trennen:** Trennt die Automatisierung, lässt den Browser bzw. die App aber weiterlaufen

Das Trennen ist nützlich, wenn Sie den Zustand nach der Automatisierung manuell untersuchen möchten.

### Meine Session läuft beim Debuggen ständig in ein Timeout {#my-session-keeps-timing-out-during-debugging}

Erhöhen Sie das Command-Timeout:

"Starte meine App mit einem newCommandTimeout von 300 Sekunden"

Der Standard ist 300 Sekunden. Für sehr lange Debugging-Sessions versuchen Sie 600 Sekunden.

## Fehlerbehebung {#troubleshooting}

### Fehler "Session not found" {#session-not-found-error}

Das bedeutet, dass keine aktive Session existiert. Starten Sie zuerst eine Browser- oder App-Session:

"Starte Chrome und navigiere zu google.com"

### Fehler "Element not found" {#element-not-found-error}

Das Element ist möglicherweise nicht sichtbar oder hat einen anderen Selektor. Versuchen Sie:

1. Claude zuerst alle sichtbaren Elemente abrufen zu lassen
2. Einen spezifischeren Selektor anzugeben
3. Zu warten, bis die Seite bzw. App vollständig geladen ist
4. Nach Elementen außerhalb des Bildschirms zu suchen: Verwenden Sie auf Mobilgeräten oder in Electron `get_elements` mit `inViewportOnly: false`. In Browsern ist `snapshot` nicht auf den Viewport beschränkt, es sei denn, Sie übergeben `viewport: true`.

### Der Browser startet nicht {#browser-wont-start}

1. Stellen Sie sicher, dass der Zielbrowser installiert ist
2. Prüfen Sie, ob ein anderer Prozess den Debugging-Port (9222) verwendet
3. Versuchen Sie den Headless-Modus

### Appium-Verbindung fehlgeschlagen {#appium-connection-failed}

Dies ist das häufigste Problem beim Start der Mobile-Automatisierung.

1. **Prüfen Sie, ob Appium läuft**: `curl http://localhost:4723/status`
2. Starten Sie Appium bei Bedarf: `appium`
3. Prüfen Sie, ob Ihre Appium-Verbindung zum Server passt (verwenden Sie `appiumConfig` in `start_session`)
4. Stellen Sie sicher, dass die Treiber installiert sind: `appium driver list --installed`

:::tip
Der MCP-Server erfordert, dass Appium läuft, bevor mobile Sessions gestartet werden. Starten Sie Appium unbedingt zuerst:
```sh
appium
```
Zukünftige Versionen könnten eine automatische Verwaltung des Appium-Dienstes enthalten.
:::

### Der iOS-Simulator startet nicht {#ios-simulator-wont-start}

1. Stellen Sie sicher, dass Xcode installiert ist: `xcode-select --install`
2. Listen Sie verfügbare Simulatoren auf: `xcrun simctl list devices`
3. Prüfen Sie Console.app auf spezifische Simulatorfehler

### Der Android-Emulator startet nicht {#android-emulator-wont-start}

1. Setzen Sie `ANDROID_HOME`: `export ANDROID_HOME=$HOME/Library/Android/sdk`
2. Prüfen Sie die Emulatoren: `emulator -list-avds`
3. Starten Sie den Emulator manuell: `emulator -avd <avd-name>`
4. Prüfen Sie, ob das Gerät verbunden ist: `adb devices`

### Screenshots funktionieren nicht {#screenshots-arent-working}

1. Stellen Sie bei Mobilgeräten sicher, dass die Session aktiv ist
2. Versuchen Sie im Browser eine andere Seite (einige Seiten blockieren Screenshots)
3. Prüfen Sie die Logs von Claude Desktop auf Fehler

Screenshots werden automatisch auf maximal 1MB komprimiert, sodass große Screenshots funktionieren, aber möglicherweise eine geringere Qualität haben.

## Performance {#performance}

### Warum ist die Mobile-Automatisierung langsam? {#why-is-mobile-automation-slow}

Mobile-Automatisierung umfasst:
1. Netzwerkkommunikation mit dem Appium-Server
2. Kommunikation von Appium mit dem Gerät bzw. Simulator
3. Rendering und Antwort des Geräts

Tipps für schnellere Automatisierung:
-   Verwenden Sie für die Entwicklung Emulatoren/Simulatoren statt echter Geräte
-   Verwenden Sie Accessibility IDs statt XPath
-   Aktivieren Sie `inViewportOnly: true` für die Elementerkennung
-   Verwenden Sie Paginierung (`limit`), um den Token-Verbrauch zu reduzieren

### Wie kann ich die Elementerkennung beschleunigen? {#how-can-i-speed-up-element-detection}

Der MCP-Server optimiert die Elementerkennung bereits durch das Parsen des XML-Page-Source (2 HTTP-Aufrufe statt über 600 bei herkömmlichen Elementabfragen). Weitere Tipps:

-   Setzen Sie `inViewportOnly: true`, um Elemente außerhalb des Bildschirms herauszufiltern
-   Setzen Sie `includeContainers: false` (Standard)
-   Verwenden Sie `limit` und `offset` für die Paginierung auf großen Bildschirmen
-   Verwenden Sie spezifische Selektoren, statt alle Elemente zu suchen

### Screenshots sind langsam oder schlagen fehl {#screenshots-are-slow-or-failing}

Screenshots werden automatisch optimiert:
- Verkleinert, wenn sie größer als 2000px sind
- Komprimiert, um unter 1MB zu bleiben
- In JPEG konvertiert, wenn PNG zu groß ist

Diese Optimierung reduziert die Verarbeitungszeit und stellt sicher, dass Claude das Bild verarbeiten kann.

## Einschränkungen {#limitations}

### Was sind die aktuellen Einschränkungen? {#what-are-the-current-limitations}

-   **Session-Namen:** Benannte Sessions existieren nur, solange der Serverprozess läuft
-   **iframe-Unterstützung:** Iframes mit gleichem Ursprung werden über `switch_frame` unterstützt; Cross-Origin-iframes sind aufgrund von Browser-Sicherheitsbeschränkungen nicht zugänglich
-   **Datei-Uploads:** Nicht direkt über Tools unterstützt
-   **Audio/Video:** Keine Interaktion mit der Medienwiedergabe möglich
-   **Browser-Erweiterungen:** Nicht unterstützt

### Kann ich dies für Produktionstests verwenden? {#can-i-use-this-for-production-testing}

WebdriverIO MCP ist für interaktive, KI-gestützte Automatisierung konzipiert. Für Produktionstests in CI/CD sollten Sie den traditionellen Test-Runner von WebdriverIO mit voller programmatischer Kontrolle in Betracht ziehen.

## Sicherheit {#security}

### Sind meine Daten sicher? {#is-my-data-secure}

Der MCP-Server läuft lokal auf Ihrem Rechner. Die gesamte Automatisierung erfolgt über lokale Browser- bzw. Appium-Verbindungen. Es werden keine Daten an externe Server gesendet, abgesehen von den Seiten, zu denen Sie explizit navigieren.

Im HTTP-Transportmodus (`--http`) akzeptiert der Server standardmäßig nur Verbindungen von `localhost`; verwenden Sie `--allowedHosts` und `--allowedOrigins`, um den Zugriff zu steuern. Weitere Details finden Sie unter [Transport](./transport).

### Kann Claude auf meine Passwörter zugreifen? {#can-claude-access-my-passwords}

Claude kann Seiteninhalte sehen und mit Elementen interagieren, aber:
-   Passwörter in `<input type="password">`-Feldern sind maskiert
-   Sie sollten vermeiden, sensible Zugangsdaten zu automatisieren
-   Verwenden Sie Testkonten für die Automatisierung

## Mitwirken {#contributing}

### Wie kann ich mitwirken? {#how-can-i-contribute}

Besuchen Sie das [GitHub-Repository](https://github.com/webdriverio/mcp), um:
-   Bugs zu melden
-   Features anzufragen
-   Pull Requests einzureichen

### Wo bekomme ich Hilfe? {#where-can-i-get-help}

-   [WebdriverIO Discord](https://discord.webdriver.io/)
-   [GitHub Issues](https://github.com/webdriverio/mcp/issues)
-   [WebdriverIO-Dokumentation](https://webdriver.io/)