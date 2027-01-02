---
id: cloud-providers
title: Хмарні провайдери
description: "Запуск браузерних і мобільних сесій WebdriverIO MCP на хмарних фермах пристроїв, включно з обліковими даними, завантаженням застосунків, тунелями та звітністю."
---

Сервер WebdriverIO MCP має вбудовану підтримку запуску сесій автоматизації браузерів і мобільних пристроїв на хмарних фермах пристроїв. Локальні драйвери, емулятори чи симулятори не потрібні. Підтримуються п'ять хмарних провайдерів:

- **BrowserStack** — [Automate](https://www.browserstack.com/automate) (браузери) та [App Automate](https://www.browserstack.com/app-automate) (мобільні застосунки)
- **Sauce Labs** — хмара реальних пристроїв і віртуальних браузерів [Sauce Labs](https://saucelabs.com)
- **TestMu AI (раніше LambdaTest)** — хмара реальних пристроїв і браузерів [TestMu AI](https://www.testmuai.com)
- **TestingBot** — хмара реальних пристроїв і браузерна сітка [TestingBot](https://testingbot.com)
- **Digital.ai Testing** — браузерні та мобільні сесії на вашому власному хмарному хості Digital.ai

Усі п'ять провайдерів використовують однаковий робочий процес: задайте облікові дані, за потреби завантажте мобільний застосунок, а потім викличте `start_session` із назвою провайдера. Відмінності, як-от підтримка тунелів і мітки звітності, наведено в розділі «Особливості провайдерів». Для будь-якої іншої кінцевої точки W3C WebDriver дивіться [Зовнішній провайдер](#external-provider).

## Передумови {#prerequisites}

Задайте облікові дані як змінні середовища перед запуском сервера MCP:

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

| Провайдер    | Змінна імені користувача     | Змінна ключа доступу      | Де знайти                                                          |
| ------------ | ---------------------------- | ------------------------- | ------------------------------------------------------------------ |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` | [Налаштування акаунта](https://www.browserstack.com/accounts/settings) |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        | [Налаштування користувача](https://app.saucelabs.com/user-settings)    |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       | [Налаштування акаунта](https://accounts.lambdatest.com/detail/profile) |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       | [Налаштування акаунта](https://testingbot.com/membership)              |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (хост) | `DIGITALAI_ACCESS_KEY`    | Ваш акаунт Digital.ai Testing                                      |

## Автоматизація браузерів {#browser-automation}

Запустіть браузерну сесію на будь-якому хмарному провайдері, задавши `provider` у `start_session`:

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

Усі провайдери підтримують `browser`: `"chrome"`, `"firefox"`, `"edge"`, `"safari"`. Якщо ви не вкажете `os` / `osVersion`, провайдер використає розумні значення за замовчуванням (зазвичай останню версію Linux для браузерних сесій).

### Значення операційних систем {#operating-system-values}

`os` і `osVersion` передаються провайдеру без змін, тож використовуйте назви, які вживаються в API та документації відповідного провайдера. Значення є специфічними для кожного провайдера й не нормалізуються між ними:

| Провайдер    | macOS                                     | Windows                            |
| ------------ | ----------------------------------------- | ---------------------------------- |
| BrowserStack | `os: "OS X"`, `osVersion: "Sequoia"`      | `os: "Windows"`, `osVersion: "11"` |
| Sauce Labs   | `os: "macOS"`, `osVersion: "15"`          | `os: "Windows"`, `osVersion: "11"` |
| TestMu       | `os: "macOS"`, `osVersion: "Sequoia"`     | `os: "Windows"`, `osVersion: "11"` |
| TestingBot   | `os: "SEQUOIA"`                           | `os: "WIN11"`                      |
| Digital.ai   | Використовуйте назви, які наводить ваша хмара Digital.ai | `os: "Windows"`, `osVersion: "11"` |

BrowserStack надсилає `os` і `osVersion` як окремі capabilities. Sauce Labs, TestMu, TestingBot і Digital.ai об'єднують їх через пробіл в одну назву платформи, тож `macOS` і `15` стають `macOS 15`. Порожнє значення `osVersion` відкидається.

### Регіони Sauce Labs {#sauce-labs-regions}

Sauce Labs підтримує кілька регіонів центрів обробки даних. Задайте параметр `region` у `start_session`:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  region: "us-west-1"
})
```

Підтримувані значення: `"us-west-1"`, `"eu-central-1"` (за замовчуванням), `"apac-southeast-1"`.

## Автоматизація мобільних застосунків {#mobile-app-automation}

Мобільний робочий процес складається з трьох кроків, однакових для всіх провайдерів:

### Крок 1: Завантажте застосунок {#step-1-upload-your-app}

```js
upload_app({ provider: "browserstack", path: "/absolute/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

Кожен виклик повертає посилання на застосунок, яке ви використаєте в `start_session`:
- BrowserStack: `bs://abc123...`
- Sauce Labs: `storage:filename=MyApp.ipa`
- TestMu: `lt://abc123...`
- TestingBot: `tb://…` `app_url`, повернений під час завантаження, використовується дослівно
- Digital.ai: `cloud:<name>`

За бажанням можна задати `customId` для стабільних посилань між завантаженнями:

```js
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", customId: "MyApp-v2.1" })
```

Для Sauce Labs додайте `region`, що відповідає регіону вашого сховища (за замовчуванням `"eu-central-1"`).

### Крок 2: Перегляньте доступні застосунки {#step-2-list-available-apps}

```js
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

Необов'язкові параметри для всіх провайдерів:
- `sortBy`: `"app_name"` або `"uploaded_at"` (за замовчуванням)
- `limit`: максимальна кількість результатів (за замовчуванням 20)

BrowserStack також підтримує `organizationWide: true` для виведення всіх завантажень організації. Sauce Labs приймає `region`.

### Крок 3: Запустіть сесію {#step-3-start-the-session}

Використайте посилання на застосунок з `upload_app` або `customId`:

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

## Локальний тунель {#local-tunnel}

BrowserStack, Sauce Labs, TestMu і TestingBot підтримують локальний тунель, завдяки якому хмарні сесії можуть звертатися до серверів на вашому комп'ютері (localhost, staging-середовища, внутрішні сервіси). Digital.ai не підтримує тунелі, і `tunnel` не має жодного ефекту з `provider: "digitalai"` або `provider: "external"`.

Сервер MCP використовує **уніфікований параметр `tunnel`**, який працює однаково для всіх провайдерів:

### Автоматично керований тунель (рекомендовано) {#auto-managed-tunnel-recommended}

Сервер MCP автоматично запускає та зупиняє тунель:

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  tunnel: true
})
```

Перед вашою першою сесією з `tunnel: true` сервер MCP самостійно завантажує та запускає бінарний файл тунелю. Якщо ви хочете перевірити налаштування вручну, прочитайте ресурс local-binary відповідного провайдера:

- `wdio://browserstack/local-binary`
- `wdio://saucelabs/local-binary`
- `wdio://testmu/local-binary`
- `wdio://testingbot/local-binary`

Тунель автоматично зупиняється, коли ви закриваєте сесію.

### Зовнішній тунель {#external-tunnel}

Якщо тунель уже запущено в окремому процесі:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  tunnel: "external",
  tunnelName: "my-sauce-tunnel"
})
```

`"external"` повідомляє серверу MCP, що тунель уже працює; сервер встановлює відповідні прапорці capabilities, але не запускає й не зупиняє жодних процесів. Задайте `tunnelName` відповідно до назви запущеного тунелю.

### Ручне налаштування тунелю {#manual-tunnel-setup}

Якщо ви віддаєте перевагу запуску тунелю вручну, прочитайте інструкції з налаштування з ресурсу MCP для вашого провайдера та платформи. Наприклад:

```text
// Прочитайте інструкції з налаштування (з вашого AI-клієнта)
wdio://saucelabs/local-binary
wdio://testingbot/local-binary
```

Кожен ресурс повертає URL для завантаження, команди для конкретної платформи та інструкції щодо запуску у фоновому режимі.

## Звітність {#reporting}

Позначайте сесії мітками проєкту, збірки та сесії для панелі керування провайдера. Це працює однаково для BrowserStack, Sauce Labs, TestMu і TestingBot. Digital.ai використовує мітку сесії (або мітку проєкту, якщо мітку сесії не задано) як назву тесту; `build` не надсилається.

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

Сесії з'являються на панелі керування провайдера під вказаними проєктом і збіркою:
- BrowserStack: [Панель Automate](https://automate.browserstack.com)
- Sauce Labs: [Результати тестів](https://app.saucelabs.com/dashboard/builds)
- TestMu: [Панель автоматизації](https://automation.lambdatest.com)
- TestingBot: [Результати тестів](https://testingbot.com/members)

## Особливості провайдерів {#provider-specific-notes}

### BrowserStack {#browserstack}

- Браузерні сесії: `os` приймає `"Windows"` або `"OS X"`. Версії Windows: `"10"`, `"11"`. Версії macOS: `"Ventura"`, `"Sonoma"`, `"Sequoia"`.
- API керування застосунками: `organizationWide: true` у `list_apps` виводить усі завантаження команди.

### Sauce Labs {#sauce-labs}

- **Регіони мають значення.** Регіон за замовчуванням — `eu-central-1`. Якщо ваш акаунт розташований в іншому регіоні, задайте відповідний `region` у `start_session`, `list_apps` і `upload_app`.
- Мобільні сесії підтримують `automationName` (`"XCUITest"` або `"UiAutomator2"`); значення за замовчуванням підбираються відповідно до платформи.
- `SAUCE_REGION` змінює лише регіон у команді запуску, яку повертає `wdio://saucelabs/local-binary` (за замовчуванням `eu-central-1`). Вона не задає регіон для `start_session`; для цього передайте `region`.
- Тунель Sauce Connect керується автоматично через npm-пакет `saucelabs`. Для `tunnel: true` зовнішній бінарний файл не потрібен.

### TestMu {#testmu}

- Назва провайдера — `"testmu"` у `start_session`, `list_apps` і `upload_app`.
- Браузерні сесії підключаються до `hub.lambdatest.com`; мобільні сесії — до `mobile-hub.lambdatest.com`; це обробляється автоматично.
- Тунель керується автоматично через npm-пакет `@lambdatest/node-tunnel`.
- Керування мобільними застосунками отримує застосунки Android та iOS окремими викликами API, а потім об'єднує результати.

### TestingBot {#testingbot}

- Назва провайдера — `"testingbot"` у `start_session`, `list_apps` і `upload_app`.
- І браузерні, і мобільні сесії підключаються до `hub.testingbot.com` через порт 443 (обробляється автоматично).
- Облікові дані використовують `TESTINGBOT_KEY` і `TESTINGBOT_SECRET` (а не пару ім'я користувача/ключ доступу, як в інших провайдерів).
- Тунель керується автоматично через npm-пакет `testingbot-tunnel-launcher` (потрібна Java 11+).
- Параметра регіону немає — хаб TestingBot глобальний.
- Підтримується режим мобільного браузера/емулятора: задайте `platform: "android"` або `"ios"` з назвою `browser` (наприклад, `"chrome"`) замість `app`.

### Digital.ai {#digitalai}

- **Хост.** `DIGITALAI_CLOUD_URL` — це ваш хмарний хост. Схема, кінцевий `/wd/hub` і кінцеві скісні риски відкидаються, тож працюють і `https://cloud.example.com`, і `cloud.example.com`. Сесії підключаються до `https://<host>/wd/hub` через порт 443.
- **Облікові дані.** Сесії надсилають `DIGITALAI_ACCESS_KEY` як capability ключа доступу. `list_apps` і `upload_app` надсилають його як Bearer-токен.
- **Браузерні сесії.** Capabilities плоскі: `digitalai:accessKey`, `browserName` і `digitalai:osName`. `edge` надсилається як `MicrosoftEdge`. `digitalai:osName` об'єднує `os` і `osVersion`, тож `os: "Windows"` з `osVersion: "11"` стає `Windows 11`. `digitalai:testName` береться з `reporting.session`, а за його відсутності — з `reporting.project`.
- **Мобільні сесії.** Capabilities Digital.ai вкладені в `digitalai:options` (`accessKey`, `testName`, `deviceQuery`). Провайдер задає `platformName`, `appium:automationName` (`XCUITest` для iOS, `UiAutomator2` для Android, якщо ви не передасте `automationName`) і `appium:newCommandTimeout` (300 за замовчуванням). Версія Appium задається в проєкті Digital.ai, а не в `start_session`.
- **Пристрої.** Передайте `deviceQuery`, щоб вибрати пристрій. Без нього провайдер формує запит із `platformVersion` і `deviceName`, наприклад `@os='android' and @version='14' and @name='Pixel 7'`. Якщо не задано жодного з них, запит не надсилається. За замовчуванням вибираються реальні пристрої; `deviceQuery: "@emulator='true'"` вибирає емулятор.
- **Застосунки.** Передайте `app: "cloud:<name>"` з `upload_app` або `list_apps`. Якщо на мобільній платформі задано `browser`, сесія запускається в режимі мобільного браузера, і застосунок не потрібен.
- **Застосунки та їх перелік.** `list_apps` і `upload_app` підтримують `provider: "digitalai"`. `organizationWide` і `region` не застосовуються.
- **Без тунелю.** `tunnel` не має жодного ефекту з Digital.ai.
- **Звітність.** Під час закриття провайдер позначає тест у хмарі як Passed або Failed. Якщо Digital.ai повертає URL звіту, `start_session` показує його як `Report: <url>`.
- **Закриття.** Сесії ніколи не від'єднуються автоматично; їх завершує `close_session`.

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

## Зовнішній провайдер {#external-provider}

`provider: "external"` запускає браузерну сесію на будь-якій кінцевій точці W3C WebDriver, наприклад Selenium Grid або окремому драйвері. Сервер підключається до кінцевої точки та надсилає ваші `capabilities`. Він нічого не запускає, не зупиняє й не створює тунелів.

```js
start_session({
  provider: "external",
  platform: "browser",
  browser: "firefox",
  webdriverConfig: { hostname: "grid.internal", port: 4444, path: "/wd/hub" }
})
```

- **Кінцева точка.** За замовчуванням `http://127.0.0.1:4445/`. Кожне поле `webdriverConfig` має власне значення за замовчуванням: `protocol` `http`, `hostname` `127.0.0.1`, `port` `4445`, `path` `/`.
- **Браузер.** `browser` за замовчуванням — `chrome`, надсилається як `browserName`.
- **Capabilities.** `capabilities` накладаються поверх значень за замовчуванням, тож пріоритет мають ваші значення.
- **Платформа.** Лише браузер. Запити для мобільних платформ і Electron повертають помилку.
- **Закриття.** `close_session` за замовчуванням від'єднується, тож віддалена сесія продовжує працювати. Передайте `detach: false`, щоб завершити її.