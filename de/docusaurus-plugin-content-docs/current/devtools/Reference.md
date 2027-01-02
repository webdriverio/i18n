---
id: reference
title: Konfigurationsreferenz
description: "Alle DevTools-Optionen für den Live-Modus und den Trace-Modus in den Adaptern für WebdriverIO, Selenium und Nightwatch nachschlagen, inklusive Standardwerten."
---

Alle DevTools-Optionen auf einen Blick, über alle drei Adapter hinweg. Gemeinsame Optionen haben auf jedem Adapter dieselben **Namen, Typen und Standardwerte**; wo sich Verhalten oder Verfügbarkeit unterscheiden, wird darauf hingewiesen, und adapterspezifische Optionen sind separat aufgeführt. Der Python-Adapter nimmt kein Optionsobjekt entgegen; siehe dazu die Python-Tabs auf der Seite [Selenium](/docs/devtools/selenium#configuration-options). Die vollständige Erklärung jeder Trace-Option findest du im verlinkten Abschnitt auf der Seite [Trace Mode](/docs/devtools/wdio/trace-mode).

Übergib die Optionen so, wie der jeweilige Adapter sie erwartet:

- **WebdriverIO** — `services: [['devtools', { … }]]`
- **Selenium** — `DevTools.configure({ … })`
- **Nightwatch** — `globals: nightwatchDevtools({ … })`

## Modus- & Live-Modus-Optionen {#mode--live-mode-options}

| Option | Typ / Werte | Standard | Hinweise |
|---|---|---|---|
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `'live'` öffnet das DevTools-UI-Dashboard; `'trace'` überspringt es und schreibt ein portables Artefakt; `'telemetry'` schreibt nur das Artefakt-Manifest für den OpenTelemetry-Push. Die Modi schließen sich gegenseitig aus. |
| `port` | `number` | `3000` (ist er belegt, wird ein freier Port verwendet) | Port, an den sich die DevTools-UI / das Backend bindet. Nur Live-Modus. |
| `hostname` | `string` | `'localhost'` | Hostname, an den sich der Server bindet. Nur Live-Modus. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Fortlaufendes Sitzungsvideo (`.webm`). Nur Live-Modus — für den Trace-Modus `video` verwenden. Enthält `maxBufferFrames` (Standard `2000`), die Obergrenze der im Speicher gehaltenen Frames. Siehe [Screencast](/docs/devtools/wdio/screencast). |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600×1200 | Capabilities, mit denen das DevTools-UI-Fenster geöffnet wird. WebdriverIO, nur Live-Modus. |
| `warmReruns` | `boolean` | `true` | Führt die erneuten Testläufe des Dashboards in einer Browsersitzung aus, die für jede Spec-Datei offen gehalten wird. WebdriverIO, nur Live-Modus: Mocha und Jasmine mit einer Capability im lokalen Runner. Siehe [Interactive Test Rerunning](/docs/devtools/wdio/interactive-test-rerunning). |
| `recordOrder` | `boolean` | `false` | Zeichnet die Reihenfolge auf, in der jede Seite ihre `fetch`/XHR-Antworten, Timer, Animation-Frames und Eingabeereignisse erhalten hat, und wo jeder Testbefehl darin lag (ein zusätzlicher Seitenaufruf pro Befehl); gespeichert mit einem aufbewahrten Test und in Trace-Dateien. Replay network spielt dann in dieser Reihenfolge ab. Der Python-Adapter erwartet die Option als `record_order`. [Recording the order of page events](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) |

## Maskierungsoptionen {#masking-options}

Gelten gleichermaßen im Live- und im Trace-Modus. Siehe [Password masking](/docs/devtools/dashboard#password-masking), um zu erfahren, was abgedeckt ist und was nicht.

| Option | Typ / Werte | Standard | Hinweise |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | Ersetzt den Wert von Passwortfeldern in der wiedergegebenen Seite durch `••••` und schwärzt das darin Eingegebene sowie die Werte der Header `Authorization`, `Proxy-Authorization`, `Cookie` und `Set-Cookie` in Befehlszeilen, Netzwerk, Konsole und Trace, im Live- wie im Trace-Modus. `false` schaltet beides ab ([siehe Password masking](/docs/devtools/dashboard#password-masking) und [Secret redaction](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Maskiert zusätzlich Text, Wert und textführende Attribute jedes Elements, auf das diese CSS-Selektoren zutreffen, sowie alles darin, in der wiedergegebenen Seite. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Werte, die in allem, was Dashboard und Trace erhalten, durch `••••` ersetzt werden, zusätzlich zu den eingegebenen Passwörtern, die `maskInputs` schwärzt: Befehlszeilen, Konsole, Netzwerk, DOM, Quellen. `{ env: 'NAME' }` liest den Wert beim Start aus dieser Variablen; ein Wert mit weniger als 4 Zeichen wird mit einer Warnung ignoriert ([siehe Secret redaction](/docs/devtools/dashboard#secret-redaction)) |

## Trace-Modus-Optionen {#trace-mode-options}

Gelten nur bei `mode: 'trace'`.

| Option | Typ / Werte | Standard | Details |
|---|---|---|---|
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Einzelnes Archiv vs. entpacktes Verzeichnis. [Output format](/docs/devtools/wdio/trace-mode#output-format--traceformat) |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Ein Trace pro Sitzung / Spec-Datei / Test. `'test'` ist für Screenshot/Video pro Test und das Inline-Anhängen an Allure erforderlich. [Trace granularity](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Welche Traces behalten werden. In Kombination mit `traceGranularity: 'test'`. [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy) |
| `filmstrip` | `boolean` | `true` | Dichter, fortlaufender Screencast im Trace für flüssiges Scrubbing; `false` zeichnet ein Frame pro Aktion auf. Beim Export auf Frames mit mindestens 100 ms Abstand ausgedünnt, höchstens etwa 600. Ohne CDP fragt der Recorder per Polling einen Screenshot ab und überspringt einen Tick, während der Treiber beschäftigt ist. [Dense filmstrip](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Speichert die von den Seiten verwendeten Stylesheets und Schriftarten, damit die Wiedergabe sie nicht von der Website lädt; Bilder werden immer von dort geladen. Begrenzt auf 1 MiB pro Ressource und 8 MiB pro Archiv. [Stylesheets and fonts](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Screenshot pro Test (erfordert `traceGranularity: 'test'`). Bei WebdriverIO und Selenium inline an Allure angehängt; bei Nightwatch nur erzeugt. [Per-test screenshot & video](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `video` | `'off' \| <tracePolicy value>` | `'off'` | Videoausschnitt pro Test (erfordert `traceGranularity: 'test'`; für die Kodierung wird `ffmpeg` im `PATH` benötigt). Bei WebdriverIO und Selenium inline an Allure angehängt; bei Nightwatch nur erzeugt. [Per-test screenshot & video](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `emitArtifactsManifest` | `boolean` | `false` | Schreibt `devtools-artifacts-<sessionId>.json`. Wird automatisch aktiviert, wenn ein Allure-Reporter erkannt wird (bei Nightwatch Opt-in). Der Telemetry-Modus schreibt es immer; bei WebdriverIO erzwingt `otel` die Aktivierung. [Artifacts manifest](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest) |
| `captureAssertions` | `boolean` | `true` | Erfasst `node:assert` (und, wo unterstützt, `expect`-Matcher des Frameworks) als Trace-Aktionen. [Assertions](/docs/devtools/wdio/trace-mode#assertions--captureassertions) |

## Nur WebdriverIO {#webdriverio-only}

| Option | Typ / Werte | Standard | Hinweise |
|---|---|---|---|
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Trace- und Telemetry-Modus; im Live-Modus mit einer Warnung ignoriert. Erzwingt die Aktivierung des Artefakt-Manifests. Überträgt die Manifeste des Laufs am Ende an OpenTelemetry, über die optionale Peer-Abhängigkeit `@wdio/opentelemetry`. `pushTimeoutMs` (Standard `30000`) begrenzt die Wartezeit. [OpenTelemetry](/docs/devtools/opentelemetry) |

## Nur Selenium (JavaScript) {#selenium-only-javascript}

| Option | Typ / Werte | Standard | Hinweise |
|---|---|---|---|
| `openUi` | `boolean` | `true` | Öffnet das Dashboard-Fenster automatisch. Für CI auf `false` setzen. |
| `headless` | `boolean` | `false` | Führt den Testbrowser headless aus (`--headless=old`). Das Dashboard-Fenster ist davon nicht betroffen. |
| `rerunCommand` | `string` | automatisch | Befehlsvorlage für die erneute Ausführung eines einzelnen Tests; `{{testName}}` wird ersetzt. Wird, falls nicht angegeben, aus den argv des Runners abgeleitet. |

## Nur Nightwatch {#nightwatch-only}

| Option | Typ / Werte | Standard | Hinweise |
|---|---|---|---|
| `bidi` | `boolean` | `false` | Aktiviert die Erfassung über WebDriver BiDi (Konsole + JS-Exceptions + Netzwerk). Erfordert `webSocketUrl: true` in den Capabilities. Bei WebdriverIO und Selenium wird BiDi automatisch angebunden. Siehe [Nightwatch → BiDi capture](/docs/devtools/nightwatch#bidi-capture-opt-in). |

## Unterschiede zwischen den Adaptern {#per-adapter-differences}

Einige Trace-Funktionen sind auf bestimmten Adaptern eingeschränkt — das Gesamtbild zeigt die [Cross-Framework-Support-Matrix](/docs/devtools/cross-framework). Die wichtigsten:

- **Wiederholungsbewusste Aufbewahrung in Nightwatch** — nur `retain-on-failure` ist zuverlässig; andere `tracePolicy`-Werte fallen darauf zurück.
- **Nightwatch BDD `describe/it`** — `traceGranularity: 'test'` fällt auf einen einzigen sitzungsweiten Ausschnitt zusammen.
- **Allure-Anhänge in Nightwatch** — `screenshot`/`video` pro Test werden nur erzeugt (Dateien + Manifest), aber nicht inline angehängt.