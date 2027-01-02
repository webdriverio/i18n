---
id: opentelemetry
title: OpenTelemetry
description: "Invia i risultati dei test di DevTools a un backend OpenTelemetry come span, con un link di replay al trace zip di ogni tentativo, usando @wdio/opentelemetry."
---

`@wdio/opentelemetry` invia i risultati dei test a un backend OpenTelemetry tramite OTLP, così si trovano accanto al resto della tua telemetria. Ogni tentativo di test diventa uno span. Con i trace zip, ogni azione del tentativo finale diventa uno span figlio. Gli zip restano nel tuo bucket e si aprono nel [Trace Player](/docs/devtools/trace-player) da un link di replay presente sullo span.

Il pacchetto esporta in formato OTLP/HTTP standard, quindi funziona con qualsiasi backend OTLP. Lo stack di esempio usa Grafana con Tempo.

## Installazione {#install}

```sh
npm i -D @wdio/opentelemetry
```

`@wdio/opentelemetry` è una peer dependency opzionale di `@wdio/devtools-service`, con intervallo `>=1.0.0 <2`. L'opzione `otel` richiede `@wdio/devtools-service` 11.5.0 o successivo. Senza `@wdio/opentelemetry`, impostare `otel` produce il log `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry` e l'esecuzione prosegue.

## WebdriverIO {#webdriverio}

Imposta l'opzione del servizio `otel`. Funziona con `mode: 'trace'` e `mode: 'telemetry'`.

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

