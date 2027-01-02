---
id: faq
title: FAQ
description: "Trova le risposte alle domande più comuni sull'installazione, l'utilizzo e la risoluzione dei problemi del server WebdriverIO MCP per l'automazione di browser e dispositivi mobili."
---

Domande frequenti su WebdriverIO MCP.

## Generale {#general}

### Cos'è MCP? {#what-is-mcp}

MCP (Model Context Protocol) è un protocollo aperto che consente ad assistenti AI come Claude di interagire con strumenti e servizi esterni. WebdriverIO MCP implementa questo protocollo per fornire funzionalità di automazione di browser e dispositivi mobili a Claude Desktop e Claude Code.

### Cosa posso automatizzare con WebdriverIO MCP? {#what-can-i-automate-with-webdriverio-mcp}

Puoi automatizzare:
-   **Browser desktop** (Chrome, Firefox, Edge, Safari) - navigazione, clic, digitazione, screenshot
-   **App iOS** - su simulatori o dispositivi reali
-   **App Android** - su emulatori o dispositivi reali
-   **App ibride** - passaggio tra contesti nativi e web
-   **Dispositivi cloud** - tramite i device cloud di BrowserStack, Sauce Labs, TestMu, TestingBot e Digital.ai

### Devo scrivere codice? {#do-i-need-to-write-code}

No! Questo è il vantaggio principale di MCP. Puoi descrivere ciò che vuoi fare in linguaggio naturale e Claude utilizzerà gli strumenti appropriati per portare a termine l'attività.

**Esempi di prompt:**
-   "Open Chrome and navigate to webdriver.io"
-   "Click the Get Started button"
-   "Take a screenshot of the current page"
-   "Start my iOS app and log in as test user"

## Installazione e configurazione {#installation--setup}

### Come installo WebdriverIO MCP? {#how-do-i-install-webdriverio-mcp}

Non è necessario installarlo separatamente. Il server MCP viene eseguito automaticamente tramite npx quando lo configuri nel tuo harness. Aggiungi questo alla tua configurazione:

```json
{
    "mcpServers": {
        "wdio-mcp": {
            "command": "npx",
            "args": ["-y", "@wdio/mcp"]
        }
    }
}
```

### Dove si trova il file di configurazione di Claude Desktop? {#where-is-the-claude-desktop-config-file}

-   **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
-   **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

### Ho bisogno di Appium per l'automazione del browser? {#do-i-need-appium-for-browser-automation}

No. L'automazione del browser richiede solo che il browser di destinazione sia installato. WebdriverIO gestisce automaticamente i driver.

### Ho bisogno di Appium per l'automazione mobile? {#do-i-need-appium-for-mobile-automation}

Sì. L'automazione mobile richiede:
1. Server Appium in esecuzione (`npm install -g appium && appium`)
2. Driver di piattaforma installati (`appium driver install xcuitest` per iOS, `appium driver install uiautomator2` per Android)
3. Strumenti di sviluppo appropriati (Xcode per iOS, Android SDK per Android)

## Automazione del browser {#browser-automation}

### Quali browser sono supportati? {#which-browsers-are-supported}

Chrome, Firefox, Edge e Safari sono tutti supportati. Usa il parametro `browser` in `start_session`:

```text
"Start a Firefox session"
"Start Chrome in headless mode"
```

### Posso eseguire il browser in modalità headless? {#can-i-run-the-browser-in-headless-mode}

Sì. La modalità headless è quella predefinita (`headless: true`). Chiedi a Claude di eseguirlo in modalità headed se vuoi vedere il browser:

"Start Chrome in headed mode (not headless)"

### Posso impostare la dimensione della finestra del browser? {#can-i-set-the-browser-window-size}

Sì. Puoi specificare le dimensioni all'avvio del browser:

"Start Chrome with a window size of 1920x1080"

Dimensioni supportate: da 400 a 3840 pixel di larghezza, da 400 a 2160 pixel di altezza. Il valore predefinito è 1280×800.

