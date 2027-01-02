---
id: debug-nightwatch-tests
title: Nightwatch-Tests debuggen
description: "Debuggen Sie Nightwatch.js-Tests, ohne sie zu ändern, indem Sie für jeden Befehl die Seite, den Screenshot, die Netzwerkanfragen und die Konsolenausgabe wiedergeben – auf Ihrem Rechner und in CI."
---

Ein fehlschlagender Nightwatch-Test sagt Ihnen, welcher Befehl oder welche Assertion fehlgeschlagen ist, aber nicht, wie die Seite aussah, welche Anfrage fehlschlug oder was die Browserkonsole in diesem Moment ausgegeben hat. [WebdriverIO DevTools](/docs/devtools) zeichnet all das für jeden Nightwatch-Befehl auf – mit einem einzigen Eintrag in Ihrer Nightwatch-Konfiguration und ohne Änderung an Ihren Testdateien. Verwenden Sie den **Live-Modus**, um einen fehlschlagenden Test zu beobachten, jeden Schritt zu untersuchen und ihn auf Ihrem Rechner erneut auszuführen, und den **Trace-Modus**, um in CI eine wiedergabefähige Datei der Fehlschläge aufzubewahren. Es funktioniert mit Nightwatchs `describe`/`it`- und Exports-Object-Schnittstellen sowie mit Cucumber, in Desktop- und mobilen Browsern und in Appium-Apps. Eine native App hat keine Seite und keine Browserkonsole, daher zeichnet DevTools dort stattdessen für jeden Schritt den Screenshot und den Elementbaum auf; siehe [Mobile Testing](/docs/devtools/mobile).

## DevTools einrichten {#set-up-devtools}

Installieren Sie den Adapter:

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

Fügen Sie ihn Ihrer Konfiguration als `globals` hinzu:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools()
    }
  }
}
```

`'goog:loggingPrefs'` ermöglicht es dem Adapter, Netzwerkanfragen aus Chrome auszulesen. `webSocketUrl: true` ermöglicht es ihm, seinen Seitenrekorder zu laden, bevor die eigenen Skripte der jeweiligen Seite ausgeführt werden, sodass die wiedergegebene Seite direkt nach einer Navigation korrekt ist. Der Adapter benötigt Node.js 22.23.4+, 24.22.1+ oder 26.15.1+ sowie Nightwatch 3 oder neuer. Registrieren Sie für Cucumber zusätzlich dessen Hooks, wie auf der Seite [Nightwatch DevTools](/docs/devtools/nightwatch#cucumber--bdd) gezeigt.

Ihre Tests bleiben unverändert. Dies ist ein gewöhnlicher Nightwatch-Test:

```js title="tests/login.js"
describe('login', function () {
  it('logs in with valid credentials', function (browser) {
    browser
      .navigateTo('https://the-internet.herokuapp.com/login')
      .setValue('#username', 'tomsmith')
      .setValue('#password', 'SuperSecretPassword!')
      .click('button[type="submit"]')
      .assert.textContains('#flash', 'You logged into a secure area')
  })
})
```

## Einen fehlschlagenden Test auf Ihrem Rechner debuggen {#debug-a-failing-test-on-your-machine}

Führen Sie den fehlschlagenden Test aus:

```sh
npx nightwatch tests/login.js
```

Das DevTools-Dashboard öffnet sich in einem neuen Browserfenster und füllt sich, während der Test läuft. Der Lauf bleibt nach Abschluss der Tests geöffnet, damit Sie sich die Ergebnisse ansehen können; schließen Sie das Dashboard-Fenster, um ihn zu beenden. Dann:

1. Wählen Sie den fehlgeschlagenen Test in der Seitenleiste aus. Die Liste **Actions** zeigt seine Befehle in der Reihenfolge ihrer Ausführung, und der fehlgeschlagene Befehl ist markiert.
2. Wählen Sie einen Befehl aus. Der Browserbereich zeigt die Seite so, wie sie nach diesem Befehl aussah, sodass Sie sehen können, ob das erwartete Element vorhanden, verborgen oder verdeckt war.
3. Verwenden Sie die unteren Tabs, um die Ursache zu finden:

| Sie möchten wissen | Schauen Sie in |
| --- | --- |
| Den Fehler und die Zeile, die ihn ausgelöst hat | **Errors**, dann **Source**, um den Testcode zu sehen |
| Womit der ausgewählte Befehl aufgerufen wurde und was er zurückgegeben hat | **Log** |
| Ob ein API-Aufruf fehlgeschlagen ist oder etwas Unerwartetes zurückgegeben hat | **Network**, dann eine Anfrage auswählen für Header, Status und Timing |
| Ob die App einen Fehler protokolliert oder eine Exception geworfen hat | **Console** |

4. Korrigieren Sie den Test oder die App und klicken Sie dann auf ▶ in der Zeile des Tests, um nur diesen Test erneut auszuführen. Der erneute Lauf startet Nightwatch mit Ihrer Konfiguration neu, führt also Ihren bearbeiteten Code aus und berichtet in dasselbe Fenster.

`browser.assert`- und `browser.verify`-Prüfungen, einschließlich `.not`-Prüfungen, sind eigene Zeilen mit den erwarteten und tatsächlichen Werten.

## Einen Test debuggen, der lokal besteht, aber in CI fehlschlägt {#debug-a-test-that-passes-locally-but-fails-in-ci}

In CI gibt es keinen Bildschirm, auf dem ein Dashboard geöffnet werden könnte, zeichnen Sie daher stattdessen einen Trace auf. Wechseln Sie nur in CI in den Trace-Modus:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools(process.env.CI ? { mode: 'trace' } : {})
    }
  }
}
```

