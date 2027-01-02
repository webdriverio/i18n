---
id: customreporter
title: Reporter personalizzato
description: "Crea un reporter personalizzato per il testrunner WDIO basato su @wdio/reporter, gestisci gli eventi del runner e pubblicalo su NPM."
---

Puoi scrivere un reporter personalizzato per il test runner WDIO, adatto alle tue esigenze. Ed è facile!

Tutto ciò che devi fare è creare un modulo node che erediti dal pacchetto `@wdio/reporter`, in modo che possa ricevere i messaggi dal test.

La configurazione di base dovrebbe essere simile a questa:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    constructor(options) {
        /*
         * fa in modo che il reporter scriva sullo stream di output per impostazione predefinita
         */
        options = Object.assign(options, { stdout: true })
        super(options)
    }

    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Per usare questo reporter, devi solo assegnarlo alla proprietà `reporter` nella tua configurazione.


Il tuo file `wdio.conf.js` dovrebbe essere simile a questo:

```js
import CustomReporter from './reporter/my.custom.reporter'

export const config = {
    // ...
    reporters: [
        /**
         * usa la classe reporter importata
         */
        [CustomReporter, {
            someOption: 'foobar'
        }],
        /**
         * usa il percorso assoluto del reporter
         */
        ['/path/to/reporter.js', {
            someOption: 'foobar'
        }]
    ],
    // ...
}
```

Puoi anche pubblicare il reporter su NPM in modo che tutti possano usarlo. Dai al pacchetto un nome come gli altri reporter, `wdio-<reportername>-reporter`, e taggalo con parole chiave come `wdio` o `wdio-reporter`.

## Gestori di eventi {#event-handler}

Puoi registrare un gestore per diversi eventi che vengono attivati durante i test. Tutti i seguenti gestori ricevono payload con informazioni utili sullo stato e sull'avanzamento correnti.

La struttura di questi oggetti payload dipende dall'evento ed è uniforme tra i framework (Mocha, Jasmine, Cucumber e Vitest). Una volta implementato un reporter personalizzato, dovrebbe funzionare con tutti i framework.

L'elenco seguente contiene tutti i metodi che puoi aggiungere alla tua classe reporter:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onRunnerStart() {}
    onBeforeCommand() {}
    onAfterCommand() {}
    onSuiteStart() {}
    onHookStart() {}
    onHookEnd() {}
    onTestStart() {}
    onTestPass() {}
    onTestFail() {}
    onTestRetry() {}
    onTestSkip() {}
    onTestPending() {}
    onTestEnd() {}
    onContextEnd() {} // sperimentale, vedi "Reporter e test paralleli"
    onSuiteRetry() {}
    onUnitStart() {} // sperimentale, vedi l'API delle unità
    onUnitRetry() {} // sperimentale, vedi l'API delle unità
    onUnitEnd() {} // sperimentale, vedi l'API delle unità
    onSuiteEnd() {}
    onRunnerEnd() {}
}
```

I nomi dei metodi sono piuttosto autoesplicativi.

Dopo `onTestPass`, `onTestFail`, `onTestSkip` o `onTestPending`, ogni framework chiama `onTestEnd` per lo stesso test: anche Cucumber, per ogni step (o per ogni scenario con `scenarioLevelReporter`). Quando un test viene ripetuto, il suo tentativo fallito termina con `onTestRetry` e non riceve `onTestEnd`. Con Cucumber a livello di step, viene ripetuto lo scenario: lo step che fallisce riceve `onTestRetry` invece di `onTestFail`, ogni step del tentativo fallito termina con `onTestEnd` come di consueto, e `onSuiteRetry` avvia il tentativo successivo e rimuove gli step del tentativo fallito da `this.counts` (`this.counts.hooks` mantiene gli hook di ogni tentativo, come per un retry di Mocha). `onSuiteRetry` vede il nuovo `suite.retries` e i test e gli hook del tentativo fallito; la classe base li cancella dopo. Completa il lavoro per un test in `onTestEnd`, non nei metodi di risultato. Un `BeforeAll` o `AfterAll` di Cucumber viene eseguito una sola volta, al di fuori di qualsiasi scenario: arriva come `onHookStart` quando inizia e `onHookEnd` quando termina (con `error` quando fallisce), sotto la suite della feature, con `hookKind` `beforeAll` / `afterAll` e `hookSuiteUid` impostato sull'uid della feature. Arriva anche quando ha successo, così i comandi e i log del suo corpo appartengono ad esso. Gli hook `beforeFeature` / `afterFeature` di WebdriverIO non inviano alcun evento hook.

Per stampare qualcosa in corrispondenza di un determinato evento, usa il metodo `this.write(...)`, fornito dalla classe padre `WDIOReporter`. Invia il contenuto a `stdout` oppure a un file di log (a seconda delle opzioni del reporter).

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Nota che non puoi in alcun modo ritardare l'esecuzione dei test.

Tutti i gestori di eventi dovrebbero eseguire routine sincrone (altrimenti incorrerai in race condition).

Assicurati di consultare la [sezione degli esempi](https://github.com/webdriverio/webdriverio/tree/main/examples/wdio), dove puoi trovare un esempio di reporter personalizzato che stampa il nome di ogni evento.

Se hai implementato un reporter personalizzato che potrebbe essere utile alla community, non esitare ad aprire una Pull Request, così potremo rendere il reporter disponibile al pubblico!

Inoltre, se esegui il testrunner WDIO tramite l'interfaccia `Launcher`, non puoi applicare un reporter personalizzato come funzione nel modo seguente:

```js
import Launcher from '@wdio/cli'

