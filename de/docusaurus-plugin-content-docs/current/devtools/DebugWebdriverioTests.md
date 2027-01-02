---
id: debug-webdriverio-tests
title: WebdriverIO-Tests debuggen
description: "Finden Sie heraus, warum ein WebdriverIO-Test fehlschlägt, auf Ihrem Rechner oder nur in der CI, indem Sie die Seite, den Screenshot, die Netzwerkanfragen und die Konsolenausgabe jedes Schritts mit DevTools wiedergeben."
---

Ein fehlschlagender WebdriverIO-Test sagt Ihnen, welcher Befehl oder welche Assertion fehlgeschlagen ist, aber nicht, wie die Seite aussah, welche Anfrage fehlschlug oder was die Browserkonsole in diesem Moment ausgab. [WebdriverIO DevTools](/docs/devtools) zeichnet all das für jeden Befehl auf. Verwenden Sie den **Live-Modus**, um einen fehlschlagenden Test zu beobachten, jeden Schritt zu untersuchen und ihn auf Ihrem Rechner erneut auszuführen, und den **Trace-Modus**, um von jedem Fehlschlag in der CI eine wiedergabefähige Datei aufzubewahren. Es funktioniert mit Mocha, Jasmine und Cucumber, in Desktop- und mobilen Browsern sowie in Appium-Apps. Eine native App hat keine Seite und keine Browserkonsole, daher zeichnet DevTools dort stattdessen den Screenshot und den Elementbaum jedes Schritts auf; siehe [Mobile Testing](/docs/devtools/mobile).

## DevTools einrichten {#set-up-devtools}

Installieren Sie den Service:

```sh
npm install @wdio/devtools-service --save-dev
```

Fügen Sie ihn Ihrer Konfiguration hinzu:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: ['devtools'],
}
```

Der Service benötigt Node.js 22.23.4+, 24.22.1+ oder 26.15.1+ und eine Browser-Session mit WebDriver BiDi (Chrome 114+, Firefox 130+), die WebdriverIO automatisch aktiviert. Alle Optionen finden Sie auf der Seite [WebdriverIO DevTools](/docs/devtools/wdio).

## Einen fehlschlagenden Test auf Ihrem Rechner debuggen {#debug-a-failing-test-on-your-machine}

Führen Sie die fehlschlagende Spec aus:

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

Das DevTools-Dashboard öffnet sich in einem neuen Browserfenster und füllt sich, während der Test läuft. Wenn der Lauf endet:

1. Wählen Sie den fehlgeschlagenen Test in der Seitenleiste aus. Die Liste **Actions** zeigt seine Befehle in der Reihenfolge, in der sie ausgeführt wurden, und der fehlgeschlagene ist markiert.
2. Wählen Sie einen Befehl aus. Der Browserbereich zeigt die Seite so, wie sie nach diesem Befehl aussah, sodass Sie sehen können, ob das erwartete Element vorhanden, versteckt oder verdeckt war.
3. Verwenden Sie die unteren Tabs, um die Ursache zu finden:

| Sie möchten wissen | Schauen Sie in |
| --- | --- |
| Den Fehler und die Zeile, die ihn ausgelöst hat | **Errors**, dann **Source**, um den Testcode zu sehen |
| Womit der ausgewählte Befehl aufgerufen wurde und was er zurückgegeben hat | **Log** |
| Ob ein API-Aufruf fehlgeschlagen ist oder etwas Unerwartetes zurückgegeben hat | **Network**, dann wählen Sie eine Anfrage aus, um Header, Status und Timing zu sehen |
| Ob die App einen Fehler protokolliert oder eine Exception geworfen hat | **Console** |

4. Beheben Sie den Fehler im Test oder in der App und klicken Sie dann in der Zeile des Tests auf ▶, um nur diesen Test erneut auszuführen. Die erneute Ausführung startet einen frischen Testprozess, führt also Ihren bearbeiteten Code aus, und wird in dasselbe Fenster gestreamt.

Um stattdessen an einer Stelle im Test anzuhalten und Befehle von Hand auszuprobieren, verwenden Sie [`browser.debug()`](/docs/debugging#the-debug-command).

## Einen Test debuggen, der lokal erfolgreich ist, aber in der CI fehlschlägt {#debug-a-test-that-passes-locally-but-fails-in-ci}

Die CI hat keinen Bildschirm, auf dem ein Dashboard geöffnet werden könnte, zeichnen Sie daher stattdessen einen Trace auf. Wechseln Sie nur in der CI in den Trace-Modus und behalten Sie nur die fehlgeschlagenen Tests:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
            : {}
        ]
    ]
}
```

Am Ende jedes Workers gibt der Service den Pfad jedes aufbewahrten Traces aus:

```text
DevTools trace saved to /path/to/project/test-results/login_e2e-logs-in-chrome/trace.zip
```

Traces werden in einen Ordner `test-results/` neben Ihrer WebdriverIO-Konfiguration geschrieben oder in Ihr `outputDir`, falls Sie eines festgelegt haben. Ein erfolgreicher Test schreibt nichts, sodass ein grüner Lauf nichts zum Hochladen hinterlässt. Laden Sie den Ordner als Build-Artefakt hoch. Auf GitHub Actions:

