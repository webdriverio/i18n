---
id: organizingsuites
title: Organizzare la suite di test
description: "Organizza una suite di test in crescita condividendo i file di configurazione, raggruppando le spec in suite, eseguendo le spec in sequenza e includendo o escludendo i test."
---

Man mano che i progetti crescono, inevitabilmente vengono aggiunti sempre più test di integrazione. Questo aumenta il tempo di build e rallenta la produttività.

Per evitarlo, dovresti eseguire i tuoi test in parallelo. WebdriverIO testa già ogni spec (o _feature file_ in Cucumber) in parallelo all'interno di una singola sessione. In generale, cerca di testare una sola funzionalità per file di spec. Cerca di non avere né troppi né troppo pochi test in un file. (Tuttavia, non esiste una regola d'oro in questo caso.)

Una volta che i tuoi test hanno diversi file di spec, dovresti iniziare a eseguirli in modo concorrente. Per farlo, modifica la proprietà `maxInstances` nel tuo file di configurazione. WebdriverIO ti permette di eseguire i test con la massima concorrenza, il che significa che, indipendentemente da quanti file e test hai, possono essere eseguiti tutti in parallelo.  (Questo è comunque soggetto a determinati limiti, come la CPU del tuo computer, le restrizioni sulla concorrenza, ecc.)

> Supponiamo che tu abbia 3 diverse capability (Chrome, Firefox e Safari) e che tu abbia impostato `maxInstances` a `1`. Il test runner WDIO avvierà 3 processi. Pertanto, se hai 10 file di spec e imposti `maxInstances` a `10`, _tutti_ i file di spec verranno testati simultaneamente e verranno avviati 30 processi.

Puoi definire la proprietà `maxInstances` a livello globale per impostare l'attributo per tutti i browser.

Se gestisci la tua griglia WebDriver, potresti (ad esempio) avere più capacità per un browser rispetto a un altro. In tal caso, puoi _limitare_ `maxInstances` nel tuo oggetto capability:

```js
// wdio.conf.js
export const config = {
    // ...
    // imposta maxInstance per tutti i browser
    maxInstances: 10,
    // ...
    capabilities: [{
        browserName: 'firefox'
    }, {
        // maxInstances può essere sovrascritto per ogni capability. Quindi, se hai una griglia
        // WebDriver interna con solo 5 istanze di firefox disponibili, puoi assicurarti che non
        // vengano avviate più di 5 istanze alla volta.
        browserName: 'chrome'
    }],
    // ...
}
```

Per eseguire contemporaneamente anche i test *all'interno* di un singolo file di spec, ciascuno nella propria finestra del browser, consulta [Test paralleli in un file di spec](./ParallelTests.md).

## Ereditare dal file di configurazione principale {#inherit-from-main-config-file}

Se esegui la tua suite di test in più ambienti (ad es. dev e integrazione), può essere utile usare più file di configurazione per mantenere le cose gestibili.

Analogamente al [concetto di page object](pageobjects), la prima cosa di cui avrai bisogno è un file di configurazione principale. Contiene tutte le configurazioni che condividi tra gli ambienti.

Poi crea un altro file di configurazione per ogni ambiente e integra la configurazione principale con quelle specifiche dell'ambiente:

```js
// wdio.dev.config.js
import { deepmerge } from 'deepmerge-ts'
import wdioConf from './wdio.conf.js'

// usa il file di configurazione principale come predefinito ma sovrascrivi le informazioni specifiche dell'ambiente
export const config = deepmerge(wdioConf.config, {
    capabilities: [
        // altre capability definite qui
        // ...
    ],

    // esegui i test su sauce invece che in locale
    user: process.env.SAUCE_USERNAME,
    key: process.env.SAUCE_ACCESS_KEY,
    services: ['sauce']
}, { clone: false })

// aggiungi un reporter aggiuntivo
config.reporters.push('allure')
```

## Raggruppare le spec di test in suite {#grouping-test-specs-in-suites}

Puoi raggruppare le spec di test in suite ed eseguire singole suite specifiche invece di tutte.

Per prima cosa, definisci le tue suite nella configurazione WDIO:

