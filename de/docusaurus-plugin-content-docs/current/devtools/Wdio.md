---
id: wdio
title: WebDriverIO DevTools
description: "Installieren und konfigurieren Sie den WebdriverIO-DevTools-Service, um Tests mit DOM-Replay, Screenshots, Netzwerk- und Konsolenaufzeichnung sowie Screencasts zu debuggen."
---

Ein WebdriverIO-Service zum Debuggen von WebdriverIO-Tests: ein Live-Dashboard und wiederabspielbare Trace-Dateien mit dem Screenshot jedes Schritts, dazu das DOM, Netzwerkanfragen und die Konsole in Browsern bzw. der Elementbaum in nativen Appium-Apps. Außerdem zeichnet er einen Screencast jeder Session auf und führt einzelne Tests über das Dashboard erneut aus.

## Installation {#installation}

```sh
npm install @wdio/devtools-service --save-dev
```

Erfordert Node.js 22.23.4+, 24.22.1+ oder 26.15.1+ sowie WebdriverIO v9.

## Verwendung {#usage}

### Test Runner {#test-runner}

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

### Standalone {#standalone}

```ts
import { remote } from 'webdriverio'
import { setupForDevtools } from '@wdio/devtools-service'

const browser = await remote(setupForDevtools({
  capabilities: { browserName: 'chrome' }
}))
await browser.url('https://example.com')
await browser.deleteSession()
```

Erfordert eine Browser-Session mit WebDriver BiDi (Chrome 114+, Firefox 130+), das WebdriverIO automatisch aktiviert. Appium-Sessions überspringen die Seitenerfassung, die dies benötigt; setzen Sie `'wdio:enforceWebDriverClassic': true` in einem Appium-Capability-Block (siehe [Mobile Testing](/docs/devtools/mobile)).

## Service-Optionen {#service-options}

```ts
services: [['devtools', options]]
```

