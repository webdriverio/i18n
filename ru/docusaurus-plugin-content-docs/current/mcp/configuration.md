---
id: configuration
title: Конфигурация
description: "Настройка MCP-сервера WebdriverIO, включая параметры сессии, браузера, мобильных устройств, облачных провайдеров, обнаружения элементов и Appium."
---

На этой странице описаны все параметры конфигурации MCP-сервера WebdriverIO.

## Конфигурация MCP-сервера {#mcp-server-configuration}

MCP-сервер настраивается с помощью конфигурационных файлов или команд.

### Базовая конфигурация {#basic-configuration}

Отредактируйте файл конфигурации MCP (например, `./.mcp.json`) и добавьте следующее:

```json
{
    "mcpServers": {
        "wdio-mcp": {
            "command": "npx",
            "args": ["-y", "@wdio/mcp"]
        }
    }
}
```

## Переменные окружения {#environment-variables}

Сервер считывает эти переменные из окружения, в котором он запускается.

| Переменная              | По умолчанию  | Описание                                                                                                                                                                                                                                                                                     |
| ----------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WDIO_MCP_TOOLS`        | не задана     | Установите значение `all`, чтобы выводить все инструменты сразу при запуске. По умолчанию инструменты, не относящиеся к платформе текущей сессии, а также инструменты из необязательных групп, остаются скрытыми, пока не будет запущена соответствующая сессия или клиент не вызовет `enable_tools`. Используйте `all` для клиентов, которые игнорируют изменения списка инструментов. |
| `WDIO_MCP_NETWORK_LOGS` | `none`        | Значение `networkLogs` по умолчанию для `start_session`: `none`, `failures` или `all`. Аргумент `networkLogs` в вызове переопределяет его. Недопустимое значение приводит к ошибке запуска сервера.                                                                                          |
| `WDIO_MCP_CACHE_DIR`    | `~/.wdio-mcp` | Каталог для кэшированного корпуса документации WebdriverIO, используемого `query_docs` и ресурсами `wdio://docs/*`.                                                                                                                                                                          |
| `APPIUM_URL`            | `127.0.0.1`   | Имя хоста локального сервера Appium, без схемы.                                                                                                                                                                                                                                              |
| `APPIUM_URL_PORT`       | `4723`        | Порт локального сервера Appium.                                                                                                                                                                                                                                                              |
| `APPIUM_PATH`           | `/`           | Базовый путь локального сервера Appium.                                                                                                                                                                                                                                                      |
| `APPIUM_PROTOCOL`       | `http`        | Протокол локального сервера Appium.                                                                                                                                                                                                                                                          |

`appiumConfig` в `start_session` переопределяет значения `APPIUM_*` для данной сессии.

## Параметры сессии {#session-options}

Все параметры сессии передаются в инструмент `start_session`. Существует единый инструмент для браузерных и мобильных сессий; тип сессии определяется параметром `platform`.

### Общие параметры {#common-options}

#### `platform` {#platform}

<Option type={`"browser" | "electron" | "ios" | "android"`} required="Yes">

