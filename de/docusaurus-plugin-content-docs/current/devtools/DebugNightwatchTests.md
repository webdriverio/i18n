---
id: debug-nightwatch-tests
title: Nightwatch-Tests debuggen
description: "Debugge Nightwatch.js-Tests, ohne sie zu ändern, indem du die Seite, den Screenshot, die Netzwerkanfragen und die Konsolenausgabe jedes Befehls wiedergibst, auf deinem Rechner und in CI."
---

Ein fehlschlagender Nightwatch-Test sagt dir, welcher Befehl oder welche Assertion fehlgeschlagen ist, aber nicht, wie die Seite aussah, welche Anfrage fehlschlug oder was die Browserkonsole in diesem Moment ausgab. [WebdriverIO DevTools](/docs/devtools) zeichnet all das für jeden Nightwatch-Befehl auf, mit nur einem Eintrag in deiner Nightwatch-Konfiguration und ohne Änderung an deinen Testdateien. Verwende den **Live-Modus**, um einen fehlschlagenden Test zu beobachten, jeden Schritt zu untersuchen und ihn auf deinem Rechner erneut auszuführen, und den **Trace-Modus**, um in CI eine wiedergabefähige Datei der Fehlschläge aufzubewahren. Es funktioniert mit Nightwatchs `describe`/`it`- und Exports-Object-Interfaces sowie mit Cucumber, in Desktop- und mobilen Browsern und in Appium-Apps. Eine native App hat keine Seite und keine Browserkonsole, daher zeichnet DevTools dort stattdessen den Screenshot und den Elementbaum jedes Schritts auf; siehe [Mobile Testing](/docs/devtools/mobile).

## DevTools einrichten

Installiere den Adapter:

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

Füge ihn deiner Konfiguration als `globals` hinzu:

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

