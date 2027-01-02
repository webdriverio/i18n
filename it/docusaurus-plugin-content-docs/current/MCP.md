---
id: mcp
title: MCP (Model Context Protocol)
description: "Consenti agli assistenti AI di automatizzare browser e app mobile tramite il server MCP di WebdriverIO, con installazione, utilizzo con Claude e strumenti disponibili."
---

## Cosa può fare? {#what-can-it-do}

WebdriverIO MCP è un **server Model Context Protocol (MCP)** che consente agli assistenti AI di automatizzare e interagire con browser web e applicazioni mobile.

### Perché WebdriverIO MCP? {#why-webdriverio-mcp}

-   **Mobile-First**: A differenza dei server MCP solo per browser, WebdriverIO MCP supporta l'automazione di app native iOS e Android tramite Appium
-   **Selettori Cross-Platform**: Il rilevamento intelligente degli elementi genera automaticamente più strategie di localizzazione (accessibility ID, XPath, UiAutomator, predicati iOS)
-   **Ecosistema WebdriverIO**: Basato sul collaudato framework WebdriverIO con il suo ricco ecosistema di servizi e reporter

Fornisce un'interfaccia unificata per:

-   🖥️ **Browser Desktop** (Chrome, Firefox, Edge, Safari, con interfaccia grafica o headless)
-   **App Electron** (automazione del renderer, script del processo principale e deeplink)
-   📱 **App Mobile Native** (Simulatori iOS / Emulatori Android / Dispositivi Reali tramite Appium)
-   📳 **App Mobile Ibride** (cambio di contesto Native + WebView tramite Appium)
-   ☁️ **Dispositivi Cloud** (cloud di dispositivi reali e browser di BrowserStack, Sauce Labs, TestMu, TestingBot e Digital.ai)

