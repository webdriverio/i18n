---
id: cloud-providers
title: Provider Cloud
description: "Esegui sessioni browser e mobile di WebdriverIO MCP su device farm cloud, incluse credenziali, caricamento delle app, tunnel e reportistica."
---

Il server WebdriverIO MCP offre supporto nativo per l'esecuzione di sessioni di automazione browser e mobile su device farm cloud. Non sono richiesti driver locali, emulatori o simulatori. Sono supportati cinque provider cloud:

- **BrowserStack** — [Automate](https://www.browserstack.com/automate) (browser) e [App Automate](https://www.browserstack.com/app-automate) (app mobile)
- **Sauce Labs** — cloud di dispositivi reali e browser virtuali di [Sauce Labs](https://saucelabs.com)
- **TestMu AI (precedentemente LambdaTest)** — cloud di dispositivi reali e browser di [TestMu AI](https://www.testmuai.com)
- **TestingBot** — cloud di dispositivi reali e griglia di browser di [TestingBot](https://testingbot.com)
- **Digital.ai Testing** — sessioni browser e mobile sul tuo host cloud Digital.ai

Tutti e cinque i provider condividono lo stesso flusso di lavoro: imposta le credenziali, facoltativamente carica un'app mobile, quindi chiama `start_session` con il nome del provider. Le differenze, come il supporto ai tunnel e le etichette di reportistica, sono elencate in Note specifiche per provider. Per qualsiasi altro endpoint W3C WebDriver, consulta [Provider esterno](#external-provider).

## Prerequisiti {#prerequisites}

Imposta le tue credenziali come variabili d'ambiente prima di avviare il server MCP:

```bash
# BrowserStack
export BROWSERSTACK_USERNAME="your_username"
export BROWSERSTACK_ACCESS_KEY="your_access_key"

# Sauce Labs
export SAUCE_USERNAME="your_username"
export SAUCE_ACCESS_KEY="your_access_key"

# TestMu
export TESTMU_USERNAME="your_username"
export TESTMU_ACCESS_KEY="your_access_key"

# TestingBot
export TESTINGBOT_KEY="your_key"
export TESTINGBOT_SECRET="your_secret"

# Digital.ai
export DIGITALAI_CLOUD_URL="https://cloud.example.com"
export DIGITALAI_ACCESS_KEY="your_access_key"
```

| Provider     | Variabile username           | Variabile access key      | Dove trovarla                                                      |
| ------------ | ---------------------------- | ------------------------- | ------------------------------------------------------------------ |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` | [Impostazioni account](https://www.browserstack.com/accounts/settings) |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        | [Impostazioni utente](https://app.saucelabs.com/user-settings)     |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       | [Impostazioni account](https://accounts.lambdatest.com/detail/profile) |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       | [Impostazioni account](https://testingbot.com/membership)          |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (host) | `DIGITALAI_ACCESS_KEY`    | Il tuo account Digital.ai Testing                                  |

## Automazione browser {#browser-automation}

Esegui una sessione browser su qualsiasi provider cloud impostando `provider` in `start_session`:

```js
// BrowserStack — Windows + Chrome
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})

// Sauce Labs — macOS + Safari
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "safari",
  browserVersion: "latest",
  os: "macOS",
  osVersion: "15"
})

// TestMu — Linux + Firefox
start_session({
  provider: "testmu",
  platform: "browser",
  browser: "firefox",
  browserVersion: "latest",
  os: "Linux"
})

// TestingBot — Windows + Chrome
start_session({
  provider: "testingbot",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})
