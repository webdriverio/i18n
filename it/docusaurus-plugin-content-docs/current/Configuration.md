---
id: configuration
title: Configurazione
description: "Consulta tutte le opzioni di configurazione per WebDriver, WebdriverIO standalone e il testrunner WDIO, inclusi tutti gli hook del testrunner."
---

In base al [tipo di configurazione](/docs/setuptypes) (ad es. utilizzando i binding del protocollo grezzo, WebdriverIO come pacchetto standalone o il testrunner WDIO) è disponibile un diverso insieme di opzioni per controllare l'ambiente.

## Opzioni WebDriver {#webdriver-options}

Le seguenti opzioni sono definite quando si utilizza il pacchetto di protocollo [`webdriver`](https://www.npmjs.com/package/webdriver):

### protocol {#protocol}

<Option type="String" default="http">

Protocollo da utilizzare per comunicare con il server del driver.

</Option>

### hostname {#hostname}

<Option type="String" default="0.0.0.0">

Host del tuo server del driver.

</Option>

### port {#port}

<Option type="Number" default="undefined">

Porta su cui si trova il tuo server del driver.

</Option>

### path {#path}

<Option type="String" default="/">

Percorso dell'endpoint del server del driver.

</Option>

### queryParams {#queryparams}

<Option type="Object" default="undefined">

Parametri di query che vengono propagati al server del driver.

</Option>

### user {#user}

<Option type="String" default="undefined">

Il nome utente del tuo servizio cloud (funziona solo per account [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) o [TestMu AI](https://www.testmuai.com/)). Se impostato, WebdriverIO configurerà automaticamente le opzioni di connessione per te. Se non utilizzi un provider cloud, può essere usato per autenticarsi con qualsiasi altro backend WebDriver.

</Option>

### key {#key}

<Option type="String" default="undefined">

La chiave di accesso o chiave segreta del tuo servizio cloud (funziona solo per account [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) o [TestMu AI](https://www.testmuai.com/)). Se impostata, WebdriverIO configurerà automaticamente le opzioni di connessione per te. Se non utilizzi un provider cloud, può essere usata per autenticarsi con qualsiasi altro backend WebDriver.

</Option>

### capabilities {#capabilities}

<Option type="Object" default="null">

Definisce le capability che vuoi eseguire nella tua sessione WebDriver. Consulta il [Protocollo WebDriver](https://w3c.github.io/webdriver/#capabilities) per maggiori dettagli.

Oltre alle capability basate su WebDriver, puoi applicare opzioni specifiche del browser e del fornitore che consentono una configurazione più approfondita del browser o dispositivo remoto. Queste sono documentate nella documentazione del rispettivo fornitore, ad es.:

- `goog:chromeOptions`: per [Google Chrome](https://chromedriver.chromium.org/capabilities#h.p_ID_106)
- `moz:firefoxOptions`: per [Mozilla Firefox](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html)
- `ms:edgeOptions`: per [Microsoft Edge](https://docs.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options#using-the-edgeoptions-class)
- `sauce:options`: per [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#desktop-and-mobile-capabilities-sauce-specific--optional)
- `bstack:options`: per [BrowserStack](https://www.browserstack.com/automate/capabilities?tag=selenium-4#)
- `selenoid:options`: per [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)

Inoltre, uno strumento utile è l'[Automated Test Configurator](https://docs.saucelabs.com/basics/platform-configurator/) di Sauce Labs, che ti aiuta a creare questo oggetto selezionando con pochi clic le capability desiderate.

</Option>
**Esempio:**

```js
{
    browserName: 'chrome', // opzioni: `chrome`, `edge`, `firefox`, `safari`
    browserVersion: '27.0', // versione del browser
    platformName: 'Windows 10' // piattaforma del sistema operativo
}
```

Se esegui test web o nativi su dispositivi mobili, `capabilities` differisce dal protocollo WebDriver. Consulta la [documentazione di Appium](https://appium.io/docs/en/latest/guides/caps/) per maggiori dettagli.

### logLevel {#loglevel}

<Option type="String" default="info" values="trace | debug | info | warn | error | silent">

Livello di dettaglio dei log.

</Option>

### outputDir {#outputdir}

<Option type="String" default="null">

Directory in cui salvare tutti i file di log del testrunner (inclusi i log dei reporter e i log di `wdio`). Se non impostata, tutti i log vengono inviati a `stdout`. Poiché la maggior parte dei reporter è progettata per scrivere su `stdout`, si consiglia di utilizzare questa opzione solo per reporter specifici per cui ha più senso scrivere il report in un file (come ad esempio il reporter `junit`).

Quando si esegue in modalità standalone, l'unico log generato da WebdriverIO sarà il log di `wdio`.

</Option>

### connectionRetryTimeout {#connectionretrytimeout}

<Option type="Number" default="120000">

Timeout per qualsiasi richiesta WebDriver verso un driver o una grid.

</Option>

### connectionRetryCount {#connectionretrycount}

<Option type="Number" default="3">

Numero massimo di tentativi di richiesta al server WebDriver. Vengono ritentati gli errori di rete, i codici di stato HTTP ritentabili e `unknown error`. La maggior parte degli errori W3C ben formati, come `session not created` o `timeout`, non vengono ritentati.

</Option>

### bidiResponseTimeout {#bidiresponsetimeout}

<Option type="Number" default="180000">

Timeout (in ms) entro cui un comando WebDriver Bidi deve ricevere una risposta dal browser. Aumentalo se esegui comandi, ad es. [`execute`](/docs/api/browser/execute), che legittimamente richiedono più tempo del valore predefinito per essere risolti, altrimenti WebdriverIO smette di attendere prima che il browser abbia finito.

`execute` si interrompe anche al timeout `script` della sessione (30 secondi per impostazione predefinita, vedi [`setTimeout`](/docs/api/browser/setTimeout)). Per un timeout `script` più lungo di `bidiResponseTimeout`, aumentali entrambi.

</Option>

### bidiConnectTimeout {#bidiconnecttimeout}

<Option type="Number" default="10000">

Timeout (in ms) entro cui il browser deve accettare la connessione WebDriver Bidi. Superato questo tempo, la sessione prosegue con WebDriver Classic e i comandi esclusivamente Bidi, come [`mock`](/docs/api/browser/mock), falliscono. Aumentalo se un browser occupato all'avvio, ad es. più browser che si avviano contemporaneamente su un runner CI, accetta la connessione in ritardo. Lo stesso timeout limita il controllo del server WebDriver Bidi in una sessione browser di Appium: quando il server non risponde, la sessione prosegue con WebDriver Classic e registra un avviso.

Questa opzione si applica alle sessioni in Node.js. In un browser, ad esempio con il [browser runner](/docs/runner#browser-runner), la connessione attende finché non si apre o fallisce.

</Option>

### agent {#agent}

<Option type="Object" default={`{
    http: new http.Agent({ keepAlive: true }),
    https: new https.Agent({ keepAlive: true })
}`}>

Consente di utilizzare un [agent](https://www.npmjs.com/package/got#agent)` http`/`https`/`http2` personalizzato per effettuare le richieste.

</Option>

### headers {#headers}

<Option type="Object" default={`{}`}>

Specifica `headers` personalizzati da passare in ogni richiesta WebDriver. Se la tua Selenium Grid richiede l'autenticazione Basic, consigliamo di passare un header `Authorization` tramite questa opzione per autenticare le tue richieste WebDriver, ad es.:

```ts wdio.conf.ts
import { Buffer } from 'buffer';
// Legge nome utente e password dalle variabili d'ambiente
const username = process.env.SELENIUM_GRID_USERNAME;
const password = process.env.SELENIUM_GRID_PASSWORD;

// Combina nome utente e password con i due punti come separatore
const credentials = `${username}:${password}`;
// Codifica le credenziali in Base64
const encodedCredentials = Buffer.from(credentials).toString('base64');

export const config: WebdriverIO.Config = {
    // ...
    headers: {
        Authorization: `Basic ${encodedCredentials}`
    }
    // ...
}
```

</Option>

### transformRequest {#transformrequest}

<Option type="(RequestOptions) => RequestOptions" default="none">

Funzione che intercetta le [opzioni della richiesta HTTP](https://github.com/sindresorhus/got#options) prima che venga effettuata una richiesta WebDriver

</Option>

### transformResponse {#transformresponse}

<Option type="(Response, RequestOptions) => Response" default="none">

Funzione che intercetta gli oggetti di risposta HTTP dopo l'arrivo di una risposta WebDriver. Alla funzione vengono passati l'oggetto di risposta originale come primo argomento e le corrispondenti `RequestOptions` come secondo argomento.

</Option>

### strictSSL {#strictssl}

<Option type="Boolean" default="true">

Indica se è richiesto o meno che il certificato SSL sia valido.

</Option>

### enableDirectConnect {#enabledirectconnect}

<Option type="Boolean" default="true">

Indica se abilitare la [funzionalità di connessione diretta di Appium](https://appiumpro.com/editions/86-connecting-directly-to-appium-hosts-in-distributed-environments).
Non ha alcun effetto se la risposta non contiene le chiavi appropriate mentre il flag è abilitato.

</Option>

### cacheDir {#cachedir}

<Option type="String" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

Il percorso della radice della directory di cache. Questa directory viene utilizzata per memorizzare tutti i driver scaricati durante il tentativo di avviare una sessione.

</Option>

### maskingPatterns {#maskingpatterns}

<Option type="String" default="undefined">

Per un logging più sicuro, le espressioni regolari impostate con `maskingPatterns` possono offuscare le informazioni sensibili nei log.
 - Il formato della stringa è un'espressione regolare con o senza flag (ad es. `/.../i`), separata da virgole in caso di più espressioni regolari.
 - Per maggiori dettagli sui masking pattern, consulta la [sezione Masking Patterns nel README di WDIO Logger](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns).

</Option>
**Esempio:**

```js
{
    maskingPatterns: '/--key=([^ ]*)/i,/RESULT (.*)/'
}
```

## WebdriverIO {#webdriverio}

Le seguenti opzioni (incluse quelle elencate sopra) possono essere utilizzate con WebdriverIO in modalità standalone:

### automationProtocol {#automationprotocol}

<Option type="String" default="webdriver">

Definisce il protocollo che vuoi utilizzare per l'automazione del browser. Attualmente è supportato solo [`webdriver`](https://www.npmjs.com/package/webdriver), poiché è la principale tecnologia di automazione del browser utilizzata da WebdriverIO.

Se vuoi automatizzare il browser utilizzando una tecnologia di automazione diversa, assicurati di impostare questa proprietà su un percorso che si risolve in un modulo conforme alla seguente interfaccia:

```ts
import type { Capabilities } from '@wdio/types';
import type { Client, AttachOptions } from 'webdriver';

export default class YourAutomationLibrary {
    /**
     * Avvia una sessione di automazione e restituisce una [monade](https://github.com/webdriverio/webdriverio/blob/940cd30939864bdbdacb2e94ee6e8ada9b1cc74c/packages/wdio-utils/src/monad.ts) WebdriverIO
     * con i rispettivi comandi di automazione. Vedi il pacchetto [webdriver](https://www.npmjs.com/package/webdriver)
     * come implementazione di riferimento
     *
     * @param {Capabilities.RemoteConfig} options opzioni di WebdriverIO
     * @param {Function} hook che consente di modificare il client prima che venga restituito dalla funzione
     * @param {PropertyDescriptorMap} userPrototype consente all'utente di aggiungere comandi di protocollo personalizzati
     * @param {Function} customCommandWrapper consente di modificare l'esecuzione dei comandi
     * @returns un'istanza client compatibile con WebdriverIO
     */
    static newSession(
        options: Capabilities.RemoteConfig,
        modifier?: (...args: any[]) => any,
        userPrototype?: PropertyDescriptorMap,
        customCommandWrapper?: (...args: any[]) => any
    ): Promise<Client>;

    /**
     * consente all'utente di collegarsi a sessioni esistenti
     * @optional
     */
    static attachToSession(
        options?: AttachOptions,
        modifier?: (...args: any[]) => any, userPrototype?: {},
        commandWrapper?: (...args: any[]) => any
    ): Client;

    /**
     * Modifica l'id di sessione dell'istanza e le capability del browser per la nuova sessione
     * direttamente nell'oggetto browser passato
     *
     * @optional
     * @param   {object} instance  l'oggetto ottenuto da una nuova sessione del browser.
     * @returns {string}           il nuovo id di sessione del browser
     */
    static reloadSession(
        instance: Client,
        newCapabilities?: WebdriverIO.Capabilitie
    ): Promise<string>;
}
```

</Option>

### baseUrl {#baseurl}

<Option type="String" default="null">

Abbrevia le chiamate al comando `url` impostando un URL di base.
- Se il tuo parametro `url` inizia con `/`, allora viene anteposto `baseUrl` (escluso il percorso di `baseUrl`, se presente).
- Se il tuo parametro `url` non inizia con uno schema o con `/` (come `some/path`), allora viene anteposto direttamente l'intero `baseUrl`.

</Option>

### waitforTimeout {#waitfortimeout}

<Option type="Number" default="5000">

Timeout predefinito per tutti i comandi `waitFor*`. (Nota la `f` minuscola nel nome dell'opzione.) Questo timeout influisce __solo__ sui comandi che iniziano con `waitFor*` e sul loro tempo di attesa predefinito.

Per aumentare il timeout di un _test_, consulta la documentazione del framework.

</Option>

### waitforInterval {#waitforinterval}

<Option type="Number" default="100">

Intervallo predefinito con cui tutti i comandi `waitFor*` verificano se uno stato atteso (ad es. la visibilità) è cambiato.

</Option>

### strictSelectors {#strictselectors}

<Option type="Boolean" default="true">

Fa sì che il comando [`$`](/docs/api/browser/$) generi un `StrictSelectorError` quando il selettore fornito corrisponde a più di un elemento, invece di utilizzare silenziosamente la prima corrispondenza. `$$` non è interessato.

Puoi disattivarlo per una singola query passando `{ strict: false }` come secondo argomento, ad es. `$('button', { strict: false })`.

Consulta la guida ai [Selettori](/docs/selectors#strict-mode) per i dettagli.

</Option>

### maxSpyCollectedBodySize {#maxspycollectedbodysize}

<Option type="Number" default="10485760 (10MB)">

Dimensione massima del corpo della risposta (in byte) che può essere restituita quando si utilizza il comando [`mock`](/docs/api/browser/mock). Usa `0` per disabilitare la raccolta dei dati del payload intercettato.

</Option>

### region {#region}

<Option type="String" default="us" values="us | eu | us-west-1 | eu-central-1 | us-east-4 | asia-south-2 | staging">

Se esegui su Sauce Labs, puoi scegliere di eseguire i test tra diversi data center.
Usa gli identificativi brevi delle regioni `us` (predefinito, corrisponde a `us-west-1`) o `eu` (corrisponde a `eu-central-1`), oppure direttamente i nomi completi delle regioni.

__Nota:__ Questo ha effetto solo se fornisci le opzioni `user` e `key` collegate al tuo account Sauce Labs.

</Option>
*(solo per vm e/o em/simulatori, eccetto `us-east-4` e `asia-south-2` che ospitano solo dispositivi reali)*

## Opzioni del Testrunner {#testrunner-options}

Le seguenti opzioni (incluse quelle elencate sopra) sono definite solo per l'esecuzione di WebdriverIO con il testrunner WDIO:

### specs {#specs}

<Option type="(String | String[])[]" default="[]">

Definisce gli spec per l'esecuzione dei test. Puoi specificare un pattern glob per individuare più file contemporaneamente oppure racchiudere un glob o un insieme di percorsi in un array per eseguirli all'interno di un unico processo worker. Tutti i percorsi sono considerati relativi al percorso del file di configurazione.

</Option>

### exclude {#exclude}

<Option type="String[]" default="[]">

Esclude gli spec dall'esecuzione dei test. Tutti i percorsi sono considerati relativi al percorso del file di configurazione.

</Option>

### suites {#suites}

<Option type="Object" default={`{}`}>

Un oggetto che descrive varie suite, che puoi poi specificare con l'opzione `--suite` della CLI `wdio`.

</Option>

### capabilities {#capabilities-1}

<Option type="Object|Object[]" default={`[{ 'wdio:maxInstances': 5, browserName: 'firefox' }]`}>

Uguale alla sezione `capabilities` descritta sopra, con la differenza che è possibile specificare un oggetto [multi-remote](/docs/multiremote) oppure più sessioni WebDriver in un array per l'esecuzione parallela.

Puoi applicare le stesse capability specifiche del fornitore e del browser definite [sopra](/docs/configuration#capabilities).

</Option>

### maxInstances {#maxinstances}

<Option type="Number" default="100">

Numero massimo totale di worker eseguiti in parallelo.

__Nota:__ può essere un numero alto come `100` quando i test vengono eseguiti presso fornitori esterni come le macchine di Sauce Labs. Lì, i test non vengono eseguiti su un'unica macchina, ma su più VM. Se i test devono essere eseguiti su una macchina di sviluppo locale, usa un numero più ragionevole, come `3`, `4` o `5`. In sostanza, questo è il numero di browser che verranno avviati contemporaneamente ed eseguiranno i tuoi test nello stesso momento, quindi dipende da quanta RAM ha la tua macchina e da quante altre app sono in esecuzione su di essa.

Puoi anche applicare `maxInstances` all'interno dei tuoi oggetti capability utilizzando la capability `wdio:maxInstances`. Questo limiterà il numero di sessioni parallele per quella specifica capability.

</Option>

### maxInstancesPerCapability {#maxinstancespercapability}

<Option type="Number" default="100">

Numero massimo totale di worker eseguiti in parallelo per capability.

</Option>

### injectGlobals {#injectglobals}

<Option type="Boolean" default="true">

Inserisce le variabili globali di WebdriverIO (ad es. `browser`, `$` e `$$`) nell'ambiente globale.
Se impostato su `false`, dovresti importarle da `@wdio/globals`, ad es.:

```ts
import { browser, $, $$, expect } from '@wdio/globals'
```

Nota: WebdriverIO non gestisce l'iniezione delle variabili globali specifiche del framework di test.

</Option>

### bail {#bail}

<Option type="Number" default="0 (don't bail; run all tests)">

Se vuoi che l'esecuzione dei test si interrompa dopo un numero specifico di test falliti, usa `bail`.
(Il valore predefinito è `0`, che esegue tutti i test in ogni caso.) **Nota:** In questo contesto, per test si intendono tutti i test all'interno di un singolo file spec (quando si usa Mocha o Jasmine) o tutti gli step all'interno di un file feature (quando si usa Cucumber). Se vuoi controllare il comportamento di bail all'interno dei test di un singolo file, dai un'occhiata alle opzioni del [framework](frameworks) disponibili.

</Option>

### globalTimeout {#globaltimeout}

<Option type="Number" default="0 (no limit)">

Tempo massimo in millisecondi che l'esecuzione dei test può richiedere. Il tempo viene conteggiato dal momento in cui inizia il primo file spec, quindi `onPrepare` e la configurazione del driver non vengono conteggiati.

Allo scadere del tempo, WebdriverIO non avvia ulteriori file spec, termina le sessioni WebDriver di quelli in esecuzione, arresta i relativi worker, esegue gli hook `onComplete` ed esce con codice `1`. I file spec interrotti vengono segnalati come falliti e non vengono ritentati. Impostalo qualche minuto al di sotto del timeout del tuo job CI, in modo che i reporter che generano il report in `onComplete`, ad es. il reporter Allure, riescano ancora a scriverlo prima che il job CI venga terminato. Viene ignorato in modalità watch.

Un worker che viene arrestato ha 5 secondi per completare i suoi hook e reporter. Un file spec in attesa del browser fallisce al comando successivo e segnala tale errore. Un file spec che non è in attesa del browser, ad es. durante un lungo `browser.pause()`, viene interrotto come con `Ctrl+C` e i suoi reporter potrebbero non aver scritto un report per esso. L'arresto dell'esecuzione può richiedere fino a 15 secondi, quindi lascia un margine anche per questo.

Con un framework che esegue autonomamente i file spec, ad es. `vitest`, WebdriverIO annulla l'esecuzione del framework allo scadere del tempo. I test non completati non vengono segnalati come falliti, ma l'esecuzione termina comunque con codice `1`.

```ts
export const config: WebdriverIO.Config = {
    // ...
    // il job CI viene terminato dopo 60 minuti, lascia 5 minuti per il reporting
    globalTimeout: 55 * 60 * 1000,
}
```

Puoi anche passarlo dalla riga di comando: `npx wdio run wdio.conf.ts --globalTimeout 3300000`.

</Option>

### specFileRetries {#specfileretries}

<Option type="Number" default="0">

Il numero di volte in cui ritentare un intero file spec quando fallisce nel suo complesso.

</Option>

### specFileRetriesDelay {#specfileretriesdelay}

<Option type="Number" default="0">

Ritardo in secondi tra i tentativi di riesecuzione del file spec

</Option>

### specFileRetriesDeferred {#specfileretriesdeferred}

<Option type="Boolean" default="true">

Indica se i file spec da ritentare devono essere rieseguiti immediatamente o rimandati alla fine della coda.

</Option>

### groupLogsByTestSpec {#grouplogsbytestspec}

<Option type="Boolean" default="false">

Sceglie la modalità di visualizzazione dell'output dei log.

Se impostato su `false`, i log dei diversi file di test verranno stampati in tempo reale. Tieni presente che ciò può causare la mescolanza degli output dei log di file diversi durante l'esecuzione in parallelo.

Se impostato su `true`, gli output dei log verranno raggruppati per Test Spec e stampati solo al completamento del Test Spec.

Per impostazione predefinita è impostato su `false`, quindi i log vengono stampati in tempo reale.

</Option>

### autoAssertOnTestEnd {#autoassertontestend}

<Option type="Boolean" default="true">

Controlla se WebdriverIO verifica automaticamente tutte le soft assertion alla fine di ogni test. Se impostato su `true`, tutte le soft assertion accumulate verranno verificate automaticamente e faranno fallire il test se una qualsiasi asserzione è fallita. Se impostato su `false`, devi chiamare `expect.assertSoftFailures()` per verificare le soft assertion.

</Option>

### services {#services}

<Option type="String[]|Object[]" default="[]">

I servizi si occupano di un compito specifico di cui non vuoi occuparti. Migliorano la configurazione dei tuoi test quasi senza alcuno sforzo.

</Option>

### snapshots {#snapshots}

<Option type="(String | [String, Object] | Object)[]" default="[]">

Provider di selettori che `wdio session` utilizza per costruire i selettori degli elementi. Il test runner non legge questa opzione. I candidati dei provider hanno precedenza su quelli integrati. Una voce è una delle seguenti:

- un percorso di file, relativo al file di configurazione, ad es. `'./selectors/e2e.mjs'`;
- un nome di pacchetto, che carica `<package>/selector-provider`, oppure l'export predefinito del pacchetto quando non dispone di tale export. Un nome semplice come `'e2e-tools'` prova prima `@wdio/e2e-tools-service/selector-provider` e `wdio-e2e-tools-service/selector-provider`;
- una tupla `[path, options]`, ad es. `['./selectors/e2e.mjs', { attribute: 'data-e2e' }]`. Un export predefinito che è una funzione viene chiamato con le opzioni e restituisce un provider o un array di provider;
- un oggetto provider inline, `{ name, attributes?, candidates?, locator? }`.

Anche i [`services`](#services) vengono controllati per la presenza di un export `<package>/selector-provider` e vengono ignorati quando non ne hanno uno.

`candidates` e `locator` vengono eseguiti nella pagina, quindi devono essere autonomi: nessuna closure su variabili esterne e nessun import. I metodi generatori e i metodi con nomi calcolati vengono rifiutati all'apertura della sessione. Una funzione `candidates` può restituire una promise; una che impiega più di 2 secondi non fornisce alcun candidato.

Un selettore `name:arg` viene risolto tramite il `locator` del provider attraverso `custom$`, quindi solo un provider con un `locator` accetta quella forma. Ogni altro selettore restituito da una funzione `candidates` deve essere un CSS che corrisponde esattamente a un elemento; la pagina lo verifica con `querySelectorAll`, quindi i selettori WebdriverIO come `aria/Save` o XPath vengono scartati. Restituiscili invece tramite `name:arg` e un `locator`. I nomi dei provider devono essere univoci tra `snapshots`, `services` e `--selector-provider`.

```js
snapshots: [
    'e2e-tools',
    ['./selectors/ui5.mjs', { attribute: 'data-ui5' }],
    { name: 'e2e', attributes: ['data-e2e'] }
]
```

</Option>

### framework {#framework}

<Option type="String" default="mocha" values="mocha | jasmine | cucumber | vitest">

Definisce il framework di test che verrà utilizzato dal testrunner WDIO.

</Option>

### mochaOpts, jasmineOpts e cucumberOpts {#mochaopts-jasmineopts-and-cucumberopts}

<Option type="Object" default={`{ timeout: 10000 }`}>

Opzioni specifiche relative al framework. Consulta la documentazione dell'adapter del framework per sapere quali opzioni sono disponibili. Maggiori informazioni in [Framework](frameworks). Con Vitest, la chiave è [`vitestOpts`](./VitestFramework.md#configuration).

</Option>

### cucumberFeaturesWithLineNumbers {#cucumberfeatureswithlinenumbers}

<Option type="String[]" default="[]">

Elenco di feature Cucumber con numeri di riga (quando [si utilizza il framework Cucumber](./Frameworks.md#using-cucumber)).

</Option>

### reporters {#reporters}

<Option type="String[]|Object[]" default="[]">

Elenco dei reporter da utilizzare. Un reporter può essere una stringa oppure un array del tipo
`['reporterName', { /* reporter options */}]` in cui il primo elemento è una stringa con il nome del reporter e il secondo elemento un oggetto con le opzioni del reporter.

</Option>
Esempio:

```js
reporters: [
    'dot',
    'spec'
    ['junit', {
        outputDir: `${__dirname}/reports`,
        otherOption: 'foobar'
    }]
]
```

### reporterSyncInterval {#reportersyncinterval}

<Option type="Number" default="100 (ms)">

Determina l'intervallo con cui i reporter devono verificare se sono sincronizzati, nel caso in cui riportino i loro log in modo asincrono (ad es. se i log vengono inviati a un fornitore di terze parti).

</Option>

### reporterSyncTimeout {#reportersynctimeout}

<Option type="Number" default="5000 (ms)">

Determina il tempo massimo a disposizione dei reporter per completare il caricamento di tutti i loro log prima che il testrunner generi un errore.

</Option>

### execArgv {#execargv}

<Option type="String[]" default="null">

Argomenti di Node da specificare all'avvio dei processi figli.

</Option>

### cpuProf {#cpuprof}

<Option type="Boolean" default="false">

Abilita il profiling della CPU per il processo worker. Il profilo verrà generato automaticamente alla chiusura del processo worker.

</Option>

### heapProf {#heapprof}

<Option type="Boolean" default="false">

Abilita il profiling dell'heap per il processo worker. Lo snapshot verrà generato automaticamente alla chiusura del processo worker (utilizza il sampling heap profiler).

</Option>

### profileOutputDir {#profileoutputdir}

<Option type="String" default="./profiles">

Directory in cui verranno salvati i profili CPU (`.cpuprofile`) e i profili heap (`.heapprofile`).

</Option>

### filesToWatch {#filestowatch}

<Option type="String[]" default="[]">

Un elenco di pattern di stringhe con supporto glob che indicano al testrunner di monitorare anche altri file, ad es. i file dell'applicazione, quando viene eseguito con il flag `--watch`. Per impostazione predefinita, il testrunner monitora già tutti i file spec.

</Option>

### updateSnapshots {#updatesnapshots}

<Option type="'new' | 'all' | 'none'" default="'none' when the CI environment variable is nonempty, otherwise 'new'">

Questa opzione controlla come le asserzioni gestiscono gli snapshot mancanti o modificati, inclusi gli snapshot inline.

- `'new'` aggiunge gli snapshot mancanti. Una mancata corrispondenza con uno snapshot esistente fa fallire l'asserzione.
- `'all'` aggiunge gli snapshot mancanti e aggiorna quelli non corrispondenti.
- `'none'` lascia invariati gli snapshot. Uno snapshot mancante o non corrispondente fa fallire l'asserzione.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    updateSnapshots: 'none'
}
```

Per aggiornare intenzionalmente gli snapshot, esegui `wdio run wdio.conf.ts --updateSnapshots all` (oppure `-s all`). Passare `-s` senza un valore seleziona `'all'`.

</Option>

### resolveSnapshotPath {#resolvesnapshotpath}

<Option type="(testPath: string, snapExtension: string) => string" default="stores snapshot files in __snapshots__ directory next to test file">

Sovrascrive il percorso predefinito degli snapshot. Ad esempio, per salvare gli snapshot accanto ai file di test.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    resolveSnapshotPath: (testPath, snapExtension) => testPath + snapExtension,
}
```

</Option>

### tsConfigPath {#tsconfigpath}

<Option type="String" default="null">

WDIO utilizza `tsx` per compilare i file TypeScript. Il tuo TSConfig viene rilevato automaticamente dalla directory di lavoro corrente, ma puoi specificare un percorso personalizzato qui o impostando la variabile d'ambiente TSX_TSCONFIG_PATH.

Consulta la documentazione di `tsx`: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path

</Option>

### displayServerEnabled {#displayserverenabled}

<Option type="Boolean" default="true">

Avvia un display virtuale per l'esecuzione su Linux quando né `DISPLAY` né `WAYLAND_DISPLAY` sono impostati. Impostalo su `false` quando esegui in modalità headless o solo su un servizio cloud o una grid remota. Controlla solo se viene avviato un display server: con solo `WAYLAND_DISPLAY` impostato, il testrunner imposta comunque `XDG_SESSION_TYPE`, `GDK_BACKEND` e `ELECTRON_OZONE_PLATFORM_HINT` su `wayland` per l'esecuzione. Consulta [Headless e display server](/docs/headless-and-display-servers).

</Option>

### displayServer {#displayserver}

<Option type="String" default="auto" values="auto | wayland | xvfb">

Quale display server avviare. `auto` prova Weston e ripiega su Xvfb quando Weston non è presente o non si avvia. `wayland` e `xvfb` provano solo quel server.

</Option>

### displayServerAutoInstall {#displayserverautoinstall}

<Option type="Boolean" default="false">

Installa un display server mancante con il gestore di pacchetti di sistema quando nessuno di quelli installati si avvia.

</Option>

### displayServerAutoInstallMode {#displayserverautoinstallmode}

<Option type="String" default="sudo" values="root | sudo">

Come viene eseguita l'installazione integrata: `root` installa solo quando viene eseguito come root, `sudo` utilizza `sudo -n` non interattivo quando non si è root, oppure installa senza di esso quando `sudo` non è installato.

</Option>

### displayServerAutoInstallCommand {#displayserverautoinstallcommand}

<Option type="String | String[]">

Un comando da eseguire al posto dell'installazione integrata, così com'è e senza `sudo`. Viene eseguito solo con `displayServerAutoInstall: true`. Una stringa viene eseguita in una shell, un array viene eseguito senza shell. Con `auto`, viene eseguito prima per Weston, e di nuovo per Xvfb solo se Weston non è ancora disponibile o non si avvia, e Xvfb è ancora mancante. Imposta `displayServer` sul server che installa per saltare il tentativo con l'altro server.

</Option>

### displayServerWidth {#displayserverwidth}

<Option type="Number" default="1920">

Larghezza dello schermo del display virtuale in pixel.

</Option>

### displayServerHeight {#displayserverheight}

<Option type="Number" default="1080">

Altezza dello schermo del display virtuale in pixel.

</Option>

### displayServerDepth {#displayserverdepth}

<Option type="Number" default="24">

Profondità di colore del display virtuale. Solo Xvfb.

</Option>

## Hook {#hooks}

Il testrunner WDIO ti consente di impostare degli hook da attivare in momenti specifici del ciclo di vita dei test. Ciò permette di eseguire azioni personalizzate (ad es. acquisire uno screenshot se un test fallisce).

Ogni hook riceve come parametro informazioni specifiche sul ciclo di vita (ad es. informazioni sulla suite di test o sul test). Scopri di più su tutte le proprietà degli hook nella [nostra configurazione di esempio](https://github.com/webdriverio/webdriverio/blob/master/examples/wdio.conf.js#L183-L326).

**Nota:** Alcuni hook (`onPrepare`, `onWorkerStart`, `onWorkerEnd` e `onComplete`) vengono eseguiti in un processo diverso e quindi non possono condividere dati globali con gli altri hook che risiedono nel processo worker.

**Errori che nessun test segnala:** con Jasmine e Cucumber, una promise che viene rifiutata quando nessun test o step è in esecuzione, prima che il worker termini (ad esempio un comando senza `await` nell'ultimo hook `afterEach`, o nell'hook `after`), fa fallire l'esecuzione e il worker la registra come `Unhandled promise rejection that no test reports`. Il worker prosegue, quindi i reporter scrivono comunque i loro report. Se un hook attende quella promise, il worker termina 60 secondi dopo la sua ultima attività, anche in questo caso con i suoi report. Un errore generato quando nessun test o step è in esecuzione (ad esempio in un timer) dopo l'avvio dei test termina immediatamente il worker, con i suoi report. Quando il worker termina in questo modo, gli hook non ancora eseguiti (ad esempio `after` o `afterSession`) non vengono eseguiti. Prima dell'avvio dei test (negli hook `beforeSession` e `before`, o durante l'avvio della sessione), un errore generato termina immediatamente il worker senza report, poiché nessun test è stato ancora eseguito, mentre una promise rifiutata segue le regole sopra descritte. Durante l'esecuzione dei test Mocha, Mocha gestisce autonomamente questi errori: ignora un rifiuto non gestito, e un errore generato dopo l'esecuzione termina il worker. Il browser runner (`runner: 'browser'`) non utilizza queste regole.

### onPrepare {#onprepare}

Viene eseguito una volta prima che tutti i worker vengano avviati.

Parametri:

- `config` (`object`): oggetto di configurazione di WebdriverIO
- `param` (`object[]`): elenco dei dettagli delle capability

### onWorkerStart {#onworkerstart}

Viene eseguito prima che venga generato un processo worker e può essere utilizzato per inizializzare un servizio specifico per quel worker, nonché per modificare gli ambienti di runtime in modo asincrono.

Parametri:

- `cid` (`string`): id della capability (ad es. 0-0)
- `caps` (`object`): contiene le capability per la sessione che verrà generata nel worker
- `specs` (`string[]`): spec da eseguire nel processo worker
- `args` (`object`): oggetto che verrà unito alla configurazione principale una volta inizializzato il worker
- `execArgv` (`string[]`): elenco di argomenti stringa passati al processo worker

### onWorkerEnd {#onworkerend}

Viene eseguito subito dopo la chiusura di un processo worker.

Parametri:

- `cid` (`string`): id della capability (ad es. 0-0)
- `exitCode` (`number`): 0 - successo, 1 - fallimento. Un worker terminato da un segnale riporta invece `128` + il numero del segnale, ad es. `139` per un `SIGSEGV`
- `specs` (`string[]`): spec da eseguire nel processo worker
- `retries` (`number`): numero di tentativi a livello di spec utilizzati come definito in [_"Aggiungere tentativi per singolo file spec"_](./Retry.md#add-retries-on-a-per-specfile-basis)
- `signal` (`string`): segnale che ha terminato il worker, ad es. `SIGSEGV`, oppure `null` se è terminato autonomamente

### beforeSession {#beforesession}

Viene eseguito subito prima dell'inizializzazione della sessione webdriver e del framework di test. Ti consente di manipolare le configurazioni in base alla capability o allo spec.

Parametri:

- `config` (`object`): oggetto di configurazione di WebdriverIO
- `caps` (`object`): contiene le capability per la sessione che verrà generata nel worker
- `specs` (`string[]`): spec da eseguire nel processo worker

### before {#before}

Viene eseguito prima dell'inizio dell'esecuzione dei test. A questo punto puoi accedere a tutte le variabili globali come `browser`. È il posto perfetto per definire comandi personalizzati.

Parametri:

- `caps` (`object`): contiene le capability per la sessione che verrà generata nel worker
- `specs` (`string[]`): spec da eseguire nel processo worker
- `browser` (`object`): istanza della sessione browser/dispositivo creata

### beforeSuite {#beforesuite}

Hook eseguito prima dell'inizio della suite (solo in Mocha/Jasmine)

Parametri:

- `suite` (`object`): dettagli della suite

### beforeHook {#beforehook}

Hook eseguito *prima* dell'inizio di un hook all'interno della suite (ad es. viene eseguito prima della chiamata a beforeEach in Mocha)

Parametri:

- `test` (`object`): dettagli del test
- `context` (`object`): contesto del test (rappresenta l'oggetto World in Cucumber)

### afterHook {#afterhook}

Hook eseguito *dopo* la fine di un hook all'interno della suite (ad es. viene eseguito dopo la chiamata a afterEach in Mocha)

Parametri:

- `test` (`object`): dettagli del test
- `context` (`object`): contesto del test (rappresenta l'oggetto World in Cucumber)
- `result` (`object`): risultato dell'hook (contiene le proprietà `error`, `result`, `duration`, `passed`, `retries`)

### beforeTest {#beforetest}

Funzione da eseguire prima di un test (solo in Mocha, Jasmine e Vitest).

Parametri:

- `test` (`object`): dettagli del test
- `context` (`object`): oggetto scope con cui è stato eseguito il test

In Mocha e Jasmine, generare un [`SevereServiceError`](./CustomServices.md#service-error-handling) in questo hook fa fallire il test: il suo corpo non viene eseguito, mentre `afterTest` viene comunque chiamato con l'errore.

### beforeCommand {#beforecommand}

Viene eseguito prima dell'esecuzione di un comando WebdriverIO. Per un comando su elemento, viene eseguito prima che WebdriverIO attenda l'elemento (vedi [Auto-waiting](./AutoWait.md)).

Parametri:

- `commandName` (`string`): nome del comando
- `args` (`*`): argomenti che il comando riceverebbe

### afterCommand {#aftercommand}

Viene eseguito dopo l'esecuzione di un comando WebdriverIO. Per un comando su elemento, viene eseguito dopo l'attesa dell'elemento. Quando WebdriverIO ritenta un comando su elemento (ad esempio dopo un elemento stale), l'hook riceve il risultato o l'errore dell'ultimo tentativo.

Parametri:

- `commandName` (`string`): nome del comando
- `args` (`*`): argomenti che il comando riceverebbe
- `result` (`*`): risultato del comando
- `error` (`Error`): oggetto errore, se presente

### afterTest {#aftertest}

Funzione da eseguire al termine di un test (in Mocha, Jasmine e Vitest). Viene eseguita anche dopo il timeout di un test. Con Mocha, il test successivo inizia dopo la fine di questo hook (Mocha lo attende fino a un ulteriore timeout del test, vedi [Timeout](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)).

Parametri:

- `test` (`object`): dettagli del test
- `context` (`object`): oggetto scope con cui è stato eseguito il test
- `result.error` (`Error`): oggetto errore nel caso in cui il test fallisca, altrimenti `undefined`
- `result.result` (`Any`): oggetto restituito dalla funzione di test
- `result.duration` (`Number`): durata del test
- `result.passed` (`Boolean`): true se il test è stato superato, altrimenti false
- `result.retries` (`Object`): informazioni sui tentativi relativi al singolo test come definito per [Mocha e Jasmine](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) e per [Cucumber](./Retry.md#rerunning-in-cucumber), ad es. `{ attempts: 0, limit: 0 }`, vedi
- `result` (`object`): risultato dell'hook (contiene le proprietà `error`, `result`, `duration`, `passed`, `retries`)

In Mocha e Jasmine, generare un [`SevereServiceError`](./CustomServices.md#service-error-handling) in questo hook fa fallire un test che è stato superato, ad es. se il browser ha registrato errori durante il test. Un test già fallito mantiene il proprio errore e un test saltato rimane saltato. Tutti gli hook `afterTest` vengono chiamati prima che il test venga fatto fallire, quindi ricevono comunque `result.passed` come `true`.

### afterSuite {#aftersuite}

Hook eseguito dopo la fine della suite (solo in Mocha/Jasmine)

Parametri:

- `suite` (`object`): dettagli della suite

### after {#after}

Viene eseguito dopo che tutti i test sono terminati. Hai ancora accesso a tutte le variabili globali del test.

Parametri:

- `result` (`number`): 0 - test superato, 1 - test fallito
- `caps` (`object`): contiene le capability per la sessione che verrà generata nel worker
- `specs` (`string[]`): spec da eseguire nel processo worker

### afterSession {#aftersession}

Viene eseguito subito dopo la chiusura della sessione webdriver.

Parametri:

- `config` (`object`): oggetto di configurazione di WebdriverIO
- `caps` (`object`): contiene le capability per la sessione che verrà generata nel worker
- `specs` (`string[]`): spec da eseguire nel processo worker

### onComplete {#oncomplete}

Viene eseguito dopo che tutti i worker sono stati chiusi e il processo sta per terminare. Un errore generato nell'hook onComplete farà fallire l'esecuzione dei test.

Parametri:

- `exitCode` (`number`): 0 - successo, 1 - fallimento
- `config` (`object`): oggetto di configurazione di WebdriverIO
- `caps` (`object`): contiene le capability per la sessione che verrà generata nel worker
- `result` (`object`): oggetto dei risultati contenente i risultati dei test

### onReload {#onreload}

Viene eseguito quando avviene un refresh.

Parametri:

- `oldSessionId` (`string`): ID della vecchia sessione
- `newSessionId` (`string`): ID della nuova sessione

### beforeFeature {#beforefeature}

Viene eseguito prima di una Feature di Cucumber.

Parametri:

- `uri` (`string`): percorso del file feature
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): oggetto feature di Cucumber

### afterFeature {#afterfeature}

Viene eseguito dopo una Feature di Cucumber.

Parametri:

- `uri` (`string`): percorso del file feature
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): oggetto feature di Cucumber

### beforeScenario {#beforescenario}

Viene eseguito prima di uno Scenario di Cucumber.

Parametri:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): oggetto world contenente informazioni sul pickle e sullo step di test
- `context` (`object`): oggetto World di Cucumber

### afterScenario {#afterscenario}

Viene eseguito dopo uno Scenario di Cucumber.

Parametri:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): oggetto world contenente informazioni sul pickle e sullo step di test
- `result` (`object`): oggetto dei risultati contenente i risultati dello scenario
- `result.passed` (`boolean`): true se lo scenario è stato superato
- `result.error` (`string`): stack dell'errore se lo scenario è fallito
- `result.duration` (`number`): durata dello scenario in millisecondi
- `context` (`object`): oggetto World di Cucumber

### beforeStep {#beforestep}

Viene eseguito prima di uno Step di Cucumber.

Parametri:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): oggetto step di Cucumber
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): oggetto scenario di Cucumber
- `context` (`object`): oggetto World di Cucumber

### afterStep {#afterstep}

Viene eseguito dopo uno Step di Cucumber.

Parametri:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): oggetto step di Cucumber
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): oggetto scenario di Cucumber
- `result`: (`object`): oggetto dei risultati contenente i risultati dello step
- `result.passed` (`boolean`): true se lo scenario è stato superato
- `result.error` (`string`): stack dell'errore se lo scenario è fallito
- `result.duration` (`number`): durata dello scenario in millisecondi
- `context` (`object`): oggetto World di Cucumber

### beforeAssertion {#beforeassertion}

Hook eseguito prima che avvenga un'asserzione WebdriverIO.

Parametri:

- `params`: informazioni sull'asserzione
- `params.matcherName` (`string`): nome del matcher chiamato dal test (ad es. `toHaveTitle`). Per un alias, è il nome dell'alias (ad es. `toBeExisting`, non `toExist`).
- `params.expectedValue`: valore passato al matcher
- `params.options`: opzioni dell'asserzione

### afterAssertion {#afterassertion}

Hook eseguito dopo che è avvenuta un'asserzione WebdriverIO.

Parametri:

- `params`: informazioni sull'asserzione
- `params.matcherName` (`string`): nome del matcher chiamato dal test (ad es. `toHaveTitle`). Per un alias, è il nome dell'alias (ad es. `toBeExisting`, non `toExist`).
- `params.expectedValue`: valore passato al matcher
- `params.options`: opzioni dell'asserzione
- `params.result` (`object`): risultato del matcher, con `pass` (`boolean`) e `message()`. `pass` è `true` quando il valore corrisponde al valore atteso, anche con `.not`: con `.not`, l'asserzione viene superata quando `pass` è `false`.