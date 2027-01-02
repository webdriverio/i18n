---
id: configuration
title: Configurazione
description: "Configura il server MCP di WebdriverIO, incluse le opzioni di sessione, browser, mobile, cloud provider, rilevamento degli elementi e Appium."
---

Questa pagina documenta tutte le opzioni di configurazione per il server MCP di WebdriverIO.

## Configurazione del server MCP {#mcp-server-configuration}

Il server MCP viene configurato tramite i file di configurazione o i comandi.

### Configurazione di base {#basic-configuration}

Modifica il tuo file di configurazione MCP (ad es. `./.mcp.json`) e aggiungi quanto segue:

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

## Variabili d'ambiente {#environment-variables}

Il server legge queste variabili dall'ambiente che lo avvia.

| Variabile               | Predefinito   | Descrizione                                                                                                                                                                                                                                                                                  |
| ----------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WDIO_MCP_TOOLS`        | non impostata | Imposta su `all` per elencare tutti i tool fin dall'avvio. Per impostazione predefinita, i tool che non si applicano alla piattaforma della sessione corrente e i tool dei gruppi opzionali restano nascosti finché non viene avviata una sessione corrispondente o il client non chiama `enable_tools`. Usa `all` per i client che ignorano le modifiche all'elenco dei tool. |
| `WDIO_MCP_NETWORK_LOGS` | `none`        | Valore predefinito di `networkLogs` per `start_session`: `none`, `failures` o `all`. Un argomento `networkLogs` nella chiamata lo sovrascrive. Un valore non valido fa fallire l'avvio del server.                                                                                           |
| `WDIO_MCP_CACHE_DIR`    | `~/.wdio-mcp` | Directory per il corpus della documentazione di WebdriverIO in cache, usato da `query_docs` e dalle risorse `wdio://docs/*`.                                                                                                                                                                 |
| `APPIUM_URL`            | `127.0.0.1`   | Hostname del server Appium locale, senza schema.                                                                                                                                                                                                                                             |
| `APPIUM_URL_PORT`       | `4723`        | Porta del server Appium locale.                                                                                                                                                                                                                                                              |
| `APPIUM_PATH`           | `/`           | Percorso base del server Appium locale.                                                                                                                                                                                                                                                      |
| `APPIUM_PROTOCOL`       | `http`        | Protocollo del server Appium locale.                                                                                                                                                                                                                                                         |

`appiumConfig` in `start_session` sovrascrive i valori `APPIUM_*` per quella sessione.

## Opzioni di sessione {#session-options}

Tutte le opzioni di sessione vengono passate al tool `start_session`. Esiste un unico tool unificato per le sessioni browser e mobile; il parametro `platform` determina il tipo di sessione.

### Opzioni comuni {#common-options}

#### `platform` {#platform}

<Option type={`"browser" | "electron" | "ios" | "android"`} required="Yes">