```

Tutti i provider supportano `browser`: `"chrome"`, `"firefox"`, `"edge"`, `"safari"`. Se ometti `os` / `osVersion`, il provider utilizza valori predefiniti ragionevoli (in genere l'ultima versione di Linux per le sessioni browser).

### Valori del sistema operativo {#operating-system-values}

`os` e `osVersion` vengono passati al provider senza modifiche, quindi usa i nomi utilizzati dall'API e dalla documentazione di quel provider. I valori sono nativi del provider e non sono normalizzati tra i provider:

| Provider     | macOS                                     | Windows                            |
| ------------ | ----------------------------------------- | ---------------------------------- |
| BrowserStack | `os: "OS X"`, `osVersion: "Sequoia"`      | `os: "Windows"`, `osVersion: "11"` |
| Sauce Labs   | `os: "macOS"`, `osVersion: "15"`          | `os: "Windows"`, `osVersion: "11"` |
| TestMu       | `os: "macOS"`, `osVersion: "Sequoia"`     | `os: "Windows"`, `osVersion: "11"` |
| TestingBot   | `os: "SEQUOIA"`                           | `os: "WIN11"`                      |
| Digital.ai   | Usa i nomi elencati dal tuo cloud Digital.ai | `os: "Windows"`, `osVersion: "11"` |

BrowserStack invia `os` e `osVersion` come capability separate. Sauce Labs, TestMu, TestingBot e Digital.ai li uniscono con uno spazio in un unico nome di piattaforma, quindi `macOS` e `15` diventano `macOS 15`. Un `osVersion` vuoto viene scartato.

### Regioni di Sauce Labs {#sauce-labs-regions}

Sauce Labs supporta più regioni di data center. Imposta il parametro `region` in `start_session`:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  region: "us-west-1"
})
```

Valori supportati: `"us-west-1"`, `"eu-central-1"` (predefinito), `"apac-southeast-1"`.

## Automazione di app mobile {#mobile-app-automation}

Il flusso di lavoro mobile prevede tre passaggi, identici per tutti i provider:

### Passaggio 1: carica la tua app {#step-1-upload-your-app}

```js
upload_app({ provider: "browserstack", path: "/absolute/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

Ognuno restituisce un riferimento all'app che userai in `start_session`:
- BrowserStack: `bs://abc123...`
- Sauce Labs: `storage:filename=MyApp.ipa`
- TestMu: `lt://abc123...`
- TestingBot: l'`app_url` `tb://…` restituito dal caricamento, usato così com'è
- Digital.ai: `cloud:<name>`

Puoi facoltativamente impostare un `customId` per avere riferimenti stabili tra un caricamento e l'altro:

```js
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", customId: "MyApp-v2.1" })
```

Per Sauce Labs, aggiungi `region` in modo che corrisponda alla tua regione di storage (predefinita `"eu-central-1"`).

### Passaggio 2: elenca le app disponibili {#step-2-list-available-apps}

```js
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

Parametri facoltativi per tutti i provider:
- `sortBy`: `"app_name"` o `"uploaded_at"` (predefinito)
- `limit`: numero massimo di risultati (predefinito 20)

BrowserStack supporta anche `organizationWide: true` per elencare tutti i caricamenti dell'organizzazione. Sauce Labs accetta `region`.

### Passaggio 3: avvia la sessione {#step-3-start-the-session}

Usa il riferimento all'app restituito da `upload_app`, oppure un `customId`:

```js
// BrowserStack — Android
start_session({
  provider: "browserstack",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "bs://abc123..."
})

// Sauce Labs — iOS
start_session({
  provider: "saucelabs",
  platform: "ios",
  deviceName: "iPhone 15",
  platformVersion: "17.0",
  app: "storage:filename=MyApp.ipa"
})

// TestMu — Android
start_session({
  provider: "testmu",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "lt://abc123..."
})

// TestingBot — Android
start_session({
  provider: "testingbot",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "<app_url from upload_app>"
})
```

## Tunnel locale {#local-tunnel}

BrowserStack, Sauce Labs, TestMu e TestingBot supportano un tunnel locale, in modo che le sessioni cloud possano raggiungere i server sulla tua macchina (localhost, ambienti di staging, servizi interni). Digital.ai non supporta i tunnel e `tunnel` non ha alcun effetto con `provider: "digitalai"` o `provider: "external"`.

Il server MCP utilizza un **parametro `tunnel` unificato** che funziona allo stesso modo con tutti i provider:

### Tunnel gestito automaticamente (consigliato) {#auto-managed-tunnel-recommended}

Il server MCP avvia e arresta il tunnel automaticamente:

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  tunnel: true
})
```

Prima della tua prima sessione con `tunnel: true`, il server MCP si occupa di scaricare e avviare il binario del tunnel. Se vuoi verificare manualmente la configurazione, leggi la risorsa local-binary del provider:

- `wdio://browserstack/local-binary`
- `wdio://saucelabs/local-binary`
- `wdio://testmu/local-binary`
- `wdio://testingbot/local-binary`

Il tunnel si arresta automaticamente quando chiudi la sessione.

