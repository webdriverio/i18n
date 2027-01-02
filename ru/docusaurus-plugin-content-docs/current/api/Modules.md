---
id: modules
title: Модули
---

WebdriverIO публикует различные модули в NPM и других реестрах, которые вы можете использовать для создания собственного фреймворка автоматизации. Подробнее о типах настройки WebdriverIO читайте [здесь](/docs/setuptypes).

## `webdriver` и `devtools` {#webdriver-and-devtools}

Пакеты протоколов ([`webdriver`](https://www.npmjs.com/package/webdriver) и [`devtools`](https://www.npmjs.com/package/devtools)) предоставляют класс со следующими статическими функциями, которые позволяют инициировать сессии:

#### `newSession(options, modifier, userPrototype, customCommandWrapper)` {#newsessionoptions-modifier-userprototype-customcommandwrapper}

Запускает новую сессию с определёнными возможностями (capabilities). В зависимости от ответа сессии будут предоставлены команды из разных протоколов.

##### Параметры {#paramaters}

- `options`: [Опции WebDriver](/docs/configuration#webdriver-options)
- `modifier`: функция, позволяющая изменить экземпляр клиента до того, как он будет возвращён
- `userPrototype`: объект свойств, позволяющий расширить прототип экземпляра
- `customCommandWrapper`: функция, позволяющая обернуть функциональность вокруг вызовов функций

##### Возвращает {#returns}

- Объект [Browser](/docs/api/browser)

##### Пример {#example}

```js
const client = await WebDriver.newSession({
    capabilities: { browserName: 'chrome' }
})
```

#### `attachToSession(attachInstance, modifier, userPrototype, customCommandWrapper)` {#attachtosessionattachinstance-modifier-userprototype-customcommandwrapper}

Подключается к запущенной сессии WebDriver или DevTools.

##### Параметры {#paramaters-1}

- `attachInstance`: экземпляр, к сессии которого нужно подключиться, или как минимум объект со свойством `sessionId` (например, `{ sessionId: 'xxx' }`)
- `modifier`: функция, позволяющая изменить экземпляр клиента до того, как он будет возвращён
- `userPrototype`: объект свойств, позволяющий расширить прототип экземпляра
- `customCommandWrapper`: функция, позволяющая обернуть функциональность вокруг вызовов функций

##### Возвращает {#returns-1}

- Объект [Browser](/docs/api/browser)

##### Пример {#example-1}

```js
const client = await WebDriver.newSession({...})
const clonedClient = await WebDriver.attachToSession(client)
```

#### `reloadSession(instance)` {#reloadsessioninstance}

Перезагружает сессию для указанного экземпляра.

##### Параметры {#paramaters-2}

- `instance`: экземпляр пакета для перезагрузки

##### Пример {#example-2}

```js
const client = await WebDriver.newSession({...})
await WebDriver.reloadSession(client)
```

## `webdriverio` {#webdriverio}

Аналогично пакетам протоколов (`webdriver` и `devtools`), вы также можете использовать API пакета WebdriverIO для управления сессиями. API можно импортировать с помощью `import { remote, attach, multiRemote, attachMultiRemote } from 'webdriverio` и они содержат следующую функциональность:

#### `remote(options, modifier)` {#remoteoptions-modifier}

Запускает сессию WebdriverIO. Экземпляр содержит все команды, что и пакет протокола, но с дополнительными функциями высшего порядка, см. [документацию API](/docs/api).

##### Параметры {#paramaters-3}

- `options`: [Опции WebdriverIO](/docs/configuration#webdriverio)
- `modifier`: функция, позволяющая изменить экземпляр клиента до того, как он будет возвращён

##### Возвращает {#returns-2}

- Объект [Browser](/docs/api/browser)

##### Пример {#example-3}

```js
import { remote } from 'webdriverio'

const browser = await remote({
    capabilities: { browserName: 'chrome' }
})
```

#### `attach(attachOptions)` {#attachattachoptions}

Подключается к запущенной сессии WebdriverIO.

##### Параметры {#paramaters-4}

- `attachOptions`: экземпляр, к сессии которого нужно подключиться, или как минимум объект со свойством `sessionId` (например, `{ sessionId: 'xxx' }`)

##### Возвращает {#returns-3}

- Объект [Browser](/docs/api/browser)

##### Пример {#example-4}

```js
import { remote, attach } from 'webdriverio'

const browser = await remote({...})
const newBrowser = await attach(browser)
```

#### `multiRemote(multiRemoteOptions)` {#multiremotemultiremoteoptions}

Инициирует экземпляр multi-remote, который позволяет управлять несколькими сессиями в рамках одного экземпляра. Ознакомьтесь с нашими [примерами multi-remote](https://github.com/webdriverio/webdriverio/tree/main/examples/multiremote) для конкретных сценариев использования.

##### Параметры {#paramaters-5}

- `multiRemoteOptions`: объект, ключи которого представляют имена браузеров, а значения — их [опции WebdriverIO](/docs/configuration#webdriverio).

##### Возвращает {#returns-4}

- Объект [Browser](/docs/api/browser)

##### Пример {#example-5}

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
// возвращает ['Google', 'JSON']
```

#### `attachMultiRemote(attachOptions, { automationProtocol })` {#attachmultiremoteattachoptions--automationprotocol-}

Подключает экземпляр multi-remote к уже запущенным сессиям, например, чтобы повторно использовать сессии из более раннего вызова `multiRemote`. Если один из экземпляров не удаётся подключить, функция отклоняется с этой ошибкой, а сессии остаются открытыми: они принадлежат вызывающей стороне. Экземпляры, которые успешно подключились, закрывают своё соединение WebDriver Bidi.

##### Параметры {#paramaters-6}

- `attachOptions`: объект, ключи которого представляют имена браузеров, а значения — опции [`attach`](#attachattachoptions) их сессии (как минимум `sessionId`)
- `automationProtocol` (необязательно): протокол автоматизации экземпляра multi-remote, как и для `multiRemote`

##### Возвращает {#returns-5}

- Объект [Browser](/docs/api/browser) с подключёнными экземплярами в порядке, заданном в `attachOptions`

##### Пример {#example-6}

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

Объект, содержащий константы специальных символов для использования с командой [`browser.keys`](/docs/api/browser/keys). Эти константы представляют специальные клавиши, которые можно отправить в браузер, такие как `Enter`, `Tab`, `Escape`, клавиши со стрелками, функциональные клавиши и другие.

##### Пример {#example-7}

```js
import { Key } from 'webdriverio'

// Нажать клавишу Enter
await browser.keys(Key.Enter)

// Использовать Ctrl+A для выделения всего (работает кроссплатформенно)
await browser.keys([Key.Ctrl, 'a'])

// Навигация с помощью клавиш со стрелками
await browser.keys([Key.ArrowDown, Key.ArrowDown, Key.Enter])
```

##### Доступные клавиши {#available-keys}

Следующие специальные клавиши доступны через объект `Key`:

**Клавиши-модификаторы:**

| Константа | Описание |
|----------|-------------|
| `Key.Ctrl` | Кроссплатформенная клавиша control (Command на Mac, Control на Windows/Linux) |
| `Key.Control` | Клавиша Control |
| `Key.Shift` | Клавиша Shift |
| `Key.Alt` | Клавиша Alt |
| `Key.Command` | Клавиша Command (Mac) |
| `Key.NULL` | Клавиша Null/отпускания — отпускает все удерживаемые в данный момент клавиши-модификаторы |

**Клавиши навигации:**

| Константа | Описание |
|----------|-------------|
| `Key.Cancel` | Клавиша Cancel |
| `Key.Help` | Клавиша Help |
| `Key.Backspace` | Клавиша Backspace |
| `Key.Tab` | Клавиша Tab |
| `Key.Clear` | Клавиша Clear |
| `Key.Return` | Клавиша Return |
| `Key.Enter` | Клавиша Enter |
| `Key.Pause` | Клавиша Pause |
| `Key.Escape` | Клавиша Escape |
| `Key.Space` | Клавиша пробела |
| `Key.PageUp` | Клавиша Page Up |
| `Key.PageDown` | Клавиша Page Down |
| `Key.End` | Клавиша End |
| `Key.Home` | Клавиша Home |
| `Key.ArrowLeft` | Клавиша «стрелка влево» |
| `Key.ArrowUp` | Клавиша «стрелка вверх» |
| `Key.ArrowRight` | Клавиша «стрелка вправо» |
| `Key.ArrowDown` | Клавиша «стрелка вниз» |
| `Key.Insert` | Клавиша Insert |
| `Key.Delete` | Клавиша Delete |

**Символьные клавиши:**

| Константа | Описание |
|----------|-------------|
| `Key.Semicolon` | Клавиша точки с запятой |
| `Key.Equals` | Клавиша знака равенства |

**Клавиши цифровой клавиатуры:**

| Константа | Описание |
|----------|-------------|
| `Key.Numpad0` - `Key.Numpad9` | Цифры 0-9 на цифровой клавиатуре |
| `Key.Multiply` | Умножение на цифровой клавиатуре |
| `Key.Add` | Сложение на цифровой клавиатуре |
| `Key.Separator` | Разделитель на цифровой клавиатуре |
| `Key.Subtract` | Вычитание на цифровой клавиатуре |
| `Key.Decimal` | Десятичная точка на цифровой клавиатуре |
| `Key.Divide` | Деление на цифровой клавиатуре |

**Функциональные клавиши:**

| Константа | Описание |
|----------|-------------|
| `Key.F1` - `Key.F12` | Функциональные клавиши с F1 по F12 |

**Прочие клавиши:**

| Константа | Описание |
|----------|-------------|
| `Key.ZenkakuHankaku` | Клавиша Zenkaku/Hankaku (японская) |

:::info Кроссплатформенные клавиши-модификаторы

Константа `Key.Ctrl` предоставляет удобный способ использовать модификатор «control» в разных операционных системах. В macOS она соответствует клавише `Command`, а в Windows и Linux — клавише `Control`. Это полезно при написании тестов, которые должны работать на нескольких платформах, например, для операций выделения всего (`Ctrl+A`), копирования (`Ctrl+C`) или вставки (`Ctrl+V`).

:::

## `@wdio/cli` {#wdiocli}

Вместо вызова команды `wdio` вы также можете подключить тестраннер как модуль и запустить его в произвольном окружении. Для этого нужно подключить пакет `@wdio/cli` как модуль, вот так:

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

После этого создайте экземпляр лаунчера и запустите тест.

#### `Launcher(configPath, opts)` {#launcherconfigpath-opts}

Конструктор класса `Launcher` ожидает URL файла конфигурации и объект `opts` с настройками, которые перезапишут настройки из конфигурации.

##### Параметры {#paramaters-7}

- `configPath`: путь к запускаемому `wdio.conf.js`
- `opts`: аргументы ([`<RunCommandArguments>`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/types.ts#L51-L77)) для перезаписи значений из файла конфигурации

##### Пример {#example-8}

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

Команда `run` возвращает [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise). Он разрешается, если тесты были выполнены (успешно или с ошибками), и отклоняется, если лаунчеру не удалось запустить тесты.

## `@wdio/browser-runner` {#wdiobrowser-runner}

При запуске модульных или компонентных тестов с использованием [браузерного раннера](/docs/runner#browser-runner) WebdriverIO вы можете импортировать утилиты для мокирования в свои тесты, например:

```ts
import { fn, spyOn, mock, unmock } from '@wdio/browser-runner'
```

Доступны следующие именованные экспорты:

#### `fn` {#fn}

Мок-функция, подробнее см. в официальной [документации Vitest](https://vitest.dev/api/mock.html#mock-functions).

#### `spyOn` {#spyon}

Функция-шпион, подробнее см. в официальной [документации Vitest](https://vitest.dev/api/mock.html#mock-functions).

#### `mock` {#mock}

Метод для мокирования файла или модуля зависимости.

##### Параметры {#paramaters-8}

- `moduleName`: относительный путь к мокируемому файлу или имя модуля.
- `factory`: функция, возвращающая мокированное значение (необязательно)

##### Пример {#example-9}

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

Отменяет мокирование зависимости, определённой в директории ручных моков (`__mocks__`).

##### Параметры {#paramaters-9}

- `moduleName`: имя модуля, для которого нужно отменить мокирование.

##### Пример {#example-10}

```js
unmock('lodash')
```