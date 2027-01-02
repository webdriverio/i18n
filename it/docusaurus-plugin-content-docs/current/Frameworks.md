---
id: frameworks
title: Framework
description: "Configura Mocha, Jasmine, Cucumber.js o Vitest come framework di test per il testrunner WDIO, oppure integra framework di terze parti come Serenity/JS."
---

WebdriverIO Runner ha il supporto integrato per [Mocha](http://mochajs.org/), [Jasmine](http://jasmine.github.io/), [Cucumber.js](https://cucumber.io/) e [Vitest](vitest-framework). Puoi anche integrarlo con framework open-source di terze parti, come [Serenity/JS](#using-serenityjs).

:::tip Integrare WebdriverIO con i framework di test
Per integrare WebdriverIO con un framework di test, hai bisogno di un pacchetto adattatore disponibile su NPM.
Nota che il pacchetto adattatore deve essere installato nella stessa posizione in cui è installato WebdriverIO.
Quindi, se hai installato WebdriverIO globalmente, assicurati di installare globalmente anche il pacchetto adattatore.
:::

Integrare WebdriverIO con un framework di test ti permette di accedere all'istanza WebDriver tramite la variabile globale `browser`
nei tuoi file spec o nelle definizioni degli step.
Nota che WebdriverIO si occuperà anche di istanziare e terminare la sessione Selenium, quindi non devi farlo
tu stesso.

## Utilizzare Mocha {#using-mocha}

Per prima cosa, installa il pacchetto adattatore da NPM:

```bash npm2yarn
npm install @wdio/mocha-framework --save-dev
```

Per impostazione predefinita, WebdriverIO fornisce una [libreria di asserzioni](assertion) integrata che puoi utilizzare subito:

```js
describe('my awesome website', () => {
    it('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

WebdriverIO v10 include [Mocha 12](https://mochajs.org/) e supporta le [interfacce](https://mochajs.org/#interfaces) `BDD` (predefinita), `TDD` e `QUnit` di Mocha.

Se preferisci scrivere le tue spec in stile TDD, imposta la proprietà `ui` nella configurazione `mochaOpts` su `tdd`. Ora i tuoi file di test dovrebbero essere scritti così:

```js
suite('my awesome website', () => {
    test('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

Se vuoi definire altre impostazioni specifiche di Mocha, puoi farlo con la chiave `mochaOpts` nel tuo file di configurazione. Un elenco di tutte le opzioni è disponibile sul [sito web del progetto Mocha](https://mochajs.org/api/mocha).

__Nota:__ WebdriverIO non supporta l'uso deprecato delle callback `done` in Mocha:

```js
it('should test something', (done) => {
    done() // genera "done is not a function"
})
```

### Opzioni di Mocha {#mocha-options}

Le seguenti opzioni possono essere applicate nel tuo `wdio.conf.js` per configurare l'ambiente Mocha. __Nota:__ non tutte le opzioni di Mocha sono supportate. `parallel` appartiene ancora al pool di worker di Mocha e qui genererà un errore: il testrunner WDIO parallelizza già le spec tra capability e worker. Per eseguire contemporaneamente i test di un file spec, usa [`parallelMode`](#parallelmode). Inoltre, la CLI di Mocha 12 è passata da yargs a `util.parseArgs` di Node; questo riguarda solo un'invocazione diretta di `mocha`, non le `mochaOpts` passate tramite `wdio`. Puoi passare queste opzioni del framework come argomenti, ad esempio:

```sh
wdio run wdio.conf.ts --mochaOpts.grep "my test" --mochaOpts.bail --no-mochaOpts.checkLeaks
```

Questo passerà le seguenti opzioni di Mocha:

```ts
{
    grep: ['my-test'],
    bail: true
    checkLeacks: false
}
```

Sono supportate le seguenti opzioni di Mocha:

#### require {#require}

<Option type="string|string[]" default="[]">

L'opzione `require` è utile quando vuoi aggiungere o estendere alcune funzionalità di base (opzione del framework WebdriverIO).

</Option>

#### allowUncaught {#allowuncaught}

<Option type="boolean" default="false">

Propaga gli errori non catturati.

</Option>

#### bail {#bail}

<Option type="boolean" default="false">

Interrompe dopo il primo test fallito.

</Option>

#### checkLeaks {#checkleaks}

<Option type="boolean" default="false">

Verifica la presenza di variabili globali non previste (leak).

</Option>

#### delay {#delay}

<Option type="boolean" default="false">

Ritarda l'esecuzione della suite radice.

</Option>

#### failHookAffectedTests {#failhookaffectedtests}

<Option type="boolean" default="true">

Segnala come fallimento ogni test saltato a causa di un hook `before` o `beforeEach` fallito. WebdriverIO abilita questa opzione affinché un hook di setup non funzionante sia visibile su ogni spec che ha fatto saltare. Impostala su `false` per segnalare solo l'hook.

</Option>

#### fgrep {#fgrep}

<Option type="string" default="null">

Filtra i test in base a una stringa.

</Option>

#### forbidOnly {#forbidonly}

<Option type="boolean" default="false">

I test contrassegnati con `only` fanno fallire la suite.

</Option>

#### forbidPending {#forbidpending}

<Option type="boolean" default="false">

I test in sospeso (pending) fanno fallire la suite.

</Option>

#### fullTrace {#fulltrace}

<Option type="boolean" default="false">

Stacktrace completo in caso di fallimento.

</Option>

#### global {#global}

<Option type="string[]" default="[]">

Variabili attese nello scope globale.

</Option>

#### grep {#grep}

<Option type="RegExp|string" default="null">

Filtra i test in base a un'espressione regolare. Mocha 12 accetta i flag moderni delle RegExp in questo filtro (ad esempio `s` o `d`).

</Option>

#### invert {#invert}

<Option type="boolean" default="false">

Inverte le corrispondenze del filtro dei test.

</Option>

#### maxParallelContexts {#maxparallelcontexts}

<Option type="number" default="os.cpus().length">

Numero di test eseguiti contemporaneamente quando è impostato [`parallelMode`](#parallelmode). Vedi [Test paralleli in un file spec](./ParallelTests.md#options).

</Option>

#### parallelMode {#parallelmode}

<Option type="'contexts' | 'userContexts'" default="undefined">

Esegue contemporaneamente i test di un file spec, ciascuno nel proprio browsing context WebDriver BiDi. `'contexts'` condivide cookie e storage tra i test, `'userContexts'` li isola. Richiede la capability `'wdio:experimentalBiDiCommands': true`. `bail` e `retries` non sono supportati in questa modalità. Vedi [Test paralleli in un file spec](./ParallelTests.md).

</Option>

#### retries {#retries}

<Option type="number" default="0">

Numero di volte in cui ripetere i test falliti.

</Option>

#### timeout {#timeout}

<Option type="number" default="30000">

Valore della soglia di timeout (in ms).

</Option>

## Utilizzare Jasmine {#using-jasmine}

Per prima cosa, installa il pacchetto adattatore da NPM:

```bash npm2yarn
npm install @wdio/jasmine-framework --save-dev
```

Puoi quindi configurare l'ambiente Jasmine impostando una proprietà `jasmineOpts` nella tua configurazione. Un elenco di tutte le opzioni è disponibile sul [sito web del progetto Jasmine](https://jasmine.github.io/api/edge/Configuration.html).

### Opzioni di Jasmine {#jasmine-options}

Le seguenti opzioni possono essere applicate nel tuo `wdio.conf.js` per configurare l'ambiente Jasmine tramite la proprietà `jasmineOpts`. Per maggiori informazioni su queste opzioni di configurazione, consulta la [documentazione di Jasmine](https://jasmine.github.io/api/edge/Configuration). Puoi passare queste opzioni del framework come argomenti, ad esempio:

```sh
wdio run wdio.conf.ts --jasmineOpts.grep "my test" --jasmineOpts.failSpecWithNoExpectations --no-jasmineOpts.random
```

Questo passerà le seguenti opzioni di Jasmine:

```ts
{
    grep: 'my test',
    failSpecWithNoExpectations: true,
    random: false
}
```

Sono supportate le seguenti opzioni di Jasmine:

#### defaultTimeoutInterval {#defaulttimeoutinterval}

<Option type="number" default="60000">

Intervallo di timeout predefinito per le operazioni di Jasmine.

</Option>

#### helpers {#helpers}

<Option type="string[]" default="[]">

Array di percorsi di file (e glob) relativi a spec_dir da includere prima delle spec di Jasmine.

</Option>

#### requires {#requires}

<Option type="string[]" default="[]">

L'opzione `requires` è utile quando vuoi aggiungere o estendere alcune funzionalità di base.

</Option>

#### random {#random}

<Option type="boolean" default="false">

Indica se rendere casuale l'ordine di esecuzione delle spec. Il valore predefinito di Jasmine è `true`, ma WebdriverIO esegue le spec in ordine a meno che tu non imposti questa opzione.

</Option>

#### seed {#seed}

<Option type="Function" default="null">

Seed da utilizzare come base per la randomizzazione. Null fa sì che il seed venga determinato casualmente all'inizio dell'esecuzione.

</Option>

#### failSpecWithNoExpectations {#failspecwithnoexpectations}

<Option type="boolean" default="false">

Indica se far fallire la spec se non ha eseguito alcuna expectation. Per impostazione predefinita, una spec che non ha eseguito expectation viene segnalata come superata. Impostando questa opzione su true, tale spec verrà segnalata come fallita.

</Option>

#### oneFailurePerSpec {#onefailureperspec}

<Option type="boolean" default="false">

Interrompe una spec alla sua prima expectation fallita. Un matcher sincrono fallito interrompe immediatamente la spec, mentre un matcher asincrono atteso con await la interrompe quando la sua promise si risolve. Le altre spec continuano a essere eseguite.

</Option>

#### specFilter {#specfilter}

<Option type="Function" default="(spec) => true">

Funzione da utilizzare per filtrare le spec.

</Option>

#### grep {#grep-1}

<Option type="string|Regexp" default="null">

Esegue solo i test che corrispondono a questa stringa o regexp. (Applicabile solo se non è impostata una funzione `specFilter` personalizzata)

</Option>

#### invertGrep {#invertgrep}

<Option type="boolean" default="false">

Se true, inverte i test corrispondenti ed esegue solo i test che non corrispondono all'espressione usata in `grep`. (Applicabile solo se non è impostata una funzione `specFilter` personalizzata)

</Option>

#### stopOnSpecFailure {#stoponspecfailure}

<Option type="boolean" default="false">

Interrompe il file spec alla sua prima spec (`it`) fallita: le altre spec del file non vengono eseguite, anche se in altri blocchi `describe`. Gli altri file spec vengono eseguiti nei propri worker e continuano.

</Option>

#### cleanStack {#cleanstack}

<Option type="boolean" default="true">

Rimuove le righe dei pacchetti `node_modules` dagli stack trace dei fallimenti.

</Option>

#### expectationResultHandler {#expectationresulthandler}

<Option type="Function" default="null">

Viene chiamata con `(passed, assertion)` per ogni expectation, ad esempio per acquisire uno screenshot quando un'expectation fallisce. Se la funzione genera un errore per un'expectation superata, l'expectation fallisce con quell'errore.

</Option>

### Asserzioni {#assertions}

Con Jasmine, l'`expect` globale combina i matcher di Jasmine e i [matcher di WebdriverIO](/docs/api/expect-webdriverio):

- I matcher di Jasmine (`toBe`, `toEqual`, `toHaveBeenCalled`, …) e i matcher che aggiungi con `jasmine.addMatchers` sono sincroni. Restituiscono `undefined`, quindi non serve `await`.
- I matcher di WebdriverIO, i matcher asincroni di Jasmine (`toBeResolved`, `toBeRejectedWith`, …) e i matcher che aggiungi con `jasmine.addAsyncMatchers` restituiscono una promise. Usa sempre `await` con essi.

Usa `expect()` per entrambi i tipi: invia automaticamente ogni matcher a `expect` o `expectAsync` di Jasmine. Funziona anche `await expectAsync($('#logo')).toBeDisplayed()`. Per TypeScript, `@wdio/jasmine-framework` in `types` fornisce anche a `expectAsync()` i matcher di WebdriverIO.

```js
it('checks the page', async () => {
    expect([1, 2]).toHaveSize(2)                                   // Jasmine, sincrono
    await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO, asincrono
    await expect(loadData()).toBeResolved()                        // matcher asincrono di Jasmine
})
```

`toHaveSize` esiste in entrambe le librerie. Il matcher di WebdriverIO viene eseguito su valori WebdriverIO: un elemento, un array di elementi o `Element[]` (ad esempio il risultato di `$$().filter()`), un elemento multi-remote, un browser, un browsing context, un mock, il wrapper `some()` o una promise come un `$()` concatenabile. Il matcher di Jasmine viene eseguito su tutti gli altri valori.

I matcher asimmetrici di entrambe le librerie funzionano, sia nei matcher di Jasmine sia in quelli di WebdriverIO: `jasmine.any()`, `jasmine.objectContaining()`, `jasmine.stringMatching()`, … e `expect.any()`, `expect.stringContaining()`, `expect.oneOf()`, `expect.multiRemote()`, `expect.not.stringContaining()`, …. Per usare `some()`, importalo:

```js
import { some } from 'expect-webdriverio/api'

await expect(some($$('li'))).toHaveAttribute('data-state', 'on')
```

Le parti di Jest di `expect` non sono disponibili con Jasmine: i matcher esclusivi di Jest come `toStrictEqual` o `toHaveLength`, ed `expect.soft()`. Per aggiungere un matcher personalizzato, usa `expect.extend()` in un file spec o nell'hook `before` (vedi [Matcher personalizzati](/docs/custommatchers)), oppure `jasmine.addMatchers` per un matcher sincrono e `jasmine.addAsyncMatchers` per un matcher asincrono.

Per TypeScript, aggiungi `jasmine` a `types`, vedi [Configurazione di TypeScript](/docs/typescript).

## Utilizzare Cucumber {#using-cucumber}

Per prima cosa, installa il pacchetto adattatore da NPM:

```bash npm2yarn
npm install @wdio/cucumber-framework --save-dev
```

Se vuoi usare Cucumber, imposta la proprietà `framework` su `cucumber` aggiungendo `framework: 'cucumber'` al [file di configurazione](configurationfile).

Le opzioni per Cucumber possono essere fornite nel file di configurazione con `cucumberOpts`. Consulta l'elenco completo delle opzioni [qui](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options). L'adattatore utilizza Cucumber 13. `tagExpression` è stato rimosso; filtra con `tags`. Vedi la [guida alla migrazione a v10](v10-migration#cucumber).

Per iniziare rapidamente con Cucumber, dai un'occhiata al nostro progetto [`cucumber-boilerplate`](https://github.com/webdriverio/cucumber-boilerplate), che include tutte le definizioni degli step necessarie per iniziare, così potrai scrivere subito i file feature.

### Opzioni di Cucumber {#cucumber-options}

Le seguenti opzioni possono essere applicate nel tuo `wdio.conf.js` per configurare l'ambiente Cucumber tramite la proprietà `cucumberOpts`:

:::tip Modificare le opzioni tramite la riga di comando
Le `cucumberOpts`, come i `tags` personalizzati per filtrare i test, possono essere specificate tramite la riga di comando. Ciò si ottiene utilizzando il formato `cucumberOpts.{optionName}="value"`.

Ad esempio, se vuoi eseguire solo i test contrassegnati con il tag `@smoke`, puoi usare il seguente comando:

```sh
# Quando vuoi eseguire solo i test che hanno il tag "@smoke"
npx wdio run ./wdio.conf.js --cucumberOpts.tags="@smoke"
npx wdio run ./wdio.conf.js --cucumberOpts.name="some scenario name" --cucumberOpts.failFast
```

Questo comando imposta l'opzione `tags` in `cucumberOpts` su `@smoke`, garantendo che vengano eseguiti solo i test con questo tag.

:::

#### backtrace {#backtrace}

<Option type="Boolean" default="false">

Mostra il backtrace completo per gli errori.

</Option>

#### requireModule {#requiremodule}

<Option type="string[]" default="[]">

Carica i moduli prima di caricare qualsiasi file di supporto.

</Option>
Esempio:

```js
cucumberOpts: {
    requireModule: ['@babel/register']
    // oppure
    requireModule: [
        [
            '@babel/register',
            {
                rootMode: 'upward',
                ignore: ['node_modules']
            }
        ]
    ]
 }
 ```

#### failFast {#failfast}

<Option type="boolean" default="false">

Interrompe l'esecuzione al primo fallimento.

</Option>

#### name {#name}

<Option type="RegExp[]" default="[]">

Esegue solo gli scenari il cui nome corrisponde all'espressione (ripetibile).

</Option>

#### require {#require-1}

<Option type="string[]" default="[]">

Carica i file contenenti le definizioni degli step prima di eseguire le feature. Puoi anche specificare un glob per le definizioni degli step.

</Option>
Esempio:

```js
cucumberOpts: {
    require: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### import {#import}

<Option type="String[]" default="[]">

Percorsi in cui si trova il codice di supporto, per ESM.

</Option>
Esempio:

```js
cucumberOpts: {
    import: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### strict {#strict}

<Option type="boolean" default="true">

Fa fallire l'esecuzione in presenza di uno step in sospeso (pending). Il valore predefinito è `true`, come in Cucumber. I reporter mostrano comunque lo step come in sospeso (Cucumber lo mostra come avviso) e il worker registra un avviso che indica gli scenari con uno step o un hook in sospeso. Uno step non definito fa fallire l'esecuzione anche senza `strict`, a meno che [`ignoreUndefinedDefinitions`](#ignoreundefineddefinitions) non sia `true`.

</Option>

#### tags {#tags}

<Option type="String" default="">

Esegue solo le feature o gli scenari con tag corrispondenti all'espressione. Un file feature senza scenari corrispondenti viene segnalato come saltato e non avvia alcuna sessione del browser.
Consulta la [documentazione di Cucumber](https://docs.cucumber.io/cucumber/api/#tag-expressions) per maggiori dettagli.

</Option>

#### timeout {#timeout-1}

<Option type="Number" default="60000">

Timeout in millisecondi per le definizioni degli step.

</Option>

#### retry {#retry}

<Option type="Number" default="0">

Specifica il numero di volte in cui ripetere i casi di test falliti.

</Option>

#### retryTagFilter {#retrytagfilter}

<Option type="String">

Ripete solo gli scenari con tag corrispondenti all'espressione di tag. Richiede [`retry`](#retry).

</Option>

#### language {#language}

<Option type="String" default="en">

Lingua predefinita per i tuoi file feature

</Option>

#### order {#order}

<Option type="String" default="defined">

Esegue gli scenari nell'ordine dei file feature (`'defined'`) o in ordine casuale (`'random'`). Con `'random:<seed>'`, ad esempio `'random:42'`, l'ordine casuale è lo stesso in ogni esecuzione. Con `'random'`, il log mostra il seed dell'esecuzione (`Random order using seed: 42`).

</Option>

#### format {#format}

<Option type="string[]">

Nome e percorso del file di output del formatter da utilizzare.
WebdriverIO supporta principalmente solo i [Formatter](https://github.com/cucumber/cucumber-js/blob/main/docs/formatters.md) che scrivono l'output su un file. I formatter non vengono eseguiti con [`parallelMode`](#parallelmode-1).

</Option>

#### formatOptions {#formatoptions}

<Option type="object">

Opzioni da fornire ai formatter

</Option>

#### tagsInTitle {#tagsintitle}

<Option type="Boolean" default="false">

Aggiunge i tag di cucumber al nome della feature o dello scenario

</Option>
***Nota che questa è un'opzione specifica di @wdio/cucumber-framework e non è riconosciuta da cucumber-js stesso***<br/>

#### ignoreUndefinedDefinitions {#ignoreundefineddefinitions}

<Option type="Boolean" default="false">

Segnala uno step non definito come in sospeso, con ` (undefined step)` alla fine del titolo, senza far fallire l'esecuzione.

</Option>
***Nota che questa è un'opzione specifica di @wdio/cucumber-framework e non è riconosciuta da cucumber-js stesso***<br/>

#### failAmbiguousDefinitions {#failambiguousdefinitions}

<Option type="Boolean" default="false">

Segnala uno step ambiguo (uno step che corrisponde a più di una definizione di step) come fallito, con l'elenco delle definizioni di step corrispondenti. Con `false`, lo step viene segnalato come saltato, con l'elenco come motivazione. In entrambi i casi, l'esecuzione fallisce. Eccezione: senza `parallelMode`, l'esecuzione ha successo con `ignoreUndefinedDefinitions: true` e `failAmbiguousDefinitions: false`.

</Option>
***Nota che questa è un'opzione specifica di @wdio/cucumber-framework e non è riconosciuta da cucumber-js stesso***<br/>

#### profiles {#profiles}

<Option type="string[]" default="[]">

I profili del file di configurazione di Cucumber da utilizzare.

</Option>
Cucumber unisce i valori in questo ordine: i valori predefiniti di Cucumber, poi i profili o il file di configurazione (senza [`file`](#file), il file predefinito di Cucumber nella cartella di lavoro, ad esempio `cucumber.js`), poi `cucumberOpts`. Quindi un valore in `cucumberOpts` prevale sul profilo, e un valore del profilo prevale sul valore predefinito di Cucumber. `tags` e `retryTagFilter` di entrambi vengono uniti con `and`, e le liste (ad esempio `require`, `import`, `name`) vengono sommate. Una cartella nel `require` o `import` di un profilo non viene caricata (usa un glob). `paths`, `requireModule` e `loader` di un profilo o file di configurazione non vengono utilizzati: i file feature provengono da `specs`, i moduli da `cucumberOpts.requireModule`, e il worker registra un avviso. Nemmeno `parallel` e `shard` di un profilo vengono utilizzati (è WebdriverIO a gestire i worker), e un profilo non attiva `publish`: impostalo in `cucumberOpts`.

#### file {#file}

<Option type="string | false" default="undefined">

Percorso del file di configurazione di Cucumber da caricare (assoluto o relativo alla cartella di lavoro), oppure `false` per non caricarne nessuno. Senza questa opzione, Cucumber cerca i propri file di configurazione predefiniti.

</Option>

#### dryRun {#dryrun}

<Option type="Boolean" default="false">

Non esegue né step né hook: Cucumber si limita ad associare ogni step alle sue definizioni, quindi gli step non definiti e ambigui vengono comunque segnalati. L'esecuzione non fallisce.

</Option>

#### worldParameters {#worldparameters}

<Option type="object" default="{}">

Parametri per il tuo World, disponibili come `this.parameters`.

</Option>

#### scenarioLevelReporter {#scenariolevelreporter}

<Option type="Boolean" default="false">

Segnala ogni scenario come un unico test. I suoi step e hook non vengono segnalati. Un `BeforeAll` / `AfterAll` viene comunque segnalato, come hook della feature.

</Option>
***Nota che questa è un'opzione specifica di @wdio/cucumber-framework e non è riconosciuta da cucumber-js stesso***<br/>

#### parallelMode {#parallelmode-1}

<Option type="'contexts' | 'userContexts'" default="undefined">

Esegue contemporaneamente gli scenari di un file feature, ciascuno nel proprio browsing context WebDriver BiDi. `'contexts'` condivide cookie e storage tra gli scenari, `'userContexts'` li isola. Richiede la capability `'wdio:experimentalBiDiCommands': true`. Vedi [Test paralleli in un file spec](./ParallelTests.md).

</Option>
***Nota che questa è un'opzione specifica di @wdio/cucumber-framework e non è riconosciuta da cucumber-js stesso***<br/>

#### maxParallelContexts {#maxparallelcontexts-1}

<Option type="number" default="os.cpus().length">

Numero di scenari eseguiti contemporaneamente quando è impostato [`parallelMode`](#parallelmode-1). Vedi [Test paralleli in un file spec](./ParallelTests.md#options).

</Option>
***Nota che questa è un'opzione specifica di @wdio/cucumber-framework e non è riconosciuta da cucumber-js stesso***<br/>

### Saltare i test in cucumber {#skipping-tests-in-cucumber}

Nota che se vuoi saltare un test utilizzando le normali funzionalità di filtraggio dei test di cucumber disponibili in `cucumberOpts`, lo farai per tutti i browser e i dispositivi configurati nelle capability. Per poter saltare gli scenari solo per specifiche combinazioni di capability senza avviare una sessione se non necessario, webdriverio fornisce la seguente sintassi di tag specifica per cucumber:

`@skip([condition])`

dove condition è una combinazione opzionale di proprietà delle capability con i relativi valori che, quando **tutte** corrispondono, causano il salto dello scenario o della feature contrassegnati. Ovviamente puoi aggiungere diversi tag a scenari e feature per saltare un test in diverse condizioni.

Puoi anche usare l'annotazione '@skip' per saltare i test senza modificare `tags`. In questo caso i test saltati verranno mostrati nel report dei test.

Ecco alcuni esempi di questa sintassi:
- `@skip` o `@skip()`: salterà sempre l'elemento contrassegnato
- `@skip(browserName="chrome")`: il test non verrà eseguito sui browser chrome.
- `@skip(browserName="firefox";platformName="linux")`: salterà il test nelle esecuzioni di firefox su linux.
- `@skip(browserName=["chrome","firefox"])`: gli elementi contrassegnati verranno saltati sia per i browser chrome sia per firefox.
- `@skip(browserName=/i.*explorer/)`: le capability con browser che corrispondono alla regexp verranno saltate (come `iexplorer`, `internet explorer`, `internet-explorer`, ...).

### Importare gli helper per le definizioni degli step {#import-step-definition-helper}

Per utilizzare helper per le definizioni degli step come `Given`, `When` o `Then` o gli hook, devi importarli da `@cucumber/cucumber`, ad esempio così:

```js
import { Given, When, Then } from '@cucumber/cucumber'
```

Se invece usi già Cucumber per altri tipi di test non correlati a WebdriverIO, per i quali utilizzi una versione specifica, devi importare questi helper nei tuoi test e2e dal pacchetto Cucumber di WebdriverIO, ad esempio:

```js
import { Given, When, Then, world, context } from '@wdio/cucumber-framework'
```

Ciò garantisce che tu utilizzi gli helper corretti all'interno del framework WebdriverIO e ti consente di usare una versione indipendente di Cucumber per altri tipi di test.

### Pubblicazione del report {#publishing-report}

Cucumber offre una funzionalità per pubblicare i report delle esecuzioni dei test su `https://reports.cucumber.io/`, che può essere controllata impostando il flag `publish` in `cucumberOpts` oppure configurando la variabile d'ambiente `CUCUMBER_PUBLISH_TOKEN`. Tuttavia, quando utilizzi `WebdriverIO` per l'esecuzione dei test, questo approccio presenta una limitazione: i report vengono aggiornati separatamente per ciascun file feature, rendendo difficile visualizzare un report consolidato.

Per superare questa limitazione, abbiamo introdotto un metodo basato su promise chiamato `publishCucumberReport` all'interno di `@wdio/cucumber-framework`. Questo metodo deve essere chiamato nell'hook `onComplete`, che è il punto ottimale in cui invocarlo. `publishCucumberReport` richiede come input la directory in cui sono memorizzati i report cucumber message.

Puoi generare report `cucumber message` configurando l'opzione `format` nelle tue `cucumberOpts`. È fortemente consigliato fornire un nome di file dinamico nell'opzione di formato `cucumber message` per evitare di sovrascrivere i report e garantire che ogni esecuzione dei test venga registrata correttamente.

Prima di utilizzare questa funzione, assicurati di impostare le seguenti variabili d'ambiente:
- CUCUMBER_PUBLISH_REPORT_URL: l'URL in cui vuoi pubblicare il report di Cucumber. Se non viene fornito, verrà utilizzato l'URL predefinito 'https://messages.cucumber.io/api/reports'.
- CUCUMBER_PUBLISH_REPORT_TOKEN: il token di autorizzazione necessario per pubblicare il report. Se questo token non è impostato, la funzione terminerà senza pubblicare il report.

Ecco un esempio delle configurazioni necessarie e del codice per l'implementazione:

```javascript
import { v4 as uuidv4 } from 'uuid'
import { publishCucumberReport } from '@wdio/cucumber-framework';

export const config = {
    // ... Altre opzioni di configurazione
    cucumberOpts: {
        // ... Configurazione delle opzioni di Cucumber
        format: [
            ['message', `./reports/${uuidv4()}.ndjson`],
            ['json', './reports/test-report.json']
        ]
    },
    async onComplete() {
        await publishCucumberReport('./reports');
    }
}
```

Nota che `./reports/` è la directory in cui verranno memorizzati i report `cucumber message`.

## Utilizzare Vitest {#using-vitest}

`@wdio/vitest-framework` esegue spec scritte con la sintassi di [Vitest](https://vitest.dev/) tramite il testrunner WDIO. Usalo quando vuoi l'API di Vitest, in particolare le [fixture](pageobjects#page-objects-as-fixtures) e `test.concurrent`. Altrimenti Mocha è la scelta predefinita. La guida al [framework Vitest](vitest-framework) tratta opzioni, globali, hook, mocking, snapshot, retry e limitazioni.

Per un nuovo progetto E2E per web o mobile, esegui `npm init wdio@latest . -- --framework vitest`, oppure scegli Vitest nella procedura guidata. Per un progetto esistente, esegui `npx wdio install framework vitest`. Questo comando installa l'adattatore e `vitest` e imposta `framework: 'vitest'`. Non aggiunge `vitestOpts`.

Per installare i pacchetti manualmente, segui i passaggi seguenti.

Installa il pacchetto adattatore, `@wdio/local-runner` e `vitest` da NPM:

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner vitest --save-dev
```

Poi imposta `framework: 'vitest'` nel tuo [file di configurazione](configurationfile):

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    framework: 'vitest',
    specs: ['./test/specs/**/*.spec.ts'],
    baseUrl: 'https://the-internet.herokuapp.com',
    capabilities: [{ browserName: 'chrome', webSocketUrl: true, 'wdio:experimentalBiDiCommands': true }],
    vitestOpts: {
        parallelMode: 'userContexts'
    }
}
```

Eseguilo con `npx wdio run wdio.conf.ts`.

## Utilizzare Serenity/JS {#using-serenityjs}

[Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) è un framework open-source progettato per rendere i test di accettazione e di regressione di sistemi software complessi più veloci, più collaborativi e più facili da scalare.

Per le suite di test WebdriverIO, Serenity/JS offre:
- [Reporting avanzato](https://serenity-js.org/handbook/reporting/?pk_campaign=wdio8&pk_source=webdriver.io) - Puoi usare Serenity/JS
  come sostituto diretto di qualsiasi framework WebdriverIO integrato per produrre report approfonditi sull'esecuzione dei test e documentazione vivente del tuo progetto.
- [API del Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) - Per rendere il tuo codice di test portabile e riutilizzabile tra progetti e team,
  Serenity/JS ti offre un [livello di astrazione](https://serenity-js.org/api/webdriverio?pk_campaign=wdio8&pk_source=webdriver.io) opzionale sopra le API native di WebdriverIO.
- [Librerie di integrazione](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io) - Per le suite di test che seguono il Screenplay Pattern,
  Serenity/JS fornisce anche librerie di integrazione opzionali per aiutarti a scrivere [test API](https://serenity-js.org/api/rest/?pk_campaign=wdio8&pk_source=webdriver.io),
  [gestire server locali](https://serenity-js.org/api/local-server/?pk_campaign=wdio8&pk_source=webdriver.io), [eseguire asserzioni](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io) e molto altro!

![Serenity BDD Report Example](/img/serenity-bdd-reporter.png)

### Installare Serenity/JS {#installing-serenityjs}

Per aggiungere Serenity/JS a un [progetto WebdriverIO esistente](https://webdriver.io/docs/gettingstarted), installa i seguenti moduli Serenity/JS da NPM:

```sh npm2yarn
npm install @serenity-js/{core,web,webdriverio,assertions,console-reporter,serenity-bdd} --save-dev
```

Scopri di più sui moduli Serenity/JS:
- [`@serenity-js/core`](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/web`](https://serenity-js.org/api/web/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/webdriverio`](https://serenity-js.org/api/webdriverio/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/assertions`](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/console-reporter`](https://serenity-js.org/api/console-reporter/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io)

### Configurare Serenity/JS {#configuring-serenityjs}

Per abilitare l'integrazione con Serenity/JS, configura WebdriverIO come segue:

<Tabs>
<TabItem value="wdio-conf-typescript" label="TypeScript" default>

```typescript title="wdio.conf.ts"
import { WebdriverIOConfig } from '@serenity-js/webdriverio';

export const config: WebdriverIOConfig = {

    // Indica a WebdriverIO di usare il framework Serenity/JS
    framework: '@serenity-js/webdriverio',

    // Configurazione di Serenity/JS
    serenity: {
        // Configura Serenity/JS per usare l'adattatore appropriato per il tuo test runner
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // Registra i servizi di reporting di Serenity/JS, detti anche "stage crew"
        crew: [
            // Opzionale, stampa i risultati dell'esecuzione dei test sullo standard output
            '@serenity-js/console-reporter',

            // Opzionale, produce report Serenity BDD e documentazione vivente (HTML)
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],

            // Opzionale, acquisisce automaticamente screenshot in caso di interazione fallita
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // Configura il tuo runner Cucumber
    cucumberOpts: {
        // vedi le opzioni di configurazione di Cucumber qui sotto
    },

    // ... oppure il runner Jasmine
    jasmineOpts: {
        // vedi le opzioni di configurazione di Jasmine qui sotto
    },

    // ... oppure il runner Mocha
    mochaOpts: {
        // vedi le opzioni di configurazione di Mocha qui sotto
    },

    runner: 'local',

    // Qualsiasi altra configurazione di WebdriverIO
};
```

</TabItem>
<TabItem value="wdio-conf-javascript" label="JavaScript">

```typescript title="wdio.conf.js"
export const config = {

    // Indica a WebdriverIO di usare il framework Serenity/JS
    framework: '@serenity-js/webdriverio',

    // Configurazione di Serenity/JS
    serenity: {
        // Configura Serenity/JS per usare l'adattatore appropriato per il tuo test runner
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // Registra i servizi di reporting di Serenity/JS, detti anche "stage crew"
        crew: [
            '@serenity-js/console-reporter',
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // Configura il tuo runner Cucumber
    cucumberOpts: {
        // vedi le opzioni di configurazione di Cucumber qui sotto
    },

    // ... oppure il runner Jasmine
    jasmineOpts: {
        // vedi le opzioni di configurazione di Jasmine qui sotto
    },

    // ... oppure il runner Mocha
    mochaOpts: {
        // vedi le opzioni di configurazione di Mocha qui sotto
    },

    runner: 'local',

    // Qualsiasi altra configurazione di WebdriverIO
};
```

</TabItem>
</Tabs>

Scopri di più su:
- [Opzioni di configurazione di Cucumber per Serenity/JS](https://serenity-js.org/api/cucumber-adapter/interface/CucumberConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Opzioni di configurazione di Jasmine per Serenity/JS](https://serenity-js.org/api/jasmine-adapter/interface/JasmineConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Opzioni di configurazione di Mocha per Serenity/JS](https://serenity-js.org/api/mocha-adapter/interface/MochaConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [File di configurazione di WebdriverIO](configurationfile)

### Produrre report Serenity BDD e documentazione vivente {#producing-serenity-bdd-reports-and-living-documentation}

I [report Serenity BDD e la documentazione vivente](https://serenity-bdd.github.io/docs/reporting/the_serenity_reports) sono generati da [Serenity BDD CLI](https://github.com/serenity-bdd/serenity-core/tree/main/serenity-cli),
un programma Java scaricato e gestito dal modulo [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io).

Per produrre report Serenity BDD, la tua suite di test deve:
- scaricare la Serenity BDD CLI, chiamando `serenity-bdd update`, che memorizza il `jar` della CLI nella cache locale
- produrre report intermedi Serenity BDD in formato `.json`, registrando [`SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io) secondo le [istruzioni di configurazione](#configuring-serenityjs)
- invocare la Serenity BDD CLI quando vuoi produrre il report, chiamando `serenity-bdd run`

Il pattern utilizzato da tutti i [Project Template di Serenity/JS](https://serenity-js.org/handbook/project-templates/?pk_campaign=wdio8&pk_source=webdriver.io#webdriverio) si basa
sull'uso di:
- uno script NPM [`postinstall`](https://docs.npmjs.com/cli/v9/using-npm/scripts#life-cycle-operation-order) per scaricare la Serenity BDD CLI
- [`npm-failsafe`](https://www.npmjs.com/package/npm-failsafe) per eseguire il processo di reporting anche se la suite di test stessa è fallita (che è proprio il momento in cui i report dei test servono di più...).
- [`rimraf`](https://www.npmjs.com/package/rimraf) come metodo pratico per rimuovere eventuali report dei test rimasti dall'esecuzione precedente

```json title="package.json"
{
  "scripts": {
    "postinstall": "serenity-bdd update",
    "clean": "rimraf target",
    "test": "failsafe clean test:execute test:report",
    "test:execute": "wdio wdio.conf.ts",
    "test:report": "serenity-bdd run"
  }
}
```

Per saperne di più su `SerenityBDDReporter`, consulta:
- le istruzioni di installazione nella [documentazione di `@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io),
- gli esempi di configurazione nella [documentazione API di `SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io),
- gli [esempi di Serenity/JS su GitHub](https://github.com/serenity-js/serenity-js/tree/main/examples).

### Utilizzare le API del Screenplay Pattern di Serenity/JS {#using-serenityjs-screenplay-pattern-apis}

Il [Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) è un approccio innovativo e incentrato sull'utente per scrivere test di accettazione automatizzati di alta qualità. Ti guida verso un uso efficace dei livelli di astrazione,
aiuta i tuoi scenari di test a catturare il linguaggio di business del tuo dominio e incoraggia buone abitudini di testing e di ingegneria del software nel tuo team.

Per impostazione predefinita, quando registri `@serenity-js/webdriverio` come `framework` di WebdriverIO,
Serenity/JS configura un [cast](https://serenity-js.org/api/core/class/Cast/?pk_campaign=wdio8&pk_source=webdriver.io) predefinito di [attori](https://serenity-js.org/api/core/class/Actor/?pk_campaign=wdio8&pk_source=webdriver.io),
in cui ogni attore può:
- [`BrowseTheWebWithWebdriverIO`](https://serenity-js.org/api/webdriverio/class/BrowseTheWebWithWebdriverIO/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`TakeNotes.usingAnEmptyNotepad()`](https://serenity-js.org/api/core/class/TakeNotes/?pk_campaign=wdio8&pk_source=webdriver.io)

Questo dovrebbe essere sufficiente per iniziare a introdurre scenari di test che seguono il Screenplay Pattern anche in una suite di test esistente, ad esempio:

```typescript title="specs/example.spec.ts"
import { actorCalled } from '@serenity-js/core'
import { Navigate, Page } from '@serenity-js/web'
import { Ensure, equals } from '@serenity-js/assertions'

describe('My awesome website', () => {
    it('can have test scenarios that follow the Screenplay Pattern', async () => {
        await actorCalled('Alice').attemptsTo(
            Navigate.to(`https://webdriver.io`),
            Ensure.that(
                Page.current().title(),
                equals(`WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO`)
            ),
        )
    })

    it('can have non-Screenplay scenarios too', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser)
            .toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

Per saperne di più sul Screenplay Pattern, consulta:
- [Il Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Test web con Serenity/JS](https://serenity-js.org/handbook/web-testing/?pk_campaign=wdio8&pk_source=webdriver.io)
- ["BDD in Action, Second Edition"](https://www.manning.com/books/bdd-in-action-second-edition)