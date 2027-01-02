---
id: headless-and-display-servers
title: Headless & Display-Server
description: Führe Browser mit sichtbarem Fenster und Desktop-Apps in Linux-CI und in Containern mit dem virtuellen Display von Weston oder Xvfb aus, das der Testrunner startet, inklusive Optionen, CI-Rezepten und Fehlerbehebung.
---

Unter Linux startet der Testrunner für den Lauf einen virtuellen Display-Server, wenn kein Display verfügbar ist: [Weston](https://gitlab.freedesktop.org/wayland/weston) im Headless-Modus oder als Fallback [Xvfb](https://xorg.freedesktop.org/archive/current/doc/man/man1/Xvfb.1.xhtml) (X Virtual Framebuffer). Diese Seite beschreibt, wann das geschieht, wie du es konfigurierst und wie es sich in CI und Docker verhält. In den meisten Setups brauchst du nur Weston oder Xvfb in deinem Image oder `displayServerAutoInstall: true` in deiner Konfiguration.

## Wann ein virtuelles Display und wann nativer Headless-Modus {#when-to-use-a-virtual-display-vs-native-headless}

Das virtuelle Display gibt Browsern und Apps einen Bildschirm, wo es keinen gibt, etwa auf CI-Runnern und in Containern. Behalte es bei, wenn:

- Du Desktop-Apps testest, die ein echtes Fenster benötigen.
- Deine Tests einen Browser mit sichtbarem Fenster benötigen, zum Beispiel um Screenshot-Baselines zu entsprechen, die mit einem sichtbaren Browser aufgenommen wurden.
- Chrome mit `DevToolsActivePort file doesn't exist` oder `user data directory is already in use` nicht startet, wie unter [Fehlerbehebung](#troubleshooting) beschrieben.

Für Browsertests, die kein sichtbares Fenster benötigen, hat der native Headless-Modus, etwa Chromes `--headless=new`, weniger Overhead. Setze dabei `displayServerEnabled: false`, sonst startet der Testrunner trotzdem einen Display-Server. Mach dasselbe, wenn alle deine Browser auf einem Cloud-Service oder einem Remote-Grid laufen, da lokal nichts ein Display benötigt.

## Funktionsweise {#how-it-works}

Der Testrunner startet einen Display-Server vor dem `onPrepare`-Hook jedes Services und setzt dessen Umgebung in `process.env`:

| Variable | Weston | Xvfb |
|----------|--------|------|
| `WAYLAND_DISPLAY` | `wayland-0` | nicht gesetzt |
| `DISPLAY` | nicht gesetzt | das erste freie Display, z. B. `:0` |
| `XDG_RUNTIME_DIR` | ein privates Verzeichnis unter `/tmp` für den Lauf | unverändert |
| `XDG_SESSION_TYPE`, `GDK_BACKEND`, `ELECTRON_OZONE_PLATFORM_HINT` | `wayland` | `x11` |

Worker erben diese Variablen, ebenso Treiber und Apps, die Services in `onPrepare` starten. Browser und GUI-Toolkits wählen anhand dieser Variablen Wayland oder X11. Unter Weston ersetzt das private `XDG_RUNTIME_DIR` für den Lauf jeden vorherigen Wert.

Der Display-Server läuft weiter, bis die `onComplete`-Hooks abgeschlossen sind, sodass Services ihn beim Aufräumen noch nutzen können. Danach stoppt der Testrunner ihn und stellt die vorherigen Werte wieder her. Wenn der Prozess früher beendet wird, auch durch Strg+C, wird der Display-Server mit beendet.

Der Testrunner startet nur dann einen Display-Server, wenn alle folgenden Bedingungen erfüllt sind:

- Er läuft unter Linux.
- Weder `DISPLAY` noch `WAYLAND_DISPLAY` ist gesetzt.
- `displayServerEnabled` ist nicht `false`.

Existiert bereits ein Display, nutzt der Testrunner es und startet nichts. Ist nur `WAYLAND_DISPLAY` gesetzt, etwa durch ein Weston, das deine CI startet, setzt der Testrunner für den Lauf dennoch `XDG_SESSION_TYPE`, `GDK_BACKEND` und `ELECTRON_OZONE_PLATFORM_HINT` auf `wayland`. So wird sichergestellt, dass Browser das richtige Display verwenden, indem geerbte Werte wie `XDG_SESSION_TYPE=tty` aus einem SSH-Login überschrieben werden, die sie sonst zu X11 schicken würden, wo kein Server läuft. Das geschieht auch mit `displayServerEnabled: false`, da diese Option nur steuert, ob ein Display-Server gestartet wird.

### Welcher Display-Server verwendet wird {#which-display-server-is-used}

Mit dem Standardwert `displayServer: 'auto'` probiert der Testrunner zuerst Weston und dann Xvfb. Bereits installierte Server werden vor jeder Installation ausprobiert, sodass ein vorhandenes Xvfb verwendet wird, statt Weston zu installieren. Startet Weston nicht, greift der Testrunner auf Xvfb zurück. Startet kein Display-Server, protokolliert der Testrunner eine Warnung und der Lauf wird ohne fortgesetzt. Mit `displayServer: 'wayland'` oder `displayServer: 'xvfb'` probiert der Testrunner nur diesen Server.

Weston 10 und neuer werden unterstützt. Ubuntu 22.04 und Debian 11 liefern Weston 9 aus, und Enterprise Linux 9 mit aktiviertem EPEL erhält Weston 8, setze dort also `displayServer: 'xvfb'`. Weston startet ohne Xwayland und stellt daher kein `DISPLAY` bereit. Wenn deine Tests oder Tools X11 benötigen, etwa `xdotool`, `xclip` oder eine Java-App, setze `displayServer: 'xvfb'`.

### Fensterfokus {#window-focus}

Alle Worker verwenden dasselbe Display. In WebdriverIO v9 wurde jeder Worker in `xvfb-run` gekapselt und erhielt ein eigenes Display, sodass sein Browser immer den Fokus hatte. Chromium-basierte Browser wie Chrome und Edge können nun ohne Fokus sein: Unter Weston erhält kein Fenster den Fokus, und unter Xvfb hat ihn nur das zuletzt geöffnete Fenster. WebDriver-Eingaben erreichen die Seite weiterhin, aber `document.hasFocus()` gibt `false` zurück, `focus`-Events werden nicht ausgelöst und `:focus`-Styles greifen nicht. Wenn deine Tests vom Fokus abhängen, aktiviere die Fokus-Emulation, einen experimentellen Befehl des Chrome DevTools Protocol (CDP), der über Seitenladevorgänge hinweg bestehen bleibt:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    before: async () => {
        if (browser.isChromium) {
            await browser.sendCommandAndGetResult('Emulation.setFocusEmulationEnabled', { enabled: true })
        }
    }
}
```

Firefox ist nicht betroffen, da es unter WebDriver seine Seiten als fokussiert behandelt.

### Eigenständige Skripte {#standalone-scripts}

Der Testrunner startet den Display-Server selbst. Ein eigenständiges Skript, das `remote()` aufruft, kann einen mit `startDisplayDaemonFromConfig` aus `@wdio/display-server` starten. Die Funktion akzeptiert dieselben `displayServer*`-Optionen, setzt die Variablen des Displays in `process.env`, damit der Browser sie erbt, und stellt sie bei `stop()` wieder her:

```ts title="standalone.ts"
import { remote } from 'webdriverio'
import { startDisplayDaemonFromConfig } from '@wdio/display-server'

// null außerhalb von Linux, wenn bereits ein X11-Display existiert oder wenn keiner startet. Bei einem
// vorhandenen Wayland-Display wird ein Handle zurückgegeben, dessen stop() die gesetzten Session-Variablen wiederherstellt.
const display = await startDisplayDaemonFromConfig({ displayServerAutoInstall: true })
try {
    const browser = await remote({ capabilities: { browserName: 'chrome' } })
    // ...
    await browser.deleteSession()
} finally {
    await display?.stop()
}
```

Du kannst das Skript auch unter `xvfb-run` ausführen, wie unter [Ein vorhandenes Display verwenden](#using-an-existing-display) beschrieben.

## Browser-Einrichtung {#browser-setup}

### Browser, die WebdriverIO startet {#browsers-webdriverio-launches}

Diese Browser benötigen keine Konfiguration:

- Chrome und Edge ab 140 sowie Chrome for Testing ab 135 folgen dem `XDG_SESSION_TYPE=wayland`, das der Display-Server setzt.
- Ältere Versionen von Chrome und Edge ignorieren `XDG_SESSION_TYPE`. Für sie fügt WebdriverIO `--ozone-platform=wayland` zu den Argumenten jedes gestarteten Chrome und Edge hinzu, solange Wayland ohne X-Server läuft, es sei denn, die Argumente setzen bereits `--ozone-platform` oder `--headless`.
- Electron-Apps: Electron ab 38 folgt `XDG_SESSION_TYPE`, und Electron 28 bis 37 folgt `ELECTRON_OZONE_PLATFORM_HINT`, das der Display-Server ebenfalls setzt. Electron 27 und älter ist auf das Flag `--ozone-platform=wayland` angewiesen, das WebdriverIO hinzufügt, wenn es die App über Chromedriver startet.
- Firefox und GTK-Apps, etwa Tauri-Apps, wählen Wayland anhand von `WAYLAND_DISPLAY` und `GDK_BACKEND`. Firefox vor Version 120 ist ungetestet.

### Browser, die WebdriverIO nicht startet {#browsers-webdriverio-doesnt-launch}

Browser auf einem Grid oder Cloud-Service benötigen keine Konfiguration, da sie auf dem Display des Remote-Hosts laufen.

Lokale Browser, die etwas anderes startet, etwa ein von dir gestarteter Treiber, ein Appium-Server oder der eigene Launcher eines Services, erhalten das Flag `--ozone-platform=wayland` von WebdriverIO nicht. Chrome und Edge ab 140 sowie Electron ab 28 benötigen es nicht, da sie den Session-Variablen folgen, ältere Chrome- und Edge-Versionen hingegen schon. Was zu tun ist, hängt davon ab, wann der Browser startet:

- **Während des Laufs**, zum Beispiel aus dem `onPrepare` eines Services, benötigen neuere Browser nichts, da sie das Display und die Session-Variablen erben. Für ältere Chrome- und Edge-Versionen kannst du entweder:
  - `displayServer: 'xvfb'` setzen, um Xvfb zu verwenden, oder
  - `displayServer: 'wayland'` setzen und `--ozone-platform=wayland` zu ihren Argumenten hinzufügen, um Weston zu verwenden.
- **Vor WebdriverIO**, zum Beispiel aus einem früheren CI-Schritt oder einer anderen Shell, können sie keinen Display-Server verwenden, den WebdriverIO startet, da sie dessen Variablen nicht erben. Starte das Display selbst, wie unter [Ein vorhandenes Display verwenden](#using-an-existing-display) beschrieben, und:
  - verwende entweder Xvfb, was nichts weiter erfordert, oder
  - verwende Weston, exportiere dann `XDG_SESSION_TYPE=wayland` (Chrome und Edge ab 140, Electron ab 38) oder `ELECTRON_OZONE_PLATFORM_HINT=wayland` (Electron 28 bis 37) und füge `--ozone-platform=wayland` zu den Argumenten älterer Chrome- und Edge-Versionen hinzu.

## Konfiguration {#configuration}

Alle Optionen sind in der [Konfigurationsreferenz](/docs/configuration#displayserverenabled) aufgeführt. Zum Beispiel:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    // Einen Display-Server installieren, falls keiner installiert ist
    displayServerAutoInstall: true
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    // Immer Xvfb in kleinerer Größe verwenden, installiert über einen eigenen Befehl, der einen Root-Container voraussetzt
    displayServer: 'xvfb',
    displayServerAutoInstall: true,
    displayServerAutoInstallCommand: 'apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y xvfb',
    displayServerWidth: 1280,
    displayServerHeight: 720
}
```

Der eigene Befehl wird von beiden Servern gemeinsam genutzt. Mit `displayServer: 'auto'` wird er zuerst für Weston ausgeführt und nur dann erneut für Xvfb, wenn Weston weiterhin nicht verfügbar ist oder nicht startet und Xvfb weiterhin fehlt. Setze `displayServer` auf den Server, den dein Befehl installiert, wie in diesem Beispiel.

Die v9-Optionen `autoXvfb` und `xvfb*` sind veraltet und werden in v11 entfernt. Ihre Ersetzungen findest du im [v10-Migrationsleitfaden](/docs/v10-migration#virtual-displays-on-linux).

## CI und Docker {#ci-and-docker}

Installiere einen Display-Server vorab in deinem Image oder setze `displayServerAutoInstall: true`, um beim Start des Laufs einen zu installieren.

### Einen Display-Server vorab installieren {#preinstalling-a-display-server}

#### Weston {#weston}

Unter Ubuntu 24.04 oder Debian 12 und neuer:

```Dockerfile
RUN apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y weston
```

Unter RHEL 10 und Oracle Linux 10 aktivierst du EPEL und CodeReady Builder selbst, gemäß der [EPEL-Dokumentation](https://docs.fedoraproject.org/en-US/epel/getting-started/), und installierst dann `weston`.

Um den Testrunner in ein eigenes Weston zu kapseln, wie unter [Ein vorhandenes Display verwenden](#using-an-existing-display) beschrieben, installiere zusätzlich `xwayland-run`. Es ist für Debian 13, Ubuntu 24.04, Fedora und openSUSE Tumbleweed paketiert. Ohne es musst du Weston im Hintergrund mit eigenem `XDG_RUNTIME_DIR` und `WAYLAND_DISPLAY` starten und auf seinen Socket warten, bevor du WebdriverIO startest. Alternativ kannst du Xvfb verwenden.

#### Xvfb {#xvfb}

Unter Ubuntu oder Debian:

```Dockerfile
RUN apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y xvfb
```

Ubuntu 22.04 und Debian 11 liefern ein zu altes Weston aus, verwende dort also Xvfb. Ist nur Xvfb installiert, verwendet der Testrunner es ohne weitere Konfiguration.

Für andere Distributionen verwende die Paketnamen unter [Unterstützung der automatischen Installation](#automatic-installation-support).

### Ein vorhandenes Display verwenden {#using-an-existing-display}

Stellt deine CI bereits ein Display bereit, verwendet der Testrunner es und startet nichts.

Um Weston zu verwenden, kapsle den Testrunner mit `wlheadless-run` aus dem Paket `xwayland-run`. Es gibt Weston ein privates Runtime-Verzeichnis und wartet auf seinen Socket, und die Flags entsprechen denen des Westons, das der Testrunner startet:

```sh
wlheadless-run -c weston --renderer=pixman --idle-time=0 -- npx wdio run wdio.conf.ts
```

Um Xvfb zu verwenden, kapsle den Testrunner mit `xvfb-run`:

```sh
xvfb-run -a npx wdio run wdio.conf.ts
```

## Unterstützung der automatischen Installation {#automatic-installation-support}

`displayServerAutoInstall` funktioniert mit den unten aufgeführten Paketmanagern. Installationen laufen nicht-interaktiv und brechen nach 240 Sekunden ab. Bei jedem anderen Paketmanager installierst du den Display-Server selbst.

| Paketmanager | Distributionen | Weston | Xvfb |
|-----------------|---------------|--------|------|
| `apt-get` | Ubuntu, Debian | `weston` | `xvfb` |
| `dnf` | Fedora, CentOS Stream, RHEL, Rocky Linux, AlmaLinux | `weston` | `xorg-x11-server-Xvfb` |
| `zypper` | openSUSE, SUSE Linux Enterprise | `weston` | `xvfb-run` |
| `pacman` | Arch Linux, Manjaro | `weston` | `xorg-server-xvfb` |
| `apk` | Alpine Linux | `weston` `weston-backend-headless` `weston-shell-desktop` | `xvfb-run` |
| `xbps-install` | Void Linux | `weston` | `xvfb-run` |

- Unter Arch Linux führt die Installation `pacman -Syu` aus, ein vollständiges System-Upgrade, da Arch keine partiellen Upgrades unterstützt. Bei einem veralteten Image kann dies das 240-Sekunden-Limit überschreiten, installiere den Display-Server dort also vorab.
- Enterprise Linux 10 hat kein Xvfb und liefert Weston nur in EPEL aus, was CRB erfordert. Unter CentOS Stream, AlmaLinux und Rocky Linux aktiviert die Installation beide und lässt sie aktiviert. Unter RHEL und Oracle Linux richtest du sie selbst ein, wie unter [Einen Display-Server vorab installieren](#preinstalling-a-display-server) beschrieben.

## Logs {#logs}

Der Display-Server läuft im Launcher-Prozess, daher finden sich seine Meldungen im Launcher-Log: `wdio.log` in deinem `outputDir` oder im Terminal, falls `outputDir` nicht gesetzt ist. Das Log zeigt, welcher Display-Server gestartet wurde und welche Variablen er gesetzt hat. Für mehr Details erhöhe sein Log-Level:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    outputDir: './logs',
    logLevels: { '@wdio/display-server': 'debug' }
}
```

## Fehlerbehebung {#troubleshooting}

### Chrome schlägt fehl mit `DevToolsActivePort file doesn't exist` {#chrome-fails-with-devtoolsactiveport-file-doesnt-exist}

Die vollständige Meldung lautet `Chrome failed to start: exited abnormally. (DevToolsActivePort file doesn't exist)`. Eine häufige Ursache ist ein Chrome mit sichtbarem Fenster ohne Display, auf dem es sein Fenster öffnen kann. Prüfe im [Launcher-Log](#logs), welcher Display-Server gestartet wurde. Wurde keiner gestartet, siehe [Das Launcher-Log zeigt `No display server could be started`](#the-launcher-log-shows-no-display-server-could-be-started). Wenn deine Tests kein sichtbares Fenster benötigen, verwende stattdessen den nativen Headless-Modus, wie unter [Wann ein virtuelles Display und wann nativer Headless-Modus](#when-to-use-a-virtual-display-vs-native-headless) beschrieben.

### Chrome schlägt fehl mit `user data directory is already in use` {#chrome-fails-with-user-data-directory-is-already-in-use}

Die vollständige Meldung beginnt mit `session not created: probably user data directory is already in use`. Sie ist oft irreführend: Meist bedeutet sie, dass der Browser abgestürzt ist und mit dem Profilverzeichnis der vorherigen Instanz neu gestartet wurde. Ein stabiles Display behebt das häufig. Falls nicht, übergib pro Session ein eindeutiges `--user-data-dir`. Ohne `--user-data-dir` verwendet ChromeDriver für jede Session ein neues temporäres Profil. WebdriverIO ändert oder löscht niemals ein von dir gesetztes `--user-data-dir`, setze also eines, um ein Profil zu behalten.

### Das Launcher-Log zeigt `No display server could be started` {#the-launcher-log-shows-no-display-server-could-be-started}

Die vollständige Meldung lautet `No display server could be started; continuing without a virtual display`. Es ist kein Display-Server installiert, oder keiner konnte gestartet werden. Die vorangehenden Meldungen nennen den Grund:

- `wayland not found. To enable auto-install, set 'displayServerAutoInstall: true' in your WDIO config.` oder `xvfb not found. To enable auto-install, set 'displayServerAutoInstall: true' in your WDIO config.`: Nichts ist installiert und die automatische Installation ist deaktiviert.
- `wayland failed to start: ...` oder `xvfb failed to start: ...`: Es folgt die Fehlerausgabe des Servers.
- `Failed to install Weston` oder `Failed to install Xvfb`: Die Installation ist fehlgeschlagen.
- `wayland still not found after installing` oder `xvfb still not found after installing`: Die Installation war erfolgreich, hat diesen Server aber nicht bereitgestellt, zum Beispiel weil ein eigenes `displayServerAutoInstallCommand` nur den anderen installiert. Setze `displayServer` auf den Server, den dein Befehl installiert.

Installiere Weston oder Xvfb in deinem Image oder setze `displayServerAutoInstall: true`.

### Xvfb beendet sich mit `Failed to find a socket to listen on` {#xvfb-exits-with-failed-to-find-a-socket-to-listen-on}

Xvfb erstellt seinen Socket in `/tmp/.X11-unix`. Existiert dieses Verzeichnis, muss es für den Testbenutzer beschreibbar sein, wie es bei Modus `1777` der Fall ist.

### Chrome oder Electron schlägt unter Weston fehl mit `Missing X server or $DISPLAY` {#chrome-or-electron-fails-under-weston-with-missing-x-server-or-display}

Der Browser hat X11 statt Wayland versucht. Wenn WebdriverIO ihn nicht gestartet hat, siehe [Browser, die WebdriverIO nicht startet](#browsers-webdriverio-doesnt-launch). Andernfalls entferne `--ozone-platform=x11` aus seinen Argumenten.

### Fokusabhängige Tests schlagen in Chrome oder Edge fehl {#focus-dependent-tests-fail-in-chrome-or-edge}

`document.hasFocus()` gibt `false` zurück, weil Seiten auf dem gemeinsam genutzten Display ohne Fokus sein können. Aktiviere die Fokus-Emulation, wie unter [Fensterfokus](#window-focus) beschrieben.

### Ein X11-Tool oder eine X11-App schlägt unter Weston fehl mit `cannot open display` oder `Can't open display` {#an-x11-tool-or-app-fails-under-weston-with-cannot-open-display-or-cant-open-display}

Weston stellt kein `DISPLAY` bereit. Setze `displayServer: 'xvfb'`, damit der Testrunner stattdessen Xvfb startet. Wenn du Weston selbst gestartet hast, kapsle den Lauf mit `xvfb-run`, da der Testrunner ein vorhandenes Display verwendet, statt eines zu starten.

## Nächste Schritte {#next-steps}

- [Konfiguration](/docs/configuration#displayserverenabled): Referenz für jede `displayServer*`-Option.
- [v10-Migrationsleitfaden](/docs/v10-migration#virtual-displays-on-linux) für die Ersetzungen der v9-Optionen `autoXvfb` und `xvfb*`.
- [Docker](/docs/docker) und [GitHub Actions](/docs/githubactions), um deine Suite in CI auszuführen.
- [Desktop-Apps](/docs/platforms/desktop#linux) für Electron, Tauri und Dioxus unter Linux.