import CustomReporter from './reporter/my.custom.reporter'

const launcher = new Launcher('/path/to/config.file.js', {
    // questo NON funzionerà, perché CustomReporter non è serializzabile
    reporters: ['dot', CustomReporter]
})
```

## Reporter e test paralleli {#reporters-and-parallel-tests}

Con i [test paralleli in un file spec](./ParallelTests.md), i test di un file spec si sovrappongono: `onTestStart` di un test può arrivare prima di `onTestEnd` di un altro, e i comandi di test diversi si intercalano. `WDIOReporter` gestisce tutto questo per te. In modalità parallela gli eventi del framework hanno due campi aggiuntivi:

- `parentUid` su `suite:start`, `hook:start` e `test:start`: l'uid della suite proprietaria (`null` per una suite di primo livello). Il reporter aggiunge la suite, l'hook o il test a quella suite, non alla suite avviata per ultima.
- `contextId` sugli eventi dei test e dei comandi: il browsing context del test. Il reporter aggiunge l'output dei comandi al test eseguito in quel context. Con Vitest, tutti i test di un file spec che contiene un test concorrente (`test.concurrent`, `describe.concurrent`) hanno un `contextId`: l'id del test Vitest, non un browsing context.

Le statistiche di test, hook e suite mantengono questi campi quando l'evento li contiene: in `onTestEnd(test)`, `test.contextId` è il browsing context del test e `test.parentUid` l'uid della sua suite. Senza la modalità parallela, le statistiche non hanno queste proprietà.

Gli alberi `suites`, `tests` e `hooks` del reporter sono quindi corretti. Se il tuo reporter mantiene uno stato proprio, indicizzalo tramite l'`uid` del test o della suite invece di tenere traccia di un singolo test corrente.

L'output che arriva senza un evento, come l'output della console o un evento `process.emit` personalizzato, non ha un `uid`. Chiama `this.getContextTest()` per ottenere il test il cui browsing context lo ha scritto. In modalità parallela restituisce il test avviato per ultimo in quel context, anche dopo il suo `test:end`, quando vengono eseguiti i suoi hook `afterEach` e `after`, e `undefined` quando nessun test è stato avviato in quel context o dopo il suo `context:end`; senza la modalità parallela restituisce il test avviato per ultimo. Gli hook `before()` di un test parallelo vengono eseguiti prima del suo `test:start`, quindi nessun test possiede ancora il context; `this.getContextId()` restituisce l'id grezzo del context, che rimane lo stesso per l'intero test.

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestStart(test) {
        this.write(`start ${test.uid} ${test.title}\n`)
    }
    onTestEnd(test) {
        this.write(`end   ${test.uid} ${test.state}\n`)
    }
}
```