Dies schreibt einen Trace pro Browsersitzung in einen Ordner `test-results/` neben Ihren Tests. Für Cucumber-Szenarien und die Exports-Object-Schnittstelle können Sie einen Trace pro Test schreiben und nur die fehlgeschlagenen behalten:

```js
globals: nightwatchDevtools(process.env.CI
  ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
  : {})
```

Bei der `describe`/`it`-Schnittstelle signalisiert Nightwatch den Start eines Tests nur einmal pro Datei, sodass ein Trace pro Test die gesamte Datei abdeckt und nach ihrem ersten Test benannt wird. Behalten Sie dort den Standard von einem Trace pro Sitzung bei.

Laden Sie die Ordner als Build-Artefakt hoch. Bei GitHub Actions:

```yaml title=".github/workflows/test.yml"
      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

Um die Traces zu öffnen, laden Sie das Artefakt herunter, entpacken Sie es und führen Sie Folgendes aus:

```sh
npx show-trace test-results/
```

Der [Trace Player](/docs/devtools/trace-player) listet jeden Trace mit seinem Ergebnis auf, Fehlschläge zuerst. Er hat dieselben Tabs wie das Dashboard, dazu DOM-Zeitreisen, den Tab **A11y** und das Element-Overlay, die einen CSS-Locator kopieren, den Sie in einen Nightwatch-Befehl einfügen können, sowie einen durchsuchbaren Filmstreifen des Laufs. Um einen Trace ohne Installation zu öffnen, ziehen Sie den Ordner auf [trace.webdriver.io](https://trace.webdriver.io); die Datei wird in Ihrem Browser-Tab gelesen und nirgendwohin hochgeladen.

Traces maskieren standardmäßig Passwortfelder sowie die Header `Authorization`, `Cookie` und `Set-Cookie`. Fügen Sie die Option [`secrets`](/docs/devtools/dashboard#secret-redaction) für weitere Werte wie API-Tokens hinzu, bevor Sie einen Trace teilen.

## Einen instabilen (flaky) Test debuggen {#debug-a-flaky-test}

Ein flaky Test schlägt in einem Lauf fehl und besteht im nächsten. Vergleichen Sie die beiden Läufe, anstatt zwei Logs nebeneinander zu lesen.

Bewegen Sie auf Ihrem Rechner den Mauszeiger über die Zeile des fehlgeschlagenen Tests und klicken Sie auf das Käfer-und-Play-Symbol neben ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) behält den fehlgeschlagenen Lauf, führt den Test erneut aus und öffnet den Tab **Compare** mit beiden Läufen, Befehl für Befehl ausgerichtet. Der erste Befehl, in dem sie sich unterscheiden, wird hervorgehoben, zusammen mit den erwarteten und tatsächlich erhaltenen Werten der Assertion.

In CI führt Nightwatchs `--retries` einen Test innerhalb desselben Laufs erneut aus, ohne den Adapter zu informieren, sodass ein Trace nicht allein deshalb behalten werden kann, weil ein Test einen Wiederholungsversuch benötigte: Ein Test, der fehlschlug und dann bestand, gilt als bestanden. Um einen flaky Test in CI zu erwischen, behalten Sie bei den Läufen, in denen Sie danach suchen, jeden Trace: Lassen Sie `tracePolicy` weg, sodass der Trace-Modus alles behält, wie in der ersten CI-Konfiguration oben.

## Einen Fehlschlag an einen Coding-Agenten übergeben {#hand-a-failure-to-a-coding-agent}

Jeder Trace enthält `transcript.md`, eine Markdown-Zusammenfassung der Befehle des Tests mit ihren Selektoren, Werten und Fehlern. Verweisen Sie Ihren Agenten auf den Trace des fehlgeschlagenen Tests und bitten Sie ihn, zuerst `transcript.md` zu lesen, oder klicken Sie im Tab **Transcript** des Players auf **Copy**, um das Transkript und die Fehler in einen Chat einzufügen.

## Fehlerbehebung {#troubleshooting}

**Der Network-Tab ist leer.** Fügen Sie `'goog:loggingPrefs': { performance: 'ALL' }` zu `desiredCapabilities` hinzu, wie in der Einrichtung gezeigt. Für Konsolenmeldungen und Netzwerkanfragen in Echtzeit übergeben Sie zusätzlich `bidi: true` an `nightwatchDevtools()` und setzen `webSocketUrl: true` in den Capabilities.

**Das Log meldet `Could not find nightwatch config` und `test rerun will be unavailable`.** Die Schaltflächen ▶ und Preserve & Rerun starten Nightwatch mit Ihrer Konfigurationsdatei neu, daher muss der Adapter sie finden. Er verwendet die mit `--config` (oder `-c`) übergebene Datei oder andernfalls die erste `nightwatch.conf.*` im aktuellen Ordner oder in einem übergeordneten Ordner. Übergeben Sie `--config` oder führen Sie Nightwatch aus einem Ordner auf Höhe der Konfigurationsdatei oder darunter aus.

**Der Lauf endet nach Abschluss der Tests nicht.** Im Live-Modus wartet der Lauf darauf, dass Sie das Dashboard-Fenster schließen. Drücken Sie Strg+C, um ihn zu beenden und das Fenster geöffnet zu lassen, oder verwenden Sie in CI den Trace-Modus.

## Nächste Schritte {#next-steps}

- [Nightwatch DevTools](/docs/devtools/nightwatch): alle Optionen, Cucumber-Einrichtung, Screencasts und BiDi-Erfassung.
- [Trace Mode](/docs/devtools/wdio/trace-mode): was ein Trace enthält und wie Granularität und Aufbewahrung funktionieren.
- [Trace Player](/docs/devtools/trace-player): die Tabs des Players, Tastenkürzel und teilbare Links.
- [Mobile Testing](/docs/devtools/mobile): Appium-Tests auf Android und iOS debuggen.