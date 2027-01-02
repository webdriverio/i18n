---
id: modules
title: Moduli
description: Panoramica dei moduli pubblicati da WebdriverIO che puoi usare per costruire il tuo framework di automazione.
---

WebdriverIO pubblica vari moduli su NPM e su altri registri, che puoi utilizzare per costruire il tuo framework di automazione. Consulta altra documentazione sui tipi di configurazione di WebdriverIO [qui](/docs/setuptypes).

## `webdriver` e `devtools` {#webdriver-and-devtools}

I pacchetti di protocollo ([`webdriver`](https://www.npmjs.com/package/webdriver) e [`devtools`](https://www.npmjs.com/package/devtools)) espongono una classe con le seguenti funzioni statiche, che consentono di avviare sessioni:

#### `newSession(options, modifier, userPrototype, customCommandWrapper)` {#newsessionoptions-modifier-userprototype-customcommandwrapper}

Avvia una nuova sessione con capability specifiche. In base alla risposta della sessione, vengono forniti i comandi dei diversi protocolli.

##### Parametri {#paramaters}

- `options`: [Opzioni WebDriver](/docs/configuration#webdriver-options)
- `modifier`: funzione che permette di modificare l'istanza del client prima che venga restituita
- `userPrototype`: oggetto di proprietà che permette di estendere il prototipo dell'istanza
- `customCommandWrapper`: funzione che permette di incapsulare funzionalità attorno alle chiamate di funzione

##### Restituisce {#returns}

- Oggetto [Browser](/docs/api/browser)

##### Esempio {#example}

```js
const client = await WebDriver.newSession({
    capabilities: { browserName: 'chrome' }
})
```

#### `attachToSession(attachInstance, modifier, userPrototype, customCommandWrapper)` {#attachtosessionattachinstance-modifier-userprototype-customcommandwrapper}

Si collega a una sessione WebDriver o DevTools in esecuzione.

##### Parametri {#paramaters-1}

- `attachInstance`: istanza a cui collegare una sessione o almeno un oggetto con una proprietà `sessionId` (ad es. `{ sessionId: 'xxx' }`)
- `modifier`: funzione che permette di modificare l'istanza del client prima che venga restituita
- `userPrototype`: oggetto di proprietà che permette di estendere il prototipo dell'istanza
- `customCommandWrapper`: funzione che permette di incapsulare funzionalità attorno alle chiamate di funzione

##### Restituisce {#returns-1}

- Oggetto [Browser](/docs/api/browser)

##### Esempio {#example-1}

```js
const client = await WebDriver.newSession({...})
const clonedClient = await WebDriver.attachToSession(client)
```

#### `reloadSession(instance)` {#reloadsessioninstance}

Ricarica una sessione a partire dall'istanza fornita.

##### Parametri {#paramaters-2}

- `instance`: istanza del pacchetto da ricaricare

##### Esempio {#example-2}

```js
const client = await WebDriver.newSession({...})
await WebDriver.reloadSession(client)
```

## `webdriverio` {#webdriverio}

Analogamente ai pacchetti di protocollo (`webdriver` e `devtools`), puoi utilizzare anche le API del pacchetto WebdriverIO per gestire le sessioni. Le API possono essere importate usando `import { remote, attach, multiRemote, attachMultiRemote } from 'webdriverio` e offrono le seguenti funzionalità:

#### `remote(options, modifier)` {#remoteoptions-modifier}

Avvia una sessione WebdriverIO. L'istanza contiene tutti i comandi del pacchetto di protocollo, ma con funzioni di ordine superiore aggiuntive; consulta la [documentazione API](/docs/api).

##### Parametri {#paramaters-3}

- `options`: [Opzioni WebdriverIO](/docs/configuration#webdriverio)
- `modifier`: funzione che permette di modificare l'istanza del client prima che venga restituita

##### Restituisce {#returns-2}

- Oggetto [Browser](/docs/api/browser)

##### Esempio {#example-3}

```js
import { remote } from 'webdriverio'

const browser = await remote({
    capabilities: { browserName: 'chrome' }
})
```

#### `attach(attachOptions)` {#attachattachoptions}

Si collega a una sessione WebdriverIO in esecuzione.

##### Parametri {#paramaters-4}

- `attachOptions`: istanza a cui collegare una sessione o almeno un oggetto con una proprietà `sessionId` (ad es. `{ sessionId: 'xxx' }`)

##### Restituisce {#returns-3}

- Oggetto [Browser](/docs/api/browser)

##### Esempio {#example-4}

```js
import { remote, attach } from 'webdriverio'

const browser = await remote({...})
const newBrowser = await attach(browser)
```

#### `multiRemote(multiRemoteOptions)` {#multiremotemultiremoteoptions}

Avvia un'istanza multi-remote che consente di controllare più sessioni all'interno di una singola istanza. Consulta i nostri [esempi multi-remote](https://github.com/webdriverio/webdriverio/tree/main/examples/multiremote) per casi d'uso concreti.

##### Parametri {#paramaters-5}

- `multiRemoteOptions`: un oggetto con chiavi che rappresentano il nome del browser e le relative [Opzioni WebdriverIO](/docs/configuration#webdriverio).

##### Restituisce {#returns-4}

- Oggetto [Browser](/docs/api/browser)

##### Esempio {#example-5}

```js
import { multiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: {
        capabilities: { browserName: 'chrome' }
    },
    myFirefoxBrowser: {
        capabilities: { browserName: 'firefox' }
    }
})
await matrix.url('http://json.org')
await matrix.getInstance('browserA').url('https://google.com')

console.log(await matrix.getTitle())
// restituisce ['Google', 'JSON']
```

#### `attachMultiRemote(attachOptions, { automationProtocol })` {#attachmultiremoteattachoptions--automationprotocol-}

Collega un'istanza multi-remote a sessioni già in esecuzione, ad es. per riutilizzare le sessioni di una precedente chiamata `multiRemote`. Se il collegamento di un'istanza fallisce, la funzione viene rifiutata con quell'errore e le sessioni restano aperte: appartengono al chiamante. Le istanze che si sono collegate chiudono la propria connessione WebDriver Bidi.

##### Parametri {#paramaters-6}

- `attachOptions`: un oggetto con chiavi che rappresentano il nome del browser e le opzioni di [`attach`](#attachattachoptions) della relativa sessione (almeno `sessionId`)
- `automationProtocol` (opzionale): protocollo di automazione dell'istanza multi-remote, come per `multiRemote`

##### Restituisce {#returns-5}

- Oggetto [Browser](/docs/api/browser) con le istanze collegate, nell'ordine di `attachOptions`

##### Esempio {#example-6}

```js
import { multiRemote, attachMultiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: { capabilities: { browserName: 'chrome' } },
    myFirefoxBrowser: { capabilities: { browserName: 'firefox' } }
})

const attachOptions = Object.fromEntries(matrix.instances.map((name) => {
    const { sessionId, capabilities, options } = matrix.getInstance(name)
    return [name, { sessionId, capabilities, options }]
}))
const sameMatrix = await attachMultiRemote(attachOptions)
```

#### `Key` {#key}

Un oggetto contenente costanti di caratteri speciali da utilizzare con il comando [`browser.keys`](/docs/api/browser/keys). Queste costanti rappresentano tasti speciali che possono essere inviati al browser, come `Enter`, `Tab`, `Escape`, i tasti freccia, i tasti funzione e altri.

##### Esempio {#example-7}

```js
import { Key } from 'webdriverio'

// Premi il tasto Invio
await browser.keys(Key.Enter)

// Usa Ctrl+A per selezionare tutto (funziona su tutte le piattaforme)
await browser.keys([Key.Ctrl, 'a'])

// Naviga con i tasti freccia
await browser.keys([Key.ArrowDown, Key.ArrowDown, Key.Enter])
```

##### Tasti disponibili {#available-keys}

I seguenti tasti speciali sono disponibili tramite l'oggetto `Key`:

**Tasti modificatori:**

| Costante | Descrizione |
|----------|-------------|
| `Key.Ctrl` | Tasto Control multipiattaforma (Command su Mac, Control su Windows/Linux) |
| `Key.Control` | Tasto Control |
| `Key.Shift` | Tasto Shift |
| `Key.Alt` | Tasto Alt |
| `Key.Command` | Tasto Command (Mac) |
| `Key.NULL` | Tasto Null/rilascio — rilascia tutti i tasti modificatori attualmente premuti |

**Tasti di navigazione:**

| Costante | Descrizione |
|----------|-------------|
| `Key.Cancel` | Tasto Cancel |
| `Key.Help` | Tasto Help |
| `Key.Backspace` | Tasto Backspace |
| `Key.Tab` | Tasto Tab |
| `Key.Clear` | Tasto Clear |
| `Key.Return` | Tasto Return |
| `Key.Enter` | Tasto Enter |
| `Key.Pause` | Tasto Pause |
| `Key.Escape` | Tasto Escape |
| `Key.Space` | Tasto Spazio |
| `Key.PageUp` | Tasto Pagina su |
| `Key.PageDown` | Tasto Pagina giù |
| `Key.End` | Tasto Fine |
| `Key.Home` | Tasto Home |
| `Key.ArrowLeft` | Tasto Freccia sinistra |
| `Key.ArrowUp` | Tasto Freccia su |
| `Key.ArrowRight` | Tasto Freccia destra |
| `Key.ArrowDown` | Tasto Freccia giù |
| `Key.Insert` | Tasto Insert |
| `Key.Delete` | Tasto Delete |

**Tasti carattere:**

| Costante | Descrizione |
|----------|-------------|
| `Key.Semicolon` | Tasto punto e virgola |
| `Key.Equals` | Tasto uguale |

**Tasti del tastierino numerico:**

| Costante | Descrizione |
|----------|-------------|
| `Key.Numpad0` - `Key.Numpad9` | Tastierino numerico 0-9 |
| `Key.Multiply` | Moltiplicazione del tastierino numerico |
| `Key.Add` | Addizione del tastierino numerico |
| `Key.Separator` | Separatore del tastierino numerico |
| `Key.Subtract` | Sottrazione del tastierino numerico |
| `Key.Decimal` | Decimale del tastierino numerico |
| `Key.Divide` | Divisione del tastierino numerico |

**Tasti funzione:**

| Costante | Descrizione |
|----------|-------------|
| `Key.F1` - `Key.F12` | Tasti funzione da F1 a F12 |

**Altri tasti:**

| Costante | Descrizione |
|----------|-------------|
| `Key.ZenkakuHankaku` | Tasto Zenkaku/Hankaku (giapponese) |

:::info Tasti modificatori multipiattaforma

La costante `Key.Ctrl` offre un modo pratico per utilizzare il modificatore "control" su diversi sistemi operativi. Su macOS corrisponde al tasto `Command`, mentre su Windows e Linux corrisponde al tasto `Control`. È utile quando si scrivono test che devono funzionare su più piattaforme, ad es. per le operazioni di seleziona tutto (`Ctrl+A`), copia (`Ctrl+C`) o incolla (`Ctrl+V`).

:::

## `@wdio/cli` {#wdiocli}

Invece di richiamare il comando `wdio`, puoi anche includere il test runner come modulo ed eseguirlo in un ambiente arbitrario. Per farlo, dovrai richiedere il pacchetto `@wdio/cli` come modulo, in questo modo:

<Tabs
  defaultValue="esm"
  values={[
    {label: 'EcmaScript Modules', value: 'esm'},
    {label: 'CommonJS', value: 'cjs'}
  ]
}>
<TabItem value="esm">

```js
import Launcher from '@wdio/cli'
```

</TabItem>
<TabItem value="cjs">

```js
const Launcher = require('@wdio/cli').default
```

</TabItem>
</Tabs>

Successivamente, crea un'istanza del launcher ed esegui il test.

#### `Launcher(configPath, opts)` {#launcherconfigpath-opts}

Il costruttore della classe `Launcher` si aspetta l'URL del file di configurazione e un oggetto `opts` con impostazioni che sovrascriveranno quelle presenti nella configurazione.

##### Parametri {#paramaters-7}

- `configPath`: percorso del file `wdio.conf.js` da eseguire
- `opts`: argomenti ([`<RunCommandArguments>`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/types.ts#L51-L77)) per sovrascrivere i valori del file di configurazione

##### Esempio {#example-8}

```js
const wdio = new Launcher(
    '/path/to/my/wdio.conf.js',
    { spec: '/path/to/a/single/spec.e2e.js' }
)

wdio.run().then((exitCode) => {
    process.exit(exitCode)
}, (error) => {
    console.error('Launcher failed to start the test', error.stacktrace)
    process.exit(1)
})
```

Il comando `run` restituisce una [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise). Viene risolta se i test sono stati eseguiti, con successo o meno, e viene rifiutata se il launcher non è riuscito ad avviare l'esecuzione dei test.

## `@wdio/browser-runner` {#wdiobrowser-runner}

Quando esegui test unitari o di componenti usando il [browser runner](/docs/runner#browser-runner) di WebdriverIO, puoi importare utility di mocking per i tuoi test, ad es.:

```ts
import { fn, spyOn, mock, unmock } from '@wdio/browser-runner'
```

Sono disponibili i seguenti export con nome:

#### `fn` {#fn}

Funzione mock, scopri di più nella [documentazione ufficiale di Vitest](https://vitest.dev/api/mock.html#mock-functions).

#### `spyOn` {#spyon}

Funzione spy, scopri di più nella [documentazione ufficiale di Vitest](https://vitest.dev/api/mock.html#mock-functions).

#### `mock` {#mock}

Metodo per simulare (mock) un file o un modulo di dipendenza.

##### Parametri {#paramaters-8}

- `moduleName`: un percorso relativo al file da simulare oppure il nome di un modulo.
- `factory`: funzione che restituisce il valore simulato (opzionale)

##### Esempio {#example-9}

```js
mock('../src/constants.ts', () => ({
    SOME_DEFAULT: 'mocked out'
}))

mock('lodash', (origModuleFactory) => {
    const origModule = await origModuleFactory()
    return {
        ...origModule,
        pick: fn()
    }
})
```

#### `unmock` {#unmock}

Rimuove il mock di una dipendenza definita all'interno della directory dei mock manuali (`__mocks__`).

##### Parametri {#paramaters-9}

- `moduleName`: nome del modulo di cui rimuovere il mock.

##### Esempio {#example-10}

```js
unmock('lodash')
```