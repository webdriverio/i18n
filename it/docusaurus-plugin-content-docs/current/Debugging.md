---
id: debugging
title: Debugging
description: "Esegui il debug dei test WebdriverIO con browser.debug, il replay in DevTools delle esecuzioni fallite, i breakpoint di VS Code o WebStorm, strategie per i test instabili e profilazione di CPU e heap."
---

Il debugging è molto più difficile quando diversi processi generano decine di test in più browser.

<iframe width="560" height="315" src="https://www.youtube.com/embed/_bw_VWn5IzU" frameborder="0" allowFullScreen></iframe>

Per cominciare, è estremamente utile limitare il parallelismo impostando `maxInstances` a `1` e selezionando solo le specifiche e i browser di cui è necessario eseguire il debug.

In `wdio.conf`:

```js
export const config = {
    // ...
    maxInstances: 1,
    specs: [
        '**/myspec.spec.js'
    ],
    capabilities: [{
        browserName: 'firefox'
    }],
    // ...
}
```

## Il comando Debug {#the-debug-command}

In molti casi, puoi usare [`browser.debug()`](/docs/api/browser/debug) per mettere in pausa il test e ispezionare il browser.

Anche l'interfaccia a riga di comando passerà in modalità REPL. Questa modalità ti permette di sperimentare con i comandi e gli elementi della pagina. In modalità REPL puoi accedere all'oggetto `browser`&mdash;o alle funzioni `$` e `$$`&mdash;proprio come nei tuoi test.

Quando usi `browser.debug()`, probabilmente dovrai aumentare il timeout del test runner per evitare che consideri il test fallito perché impiega troppo tempo. Ad esempio:

In `wdio.conf`:

```js
jasmineOpts: {
    defaultTimeoutInterval: (24 * 60 * 60 * 1000)
}
```

Consulta [timeouts](timeouts) per ulteriori informazioni su come farlo con altri framework.

Per proseguire con i test dopo il debugging, nella shell usa la scorciatoia `^C` o il comando `.exit`.

### Pausa per un coding agent (`--debug=agent`) {#pause-for-a-coding-agent---debugagent}

`wdio run --debug=agent` aumenta il timeout del framework a 24 ore e mette in pausa il worker quando una spec chiama `await browser.debug()` o quando un test fallisce. L'esecuzione stampa una riga come:

```text
Paused in cart.e2e.ts › adds a blue t-shirt. Inspect with `wdio session -s debug-0-0 snapshot`, continue with `wdio session -s debug-0-0 resume`.
```

Ispeziona il browser in pausa con [`wdio session`](/docs/session/debug) (`snapshot`, `exec`, …), quindi usa `wdio session -s debug-0-0 resume` per continuare. `wdio session -s debug-0-0 close` fa fallire il test in pausa con `Session closed from wdio session`. Il nome della sessione è `debug-<cid>` (`debug-0-0` per il primo worker). Il resto di questo flusso di lavoro è descritto nella sezione [WebdriverIO Session](/docs/session).

## Riprodurre un test fallito con DevTools {#replay-a-failed-test-with-devtools}

`browser.debug()` mette in pausa un test che è ancora in esecuzione. Per capire perché un test è già fallito, anche uno che fallisce solo in CI, [WebdriverIO DevTools](/docs/devtools) registra per ogni comando la pagina, lo screenshot, le richieste di rete e l'output della console, così puoi ripercorrere l'esecuzione passo dopo passo in seguito. Installa `@wdio/devtools-service`, aggiungi `'devtools'` a `services` in `wdio.conf`, esegui la spec che fallisce e seleziona il comando fallito nella dashboard. In CI, la modalità trace conserva un file riproducibile per ogni test fallito.

La guida [Debug WebdriverIO Tests](/docs/devtools/debug-webdriverio-tests) illustra un test che fallisce sulla tua macchina, un test che fallisce solo in CI e un test instabile. Lo stesso funziona per i test [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript e Python) e [Nightwatch](/docs/devtools/debug-nightwatch-tests).

## Configurazione dinamica {#dynamic-configuration}

Nota che `wdio.conf.js` può contenere Javascript. Poiché probabilmente non vorrai impostare permanentemente il timeout a 1 giorno, spesso può essere utile modificare queste impostazioni dalla riga di comando tramite una variabile d'ambiente.

