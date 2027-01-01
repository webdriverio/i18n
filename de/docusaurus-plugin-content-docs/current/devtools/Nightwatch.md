---
id: nightwatch
title: Nightwatch DevTools
description: "Die DevTools-Debugging-Oberfläche zu einer Nightwatch-Testsuite hinzufügen, ohne Tests zu ändern, und Screencasts, BiDi-Erfassung sowie den Trace-Modus konfigurieren."
---

Nightwatch-Adapter für [WebdriverIO DevTools](https://github.com/webdriverio/devtools), um Nightwatch.js-Tests zu debuggen, ohne sie zu ändern: ein Live-Dashboard und wiederabspielbare Trace-Dateien mit dem Screenshot jedes Schritts, dazu DOM, Netzwerkanfragen und Konsole in Browsern bzw. der Elementbaum in nativen Appium-Apps.

Um herauszufinden, warum ein Test fehlschlägt, ob auf deinem Rechner oder nur in der CI, folge [Nightwatch-Tests debuggen](/docs/devtools/debug-nightwatch-tests). Diese Seite ist die Referenz für jedes Setup und jede Option.

## Installation

```bash
npm install @wdio/nightwatch-devtools
```

Erfordert Node.js 22.23.4+, 24.22.1+ oder 26.12.1+ sowie Nightwatch 3 oder neuer. Für Cucumber muss `@cucumber/cucumber` in deinem Projekt installiert sein; der Adapter verwendet deine Installation, statt eine eigene mitzuliefern.

## Einrichtung {#setup}

### Standard-Nightwatch (Mocha-Stil)

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // Required for network request capture
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

Führe deine Tests wie gewohnt aus – die DevTools-Oberfläche öffnet sich automatisch in einem neuen Browserfenster:

```bash
nightwatch
```

> Es sind keine Änderungen an deinen Testdateien nötig.

Im Live-Modus bleibt der Lauf nach dem Ende deiner Tests geöffnet, damit du die Ergebnisse prüfen kannst. Schließe das DevTools-Fenster, um ihn zu beenden, oder drücke Strg+C, um ihn zu verlassen und das Fenster geöffnet zu lassen.

### Cucumber / BDD

Importiere `cucumberHooksPath` zusätzlich zum Hauptexport und übergib ihn an die Cucumber-Option `require`. Dadurch werden die Szenario-Hooks `Before` / `After` und die Schritt-Hooks `BeforeStep` / `AfterStep` registriert, die das Verhalten von `beforeScenario` / `afterScenario` des WebdriverIO-Service nachbilden. Ein `After`-Hook vor dem Beenden schreibt den Trace jedes Szenarios, solange dessen Browser-Session noch aktiv ist.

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

## Konfigurationsoptionen

| Option | Typ | Standard | Beschreibung |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | Port für den DevTools-Backend-Server. Wird automatisch erhöht, falls bereits belegt. |
| `hostname` | `string` | `'localhost'` | Hostname, an den sich der Backend-Server bindet. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | `.webm`-Videoaufnahme pro Session, nur im Live-Modus. Im Trace-Modus `filmstrip` / `video` verwenden. Siehe [Screencast](#screencast) unten. |
| `bidi` | `boolean` | `false` | Aktiviert die WebDriver-BiDi-Erfassung für Browserkonsole + JS-Exceptions + Netzwerk. Erfordert `webSocketUrl: true` in deinen Capabilities und einen BiDi-fähigen Chromedriver. Wenn verbunden, wird der Netzwerkpfad über das Chrome-Performance-Log pro Befehl deaktiviert, damit Anfragen nicht doppelt erscheinen. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` öffnet die DevTools-Oberfläche; `trace` überspringt sie und schreibt stattdessen ein portables Artefakt; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) schreibt nur das Artefakt-Manifest, keinen Trace. Siehe [Trace-Modus](/docs/devtools/wdio/trace-mode). |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Aufbau des Trace-Artefakts. Gilt nur bei `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Ein Trace pro Session / Spec-Datei / Test. `'test'` schreibt jeden nach `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Gilt nur bei `mode: 'trace'`. Siehe [Trace-Modus](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). **Vorbehalt:** Die BDD-Schnittstelle `describe/it` fällt auf einen einzigen sessionweiten Abschnitt zurück (siehe [Aufteilung pro Test](#per-test-slicing--the-bdd-describeit-caveat)). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Welche Traces behalten werden. Passt zu `traceGranularity: 'test'`. Gilt nur bei `mode: 'trace'`; außerhalb des Trace-Modus wird eine Warnung protokolliert. **Vorbehalt:** Auf Nightwatch ist nur `'retain-on-failure'` zuverlässig. Die anderen wiederholungsbezogenen Richtlinien fallen darauf zurück, weil `--retries` einen Testfall intern erneut ausführt, ohne die Per-Test-Hooks des Plugins erneut auszulösen. |
| `filmstrip` | `boolean` | `true` | Zeichnet einen dichten, kontinuierlichen Screencast-Filmstreifen in den Trace auf, für scrollbare Wiedergabe im Trace-Player statt nur eines Bildes pro Aktion. Führt den Screencast-Recorder (auf Nightwatch im Polling-Modus) für die Session aus. Der Polling-Recorder überspringt einen Takt, während ein Befehl oder eine Erfassung pro Aktion den Treiber belegt (sobald das neueste Bild drei Intervalle alt ist, pollt er trotzdem, sodass die längste Lücke etwa drei Intervalle plus einen Screenshot beträgt; nie während eines Klicks, einer Eingabe oder einer Erfassung), und behält den Screenshot jeder Erfassung pro Aktion als Bild, sodass seine Polls sich nicht vor den Test drängen. Gilt nur bei `mode: 'trace'`. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Speichert die Stylesheets und Schriften, die die Seiten verwendet haben, damit der Player sie aus dem Archiv statt von der Website wiedergibt; `'none'` speichert nichts. Bilder werden immer von der Website geladen. Gilt nur bei `mode: 'trace'`. Siehe [Trace-Modus](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Screenshot pro Test. Nur Trace-Modus + `traceGranularity: 'test'`. **Nur erzeugt** — das PNG wird in das Trace-Ausgabeverzeichnis geschrieben (und bei `emitArtifactsManifest: true` ins Manifest); es wird nicht inline an Allure angehängt (siehe Hinweis unten). |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Videoabschnitt pro Test, behalten gemäß der angegebenen Richtlinie (z. B. `'retain-on-failure'`). Nur Trace-Modus + `traceGranularity: 'test'`. Ein Wert ungleich `off` startet den Screencast-Recorder selbst — du brauchst **nicht** zusätzlich `filmstrip` oder `screencast.enabled`. **Nur erzeugt** — die `.webm` wird in das Trace-Ausgabeverzeichnis geschrieben (und bei `emitArtifactsManifest: true` ins Manifest); nicht inline an Allure angehängt. |
| `emitArtifactsManifest` | `boolean` | `false` | Schreibt das Manifest `devtools-artifacts-<sessionId>.json` (den generischen Index, den Reporter/CI nutzen, um erzeugte Artefakte zu finden) neben den Trace. **Opt-in für Nightwatch** — es gibt kein Live-Allure-Signal zur automatischen Erkennung, daher wird es anders als bei WDIO/Selenium nie automatisch aktiviert. Gilt nur bei `mode: 'trace'`. |
| `captureAssertions` | `boolean` | `true` | Erfasst Assertions als Aktionszeilen im Trace — `node:assert` sowie natives `browser.assert`/`browser.verify`, einschließlich negierter `.not.*`-Matcher. Auf `false` setzen, um dies abzuschalten. |
| `recordOrder` | `boolean` | `false` | Zeichnet auf, in welcher Reihenfolge jede Seite ihre `fetch`/XHR-Antworten, Timer, Animation-Frames und Eingabeereignisse gesehen hat und wo jeder Befehl darin lag (ein zusätzlicher Seitenaufruf pro Befehl); wird mit einem bewahrten Test und in Trace-Dateien gespeichert. Replay network spielt dann in dieser Reihenfolge ab. Siehe [Aufzeichnen der Reihenfolge von Seitenereignissen](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | Ersetzt den Wert von Passwortfeldern in der wiedergegebenen Seite durch `••••` und schwärzt, was in sie eingegeben wurde, sowie die Werte der Header `Authorization`, `Proxy-Authorization`, `Cookie` und `Set-Cookie` in Befehlszeilen, Netzwerk, Konsole und Trace, im Live- wie im Trace-Modus. `false` schaltet beides ab ([siehe Passwortmaskierung](/docs/devtools/dashboard#password-masking) und [Schwärzung von Geheimnissen](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Maskiert in der wiedergegebenen Seite zusätzlich Text und Wert jedes Elements, auf das diese CSS-Selektoren passen, und alles darin. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Werte, die in allem, was Dashboard und Trace erhalten, durch `••••` ersetzt werden, zusätzlich zu den eingegebenen Passwörtern, die `maskInputs` schwärzt: Befehlszeilen, Konsole, Netzwerk, DOM, Quellen. `{ env: 'NAME' }` liest den Wert beim Start aus dieser Variablen; ein Wert unter 4 Zeichen wird mit einer Warnung ignoriert ([siehe Schwärzung von Geheimnissen](/docs/devtools/dashboard#secret-redaction)) |

> **Inline-Anhänge in Allure werden für Nightwatch nicht unterstützt.** Der offizielle Reporter `nightwatch-allure` arbeitet nachträglich (keine Live-Attach-API), und `attachment()` aus `allure-js-commons` bewirkt in einem Nightwatch-Lauf nichts. Daher werden `screenshot`- / `video`-Artefakte im Trace-Ausgabeverzeichnis *erzeugt* (Dateien, plus das Artefakt-Manifest bei `emitArtifactsManifest: true`), aber nicht an einen Allure-Test angehängt. Die Aufteilung pro Test — und damit diese Artefakte — ist für die Cucumber- und Exports-Object-Schnittstellen sinnvoll; die BDD-Schnittstelle `describe/it` fällt auf Session-Granularität zurück, sodass die Per-Test-Prüfung dort nichts bewirkt.

```js
globals: nightwatchDevtools({
  port: 3000,
  hostname: 'localhost',
  screencast: { enabled: true },
  bidi: true
})
```

## Screencast

Zeichnet ein kontinuierliches `.webm`-Video der Browser-Session auf. Jede WebDriver-Session erhält ihre eigene Aufnahme: Ein `browser.end()` mitten im Lauf oder das Beenden des Browsers pro Szenario in Cucumber schließt das aktuelle Video ab und startet ein neues für die nächste Session. Die letzte Aufnahme wird im `after()`-Hook von Nightwatch abgeschlossen, und jede Aufnahme kann im Dropdown des Screencast-Tabs ausgewählt werden.

**Nur Polling-Modus.** Nightwatch bietet keinen stabilen CDP-Zugang, wie es WebdriverIO (`browser.getPuppeteer()`) und Selenium (`driver.createCDPConnection`) tun, daher erfasst der Screencast Bilder, indem er in festen Intervallen einen WebDriver-Screenshot anfordert. Die Anfrage geht direkt über den WebDriver-HTTP-Transport und umgeht die Befehlswarteschlange von Nightwatch, sodass sie nie hinter den Befehlen deines Tests wartet. Funktioniert in jedem Browser, den Nightwatch unterstützt.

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
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | Pixelformat pro Bild, das vor dem finalen `.webm`-Mux an den ffmpeg-Encoder übergeben wird. Im Polling-Modus werden die Quell-Screenshots immer als PNG erfasst, daher ändert dies **nicht** die Erfassung – nur das Format, das der Encoder pro Bild erhält. |
| `maxBufferFrames` | `number` | `2000` | Obergrenze für im Speicher gehaltene Bilder. Darüber hinaus wird der Puffer an Ort und Stelle ausgedünnt, wobei erstes und letztes Bild erhalten bleiben. |
| `maxWidth` / `maxHeight` / `quality` | - | - | Nur-CDP-Optionen, im Polling-Modus ignoriert. Aufgeführt wegen der Formkompatibilität mit den WDIO-/Selenium-Adaptern. |

**Voraussetzungen:** `fluent-ffmpeg` (bereits eine Laufzeitabhängigkeit des Pakets) plus die `ffmpeg`-Binary im PATH. macOS: `brew install ffmpeg`. Linux: `apt install ffmpeg`. Ohne ffmpeg läuft der Recorder weiterhin, aber der Encoding-Schritt protokolliert eine Warnung und schreibt keine Datei.

**Ausgabe:** `nightwatch-video-<sessionId>.webm` wird in einen `test-results/`-Ordner neben der gerade ausgeführten Testdatei geschrieben, ersatzweise in das Verzeichnis von `nightwatch.conf.*`, dann in `process.cwd()`. Verzeichnisse unter `node_modules/` werden übersprungen, und wenn das gewählte Verzeichnis nicht beschreibbar ist, landet die Datei im temporären Verzeichnis des Betriebssystems. Der vollständige Pfad erscheint in der Nightwatch-Logzeile `📹 Screencast video: <path>`, und das Video wird außerdem an den Screencast-Tab des Dashboards gestreamt.

Die vollständige Referenz zur Screencast-Funktion (Browserunterstützung, Ausgabepfade für alle drei Adapter) findest du auf der [Screencast-Seite](/docs/devtools/wdio/screencast).

## BiDi-Erfassung (Opt-in)

Aktiviert die WebDriver-BiDi-Erfassung für Browser-Konsolenmeldungen, JS-Exceptions und Netzwerkanfragen. Entspricht dem Pfad, den selenium-devtools verwendet – beide Adapter teilen sich dieselbe Verbindungslogik in `@wdio/devtools-core`.

```js
globals: nightwatchDevtools({
  port: 3000,
  bidi: true
})
```

Außerdem brauchst du `webSocketUrl: true` in deinen Capabilities, damit Chromedriver den BiDi-Kanal tatsächlich bereitstellt:

```js
desiredCapabilities: {
  browserName: 'chrome',
  webSocketUrl: true,                           // ← aktiviert BiDi
  'goog:chromeOptions': { /* ... */ }
}
```

Wenn BiDi verbunden ist, wird der Netzwerkerfassungspfad über das Chrome-Performance-Log pro Befehl deaktiviert, damit Anfragen nicht doppelt im Dashboard erscheinen. Ein `fetch`- / `XMLHttpRequest`-Aufruf der Seite wird einmal aufgeführt: Seine BiDi-Zeile mit dem Timing und den Headern des Treibers enthält auch die Anfrage- und Antwort-Bodies, die der seiteneigene Patch gelesen hat und die BiDi nicht meldet. Bei einem umgeleiteten Aufruf landet der Anfrage-Body in der Zeile, als die er gesendet wurde, und der Antwort-Body in der Zeile der Seite, auf der er ankam. Die Zeile eines Seitenladevorgangs oder Formularversands enthält auch das HTML, mit dem geantwortet wurde, gelesen aus dem Browser über einen WebDriver-BiDi-Datensammler. Fehlt `webSocketUrl` oder stellt die Chromedriver-Version kein BiDi bereit, protokolliert die Verbindung eine Warnung und der Performance-Log-Fallback funktioniert weiter. Der injizierte Collector listet ebenfalls jede Anfrage auf, aus zwei eigenen Quellen der Seite: Ein `fetch`- / `XMLHttpRequest`-Aufruf läuft durch seinen Patch und enthält Methode, Header, Status und Body, und jeder andere Ladevorgang stammt aus dem Resource-Timing-Puffer der Seite mit Timing und Größe. In Chrome ergänzt das Performance-Log diese Resource-Timing-Zeilen anschließend direkt um Header und Status; in Safari oder jeder von Appium bediente Session bleiben sie so, wie die Seite sie gesehen hat, ohne Header oder Bodies, und in Safari ohne Status. Siehe [Netzwerk-Logs](/docs/devtools/wdio/network-logs#without-webdriver-bidi).

**Setze `webSocketUrl: true` auch ohne `bidi: true`.** Damit registriert der Adapter seinen Seiten-Collector bei Dokumentbeginn auf jeder Seite, sodass die DOM-Zeitreise über Navigationen hinweg genau bleibt. Ohne diese Einstellung injiziert der Adapter den Collector ersatzweise nach jeder Navigation, wodurch die ersten Momente einer neuen Seite verpasst werden können.

## Direkte WebDriver-Lesezugriffe und Remote-Grids

Einige Lesezugriffe des Plugins gehen direkt über den WebDriver-HTTP-Transport an den Treiber statt durch die Befehlswarteschlange von Nightwatch: die Abfragen und Leerungen des Seiten-Collectors, die Snapshot-Abfragen und Screenshots pro Aktion, die Screenshots des Screencasts und, in einer Session ohne BiDi, das Performance-Log von Chrome. Ein Befehl, der über die Warteschlange abgesetzt wird, während ein Testbefehl läuft, würde Teil dieses Befehls und ließe dessen `await` zurückkehren, bevor er fertig ist; deshalb treten diese Lesezugriffe nie der Warteschlange bei und brechen nie einen Testbefehl vorzeitig ab.

Sie verwenden die Verbindung, mit der Nightwatch selbst konfiguriert ist: https, wenn `webdriver.ssl` gesetzt ist oder wenn es nicht gesetzt ist und der Port 443 lautet, sowie Basic-Authentifizierung aus `webdriver.username` und `webdriver.access_key`. Ein Remote-Grid über https oder hinter Zugangsdaten benötigt daher keine zusätzliche Konfiguration für das Plugin.

## Trace-Modus

Headless-Erfassungspfad — es öffnet sich kein DevTools-Fenster. Am Ende der Session schreibt der Adapter ein portables `trace-<sessionId>.zip` (oder Verzeichnis) in einen `test-results/`-Ordner (neben dem aufgelösten Test-/Konfigurationsverzeichnis), mit derselben Struktur wie das WebdriverIO-Trace-Artefakt.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // optional; Standard 'zip'
})
```

### Granularität und Cucumber

`traceGranularity` bestimmt, was ein Artefakt abdeckt — `'session'` (Standard), `'spec'` oder `'test'`.

Nightwatch beendet den Browser nach jedem Cucumber-Szenario. Ein `'session'`-Trace überspannt das: ein Zip für den gesamten Lauf, mit jedem Szenario unter seinem Feature verschachtelt. `'test'` schreibt ein Zip pro Szenario in einen eigenen Ordner, was für Cucumber empfohlen wird — kleinere Artefakte und die Granularität, an der sich die Aufbewahrung per `tracePolicy` orientiert.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceGranularity: 'test'  // ein Trace pro Cucumber-Szenario
})
```

Bei der BDD-Schnittstelle `describe/it` fällt `'test'` auf einen einzigen sessionweiten Abschnitt zurück: Nightwatch führt jedes `it()` intern aus und löst den Per-Test-Hook des Plugins nur einmal pro Modul aus. Der Aktionsbaum zeigt dennoch jedes `it` als eigene Gruppe.

Port-Bindung des Backends und UI-Fenster werden im Trace-Modus übersprungen, und `screencast.enabled` wird ignoriert (eine Warnung wird protokolliert, wenn nichts anderes den Recorder benötigt). Der Trace-Modus zeichnet stattdessen standardmäßig den dichten `filmstrip` auf, und die Screencast-Einstellungen (`pollIntervalMs`, `captureFormat`, `maxBufferFrames`) gelten weiterhin für diesen Recorder. Die vollständige Funktionsreferenz (Artefaktinhalte, Viewer, mobiles Testen, wann `zip` vs. `ndjson-directory` zu wählen ist) findest du auf der [Trace-Modus-Seite](/docs/devtools/wdio/trace-mode).

`DEVTOOLS_CAPTURE_TIMING=1` bei einem Lauf im Trace-Modus misst die Zeit jeder Erfassung pro Aktion. Wenn der Trace geschrieben wird, gibt der Lauf eine Tabelle pro Abfrage auf stderr aus und hängt die Rohdaten an `capture-timing-<pid>.ndjson` neben dem Trace an. Es wird nur gemessen; siehe [Erfassungskosten messen](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

Nightwatch teilt dieselbe Trace-Pipeline wie die WebdriverIO- und Selenium-Adapter, sodass die Artefaktstruktur identisch ist, egal welcher Adapter sie erzeugt hat. Ein Nightwatch-Trace enthält die vollständige Erfassung pro Aktion — einen Screenshot, den eingerückten Snapshot des Accessibility-Baums, die Liste interagierbarer Elemente und das Markdown-Transkript — und öffnet sich daher im `show-trace`-Player mit DOM-/Snapshot-Zeitreise, den Tabs **A11y**, **Transcript** und **Errors** (Fehler mit Sprung zur Quelle), dem Element-Overlay zum Auswählen von Locators und (bei Cucumber) der Verschachtelung **Feature → Scenario**. Schritte werden im Live-Dashboard verfolgt, aber im Trace noch nicht als eigene Gruppen verschachtelt. Kopierte Locators bevorzugen reines CSS, das Nightwatch standardmäßig liest; nur wenn kein eindeutiger CSS-Selektor existiert, gibt dir der Player XPath, beschriftet mit `useXpath()` / `locateStrategy: 'xpath'`.

Öffne einen Trace mit der `show-trace`-Binary, die mit `@wdio/nightwatch-devtools` ausgeliefert wird (keine zusätzliche Abhängigkeit):

```sh
npx show-trace test-results/trace-<sessionId>.zip   # in a project that installs the adapter
npx show-trace test-results/                        # a folder of per-test zips, listed by test
pnpm show-trace test-results/trace-<sessionId>.zip  # from the devtools monorepo
```

Siehe die Seite [Trace Player](/docs/devtools/trace-player) für die vollständige Anleitung und Tastenkürzel.

Um einen Trace ohne Installation zu öffnen oder einen Link darauf zu teilen, nutze den [gehosteten Player](/docs/devtools/trace-player#hosted-player) unter [trace.webdriver.io](https://trace.webdriver.io): Er parst das Zip in deinem Browser-Tab und lädt nichts hoch, öffnet ein Zip von einer URL mit `?trace=<url>`, und ein [Link](/docs/devtools/trace-player#links) kann die Aktion und den Tab angeben, die geöffnet werden sollen.

### Aufteilung pro Test & der Vorbehalt bei BDD `describe/it` {#per-test-slicing--the-bdd-describeit-caveat}

Die Per-Test-Optionen — `traceGranularity: 'test'` sowie die dazu passenden Optionen `tracePolicy`, `screenshot` und `video` — benötigen einen Per-Test-Hook, um den Abschnitt jedes Tests abzutrennen. Die **Exports-Object-Schnittstelle (Mocha-Stil)** und **Cucumber** (Hooks pro Szenario) bieten einen, sodass sie echte Aufteilung pro Test erhalten. Die **BDD-Schnittstelle `describe/it`** ist die Ausnahme: Nightwatch führt jedes `it()` intern aus und löst den Per-Test-Hook des Plugins nur einmal pro Modul aus, sodass `traceGranularity: 'test'` auf einen einzigen **sessionweiten** Abschnitt zurückfällt, der dem ersten Test zugeordnet ist. Das Artefakt-Manifest listet weiterhin jeden Testfall mit seinem korrekten Status; nur die Zuordnung von Abschnitten/Artefakten pro Test fällt zusammen. Traces mit Session- und Spec-Granularität sind nicht betroffen.

## Beispiele

Funktionierende Beispiele befinden sich im Verzeichnis `examples/` auf oberster Ebene des Repos. Baue den Workspace einmal (`pnpm install && pnpm build`) und führe sie dann vom Repo-Stammverzeichnis aus:

| Verzeichnis | Runner | Befehl |
|-----------|--------|---------|
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) | Nightwatch BDD `describe/it` (standardmäßig Trace-Modus; `DEVTOOLS_MODE=live` für die Oberfläche) | `pnpm demo:nightwatch` (`pnpm demo:nightwatch:retry` fügt `--retries 1` hinzu) |
| [`examples/nightwatch/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch/cucumber) | Nightwatch + Cucumber | `pnpm --filter @wdio/nightwatch-devtools example:cucumber` |
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) (`nightwatch.mobile.conf.cjs`) | Appium (Android-Uhr-App; iOS-Einstellungen mit `DEVTOOLS_MOBILE_PLATFORM=ios`) | `pnpm demo:nightwatch:mobile` |

