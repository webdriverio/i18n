---
id: cloud-providers
title: Облачные провайдеры
description: "Запуск браузерных и мобильных сессий WebdriverIO MCP на облачных фермах устройств, включая учётные данные, загрузку приложений, туннели и отчётность."
---

Сервер WebdriverIO MCP имеет встроенную поддержку запуска сессий автоматизации браузеров и мобильных приложений на облачных фермах устройств. Локальные драйверы, эмуляторы или симуляторы не требуются. Поддерживаются пять облачных провайдеров:

- **BrowserStack** — [Automate](https://www.browserstack.com/automate) (браузеры) и [App Automate](https://www.browserstack.com/app-automate) (мобильные приложения)
- **Sauce Labs** — облако реальных устройств и виртуальных браузеров [Sauce Labs](https://saucelabs.com)
- **TestMu AI (ранее LambdaTest)** — облако реальных устройств и браузеров [TestMu AI](https://www.testmuai.com)
- **TestingBot** — облако реальных устройств и браузерный грид [TestingBot](https://testingbot.com)
- **Digital.ai Testing** — браузерные и мобильные сессии на вашем собственном облачном хосте Digital.ai

Все пять провайдеров используют одинаковый рабочий процесс: задайте учётные данные, при необходимости загрузите мобильное приложение, затем вызовите `start_session` с именем провайдера. Различия, такие как поддержка туннелей и метки отчётности, перечислены в разделе «Особенности провайдеров». Для любой другой конечной точки W3C WebDriver см. [Внешний провайдер](#external-provider).

## Предварительные требования {#prerequisites}

Перед запуском MCP-сервера задайте учётные данные в виде переменных окружения:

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

| Провайдер    | Переменная имени пользователя | Переменная ключа доступа  | Где найти                                                          |
| ------------ | ----------------------------- | ------------------------- | ------------------------------------------------------------------ |
| BrowserStack | `BROWSERSTACK_USERNAME`       | `BROWSERSTACK_ACCESS_KEY` | [Настройки аккаунта](https://www.browserstack.com/accounts/settings) |
| Sauce Labs   | `SAUCE_USERNAME`              | `SAUCE_ACCESS_KEY`        | [Настройки пользователя](https://app.saucelabs.com/user-settings)  |
| TestMu       | `TESTMU_USERNAME`             | `TESTMU_ACCESS_KEY`       | [Настройки аккаунта](https://accounts.lambdatest.com/detail/profile) |
| TestingBot   | `TESTINGBOT_KEY`              | `TESTINGBOT_SECRET`       | [Настройки аккаунта](https://testingbot.com/membership)            |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (хост)  | `DIGITALAI_ACCESS_KEY`    | Ваш аккаунт Digital.ai Testing                                     |

## Автоматизация браузеров {#browser-automation}

Запустите браузерную сессию у любого облачного провайдера, указав `provider` в `start_session`:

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

Все провайдеры поддерживают `browser`: `"chrome"`, `"firefox"`, `"edge"`, `"safari"`. Если не указать `os` / `osVersion`, провайдер использует разумные значения по умолчанию (как правило, последнюю версию Linux для браузерных сессий).

### Значения операционных систем {#operating-system-values}

`os` и `osVersion` передаются провайдеру без изменений, поэтому используйте названия, принятые в API и документации соответствующего провайдера. Значения являются нативными для каждого провайдера и не нормализуются между ними:

| Провайдер    | macOS                                          | Windows                            |
| ------------ | ---------------------------------------------- | ---------------------------------- |
| BrowserStack | `os: "OS X"`, `osVersion: "Sequoia"`           | `os: "Windows"`, `osVersion: "11"` |
| Sauce Labs   | `os: "macOS"`, `osVersion: "15"`               | `os: "Windows"`, `osVersion: "11"` |
| TestMu       | `os: "macOS"`, `osVersion: "Sequoia"`          | `os: "Windows"`, `osVersion: "11"` |
| TestingBot   | `os: "SEQUOIA"`                                | `os: "WIN11"`                      |
| Digital.ai   | Используйте названия из вашего облака Digital.ai | `os: "Windows"`, `osVersion: "11"` |

BrowserStack передаёт `os` и `osVersion` как отдельные capabilities. Sauce Labs, TestMu, TestingBot и Digital.ai объединяют их через пробел в одно название платформы, поэтому `macOS` и `15` превращаются в `macOS 15`. Пустой `osVersion` отбрасывается.

### Регионы Sauce Labs {#sauce-labs-regions}

Sauce Labs поддерживает несколько регионов дата-центров. Укажите параметр `region` в `start_session`:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  region: "us-west-1"
})
```

Поддерживаемые значения: `"us-west-1"`, `"eu-central-1"` (по умолчанию), `"apac-southeast-1"`.

## Автоматизация мобильных приложений {#mobile-app-automation}

Мобильный рабочий процесс состоит из трёх шагов, одинаковых для всех провайдеров:

### Шаг 1: Загрузите приложение {#step-1-upload-your-app}

```js
upload_app({ provider: "browserstack", path: "/absolute/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

Каждый вызов возвращает ссылку на приложение, которую вы будете использовать в `start_session`:
- BrowserStack: `bs://abc123...`
- Sauce Labs: `storage:filename=MyApp.ipa`
- TestMu: `lt://abc123...`
- TestingBot: `app_url` вида `tb://…`, возвращённый при загрузке, используется без изменений
- Digital.ai: `cloud:<name>`

При желании можно задать `customId` для стабильных ссылок между загрузками:

```js
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", customId: "MyApp-v2.1" })
```

Для Sauce Labs добавьте `region`, соответствующий региону вашего хранилища (по умолчанию `"eu-central-1"`).

### Шаг 2: Просмотрите доступные приложения {#step-2-list-available-apps}

```js
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

Необязательные параметры для всех провайдеров:
- `sortBy`: `"app_name"` или `"uploaded_at"` (по умолчанию)
- `limit`: максимальное количество результатов (по умолчанию 20)

BrowserStack также поддерживает `organizationWide: true` для вывода всех загрузок организации. Sauce Labs принимает `region`.

### Шаг 3: Запустите сессию {#step-3-start-the-session}

Используйте ссылку на приложение из `upload_app` или `customId`:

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

## Локальный туннель {#local-tunnel}

BrowserStack, Sauce Labs, TestMu и TestingBot поддерживают локальный туннель, благодаря которому облачные сессии могут обращаться к серверам на вашей машине (localhost, staging-окружения, внутренние сервисы). Digital.ai не поддерживает туннели, и `tunnel` не действует при `provider: "digitalai"` или `provider: "external"`.

MCP-сервер использует **единый параметр `tunnel`**, который работает одинаково у всех провайдеров:

### Автоматически управляемый туннель (рекомендуется) {#auto-managed-tunnel-recommended}

MCP-сервер запускает и останавливает туннель автоматически:

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  tunnel: true
})
```

Перед первой сессией с `tunnel: true` MCP-сервер сам скачивает и запускает бинарный файл туннеля. Если вы хотите проверить настройку вручную, прочитайте ресурс local-binary соответствующего провайдера:

- `wdio://browserstack/local-binary`
- `wdio://saucelabs/local-binary`
- `wdio://testmu/local-binary`
- `wdio://testingbot/local-binary`

Туннель автоматически останавливается при закрытии сессии.

### Внешний туннель {#external-tunnel}

Если туннель уже запущен в отдельном процессе:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  tunnel: "external",
  tunnelName: "my-sauce-tunnel"
})
```

`"external"` сообщает MCP-серверу, что туннель уже запущен; сервер устанавливает соответствующие флаги capabilities, но не запускает и не останавливает никаких процессов. Укажите в `tunnelName` имя запущенного туннеля.

### Ручная настройка туннеля {#manual-tunnel-setup}

Если вы предпочитаете запускать туннель вручную, прочитайте инструкции по настройке из MCP-ресурса для вашего провайдера и платформы. Например:

```text
// Read setup instructions (from your AI client)
wdio://saucelabs/local-binary
wdio://testingbot/local-binary
```

Каждый ресурс возвращает URL для скачивания, команды для конкретной платформы и инструкции по запуску в режиме демона.

## Отчётность {#reporting}

Помечайте сессии метками проекта, сборки и сессии для панели управления провайдера. Это работает одинаково в BrowserStack, Sauce Labs, TestMu и TestingBot. Digital.ai использует в качестве имени теста метку сессии, а если она не задана — метку проекта; `build` не передаётся.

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

Сессии отображаются в панели управления провайдера под указанными проектом и сборкой:
- BrowserStack: [Панель Automate](https://automate.browserstack.com)
- Sauce Labs: [Результаты тестов](https://app.saucelabs.com/dashboard/builds)
- TestMu: [Панель автоматизации](https://automation.lambdatest.com)
- TestingBot: [Результаты тестов](https://testingbot.com/members)

## Особенности провайдеров {#provider-specific-notes}

### BrowserStack {#browserstack}

- Браузерные сессии: `os` принимает `"Windows"` или `"OS X"`. Версии Windows: `"10"`, `"11"`. Версии macOS: `"Ventura"`, `"Sonoma"`, `"Sequoia"`.
- API управления приложениями: `organizationWide: true` в `list_apps` выводит все загрузки команды.

### Sauce Labs {#sauce-labs}

- **Регионы имеют значение.** Регион по умолчанию — `eu-central-1`. Если ваш аккаунт находится в другом регионе, укажите соответствующий `region` в `start_session`, `list_apps` и `upload_app`.
- Мобильные сессии поддерживают `automationName` (`"XCUITest"` или `"UiAutomator2"`); значения по умолчанию подобраны для каждой платформы.
- `SAUCE_REGION` меняет регион только в команде запуска, возвращаемой `wdio://saucelabs/local-binary` (по умолчанию `eu-central-1`). Он не задаёт регион для `start_session` — для этого передайте `region`.
- Туннель Sauce Connect управляется автоматически через npm-пакет `saucelabs`. Для `tunnel: true` внешний бинарный файл не нужен.

### TestMu {#testmu}

- Имя провайдера — `"testmu"` в `start_session`, `list_apps` и `upload_app`.
- Браузерные сессии подключаются к `hub.lambdatest.com`, мобильные — к `mobile-hub.lambdatest.com`; это обрабатывается автоматически.
- Туннель управляется автоматически через npm-пакет `@lambdatest/node-tunnel`.
- Управление мобильными приложениями получает приложения Android и iOS отдельными API-запросами, а затем объединяет результаты.

### TestingBot {#testingbot}

- Имя провайдера — `"testingbot"` в `start_session`, `list_apps` и `upload_app`.
- Браузерные и мобильные сессии подключаются к `hub.testingbot.com` через порт 443 (обрабатывается автоматически).
- Учётные данные задаются через `TESTINGBOT_KEY` и `TESTINGBOT_SECRET` (а не парой имя пользователя/ключ доступа, как у других провайдеров).
- Туннель управляется автоматически через npm-пакет `testingbot-tunnel-launcher` (требуется Java 11+).
- Параметра региона нет — хаб TestingBot глобальный.
- Поддерживается режим мобильного браузера/эмулятора: укажите `platform: "android"` или `"ios"` с названием `browser` (например, `"chrome"`) вместо `app`.

### Digital.ai {#digitalai}

- **Хост.** `DIGITALAI_CLOUD_URL` — это ваш облачный хост. Схема, завершающий `/wd/hub` и завершающие слеши удаляются, поэтому работают и `https://cloud.example.com`, и `cloud.example.com`. Сессии подключаются к `https://<host>/wd/hub` через порт 443.
- **Учётные данные.** Сессии передают `DIGITALAI_ACCESS_KEY` как capability ключа доступа. `list_apps` и `upload_app` передают его как Bearer-токен.
- **Браузерные сессии.** Capabilities плоские: `digitalai:accessKey`, `browserName` и `digitalai:osName`. `edge` передаётся как `MicrosoftEdge`. `digitalai:osName` объединяет `os` и `osVersion`, поэтому `os: "Windows"` с `osVersion: "11"` превращается в `Windows 11`. `digitalai:testName` берётся из `reporting.session`, а при его отсутствии — из `reporting.project`.
- **Мобильные сессии.** Capabilities Digital.ai вложены в `digitalai:options` (`accessKey`, `testName`, `deviceQuery`). Провайдер задаёт `platformName`, `appium:automationName` (`XCUITest` для iOS, `UiAutomator2` для Android, если вы не передали `automationName`) и `appium:newCommandTimeout` (по умолчанию 300). Версия Appium задаётся в проекте Digital.ai, а не в `start_session`.
- **Устройства.** Передайте `deviceQuery`, чтобы выбрать устройство. Без него провайдер строит запрос из `platformVersion` и `deviceName`, например `@os='android' and @version='14' and @name='Pixel 7'`. Если не указано ни то, ни другое, запрос не передаётся. По умолчанию подбираются реальные устройства; `deviceQuery: "@emulator='true'"` выбирает эмулятор.
- **Приложения.** Передайте `app: "cloud:<name>"` из `upload_app` или `list_apps`. Если на мобильной платформе задан `browser`, сессия запускается в режиме мобильного браузера и приложение не требуется.
- **Приложения и их список.** `list_apps` и `upload_app` поддерживают `provider: "digitalai"`. `organizationWide` и `region` не применяются.
- **Без туннеля.** `tunnel` не действует для Digital.ai.
- **Отчётность.** При закрытии провайдер помечает тест в облаке как Passed или Failed. Если Digital.ai возвращает URL отчёта, `start_session` показывает его как `Report: <url>`.
- **Закрытие.** Сессии никогда не отсоединяются автоматически; их завершает `close_session`.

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

## Внешний провайдер {#external-provider}

`provider: "external"` запускает браузерную сессию на любой конечной точке W3C WebDriver, например в Selenium Grid или на автономном драйвере. Сервер подключается к конечной точке и передаёт ваши `capabilities`. Он ничего не запускает, не останавливает и не туннелирует.

```js
start_session({
  provider: "external",
  platform: "browser",
  browser: "firefox",
  webdriverConfig: { hostname: "grid.internal", port: 4444, path: "/wd/hub" }
})
```

- **Конечная точка.** По умолчанию `http://127.0.0.1:4445/`. Каждое поле `webdriverConfig` имеет собственное значение по умолчанию: `protocol` `http`, `hostname` `127.0.0.1`, `port` `4445`, `path` `/`.
- **Браузер.** `browser` по умолчанию — `chrome`, передаётся как `browserName`.
- **Capabilities.** `capabilities` объединяются поверх значений по умолчанию, поэтому ваши значения имеют приоритет.
- **Платформа.** Только браузер. Запросы для мобильных платформ и Electron возвращают ошибку.
- **Закрытие.** `close_session` по умолчанию отсоединяется, и удалённая сессия продолжает работать. Передайте `detach: false`, чтобы завершить её.