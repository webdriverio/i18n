---
id: browser
title: O Objeto Browser
description: O objeto browser é a instância de sessão usada para controlar o navegador ou dispositivo móvel, com suas propriedades, métodos, flags e eventos.
---

__Estende:__ [EventEmitter](https://nodejs.org/api/events.html#class-eventemitter)

O objeto browser é a instância de sessão que você usa para controlar o navegador ou dispositivo móvel. Se você usa o WDIO test runner, pode acessar a instância WebDriver através do objeto global `browser` ou `driver` ou importá-lo usando [`@wdio/globals`](/docs/api/globals). Se você usa o WebdriverIO no modo standalone, o objeto browser é retornado pelo método [`remote`](/docs/api/modules#remoteoptions-modifier).

A sessão é inicializada pelo test runner. O mesmo vale para o encerramento da sessão. Isso também é feito pelo processo do test runner.

## Propriedades {#properties}

Um objeto browser possui as seguintes propriedades:

| Nome | Tipo | Detalhes |
| ---- | ---- | ------- |
| `capabilities` | `Object` | Capabilities atribuídas pelo servidor remoto.<br /><b>Exemplo:</b><pre>\{<br />  acceptInsecureCerts: false,<br />  browserName: 'chrome',<br />  browserVersion: '105.0.5195.125',<br />  chrome: \{<br />    chromedriverVersion: '105.0.5195.52',<br />    userDataDir: '/var/folders/3_/pzc_f56j15vbd9z3r0j050sh0000gn/T/.com.google.Chrome.76HD3S'<br />  \},<br />  'goog:chromeOptions': \{ debuggerAddress: 'localhost:64679' \},<br />  networkConnectionEnabled: false,<br />  pageLoadStrategy: 'normal',<br />  platformName: 'mac os x',<br />  proxy: \{},<br />  setWindowRect: true,<br />  strictFileInteractability: false,<br />  timeouts: \{ implicit: 0, pageLoad: 300000, script: 30000 \},<br />  unhandledPromptBehavior: 'dismiss and notify',<br />  'webauthn:extension:credBlob': true,<br />  'webauthn:extension:largeBlob': true,<br />  'webauthn:virtualAuthenticators': true<br />\}</pre> |
| `requestedCapabilities` | `Object` | Capabilities solicitadas ao servidor remoto.<br /><b>Exemplo:</b><pre>\{ browserName: 'chrome' \}</pre>
| `sessionId` | `String` | ID da sessão atribuído pelo servidor remoto. |
| `options` | `Object` | [Opções](/docs/configuration) do WebdriverIO dependendo de como o objeto browser foi criado. Veja mais sobre [tipos de configuração](/docs/setuptypes). |
| `commandList` | `String[]` | Uma lista de comandos registrados na instância do navegador |
| `isChrome` | `Boolean` | Indica se esta é uma instância do Chrome |
| `isFirefox` | `Boolean` | Indica se esta é uma instância do Firefox |
| `isBidi` | `Boolean` | Indica se esta sessão usa Bidi |
| `isSauce` | `Boolean` | Indica se esta sessão está sendo executada no Sauce Labs |
| `isMacApp` | `Boolean` | Indica se esta sessão está sendo executada para um aplicativo nativo do Mac |
| `isWindowsApp` | `Boolean` | Indica se esta sessão está sendo executada para um aplicativo nativo do Windows |
| `isMobile` | `Boolean` | Indica uma sessão móvel. Veja mais em [Flags Móveis](#mobile-flags). |
| `isAppium` | `Boolean` | Indica uma sessão controlada pelo Appium, o que inclui toda sessão móvel e toda sessão de um driver Appium que não seja móvel, por exemplo, o driver Appium `safari`, `gecko` ou `chromium`. Veja mais em [Flag do Appium](#appium-flag). |
| `isIOS` | `Boolean` | Indica uma sessão iOS. Veja mais em [Flags Móveis](#mobile-flags). |
| `isAndroid` | `Boolean` | Indica uma sessão Android. Veja mais em [Flags Móveis](#mobile-flags). |
| `isNativeContext` | `Boolean`  | Indica se o dispositivo móvel está no contexto `NATIVE_APP`. Veja mais em [Flags Móveis](#mobile-flags). |
| `mobileContext` | `string`  | Fornece o contexto **atual** em que o driver está, por exemplo `NATIVE_APP`, `WEBVIEW_<packageName>` para Android ou `WEBVIEW_<pid>` para iOS. Isso economiza uma chamada WebDriver extra para `driver.getContext()`. Veja mais em [Flags Móveis](#mobile-flags). |


## Métodos {#methods}

Com base no backend de automação usado para sua sessão, o WebdriverIO identifica quais [Comandos de Protocolo](/docs/api/protocols) serão anexados ao [objeto browser](/docs/api/browser). Por exemplo, se você executar uma sessão automatizada no Chrome, terá acesso a comandos específicos do Chromium como [`elementHover`](/docs/api/chromium#elementhover), mas não a nenhum dos [comandos do Appium](/docs/api/appium). Estes são anexados a toda sessão controlada pelo Appium, veja [Flag do Appium](#appium-flag).

Além disso, o WebdriverIO fornece um conjunto de métodos convenientes cujo uso é recomendado para interagir com o [navegador](/docs/api/browser) ou com [elementos](/docs/api/element) na página.

Além disso, os seguintes comandos estão disponíveis:

| Nome | Parâmetros | Detalhes |
| ---- | ---------- | ------- |
| `addCommand` | - `commandName` (Tipo: `String`)<br />- `fn` (Tipo: `Function`)<br />- `attachToElement` (Tipo: `boolean`) | Permite definir comandos personalizados que podem ser chamados a partir do objeto browser para fins de composição. Leia mais no guia de [Comandos Personalizados](/docs/customcommands). |
| `overwriteCommand` | - `commandName` (Tipo: `String`)<br />- `fn` (Tipo: `Function`)<br />- `attachToElement` (Tipo: `boolean`) | Permite sobrescrever qualquer comando do navegador com funcionalidade personalizada. Use com cuidado, pois isso pode confundir os usuários do framework. Leia mais no guia de [Comandos Personalizados](/docs/customcommands#overwriting-native-commands). |
| `addLocatorStrategy` | - `strategyName` (Tipo: `String`)<br />- `fn` (Tipo: `Function`) | Permite definir uma estratégia de seletor personalizada, leia mais no guia de [Seletores](/docs/selectors#custom-selector-strategies). |

## Observações {#remarks}

### Flags Móveis {#mobile-flags}

Se você precisar modificar seu teste com base em se sua sessão é executada ou não em um dispositivo móvel, pode acessar as flags móveis para verificar.

Por exemplo, dada esta configuração:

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

Você pode acessar essas flags no seu teste assim:

```js
// Nota: `driver` é o equivalente ao objeto `browser`, mas semanticamente mais correto
// você pode escolher qual variável global deseja usar
console.log(driver.isMobile) // saída: true
console.log(driver.isIOS) // saída: true
console.log(driver.isAndroid) // saída: false
```

Isso pode ser útil se, por exemplo, você quiser definir seletores nos seus [page objects](../pageobjects) com base no tipo de dispositivo, assim:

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

Você também pode usar essas flags para executar apenas determinados testes para determinados tipos de dispositivos:

```js
// mytest.e2e.js
describe('my test', () => {
    // ...
    // executa o teste apenas com dispositivos Android
    if (driver.isAndroid) {
        it('tests something only for Android', () => {
            // ...
        })
    }
    // ...
})
```

### Flag do Appium {#appium-flag}

A flag `isAppium` é `true` para toda sessão controlada pelo Appium. Isso inclui todas as sessões móveis, bem como sessões de drivers Appium que não automatizam um dispositivo móvel e para as quais `isMobile` é `false`, por exemplo, o driver Appium `safari`, `gecko` ou `chromium`:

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
console.log(driver.isMobile) // saída: false
console.log(driver.isAppium) // saída: true
```

O WebdriverIO anexa os [comandos do Appium](/docs/api/appium) a todas essas sessões. Ele não sabe qual driver Appium suporta qual comando: se um driver não implementar algum, o comando falha com o erro retornado pelo driver.

```js
if (driver.isAppium) {
    console.log(await driver.getAppiumCommands())
}
```

### Eventos {#events}
O objeto browser é um EventEmitter e alguns eventos são emitidos para seus casos de uso.

Aqui está uma lista de eventos. Tenha em mente que esta ainda não é a lista completa de eventos disponíveis.
Sinta-se à vontade para contribuir atualizando o documento com descrições de mais eventos aqui.

#### `command` {#command}

Este evento é emitido sempre que o WebdriverIO envia um comando WebDriver Classic. Ele contém as seguintes informações:

- `command`: o nome do comando, por exemplo, `navigateTo`
- `method`: o método HTTP usado para enviar a requisição do comando, por exemplo, `POST`
- `endpoint`: o endpoint do comando, por exemplo, `/session/fc8dbda381a8bea36a225bd5fd0c069b/url`
- `body`: o payload do comando, por exemplo, `{ url: 'https://webdriver.io' }`

#### `result` {#result}

Este evento é emitido sempre que o WebdriverIO recebe o resultado de um comando WebDriver Classic. Ele contém as mesmas informações do evento `command`, com a adição da seguinte informação:

- `result`: o resultado do comando

#### `bidiCommand` {#bidicommand}

Este evento é emitido sempre que o WebdriverIO envia um comando WebDriver Bidi para o driver do navegador. Ele contém informações sobre:

- `method`: método do comando WebDriver Bidi
- `params`: parâmetro associado ao comando (veja a [API](/docs/api/webdriverBidi))
- `id`: o id do comando, o mesmo do evento `bidiResult` deste comando

#### `bidiResult` {#bidiresult}

Em caso de execução bem-sucedida do comando, o payload do evento será:

- `type`: `success`
- `id`: o id do comando
- `result`: o resultado do comando (veja a [API](/docs/api/webdriverBidi))

Em caso de erro no comando, o payload do evento será:

- `type`: `error`
- `id`: o id do comando
- `error`: o código do erro, por exemplo, `invalid argument`
- `message`: detalhes sobre o erro
- `stacktrace`: um stack trace

#### `request.start` {#requeststart}
Este evento é disparado antes de uma requisição WebDriver ser enviada ao driver. Ele contém informações sobre a requisição e seu payload.

```ts
browser.on('request.start', (ev: RequestInit) => {
    // ...
})
```

#### `request.end` {#requestend}
Este evento é disparado quando a requisição ao driver recebe uma resposta. O objeto do evento contém o corpo da resposta como resultado ou um erro, caso o comando WebDriver tenha falhado.

```ts
browser.on('request.end', (ev: { result: unknown, error?: Error }) => {
    // ...
})
```

#### `request.retry` {#requestretry}
O evento de retry pode notificá-lo quando o WebdriverIO tenta executar novamente o comando, por exemplo, devido a um problema de rede. Ele contém informações sobre o erro que causou a nova tentativa e a quantidade de tentativas já realizadas.

```ts
browser.on('request.retry', (ev: { error: Error, retryCount: number }) => {
    // ...
})
```

#### `request.performance` {#requestperformance}
Este é um evento para medir operações no nível do WebDriver. Sempre que o WebdriverIO envia uma requisição ao backend WebDriver, este evento é emitido com algumas informações úteis:

- `durationMillisecond`: Duração da requisição em milissegundos.
- `error`: Objeto de erro, caso a requisição tenha falhado.
- `request`: Objeto da requisição. Você pode encontrar url, método, headers, etc.
- `retryCount`: Se for `0`, a requisição foi a primeira tentativa. O valor aumentará quando o WebDriverIO fizer novas tentativas internamente.
- `success`: Boolean que indica se a requisição foi bem-sucedida ou não. Se for `false`, a propriedade `error` também será fornecida.

Um exemplo de evento:
```js
Object {
  "durationMillisecond": 0.01770925521850586,
  "error": [Error: Timeout],
  "request": Object { ... },
  "retryCount": 0,
  "success": false,
},
```

### Comandos Personalizados {#custom-commands}

Você pode definir comandos personalizados no escopo do browser para abstrair fluxos de trabalho comumente usados. Confira nosso guia sobre [Comandos Personalizados](/docs/customcommands#adding-custom-commands) para mais informações.