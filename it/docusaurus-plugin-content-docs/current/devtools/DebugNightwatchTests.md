---
id: debug-nightwatch-tests
title: Eseguire il debug dei test Nightwatch
description: "Esegui il debug dei test Nightwatch.js senza modificarli, riproducendo la pagina, lo screenshot, le richieste di rete e l'output della console di ogni comando, sulla tua macchina e in CI."
---

Un test Nightwatch che fallisce ti dice quale comando o asserzione si è rotto, ma non com'era la pagina, quale richiesta è fallita o cosa diceva la console del browser in quel momento. [WebdriverIO DevTools](/docs/devtools) registra tutto questo per ogni comando Nightwatch, a partire da una sola voce nella tua configurazione di Nightwatch e senza alcuna modifica ai tuoi file di test. Usa la **modalità live** per osservare un test che fallisce, ispezionare ogni passaggio e rieseguirlo sulla tua macchina, e la **modalità trace** per conservare in CI un file riproducibile dei fallimenti. Funziona con le interfacce `describe`/`it` ed exports-object di Nightwatch e con Cucumber, nei browser desktop e mobile e nelle app Appium. Un'app nativa non ha né una pagina né una console del browser, quindi in quel caso DevTools registra invece lo screenshot e l'albero degli elementi di ogni passaggio; vedi [Mobile Testing](/docs/devtools/mobile).

## Configurare DevTools {#set-up-devtools}

Installa l'adapter:

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

Aggiungilo alla tua configurazione come `globals`:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools()
    }
  }
}
```

`'goog:loggingPrefs'` consente all'adapter di leggere le richieste di rete da Chrome. `webSocketUrl: true` gli consente di caricare il proprio registratore di pagina prima che vengano eseguiti gli script della pagina stessa, così la pagina riprodotta è accurata subito dopo una navigazione. L'adapter richiede Node.js 22.23.4+, 24.22.1+ o 26.15.1+ e Nightwatch 3 o successivo. Per Cucumber, registra anche i suoi hook come mostrato nella pagina [Nightwatch DevTools](/docs/devtools/nightwatch#cucumber--bdd).

I tuoi test restano come sono. Questo è un normale test Nightwatch:

```js title="tests/login.js"
describe('login', function () {
  it('logs in with valid credentials', function (browser) {
    browser
      .navigateTo('https://the-internet.herokuapp.com/login')
      .setValue('#username', 'tomsmith')
      .setValue('#password', 'SuperSecretPassword!')
      .click('button[type="submit"]')
      .assert.textContains('#flash', 'You logged into a secure area')
  })
})
```

## Eseguire il debug di un test che fallisce sulla tua macchina {#debug-a-failing-test-on-your-machine}

Esegui il test che fallisce:

```sh
npx nightwatch tests/login.js
```

La dashboard di DevTools si apre in una nuova finestra del browser e si popola man mano che il test viene eseguito. L'esecuzione resta aperta al termine dei test, così puoi esaminare i risultati; chiudi la finestra della dashboard per terminarla. Quindi:

1. Seleziona il test fallito nella barra laterale. L'elenco **Actions** mostra i suoi comandi nell'ordine in cui sono stati eseguiti, e quello che è fallito è contrassegnato.
2. Seleziona un comando. Il riquadro del browser mostra la pagina com'era dopo quel comando, così puoi vedere se l'elemento che ti aspettavi era presente, nascosto o coperto.
3. Usa le schede in basso per trovare la causa:

| Vuoi sapere | Guarda |
| --- | --- |
| L'errore e la riga che lo ha generato | **Errors**, poi **Source** per vedere il codice del test |
| Con quali argomenti è stato chiamato il comando selezionato e cosa ha restituito | **Log** |
| Se una chiamata API è fallita o ha restituito qualcosa di inatteso | **Network**, poi seleziona una richiesta per vederne header, stato e tempi |
| Se l'app ha registrato un errore o lanciato un'eccezione | **Console** |

4. Correggi il test o l'app, poi fai clic su ▶ nella riga del test per rieseguire solo quel test. La riesecuzione avvia di nuovo Nightwatch con la tua configurazione, quindi esegue il codice modificato, e riporta i risultati nella stessa finestra.

I controlli `browser.assert` e `browser.verify`, inclusi quelli con `.not`, sono righe a sé stanti che riportano i valori attesi ed effettivi.

## Eseguire il debug di un test che passa in locale ma fallisce in CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

In CI non c'è uno schermo su cui aprire una dashboard, quindi registra invece un trace. Passa alla modalità trace solo in CI:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools(process.env.CI ? { mode: 'trace' } : {})
    }
  }
}
```

