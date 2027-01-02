---
id: browser
title: Об'єкт Browser
description: Опис об'єкта browser у WebdriverIO — його властивостей, методів, мобільних прапорців, прапорця Appium та подій.
---

__Розширює:__ [EventEmitter](https://nodejs.org/api/events.html#class-eventemitter)

Об'єкт browser — це екземпляр сесії, за допомогою якого ви керуєте браузером або мобільним пристроєм. Якщо ви використовуєте тестовий ранер WDIO, ви можете отримати доступ до екземпляра WebDriver через глобальний об'єкт `browser` або `driver` чи імпортувати його за допомогою [`@wdio/globals`](/docs/api/globals). Якщо ви використовуєте WebdriverIO в автономному режимі, об'єкт browser повертається методом [`remote`](/docs/api/modules#remoteoptions-modifier).

Сесія ініціалізується тестовим ранером. Те саме стосується завершення сесії. Це також виконується процесом тестового ранера.

## Властивості {#properties}

Об'єкт browser має такі властивості:

| Назва | Тип | Деталі |
| ---- | ---- | ------- |
| `capabilities` | `Object` | Можливості (capabilities), призначені віддаленим сервером.<br /><b>Приклад:</b><pre>\{<br />  acceptInsecureCerts: false,<br />  browserName: 'chrome',<br />  browserVersion: '105.0.5195.125',<br />  chrome: \{<br />    chromedriverVersion: '105.0.5195.52',<br />    userDataDir: '/var/folders/3_/pzc_f56j15vbd9z3r0j050sh0000gn/T/.com.google.Chrome.76HD3S'<br />  \},<br />  'goog:chromeOptions': \{ debuggerAddress: 'localhost:64679' \},<br />  networkConnectionEnabled: false,<br />  pageLoadStrategy: 'normal',<br />  platformName: 'mac os x',<br />  proxy: \{},<br />  setWindowRect: true,<br />  strictFileInteractability: false,<br />  timeouts: \{ implicit: 0, pageLoad: 300000, script: 30000 \},<br />  unhandledPromptBehavior: 'dismiss and notify',<br />  'webauthn:extension:credBlob': true,<br />  'webauthn:extension:largeBlob': true,<br />  'webauthn:virtualAuthenticators': true<br />\}</pre> |
| `requestedCapabilities` | `Object` | Можливості (capabilities), запитані у віддаленого сервера.<br /><b>Приклад:</b><pre>\{ browserName: 'chrome' \}</pre>
| `sessionId` | `String` | Ідентифікатор сесії, призначений віддаленим сервером. |
| `options` | `Object` | [Опції](/docs/configuration) WebdriverIO залежно від того, як було створено об'єкт browser. Дивіться більше про [типи налаштування](/docs/setuptypes). |
| `commandList` | `String[]` | Список команд, зареєстрованих для екземпляра браузера |
| `isChrome` | `Boolean` | Вказує, чи це екземпляр Chrome |
| `isFirefox` | `Boolean` | Вказує, чи це екземпляр Firefox |
| `isBidi` | `Boolean` | Вказує, чи використовує ця сесія Bidi |
| `isSauce` | `Boolean` | Вказує, чи виконується ця сесія на Sauce Labs |
| `isMacApp` | `Boolean` | Вказує, чи виконується ця сесія для нативного застосунку Mac |
| `isWindowsApp` | `Boolean` | Вказує, чи виконується ця сесія для нативного застосунку Windows |
| `isMobile` | `Boolean` | Вказує на мобільну сесію. Дивіться більше в розділі [Мобільні прапорці](#mobile-flags). |
| `isAppium` | `Boolean` | Вказує на сесію, якою керує Appium, тобто кожну мобільну сесію та кожну сесію драйвера Appium, яка не є мобільною, наприклад, драйвери Appium `safari`, `gecko` або `chromium`. Дивіться більше в розділі [Прапорець Appium](#appium-flag). |
| `isIOS` | `Boolean` | Вказує на сесію iOS. Дивіться більше в розділі [Мобільні прапорці](#mobile-flags). |
| `isAndroid` | `Boolean` | Вказує на сесію Android. Дивіться більше в розділі [Мобільні прапорці](#mobile-flags). |
| `isNativeContext` | `Boolean`  | Вказує, чи перебуває мобільний пристрій у контексті `NATIVE_APP`. Дивіться більше в розділі [Мобільні прапорці](#mobile-flags). |
| `mobileContext` | `string`  | Надає **поточний** контекст, у якому перебуває драйвер, наприклад `NATIVE_APP`, `WEBVIEW_<packageName>` для Android або `WEBVIEW_<pid>` для iOS. Це заощаджує додатковий виклик WebDriver до `driver.getContext()`. Дивіться більше в розділі [Мобільні прапорці](#mobile-flags). |


## Методи {#methods}

Залежно від бекенду автоматизації, що використовується для вашої сесії, WebdriverIO визначає, які [команди протоколу](/docs/api/protocols) будуть приєднані до [об'єкта browser](/docs/api/browser). Наприклад, якщо ви запускаєте автоматизовану сесію в Chrome, ви матимете доступ до специфічних для Chromium команд, таких як [`elementHover`](/docs/api/chromium#elementhover), але не до [команд Appium](/docs/api/appium). Вони приєднуються до кожної сесії, якою керує Appium, дивіться [Прапорець Appium](#appium-flag).

Крім того, WebdriverIO надає набір зручних методів, які рекомендується використовувати для взаємодії з [браузером](/docs/api/browser) або [елементами](/docs/api/element) на сторінці.

На додаток до цього доступні такі команди:

| Назва | Параметри | Деталі |
| ---- | ---------- | ------- |
| `addCommand` | - `commandName` (Тип: `String`)<br />- `fn` (Тип: `Function`)<br />- `attachToElement` (Тип: `boolean`) | Дозволяє визначати власні команди, які можна викликати з об'єкта browser для цілей композиції. Дізнайтеся більше в посібнику [Власні команди](/docs/customcommands). |
| `overwriteCommand` | - `commandName` (Тип: `String`)<br />- `fn` (Тип: `Function`)<br />- `attachToElement` (Тип: `boolean`) | Дозволяє перезаписати будь-яку команду браузера власною функціональністю. Використовуйте обережно, оскільки це може заплутати користувачів фреймворку. Дізнайтеся більше в посібнику [Власні команди](/docs/customcommands#overwriting-native-commands). |
| `addLocatorStrategy` | - `strategyName` (Тип: `String`)<br />- `fn` (Тип: `Function`) | Дозволяє визначити власну стратегію селекторів, дізнайтеся більше в посібнику [Селектори](/docs/selectors#custom-selector-strategies). |

## Примітки {#remarks}

### Мобільні прапорці {#mobile-flags}

Якщо вам потрібно змінити тест залежно від того, чи виконується ваша сесія на мобільному пристрої, ви можете перевірити мобільні прапорці.

Наприклад, для такої конфігурації:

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

Ви можете отримати доступ до цих прапорців у своєму тесті так:

```js
// Примітка: `driver` є еквівалентом об'єкта `browser`, але семантично більш правильним
// ви можете вибрати, яку глобальну змінну використовувати
console.log(driver.isMobile) // виводить: true
console.log(driver.isIOS) // виводить: true
console.log(driver.isAndroid) // виводить: false
```

Це може бути корисно, якщо, наприклад, ви хочете визначити селектори у своїх [об'єктах сторінок](../pageobjects) залежно від типу пристрою, ось так:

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

Ви також можете використовувати ці прапорці, щоб запускати лише певні тести для певних типів пристроїв:

```js
// mytest.e2e.js
describe('my test', () => {
    // ...
    // запускати тест лише на пристроях Android
    if (driver.isAndroid) {
        it('tests something only for Android', () => {
            // ...
        })
    }
    // ...
})
```

### Прапорець Appium {#appium-flag}

Прапорець `isAppium` має значення `true` для кожної сесії, якою керує Appium. Це включає всі мобільні сесії, а також сесії драйверів Appium, які не автоматизують мобільний пристрій і для яких `isMobile` має значення `false`, наприклад, драйвери Appium `safari`, `gecko` або `chromium`:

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
console.log(driver.isMobile) // виводить: false
console.log(driver.isAppium) // виводить: true
```

WebdriverIO приєднує [команди Appium](/docs/api/appium) до всіх цих сесій. Він не знає, який драйвер Appium підтримує яку команду: якщо драйвер не реалізує певну команду, вона завершується помилкою, яку повертає драйвер.

```js
if (driver.isAppium) {
    console.log(await driver.getAppiumCommands())
}
```

### Події {#events}
Об'єкт browser є EventEmitter, і для ваших сценаріїв використання генерується кілька подій.

Ось список подій. Майте на увазі, що це ще не повний список доступних подій.
Не соромтеся долучатися до оновлення документації, додаючи сюди описи інших подій.

#### `command` {#command}

Ця подія генерується щоразу, коли WebdriverIO надсилає команду WebDriver Classic. Вона містить таку інформацію:

- `command`: назва команди, наприклад `navigateTo`
- `method`: HTTP-метод, який використовується для надсилання запиту команди, наприклад `POST`
- `endpoint`: кінцева точка команди, наприклад `/session/fc8dbda381a8bea36a225bd5fd0c069b/url`
- `body`: корисне навантаження команди, наприклад `{ url: 'https://webdriver.io' }`

#### `result` {#result}

Ця подія генерується щоразу, коли WebdriverIO отримує результат команди WebDriver Classic. Вона містить ту саму інформацію, що й подія `command`, а також додатково таку інформацію:

- `result`: результат команди

#### `bidiCommand` {#bidicommand}

Ця подія генерується щоразу, коли WebdriverIO надсилає команду WebDriver Bidi драйверу браузера. Вона містить інформацію про:

- `method`: метод команди WebDriver Bidi
- `params`: пов'язаний параметр команди (дивіться [API](/docs/api/webdriverBidi))
- `id`: ідентифікатор команди, такий самий, як у події `bidiResult` для цієї команди

#### `bidiResult` {#bidiresult}

У разі успішного виконання команди корисне навантаження події буде таким:

- `type`: `success`
- `id`: ідентифікатор команди
- `result`: результат команди (дивіться [API](/docs/api/webdriverBidi))

У разі помилки команди корисне навантаження події буде таким:

- `type`: `error`
- `id`: ідентифікатор команди
- `error`: код помилки, наприклад `invalid argument`
- `message`: деталі про помилку
- `stacktrace`: трасування стеку

#### `request.start` {#requeststart}
Ця подія запускається перед надсиланням запиту WebDriver до драйвера. Вона містить інформацію про запит та його корисне навантаження.

```ts
browser.on('request.start', (ev: RequestInit) => {
    // ...
})
```

#### `request.end` {#requestend}
Ця подія запускається, коли запит до драйвера отримав відповідь. Об'єкт події містить або тіло відповіді як результат, або помилку, якщо команда WebDriver не вдалася.

```ts
browser.on('request.end', (ev: { result: unknown, error?: Error }) => {
    // ...
})
```

#### `request.retry` {#requestretry}
Подія повторної спроби може повідомити вас, коли WebdriverIO намагається повторно виконати команду, наприклад, через проблему з мережею. Вона містить інформацію про помилку, яка спричинила повторну спробу, та кількість уже здійснених повторних спроб.

```ts
browser.on('request.retry', (ev: { error: Error, retryCount: number }) => {
    // ...
})
```

#### `request.performance` {#requestperformance}
Це подія для вимірювання операцій на рівні WebDriver. Щоразу, коли WebdriverIO надсилає запит до бекенду WebDriver, ця подія генерується з деякою корисною інформацією:

- `durationMillisecond`: Тривалість запиту в мілісекундах.
- `error`: Об'єкт помилки, якщо запит не вдався.
- `request`: Об'єкт запиту. Ви можете знайти url, метод, заголовки тощо.
- `retryCount`: Якщо значення `0`, запит був першою спробою. Значення збільшуватиметься, коли WebDriverIO виконує повторні спроби під капотом.
- `success`: Логічне значення, що показує, чи був запит успішним. Якщо воно `false`, також буде надано властивість `error`.

Приклад події:
```js
Object {
  "durationMillisecond": 0.01770925521850586,
  "error": [Error: Timeout],
  "request": Object { ... },
  "retryCount": 0,
  "success": false,
},
```

### Власні команди {#custom-commands}

Ви можете встановлювати власні команди в області видимості browser, щоб абстрагувати часто використовувані робочі процеси. Ознайомтеся з нашим посібником про [Власні команди](/docs/customcommands#adding-custom-commands) для отримання додаткової інформації.