Con questa tecnica puoi modificare dinamicamente la configurazione:

```js
const debug = process.env.DEBUG
const defaultCapabilities = ...
const defaultTimeoutInterval = ...
const defaultSpecs = ...

export const config = {
    // ...
    maxInstances: debug ? 1 : 100,
    capabilities: debug ? [{ browserName: 'chrome' }] : defaultCapabilities,
    execArgv: debug ? ['--inspect'] : [],
    jasmineOpts: {
      defaultTimeoutInterval: debug ? (24 * 60 * 60 * 1000) : defaultTimeoutInterval
    }
    // ...
}
```

Puoi quindi anteporre il flag `debug` al comando `wdio`:

```
$ DEBUG=true npx wdio wdio.conf.js --spec ./tests/e2e/myspec.test.js
```

...ed eseguire il debug del tuo file di spec con i DevTools!

## Debugging con Visual Studio Code (VSCode) {#debugging-with-visual-studio-code-vscode}

Se vuoi eseguire il debug dei tuoi test con i breakpoint nell'ultima versione di VSCode, hai due opzioni per avviare il debugger, di cui l'opzione 1 è il metodo più semplice:
 1. collegare automaticamente il debugger
 2. collegare il debugger tramite un file di configurazione

### VSCode Toggle Auto Attach {#vscode-toggle-auto-attach}

Puoi collegare automaticamente il debugger seguendo questi passaggi in VSCode:
 - Premi CMD + Shift + P (Linux e Macos) o CTRL + Shift + P (Windows)
 - Digita "attach" nel campo di input
 - Seleziona "Debug: Toggle Auto Attach"
 - Seleziona "Only With Flag"

 Tutto qui! Ora, quando esegui i tuoi test (ricorda che devi impostare il flag --inspect nella tua configurazione come mostrato in precedenza), il debugger si avvierà automaticamente e si fermerà al primo breakpoint che incontra.

### File di configurazione di VSCode {#vscode-configuration-file}

È possibile eseguire tutti i file di spec o solo quelli selezionati. Le configurazioni di debug devono essere aggiunte a `.vscode/launch.json`; per eseguire il debug della spec selezionata aggiungi la seguente configurazione:
```
{
    "name": "run select spec",
    "type": "node",
    "request": "launch",
    "args": ["wdio.conf.js", "--spec", "${file}"],
    "cwd": "${workspaceFolder}",
    "autoAttachChildProcesses": true,
    "program": "${workspaceRoot}/node_modules/@wdio/cli/bin/wdio.js",
    "console": "integratedTerminal",
    "skipFiles": [
        "${workspaceFolder}/node_modules/**/*.js",
        "${workspaceFolder}/lib/**/*.js",
        "<node_internals>/**/*.js"
    ]
},
```

Per eseguire tutti i file di spec rimuovi `"--spec", "${file}"` da `"args"`