### Posso avviare il browser e navigare in un unico passaggio? {#can-i-start-the-browser-and-navigate-in-one-step}

Sì! Usa il parametro `navigationUrl`:

"Start Chrome and navigate to https://webdriver.io"

Questo è più efficiente rispetto ad avviare il browser e poi navigare separatamente.

### Come faccio a scattare screenshot? {#how-do-i-take-screenshots}

Basta chiedere:

"Take a screenshot of the current page"

Gli screenshot vengono ottimizzati automaticamente:
- Ridimensionati a una dimensione massima di 2000px
- Compressi a una dimensione massima del file di 1MB
- Formato: PNG o JPEG (selezionato automaticamente per una qualità ottimale)

### Posso interagire con gli iframe? {#can-i-interact-with-iframes}

Sì. Usa lo strumento `switch_frame` per passare a un iframe tramite selettore CSS o XPath. Gli strumenti successivi agiscono all'interno del frame selezionato finché non torni indietro. Ometti il selettore per tornare al frame di primo livello. Gli iframe devono avere la stessa origine della pagina principale.

### Posso eseguire JavaScript personalizzato? {#can-i-execute-custom-javascript}

Sì! Usa lo strumento `execute_script`:

"Execute script to get the page title"
"Execute script: return document.querySelectorAll('button').length"

### Posso collegarmi a una sessione di Chrome esistente? {#can-i-attach-to-an-existing-chrome-session}

Sì. Usa prima `launch_chrome` (apre Chrome con il debug remoto), poi `start_session` con `attach: true`.

"Launch Chrome with remote debugging, then attach to it"

### Posso lavorare con più schede? {#can-i-work-with-multiple-tabs}

Sì. Usa `get_tabs` per elencare le schede aperte e `switch_tab` per attivarne una specifica:

"Get all open tabs"
"Switch to the tab at index 1"

## Automazione mobile {#mobile-automation}

### Come avvio una sessione iOS o Android? {#how-do-i-start-an-ios-or-android-session}

Usa `start_session` con la piattaforma appropriata:

"Start my iOS app located at /path/to/MyApp.app on the iPhone 15 simulator"

"Start my Android app at /path/to/app.apk on the Pixel 7 emulator"

Oppure per un'app già installata:

"Start the app with noReset enabled on the iPhone 15 simulator"

### Posso testare su dispositivi reali? {#can-i-test-on-real-devices}

Sì! Per i dispositivi reali, avrai bisogno dell'UDID del dispositivo:

-   **iOS:** Collega il dispositivo, apri il Finder, fai clic sul dispositivo, fai clic sul numero di serie per visualizzare l'UDID
-   **Android:** Esegui `adb devices` nel terminale

Poi chiedi:

"Start my iOS app on the real device with UDID abc123..."

### Come gestisco le finestre di dialogo dei permessi? {#how-do-i-handle-permission-dialogs}

Per impostazione predefinita, i permessi vengono concessi automaticamente (`autoGrantPermissions: true`). Se devi testare i flussi dei permessi, puoi disattivare questa opzione:

"Start my app without automatically granting permissions"

### Quali gesti sono supportati? {#what-gestures-are-supported}

-   **Tap:** Tocca elementi o coordinate (`tap_element`)
-   **Swipe:** Scorri verso l'alto, il basso, sinistra o destra (`swipe`)
-   **Drag and Drop:** Trascina da un elemento a un altro o a delle coordinate (`drag_and_drop`)

`long_press` non è uno strumento. Esegui il comando `mobile:` di Appium per la pressione prolungata tramite `execute_script`.

### Come faccio a scorrere nelle app mobili? {#how-do-i-scroll-in-mobile-apps}

Usa i gesti di swipe:

"Swipe up to scroll down"
"Swipe down to scroll up"

### Posso ruotare il dispositivo? {#can-i-rotate-the-device}

Sì:

