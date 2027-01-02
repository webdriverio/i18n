---
id: interactive-test-rerunning
title: Riesecuzione interattiva dei test e visualizzazione
description: "Osserva l'esecuzione dei test con anteprime live del browser e screenshot per ogni comando, quindi riesegui singoli test o suite dall'interfaccia di DevTools."
---

Osserva l'esecuzione dei tuoi test in tempo reale con anteprime live del browser e screenshot automatici acquisiti dopo ogni comando WebDriver. L'interfaccia mostra una timeline visiva completa dell'esecuzione dei test, illustrando lo stato esatto del browser a ogni passaggio.

Al termine dell'esecuzione iniziale dei test, fai clic su qualsiasi test case o suite nell'interfaccia di DevTools per rieseguirlo immediatamente. In questo modo non è necessario riavviare l'intero test runner né modificare il codice, velocizzando notevolmente i cicli di debug.

**Funzionalità principali:**
- **Visualizzazione in tempo reale** - Acquisizione automatica di screenshot dopo ogni comando (click, toBeExisting, ecc.)
- **Anteprima live del browser** - Visualizza lo stato corrente della tua applicazione durante l'esecuzione dei test
- **Timeline dei comandi** - Visualizza log dettagliati con timestamp per ogni azione
- **Riesecuzione interattiva** - Fai clic su qualsiasi test o suite per rieseguirlo immediatamente
- **Stessa finestra della dashboard** - Le riesecuzioni vengono trasmesse nella finestra della dashboard esistente, senza aprire nuove schede
- **Le riesecuzioni riutilizzano un browser** - La prima riesecuzione di un file di spec avvia un browser e lo mantiene aperto; ogni riesecuzione successiva di quel file si collega a esso, quindi non avvia alcun launcher, driver o browser e carica le pagine dalla cache del browser. Il browser viene reimpostato prima di ciascuna di queste riesecuzioni (le finestre aggiuntive vengono chiuse, i cookie eliminati, lo storage dell'ultima origine cancellato e la pagina lasciata su `about:blank`). "Esegui tutto", Cucumber, più capability e altri runner avviano un nuovo processo di test come in precedenza; disattiva questa funzionalità con `warmReruns: false`. Stop termina la sessione mantenuta, e la chiusura della dashboard le termina tutte. Il driver alla base di una sessione mantenuta viene arrestato insieme a essa quando è stato WebdriverIO ad avviarlo; un driver a cui la tua configurazione si connette (una `port`, un host o un percorso remoto, o credenziali cloud) viene lasciato in esecuzione. Una riesecuzione che termina prima di raggiungere la sessione mantenuta, ad esempio una la cui configurazione modificata non riesce a essere caricata, termina quella sessione, quindi la riesecuzione successiva del file avvia un nuovo browser. Lo stesso accade per una riesecuzione interrotta o andata in crash prima di aver completato la pulizia, poiché la sessione potrebbe ancora contenere ciò che quell'esecuzione aveva configurato
- **Cronologia scorrevole** - Rivedi qualsiasi momento dell'esecuzione dei test
- **Modalità watch** - Con `wdio run wdio.conf.ts --watch`, ogni esecuzione successiva alla modifica di un file di spec invia i risultati alla stessa dashboard: la riesecuzione si collega alla sessione del browser lasciata aperta dall'ultima esecuzione e viene mostrata come una nuova esecuzione

## Demo {#demo}

### ▶️ Test Runner {#️-test-runner}
![Test Runner Demo](/img/devtools/test-runner.gif)

### 🛠️ Test Rerunner {#️-test-rerunner}
![Test Rerunner Demo](/img/devtools/test-rerunner.gif)

### 🛑 Arresto del Test Runner {#-stop-test-runner}
![Stop Test Runner Demo](/img/devtools/stop-runner.gif)

### ⚡ Azioni, snapshot e log dei comandi {#-actions-snapshot--command-logs}
![Actions, Snapshot & Command Logs Demo](/img/devtools/actions-command-logs.gif)