Esempio: [.vscode/launch.json](https://github.com/mgrybyk/webdriverio-devtools/blob/master/.vscode/launch.json)

Ulteriori informazioni: https://code.visualstudio.com/docs/nodejs/nodejs-debugging

## Repl dinamico con Atom {#dynamic-repl-with-atom}

Se sei un hacker di [Atom](https://atom.io/) puoi provare [`wdio-repl`](https://github.com/kurtharriger/wdio-repl) di [@kurtharriger](https://github.com/kurtharriger), un repl dinamico che ti permette di eseguire singole righe di codice in Atom. Guarda [questo](https://www.youtube.com/watch?v=kdM05ChhLQE) video su YouTube per vedere una demo.

## Debugging con WebStorm / Intellij {#debugging-with-webstorm--intellij}
Puoi creare una configurazione di debug node.js come questa:
![Screenshot from 2021-05-29 17-33-33](https://user-images.githubusercontent.com/18728354/120088460-81844c00-c0a5-11eb-916b-50f21c8472a8.png)
Guarda questo [video su YouTube](https://www.youtube.com/watch?v=Qcqnmle6Wu8) per ulteriori informazioni su come creare una configurazione.

## Debugging di test instabili {#debugging-flaky-tests}

I test instabili (flaky) possono essere davvero difficili da debuggare, quindi ecco alcuni suggerimenti su come provare a riprodurre localmente il risultato instabile ottenuto nella tua CI.

### Confrontare un'esecuzione fallita con una riuscita {#compare-a-failed-run-with-a-passing-one}
[Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) di DevTools conserva l'esecuzione fallita, riesegue il test e allinea le due esecuzioni comando per comando, insieme alla rete e alla console, evidenziando il primo punto in cui differiscono. Vedi [Debug a flaky test](/docs/devtools/debug-webdriverio-tests#debug-a-flaky-test).

### Rete {#network}
Per eseguire il debug dell'instabilità legata alla rete usa il comando [throttleNetwork](https://webdriver.io/docs/api/browser/throttleNetwork).
```js
await browser.throttleNetwork('Regular3G')
```

### Velocità di rendering {#rendering-speed}
Per eseguire il debug dell'instabilità legata alla velocità del dispositivo usa il comando [throttleCPU](https://webdriver.io/docs/api/browser/throttleCPU).
Questo farà sì che le tue pagine vengano renderizzate più lentamente, una situazione che può essere causata da molti fattori, come l'esecuzione di più processi nella tua CI che potrebbero rallentare i tuoi test.
```js
await browser.throttleCPU(4)
```

### Velocità di esecuzione dei test {#test-execution-speed}

Se i tuoi test non sembrano esserne influenzati, è possibile che WebdriverIO sia più veloce dell'aggiornamento del framework frontend / browser. Questo accade quando si usano asserzioni sincrone, poiché WebdriverIO non ha più modo di ritentare queste asserzioni. Alcuni esempi di codice che può fallire per questo motivo:
```js
expect(elementList.length).toEqual(7) // list might not be populated at the time of the assertion
expect(await elem.getText()).toEqual('this button was clicked 3 times') // text might not be updated yet at the time of assertion resulting in an error ("this button was clicked 2 times" does not match the expected "this button was clicked 3 times")
expect(await elem.isDisplayed()).toBe(true) // might not be displayed yet
```
Per risolvere questo problema, si dovrebbero invece usare asserzioni asincrone. Gli esempi precedenti diventerebbero così:
```js
await expect(elementList).toBeElementsArrayOfSize(7)
await expect(elem).toHaveText('this button was clicked 3 times')
await expect(elem).toBeDisplayed()
```
Usando queste asserzioni, WebdriverIO attenderà automaticamente finché la condizione non è soddisfatta. Nel caso di asserzioni sul testo, ciò significa che l'elemento deve esistere e il testo deve essere uguale al valore atteso.
Ne parliamo più approfonditamente nella nostra [Guida alle Best Practice](https://webdriver.io/docs/bestpractices#use-the-built-in-assertions).

## Profilazione delle prestazioni {#performance-profiling}

WebdriverIO ti permette di acquisire profili delle prestazioni dei tuoi test per individuare colli di bottiglia nell'esecuzione dei test o memory leak. Questa funzionalità utilizza le capacità di profilazione native di Node.js.

### Profilazione della CPU {#cpu-profiling}

Per acquisire un profilo della CPU, puoi usare il flag CLI `--cpu-prof` o impostare `cpuProf: true` nella tua configurazione.

```bash
npx wdio run wdio.conf.js --cpu-prof
```

Questo genererà un file `.cpuprofile` nella directory `./profiles` (predefinita) per ogni processo worker. Puoi caricare questo file in **Chrome DevTools > Performance > Load Profile** per analizzare l'esecuzione.

### Profilazione dell'heap {#heap-profiling}

Per acquisire un profilo dell'heap, usa il flag CLI `--heap-prof` o imposta `heapProf: true` nella tua configurazione.

```bash
npx wdio run wdio.conf.js --heap-prof
```

Questo genera un file `.heapprofile` nella directory `./profiles` (utilizza il sampling heap profiler). Puoi caricarlo in **Chrome DevTools > Memory > Load** per analizzare l'utilizzo della memoria.

### Metriche temporali {#timing-metrics}

Quando la profilazione è abilitata, WebdriverIO registra automaticamente anche le metriche temporali delle fasi di setup, esecuzione e teardown del tuo test, aiutandoti a capire dove viene speso il tempo.

```
📊 Performance Metrics:
────────────────────────────────────────
  Setup:     1.25s
  Execution: 3.42s
  Teardown:  0.15s
```