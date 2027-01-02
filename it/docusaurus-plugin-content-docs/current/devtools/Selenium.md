---
id: selenium
title: Selenium DevTools
description: "Aggiungi l'interfaccia di debug DevTools ai test Selenium WebDriver in JavaScript o Python con qualsiasi test runner e abilita la modalità trace."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Adapter Selenium WebDriver per [WebdriverIO DevTools](https://github.com/webdriverio/devtools), per eseguire il debug dei test Selenium in **JavaScript** o **Python** con qualsiasi test runner: una dashboard live e file di trace riproducibili con screenshot, pagina, richieste di rete e console di ogni step.

JavaScript funziona con **Mocha**, **Jest**, **Cucumber** o uno script semplice: il plugin rileva automaticamente il runner e collega di conseguenza i confini dei test. Python funziona con **pytest** o uno script semplice e, con pytest, non richiede alcuna modifica ai file di test.

Per scoprire perché un test fallisce, sulla tua macchina o solo in CI, segui [Debug dei test Selenium](/docs/devtools/debug-selenium-tests). Questa pagina è il riferimento per ogni configurazione e opzione.

Scegli il linguaggio nelle schede qui sotto; la scelta ti segue lungo tutta la pagina.

## Installazione {#installation}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```bash
npm install @wdio/selenium-devtools
```

Richiede Node.js 22.23.4+, 24.22.1+ o 26.15.1+ e `selenium-webdriver` 4.8 o successivo. La codifica di uno screencast `.webm` richiede `ffmpeg` nel `PATH`.

</TabItem>
<TabItem value="python" label="Python">

```bash
pip install selenium-devtools-py
```

**Richiede Python 3.10+ e `selenium>=4.44`.** Entrambi sono dichiarati nei metadati del pacchetto, quindi pip li impone invece di lasciarti scoprire una scheda Network vuota a runtime. La cattura di rete si sottoscrive tramite l'API pubblica degli eventi BiDi che selenium ha rigenerato nella 4.44; la connessione privata che ha sostituito è stata rimossa nella stessa release, ed è la 4.44 a fissare il requisito minimo per Python.

Poi installa il backend, una sola volta:

```bash
selenium-devtools install-backend
```

pip non può farlo per te: una wheel non ha hook di installazione e il backend è un pacchetto Node. Se salti questo passaggio le esecuzioni funzionano comunque, ripiegando sul recupero di `@wdio/devtools-backend` con `npx` al primo utilizzo. Questo fallback costa un round trip al registry a ogni esecuzione e fallisce a metà sessione se un proxy rifiuta il pacchetto. `selenium-devtools backend-path` indica se il backend è installato, `install-backend --force` reinstalla un backend danneggiato e `uninstall-backend` lo rimuove. L'installazione avviene sotto `$XDG_CACHE_HOME` (predefinito `~/.cache`).

Un `chromedriver` nel `PATH` che non corrisponde al tuo Chrome rompe ogni esecuzione Selenium; se nel `PATH` non ce n'è nessuno, Selenium Manager ne risolve uno compatibile.

</TabItem>
</Tabs>

## Configurazione {#setup}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Il minimo indispensabile è un import, `import '@wdio/selenium-devtools'`, nel file di test. Con Mocha, Jest e Cucumber non serve altro; `DevTools.configure(...)` è facoltativo e modifica solo i valori predefiniti.

Ogni blocco qui sotto è un **esempio completo, pronto da copiare e incollare**, inclusa la chiamata `DevTools.configure(...)`. Scegli il runner che usi, inserisci lo snippet nel tuo progetto ed eseguilo.

### Mocha {#mocha}

```js
// tests/example.test.js
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('smoke test', function () {
  let driver

  before(async function () {
    driver = await new Builder().forBrowser('chrome').build()
  })

  after(async function () {
    if (driver) {
      await driver.quit()
    }
  })

  it('loads the login page and reads the heading', async function () {
    await driver.get('https://the-internet.herokuapp.com/login')
    const heading = await driver.wait(until.elementLocated(By.css('h2')), 10000)
    assert.equal(await heading.getText(), 'Login Page')
  })
})
```

Eseguilo:

```bash
mocha --timeout 60000 tests/example.test.js
```

> Alternativa: salta l'import in ogni file e usa `mocha --require @wdio/selenium-devtools` per caricare il plugin una sola volta per l'intera esecuzione. Serve comunque una chiamata unica a `DevTools.configure(...)` da qualche parte se vuoi opzioni non predefinite.

### Jest {#jest}

```js
// test/example.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('login flow', () => {
  let driver

  beforeEach(async () => {
    driver = await new Builder().forBrowser('chrome').build()
  }, 60000)

  afterEach(async () => {
    if (driver) {
      await driver.quit()
    }
  })

  test('logs in with valid credentials', async () => {
    await driver.get('https://the-internet.herokuapp.com/login')
    await driver.findElement(By.id('username')).sendKeys('tomsmith')
    await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
    await driver.findElement(By.css('button[type="submit"]')).click()

    await driver.wait(until.urlContains('/secure'), 10000)
    const flash = await driver.findElement(By.id('flash'))
    expect(await flash.getText()).toMatch(/You logged into a secure area/i)
  }, 60000)
})
```

`jest.config.json`:

```json
{
  "testEnvironment": "node",
  "testMatch": ["<rootDir>/test/example.js"],
  "testTimeout": 60000,
  "transform": {}
}
```

Eseguilo (ESM richiede il flag sperimentale):

```bash
NODE_OPTIONS=--experimental-vm-modules jest --config jest.config.json
```

### Cucumber {#cucumber}

La struttura suddivisa di Cucumber comporta tre piccoli file: uno per caricare il plugin, uno per World/hook e uno per le step definition.

`features/support/setup.js` - carica il plugin e configuralo una volta:

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})
```

`features/support/world.js` - ciclo di vita del driver:

```js
import {
  setWorldConstructor,
  World,
  Before,
  After,
  setDefaultTimeout
} from '@cucumber/cucumber'
import { Builder } from 'selenium-webdriver'

setDefaultTimeout(60000)

class CustomWorld extends World {
  constructor (options) {
    super(options)
    this.driver = null
  }
}

setWorldConstructor(CustomWorld)

Before(async function () {
  this.driver = await new Builder().forBrowser('chrome').build()
})

After(async function () {
  if (this.driver) {
    await this.driver.quit()
    this.driver = null
  }
})
```

`cucumber.json` - collega il file di setup **per primo**, così il plugin applica le patch a Selenium prima che venga eseguito qualsiasi step:

```json
{
  "default": {
    "import": [
      "features/support/setup.js",
      "features/support/world.js",
      "features/support/steps.js"
    ],
    "paths": ["features/*.feature"],
    "format": ["progress"]
  }
}
```

Eseguilo:

```bash
cucumber-js --config cucumber.json
```

### Script Node semplice (senza test runner) {#plain-node-script-no-test-runner}

Se esegui direttamente `node tests/google.test.js` non c'è alcun runner a cui il plugin possa agganciarsi automaticamente. Per impostazione predefinita ottieni un unico test "Selenium Session" nella dashboard, che rappresenta l'intero script: al termine dello script viene chiuso come superato (o mantiene lo stato che aveva già) e la sua suite viene finalizzata, così la dashboard mostra l'esecuzione come conclusa. Uno script che chiude il driver e ne crea un altro resta comunque quell'unico test. Per ottenere un confine di test con un nome, racchiudi il tuo lavoro tra `DevTools.startTest` / `endTest`; un test aperto con `startTest` viene chiuso dal tuo `endTest`, non alla fine dello script:

```js
// tests/google.test.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until, Key } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 },
  headless: false
})

async function run () {
  DevTools.startTest('search Google for Selenium')   // facoltativo - dà un nome alla riga del test

  const driver = await new Builder().forBrowser('chrome').build()
  try {
    await driver.get('https://www.google.com')
    const searchBox = await driver.findElement(By.name('q'))
    await searchBox.sendKeys('Selenium WebDriver JavaScript', Key.ENTER)
    await driver.wait(until.titleContains('Selenium'), 10000)
    DevTools.endTest('passed')
  } catch (err) {
    DevTools.endTest('failed')
    throw err
  } finally {
    await driver.quit()
  }
}

run()
```

