---
id: opentelemetry
title: OpenTelemetry
description: "Übertragen Sie DevTools-Testergebnisse als Spans an ein OpenTelemetry-Backend, mit einem Replay-Link zum Trace-Zip jedes Versuchs, mithilfe von @wdio/opentelemetry."
---

`@wdio/opentelemetry` überträgt Testergebnisse per OTLP an ein OpenTelemetry-Backend, sodass sie neben Ihrer übrigen Telemetrie liegen. Jeder Testversuch wird zu einem Span. Mit Trace-Zips wird jede Aktion des letzten Versuchs zu einem Child-Span. Die Zips bleiben in Ihrem eigenen Bucket und öffnen sich über einen Replay-Link am Span im [Trace Player](/docs/devtools/trace-player).

Das Paket exportiert standardmäßiges OTLP/HTTP und funktioniert daher mit jedem OTLP-Backend. Der Beispiel-Stack verwendet Grafana mit Tempo.

## Installation {#install}

```sh
npm i -D @wdio/opentelemetry
```

`@wdio/opentelemetry` ist eine optionale Peer-Abhängigkeit von `@wdio/devtools-service` mit dem Versionsbereich `>=1.0.0 <2`. Die Option `otel` erfordert `@wdio/devtools-service` 11.5.0 oder höher. Ohne `@wdio/opentelemetry` protokolliert das Setzen von `otel` die Meldung `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`, und der Lauf wird fortgesetzt.

## WebdriverIO {#webdriverio}

Setzen Sie die Service-Option `otel`. Sie funktioniert in `mode: 'trace'` und `mode: 'telemetry'`.

```ts title="wdio.conf.ts"
process.env.DEVTOOLS_RUN_ID ??= `local-${Date.now()}`

export const config = {
    // ... your existing config ...
    services: [['devtools', {
        mode: 'trace',
        traceGranularity: 'test',
        otel: {
            artifactBaseUrl: `https://bucket.example/traces/${process.env.DEVTOOLS_RUN_ID}`,
            traceZips: true
        }
    }]]
}
```

| Option | Typ | Standard | Hinweise |
|---|---|---|---|
| `artifactBaseUrl` | `string` | - | Basis-URL, unter der die Trace-Zips bereitgestellt werden. Siehe [Replay-Links](#replay-links). |
| `traceZips` | `boolean` | `false` | Liest das Trace-Zip jedes Tests und überträgt dessen Aktionen als Child-Spans. Nur Zips pro Test (`traceGranularity: 'test'`) enthalten lesbare Aktionen. |
| `pushTimeoutMs` | `number` | `30000` | Wie lange der Lauf auf die Übertragung wartet. |

- Die Übertragung läuft am Ende des Laufs im `wdio`-Launcher. Setzen Sie die `OTEL_*`-Variablen für den Prozess, der `wdio` ausführt, nicht in einem Worker.
- Das Setzen von `otel` erzwingt das Artifacts-Manifest. Bei `emitArtifactsManifest: false` warnt der Service mit `emitArtifactsManifest: false is ignored because otel is set` und schreibt es trotzdem.
- Nach Abschluss der Übertragung gibt der Lauf eine Zeile aus: `[devtools] pushed N test(s) from M manifest(s) across K run(s)`.
- Eine fehlgeschlagene oder abgelaufene Übertragung protokolliert nur eine Warnung. Der Exit-Code des Laufs ändert sich nicht.
- Im `mode: 'live'` wird die Option mit der Warnung `otel is ignored in live mode; use trace or telemetry` ignoriert.

### Telemetry-Modus {#telemetry-mode}

`mode: 'telemetry'` schreibt das Artifacts-Manifest und keine Zips. Sie erhalten einen Root-Span pro Versuch, ohne Action-Spans und ohne `devtools.failed_action`. Verwenden Sie ihn, wenn Sie nur die Ergebnisse benötigen. `traceZips` hat dort keine Wirkung, und der Service warnt mit `telemetry mode writes no zips, so otel.traceZips has no effect`.

## Collector konfigurieren {#configure-the-collector}

Der Collector wird über die standardmäßigen OpenTelemetry-Variablen konfiguriert, die aus `process.env` gelesen werden:

| Variable | Bedeutung |
|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Basis-URL. Spans werden an `/v1/traces` darunter gesendet. |
| `OTEL_EXPORTER_OTLP_HEADERS` | Auth-Header, z. B. ein Token. Bewahren Sie diese in CI-Secrets auf. |
| `OTEL_SERVICE_NAME` | Service-Name. Standard `devtools-tests`. |
| `OTEL_RESOURCE_ATTRIBUTES` | Kommagetrennte `key=value`-Paare, z. B. `deployment.environment.name=staging`. |

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
npx wdio run wdio.conf.ts
```