Alcuni framework contano l'errore di un hook fallito una sola volta, come il fallimento di un test. Vitest lo fa per `beforeEach` e `afterEach`: il test fallisce con l'errore dell'hook. Un hook di questo tipo ha `hook.failedTestUid`, l'uid di quel test, e anche il test contiene l'errore (in `test.errors`, accanto al proprio errore, quando anche il corpo del test è fallito). Mostra l'hook come fallito, ma non contarlo come un ulteriore fallimento. Anche gli hook di un tentativo che Vitest esegue di nuovo (`retry`) hanno `hook.retried === true`; l'errore di quel tentativo si trova nel suo `test:retry` (`onTestRetry`), e le sue statistiche di test hanno `test.retried === true` (con ogni framework). Per contare i fallimenti, usa l'helper `hookCountsAsFailure(hook)` di `@wdio/reporter` e salta i test con `test.retried`, in modo che il tuo reporter segua la stessa regola dei reporter di WebdriverIO:

```js
import WDIOReporter, { hookCountsAsFailure } from '@wdio/reporter'

export default class CountingReporter extends WDIOReporter {
    failures = 0
    onHookEnd(hook) {
        if (hookCountsAsFailure(hook)) {
            this.failures++
        }
    }
    onTestFail(test) {
        this.failures++
    }
    onTestRetry() {
        // un tentativo ripetuto non conta: il suo test:retry arriva al posto di test:fail
    }
}
```

`failedTestUid`, `retried` e `hookCountsAsFailure` sono sperimentali.

