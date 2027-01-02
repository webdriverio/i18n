---
id: capabilities
title: Можливості
description: "Визначайте можливості (capabilities), щоб обрати браузер або мобільне середовище для запуску ваших тестів, включно з користувацькими можливостями постачальників та особливими випадками використання."
---

Можливість (capability) — це визначення для віддаленого інтерфейсу. Вона допомагає WebdriverIO зрозуміти, в якому браузері або мобільному середовищі ви хочете запускати свої тести. Можливості менш важливі під час локальної розробки тестів, оскільки здебільшого ви запускаєте їх на одному віддаленому інтерфейсі, але стають важливішими під час запуску великого набору інтеграційних тестів у CI/CD.

:::info

Формат об'єкта можливостей чітко визначений [специфікацією WebDriver](https://w3c.github.io/webdriver/#capabilities). Тестраннер WebdriverIO завершиться з помилкою на ранньому етапі, якщо визначені користувачем можливості не відповідають цій специфікації.

:::

## Користувацькі можливості {#custom-capabilities}

Хоча кількість фіксовано визначених можливостей дуже мала, кожен може надавати та приймати користувацькі можливості, специфічні для драйвера автоматизації або віддаленого інтерфейсу:

### Розширення можливостей для конкретних браузерів {#browser-specific-capability-extensions}

