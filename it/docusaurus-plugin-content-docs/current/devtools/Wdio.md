---
id: wdio
title: WebDriverIO DevTools
description: "Installa e configura il servizio WebdriverIO DevTools per eseguire il debug dei test con replay del DOM, screenshot, acquisizione di rete e console e screencast."
---

Un servizio WebdriverIO per il debug dei test WebdriverIO: una dashboard live e file di trace riproducibili con lo screenshot di ogni step, oltre al DOM, alle richieste di rete e alla console nei browser, oppure all'albero degli elementi nelle app native Appium. Registra inoltre uno screencast di ogni sessione e consente di rieseguire un singolo test dalla dashboard.

## Installazione {#installation}

```sh
npm install @wdio/devtools-service --save-dev
```

Richiede Node.js 22.23.4+, 24.22.1+ o 26.15.1+, oltre a WebdriverIO v9.

## Utilizzo {#usage}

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

Richiede una sessione browser con WebDriver BiDi (Chrome 114+, Firefox 130+), che WebdriverIO abilita automaticamente. Le sessioni Appium saltano l'acquisizione della pagina che lo richiede; imposta `'wdio:enforceWebDriverClassic': true` in un blocco di capability Appium (vedi [Mobile Testing](/docs/devtools/mobile)).

## Opzioni del servizio {#service-options}

```ts
services: [['devtools', options]]
```