```js
// wdio.conf.js
export const config = {
    // definisci tutti i test
    specs: ['./test/specs/**/*.spec.js'],
    // ...
    // definisci suite specifiche
    suites: {
        login: [
            './test/specs/login.success.spec.js',
            './test/specs/login.failure.spec.js'
        ],
        otherFeature: [
            // ...
        ]
    },
    // ...
}
```

Ora, se vuoi eseguire solo una singola suite, puoi passare il nome della suite come argomento CLI:

```sh
wdio wdio.conf.js --suite login
```

Oppure, esegui più suite contemporaneamente:

```sh
wdio wdio.conf.js --suite login --suite otherFeature
```

## Raggruppare le spec di test da eseguire in sequenza {#grouping-test-specs-to-run-sequentially}

Come descritto sopra, eseguire i test in modo concorrente offre dei vantaggi. Tuttavia, ci sono casi in cui sarebbe utile raggruppare i test per eseguirli in sequenza in una singola istanza. Esempi di questo sono principalmente i casi in cui il costo di setup è elevato, ad es. la transpilazione del codice o il provisioning di istanze cloud, ma esistono anche modelli di utilizzo avanzati che beneficiano di questa funzionalità.

Per raggruppare i test da eseguire in una singola istanza, definiscili come un array all'interno della definizione delle specs.

```json
    "specs": [
        [
            "./test/specs/test_login.js",
            "./test/specs/test_product_order.js",
            "./test/specs/test_checkout.js"
        ],
        "./test/specs/test_b*.js",
    ],
```
Nell'esempio sopra, i test 'test_login.js', 'test_product_order.js' e 'test_checkout.js' verranno eseguiti in sequenza in una singola istanza e ciascuno dei test "test_b*" verrà eseguito in modo concorrente in istanze individuali.

È anche possibile raggruppare le spec definite nelle suite, quindi ora puoi definire suite anche in questo modo:
```json
    "suites": {
        end2end: [
            [
                "./test/specs/test_login.js",
                "./test/specs/test_product_order.js",
                "./test/specs/test_checkout.js"
            ]
        ],
        allb: ["./test/specs/test_b*.js"]
},
```
e in questo caso tutti i test della suite "end2end" verrebbero eseguiti in una singola istanza.

Quando si eseguono i test in sequenza usando un pattern, i file di spec verranno eseguiti in ordine alfabetico

```json
  "suites": {
    end2end: ["./test/specs/test_*.js"]
  },
```

Questo eseguirà i file corrispondenti al pattern sopra nel seguente ordine:

```
  [
      "./test/specs/test_checkout.js",
      "./test/specs/test_login.js",
      "./test/specs/test_product_order.js"
  ]
```

## Eseguire test selezionati {#run-selected-tests}

In alcuni casi, potresti voler eseguire solo un singolo test (o un sottoinsieme di test) delle tue suite.

Con il parametro `--spec`, puoi specificare quale _suite_ (Mocha, Jasmine) o _feature_ (Cucumber) deve essere eseguita. Il percorso viene risolto in modo relativo rispetto alla tua directory di lavoro corrente.

Ad esempio, per eseguire solo il test di login:

```sh
wdio wdio.conf.js --spec ./test/specs/e2e/login.js
```

Oppure esegui più spec contemporaneamente:

```sh
wdio wdio.conf.js --spec ./test/specs/signup.js --spec ./test/specs/forgot-password.js
```

Se il valore di `--spec` non punta a un file di spec specifico, viene invece usato per filtrare i nomi dei file di spec definiti nella tua configurazione.

Per eseguire tutte le spec che contengono la parola "dialog" nel nome del file, potresti usare:

```sh
wdio wdio.conf.js --spec dialog
```

Nota che ogni file di test viene eseguito in un singolo processo del test runner. Poiché non analizziamo i file in anticipo (consulta la sezione successiva per informazioni su come passare i nomi dei file a `wdio` tramite pipe), _non puoi_ usare (ad esempio) `describe.only` all'inizio del tuo file di spec per indicare a Mocha di eseguire solo quella suite.

Questa funzionalità ti aiuterà a raggiungere lo stesso obiettivo.