"Rotate the device to landscape"
"Rotate the device to portrait"

### Come gestisco le app ibride? {#how-do-i-handle-hybrid-apps}

Per le app con webview, puoi cambiare contesto:

"Get available contexts"
"Switch to the webview context"
"Switch back to native context"

### Posso eseguire comandi mobile di Appium? {#can-i-execute-appium-mobile-commands}

Sì! Usa lo strumento `execute_script`:

```text
Execute script "mobile: pressKey" with args [{ keycode: 4 }]  // Premi BACK su Android
Execute script "mobile: activateApp" with args [{ bundleId: "com.example.app" }]
Execute script "mobile: terminateApp" with args [{ bundleId: "com.example.app" }]
```

## Selezione degli elementi {#element-selection}

### Come fa l'assistente AI a sapere con quale elemento interagire? {#how-does-the-ai-assistant-know-which-element-to-interact-with}

Utilizza la risorsa `wdio://session/current/elements` oppure, su mobile ed Electron, lo strumento `get_elements` per identificare gli elementi interattivi sulla pagina/schermata. Ogni elemento è fornito con selettori pronti all'uso. Nei browser, `snapshot` offre la stessa vista sotto forma di albero di accessibilità con riferimenti (ref).

### E se ci sono troppi elementi nella pagina? {#what-if-there-are-too-many-elements-on-the-page}

Usa la paginazione per gestire elenchi di elementi di grandi dimensioni:

"Get the first 20 elements"
"Get elements with offset 20 and limit 20"

La risposta include `total`, `showing` e `hasMore` per aiutarti a navigare tra gli elementi.

### E se Claude fa clic sull'elemento sbagliato? {#what-if-claude-clicks-the-wrong-element}

Puoi essere più specifico:

-   Fornisci il testo esatto: "Click the button that says 'Submit Order'"
-   Fornisci un selettore: "Click the element with selector #submit-btn"
-   Fornisci un accessibility ID: "Click the element with accessibility ID loginButton"

### Qual è la migliore strategia di selezione per il mobile? {#whats-the-best-selector-strategy-for-mobile}

1. **Accessibility ID** (la migliore) - `~loginButton`
2. **Resource ID** (Android) - `id=login_button`
3. **Predicate String** (iOS) - `-ios predicate string:label == "Login"`
4. **XPath** (ultima risorsa) - più lento ma funziona ovunque

### Cos'è l'albero di accessibilità e quando dovrei usarlo? {#what-is-the-accessibility-tree-and-when-should-i-use-it}

L'albero di accessibilità fornisce informazioni semantiche sugli elementi della pagina (ruoli, nomi, stati). Nei browser, `snapshot` lo restituisce con i riferimenti (ref). Usalo quando:
- Devi trovare elementi tramite testo o ruolo di accessibilità (button, link, textbox, ecc.)
- Hai bisogno di informazioni semantiche dettagliate sugli elementi

`get_accessibility_tree` è disponibile solo per le sessioni Electron. Usalo lì per filtrare per ruolo:

"Get accessibility tree filtered to button and link roles"

## Gestione delle sessioni {#session-management}

### Posso avere più sessioni contemporaneamente? {#can-i-have-multiple-sessions-at-once}

Sì. Assegna a ogni sessione un `name` e avvia le sessioni aggiuntive con `onExisting: "keep"` in modo che la sessione predefinita continui a essere eseguita. Indirizza una sessione con `session: "<name>"` su qualsiasi strumento. I risultati di una sessione con nome iniziano con `[session: <name> (<id8>)]` quando la indirizzi o quando è attiva più di una sessione.

"Start a Firefox session named admin and keep the Chrome session running"

### Cosa succede quando chiudo una sessione? {#what-happens-when-i-close-a-session}

Dipende dal tipo di sessione e dalle impostazioni:

-   **Browser:** Il browser si chiude completamente
-   **Mobile con `noReset: false`:** L'app viene terminata
-   **Mobile con `noReset: true` o senza `appPath`:** L'app rimane aperta (la sessione si scollega automaticamente)

