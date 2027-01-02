---
id: browser
title: L'objet Browser
---

__Étend :__ [EventEmitter](https://nodejs.org/api/events.html#class-eventemitter)

L'objet browser est l'instance de session que vous utilisez pour contrôler le navigateur ou l'appareil mobile. Si vous utilisez le testrunner WDIO, vous pouvez accéder à l'instance WebDriver via l'objet global `browser` ou `driver`, ou l'importer en utilisant [`@wdio/globals`](/docs/api/globals). Si vous utilisez WebdriverIO en mode autonome, l'objet browser est retourné par la méthode [`remote`](/docs/api/modules#remoteoptions-modifier).

La session est initialisée par le testrunner. Il en va de même pour la fin de la session, qui est également gérée par le processus du testrunner.

## Propriétés {#properties}

Un objet browser possède les propriétés suivantes :

| Nom | Type | Détails |
| ---- | ---- | ------- |
| `capabilities` | `Object` | Capabilities attribuées par le serveur distant.<br /><b>Exemple :</b><pre>\{<br />  acceptInsecureCerts: false,<br />  browserName: 'chrome',<br />  browserVersion: '105.0.5195.125',<br />  chrome: \{<br />    chromedriverVersion: '105.0.5195.52',<br />    userDataDir: '/var/folders/3_/pzc_f56j15vbd9z3r0j050sh0000gn/T/.com.google.Chrome.76HD3S'<br />  \},<br />  'goog:chromeOptions': \{ debuggerAddress: 'localhost:64679' \},<br />  networkConnectionEnabled: false,<br />  pageLoadStrategy: 'normal',<br />  platformName: 'mac os x',<br />  proxy: \{},<br />  setWindowRect: true,<br />  strictFileInteractability: false,<br />  timeouts: \{ implicit: 0, pageLoad: 300000, script: 30000 \},<br />  unhandledPromptBehavior: 'dismiss and notify',<br />  'webauthn:extension:credBlob': true,<br />  'webauthn:extension:largeBlob': true,<br />  'webauthn:virtualAuthenticators': true<br />\}</pre> |
| `requestedCapabilities` | `Object` | Capabilities demandées au serveur distant.<br /><b>Exemple :</b><pre>\{ browserName: 'chrome' \}</pre>
| `sessionId` | `String` | Identifiant de session attribué par le serveur distant. |
| `options` | `Object` | [Options](/docs/configuration) WebdriverIO selon la manière dont l'objet browser a été créé. En savoir plus sur les [types de configuration](/docs/setuptypes). |
| `commandList` | `String[]` | Une liste des commandes enregistrées pour l'instance du navigateur |
| `isChrome` | `Boolean` | Indique s'il s'agit d'une instance Chrome |
| `isFirefox` | `Boolean` | Indique s'il s'agit d'une instance Firefox |
| `isBidi` | `Boolean` | Indique si cette session utilise Bidi |
| `isSauce` | `Boolean` | Indique si cette session s'exécute sur Sauce Labs |
| `isMacApp` | `Boolean` | Indique si cette session s'exécute pour une application Mac native |
| `isWindowsApp` | `Boolean` | Indique si cette session s'exécute pour une application Windows native |
| `isMobile` | `Boolean` | Indique une session mobile. En savoir plus dans [Indicateurs mobiles](#mobile-flags). |
| `isAppium` | `Boolean` | Indique une session pilotée par Appium, c'est-à-dire toute session mobile ainsi que toute session d'un driver Appium qui n'est pas mobile, par exemple les drivers Appium `safari`, `gecko` ou `chromium`. En savoir plus dans [Indicateur Appium](#appium-flag). |
| `isIOS` | `Boolean` | Indique une session iOS. En savoir plus dans [Indicateurs mobiles](#mobile-flags). |
| `isAndroid` | `Boolean` | Indique une session Android. En savoir plus dans [Indicateurs mobiles](#mobile-flags). |
| `isNativeContext` | `Boolean`  | Indique si le mobile est dans le contexte `NATIVE_APP`. En savoir plus dans [Indicateurs mobiles](#mobile-flags). |
| `mobileContext` | `string`  | Fournit le contexte **actuel** dans lequel se trouve le driver, par exemple `NATIVE_APP`, `WEBVIEW_<packageName>` pour Android ou `WEBVIEW_<pid>` pour iOS. Cela évite un appel WebDriver supplémentaire à `driver.getContext()`. En savoir plus dans [Indicateurs mobiles](#mobile-flags). |


## Méthodes {#methods}

En fonction du backend d'automatisation utilisé pour votre session, WebdriverIO identifie quelles [commandes de protocole](/docs/api/protocols) seront attachées à l'[objet browser](/docs/api/browser). Par exemple, si vous exécutez une session automatisée dans Chrome, vous aurez accès aux commandes spécifiques à Chromium comme [`elementHover`](/docs/api/chromium#elementhover), mais pas aux [commandes Appium](/docs/api/appium). Celles-ci sont attachées à chaque session pilotée par Appium, voir [Indicateur Appium](#appium-flag).

De plus, WebdriverIO fournit un ensemble de méthodes pratiques dont l'utilisation est recommandée pour interagir avec le [navigateur](/docs/api/browser) ou les [éléments](/docs/api/element) de la page.

En plus de cela, les commandes suivantes sont disponibles :

| Nom | Paramètres | Détails |
| ---- | ---------- | ------- |
| `addCommand` | - `commandName` (Type : `String`)<br />- `fn` (Type : `Function`)<br />- `attachToElement` (Type : `boolean`) | Permet de définir des commandes personnalisées pouvant être appelées depuis l'objet browser à des fins de composition. En savoir plus dans le guide des [commandes personnalisées](/docs/customcommands). |
| `overwriteCommand` | - `commandName` (Type : `String`)<br />- `fn` (Type : `Function`)<br />- `attachToElement` (Type : `boolean`) | Permet de remplacer n'importe quelle commande du navigateur par une fonctionnalité personnalisée. À utiliser avec précaution, car cela peut dérouter les utilisateurs du framework. En savoir plus dans le guide des [commandes personnalisées](/docs/customcommands#overwriting-native-commands). |
| `addLocatorStrategy` | - `strategyName` (Type : `String`)<br />- `fn` (Type : `Function`) | Permet de définir une stratégie de sélecteur personnalisée, en savoir plus dans le guide des [sélecteurs](/docs/selectors#custom-selector-strategies). |

## Remarques {#remarks}

### Indicateurs mobiles {#mobile-flags}

Si vous devez modifier votre test selon que votre session s'exécute ou non sur un appareil mobile, vous pouvez consulter les indicateurs mobiles.

Par exemple, avec cette configuration :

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

Vous pouvez accéder à ces indicateurs dans votre test comme ceci :

```js
// Remarque : `driver` est l'équivalent de l'objet `browser` mais sémantiquement plus correct
// vous pouvez choisir la variable globale que vous souhaitez utiliser
console.log(driver.isMobile) // affiche : true
console.log(driver.isIOS) // affiche : true
console.log(driver.isAndroid) // affiche : false
```

Cela peut être utile si, par exemple, vous souhaitez définir des sélecteurs dans vos [page objects](../pageobjects) en fonction du type d'appareil, comme ceci :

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

Vous pouvez également utiliser ces indicateurs pour exécuter uniquement certains tests sur certains types d'appareils :

```js
// mytest.e2e.js
describe('my test', () => {
    // ...
    // exécuter le test uniquement sur les appareils Android
    if (driver.isAndroid) {
        it('tests something only for Android', () => {
            // ...
        })
    }
    // ...
})
```

### Indicateur Appium {#appium-flag}

L'indicateur `isAppium` vaut `true` pour chaque session pilotée par Appium. Cela inclut toutes les sessions mobiles, ainsi que les sessions de drivers Appium qui n'automatisent pas un appareil mobile et pour lesquelles `isMobile` vaut `false`, par exemple les drivers Appium `safari`, `gecko` ou `chromium` :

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
console.log(driver.isMobile) // affiche : false
console.log(driver.isAppium) // affiche : true
```

WebdriverIO attache les [commandes Appium](/docs/api/appium) à toutes ces sessions. Il ne sait pas quel driver Appium prend en charge quelle commande : si un driver n'en implémente pas une, la commande échoue avec l'erreur renvoyée par le driver.

```js
if (driver.isAppium) {
    console.log(await driver.getAppiumCommands())
}
```

### Événements {#events}
L'objet browser est un EventEmitter et plusieurs événements sont émis pour répondre à vos cas d'utilisation.

Voici une liste d'événements. Gardez à l'esprit qu'il ne s'agit pas encore de la liste complète des événements disponibles.
N'hésitez pas à contribuer à la mise à jour du document en ajoutant ici des descriptions d'autres événements.

#### `command` {#command}

Cet événement est émis chaque fois que WebdriverIO envoie une commande WebDriver Classic. Il contient les informations suivantes :

- `command` : le nom de la commande, par exemple `navigateTo`
- `method` : la méthode HTTP utilisée pour envoyer la requête de commande, par exemple `POST`
- `endpoint` : le point de terminaison de la commande, par exemple `/session/fc8dbda381a8bea36a225bd5fd0c069b/url`
- `body` : la charge utile de la commande, par exemple `{ url: 'https://webdriver.io' }`

#### `result` {#result}

Cet événement est émis chaque fois que WebdriverIO reçoit le résultat d'une commande WebDriver Classic. Il contient les mêmes informations que l'événement `command`, avec en plus l'information suivante :

- `result` : le résultat de la commande

#### `bidiCommand` {#bidicommand}

Cet événement est émis chaque fois que WebdriverIO envoie une commande WebDriver Bidi au driver du navigateur. Il contient des informations sur :

- `method` : la méthode de la commande WebDriver Bidi
- `params` : les paramètres associés à la commande (voir [API](/docs/api/webdriverBidi))
- `id` : l'identifiant de la commande, le même que dans l'événement `bidiResult` de cette commande

#### `bidiResult` {#bidiresult}

En cas d'exécution réussie de la commande, la charge utile de l'événement sera :

- `type` : `success`
- `id` : l'identifiant de la commande
- `result` : le résultat de la commande (voir [API](/docs/api/webdriverBidi))

En cas d'erreur de la commande, la charge utile de l'événement sera :

- `type` : `error`
- `id` : l'identifiant de la commande
- `error` : le code d'erreur, par exemple `invalid argument`
- `message` : des détails sur l'erreur
- `stacktrace` : une trace de la pile d'appels

#### `request.start` {#requeststart}
Cet événement est déclenché avant qu'une requête WebDriver ne soit envoyée au driver. Il contient des informations sur la requête et sa charge utile.

```ts
browser.on('request.start', (ev: RequestInit) => {
    // ...
})
```

#### `request.end` {#requestend}
Cet événement est déclenché une fois que la requête envoyée au driver a reçu une réponse. L'objet de l'événement contient soit le corps de la réponse comme résultat, soit une erreur si la commande WebDriver a échoué.

```ts
browser.on('request.end', (ev: { result: unknown, error?: Error }) => {
    // ...
})
```

#### `request.retry` {#requestretry}
L'événement retry peut vous informer lorsque WebdriverIO tente de relancer l'exécution de la commande, par exemple en raison d'un problème réseau. Il contient des informations sur l'erreur ayant provoqué la nouvelle tentative et le nombre de tentatives déjà effectuées.

```ts
browser.on('request.retry', (ev: { error: Error, retryCount: number }) => {
    // ...
})
```

#### `request.performance` {#requestperformance}
Il s'agit d'un événement permettant de mesurer les opérations au niveau WebDriver. Chaque fois que WebdriverIO envoie une requête au backend WebDriver, cet événement est émis avec quelques informations utiles :

- `durationMillisecond` : Durée de la requête en millisecondes.
- `error` : Objet d'erreur si la requête a échoué.
- `request` : Objet de la requête. Vous y trouverez l'url, la méthode, les en-têtes, etc.
- `retryCount` : S'il vaut `0`, la requête était la première tentative. Il augmente lorsque WebDriverIO effectue de nouvelles tentatives en arrière-plan.
- `success` : Booléen indiquant si la requête a réussi ou non. S'il vaut `false`, la propriété `error` sera également fournie.

Un exemple d'événement :
```js
Object {
  "durationMillisecond": 0.01770925521850586,
  "error": [Error: Timeout],
  "request": Object { ... },
  "retryCount": 0,
  "success": false,
},
```

### Commandes personnalisées {#custom-commands}

Vous pouvez définir des commandes personnalisées sur la portée du navigateur afin d'abstraire des workflows couramment utilisés. Consultez notre guide sur les [commandes personnalisées](/docs/customcommands#adding-custom-commands) pour plus d'informations.