| Opzione | Tipo | Predefinito | Descrizione |
|---|---|---|---|
| `port` | `number` | `3000` (se occupata viene usata una porta libera) | Porta su cui è in ascolto il server della UI di DevTools |
| `hostname` | `string` | `'localhost'` | Hostname a cui si collega il server della UI di DevTools |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600x1200 | Capabilities usate per aprire la finestra della UI di DevTools |
| `warmReruns` | `boolean` | `true` | Esegue le riesecuzioni della dashboard in una sessione browser mantenuta aperta per ogni file di spec ([vedi Interactive Test Rerunning](/docs/devtools/wdio/interactive-test-rerunning)) |
| `screencast` | `ScreencastOptions` | - | Registrazione video della sessione ([vedi Screencast](/docs/devtools/wdio/screencast)) |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` apre la UI di DevTools; `trace` la salta e scrive invece un artefatto portabile; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) scrive solo il manifest degli artefatti, per il push OpenTelemetry ([vedi Trace Mode](/docs/devtools/wdio/trace-mode)) |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Struttura dell'artefatto di trace — archivio singolo oppure directory non compressa. Si applica solo con `mode: 'trace'` |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Una trace per sessione / file di spec / test. `'test'` scrive ciascuna in `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Si applica solo con `mode: 'trace'` ([vedi Trace Mode](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Quali trace conservare. Si abbina a `traceGranularity: 'test'`. Si applica solo con `mode: 'trace'` |
| `filmstrip` | `boolean` | `true` | Registra una filmstrip di screencast densa e continua *all'interno* della trace per una riproduzione fluida e scorrevole nel player: frame densi affiancati ai frame per azione, sfoltiti e indirizzati per contenuto in fase di esportazione. Esegue il registratore di screencast (push CDP su Chrome, polling altrove). Il registratore a polling salta un tick mentre un comando o un'acquisizione per azione occupa il driver (quando il frame più recente ha tre intervalli di età esegue comunque il polling, quindi l'intervallo più lungo è di circa tre intervalli più uno screenshot; mai durante un click, una digitazione o un'acquisizione), e conserva lo screenshot di ogni acquisizione per azione come frame, così i suoi polling non si accodano davanti al test. Si applica solo con `mode: 'trace'` |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Memorizza i fogli di stile e i font usati dalle pagine, così il player li riproduce dall'archivio anziché dal sito; `'none'` non memorizza nulla. Le immagini vengono sempre riprodotte dal sito. Si applica solo con `mode: 'trace'` ([vedi Trace Mode](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Screenshot per test, allegato inline ad Allure (`image/png`). Richiede `mode: 'trace'` + `traceGranularity: 'test'` |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Video screencast per test, conservato secondo la policy indicata e allegato inline ad Allure (`video/webm`). Richiede `mode: 'trace'` + `traceGranularity: 'test'` |
| `emitArtifactsManifest` | `boolean` | `false` | Scrive `devtools-artifacts-<sessionId>.json` — un indice generico di ogni artefatto prodotto più lo stato di ciascun test, per reporter/CI. Abilitato automaticamente quando `@wdio/allure-reporter` è presente nella configurazione, e forzato da `otel`. Ignorato in modalità live; la modalità telemetry lo scrive sempre |
| `captureAssertions` | `boolean` | `true` | Acquisisce le asserzioni come righe di azione nella trace — `node:assert` più i matcher `expect(...)` riusciti/falliti. Imposta `false` per disattivarlo |
| `recordOrder` | `boolean` | `false` | Registra l'ordine in cui ogni pagina ha visto le risposte `fetch`/XHR, i timer, gli animation frame e gli eventi di input, e dove si è collocato ogni comando al suo interno (una chiamata aggiuntiva alla pagina per comando), conservato con un test preservato e nei file di trace; Replay network riproduce quindi in quell'ordine ([vedi Recording the order of page events](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)) |
| `maskInputs` | `boolean` | `true` | Sostituisce il valore dei campi password con `••••` nella pagina riprodotta, e oscura quanto digitato al loro interno e i valori degli header `Authorization`, `Proxy-Authorization`, `Cookie` e `Set-Cookie` nelle righe dei comandi, nella rete, nella console e nella trace, sia in modalità live che trace. `false` disattiva entrambi ([vedi Password masking](/docs/devtools/dashboard#password-masking) e [Secret redaction](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Maschera anche il testo e il valore di ogni elemento corrispondente a questi selettori CSS, e tutto ciò che contiene, nella pagina riprodotta |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Valori sostituiti con `••••` in tutto ciò che la dashboard e la trace ricevono, in aggiunta alle password digitate che `maskInputs` oscura: righe dei comandi, console, rete, DOM, sorgenti. `{ env: 'NAME' }` legge il valore da quella variabile all'avvio; un valore inferiore a 4 caratteri viene ignorato con un avviso ([vedi Secret redaction](/docs/devtools/dashboard#secret-redaction)) |
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Modalità trace e telemetry; ignorato con un avviso in modalità live. Invia i manifest di questa esecuzione a OpenTelemetry al termine dell'esecuzione, tramite la peer dependency opzionale `@wdio/opentelemetry`. `pushTimeoutMs` indica quanto l'esecuzione attende il push (predefinito `30000`). Vedi [OpenTelemetry](/docs/devtools/opentelemetry). |

## Albero dei test {#test-tree}

La barra laterale elenca le suite e i test di ogni spec (gli scenari e gli step di ogni feature Cucumber) mentre vengono eseguiti, allo stesso modo su WebdriverIO 9 e 10.

- **Retry.** Un test ritentato occupa una sola riga. Il tentativo successivo sostituisce sul posto quello fallito, e la riga mostra il risultato del tentativo finale con il relativo numero di retry; per uno scenario Cucumber ritentato con `cucumberOpts.retry`, il conteggio è sullo scenario. Il tentativo fallito viene comunque registrato, così i valori di `tracePolicy` che tengono conto dei retry lo vedono.
- **Hook Cucumber falliti.** Un hook non fa fallire alcuno step, quindi un `BeforeAll` o `AfterAll` fallito appare come una riga fallita della sua feature (un `AfterAll` sotto gli scenari), e un `Before` o `After` fallito come una riga fallita del suo scenario, con l'errore dell'hook. Ogni hook fallito è una riga a sé, intitolata con la sua posizione tra gli hook dello stesso tipo nella stessa feature o scenario, indipendentemente dal fatto che siano riusciti o falliti: il secondo hook `After` è `After #2` anche quando il primo è riuscito. Quando uno scenario ritentato viene rieseguito, gli hook falliti del tentativo precedente lasciano l'albero insieme al resto di quel tentativo. Gli hook di Mocha e Jasmine sono lasciati al reporting del framework stesso.

## Snapshot a runtime {#runtime-snapshot}

Il servizio aggiunge un comando `browser.getSnapshot()` che restituisce un albero di accessibilità leggibile dall'AI della pagina corrente (`text`) più una mappa `elements` da riferimenti brevi (`e1`, `e2`, …) a selettori:

```ts
const { text, elements } = await browser.getSnapshot({ inViewportOnly: true })
```

Legge direttamente la pagina live, senza l'overhead della modalità trace. I suoi locator usano sempre CSS / XPath portabili, quindi un locator testuale può differire da quello nel dialetto WebdriverIO mostrato dalla scheda A11y del trace player.

## Per iniziare {#getting-started}

1. Esegui i tuoi test WebdriverIO
2. La UI di DevTools si apre automaticamente in una finestra del browser esterna
3. I test iniziano subito l'esecuzione con visualizzazione in tempo reale
4. Visualizza l'anteprima live del browser, l'avanzamento dei test e l'esecuzione dei comandi
5. Al termine dell'esecuzione iniziale, usa i pulsanti play per rieseguire singoli test o suite
6. Fai clic sul pulsante stop in qualsiasi momento per terminare i test in esecuzione
7. Esplora azioni, metadati, log della console e codice sorgente nelle schede del workbench

## Funzionalità {#features}

Esplora in dettaglio le funzionalità di WebDriverIO DevTools:

- **[Interactive Test Rerunning & Visualization](/docs/devtools/wdio/interactive-test-rerunning)** - Anteprime del browser in tempo reale con riesecuzione dei test
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** - Crea uno snapshot di un test fallito, rieseguilo e confronta le due esecuzioni affiancate
- **[Multi-Framework Support](/docs/devtools/wdio/multi-framework-support)** - Funziona con Mocha, Jasmine e Cucumber
- **[Console Logs](/docs/devtools/wdio/console-logs)** - Acquisisci e ispeziona l'output della console del browser
- **[Network Logs](/docs/devtools/wdio/network-logs)** - Monitora le chiamate API e l'attività di rete
- **[Metadata](/docs/devtools/wdio/metadata)** - Capabilities della sessione, ambiente e tempistiche per ogni sessione browser
- **[TestLens](/docs/devtools/wdio/testlens)** - Naviga nel codice sorgente con una navigazione intelligente del codice
- **[Session Screencast](/docs/devtools/wdio/screencast)** - Registrazione video automatica delle sessioni browser
- **[Trace Mode](/docs/devtools/wdio/trace-mode)** - Percorso di acquisizione headless che produce un artefatto portabile `trace.zip` (senza finestra UI); supporta i formati di output `zip` e `ndjson-directory`, granularità per sessione/spec/test, policy di conservazione che tengono conto dei retry e una `filmstrip` densa opzionale, tutto visualizzabile nel player first-party `show-trace`. `DEVTOOLS_CAPTURE_TIMING=1` indica dove viene speso il tempo di acquisizione; vedi [Measuring capture cost](/docs/devtools/wdio/trace-mode#measuring-capture-cost)

## Trace Player {#trace-player}

Una trace registrata con `mode: 'trace'` si apre nel player first-party `show-trace` (`npx show-trace path/to/trace.zip`) — time-travel del DOM, la scheda A11y e l'overlay degli elementi per la selezione dei locator, la scheda Transcript con Copy-for-LLM, le schede Errors / Console / Network / Source e una timeline scorrevole (filmstrip densa, annidamento Scenario → Step di Cucumber).

Consulta la pagina **[Trace Player](/docs/devtools/trace-player)** per la guida completa e altri visualizzatori compatibili.

## Reporting con Allure {#allure-reporting}

Con `@wdio/allure-reporter` nella configurazione, gli artefatti della modalità trace (lo zip della trace, più lo screenshot e il video per test con `traceGranularity: 'test'`) vengono allegati automaticamente al report Allure, e `emitArtifactsManifest` viene abilitato automaticamente.

Consulta **[Allure Integration](/docs/devtools/allure)** per i dettagli sugli allegati e le opzioni del reporter per silenziare gli step.

## OpenTelemetry {#opentelemetry}

Imposta `otel` per inviare ogni tentativo di test a un backend OpenTelemetry come span al termine dell'esecuzione. Richiede l'installazione di `@wdio/opentelemetry` (una peer dependency opzionale) e funziona nelle modalità trace e telemetry.

```ts title="wdio.conf.ts"
services: [['devtools', {
    mode: 'trace',
    traceGranularity: 'test',
    otel: { artifactBaseUrl: 'https://bucket.example/traces/run-1', traceZips: true }
}]]
```

Le impostazioni del collector, i link di replay e la CLI si trovano nella pagina [OpenTelemetry](/docs/devtools/opentelemetry).