### Posso preservare lo stato dell'app tra una sessione e l'altra? {#can-i-preserve-app-state-between-sessions}

Sì! Usa l'opzione `noReset`:

"Start my app with noReset enabled"

Questo preserva lo stato di login, le preferenze e altri dati dell'app.

### Qual è la differenza tra chiudere e scollegare? {#whats-the-difference-between-close-and-detach}

-   **Close:** Termina completamente il browser/l'app
-   **Detach:** Disconnette l'automazione ma mantiene il browser/l'app in esecuzione

Detach è utile quando vuoi ispezionare manualmente lo stato dopo l'automazione.

### La mia sessione continua ad andare in timeout durante il debug {#my-session-keeps-timing-out-during-debugging}

Aumenta il timeout dei comandi:

"Start my app with newCommandTimeout of 300 seconds"

Il valore predefinito è 300 secondi. Per sessioni di debug molto lunghe, prova 600 secondi.

## Risoluzione dei problemi {#troubleshooting}

### Errore "Session not found" {#session-not-found-error}

Significa che non esiste alcuna sessione attiva. Avvia prima una sessione browser o app:

"Start Chrome and navigate to google.com"

### Errore "Element not found" {#element-not-found-error}

L'elemento potrebbe non essere visibile o potrebbe avere un selettore diverso. Prova a:

1. Chiedere a Claude di ottenere prima tutti gli elementi visibili
2. Fornire un selettore più specifico
3. Attendere il caricamento completo della pagina/app
4. Cercare elementi fuori schermo: su mobile o Electron, usa `get_elements` con `inViewportOnly: false`. Nei browser, `snapshot` non è limitato al viewport a meno che non passi `viewport: true`.

### Il browser non si avvia {#browser-wont-start}

1. Assicurati che il browser di destinazione sia installato
2. Verifica se un altro processo sta utilizzando la porta di debug (9222)
3. Prova la modalità headless

### Connessione ad Appium non riuscita {#appium-connection-failed}

Questo è il problema più comune all'avvio dell'automazione mobile.

1. **Verifica che Appium sia in esecuzione**: `curl http://localhost:4723/status`
2. Avvia Appium se necessario: `appium`
3. Verifica che la tua connessione Appium corrisponda al server (usa `appiumConfig` in `start_session`)
4. Assicurati che i driver siano installati: `appium driver list --installed`

:::tip
Il server MCP richiede che Appium sia in esecuzione prima di avviare sessioni mobile. Assicurati di avviare prima Appium:
```sh
appium
```
Le versioni future potrebbero includere la gestione automatica del servizio Appium.
:::

### Il simulatore iOS non si avvia {#ios-simulator-wont-start}

1. Assicurati che Xcode sia installato: `xcode-select --install`
2. Elenca i simulatori disponibili: `xcrun simctl list devices`
3. Controlla gli errori specifici del simulatore in Console.app

### L'emulatore Android non si avvia {#android-emulator-wont-start}

1. Imposta `ANDROID_HOME`: `export ANDROID_HOME=$HOME/Library/Android/sdk`
2. Controlla gli emulatori: `emulator -list-avds`
3. Avvia l'emulatore manualmente: `emulator -avd <avd-name>`
4. Verifica che il dispositivo sia connesso: `adb devices`

### Gli screenshot non funzionano {#screenshots-arent-working}

1. Per il mobile, assicurati che la sessione sia attiva
2. Per il browser, prova una pagina diversa (alcune pagine bloccano gli screenshot)
3. Controlla i log di Claude Desktop per eventuali errori

Gli screenshot vengono compressi automaticamente a un massimo di 1MB, quindi gli screenshot di grandi dimensioni funzioneranno ma potrebbero avere una qualità inferiore.

## Prestazioni {#performance}

### Perché l'automazione mobile è lenta? {#why-is-mobile-automation-slow}