```bash
node tests/google.test.js
```

> Usa `startTest` / `endTest` solo per script Node semplici. Con Mocha / Jest / Cucumber il plugin sa già quando ogni test inizia e finisce: chiamarli manualmente creerebbe righe duplicate.

</TabItem>
<TabItem value="python" label="Python">

### pytest {#pytest}

Nei file di test non va nulla: il plugin viene rilevato automaticamente e un flag lo attiva per l'esecuzione:

```bash
pytest --devtools tests/              # dashboard live
pytest --devtools-trace tests/        # scrive invece un archivio trace (implica --devtools)
```

Oppure salva la scelta nel progetto, così nessuno deve ricordarsi il flag:

```toml title="pyproject.toml"
[tool.pytest.ini_options]
devtools = true
# devtools_trace = true                          # archivio trace invece di una dashboard
# devtools_trace_granularity = "test"            # ... un archivio per test
# devtools_trace_policy = "retain-on-failure"    # ... conservando solo ciò che è fallito
```

Un `pytest.ini` con una sezione `[pytest]` accetta le stesse chiavi. Le due impostazioni di trace sono trattate in [Quanti archivi e quali conservare](#how-many-archives-and-which-ones-to-keep).

La cattura è sempre opt-in: installare il pacchetto non deve mai cambiare il comportamento di una suite esistente. Cambia solo *come* dai il tuo consenso:

| Come attivi | Ambito |
|---|---|
| `--devtools` / `--devtools-trace` | questa esecuzione |
| `devtools` / `devtools_trace` in `[tool.pytest.ini_options]` | questo progetto |
| `DEVTOOLS_ENABLE=1` (o `DEVTOOLS_PORT=<n>`, che si collega anche a una dashboard già in esecuzione) | questa shell - per la CI |

Vince il livello più alto: CLI, poi ini, poi ambiente. `pytest -o devtools=false` disattiva un'impostazione predefinita del progetto per una singola esecuzione, motivo per cui non esiste `--no-devtools`. `DEVTOOLS_TRACE=1` seleziona la modalità trace ma **non** attiva la cattura da solo, quindi esportarlo per i tuoi script non cattura mai un'esecuzione pytest che non hai richiesto.

In modalità live la dashboard si apre in una finestra del browser dedicata e **resta aperta dopo l'esecuzione** così puoi ispezionare cosa è successo; chiudila (o `Ctrl-C`) per terminare. Due tipi di esecuzione restano non catturati anche quando attivi la cattura: `--collect-only`, in cui non viene eseguito nulla, e un'esecuzione che non ha raccolto alcun test, perché altrimenti un percorso digitato male lascerebbe il terminale fermo su una dashboard vuota.

### Script Python semplice (senza test runner) {#plain-python-script-no-test-runner}

Due righe attorno al tuo codice Selenium esistente:

```python title="login.py"
import selenium_devtools as devtools
from selenium import webdriver

devtools.enable()                     # apre la dashboard, cattura ogni comando
# devtools.enable(trace=True)         # oppure: scrive un trace.zip e non apre alcuna finestra

driver = webdriver.Chrome()
driver.get('https://the-internet.herokuapp.com/login')
driver.find_element('id', 'username').send_keys('tomsmith')
driver.quit()

devtools.wait_for_dashboard_close()   # mantiene la UI aperta per l'ispezione (no-op se nessuna finestra è aperta)
devtools.disable()
```

Se il backend non può essere avviato o raggiunto, `enable()` registra un avviso e restituisce `None`. La cattura viene saltata e i test vengono comunque eseguiti: una dashboard mancante non fa mai fallire una suite.

### Esecuzioni parallele (`pytest -n`) {#parallel-runs-pytest--n}

**pytest-xdist funziona senza configurazione aggiuntiva.** Tutti i processi che riportano a un'unica esecuzione devono concordare su un run id, altrimenti il backend tratta ogni connessione come una nuova esecuzione e cancella quanto catturato dalla precedente. Con xdist concordano: il plugin viene caricato anche nel **controller**, e l'attivazione della cattura lì risolve l'id prima che xdist avvii qualsiasi worker; i worker sono processi figli, quindi lo ereditano.

Ciò che risulta davvero come esecuzioni separate: due invocazioni `pytest` indipendenti, oppure un worker avviato senza l'ambiente. Esporta tu stesso `DEVTOOLS_RUN_ID` per unire tali processi in un'unica esecuzione.

### Controlli di esecuzione (Run, Rerun, Run-all) {#run-controls-run-rerun-run-all}

Tutti e tre funzionano con pytest e con uno script semplice. Un rerun non è un messaggio al processo in esecuzione: il backend ne avvia uno nuovo a partire da un comando che l'adapter pubblica all'avvio, e un controllo che non è in grado di gestire resta disabilitato con una motivazione.

- Con pytest ogni controllo seleziona la propria riga tramite **nodeid** (`file.py`, `file.py::Class`, `file.py::Class::test`), usando l'interprete che ha eseguito i test. Per uno script semplice tutti e tre rilanciano lo script.
- Le opzioni che restringono un'esecuzione vengono rimosse da un rerun mirato: `-k`, `-m`, `--deselect`, `--lf`/`--ff`/`--sw` e `-n`/`--dist`. Un filtro rimasto potrebbe solo restringere il test indicato a nulla, cosa che pytest segnala come un'uscita pulita.
- Il rerun viene avviato nella **rootdir** di pytest, e i percorsi posizionali nel comando Run-all vengono resi assoluti. Un'opzione che contiene un percorso *relativo* (`-c`, `--junitxml`) viene risolta rispetto alla rootdir in un rerun.
- Un rerun riporta **alla dashboard in cui hai premuto il pulsante** e non apre una seconda finestra. Run-all mantiene la tua invocazione originale anche dopo un rerun mirato.

Due limiti: una dashboard già in esecuzione quando ti sei collegato mantiene la directory in cui è stata avviata, e con `pytest -n` lo stato della dashboard appartiene all'ultimo worker che si è collegato.

### Preserve & Rerun {#preserve--rerun}

Una riga fallita ha un secondo pulsante accanto a Rerun. Salva uno snapshot del tentativo, riesegue il test e la scheda **Compare** mette a confronto i due: comandi, console e rete fianco a fianco. Lo snapshot viene preso prima dell'avvio del rerun; la conservazione dopo che una nuova esecuzione si è collegata viene rifiutata (HTTP 409). Un semplice Rerun scarta ogni baseline, quindi la scheda Compare scompare dopo un rerun ordinario.

</TabItem>
</Tabs>

## Opzioni di configurazione {#configuration-options}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| Opzione | Tipo | Predefinito | Descrizione |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | Porta del server backend DevTools. Incrementata automaticamente se già in uso. |
| `hostname` | `string` | `'localhost'` | Hostname a cui si associa il server backend. |
| `openUi` | `boolean` | `true` | Apre automaticamente la UI DevTools in una nuova finestra di Chrome. Imposta `false` per la CI. |
| `captureScreenshots` | `boolean` | `true` | Cattura uno screenshot dopo ogni comando WebDriver riuscito. |
| `headless` | `boolean` | `false` | Esegue il browser **di test** in modalità headless (inietta `--headless=old`). La finestra della UI DevTools non è interessata. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Registrazione video `.webm` per sessione. Le opzioni corrispondono a quelle della pagina [WebdriverIO Screencast](/docs/devtools/wdio/screencast). |
| `rerunCommand` | `string` | auto | Template del comando per il rerun del singolo test. `{{testName}}` viene sostituito. Derivato automaticamente dagli argv del runner se omesso. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` apre la UI DevTools; `trace` la salta e scrive invece un artefatto portabile; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) scrive solo il manifest degli artefatti, nessun trace. Vedi [Trace Mode](/docs/devtools/wdio/trace-mode). Ha la precedenza su `openUi`. |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Struttura dell'artefatto di trace. Si applica solo con `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Un trace per sessione / file spec / test. `'test'` scrive ciascuno in `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Si applica solo con `mode: 'trace'`. Vedi [Trace Mode](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Quali trace conservare. Da abbinare a `traceGranularity: 'test'`. Si applica solo con `mode: 'trace'`. |
| `filmstrip` | `boolean` | `true` | Registra nel trace uno screencast denso e continuo per lo scorrimento fotogramma per fotogramma nel player. Si applica solo con `mode: 'trace'`. Il registratore a polling salta un tick mentre un comando o una cattura per azione occupa il driver (quando il fotogramma più recente ha tre intervalli di età esegue comunque il polling, quindi il vuoto più lungo è di circa tre intervalli più uno screenshot; mai durante un click, la digitazione o una cattura), e conserva lo screenshot di ogni cattura per azione come fotogramma, così i suoi polling non si accodano davanti al test. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Memorizza i fogli di stile e i font usati dalle pagine, così il player li riproduce dall'archivio anziché dal sito; `'none'` non memorizza nulla. Le immagini vengono sempre riprodotte dal sito. Si applica solo con `mode: 'trace'`. Vedi [Trace Mode](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Modalità trace + `traceGranularity: 'test'`. Screenshot per test, allegato inline ad Allure (`image/png`) tramite `allure-js-commons` quando è attivo un adapter runner di Allure. |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Modalità trace + `traceGranularity: 'test'`. Video screencast per test, conservato secondo la policy indicata, allegato inline ad Allure (`video/webm`) tramite `allure-js-commons` quando è attivo un adapter runner di Allure. |
| `emitArtifactsManifest` | `boolean` | auto | Scrive il manifest `devtools-artifacts-<sessionId>.json` — l'indice generico che reporter/CI consumano per scoprire gli artefatti prodotti — accanto al trace. Disattivato per impostazione predefinita; **si attiva automaticamente** quando è attivo un runtime `allure-js-commons`. Solo modalità trace. |
| `captureAssertions` | `boolean` | `true` | Cattura le asserzioni di `node:assert`, `expect` di jest e chai (superate e fallite) come righe di azione del trace. Vedi [Asserzioni](#assertions). Imposta `false` per disattivarlo. |
| `recordOrder` | `boolean` | `false` | Registra l'ordine in cui ogni pagina ha visto le risposte `fetch`/XHR, i timer, gli animation frame e gli eventi di input, e dove si è collocato ogni comando al suo interno (una chiamata aggiuntiva alla pagina per comando), conservato con un test preservato e nei file di trace. Replay network riproduce quindi in quell'ordine. Vedi [Registrare l'ordine degli eventi della pagina](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | Sostituisce il valore dei campi password con `••••` nella pagina riprodotta, e oscura quanto digitato al loro interno e i valori delle intestazioni `Authorization`, `Proxy-Authorization`, `Cookie` e `Set-Cookie` da righe dei comandi, rete, console e trace, sia in modalità live che trace. `false` disattiva entrambi ([vedi Mascheramento delle password](/docs/devtools/dashboard#password-masking) e [Oscuramento dei segreti](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Maschera anche il testo e il valore di ogni elemento individuato da questi selettori CSS, e tutto ciò che contiene, nella pagina riprodotta. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Valori sostituiti da `••••` in tutto ciò che la dashboard e il trace ricevono, in aggiunta alle password digitate oscurate da `maskInputs`: righe dei comandi, console, rete, DOM, sorgenti. `{ env: 'NAME' }` legge il valore da quella variabile all'avvio; un valore inferiore a 4 caratteri viene ignorato con un avviso ([vedi Oscuramento dei segreti](/docs/devtools/dashboard#secret-redaction)) |

```js
DevTools.configure({
  port: 3000,
  hostname: 'localhost',
  headless: false,
  openUi: true
})
```

> `port` e `hostname` hanno effetto solo prima dell'avvio del backend, che avviene quando viene costruito il primo driver, quindi chiama `DevTools.configure(...)` prima di quel momento; una chiamata successiva li ignora con un avviso. Un rerun mantiene il backend del processo padre a prescindere dal loro valore.

> **Per la CI**, imposta sia `headless: true` (nasconde il browser di test) sia `openUi: false` (non prova ad aprire la finestra della dashboard: gli ambienti CI non hanno un display). Il backend resta in esecuzione sulla porta configurata, così puoi comunque aprire la UI in seguito se necessario.

### Asserzioni {#assertions}

Le asserzioni superate e fallite compaiono come righe nell'elenco Actions e nel trace, e i fallimenti arrivano alla scheda Errors:

- **`node:assert`:** `assert.equal(actual, expected)` è una riga `assert.equal` che riporta **expected** e **actual**.
- **`expect` globale di jest:** ogni chiamata a un matcher è una riga che prende il nome dalla chiamata, come `expect.toBe`, `expect.not.toBe` o `expect.resolves.toEqual`. Una riga fallita riporta il messaggio di jest e i valori confrontati dal matcher. Un `expect` importato da uno spec (`import { expect } from '@jest/globals'`) è autonomo e non viene catturato.
- **chai:** `expect(x).to.equal(y)` e `x.should.equal(y)` sono righe `expect.equal` (`expect.not.equal` se negate), e `assert.equal(a, b)` è una riga `assert.equal`. Viene catturata la copia di chai risolta dai tuoi spec; un plugin di chai registrato dopo il caricamento dell'adapter non lo è.

Un'asserzione su un valore letto dalla pagina indica l'elemento da cui è stato letto, così selezionando la riga quell'elemento viene evidenziato con un riquadro: `expect(await heading.getText()).toBe('Secure Area')` riporta il locator con cui è stato trovato `heading`. Gli errori e l'output di jest e chai restano invariati.

</TabItem>
<TabItem value="python" label="Python">

Non esiste un oggetto di opzioni: nel codice di test non deve comparire nulla di specifico per devtools. Con pytest configuri l'adapter come configuri pytest; uno script passa argomenti keyword a `enable()`; tutto ciò che non ha un flag è una variabile d'ambiente.

| Flag di pytest | `[tool.pytest.ini_options]` | Effetto |
|---|---|---|
| `--devtools` | `devtools = true` | Cattura questa esecuzione e apre la dashboard. |
| `--devtools-trace` | `devtools_trace = true` | Cattura questa esecuzione e scrive un archivio trace invece di aprire una dashboard. Implica `--devtools`. |
| `--devtools-trace-resources <styles\|none>` | `devtools_trace_resources = none` | Modalità trace: memorizza i fogli di stile e i font usati dalle pagine (`styles`, il predefinito) oppure nulla (`none`). Vedi [Fogli di stile e font](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `--devtools-trace-granularity <session\|test>` | `devtools_trace_granularity = test` | Un archivio per l'intera esecuzione (`session`, il predefinito) o uno per test. Implica `--devtools-trace`, a meno che un valore esplicito di `devtools_trace` abbia la precedenza (vedi [la tabella delle precedenze](#how-many-archives-and-which-ones-to-keep)). |
| `--devtools-trace-policy <policy>` | `devtools_trace_policy = "retain-on-failure"` | Quali archivi vale la pena conservare. Implica `--devtools-trace` allo stesso modo. Vedi [Quanti archivi e quali conservare](#how-many-archives-and-which-ones-to-keep). |
| `--devtools-no-mask-inputs` | `devtools_mask_inputs = false` | Registra i campi password così come digitati nella pagina riprodotta e smette di oscurare le password digitate e le intestazioni con credenziali in ciò che l'adapter invia. Vedi [Mascheramento delle password](/docs/devtools/dashboard#password-masking). |
| `--devtools-mask-selector <css>` (ripetibile) | `devtools_mask_selectors` (uno per riga) | Maschera anche il testo e il valore di ogni elemento individuato dal selettore nella pagina riprodotta. |
| `--devtools-record-order` | `devtools_record_order = true` | Registra l'ordine delle risposte, dei timer, dei frame e degli eventi di input di ogni pagina e vi colloca ogni comando, così Replay network riproduce in quell'ordine. Anche `record_order=True` in `enable()` e `DEVTOOLS_RECORD_ORDER=1`. Vedi [Registrare l'ordine degli eventi della pagina](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `--devtools-secret <value>` (ripetibile) | | Oscura questo valore da tutto ciò che l'adapter invia, dall'inizio dell'esecuzione. Viene rimosso dai comandi Run-all e rerun conservati dalla dashboard, quindi un rerun dalla dashboard non lo oscura; preferisci `--devtools-secret-env`. Vedi [Oscuramento dei segreti](/docs/devtools/dashboard#secret-redaction). |
| `--devtools-secret-env <NAME>` (ripetibile) | `devtools_secret_envs` (nomi di variabili, uno per riga) | Oscura il valore di questa variabile d'ambiente, letto all'avvio; un rerun lo eredita. `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` fa lo stesso. |

Vince il livello più alto: CLI, poi ini, poi l'ambiente qui sotto. `pytest -o devtools=false` disattiva un'impostazione predefinita del progetto per un'esecuzione, e `pytest -o devtools_trace_policy=on` fa lo stesso per qualsiasi altra.

| Variabile | Effetto |
|---|---|
| `DEVTOOLS_ENABLE=1` | Attiva la cattura, se nessun flag o opzione ini l'ha già fatto. |
| `DEVTOOLS_PORT=<n>` | Si collega a una dashboard già in ascolto su questa porta; attiva anche la cattura. |
| `DEVTOOLS_HOST=<host>` | Host su cui è raggiungibile la dashboard (predefinito `localhost`). |
| `DEVTOOLS_TRACE=1` | Scrive un archivio trace invece di aprire una dashboard. Seleziona la modalità per uno script semplice; con pytest non attiva l'esecuzione da solo. |
| `DEVTOOLS_TRACE_GRANULARITY=<session\|test>` | Modalità trace: un archivio per l'intera esecuzione o uno per test. È d'ambiente, quindi non seleziona mai la modalità trace da sola: abbinala a `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_TRACE_RESOURCES=none` | Modalità trace: non memorizza fogli di stile né font nell'archivio. |
| `DEVTOOLS_TRACE_POLICY=<policy>` | Modalità trace: quali archivi vale la pena conservare. È d'ambiente, quindi non seleziona mai la modalità trace da sola: abbinala a `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_FILMSTRIP=0` | Modalità trace: esclude la filmstrip densa dall'archivio. |
| `DEVTOOLS_A11Y=0` | Modalità trace: salta l'albero A11y e i rettangoli degli elementi per azione. |
| `DEVTOOLS_MASK_INPUTS=0` | Registra i campi password così come digitati nella pagina riprodotta e smette di oscurare le password digitate e le intestazioni con credenziali in ciò che l'adapter invia. |
| `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` | Oscura i valori di queste variabili d'ambiente, letti all'avvio, da tutto ciò che l'adapter invia. |
| `DEVTOOLS_MASK_SELECTORS=.a,.b` | Selettori CSS separati da virgole i cui elementi corrispondenti vengono anch'essi mascherati nella pagina riprodotta. |
| `DEVTOOLS_OPEN=0` | Non apre la finestra della dashboard (CI). |
| `DEVTOOLS_BIDI=0` | Disattiva BiDi e, con esso, la cattura di console e rete. |
| `DEVTOOLS_RUN_ID=<id>` | Unisce più processi in un'unica esecuzione. |
| `DEVTOOLS_BACKEND_CMD=<cmd>` | Avvia il backend con un comando esplicito invece di quello risolto. |

Impostate per te anziché da te (elencate affinché un valore inatteso sia riconoscibile): `DEVTOOLS_RUNNER_CWD`, `DEVTOOLS_APP_REUSE` / `DEVTOOLS_APP_HOST` / `DEVTOOLS_APP_PORT` e `DEVTOOLS_RERUN_LAUNCH_COMMAND`.

Il backend è un'applicazione Node, quindi **Node.js 22.23.4+, 24.22.1+ o 26.15.1+ deve essere disponibile in ogni modalità** (le prime release con la correzione dell'archivio CA per la compromissione della CA intermedia eMudhra e, sulla 26, la prima con la correzione di `JSON.parse` per CVE-2026-143945; le linee dispari 23 e 25 vengono rifiutate), anche in modalità trace, dove non si apre mai alcuna finestra della dashboard. Non si tratta solo della UI: il collector della pagina è servito dal backend, l'intero flusso di eventi passa attraverso il suo WebSocket e, in modalità trace, è anche ciò che costruisce l'archivio. `enable()` verifica in anticipo la presenza di Node e indica cosa manca invece di fallire più tardi con un timeout di avvio. L'adapter trova o avvia il backend per te, in quest'ordine: un backend che ha avviato questa esecuzione come rerun, poi `DEVTOOLS_PORT` (collegamento), poi `DEVTOOLS_BACKEND_CMD`, poi il backend installato da `selenium-devtools install-backend`, poi `npx @wdio/devtools-backend@<pinned version>`. La versione fissata è stabilita per ogni release dell'adapter, così il backend rispetta sempre il contratto di comunicazione dell'adapter. Il backend serve anche gli script di pagina che l'adapter esegue dopo ogni comando (il controllo di prontezza del collector, la sua iniezione e il suo svuotamento, e la lettura dei tempi di navigazione), quindi gli script sono gli stessi eseguiti dagli adapter JavaScript. Un backend che avvii tu stesso o a cui ti colleghi con `DEVTOOLS_PORT` o `DEVTOOLS_BACKEND_CMD` deve essere almeno recente quanto la versione fissata dall'adapter: con uno più vecchio l'esecuzione registra un avviso e prosegue con il replay del DOM e i tempi di navigazione disattivati. Vedi [eseguire il backend autonomamente](/docs/devtools/dashboard#running-the-backend-on-its-own) se preferisci gestirlo tu, oppure punta `DEVTOOLS_PORT` a uno che stai già eseguendo, nel qual caso non serve Node in locale.

### Asserzioni {#assertions-1}

Le istruzioni `assert` superate e fallite compaiono come righe che riportano **expected** e **actual**, e i fallimenti arrivano alla scheda Errors. In Python `assert` è un'istruzione e non una chiamata, quindi a differenza del patching di `node:assert` nell'adapter Node non c'è nulla da avvolgere: l'esito proviene dal runner.

Una riga di asserzione indica anche l'elemento da cui è stato letto il suo valore, così selezionando la riga quell'elemento viene evidenziato con un riquadro: `assert heading.text == "Secure Area"` riporta il locator con cui è stato trovato `heading`, e lo stesso vale per un valore ottenuto da `get_attribute`, `is_displayed` o qualsiasi altra lettura di elemento. Conta solo una lettura effettuata in precedenza nello stesso test. Un valore letto dalla pagina stessa, come `driver.title` o `driver.current_url`, non indica alcun elemento, anche quando il testo di qualche elemento è identico.

**Con pytest**, i valori provengono dall'assertion rewriter, quindi ogni riga riporta operandi reali. La cattura delle asserzioni *superate* richiede `enable_assertion_pass_hook` di pytest, che il plugin attiva da sé. Un'avvertenza: pytest decide per ogni modulo, *mentre lo riscrive*, se emettere quell'hook, quindi un modulo il cui bytecode riscritto è stato messo in cache prima dell'installazione del plugin continua a segnalare solo i fallimenti. L'adapter lo segnala una volta durante la raccolta e indica la cache da eliminare, che **non** è sempre la `__pycache__` accanto ai tuoi test, poiché `sys.pycache_prefix` (impostato per impostazione predefinita nel Python di sistema di macOS) invia ogni modulo riscritto a un unico albero centrale.

**In uno script semplice** non c'è alcun rewriter, quindi gli esiti provengono dagli eventi di riga dell'interprete e i valori vengono letti dal frame che sta per eseguire l'assert. Vengono risolte solo le letture che non possono eseguire il tuo codice: un letterale o una variabile locale vengono risolti, un attributo o una chiamata no, perché valutare `driver.current_url` una seconda volta invierebbe un altro comando WebDriver. Un'asserzione il cui valore osservato non è stato possibile leggere in questo modo non indica alcun elemento, poiché indovinare dal solo valore atteso potrebbe evidenziare un elemento che in passato aveva lo stesso testo.

</TabItem>
</Tabs>

## Modalità trace {#trace-mode}

Percorso di cattura headless, in **entrambi i linguaggi**: non si apre alcuna finestra della UI DevTools e l'esecuzione scrive un archivio trace portabile in una cartella `test-results/`, con la stessa struttura dell'artefatto di trace di WebdriverIO. I due differiscono solo in quanto dell'artefatto puoi regolare e in chi lo costruisce.

`DEVTOOLS_CAPTURE_TIMING=1` in un'esecuzione in modalità trace, in entrambi i linguaggi, misura i tempi di ogni cattura per azione. Quando il trace viene scritto, l'esecuzione stampa su stderr una tabella per sonda e aggiunge i record grezzi a `capture-timing-<pid>.ndjson` accanto al trace. Si limita a misurare; vedi [Misurare il costo della cattura](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Al termine della sessione l'adapter scrive direttamente `trace-<sessionId>.zip` (o una directory) in `test-results/` accanto alla directory di test / configurazione risolta.

```js
DevTools.configure({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // facoltativo; predefinito 'zip'
})
```

L'associazione della porta del backend, la finestra della UI e l'opzione `screencast` vengono tutte saltate in modalità trace. Per il riferimento completo delle funzionalità (contenuto dell'artefatto, visualizzatore, test mobile, quando scegliere `zip` o `ndjson-directory`), vedi la [pagina Trace Mode](/docs/devtools/wdio/trace-mode).

### Artefatti per test e conservazione {#per-test-artifacts-and-retention}

Con `traceGranularity: 'test'` ogni test ottiene la propria cartella di artefatti, e `tracePolicy` decide quali conservare (ad es. `retain-on-failure`). In questa modalità puoi anche catturare uno `screenshot` (PNG) e un `video` (`.webm`) per test, e abilitare una `filmstrip` densa registrata nel trace per lo scorrimento fotogramma per fotogramma. Quando è attivo un adapter runner `allure-js-commons`, trace / screenshot / video per test vengono allegati inline al report Allure (e `emitArtifactsManifest` si attiva automaticamente); altrimenti vengono scritti in `test-results/` e registrati nel manifest.

```js
DevTools.configure({
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure',
  filmstrip: true,
  screenshot: 'only-on-failure',
  video: 'retain-on-failure'
})
```

</TabItem>
<TabItem value="python" label="Python">

Non c'è alcun oggetto di opzioni da impostare: un flag con pytest, un argomento keyword in uno script:

```bash
pytest --devtools-trace tests/        # implica --devtools
DEVTOOLS_TRACE=1 python3 login.py     # script semplice; equivale a devtools.enable(trace=True)
```

```python title="login.py"
devtools.enable(trace=True)           # scrive un trace.zip invece di aprire una dashboard
```

L'archivio finisce in `test-results/` accanto al file di test da cui proviene il primo comando catturato, la stessa directory in cui già vengono scritti i video screencast, con nome `trace-<sessionId>.zip`, oppure con il nome di ciascun test quando richiedi [un archivio per test](#how-many-archives-and-which-ones-to-keep). Quando nessun comando riportava una tua posizione nel sorgente, ripiega su `test-results/` nella directory corrente.

**Non si apre alcuna finestra della dashboard.** L'output è l'artefatto, e un'esecuzione live resta bloccata sulla finestra finché non la chiudi: una finestra trasformerebbe la scrittura di un file in una sessione interattiva. Il backend viene comunque avviato, perché è ciò che *costruisce* l'archivio: le trasformazioni del trace sono in TypeScript, quindi un'esecuzione Python le chiede al backend invece di distribuirne una seconda copia. È l'unico aspetto in cui differisce dalla modalità trace senza backend dell'adapter JavaScript, e il motivo per cui [Node.js 22.23.4+, 24.22.1+ o 26.15.1+ è richiesto in ogni modalità](#configuration-options).

La modalità trace cattura la pagina (uno screenshot, più l'albero A11y su una pagina) solo dopo un comando che può modificarla, come fa l'adapter JavaScript. Una lettura, un'attesa o una ricerca (`find_element`, `.text`, `is_displayed()`, `is_enabled()`, `current_url`, `title`, `get_attribute`, ...) non acquisisce screenshot, e la sua riga mostra la cattura dell'ultimo comando che ne ha acquisita una. Un comando che l'adapter non sa essere una lettura viene catturato, quindi lo è anche uno script o una catena `actions` che modifica la pagina. Il primo comando di ogni test con una riga nel trace viene catturato anche se è una lettura, così un test che inizia con letture ha un fotogramma, e quando delle letture seguono l'ultima cattura di un test, la fine del test ne acquisisce un'altra, con il timestamp di quella cattura, sostituendola. Su un'app nativa la cattura consiste nello screenshot e nel page source.

Senza uno screencast inviato dal browser (un'app nativa, Safari, Firefox) la filmstrip viene costruita da questi screenshot, quindi un comando che non acquisisce una cattura può comunque acquisirne una solo per la filmstrip, senza screenshot di riga né albero A11y: ogni comando emesso da un `WebDriverWait` che restituisce un valore (un polling che solleva un'eccezione, come `NoSuchElementException`, non ne acquisisce), e qualsiasi altra lettura quando sono trascorsi 200 ms (l'intervallo di polling dell'adapter JavaScript) dall'ultimo fotogramma. Anche la cattura di fine test è un fotogramma, così la filmstrip termina dove è terminato il test.

Oltre alle righe dei comandi, agli screenshot e ai selettori, alla console e alla rete descritti sopra, l'archivio contiene:

| Nell'archivio | Predefinito | Disattivazione |
|---|---|---|
| DOM time-travel - il flusso di mutazioni che il player riproduce passo dopo passo | attivo | - |
| Filmstrip densa - i fotogrammi dello screencast, inclusi nel trace invece di un `.webm` | attivo | `DEVTOOLS_FILMSTRIP=0` |
| Albero A11y e overlay degli elementi - letti accanto a ogni comando catturato, al costo di due round trip aggiuntivi ciascuno | attivo | `DEVTOOLS_A11Y=0` |

La modalità trace non codifica alcun `.webm`, quindi non richiede `ffmpeg`: i fotogrammi *sono* la filmstrip.

**L'esportazione viene richiesta al termine dell'esecuzione, non all'uscita del processo**: pytest la richiede in `sessionfinish` e il `disable()` di uno script esporta prima di chiudere il trasporto, così la CI ottiene l'artefatto indipendentemente dal fatto che sia mai stata coinvolta una finestra.

### Quanti archivi e quali conservare {#how-many-archives-and-which-ones-to-keep}

Lo decidono due impostazioni, e nessuna delle due ha significato al di fuori della modalità trace.

**Granularità** - quanti archivi scrive l'esecuzione:

| `--devtools-trace-granularity` | Risultato |
|---|---|
| `session` (predefinito) | Un archivio per l'intera esecuzione. |
| `test` | Un archivio per test, ciascuno contenente solo i comandi, la console, la rete, le mutazioni del DOM, gli alberi a11y e i fotogrammi screencast di quel test. |

Qui non esiste deliberatamente un valore `spec`. Lo spec di questo adapter *è* il suo file di test, quindi un terzo nome potrebbe solo significare silenziosamente uno dei due precedenti.

**Policy** - quali di questi archivi vengono conservati:

| `--devtools-trace-policy` | Risultato |
|---|---|
| `on` (predefinito) | Conserva tutto. |
| `retain-on-failure` | Conserva solo ciò che è fallito. |
| `retain-on-first-failure`, `on-first-retry`, `on-all-retries`, `retain-on-failure-and-retries` | Accettati, ma oggi si comportano **esattamente come `retain-on-failure`**. |

Questi ultimi quattro non tengono ancora conto dei retry, ed è meglio dirlo chiaramente piuttosto che scoprirlo da un archivio che ti aspettavi: nulla di ciò che questo adapter trasmette riporta un numero di tentativo, quindi un test ripetuto sovrascrive il proprio esito precedente e la questione dei retry non può nemmeno essere posta. Il backend registra questo degrado invece di fingere il contrario. Scegline uno solo se vuoi `retain-on-failure` con un nome che in futuro avrà un significato più ampio.

Le due si combinano:

| Granularità | Policy | Cosa ottieni |
|---|---|---|
| `test` | `retain-on-failure` | Solo i test falliti. |
| `session` | `retain-on-failure` | L'archivio dell'intera esecuzione, se qualcosa al suo interno è fallito. |
| qualsiasi | `on` | Tutto. |

Ogni archivio conservato con granularità `test` prende il nome dal suo test (`trace-<test>-<hash>.zip`, con l'hash calcolato dal nodeid del test così due casi parametrizzati con lo stesso titolo non possono sovrascriversi). Un'esecuzione che non conserva nulla non scrive nulla, ed è proprio questo lo scopo: gli archivi che ti restano sono quelli che vale la pena aprire, e un'esportazione rifiutata è la policy che funziona, non un errore.

Impostale per una singola esecuzione:

```bash
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

Oppure salvale nel progetto, così un collaboratore che clona il progetto cattura allo stesso modo senza che nessuno glielo dica:

```ini title="pytest.ini"
[pytest]
devtools_trace = true
devtools_trace_granularity = test
devtools_trace_policy = retain-on-failure
```

`[tool.pytest.ini_options]` in `pyproject.toml` accetta le stesse chiavi, e `pytest -o devtools_trace_policy=on tests/` ne sovrascrive una per una singola esecuzione senza modificare il file. Una versione completamente commentata, con ogni impostazione e ogni variabile d'ambiente e lo scopo di ciascuna, si trova nel repository in [`examples/selenium-py/pytest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py/pytest).

Uno script semplice passa le stesse due come argomenti keyword:

```python title="login.py"
devtools.enable(trace_granularity='test', trace_policy='retain-on-failure')
```

**Indicare esplicitamente l'una o l'altra seleziona la modalità trace.** Il flag CLI, l'opzione ini e l'argomento di `enable()` la implicano tutti, poiché una policy o una granularità non hanno significato in modalità live e rispettarne una senza la modalità scarterebbe silenziosamente ciò che hai richiesto. `DEVTOOLS_TRACE_POLICY` e `DEVTOOLS_TRACE_GRANULARITY` deliberatamente **non** lo fanno: una variabile esportata è d'ambiente e potrebbe essere stata impostata per un altro script nella stessa shell, quindi trasformare per questo un'esecuzione live in modalità trace toglierebbe la dashboard senza che nessuno l'abbia chiesto; abbinale a `DEVTOOLS_TRACE=1`. Un'esecuzione che finisce per ignorare un'impostazione di trace esportata registra un avviso, invece di lasciarti notare un archivio mai comparso.

Con pytest, un valore esplicito di `devtools_trace` ha la precedenza su tale implicazione al proprio livello e a quelli inferiori, quindi `pytest -o devtools_trace=false` ottiene un'esecuzione live da un progetto il cui file ini salva una policy o una granularità. La riga di comando (i flag `--devtools-trace*` e `-o`) è un livello, il file ini il successivo, e decide la prima riga applicabile della tabella seguente:

| La modalità trace è decisa da | Risultato |
|---|---|
| `--devtools-trace` | attiva |
| `-o devtools_trace=<bool>` | quel valore |
| `--devtools-trace-policy` / `--devtools-trace-granularity`, o `-o` per l'una o l'altra | attiva |
| `devtools_trace` nel file ini | quel valore |
| una policy o una granularità nel file ini | attiva |
| `DEVTOOLS_TRACE` | letto da `enable()` quando nessuno dei precedenti ha deciso |

Non esiste un flag per "trace disattivato", quindi `-o devtools_trace=false` è il modo in cui lo si esprime dalla riga di comando. Una policy o una granularità lasciate senza modalità trace non hanno effetto, non attivano la cattura da sole, e l'esecuzione registra un avviso che le nomina.

</TabItem>
</Tabs>

### Visualizzare il trace {#viewing-the-trace}

Apri qualsiasi trace `.zip` nel player ufficiale — la stessa UI DevTools in una modalità **player** dedicata:

```bash
npx show-trace path/to/trace.zip      # in un progetto che installa l'adapter
npx show-trace test-results/          # una cartella di zip per test, elencati per test
pnpm show-trace path/to/trace.zip     # dal monorepo devtools
```

Il bin `show-trace` è distribuito con `@wdio/selenium-devtools`, quindi è disponibile in qualsiasi progetto che lo installa, senza dipendenze aggiuntive. Un progetto Python non installa alcun adapter JavaScript, ma lo stesso player è distribuito con il backend che l'adapter già recupera per te: `npx -p @wdio/devtools-backend show-trace path/to/trace.zip`.

Poiché l'adapter Selenium cattura il **flusso di mutazioni del DOM** della pagina e uno snapshot di elementi / accessibilità per comando insieme a ogni screenshot, un trace Selenium sfrutta l'intero set di funzionalità del player: DOM time-travel, la scheda A11y e l'overlay pick-locator, la scheda Transcript con Copy-for-LLM, l'annidamento Feature → Scenario → Step di Cucumber e la timeline scorrevole. Un trace Python contiene lo stesso flusso di mutazioni e lo snapshot per azione (lì la lettura di elementi / a11y è solo in modalità trace, e attiva per impostazione predefinita); l'annidamento Gherkin è l'unica voce che non ha equivalente in pytest.

Il trace usa uno schema NDJSON portabile, quindi lo stesso `.zip` (o directory) si apre anche in altri visualizzatori di trace compatibili. Vedi la pagina **[Trace Player](/docs/devtools/trace-player)** per la guida completa.

Per aprire un trace senza installare nulla, o per condividerne un link, usa il [player ospitato](/docs/devtools/trace-player#hosted-player) su [trace.webdriver.io](https://trace.webdriver.io): analizza lo zip nella scheda del browser senza caricare nulla, apre uno zip da un URL con `?trace=<url>`, e un [link](/docs/devtools/trace-player#links) può indicare l'azione e la scheda da aprire.

## API pubblica {#public-api}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure(opts)             // imposta le opzioni di runtime (vedi sopra)
DevTools.startTest(name, meta?)      // segna un confine di test con nome (solo script Node semplici)
DevTools.endTest('passed'|'failed'|'skipped'|'pending')
```

Con Mocha / Jest / Cucumber il plugin si aggancia automaticamente al ciclo di vita del runner, quindi non servono `startTest` / `endTest` manuali: chiamarli creerebbe righe duplicate.

</TabItem>
<TabItem value="python" label="Python">

```python
import selenium_devtools as devtools

devtools.enable()                     # connette e strumenta; idempotente
devtools.disable()                    # smonta; sicuro da chiamare due volte
devtools.wait_for_dashboard_close()   # blocca finché la finestra non viene chiusa
devtools.get_capturer()               # il SessionCapturer attivo, o None
devtools.dashboard_url()              # l'URL su cui è servita la dashboard
devtools.export_trace()               # scrive subito l'archivio trace (solo modalità trace)
```

`enable()` accetta `host` e `port` facoltativi, più argomenti keyword:

```python
devtools.enable(trace=True)                            # scrive un trace.zip; non apre finestre
devtools.enable(trace=True, filmstrip=False)           # ... senza la filmstrip densa
devtools.enable(trace=True, a11y=False)                # ... senza la lettura di elementi / a11y per azione
devtools.enable(trace_granularity='test')              # ... un archivio per test (implica trace=True)
devtools.enable(trace_policy='retain-on-failure')      # ... conserva solo ciò che è fallito (implica trace=True)
```

`filmstrip` e `a11y` si applicano solo alla modalità trace, e ciascuno è attivo per impostazione predefinita (`DEVTOOLS_FILMSTRIP` / `DEVTOOLS_A11Y` impostano la stessa cosa dall'ambiente). `trace` ripiega su `DEVTOOLS_TRACE`. `trace_granularity` e `trace_policy` ripiegano su `DEVTOOLS_TRACE_GRANULARITY` / `DEVTOOLS_TRACE_POLICY`, e passare l'uno o l'altro attiva da solo la modalità trace: vedi [Quanti archivi e quali conservare](#how-many-archives-and-which-ones-to-keep). Un valore al di fuori dell'insieme accettato genera un avviso e ripiega sul valore predefinito, invece di essere scoperto più tardi come file mancante.

Con pytest il plugin gestisce tutto questo tramite `--devtools` / `--devtools-trace` (o l'opzione ini corrispondente, o `DEVTOOLS_ENABLE=1`), e i confini dei test provengono dagli hook di pytest stesso: non esiste un equivalente di `startTest` / `endTest` da chiamare.

</TabItem>
</Tabs>

## Esempi {#examples}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Gli esempi funzionanti si trovano nella directory `examples/` al primo livello del repository. Compila il workspace una volta (`pnpm install && pnpm build`), poi esegui dalla root del repository. `pnpm demo:selenium` esegue l'esempio predefinito (Cucumber); le varianti per runner sono:

| Directory | Runner | Comando |
|-----------|--------|---------|
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha | `pnpm --filter @wdio/selenium-devtools example:mocha` |
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha + allure-mocha | `pnpm --filter @wdio/selenium-devtools example:mocha:allure` |
| [`examples/selenium-js/jest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/jest) | Jest | `pnpm --filter @wdio/selenium-devtools example:jest` |
| [`examples/selenium-js/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/cucumber) | Cucumber | `pnpm demo:selenium` |
| [`examples/selenium-js/mobile/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mobile) | Mocha su Appium | `pnpm demo:selenium:mobile` |

</TabItem>
<TabItem value="python" label="Python">

Gli esempi Python si trovano in [`examples/selenium-py/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py). Installa l'adapter e compila il workspace una volta (`pnpm install && pnpm build`, così il backend esiste), poi esegui dalla root del repository. Le demo eseguono `python3` puro, quindi l'adapter deve essere installato in quell'interprete: `python3 -m venv .venv && source .venv/bin/activate && pip install -e packages/selenium-devtools-py`.

| Esempio | Cosa mostra | Comando |
|---|---|---|
| `scripts/web_form.py` | La configurazione a tre righe per uno script semplice | `pnpm demo:python` |
| `scripts/login.py` | Uno script più lungo: navigazione, compilazione di form, asserzioni | `pnpm demo:python:login` |
| `mobile/android/`, `mobile/ios/` | Appium: l'app Orologio di Android, o Impostazioni di iOS con `DEVTOOLS_MOBILE_PLATFORM=ios` (prima `pip install -r examples/selenium-py/requirements-mobile.txt`) | `pnpm demo:python:mobile` |
| `pytest/` | pytest con una classe e un test a livello di modulo, più un `pytest.ini` che salva `devtools = true` e commenta ogni altra impostazione con la sua funzione. Viene eseguito in modalità live; `DEVTOOLS_MODE=trace` lo passa a un archivio per ogni test fallito tramite il `conftest.py` dell'esempio (l'adapter stesso non legge `DEVTOOLS_MODE`) | `pnpm demo:python:pytest` |

</TabItem>
</Tabs>

## Funzionalità {#features}

L'adapter Selenium offre la stessa esperienza della UI DevTools di WebdriverIO, in entrambi i linguaggi. Ogni funzionalità qui sotto viene catturata automaticamente senza configurazione specifica — il semplice `DevTools.configure({})` in JavaScript, o `pytest --devtools` in Python. Console e rete vengono trasmesse tramite gli handler BiDi di Selenium, con un fallback a un collector iniettato in JavaScript. I link rimandano al riferimento completo di ogni funzionalità.

- **[Riesecuzione interattiva dei test e visualizzazione](/docs/devtools/wdio/interactive-test-rerunning)** - Anteprime live del browser, screenshot per comando e riesecuzione di test/suite con un clic
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** - Salva uno snapshot di un test fallito, rieseguilo e confronta le due esecuzioni fianco a fianco
- **[Supporto multi-framework](/docs/devtools/wdio/multi-framework-support)** - Rileva automaticamente Mocha, Jest, Cucumber o uno script semplice in JavaScript; pytest o uno script semplice in Python
- **[Log della console](/docs/devtools/wdio/console-logs)** - Cattura e ispeziona l'output della console del browser
- **[Log di rete](/docs/devtools/wdio/network-logs)** - Monitora le chiamate API e l'attività di rete
- **[Metadati](/docs/devtools/wdio/metadata)** - Capabilities della sessione, ambiente e tempi per ogni sessione del browser
- **[TestLens](/docs/devtools/wdio/testlens)** - Passa da qualsiasi comando alla riga di sorgente che lo ha attivato
- **[Screencast della sessione](/docs/devtools/wdio/screencast)** - Registrazione video automatica delle sessioni del browser
- **Tempi di navigazione** - Dopo ogni comando di navigazione, i tempi di caricamento / DOM-ready / risposta, il numero di risorse, i cookie e le informazioni sul documento vengono allegati alla riga di quel comando. Il riepilogo della riga mostra il tempo di caricamento in millisecondi con due decimali, ad esempio `246.40 ms`; i tempi a precisione piena restano nei dati di performance della riga
- **[Trace Mode](/docs/devtools/wdio/trace-mode)** - Cattura headless che produce un `trace.zip` portabile (senza finestra della UI), in entrambi i linguaggi, con suddivisione per test e conservazione in entrambi (`traceGranularity` / `tracePolicy` in JavaScript; `--devtools-trace-granularity` / `--devtools-trace-policy` in Python). `screenshot` / `video` per test e l'allegato inline ad Allure restano solo JavaScript; vedi [Modalità trace](#trace-mode)

In JavaScript, lo screencast è l'unica funzionalità con opzioni proprie (vedi [Opzioni di configurazione](#configuration-options)):

```js
DevTools.configure({ screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 } })
```

In Python anche l'output dell'esecuzione arriva alla scheda Console: i record di `logging` di Python (quelli di selenium e dell'adapter) e l'output `print()` del test, che viene duplicato così il terminale continua a mostrarlo.

In Python lo screencast non richiede configurazione: Chrome trasmette i fotogrammi tramite CDP, gli altri browser ripiegano sullo screenshot di ogni comando, e la codifica del `.webm` richiede `ffmpeg` nel `PATH`. In modalità trace gli stessi fotogrammi diventano la filmstrip densa dell'archivio invece di un `.webm`, quindi non viene codificato nulla e `ffmpeg` non è necessario; senza un flusso inviato dal browser quella filmstrip viene costruita dagli screenshot dei comandi catturati più i polling delle attese e le letture al massimo ogni 200 ms (vedi [Modalità trace](#trace-mode)).

## Come funziona {#how-it-works}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Il plugin applica patch ai prototipi `Builder`, `WebDriver` e `WebElement` di `selenium-webdriver` al momento dell'import:

- **`Builder.build()`** - dopo la costruzione, il driver viene registrato presso il session capturer e il backend DevTools viene avviato in un processo figlio distaccato.
- **Ogni metodo pubblico di `WebDriver` / `WebElement`** - avvolto con la cattura dei comandi (argomenti + risultato + screenshot + sorgente della chiamata).
- **`WebDriver.quit()`** - un hook di pulizia atteso svuota la codifica dello screencast, il buffer WebSocket e i metadati finali prima che venga eseguito il quit originale.

Quando BiDi è disponibile (Chrome ≥114), i log della console, le eccezioni JavaScript e gli eventi di rete vengono trasmessi direttamente tramite gli handler BiDi di Selenium. Altrimenti il plugin ripiega su uno script collector iniettato lato browser, così una sessione Safari o Appium elenca comunque ogni richiesta, da due fonti proprie della pagina. Una chiamata `fetch` / `XMLHttpRequest` passa attraverso la patch del collector e riporta metodo, intestazioni, stato e corpo. Ogni altro caricamento (il documento, script, stili, immagini, font) proviene dal buffer Resource Timing della pagina con tempi e dimensioni, ma senza intestazioni né corpo, e su Safari senza stato; la scheda Network lo indica su ciascuna di queste righe.

Un `driver.wait()` è una singola riga che prende il nome da ciò che ha atteso, con i comandi emessi dalla sua condizione annidati al di sotto invece di una riga per ogni polling; vedi [Attese](/docs/devtools/wdio/trace-mode#waits).

Il collector lato pagina viene registrato all'inizio del documento tramite BiDi (`script.addPreloadScript`), così ogni pagina si strumenta prima che venga eseguito qualsiasi suo script; senza BiDi ripiega sull'iniezione di uno `<script>` dopo ogni navigazione. Registra il **flusso di mutazioni del DOM** della pagina e uno snapshot di elementi / accessibilità per comando, così un trace contiene abbastanza per ricostruire il DOM live a ogni step (mappatura per navigazione): è ciò che alimenta il DOM time-travel e la scheda A11y del player anziché un replay basato solo su screenshot.

</TabItem>
<TabItem value="python" label="Python">

Non ci sono prototipi da modificare, quindi l'adapter Python avvolge l'unico metodo attraverso cui passano tutti i comandi, più il ciclo di attesa di selenium:

- **`WebDriver.execute()`** - l'unico punto di passaggio di ogni comando. Anche i metodi degli elementi delegano a esso (`self._parent.execute`), quindi `click`, `send_keys` e `text` vengono catturati dallo stesso wrapper senza toccare le classi degli elementi.
- **`WebDriverWait.until()` / `until_not()`** - un'attesa è un ciclo lato client che `execute` vede solo come i suoi polling, quindi viene anch'esso modificato: diventa una riga che prende il nome da ciò che ha atteso, con i comandi emessi dalla sua condizione annidati al di sotto, e un'attesa scaduta è una riga fallita che riporta la `TimeoutException`. Vedi [Attese](/docs/devtools/wdio/trace-mode#waits).
- **Setup della sessione** - al primo comando reale il driver viene registrato, i metadati vengono inviati, e BiDi, il collector e lo screencast vengono predisposti.
- **`quit()`** - intercettato prima che la sessione venga smontata, così lo screencast viene codificato e i fotogrammi finali svuotati mentre il driver esiste ancora.

Console, eccezioni JavaScript e rete vengono trasmesse tramite il livello BiDi di selenium (4.44+), che l'adapter abilita per te iniettando la capability `webSocketUrl` nella richiesta `newSession`. Dove il driver non espone affatto BiDi (Safari, e ogni sessione servita da Appium) il collector iniettato nella pagina riempie invece la scheda Network, da due fonti proprie della pagina. Una chiamata `fetch` / `XMLHttpRequest` passa attraverso la sua patch e riporta metodo, intestazioni, stato e corpo. Ogni altro caricamento proviene dal buffer Resource Timing del documento con tempi e dimensioni, ma senza intestazioni né corpo, e su Safari senza stato.

Il **flusso di mutazioni del DOM** proviene dallo stesso collector lato browser usato in JavaScript, registrato all'inizio del documento tramite BiDi così una pagina si strumenta prima che venga eseguito qualsiasi suo script. Con BiDi disattivato (`DEVTOOLS_BIDI=0`) il collector viene invece iniettato per ogni documento con uno `<script>`. Su Chrome lo screencast viene inviato dal browser tramite un websocket CDP dedicato, separato dal canale dei comandi della sessione, ed è questo che rende sicuro un vero flusso di fotogrammi dato che una sessione Selenium non è thread-safe.

</TabItem>
</Tabs>

## Mobile (Appium) {#mobile-appium}

Le sessioni Appium vengono catturate in modalità live e trace, in entrambi i linguaggi. Una sessione su browser mobile viene catturata come una desktop; un'app nativa ottiene comandi, screenshot e dati degli elementi dall'albero XML della piattaforma, senza DOM: in modalità trace l'elenco degli elementi e l'albero di accessibilità di ogni azione vengono costruiti dal page source dell'app, letto accanto al suo screenshot, che su iOS costituisce la maggior parte del costo della cattura. L'adapter Python invia il page source al backend della dashboard, che li costruisce quando scrive il trace. Questo adapter decide in base alle capabilities iniziali, quindi la parte webview di un'app ibrida viene catturata come se fosse ancora nativa (solo il servizio WebdriverIO segue i cambi di contesto).

Provalo con `pnpm demo:selenium:mobile` (JavaScript) o `pnpm demo:python:mobile` (Python), eseguiti dalla root di un checkout compilato del repository devtools (passaggi di configurazione in [Eseguire un esempio](/docs/devtools/mobile#running-an-example)). `DEVTOOLS_MOBILE_PLATFORM=ios` esegue lo spec iOS, e `DEVTOOLS_MOBILE=web` pilota il browser del dispositivo. I prerequisiti sono in [`examples/MOBILE.md`](https://github.com/webdriverio/devtools/blob/main/examples/MOBILE.md); vedi la [pagina Mobile Testing](/docs/devtools/mobile) per il riferimento mobile completo. La rete di un'app nativa viene catturata quando la sessione imposta `appium:intercept: true` e Appium esegue il plugin appium-interceptor; vedi [Rete delle app native](/docs/devtools/mobile#native-app-network).

## Limitazioni {#limitations}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| Limitazione | Dettaglio |
|-----------|--------|
| Rerun dei singoli step di Cucumber | Il filtro `--name` di Cucumber individua gli scenari, non i singoli step Gherkin. Il rerun per step della dashboard è disabilitato con Cucumber. |
| Avvertenza sulla modalità headless | `headless: true` inietta `--headless=old`; `--headless=new` produce fotogrammi CDP completamente neri nello screencast. |
| Viewport iniziale | L'iframe dello snapshot della dashboard usa 1280×800 finché la prima navigazione non è completata e il collector lato browser non riporta il viewport reale. |
| Worker paralleli | I processi worker di Jest/Vitest caricano ciascuno il plugin e riportano come esecuzione separata, quindi la dashboard mantiene solo lo stato dell'ultimo worker. Esegui in serie (`--runInBand`) per un'unica esecuzione nella dashboard. |
| Safari in modalità live | Safari consegna l'input sintetizzato solo alla finestra in primo piano e segnala comunque un successo, quindi l'input inviato mentre un'altra finestra è in primo piano non raggiunge nulla. Su Safari il plugin apre la dashboard dietro il browser e porta in primo piano la finestra della sessione prima di ogni click su un elemento, input da tastiera, clear o submit. La modalità trace non apre finestre e non è interessata. |

</TabItem>
<TabItem value="python" label="Python">

| Limitazione | Dettaglio |
|-----------|--------|
| Nessuno screenshot, video o allegato Allure per test | Gli **archivi trace** per test sono supportati (`--devtools-trace-granularity test`), ma le opzioni `screenshot` e `video` per test dell'adapter JavaScript e il suo allegato inline `allure-js-commons` non hanno equivalente in Python: gli artefatti sono gli archivi. |
| La conservazione basata sui retry degrada | `retain-on-first-failure`, `on-first-retry`, `on-all-retries` e `retain-on-failure-and-retries` sono accettati ma si comportano esattamente come `retain-on-failure`: nulla di ciò che viene trasmesso riporta un numero di tentativo, quindi un test ripetuto sovrascrive il proprio esito precedente. Il backend registra questo degrado. |
| Node è richiesto in ogni modalità | Il backend è un'applicazione Node: serve il collector della pagina, trasporta il flusso di eventi e costruisce l'archivio trace, quindi Node.js 22.23.4+, 24.22.1+ o 26.15.1+ deve essere presente anche in modalità trace, dove non si apre alcuna finestra. L'adapter lo trova o lo avvia per te. |
| Le opzioni del browser sono a tuo carico | Non esiste un'opzione `headless`; configura Chrome tramite l'oggetto `Options` di selenium come faresti normalmente. |
| Il video in modalità live richiede ffmpeg | Senza `ffmpeg` nel `PATH` la codifica del `.webm` viene saltata con un avviso anziché un errore. La modalità trace non ne codifica alcuno, perché i suoi fotogrammi vanno nella filmstrip, quindi non richiede mai ffmpeg. |

</TabItem>
</Tabs>