- `goog:chromeOptions`: розширення [Chromedriver](https://chromedriver.chromium.org/capabilities), застосовні лише для тестування в Chrome
- `moz:firefoxOptions`: розширення [Geckodriver](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html), застосовні лише для тестування у Firefox
- `ms:edgeOptions`: [EdgeOptions](https://learn.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options) для визначення середовища під час використання EdgeDriver для тестування Chromium Edge

### Розширення можливостей хмарних постачальників {#cloud-vendor-capability-extensions}

- `sauce:options`: [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#w3c-webdriver-browser-capabilities--optional)
- `bstack:options`: [BrowserStack](https://www.browserstack.com/docs/automate/selenium/organize-tests)
- `tb:options`: [TestingBot](https://testingbot.com/support/other/test-options)
- `LT:Options`: [TestMu AI (раніше LambdaTest)](https://www.testmuai.com/support/docs/javascript-with-selenium-running-javascript-automation-scripts-on-testmu-selenium-grid/?framework=webdriverio)
- та багато інших...

### Розширення можливостей рушіїв автоматизації {#automation-engine-capability-extensions}

- `appium:xxx`: [Appium](https://appium.io/docs/en/latest/guides/caps/)
- `selenoid:xxx`: [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)
- та багато інших...

### Можливості WebdriverIO для керування параметрами драйвера браузера {#webdriverio-capabilities-to-manage-browser-driver-options}

WebdriverIO самостійно встановлює та запускає драйвер браузера. WebdriverIO використовує користувацьку можливість, яка дозволяє передавати параметри драйверу.

#### `wdio:chromedriverOptions` {#wdiochromedriveroptions}

Специфічні параметри, що передаються в Chromedriver під час його запуску.

#### `wdio:geckodriverOptions` {#wdiogeckodriveroptions}

Специфічні параметри, що передаються в Geckodriver під час його запуску. Наприклад, `profileRoot` — це тека, в якій Geckodriver створює тимчасовий профіль Firefox. У Windows у GitHub Actions WebdriverIO встановлює його в `RUNNER_TEMP`; див. [Firefox на Windows-раннерах](githubactions#firefox-on-windows-runners).

#### `wdio:edgedriverOptions` {#wdioedgedriveroptions}

Специфічні параметри, що передаються в Edgedriver під час його запуску.

#### `wdio:safaridriverOptions` {#wdiosafaridriveroptions}

Специфічні параметри, що передаються в Safari під час його запуску.

#### `wdio:maxInstances` {#wdiomaxinstances}

<Option type="number">

Максимальна загальна кількість паралельно запущених воркерів для конкретного браузера/можливості. Має пріоритет над [maxInstances](configuration/#maxinstances) та [maxInstancesPerCapability](configuration/#maxinstancespercapability).

</Option>

#### `wdio:specs` {#wdiospecs}

<Option type="(String | String[])[]">

Визначає специфікації для виконання тестів для цього браузера/можливості. Те саме, що й [звичайний параметр конфігурації `specs`](configuration#specs), але специфічний для браузера/можливості. Має пріоритет над `specs`.

</Option>

#### `wdio:exclude` {#wdioexclude}

<Option type="String[]">

Виключає специфікації з виконання тестів для цього браузера/можливості. Те саме, що й [звичайний параметр конфігурації `exclude`](configuration#exclude), але специфічний для браузера/можливості. Виключення застосовується після глобального параметра конфігурації `exclude`.

</Option>

#### `wdio:enforceWebDriverClassic` {#wdioenforcewebdriverclassic}

<Option type="boolean">

За замовчуванням WebdriverIO намагається встановити сесію WebDriver Bidi. Якщо ви цього не бажаєте, ви можете встановити цей прапорець, щоб вимкнути таку поведінку.

Для Chrome на Android через Appium (драйвер UiAutomator2) WebdriverIO також встановлює `appium:chromedriverForwardBiDi: true`, щоб Appium передавав WebDriver Bidi далі до Chromedriver. Для цього потрібні Appium 3.9.0 або новіший та UiAutomator2 8.7.3 або новіший. Якщо сервер WebDriver Bidi браузерної сесії Appium не може виконувати команди браузера (наприклад, зі старішими версіями), WebdriverIO продовжує сесію з WebDriver Classic і виводить попередження в лог.

</Option>

#### `wdio:experimentalBiDiCommands` {#wdioexperimentalbidicommands}

<Option type="boolean" default="false">

У сесії WebDriver BiDi виконує команди елементів та команди браузера, як-от `getTitle`, `getUrl`, `refresh` і `takeScreenshot`, через WebDriver BiDi замість WebDriver Classic. Необхідно для [паралельних тестів у файлі специфікації](./ParallelTests.md). Експериментально: це змінює поведінку деяких команд у кожному тесті, наприклад `addValue` і `clearValue` генерують синтетичні DOM-події, а `click` надсилається через Actions API. Див. [Зміни поведінки команд елементів BiDi](./ParallelTests.md#behavior-changes-of-the-bidi-element-commands).

```ts
{
    browserName: 'chrome',
    'wdio:experimentalBiDiCommands': true
}
```

Chrome та Edge версій від 137 до 156 сповільнюються після кожного великого повідомлення BiDi, наприклад знімка екрана ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). Використовуйте Chrome 157 або Edge 158 і новіші.

</Option>

#### `wdio:electronVersion` {#wdioelectronversion}

<Option type="string">

Завантажує Chromedriver, що постачається з цим релізом Electron, замість драйвера з Chrome for Testing, для тестування застосунку Electron, вказаного як `goog:chromeOptions.binary`. Якщо також встановлено `browserVersion`, WebdriverIO натомість використовує Chromedriver для цієї версії, коли реліз Electron неможливо завантажити або встановлено `CHROMEDRIVER_CDNURL`. Нічні версії беруться з [electron/nightlies](https://github.com/electron/nightlies/releases). Сервіс Electron встановлює це значення за вас на основі версії Electron застосунку.

```ts
{
    browserName: 'chrome',
    'wdio:electronVersion': '33.2.1',
    // a BiDi session replaces the app's window with `data:,`
    'wdio:enforceWebDriverClassic': true,
    'goog:chromeOptions': {
        binary: './out/my-app-darwin-arm64/my-app.app/Contents/MacOS/my-app'
    }
}
```

</Option>

#### Використання Chromium від Playwright {#use-playwrights-chromium}

Якщо встановлено `playwright-core` і завантажено його браузер (`npx playwright-core install chromium`), вкажіть як бінарний файл Chrome той Chromium, який встановив Playwright:

```ts
import { chromium } from 'playwright-core'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': { binary: chromium.executablePath() }
    }]
}
```

Це застосовується лише тоді, коли WebdriverIO запускає драйвер браузера локально.

У Windows WebdriverIO не може прочитати версію цього бінарного файлу, тому обирає Chromedriver для встановленого у вас Chrome, якщо він є, інакше — останню стабільну версію. Встановіть `browserVersion` на версію, яку виводить `npx playwright-core install --dry-run chromium`, наприклад `browserVersion: '160.0.8195.19'`, щоб отримати відповідний Chromedriver.

#### Загальні параметри драйверів {#common-driver-options}

Хоча всі драйвери пропонують різні параметри конфігурації, є деякі загальні, які WebdriverIO розуміє та використовує для налаштування вашого драйвера або браузера:

##### `cacheDir` {#cachedir}

<Option type="string" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

Шлях до кореня каталогу кешу. Цей каталог використовується для зберігання всіх драйверів, завантажених під час спроби запустити сесію.

</Option>

##### `binary` {#binary}

<Option type="string">

Шлях до користувацького бінарного файлу драйвера. Якщо його встановлено, WebdriverIO не намагатиметься завантажити драйвер, а використовуватиме той, що вказаний за цим шляхом. Переконайтеся, що драйвер сумісний з браузером, який ви використовуєте.

Ви можете вказати цей шлях через змінні середовища `CHROMEDRIVER_PATH`, `GECKODRIVER_PATH` або `EDGEDRIVER_PATH`.

</Option>
:::caution

Якщо встановлено `binary` драйвера, WebdriverIO не намагатиметься завантажити драйвер, а використовуватиме той, що вказаний за цим шляхом. Переконайтеся, що драйвер сумісний з браузером, який ви використовуєте.

:::

#### Користувацький хост для завантаження драйверів {#custom-driver-download-host}

Якщо публічні CDN драйверів недоступні з вашого середовища, наприклад тому, що ви запускаєте тести за корпоративним проксі або дзеркалите драйвери у внутрішньому реєстрі артефактів, ви можете спрямувати завантаження на користувацький хост за допомогою таких змінних середовища:

- Chrome: `CHROMEDRIVER_CDNURL`, за замовчуванням `https://storage.googleapis.com/chrome-for-testing-public`
- Microsoft Edge: `EDGEDRIVER_CDNURL`, за замовчуванням `https://msedgedriver.microsoft.com`

Очікується, що дзеркало надаватиме архіви драйверів за тими самими шляхами, що й оригінальний CDN, наприклад для Chrome:

```sh
CHROMEDRIVER_CDNURL=https://artifactory.company.com/chrome-for-testing npx wdio run wdio.conf.js
```

що визначає адресу драйвера як `https://artifactory.company.com/chrome-for-testing/<buildId>/<platform>/chromedriver-<platform>.zip`, де `<platform>` — одне з `linux64`, `linux-arm64`, `mac-x64`, `mac-arm64`, `win32` або `win64`, наприклад `.../140.0.7339.207/mac-arm64/chromedriver-mac-arm64.zip`.

:::info Повністю офлайн-середовища

Ці змінні перенаправляють лише завантаження драйвера. Щоб WebdriverIO взагалі не звертався до публічного інтернету, мають бути виконані ще чотири умови:

- **Браузер має бути доступний локально.** Якщо WebdriverIO не може знайти встановлений Chrome або Firefox, він також завантажує браузер, і це завантаження не враховує ці змінні. Або встановіть браузер на машину, або вкажіть WebdriverIO шлях до нього через `goog:chromeOptions.binary` / `moz:firefoxOptions.binary`.
- **Використовуйте повний номер версії.** Якщо `browserVersion` не вказано, WebdriverIO зчитує точну версію з локального браузера, і пошук версії не потрібен. Якщо ж ви його вказуєте, використовуйте повну версію з чотирьох частин, наприклад `140.0.7339.207`. Канал випуску (`stable`), віха (`140`) або часткова версія (`140.0.7339`) потребують пошуку версії через публічний ендпоінт Google, який не можна перенаправити.
- **Chromedriver має надходити з Chrome for Testing.** Для Chrome, старішого за `153.0.8001.0`, на Linux ARM64, а також з `wdio:electronVersion`, але без `browserVersion`, Chromedriver завантажується з релізів Electron на GitHub, які ці змінні не перенаправляють.
- **Переконайтеся, що дзеркало дійсно містить потрібну вам версію.** Якщо драйвер неможливо отримати з вашого хоста — тому що версію не віддзеркалено, а так само тому, що URL неправильний або облікові дані відхилено, — WebdriverIO виводить попередження, а потім шукає найближчу відому робочу версію, що знову звертається до публічного ендпоінту. Перевірте в попередженні, до якого хоста була спроба звернення, якщо запуск несподівано виходить в інтернет або обирає версію, яку ви не запитували.

:::

#### Параметри драйверів для конкретних браузерів {#browser-specific-driver-options}

Щоб передати параметри драйверу, ви можете використовувати такі користувацькі можливості:

- Chrome або Chromium: `wdio:chromedriverOptions`
- Firefox: `wdio:geckodriverOptions`
- Microsoft Egde: `wdio:edgedriverOptions`
- Safari: `wdio:safaridriverOptions`

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'wdio:chromedriverOptions', value: 'chrome'},
    {label: 'wdio:geckodriverOptions', value: 'firefox'},
    {label: 'wdio:edgedriverOptions', value: 'msedge'},
    {label: 'wdio:safaridriverOptions', value: 'safari'},
  ]
}>
<TabItem value="chrome">

##### adbPort {#adbport}

<Option type="number">

Порт, на якому має працювати драйвер ADB.

Приклад: `9515`

</Option>

##### urlBase {#urlbase}

<Option type="string">

Базовий префікс шляху URL для команд, наприклад `wd/url`.

Приклад: `/`

</Option>

##### logPath {#logpath}

<Option type="string">

Записувати лог сервера у файл замість stderr, підвищує рівень логування до `INFO`

</Option>

##### logLevel {#loglevel}

<Option type="string">

Встановити рівень логування. Можливі варіанти: `ALL`, `DEBUG`, `INFO`, `WARNING`, `SEVERE`, `OFF`.

</Option>

##### verbose {#verbose}

<Option type="boolean">

Детальне логування (еквівалентно `--log-level=ALL`)

</Option>

##### silent {#silent}

<Option type="boolean">

Нічого не логувати (еквівалентно `--log-level=OFF`)

</Option>

##### appendLog {#appendlog}

<Option type="boolean">

Дописувати до файлу логу замість його перезапису.

</Option>

##### replayable {#replayable}

<Option type="boolean">

Детальне логування без обрізання довгих рядків, щоб лог можна було відтворити (експериментально).

</Option>

##### readableTimestamp {#readabletimestamp}

<Option type="boolean">

Додавати до логу зручні для читання часові мітки.

</Option>

##### enableChromeLogs {#enablechromelogs}

<Option type="boolean">

Показувати логи з браузера (перевизначає інші параметри логування).

</Option>

##### bidiMapperPath {#bidimapperpath}

<Option type="string">

Користувацький шлях до bidi mapper.

</Option>

##### allowedIps {#allowedips}

<Option type="string[]" default="['']">

Розділений комами список дозволених віддалених IP-адрес, яким дозволено підключатися до EdgeDriver.

</Option>

##### allowedOrigins {#allowedorigins}

<Option type="string[]" default="['*']">

Розділений комами список дозволених джерел запитів (origins), яким дозволено підключатися до EdgeDriver. Використання `*` для дозволу будь-якого джерела є небезпечним!

</Option>

##### spawnOpts {#spawnopts}

<Option type="SpawnOptionsWithoutStdio | SpawnOptionsWithStdioTuple<StdioOption, StdioOption, StdioOption>" default="undefined">

Параметри, що передаються в процес драйвера.

</Option>
</TabItem>
<TabItem value="firefox">

Усі параметри Geckodriver дивіться в офіційному [пакеті драйвера](https://github.com/webdriverio-community/node-geckodriver#options).

</TabItem>
<TabItem value="msedge">

Усі параметри Edgedriver дивіться в офіційному [пакеті драйвера](https://github.com/webdriverio-community/node-edgedriver#options).

</TabItem>
<TabItem value="safari">

Усі параметри Safaridriver дивіться в офіційному [пакеті драйвера](https://github.com/webdriverio-community/node-safaridriver#options).

</TabItem>
</Tabs>

## Спеціальні можливості для конкретних випадків використання {#special-capabilities-for-specific-use-cases}

Це список прикладів, які показують, які можливості потрібно застосувати для досягнення певного сценарію використання.

### Запуск браузера в headless-режимі {#run-browser-headless}

Запуск браузера в headless-режимі означає запуск екземпляра браузера без вікна чи інтерфейсу. Здебільшого це використовується в середовищах CI/CD, де немає дисплея. Щоб запустити браузер у headless-режимі, застосуйте такі можливості:

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'Chrome', value: 'chrome'},
    {label: 'Firefox', value: 'firefox'},
    {label: 'Microsoft Edge', value: 'msedge'},
    {label: 'Safari', value: 'safari'},
  ]
}>
<TabItem value="chrome">

```ts
{
    browserName: 'chrome',   // або 'chromium'
    'goog:chromeOptions': {
        args: ['headless', 'disable-gpu']
    }
}
```

</TabItem>
<TabItem value="firefox">

```ts
    browserName: 'firefox',
    'moz:firefoxOptions': {
        args: ['-headless']
    }
```

</TabItem>
<TabItem value="msedge">

```ts
    browserName: 'msedge',
    'ms:edgeOptions': {
        args: ['--headless']
    }
```

</TabItem>
<TabItem value="safari">

Схоже, що Safari [не підтримує](https://discussions.apple.com/thread/251837694) запуск у headless-режимі.

</TabItem>
</Tabs>

### Автоматизація різних каналів браузера {#automate-different-browser-channels}

Якщо ви хочете протестувати версію браузера, яка ще не випущена як стабільна, наприклад Chrome Canary, ви можете зробити це, налаштувавши можливості та вказавши браузер, який потрібно запустити, наприклад:

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'Chrome', value: 'chrome'},
    {label: 'Firefox', value: 'firefox'},
    {label: 'Microsoft Edge', value: 'msedge'},
    {label: 'Safari', value: 'safari'},
  ]
}>
<TabItem value="chrome">

Під час тестування в Chrome WebdriverIO автоматично завантажить потрібну версію браузера та драйвер на основі визначеного `browserVersion`, наприклад:

```ts
{
    browserName: 'chrome', // або 'chromium'
    browserVersion: '116' // або '116.0.5845.96', 'stable', 'dev', 'canary', 'beta' чи 'latest' (те саме, що 'canary')
}
```

Якщо ви хочете протестувати вручну завантажений браузер, ви можете вказати шлях до бінарного файлу браузера так:

```ts
{
    browserName: 'chrome',  // або 'chromium'
    'goog:chromeOptions': {
        binary: '/Applications/Google\ Chrome\ Canary.app/Contents/MacOS/Google\ Chrome\ Canary'
    }
}
```

Крім того, якщо ви хочете використовувати вручну завантажений драйвер, ви можете вказати шлях до бінарного файлу драйвера так:

```ts
{
    browserName: 'chrome', // або 'chromium'
    'wdio:chromedriverOptions': {
        binary: '/path/to/chromdriver'
    }
}
```

</TabItem>
<TabItem value="firefox">

Під час тестування у Firefox WebdriverIO автоматично завантажить потрібну версію браузера та драйвер на основі визначеного `browserVersion`, наприклад:

```ts
{
    browserName: 'firefox',
    browserVersion: '119.0a1' // або 'latest'
}
```

Якщо ви хочете протестувати вручну завантажену версію, ви можете вказати шлях до бінарного файлу браузера так:

```ts
{
    browserName: 'firefox',
    'moz:firefoxOptions': {
        binary: '/Applications/Firefox\ Nightly.app/Contents/MacOS/firefox'
    }
}
```

Крім того, якщо ви хочете використовувати вручну завантажений драйвер, ви можете вказати шлях до бінарного файлу драйвера так:

```ts
{
    browserName: 'firefox',
    'wdio:geckodriverOptions': {
        binary: '/path/to/geckodriver'
    }
}
```

</TabItem>
<TabItem value="msedge">

Під час тестування в Microsoft Edge переконайтеся, що на вашій машині встановлено потрібну версію браузера. Ви можете вказати WebdriverIO браузер для запуску так:

```ts
{
    browserName: 'msedge',
    'ms:edgeOptions': {
        binary: '/Applications/Microsoft\ Edge\ Canary.app/Contents/MacOS/Microsoft\ Edge\ Canary'
    }
}
```

WebdriverIO автоматично завантажить потрібну версію драйвера на основі визначеного `browserVersion`, наприклад:

```ts
{
    browserName: 'msedge',
    browserVersion: '109' // або '109.0.1467.0', 'stable', 'dev', 'canary', 'beta'
}
```

Крім того, якщо ви хочете використовувати вручну завантажений драйвер, ви можете вказати шлях до бінарного файлу драйвера так:

```ts
{
    browserName: 'msedge',
    'wdio:edgedriverOptions': {
        binary: '/path/to/msedgedriver'
    }
}
```

</TabItem>
<TabItem value="safari">

Під час тестування в Safari переконайтеся, що на вашій машині встановлено [Safari Technology Preview](https://developer.apple.com/safari/technology-preview/). Ви можете вказати WebdriverIO цю версію так:

```ts
{
    browserName: 'safari technology preview'
}
```

</TabItem>
</Tabs>

## Розширення користувацьких можливостей {#extend-custom-capabilities}

Якщо ви хочете визначити власний набір можливостей, щоб, наприклад, зберігати довільні дані для використання в тестах для цієї конкретної можливості, ви можете зробити це, наприклад, так:

```js title=wdio.conf.ts
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'custom:caps': {
            // користувацькі конфігурації
        }
    }]
}
```

Рекомендується дотримуватися [протоколу W3C](https://w3c.github.io/webdriver/#dfn-extension-capability) щодо іменування можливостей, який вимагає символу `:` (двокрапка), що позначає специфічний для реалізації простір імен. У своїх тестах ви можете отримати доступ до користувацької можливості, наприклад, так:

```ts
browser.capabilities['custom:caps']
```

Щоб забезпечити типобезпеку, ви можете розширити інтерфейс можливостей WebdriverIO так:

```ts
declare global {
    namespace WebdriverIO {
        interface Capabilities {
            'custom:caps': {
                // ...
            }
        }
    }
}
```