`'goog:loggingPrefs'` ermöglicht es dem Adapter, Netzwerkanfragen aus Chrome auszulesen. `webSocketUrl: true` ermöglicht es ihm, seinen Seitenrekorder zu laden, bevor die eigenen Skripte der jeweiligen Seite ausgeführt werden, sodass die wiedergegebene Seite direkt nach einer Navigation korrekt ist. Der Adapter benötigt Node.js 22.23.4+, 24.22.1+ oder 26.12.1+ und Nightwatch 3 oder neuer. Registriere für Cucumber zusätzlich dessen Hooks, wie auf der Seite [Nightwatch DevTools](/docs/devtools/nightwatch#cucumber--bdd) gezeigt.

Deine Tests bleiben, wie sie sind. Dies ist ein gewöhnlicher Nightwatch-Test:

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

## Einen fehlschlagenden Test auf deinem Rechner debuggen

Führe den fehlschlagenden Test aus:

```sh
npx nightwatch tests/login.js
```

Das DevTools-Dashboard öffnet sich in einem neuen Browserfenster und füllt sich, während der Test läuft. Der Lauf bleibt nach dem Ende der Tests geöffnet, damit du dir die Ergebnisse ansehen kannst; schließe das Dashboard-Fenster, um ihn zu beenden. Dann:

1. Wähle den fehlgeschlagenen Test in der Seitenleiste aus. Die Liste **Actions** zeigt seine Befehle in der Reihenfolge, in der sie ausgeführt wurden, und der fehlgeschlagene ist markiert.
2. Wähle einen Befehl aus. Der Browserbereich zeigt die Seite so, wie sie nach diesem Befehl war, sodass du sehen kannst, ob das erwartete Element vorhanden, versteckt oder verdeckt war.
3. Verwende die unteren Tabs, um die Ursache zu finden:

| Du möchtest wissen | Sieh nach unter |
| --- | --- |
| Den Fehler und die Zeile, die ihn ausgelöst hat | **Errors**, dann **Source**, um den Testcode zu sehen |
| Womit der ausgewählte Befehl aufgerufen wurde und was er zurückgegeben hat | **Log** |
| Ob ein API-Aufruf fehlgeschlagen ist oder etwas Unerwartetes zurückgegeben hat | **Network**, dann eine Anfrage auswählen, um Header, Status und Timing zu sehen |
| Ob die App einen Fehler geloggt oder eine Exception geworfen hat | **Console** |

4. Behebe den Fehler im Test oder in der App und klicke dann auf ▶ in der Zeile des Tests, um nur diesen Test erneut auszuführen. Die erneute Ausführung startet Nightwatch wieder mit deiner Konfiguration, führt also deinen bearbeiteten Code aus und berichtet in dasselbe Fenster.

`browser.assert`- und `browser.verify`-Prüfungen, einschließlich `.not`-Varianten, sind eigene Zeilen mit den erwarteten und tatsächlichen Werten.

## Einen Test debuggen, der lokal besteht, aber in CI fehlschlägt

In CI gibt es keinen Bildschirm, auf dem ein Dashboard geöffnet werden könnte, also zeichne stattdessen einen Trace auf. Wechsle nur in CI in den Trace-Modus:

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

Dies schreibt einen Trace pro Browsersitzung in einen Ordner `test-results/` neben deinen Tests. Für Cucumber-Szenarien und das Exports-Object-Interface kannst du einen Trace pro Test schreiben und nur die fehlgeschlagenen behalten:

```js
globals: nightwatchDevtools(process.env.CI
  ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
  : {})
```

Beim `describe`/`it`-Interface signalisiert Nightwatch den Start eines Tests nur einmal pro Datei, sodass ein Trace pro Test die gesamte Datei abdeckt und nach ihrem ersten Test benannt wird. Behalte dort die Standardeinstellung von einem Trace pro Sitzung bei.

Lade die Ordner als Build-Artefakt hoch. Bei GitHub Actions:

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

Um die Traces zu öffnen, lade das Artefakt herunter, entpacke es und führe Folgendes aus:

```sh
npx show-trace test-results/
```

Der [Trace Player](/docs/devtools/trace-player) listet jeden Trace mit seinem Ergebnis auf, Fehlschläge zuerst. Er hat dieselben Tabs wie das Dashboard, dazu DOM-Time-Travel, den **A11y**-Tab und das Element-Overlay, die einen CSS-Locator kopieren, den du in einen Nightwatch-Befehl einfügen kannst, sowie einen durchsuchbaren Filmstreifen des Laufs. Um einen Trace ohne Installation zu öffnen, ziehe den Ordner auf [trace.webdriver.io](https://trace.webdriver.io); die Datei wird in deinem Browser-Tab gelesen und nirgendwohin hochgeladen.

Traces maskieren standardmäßig Passwortfelder sowie die Header `Authorization`, `Cookie` und `Set-Cookie`. Füge die Option [`secrets`](/docs/devtools/dashboard#secret-redaction) für weitere Werte wie API-Tokens hinzu, bevor du einen Trace teilst.

## Einen instabilen Test debuggen

Ein instabiler (flaky) Test schlägt in einem Lauf fehl und besteht im nächsten. Vergleiche die beiden Läufe, anstatt zwei Logs nebeneinander zu lesen.

Fahre auf deinem Rechner mit der Maus über die Zeile des fehlgeschlagenen Tests und klicke auf das Bug-and-Play-Symbol neben ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) behält den fehlgeschlagenen Lauf, führt den Test erneut aus und öffnet den Tab **Compare**, in dem beide Läufe Befehl für Befehl ausgerichtet sind. Der erste Befehl, bei dem sie sich unterscheiden, wird hervorgehoben, zusammen mit den erwarteten und erhaltenen Werten der Assertion.

In CI führt Nightwatchs `--retries` einen Test innerhalb desselben Laufs erneut aus, ohne den Adapter darüber zu informieren, sodass ein Trace nicht allein deshalb behalten werden kann, weil ein Test einen Retry benötigte: Ein Test, der fehlschlug und dann bestand, zählt als bestanden. Um einen instabilen Test in CI zu erwischen, behalte jeden Trace in den Läufen, in denen du danach suchst: Lass `tracePolicy` weg, damit der Trace-Modus alles behält, wie in der ersten CI-Konfiguration oben.

## Einen Fehlschlag an einen Coding-Agenten übergeben

Jeder Trace enthält `transcript.md`, eine Markdown-Zusammenfassung der Befehle des Tests mit ihren Selektoren, Werten und Fehlern. Verweise deinen Agenten auf den Trace des fehlgeschlagenen Tests und bitte ihn, zuerst `transcript.md` zu lesen, oder klicke im Tab **Transcript** des Players auf **Copy**, um das Transkript und die fehlschlagenden Fehler in einen Chat einzufügen.

## Fehlerbehebung

**Der Network-Tab ist leer.** Füge `'goog:loggingPrefs': { performance: 'ALL' }` zu `desiredCapabilities` hinzu, wie im Setup gezeigt. Für Konsolenmeldungen und Netzwerkanfragen in Echtzeit übergib zusätzlich `bidi: true` an `nightwatchDevtools()`, mit `webSocketUrl: true` in den Capabilities.

**Das Log meldet `Could not find nightwatch config` und `test rerun will be unavailable`.** Die Schaltflächen ▶ und Preserve & Rerun starten Nightwatch erneut mit deiner Konfigurationsdatei, daher muss der Adapter sie finden. Er verwendet die mit `--config` (oder `-c`) übergebene Datei, andernfalls die erste `nightwatch.conf.*` im aktuellen Ordner oder einem übergeordneten Ordner. Übergib `--config` oder führe Nightwatch aus einem Ordner auf der Ebene der Konfigurationsdatei oder darunter aus.

**Der Lauf endet nicht, nachdem die Tests abgeschlossen sind.** Im Live-Modus wartet der Lauf darauf, dass du das Dashboard-Fenster schließt. Drücke Strg+C, um ihn zu beenden und das Fenster geöffnet zu lassen, oder verwende in CI den Trace-Modus.

## Nächste Schritte

- [Nightwatch DevTools](/docs/devtools/nightwatch): alle Optionen, Cucumber-Setup, Screencasts und BiDi-Erfassung.
- [Trace Mode](/docs/devtools/wdio/trace-mode): was ein Trace enthält und wie Granularität und Aufbewahrung funktionieren.
- [Trace Player](/docs/devtools/trace-player): die Tabs des Players, Tastenkürzel und teilbare Links.
- [Mobile Testing](/docs/devtools/mobile): Appium-Tests auf Android und iOS debuggen.