Платформа для автоматизации. Для `"electron"` см. [Параметры сессии Electron](#electron-session-options).

</Option>
#### `provider` {#provider}

<Option type={`"local" | "browserstack" | "saucelabs" | "testmu" | "testingbot" | "digitalai" | "external"`} default={`"local"`} required="No">

Где запускается сессия. Для удалённых устройств укажите имя облачного провайдера; каждый из них требует собственных переменных окружения. Используйте `external` для любой конечной точки W3C WebDriver. Подробнее см. в разделе [Облачные провайдеры](./cloud-providers).

</Option>
## Параметры браузерной сессии {#browser-session-options}

Параметры для сессий с `platform: "browser"`.

### `browser` {#browser}

<Option type={`"chrome" | "firefox" | "edge" | "safari"`} required="Yes (for browser platform)">

Запускаемый браузер.

</Option>
### `browserVersion` {#browserversion}

<Option type="string" default={`"latest"`} required="No">

Версия браузера. Только для облачных провайдеров (по умолчанию: latest).

</Option>
### `os` / `osVersion` {#os--osversion}

<Option type="string" required="No">

Операционная система для браузерных сессий у облачных провайдеров. Значения задаются в формате провайдера и передаются без изменений; см. [Значения операционных систем](./cloud-providers#operating-system-values).

</Option>
### `headless` {#headless}

<Option type="boolean" default="true" required="No">

Запуск браузера в headless-режиме (без видимого окна). Установите `false`, чтобы видеть браузер.

</Option>
### `windowWidth` {#windowwidth}

<Option type="number" default="1280" required="No">

-   **Диапазон:** `400` - `3840`

Начальная ширина окна браузера в пикселях.

</Option>
### `windowHeight` {#windowheight}

<Option type="number" default="800" required="No">

-   **Диапазон:** `400` - `2160`

Начальная высота окна браузера в пикселях.

</Option>
### `navigationUrl` {#navigationurl}

<Option type="string" required="No">

URL, на который нужно перейти сразу после запуска браузера. Эффективнее, чем вызывать `start_session`, а затем отдельно `navigate`.

</Option>
### `attach` {#attach}

<Option type="boolean" default="false" required="No">

Подключиться к уже запущенному экземпляру Chrome вместо запуска нового. Используйте после `launch_chrome` для подключения через CDP.

</Option>
### `attachConfig` {#attachconfig}

<Option type={`{ port?: number; host?: string }`} default={`{ port: 9222, host: "localhost" }`} required="No">

Настройки подключения для удалённой отладки Chrome. Применяется только при `attach: true`.

</Option>
## Параметры мобильной сессии {#mobile-session-options}

Параметры для сессий с `platform: "ios"` или `platform: "android"`.

### `deviceName` {#devicename}

<Option type="string" required="Yes (for mobile platforms)">

Имя устройства, симулятора или эмулятора.

**Примеры:**
-   Симулятор iOS: `"iPhone 16"`, `"iPad Air (5th generation)"`
-   Эмулятор Android: `"Pixel 7"`, `"Nexus 5X"`
-   Реальное устройство: имя устройства, отображаемое в вашей системе

</Option>
### `platformVersion` {#platformversion}

<Option type="string" required="No">

Версия ОС устройства/симулятора/эмулятора (например, `"18.0"` для iOS, `"14"` для Android).

</Option>
### `automationName` {#automationname}

<Option type={`"XCUITest" | "UiAutomator2"`} required="No">

Драйвер автоматизации. По умолчанию `XCUITest` для iOS и `UiAutomator2` для Android.

</Option>
### `udid` {#udid}

<Option type="string" required="No (Required for real iOS devices)">

Уникальный идентификатор устройства (UDID). Обязателен для реальных устройств iOS (40-символьный идентификатор).

**Как найти UDID:**
-   **iOS:** подключите устройство, откройте Finder, нажмите на устройство → Серийный номер (нажмите, чтобы отобразить UDID)
-   **Android:** выполните `adb devices` в терминале

</Option>
### `appPath` {#apppath}

<Option type="string" required="No">

Путь к файлу приложения для установки и запуска.

**Поддерживаемые форматы:**
-   Симулятор iOS: каталог `.app`
-   Реальное устройство iOS: файл `.ipa`
-   Android: файл `.apk`

Необходимо указать либо `appPath`, либо `noReset: true` для подключения к уже запущенному приложению.

</Option>
### `app` {#app}

<Option type="string" required="No">

URL приложения у облачного провайдера (`bs://...` для BrowserStack, `storage:filename=` для Sauce Labs, `lt://...` для TestMu, app_url для TestingBot, `cloud:<name>` для Digital.ai) или `customId`. Используется вместо `appPath` для облачных мобильных сессий.

</Option>
### `appWaitActivity` {#appwaitactivity}

<Option type="string" required="No (Android only)">

Activity, запуска которой нужно дождаться при старте приложения. Если не указано, используется главная (launcher) activity приложения.

**Пример:** `"com.example.app.MainActivity"`

</Option>
### Параметры состояния сессии {#session-state-options}

#### `noReset` {#noreset}

<Option type="boolean" required="No">

Сохранять состояние приложения между сессиями. При значении `true`:
-   Данные приложения сохраняются (состояние входа, настройки и т. д.)
-   Сессия будет **отсоединена**, а не закрыта (приложение продолжает работать)
-   Можно использовать без `appPath` для подключения к уже запущенному приложению

</Option>
#### `fullReset` {#fullreset}

<Option type="boolean" required="No">

Полностью сбросить приложение перед сессией:
-   iOS: удаляет и заново устанавливает приложение
-   Android: очищает данные и кэш приложения

Установите `fullReset: false` вместе с `noReset: true`, чтобы полностью сохранить состояние приложения.

</Option>
### Тайм-аут сессии {#session-timeout}

#### `newCommandTimeout` {#newcommandtimeout}

<Option type="number" default="300" required="No">

Сколько времени (в секундах) Appium будет ждать новую команду, прежде чем завершить сессию. Увеличьте значение для более длительных сессий отладки.

</Option>
### Автоматическая обработка {#automatic-handling}

#### `autoGrantPermissions` {#autograntpermissions}

<Option type="boolean" default="true" required="No">

Автоматически предоставлять разрешения приложению при установке/запуске (камера, микрофон, геолокация и т. д.).

:::note Только Android
Этот параметр в первую очередь влияет на Android. Разрешения в iOS необходимо обрабатывать иначе из-за системных ограничений.
:::

</Option>
#### `autoAcceptAlerts` {#autoacceptalerts}

<Option type="boolean" default="true" required="No">

Автоматически принимать системные оповещения (диалоги) во время автоматизации («Разрешить уведомления?» и т. д.).

</Option>
#### `autoDismissAlerts` {#autodismissalerts}

<Option type="boolean" default="false" required="No">

Отклонять системные оповещения вместо их принятия. При значении `true` имеет приоритет над `autoAcceptAlerts`.

</Option>
### Подключение к серверу Appium {#appium-server-connection}

Переопределите подключение к серверу Appium для отдельной сессии с помощью `appiumConfig`:

```js
start_session({
  platform: "ios",
  deviceName: "iPhone 16",
  appPath: "/path/to/app.app",
  appiumConfig: { host: "192.168.1.100", port: 4724, path: "/wd/hub" }
})
```

#### `appiumConfig` {#appiumconfig}

<Option type={`{ host?: string; port?: number; path?: string; protocol?: string }`} required="No">

Подключение к серверу Appium. По умолчанию используются переменные окружения `APPIUM_*` или `{ host: "127.0.0.1", port: 4723, path: "/" }`, если они не заданы.

</Option>
## Параметры сессии Electron {#electron-session-options}

Параметры для сессий с `platform: "electron"`. Electron запускается только локально (`provider: "local"`), и сервер управляет его жизненным циклом: к сессиям Electron нельзя подключиться, а `close_session` не может их отсоединить.

Укажите приложение для сессии с помощью `electronRootDir` или через `capabilities`, содержащие `wdio:electronServiceOptions` с `appBinaryPath` или `appEntryPoint`.

### `electronRootDir` {#electronrootdir}

<Option type="string" required="Conditional">

Корневой каталог проекта, используемый для поиска конфигурации Electron Builder или Forge. Обязателен, если в `capabilities` не задан `wdio:electronServiceOptions` с `appBinaryPath` или `appEntryPoint`.

</Option>
### `electronDeeplinkScheme` {#electrondeeplinkscheme}

<Option type="string" required="No">

URI-схема без двоеточия (например, `myapp`), которую использует `trigger_electron_deeplink`. Хранится в нижнем регистре.

</Option>
## Параметры облачных провайдеров {#cloud-provider-options}

### Учётные данные {#credentials}

Каждый облачный провайдер требует собственных переменных окружения:

| Провайдер    | Переменная имени пользователя | Переменная ключа доступа  |
| ------------ | ----------------------------- | ------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`       | `BROWSERSTACK_ACCESS_KEY` |
| Sauce Labs   | `SAUCE_USERNAME`              | `SAUCE_ACCESS_KEY`        |
| TestMu       | `TESTMU_USERNAME`             | `TESTMU_ACCESS_KEY`       |
| TestingBot   | `TESTINGBOT_KEY`              | `TESTINGBOT_SECRET`       |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (хост)  | `DIGITALAI_ACCESS_KEY`    |

Задайте их перед запуском MCP-сервера.

### `region` {#region}

<Option type={`"us-west-1" | "eu-central-1" | "apac-southeast-1"`} default={`"eu-central-1"`} required="No">

Регион дата-центра Sauce Labs. Игнорируется для других провайдеров.

</Option>
### `tunnel` {#tunnel}

<Option type={`boolean | "external"`} default="false" required="No">

Включить маршрутизацию через локальный туннель для сессий облачных провайдеров (доступ к localhost, staging-окружениям, внутренним сервисам). Туннели запускают только BrowserStack, Sauce Labs, TestMu и TestingBot; Digital.ai не поддерживает туннели, поэтому для него флаг не действует.

-   `true` — автоматически запустить туннель перед сессией и остановить его при закрытии
-   `"external"` — туннель уже запущен извне; устанавливаются только соответствующие провайдеру флаги

Прежде чем использовать `true`, прочитайте ресурс local-binary провайдера (`wdio://browserstack/local-binary`, `wdio://saucelabs/local-binary`, `wdio://testmu/local-binary` или `wdio://testingbot/local-binary`), чтобы получить инструкции по настройке для вашей ОС и архитектуры.

</Option>
### `tunnelName` {#tunnelname}

<Option type="string" required="No">

Имя-идентификатор туннеля. Обязательно при `tunnel: "external"` для сопоставления с запущенным туннелем. При `tunnel: true`, если имя не указано, генерируется уникальное имя.

</Option>
### `reporting` {#reporting}

<Option type={`{ project?: string; build?: string; session?: string }`} required="No">

Метки сессии облачного провайдера, отображаемые в панели управления провайдера. Работает одинаково для BrowserStack, Sauce Labs, TestMu и TestingBot. Digital.ai использует метку сессии, а если она не задана — метку проекта, в качестве имени теста; `build` не передаётся.

</Option>
### `trace` {#trace}

<Option type="boolean" default="false" required="No">

Включить запись трассировки. Когда сессия закрывается или заменяется последующим вызовом `start_session`, сервер записывает совместимый с Playwright zip-архив в `.trace/` в рабочем каталоге с именем `<timestamp>-<id8>.zip`. `<timestamp>` — время в формате ISO, в котором `:` и `.` заменены на `-`, а `<id8>` — первые восемь символов идентификатора сессии. См. [Просмотр трассировок](#viewing-traces).

</Option>
## Параметры обнаружения элементов {#element-detection-options}

Параметры для инструмента `get_elements`.

### `inViewportOnly` {#inviewportonly}

<Option type="boolean" default="false" required="No">

Возвращать только элементы, видимые в текущей области просмотра. Установите `true`, чтобы сократить количество результатов на длинных страницах.

</Option>
### `includeContainers` {#includecontainers}

<Option type="boolean" default="false" required="No">

Включать в результаты контейнерные элементы/элементы разметки:

**Контейнеры Android:** `ViewGroup`, `FrameLayout`, `LinearLayout`, `RelativeLayout`, `ConstraintLayout`, `ScrollView`, `RecyclerView`

**Контейнеры iOS:** `View`, `StackView`, `CollectionView`, `ScrollView`, `TableView`

</Option>
### `includeBounds` {#includebounds}

<Option type="boolean" default="false" required="No">

Включать в ответ координаты ограничивающего прямоугольника элемента (x, y, width, height).

</Option>
### Пагинация {#pagination}

#### `limit` {#limit}

<Option type="number" default="0 (unlimited)" required="No">

Максимальное количество возвращаемых элементов.

</Option>
#### `offset` {#offset}

<Option type="number" default="0" required="No">

Количество элементов, которые нужно пропустить перед выводом результатов.

**Пример:** получить элементы с 21 по 40:
```text
Get elements with limit 20 and offset 20
```

</Option>
## Параметры дерева доступности {#accessibility-tree-options}

Параметры для инструмента `get_accessibility_tree`, который доступен только для сессий Electron. Браузеры используют `snapshot`.

### `limit` {#limit-1}

<Option type="number" default="0 (unlimited)" required="No">

Максимальное количество возвращаемых узлов.

</Option>
### `offset` {#offset-1}

<Option type="number" default="0" required="No">

Количество узлов, пропускаемых при пагинации.

</Option>
### `roles` {#roles}

<Option type="string[]" default="All roles" required="No">

Фильтрация по определённым ролям доступности.

**Распространённые роли:** `button`, `link`, `textbox`, `checkbox`, `radio`, `heading`, `img`, `listitem`

**Пример:** получить только кнопки и ссылки:
```text
Get accessibility tree filtered to button and link roles
```

</Option>
## Скриншот {#screenshot}

Инструмент `get_screenshot` не принимает параметров. Скриншоты обрабатываются автоматически:

| Оптимизация            | Значение | Описание                                                  |
| ---------------------- | -------- | --------------------------------------------------------- |
| Макс. размер стороны   | 2000px   | Изображения больше 2000px уменьшаются                     |
| Макс. размер файла     | 1MB      | Изображения сжимаются, чтобы не превышать 1MB             |
| Формат                 | PNG/JPEG | PNG с максимальным сжатием; JPEG, если нужно для размера  |

## Просмотр трассировок {#viewing-traces}

`wdio-show-trace` — исполняемый файл (bin) пакета `@wdio/mcp`. Он раздаёт один zip-архив трассировки на локальном порту и открывает его в просмотрщике трассировок на [player.vibium.dev](https://player.vibium.dev).

```sh
# Newest zip in ./.trace
npx -p @wdio/mcp wdio-show-trace

# A specific zip
npx -p @wdio/mcp wdio-show-trace path/to/trace.zip
```

Без указания пути открывается самый новый по времени изменения `.zip` в `./.trace`. Нажмите Ctrl+C, чтобы остановить сервер.

## Поведение сессий {#session-behavior}

### Типы сессий {#session-types}

| Тип        | Описание                   | Автоотсоединение                            |
| ---------- | -------------------------- | ------------------------------------------- |
| `browser`  | Браузерная сессия          | Нет                                         |
| `electron` | Сессия приложения Electron | Нет                                         |
| `ios`      | Сессия приложения iOS      | Да (если `noReset: true` или нет `appPath`) |
| `android`  | Сессия приложения Android  | Да (если `noReset: true` или нет `appPath`) |

### Именованные сессии {#named-sessions}

Сервер может одновременно выполнять несколько сессий. У каждой сессии есть идентификатор, а также может быть имя.

-   Задайте сессии `name` в `start_session` или `attach_session`. Имена должны быть уникальными среди активных сессий.
-   `onExisting: "close"` (по умолчанию) заменяет активную сессию. `onExisting: "keep"` оставляет существующие сессии запущенными. Сохранённая сессия не становится сессией по умолчанию, если таковая уже существует, поэтому обращайтесь к ней по имени.
-   Передайте `session` (имя или идентификатор сессии) в любой инструмент, чтобы нацелить его на эту сессию. Без него инструмент работает с сессией по умолчанию.
-   Результаты целевого вызова, а также любого вызова при наличии более чем одной активной сессии, начинаются с `[session: <name> (<id8>)]`. Для безымянных сессий выводится `[session: <id8>]`.
-   Инструмент, не применимый к платформе сессии, возвращает ошибку для этой сессии.
-   Имена сохраняются только пока работает процесс сервера.

```js
start_session({ name: "shop", platform: "browser", browser: "chrome", navigationUrl: "https://example.com" })
start_session({ name: "admin", onExisting: "keep", platform: "browser", browser: "firefox" })
snapshot({ session: "admin" })
```

### Отсоединение и закрытие {#detach-vs-close}

| Действие              | `detach: false` (Закрытие)          | `detach: true` (Отсоединение)                     |
| --------------------- | ----------------------------------- | ------------------------------------------------- |
| Браузер               | Полностью закрывает браузер         | Браузер продолжает работать, WebDriver отключается |
| Мобильное приложение  | Завершает приложение                | Приложение продолжает работать в текущем состоянии |
| Сценарий использования | Чистый старт для следующей сессии  | Сохранение состояния, ручная проверка             |

## Вопросы производительности {#performance-considerations}

### Автоматизация браузера {#browser-automation}

-   **Headless-режим** работает быстрее, но не отрисовывает визуальные элементы
-   **Меньший размер окна** сокращает время создания скриншотов
-   **Обнаружение элементов** оптимизировано за счёт однократного выполнения скрипта
-   **Оптимизация скриншотов** удерживает размер изображений ниже 1MB для эффективной обработки

### Мобильная автоматизация {#mobile-automation}

-   **Разбор XML-исходника страницы** требует всего 2 HTTP-вызова (против 600+ при традиционных запросах элементов)
-   **Селекторы Accessibility ID** самые быстрые и надёжные
-   **Селекторы XPath** самые медленные; используйте их только в крайнем случае
-   **Пагинация** (`limit` и `offset`) снижает расход токенов на экранах с большим количеством элементов

### Советы по расходу токенов {#token-usage-tips}

| Настройка                  | Эффект                                                        |
| -------------------------- | ------------------------------------------------------------- |
| `inViewportOnly: true`     | Отфильтровывает элементы за пределами экрана, уменьшая ответ  |
| `includeContainers: false` | Исключает элементы разметки (ViewGroup и т. д.)               |
| `includeBounds: false`     | Опускает данные x/y/width/height                              |
| `limit` с пагинацией       | Обработка элементов порциями, а не всех сразу                 |

## Настройка сервера Appium {#appium-server-setup}

Перед использованием мобильной автоматизации убедитесь, что Appium правильно настроен.

### Базовая настройка {#basic-setup}

```sh
# Install Appium globally
npm install -g appium

# Install drivers
appium driver install xcuitest    # iOS
appium driver install uiautomator2  # Android

# Start the server
appium
```

### Пользовательская конфигурация сервера {#custom-server-configuration}

```sh
# Start with custom host and port
appium --address 0.0.0.0 --port 4724

# Start with logging
appium --log-level debug

# Start with specific base path
appium --base-path /wd/hub
```

### Проверка установки {#verify-installation}

```sh
# Check installed drivers
appium driver list --installed

# Check Appium version
appium --version

# Test connection
curl http://localhost:4723/status
```

## Устранение проблем с конфигурацией {#troubleshooting-configuration}

### MCP-сервер не запускается {#mcp-server-not-starting}

1. Убедитесь, что npm/npx установлен: `npm --version`
2. Попробуйте запустить вручную: `npx @wdio/mcp`
3. Проверьте журналы вашей среды (harness) на наличие ошибок

### Проблемы с подключением к Appium {#appium-connection-issues}

1. Убедитесь, что Appium запущен: `curl http://localhost:4723/status`
2. Проверьте, что `appiumConfig` в `start_session` соответствует настройкам сервера Appium
3. Убедитесь, что брандмауэр разрешает подключения к порту Appium

### Сессия не запускается {#session-wont-start}

1. **Браузер:** убедитесь, что целевой браузер установлен
2. **iOS:** убедитесь, что Xcode и симуляторы доступны
3. **Android:** проверьте `ANDROID_HOME` и что эмулятор запущен
4. Изучите журналы сервера Appium для получения подробных сообщений об ошибках

### Тайм-ауты сессии {#session-timeouts}

Если сессии завершаются по тайм-ауту во время отладки:
1. Увеличьте `newCommandTimeout` при запуске сессии
2. Используйте `noReset: true` для сохранения состояния между сессиями
3. Используйте `detach: true` при закрытии, чтобы приложение продолжало работать