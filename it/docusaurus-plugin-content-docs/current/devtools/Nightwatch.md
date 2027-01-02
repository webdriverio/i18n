---
id: nightwatch
title: Nightwatch DevTools
description: "Aggiungi l'interfaccia di debug DevTools a una suite di test Nightwatch senza modificare i test e configura screencast, acquisizione BiDi e modalità trace."
---

Adattatore Nightwatch per [WebdriverIO DevTools](https://github.com/webdriverio/devtools), per eseguire il debug dei test Nightwatch.js senza modificarli: una dashboard live e file di trace riproducibili con lo screenshot di ogni step, oltre al DOM, alle richieste di rete e alla console nei browser, oppure all'albero degli elementi nelle app native Appium.

Per scoprire perché un test fallisce, sulla tua macchina o solo in CI, segui [Debug dei test Nightwatch](/docs/devtools/debug-nightwatch-tests). Questa pagina è il riferimento per ogni configurazione e opzione.

## Installazione {#installation}

```bash
npm install @wdio/nightwatch-devtools
```

Richiede Node.js 22.23.4+, 24.22.1+ o 26.15.1+ e Nightwatch 3 o successivo. Per Cucumber, `@cucumber/cucumber` deve essere installato nel tuo progetto; l'adattatore usa la tua copia invece di includerne una propria.

## Configurazione {#setup}

### Nightwatch standard (stile mocha) {#standard-nightwatch-mocha-style}

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // Necessario per l'acquisizione delle richieste di rete
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

Esegui i test come al solito - l'interfaccia DevTools si apre automaticamente in una nuova finestra del browser:

```bash
nightwatch
```

> Non è necessaria alcuna modifica ai file di test.

In modalità live l'esecuzione resta aperta al termine dei test, così puoi esaminare i risultati. Chiudi la finestra DevTools per terminarla, oppure premi Ctrl+C per uscire lasciando la finestra aperta.

### Cucumber / BDD {#cucumber--bdd}

Importa `cucumberHooksPath` insieme all'export principale e passalo all'opzione `require` di Cucumber. Questo registra gli hook di scenario `Before` / `After` e gli hook di step `BeforeStep` / `AfterStep`, che replicano il comportamento di `beforeScenario` / `afterScenario` del servizio WebdriverIO. Un hook `After` eseguito prima della chiusura scrive il trace di ogni scenario mentre la sua sessione del browser è ancora attiva.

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
      require: [cucumberHooksPath] // <-- registra gli hook Cucumber di DevTools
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

## Opzioni di configurazione {#configuration-options}

| Opzione | Tipo | Predefinito | Descrizione |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | Porta per il server backend di DevTools. Incrementata automaticamente se già in uso. |
| `hostname` | `string` | `'localhost'` | Hostname a cui si associa il server backend. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Registrazione video `.webm` per sessione, solo in modalità live. In modalità trace usa `filmstrip` / `video`. Vedi [Screencast](#screencast) più sotto. |
| `bidi` | `boolean` | `false` | Attiva l'acquisizione WebDriver BiDi per console del browser + eccezioni JS + rete. Richiede `webSocketUrl: true` nelle capabilities e un chromedriver compatibile con BiDi. Quando è collegato, il percorso di rete basato sul perf-log di Chrome per comando viene disattivato, così le richieste non vengono duplicate. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` apre l'interfaccia DevTools; `trace` la salta e scrive invece un artefatto portabile; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) scrive solo il manifest degli artefatti, senza trace. Vedi [Modalità trace](/docs/devtools/wdio/trace-mode). |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Struttura dell'artefatto di trace. Si applica solo con `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Un trace per sessione / file spec / test. `'test'` scrive ciascuno in `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Si applica solo con `mode: 'trace'`. Vedi [Modalità trace](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). **Avvertenza:** l'interfaccia BDD `describe/it` si riduce a una singola porzione a livello di sessione (vedi [Suddivisione per test](#per-test-slicing--the-bdd-describeit-caveat)). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Quali trace conservare. Si abbina a `traceGranularity: 'test'`. Si applica solo con `mode: 'trace'`; impostarla al di fuori della modalità trace registra un avviso. **Avvertenza:** su Nightwatch solo `'retain-on-failure'` è affidabile. Le altre policy basate sui retry ricadono su di essa, perché `--retries` riesegue un testcase internamente senza riattivare gli hook per test del plugin. |
| `filmstrip` | `boolean` | `true` | Registra nel trace un filmstrip screencast denso e continuo, per una riproduzione scorrevole nel trace player, non solo un fotogramma per azione. Esegue il registratore dello screencast (in modalità polling su Nightwatch) per la sessione. Il registratore in polling salta un ciclo mentre un comando o un'acquisizione per azione occupa il driver (quando il fotogramma più recente ha tre intervalli di età esegue comunque il polling, quindi l'intervallo massimo è di circa tre intervalli più uno screenshot; mai durante un clic, la digitazione o un'acquisizione), e mantiene lo screenshot di ogni acquisizione per azione come fotogramma, così i suoi polling non si accodano davanti al test. Si applica solo con `mode: 'trace'`. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Memorizza i fogli di stile e i font usati dalle pagine, così il player li riproduce dall'archivio anziché dal sito; `'none'` non memorizza nulla. Le immagini vengono sempre riprodotte dal sito. Si applica solo con `mode: 'trace'`. Vedi [Modalità trace](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Screenshot per test. Solo modalità trace + `traceGranularity: 'test'`. **Solo produzione** — il PNG viene scritto nella directory di output del trace (e nel manifest quando `emitArtifactsManifest: true`); non viene allegato inline ad Allure (vedi nota sotto). |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Porzione video per test, conservata secondo la policy indicata (ad es. `'retain-on-failure'`). Solo modalità trace + `traceGranularity: 'test'`. Un valore diverso da `off` avvia da solo il registratore dello screencast — **non** servono anche `filmstrip` o `screencast.enabled`. **Solo produzione** — il `.webm` viene scritto nella directory di output del trace (e nel manifest quando `emitArtifactsManifest: true`); non viene allegato inline ad Allure. |
| `emitArtifactsManifest` | `boolean` | `false` | Scrive il manifest `devtools-artifacts-<sessionId>.json` (l'indice generico che reporter/CI leggono per individuare gli artefatti prodotti) accanto al trace. **Opt-in per Nightwatch** — non esiste un segnale Allure live da rilevare, quindi a differenza di WDIO/Selenium non si attiva mai automaticamente. Si applica solo con `mode: 'trace'`. |
| `captureAssertions` | `boolean` | `true` | Acquisisce le asserzioni come righe di azione nel trace — `node:assert` più i nativi `browser.assert`/`browser.verify`, inclusi i matcher negati `.not.*`. Imposta `false` per disattivarlo. |
| `recordOrder` | `boolean` | `false` | Registra l'ordine in cui ogni pagina ha ricevuto le risposte `fetch`/XHR, i timer, gli animation frame e gli eventi di input, e dove ricade ogni comando in tale ordine (una chiamata aggiuntiva alla pagina per comando), conservato con un test preservato e nei file di trace. Il replay della rete riproduce quindi in quell'ordine. Vedi [Registrare l'ordine degli eventi della pagina](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | Sostituisce il valore dei campi password con `••••` nella pagina riprodotta, e oscura ciò che vi è stato digitato e i valori delle intestazioni `Authorization`, `Proxy-Authorization`, `Cookie` e `Set-Cookie` da righe dei comandi, rete, console e trace, sia in modalità live che trace. `false` disattiva entrambe le cose ([vedi Mascheramento delle password](/docs/devtools/dashboard#password-masking) e [Oscuramento dei segreti](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Maschera anche il testo e il valore di ogni elemento corrispondente a questi selettori CSS, e tutto ciò che contiene, nella pagina riprodotta. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Valori sostituiti da `••••` in tutto ciò che la dashboard e il trace ricevono, in aggiunta alle password digitate oscurate da `maskInputs`: righe dei comandi, console, rete, DOM, sorgenti. `{ env: 'NAME' }` legge il valore da quella variabile all'avvio; un valore con meno di 4 caratteri viene ignorato con un avviso ([vedi Oscuramento dei segreti](/docs/devtools/dashboard#secret-redaction)) |

> **L'allegato inline ad Allure non è supportato per Nightwatch.** Il suo reporter ufficiale `nightwatch-allure` opera a posteriori (nessuna API di allegato live), e `attachment()` di `allure-js-commons` non ha effetto in un'esecuzione Nightwatch. Gli artefatti `screenshot` / `video` vengono quindi *prodotti* (file, più il manifest degli artefatti quando `emitArtifactsManifest: true`) nella directory di output del trace, ma non allegati a un test Allure. La suddivisione per test — e quindi questi artefatti — ha senso per le interfacce Cucumber ed exports-object; l'interfaccia BDD `describe/it` si riduce alla granularità di sessione, quindi lì il controllo per test non ha effetto.

```js
globals: nightwatchDevtools({
  port: 3000,
  hostname: 'localhost',
  screencast: { enabled: true },
  bidi: true
})
```

## Screencast {#screencast}

Registra un video `.webm` continuo della sessione del browser. Ogni sessione WebDriver ha la propria registrazione: un `browser.end()` a metà esecuzione, o la chiusura del browser per scenario in Cucumber, finalizza il video corrente e ne avvia uno nuovo per la sessione successiva. L'ultima registrazione viene finalizzata nell'hook `after()` di Nightwatch, e ogni registrazione può essere selezionata dal menu a tendina della scheda Screencast.

**Solo modalità polling.** Nightwatch non espone una via di accesso CDP stabile come fanno WebdriverIO (`browser.getPuppeteer()`) e Selenium (`driver.createCDPConnection`), quindi lo screencast acquisisce i fotogrammi richiedendo uno screenshot WebDriver a intervalli fissi. La richiesta passa direttamente dal trasporto HTTP di WebDriver, aggirando la coda dei comandi di Nightwatch, quindi non attende mai dietro i comandi del tuo test. Funziona su tutti i browser supportati da Nightwatch.

```js
globals: nightwatchDevtools({
  port: 3000,
  screencast: { enabled: true, pollIntervalMs: 200 }
})
```

| Opzione | Tipo | Predefinito | Note |
|--------|------|---------|-------|
| `enabled` | `boolean` | `false` | Interruttore principale. |
| `pollIntervalMs` | `number` | `200` | Intervallo tra gli screenshot (ms). Più basso = video più fluido, più round-trip WebDriver. 200 ms ≈ 5 fps. |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | Formato pixel per fotogramma passato all'encoder ffmpeg prima del mux finale in `.webm`. In modalità polling gli screenshot di origine vengono sempre acquisiti come PNG, quindi questa opzione **non** cambia l'acquisizione - solo il formato che l'encoder riceve per ogni fotogramma. |
| `maxBufferFrames` | `number` | `2000` | Limite di fotogrammi tenuti in memoria. Oltre tale limite il buffer viene diradato sul posto, mantenendo il primo e l'ultimo fotogramma. |
| `maxWidth` / `maxHeight` / `quality` | - | - | Opzioni solo CDP, ignorate in modalità polling. Elencate per compatibilità di forma con gli adattatori WDIO/Selenium. |

**Prerequisiti:** `fluent-ffmpeg` (già una dipendenza runtime del pacchetto) più il binario `ffmpeg` nel PATH. macOS: `brew install ffmpeg`. Linux: `apt install ffmpeg`. Senza ffmpeg il registratore funziona comunque, ma il passaggio di codifica registra un avviso e salta la scrittura del file.

**Output:** `nightwatch-video-<sessionId>.webm` viene scritto in una cartella `test-results/` accanto al file di test appena eseguito, ripiegando sulla directory di `nightwatch.conf.*`, poi su `process.cwd()`. Le directory sotto `node_modules/` vengono saltate e, se la directory scelta non è scrivibile, il file finisce nella directory temporanea del sistema operativo. Il percorso completo appare nella riga di log di Nightwatch `📹 Screencast video: <path>` e il video viene anche trasmesso alla scheda Screencast della dashboard.

Per il riferimento completo della funzionalità screencast (supporto browser, percorsi di output per tutti e tre gli adattatori), vedi la [pagina Screencast](/docs/devtools/wdio/screencast).

## Acquisizione BiDi (opt-in) {#bidi-capture-opt-in}

Abilita l'acquisizione WebDriver BiDi per i messaggi della console del browser, le eccezioni JS e le richieste di rete. Equivalente al percorso usato da selenium-devtools - entrambi gli adattatori condividono la stessa logica di collegamento in `@wdio/devtools-core`.

```js
globals: nightwatchDevtools({
  port: 3000,
  bidi: true
})
```

Serve anche `webSocketUrl: true` nelle capabilities, affinché chromedriver esponga effettivamente il canale BiDi:

```js
desiredCapabilities: {
  browserName: 'chrome',
  webSocketUrl: true,                           // ← abilita BiDi
  'goog:chromeOptions': { /* ... */ }
}
```

Quando BiDi è collegato, il percorso di acquisizione di rete basato sul performance log di Chrome per comando viene disattivato, così le richieste non compaiono due volte nella dashboard. Una chiamata `fetch` / `XMLHttpRequest` effettuata dalla pagina viene elencata una sola volta: la sua riga BiDi, con i tempi e le intestazioni del driver, contiene anche i corpi di richiesta e risposta letti dalla patch della pagina stessa, che BiDi non riporta. Il corpo della richiesta di una chiamata reindirizzata va sulla riga con cui è stata inviata e il corpo della risposta sulla riga della pagina di arrivo. La riga di un caricamento di pagina o dell'invio di un form contiene anche l'HTML con cui è stata data risposta, letto dal browser tramite un data collector WebDriver BiDi. Se `webSocketUrl` manca o la versione di chromedriver non espone BiDi, il collegamento registra un avviso e il fallback basato sul perf-log continua a funzionare. Anche il collector iniettato elenca ogni richiesta, da due fonti proprie della pagina: una chiamata `fetch` / `XMLHttpRequest` passa dalla sua patch e riporta metodo, intestazioni, stato e corpo, e ogni altro caricamento proviene dal buffer Resource Timing della pagina con i relativi tempi e dimensioni. Su Chrome il performance log arricchisce poi sul posto quelle righe Resource Timing con intestazioni e stato; su Safari, o in qualsiasi sessione servita da Appium, restano come le ha viste la pagina, senza intestazioni né corpi, e su Safari senza stato. Vedi [Log di rete](/docs/devtools/wdio/network-logs#without-webdriver-bidi).

**Imposta `webSocketUrl: true` anche senza `bidi: true`.** Con questa opzione, l'adattatore registra il proprio collector della pagina all'avvio del documento su ogni pagina, così il time-travel del DOM resta accurato tra le navigazioni. Senza di essa, l'adattatore ripiega sull'iniezione del collector dopo ogni navigazione, il che può perdere i primi istanti di una nuova pagina.

## Letture WebDriver dirette e grid remote {#direct-webdriver-reads-and-remote-grids}

Alcune letture effettuate dal plugin vanno direttamente al driver tramite il trasporto HTTP di WebDriver anziché passare dalla coda dei comandi di Nightwatch: le sonde e gli svuotamenti del collector della pagina, le sonde e gli screenshot degli snapshot per azione, gli screenshot dello screencast e, in una sessione senza BiDi, il performance log di Chrome. Un comando emesso tramite la coda mentre è in esecuzione un comando di test diventerebbe parte di quel comando e farebbe tornare il suo `await` prima del completamento, quindi queste letture non entrano mai nella coda e non interrompono mai anticipatamente un comando di test.

Usano la connessione con cui è configurato Nightwatch stesso: https quando `webdriver.ssl` è impostato, oppure quando non è impostato e la porta è 443, e l'autenticazione basic da `webdriver.username` e `webdriver.access_key`. Una grid remota su https o protetta da credenziali non richiede quindi alcuna configurazione aggiuntiva per il plugin.

## Modalità trace {#trace-mode}

Percorso di acquisizione headless — non si apre alcuna finestra dell'interfaccia DevTools. Al termine della sessione l'adattatore scrive un `trace-<sessionId>.zip` portabile (o una directory) in una cartella `test-results/` (accanto alla directory del test / della configurazione risolta), con la stessa struttura dell'artefatto di trace di WebdriverIO.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // opzionale; predefinito 'zip'
})
```

### Granularità e Cucumber {#granularity-and-cucumber}

`traceGranularity` sceglie cosa copre un singolo artefatto — `'session'` (predefinito), `'spec'` o `'test'`.

Nightwatch chiude il browser dopo ogni scenario Cucumber. Un trace `'session'` li comprende tutti: un unico zip per l'intera esecuzione, con ogni scenario annidato sotto la sua feature. `'test'` scrive uno zip per scenario nella propria cartella, ed è la scelta consigliata per Cucumber — artefatti più piccoli, e la granularità su cui si basa la conservazione di `tracePolicy`.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceGranularity: 'test'  // un trace per scenario Cucumber
})
```

Sull'interfaccia BDD `describe/it`, `'test'` si riduce a una singola porzione a livello di sessione: Nightwatch esegue ogni `it()` internamente e attiva l'hook per test del plugin solo una volta per modulo. L'albero delle azioni mostra comunque ogni `it` come gruppo a sé.

In modalità trace il bind della porta del backend e la finestra dell'interfaccia vengono saltati, e `screencast.enabled` viene ignorato (viene registrato un avviso quando nient'altro richiede il registratore). La modalità trace registra invece per impostazione predefinita il `filmstrip` denso, e i campi di regolazione dello screencast (`pollIntervalMs`, `captureFormat`, `maxBufferFrames`) si applicano comunque a quel registratore. Per il riferimento completo della funzionalità (contenuto degli artefatti, visualizzatore, test mobile, quando scegliere `zip` o `ndjson-directory`), vedi la [pagina Modalità trace](/docs/devtools/wdio/trace-mode).

`DEVTOOLS_CAPTURE_TIMING=1` in un'esecuzione in modalità trace misura i tempi di ogni acquisizione per azione. Quando il trace viene scritto, l'esecuzione stampa su stderr una tabella per sonda e aggiunge i record grezzi a `capture-timing-<pid>.ndjson` accanto al trace. Si limita a misurare; vedi [Misurare il costo dell'acquisizione](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

Nightwatch condivide la stessa pipeline di trace degli adattatori WebdriverIO e Selenium, quindi la struttura dell'artefatto è identica indipendentemente dall'adattatore che l'ha prodotto. Un trace Nightwatch contiene l'acquisizione completa per azione — uno screenshot, lo snapshot dell'albero di accessibilità indentato per profondità, l'elenco degli elementi interagibili e la trascrizione Markdown — quindi si apre nel player `show-trace` con il time-travel di DOM/snapshot, le schede **A11y**, **Transcript** ed **Errors** (errori con salto al sorgente), l'overlay degli elementi per la selezione dei locator e (per Cucumber) l'annidamento **Feature → Scenario**. Gli step sono tracciati nella dashboard live ma non sono ancora annidati come gruppi propri nel trace. I locator copiati preferiscono il CSS semplice, che Nightwatch legge per impostazione predefinita; solo quando non esiste un selettore CSS univoco il player fornisce XPath, accompagnato dalla didascalia `useXpath()` / `locateStrategy: 'xpath'`.

Apri un trace con il bin `show-trace`, incluso in `@wdio/nightwatch-devtools` (nessuna dipendenza aggiuntiva):

```sh
npx show-trace test-results/trace-<sessionId>.zip   # in a project that installs the adapter
npx show-trace test-results/                        # a folder of per-test zips, listed by test
pnpm show-trace test-results/trace-<sessionId>.zip  # from the devtools monorepo
```

Vedi la pagina [Trace Player](/docs/devtools/trace-player) per la guida completa e le scorciatoie da tastiera.

Per aprire un trace senza installare nulla, o per condividerne un link, usa il [player ospitato](/docs/devtools/trace-player#hosted-player) su [trace.webdriver.io](https://trace.webdriver.io): analizza lo zip nella scheda del browser senza caricare nulla, apre uno zip da un URL con `?trace=<url>`, e un [link](/docs/devtools/trace-player#links) può indicare l'azione e la scheda da aprire.

### Suddivisione per test e l'avvertenza su BDD `describe/it` {#per-test-slicing--the-bdd-describeit-caveat}

Le opzioni per test — `traceGranularity: 'test'`, e le opzioni `tracePolicy`, `screenshot` e `video` che vi si abbinano — richiedono un hook per test per ritagliare la porzione di ciascun test. L'interfaccia **exports-object (stile mocha)** e **Cucumber** (hook per scenario) ne espongono uno, quindi ottengono una vera suddivisione per test. L'interfaccia **BDD `describe/it`** è l'eccezione: Nightwatch esegue ogni `it()` internamente e attiva l'hook per test del plugin solo una volta per modulo, quindi `traceGranularity: 'test'` si riduce a una singola porzione **a livello di sessione** associata al primo test. Il manifest degli artefatti elenca comunque ogni testcase con il suo stato corretto; si riduce solo l'associazione per test delle porzioni/artefatti. I trace con granularità di sessione e di spec non sono interessati.

## Esempi {#examples}

Gli esempi funzionanti si trovano nella directory `examples/` di primo livello del repository. Compila il workspace una volta (`pnpm install && pnpm build`), poi esegui dalla radice del repository:

| Directory | Runner | Comando |
|-----------|--------|---------|
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) | Nightwatch BDD `describe/it` (modalità trace per impostazione predefinita; `DEVTOOLS_MODE=live` per l'interfaccia) | `pnpm demo:nightwatch` (`pnpm demo:nightwatch:retry` aggiunge `--retries 1`) |
| [`examples/nightwatch/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch/cucumber) | Nightwatch + Cucumber | `pnpm --filter @wdio/nightwatch-devtools example:cucumber` |
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) (`nightwatch.mobile.conf.cjs`) | Appium (app Orologio Android; Impostazioni iOS con `DEVTOOLS_MOBILE_PLATFORM=ios`) | `pnpm demo:nightwatch:mobile` |

## Mobile (Appium) {#mobile-appium}

Le sessioni Appium vengono acquisite in modalità live e trace. Dichiara Appium sotto `selenium` con `use_appium: true`, `start_process: false` e `default_path_prefix: ''`. Per un'app nativa imposta `browserName: null`; altrimenti Nightwatch inserisce Firefox e l'adattatore tratta la sessione come se avesse una pagina web. Lascia `bidi` disattivato, poiché Appium non fornisce BiDi. La rete di un'app nativa viene acquisita quando `desiredCapabilities` imposta `'appium:intercept': true` e Appium esegue il plugin appium-interceptor; vedi [Rete delle app native](/docs/devtools/mobile#native-app-network).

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

Le sessioni native registrano comandi, screenshot e dati degli elementi dall'albero XML della piattaforma, senza DOM: in modalità trace l'elenco degli elementi e l'albero di accessibilità di ogni azione vengono costruiti dal page source dell'app, letto insieme al suo screenshot, il che su iOS costituisce la maggior parte del costo dell'acquisizione. La webview di un'app ibrida viene acquisita come se fosse ancora nativa. Provalo con `pnpm demo:nightwatch:mobile`, eseguito dalla radice di un checkout compilato del repository devtools (passaggi di configurazione in [Eseguire un esempio](/docs/devtools/mobile#running-an-example)). Vedi la [pagina Test mobile](/docs/devtools/mobile) per il riferimento mobile completo.

## Funzionalità {#features}

L'adattatore Nightwatch offre la stessa esperienza dell'interfaccia DevTools di WebdriverIO. Ogni funzionalità elencata di seguito viene acquisita automaticamente con la configurazione di base `globals: nightwatchDevtools({ port: 3000 })` — senza configurazione per singola funzionalità (i log di rete richiedono in aggiunta `'goog:loggingPrefs': { performance: 'ALL' }`, mostrato in [Configurazione](#setup)). I link rimandano al riferimento completo di ciascuna funzionalità.

- **[Riesecuzione interattiva dei test e visualizzazione](/docs/devtools/wdio/interactive-test-rerunning)** - Anteprime live del browser, screenshot per comando e riesecuzione di test/suite con un clic
- **[Preserva e riesegui (Confronto)](/docs/devtools/wdio/preserve-and-rerun)** - Crea uno snapshot di un test fallito, rieseguilo e confronta le due esecuzioni affiancate. Le riesecuzioni Nightwatch rilanciano la tua configurazione con `DEVTOOLS_RERUN_LABEL` impostato e filtrano fino a quel test; richiedono un `nightwatch.conf.*` individuabile, senza il quale il plugin emette un avviso e la riesecuzione non è disponibile
- **[Supporto multi-framework](/docs/devtools/wdio/multi-framework-support)** - Runner standard (stile mocha) e Cucumber/BDD
- **[Log della console](/docs/devtools/wdio/console-logs)** - Acquisisci e ispeziona l'output della console del browser (in tempo reale con `bidi: true`)
- **[Log di rete](/docs/devtools/wdio/network-logs)** - Monitora le chiamate API e l'attività di rete
- **[Metadati](/docs/devtools/wdio/metadata)** - Capabilities della sessione, ambiente e tempi per ogni sessione del browser
- **[TestLens](/docs/devtools/wdio/testlens)** - Passa da qualsiasi comando alla riga di sorgente che lo ha attivato
- **[Screencast della sessione](/docs/devtools/wdio/screencast)** - Registrazione `.webm` continua della sessione del browser
- **[Modalità trace](/docs/devtools/wdio/trace-mode)** - Acquisizione headless che produce un `trace.zip` portabile (nessuna finestra dell'interfaccia)

Lo screencast è l'unica funzionalità con opzioni proprie (elenco completo in [Screencast](#screencast)):

```js
globals: nightwatchDevtools({ port: 3000, screencast: { enabled: true, pollIntervalMs: 200 } })
```

## Limitazioni {#limitations}

Nightwatch non offre la stessa profondità di hook del framework di WebdriverIO, quindi ci sono alcune differenze rispetto al servizio WDIO DevTools:

| Limitazione | Dettaglio |
|-----------|--------|
| Nessun hook nativo sui comandi | Nightwatch non ha hook `beforeCommand` / `afterCommand`. I comandi vengono invece intercettati tramite un wrapper proxy del browser. |
| Contesto del test limitato | `browser.currentTest` fornisce meno metadati rispetto al contesto del runner WDIO; nomi dei test e percorsi dei file richiedono euristiche aggiuntive. |
| Annidamento delle suite piatto | Nightwatch non supporta nativamente blocchi `describe` annidati su più livelli; il plugin riporta al massimo due livelli. |
| Disponibilità ritardata dei risultati | I risultati dei test vengono finalizzati solo in `afterEach`, non sono disponibili durante il test. |
| Screencast solo in modalità polling | A differenza di WDIO (push CDP tramite `browser.getPuppeteer()`) e Selenium (push CDP tramite `driver.createCDPConnection`), Nightwatch non dispone di una via di accesso CDP stabile, quindi i fotogrammi vengono acquisiti interrogando l'endpoint screenshot di WebDriver. Funziona su tutti i browser supportati da Nightwatch; piccolo costo per fotogramma proporzionale all'intervallo di polling. |
| Suddivisione del trace per test (BDD `describe/it`) | L'interfaccia BDD attiva l'hook per test del plugin una volta per modulo, quindi `traceGranularity: 'test'` si riduce a un'unica porzione a livello di sessione. Le interfacce exports-object (stile mocha) e Cucumber ottengono una vera suddivisione per test. Vedi [Suddivisione per test](#per-test-slicing--the-bdd-describeit-caveat). |
| Conservazione basata sui retry | Solo `tracePolicy: 'retain-on-failure'` è affidabile; le altre policy basate sui retry ricadono su di essa. |
| Le attese sugli elementi non mostrano i polling | Un'attesa `waitForElement*` è una sola riga senza nulla annidato: Nightwatch interroga l'elemento tramite il proprio trasporto, che il plugin non vede. Una riga `waitUntil` annida i comandi emessi dalla sua condizione. Vedi [Attese](/docs/devtools/wdio/trace-mode#waits). |
| Un'attesa mai eseguita è una riga fallita | Nightwatch accoda tutti i comandi in anticipo, quindi un'attesa accodata dietro un `assert` fallito non viene mai eseguita. La sua riga viene chiusa alla fine del test come fallita, "did not run", invece di essere lasciata come se fosse riuscita. |
| Artefatti di trace solo prodotti | I file `screenshot` / `video` per test vengono scritti nella directory di output del trace (e nel manifest quando `emitArtifactsManifest: true`) ma non allegati inline ad Allure — Nightwatch non ha un'API di allegato Allure live. |

La parità complessiva delle funzionalità con il servizio WebdriverIO DevTools è di circa l'**80-90%**.