---
id: targets
title: Session-Ziele
description: Öffne mit wdio session einen Browser, eine mobile App, eine Desktop-App, eine Electron-App oder ein Cloud-Gerät.
---

`wdio session open` startet die Session. Das erste Argument ist das Ziel. Verwende die `default`-Session wieder. Übergib `-s <name>` nur, wenn du zwei Sessions gleichzeitig brauchst. Führe zuerst `npx wdio session doctor <target>` aus, wenn das Ziel Appium, einen Desktop-Treiber oder Cloud-Zugangsdaten benötigt.

Die Player für Chrome, Android und Electron steuern dieselbe [WebdriverIO-Demo-App](https://github.com/webdriverio/native-demo-app) (das Expo-Versuchskaninchen, Tag `v2.2.0`). Chrome und Electron verwenden einen lokalen Expo-Webserver in einem normalen Desktop-Fenster. Android installiert die [v2.2.0-Release-APK](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk) (`com.wdiodemoapp`). iOS installiert die v2.2.0-Simulator-App (`org.wdiodemoapp`) und verwendet `touchId`. Jeder Player tippt den Befehl ein, danach zeigt das Fenster das Ergebnis. Pausiere oder springe zum vorherigen oder nächsten Befehl, um die Zeile zu lesen, die das Fenster verändert hat.

Der gemeinsame Ablauf ist: App öffnen, als `alice@webdriver.io` / `supersecret` anmelden, das Roboter-Logo erreichen („You found me!!!“) und dann das 9-teilige Puzzle lösen. Chrome und Electron setzen außerdem einen Standort und eine Nachtuhr in der Weather-Ansicht, öffnen die In-App-WebView der WebdriverIO-Startseite und ziehen das Karussell. Der Android-Player scrollt den nativen Swipe-Bildschirm bis zu diesem Roboter. `export` schreibt eine Mocha-Spec der Session, die du gerade gesteuert hast.

<a id="postcard"></a>

## Browser {#browsers}

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session open firefox http://localhost:3000
npx wdio session open edge http://localhost:3000
npx wdio session open safari http://localhost:3000
```

Chrome startet headless. Füge `--headed` hinzu, um das Fenster anzuzeigen. Chrome, Firefox und Edge werden bei der ersten Verwendung heruntergeladen, wenn sie nicht installiert sind. Lokales Safari erfordert macOS. Safari in der Cloud oder remote funktioniert von jedem Host aus.

### User Agent im Headless-Modus {#user-agent-in-headless-mode}

Headless Chrome und Edge identifizieren sich im User Agent als `HeadlessChrome/<version>`. Ein sichtbares Fenster desselben Browsers sendet `Chrome/<version>`. Viele Websites lehnen Anfragen mit dem Headless-Token ab: Akamai antwortet mit „Access Denied“ und Cloudflare zeigt „Just a moment...“. Sie entscheiden anhand der Anfrage, bevor irgendein Seitenskript ausgeführt wird. Ein Agent sähe dann eine Sperrseite, die eine Person, die dieselbe Website öffnet, nie zu Gesicht bekommt.

Eine headless Chrome- oder Edge-Session sendet daher den User Agent, den ein sichtbares Fenster desselben Browsers senden würde. Das ändert nur das Token. Die Automatisierung wird dadurch nicht verborgen:

- `navigator.webdriver` bleibt `true`.
- Die eigenen Markierungen von chromedriver sind weiterhin auf der Seite vorhanden.
- Websites, die auf Automatisierung prüfen, erkennen sie weiterhin.

Solange der User Agent überschrieben ist, sendet Chrome keine User-Agent-Client-Hints, daher ist `navigator.userAgentData.brands` leer. Die Überschreibung benötigt WebDriver BiDi, daher behält eine mit `--no-bidi` geöffnete Session den Headless-User-Agent.

Um einen bestimmten User Agent zu senden, übergib ihn als Browser-Argument. Die Session lässt den User Agent dann unverändert:

```sh
npx wdio session open chrome https://example.com --arg=--user-agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/154.0.0.0 Safari/537.36"
```

Wenn eine Website weiterhin eine Bot-Prüfung anzeigt, versuche es mit einem sichtbaren Fenster über `--headed`. Wenn auch das blockiert wird, lässt die Website keine automatisierten Browser zu. Melde das, anstatt zu versuchen, die Prüfung zu umgehen.

Ein Chrome-Fenster im Headed-Modus behält seine Tableiste und Adressleiste, daran erkennst du es im Unterschied zu einem Electron-Fenster. `--viewport 1280x800` ist eine normale Browserseite. Im Web verwendet die App eine linke Seitenleiste. Das WebdriverIO-Logo befindet sich oben in dieser Seitenleiste. Die Einträge sind Home, Weather, Web, Login, Forms, Swipe, Drag, Perms und Data. Der Startbildschirm listet Browser und Desktop neben iOS und Android auf.

Weather liest `navigator.geolocation` und `Date`. `geolocation 35.6762 139.6503` ist Tokio. Das wird beim nächsten Laden wirksam, führe also `reload` vor `click "aria/Weather"` aus. Das Widget zeigt dann Tokio, 21° und Regen. `emulate clock 2026-06-21T23:30:00Z` schaltet dieselbe Karte von einem Taghimmel auf einen Nachthimmel um und stellt die Uhr auf 11:30 PM. Ein zweites `emulate clock` ersetzt das erste.

Der WebView-Tab lädt `https://webdriver.io/` innerhalb der App. Login wartet etwa 1,5 Sekunden und öffnet dann einen Dialog mit dem Text `Success` und `You are logged in!`. Der LOGIN-Button bleibt ein 200×50 großes oranges Bedienelement, solange diese Wartezeit auf dem Bildschirm zu sehen ist. `dialog accept` schließt den Dialog. `swipe` gibt es nur auf Mobilgeräten. Ziehe `[data-testid=Carousel]` zweimal auf `aria/Next card`, um im Karussell weiterzublättern. Der aufgezeichnete Web-Build lauscht auf `pointerup` auf `document`, daher kann das Ziehen auf dem Karussell beginnen und der Zeiger auf `Next card` losgelassen werden, das außerhalb des Karussells liegt. `scroll down --px 560` bringt den WebdriverIO-Roboter ins Bild. Die Beschriftung darunter lautet „You found me!!!“. Die Puzzleteile sind `aria/drag-l2` bis `aria/drag-l3` und werden auf dem passenden Ziel `aria/drop-…` abgelegt. Die Reihenfolge in der Ablage ist `l2`, `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1`, `l3`.

```sh
npx wdio session open chrome http://127.0.0.1:8081 --headed --viewport 1280x800
npx wdio session geolocation 35.6762 139.6503
npx wdio session reload
npx wdio session click "aria/Weather"
npx wdio session emulate clock 2026-06-21T23:30:00Z
npx wdio session click "aria/Webview"
npx wdio session click "aria/Login"
npx wdio session fill "aria/input-email" "alice@webdriver.io"
npx wdio session fill "aria/input-password" "supersecret"
npx wdio session click "aria/button-LOGIN"
npx wdio session dialog accept
npx wdio session click "aria/Swipe"
npx wdio session drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session scroll down --px 560
npx wdio session click "aria/Drag"
npx wdio session drag "aria/drag-l2" "aria/drop-l2"
```

Wiederhole `drag` für `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` und `l3`.

<SessionTarget id="browser" />

`--viewport 1280x720` legt die Anfangsgröße fest. `--arg` fügt ein Browser-Argument hinzu und kann wiederholt werden. `--profile <dir>` behält ein Profil zwischen mehreren Öffnungen bei.

<a id="boarding-pass"></a>
<a id="on-your-laptop"></a>
<a id="on-a-phone"></a>

## Android und iOS {#android-and-ios}

Android und iOS laufen über Appium 3. `doctor android` meldet einen fehlenden Server oder Treiber zusammen mit dem Installationsbefehl.

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`. Ein installiertes Android-Paket verwendet `--package` und `--activity`. Mobiles Web verwendet `--browser chrome` oder `--browser safari` anstelle einer App. `--appium-url http://127.0.0.1:4723/` verbindet sich mit einem bereits laufenden Server. Eine Cloud-App-URL wie `bs://…` wird unverändert als `--app` weitergegeben und nicht als lokale Datei behandelt.

<a id="native-boarding-pass"></a>

### Native Demo-App {#native-demo-app}

Auf einem Emulator oder Gerät ist dasselbe Versuchskaninchen die v2.2.0-APK:

```sh
curl -fsSL -o android.wdio.native.app.v2.2.0.apk \
    https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk
adb install -r android.wdio.native.app.v2.2.0.apk
```

`open` wartet bis zu acht Minuten. UiAutomator2 installiert einen Server und startet die Instrumentierung, bevor die App nutzbar ist, und das dauert länger als der Start eines Browsers. Die erste Anfrage wird nicht wiederholt: Eine Wiederholung würde eine zweite Appium-Session auf demselben Gerät starten, während die erste noch installiert. `tap "~Login"`, `fill` und dann `tap "~button-LOGIN"` melden dich mit derselben E-Mail-Adresse und demselben Passwort an. Auf einem kurzen Bildschirm liegt der LOGIN-Button unterhalb des sichtbaren Bereichs, scrolle daher vor diesem Tippen den `~Login-screen`. `dialog accept` schließt die Erfolgsmeldung und muss ausgeführt werden, nachdem diese Meldung auf dem Bildschirm erscheint. Der Text der Meldung ist `Success` / `You are logged in!`.

Der Fingerabdruck-Button ist `~button-biometric`. Er erscheint im Login-Formular erst, nachdem ein Fingerabdruck registriert wurde, daher tippt dieser Player ihn nicht an. `exec -e "await browser.fingerPrint(1)"` beantwortet die Systemabfrage (`fingerPrint` gibt es nur für Android; es gibt keinen `wdio session`-Unterbefehl dafür).

`tap "~Webview"` ist die In-App-WebView von `https://webdriver.io/`. Auf einem Software-Emulator mit einer CPU stirbt der WebView-Renderer nach dem LOADING-Label mit `SIGTRAP` in `libmonochrome`, und die Seite wird nie gerendert. Der Player lässt diesen Tab aus.

`tap "~Swipe"` öffnet das Karussell. `swipe left` blättert es nicht weiter: Das Karussell ist `react-native-reanimated-carousel`, und ein UIAutomator-Swipe federt zur ersten Karte zurück. Ein wiederholtes `exec` von `mobile: swipeGesture` auf der Scroll-Ansicht bringt den Roboter und die Beschriftung „You found me!!!“ zum Vorschein. Ein bildschirmfüllendes `swipe up` vom unteren Rand öffnet stattdessen die Screenshot-Oberfläche von Android. `drag "~drag-l2" "~drop-l2"` (und die anderen acht Paare, in der Reihenfolge der Ablage) vervollständigt das Puzzle. Das letzte Bild zeigt den zusammengesetzten Roboter und das Wiederholen-Bedienelement.

`-s android` hält diese Session neben der Browser-Session. Lass `-s android` weg, wenn es die einzige Session ist. `open` verwendet das Paket und die Activity, die bereits durch die APK installiert wurden, mit `--no-reset`, damit ein registrierter Fingerabdruck erhalten bleibt. `"~Login"` ist das Accessibility-Label des Tabs. `wait` gilt nicht für eine native Session.

```sh
npx wdio session -s android open android --package com.wdiodemoapp --activity com.wdiodemoapp.MainActivity --no-reset
npx wdio session -s android tap "~Login"
npx wdio session -s android fill "~input-email" "alice@webdriver.io"
npx wdio session -s android fill "~input-password" "supersecret"
npx wdio session -s android exec -e 'await browser.execute("mobile: scrollGesture", { elementId: (await $("~Login-screen")).elementId, direction: "down", percent: 0.75 }); return "scrolled the login form"'
npx wdio session -s android tap "~button-LOGIN"
npx wdio session -s android dialog accept
npx wdio session -s android tap "~Swipe"
npx wdio session -s android exec -e 'for (let i = 0; i < 6; i++) { await browser.execute("mobile: swipeGesture", { left: 80, top: 180, width: 560, height: 320, direction: "up", percent: 0.95 }) } for (let i = 0; i < 4; i++) { await browser.execute("mobile: swipeGesture", { left: 40, top: 700, width: 640, height: 280, direction: "up", percent: 0.9 }) } return "revealed the robot"'
npx wdio session -s android tap "~Drag"
npx wdio session -s android drag "~drag-l2" "~drop-l2"
```

Wiederhole `drag` für `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` und `l3`.

<SessionTarget id="android" />

### iOS-Simulator {#ios-simulator}

Dieselben Bildschirme gibt es im v2.2.0-Simulator-Build, [ios.simulator.wdio.native.app.v2.2.0.zip](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/ios.simulator.wdio.native.app.v2.2.0.zip). Entpacke ihn und installiere `wdiodemoapp.app` auf einem gebooteten Simulator (`xcrun simctl install booted`). Die Bundle-ID ist `org.wdiodemoapp`. Diese Binärdatei ist eine iPhone-Simulator-App (arm64, iOS 15.1 oder neuer). Sie benötigt macOS und Xcode. Auf dieser Seite gibt es keinen iOS-Player.

Login, Swipe und Drag verwenden dieselben Accessibility-Labels wie Android. `swipe left` wurde auf dem Simulator nicht ausgeführt. In der Android-APK blättert es dieses Karussell nicht weiter. Der biometrische Aufruf ist `browser.touchId(true)`, nicht `fingerPrint`. `touchId` benötigt die Capability `appium:allowTouchIdEnroll` mit dem Wert `true` (übergib sie mit `--capabilities`). Registriere Touch ID auf dem Simulator, bevor du das Login-Formular öffnest, sonst bleibt der biometrische Button verborgen.

```sh
npx wdio session -s ios open ios --bundle-id org.wdiodemoapp --capabilities '{"appium:allowTouchIdEnroll":true}'
npx wdio session -s ios tap "~Webview"
npx wdio session -s ios tap "~Login"
npx wdio session -s ios fill "~input-email" "alice@webdriver.io"
npx wdio session -s ios fill "~input-password" "supersecret"
npx wdio session -s ios tap "~button-LOGIN"
npx wdio session -s ios dialog accept
npx wdio session -s ios tap "~button-biometric"
npx wdio session -s ios exec -e "await browser.touchId(true)"
npx wdio session -s ios dialog accept
npx wdio session -s ios tap "~Swipe"
npx wdio session -s ios swipe left
npx wdio session -s ios swipe left
npx wdio session -s ios swipe up
npx wdio session -s ios tap "~Drag"
npx wdio session -s ios drag "~drag-l2" "~drop-l2"
```

Wiederhole `drag` für die anderen acht Teile, in derselben Ablage-Reihenfolge wie bei Android.

## Desktop-Apps {#desktop-apps}

```sh
npx wdio session open macos --bundle-id com.example.shop
npx wdio session open windows --app Root
```

`macos` erfordert macOS. `windows` erfordert Windows. `--app Root` verbindet sich mit dem Desktop. Eine installierte Windows-App wird über ihre Anwendungs-ID angegeben, zum Beispiel `--app Microsoft.WindowsCalculator`. Ein Pfad oder eine `.exe` wird als Datei aufgelöst.

<a id="launch-console"></a>

## Electron, Tauri und Dioxus {#electron-tauri-and-dioxus}

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

Ohne App-Pfad lässt `open electron` (oder `open electron <dir>` bzw. `--root-dir <dir>`) `@wdio/electron-service` die paketierte App anhand der Electron-Forge- oder electron-builder-Konfiguration dieses Verzeichnisses finden. Anstelle eines Pfads funktioniert auch `--capabilities '{"wdio:electronServiceOptions":{"appBinaryPath":"…"}}'`. Ein Einstiegspunkt setzt voraus, dass das Paket `electron` im Stammverzeichnis installiert ist.

`open tauri ./my-app` und `open dioxus ./my-app` benötigen ihren Treiber im `PATH`, es sei denn, das Service-Paket startet die Session selbst. Installiere unter Linux ohne `DISPLAY` oder `WAYLAND_DISPLAY` Xvfb oder weston. Electron bleibt beim klassischen WebDriver-Protokoll. Übergib `--app-arg`, um ein Flag an die App weiterzureichen, einschließlich `--app-arg=--no-sandbox`, wenn die Umgebung das erfordert. Ein Wert, der mit `-` beginnt, muss `=` verwenden, da der strikte Parser ihn sonst als eigene Option behandelt.

Installiere `electron` und `@wdio/electron-service` in dem Verzeichnis, das du öffnest, und führe `doctor electron` aus diesem Projektverzeichnis aus, um beides zu prüfen. `main.js` verwendet `import`, daher benötigt die `package.json` dieses Verzeichnisses `"type": "module"` (oder benenne die Datei `main.mjs`). Passe die Fenstergröße an den Arbeitsbereich an, damit ein kleinerer Bildschirm die Titelleiste nicht außerhalb des sichtbaren Bereichs platziert:

```json
{ "type": "module" }
```

```js
import { app, BrowserWindow, screen } from 'electron'

app.whenReady().then(() => {
    const area = screen.getPrimaryDisplay().workArea
    const width = Math.min(1280, area.width)
    const height = Math.min(800, area.height)
    const win = new BrowserWindow({
        width,
        height,
        x: area.x + Math.max(0, Math.round((area.width - width) / 2)),
        y: area.y + Math.max(0, Math.round((area.height - height) / 2)),
        autoHideMenuBar: true,
        webPreferences: { contextIsolation: true, sandbox: true }
    })
    win.loadURL('http://127.0.0.1:8081/')
})
```

Der folgende open-Befehl deaktiviert die Renderer-Sandbox nicht. Füge `--app-arg=--no-sandbox` nur hinzu, wenn die Umgebung Electron nicht mit Sandbox starten kann, etwa in manchen Linux-Containern. Der Electron-Player lädt dieselbe Expo-URL in einem 1280×800 großen Fenster ohne Adressleiste. Logo, Seitenleiste, Wetterkarte, Login-Karte, Karussell und Puzzle entsprechen dem Browser. `-s electron` ist der Session-Name, der neben der Browser-Demo verwendet wird. Electron bleibt beim klassischen Protokoll, daher laufen `geolocation` und `emulate clock` über Chromedriver statt über BiDi. Die Befehle entsprechen denen von Chrome, einschließlich `reload` vor Weather, mit Ausnahme des Erfolgsdialogs. Unter Linux akzeptiert `dialog accept` die native Meldung, aber die Sprechblase bleibt gezeichnet. Diese Sprechblase ist nicht Teil der Seite, daher kann ein späterer Klick sie nicht erreichen. Die Aufzeichnung ersetzt `window.alert` durch einen Dialog innerhalb der Seite und führt `click "aria/OK"` aus. Der LOGIN-Button bleibt ein 200×50 großes oranges Bedienelement, während er wartet. Karussell, Scrollen und Puzzle verwenden dieselben Befehle wie Chrome.

```sh
npx wdio session -s electron open electron ./main.js
npx wdio session -s electron geolocation 35.6762 139.6503
npx wdio session -s electron reload
npx wdio session -s electron click "aria/Weather"
npx wdio session -s electron emulate clock 2026-06-21T23:30:00Z
npx wdio session -s electron click "aria/Webview"
npx wdio session -s electron click "aria/Login"
npx wdio session -s electron fill "aria/input-email" "alice@webdriver.io"
npx wdio session -s electron fill "aria/input-password" "supersecret"
npx wdio session -s electron click "aria/button-LOGIN"
npx wdio session -s electron click "aria/OK"
npx wdio session -s electron click "aria/Swipe"
npx wdio session -s electron drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session -s electron drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session -s electron scroll down --px 560
npx wdio session -s electron click "aria/Drag"
npx wdio session -s electron drag "aria/drag-l2" "aria/drop-l2"
```

Wiederhole `drag` für `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` und `l3`.

<SessionTarget id="electron" />

## Cloud-Geräte {#cloud-devices}

```sh
npx wdio session open chrome https://webdriver.io --provider browserstack
```

`--provider` ist `browserstack`, `saucelabs`, `testingbot` oder `testmu`. Exportiere den Benutzernamen und den Access Key des Anbieters. `doctor <provider>` prüft, ob sie gesetzt sind, und gibt die Werte nicht aus. `--tunnel true` startet automatisch den Tunnel des Anbieters, wenn die zu testende App auf deinem Rechner läuft: BrowserStack Local, Sauce Connect, TestingBot Tunnel oder LambdaTest Tunnel. Jeder davon benötigt sein Paket in deinem Projekt (`browserstack-local`, `saucelabs`, `testingbot-tunnel-launcher`, `@lambdatest/node-tunnel`), und der TestingBot-Tunnel benötigt zusätzlich Java. `--tunnel <name>` startet den Tunnel unter diesem Namen. `--tunnel external` startet nichts: Verwende es, wenn du den Tunnel selbst betreibst, und übergib `--tunnel-name <name>`, um den Namen zu senden, unter dem dein Tunnel läuft.

`--tunnel true` ohne Namen gibt dem Tunnel einen generierten Namen (`wdio-session-<id>`), damit sich zwei Sessions nicht versehentlich einen Tunnel teilen. Sessions im selben Prozess, die denselben Tunnel benennen, teilen ihn sich, und er wird beendet, nachdem die letzte von ihnen geschlossen wurde. Jede CLI-Session läuft in ihrem eigenen Daemon-Prozess und startet ihren eigenen Tunnel, gib gleichzeitig laufenden CLI-Sessions daher unterschiedliche Tunnelnamen. BrowserStack Local startet unter einem generierten Namen ohne `force`, sodass gleichzeitig laufende unbenannte Sessions jeweils ihren eigenen Tunnel behalten. Ein benannter BrowserStack-Tunnel (`--tunnel <name>` oder `--tunnel-name <name>`) startet mit `force`, wodurch BrowserStack die anderen laufenden Local-Instanzen mit demselben Key beendet, bevor er startet; verwende einen benannten Tunnel nur, wenn diese veraltet sind.

## Eine WebdriverIO-Konfiguration {#a-webdriverio-config}

`open` kann statt eines Zielnamens eine Konfigurationsdatei und einen Capability-Index entgegennehmen:

```sh
npx wdio session open ./wdio.conf.ts 0
```

Eine TypeScript-Konfiguration wird mit `tsx` geladen, wenn dein Projekt es enthält. `tsx` ist optional: Ohne `tsx` wird die Konfiguration über das Type Stripping von Node oder über jiti geladen, und eine Konfiguration, die sich nicht laden lässt, meldet `MISSING_DEPENDENCY` mit einer Installationszeile.

`--hostname`, `--port`, `--path` und `--protocol` richten die Session auf einen bereits laufenden WebDriver-Endpunkt aus. Das Schließen der Session beendet diesen Endpunkt nicht.

## Fehlerbehebung {#troubleshooting}

| Meldung | Was zu tun ist |
| --- | --- |
| `MISSING_DEPENDENCY` | Installiere das im Fehler genannte Paket. `doctor <target>` gibt dieselbe Installationszeile aus. Electron benötigt `@wdio/electron-service` und `electron` in dem Verzeichnis, das du öffnest. |
| `MISSING_APPIUM_DRIVER` | Führe die Zeile `npx appium driver install …` aus dem Fehler aus. |
| `MISSING_BINARY` | Lege den genannten Treiber (`tauri-driver` oder `wdio-dioxus-driver`) in den `PATH`. |
| `MISSING_CREDENTIALS` | Exportiere die im Fehler genannten Variablen. |
| `NOT_SUPPORTED` | `macos` gibt es nur unter macOS und `windows` nur unter Windows. `swipe` gibt es nur auf Mobilgeräten. Ziehe in Chrome und Electron `[data-testid=Carousel]` auf `aria/Next card`. |
| `No dialog open.` | Die Meldung ist nicht geöffnet. Warte unter Android, bis die Erfolgsmeldung sichtbar ist, bevor du `dialog accept` ausführst. Unter Linux-Electron kann die native Sprechblase nach `acceptAlert` gezeichnet bleiben und trotzdem keinen Dialog melden. Der Player verwendet stattdessen einen Dialog innerhalb der Seite und `click "aria/OK"`. |
| `The instrumentation process cannot be initialized` | UiAutomator2 hat nicht rechtzeitig mit dem Lauschen begonnen. Die Session erlaubt dafür 240 s für den Start, nach bis zu 180 s für die Installation des Servers. Auf einem Software-Emulator bringt eine CPU mit einem 720×1280-Skin die v2.2.0-APK bis zum Startbildschirm. Ein 1080×2400-Image mit zwei CPUs führt zu einem ANR von `system_server`, und der Server lauscht nie. |
| `Request timed out! Consider increasing the "connectionRetryTimeout" option.` | Der Client hat aufgegeben, während Appium die Session noch erstellte. Android und iOS warten 480 s auf diese erste Anfrage und senden sie nicht erneut. |
| `"wait" is not supported for android (UiAutomator2) sessions.` | `wait` ist für Browser-Sessions gedacht. |
| `The fingerPrint command is only available for Android.` | `browser.fingerPrint` ist der Android-Aufruf. iOS verwendet `browser.touchId`. |
| `App not found:` | Übergib einen existierenden APK-Pfad oder verwende `--package` und `--activity` für eine bereits installierte App. |
| `Pass --package <id>.` | `deeplink` benötigt unter Android `--package`. |

## Nächste Schritte {#next-steps}

- [Snapshots und Refs](/docs/session/snapshots) — den Bildschirm nach `open` auslesen
- [Befehle](/docs/session-commands) — alle `open`-Flags
- [wdio session](/docs/session) — die Standardschleife