Quando viene fornita l'opzione `--spec`, questa sovrascrive qualsiasi pattern definito dalle `specs` della configurazione o dalle `wdio:specs` di una capability.

## Escludere test selezionati {#exclude-selected-tests}

Quando necessario, se devi escludere uno o più file di spec specifici da un'esecuzione, puoi usare il parametro `--exclude` (Mocha, Jasmine) o feature (Cucumber).

Ad esempio, per escludere il test di login dall'esecuzione dei test:

```sh
wdio wdio.conf.js --exclude ./test/specs/e2e/login.js
```

Oppure, escludi più file di spec:

 ```sh
wdio wdio.conf.js --exclude ./test/specs/signup.js --exclude ./test/specs/forgot-password.js
```

Oppure, escludi un file di spec quando filtri usando una suite:

```sh
wdio wdio.conf.js --suite login --exclude ./test/specs/e2e/login.js
```

Ogni valore di `--exclude` è di per sé un percorso o una parola chiave, quindi puoi combinarli. Un valore contenente `/`, `\` o `*` è un percorso. Viene risolto a partire dalla cartella di lavoro, poi dalla cartella del file di configurazione. Un percorso che non corrisponde a nessun file genera un errore, oppure un avviso se passi anche una parola chiave.

Qualsiasi altro valore, come `dialog` o `login.js`, è una parola chiave: filtra i nomi dei file di spec definiti nella tua configurazione.

Per escludere tutte le spec che contengono la parola "dialog" nel nome del file, potresti usare:

```sh
wdio wdio.conf.js --exclude dialog
```

### Escludere un'intera suite {#exclude-an-entire-suite}

Puoi anche escludere un'intera suite tramite il suo nome. Se il valore di esclusione corrisponde al nome di una suite definita nella tua configurazione e non sembra un percorso di file, l'intera suite verrà saltata:

```sh
wdio wdio.conf.js --suite login --suite checkout --exclude login
```

Questo eseguirà solo la suite `checkout`, saltando completamente la suite `login`.

Le esclusioni miste (suite e pattern di spec) funzionano come previsto:

```sh
wdio wdio.conf.js --suite login --exclude dialog --exclude signup
```

In questo esempio, se `signup` è il nome di una suite definita, quella suite verrà esclusa. Il pattern `dialog` filtrerà tutti i file di spec che contengono "dialog" nel nome del file.

:::note
Se specifichi sia `--suite X` sia `--exclude X`, l'esclusione ha la precedenza e la suite `X` non verrà eseguita.
:::

Quando viene fornita l'opzione `--exclude`, questa sostituisce i pattern dell'`exclude` della configurazione. L'`wdio:exclude` di una capability continua comunque ad applicarsi.

## Eseguire suite e spec di test {#run-suites-and-test-specs}

Esegui un'intera suite insieme a singole spec.

```sh
wdio wdio.conf.js --suite login --spec ./test/specs/signup.js
```

## Eseguire più spec di test specifiche {#run-multiple-specific-test-specs}

A volte è necessario&mdash;nel contesto dell'integrazione continua e non solo&mdash;specificare più insiemi di spec da eseguire. L'utility da riga di comando `wdio` di WebdriverIO accetta nomi di file passati tramite pipe (da `find`, `grep` o altri).

I nomi di file passati tramite pipe sovrascrivono l'elenco di glob o nomi di file specificati nell'elenco `spec` della configurazione.

```sh
grep -r -l --include "*.js" "myText" | wdio wdio.conf.js
```

_**Nota:** Questo_ non _sovrascrive il flag `--spec` per l'esecuzione di una singola spec._

## Eseguire test specifici con MochaOpts {#running-specific-tests-with-mochaopts}

Puoi anche filtrare quali `suite|describe` e/o `it|test` specifici vuoi eseguire passando un argomento specifico di mocha: `--mochaOpts.grep` alla CLI di wdio.

```sh
wdio wdio.conf.js --mochaOpts.grep myText
wdio wdio.conf.js --mochaOpts.grep "Text with spaces"
```

_**Nota:** Mocha filtrerà i test dopo che il test runner WDIO avrà creato le istanze, quindi potresti vedere diverse istanze avviate ma non effettivamente eseguite._

## Escludere test specifici con MochaOpts {#exclude-specific-tests-with-mochaopts}

Puoi anche filtrare quali `suite|describe` e/o `it|test` specifici vuoi escludere passando un argomento specifico di mocha: `--mochaOpts.invert` alla CLI di wdio. `--mochaOpts.invert` esegue l'operazione opposta di `--mochaOpts.grep`

```sh
wdio wdio.conf.js --mochaOpts.grep "string|regex" --mochaOpts.invert
wdio wdio.conf.js --spec ./test/specs/e2e/login.js --mochaOpts.grep "string|regex" --mochaOpts.invert
```

_**Nota:** Mocha filtrerà i test dopo che il test runner WDIO avrà creato le istanze, quindi potresti vedere diverse istanze avviate ma non effettivamente eseguite._

## Interrompere i test dopo un fallimento {#stop-testing-after-failure}

Con l'opzione `bail`, puoi indicare a WebdriverIO di interrompere i test dopo il fallimento di un qualsiasi test.

Questo è utile con suite di test di grandi dimensioni quando sai già che la tua build fallirà, ma vuoi evitare la lunga attesa di un'esecuzione completa dei test.

L'opzione `bail` si aspetta un numero, che specifica quanti fallimenti di test possono verificarsi prima che WebDriver interrompa l'intera esecuzione dei test. Il valore predefinito è `0`, il che significa che vengono sempre eseguite tutte le spec di test che riesce a trovare.

Consulta la [pagina delle opzioni](configuration) per ulteriori informazioni sulla configurazione di bail.
## Gerarchia delle opzioni di esecuzione {#run-options-hierarchy}

Quando si dichiara quali spec eseguire, esiste una certa gerarchia che definisce quale pattern avrà la precedenza. Attualmente funziona così, dalla priorità più alta alla più bassa:

> argomento CLI `--spec` > capability `wdio:specs` > config `specs`
> argomento CLI `--exclude` > config `exclude`. L'`wdio:exclude` di una capability viene sempre aggiunto.

Se viene fornito solo il parametro di configurazione, verrà usato per tutte le capability. Tuttavia, se il pattern viene definito a livello di capability, verrà usato al posto del pattern della configurazione. Infine, qualsiasi pattern di spec definito dalla riga di comando sovrascriverà tutti gli altri pattern forniti.

### Usare pattern di spec definiti nelle capability {#using-capability-defined-spec-patterns}

Quando definisci un pattern di spec a livello di capability, questo sovrascriverà qualsiasi pattern definito a livello di configurazione. Ciò è utile quando è necessario separare i test in base alle diverse capability dei dispositivi. In casi come questo, è più utile usare un pattern di spec generico a livello di configurazione e pattern più specifici a livello di capability.

Ad esempio, supponiamo che tu abbia due directory, una per i test Android e una per i test iOS.

Il tuo file di configurazione potrebbe definire il pattern in questo modo, per i test non specifici per dispositivo:

```js
{
    specs: ['tests/general/**/*.js']
}
```

ma poi avrai capability diverse per i tuoi dispositivi Android e iOS, in cui i pattern potrebbero apparire così:

```json
{
  "platformName": "Android",
  "wdio:specs": [
    "tests/android/**/*.js"
  ]
}
```

```json
{
  "platformName": "iOS",
  "wdio:specs": [
    "tests/ios/**/*.js"
  ]
}
```

Se richiedi entrambe queste capability nel tuo file di configurazione, il dispositivo Android eseguirà solo i test sotto il namespace "android" e i test iOS verranno eseguiti solo sotto il namespace "ios"!

```js
//wdio.conf.js
export const config = {
    "specs": [
        "tests/general/**/*.js"
    ],
    "capabilities": [
        {
            platformName: "Android",
            "wdio:specs": ["tests/android/**/*.js"],
            //...
        },
        {
            platformName: "iOS",
            "wdio:specs": ["tests/ios/**/*.js"],
            //...
        },
        {
            platformName: "Chrome",
            //verranno usate le spec a livello di configurazione
        }
    ]
}
```