| Option | Typ | Standard | Beschreibung |
|---|---|---|---|
| `port` | `number` | `3000` (ist er belegt, wird ein freier Port verwendet) | Port, auf dem der DevTools-UI-Server lauscht |
| `hostname` | `string` | `'localhost'` | Hostname, an den sich der DevTools-UI-Server bindet |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600x1200 | Capabilities, mit denen das DevTools-UI-Fenster geöffnet wird |
| `warmReruns` | `boolean` | `true` | Führt die erneuten Ausführungen des Dashboards in einer Browser-Session aus, die für jede Spec-Datei offen gehalten wird ([siehe Interactive Test Rerunning](/docs/devtools/wdio/interactive-test-rerunning)) |
| `screencast` | `ScreencastOptions` | - | Videoaufzeichnung der Session ([siehe Screencast](/docs/devtools/wdio/screencast)) |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` öffnet die DevTools-UI; `trace` überspringt sie und schreibt stattdessen ein portables Artefakt; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) schreibt nur das Artefakt-Manifest, für den OpenTelemetry-Push ([siehe Trace Mode](/docs/devtools/wdio/trace-mode)) |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Layout des Trace-Artefakts — einzelnes Archiv vs. entpacktes Verzeichnis. Gilt nur bei `mode: 'trace'` |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Ein Trace pro Session / Spec-Datei / Test. `'test'` schreibt jeden nach `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Gilt nur bei `mode: 'trace'` ([siehe Trace Mode](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Welche Traces behalten werden. Wird zusammen mit `traceGranularity: 'test'` verwendet. Gilt nur bei `mode: 'trace'` |
| `filmstrip` | `boolean` | `true` | Zeichnet einen dichten, kontinuierlichen Screencast-Filmstreifen *in* den Trace auf, für eine flüssige, durchspulbare Wiedergabe im Player: dichte Frames neben den Frames pro Aktion, beim Export ausgedünnt und inhaltsadressiert. Verwendet den Screencast-Recorder (CDP-Push in Chrome, Polling anderswo). Der Polling-Recorder überspringt einen Tick, während ein Befehl oder eine Erfassung pro Aktion den Treiber belegt (sobald der neueste Frame drei Intervalle alt ist, pollt er trotzdem, sodass die längste Lücke etwa drei Intervalle plus ein Screenshot beträgt; nie während eines Klicks, einer Eingabe oder einer Erfassung), und übernimmt den Screenshot jeder Erfassung pro Aktion als Frame, sodass sich seine Polls nicht vor dem Test einreihen. Gilt nur bei `mode: 'trace'` |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Speichert die von den Seiten verwendeten Stylesheets und Schriften, sodass der Player sie aus dem Archiv statt von der Website wiedergibt; `'none'` speichert nichts. Bilder werden immer von der Website geladen. Gilt nur bei `mode: 'trace'` ([siehe Trace Mode](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Screenshot pro Test, inline an Allure angehängt (`image/png`). Erfordert `mode: 'trace'` + `traceGranularity: 'test'` |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Screencast-Video pro Test, gemäß der angegebenen Richtlinie aufbewahrt und inline an Allure angehängt (`video/webm`). Erfordert `mode: 'trace'` + `traceGranularity: 'test'` |
| `emitArtifactsManifest` | `boolean` | `false` | Schreibt `devtools-artifacts-<sessionId>.json` — einen generischen Index aller erzeugten Artefakte plus den Status jedes Tests, für Reporter/CI. Automatisch aktiviert, wenn `@wdio/allure-reporter` in der Konfiguration enthalten ist, und durch `otel` erzwungen. Im Live-Modus ignoriert; der Telemetry-Modus schreibt es immer |
| `captureAssertions` | `boolean` | `true` | Erfasst Assertions als Aktionszeilen im Trace — `node:assert` sowie erfolgreiche/fehlgeschlagene `expect(...)`-Matcher. Mit `false` deaktivieren |
| `recordOrder` | `boolean` | `false` | Zeichnet auf, in welcher Reihenfolge jede Seite ihre `fetch`/XHR-Antworten, Timer, Animation-Frames und Eingabeereignisse erhalten hat und wo jeder Befehl darin lag (ein zusätzlicher Seitenaufruf pro Befehl); wird mit einem bewahrten Test und in Trace-Dateien gespeichert; Replay network spielt dann in dieser Reihenfolge ab ([siehe Recording the order of page events](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)) |
| `maskInputs` | `boolean` | `true` | Ersetzt den Wert von Passwortfeldern in der wiedergegebenen Seite durch `••••` und entfernt das darin Eingetippte sowie die Werte der Header `Authorization`, `Proxy-Authorization`, `Cookie` und `Set-Cookie` aus Befehlszeilen, Netzwerk, Konsole und Trace, im Live- wie im Trace-Modus. `false` schaltet beides ab ([siehe Password masking](/docs/devtools/dashboard#password-masking) und [Secret redaction](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Maskiert in der wiedergegebenen Seite zusätzlich Text und Wert jedes Elements, auf das diese CSS-Selektoren zutreffen, sowie alles darin |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Werte, die in allem, was Dashboard und Trace erhalten, durch `••••` ersetzt werden, zusätzlich zu den eingetippten Passwörtern, die `maskInputs` entfernt: Befehlszeilen, Konsole, Netzwerk, DOM, Quellen. `{ env: 'NAME' }` liest den Wert beim Start aus dieser Variablen; ein Wert unter 4 Zeichen wird mit einer Warnung ignoriert ([siehe Secret redaction](/docs/devtools/dashboard#secret-redaction)) |
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Trace- und Telemetry-Modus; im Live-Modus mit einer Warnung ignoriert. Überträgt die Manifeste dieses Laufs am Ende des Laufs an OpenTelemetry, über den optionalen Peer `@wdio/opentelemetry`. `pushTimeoutMs` gibt an, wie lange der Lauf auf den Push wartet (Standard `30000`). Siehe [OpenTelemetry](/docs/devtools/opentelemetry). |

## Testbaum {#test-tree}

Die Seitenleiste listet die Suites und Tests jeder Spec (bzw. die Szenarien und Schritte jedes Cucumber-Features) während der Ausführung auf, gleichermaßen unter WebdriverIO 9 und 10.

- **Wiederholungen.** Ein wiederholter Test ist eine Zeile. Sein nächster Versuch ersetzt den fehlgeschlagenen an derselben Stelle, und die Zeile zeigt das Ergebnis des letzten Versuchs mit der Anzahl der Wiederholungen; bei einem mit `cucumberOpts.retry` wiederholten Cucumber-Szenario steht die Anzahl am Szenario. Der fehlgeschlagene Versuch wird trotzdem aufgezeichnet, sodass die wiederholungsbewussten `tracePolicy`-Werte ihn berücksichtigen.
- **Fehlgeschlagene Cucumber-Hooks.** Ein Hook lässt keinen Schritt fehlschlagen, daher erscheint ein fehlgeschlagener `BeforeAll`- oder `AfterAll`-Hook als fehlgeschlagene Zeile seines Features (ein `AfterAll` unterhalb der Szenarien) und ein fehlgeschlagener `Before`- oder `After`-Hook als fehlgeschlagene Zeile seines Szenarios, jeweils mit dem Fehler des Hooks. Jeder fehlgeschlagene Hook ist eine eigene Zeile, betitelt mit seiner Position unter den Hooks dieser Art im selben Feature oder Szenario, unabhängig davon, ob diese erfolgreich waren oder fehlschlugen: Der zweite `After`-Hook ist `After #2`, auch wenn der erste erfolgreich war. Wird ein wiederholtes Szenario erneut ausgeführt, verschwinden die fehlgeschlagenen Hooks des früheren Versuchs zusammen mit dem Rest dieses Versuchs aus dem Baum. Mocha- und Jasmine-Hooks bleiben dem Reporting des jeweiligen Frameworks überlassen.

## Laufzeit-Snapshot {#runtime-snapshot}

Der Service fügt einen Befehl `browser.getSnapshot()` hinzu, der einen KI-lesbaren Accessibility-Baum der aktuellen Seite (`text`) sowie eine `elements`-Map von kurzen Referenzen (`e1`, `e2`, …) auf Selektoren zurückgibt:

```ts
const { text, elements } = await browser.getSnapshot({ inViewportOnly: true })
```

Er liest die Live-Seite direkt, ohne den Overhead des Trace-Modus. Seine Locators verwenden immer portables CSS / XPath, sodass ein Text-Locator von dem im WebdriverIO-Dialekt abweichen kann, den der A11y-Tab des Trace-Players anzeigt.

## Erste Schritte {#getting-started}

1. Führen Sie Ihre WebdriverIO-Tests aus
2. Die DevTools-UI öffnet sich automatisch in einem externen Browserfenster
3. Die Tests starten sofort mit Echtzeit-Visualisierung
4. Sehen Sie sich die Live-Browservorschau, den Testfortschritt und die Befehlsausführung an
5. Nach Abschluss des ersten Laufs können Sie einzelne Tests oder Suites über die Play-Buttons erneut ausführen
6. Klicken Sie jederzeit auf den Stopp-Button, um laufende Tests abzubrechen
7. Erkunden Sie Aktionen, Metadaten, Konsolenlogs und Quellcode in den Workbench-Tabs

## Funktionen {#features}

Entdecken Sie die Funktionen der WebDriverIO DevTools im Detail:

- **[Interactive Test Rerunning & Visualization](/docs/devtools/wdio/interactive-test-rerunning)** - Browservorschauen in Echtzeit mit erneuter Testausführung
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** - Einen fehlschlagenden Test festhalten, erneut ausführen und die beiden Läufe nebeneinander vergleichen
- **[Multi-Framework Support](/docs/devtools/wdio/multi-framework-support)** - Funktioniert mit Mocha, Jasmine und Cucumber
- **[Console Logs](/docs/devtools/wdio/console-logs)** - Browser-Konsolenausgaben erfassen und untersuchen
- **[Network Logs](/docs/devtools/wdio/network-logs)** - API-Aufrufe und Netzwerkaktivität überwachen
- **[Metadata](/docs/devtools/wdio/metadata)** - Session-Capabilities, Umgebung und Timing pro Browser-Session
- **[TestLens](/docs/devtools/wdio/testlens)** - Mit intelligenter Code-Navigation zum Quellcode springen
- **[Session Screencast](/docs/devtools/wdio/screencast)** - Automatische Videoaufzeichnung von Browser-Sessions
- **[Trace Mode](/docs/devtools/wdio/trace-mode)** - Headless-Erfassung, die ein portables `trace.zip`-Artefakt erzeugt (kein UI-Fenster); unterstützt die Ausgabeformate `zip` und `ndjson-directory`, Granularität pro Session/Spec/Test, wiederholungsbewusste Aufbewahrungsrichtlinien und einen optionalen dichten `filmstrip`, alles im hauseigenen `show-trace`-Player anzeigbar. `DEVTOOLS_CAPTURE_TIMING=1` zeigt, wofür die Erfassungszeit aufgewendet wird; siehe [Measuring capture cost](/docs/devtools/wdio/trace-mode#measuring-capture-cost)

## Trace Player {#trace-player}

Ein mit `mode: 'trace'` aufgezeichneter Trace wird im hauseigenen `show-trace`-Player geöffnet (`npx show-trace path/to/trace.zip`) — DOM-Zeitreise, der A11y-Tab und das Pick-Locator-Element-Overlay, der Transcript-Tab mit Copy-for-LLM, die Tabs Errors / Console / Network / Source sowie eine durchspulbare Zeitleiste (dichter Filmstreifen, Cucumber-Verschachtelung Scenario → Step).

Auf der Seite **[Trace Player](/docs/devtools/trace-player)** finden Sie die vollständige Anleitung und weitere kompatible Viewer.

## Allure-Reporting {#allure-reporting}

Ist `@wdio/allure-reporter` in der Konfiguration enthalten, werden die Artefakte des Trace-Modus (das Trace-Zip sowie der Screenshot und das Video pro Test bei `traceGranularity: 'test'`) automatisch an den Allure-Report angehängt, und `emitArtifactsManifest` wird automatisch aktiviert.

Siehe **[Allure Integration](/docs/devtools/allure)** für Details zu den Anhängen und die Optionen zum Unterdrücken von Reporter-Schritten.

## OpenTelemetry {#opentelemetry}

Setzen Sie `otel`, um am Ende des Laufs jeden Testversuch als Span an ein OpenTelemetry-Backend zu übertragen. Dafür muss `@wdio/opentelemetry` installiert sein (ein optionaler Peer); es funktioniert im Trace- und im Telemetry-Modus.

```ts title="wdio.conf.ts"
services: [['devtools', {
    mode: 'trace',
    traceGranularity: 'test',
    otel: { artifactBaseUrl: 'https://bucket.example/traces/run-1', traceZips: true }
}]]
```

Die Collector-Einstellungen, Replay-Links und die CLI finden Sie auf der Seite [OpenTelemetry](/docs/devtools/opentelemetry).