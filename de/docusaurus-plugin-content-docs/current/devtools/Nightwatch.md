---
id: nightwatch
title: Nightwatch DevTools
description: "Fügen Sie die DevTools-Debugging-Oberfläche zu einer Nightwatch-Testsuite hinzu, ohne Tests zu ändern, und konfigurieren Sie Screencasts, BiDi-Erfassung und den Trace-Modus."
---

Nightwatch-Adapter für [WebdriverIO DevTools](https://github.com/webdriverio/devtools) zum Debuggen von Nightwatch.js-Tests, ohne sie zu ändern: ein Live-Dashboard und wiederabspielbare Trace-Dateien mit dem Screenshot jedes Schritts sowie DOM, Netzwerkanfragen und Konsole in Browsern bzw. dem Elementbaum in nativen Appium-Apps.

Um herauszufinden, warum ein Test fehlschlägt, ob auf Ihrem Rechner oder nur in der CI, folgen Sie [Nightwatch-Tests debuggen](/docs/devtools/debug-nightwatch-tests). Diese Seite ist die Referenz für jedes Setup und jede Option.

## Installation {#installation}

```bash
npm install @wdio/nightwatch-devtools
```

Erfordert Node.js 22.23.4+, 24.22.1+ oder 26.15.1+ und Nightwatch 3 oder neuer. Für Cucumber muss `@cucumber/cucumber` in Ihrem Projekt installiert sein; der Adapter verwendet Ihre Kopie, anstatt eine eigene mitzuliefern.

## Setup {#setup}

### Standard-Nightwatch (Mocha-Stil) {#standard-nightwatch-mocha-style}

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // Erforderlich für die Erfassung von Netzwerkanfragen
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

Führen Sie Ihre Tests wie gewohnt aus – die DevTools-Oberfläche öffnet sich automatisch in einem neuen Browserfenster:

```bash
nightwatch
```

> Es sind keine Änderungen an Ihren Testdateien erforderlich.

Im Live-Modus bleibt der Lauf nach Abschluss Ihrer Tests geöffnet, damit Sie die Ergebnisse prüfen können. Schließen Sie das DevTools-Fenster, um ihn zu beenden, oder drücken Sie Strg+C, um ihn zu verlassen und das Fenster geöffnet zu lassen.

### Cucumber / BDD {#cucumber--bdd}

Importieren Sie `cucumberHooksPath` zusammen mit dem Hauptexport und übergeben Sie es an die Cucumber-Option `require`. Dadurch werden die Szenario-Hooks `Before` / `After` und die Schritt-Hooks `BeforeStep` / `AfterStep` registriert, die das Verhalten von `beforeScenario` / `afterScenario` des WebdriverIO-Service nachbilden. Ein `After`-Hook vor dem Beenden schreibt den Trace jedes Szenarios, solange dessen Browsersitzung noch aktiv ist.

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default
const { cucumberHooksPath } = require('@wdio/nightwatch-devtools')

module.exports = {
  src_folders: ['features/step_definitions'],

  test_runner: {
    type: 'cucumber',
    options: {
      feature_path: 'features',
      require: [cucumberHooksPath] // <-- DevTools-Cucumber-Hooks registrieren
    }
  },

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

## Konfigurationsoptionen {#configuration-options}

| Option | Typ | Standard | Beschreibung |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | Port für den DevTools-Backend-Server. Wird automatisch erhöht, falls bereits belegt. |
| `hostname` | `string` | `'localhost'` | Hostname, an den sich der Backend-Server bindet. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | `.webm`-Videoaufzeichnung pro Sitzung, nur im Live-Modus. Verwenden Sie im Trace-Modus `filmstrip` / `video`. Siehe [Screencast](#screencast) unten. |
| `bidi` | `boolean` | `false` | Aktiviert die WebDriver-BiDi-Erfassung für Browserkonsole + JS-Exceptions + Netzwerk. Erfordert `webSocketUrl: true` in Ihren Capabilities und einen BiDi-fähigen chromedriver. Wenn angebunden, wird der Netzwerkpfad über das Chrome-Performance-Log pro Befehl deaktiviert, damit Anfragen nicht doppelt erscheinen. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` öffnet die DevTools-Oberfläche; `trace` überspringt sie und schreibt stattdessen ein portables Artefakt; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) schreibt nur das Artefakt-Manifest, keinen Trace. Siehe [Trace-Modus](/docs/devtools/wdio/trace-mode). |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Layout des Trace-Artefakts. Gilt nur bei `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Ein Trace pro Sitzung / Spec-Datei / Test. `'test'` schreibt jeden nach `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Gilt nur bei `mode: 'trace'`. Siehe [Trace-Modus](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). **Einschränkung:** Die BDD-Schnittstelle `describe/it` fällt auf einen einzigen sitzungsbezogenen Abschnitt zurück (siehe [Aufteilung pro Test](#per-test-slicing--the-bdd-describeit-caveat)). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Welche Traces behalten werden. Wird mit `traceGranularity: 'test'` kombiniert. Gilt nur bei `mode: 'trace'`; außerhalb des Trace-Modus wird eine Warnung protokolliert. **Einschränkung:** Auf Nightwatch ist nur `'retain-on-failure'` zuverlässig. Die anderen wiederholungsbezogenen Richtlinien fallen darauf zurück, da `--retries` einen Testfall intern erneut ausführt, ohne die Pro-Test-Hooks des Plugins erneut auszulösen. |
| `filmstrip` | `boolean` | `true` | Zeichnet einen dichten, kontinuierlichen Screencast-Filmstreifen in den Trace auf, um im Trace-Player stufenlos scrollen zu können, statt nur ein Bild pro Aktion. Führt den Screencast-Recorder (auf Nightwatch im Polling-Modus) für die Sitzung aus. Der Polling-Recorder überspringt einen Takt, solange ein Befehl oder eine Erfassung pro Aktion den Treiber belegt (sobald das neueste Bild drei Intervalle alt ist, pollt er trotzdem, sodass die längste Lücke etwa drei Intervalle plus ein Screenshot beträgt; nie während eines Klicks, einer Eingabe oder einer Erfassung), und übernimmt den Screenshot jeder Erfassung pro Aktion als Bild, sodass sich seine Polls nicht vor dem Test einreihen. Gilt nur bei `mode: 'trace'`. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Speichert die von den Seiten verwendeten Stylesheets und Schriften, sodass der Player sie aus dem Archiv statt von der Website wiedergibt; `'none'` speichert nichts. Bilder werden immer von der Website wiedergegeben. Gilt nur bei `mode: 'trace'`. Siehe [Trace-Modus](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Screenshot pro Test. Nur im Trace-Modus + `traceGranularity: 'test'`. **Nur erzeugt** — das PNG wird in das Trace-Ausgabeverzeichnis geschrieben (und bei `emitArtifactsManifest: true` in das Manifest); nicht inline an Allure angehängt (siehe Hinweis unten). |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Videoabschnitt pro Test, aufbewahrt gemäß der angegebenen Richtlinie (z. B. `'retain-on-failure'`). Nur im Trace-Modus + `traceGranularity: 'test'`. Ein Wert ungleich `off` startet den Screencast-Recorder selbst — Sie benötigen **nicht** zusätzlich `filmstrip` oder `screencast.enabled`. **Nur erzeugt** — die `.webm` wird in das Trace-Ausgabeverzeichnis geschrieben (und bei `emitArtifactsManifest: true` in das Manifest); nicht inline an Allure angehängt. |
| `emitArtifactsManifest` | `boolean` | `false` | Schreibt das Manifest `devtools-artifacts-<sessionId>.json` (den generischen Index, den Reporter/CI verwenden, um erzeugte Artefakte zu finden) neben den Trace. **Opt-in für Nightwatch** — es gibt kein Live-Allure-Signal, anhand dessen es automatisch erkannt werden könnte, daher wird es im Gegensatz zu WDIO/Selenium nie automatisch aktiviert. Gilt nur bei `mode: 'trace'`. |
| `captureAssertions` | `boolean` | `true` | Erfasst Assertions als Aktionszeilen im Trace — `node:assert` sowie natives `browser.assert`/`browser.verify`, einschließlich negierter `.not.*`-Matcher. Setzen Sie `false`, um dies abzuschalten. |
| `recordOrder` | `boolean` | `false` | Zeichnet die Reihenfolge auf, in der jede Seite ihre `fetch`/XHR-Antworten, Timer, Animationsframes und Eingabeereignisse erhalten hat, und wo jeder Befehl darin lag (ein zusätzlicher Seitenaufruf pro Befehl); gespeichert bei einem bewahrten Test und in Trace-Dateien. Replay Network spielt dann in dieser Reihenfolge ab. Siehe [Aufzeichnen der Reihenfolge von Seitenereignissen](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | Ersetzt den Wert von Passwortfeldern in der wiedergegebenen Seite durch `••••` und schwärzt das darin Eingegebene sowie die Werte der Header `Authorization`, `Proxy-Authorization`, `Cookie` und `Set-Cookie` in Befehlszeilen, Netzwerk, Konsole und Trace, im Live- wie im Trace-Modus. `false` schaltet beides ab ([siehe Passwortmaskierung](/docs/devtools/dashboard#password-masking) und [Schwärzung von Geheimnissen](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Maskiert zusätzlich Text und Wert jedes Elements, das diese CSS-Selektoren treffen, samt allem darin, in der wiedergegebenen Seite. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Werte, die in allem, was Dashboard und Trace erhalten, durch `••••` ersetzt werden, zusätzlich zu den eingegebenen Passwörtern, die `maskInputs` schwärzt: Befehlszeilen, Konsole, Netzwerk, DOM, Quellen. `{ env: 'NAME' }` liest den Wert beim Start aus dieser Variable; ein Wert unter 4 Zeichen wird mit einer Warnung ignoriert ([siehe Schwärzung von Geheimnissen](/docs/devtools/dashboard#secret-redaction)) |

> **Inline-Anhänge an Allure werden für Nightwatch nicht unterstützt.** Der offizielle Reporter `nightwatch-allure` arbeitet nachträglich (keine Live-Attach-API), und `attachment()` aus `allure-js-commons` bewirkt in einem Nightwatch-Lauf nichts. Daher werden `screenshot`- / `video`-Artefakte im Trace-Ausgabeverzeichnis *erzeugt* (Dateien, plus das Artefakt-Manifest bei `emitArtifactsManifest: true`), aber nicht an einen Allure-Test angehängt. Die Aufteilung pro Test — und damit diese Artefakte — ist für die Cucumber- und Exports-Object-Schnittstellen sinnvoll; die BDD-Schnittstelle `describe/it` fällt auf Sitzungsgranularität zurück, sodass die Pro-Test-Steuerung dort wirkungslos ist.

```js
globals: nightwatchDevtools({
  port: 3000,
  hostname: 'localhost',
  screencast: { enabled: true },
  bidi: true
})
```

## Screencast {#screencast}

Zeichnen Sie ein kontinuierliches `.webm`-Video der Browsersitzung auf. Jede WebDriver-Sitzung erhält ihre eigene Aufzeichnung: Ein `browser.end()` mitten im Lauf oder das Beenden des Browsers pro Szenario in Cucumber schließt das aktuelle Video ab und startet ein neues für die nächste Sitzung. Die letzte Aufzeichnung wird im `after()`-Hook von Nightwatch abgeschlossen, und jede Aufzeichnung kann im Dropdown des Screencast-Tabs ausgewählt werden.

**Nur Polling-Modus.** Nightwatch bietet keinen stabilen CDP-Zugang wie WebdriverIO (`browser.getPuppeteer()`) und Selenium (`driver.createCDPConnection`), daher erfasst der Screencast Bilder, indem er in festen Intervallen einen WebDriver-Screenshot anfordert. Die Anfrage geht direkt über den WebDriver-HTTP-Transport und umgeht die Befehlswarteschlange von Nightwatch, sodass sie nie hinter den Befehlen Ihres Tests wartet. Funktioniert mit jedem von Nightwatch unterstützten Browser.

```js
globals: nightwatchDevtools({
  port: 3000,
  screencast: { enabled: true, pollIntervalMs: 200 }
})
```

| Option | Typ | Standard | Hinweise |
|--------|------|---------|-------|
| `enabled` | `boolean` | `false` | Hauptschalter. |
| `pollIntervalMs` | `number` | `200` | Screenshot-Intervall (ms). Niedriger = flüssigeres Video, mehr WebDriver-Roundtrips. 200 ms ≈ 5 fps. |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | Pixelformat pro Bild, das vor dem finalen `.webm`-Muxing an den ffmpeg-Encoder übergeben wird. Im Polling-Modus werden die Quell-Screenshots immer als PNG erfasst, daher ändert dies **nicht** die Erfassung – nur das Format, das der Encoder pro Bild erhält. |
| `maxBufferFrames` | `number` | `2000` | Obergrenze für im Speicher gehaltene Bilder. Darüber hinaus wird der Puffer vor Ort ausgedünnt, wobei das erste und letzte Bild erhalten bleiben. |
| `maxWidth` / `maxHeight` / `quality` | - | - | Nur-CDP-Optionen, im Polling-Modus ignoriert. Aufgeführt zur Formkompatibilität mit den WDIO/Selenium-Adaptern. |

**Voraussetzungen:** `fluent-ffmpeg` (bereits eine Laufzeitabhängigkeit des Pakets) sowie das `ffmpeg`-Binary im PATH. macOS: `brew install ffmpeg`. Linux: `apt install ffmpeg`. Ohne ffmpeg läuft der Recorder trotzdem, aber der Encoding-Schritt protokolliert eine Warnung und schreibt keine Datei.

**Ausgabe:** `nightwatch-video-<sessionId>.webm` wird in einen `test-results/`-Ordner neben der gerade ausgeführten Testdatei geschrieben, ersatzweise in das Verzeichnis von `nightwatch.conf.*`, dann in `process.cwd()`. Verzeichnisse unter `node_modules/` werden übersprungen, und ist das gewählte Verzeichnis nicht beschreibbar, landet die Datei im temporären Verzeichnis des Betriebssystems. Der vollständige Pfad erscheint in der Nightwatch-Logzeile `📹 Screencast video: <path>`, und das Video wird außerdem in den Screencast-Tab des Dashboards gestreamt.

Die vollständige Referenz zur Screencast-Funktion (Browserunterstützung, Ausgabepfade aller drei Adapter) finden Sie auf der [Screencast-Seite](/docs/devtools/wdio/screencast).

## BiDi-Erfassung (Opt-in) {#bidi-capture-opt-in}

Aktivieren Sie die WebDriver-BiDi-Erfassung für Browser-Konsolenmeldungen, JS-Exceptions und Netzwerkanfragen. Entspricht dem Pfad, den selenium-devtools verwendet – beide Adapter teilen dieselbe Anbindungslogik in `@wdio/devtools-core`.

```js
globals: nightwatchDevtools({
  port: 3000,
  bidi: true
})
```

Außerdem benötigen Sie `webSocketUrl: true` in Ihren Capabilities, damit chromedriver den BiDi-Kanal tatsächlich bereitstellt:

```js
desiredCapabilities: {
  browserName: 'chrome',
  webSocketUrl: true,                           // ← aktiviert BiDi
  'goog:chromeOptions': { /* ... */ }
}
```

Wenn BiDi angebunden ist, wird der Netzwerkerfassungspfad über das Chrome-Performance-Log pro Befehl deaktiviert, damit Anfragen nicht doppelt im Dashboard erscheinen. Ein `fetch`- / `XMLHttpRequest`-Aufruf der Seite wird einmal aufgeführt: Seine BiDi-Zeile mit Timing und Headern des Treibers enthält zusätzlich die Anfrage- und Antwort-Bodys, die der seiteneigene Patch gelesen hat und die BiDi nicht meldet. Bei einem umgeleiteten Aufruf steht der Anfrage-Body in der Zeile, als die er gesendet wurde, und der Antwort-Body in der Zeile der Seite, auf der er gelandet ist. Die Zeile eines Seitenladevorgangs oder Formularversands enthält außerdem das HTML, mit dem geantwortet wurde, gelesen aus dem Browser über einen WebDriver-BiDi-Datensammler. Fehlt `webSocketUrl` oder stellt die chromedriver-Version kein BiDi bereit, protokolliert die Anbindung eine Warnung, und der Perf-Log-Fallback funktioniert weiterhin. Der injizierte Collector listet ebenfalls jede Anfrage auf, aus zwei seiteneigenen Quellen: Ein `fetch`- / `XMLHttpRequest`-Aufruf läuft über seinen Patch und enthält Methode, Header, Status und Body, und jeder andere Ladevorgang stammt aus dem Resource-Timing-Puffer der Seite mit Timing und Größe. Unter Chrome ergänzt das Performance-Log diese Resource-Timing-Zeilen dann vor Ort um Header und Status; unter Safari oder in jeder von Appium bedienten Sitzung bleiben sie so, wie die Seite sie sah, ohne Header oder Bodys, und unter Safari ohne Status. Siehe [Netzwerk-Logs](/docs/devtools/wdio/network-logs#without-webdriver-bidi).

**Setzen Sie `webSocketUrl: true` auch ohne `bidi: true`.** Damit registriert der Adapter seinen Seiten-Collector auf jeder Seite beim Dokumentstart, sodass die DOM-Zeitreise über Navigationen hinweg genau bleibt. Ohne diese Einstellung injiziert der Adapter den Collector ersatzweise nach jeder Navigation, was die ersten Momente einer neuen Seite verpassen kann.

## Direkte WebDriver-Lesezugriffe und Remote-Grids {#direct-webdriver-reads-and-remote-grids}

Einige Lesezugriffe des Plugins gehen direkt über den WebDriver-HTTP-Transport an den Treiber statt über die Befehlswarteschlange von Nightwatch: die Prüfungen und Abrufe des Seiten-Collectors, die Snapshot-Prüfungen und Screenshots pro Aktion, die Screenshots des Screencasts und, in einer Sitzung ohne BiDi, das Performance-Log von Chrome. Ein über die Warteschlange abgesetzter Befehl würde, während ein Testbefehl läuft, Teil dieses Befehls werden und dessen `await` zurückkehren lassen, bevor er fertig ist. Daher treten diese Lesezugriffe nie der Warteschlange bei und brechen nie einen Testbefehl vorzeitig ab.

Sie verwenden die Verbindung, mit der Nightwatch selbst konfiguriert ist: https, wenn `webdriver.ssl` gesetzt ist oder wenn es nicht gesetzt und der Port 443 ist, sowie Basic-Authentifizierung aus `webdriver.username` und `webdriver.access_key`. Ein Remote-Grid über https oder hinter Zugangsdaten benötigt daher keine zusätzliche Konfiguration für das Plugin.

## Trace-Modus {#trace-mode}

Headless-Erfassungspfad — es öffnet sich kein DevTools-UI-Fenster. Am Sitzungsende schreibt der Adapter eine portable `trace-<sessionId>.zip` (oder ein Verzeichnis) in einen `test-results/`-Ordner (neben dem ermittelten Test- / Konfigurationsverzeichnis), mit derselben Struktur wie das WebdriverIO-Trace-Artefakt.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // optional; default 'zip'
})
```

### Granularität und Cucumber {#granularity-and-cucumber}

`traceGranularity` legt fest, was ein Artefakt abdeckt — `'session'` (Standard), `'spec'` oder `'test'`.

Nightwatch beendet den Browser nach jedem Cucumber-Szenario. Ein `'session'`-Trace überspannt das: eine ZIP für den gesamten Lauf, in der jedes Szenario unter seinem Feature verschachtelt ist. `'test'` schreibt eine ZIP pro Szenario in einen eigenen Ordner, was für Cucumber empfohlen wird — kleinere Artefakte und die Granularität, nach der sich die `tracePolicy`-Aufbewahrung richtet.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceGranularity: 'test'  // one trace per Cucumber scenario
})
```

Bei der BDD-Schnittstelle `describe/it` fällt `'test'` auf einen einzigen sitzungsbezogenen Abschnitt zurück: Nightwatch führt jedes `it()` intern aus und löst den Pro-Test-Hook des Plugins nur einmal pro Modul aus. Der Aktionsbaum zeigt trotzdem jedes `it` als eigene Gruppe.

Die Port-Bindung des Backends und das UI-Fenster werden im Trace-Modus übersprungen, und `screencast.enabled` wird ignoriert (eine Warnung wird protokolliert, wenn nichts anderes den Recorder benötigt). Der Trace-Modus zeichnet stattdessen standardmäßig den dichten `filmstrip` auf, und die Screencast-Einstellungen (`pollIntervalMs`, `captureFormat`, `maxBufferFrames`) gelten weiterhin für diesen Recorder. Die vollständige Funktionsreferenz (Artefaktinhalte, Viewer, mobiles Testen, wann `zip` vs. `ndjson-directory` zu wählen ist) finden Sie auf der [Trace-Modus-Seite](/docs/devtools/wdio/trace-mode).

`DEVTOOLS_CAPTURE_TIMING=1` bei einem Lauf im Trace-Modus misst die Dauer jeder Erfassung pro Aktion. Beim Schreiben des Traces gibt der Lauf eine Tabelle pro Prüfung auf stderr aus und hängt die Rohdatensätze an `capture-timing-<pid>.ndjson` neben dem Trace an. Es wird nur gemessen; siehe [Erfassungskosten messen](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

Nightwatch teilt dieselbe Trace-Pipeline wie die WebdriverIO- und Selenium-Adapter, sodass die Artefaktstruktur identisch ist, egal welcher Adapter sie erzeugt hat. Ein Nightwatch-Trace enthält die vollständige Erfassung pro Aktion — einen Screenshot, den eingerückten Snapshot des Accessibility-Baums, die Liste interagierbarer Elemente und das Markdown-Transkript — und öffnet sich daher im `show-trace`-Player mit DOM-/Snapshot-Zeitreise, den Tabs **A11y**, **Transcript** und **Errors** (Fehler mit Sprung zur Quelle), dem Pick-Locator-Element-Overlay und (für Cucumber) der Verschachtelung **Feature → Scenario**. Schritte werden im Live-Dashboard verfolgt, sind im Trace aber noch nicht als eigene Gruppen verschachtelt. Kopierte Locatoren bevorzugen einfaches CSS, das Nightwatch standardmäßig liest; nur wenn kein eindeutiger CSS-Selektor existiert, liefert der Player XPath, beschriftet mit `useXpath()` / `locateStrategy: 'xpath'`.

Öffnen Sie einen Trace mit dem `show-trace`-Binary, das mit `@wdio/nightwatch-devtools` ausgeliefert wird (keine zusätzliche Abhängigkeit):

```sh
npx show-trace test-results/trace-<sessionId>.zip   # in a project that installs the adapter
npx show-trace test-results/                        # a folder of per-test zips, listed by test
pnpm show-trace test-results/trace-<sessionId>.zip  # from the devtools monorepo
```

Siehe die Seite [Trace-Player](/docs/devtools/trace-player) für die vollständige Anleitung und Tastenkürzel.

Um einen Trace ohne Installation zu öffnen oder einen Link darauf zu teilen, verwenden Sie den [gehosteten Player](/docs/devtools/trace-player#hosted-player) unter [trace.webdriver.io](https://trace.webdriver.io): Er parst die ZIP in Ihrem Browser-Tab und lädt nichts hoch, öffnet eine ZIP von einer URL mit `?trace=<url>`, und ein [Link](/docs/devtools/trace-player#links) kann die Aktion und den Tab angeben, die geöffnet werden sollen.

### Aufteilung pro Test & die Einschränkung bei BDD `describe/it` {#per-test-slicing--the-bdd-describeit-caveat}

Die Pro-Test-Optionen — `traceGranularity: 'test'` sowie die damit kombinierten Optionen `tracePolicy`, `screenshot` und `video` — benötigen einen Pro-Test-Hook, um den Abschnitt jedes Tests abzutrennen. Die Schnittstelle **Exports-Object (Mocha-Stil)** und **Cucumber** (Hooks pro Szenario) stellen einen bereit und erhalten daher echte Aufteilung pro Test. Die BDD-Schnittstelle **`describe/it`** ist die Ausnahme: Nightwatch führt jedes `it()` intern aus und löst den Pro-Test-Hook des Plugins nur einmal pro Modul aus, sodass `traceGranularity: 'test'` auf einen einzigen **sitzungsbezogenen** Abschnitt zurückfällt, der dem ersten Test zugeordnet ist. Das Artefakt-Manifest listet trotzdem jeden Testfall mit seinem korrekten Status; nur die Zuordnung von Abschnitt/Artefakt pro Test fällt zusammen. Traces mit Sitzungs- und Spec-Granularität sind nicht betroffen.

## Beispiele {#examples}

Funktionierende Beispiele befinden sich im Verzeichnis `examples/` auf oberster Ebene des Repos. Bauen Sie den Workspace einmal (`pnpm install && pnpm build`) und führen Sie dann vom Repo-Root aus:

| Verzeichnis | Runner | Befehl |
|-----------|--------|---------|
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) | Nightwatch BDD `describe/it` (standardmäßig Trace-Modus; `DEVTOOLS_MODE=live` für die UI) | `pnpm demo:nightwatch` (`pnpm demo:nightwatch:retry` fügt `--retries 1` hinzu) |
| [`examples/nightwatch/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch/cucumber) | Nightwatch + Cucumber | `pnpm --filter @wdio/nightwatch-devtools example:cucumber` |
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) (`nightwatch.mobile.conf.cjs`) | Appium (Android-Uhr-App; iOS-Einstellungen mit `DEVTOOLS_MOBILE_PLATFORM=ios`) | `pnpm demo:nightwatch:mobile` |