### Tunnel esterno {#external-tunnel}

Se stai già eseguendo il tunnel in un processo separato:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  tunnel: "external",
  tunnelName: "my-sauce-tunnel"
})
```

`"external"` indica al server MCP che un tunnel è già in esecuzione; imposta i flag di capability appropriati ma non avvia né arresta alcun processo. Imposta `tunnelName` in modo che corrisponda al tunnel in esecuzione.

### Configurazione manuale del tunnel {#manual-tunnel-setup}

Se preferisci eseguire il tunnel manualmente, leggi le istruzioni di configurazione dalla risorsa MCP per il tuo provider e la tua piattaforma. Ad esempio:

```text
// Read setup instructions (from your AI client)
wdio://saucelabs/local-binary
wdio://testingbot/local-binary
```

Ogni risorsa restituisce l'URL di download, i comandi specifici per la piattaforma e le istruzioni per il daemon.

## Reportistica {#reporting}

Contrassegna le sessioni con etichette di progetto, build e sessione per la dashboard del provider. Funziona allo stesso modo con BrowserStack, Sauce Labs, TestMu e TestingBot. Digital.ai utilizza l'etichetta della sessione, oppure l'etichetta del progetto se non è impostata, come nome del test; `build` non viene inviato.

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  reporting: {
    project: "My Project",
    build: "v2.1.0",
    session: "Login flow test"
  }
})
```