attraverso il pacchetto [`@wdio/mcp`](https://www.npmjs.com/package/@wdio/mcp).

Questo permette agli assistenti AI di:

-   **Avviare e controllare browser** con dimensioni configurabili, modalità headless e navigazione iniziale opzionale
-   **Navigare siti web** e interagire con gli elementi (clic, digitazione, scorrimento)
-   **Analizzare il contenuto della pagina** tramite l'albero di accessibilità e il rilevamento degli elementi visibili con supporto alla paginazione
-   **Acquisire screenshot** ottimizzati automaticamente (ridimensionati, compressi fino a un massimo di 1MB)
-   **Gestire i cookie** per la gestione delle sessioni
-   **Controllare dispositivi mobile** inclusi i gesti (tap, swipe, drag and drop)
-   **Cambiare contesto** nelle app ibride tra nativo e webview
-   **Eseguire script** - JavaScript nei browser, comandi mobile Appium sui dispositivi
-   **Gestire funzionalità del dispositivo** come rotazione, tastiera, geolocalizzazione
-   e molto altro, consulta le opzioni [Strumenti](./mcp/tools) e [Configurazione](./mcp/configuration)

:::info

NOTA per le App Mobile
L'automazione mobile richiede un server Appium in esecuzione con i driver appropriati installati. Consulta i [Prerequisiti](#prerequisites) per le istruzioni di configurazione.

:::

## Installazione {#installation}

Il modo più semplice per usare `@wdio/mcp` è tramite npx, senza alcuna installazione locale:

```sh
npx @wdio/mcp
```

Oppure installalo globalmente:

```sh
npm install -g @wdio/mcp
```

## Utilizzo con Claude {#usage-with-claude}

Per usare WebdriverIO MCP con Claude, modifica il file di configurazione:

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

Dopo aver aggiunto la configurazione, riavvia il tuo harness. Gli strumenti di WebdriverIO MCP saranno disponibili per le attività di automazione di browser e dispositivi mobile.

### Utilizzo con Claude Code {#usage-with-claude-code}

Claude Code rileva automaticamente i server MCP. Puoi configurarlo nel file `.claude/settings.json` del tuo progetto, oppure in `.mcp.json`.

Oppure aggiungilo globalmente a .claude.json eseguendo:
```bash
claude mcp add --transport stdio wdio-mcp -- npx -y @wdio/mcp
```
Verificalo eseguendo il comando `/mcp` all'interno di Claude Code.

## Esempi di Avvio Rapido {#quick-start-examples}

### Automazione del Browser {#browser-automation}

Chiedi a Claude di automatizzare attività nel browser:

```
"Open Chrome and navigate to https://webdriver.io"
"Click the 'Get Started' button"
"Take a screenshot of the page"
"Find all visible links on the page"
```

### Automazione di App Mobile {#mobile-app-automation}

Chiedi a Claude di automatizzare app mobile:

```
"Start my iOS app on the iPhone 15 simulator"
"Tap the login button"
"Swipe up to scroll down"
"Take a screenshot of the current screen"
```

## Funzionalità {#capabilities}

### Automazione del Browser {#browser-automation-1}

| Funzionalità | Descrizione |
|---------|-------------|
| **Gestione delle Sessioni** | Avvia Chrome, Firefox, Edge o Safari in modalità con interfaccia/headless con dimensioni personalizzate; collegati a un'istanza Chrome esistente tramite CDP |
| **Navigazione** | Naviga verso URL; gestisci più schede |
| **Interazione con gli Elementi** | Clicca elementi, digita testo, trova elementi tramite vari selettori |
| **Analisi della Pagina** | Ottieni elementi interagibili (con paginazione), albero di accessibilità (con filtro per ruolo) |
| **Screenshot** | Acquisisci screenshot (ottimizzati automaticamente fino a un massimo di 1MB) |
| **Scorrimento** | Scorri verso l'alto/il basso di una quantità di pixel configurabile |
| **Gestione dei Cookie** | Ottieni, imposta ed elimina cookie |
| **Emulazione di Dispositivi** | Emula viewport di dispositivi mobile/tablet nel browser (richiede BiDi) |
| **Esecuzione di Script** | Esegui JavaScript personalizzato nel contesto del browser |

### Automazione di Electron {#electron-automation}

| Funzionalità | Descrizione |
|---------|-------------|
| **Gestione delle Sessioni** | Avvia un'app Electron con `platform: "electron"`; lo schema dei deeplink e la root del progetto vengono impostati all'avvio |
| **Automazione del Renderer** | Automatizza l'interfaccia del renderer dell'app |
| **Script del Processo Principale** | Esegui JavaScript con accesso alle API di Electron nel processo principale |
| **Deeplink** | Attiva deeplink tramite l'app in esecuzione |
| **Mocking** | Crea mock delle funzioni API di Electron (richiede `enable_tools` per il gruppo `mocks`) |

### Automazione di App Mobile (iOS/Android) {#mobile-app-automation-iosandroid}

| Funzionalità | Descrizione |
|---------|-------------|
| **Gestione delle Sessioni** | Avvia app su simulatori, emulatori o dispositivi reali |
| **Gesti Touch** | Tap (su elemento o coordinate), swipe, drag and drop |
| **Rilevamento degli Elementi** | Rilevamento intelligente degli elementi con più strategie di localizzazione e paginazione |
| **Ciclo di Vita dell'App** | Ottieni lo stato dell'app (in primo piano, in background, non in esecuzione, non installata) |
| **Cambio di Contesto** | Passa tra contesti nativi e webview nelle app ibride |
| **Controllo del Dispositivo** | Ruota il dispositivo, controllo della tastiera, override del GPS |
| **Permessi** | Gestione automatica di permessi e avvisi |
| **Esecuzione di Script** | Esegui comandi mobile Appium (pressKey, deepLink, shell, ecc.) |

### Provider Cloud {#cloud-providers}

| Funzionalità | Descrizione |
|---------|-------------|
| **Sessioni Browser** | Esegui sessioni browser su BrowserStack, Sauce Labs, TestMu, TestingBot o Digital.ai (Windows, macOS, Linux) |
| **Sessioni Mobile** | Esegui sessioni di app su dispositivi reali tramite BrowserStack, Sauce Labs, TestMu, TestingBot o Digital.ai |
| **Gestione delle App** | Carica file `.apk`/`.ipa`; elenca le app caricate in precedenza su tutti e cinque i provider |
| **Tunnel Locale** | Gestione automatica dei binari di tunnel specifici del provider per accedere a localhost |
| **Reportistica** | Etichetta le sessioni con label di progetto/build/sessione (funziona in modo identico su tutti i provider) |

## Prerequisiti {#prerequisites}

### Automazione del Browser {#browser-automation-2}

-   **Chrome, Firefox, Edge o Safari** devono essere installati
-   WebdriverIO gestisce automaticamente i driver

### Automazione Mobile {#mobile-automation}

#### iOS {#ios}

1. **Installa Xcode** dal Mac App Store
2. **Installa gli Xcode Command Line Tools**:
   ```sh
   xcode-select --install
   ```
3. **Installa Appium**:
   ```sh
   npm install -g appium
   ```
4. **Installa il driver XCUITest**:
   ```sh
   appium driver install xcuitest
   ```
5. **Avvia il server Appium**:
   ```sh
   appium
   ```
6. **Per i Simulatori**: Apri Xcode → Window → Devices and Simulators per creare/gestire i simulatori
7. **Per i Dispositivi Reali**: Avrai bisogno dell'UDID del dispositivo (identificatore univoco di 40 caratteri)

#### Android {#android}

1. **Installa Android Studio** e configura l'Android SDK
2. **Imposta le variabili d'ambiente**:
   ```sh
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```
3. **Installa Appium**:
   ```sh
   npm install -g appium
   ```
4. **Installa il driver UiAutomator2**:
   ```sh
   appium driver install uiautomator2
   ```
5. **Avvia il server Appium**:
   ```sh
   appium
   ```
6. **Crea un emulatore** tramite Android Studio → Virtual Device Manager
7. **Avvia l'emulatore** prima di eseguire i test

## Architettura {#architecture}

### Come Funziona {#how-it-works}

WebdriverIO MCP funge da ponte tra gli assistenti AI e l'automazione di browser/dispositivi mobile:

```
┌─────────────────┐     MCP Protocol      ┌─────────────────┐
│  Claude Desktop │ ◄──────────────────►  │    @wdio/mcp    │
│  or Claude Code │   (stdio or HTTP)     │     Server      │
└─────────────────┘                       └────────┬────────┘
                                                   │
                                             WebDriverIO API
                                                   │
                    ┌──────────────────────────────┼──────────────────────────────┐
                    │                              │                              │
            ┌───────▼───────┐             ┌───────▼───────┐             ┌───────▼───────┐
            │    Browser    │             │    Appium     │             │   Cloud        │
            │ (local/CDP)   │             │  (iOS/Android)│             │   Providers    │
            └───────────────┘             └───────────────┘             └───────────────┘
```

### Gestione delle Sessioni {#session-management}

-   **Sessioni multiple con nome**: assegna un `name` a una sessione in `start_session` o `attach_session`, ed essa verrà eseguita insieme alle altre quando avviata con `onExisting: "keep"`. Senza `keep`, una nuova sessione sostituisce quella attiva
-   **Selezione della sessione**: ogni strumento, tranne quelli senza sessione (`start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs`, `enable_tools`), accetta un argomento `session` con il nome o l'ID di una sessione. Senza di esso, lo strumento usa la sessione predefinita. I risultati sono preceduti da `[session: name (id8)]` quando viene passata una sessione di destinazione o quando è attiva più di una sessione
-   **Lo stato della sessione** viene mantenuto globalmente tra le chiamate agli strumenti
-   **Distacco automatico**: le sessioni con stato preservato (`noReset: true`) si scollegano automaticamente alla chiusura

### Rilevamento degli Elementi {#element-detection}

#### Browser (Web) {#browser-web}

-   Usa uno script del browser ottimizzato per trovare tutti gli elementi visibili e interagibili
-   Restituisce elementi con selettori CSS, ID, classi e informazioni ARIA
-   Supporta il filtro per viewport e la paginazione

#### Mobile (App Native) {#mobile-native-apps}

-   Usa un parsing efficiente del sorgente XML della pagina (2 chiamate HTTP contro oltre 600 per le query tradizionali)
-   Classificazione degli elementi specifica per piattaforma per Android e iOS
-   Genera più strategie di localizzazione per ciascun elemento:
    -   Accessibility ID (cross-platform, il più stabile)
    -   Attributo Resource ID / Name
    -   Corrispondenza di Text / Label
    -   XPath (completo e semplificato)
    -   UiAutomator (Android) / Predicati (iOS)

## Sintassi dei Selettori {#selector-syntax}

Il server MCP supporta più strategie di selezione. Consulta [Selettori](./mcp/selectors) per la documentazione dettagliata.

### Web (CSS/XPath) {#web-cssxpath}

```
# Selettori CSS
button.my-class
#element-id
[data-testid="login"]

# XPath
//button[@class='submit']
//a[contains(text(), 'Click')]

# Selettori di testo (specifici di WebdriverIO)
button=Exact Button Text
a*=Partial Link Text
```

### Mobile (Cross-Platform) {#mobile-cross-platform}

```
# Accessibility ID (consigliato - funziona su iOS e Android)
~loginButton

# Android UiAutomator
android=new UiSelector().text("Login")

# iOS Predicate String
-ios predicate string:label == "Login"

# iOS Class Chain
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# XPath (funziona su entrambe le piattaforme)
//android.widget.Button[@text="Login"]
//XCUIElementTypeButton[@label="Login"]
```

## Strumenti Disponibili {#available-tools}

Il server MCP fornisce 42 strumenti per l'automazione di browser, Electron e dispositivi mobile. Consulta [Strumenti](./mcp/tools) per il riferimento completo, inclusi gli strumenti nascosti finché un gruppo non viene abilitato con `enable_tools` (vedi [Visibilità degli strumenti](./mcp/tools#tool-visibility)).

### Flusso di Lavoro Consigliato {#recommended-workflow}

1. Acquisisci uno `snapshot` per leggere la pagina. I suoi riferimenti, come `e12`, sono ciò che gli altri strumenti accettano come selettori.
2. Agisci su quei riferimenti con `click_element`, `set_value` o `select_option`.
3. Per più passaggi consecutivi, come compilare un modulo e poi inviarlo, invia una sola chiamata `perform_actions` invece di una chiamata per ogni passaggio.

I riferimenti dell'ultimo risultato restano validi finché la pagina non cambia. Dopodiché, acquisisci un nuovo snapshot.

| Strumento | Piattaforma | Descrizione |
|------|----------|-------------|
| `start_session` | all | Avvia una sessione browser, Electron o mobile (locale o su provider cloud) |
| `attach_session` | all | Collegati a una sessione WebDriver o Appium esistente tramite ID o nome (gruppo `attach`) |
| `close_session` | all | Chiudi o scollegati da una sessione |
| `launch_chrome` | browser | Apri Chrome con il debug remoto per il collegamento CDP (gruppo `attach`) |
| `navigate` | browser | Carica un URL nella scheda corrente |
| `get_tabs` | browser | Elenca tutte le schede aperte |
| `switch_tab` | browser | Porta in primo piano una scheda tramite handle o indice |
| `switch_frame` | browser | Passa a un iframe tramite selettore, o torna al livello principale |
| `scroll` | browser | Scorri la pagina verso l'alto o verso il basso |
| `click_element` | all | Clicca un elemento (riferimento o selettore) |
| `set_value` | all | Sostituisci il testo di un input (riferimento o selettore) |
| `select_option` | browser | Seleziona un'opzione di `<select>` tramite il suo testo |
| `press_key` | browser | Premi un tasto o una combinazione nell'elemento con il focus |
| `perform_actions` | all | Esegui più passaggi di clic, compilazione, selezione, spunta, rimozione spunta o pressione tasti in una sola chiamata |
| `snapshot` | all | Albero di accessibilità con riferimenti per la pagina o la schermata dell'app |
| `get_elements` | ios, android, electron | Ottieni elementi interagibili (con filtri + paginazione) (gruppo `elements`) |
| `get_accessibility_tree` | electron | Ottieni l'albero di accessibilità (con filtro per ruolo) |
| `get_screenshot` | all | Acquisisci uno screenshot (ottimizzato automaticamente) |
| `get_cookies` | browser | Ottieni tutti i cookie o un cookie specifico (gruppo `cookies`) |
| `set_cookie` | browser | Imposta un cookie del browser (gruppo `cookies`) |
| `delete_cookies` | browser | Elimina tutti i cookie o uno solo (gruppo `cookies`) |
| `emulate_device` | browser | Emula il viewport di un dispositivo mobile/tablet (gruppo `device`) |
| `set_geolocation` | all | Sovrascrivi le coordinate GPS del dispositivo (gruppo `device`) |
| `execute_script` | all | Esegui JavaScript (browser) o comandi Appium (mobile) |
| `execute_electron_script` | electron | Esegui JavaScript nel processo principale di Electron |
| `trigger_electron_deeplink` | electron | Attiva un deeplink tramite l'app Electron in esecuzione |
| `mock` | all | Crea mock di richieste del browser o di API Electron (gruppo `mocks`) |
| `get_mock_calls` | all | Leggi le chiamate registrate di un mock (gruppo `mocks`) |
| `manage_mock` | all | Cancella, reimposta o ripristina un mock (gruppo `mocks`) |
| `open_web_extension` | browser | Installa un'estensione web e apri una delle sue pagine (gruppo `extensions`) |
| `query_docs` | all | Cerca nella documentazione di WebdriverIO per parola chiave |
| `tap_element` | mobile | Tocca un elemento o delle coordinate dello schermo |
| `swipe` | mobile | Gesto di swipe in una direzione |
| `drag_and_drop` | mobile | Trascina tra elementi o coordinate |
| `get_contexts` | mobile | Elenca i contesti nativi/webview disponibili |
| `switch_context` | mobile | Passa tra contesti nativi e webview |
| `rotate_device` | mobile | Ruota in verticale o in orizzontale |
| `hide_keyboard` | mobile | Nascondi la tastiera software |
| `get_app_state` | mobile | Ottieni lo stato del ciclo di vita dell'app |
| `list_apps` | cloud | Elenca le app caricate (BrowserStack, Sauce Labs, TestMu, TestingBot, Digital.ai) (gruppo `cloud-apps`) |
| `upload_app` | cloud | Carica un file `.apk`/`.ipa` su un provider cloud (gruppo `cloud-apps`) |
| `enable_tools` | all | Mostra gli strumenti nascosti di uno o più gruppi |

## Risorse MCP {#mcp-resources}

Oltre agli strumenti, il server espone lo stato delle sessioni in tempo reale come risorse MCP. Consulta [Risorse](./mcp/resources) per il riferimento completo.

| URI della Risorsa | Descrizione |
|-------------|-------------|
| `wdio://sessions` | Indice di tutte le sessioni |
| `wdio://session/current/elements` | Elementi interagibili (da preferire allo screenshot) |
| `wdio://session/current/screenshot` | Screenshot in base64 |
| `wdio://session/current/accessibility` | Albero di accessibilità |
| `wdio://session/current/cookies` | Cookie del browser |
| `wdio://session/current/tabs` | Schede aperte del browser |
| `wdio://session/current/contexts` | Contesti mobile disponibili |
| `wdio://session/current/context` | Contesto mobile attivo |
| `wdio://session/current/app-state/{bundleId}` | Stato del ciclo di vita dell'app mobile |
| `wdio://session/current/geolocation` | Override GPS corrente |
| `wdio://session/current/logs` | Log della sessione (console del browser, logcat, crashlog) |
| `wdio://session/current/capabilities` | Capabilities WebDriver grezze |
| `wdio://session/current/code` | Codice JS WebdriverIO generato |
| `wdio://session/current/steps` | Log dei passaggi della sessione |
| `wdio://session/{sessionId}/code` | JS generato per una sessione passata |
| `wdio://session/{sessionId}/steps` | Passaggi di una sessione passata |
| `wdio://browserstack/local-binary` | Istruzioni di configurazione di BrowserStack Local |
| `wdio://saucelabs/local-binary` | Istruzioni di configurazione di Sauce Connect Proxy |
| `wdio://testmu/local-binary` | Istruzioni di configurazione di TestMu Tunnel |
| `wdio://testingbot/local-binary` | Istruzioni di configurazione di TestingBot Tunnel |

## Gestione Automatica {#automatic-handling}

### Permessi {#permissions}

Per impostazione predefinita, il server MCP concede automaticamente i permessi alle app (`autoGrantPermissions: true`), eliminando la necessità di gestire manualmente le finestre di dialogo dei permessi durante l'automazione.

### Avvisi di Sistema {#system-alerts}

Gli avvisi di sistema (come "Consentire le notifiche?") vengono accettati automaticamente per impostazione predefinita (`autoAcceptAlerts: true`). È possibile configurarli per essere invece rifiutati con `autoDismissAlerts: true`.

## Trasporto {#transport}

Per impostazione predefinita, il server funziona tramite **stdio** (avviato come sottoprocesso dal client AI). Per i client che non supportano MCP basato su sottoprocessi (llama.cpp, modalità sicura di Codex), usa il **trasporto HTTP**:

```bash
npx @wdio/mcp --http --port 3000
```

Consulta [Trasporto](./mcp/transport) per tutte le opzioni, incluse `--allowedHosts` e `--allowedOrigins`.

## Ottimizzazione delle Prestazioni {#performance-optimization}

Il server MCP è ottimizzato per una comunicazione efficiente con gli assistenti AI:

-   **Formato TOON**: Usa la Token-Oriented Object Notation per un utilizzo minimo di token
-   **Parsing XML**: Il rilevamento degli elementi mobile usa 2 chiamate HTTP (contro le oltre 600 tradizionali)
-   **Compressione degli Screenshot**: Le immagini vengono compresse automaticamente fino a un massimo di 1MB
-   **Filtro per Viewport**: Per impostazione predefinita vengono restituiti solo gli elementi visibili
-   **Paginazione**: Gli elenchi di elementi di grandi dimensioni possono essere paginati per ridurre la dimensione della risposta

## Gestione degli Errori {#error-handling}

Tutti gli strumenti sono progettati con una gestione degli errori robusta:

-   Gli errori vengono restituiti come contenuto testuale (mai sollevati), mantenendo la stabilità del protocollo MCP
-   Messaggi di errore descrittivi aiutano a diagnosticare i problemi
-   Lo stato della sessione viene preservato anche quando singole operazioni falliscono

## Casi d'Uso {#use-cases}

### Quality Assurance {#quality-assurance}

-   Esecuzione di casi di test basata su AI
-   Test di regressione visiva con screenshot
-   Audit di accessibilità tramite l'analisi dell'albero di accessibilità

### Web Scraping ed Estrazione di Dati {#web-scraping--data-extraction}

-   Navigare flussi complessi su più pagine
-   Estrarre dati strutturati da contenuti dinamici
-   Gestire l'autenticazione e la gestione delle sessioni

### Test di App Mobile {#mobile-app-testing}

-   Automazione dei test cross-platform (iOS + Android)
-   Validazione dei flussi di onboarding
-   Test di deep linking e navigazione

### Test di Integrazione {#integration-testing}

-   Test di flussi di lavoro end-to-end
-   Verifica dell'integrazione API + UI
-   Controlli di coerenza multipiattaforma

## Risoluzione dei Problemi {#troubleshooting}

### Il browser non si avvia {#browser-wont-start}

-   Assicurati che il browser di destinazione sia installato
-   Verifica che nessun altro processo stia usando la porta di debug predefinita (9222)
-   Prova la modalità headless in caso di problemi di visualizzazione

### Connessione ad Appium non riuscita {#appium-connection-failed}

-   Verifica che il server Appium sia in esecuzione (`appium`)
-   Controlla l'host e la porta di Appium in `appiumConfig`
-   Assicurati che sia installato il driver appropriato (`appium driver list`)

### Problemi con il Simulatore iOS {#ios-simulator-issues}

-   Assicurati che Xcode sia installato e aggiornato
-   Verifica che i simulatori siano disponibili (`xcrun simctl list devices`)
-   Per i dispositivi reali, verifica che l'UDID sia corretto

### Problemi con l'Emulatore Android {#android-emulator-issues}

-   Assicurati che l'Android SDK sia configurato correttamente
-   Verifica che l'emulatore sia in esecuzione (`adb devices`)
-   Controlla che la variabile d'ambiente `ANDROID_HOME` sia impostata

## Risorse {#resources}

-   [Riferimento agli Strumenti](./mcp/tools) - Elenco completo degli strumenti disponibili
-   [Riferimento alle Risorse](./mcp/resources) - Risorse MCP per lo stato delle sessioni in tempo reale
-   [Guida ai Selettori](./mcp/selectors) - Documentazione sulla sintassi dei selettori
-   [Configurazione](./mcp/configuration) - Opzioni di configurazione
-   [Trasporto](./mcp/transport) - Configurazione del trasporto HTTP
-   [Provider Cloud](./mcp/cloud-providers) - Integrazione cloud con BrowserStack, Sauce Labs, TestMu e TestingBot
-   [FAQ](./mcp/faq) - Domande frequenti
-   [Repository GitHub](https://github.com/webdriverio/mcp) - Codice sorgente e issue
-   [Pacchetto NPM](https://www.npmjs.com/package/@wdio/mcp) - Pacchetto su npm
-   [Model Context Protocol](https://modelcontextprotocol.io/) - Specifica MCP