Gli hook `afterEach` e `after` di un test parallelo vengono eseguiti dopo il suo `test:end`. Per sapere quando un context è terminato, usa `onContextEnd(payload)`. Viene chiamato dopo l'ultimo hook del test (con Cucumber: dopo gli hook `After` dell'ultimo tentativo dello scenario), e il context non invia più eventi dopo di esso. Il payload contiene `cid`, `specs`, `uid` (l'ultimo test del context; per uno scenario Cucumber senza step, lo scenario) e `contextId`. Chiudi o scrivi lì ciò che il tuo reporter conserva per quel context.

:::warning Sperimentale

`context:end` e `onContextEnd` sono sperimentali: per ora solo la `parallelMode` di Mocha e Cucumber e i test concorrenti di Vitest li inviano, e il nome e il payload possono cambiare.

:::

### Unità {#units}

Un'unità è un test o uno scenario con tutti i suoi tentativi. In modalità parallela, un'unità è un browsing context, dal suo primo evento fino a `context:end`. In un'esecuzione sequenziale, un'unità è un test o uno scenario Cucumber (a livello di step, la suite dello scenario). L'unità è la chiave da usare per lo stato per-test di un reporter, in entrambe le modalità.

Un `ReporterUnit` ha questi campi:

| Campo | Descrizione |
|-------|-------------|
| `contextId` | Il browsing context di un'unità parallela. `undefined` in un'esecuzione sequenziale. |
| `stats` | Lo scenario (Cucumber a livello di step) o il test. `undefined` prima che inizi, ad esempio in un hook `before all` di Mocha in `parallelMode` (la sua unità si apre a `hook:start`). |
| `test` | Il test o lo step avviato per ultimo nell'unità. |
| `attempt` | `0` per il primo tentativo. Cambia all'inizio del tentativo successivo: al `test:start` successivo, oppure a `suite:retry` per uno scenario Cucumber a livello di step. |
| `ended` | `true` a partire da `onUnitEnd`. |

Il reporter chiama questi metodi. Al loro interno, `getContextUnit()`, `unitState()` e `attemptState()` usano l'unità dell'evento:

- `onUnitStart(unit)`: al primo evento di un context parallelo (un `test:start`, un `test:pending` o un `suite:start` di uno scenario in un context terminato avvia una nuova unità), oppure a un test o scenario sequenziale.
- `onUnitRetry(unit)`: un tentativo è fallito e viene eseguito di nuovo (`test:retry`, `suite:retry`). Arriva prima che la classe base cancelli le statistiche del tentativo.
- `onUnitEnd(unit)`: a `context:end`. In un'esecuzione sequenziale, dopo gli hook `afterEach` del test (al successivo evento di hook, test o suite), oppure al `suite:end` dello scenario. Un test senza `test:end` termina quando inizia l'unità successiva o alla fine della sua suite. Altrimenti l'unità termina a `runner:end`. `onUnitEnd` arriva dopo `onContextEnd` e dopo l'`onSuiteEnd` dello scenario, quindi questi metodi vedono ancora l'unità aperta. A qualsiasi altro evento che termina l'unità (l'hook, il test o la suite successivi, `runner:end`), arriva prima del metodo `on*` di quell'evento.

Usa questi metodi per trovare l'unità e mantenerne lo stato:

- `this.getContextUnit(contextId?)`: l'unità del chiamante. In un metodo `on*`, è l'unità dell'evento. Altrimenti è l'unità del context parallelo del chiamante, oppure l'unità sequenziale. Con `contextId`, è l'ultima unità di quel context. Le unità e il loro stato restano per tutta la vita del reporter, anche dopo `runner:end`. Restituisce `undefined` per gli eventi del runner, gli eventi delle suite (eccetto uno scenario Cucumber), un hook `beforeAll` / `afterAll` che ha un `hookKind` e nessun context, e per il codice al di fuori di ogni context dopo il primo context parallelo.
- `this.unitOf(stats)`: l'unità delle statistiche di una suite, di un hook o di un test.
- `this.unitState(key, init, target?)`: lo stato del tuo reporter per l'unità. `init(unit)` viene eseguito alla prima chiamata, e in seguito viene restituito lo stesso valore. Restituisce `undefined` quando non c'è alcuna unità. `target` è un id di context o un'unità.
- `this.attemptState(key, init, target?)`: come `unitState`, ma nuovo per ogni tentativo dell'unità.

In un metodo `on*` asincrono, l'unità dell'evento è nota solo prima del primo `await`. Conservala (`const unit = this.unitOf(test)`) e passala a `unitState()` / `attemptState()` dopo l'`await`:

```ts
async onTestEnd(test: TestStats) {
    const unit = this.unitOf(test)
    await this.upload(test)
    this.unitState('uploads', () => [] as string[], unit)?.push(test.title)
}
```

Questo reporter conserva le righe di ogni test in `unitState` e le stampa in `onUnitEnd`, anche quando i test vengono eseguiti contemporaneamente:

```ts
import WDIOReporter, { type ReporterUnit, type TestStats } from '@wdio/reporter'

export default class PerTestReporter extends WDIOReporter {
    #lines = (unit: ReporterUnit) => this.unitState('lines', () => [] as string[], unit)!

    onTestEnd(test: TestStats) {
        const unit = this.unitOf(test)
        if (unit) {
            this.#lines(unit).push(`${test.state} ${test.title}`)
        }
    }

    onUnitEnd(unit: ReporterUnit) {
        const lines = this.#lines(unit)
        this.write(`${unit.stats?.title} (attempt ${unit.attempt})\n  ${lines.join('\n  ')}\n`)
    }
}
```

### Helper per l'albero {#tree-helpers}

Il reporter conserva la suite di ogni oggetto statistiche. Usa questi metodi per leggere l'albero senza dover tenere una contabilità propria:

- `this.parentOf(stats)`: la suite che contiene le statistiche della suite, dell'hook o del test. `undefined` per un oggetto statistiche sotto la suite radice.
- `this.pathOf(stats)`: le suite sopra le statistiche, dalla più esterna, senza la suite radice.
- `this.depthOf(stats)`: il numero di queste suite.

### Proprietario di un log e di un comando {#owner-of-a-log-and-a-command}

Per un log che non ha un evento, `getContextTest()` non restituisce sempre il suo proprietario. In un hook, può restituire `undefined` o il test avviato per ultimo. Chiama `this.getContextOwner()` per ottenere le statistiche che possiedono l'output del chiamante: il test del suo context parallelo, altrimenti l'hook aperto di quel context (prima del suo test, e dopo un `suite:retry` finché il tentativo successivo non avvia uno step), altrimenti l'hook `beforeAll` / `afterAll` aperto che ha un `hookKind` e nessun context, altrimenti, in uno scenario Cucumber sequenziale prima del suo primo step, l'hook aperto (con un `hookKind`) di quello scenario. Se non c'è alcun context in un'esecuzione parallela e nessun test parallelo è in esecuzione, il proprietario è l'ultimo test dell'unità aperta per ultima, non il test avviato per ultimo. In tutti gli altri casi, è lo stesso di `getContextTest()`. Il comportamento di `getContextTest()` e `getContextId()` non cambia.

### Hook {#hooks}

I framework possono inviare questi campi su un hook. Un framework che non invia `hookKind` mantiene le vecchie regole del reporter per il proprietario, che usano il titolo dell'hook. Se scrivi un adapter per un framework, invia `hookKind` per ottenere le nuove regole.

- `hook.hookKind`: `'beforeAll'`, `'beforeEach'`, `'afterEach'`, `'afterAll'`, `'beforeStep'` o `'afterStep'`.
- `hook.hookSuiteUid`: l'uid della suite che dichiara un hook `beforeAll` / `afterAll`.
- `this.hookOwner(hook)`: il proprietario di un hook (`ReporterUnit | SuiteStats | undefined`). È la sua unità, oppure `undefined` quando l'hook non ha un'unità. Per un hook `beforeAll` / `afterAll` che ha un `hookKind` e nessun context, è la suite (`hookSuiteUid`, altrimenti `parentOf(hook)`). Quando quell'hook è un hook della suite radice (ad esempio un `before` radice di Mocha), è anch'esso `undefined`.
- `isContextlessAllHook(hook)` (un export di `@wdio/reporter`): `true` per un hook `beforeAll` / `afterAll` che ha un `hookKind` e nessun context. Un hook di questo tipo appartiene alla sua suite, non a un'unità.
- `this.isFeatureHook(hook)`: `true` per un hook di una feature Cucumber (`BeforeAll` / `AfterAll`): la suite dell'hook è una `feature`.
- `hook.output`: i comandi di un hook `beforeAll` / `afterAll` che ha un `hookKind` e nessun context, di un hook di un context parallelo eseguito prima del suo test, e di un hook con un `hookKind` di uno scenario Cucumber sequenziale prima del suo primo step (un `Before`). L'array esiste dopo il primo comando.
- `suite.isRoot`: `true` solo per la suite radice del reporter (`this.currentSuites[0]`). Contiene i test e gli hook che non si trovano in alcuna suite, ad esempio un `it()` o `before()` di Mocha senza `describe()`. Non riceve `suite:start`. Usa questo campo, non il titolo `(root)`, per trovarla.
- `test.file`: il percorso del file spec del test (il file feature per Cucumber), quando il framework lo invia (Mocha, Jasmine, Cucumber e Vitest lo fanno). Con i file spec raggruppati, ogni test Mocha al di fuori di ogni `describe()` ha il proprio file spec. Un test Jasmine al di fuori di ogni `describe()` non ha alcun file.
- `hookStats.state`: il reporter base imposta `'failed'` quando l'hook è fallito, oppure `'skipped'` quando il framework ha saltato l'hook (`this.skip()` di Mocha, risultato dell'hook Cucumber `SKIPPED`). Un hook superato mantiene `undefined`. Un reporter può impostare `'passed'` sulle proprie statistiche (`AllureReporter` lo fa). Ogni reporter ha il proprio `HookStats`.

### Nome del browser {#browser-name}

`runner.capabilities` sono le capabilities della sessione (in un'esecuzione multi-remote, una mappa dei nomi delle istanze alle rispettive capabilities). Per mostrare il browser che è stato eseguito, usa `getBrowserNames(runner.capabilities, runner.isMultiRemote)` (un export di `@wdio/reporter`). Restituisce un nome per ogni sessione, nell'ordine delle istanze multi-remote: il risultato di `getBrowserName(caps)` (il browser, altrimenti l'app Appium), altrimenti il nome del dispositivo Appium. Una sessione senza nessuno di questi non ha alcuna voce. Se il tuo reporter ha un'opzione per il nome del browser, mostra quell'opzione quando l'utente la imposta, altrimenti questi nomi. Per inserire le capabilities in un nome di file o in un nome di pacchetto, usa `sanitizeCaps(caps)`: restituisce una stringa di capability. Per ottenere le capabilities di ogni sessione con il nome della sua istanza multi-remote, usa `getSessions(runner.capabilities, runner.isMultiRemote)`: restituisce `{ name?, capabilities }[]` (`name` è impostato solo in un'esecuzione multi-remote), estrae `alwaysMatch` e mantiene un'istanza multi-remote senza capabilities con il suo nome e capabilities vuote. Per mostrare una sessione mobile con il suo dispositivo e la sua piattaforma, usa `getSessionNames(runner.capabilities, runner.isMultiRemote)`: aggiunge ` on <device> (<platform> <version>)` al nome, ad esempio `MyApp.app on iPhone 17 (iOS 18.2)`, e lascia invariato un browser desktop.

`runner.specFileAttempt` è il tentativo del file spec con `specFileRetries`: `0` per il primo. Un reporter che resta in ascolto su `process` dovrebbe usare il metodo protetto `this.onProcess(event, handler)`: un processo può creare un reporter per ogni job, ad esempio con Vitest, e il listener viene rimosso quando il runner del reporter termina. `@wdio/reporter` esporta anche `knownFramework(name)` (il framework di una configurazione del runner), `specFilePath(file)` (il percorso di un file spec, senza `file://`) e `relativeSpecFile(file)` (il suo percorso rispetto alla cartella di lavoro).

:::warning Sperimentale

L'API delle unità, `getBrowserNames`, `getSessionNames`, `getSessions`, `sanitizeCaps`, `specFileAttempt`, `onProcess`, `knownFramework`, `specFilePath` e `relativeSpecFile` sono sperimentali: `ReporterUnit`, `onUnitStart`, `onUnitRetry`, `onUnitEnd`, `getContextUnit`, `unitOf`, `unitState`, `attemptState`, `parentOf`, `pathOf`, `depthOf`, `getContextOwner`, `hookOwner`, `isContextlessAllHook`, `isFeatureHook`, `HookKind`, `hookKind`, `hookSuiteUid`, `hook.output`, `suite.isRoot`, `test.file`, `SuiteStats.clearAttempt()` e lo stato `'skipped'` di un hook. I nomi e i risultati possono cambiare.

:::

## Attendere finché `isSynchronised` {#wait-until-issynchronised}

Se il tuo reporter deve eseguire operazioni asincrone per riportare i dati (ad es. caricamento di file di log o altre risorse), puoi sovrascrivere il metodo `isSynchronised` nel tuo reporter personalizzato per far sì che il runner di WebdriverIO attenda finché non hai elaborato tutto. Un esempio si trova in [`@wdio/sumologic-reporter`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sumologic-reporter/src/index.ts):

```js
export default class SumoLogicReporter extends WDIOReporter {
    constructor (options) {
        // ...
        this.unsynced = []
        this.interval = setInterval(::this.sync, this.options.syncInterval)
        // ...
    }

    /**
     * sovrascrive il metodo isSynchronised
     */
    get isSynchronised () {
        return this.unsynced.length === 0
    }

    /**
     * sincronizza i file di log
     */
    sync () {
        // ...
        request({
            method: 'POST',
            uri: this.options.sourceAddress,
            body: logLines
        }, (err, resp) => {
            // ...
            /**
             * rimuove i log trasferiti dal contenitore dei log
             */
            this.unsynced.splice(0, MAX_LINES)
            // ...
        }
    }
}
```

In questo modo il runner attenderà finché tutte le informazioni di log non saranno state caricate.

## Pubblicare il reporter su NPM {#publish-reporter-on-npm}

Per rendere il reporter più facile da usare e da scoprire per la community di WebdriverIO, segui queste raccomandazioni:

* I servizi dovrebbero usare questa convenzione di denominazione: `wdio-*-reporter`
* Usa le parole chiave NPM: `wdio-plugin`, `wdio-reporter`
* L'entry `main` dovrebbe esportare (`export`) un'istanza del reporter
* Reporter di esempio: [`@wdio/dot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-dot-reporter)

Seguire lo schema di denominazione consigliato consente di aggiungere i servizi tramite il nome:

```js
// Aggiungi wdio-custom-reporter
export const config = {
    // ...
    reporter: ['custom'],
    // ...
}
```

### Aggiungere il servizio pubblicato alla CLI e alla documentazione di WDIO {#add-published-service-to-wdio-cli-and-docs}

Apprezziamo davvero ogni nuovo plugin che possa aiutare altre persone a eseguire test migliori! Se hai creato un plugin di questo tipo, considera di aggiungerlo alla nostra CLI e alla documentazione per renderlo più facile da trovare.

Apri una pull request con le seguenti modifiche:

- aggiungi il tuo servizio all'elenco dei [reporter supportati](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L74-L91)) nel modulo CLI
- amplia l'[elenco dei reporter](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/reporters.json) per aggiungere la tua documentazione alla pagina ufficiale di Webdriver.io