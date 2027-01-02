---
id: reference
title: Riferimento della configurazione
description: "Consulta tutte le opzioni di DevTools per la modalità live e la modalità trace negli adapter WebdriverIO, Selenium e Nightwatch, con i relativi valori predefiniti."
---

Tutte le opzioni di DevTools a colpo d'occhio, per i tre adapter. Le opzioni condivise hanno gli stessi **nomi, tipi e valori predefiniti** su ogni adapter; dove il comportamento o la disponibilità differiscono, è indicato, e le opzioni specifiche di un solo adapter sono elencate separatamente. L'adapter Python non accetta un oggetto di opzioni; consulta le schede Python nella pagina [Selenium](/docs/devtools/selenium#configuration-options). Per la spiegazione completa di ciascuna opzione di trace, consulta la sezione collegata nella pagina [Trace Mode](/docs/devtools/wdio/trace-mode).

Passa le opzioni nel modo in cui ciascun adapter le accetta:

- **WebdriverIO** — `services: [['devtools', { … }]]`
- **Selenium** — `DevTools.configure({ … })`
- **Nightwatch** — `globals: nightwatchDevtools({ … })`

## Opzioni di modalità e della modalità live {#mode--live-mode-options}

| Opzione | Tipo / valori | Predefinito | Note |
|---|---|---|---|
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `'live'` apre la dashboard dell'interfaccia DevTools; `'trace'` la salta e scrive un artefatto portabile; `'telemetry'` scrive solo il manifest degli artefatti, per l'invio a OpenTelemetry. Le modalità si escludono a vicenda. |
| `port` | `number` | `3000` (se è occupata viene usata una porta libera) | Porta a cui si collega l'interfaccia / il backend di DevTools. Solo modalità live. |
| `hostname` | `string` | `'localhost'` | Hostname a cui si collega il server. Solo modalità live. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Video continuo della sessione (`.webm`). Solo modalità live — per la modalità trace usa `video`. Include `maxBufferFrames` (predefinito `2000`), il limite di frame mantenuti in memoria. Vedi [Screencast](/docs/devtools/wdio/screencast). |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600×1200 | Capabilities usate per aprire la finestra dell'interfaccia DevTools. WebdriverIO, solo modalità live. |
| `warmReruns` | `boolean` | `true` | Esegue le riesecuzioni della dashboard in una sessione del browser mantenuta aperta per ogni file di spec. WebdriverIO, solo modalità live: Mocha e Jasmine con una sola capability sul runner locale. Vedi [Interactive Test Rerunning](/docs/devtools/wdio/interactive-test-rerunning). |
| `recordOrder` | `boolean` | `false` | Registra l'ordine in cui ogni pagina ha ricevuto le risposte `fetch`/XHR, i timer, gli animation frame e gli eventi di input, e la posizione di ogni comando di test al suo interno (una chiamata aggiuntiva alla pagina per comando), conservato con un test preservato e nei file di trace. La riproduzione della rete avviene quindi in quell'ordine. L'adapter Python la accetta come `record_order`. [Registrare l'ordine degli eventi della pagina](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) |

## Opzioni di mascheramento {#masking-options}