Unter GitHub Actions und GitLab CI werden Pipeline und Branch automatisch als Resource-Attribute hinzugefügt.

`DEVTOOLS_RUN_ID` gruppiert einen Lauf: Jeder Span eines Laufs trägt dieselbe `devtools.run.id`. Setzen Sie sie auf Ihre CI-Run-ID, um einen stabilen Wert zu erhalten. Das obige Snippet füllt sie nur aus, wenn sie nicht gesetzt ist.

Hat der Prozess, der den Lauf startet, eine `TRACEPARENT`-Variable, wie sie ein CI-Job setzen kann, tritt jeder Versuch diesem Trace als Child des CI-Spans bei, sodass der gesamte Job ein einziger Trace ist. Ein ungültiges `TRACEPARENT` wird protokolliert und ignoriert.

## Nightwatch und Selenium {#nightwatch-and-selenium}

Keines von beiden hat eine `otel`-Option. Zeichnen Sie während des Laufs ein Manifest auf und übertragen Sie es anschließend mit der CLI.

1. Setzen Sie den Modus. `telemetry` schreibt nur das Manifest. `trace` schreibt Zips und das Manifest.
   - Nightwatch: `globals: nightwatchDevtools({ mode: 'telemetry' })`. Setzen Sie im Trace-Modus `emitArtifactsManifest: true`; das Manifest ist dort optional. Für Action-Spans benötigt Cucumber zusätzlich `traceGranularity: 'test'`. Belassen Sie `describe`/`it`- und Exports-Object-Tests bei der Standard-Granularität; diese Tests erhalten dann nur Root-Spans. Nightwatch führt deren Hooks pro Test einmal pro Modul aus, daher schreibt `'test'` einen einzigen Abschnitt, der dem ersten Test zugeordnet ist.
   - Selenium: `DevTools.configure({ mode: 'telemetry' })` aus `@wdio/selenium-devtools`. Setzen Sie im Trace-Modus `traceGranularity: 'test'` und `emitArtifactsManifest: true`, sofern nicht eine Allure-Runtime das Manifest aktiviert.
2. Übertragen Sie nach dem Lauf. Lassen Sie das Glob-Muster ohne Anführungszeichen, damit die Shell es expandiert:

```sh
npx --package=@wdio/opentelemetry wdio-otel push test-results/devtools-artifacts-*.json \
  --artifact-base-url https://bucket.example/traces/run-1 \
  --run-id run-1 \
  --trace-zips
```

Das Glob-Muster erfasst auch Manifeste, die frühere Läufe in `test-results/` hinterlassen haben, und `--run-id` kennzeichnet sie als diesen Lauf um. Leeren Sie `test-results/` vor dem Lauf.