```yaml title=".github/workflows/test.yml"
      - name: Run tests
        run: npx wdio run wdio.conf.ts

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

Der [Trace Player](/docs/devtools/trace-player) listet jeden Test mit seinem Ergebnis auf, Fehlschläge zuerst. Er hat dieselben Tabs wie das Dashboard, dazu DOM-Zeitreisen, den Tab **A11y** zum Kopieren eines funktionierenden Selektors und einen durchsuchbaren Filmstreifen des Laufs. Um einen Trace ohne Installation zu öffnen, ziehen Sie den Ordner auf [trace.webdriver.io](https://trace.webdriver.io); die Datei wird in Ihrem Browser-Tab gelesen und nirgendwohin hochgeladen.

Traces maskieren standardmäßig Passwortfelder sowie die Header `Authorization`, `Cookie` und `Set-Cookie`. Fügen Sie die Option [`secrets`](/docs/devtools/dashboard#secret-redaction) für andere Werte wie API-Tokens hinzu, bevor Sie einen Trace teilen.

## Einen flaky Test debuggen {#debug-a-flaky-test}

Ein flaky Test schlägt in einem Lauf fehl und ist im nächsten erfolgreich. Vergleichen Sie die beiden Läufe, statt zwei Logs nebeneinander zu lesen.

Fahren Sie auf Ihrem Rechner mit der Maus über die Zeile des fehlgeschlagenen Tests und klicken Sie auf das Käfer-und-Play-Symbol neben ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) behält den fehlgeschlagenen Lauf, führt den Test erneut aus und öffnet den Tab **Compare** mit beiden Läufen Befehl für Befehl ausgerichtet. Der erste Befehl, bei dem sie sich unterscheiden, wird hervorgehoben, zusammen mit den erwarteten und tatsächlichen Werten der Assertion.

Wiederholen Sie in der CI fehlgeschlagene Tests einmal und ändern Sie die Policy aus dem vorherigen Abschnitt so, dass sie auch jeden Test behält, der eine Wiederholung benötigte:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    mochaOpts: {
        retries: 1
    },
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
            : {}
        ]
    ]
}
```

Jeder Versuch schreibt seinen eigenen Ordner, zum Beispiel `test-results/login_e2e-logs-in-chrome/trace.zip` für den ersten Versuch und `test-results/login_e2e-logs-in-chrome-retry1/trace.zip` für die Wiederholung, sodass Sie den fehlgeschlagenen Versuch neben dem erfolgreichen öffnen können. Mit `specFileRetries` festgelegte Wiederholungen laufen in einem neuen Worker und werden nicht als Wiederholungen erfasst; verwenden Sie die frameworkeigenen Wiederholungen (`mochaOpts.retries` oder `cucumberOpts.retry`). Die anderen Policies sind unter [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy) aufgeführt.

## Einen Fehlschlag an einen Coding-Agenten übergeben {#hand-a-failure-to-a-coding-agent}

Jeder Trace enthält `transcript.md`, eine Markdown-Zusammenfassung der Befehle des Tests mit ihren Selektoren, Werten und Fehlern. Verweisen Sie Ihren Agenten auf den Ordner des fehlgeschlagenen Tests und bitten Sie ihn, zuerst `transcript.md` zu lesen, oder klicken Sie im Tab **Transcript** des Players auf **Copy**, um das Transkript und die Fehler in einen Chat einzufügen. Setzen Sie `traceFormat: 'ndjson-directory'`, um den Trace als einfache Dateien zu schreiben, die der Agent ohne Entpacken lesen kann. [AI Agents](/docs/ai-agents) behandelt den Rest dieser Einrichtung.

## Fehlerbehebung {#troubleshooting}

**`test-results/` ist nach einem fehlgeschlagenen Lauf leer.** Prüfen Sie, ob der Job mit gesetztem `CI` läuft, damit die obige Konfiguration den Trace-Modus wählt, und suchen Sie in der Ausgabe nach der Zeile `DevTools trace saved to`. Mit `tracePolicy: 'retain-on-failure'` gilt ein Test, der fehlschlug und dann bei einer Wiederholung erfolgreich war, als bestanden und wird nicht behalten; verwenden Sie `'retain-on-failure-and-retries'`, um ihn zu behalten.

**Der Network-Tab ist bei einer nativen App leer.** Eine native App hat keine Seite, aus der Anfragen gelesen werden könnten, und Appium stellt kein WebDriver BiDi bereit. Erfassen Sie den Datenverkehr der App mit dem appium-interceptor-Plugin, das auf Android mit Appium 3 funktioniert, wie unter [Native app network](/docs/devtools/mobile#native-app-network) beschrieben. Setzen Sie für Appium-Sessions außerdem `'wdio:enforceWebDriverClassic': true` im Capability-Block.

## Nächste Schritte {#next-steps}

- [Trace Mode](/docs/devtools/wdio/trace-mode): alle Trace-Optionen, einschließlich Granularität, Aufbewahrung, Screenshots und Video.
- [Trace Player](/docs/devtools/trace-player): die Tabs des Players, Tastenkürzel und teilbare Links.
- [Mobile Testing](/docs/devtools/mobile): Appium-Tests auf Android und iOS debuggen.
- [Allure Integration](/docs/devtools/allure): Traces an einen Allure-Report anhängen.
- [Debugging](/docs/debugging): `browser.debug()`, IDE-Breakpoints und Profiling.