Si applicano allo stesso modo in modalità live e trace. Vedi [Password masking](/docs/devtools/dashboard#password-masking) per cosa è coperto e cosa no.

| Opzione | Tipo / valori | Predefinito | Note |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | Sostituisce il valore dei campi password con `••••` nella pagina riprodotta, e oscura quanto digitato al loro interno e i valori degli header `Authorization`, `Proxy-Authorization`, `Cookie` e `Set-Cookie` nelle righe dei comandi, nella rete, nella console e nel trace, sia in modalità live sia in modalità trace. `false` disattiva entrambe le funzioni ([vedi Password masking](/docs/devtools/dashboard#password-masking) e [Secret redaction](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Maschera anche il testo, il valore e gli attributi contenenti testo di ogni elemento corrispondente a questi selettori CSS, e tutto ciò che contiene, nella pagina riprodotta. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Valori sostituiti da `••••` in tutto ciò che la dashboard e il trace ricevono, in aggiunta alle password digitate oscurate da `maskInputs`: righe dei comandi, console, rete, DOM, sorgenti. `{ env: 'NAME' }` legge il valore da quella variabile all'avvio; un valore inferiore a 4 caratteri viene ignorato con un avviso ([vedi Secret redaction](/docs/devtools/dashboard#secret-redaction)) |

## Opzioni della modalità trace {#trace-mode-options}

Si applicano solo quando `mode: 'trace'`.

| Opzione | Tipo / valori | Predefinito | Dettagli |
|---|---|---|---|
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Archivio singolo oppure directory non compressa. [Formato di output](/docs/devtools/wdio/trace-mode#output-format--traceformat) |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Un trace per sessione / file di spec / test. `'test'` è necessario per screenshot/video per test e per l'allegato inline in Allure. [Granularità del trace](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Quali trace conservare. Da usare insieme a `traceGranularity: 'test'`. [Conservazione](/docs/devtools/wdio/trace-mode#retention--tracepolicy) |
| `filmstrip` | `boolean` | `true` | Screencast denso e continuo nel trace per uno scorrimento fluido; `false` registra un frame per azione. Sfoltito in fase di esportazione a frame distanti almeno 100 ms, circa 600 al massimo. Senza CDP il registratore acquisisce screenshot periodicamente, saltando un ciclo mentre il driver è occupato. [Filmstrip denso](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Memorizza i fogli di stile e i font usati dalle pagine, in modo che la riproduzione non li carichi dal sito; le immagini vengono sempre caricate dal sito. Limite di 1 MiB per risorsa e 8 MiB per archivio. [Fogli di stile e font](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Screenshot per test (richiede `traceGranularity: 'test'`). Allegato inline in Allure su WebdriverIO e Selenium; su Nightwatch viene solo prodotto. [Screenshot e video per test](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `video` | `'off' \| <tracePolicy value>` | `'off'` | Segmento video per test (richiede `traceGranularity: 'test'`; la codifica richiede `ffmpeg` nel `PATH`). Allegato inline in Allure su WebdriverIO e Selenium; su Nightwatch viene solo prodotto. [Screenshot e video per test](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `emitArtifactsManifest` | `boolean` | `false` | Scrive `devtools-artifacts-<sessionId>.json`. Abilitato automaticamente quando viene rilevato un reporter Allure (opt-in su Nightwatch). La modalità telemetry lo scrive sempre; su WebdriverIO, `otel` lo forza ad attivo. [Manifest degli artefatti](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest) |
| `captureAssertions` | `boolean` | `true` | Acquisisce `node:assert` (e i matcher `expect` del framework, dove supportati) come azioni del trace. [Asserzioni](/docs/devtools/wdio/trace-mode#assertions--captureassertions) |

## Solo WebdriverIO {#webdriverio-only}

| Opzione | Tipo / valori | Predefinito | Note |
|---|---|---|---|
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Modalità trace e telemetry; ignorata con un avviso in modalità live. Forza l'attivazione del manifest degli artefatti. Invia i manifest dell'esecuzione a OpenTelemetry al termine dell'esecuzione, tramite la peer dependency opzionale `@wdio/opentelemetry`. `pushTimeoutMs` (predefinito `30000`) limita il tempo di attesa. [OpenTelemetry](/docs/devtools/opentelemetry) |

## Solo Selenium (JavaScript) {#selenium-only-javascript}

| Opzione | Tipo / valori | Predefinito | Note |
|---|---|---|---|
| `openUi` | `boolean` | `true` | Apre automaticamente la finestra della dashboard. Impostalo su `false` per la CI. |
| `headless` | `boolean` | `false` | Esegue il browser di test in modalità headless (`--headless=old`). La finestra della dashboard non è interessata. |
| `rerunCommand` | `string` | automatico | Template del comando per la riesecuzione di un singolo test; `{{testName}}` viene sostituito. Se omesso, viene derivato dall'argv del runner. |

## Solo Nightwatch {#nightwatch-only}

| Opzione | Tipo / valori | Predefinito | Note |
|---|---|---|---|
| `bidi` | `boolean` | `false` | Abilita l'acquisizione tramite WebDriver BiDi (console + eccezioni JS + rete). Richiede `webSocketUrl: true` nelle capabilities. Su WebdriverIO e Selenium, BiDi viene collegato automaticamente. Vedi [Nightwatch → BiDi capture](/docs/devtools/nightwatch#bidi-capture-opt-in). |

## Differenze tra adapter {#per-adapter-differences}

Alcune funzionalità di trace sono ridotte su determinati adapter — consulta la [matrice di supporto cross-framework](/docs/devtools/cross-framework) per il quadro completo. Le più rilevanti:

- **Conservazione basata sui retry in Nightwatch** — solo `retain-on-failure` è affidabile; gli altri valori di `tracePolicy` ricadono su di esso.
- **BDD `describe/it` in Nightwatch** — `traceGranularity: 'test'` si riduce a un unico segmento con ambito di sessione.
- **Allegati Allure in Nightwatch** — `screenshot`/`video` per test vengono solo prodotti (file + manifest), non allegati inline.