La piattaforma da automatizzare. Vedi [Opzioni di sessione Electron](#electron-session-options) per `"electron"`.

</Option>
#### `provider` {#provider}

<Option type={`"local" | "browserstack" | "saucelabs" | "testmu" | "testingbot" | "digitalai" | "external"`} default={`"local"`} required="No">

Dove viene eseguita la sessione. Usa il nome di un cloud provider per i dispositivi remoti; ognuno richiede le proprie variabili d'ambiente. Usa `external` per qualsiasi endpoint W3C WebDriver. Vedi [Cloud Provider](./cloud-providers) per i dettagli.

</Option>
## Opzioni di sessione browser {#browser-session-options}

Opzioni per le sessioni con `platform: "browser"`.

### `browser` {#browser}

<Option type={`"chrome" | "firefox" | "edge" | "safari"`} required="Yes (for browser platform)">

Browser da avviare.

</Option>
### `browserVersion` {#browserversion}

<Option type="string" default={`"latest"`} required="No">

Versione del browser. Solo per i cloud provider (predefinito: latest).

</Option>
### `os` / `osVersion` {#os--osversion}

<Option type="string" required="No">

Sistema operativo per le sessioni browser sui cloud provider. I valori sono nativi del provider e vengono passati senza modifiche; vedi [Valori del sistema operativo](./cloud-providers#operating-system-values).

</Option>
### `headless` {#headless}

<Option type="boolean" default="true" required="No">

Esegue il browser in modalità headless (nessuna finestra visibile). Imposta su `false` per vedere il browser.

</Option>
### `windowWidth` {#windowwidth}

<Option type="number" default="1280" required="No">

-   **Intervallo:** `400` - `3840`

Larghezza iniziale della finestra del browser in pixel.

</Option>
### `windowHeight` {#windowheight}

<Option type="number" default="800" required="No">

-   **Intervallo:** `400` - `2160`

Altezza iniziale della finestra del browser in pixel.

</Option>
### `navigationUrl` {#navigationurl}

<Option type="string" required="No">

URL a cui navigare subito dopo l'avvio del browser. Più efficiente che chiamare `start_session` seguito da `navigate` separatamente.

</Option>
### `attach` {#attach}

<Option type="boolean" default="false" required="No">

Si collega a un'istanza di Chrome esistente invece di avviarne una nuova. Da usare dopo `launch_chrome` per connettersi tramite CDP.

</Option>
### `attachConfig` {#attachconfig}

<Option type={`{ port?: number; host?: string }`} default={`{ port: 9222, host: "localhost" }`} required="No">

Configurazione della connessione di debug remoto di Chrome. Si applica solo quando `attach: true`.

</Option>
## Opzioni di sessione mobile {#mobile-session-options}

Opzioni per le sessioni con `platform: "ios"` o `platform: "android"`.

### `deviceName` {#devicename}

<Option type="string" required="Yes (for mobile platforms)">

Nome del dispositivo, simulatore o emulatore.

**Esempi:**
-   Simulatore iOS: `"iPhone 16"`, `"iPad Air (5th generation)"`
-   Emulatore Android: `"Pixel 7"`, `"Nexus 5X"`
-   Dispositivo reale: il nome del dispositivo come mostrato nel tuo sistema

</Option>
### `platformVersion` {#platformversion}

<Option type="string" required="No">

Versione del sistema operativo del dispositivo/simulatore/emulatore (ad es. `"18.0"` per iOS, `"14"` per Android).

</Option>
### `automationName` {#automationname}

<Option type={`"XCUITest" | "UiAutomator2"`} required="No">

Driver di automazione. Il valore predefinito è `XCUITest` per iOS e `UiAutomator2` per Android.

</Option>
### `udid` {#udid}

<Option type="string" required="No (Required for real iOS devices)">

Identificatore univoco del dispositivo (Unique Device Identifier). Obbligatorio per i dispositivi iOS reali (identificatore di 40 caratteri).

**Come trovare l'UDID:**
-   **iOS:** collega il dispositivo, apri Finder, fai clic sul dispositivo → Numero di serie (fai clic per mostrare l'UDID)
-   **Android:** esegui `adb devices` nel terminale

</Option>
### `appPath` {#apppath}

<Option type="string" required="No">

Percorso del file dell'applicazione da installare e avviare.

**Formati supportati:**
-   Simulatore iOS: directory `.app`
-   Dispositivo iOS reale: file `.ipa`
-   Android: file `.apk`

È necessario fornire `appPath` oppure `noReset: true` per connettersi a un'app già in esecuzione.

</Option>
### `app` {#app}

<Option type="string" required="No">

URL dell'app sul cloud provider (`bs://...` per BrowserStack, `storage:filename=` per Sauce Labs, `lt://...` per TestMu, app_url di TestingBot, `cloud:<name>` per Digital.ai) o `customId`. Usato al posto di `appPath` per le sessioni mobile sul cloud.

</Option>
### `appWaitActivity` {#appwaitactivity}

<Option type="string" required="No (Android only)">

Activity da attendere all'avvio dell'app. Se non specificata, viene usata l'activity principale/launcher dell'app.

**Esempio:** `"com.example.app.MainActivity"`

</Option>
### Opzioni di stato della sessione {#session-state-options}

#### `noReset` {#noreset}

<Option type="boolean" required="No">

Preserva lo stato dell'app tra le sessioni. Quando è `true`:
-   I dati dell'app vengono preservati (stato di login, preferenze, ecc.)
-   La sessione si **scollegherà** (detach) invece di chiudersi (mantiene l'app in esecuzione)
-   Può essere usato senza `appPath` per connettersi a un'app già in esecuzione

</Option>
#### `fullReset` {#fullreset}

<Option type="boolean" required="No">

Reimposta completamente l'app prima della sessione:
-   iOS: disinstalla e reinstalla l'app
-   Android: cancella i dati e la cache dell'app

Imposta `fullReset: false` con `noReset: true` per preservare completamente lo stato dell'app.

</Option>
### Timeout della sessione {#session-timeout}

#### `newCommandTimeout` {#newcommandtimeout}

<Option type="number" default="300" required="No">

Quanto tempo (in secondi) Appium attenderà un nuovo comando prima di terminare la sessione. Aumentalo per sessioni di debug più lunghe.

</Option>
### Gestione automatica {#automatic-handling}

#### `autoGrantPermissions` {#autograntpermissions}

<Option type="boolean" default="true" required="No">

Concede automaticamente i permessi dell'app all'installazione/avvio (fotocamera, microfono, posizione, ecc.).

:::note Solo Android
Questa opzione riguarda principalmente Android. I permessi iOS devono essere gestiti diversamente a causa delle restrizioni di sistema.
:::

</Option>
#### `autoAcceptAlerts` {#autoacceptalerts}

<Option type="boolean" default="true" required="No">

Accetta automaticamente gli avvisi di sistema (finestre di dialogo) durante l'automazione ("Consentire le notifiche?", ecc.).

</Option>
#### `autoDismissAlerts` {#autodismissalerts}

<Option type="boolean" default="false" required="No">

Ignora gli avvisi di sistema invece di accettarli. Ha la precedenza su `autoAcceptAlerts` quando è `true`.

</Option>
### Connessione al server Appium {#appium-server-connection}

Sovrascrivi la connessione al server Appium per singola sessione usando `appiumConfig`:

```js
start_session({
  platform: "ios",
  deviceName: "iPhone 16",
  appPath: "/path/to/app.app",
  appiumConfig: { host: "192.168.1.100", port: 4724, path: "/wd/hub" }
})
```

#### `appiumConfig` {#appiumconfig}

<Option type={`{ host?: string; port?: number; path?: string; protocol?: string }`} required="No">

Connessione al server Appium. Per impostazione predefinita usa le variabili d'ambiente `APPIUM_*`, oppure `{ host: "127.0.0.1", port: 4723, path: "/" }` quando non sono impostate.

</Option>
## Opzioni di sessione Electron {#electron-session-options}

Opzioni per le sessioni con `platform: "electron"`. Electron viene eseguito solo in locale (`provider: "local"`) e il server ne gestisce il ciclo di vita: le sessioni Electron non possono essere collegate (attach) e `close_session` non può scollegarle (detach).

Indica alla sessione l'app con `electronRootDir`, oppure con `capabilities` contenente `wdio:electronServiceOptions` con `appBinaryPath` o `appEntryPoint`.

### `electronRootDir` {#electronrootdir}

<Option type="string" required="Conditional">

Root del progetto usata per individuare la configurazione di Electron Builder o Forge. Obbligatoria a meno che `capabilities` non imposti `wdio:electronServiceOptions` con `appBinaryPath` o `appEntryPoint`.

</Option>
### `electronDeeplinkScheme` {#electrondeeplinkscheme}

<Option type="string" required="No">

Schema URI senza i due punti (ad esempio `myapp`) usato da `trigger_electron_deeplink`. Memorizzato in minuscolo.

</Option>
## Opzioni dei cloud provider {#cloud-provider-options}

### Credenziali {#credentials}

Ogni cloud provider richiede le proprie variabili d'ambiente:

| Provider     | Variabile username           | Variabile access key      |
| ------------ | ---------------------------- | ------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (host) | `DIGITALAI_ACCESS_KEY`    |

Impostale prima di avviare il server MCP.

### `region` {#region}

<Option type={`"us-west-1" | "eu-central-1" | "apac-southeast-1"`} default={`"eu-central-1"`} required="No">

Regione del data center di Sauce Labs. Ignorata per gli altri provider.

</Option>
### `tunnel` {#tunnel}

<Option type={`boolean | "external"`} default="false" required="No">

Abilita l'instradamento tramite tunnel locale per le sessioni sui cloud provider (accesso a localhost, ambienti di staging, servizi interni). Solo BrowserStack, Sauce Labs, TestMu e TestingBot avviano tunnel; Digital.ai non supporta i tunnel, quindi il flag non ha alcun effetto in quel caso.

-   `true` — Avvia automaticamente il tunnel prima della sessione e lo arresta alla chiusura
-   `"external"` — Tunnel già in esecuzione esternamente; imposta solo i flag appropriati per il provider

Prima di usare `true`, leggi la risorsa local-binary del provider (`wdio://browserstack/local-binary`, `wdio://saucelabs/local-binary`, `wdio://testmu/local-binary` o `wdio://testingbot/local-binary`) per le istruzioni di configurazione specifiche per il tuo sistema operativo e la tua architettura.

</Option>
### `tunnelName` {#tunnelname}

<Option type="string" required="No">

Nome identificativo del tunnel. Obbligatorio quando `tunnel: "external"` per corrispondere al tunnel in esecuzione. Quando `tunnel: true`, se non fornito viene generato automaticamente un nome univoco.

</Option>
### `reporting` {#reporting}

<Option type={`{ project?: string; build?: string; session?: string }`} required="No">

Etichette della sessione visibili nella dashboard del cloud provider. Funziona allo stesso modo su BrowserStack, Sauce Labs, TestMu e TestingBot. Digital.ai usa l'etichetta della sessione, oppure quella del progetto se non è impostata, come nome del test; `build` non viene inviato.

</Option>
### `trace` {#trace}

<Option type="boolean" default="false" required="No">

Abilita la registrazione della trace. Quando la sessione si chiude, o una successiva `start_session` la sostituisce, il server scrive uno zip compatibile con Playwright in `.trace/` nella directory di lavoro, denominato `<timestamp>-<id8>.zip`. `<timestamp>` è l'ora ISO con `:` e `.` sostituiti da `-`, e `<id8>` sono i primi otto caratteri dell'ID della sessione. Vedi [Visualizzare le trace](#viewing-traces).

</Option>
## Opzioni di rilevamento degli elementi {#element-detection-options}

Opzioni per il tool `get_elements`.

### `inViewportOnly` {#inviewportonly}

<Option type="boolean" default="false" required="No">

Restituisce solo gli elementi visibili nel viewport corrente. Imposta su `true` per ridurre i risultati su pagine lunghe.

</Option>
### `includeContainers` {#includecontainers}

<Option type="boolean" default="false" required="No">

Include gli elementi contenitore/layout nei risultati:

**Contenitori Android:** `ViewGroup`, `FrameLayout`, `LinearLayout`, `RelativeLayout`, `ConstraintLayout`, `ScrollView`, `RecyclerView`

**Contenitori iOS:** `View`, `StackView`, `CollectionView`, `ScrollView`, `TableView`

</Option>
### `includeBounds` {#includebounds}

<Option type="boolean" default="false" required="No">

Include le coordinate del riquadro di delimitazione dell'elemento (x, y, larghezza, altezza) nella risposta.

</Option>
### Paginazione {#pagination}

#### `limit` {#limit}

<Option type="number" default="0 (unlimited)" required="No">

Numero massimo di elementi da restituire.

</Option>
#### `offset` {#offset}

<Option type="number" default="0" required="No">

Numero di elementi da saltare prima di restituire i risultati.

**Esempio:** ottenere gli elementi dal 21 al 40:
```text
Get elements with limit 20 and offset 20
```

</Option>
## Opzioni dell'albero di accessibilità {#accessibility-tree-options}

Opzioni per il tool `get_accessibility_tree`, elencato solo per le sessioni Electron. I browser usano `snapshot`.

### `limit` {#limit-1}

<Option type="number" default="0 (unlimited)" required="No">

Numero massimo di nodi da restituire.

</Option>
### `offset` {#offset-1}

<Option type="number" default="0" required="No">

Numero di nodi da saltare per la paginazione.

</Option>
### `roles` {#roles}

<Option type="string[]" default="All roles" required="No">

Filtra per ruoli di accessibilità specifici.

**Ruoli comuni:** `button`, `link`, `textbox`, `checkbox`, `radio`, `heading`, `img`, `listitem`

**Esempio:** ottenere solo pulsanti e link:
```text
Get accessibility tree filtered to button and link roles
```

</Option>
## Screenshot {#screenshot}

Il tool `get_screenshot` non accetta parametri. Gli screenshot vengono elaborati automaticamente:

| Ottimizzazione        | Valore   | Descrizione                                                  |
| --------------------- | -------- | ------------------------------------------------------------ |
| Dimensione massima    | 2000px   | Le immagini più grandi di 2000px vengono ridimensionate      |
| Dimensione file max   | 1MB      | Le immagini vengono compresse per restare sotto 1MB          |
| Formato               | PNG/JPEG | PNG con compressione massima; JPEG se necessario per le dimensioni |

## Visualizzare le trace {#viewing-traces}

`wdio-show-trace` è un bin del pacchetto `@wdio/mcp`. Serve uno zip di trace su una porta locale e lo apre nel visualizzatore di trace su [player.vibium.dev](https://player.vibium.dev).

```sh
# Newest zip in ./.trace
npx -p @wdio/mcp wdio-show-trace

# A specific zip
npx -p @wdio/mcp wdio-show-trace path/to/trace.zip
```

Senza un percorso, apre il `.zip` più recente in `./.trace` in base alla data di modifica. Premi Ctrl+C per arrestare il server.

## Comportamento della sessione {#session-behavior}

### Tipi di sessione {#session-types}

| Tipo       | Descrizione              | Auto-Detach                                |
| ---------- | ------------------------ | ------------------------------------------ |
| `browser`  | Sessione browser         | No                                         |
| `electron` | Sessione app Electron    | No                                         |
| `ios`      | Sessione app iOS         | Sì (se `noReset: true` o nessun `appPath`) |
| `android`  | Sessione app Android     | Sì (se `noReset: true` o nessun `appPath`) |

### Sessioni con nome {#named-sessions}

Il server può eseguire più sessioni contemporaneamente. Ogni sessione ha un ID di sessione e può anche avere un nome.

-   Assegna un `name` a una sessione in `start_session` o `attach_session`. I nomi devono essere univoci tra le sessioni attive.
-   `onExisting: "close"` (predefinito) sostituisce la sessione attiva. `onExisting: "keep"` lascia in esecuzione le sessioni esistenti. Una sessione mantenuta non diventa quella predefinita quando ne esiste già una, quindi indirizzala tramite il nome.
-   Passa `session` (un nome o un ID di sessione) a qualsiasi tool per indirizzare quella sessione. Senza di esso, il tool agisce sulla sessione predefinita.
-   I risultati di una chiamata indirizzata, o di qualsiasi chiamata mentre è attiva più di una sessione, iniziano con `[session: <name> (<id8>)]`. Le sessioni senza nome mostrano `[session: <id8>]`.
-   Un tool che non si applica alla piattaforma di una sessione restituisce un errore per quella sessione.
-   I nomi durano solo finché il processo del server è in esecuzione.

```js
start_session({ name: "shop", platform: "browser", browser: "chrome", navigationUrl: "https://example.com" })
start_session({ name: "admin", onExisting: "keep", platform: "browser", browser: "firefox" })
snapshot({ session: "admin" })
```

### Detach vs Close {#detach-vs-close}

| Azione       | `detach: false` (Close)                  | `detach: true` (Detach)                              |
| ------------ | ---------------------------------------- | ---------------------------------------------------- |
| Browser      | Chiude completamente il browser          | Mantiene il browser in esecuzione, disconnette WebDriver |
| App mobile   | Termina l'app                            | Mantiene l'app in esecuzione nello stato corrente    |
| Caso d'uso   | Stato pulito per la sessione successiva  | Preservare lo stato, ispezione manuale               |

## Considerazioni sulle prestazioni {#performance-considerations}

### Automazione del browser {#browser-automation}

-   La **modalità headless** è più veloce ma non esegue il rendering degli elementi visivi
-   **Dimensioni della finestra più piccole** riducono il tempo di acquisizione degli screenshot
-   Il **rilevamento degli elementi** è ottimizzato con una singola esecuzione di script
-   L'**ottimizzazione degli screenshot** mantiene le immagini sotto 1MB per un'elaborazione efficiente

### Automazione mobile {#mobile-automation}

-   Il **parsing del page source XML** usa solo 2 chiamate HTTP (contro oltre 600 delle query tradizionali sugli elementi)
-   I **selettori Accessibility ID** sono i più veloci e affidabili
-   I **selettori XPath** sono i più lenti; usali solo come ultima risorsa
-   La **paginazione** (`limit` e `offset`) riduce l'uso di token per schermate con molti elementi

### Suggerimenti sull'uso dei token {#token-usage-tips}

| Impostazione               | Impatto                                                          |
| -------------------------- | ---------------------------------------------------------------- |
| `inViewportOnly: true`     | Filtra gli elementi fuori schermo, riducendo la dimensione della risposta |
| `includeContainers: false` | Esclude gli elementi di layout (ViewGroup, ecc.)                 |
| `includeBounds: false`     | Omette i dati x/y/larghezza/altezza                              |
| `limit` con paginazione    | Elabora gli elementi a lotti invece che tutti insieme            |

## Configurazione del server Appium {#appium-server-setup}

Prima di usare l'automazione mobile, assicurati che Appium sia configurato correttamente.

### Configurazione di base {#basic-setup}

```sh
# Install Appium globally
npm install -g appium

# Install drivers
appium driver install xcuitest    # iOS
appium driver install uiautomator2  # Android

# Start the server
appium
```

### Configurazione personalizzata del server {#custom-server-configuration}

```sh
# Start with custom host and port
appium --address 0.0.0.0 --port 4724

# Start with logging
appium --log-level debug

# Start with specific base path
appium --base-path /wd/hub
```

### Verifica dell'installazione {#verify-installation}

```sh
# Check installed drivers
appium driver list --installed

# Check Appium version
appium --version

# Test connection
curl http://localhost:4723/status
```

## Risoluzione dei problemi di configurazione {#troubleshooting-configuration}

### Il server MCP non si avvia {#mcp-server-not-starting}

1. Verifica che npm/npx sia installato: `npm --version`
2. Prova ad avviarlo manualmente: `npx @wdio/mcp`
3. Controlla i log del tuo harness per eventuali errori

### Problemi di connessione ad Appium {#appium-connection-issues}

1. Verifica che Appium sia in esecuzione: `curl http://localhost:4723/status`
2. Controlla che `appiumConfig` in `start_session` corrisponda alle impostazioni del server Appium
3. Assicurati che il firewall consenta le connessioni sulla porta di Appium

### La sessione non si avvia {#session-wont-start}

1. **Browser:** assicurati che il browser di destinazione sia installato
2. **iOS:** verifica che Xcode e i simulatori siano disponibili
3. **Android:** controlla `ANDROID_HOME` e che l'emulatore sia in esecuzione
4. Esamina i log del server Appium per messaggi di errore dettagliati

### Timeout della sessione {#session-timeouts}

Se le sessioni vanno in timeout durante il debug:
1. Aumenta `newCommandTimeout` all'avvio della sessione
2. Usa `noReset: true` per preservare lo stato tra le sessioni
3. Usa `detach: true` alla chiusura per mantenere l'app in esecuzione