## Mobil (Appium)

Appium-Sessions werden im Live- und im Trace-Modus erfasst. Deklariere Appium unter `selenium` mit `use_appium: true`, `start_process: false` und `default_path_prefix: ''`. Für eine native App setze `browserName: null`; andernfalls setzt Nightwatch Firefox ein und der Adapter behandelt die Session so, als hätte sie eine Webseite. Lass `bidi` ausgeschaltet, da Appium kein BiDi bereitstellt. Das Netzwerk einer nativen App wird erfasst, wenn `desiredCapabilities` `'appium:intercept': true` setzt und Appium das Plugin appium-interceptor ausführt; siehe [Netzwerk nativer Apps](/docs/devtools/mobile#native-app-network).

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

Native Sessions zeichnen Befehle, Screenshots und Elementdaten aus dem XML-Baum der Plattform auf, ohne DOM: Im Trace-Modus werden die Elementliste und der Accessibility-Baum jeder Aktion aus dem Page Source der App erstellt, der neben ihrem Screenshot gelesen wird, was unter iOS den Großteil der Erfassungskosten ausmacht. Die Webview einer Hybrid-App wird so erfasst, als wäre sie weiterhin nativ. Probiere es mit `pnpm demo:nightwatch:mobile` aus, ausgeführt im Stammverzeichnis eines gebauten Checkouts des devtools-Repos (Einrichtungsschritte unter [Ein Beispiel ausführen](/docs/devtools/mobile#running-an-example)). Siehe die Seite [Mobiles Testen](/docs/devtools/mobile) für die vollständige Mobil-Referenz.

## Funktionen

Der Nightwatch-Adapter bietet dieselbe DevTools-Oberfläche wie WebdriverIO. Jede der folgenden Funktionen wird mit dem Basis-Setup `globals: nightwatchDevtools({ port: 3000 })` automatisch erfasst — ohne funktionsspezifische Konfiguration (Netzwerk-Logs benötigen zusätzlich `'goog:loggingPrefs': { performance: 'ALL' }`, siehe [Einrichtung](#setup)). Die Links führen zur vollständigen Referenz jeder Funktion.

- **[Interaktives erneutes Ausführen & Visualisierung von Tests](/docs/devtools/wdio/interactive-test-rerunning)** - Live-Browservorschauen, Screenshots pro Befehl und erneutes Ausführen von Tests/Suites mit einem Klick
- **[Bewahren & erneut ausführen (Vergleichen)](/docs/devtools/wdio/preserve-and-rerun)** - Einen fehlschlagenden Test festhalten, erneut ausführen und die beiden Läufe nebeneinander vergleichen. Erneute Ausführungen in Nightwatch starten deine Konfiguration mit gesetztem `DEVTOOLS_RERUN_LABEL` neu und filtern auf diesen Test; sie benötigen eine auffindbare `nightwatch.conf.*`, ohne die das Plugin warnt und das erneute Ausführen nicht verfügbar ist
- **[Unterstützung mehrerer Frameworks](/docs/devtools/wdio/multi-framework-support)** - Standard- (Mocha-Stil) und Cucumber/BDD-Runner
- **[Konsolen-Logs](/docs/devtools/wdio/console-logs)** - Browser-Konsolenausgabe erfassen und untersuchen (in Echtzeit mit `bidi: true`)
- **[Netzwerk-Logs](/docs/devtools/wdio/network-logs)** - API-Aufrufe und Netzwerkaktivität überwachen
- **[Metadaten](/docs/devtools/wdio/metadata)** - Session-Capabilities, Umgebung und Timing pro Browser-Session
- **[TestLens](/docs/devtools/wdio/testlens)** - Von jedem Befehl zur Quellzeile springen, die ihn ausgelöst hat
- **[Session-Screencast](/docs/devtools/wdio/screencast)** - Kontinuierliche `.webm`-Aufnahme der Browser-Session
- **[Trace-Modus](/docs/devtools/wdio/trace-mode)** - Headless-Erfassung, die ein portables `trace.zip` erzeugt (kein UI-Fenster)

Screencast ist die einzige Funktion mit eigenen Optionen (vollständige Liste unter [Screencast](#screencast)):

```js
globals: nightwatchDevtools({ port: 3000, screencast: { enabled: true, pollIntervalMs: 200 } })
```

## Einschränkungen

Nightwatch bietet nicht dieselbe Tiefe an Framework-Hooks wie WebdriverIO, daher gibt es einige Unterschiede zum WDIO-DevTools-Service:

| Einschränkung | Detail |
|-----------|--------|
| Keine nativen Befehls-Hooks | Nightwatch hat keinen `beforeCommand`- / `afterCommand`-Hook. Befehle werden stattdessen über einen Browser-Proxy-Wrapper abgefangen. |
| Eingeschränkter Testkontext | `browser.currentTest` liefert weniger Metadaten als der WDIO-Runner-Kontext; Testnamen und Dateipfade erfordern zusätzliche Heuristiken. |
| Flache Suite-Verschachtelung | Nightwatch unterstützt mehrfach verschachtelte `describe`-Blöcke nicht nativ; das Plugin meldet maximal zwei Ebenen. |
| Verzögerte Verfügbarkeit von Ergebnissen | Testergebnisse werden erst in `afterEach` finalisiert und sind nicht während des Tests verfügbar. |
| Screencast nur im Polling-Modus | Anders als WDIO (CDP-Push über `browser.getPuppeteer()`) und Selenium (CDP-Push über `driver.createCDPConnection`) fehlt Nightwatch ein stabiler CDP-Zugang, daher werden Bilder durch Polling des WebDriver-Screenshot-Endpunkts erfasst. Funktioniert in jedem Browser, den Nightwatch unterstützt; geringe Kosten pro Bild, proportional zum Polling-Intervall. |
| Trace-Aufteilung pro Test (BDD `describe/it`) | Die BDD-Schnittstelle löst den Per-Test-Hook des Plugins einmal pro Modul aus, daher fällt `traceGranularity: 'test'` auf einen sessionweiten Abschnitt zurück. Die Exports-Object- (Mocha-Stil) und Cucumber-Schnittstellen erhalten echte Aufteilung pro Test. Siehe [Aufteilung pro Test](#per-test-slicing--the-bdd-describeit-caveat). |
| Wiederholungsbezogene Aufbewahrung | Nur `tracePolicy: 'retain-on-failure'` ist zuverlässig; die anderen wiederholungsbezogenen Richtlinien fallen darauf zurück. |
| Element-Waits zeigen keine Polls | Ein `waitForElement*`-Wait ist eine Zeile ohne darunter verschachtelte Einträge: Nightwatch pollt das Element über seinen eigenen Transport, den das Plugin nicht sieht. Eine `waitUntil`-Zeile verschachtelt die Befehle, die ihre Bedingung abgesetzt hat. Siehe [Waits](/docs/devtools/wdio/trace-mode#waits). |
| Ein nie ausgeführter Wait ist eine fehlgeschlagene Zeile | Nightwatch reiht alle Befehle vorab ein, sodass ein Wait hinter einem fehlschlagenden `assert` nie ausgeführt wird. Seine Zeile wird am Ende des Tests als fehlgeschlagen, „did not run“, abgeschlossen, statt so auszusehen, als wäre sie erfolgreich gewesen. |
| Nur erzeugte Trace-Artefakte | Per-Test-Dateien für `screenshot` / `video` werden in das Trace-Ausgabeverzeichnis geschrieben (und bei `emitArtifactsManifest: true` ins Manifest), aber nicht inline an Allure angehängt — Nightwatch hat keine Live-Attach-API für Allure. |

Die gesamte Funktionsparität mit dem WebdriverIO-DevTools-Service liegt bei etwa **80–90 %**.