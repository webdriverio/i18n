---
id: configuration
title: Конфігурація
description: "Налаштування MCP-сервера WebdriverIO, включно з параметрами сесії, браузера, мобільних пристроїв, хмарних провайдерів, виявлення елементів та Appium."
---

На цій сторінці описано всі параметри конфігурації MCP-сервера WebdriverIO.

## Конфігурація MCP-сервера {#mcp-server-configuration}

MCP-сервер налаштовується через конфігураційні файли або команди.

### Базова конфігурація {#basic-configuration}

Відредагуйте свій конфігураційний файл MCP (наприклад, `./.mcp.json`) і додайте таке:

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

## Змінні середовища {#environment-variables}

Сервер зчитує ці змінні із середовища, яке його запускає.

| Змінна                  | За замовчуванням | Опис                                                                                                                                                                                                                                                                                         |
| ----------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WDIO_MCP_TOOLS`        | не задано     | Встановіть `all`, щоб показувати всі інструменти з самого запуску. За замовчуванням інструменти, які не стосуються платформи поточної сесії, а також інструменти з необов'язкових груп, залишаються прихованими, доки не запуститься відповідна сесія або клієнт не викличе `enable_tools`. Використовуйте `all` для клієнтів, які ігнорують зміни списку інструментів. |
| `WDIO_MCP_NETWORK_LOGS` | `none`        | Значення `networkLogs` за замовчуванням для `start_session`: `none`, `failures` або `all`. Аргумент `networkLogs` у виклику перевизначає його. Недійсне значення призводить до помилки запуску сервера.                                                                                       |
| `WDIO_MCP_CACHE_DIR`    | `~/.wdio-mcp` | Каталог для кешованого корпусу документації WebdriverIO, який використовується `query_docs` та ресурсами `wdio://docs/*`.                                                                                                                                                                    |
| `APPIUM_URL`            | `127.0.0.1`   | Ім'я хоста локального сервера Appium, без схеми.                                                                                                                                                                                                                                             |
| `APPIUM_URL_PORT`       | `4723`        | Порт локального сервера Appium.                                                                                                                                                                                                                                                              |
| `APPIUM_PATH`           | `/`           | Базовий шлях локального сервера Appium.                                                                                                                                                                                                                                                      |
| `APPIUM_PROTOCOL`       | `http`        | Протокол локального сервера Appium.                                                                                                                                                                                                                                                          |

`appiumConfig` у `start_session` перевизначає значення `APPIUM_*` для цієї сесії.

## Параметри сесії {#session-options}

Усі параметри сесії передаються інструменту `start_session`. Існує єдиний уніфікований інструмент для браузерних і мобільних сесій; параметр `platform` визначає тип сесії.

### Загальні параметри {#common-options}

#### `platform` {#platform}

<Option type={`"browser" | "electron" | "ios" | "android"`} required="Так">