| Opzione | Tipo | Predefinito | Note |
|---|---|---|---|
| `artifactBaseUrl` | `string` | - | URL di base da cui vengono serviti i trace zip. Vedi [Link di replay](#replay-links). |
| `traceZips` | `boolean` | `false` | Legge il trace zip di ogni test e invia le sue azioni come span figli. Solo gli zip per singolo test (`traceGranularity: 'test'`) contengono azioni da leggere. |
| `pushTimeoutMs` | `number` | `30000` | Quanto a lungo l'esecuzione attende l'invio. |

- L'invio avviene nel launcher di `wdio` alla fine dell'esecuzione. Imposta le variabili `OTEL_*` sul processo che esegue `wdio`, non in un worker.
- Impostare `otel` forza l'attivazione del manifest degli artefatti. Con `emitArtifactsManifest: false`, il servizio avvisa `emitArtifactsManifest: false is ignored because otel is set` e lo scrive comunque.
- Al termine dell'invio, l'esecuzione stampa una riga: `[devtools] pushed N test(s) from M manifest(s) across K run(s)`.
- Un invio fallito o scaduto produce solo un avviso. Il codice di uscita dell'esecuzione non cambia.
- In `mode: 'live'` l'opzione viene ignorata con l'avviso `otel is ignored in live mode; use trace or telemetry`.

### Modalità telemetry {#telemetry-mode}

`mode: 'telemetry'` scrive il manifest degli artefatti e nessuno zip. Ottieni uno span radice per ogni tentativo, senza span di azione e senza `devtools.failed_action`. Usala quando ti servono solo i risultati. `traceZips` non ha effetto in questa modalità, e il servizio avvisa `telemetry mode writes no zips, so otel.traceZips has no effect`.

## Configurare il collector {#configure-the-collector}

Il collector si configura con le variabili standard di OpenTelemetry, lette da `process.env`:

| Variabile | Significato |
|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | URL di base. Gli span vengono inviati a `/v1/traces` sotto di esso. |
| `OTEL_EXPORTER_OTLP_HEADERS` | Header di autenticazione, come un token. Conservalo nei secret della CI. |
| `OTEL_SERVICE_NAME` | Nome del servizio. Predefinito `devtools-tests`. |
| `OTEL_RESOURCE_ATTRIBUTES` | Coppie `key=value` separate da virgola, come `deployment.environment.name=staging`. |

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
npx wdio run wdio.conf.ts
```

Con GitHub Actions e GitLab CI, la pipeline e il branch vengono aggiunti automaticamente come attributi di risorsa.

`DEVTOOLS_RUN_ID` raggruppa un'esecuzione: ogni span di un'esecuzione porta lo stesso `devtools.run.id`. Impostalo sull'ID di esecuzione della tua CI per avere un valore stabile. Lo snippet sopra lo valorizza solo se non è impostato.

Se il processo che avvia l'esecuzione ha una variabile `TRACEPARENT`, come può impostarla un job di CI, ogni tentativo si unisce a quel trace come figlio dello span della CI, così l'intero job è un unico trace. Un `TRACEPARENT` non valido viene registrato nel log e ignorato.

## Nightwatch e Selenium {#nightwatch-and-selenium}

Nessuno dei due ha un'opzione `otel`. Registra un manifest durante l'esecuzione, poi invialo con la CLI.

1. Imposta la modalità. `telemetry` scrive solo il manifest. `trace` scrive gli zip e il manifest.
   - Nightwatch: `globals: nightwatchDevtools({ mode: 'telemetry' })`. In modalità trace, imposta `emitArtifactsManifest: true`; lì il manifest è opzionale. Per gli span di azione, Cucumber richiede anche `traceGranularity: 'test'`. Mantieni i test `describe`/`it` e quelli basati su exports object con la granularità predefinita; questi test ottengono quindi solo span radice. Nightwatch esegue i loro hook per singolo test una volta per modulo, quindi `'test'` scrive una sola porzione associata al primo test.
   - Selenium: `DevTools.configure({ mode: 'telemetry' })`, da `@wdio/selenium-devtools`. In modalità trace, imposta `traceGranularity: 'test'` e `emitArtifactsManifest: true`, a meno che un runtime Allure non abiliti il manifest.
2. Invia dopo l'esecuzione. Lascia il glob senza virgolette, così la shell lo espande:

```sh
npx --package=@wdio/opentelemetry wdio-otel push test-results/devtools-artifacts-*.json \
  --artifact-base-url https://bucket.example/traces/run-1 \
  --run-id run-1 \
  --trace-zips
```

Il glob raccoglie anche i manifest lasciati in `test-results/` da esecuzioni precedenti, e `--run-id` li rietichetta come appartenenti a questa esecuzione. Svuota `test-results/` prima dell'esecuzione.

| Flag | Significato |
|---|---|
| `--artifact-base-url <url>` | URL di base da cui vengono serviti gli zip. Vedi [Link di replay](#replay-links). |
| `--run-id <id>` | Identità dell'esecuzione per ogni span. Predefinito: il `runId` di ogni manifest, altrimenti il suo `sessionId`, con un avviso. |
| `--trace-zips` | Legge lo zip del tentativo finale di ogni test e invia le sue azioni come span figli. |
| `--console-messages` | Invia avvisi ed errori della console come eventi dello span. Richiede `--trace-zips`. |
| `--ignore-parent-sampling` | Invia comunque i manifest registrati sotto un `TRACEPARENT` non campionato. |
| `--dry-run` | Stampa gli span su stdout invece di esportarli. Non richiede alcun collector. |

Un manifest illeggibile o non valido interrompe l'intero invio prima che venga esportato qualsiasi cosa, e la CLI termina con un codice diverso da zero.

## Link di replay {#replay-links}

Carica `test-results/` nel bucket mantenendo intatta la struttura delle cartelle. Il `devtools.artifact.url` di uno zip è l'URL di base a cui viene aggiunto il percorso dello zip, relativo alla cartella del manifest. Una query sull'URL di base, come un token SAS valido per l'intero container, rimane su ogni link. Solo il tentativo finale riceve `devtools.artifact.url`.

L'invio legge gli zip dal disco, quindi non attende il caricamento. Il replay apre lo zip nel player ospitato: `https://trace.webdriver.io/?trace=<zip URL>`. Il player apre solo zip `https:`, e il bucket deve consentire `GET` anonimi e CORS dall'origine del player. Per un bucket `http` locale, scarica lo zip e trascinalo nel [Trace Player](/docs/devtools/trace-player).

:::warning
La query dell'URL di base viene esportata in ogni attributo `devtools.artifact.url`. Usa un token con ambito sul container, mai un URL pre-firmato per singolo oggetto, che non può fungere da base. L'invio non aggiunge alcuna oscuramento proprio: il testo degli span viene oscurato solo dove `maskInputs` e `secrets` lo hanno già coperto nel manifest e negli zip. Vengono esportati: i messaggi dei test falliti e delle azioni fallite, il titolo e il selettore di ogni azione (con `traceZips` / `--trace-zips`), i percorsi delle richieste fallite e il testo della console (con `--console-messages`). Chiunque possa raggiungere il bucket può scaricarne gli zip senza credenziali. Gli zip contengono ciò che l'esecuzione ha digitato e visualizzato, e `maskInputs` e `secrets` oscurano solo ciò che coprono ([Oscuramento dei secret](/docs/devtools/dashboard#secret-redaction)).
:::

## Provalo in locale {#try-it-locally}

L'[esempio o11y](https://github.com/webdriverio/devtools/tree/main/examples/o11y) nel repository devtools esegue l'intero stack. Dalla sua cartella:

```sh
docker compose up -d
```

Usa `127.0.0.1`, non `localhost`. Le porte sono:

- Grafana: `127.0.0.1:3001`
- OTLP: `127.0.0.1:4317` (gRPC), `127.0.0.1:4318` (HTTP)
- API S3 del bucket: `127.0.0.1:9000` (`devtools` / `devtools-secret`, solo per uso locale)

Apri la dashboard "WebdriverIO DevTools - Test Results". I suoi pannelli sono Results by status, Test executions, Failures, Flaky (solo retry in-process), Executions by status, p95 test duration, Top failing actions, Failing test traces (Tempo) e Test results. La colonna Replay apre gli zip tramite la variabile `player_base`, che per impostazione predefinita è `https://trace.webdriver.io`. Il pannello Flaky conta ogni test superato dopo un retry, incluse le riesecuzioni di `specFileRetries`, nonostante il titolo e la descrizione indichino solo in-process. Imposta l'intervallo temporale della dashboard sul periodo in cui sono stati eseguiti i test; per impostazione predefinita copre le ultime 6 ore.

## Risoluzione dei problemi {#troubleshooting}

- `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`: installa il pacchetto. Vedi [Installazione](#install).
- `OpenTelemetry push timed out after <ms> ms; it may be partial or incomplete`: aumenta `pushTimeoutMs`, oppure controlla il collector. Rieseguire l'invio spedisce di nuovo l'intero insieme.
- `[devtools] OpenTelemetry push failed: ...`: l'invio con l'opzione `otel` ha generato un errore. Risolvi la causa e riesegui l'esecuzione dei test.
- `wdio-otel: export failed: ...`: la CLI non è riuscita a esportare gli span, quindi il collector non ha accettato un batch. Sistema il collector e riesegui l'invio.
- `Could not open the trace URL: Only https URLs can be opened`: lo zip si trova su un bucket `http`. Usa un bucket `https`, oppure scarica lo zip in locale.

## Riferimento {#reference}

La tabella degli attributi si trova nel [README del pacchetto](https://github.com/webdriverio/devtools/tree/main/packages/otel#stable-attributes). Queste chiavi sono le più utili quando interroghi le esecuzioni:

- `devtools.run.id`: l'esecuzione. Un valore per esecuzione.
- `test.case.result.status`: `pass`, `fail`, `skipped`, oppure lo stato del tentativo.
- `devtools.failed_action`: chiave della prima azione fallita nel tentativo finale. Richiede `--trace-zips`.
- `devtools.artifact.url`: link allo zip di replay. Solo per il tentativo finale.

Un test ripetuto ha uno span radice per ogni tentativo. Filtra su `devtools.test.final_attempt=true` per contarlo una sola volta.

Per il contenuto dei trace, vedi [Trace Mode](/docs/devtools/wdio/trace-mode). Per tutte le opzioni, vedi [Riferimento](/docs/devtools/reference).