L'automazione mobile comporta:
1. Comunicazione di rete con il server Appium
2. Comunicazione di Appium con il dispositivo/simulatore
3. Rendering e risposta del dispositivo

Suggerimenti per un'automazione più veloce:
-   Usa emulatori/simulatori invece di dispositivi reali durante lo sviluppo
-   Usa accessibility ID invece di XPath
-   Abilita `inViewportOnly: true` per il rilevamento degli elementi
-   Usa la paginazione (`limit`) per ridurre l'utilizzo di token

### Come posso velocizzare il rilevamento degli elementi? {#how-can-i-speed-up-element-detection}

Il server MCP ottimizza già il rilevamento degli elementi utilizzando il parsing del sorgente XML della pagina (2 chiamate HTTP contro oltre 600 per le query tradizionali degli elementi). Ulteriori suggerimenti:

-   Imposta `inViewportOnly: true` per filtrare gli elementi fuori schermo
-   Imposta `includeContainers: false` (predefinito)
-   Usa `limit` e `offset` per la paginazione su schermate di grandi dimensioni
-   Usa selettori specifici invece di cercare tutti gli elementi

### Gli screenshot sono lenti o non riescono {#screenshots-are-slow-or-failing}

Gli screenshot vengono ottimizzati automaticamente:
- Ridimensionati se più grandi di 2000px
- Compressi per rimanere sotto 1MB
- Convertiti in JPEG se il PNG è troppo grande

Questa ottimizzazione riduce i tempi di elaborazione e garantisce che Claude possa gestire l'immagine.

## Limitazioni {#limitations}

### Quali sono le limitazioni attuali? {#what-are-the-current-limitations}

-   **Nomi delle sessioni:** Le sessioni con nome esistono solo finché il processo del server è in esecuzione
-   **Supporto iframe:** Gli iframe della stessa origine sono supportati tramite `switch_frame`; gli iframe cross-origin non sono accessibili a causa delle restrizioni di sicurezza del browser
-   **Caricamento di file:** Non supportato direttamente tramite gli strumenti
-   **Audio/Video:** Impossibile interagire con la riproduzione multimediale
-   **Estensioni del browser:** Non supportate

### Posso usarlo per i test in produzione? {#can-i-use-this-for-production-testing}

WebdriverIO MCP è progettato per l'automazione interattiva assistita dall'AI. Per i test CI/CD in produzione, valuta l'utilizzo del test runner tradizionale di WebdriverIO con pieno controllo programmatico.

## Sicurezza {#security}

### I miei dati sono al sicuro? {#is-my-data-secure}

Il server MCP viene eseguito localmente sul tuo computer. Tutta l'automazione avviene tramite connessioni locali al browser/Appium. Nessun dato viene inviato a server esterni oltre a ciò verso cui navighi esplicitamente.

Quando si utilizza la modalità di trasporto HTTP (`--http`), il server accetta per impostazione predefinita solo connessioni da `localhost`; usa `--allowedHosts` e `--allowedOrigins` per controllare l'accesso. Consulta [Transport](./transport) per i dettagli.

### Claude può accedere alle mie password? {#can-claude-access-my-passwords}

Claude può vedere il contenuto della pagina e interagire con gli elementi, ma:
-   Le password nei campi `<input type="password">` sono mascherate
-   Dovresti evitare di automatizzare credenziali sensibili
-   Usa account di test per l'automazione

## Contribuire {#contributing}

### Come posso contribuire? {#how-can-i-contribute}

Visita il [repository GitHub](https://github.com/webdriverio/mcp) per:
-   Segnalare bug
-   Richiedere funzionalità
-   Inviare pull request

### Dove posso ottenere aiuto? {#where-can-i-get-help}

-   [Discord di WebdriverIO](https://discord.webdriver.io/)
-   [GitHub Issues](https://github.com/webdriverio/mcp/issues)
-   [Documentazione di WebdriverIO](https://webdriver.io/)