Платформа для автоматизації. Див. [Параметри сесії Electron](#electron-session-options) для `"electron"`.

</Option>
#### `provider` {#provider}

<Option type={`"local" | "browserstack" | "saucelabs" | "testmu" | "testingbot" | "digitalai" | "external"`} default={`"local"`} required="Ні">

Де запускається сесія. Використовуйте назву хмарного провайдера для віддалених пристроїв; кожен із них потребує власних змінних середовища. Використовуйте `external` для будь-якої кінцевої точки W3C WebDriver. Докладніше див. [Хмарні провайдери](./cloud-providers).

</Option>
## Параметри браузерної сесії {#browser-session-options}

Параметри для сесій `platform: "browser"`.

### `browser` {#browser}

<Option type={`"chrome" | "firefox" | "edge" | "safari"`} required="Так (для платформи browser)">

Браузер для запуску.

</Option>
### `browserVersion` {#browserversion}

<Option type="string" default={`"latest"`} required="Ні">

Версія браузера. Лише для хмарних провайдерів (за замовчуванням: latest).

</Option>
### `os` / `osVersion` {#os--osversion}

<Option type="string" required="Ні">

Операційна система для браузерних сесій хмарних провайдерів. Значення є нативними для провайдера і передаються без змін; див. [Значення операційних систем](./cloud-providers#operating-system-values).

</Option>
### `headless` {#headless}

<Option type="boolean" default="true" required="Ні">

Запуск браузера в headless-режимі (без видимого вікна). Встановіть `false`, щоб бачити браузер.

</Option>
### `windowWidth` {#windowwidth}

<Option type="number" default="1280" required="Ні">

-   **Діапазон:** `400` - `3840`

Початкова ширина вікна браузера в пікселях.

</Option>
### `windowHeight` {#windowheight}

<Option type="number" default="800" required="Ні">

-   **Діапазон:** `400` - `2160`

Початкова висота вікна браузера в пікселях.

</Option>
### `navigationUrl` {#navigationurl}

<Option type="string" required="Ні">

URL, на який потрібно перейти одразу після запуску браузера. Ефективніше, ніж окремо викликати `start_session`, а потім `navigate`.

</Option>
### `attach` {#attach}

<Option type="boolean" default="false" required="Ні">

Під'єднатися до наявного екземпляра Chrome замість запуску нового. Використовуйте після `launch_chrome` для під'єднання через CDP.

</Option>
### `attachConfig` {#attachconfig}

<Option type={`{ port?: number; host?: string }`} default={`{ port: 9222, host: "localhost" }`} required="Ні">

Конфігурація з'єднання для віддаленого налагодження Chrome. Застосовується лише при `attach: true`.

</Option>
## Параметри мобільної сесії {#mobile-session-options}

Параметри для сесій `platform: "ios"` або `platform: "android"`.

### `deviceName` {#devicename}

<Option type="string" required="Так (для мобільних платформ)">

Назва пристрою, симулятора або емулятора.

**Приклади:**
-   Симулятор iOS: `"iPhone 16"`, `"iPad Air (5th generation)"`
-   Емулятор Android: `"Pixel 7"`, `"Nexus 5X"`
-   Реальний пристрій: назва пристрою, як вона відображається у вашій системі

</Option>
### `platformVersion` {#platformversion}

<Option type="string" required="Ні">

Версія ОС пристрою/симулятора/емулятора (наприклад, `"18.0"` для iOS, `"14"` для Android).

</Option>
### `automationName` {#automationname}

<Option type={`"XCUITest" | "UiAutomator2"`} required="Ні">

Драйвер автоматизації. За замовчуванням `XCUITest` для iOS і `UiAutomator2` для Android.

</Option>
### `udid` {#udid}

<Option type="string" required="Ні (обов'язково для реальних пристроїв iOS)">

Унікальний ідентифікатор пристрою (Unique Device Identifier). Обов'язковий для реальних пристроїв iOS (ідентифікатор із 40 символів).

**Як знайти UDID:**
-   **iOS:** Під'єднайте пристрій, відкрийте Finder, натисніть на пристрій → Серійний номер (натисніть, щоб показати UDID)
-   **Android:** Виконайте `adb devices` у терміналі

</Option>
### `appPath` {#apppath}

<Option type="string" required="Ні">

Шлях до файлу застосунку для встановлення та запуску.

**Підтримувані формати:**
-   Симулятор iOS: каталог `.app`
-   Реальний пристрій iOS: файл `.ipa`
-   Android: файл `.apk`

Потрібно вказати або `appPath`, або `noReset: true` для під'єднання до вже запущеного застосунку.

</Option>
### `app` {#app}

<Option type="string" required="Ні">

URL застосунку хмарного провайдера (`bs://...` для BrowserStack, `storage:filename=` для Sauce Labs, `lt://...` для TestMu, app_url для TestingBot, `cloud:<name>` для Digital.ai) або `customId`. Використовується замість `appPath` для хмарних мобільних сесій.

</Option>
### `appWaitActivity` {#appwaitactivity}

<Option type="string" required="Ні (лише Android)">

Activity, на яку слід очікувати під час запуску застосунку. Якщо не вказано, використовується головна/стартова activity застосунку.

**Приклад:** `"com.example.app.MainActivity"`

</Option>
### Параметри стану сесії {#session-state-options}

#### `noReset` {#noreset}

<Option type="boolean" required="Ні">

Зберігати стан застосунку між сесіями. Коли `true`:
-   Дані застосунку зберігаються (стан входу, налаштування тощо)
-   Сесія буде **від'єднана** замість закриття (застосунок продовжує працювати)
-   Можна використовувати без `appPath` для під'єднання до вже запущеного застосунку

</Option>
#### `fullReset` {#fullreset}

<Option type="boolean" required="Ні">

Повністю скинути застосунок перед сесією:
-   iOS: видаляє та повторно встановлює застосунок
-   Android: очищає дані та кеш застосунку

Встановіть `fullReset: false` разом із `noReset: true`, щоб повністю зберегти стан застосунку.

</Option>
### Тайм-аут сесії {#session-timeout}

#### `newCommandTimeout` {#newcommandtimeout}

<Option type="number" default="300" required="Ні">

Скільки часу (у секундах) Appium чекатиме на нову команду, перш ніж завершити сесію. Збільште для триваліших сесій налагодження.

</Option>
### Автоматична обробка {#automatic-handling}

#### `autoGrantPermissions` {#autograntpermissions}

<Option type="boolean" default="true" required="Ні">

Автоматично надавати дозволи застосунку під час встановлення/запуску (камера, мікрофон, геолокація тощо).

:::note Лише Android
Цей параметр переважно стосується Android. Дозволи iOS потрібно обробляти інакше через системні обмеження.
:::

</Option>
#### `autoAcceptAlerts` {#autoacceptalerts}

<Option type="boolean" default="true" required="Ні">

Автоматично приймати системні сповіщення (діалоги) під час автоматизації («Дозволити сповіщення?» тощо).

</Option>
#### `autoDismissAlerts` {#autodismissalerts}

<Option type="boolean" default="false" required="Ні">

Відхиляти системні сповіщення замість їх прийняття. Має пріоритет над `autoAcceptAlerts`, коли `true`.

</Option>
### Під'єднання до сервера Appium {#appium-server-connection}

Перевизначте з'єднання із сервером Appium для окремої сесії за допомогою `appiumConfig`:

```js
start_session({
  platform: "ios",
  deviceName: "iPhone 16",
  appPath: "/path/to/app.app",
  appiumConfig: { host: "192.168.1.100", port: 4724, path: "/wd/hub" }
})
```

#### `appiumConfig` {#appiumconfig}

<Option type={`{ host?: string; port?: number; path?: string; protocol?: string }`} required="Ні">

З'єднання із сервером Appium. За замовчуванням використовуються змінні середовища `APPIUM_*` або `{ host: "127.0.0.1", port: 4723, path: "/" }`, якщо вони не задані.

</Option>
## Параметри сесії Electron {#electron-session-options}

Параметри для сесій `platform: "electron"`. Electron працює лише локально (`provider: "local"`), і сервер керує його життєвим циклом: до сесій Electron не можна під'єднатися, і `close_session` не може їх від'єднати.

Вкажіть сесії застосунок за допомогою `electronRootDir` або `capabilities`, що містять `wdio:electronServiceOptions` з `appBinaryPath` чи `appEntryPoint`.

### `electronRootDir` {#electronrootdir}

<Option type="string" required="За умови">

Корінь проєкту, який використовується для пошуку конфігурації Electron Builder або Forge. Обов'язковий, якщо `capabilities` не задає `wdio:electronServiceOptions` з `appBinaryPath` або `appEntryPoint`.

</Option>
### `electronDeeplinkScheme` {#electrondeeplinkscheme}

<Option type="string" required="Ні">

URI-схема без двокрапки (наприклад, `myapp`), яку використовує `trigger_electron_deeplink`. Зберігається в нижньому регістрі.

</Option>
## Параметри хмарних провайдерів {#cloud-provider-options}

### Облікові дані {#credentials}

Кожен хмарний провайдер потребує власних змінних середовища:

| Провайдер    | Змінна імені користувача     | Змінна ключа доступу      |
| ------------ | ---------------------------- | ------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (хост) | `DIGITALAI_ACCESS_KEY`    |

Задайте їх перед запуском MCP-сервера.

### `region` {#region}

<Option type={`"us-west-1" | "eu-central-1" | "apac-southeast-1"`} default={`"eu-central-1"`} required="Ні">

Регіон дата-центру Sauce Labs. Ігнорується для інших провайдерів.

</Option>
### `tunnel` {#tunnel}

<Option type={`boolean | "external"`} default="false" required="Ні">

Увімкнути маршрутизацію через локальний тунель для сесій хмарних провайдерів (доступ до localhost, staging-середовищ, внутрішніх сервісів). Тунелі запускають лише BrowserStack, Sauce Labs, TestMu і TestingBot; Digital.ai не підтримує тунелі, тому для нього цей прапорець не діє.

-   `true` — автоматично запускати тунель перед сесією та зупиняти його під час закриття
-   `"external"` — тунель уже запущено ззовні; встановлюються лише відповідні прапорці провайдера

Перш ніж використовувати `true`, прочитайте ресурс local-binary провайдера (`wdio://browserstack/local-binary`, `wdio://saucelabs/local-binary`, `wdio://testmu/local-binary` або `wdio://testingbot/local-binary`), щоб отримати інструкції з налаштування для вашої ОС та архітектури.

</Option>
### `tunnelName` {#tunnelname}

<Option type="string" required="Ні">

Ім'я-ідентифікатор тунелю. Обов'язкове при `tunnel: "external"` для відповідності запущеному тунелю. При `tunnel: true` унікальне ім'я генерується автоматично, якщо його не вказано.

</Option>
### `reporting` {#reporting}

<Option type={`{ project?: string; build?: string; session?: string }`} required="Ні">

Мітки сесії хмарного провайдера, що відображаються на панелі провайдера. Працює однаково для BrowserStack, Sauce Labs, TestMu і TestingBot. Digital.ai використовує мітку сесії, або мітку проєкту, якщо першу не задано, як назву тесту; `build` не надсилається.

</Option>
### `trace` {#trace}

<Option type="boolean" default="false" required="Ні">

Увімкнути запис трасування. Коли сесія закривається або її замінює подальший виклик `start_session`, сервер записує сумісний із Playwright zip-архів у `.trace/` в робочому каталозі з назвою `<timestamp>-<id8>.zip`. `<timestamp>` — це час у форматі ISO, де `:` і `.` замінено на `-`, а `<id8>` — перші вісім символів ID сесії. Див. [Перегляд трасувань](#viewing-traces).

</Option>
## Параметри виявлення елементів {#element-detection-options}

Параметри для інструмента `get_elements`.

### `inViewportOnly` {#inviewportonly}

<Option type="boolean" default="false" required="Ні">

Повертати лише елементи, видимі в поточній області перегляду. Встановіть `true`, щоб зменшити кількість результатів на довгих сторінках.

</Option>
### `includeContainers` {#includecontainers}

<Option type="boolean" default="false" required="Ні">

Включати до результатів елементи-контейнери/елементи макета:

**Контейнери Android:** `ViewGroup`, `FrameLayout`, `LinearLayout`, `RelativeLayout`, `ConstraintLayout`, `ScrollView`, `RecyclerView`

**Контейнери iOS:** `View`, `StackView`, `CollectionView`, `ScrollView`, `TableView`

</Option>
### `includeBounds` {#includebounds}

<Option type="boolean" default="false" required="Ні">

Включати до відповіді координати обмежувальної рамки елемента (x, y, width, height).

</Option>
### Пагінація {#pagination}

#### `limit` {#limit}

<Option type="number" default="0 (без обмежень)" required="Ні">

Максимальна кількість елементів для повернення.

</Option>
#### `offset` {#offset}

<Option type="number" default="0" required="Ні">

Кількість елементів, які потрібно пропустити перед поверненням результатів.

**Приклад:** Отримати елементи 21–40:
```text
Get elements with limit 20 and offset 20
```

</Option>
## Параметри дерева доступності {#accessibility-tree-options}

Параметри для інструмента `get_accessibility_tree`, який доступний лише для сесій Electron. Браузери використовують `snapshot`.

### `limit` {#limit-1}

<Option type="number" default="0 (без обмежень)" required="Ні">

Максимальна кількість вузлів для повернення.

</Option>
### `offset` {#offset-1}

<Option type="number" default="0" required="Ні">

Кількість вузлів, які потрібно пропустити для пагінації.

</Option>
### `roles` {#roles}

<Option type="string[]" default="Усі ролі" required="Ні">

Фільтрувати за конкретними ролями доступності.

**Поширені ролі:** `button`, `link`, `textbox`, `checkbox`, `radio`, `heading`, `img`, `listitem`

**Приклад:** Отримати лише кнопки та посилання:
```text
Get accessibility tree filtered to button and link roles
```

</Option>
## Знімок екрана {#screenshot}

Інструмент `get_screenshot` не приймає параметрів. Знімки екрана обробляються автоматично:

| Оптимізація          | Значення | Опис                                                        |
| -------------------- | -------- | ----------------------------------------------------------- |
| Макс. розмір сторони | 2000px   | Зображення, більші за 2000px, зменшуються                   |
| Макс. розмір файлу   | 1MB      | Зображення стискаються, щоб не перевищувати 1MB             |
| Формат               | PNG/JPEG | PNG з максимальним стисненням; JPEG, якщо потрібно для розміру |

## Перегляд трасувань {#viewing-traces}

`wdio-show-trace` — це виконуваний файл (bin) пакета `@wdio/mcp`. Він роздає один zip-архів трасування на локальному порту та відкриває його в переглядачі трасувань на [player.vibium.dev](https://player.vibium.dev).

```sh
# Newest zip in ./.trace
npx -p @wdio/mcp wdio-show-trace

# A specific zip
npx -p @wdio/mcp wdio-show-trace path/to/trace.zip
```

Без вказаного шляху відкривається найновіший `.zip` у `./.trace` за часом модифікації. Натисніть Ctrl+C, щоб зупинити сервер.

## Поведінка сесій {#session-behavior}

### Типи сесій {#session-types}

| Тип        | Опис                      | Автоматичне від'єднання                          |
| ---------- | ------------------------- | ------------------------------------------------ |
| `browser`  | Браузерна сесія           | Ні                                               |
| `electron` | Сесія застосунку Electron | Ні                                               |
| `ios`      | Сесія застосунку iOS      | Так (якщо `noReset: true` або немає `appPath`)   |
| `android`  | Сесія застосунку Android  | Так (якщо `noReset: true` або немає `appPath`)   |

### Іменовані сесії {#named-sessions}

Сервер може запускати кілька сесій одночасно. Кожна сесія має ID сесії, а також може мати ім'я.

-   Задайте сесії `name` у `start_session` або `attach_session`. Імена мають бути унікальними серед активних сесій.
-   `onExisting: "close"` (за замовчуванням) замінює активну сесію. `onExisting: "keep"` залишає наявні сесії запущеними. Збережена сесія не стає сесією за замовчуванням, якщо така вже існує, тож звертайтеся до неї за ім'ям.
-   Передайте `session` (ім'я або ID сесії) будь-якому інструменту, щоб спрямувати його на цю сесію. Без цього інструмент діє на сесію за замовчуванням.
-   Результати спрямованого виклику, або будь-якого виклику, коли активна більш ніж одна сесія, починаються з `[session: <name> (<id8>)]`. Безіменні сесії показують `[session: <id8>]`.
-   Інструмент, який не стосується платформи сесії, повертає помилку для цієї сесії.
-   Імена існують лише доки працює процес сервера.

```js
start_session({ name: "shop", platform: "browser", browser: "chrome", navigationUrl: "https://example.com" })
start_session({ name: "admin", onExisting: "keep", platform: "browser", browser: "firefox" })
snapshot({ session: "admin" })
```

### Від'єднання чи закриття {#detach-vs-close}

| Дія                  | `detach: false` (Закриття)        | `detach: true` (Від'єднання)                     |
| -------------------- | --------------------------------- | ------------------------------------------------ |
| Браузер              | Повністю закриває браузер         | Браузер продовжує працювати, WebDriver від'єднується |
| Мобільний застосунок | Завершує застосунок               | Застосунок продовжує працювати в поточному стані |
| Сценарій використання | Чистий старт для наступної сесії | Збереження стану, ручна перевірка                |

## Міркування щодо продуктивності {#performance-considerations}

### Автоматизація браузера {#browser-automation}

-   **Headless-режим** швидший, але не рендерить візуальні елементи
-   **Менші розміри вікна** скорочують час створення знімків екрана
-   **Виявлення елементів** оптимізовано завдяки одному виконанню скрипта
-   **Оптимізація знімків екрана** утримує зображення в межах 1MB для ефективної обробки

### Мобільна автоматизація {#mobile-automation}

-   **Парсинг XML-коду сторінки** використовує лише 2 HTTP-виклики (проти 600+ для традиційних запитів елементів)
-   **Селектори Accessibility ID** найшвидші та найнадійніші
-   **Селектори XPath** найповільніші; використовуйте лише в крайньому разі
-   **Пагінація** (`limit` і `offset`) зменшує використання токенів для екранів із великою кількістю елементів

### Поради щодо використання токенів {#token-usage-tips}

| Налаштування               | Вплив                                                     |
| -------------------------- | --------------------------------------------------------- |
| `inViewportOnly: true`     | Відфільтровує елементи поза екраном, зменшуючи розмір відповіді |
| `includeContainers: false` | Виключає елементи макета (ViewGroup тощо)                 |
| `includeBounds: false`     | Пропускає дані x/y/width/height                           |
| `limit` з пагінацією       | Обробка елементів пакетами, а не всіх одночасно           |

## Налаштування сервера Appium {#appium-server-setup}

Перш ніж використовувати мобільну автоматизацію, переконайтеся, що Appium правильно налаштовано.

### Базове налаштування {#basic-setup}

```sh
# Встановіть Appium глобально
npm install -g appium

# Встановіть драйвери
appium driver install xcuitest    # iOS
appium driver install uiautomator2  # Android

# Запустіть сервер
appium
```

### Власна конфігурація сервера {#custom-server-configuration}

```sh
# Запуск із власним хостом і портом
appium --address 0.0.0.0 --port 4724

# Запуск із журналюванням
appium --log-level debug

# Запуск із певним базовим шляхом
appium --base-path /wd/hub
```

### Перевірка встановлення {#verify-installation}

```sh
# Перевірте встановлені драйвери
appium driver list --installed

# Перевірте версію Appium
appium --version

# Перевірте з'єднання
curl http://localhost:4723/status
```

## Усунення проблем із конфігурацією {#troubleshooting-configuration}

### MCP-сервер не запускається {#mcp-server-not-starting}

1. Переконайтеся, що npm/npx встановлено: `npm --version`
2. Спробуйте запустити вручну: `npx @wdio/mcp`
3. Перевірте журнали вашого середовища на наявність помилок

### Проблеми з під'єднанням до Appium {#appium-connection-issues}

1. Переконайтеся, що Appium запущено: `curl http://localhost:4723/status`
2. Перевірте, чи `appiumConfig` у `start_session` відповідає налаштуванням сервера Appium
3. Переконайтеся, що брандмауер дозволяє з'єднання на порту Appium

### Сесія не запускається {#session-wont-start}

1. **Браузер:** переконайтеся, що цільовий браузер встановлено
2. **iOS:** перевірте, чи доступні Xcode та симулятори
3. **Android:** перевірте `ANDROID_HOME` і чи запущено емулятор
4. Перегляньте журнали сервера Appium для отримання детальних повідомлень про помилки

### Тайм-аути сесій {#session-timeouts}

Якщо під час налагодження сесії завершуються через тайм-аут:
1. Збільште `newCommandTimeout` під час запуску сесії
2. Використовуйте `noReset: true`, щоб зберігати стан між сесіями
3. Використовуйте `detach: true` під час закриття, щоб застосунок продовжував працювати