Le sessioni compaiono nella dashboard del provider sotto il progetto e la build specificati:
- BrowserStack: [Dashboard Automate](https://automate.browserstack.com)
- Sauce Labs: [Risultati dei test](https://app.saucelabs.com/dashboard/builds)
- TestMu: [Dashboard Automation](https://automation.lambdatest.com)
- TestingBot: [Risultati dei test](https://testingbot.com/members)

## Note specifiche per provider {#provider-specific-notes}

### BrowserStack {#browserstack}

- Sessioni browser: `os` accetta `"Windows"` o `"OS X"`. Versioni di Windows: `"10"`, `"11"`. Versioni di macOS: `"Ventura"`, `"Sonoma"`, `"Sequoia"`.
- API di gestione delle app: `organizationWide: true` su `list_apps` elenca tutti i caricamenti del team.

### Sauce Labs {#sauce-labs}

- **Le regioni sono importanti.** La regione predefinita è `eu-central-1`. Se il tuo account si trova in una regione diversa, imposta `region` su `start_session`, `list_apps` e `upload_app` in modo che corrisponda.
- Le sessioni mobile supportano `automationName` (`"XCUITest"` o `"UiAutomator2"`); i valori predefiniti sono appropriati per ogni piattaforma.
- `SAUCE_REGION` modifica solo la regione nel comando di avvio restituito da `wdio://saucelabs/local-binary` (predefinita `eu-central-1`). Non imposta la regione per `start_session`; per questo, passa `region`.
- Il tunnel Sauce Connect è gestito automaticamente tramite il pacchetto npm `saucelabs`. Non è necessario alcun binario esterno per `tunnel: true`.

### TestMu {#testmu}

- Il nome del provider è `"testmu"` in `start_session`, `list_apps` e `upload_app`.
- Le sessioni browser si connettono a `hub.lambdatest.com`; le sessioni mobile si connettono a `mobile-hub.lambdatest.com`; questo viene gestito automaticamente.
- Il tunnel è gestito automaticamente tramite il pacchetto npm `@lambdatest/node-tunnel`.
- La gestione delle app mobile recupera sia le app Android sia quelle iOS tramite chiamate API separate, quindi unisce i risultati.

### TestingBot {#testingbot}

- Il nome del provider è `"testingbot"` in `start_session`, `list_apps` e `upload_app`.
- Le sessioni browser e mobile si connettono entrambe a `hub.testingbot.com` sulla porta 443 (gestito automaticamente).
- Le credenziali usano `TESTINGBOT_KEY` e `TESTINGBOT_SECRET` (non una coppia username/access key come gli altri provider).
- Il tunnel è gestito automaticamente tramite il pacchetto npm `testingbot-tunnel-launcher` (richiede Java 11+).
- Nessun parametro di regione: l'hub di TestingBot è globale.
- È supportata la modalità browser mobile/emulatore: imposta `platform: "android"` o `"ios"` con un nome di `browser` (ad es. `"chrome"`) al posto di `app`.

### Digital.ai {#digitalai}

- **Host.** `DIGITALAI_CLOUD_URL` è il tuo host cloud. Lo schema, un `/wd/hub` finale e le barre finali vengono rimossi, quindi funzionano sia `https://cloud.example.com` sia `cloud.example.com`. Le sessioni si connettono a `https://<host>/wd/hub` sulla porta 443.
- **Credenziali.** Le sessioni inviano `DIGITALAI_ACCESS_KEY` come capability della access key. `list_apps` e `upload_app` la inviano come Bearer token.
- **Sessioni browser.** Le capability sono piatte: `digitalai:accessKey`, `browserName` e `digitalai:osName`. `edge` viene inviato come `MicrosoftEdge`. `digitalai:osName` unisce `os` e `osVersion`, quindi `os: "Windows"` con `osVersion: "11"` diventa `Windows 11`. `digitalai:testName` deriva da `reporting.session`, con fallback su `reporting.project`.
- **Sessioni mobile.** Le capability di Digital.ai sono annidate sotto `digitalai:options` (`accessKey`, `testName`, `deviceQuery`). Il provider imposta `platformName`, `appium:automationName` (`XCUITest` per iOS, `UiAutomator2` per Android, a meno che tu non passi `automationName`) e `appium:newCommandTimeout` (300 per impostazione predefinita). La versione di Appium è impostata sul progetto Digital.ai, non in `start_session`.
- **Dispositivi.** Passa `deviceQuery` per selezionare un dispositivo. In sua assenza, il provider costruisce una query a partire da `platformVersion` e `deviceName`, ad esempio `@os='android' and @version='14' and @name='Pixel 7'`. Se non sono presenti né l'uno né l'altro, non viene inviata alcuna query. Per impostazione predefinita vengono selezionati dispositivi reali; `deviceQuery: "@emulator='true'"` seleziona un emulatore.
- **App.** Passa `app: "cloud:<name>"` ottenuto da `upload_app` o `list_apps`. Con `browser` impostato su una piattaforma mobile, la sessione viene eseguita in modalità browser mobile e non è necessaria alcuna app.
- **App ed elenchi.** `list_apps` e `upload_app` supportano `provider: "digitalai"`. `organizationWide` e `region` non si applicano.
- **Nessun tunnel.** `tunnel` non ha alcun effetto con Digital.ai.
- **Reportistica.** Alla chiusura, il provider contrassegna il test come Passed o Failed sul cloud. Se Digital.ai restituisce un URL del report, `start_session` lo mostra come `Report: <url>`.
- **Chiusura.** Le sessioni non vengono mai scollegate automaticamente; `close_session` le termina.

```js
start_session({
  provider: "digitalai",
  platform: "browser",
  browser: "edge",
  os: "Windows",
  osVersion: "11",
  reporting: { project: "Checkout", session: "Login flow" }
})

start_session({
  provider: "digitalai",
  platform: "android",
  deviceName: "Pixel 7",
  platformVersion: "14",
  app: "cloud:com.example.app"
})
```

## Provider esterno {#external-provider}

`provider: "external"` esegue una sessione browser su qualsiasi endpoint W3C WebDriver, come una Selenium Grid o un driver standalone. Il server si connette all'endpoint e invia le tue `capabilities`. Non avvia, arresta né crea tunnel per nulla.

```js
start_session({
  provider: "external",
  platform: "browser",
  browser: "firefox",
  webdriverConfig: { hostname: "grid.internal", port: 4444, path: "/wd/hub" }
})
```

- **Endpoint.** Il valore predefinito è `http://127.0.0.1:4445/`. Ogni campo di `webdriverConfig` ricade sul proprio valore predefinito: `protocol` `http`, `hostname` `127.0.0.1`, `port` `4445`, `path` `/`.
- **Browser.** `browser` ha come valore predefinito `chrome`, inviato come `browserName`.
- **Capability.** Le `capabilities` vengono unite sopra i valori predefiniti, quindi prevalgono i tuoi valori.
- **Piattaforma.** Solo browser. Le richieste mobile ed Electron restituiscono un errore.
- **Chiusura.** `close_session` si scollega per impostazione predefinita, quindi la sessione remota continua a essere eseguita. Passa `detach: false` per terminarla.