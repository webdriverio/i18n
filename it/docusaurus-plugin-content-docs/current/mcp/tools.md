---
id: tools
title: Strumenti
description: "Consulta gli strumenti esposti dal server MCP di WebdriverIO per sessioni, navigazione, snapshot della pagina, interazione con gli elementi, Electron, mocking, screenshot, gesti e ciclo di vita delle app."
---

Il server MCP di WebdriverIO espone 42 strumenti organizzati per funzione. Quali di questi vede il tuo client dipende dalla sessione attiva e dai gruppi che abiliti, quindi leggi [Visibilità degli strumenti](#tool-visibility) prima di fare affidamento sulla presenza di uno strumento nell'elenco. Ogni sezione indica le eventuali restrizioni di piattaforma o di gruppo che si applicano ai suoi strumenti.

Ogni strumento tranne `start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs` e `enable_tools` accetta anche un argomento opzionale `session`. Esso indica una sessione attiva, tramite il `name` con cui è stata avviata o tramite il suo ID di sessione, e puoi ometterlo per usare la sessione predefinita. Quando passi `session`, o quando è attiva più di una sessione, il risultato inizia con una riga come `[session: admin (1a2b3c4d)]`, così puoi capire quale sessione ha risposto. Gli strumenti senza sessione non accettano `session`, perché creano una sessione oppure non ne usano una.

## Visibilità degli strumenti {#tool-visibility}

Ogni definizione di strumento viene inviata con ogni richiesta al modello, quindi il server nasconde gli strumenti che non possono ancora essere applicati. Tre fattori decidono cosa viene elencato.

**Piattaforma.** Alcuni strumenti funzionano solo su determinate piattaforme. Vengono elencati solo mentre è attiva una sessione della piattaforma corrispondente. Senza alcuna sessione attiva, si applica l'insieme per browser. Gli strumenti soggetti a restrizione sono:

| Piattaforma   | Strumenti                                                                                                                                                          |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `browser`     | `select_option`, `press_key`                                                                                                                                       |
| `electron`    | `execute_electron_script`, `trigger_electron_deeplink`, `get_accessibility_tree`, `get_elements`                                                                   |
| `ios`, `android` | `tap_element`, `swipe`, `drag_and_drop`, `switch_context`, `get_contexts`, `rotate_device`, `hide_keyboard`, `get_app_state`, `get_elements`                    |

Tutti gli altri strumenti sono elencati su tutte le piattaforme. `get_elements` non è elencato nelle sessioni browser, quindi lì leggi invece la risorsa `wdio://session/current/elements`. Chiamare uno strumento che non si applica alla sessione attiva restituisce un errore invece di eseguirlo.

**Gruppi.** Gli strumenti di cui gli agenti hanno raramente bisogno restano nascosti finché il loro gruppo non viene abilitato con `enable_tools`. Per comparire, gli strumenti di un gruppo devono comunque corrispondere alla piattaforma corrente.

| Gruppo       | Strumenti                                                | Ambito                                                                                  |
| ------------ | -------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `mocks`      | `mock`, `get_mock_calls`, `manage_mock`                  | Simulare richieste di rete o API di Electron                                            |
| `cookies`    | `get_cookies`, `set_cookie`, `delete_cookies`            | Leggere, impostare ed eliminare cookie                                                  |
| `device`     | `emulate_device`, `set_geolocation`                      | Emulare uno smartphone o un tablet, simulare la posizione                               |
| `extensions` | `open_web_extension`                                     | Installare e aprire un'estensione del browser                                           |
| `attach`     | `launch_chrome`, `attach_session`                        | Avviare Chrome con il debug remoto, collegarsi a una sessione WebDriver o Appium in esecuzione |
| `elements`   | `get_elements`                                           | Elenco grezzo degli elementi con i relativi limiti                                      |
| `cloud-apps` | `list_apps`, `upload_app`                                | Caricare ed elencare app mobile su BrowserStack, Sauce Labs, TestMu, TestingBot e Digital.ai |

**Tutto fin dall'inizio.** Alcuni client ignorano le notifiche di modifica dell'elenco degli strumenti. Per questi, imposta `WDIO_MCP_TOOLS=all` nell'ambiente del server. In questo modo ogni strumento viene elencato fin dall'inizio e le regole di piattaforma e di gruppo descritte sopra non nascondono più nulla. In questa modalità `enable_tools` non viene affatto registrato, quindi il server espone 41 strumenti invece di 42. Le chiamate a uno strumento che non si applica alla sessione attiva restituiscono comunque un errore.

### `enable_tools` {#enable_tools}

Aggiunge all'elenco gli strumenti di uno o più gruppi. I gruppi abilitati restano tali per il resto del processo del server e gli strumenti compaiono immediatamente nei client che rispettano le modifiche dell'elenco degli strumenti. Sola lettura e senza sessione.

| Parametro | Tipo                                                                                              | Obbligatorio | Descrizione                                            |
| --------- | ------------------------------------------------------------------------------------------------- | ------------ | ------------------------------------------------------ |
| `groups`  | array di `"mocks" \| "cookies" \| "device" \| "extensions" \| "attach" \| "elements" \| "cloud-apps"` | ✓            | Gruppi da abilitare. Passane almeno uno.               |

Il risultato indica gli strumenti che sono stati aggiunti. Se nessuno degli strumenti dei gruppi richiesti si applica alla sessione corrente, lo segnala, ad esempio quando abiliti `elements` in una sessione browser.

```js
// Mock e cookie, per una sessione browser
enable_tools({ groups: ["mocks", "cookies"] })
```

## Gestione delle sessioni {#session-management}

### `start_session` {#start_session}

Avvia una sessione browser, di app Electron o di app mobile. Per impostazione predefinita chiude prima la sessione attiva. Con `onExisting: "keep"` la nuova sessione viene eseguita accanto a quelle già attive e puoi indirizzarla tramite il suo `name` con l'argomento `session`. I browser vengono eseguiti in modalità headless a 1280×800 per impostazione predefinita; passa `navigationUrl` per aprire subito una pagina.

| Parametro              | Tipo                                                                                                   | Obbligatorio | Predefinito      | Descrizione                                                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------ | ------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`                 | string                                                                                                 | —            | —                | Nome di questa sessione, univoco tra le sessioni attive. Indirizzala dagli altri strumenti con `session: <name>`                                             |
| `onExisting`           | `"close" \| "keep"`                                                                                    | —            | `"close"`        | `close` sostituisce la sessione attiva. `keep` esegue la nuova sessione accanto a quelle esistenti e non la rende quella predefinita                          |
| `platform`             | `"browser" \| "electron" \| "ios" \| "android"`                                                        | ✓            | —                | Piattaforma della sessione                                                                                                                                   |
| `provider`             | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"`    | —            | `"local"`        | Provider della sessione. I provider cloud leggono le credenziali dall'ambiente. `external` si collega a un endpoint W3C WebDriver impostato con `webdriverConfig` |
| `browser`              | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                          | solo browser | —                | Browser da avviare                                                                                                                                           |
| `browserVersion`       | string                                                                                                 | —            | —                | Versione del browser sui provider cloud; versione di Electron nelle sessioni `electron`                                                                      |
| `os`                   | string                                                                                                 | —            | —                | Sistema operativo (solo provider cloud). Valore nativo del provider; vedi [Cloud Providers](./cloud-providers#operating-system-values)                        |
| `osVersion`            | string                                                                                                 | —            | —                | Versione del sistema operativo (solo provider cloud). Valore nativo del provider; vedi [Cloud Providers](./cloud-providers#operating-system-values)           |
| `headless`             | boolean                                                                                                | —            | `true`           | Esegui il browser in modalità headless                                                                                                                       |
| `windowWidth`          | number                                                                                                 | —            | `1280`           | Larghezza della finestra del browser (400–3840)                                                                                                              |
| `windowHeight`         | number                                                                                                 | —            | `800`            | Altezza della finestra del browser (400–2160)                                                                                                                |
| `navigationUrl`        | string                                                                                                 | —            | —                | URL da aprire dopo l'avvio                                                                                                                                   |
| `electronRootDir`      | string                                                                                                 | condizionale | —                | Root del progetto dell'app Electron, usata per trovare la configurazione di Electron Builder o Forge. Le sessioni Electron richiedono questo oppure `capabilities["wdio:electronServiceOptions"].appBinaryPath` / `.appEntryPoint` |
| `electronDeeplinkScheme` | string                                                                                               | —            | —                | Schema URI senza i due punti, ad esempio `"myapp"`. Necessario prima che `trigger_electron_deeplink` possa essere eseguito. Memorizzato in minuscolo         |
| `deviceName`           | string                                                                                                 | solo mobile  | —                | Nome del dispositivo, dell'emulatore o del simulatore                                                                                                        |
| `deviceQuery`          | string                                                                                                 | —            | —                | Query del dispositivo mobile Digital.ai                                                                                                                      |
| `platformVersion`      | string                                                                                                 | —            | —                | Versione del sistema operativo mobile (ad es. `"17.0"`, `"14"`)                                                                                              |
| `appPath`              | string                                                                                                 | —            | —                | File locale `.app`, `.apk` o `.ipa` da installare                                                                                                            |
| `app`                  | string                                                                                                 | —            | —                | URL dell'app cloud ottenuto da `upload_app`: `bs://…` (BrowserStack), `storage:filename=…` (Sauce Labs), `lt://…` (TestMu), `tb://…` (TestingBot) o `cloud:<name>` (Digital.ai) |
| `automationName`       | `"XCUITest" \| "UiAutomator2"`                                                                         | —            | —                | Driver di automazione (solo mobile)                                                                                                                          |
| `autoGrantPermissions` | boolean                                                                                                | —            | `true`           | Concedi automaticamente i permessi dell'app (solo mobile)                                                                                                    |
| `autoAcceptAlerts`     | boolean                                                                                                | —            | `true`           | Accetta automaticamente gli avvisi (solo mobile)                                                                                                             |
| `autoDismissAlerts`    | boolean                                                                                                | —            | —                | Chiudi automaticamente gli avvisi (solo mobile)                                                                                                              |
| `appWaitActivity`      | string                                                                                                 | —            | —                | Activity Android da attendere all'avvio                                                                                                                      |
| `udid`                 | string                                                                                                 | —            | —                | UDID del dispositivo iOS reale                                                                                                                               |
| `noReset`              | boolean                                                                                                | —            | —                | Conserva i dati dell'app tra una sessione e l'altra                                                                                                          |
| `fullReset`            | boolean                                                                                                | —            | —                | Disinstalla l'app prima e dopo la sessione                                                                                                                   |
| `newCommandTimeout`    | number                                                                                                 | —            | `300`            | Timeout dei comandi Appium (secondi)                                                                                                                         |
| `attach`               | boolean                                                                                                | —            | `false`          | Collegati a un Chrome in esecuzione tramite CDP, usando `attachConfig`. Esegui prima `launch_chrome`                                                         |
| `attachConfig`         | object                                                                                                 | —            | `{ port: 9222, host: "localhost" }` | Connessione CDP. Le chiavi mancanti assumono questi valori predefiniti                                                                      |
| `webdriverConfig`      | object                                                                                                 | solo `external` | `{ protocol: "http", hostname: "127.0.0.1", port: 4445, path: "/" }` | Endpoint W3C WebDriver per `provider: "external"`. Le chiavi mancanti assumono questi valori predefiniti          |
| `appiumConfig`         | object                                                                                                 | —            | —                | Server Appium locale: `{ host, port, path, protocol }`                                                                                                       |
| `tunnel`               | `boolean \| "external"`                                                                                | —            | `false`          | Provider cloud. `true` avvia un tunnel, `"external"` ne usa uno già in esecuzione                                                                            |
| `tunnelName`           | string                                                                                                 | —            | —                | Nome identificativo del tunnel                                                                                                                               |
| `reporting`            | object                                                                                                 | —            | —                | Etichette di reporting del provider cloud: `{ project, build, session }`                                                                                     |
| `trace`                | boolean                                                                                                | —            | `false`          | Salva uno zip di trace compatibile con Playwright in `.trace/` al momento di `close_session`                                                                 |
| `networkLogs`          | `"none" \| "failures" \| "all"`                                                                        | —            | `"none"`         | Acquisizione del log delle prestazioni di Chromium in locale. Il valore predefinito proviene da `WDIO_MCP_NETWORK_LOGS`, se impostato                        |
| `region`               | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                                  | —            | `"eu-central-1"` | Regione del data center di Sauce Labs                                                                                                                        |
| `capabilities`         | object                                                                                                 | —            | —                | Capability grezze aggiuntive da unire, ad es. `"wdio:electronServiceOptions"`                                                                                |

```js
// Browser Chrome locale
start_session({ platform: "browser", browser: "chrome" })

// Una sessione browser con nome eseguita accanto a quella attiva
start_session({ platform: "browser", browser: "chrome", name: "admin", onExisting: "keep" })

// Sessione browser con WebDriver BiDi, necessaria per mock, emulate_device e open_web_extension
start_session({ platform: "browser", browser: "chrome", capabilities: { webSocketUrl: true } })

// App Electron, con uno schema di deeplink per trigger_electron_deeplink
start_session({ platform: "electron", electronRootDir: "/path/to/app", electronDeeplinkScheme: "myapp" })

// Simulatore iOS
start_session({ platform: "ios", deviceName: "iPhone 16", platformVersion: "18.0", appPath: "/path/to/app.app" })

// BrowserStack Android
start_session({ platform: "android", provider: "browserstack", deviceName: "Samsung Galaxy S24", app: "bs://abc123" })

// Sauce Labs iOS
start_session({ platform: "ios", provider: "saucelabs", deviceName: "iPhone 15", platformVersion: "17.0", app: "storage:filename=MyApp.ipa" })

// Browser TestMu
start_session({ platform: "browser", provider: "testmu", browser: "chrome", os: "Windows", osVersion: "11" })

// Browser TestingBot
start_session({ platform: "browser", provider: "testingbot", browser: "chrome", os: "Windows", osVersion: "11" })

// Digital.ai Android
start_session({ platform: "android", provider: "digitalai", app: "cloud:<name>" })

// Provider cloud con tunnel
start_session({ platform: "browser", provider: "browserstack", browser: "chrome", tunnel: true })

// Collegamento a un Chrome esistente (dopo launch_chrome; il gruppo attach deve essere abilitato)
start_session({ platform: "browser", browser: "chrome", attach: true })
```

---

### `attach_session` {#attach_session}

Si collega a una sessione remota WebDriver o Appium esistente tramite ID, senza creare una nuova sessione. Chiude la sessione attiva a meno che tu non passi `onExisting: "keep"`. Se viene fornito solo un `name`, senza `sessionId`, cerca una sessione già attiva con quel nome. I nomi sono limitati a questo processo del server. Per impostazione predefinita, una sessione gestita esternamente viene scollegata anziché terminata quando si chiude. Senza sessione e nascosto fino a `enable_tools({ groups: ["attach"] })`. Non è possibile collegarsi a sessioni Electron.

| Parametro       | Tipo                                                                                           | Obbligatorio | Predefinito | Descrizione                                                                                                                                  |
| --------------- | ---------------------------------------------------------------------------------------------- | ------------ | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `sessionId`     | string                                                                                         | —            | —           | ID di una sessione remota WebDriver o Appium esistente. Obbligatorio a meno che tu non cerchi solo una sessione attiva tramite `name`       |
| `name`          | string                                                                                         | —            | —           | Nome con cui registrare la sessione, oppure nome di una sessione attiva da cercare quando `sessionId` è omesso                              |
| `onExisting`    | `"close" \| "keep"`                                                                            | —            | `"close"`   | `close` sostituisce la sessione attiva. `keep` esegue la sessione collegata accanto a quelle esistenti                                      |
| `provider`      | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"` | —            | `"local"`   | Provider che ospita la sessione esistente. Usa `"external"` per un endpoint W3C WebDriver personalizzato                                    |
| `platform`      | `"browser" \| "ios" \| "android"`                                                              | con `sessionId` | —        | Piattaforma della sessione esistente                                                                                                         |
| `browser`       | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                  | —            | `"chrome"`  | Browser per la registrazione locale dei comandi (solo piattaforma browser)                                                                  |
| `automationName` | `"XCUITest" \| "UiAutomator2"`                                                                | —            | —           | Driver di automazione Appium per la registrazione locale dei comandi (solo mobile)                                                           |
| `webdriverConfig` | object                                                                                        | —            | `{ hostname: "127.0.0.1", port: 4445, path: "/", protocol: "http" }` | Endpoint W3C WebDriver, con `provider: "external"`                                                   |
| `appiumConfig`  | object                                                                                         | —            | —           | Connessione al server Appium (solo provider locale): `{ host, port, path, protocol }`                                                       |
| `region`        | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                          | —            | `"eu-central-1"` | Regione di Sauce Labs, con `provider: "saucelabs"`                                                                                     |
| `trace`         | boolean                                                                                        | —            | `false`     | Registra una trace per i comandi successivi, salvata in `.trace/` al momento di `close_session`                                             |
| `capabilities`  | object                                                                                         | —            | —           | Capability usate per registrare localmente la giusta interfaccia di comandi del browser o di Appium. Non vengono inviate all'endpoint remoto |

```js
// Collegamento a una sessione già in esecuzione su un server Appium locale
attach_session({ sessionId: "abc123", platform: "android", automationName: "UiAutomator2", name: "device" })

// Ricerca di una sessione già attiva con un nome
attach_session({ name: "device" })
```

---

### `close_session` {#close_session}

Chiude la sessione corrente o si scollega da essa.

| Parametro | Tipo    | Obbligatorio | Predefinito | Descrizione                                                            |
| --------- | ------- | ------------ | ----------- | ---------------------------------------------------------------------- |
| `detach`  | boolean | —            | `false`     | Disconnetti senza terminare (conserva lo stato dell'app su Appium)     |

Le sessioni avviate con `noReset: true` si scollegano automaticamente per impostazione predefinita.

---

### `launch_chrome` {#launch_chrome}

Prepara un'istanza di Chrome con il debug remoto abilitato, in modo che `start_session({ attach: true })` possa connettersi. Senza sessione e nascosto fino a `enable_tools({ groups: ["attach"] })`. Due modalità:

- `newInstance` (predefinita): apre Chrome accanto a quello esistente usando una directory di profilo separata; la tua sessione corrente non viene toccata.
- `freshSession`: avvia Chrome con un profilo vuoto (nessun cookie, nessun login). Usa `copyProfileFiles: true` per trasferire cookie e login.

| Parametro          | Tipo                              | Obbligatorio | Predefinito     | Descrizione                                                                 |
| ------------------ | --------------------------------- | ------------ | --------------- | --------------------------------------------------------------------------- |
| `port`             | number                            | —            | `9222`          | Porta di debug remoto                                                       |
| `mode`             | `"newInstance" \| "freshSession"` | —            | `"newInstance"` | Modalità di avvio                                                           |
| `copyProfileFiles` | boolean                           | —            | `false`         | Copia il profilo Default di Chrome (cookie, login) nella sessione di debug  |

Dopo che questo strumento ha avuto successo, chiama `start_session({ platform: "browser", browser: "chrome", attach: true })`.

## Navigazione e schede {#navigation--tabs}

### `navigate` {#navigate}

Carica un URL nella scheda corrente e attende l'evento di caricamento della pagina. Reimposta lo stato della pagina (DOM, runtime JS). **Solo browser.**

| Parametro | Tipo   | Obbligatorio | Descrizione           |
| --------- | ------ | ------------ | --------------------- |
| `url`     | string | ✓            | URL a cui navigare    |

---

### `get_tabs` {#get_tabs}

Elenca tutte le schede del browser con handle, titolo, URL e quale è attiva. Usalo prima di `switch_tab` per trovare l'handle di destinazione. **Solo browser.**

Nessun parametro.

---

### `switch_tab` {#switch_tab}

Porta in primo piano una scheda del browser tramite window handle o indice a base 0. Tutte le chiamate successive agli strumenti operano sulla scheda appena attivata. **Solo browser.**

| Parametro | Tipo   | Obbligatorio | Descrizione                          |
| --------- | ------ | ------------ | ------------------------------------ |
| `handle`  | string | —            | Window handle a cui passare          |
| `index`   | number | —            | Indice della scheda a base 0 (≥ 0)   |

Fornisci `handle` oppure `index`. Ottieni gli handle da `get_tabs` o da `wdio://session/current/tabs`.

---

### `switch_frame` {#switch_frame}

Sposta il contesto del frame WebDriver in un iframe tramite selettore CSS/XPath, oppure torna al livello superiore se il selettore viene omesso. Le modifiche persistono; tutte le chiamate successive a `click_element`, `set_value` e `get_elements` operano all'interno del frame selezionato finché non torni indietro. Attende fino a 5 s l'iframe. **Solo browser.**

| Parametro  | Tipo   | Obbligatorio | Descrizione                                                                                     |
| ---------- | ------ | ------------ | ----------------------------------------------------------------------------------------------- |
| `selector` | string | —            | Selettore CSS/XPath dell'elemento iframe. Omettilo per tornare al frame di livello superiore.   |

```js
// Entra in un iframe
switch_frame({ selector: "#my-iframe" })

// Interagisci con gli elementi all'interno dell'iframe
click_element({ selector: "button.submit" })

// Torna al livello superiore
switch_frame()
```

## Interazione con gli elementi {#element-interaction}

### `click_element` {#click_element}

Fa clic su un elemento. Nelle pagine web il risultato elenca cosa è cambiato: nuovi elementi con i relativi ref, oppure la nuova pagina. Nelle app non lo fa, quindi acquisisci uno snapshot per vedere la nuova schermata. Più passaggi consecutivi vanno raggruppati in un'unica chiamata a `perform_actions`.

| Parametro  | Tipo   | Obbligatorio | Predefinito | Descrizione                                                                                                |
| ---------- | ------ | ------------ | ----------- | ---------------------------------------------------------------------------------------------------------- |
| `selector` | string | ✓            | —           | Ref da `snapshot` (ad es. `e12`), oppure un selettore CSS, XPath, `button=Exact text` o `a*=Partial text`  |

---

### `set_value` {#set_value}

Sostituisce il testo di un input o di una textarea. Nelle pagine web il risultato elenca cosa è cambiato. Nelle app non lo fa, quindi acquisisci uno snapshot per vedere la nuova schermata. Per compilare più campi, o compilare e poi fare clic, usa un'unica chiamata a `perform_actions`.

| Parametro  | Tipo   | Obbligatorio | Predefinito | Descrizione                                                                                                |
| ---------- | ------ | ------------ | ----------- | ---------------------------------------------------------------------------------------------------------- |
| `selector` | string | ✓            | —           | Ref da `snapshot` (ad es. `e12`), oppure un selettore CSS, XPath, `button=Exact text` o `a*=Partial text`  |
| `value`    | string | ✓            | —           | Testo da inserire nell'elemento                                                                            |

---

### `select_option` {#select_option}

Seleziona un'opzione di un `<select>` in base al suo testo. Il risultato elenca cosa è cambiato nella pagina. **Solo browser.**

| Parametro  | Tipo   | Obbligatorio | Descrizione                                                          |
| ---------- | ------ | ------------ | -------------------------------------------------------------------- |
| `selector` | string | ✓            | Ref da `snapshot` (ad es. `e12`), oppure un selettore del `<select>` |
| `value`    | string | ✓            | Testo dell'opzione da selezionare                                    |

---

### `press_key` {#press_key}

Preme un tasto o una combinazione nell'elemento con il focus, ad esempio `Enter`, `Tab`, `Escape` o `Control+a`. Il risultato elenca cosa è cambiato nella pagina. **Solo browser.**

| Parametro | Tipo    | Obbligatorio | Predefinito | Descrizione                                                          |
| --------- | ------- | ------------ | ----------- | -------------------------------------------------------------------- |
| `keys`    | string  | ✓            | —           | Tasto o combinazione                                                 |
| `times`   | number  | —            | —           | Premilo questo numero di volte, ad es. per spostare uno slider (1–100) |

---

### `perform_actions` {#perform_actions}

Esegue più azioni in un'unica chiamata, come compilare un modulo e poi inviarlo, nella pagina o nella schermata dell'app. Nelle pagine web restituisce cosa ha cambiato ciascun passaggio. Inserisci tutti i passaggi di una sequenza in un'unica chiamata invece di inviare una chiamata allo strumento per ogni passaggio.

Ogni voce in `actions` indica uno di questi valori di `action`: `click`, `fill`, `select`, `check`, `uncheck` o `press`. `value` è il testo per `fill`, l'opzione per `select` e i tasti per `press`. `times` si applica solo a `press`.

L'esecuzione si interrompe al primo errore, quando un passaggio carica una nuova pagina, oppure prima della pressione di un tasto che segue un click, select, check o uncheck che ha modificato la pagina. Prosegui con i ref del nuovo risultato. I passaggi non supportati dalla sessione corrente vengono rifiutati prima che venga eseguito qualsiasi passaggio.

| Parametro           | Tipo     | Obbligatorio | Predefinito | Descrizione                                                                 |
| ------------------- | -------- | ------------ | ----------- | --------------------------------------------------------------------------- |
| `actions`           | object[] | ✓            | —           | Passaggi da eseguire in ordine. Almeno uno                                  |
| `actions[].action`  | string   | ✓            | —           | `"click" \| "fill" \| "select" \| "check" \| "uncheck" \| "press"`          |
| `actions[].selector` | string  | —            | —           | Ref (ad es. `e12`) o selettore. Non usato da `press`                        |
| `actions[].value`   | string   | —            | —           | Testo per `fill`, opzione per `select`, tasti per `press`                   |
| `actions[].times`   | number   | —            | —           | Solo `press`: numero di ripetizioni (1–100)                                 |

```js
perform_actions({ actions: [
  { action: "fill", selector: "e4", value: "ada@example.com" },
  { action: "fill", selector: "e5", value: "correct horse" },
  { action: "click", selector: "e6" },
] })
```

---

### `scroll` {#scroll}

Scorre la pagina di un certo numero di pixel. **Solo browser.** Per il mobile, usa `swipe`.

| Parametro   | Tipo             | Obbligatorio | Predefinito | Descrizione               |
| ----------- | ---------------- | ------------ | ----------- | ------------------------- |
| `direction` | `"up" \| "down"` | ✓            | —           | Direzione di scorrimento  |
| `pixels`    | number           | —            | `500`       | Pixel da scorrere         |

## Analisi degli elementi {#element-analysis}

### `snapshot` {#snapshot}

Restituisce la pagina o la schermata dell'app come albero di accessibilità con ref, ad esempio `button "Save" [ref=e3]`. Questo è il modo principale per leggere una pagina: acquisisci uno snapshot, quindi passa un ref come `e12` a `click_element`, `set_value`, `select_option` o `perform_actions`. I ref dell'ultimo risultato restano validi finché la pagina non cambia.

Per impostazione predefinita lo snapshot elenca solo gli elementi interattivi e tralascia il testo semplice. Passa `full: true` per includere il testo. Passa `find` per restituire solo le parti della pagina che contengono il testo, con i relativi ref. Passa `viewport: true` per limitare lo snapshot a ciò che è visibile sullo schermo. `find` non può essere combinato con `viewport`. Gli snapshot sono limitati a 12.000 caratteri, quindi usa `find` o `scope` per restringere una pagina di grandi dimensioni.

| Parametro  | Tipo    | Obbligatorio | Predefinito | Descrizione                                                                        |
| ---------- | ------- | ------------ | ----------- | ---------------------------------------------------------------------------------- |
| `find`     | string  | —            | —           | Testo da cercare. Restituisce solo le parti corrispondenti della pagina, con i ref |
| `full`     | boolean | —            | `false`     | Includi il testo, non solo gli elementi interattivi                                |
| `scope`    | string  | —            | —           | Solo la parte sotto questo ref o selettore                                         |
| `viewport` | boolean | —            | `false`     | Solo ciò che è visibile sullo schermo (non insieme a `find`)                       |

```js
// Leggi la pagina, poi agisci su un ref del risultato
snapshot()
click_element({ selector: "e12" })

// Trova la parte della pagina che menziona un termine
snapshot({ find: "Shipping address" })
```

---

### `get_elements` {#get_elements}

Restituisce gli elementi interagibili nella pagina corrente con selettori pronti all'uso. Preferisci la risorsa `wdio://session/current/elements` per una consapevolezza di contesto; usa questo strumento quando ti servono filtri o paginazione.

**Piattaforma:** elencato solo nelle sessioni `ios`, `android` ed `electron`. Non è elencato nelle sessioni browser. **Gruppo:** `elements`, quindi abilitalo prima con `enable_tools({ groups: ["elements"] })`.

| Parametro           | Tipo    | Obbligatorio | Predefinito | Descrizione                                         |
| ------------------- | ------- | ------------ | ----------- | --------------------------------------------------- |
| `inViewportOnly`    | boolean | —            | `false`     | Restituisci solo gli elementi visibili nel viewport |
| `includeContainers` | boolean | —            | `false`     | Includi gli elementi contenitore (div, section)     |
| `includeBounds`     | boolean | —            | `false`     | Includi le coordinate del bounding box              |
| `limit`             | number  | —            | `0`         | Numero massimo di elementi da restituire (0 = illimitato) |
| `offset`            | number  | —            | `0`         | Elementi da saltare (paginazione)                   |

---

### `get_accessibility_tree` {#get_accessibility_tree}

Restituisce l'albero di accessibilità con ruoli, nomi e selettori. Supporta filtri e paginazione. **Elencato nelle sessioni Electron:** la restrizione di piattaforma descritta in [Visibilità degli strumenti](#tool-visibility) lo elenca solo nelle sessioni `electron`. Funziona in qualsiasi contesto web, quindi con `WDIO_MCP_TOOLS=all` viene eseguito anche nelle sessioni browser; rifiuta iOS e Android nativi.

| Parametro | Tipo     | Obbligatorio | Predefinito | Descrizione                                                     |
| --------- | -------- | ------------ | ----------- | --------------------------------------------------------------- |
| `limit`   | number   | —            | `0`         | Numero massimo di nodi da restituire (0 = illimitato)           |
| `offset`  | number   | —            | `0`         | Nodi da saltare (paginazione)                                   |
| `roles`   | string[] | —            | —           | Filtra per ruoli ARIA, ad es. `["button", "link", "heading"]`   |

## Screenshot {#screenshots}

### `get_screenshot` {#get_screenshot}

Acquisisce uno screenshot della pagina o della schermata corrente. Restituisce un'immagine codificata in base64, ridimensionata e compressa automaticamente per rientrare nei limiti di contesto del modello (max 1 MB, max 2000px).

Nessun parametro. Per individuare gli elementi preferisci `wdio://session/current/elements` agli screenshot; è più veloce e usa molti meno token. Usa gli screenshot per la verifica visiva o per il debug del layout.

## Gestione dei cookie {#cookie-management}

Gli strumenti per i cookie sono nascosti fino a `enable_tools({ groups: ["cookies"] })`.

### `get_cookies` {#get_cookies}

Restituisce tutti i cookie della sessione corrente, oppure un singolo cookie per nome. **Solo browser.**

| Parametro | Tipo   | Obbligatorio | Descrizione                                           |
| --------- | ------ | ------------ | ----------------------------------------------------- |
| `name`    | string | —            | Nome del cookie. Omettilo per restituire tutti i cookie. |

---

### `set_cookie` {#set_cookie}

Imposta un cookie del browser. Il browser deve trovarsi già sul dominio di destinazione: i cookie non possono essere impostati tra domini diversi. Usalo per iniettare token di sessione o feature flag senza passare dai flussi di login. **Solo browser.**

| Parametro  | Tipo                          | Obbligatorio | Descrizione                                             |
| ---------- | ----------------------------- | ------------ | ------------------------------------------------------- |
| `name`     | string                        | ✓            | Nome del cookie                                         |
| `value`    | string                        | ✓            | Valore del cookie                                       |
| `domain`   | string                        | —            | Dominio del cookie (predefinito: dominio corrente)      |
| `path`     | string                        | —            | Percorso del cookie (predefinito: `/`)                  |
| `expiry`   | number                        | —            | Scadenza come timestamp Unix (secondi)                  |
| `httpOnly` | boolean                       | —            | Flag HttpOnly                                           |
| `secure`   | boolean                       | —            | Flag Secure                                             |
| `sameSite` | `"strict" \| "lax" \| "none"` | —            | Attributo SameSite                                      |

---

### `delete_cookies` {#delete_cookies}

Elimina tutti i cookie o un cookie specifico per nome. **Solo browser.**

| Parametro | Tipo   | Obbligatorio | Descrizione                                                       |
| --------- | ------ | ------------ | ----------------------------------------------------------------- |
| `name`    | string | —            | Nome del cookie da eliminare. Omettilo per eliminare tutti i cookie. |

## Gesti touch (mobile) {#touch-gestures-mobile}

### `tap_element` {#tap_element}

Chiama `element.tap()` su un elemento individuato oppure esegue un tap a coordinate assolute dello schermo. Usalo su iOS quando `click_element` viene ignorato; il tap è il gesto nativo a cui iOS risponde. **Solo mobile.**

| Parametro  | Tipo   | Obbligatorio | Descrizione                                              |
| ---------- | ------ | ------------ | -------------------------------------------------------- |
| `selector` | string | —            | Selettore dell'elemento                                  |
| `x`        | number | —            | Coordinata X per il tap sullo schermo (se senza selettore) |
| `y`        | number | —            | Coordinata Y per il tap sullo schermo (se senza selettore) |

Fornisci `selector` oppure le coordinate `x`/`y`.

---

### `swipe` {#swipe}

Esegue un gesto di swipe a schermo intero. La direzione è quella del movimento del contenuto (ad es. `"up"` scorre un elenco verso l'alto). Usalo per scorrere oltre i limiti visibili. Per spostare un elemento specifico, usa `drag_and_drop`. **Solo mobile.** Per i browser, usa `scroll`.

| Parametro   | Tipo                                  | Obbligatorio | Predefinito    | Descrizione                                  |
| ----------- | ------------------------------------- | ------------ | -------------- | -------------------------------------------- |
| `direction` | `"up" \| "down" \| "left" \| "right"` | ✓            | —              | Direzione dello swipe                        |
| `duration`  | number                                | —            | `500`          | Durata dello swipe (ms, 100–5000)            |
| `percent`   | number                                | —            | `0.5` / `0.95` | Frazione dello schermo da percorrere (0–1)   |

---

### `drag_and_drop` {#drag_and_drop}

Trascina un elemento su un altro elemento o su delle coordinate. **Solo mobile.**

| Parametro        | Tipo   | Obbligatorio | Predefinito | Descrizione                                        |
| ---------------- | ------ | ------------ | ----------- | -------------------------------------------------- |
| `sourceSelector` | string | ✓            | —           | Elemento di origine da trascinare                  |
| `targetSelector` | string | —            | —           | Elemento di destinazione su cui rilasciare         |
| `x`              | number | —            | —           | Offset X di destinazione (se senza targetSelector) |
| `y`              | number | —            | —           | Offset Y di destinazione (se senza targetSelector) |
| `duration`       | number | —            | —           | Durata del trascinamento (ms, 100–5000)            |

## Cambio di contesto (mobile) {#context-switching-mobile}

### `get_contexts` {#get_contexts}

Restituisce i contesti di automazione disponibili e quello attualmente attivo. Usalo prima di `switch_context` per scoprire i target `NATIVE_APP` e `WEBVIEW_*`. **Solo mobile.**

Nessun parametro.

---

### `switch_context` {#switch_context}

Passa tra i contesti di automazione nativo e webview in un'app mobile ibrida. Necessario prima di usare selettori CSS/XPath all'interno di una webview incorporata. **Solo mobile.**

| Parametro | Tipo   | Obbligatorio | Descrizione                                                          |
| --------- | ------ | ------------ | -------------------------------------------------------------------- |
| `context` | string | ✓            | Nome del contesto, ad es. `"NATIVE_APP"`, `"WEBVIEW_com.example.app"` |

Ottieni i nomi dei contesti disponibili da `get_contexts` o da `wdio://session/current/contexts`.

```js
// 1. Controlla cosa è disponibile
get_contexts()
// → { contexts: ["NATIVE_APP", "WEBVIEW_com.example.app"], currentContext: "NATIVE_APP" }

// 2. Passa alla webview per usare CSS/XPath
switch_context({ context: "WEBVIEW_com.example.app" })

// 3. Interagisci con gli elementi della webview usando selettori CSS
click_element({ selector: "#login-button" })

// 4. Torna al contesto nativo per la UI nativa
switch_context({ context: "NATIVE_APP" })
```

## Controllo del dispositivo (mobile) {#device-control-mobile}

### `rotate_device` {#rotate_device}

Ruota il dispositivo in verticale o in orizzontale e attende che il sistema operativo completi la rotazione. Usalo per testare layout dipendenti dall'orientamento. **Solo mobile.**

| Parametro     | Tipo                        | Obbligatorio | Descrizione                  |
| ------------- | --------------------------- | ------------ | ---------------------------- |
| `orientation` | `"PORTRAIT" \| "LANDSCAPE"` | ✓            | Orientamento di destinazione |

---

### `hide_keyboard` {#hide_keyboard}

Chiude la tastiera software. Chiamalo dopo l'inserimento di testo quando la tastiera copre gli elementi che ti servono subito dopo. Non fa nulla se è già nascosta. **Solo mobile.**

Nessun parametro.

---

### `set_geolocation` {#set_geolocation}

Sovrascrive le coordinate GPS del dispositivo per la sessione. Influisce su `navigator.geolocation` sul web e sui servizi di localizzazione su mobile. I permessi di localizzazione devono essere concessi all'app in anticipo. Nascosto fino a `enable_tools({ groups: ["device"] })`.

| Parametro   | Tipo   | Obbligatorio | Descrizione                  |
| ----------- | ------ | ------------ | ---------------------------- |
| `latitude`  | number | ✓            | Latitudine (da −90 a 90)     |
| `longitude` | number | ✓            | Longitudine (da −180 a 180)  |
| `altitude`  | number | —            | Altitudine in metri          |

## Ciclo di vita dell'app (mobile) {#app-lifecycle-mobile}

### `get_app_state` {#get_app_state}

Restituisce lo stato attuale del ciclo di vita di un'app mobile. **Solo mobile.**

| Parametro  | Tipo   | Obbligatorio | Descrizione                                                                  |
| ---------- | ------ | ------------ | ---------------------------------------------------------------------------- |
| `bundleId` | string | ✓            | Bundle ID iOS o nome del pacchetto Android, ad es. `"com.example.app"`       |

Restituisce uno tra: `not installed`, `not running`, `background (suspended)`, `background`, `foreground`.

## Utilità del browser {#browser-utilities}

### `emulate_device` {#emulate_device}

Emula un dispositivo mobile o tablet nella sessione browser corrente (imposta viewport, DPR, user-agent, eventi touch). Richiede una sessione con BiDi abilitato: `start_session({ capabilities: { webSocketUrl: true } })`. **Solo browser.** Nascosto fino a `enable_tools({ groups: ["device"] })`.

| Parametro | Tipo   | Obbligatorio | Descrizione                                                                                                                                      |
| --------- | ------ | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `device`  | string | —            | Nome del preset del dispositivo (ad es. `"iPhone 15"`, `"Pixel 7"`). Omettilo per elencare i preset. Passa `"reset"` per ripristinare le impostazioni desktop predefinite. |

---

### `execute_script` {#execute_script}

Esegue JavaScript nel browser o comandi mobile tramite Appium.

| Parametro | Tipo   | Obbligatorio | Descrizione                                                          |
| --------- | ------ | ------------ | -------------------------------------------------------------------- |
| `script`  | string | ✓            | Codice JS (browser) o comando Appium come `"mobile: pressKey"`       |
| `args`    | any[]  | —            | Argomenti passati allo script o al comando                           |

**Browser:** usa `return` per ottenere dei valori.

```javascript
// Ottieni il titolo della pagina
execute_script({ script: "return document.title" })

// Scorri l'elemento nella vista
execute_script({ script: "arguments[0].scrollIntoView()", args: ["#my-element"] })
```

**Mobile (Appium):** usa la sintassi `mobile: <command>`.

```javascript
// Premi il tasto Indietro di Android
execute_script({ script: "mobile: pressKey", args: [{ keycode: 4 }] })

// Attiva l'app (iOS/Android)
execute_script({ script: "mobile: activateApp", args: [{ bundleId: "com.example.app" }] })

// Deep link (iOS)
execute_script({ script: "mobile: deepLink", args: [{ url: "myapp://route", bundleId: "com.example.app" }] })
```

---

### `open_web_extension` {#open_web_extension}

Installa un'estensione web tramite WebDriver BiDi e apre una delle sue pagine, in modo che gli altri strumenti possano ispezionarne e pilotarne la UI. **Solo browser.** Richiede una sessione con BiDi abilitato: `start_session({ capabilities: { webSocketUrl: true } })`. Nascosto fino a `enable_tools({ groups: ["extensions"] })`.

Usa la forma `base64` per sessioni cloud o remote in cui il driver del browser non può leggere il filesystem del server MCP.

| Parametro               | Tipo                                                  | Obbligatorio | Descrizione                                                                                  |
| ----------------------- | ----------------------------------------------------- | ------------ | -------------------------------------------------------------------------------------------- |
| `extensionData`         | object                                                | ✓            | Uno tra `{ type: "path", path }` (directory non pacchettizzata), `{ type: "archivePath", path }` (archivio pacchettizzato) o `{ type: "base64", value }` (archivio codificato in base64). I percorsi si riferiscono all'estremità remota |
| `path`                  | string                                                | ✓            | Pagina all'interno dell'estensione, ad esempio `options.html` o `popup.html`. Le barre iniziali vengono ignorate |

```js
// Installa un'estensione non pacchettizzata e apri la sua pagina delle opzioni
open_web_extension({ extensionData: { type: "path", path: "/tmp/my-extension" }, path: "options.html" })
```

## Electron {#electron}

Gli strumenti Electron funzionano solo nelle sessioni Electron, avviate con `start_session({ platform: "electron" })`. Vengono elencati solo mentre una di queste sessioni è attiva.

### `execute_electron_script` {#execute_electron_script}

Esegue JavaScript nel processo principale di Electron, con accesso alle API di Electron. Si tratta di esecuzione di codice privilegiato, quindi usalo solo con script attendibili. **Solo Electron.**

| Parametro | Tipo   | Obbligatorio | Descrizione                                                                                                          |
| --------- | ------ | ------------ | -------------------------------------------------------------------------------------------------------------------- |
| `script`  | string | ✓            | Corpo JavaScript. `electron` fornisce le API di Electron, `args` i valori passati e `return` restituisce un risultato |
| `args`    | any[]  | —            | Valori resi disponibili allo script come `args[0]`, `args[1]` e così via                                              |

```js
execute_electron_script({ script: "return electron.app.getName()" })

execute_electron_script({ script: "return args[0] + 1", args: [41] })
```

---

### `trigger_electron_deeplink` {#trigger_electron_deeplink}

Attiva un deeplink tramite l'app Electron in esecuzione. La sessione deve essere stata avviata con `electronDeeplinkScheme` e lo schema dell'URL deve corrispondere. Su Windows e Linux sono necessari binari pacchettizzati per i deeplink. **Solo Electron.**

| Parametro | Tipo   | Obbligatorio | Descrizione                                                                                          |
| --------- | ------ | ------------ | ---------------------------------------------------------------------------------------------------- |
| `url`     | string | ✓            | URI del deeplink, ad esempio `myapp://route/settings`. Deve essere un URL valido con lo schema della sessione |

## Mocking {#mocking}

I mock sono limitati alla sessione che li ha creati. I tre strumenti di mock sono nascosti fino a `enable_tools({ groups: ["mocks"] })`. Un mock ha come obiettivo il browser oppure un'API di Electron, selezionato con `mockType`. `mockType` è `browser` per impostazione predefinita nelle sessioni WebDriver ed è obbligatorio nelle sessioni Electron. Le sessioni Appium non supportano i mock.

| Parametro    | Tipo                      | Obbligatorio              | Descrizione                                                                                    |
| ------------ | ------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------- |
| `mockType`   | `"browser" \| "electron"` | Sessioni Electron         | Tipo di mock da creare o leggere. Predefinito `browser` nelle sessioni WebDriver               |
| `apiName`    | string                    | Mock `electron`           | Modulo API di Electron, ad esempio `dialog`, `app` o `clipboard`                               |
| `funcName`   | string                    | Mock `electron`           | Funzione dell'API, ad esempio `showOpenDialog` o `getName`                                     |
| `url`        | string                    | Mock `browser`            | Glob dell'URL da intercettare, ad esempio `**/api/todos`                                       |
| `method`     | string                    | —                         | Solo mock browser: filtro sul metodo della richiesta, ad esempio `get`                         |

### `mock` {#mock}

Configura un mock limitato alla sessione. I mock browser intercettano le richieste di rete che corrispondono a `url`. Richiedono una sessione con BiDi abilitato, avviata con `capabilities: { webSocketUrl: true }`. I mock Electron sostituiscono una funzione dell'API di Electron nel processo principale e richiedono una sessione Electron.

Ometti `behavior` per osservare. In tal caso il mock registra le richieste corrispondenti senza modificarle e puoi leggerle con `get_mock_calls`. Un mock esistente mantiene il comportamento configurato quando chiami di nuovo `mock` senza specificarne uno, quindi usa `manage_mock` con `action: "reset"` per riportarlo alla sola osservazione.

| Parametro    | Tipo                                                                                                              | Obbligatorio | Predefinito                                          | Descrizione                                                                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | ------------ | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `behavior`   | `"mockReturnValue" \| "mockReturnValueOnce" \| "mockResolvedValue" \| "mockResolvedValueOnce" \| "mockRejectedValue" \| "mockRejectedValueOnce"` (Electron), oppure `"respond" \| "respondOnce" \| "abort" \| "abortOnce" \| "redirect" \| "redirectOnce"` (browser) | — | Electron: `mockReturnValue`. Browser: nessuno (osservazione) | Cosa fa il mock. I comportamenti `Once` si applicano solo alla successiva chiamata corrispondente          |
| `value`      | qualsiasi JSON                                                                                                    | —            | —                                                    | Electron: il valore da restituire, con cui risolvere o rifiutare. Browser `respond`: il corpo della risposta, obbligatorio (`""` per un corpo vuoto). Browser `redirect`: l'URL di destinazione, obbligatorio. Ometti per `abort` e per l'osservazione |
| `statusCode` | number                                                                                                            | —            | —                                                    | Solo comportamenti browser `respond`: codice di stato della risposta                                                                                  |
| `headers`    | oggetto di stringhe                                                                                               | —            | —                                                    | Solo comportamenti browser `respond`: override delle intestazioni della risposta                                                                      |

Le chiamate ripetute conservano la cronologia delle chiamate. I valori `Once` in coda sopravvivono ad ulteriori chiamate `Once`, ma un successivo comportamento persistente (un comportamento non `Once` come `respond`, `abort`, `redirect` o `mockResolvedValue`) sostituisce la coda.

```js
// Osserva ogni richiesta all'API senza modificarla
mock({ url: "**/api/**" })
get_mock_calls({ url: "**/api/**" })

// Rispondi alle richieste GET all'API con un elenco vuoto
mock({ url: "**/api/todos", method: "get", behavior: "respond", value: "[]", statusCode: 200, headers: { "content-type": "application/json" } })

// Fai sì che la prossima chiamata a dialog.showOpenDialog si risolva come annullata, in una sessione Electron
mock({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog", behavior: "mockResolvedValueOnce", value: { canceled: true, filePaths: [] } })
```

---

### `get_mock_calls` {#get_mock_calls}

Legge gli argomenti di ogni chiamata registrata per un mock, con gli stessi campi di destinazione di `mock`. Restituisce `{ "calls": [...], "callCount": n }` come JSON. Fallisce se non esiste ancora alcun mock per quella destinazione. **Sola lettura.**

```js
get_mock_calls({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog" })
```

---

### `manage_mock` {#manage_mock}

Gestisce un mock esistente, con gli stessi campi di destinazione di `mock`. L'`action` determina fin dove si spinge la pulizia:

| `action`  | Effetto                                                                                                              |
| --------- | -------------------------------------------------------------------------------------------------------------------- |
| `clear`   | Rimuove la cronologia delle chiamate. Il comportamento configurato rimane invariato                                  |
| `reset`   | Rimuove la cronologia delle chiamate, il comportamento configurato e gli eventuali valori `Once` in coda. Il mock continua a osservare |
| `restore` | Ripristina il comportamento originale e rilascia il mock. Una successiva chiamata a `mock` lo crea di nuovo          |

```js
manage_mock({ url: "**/api/todos", action: "restore" })
```

## Provider cloud {#cloud-providers}

### `list_apps` {#list_apps}

Elenca le app caricate su un provider cloud (BrowserStack App Automate, Sauce Labs App Storage, TestMu, TestingBot Storage o Digital.ai Applications). Legge dall'ambiente le credenziali specifiche del provider. Senza sessione e nascosto fino a `enable_tools({ groups: ["cloud-apps"] })`.

| Parametro          | Tipo                                                                                       | Obbligatorio | Predefinito      | Descrizione                                                                           |
| ------------------ | ------------------------------------------------------------------------------------------ | ------------ | ---------------- | ------------------------------------------------------------------------------------- |
| `provider`         | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓            | —                | Provider cloud                                                                        |
| `sortBy`           | `"app_name" \| "uploaded_at"`                                                               | —            | `"uploaded_at"`  | Ordinamento                                                                           |
| `organizationWide` | boolean                                                                                    | —            | `false`          | (Solo BrowserStack) Elenca le app caricate da tutti gli utenti dell'organizzazione    |
| `limit`            | number                                                                                     | —            | `20`             | Numero massimo di risultati. Si applica quando `organizationWide` è `true`            |
| `region`           | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —            | `"eu-central-1"` | Regione di Sauce Labs                                                                 |

```js
// Elenca le app su ciascun provider
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs", region: "us-west-1" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

---

### `upload_app` {#upload_app}

Carica un file locale `.apk` o `.ipa` su un provider cloud (BrowserStack, Sauce Labs, TestMu, TestingBot o Digital.ai). Restituisce l'URL dell'app da usare in `start_session`. Senza sessione e nascosto fino a `enable_tools({ groups: ["cloud-apps"] })`.

| Parametro  | Tipo                                                                                       | Obbligatorio | Predefinito      | Descrizione                                                     |
| ---------- | ------------------------------------------------------------------------------------------ | ------------ | ---------------- | --------------------------------------------------------------- |
| `provider` | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓            | —                | Provider cloud                                                  |
| `path`     | string                                                                                     | ✓            | —                | Percorso assoluto del file `.apk` o `.ipa`                      |
| `customId` | string                                                                                     | —            | —                | ID personalizzato opzionale per fare riferimento all'app in seguito |
| `region`   | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —            | `"eu-central-1"` | Regione di Sauce Labs                                           |

```js
// Carica su ciascun provider
upload_app({ provider: "browserstack", path: "/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", region: "us-west-1" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

## Documentazione {#documentation}

### `query_docs` {#query_docs}

Cerca nella documentazione ufficiale di WebdriverIO e restituisce gli estratti più pertinenti, ciascuno con il titolo della pagina, il percorso delle sezioni, il `path` e il punteggio. Il corpus viene scaricato al primo utilizzo e memorizzato nella cache locale. Senza sessione, di sola lettura ed elencato su ogni piattaforma. I risultati vengono restituiti in formato TOON.

Esegui la query con 2 o 3 parole chiave distintive, non con una frase. `appium setup`, `devtools trace.zip` e `allure reporter` restituiscono ciascuna la pagina giusta come primo risultato, mentre una domanda completa diluisce il ranking. Una parola può anche coincidere con una pagina non correlata: `wire` corrisponde a Wire Protocol, quindi se una query non trova ciò che cerchi, riprova con il titolo esatto della pagina. Per sfogliare invece di cercare, leggi la risorsa `wdio://docs/index` per ottenere il titolo e lo slug di ogni pagina, quindi `wdio://docs/page/{slug}` per leggere una pagina per intero.

Cita il `path` di ogni pagina su cui fai affidamento.

| Parametro  | Tipo    | Obbligatorio | Predefinito | Descrizione                                                                                  |
| ---------- | ------- | ------------ | ----------- | -------------------------------------------------------------------------------------------- |
| `query`    | string  | ✓            | —           | 2–3 parole chiave distintive: un nome di API, una chiave di configurazione, un titolo di pagina o una funzionalità |
| `limit`    | number  | —            | `5`         | Numero di risultati (1–20)                                                                   |
| `fullPage` | boolean | —            | `false`     | Restituisci le pagine corrispondenti complete invece degli estratti                          |

```js
query_docs({ query: "appium setup" })
query_docs({ query: "devtools trace.zip", fullPage: true, limit: 3 })
```