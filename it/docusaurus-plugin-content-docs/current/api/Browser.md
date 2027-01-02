---
id: browser
title: L'oggetto Browser
---

__Estende:__ [EventEmitter](https://nodejs.org/api/events.html#class-eventemitter)

L'oggetto browser è l'istanza di sessione che utilizzi per controllare il browser o il dispositivo mobile. Se utilizzi il test runner WDIO, puoi accedere all'istanza WebDriver tramite l'oggetto globale `browser` o `driver` oppure importarla utilizzando [`@wdio/globals`](/docs/api/globals). Se utilizzi WebdriverIO in modalità standalone, l'oggetto browser viene restituito dal metodo [`remote`](/docs/api/modules#remoteoptions-modifier).

La sessione viene inizializzata dal test runner. Lo stesso vale per la chiusura della sessione, anch'essa gestita dal processo del test runner.

## Proprietà {#properties}

Un oggetto browser ha le seguenti proprietà:

| Nome | Tipo | Dettagli |
| ---- | ---- | ------- |
| `capabilities` | `Object` | Capabilities assegnate dal server remoto.<br /><b>Esempio:</b><pre>\{<br />  acceptInsecureCerts: false,<br />  browserName: 'chrome',<br />  browserVersion: '105.0.5195.125',<br />  chrome: \{<br />    chromedriverVersion: '105.0.5195.52',<br />    userDataDir: '/var/folders/3_/pzc_f56j15vbd9z3r0j050sh0000gn/T/.com.google.Chrome.76HD3S'<br />  \},<br />  'goog:chromeOptions': \{ debuggerAddress: 'localhost:64679' \},<br />  networkConnectionEnabled: false,<br />  pageLoadStrategy: 'normal',<br />  platformName: 'mac os x',<br />  proxy: \{},<br />  setWindowRect: true,<br />  strictFileInteractability: false,<br />  timeouts: \{ implicit: 0, pageLoad: 300000, script: 30000 \},<br />  unhandledPromptBehavior: 'dismiss and notify',<br />  'webauthn:extension:credBlob': true,<br />  'webauthn:extension:largeBlob': true,<br />  'webauthn:virtualAuthenticators': true<br />\}</pre> |
| `requestedCapabilities` | `Object` | Capabilities richieste al server remoto.<br /><b>Esempio:</b><pre>\{ browserName: 'chrome' \}</pre>
| `sessionId` | `String` | ID della sessione assegnato dal server remoto. |
| `options` | `Object` | [Opzioni](/docs/configuration) di WebdriverIO a seconda di come è stato creato l'oggetto browser. Scopri di più sui [tipi di configurazione](/docs/setuptypes). |
| `commandList` | `String[]` | Un elenco di comandi registrati nell'istanza del browser |
| `isChrome` | `Boolean` | Indica se si tratta di un'istanza Chrome |
| `isFirefox` | `Boolean` | Indica se si tratta di un'istanza Firefox |
| `isBidi` | `Boolean` | Indica se questa sessione utilizza Bidi |
| `isSauce` | `Boolean` | Indica se questa sessione è in esecuzione su Sauce Labs |
| `isMacApp` | `Boolean` | Indica se questa sessione è in esecuzione per un'app nativa Mac |
| `isWindowsApp` | `Boolean` | Indica se questa sessione è in esecuzione per un'app nativa Windows |
| `isMobile` | `Boolean` | Indica una sessione mobile. Scopri di più in [Flag Mobile](#mobile-flags). |
| `isAppium` | `Boolean` | Indica una sessione gestita da Appium, ovvero ogni sessione mobile e ogni sessione di un driver Appium che non è mobile, ad es. il driver Appium `safari`, `gecko` o `chromium`. Scopri di più in [Flag Appium](#appium-flag). |
| `isIOS` | `Boolean` | Indica una sessione iOS. Scopri di più in [Flag Mobile](#mobile-flags). |
| `isAndroid` | `Boolean` | Indica una sessione Android. Scopri di più in [Flag Mobile](#mobile-flags). |
| `isNativeContext` | `Boolean`  | Indica se il dispositivo mobile si trova nel contesto `NATIVE_APP`. Scopri di più in [Flag Mobile](#mobile-flags). |
| `mobileContext` | `string`  | Fornisce il contesto **corrente** in cui si trova il driver, ad esempio `NATIVE_APP`, `WEBVIEW_<packageName>` per Android o `WEBVIEW_<pid>` per iOS. Risparmia una chiamata WebDriver aggiuntiva a `driver.getContext()`. Scopri di più in [Flag Mobile](#mobile-flags). |


## Metodi {#methods}

In base al backend di automazione utilizzato per la tua sessione, WebdriverIO identifica quali [Comandi di Protocollo](/docs/api/protocols) verranno collegati all'[oggetto browser](/docs/api/browser). Ad esempio, se esegui una sessione automatizzata in Chrome, avrai accesso ai comandi specifici di Chromium come [`elementHover`](/docs/api/chromium#elementhover) ma non a nessuno dei [comandi Appium](/docs/api/appium). Questi ultimi vengono collegati a ogni sessione gestita da Appium, vedi [Flag Appium](#appium-flag).

Inoltre, WebdriverIO fornisce un insieme di metodi pratici, il cui utilizzo è consigliato, per interagire con il [browser](/docs/api/browser) o con gli [elementi](/docs/api/element) della pagina.

Oltre a questi, sono disponibili i seguenti comandi:

| Nome | Parametri | Dettagli |
| ---- | ---------- | ------- |
| `addCommand` | - `commandName` (Tipo: `String`)<br />- `fn` (Tipo: `Function`)<br />- `attachToElement` (Tipo: `boolean`) | Permette di definire comandi personalizzati che possono essere chiamati dall'oggetto browser a scopo di composizione. Scopri di più nella guida [Comandi Personalizzati](/docs/customcommands). |
| `overwriteCommand` | - `commandName` (Tipo: `String`)<br />- `fn` (Tipo: `Function`)<br />- `attachToElement` (Tipo: `boolean`) | Permette di sovrascrivere qualsiasi comando del browser con funzionalità personalizzate. Usalo con attenzione, poiché può confondere gli utenti del framework. Scopri di più nella guida [Comandi Personalizzati](/docs/customcommands#overwriting-native-commands). |
| `addLocatorStrategy` | - `strategyName` (Tipo: `String`)<br />- `fn` (Tipo: `Function`) | Permette di definire una strategia di selezione personalizzata, scopri di più nella guida [Selettori](/docs/selectors#custom-selector-strategies). |

## Osservazioni {#remarks}

### Flag Mobile {#mobile-flags}

Se hai bisogno di modificare il tuo test in base al fatto che la sessione venga eseguita o meno su un dispositivo mobile, puoi controllare i flag mobile.

Ad esempio, data questa configurazione:

```js
// wdio.conf.js
export const config = {
    // ...
    capabilities: \\{
        platformName: 'iOS',
        app: 'net.company.SafariLauncher',
        udid: '123123123123abc',
        deviceName: 'iPhone',
        // ...
    }
    // ...
}
```

Puoi accedere a questi flag nel tuo test in questo modo:

```js
// Nota: `driver` è l'equivalente dell'oggetto `browser` ma semanticamente più corretto
// puoi scegliere quale variabile globale utilizzare
console.log(driver.isMobile) // restituisce: true
console.log(driver.isIOS) // restituisce: true
console.log(driver.isAndroid) // restituisce: false
```

Questo può essere utile se, ad esempio, vuoi definire i selettori nei tuoi [page object](../pageobjects) in base al tipo di dispositivo, in questo modo:

```js
// mypageobject.page.js
import Page from './page'

class LoginPage extends Page {
    // ...
    get username() {
        const selectorAndroid = 'new UiSelector().text("Cancel").className("android.widget.Button")'
        const selectorIOS = 'UIATarget.localTarget().frontMostApp().mainWindow().buttons()[0]'
        const selectorType = driver.isAndroid ? 'android' : 'ios'
        const selector = driver.isAndroid ? selectorAndroid : selectorIOS
        return $(`${selectorType}=${selector}`)
    }
    // ...
}
```

Puoi anche utilizzare questi flag per eseguire solo determinati test per determinati tipi di dispositivo:

```js
// mytest.e2e.js
describe('my test', () => {
    // ...
    // esegui il test solo con dispositivi Android
    if (driver.isAndroid) {
        it('tests something only for Android', () => {
            // ...
        })
    }
    // ...
})
```

### Flag Appium {#appium-flag}

Il flag `isAppium` è `true` per ogni sessione gestita da Appium. Ciò include tutte le sessioni mobile, nonché le sessioni dei driver Appium che non automatizzano un dispositivo mobile e per le quali `isMobile` è `false`, ad es. il driver Appium `safari`, `gecko` o `chromium`:

```js
// wdio.conf.js
export const config = {
    // ...
    capabilities: {
        platformName: 'mac',
        'appium:automationName': 'safari'
    }
    // ...
}
```

```js
console.log(driver.isMobile) // restituisce: false
console.log(driver.isAppium) // restituisce: true
```

WebdriverIO collega i [comandi Appium](/docs/api/appium) a tutte queste sessioni. Non sa quale driver Appium supporti quale comando: se un driver non ne implementa uno, il comando fallisce con l'errore restituito dal driver.

```js
if (driver.isAppium) {
    console.log(await driver.getAppiumCommands())
}
```

### Eventi {#events}
L'oggetto browser è un EventEmitter e alcuni eventi vengono emessi per i tuoi casi d'uso.

Ecco un elenco di eventi. Tieni presente che questo non è ancora l'elenco completo degli eventi disponibili.
Sentiti libero di contribuire ad aggiornare il documento aggiungendo qui le descrizioni di altri eventi.

#### `command` {#command}

Questo evento viene emesso ogni volta che WebdriverIO invia un comando WebDriver Classic. Contiene le seguenti informazioni:

- `command`: il nome del comando, ad es. `navigateTo`
- `method`: il metodo HTTP utilizzato per inviare la richiesta del comando, ad es. `POST`
- `endpoint`: l'endpoint del comando, ad es. `/session/fc8dbda381a8bea36a225bd5fd0c069b/url`
- `body`: il payload del comando, ad es. `{ url: 'https://webdriver.io' }`

#### `result` {#result}

Questo evento viene emesso ogni volta che WebdriverIO riceve il risultato di un comando WebDriver Classic. Contiene le stesse informazioni dell'evento `command` con l'aggiunta delle seguenti informazioni:

- `result`: il risultato del comando

#### `bidiCommand` {#bidicommand}

Questo evento viene emesso ogni volta che WebdriverIO invia un comando WebDriver Bidi al driver del browser. Contiene informazioni su:

- `method`: il metodo del comando WebDriver Bidi
- `params`: il parametro del comando associato (vedi [API](/docs/api/webdriverBidi))
- `id`: l'id del comando, lo stesso presente nell'evento `bidiResult` di questo comando

#### `bidiResult` {#bidiresult}

In caso di esecuzione del comando riuscita, il payload dell'evento sarà:

- `type`: `success`
- `id`: l'id del comando
- `result`: il risultato del comando (vedi [API](/docs/api/webdriverBidi))

In caso di errore del comando, il payload dell'evento sarà:

- `type`: `error`
- `id`: l'id del comando
- `error`: il codice di errore, ad es. `invalid argument`
- `message`: dettagli sull'errore
- `stacktrace`: uno stack trace

#### `request.start` {#requeststart}
Questo evento viene generato prima che una richiesta WebDriver venga inviata al driver. Contiene informazioni sulla richiesta e sul suo payload.

```ts
browser.on('request.start', (ev: RequestInit) => {
    // ...
})
```

#### `request.end` {#requestend}
Questo evento viene generato quando la richiesta al driver ha ricevuto una risposta. L'oggetto evento contiene il corpo della risposta come risultato oppure un errore se il comando WebDriver è fallito.

```ts
browser.on('request.end', (ev: { result: unknown, error?: Error }) => {
    // ...
})
```

#### `request.retry` {#requestretry}
L'evento retry può notificarti quando WebdriverIO tenta di rieseguire il comando, ad es. a causa di un problema di rete. Contiene informazioni sull'errore che ha causato il nuovo tentativo e sul numero di tentativi già effettuati.

```ts
browser.on('request.retry', (ev: { error: Error, retryCount: number }) => {
    // ...
})
```

#### `request.performance` {#requestperformance}
Questo è un evento per misurare le operazioni a livello WebDriver. Ogni volta che WebdriverIO invia una richiesta al backend WebDriver, questo evento verrà emesso con alcune informazioni utili:

- `durationMillisecond`: Durata della richiesta in millisecondi.
- `error`: Oggetto errore se la richiesta è fallita.
- `request`: Oggetto richiesta. Puoi trovare url, metodo, header, ecc.
- `retryCount`: Se è `0`, la richiesta era il primo tentativo. Aumenterà quando WebDriverIO effettua nuovi tentativi dietro le quinte.
- `success`: Booleano che indica se la richiesta è andata a buon fine o meno. Se è `false`, verrà fornita anche la proprietà `error`.

Un esempio di evento:
```js
Object {
  "durationMillisecond": 0.01770925521850586,
  "error": [Error: Timeout],
  "request": Object { ... },
  "retryCount": 0,
  "success": false,
},
```

### Comandi Personalizzati {#custom-commands}

Puoi impostare comandi personalizzati nello scope del browser per astrarre i flussi di lavoro utilizzati comunemente. Consulta la nostra guida sui [Comandi Personalizzati](/docs/customcommands#adding-custom-commands) per maggiori informazioni.