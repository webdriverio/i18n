---
id: devtools
title: DevTools
description: "Visualizza, controlla e ispeziona le esecuzioni dei test in un'interfaccia di debug basata su browser che funziona con WebdriverIO, Nightwatch.js e Selenium WebDriver."
---

DevTools ti aiuta a capire perché un test end-to-end fallisce. Mostra lo screenshot, la pagina, le richieste di rete e l'output della console di ogni passaggio in una dashboard live mentre i tuoi test vengono eseguiti, e conserva le stesse informazioni in file di trace riproducibili per i fallimenti in CI. Funziona con **WebdriverIO**, **Nightwatch.js**, **Selenium WebDriver** (qualsiasi runner) e **Python Selenium**, nei browser e nelle app Appium.

## Cosa Offre {#what-it-provides}

- **Riesegui i test in modo selettivo** - Fai clic su qualsiasi caso di test o suite per rieseguirlo istantaneamente ([dettagli](/docs/devtools/wdio/interactive-test-rerunning))
- **Preserve & Rerun (Compare)** - Salva uno snapshot di un test fallito, rieseguilo e confronta le due esecuzioni affiancate, allineate per comando ([dettagli](/docs/devtools/wdio/preserve-and-rerun))
- **Debug visivo** - Visualizza anteprime live del browser con screenshot automatici dopo ogni comando
- **Traccia l'esecuzione** - Visualizza log dettagliati dei comandi con timestamp e risultati
- **Monitora rete e console** - Ispeziona le chiamate API e i log JavaScript ([rete](/docs/devtools/wdio/network-logs) · [console](/docs/devtools/wdio/console-logs))
- **Naviga nel codice** - Passa direttamente ai file sorgente dei test con TestLens ([dettagli](/docs/devtools/wdio/testlens))
- **Registra le sessioni** - Video `.webm` continuo del browser, per ogni sessione ([dettagli](/docs/devtools/wdio/screencast))
- **Mobile** - Sessioni Appium (browser mobile, app native e ibride) in modalità live e trace ([dettagli](/docs/devtools/mobile))
- **Modalità trace** - Percorso di acquisizione headless che produce un artefatto `trace.zip` portabile per la riproduzione offline o l'utilizzo da parte di agenti ([dettagli](/docs/devtools/wdio/trace-mode))

## Come Funziona {#how-it-works}

1. Avvia i tuoi test come di consueto
2. DevTools apre automaticamente una finestra del browser all'indirizzo `http://localhost:3000`
3. L'interfaccia mostra in tempo reale la gerarchia dei test, l'anteprima del browser, la timeline dei comandi e i log
4. Al termine dei test, fai clic su qualsiasi test per rieseguirlo; la riesecuzione avviene in un nuovo processo di test e viene trasmessa nella stessa finestra della dashboard

## Scegli il Tuo Framework {#choose-your-framework}

- **[WebdriverIO](/docs/devtools/wdio)**: `@wdio/devtools-service` esegue il debug dei test WebdriverIO eseguiti con Mocha, Jasmine o Cucumber, nei browser e nelle app Appium.
- **[Nightwatch](/docs/devtools/nightwatch)**: `@wdio/nightwatch-devtools` esegue il debug dei test Nightwatch.js, nei browser e nelle app Appium, senza alcuna modifica ai tuoi test.
- **[Selenium](/docs/devtools/selenium)**: `@wdio/selenium-devtools` esegue il debug dei test Selenium WebDriver in JavaScript eseguiti con Mocha, Jest, Cucumber o uno script semplice.
- **[Python Selenium](/docs/devtools/selenium)**: `selenium-devtools-py` esegue il debug dei test Python Selenium eseguiti con pytest o uno script semplice (vedi le schede Python).

Per aprire un file di trace, esegui `show-trace`. È incluso in ogni adapter e in `@wdio/devtools-backend`, il server alla base della dashboard ([Trace Player](/docs/devtools/trace-player)).

## Debug di un Test Fallito {#debug-a-failing-test}

Guide passo passo per scoprire perché un test fallisce, sulla tua macchina, come test instabile (flaky) o solo in CI: [WebdriverIO](/docs/devtools/debug-webdriverio-tests), [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript e Python) e [Nightwatch](/docs/devtools/debug-nightwatch-tests).