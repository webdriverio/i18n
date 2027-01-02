---
id: browser
title: Объект Browser
description: Описание объекта browser в WebdriverIO, его свойств, методов, флагов для мобильных устройств и Appium, а также генерируемых событий.
---

__Расширяет:__ [EventEmitter](https://nodejs.org/api/events.html#class-eventemitter)

Объект browser — это экземпляр сессии, с помощью которого вы управляете браузером или мобильным устройством. Если вы используете тестовый раннер WDIO, вы можете получить доступ к экземпляру WebDriver через глобальный объект `browser` или `driver` либо импортировать его с помощью [`@wdio/globals`](/docs/api/globals). Если вы используете WebdriverIO в автономном режиме, объект browser возвращается методом [`remote`](/docs/api/modules#remoteoptions-modifier).

Сессия инициализируется тестовым раннером. То же касается и завершения сессии — это также выполняется процессом тестового раннера.

## Свойства {#properties}

Объект browser имеет следующие свойства:

| Имя | Тип | Подробности |
| ---- | ---- | ------- |
| `capabilities` | `Object` | Capabilities, назначенные удалённым сервером.<br /><b>Пример:</b><pre>\{<br />  acceptInsecureCerts: false,<br />  browserName: 'chrome',<br />  browserVersion: '105.0.5195.125',<br />  chrome: \{<br />    chromedriverVersion: '105.0.5195.52',<br />    userDataDir: '/var/folders/3_/pzc_f56j15vbd9z3r0j050sh0000gn/T/.com.google.Chrome.76HD3S'<br />  \},<br />  'goog:chromeOptions': \{ debuggerAddress: 'localhost:64679' \},<br />  networkConnectionEnabled: false,<br />  pageLoadStrategy: 'normal',<br />  platformName: 'mac os x',<br />  proxy: \{},<br />  setWindowRect: true,<br />  strictFileInteractability: false,<br />  timeouts: \{ implicit: 0, pageLoad: 300000, script: 30000 \},<br />  unhandledPromptBehavior: 'dismiss and notify',<br />  'webauthn:extension:credBlob': true,<br />  'webauthn:extension:largeBlob': true,<br />  'webauthn:virtualAuthenticators': true<br />\}</pre> |
| `requestedCapabilities` | `Object` | Capabilities, запрошенные у удалённого сервера.<br /><b>Пример:</b><pre>\{ browserName: 'chrome' \}</pre>
| `sessionId` | `String` | Идентификатор сессии, назначенный удалённым сервером. |
| `options` | `Object` | [Опции](/docs/configuration) WebdriverIO в зависимости от того, как был создан объект browser. Подробнее о [типах настройки](/docs/setuptypes). |
| `commandList` | `String[]` | Список команд, зарегистрированных для экземпляра браузера |
| `isChrome` | `Boolean` | Указывает, является ли это экземпляром Chrome |
| `isFirefox` | `Boolean` | Указывает, является ли это экземпляром Firefox |
| `isBidi` | `Boolean` | Указывает, использует ли эта сессия Bidi |
| `isSauce` | `Boolean` | Указывает, запущена ли эта сессия в Sauce Labs |
| `isMacApp` | `Boolean` | Указывает, запущена ли эта сессия для нативного приложения Mac |
| `isWindowsApp` | `Boolean` | Указывает, запущена ли эта сессия для нативного приложения Windows |
| `isMobile` | `Boolean` | Указывает на мобильную сессию. Подробнее в разделе [Мобильные флаги](#mobile-flags). |
| `isAppium` | `Boolean` | Указывает на сессию, управляемую Appium, — это любая мобильная сессия, а также любая немобильная сессия драйвера Appium, например драйвера Appium `safari`, `gecko` или `chromium`. Подробнее в разделе [Флаг Appium](#appium-flag). |
| `isIOS` | `Boolean` | Указывает на сессию iOS. Подробнее в разделе [Мобильные флаги](#mobile-flags). |
| `isAndroid` | `Boolean` | Указывает на сессию Android. Подробнее в разделе [Мобильные флаги](#mobile-flags). |
| `isNativeContext` | `Boolean`  | Указывает, находится ли мобильное устройство в контексте `NATIVE_APP`. Подробнее в разделе [Мобильные флаги](#mobile-flags). |
| `mobileContext` | `string`  | Предоставляет **текущий** контекст, в котором находится драйвер, например `NATIVE_APP`, `WEBVIEW_<packageName>` для Android или `WEBVIEW_<pid>` для iOS. Это избавляет от дополнительного вызова WebDriver `driver.getContext()`. Подробнее в разделе [Мобильные флаги](#mobile-flags). |


## Методы {#methods}

В зависимости от бэкенда автоматизации, используемого в вашей сессии, WebdriverIO определяет, какие [команды протоколов](/docs/api/protocols) будут прикреплены к [объекту browser](/docs/api/browser). Например, если вы запускаете автоматизированную сессию в Chrome, у вас будет доступ к специфичным для Chromium командам, таким как [`elementHover`](/docs/api/chromium#elementhover), но не к [командам Appium](/docs/api/appium). Они прикрепляются к каждой сессии, управляемой Appium, см. [Флаг Appium](#appium-flag).

Кроме того, WebdriverIO предоставляет набор удобных методов, которые рекомендуется использовать для взаимодействия с [браузером](/docs/api/browser) или [элементами](/docs/api/element) на странице.

Помимо этого, доступны следующие команды:

| Имя | Параметры | Подробности |
| ---- | ---------- | ------- |
| `addCommand` | - `commandName` (Тип: `String`)<br />- `fn` (Тип: `Function`)<br />- `attachToElement` (Тип: `boolean`) | Позволяет определять пользовательские команды, которые можно вызывать из объекта browser для целей композиции. Подробнее в руководстве [Пользовательские команды](/docs/customcommands). |
| `overwriteCommand` | - `commandName` (Тип: `String`)<br />- `fn` (Тип: `Function`)<br />- `attachToElement` (Тип: `boolean`) | Позволяет переопределить любую команду браузера пользовательской функциональностью. Используйте с осторожностью, так как это может запутать пользователей фреймворка. Подробнее в руководстве [Пользовательские команды](/docs/customcommands#overwriting-native-commands). |
| `addLocatorStrategy` | - `strategyName` (Тип: `String`)<br />- `fn` (Тип: `Function`) | Позволяет определить пользовательскую стратегию селекторов, подробнее в руководстве [Селекторы](/docs/selectors#custom-selector-strategies). |

## Примечания {#remarks}

### Мобильные флаги {#mobile-flags}

Если вам нужно изменить тест в зависимости от того, выполняется ли сессия на мобильном устройстве, вы можете проверить мобильные флаги.

Например, при такой конфигурации:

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

Вы можете получить доступ к этим флагам в тесте следующим образом:

```js
// Примечание: `driver` эквивалентен объекту `browser`, но семантически более корректен
// вы можете выбрать, какую глобальную переменную использовать
console.log(driver.isMobile) // выводит: true
console.log(driver.isIOS) // выводит: true
console.log(driver.isAndroid) // выводит: false
```

Это может быть полезно, например, если вы хотите определять селекторы в своих [page objects](../pageobjects) в зависимости от типа устройства, вот так:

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

Вы также можете использовать эти флаги, чтобы запускать определённые тесты только для определённых типов устройств:

```js
// mytest.e2e.js
describe('my test', () => {
    // ...
    // запускать тест только на устройствах Android
    if (driver.isAndroid) {
        it('tests something only for Android', () => {
            // ...
        })
    }
    // ...
})
```

### Флаг Appium {#appium-flag}

Флаг `isAppium` имеет значение `true` для каждой сессии, управляемой Appium. Это включает все мобильные сессии, а также сессии драйверов Appium, которые не автоматизируют мобильное устройство и для которых `isMobile` равен `false`, например драйвера Appium `safari`, `gecko` или `chromium`:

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
console.log(driver.isMobile) // выводит: false
console.log(driver.isAppium) // выводит: true
```

WebdriverIO прикрепляет [команды Appium](/docs/api/appium) ко всем таким сессиям. Он не знает, какой драйвер Appium поддерживает какую команду: если драйвер не реализует команду, она завершится с ошибкой, которую вернёт драйвер.

```js
if (driver.isAppium) {
    console.log(await driver.getAppiumCommands())
}
```

### События {#events}
Объект browser является EventEmitter, и для ваших сценариев использования генерируется ряд событий.

Ниже приведён список событий. Имейте в виду, что это пока не полный список доступных событий.
Не стесняйтесь вносить вклад в обновление документа, добавляя сюда описания других событий.

#### `command` {#command}

Это событие генерируется каждый раз, когда WebdriverIO отправляет команду WebDriver Classic. Оно содержит следующую информацию:

- `command`: имя команды, например `navigateTo`
- `method`: HTTP-метод, используемый для отправки запроса команды, например `POST`
- `endpoint`: эндпоинт команды, например `/session/fc8dbda381a8bea36a225bd5fd0c069b/url`
- `body`: полезная нагрузка команды, например `{ url: 'https://webdriver.io' }`

#### `result` {#result}

Это событие генерируется каждый раз, когда WebdriverIO получает результат команды WebDriver Classic. Оно содержит ту же информацию, что и событие `command`, а также следующую информацию:

- `result`: результат команды

#### `bidiCommand` {#bidicommand}

Это событие генерируется каждый раз, когда WebdriverIO отправляет команду WebDriver Bidi драйверу браузера. Оно содержит информацию о:

- `method`: метод команды WebDriver Bidi
- `params`: связанный параметр команды (см. [API](/docs/api/webdriverBidi))
- `id`: идентификатор команды, такой же, как в событии `bidiResult` для этой команды

#### `bidiResult` {#bidiresult}

В случае успешного выполнения команды полезная нагрузка события будет следующей:

- `type`: `success`
- `id`: идентификатор команды
- `result`: результат команды (см. [API](/docs/api/webdriverBidi))

В случае ошибки команды полезная нагрузка события будет следующей:

- `type`: `error`
- `id`: идентификатор команды
- `error`: код ошибки, например `invalid argument`
- `message`: подробности об ошибке
- `stacktrace`: трассировка стека

#### `request.start` {#requeststart}
Это событие срабатывает перед отправкой запроса WebDriver драйверу. Оно содержит информацию о запросе и его полезной нагрузке.

```ts
browser.on('request.start', (ev: RequestInit) => {
    // ...
})
```

#### `request.end` {#requestend}
Это событие срабатывает, как только на запрос к драйверу получен ответ. Объект события содержит либо тело ответа в качестве результата, либо ошибку, если команда WebDriver завершилась неудачно.

```ts
browser.on('request.end', (ev: { result: unknown, error?: Error }) => {
    // ...
})
```

#### `request.retry` {#requestretry}
Событие повтора может уведомить вас, когда WebdriverIO пытается повторно выполнить команду, например из-за проблемы с сетью. Оно содержит информацию об ошибке, вызвавшей повтор, и количестве уже выполненных повторов.

```ts
browser.on('request.retry', (ev: { error: Error, retryCount: number }) => {
    // ...
})
```

#### `request.performance` {#requestperformance}
Это событие для измерения операций на уровне WebDriver. Каждый раз, когда WebdriverIO отправляет запрос бэкенду WebDriver, это событие генерируется с полезной информацией:

- `durationMillisecond`: продолжительность запроса в миллисекундах.
- `error`: объект ошибки, если запрос завершился неудачно.
- `request`: объект запроса. В нём можно найти url, метод, заголовки и т. д.
- `retryCount`: если значение равно `0`, запрос был первой попыткой. Значение увеличивается, когда WebDriverIO выполняет повторы под капотом.
- `success`: логическое значение, показывающее, был ли запрос успешным. Если оно равно `false`, также будет предоставлено свойство `error`.

Пример события:
```js
Object {
  "durationMillisecond": 0.01770925521850586,
  "error": [Error: Timeout],
  "request": Object { ... },
  "retryCount": 0,
  "success": false,
},
```

### Пользовательские команды {#custom-commands}

Вы можете задавать пользовательские команды в области видимости browser, чтобы абстрагировать часто используемые сценарии. Подробнее см. в нашем руководстве [Пользовательские команды](/docs/customcommands#adding-custom-commands).