| Flag | Bedeutung |
|---|---|
| `--artifact-base-url <url>` | Basis-URL, unter der die Zips bereitgestellt werden. Siehe [Replay-Links](#replay-links). |
| `--run-id <id>` | Lauf-Identität für jeden Span. Standard: die `runId` jedes Manifests, andernfalls dessen `sessionId`, mit einer Warnung. |
| `--trace-zips` | Liest das Zip des letzten Versuchs jedes Tests und überträgt dessen Aktionen als Child-Spans. |
| `--console-messages` | Überträgt Konsolenwarnungen und -fehler als Span-Events. Erfordert `--trace-zips`. |
| `--ignore-parent-sampling` | Überträgt Manifeste, die unter einem nicht gesampelten `TRACEPARENT` aufgezeichnet wurden, trotzdem. |
| `--dry-run` | Gibt die Spans auf stdout aus, statt sie zu exportieren. Benötigt keinen Collector. |

Ein nicht lesbares oder ungültiges Manifest stoppt die gesamte Übertragung, bevor etwas exportiert wird, und die CLI beendet sich mit einem Exit-Code ungleich null.

## Replay-Links {#replay-links}

Laden Sie `test-results/` mit intakter Ordnerstruktur in den Bucket hoch. Die `devtools.artifact.url` eines Zips ist die Basis-URL, an die der Pfad des Zips relativ zum Ordner des Manifests angehängt wird. Eine Query an der Basis, etwa ein containerweites SAS-Token, bleibt an jedem Link erhalten. Nur der letzte Versuch erhält `devtools.artifact.url`.

Die Übertragung liest Zips von der Festplatte und wartet daher nicht auf den Upload. Das Replay öffnet das Zip im gehosteten Player: `https://trace.webdriver.io/?trace=<zip URL>`. Der Player öffnet nur `https:`-Zips, und der Bucket muss anonymes `GET` sowie CORS vom Origin des Players erlauben. Laden Sie bei einem lokalen `http`-Bucket das Zip herunter und ziehen Sie es in den [Trace Player](/docs/devtools/trace-player).

:::warning
Die Query der Basis-URL wird in jedem `devtools.artifact.url`-Attribut exportiert. Verwenden Sie ein containerbezogenes Token, niemals eine vorsignierte URL pro Objekt, da diese keine Basis sein kann. Die Übertragung fügt keine eigene Schwärzung hinzu: Span-Text wird nur dort geschwärzt, wo `maskInputs` und `secrets` ihn bereits im Manifest und in den Zips erfasst haben. Exportiert werden: Meldungen fehlgeschlagener Tests und fehlgeschlagener Aktionen, Titel und Selektor jeder Aktion (mit `traceZips` / `--trace-zips`), Pfade fehlgeschlagener Requests sowie Konsolentext (mit `--console-messages`). Jeder, der den Bucket erreichen kann, kann dessen Zips ohne Anmeldedaten herunterladen. Zips enthalten, was der Lauf eingegeben und angezeigt hat, und `maskInputs` sowie `secrets` schwärzen nur, was sie abdecken ([Schwärzung von Secrets](/docs/devtools/dashboard#secret-redaction)).
:::

## Lokal ausprobieren {#try-it-locally}

Das [o11y-Beispiel](https://github.com/webdriverio/devtools/tree/main/examples/o11y) im devtools-Repository führt den gesamten Stack aus. Aus dessen Ordner:

```sh
docker compose up -d
```

Verwenden Sie `127.0.0.1`, nicht `localhost`. Die Ports sind:

- Grafana: `127.0.0.1:3001`
- OTLP: `127.0.0.1:4317` (gRPC), `127.0.0.1:4318` (HTTP)
- Bucket-S3-API: `127.0.0.1:9000` (`devtools` / `devtools-secret`, nur für lokale Nutzung)

Öffnen Sie das Dashboard „WebdriverIO DevTools - Test Results“. Seine Panels sind Results by status, Test executions, Failures, Flaky (nur In-Process-Retries), Executions by status, p95 test duration, Top failing actions, Failing test traces (Tempo) und Test results. Die Spalte Replay öffnet Zips über die Variable `player_base`, die standardmäßig `https://trace.webdriver.io` ist. Das Panel Flaky zählt jeden Test, der nach einem Retry bestanden hat, einschließlich Wiederholungen durch `specFileRetries` – obwohl Titel und Beschreibung nur In-Process angeben. Setzen Sie den Zeitraum des Dashboards auf den Zeitpunkt, zu dem die Tests liefen; standardmäßig sind es die letzten 6 Stunden.

## Fehlerbehebung {#troubleshooting}

- `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`: Installieren Sie das Paket. Siehe [Installation](#install).
- `OpenTelemetry push timed out after <ms> ms; it may be partial or incomplete`: Erhöhen Sie `pushTimeoutMs` oder prüfen Sie den Collector. Eine erneute Übertragung sendet den gesamten Satz noch einmal.
- `[devtools] OpenTelemetry push failed: ...`: Die Übertragung mit der Option `otel` hat einen Fehler ausgelöst. Beheben Sie die Ursache und führen Sie den Testlauf erneut aus.
- `wdio-otel: export failed: ...`: Die CLI konnte keine Spans exportieren, der Collector hat also einen Batch nicht angenommen. Beheben Sie das Problem am Collector und führen Sie die Übertragung erneut aus.
- `Could not open the trace URL: Only https URLs can be opened`: Das Zip liegt in einem `http`-Bucket. Verwenden Sie einen `https`-Bucket oder laden Sie das Zip lokal herunter.

## Referenz {#reference}

Die Attributtabelle befindet sich in der [Paket-README](https://github.com/webdriverio/devtools/tree/main/packages/otel#stable-attributes). Diese Schlüssel sind bei der Abfrage von Läufen am nützlichsten:

- `devtools.run.id`: der Lauf. Ein Wert pro Lauf.
- `test.case.result.status`: `pass`, `fail`, `skipped` oder der Zustand des Versuchs.
- `devtools.failed_action`: Schlüssel der ersten fehlgeschlagenen Aktion im letzten Versuch. Erfordert `--trace-zips`.
- `devtools.artifact.url`: Link zum Replay-Zip. Nur beim letzten Versuch.

Ein wiederholter Test hat einen Root-Span pro Versuch. Filtern Sie nach `devtools.test.final_attempt=true`, um ihn nur einmal zu zählen.

Zum Inhalt der Traces siehe [Trace Mode](/docs/devtools/wdio/trace-mode). Alle Optionen finden Sie unter [Referenz](/docs/devtools/reference).