Questo scrive un trace per ogni sessione del browser in una cartella `test-results/` accanto ai tuoi test. Per gli scenari Cucumber e l'interfaccia exports-object puoi scrivere un trace per test e conservare solo quelli falliti:

```js
globals: nightwatchDevtools(process.env.CI
  ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
  : {})
```

Con l'interfaccia `describe`/`it`, Nightwatch segnala l'inizio di un test solo una volta per file, quindi un trace per test copre l'intero file e prende il nome dal suo primo test. In quel caso mantieni l'impostazione predefinita di un trace per sessione.

Carica le cartelle come artefatto di build. Su GitHub Actions:

```yaml title=".github/workflows/test.yml"
      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

Per aprire i trace, scarica l'artefatto, decomprimilo ed esegui:

```sh
npx show-trace test-results/
```

Il [trace player](/docs/devtools/trace-player) elenca ogni trace con il suo esito, a partire dai fallimenti. Ha le stesse schede della dashboard, più il time-travel del DOM, la scheda **A11y** e l'overlay degli elementi, che copiano un locator CSS da incollare in un comando Nightwatch, e una filmstrip scorrevole dell'esecuzione. Per aprire un trace senza installare nulla, trascina la cartella su [trace.webdriver.io](https://trace.webdriver.io); il file viene letto nella scheda del tuo browser e non viene caricato da nessuna parte.

Per impostazione predefinita, i trace mascherano i campi password e gli header `Authorization`, `Cookie` e `Set-Cookie`. Aggiungi l'opzione [`secrets`](/docs/devtools/dashboard#secret-redaction) per altri valori, come i token API, prima di condividere un trace.

## Eseguire il debug di un test instabile {#debug-a-flaky-test}

Un test instabile (flaky) fallisce in un'esecuzione e passa in quella successiva. Confronta le due esecuzioni invece di leggere due log affiancati.

Sulla tua macchina, passa il mouse sulla riga del test fallito e fai clic sull'icona bug-and-play accanto a ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) conserva l'esecuzione fallita, riesegue il test e apre la scheda **Compare** con le due esecuzioni allineate comando per comando. Il primo comando in cui differiscono viene evidenziato, insieme ai valori attesi e ricevuti dell'asserzione.

In CI, l'opzione `--retries` di Nightwatch riesegue un test all'interno della stessa esecuzione senza avvisare l'adapter, quindi un trace non può essere conservato solo perché un test ha richiesto un nuovo tentativo: un test che è fallito e poi è passato conta come passato. Per individuare un'instabilità in CI, conserva tutti i trace nelle esecuzioni in cui la stai cercando: ometti `tracePolicy`, così la modalità trace conserva tutto, come nella prima configurazione CI sopra.

## Affidare un fallimento a un agente di programmazione {#hand-a-failure-to-a-coding-agent}

Ogni trace contiene `transcript.md`, un riepilogo in Markdown dei comandi del test con i relativi selettori, valori ed errori. Indica al tuo agente il trace del test fallito e chiedigli di leggere prima `transcript.md`, oppure fai clic su **Copy** nella scheda **Transcript** del player per incollare la trascrizione e gli errori del fallimento in una chat.

## Risoluzione dei problemi {#troubleshooting}

**La scheda Network è vuota.** Aggiungi `'goog:loggingPrefs': { performance: 'ALL' }` a `desiredCapabilities` come mostrato nella configurazione. Per ricevere i messaggi della console e le richieste di rete in tempo reale, passa anche `bidi: true` a `nightwatchDevtools()` con `webSocketUrl: true` nelle capabilities.

**Il log riporta `Could not find nightwatch config` e `test rerun will be unavailable`.** I pulsanti ▶ e Preserve & Rerun avviano di nuovo Nightwatch con il tuo file di configurazione, quindi l'adapter deve trovarlo. Usa il file passato con `--config` (o `-c`), altrimenti il primo `nightwatch.conf.*` nella cartella corrente o in una cartella superiore. Passa `--config` oppure esegui Nightwatch da una cartella allo stesso livello del file di configurazione o sotto di esso.

**L'esecuzione non termina al completamento dei test.** In modalità live l'esecuzione attende che tu chiuda la finestra della dashboard. Premi Ctrl+C per terminarla lasciando la finestra aperta, oppure usa la modalità trace in CI.

## Passi successivi {#next-steps}

- [Nightwatch DevTools](/docs/devtools/nightwatch): tutte le opzioni, la configurazione di Cucumber, gli screencast e la cattura BiDi.
- [Trace Mode](/docs/devtools/wdio/trace-mode): cosa contiene un trace e come funzionano granularità e conservazione.
- [Trace Player](/docs/devtools/trace-player): le schede del player, le scorciatoie da tastiera e i link condivisibili.
- [Mobile Testing](/docs/devtools/mobile): esegui il debug dei test Appium su Android e iOS.