## Mobil (Appium) {#mobile-appium}

Appium-Sitzungen werden im Live- und Trace-Modus erfasst. Deklarieren Sie Appium unter `selenium` mit `use_appium: true`, `start_process: false` und `default_path_prefix: ''`. Setzen Sie für eine native App `browserName: null`; andernfalls trägt Nightwatch Firefox ein, und der Adapter behandelt die Sitzung so, als hätte sie eine Webseite. Lassen Sie `bidi` aus, da Appium kein BiDi bereitstellt. Das Netzwerk einer nativen App wird erfasst, wenn `desiredCapabilities` `'appium:intercept': true` setzt und Appium das appium-interceptor-Plugin ausführt; siehe [Netzwerk nativer Apps](/docs/devtools/mobile#native-app-network).

```js
// nightwatch.mobile.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  selenium: {
    start_process: false,
    use_appium: true,
    host: '127.0.0.1',
    port: 4723,
    default_path_prefix: ''
  },
  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: null,
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2'
      },
      globals: nightwatchDevtools({ mode: 'trace', bidi: false })
    }
  }
}
```

Native Sitzungen zeichnen Befehle, Screenshots und Elementdaten aus dem XML-Baum der Plattform auf, ohne DOM: Im Trace-Modus werden die Elementliste und der Accessibility-Baum jeder Aktion aus dem Page Source der App erstellt, der neben ihrem Screenshot gelesen wird, was unter iOS den Großteil der Erfassungskosten ausmacht. Die Webview einer Hybrid-App wird so erfasst, als wäre sie weiterhin nativ. Probieren Sie es mit `pnpm demo:nightwatch:mobile` aus, ausgeführt im Root eines gebauten Checkouts des devtools-Repos (Einrichtungsschritte unter [Ein Beispiel ausführen](/docs/devtools/mobile#running-an-example)). Die vollständige mobile Referenz finden Sie auf der Seite [Mobiles Testen](/docs/devtools/mobile).

## Funktionen {#features}

Der Nightwatch-Adapter bietet dieselbe DevTools-UI-Erfahrung wie WebdriverIO. Jede der folgenden Funktionen wird mit dem Basis-Setup `globals: nightwatchDevtools({ port: 3000 })` automatisch erfasst — keine Konfiguration pro Funktion (Netzwerk-Logs benötigen zusätzlich `'goog:loggingPrefs': { performance: 'ALL' }`, gezeigt unter [Setup](#setup)). Die Links führen zur vollständigen Referenz jeder Funktion.

- **[Interaktives erneutes Ausführen & Visualisierung von Tests](/docs/devtools/wdio/interactive-test-rerunning)** - Live-Browservorschauen, Screenshots pro Befehl und erneutes Ausführen von Tests/Suites mit einem Klick
- **[Bewahren & erneut ausführen (Vergleichen)](/docs/devtools/wdio/preserve-and-rerun)** - Einen fehlschlagenden Test festhalten, erneut ausführen und die beiden Läufe nebeneinander vergleichen. Nightwatch-Wiederholungen starten Ihre Konfiguration mit gesetztem `DEVTOOLS_RERUN_LABEL` neu und filtern auf diesen Test; sie benötigen eine auffindbare `nightwatch.conf.*`, ohne die das Plugin warnt und erneutes Ausführen nicht verfügbar ist
- **[Unterstützung mehrerer Frameworks](/docs/devtools/wdio/multi-framework-support)** - Standard- (Mocha-Stil) und Cucumber/BDD-Runner
- **[Konsolen-Logs](/docs/devtools/wdio/console-logs)** - Browser-Konsolenausgaben erfassen und untersuchen (in Echtzeit mit `bidi: true`)
- **[Netzwerk-Logs](/docs/devtools/wdio/network-logs)** - API-Aufrufe und Netzwerkaktivität überwachen
- **[Metadaten](/docs/devtools/wdio/metadata)** - Sitzungs-Capabilities, Umgebung und Timing pro Browsersitzung
- **[TestLens](/docs/devtools/wdio/testlens)** - Von jedem Befehl zur Quellzeile springen, die ihn ausgelöst hat
- **[Sitzungs-Screencast](/docs/devtools/wdio/screencast)** - Kontinuierliche `.webm`-Aufzeichnung der Browsersitzung
- **[Trace-Modus](/docs/devtools/wdio/trace-mode)** - Headless-Erfassung, die eine portable `trace.zip` erzeugt (kein UI-Fenster)

Screencast ist die einzige Funktion mit eigenen Optionen (vollständige Liste unter [Screencast](#screencast)):

```js
globals: nightwatchDevtools({ port: 3000, screencast: { enabled: true, pollIntervalMs: 200 } })
```

## Einschränkungen {#limitations}

Nightwatch bietet nicht dieselbe Tiefe an Framework-Hooks wie WebdriverIO, daher gibt es einige Unterschiede zum WDIO-DevTools-Service:

| Einschränkung | Detail |
|-----------|--------|
| Keine nativen Befehls-Hooks | Nightwatch hat keinen `beforeCommand`- / `afterCommand`-Hook. Befehle werden stattdessen über einen Browser-Proxy-Wrapper abgefangen. |
| Begrenzter Testkontext | `browser.currentTest` liefert weniger Metadaten als der WDIO-Runner-Kontext; Testnamen und Dateipfade erfordern zusätzliche Heuristiken. |
| Flache Suite-Verschachtelung | Nightwatch unterstützt mehrfach verschachtelte `describe`-Blöcke nicht nativ; das Plugin meldet maximal zwei Ebenen. |
| Verzögerte Verfügbarkeit der Ergebnisse | Testergebnisse werden erst in `afterEach` finalisiert und sind während des Tests nicht verfügbar. |
| Screencast nur im Polling-Modus | Anders als WDIO (CDP-Push über `browser.getPuppeteer()`) und Selenium (CDP-Push über `driver.createCDPConnection`) fehlt Nightwatch ein stabiler CDP-Zugang, daher werden Bilder durch Polling des WebDriver-Screenshot-Endpunkts erfasst. Funktioniert mit jedem von Nightwatch unterstützten Browser; geringe Kosten pro Bild proportional zum Polling-Intervall. |
| Trace-Aufteilung pro Test (BDD `describe/it`) | Die BDD-Schnittstelle löst den Pro-Test-Hook des Plugins einmal pro Modul aus, daher fällt `traceGranularity: 'test'` auf einen sitzungsbezogenen Abschnitt zurück. Die Exports-Object- (Mocha-Stil) und Cucumber-Schnittstellen erhalten echte Aufteilung pro Test. Siehe [Aufteilung pro Test](#per-test-slicing--the-bdd-describeit-caveat). |
| Wiederholungsbezogene Aufbewahrung | Nur `tracePolicy: 'retain-on-failure'` ist zuverlässig; die anderen wiederholungsbezogenen Richtlinien fallen darauf zurück. |
| Element-Wartevorgänge zeigen keine Polls | Ein `waitForElement*`-Wartevorgang ist eine Zeile ohne verschachtelte Einträge: Nightwatch pollt über seinen eigenen Transport nach dem Element, den das Plugin nicht sieht. Eine `waitUntil`-Zeile verschachtelt die Befehle, die ihre Bedingung abgesetzt hat. Siehe [Wartevorgänge](/docs/devtools/wdio/trace-mode#waits). |
| Ein nie ausgeführter Wartevorgang ist eine fehlgeschlagene Zeile | Nightwatch reiht alle Befehle vorab ein, daher wird ein Wartevorgang hinter einem fehlschlagenden `assert` nie ausgeführt. Seine Zeile wird am Ende des Tests als fehlgeschlagen, „did not run“, geschlossen, statt so auszusehen, als wäre sie erfolgreich gewesen. |
| Nur erzeugte Trace-Artefakte | Pro-Test-`screenshot`- / `video`-Dateien werden in das Trace-Ausgabeverzeichnis geschrieben (und bei `emitArtifactsManifest: true` in das Manifest), aber nicht inline an Allure angehängt — Nightwatch hat keine Live-Allure-Attach-API. |

Die gesamte Funktionsparität mit dem WebdriverIO-DevTools-Service beträgt etwa **80–90 %**.