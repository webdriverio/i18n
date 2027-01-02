---
id: debug-webdriverio-tests
title: Eseguire il debug dei test WebdriverIO
description: "Scopri perché un test WebdriverIO fallisce, sulla tua macchina o solo in CI, riproducendo la pagina, lo screenshot, le richieste di rete e l'output della console di ogni passaggio con DevTools."
---

Un test WebdriverIO che fallisce ti dice quale comando o asserzione si è interrotto, ma non com'era la pagina, quale richiesta è fallita o cosa diceva la console del browser in quel momento. [WebdriverIO DevTools](/docs/devtools) registra tutto questo per ogni comando. Usa la **live mode** per osservare un test che fallisce, ispezionare ogni passaggio ed eseguirlo di nuovo sulla tua macchina, e la **trace mode** per conservare un file riproducibile di ogni fallimento in CI. Funziona con Mocha, Jasmine e Cucumber, nei browser desktop e mobile e nelle app Appium. Un'app nativa non ha né pagina né console del browser, quindi in quel caso DevTools registra invece lo screenshot e l'albero degli elementi di ogni passaggio; consulta [Mobile Testing](/docs/devtools/mobile).

## Configurare DevTools {#set-up-devtools}

Installa il servizio:

```sh
npm install @wdio/devtools-service --save-dev
```

Aggiungilo alla tua configurazione:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: ['devtools'],
}
```

Il servizio richiede Node.js 22.23.4+, 24.22.1+ o 26.15.1+ e una sessione del browser con WebDriver BiDi (Chrome 114+, Firefox 130+), che WebdriverIO abilita automaticamente. Tutte le opzioni si trovano nella pagina [WebdriverIO DevTools](/docs/devtools/wdio).

## Eseguire il debug di un test che fallisce sulla tua macchina {#debug-a-failing-test-on-your-machine}

Esegui la spec che fallisce:

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

La dashboard di DevTools si apre in una nuova finestra del browser e si popola mentre il test viene eseguito. Al termine dell'esecuzione:

1. Seleziona il test fallito nella barra laterale. L'elenco **Actions** mostra i suoi comandi nell'ordine in cui sono stati eseguiti, e quello che è fallito è contrassegnato.
2. Seleziona un comando. Il riquadro del browser mostra la pagina com'era dopo quel comando, così puoi vedere se l'elemento che ti aspettavi era presente, nascosto o coperto.
3. Usa le schede in basso per trovare la causa:

| Vuoi sapere | Guarda |
| --- | --- |
| L'errore e la riga che lo ha generato | **Errors**, poi **Source** per vedere il codice del test |
| Con quali argomenti è stato chiamato il comando selezionato e cosa ha restituito | **Log** |
| Se una chiamata API è fallita o ha restituito qualcosa di inatteso | **Network**, poi seleziona una richiesta per vederne header, stato e tempi |
| Se l'app ha registrato un errore o lanciato un'eccezione | **Console** |

4. Correggi il test o l'app, poi fai clic su ▶ nella riga del test per eseguire di nuovo solo quel test. La nuova esecuzione avvia un processo di test nuovo, quindi esegue il codice modificato, e viene trasmessa nella stessa finestra.

Per fermarti invece in un punto del test e provare i comandi manualmente, usa [`browser.debug()`](/docs/debugging#the-debug-command).

## Eseguire il debug di un test che passa in locale ma fallisce in CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

In CI non c'è uno schermo su cui aprire una dashboard, quindi registra invece una trace. Passa alla trace mode solo in CI e conserva solo i test che sono falliti:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
            : {}
        ]
    ]
}
```

Al termine di ogni worker il servizio stampa il percorso di ogni trace conservata:

```text
DevTools trace saved to /path/to/project/test-results/login_e2e-logs-in-chrome/trace.zip
```

Le trace vengono scritte in una cartella `test-results/` accanto alla configurazione di WebdriverIO, oppure all'interno di `outputDir` se ne hai impostata una. Un test che passa non scrive nulla, quindi un'esecuzione senza errori non lascia nulla da caricare. Carica la cartella come artifact della build. Su GitHub Actions:

```yaml title=".github/workflows/test.yml"
      - name: Run tests
        run: npx wdio run wdio.conf.ts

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

Per aprire le trace, scarica l'artifact, estrailo ed esegui:

```sh
npx show-trace test-results/
```

Il [trace player](/docs/devtools/trace-player) elenca ogni test con il suo esito, mostrando prima i fallimenti. Ha le stesse schede della dashboard, più il time-travel del DOM, la scheda **A11y** per copiare un selettore funzionante e una filmstrip scorrevole dell'esecuzione. Per aprire una trace senza installare nulla, trascina la cartella su [trace.webdriver.io](https://trace.webdriver.io); il file viene letto nella scheda del browser e non viene caricato da nessuna parte.

Per impostazione predefinita, le trace mascherano i campi password e gli header `Authorization`, `Cookie` e `Set-Cookie`. Aggiungi l'opzione [`secrets`](/docs/devtools/dashboard#secret-redaction) per altri valori, come i token API, prima di condividere una trace.

## Eseguire il debug di un test instabile {#debug-a-flaky-test}

Un test instabile (flaky) fallisce in un'esecuzione e passa in quella successiva. Confronta le due esecuzioni invece di leggere due log affiancati.

Sulla tua macchina, passa il mouse sulla riga del test fallito e fai clic sull'icona bug-and-play accanto a ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) conserva l'esecuzione fallita, esegue di nuovo il test e apre la scheda **Compare** con entrambe le esecuzioni allineate comando per comando. Il primo comando in cui differiscono viene evidenziato, insieme ai valori attesi e ricevuti dell'asserzione.

In CI, ripeti una volta i test falliti e modifica la policy della sezione precedente in modo che conservi anche ogni test che ha richiesto un nuovo tentativo:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    mochaOpts: {
        retries: 1
    },
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
            : {}
        ]
    ]
}
```

Ogni tentativo scrive la propria cartella, ad esempio `test-results/login_e2e-logs-in-chrome/trace.zip` per il primo tentativo e `test-results/login_e2e-logs-in-chrome-retry1/trace.zip` per il nuovo tentativo, così puoi aprire il tentativo fallito accanto a quello che è passato. I nuovi tentativi impostati con `specFileRetries` vengono eseguiti in un nuovo worker e non vengono tracciati come retry; usa i retry propri del framework (`mochaOpts.retries` o `cucumberOpts.retry`). Le altre policy sono elencate in [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy).

## Affidare un fallimento a un coding agent {#hand-a-failure-to-a-coding-agent}

Ogni trace contiene `transcript.md`, un riepilogo in Markdown dei comandi del test con i relativi selettori, valori ed errori. Indirizza il tuo agent alla cartella del test fallito e chiedigli di leggere prima `transcript.md`, oppure fai clic su **Copy** nella scheda **Transcript** del player per incollare la trascrizione e gli errori in una chat. Imposta `traceFormat: 'ndjson-directory'` per scrivere la trace come file semplici che l'agent può leggere senza estrarli. [AI Agents](/docs/ai-agents) tratta il resto di questa configurazione.

## Risoluzione dei problemi {#troubleshooting}

**`test-results/` è vuota dopo un'esecuzione fallita.** Verifica che il job venga eseguito con `CI` impostata, in modo che la configurazione sopra selezioni la trace mode, e cerca la riga `DevTools trace saved to` nell'output. Con `tracePolicy: 'retain-on-failure'`, un test che è fallito e poi è passato a un nuovo tentativo conta come passato e non viene conservato; usa `'retain-on-failure-and-retries'` per conservarlo.

**La scheda Network è vuota per un'app nativa.** Un'app nativa non ha una pagina da cui leggere le richieste, e Appium non fornisce WebDriver BiDi. Cattura il traffico dell'app con il plugin appium-interceptor, che funziona su Android con Appium 3, come descritto in [Native app network](/docs/devtools/mobile#native-app-network). Per le sessioni Appium, imposta anche `'wdio:enforceWebDriverClassic': true` nel blocco delle capability.

## Passi successivi {#next-steps}

- [Trace Mode](/docs/devtools/wdio/trace-mode): tutte le opzioni delle trace, incluse granularità, conservazione, screenshot e video.
- [Trace Player](/docs/devtools/trace-player): le schede del player, le scorciatoie da tastiera e i link condivisibili.
- [Mobile Testing](/docs/devtools/mobile): eseguire il debug dei test Appium su Android e iOS.
- [Allure Integration](/docs/devtools/allure): allegare le trace a un report Allure.
- [Debugging](/docs/debugging): `browser.debug()`, breakpoint nell'IDE e profiling.