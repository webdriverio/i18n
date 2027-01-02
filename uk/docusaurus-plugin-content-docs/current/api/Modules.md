---
id: modules
title: Модулі
description: Огляд модулів WebdriverIO, опублікованих у NPM, які можна використовувати для створення власного фреймворку автоматизації.
---

WebdriverIO публікує різні модулі в NPM та інших реєстрах, які ви можете використовувати для створення власного фреймворку автоматизації. Більше документації щодо типів налаштування WebdriverIO дивіться [тут](/docs/setuptypes).

## `webdriver` та `devtools` {#webdriver-and-devtools}

Пакети протоколів ([`webdriver`](https://www.npmjs.com/package/webdriver) та [`devtools`](https://www.npmjs.com/package/devtools)) надають клас із такими статичними функціями, що дозволяють ініціювати сесії:

#### `newSession(options, modifier, userPrototype, customCommandWrapper)` {#newsessionoptions-modifier-userprototype-customcommandwrapper}

Запускає нову сесію з певними можливостями (capabilities). Залежно від відповіді сесії будуть надані команди з різних протоколів.

##### Параметри {#paramaters}

- `options`: [Опції WebDriver](/docs/configuration#webdriver-options)
- `modifier`: функція, яка дозволяє змінити екземпляр клієнта перед тим, як він буде повернутий
- `userPrototype`: об'єкт властивостей, який дозволяє розширити прототип екземпляра
- `customCommandWrapper`: функція, яка дозволяє обгорнути функціональність навколо викликів функцій

##### Повертає {#returns}

- Об'єкт [Browser](/docs/api/browser)

##### Приклад {#example}

```js
const client = await WebDriver.newSession({
    capabilities: { browserName: 'chrome' }
})
```

#### `attachToSession(attachInstance, modifier, userPrototype, customCommandWrapper)` {#attachtosessionattachinstance-modifier-userprototype-customcommandwrapper}

Під'єднується до запущеної сесії WebDriver або DevTools.

##### Параметри {#paramaters-1}

- `attachInstance`: екземпляр, до якого потрібно під'єднати сесію, або принаймні об'єкт із властивістю `sessionId` (наприклад, `{ sessionId: 'xxx' }`)
- `modifier`: функція, яка дозволяє змінити екземпляр клієнта перед тим, як він буде повернутий
- `userPrototype`: об'єкт властивостей, який дозволяє розширити прототип екземпляра
- `customCommandWrapper`: функція, яка дозволяє обгорнути функціональність навколо викликів функцій

##### Повертає {#returns-1}

- Об'єкт [Browser](/docs/api/browser)

##### Приклад {#example-1}

```js
const client = await WebDriver.newSession({...})
const clonedClient = await WebDriver.attachToSession(client)
```

#### `reloadSession(instance)` {#reloadsessioninstance}

Перезавантажує сесію для наданого екземпляра.

##### Параметри {#paramaters-2}

- `instance`: екземпляр пакета для перезавантаження

##### Приклад {#example-2}

```js
const client = await WebDriver.newSession({...})
await WebDriver.reloadSession(client)
```

## `webdriverio` {#webdriverio}

Подібно до пакетів протоколів (`webdriver` та `devtools`), ви також можете використовувати API пакета WebdriverIO для керування сесіями. API можна імпортувати за допомогою `import { remote, attach, multiRemote, attachMultiRemote } from 'webdriverio` і вони містять таку функціональність:

#### `remote(options, modifier)` {#remoteoptions-modifier}

Запускає сесію WebdriverIO. Екземпляр містить усі команди пакета протоколу, але з додатковими функціями вищого порядку, дивіться [документацію API](/docs/api).

##### Параметри {#paramaters-3}

- `options`: [Опції WebdriverIO](/docs/configuration#webdriverio)
- `modifier`: функція, яка дозволяє змінити екземпляр клієнта перед тим, як він буде повернутий

##### Повертає {#returns-2}

- Об'єкт [Browser](/docs/api/browser)

##### Приклад {#example-3}

```js
import { remote } from 'webdriverio'

const browser = await remote({
    capabilities: { browserName: 'chrome' }
})
```

#### `attach(attachOptions)` {#attachattachoptions}

Під'єднується до запущеної сесії WebdriverIO.

##### Параметри {#paramaters-4}

- `attachOptions`: екземпляр, до якого потрібно під'єднати сесію, або принаймні об'єкт із властивістю `sessionId` (наприклад, `{ sessionId: 'xxx' }`)

##### Повертає {#returns-3}

- Об'єкт [Browser](/docs/api/browser)

##### Приклад {#example-4}

```js
import { remote, attach } from 'webdriverio'

const browser = await remote({...})
const newBrowser = await attach(browser)
```

#### `multiRemote(multiRemoteOptions)` {#multiremotemultiremoteoptions}

Ініціює multi-remote екземпляр, який дозволяє керувати кількома сесіями в межах одного екземпляра. Перегляньте наші [приклади multi-remote](https://github.com/webdriverio/webdriverio/tree/main/examples/multiremote) для конкретних випадків використання.

##### Параметри {#paramaters-5}

- `multiRemoteOptions`: об'єкт із ключами, що представляють назви браузерів, та їхніми [опціями WebdriverIO](/docs/configuration#webdriverio).

##### Повертає {#returns-4}

- Об'єкт [Browser](/docs/api/browser)

##### Приклад {#example-5}

```js
import { multiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: {
        capabilities: { browserName: 'chrome' }
    },
    myFirefoxBrowser: {
        capabilities: { browserName: 'firefox' }
    }
})
await matrix.url('http://json.org')
await matrix.getInstance('browserA').url('https://google.com')

console.log(await matrix.getTitle())
// повертає ['Google', 'JSON']
```

#### `attachMultiRemote(attachOptions, { automationProtocol })` {#attachmultiremoteattachoptions--automationprotocol-}

Під'єднує multi-remote екземпляр до вже запущених сесій, наприклад, щоб повторно використати сесії попереднього виклику `multiRemote`. Якщо один екземпляр не вдається під'єднати, функція відхиляється з цією помилкою, а сесії залишаються відкритими: вони належать тому, хто викликав функцію. Екземпляри, які вдалося під'єднати, закривають своє з'єднання WebDriver Bidi.

##### Параметри {#paramaters-6}

- `attachOptions`: об'єкт із ключами, що представляють назви браузерів, та опціями [`attach`](#attachattachoptions) їхньої сесії (принаймні `sessionId`)
- `automationProtocol` (необов'язково): протокол автоматизації multi-remote екземпляра, як і для `multiRemote`

##### Повертає {#returns-5}

- Об'єкт [Browser](/docs/api/browser) з під'єднаними екземплярами в порядку `attachOptions`

##### Приклад {#example-6}

```js
import { multiRemote, attachMultiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: { capabilities: { browserName: 'chrome' } },
    myFirefoxBrowser: { capabilities: { browserName: 'firefox' } }
})

const attachOptions = Object.fromEntries(matrix.instances.map((name) => {
    const { sessionId, capabilities, options } = matrix.getInstance(name)
    return [name, { sessionId, capabilities, options }]
}))
const sameMatrix = await attachMultiRemote(attachOptions)
```

#### `Key` {#key}

Об'єкт, що містить константи спеціальних символів для використання з командою [`browser.keys`](/docs/api/browser/keys). Ці константи представляють спеціальні клавіші, які можна надіслати браузеру, такі як `Enter`, `Tab`, `Escape`, клавіші зі стрілками, функціональні клавіші тощо.

##### Приклад {#example-7}

```js
import { Key } from 'webdriverio'

// Натиснути клавішу Enter
await browser.keys(Key.Enter)

// Використати Ctrl+A, щоб виділити все (працює на різних платформах)
await browser.keys([Key.Ctrl, 'a'])

// Навігація клавішами зі стрілками
await browser.keys([Key.ArrowDown, Key.ArrowDown, Key.Enter])
```

##### Доступні клавіші {#available-keys}

Через об'єкт `Key` доступні такі спеціальні клавіші:

**Клавіші-модифікатори:**

| Константа | Опис |
|----------|-------------|
| `Key.Ctrl` | Кросплатформна клавіша control (Command на Mac, Control на Windows/Linux) |
| `Key.Control` | Клавіша Control |
| `Key.Shift` | Клавіша Shift |
| `Key.Alt` | Клавіша Alt |
| `Key.Command` | Клавіша Command (Mac) |
| `Key.NULL` | Клавіша Null/відпускання — відпускає всі затиснуті наразі клавіші-модифікатори |

**Навігаційні клавіші:**

| Константа | Опис |
|----------|-------------|
| `Key.Cancel` | Клавіша Cancel |
| `Key.Help` | Клавіша Help |
| `Key.Backspace` | Клавіша Backspace |
| `Key.Tab` | Клавіша Tab |
| `Key.Clear` | Клавіша Clear |
| `Key.Return` | Клавіша Return |
| `Key.Enter` | Клавіша Enter |
| `Key.Pause` | Клавіша Pause |
| `Key.Escape` | Клавіша Escape |
| `Key.Space` | Клавіша пробілу |
| `Key.PageUp` | Клавіша Page Up |
| `Key.PageDown` | Клавіша Page Down |
| `Key.End` | Клавіша End |
| `Key.Home` | Клавіша Home |
| `Key.ArrowLeft` | Клавіша зі стрілкою вліво |
| `Key.ArrowUp` | Клавіша зі стрілкою вгору |
| `Key.ArrowRight` | Клавіша зі стрілкою вправо |
| `Key.ArrowDown` | Клавіша зі стрілкою вниз |
| `Key.Insert` | Клавіша Insert |
| `Key.Delete` | Клавіша Delete |

**Символьні клавіші:**

| Константа | Опис |
|----------|-------------|
| `Key.Semicolon` | Клавіша крапки з комою |
| `Key.Equals` | Клавіша знака рівності |

**Клавіші цифрової клавіатури:**

| Константа | Опис |
|----------|-------------|
| `Key.Numpad0` - `Key.Numpad9` | Цифрова клавіатура 0-9 |
| `Key.Multiply` | Множення на цифровій клавіатурі |
| `Key.Add` | Додавання на цифровій клавіатурі |
| `Key.Separator` | Роздільник на цифровій клавіатурі |
| `Key.Subtract` | Віднімання на цифровій клавіатурі |
| `Key.Decimal` | Десятковий роздільник на цифровій клавіатурі |
| `Key.Divide` | Ділення на цифровій клавіатурі |

**Функціональні клавіші:**

| Константа | Опис |
|----------|-------------|
| `Key.F1` - `Key.F12` | Функціональні клавіші від F1 до F12 |

**Інші клавіші:**

| Константа | Опис |
|----------|-------------|
| `Key.ZenkakuHankaku` | Клавіша Zenkaku/Hankaku (японська) |

:::info Кросплатформні клавіші-модифікатори

Константа `Key.Ctrl` надає зручний спосіб використання модифікатора "control" у різних операційних системах. На macOS вона відповідає клавіші `Command`, а на Windows і Linux — клавіші `Control`. Це корисно під час написання тестів, які мають працювати на кількох платформах, наприклад, для операцій виділення всього (`Ctrl+A`), копіювання (`Ctrl+C`) або вставлення (`Ctrl+V`).

:::

## `@wdio/cli` {#wdiocli}

Замість виклику команди `wdio` ви також можете підключити тестовий раннер як модуль і запускати його в довільному середовищі. Для цього вам потрібно підключити пакет `@wdio/cli` як модуль, ось так:

<Tabs
  defaultValue="esm"
  values={[
    {label: 'EcmaScript Modules', value: 'esm'},
    {label: 'CommonJS', value: 'cjs'}
  ]
}>
<TabItem value="esm">

```js
import Launcher from '@wdio/cli'
```

</TabItem>
<TabItem value="cjs">

```js
const Launcher = require('@wdio/cli').default
```

</TabItem>
</Tabs>

Після цього створіть екземпляр лаунчера та запустіть тест.

#### `Launcher(configPath, opts)` {#launcherconfigpath-opts}

Конструктор класу `Launcher` очікує URL до файлу конфігурації та об'єкт `opts` з налаштуваннями, які перезапишуть налаштування з конфігурації.

##### Параметри {#paramaters-7}

- `configPath`: шлях до `wdio.conf.js` для запуску
- `opts`: аргументи ([`<RunCommandArguments>`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/types.ts#L51-L77)) для перезапису значень із файлу конфігурації

##### Приклад {#example-8}

```js
const wdio = new Launcher(
    '/path/to/my/wdio.conf.js',
    { spec: '/path/to/a/single/spec.e2e.js' }
)

wdio.run().then((exitCode) => {
    process.exit(exitCode)
}, (error) => {
    console.error('Launcher failed to start the test', error.stacktrace)
    process.exit(1)
})
```

Команда `run` повертає [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise). Він виконується (resolved), якщо тести пройшли успішно або завершилися невдачею, і відхиляється (rejected), якщо лаунчер не зміг запустити тести.

## `@wdio/browser-runner` {#wdiobrowser-runner}

Під час запуску модульних або компонентних тестів за допомогою [браузерного раннера](/docs/runner#browser-runner) WebdriverIO ви можете імпортувати утиліти для мокування у свої тести, наприклад:

```ts
import { fn, spyOn, mock, unmock } from '@wdio/browser-runner'
```

Доступні такі іменовані експорти:

#### `fn` {#fn}

Мок-функція, дивіться більше в офіційній [документації Vitest](https://vitest.dev/api/mock.html#mock-functions).

#### `spyOn` {#spyon}

Функція-шпигун, дивіться більше в офіційній [документації Vitest](https://vitest.dev/api/mock.html#mock-functions).

#### `mock` {#mock}

Метод для мокування файлу або модуля залежності.

##### Параметри {#paramaters-8}

- `moduleName`: відносний шлях до файлу, який потрібно замокати, або назва модуля.
- `factory`: функція, що повертає замоковане значення (необов'язково)

##### Приклад {#example-9}

```js
mock('../src/constants.ts', () => ({
    SOME_DEFAULT: 'mocked out'
}))

mock('lodash', (origModuleFactory) => {
    const origModule = await origModuleFactory()
    return {
        ...origModule,
        pick: fn()
    }
})
```

#### `unmock` {#unmock}

Скасовує мокування залежності, визначеної в директорії ручних моків (`__mocks__`).

##### Параметри {#paramaters-9}

- `moduleName`: назва модуля, для якого потрібно скасувати мокування.

##### Приклад {#example-10}

```js
unmock('lodash')
```