---
id: capabilities
title: Capabilities
description: "Задавайте capabilities, чтобы выбрать браузер или мобильное окружение для запуска тестов, включая пользовательские capabilities поставщиков и особые сценарии использования."
---

Capability — это определение удалённого интерфейса. Она помогает WebdriverIO понять, в каком браузере или мобильном окружении вы хотите запускать свои тесты. Capabilities не так важны при локальной разработке тестов, поскольку большую часть времени вы запускаете их на одном удалённом интерфейсе, но становятся гораздо важнее при запуске большого набора интеграционных тестов в CI/CD.

:::info

Формат объекта capability чётко определён [спецификацией WebDriver](https://w3c.github.io/webdriver/#capabilities). Тестраннер WebdriverIO завершится с ошибкой на раннем этапе, если заданные пользователем capabilities не соответствуют этой спецификации.

:::

## Пользовательские capabilities {#custom-capabilities}

Хотя количество фиксированно определённых capabilities очень мало, каждый может предоставлять и принимать пользовательские capabilities, специфичные для драйвера автоматизации или удалённого интерфейса:

### Расширения capabilities для конкретных браузеров {#browser-specific-capability-extensions}

- `goog:chromeOptions`: расширения [Chromedriver](https://chromedriver.chromium.org/capabilities), применимы только при тестировании в Chrome
- `moz:firefoxOptions`: расширения [Geckodriver](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html), применимы только при тестировании в Firefox
- `ms:edgeOptions`: [EdgeOptions](https://learn.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options) для указания окружения при использовании EdgeDriver для тестирования Chromium Edge

### Расширения capabilities облачных поставщиков {#cloud-vendor-capability-extensions}

- `sauce:options`: [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#w3c-webdriver-browser-capabilities--optional)
- `bstack:options`: [BrowserStack](https://www.browserstack.com/docs/automate/selenium/organize-tests)
- `tb:options`: [TestingBot](https://testingbot.com/support/other/test-options)
- `LT:Options`: [TestMu AI (ранее LambdaTest)](https://www.testmuai.com/support/docs/javascript-with-selenium-running-javascript-automation-scripts-on-testmu-selenium-grid/?framework=webdriverio)
- и многие другие...

### Расширения capabilities движков автоматизации {#automation-engine-capability-extensions}

- `appium:xxx`: [Appium](https://appium.io/docs/en/latest/guides/caps/)
- `selenoid:xxx`: [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)
- и многие другие...

### Capabilities WebdriverIO для управления параметрами драйвера браузера {#webdriverio-capabilities-to-manage-browser-driver-options}

WebdriverIO самостоятельно устанавливает и запускает драйвер браузера. WebdriverIO использует пользовательскую capability, которая позволяет передавать параметры драйверу.

#### `wdio:chromedriverOptions` {#wdiochromedriveroptions}

Специальные параметры, передаваемые в Chromedriver при его запуске.

#### `wdio:geckodriverOptions` {#wdiogeckodriveroptions}

Специальные параметры, передаваемые в Geckodriver при его запуске. Например, `profileRoot` — это папка, в которой Geckodriver создаёт временный профиль Firefox. В Windows в GitHub Actions WebdriverIO устанавливает для неё значение `RUNNER_TEMP`; см. [Firefox на Windows-раннерах](githubactions#firefox-on-windows-runners).

#### `wdio:edgedriverOptions` {#wdioedgedriveroptions}

Специальные параметры, передаваемые в Edgedriver при его запуске.

#### `wdio:safaridriverOptions` {#wdiosafaridriveroptions}

Специальные параметры, передаваемые в Safari при его запуске.

#### `wdio:maxInstances` {#wdiomaxinstances}

<Option type="number">

Максимальное общее количество параллельно работающих воркеров для конкретного браузера/capability. Имеет приоритет над [maxInstances](configuration/#maxinstances) и [maxInstancesPerCapability](configuration/#maxinstancespercapability).

</Option>

#### `wdio:specs` {#wdiospecs}

<Option type="(String | String[])[]">

Определяет спецификации для выполнения тестов в этом браузере/capability. То же самое, что и [обычный параметр конфигурации `specs`](configuration#specs), но специфичный для браузера/capability. Имеет приоритет над `specs`.

</Option>

#### `wdio:exclude` {#wdioexclude}

<Option type="String[]">

Исключает спецификации из выполнения тестов для этого браузера/capability. То же самое, что и [обычный параметр конфигурации `exclude`](configuration#exclude), но специфичный для браузера/capability. Исключение применяется после глобального параметра конфигурации `exclude`.

</Option>

#### `wdio:enforceWebDriverClassic` {#wdioenforcewebdriverclassic}

<Option type="boolean">

По умолчанию WebdriverIO пытается установить сессию WebDriver Bidi. Если вы этого не хотите, установите этот флаг, чтобы отключить такое поведение.

Для Chrome на Android через Appium (драйвер UiAutomator2) WebdriverIO также устанавливает `appium:chromedriverForwardBiDi: true`, чтобы Appium передавал WebDriver Bidi дальше в Chromedriver. Для этого требуется Appium 3.9.0 или новее и UiAutomator2 8.7.3 или новее. Если сервер WebDriver Bidi браузерной сессии Appium не может выполнять команды браузера (например, в более старых версиях), WebdriverIO продолжает сессию с WebDriver Classic и выводит предупреждение в лог.

</Option>

#### `wdio:experimentalBiDiCommands` {#wdioexperimentalbidicommands}

<Option type="boolean" default="false">

В сессии WebDriver BiDi выполняет команды элементов и команды браузера, такие как `getTitle`, `getUrl`, `refresh` и `takeScreenshot`, через WebDriver BiDi вместо WebDriver Classic. Требуется для [параллельных тестов в одном файле спецификации](./ParallelTests.md). Экспериментальная функция: она изменяет поведение некоторых команд в каждом тесте, например, `addValue` и `clearValue` отправляют синтетические DOM-события, а `click` отправляется через Actions API. См. [Изменения в поведении BiDi-команд элементов](./ParallelTests.md#behavior-changes-of-the-bidi-element-commands).

```ts
{
    browserName: 'chrome',
    'wdio:experimentalBiDiCommands': true
}
```

Chrome и Edge версий с 137 по 156 замедляются после каждого большого BiDi-сообщения, например скриншота ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). Используйте Chrome 157 или Edge 158 и новее.

</Option>

#### `wdio:electronVersion` {#wdioelectronversion}

<Option type="string">

Загружает Chromedriver, поставляемый с этим релизом Electron, вместо Chromedriver из Chrome for Testing — для тестирования Electron-приложения, указанного в `goog:chromeOptions.binary`. Если также задан `browserVersion`, WebdriverIO вместо этого использует Chromedriver для этой версии, когда релиз Electron не удаётся загрузить или задана переменная `CHROMEDRIVER_CDNURL`. Nightly-версии берутся из [electron/nightlies](https://github.com/electron/nightlies/releases). Сервис Electron устанавливает этот параметр автоматически на основе версии Electron приложения.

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

#### Использование Chromium из Playwright {#use-playwrights-chromium}

Установив `playwright-core` и загрузив его браузер (`npx playwright-core install chromium`), укажите в качестве бинарного файла Chrome Chromium, установленный Playwright:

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

Это применимо только тогда, когда WebdriverIO запускает драйвер браузера локально.

В Windows WebdriverIO не может прочитать версию этого бинарного файла, поэтому выбирает Chromedriver для установленного у вас Chrome, если он есть, а в противном случае — последнюю стабильную версию. Установите `browserVersion` в значение версии, которую выводит `npx playwright-core install --dry-run chromium`, например `browserVersion: '160.0.8195.19'`, чтобы получить соответствующий Chromedriver.

#### Общие параметры драйверов {#common-driver-options}

Хотя все драйверы предлагают разные параметры конфигурации, есть несколько общих, которые WebdriverIO понимает и использует для настройки вашего драйвера или браузера:

##### `cacheDir` {#cachedir}

<Option type="string" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

Путь к корню каталога кэша. Этот каталог используется для хранения всех драйверов, загружаемых при попытке запустить сессию.

</Option>

##### `binary` {#binary}

<Option type="string">

Путь к пользовательскому бинарному файлу драйвера. Если он задан, WebdriverIO не будет пытаться загрузить драйвер, а использует тот, что указан по этому пути. Убедитесь, что драйвер совместим с используемым вами браузером.

Вы можете указать этот путь через переменные окружения `CHROMEDRIVER_PATH`, `GECKODRIVER_PATH` или `EDGEDRIVER_PATH`.

</Option>
:::caution

Если задан `binary` драйвера, WebdriverIO не будет пытаться загрузить драйвер, а использует тот, что указан по этому пути. Убедитесь, что драйвер совместим с используемым вами браузером.

:::

#### Пользовательский хост для загрузки драйверов {#custom-driver-download-host}

Если публичные CDN драйверов недоступны из вашего окружения, например потому что вы запускаете тесты за корпоративным прокси или зеркалируете драйверы во внутреннем реестре артефактов, вы можете перенаправить загрузку на пользовательский хост с помощью следующих переменных окружения:

- Chrome: `CHROMEDRIVER_CDNURL`, по умолчанию `https://storage.googleapis.com/chrome-for-testing-public`
- Microsoft Edge: `EDGEDRIVER_CDNURL`, по умолчанию `https://msedgedriver.microsoft.com`

Ожидается, что зеркало отдаёт архивы драйверов по тем же путям, что и исходный CDN, например для Chrome:

```sh
CHROMEDRIVER_CDNURL=https://artifactory.company.com/chrome-for-testing npx wdio run wdio.conf.js
```

что разрешает драйвер в `https://artifactory.company.com/chrome-for-testing/<buildId>/<platform>/chromedriver-<platform>.zip`, где `<platform>` — одно из значений `linux64`, `linux-arm64`, `mac-x64`, `mac-arm64`, `win32` или `win64`, например `.../140.0.7339.207/mac-arm64/chromedriver-mac-arm64.zip`.

:::info Полностью офлайн-окружения

Эти переменные перенаправляют только загрузку драйвера. Чтобы WebdriverIO вообще не обращался к публичному интернету, необходимо выполнить ещё четыре условия:

- **Браузер должен быть доступен локально.** Если WebdriverIO не может найти установленный Chrome или Firefox, он также загружает браузер, и эта загрузка не учитывает данные переменные. Либо установите браузер на машину, либо укажите WebdriverIO путь к нему через `goog:chromeOptions.binary` / `moz:firefoxOptions.binary`.
- **Используйте полный номер версии.** Если `browserVersion` не указан, WebdriverIO считывает точную версию из локального браузера, и поиск версии не требуется. Если вы всё же его задаёте, используйте полную версию из четырёх частей, например `140.0.7339.207`. Канал релиза (`stable`), milestone (`140`) или неполная версия (`140.0.7339`) требуют поиска версии через публичный эндпоинт Google, который нельзя перенаправить.
- **Chromedriver должен поставляться из Chrome for Testing.** Для Chrome старше `153.0.8001.0` на Linux ARM64, а также при использовании `wdio:electronVersion` без `browserVersion`, Chromedriver загружается из GitHub-релизов Electron, которые эти переменные не перенаправляют.
- **Убедитесь, что на зеркале действительно есть нужная вам версия.** Если драйвер не удаётся получить с вашего хоста — потому что версия не зеркалирована, а также если URL указан неверно или учётные данные были отклонены, — WebdriverIO выводит предупреждение, а затем ищет ближайшую известную рабочую версию, снова обращаясь к публичному эндпоинту. Если запуск неожиданно обращается к интернету или выбирает версию, которую вы не запрашивали, проверьте в предупреждении, к какому хосту была попытка обращения.

:::

#### Параметры драйверов для конкретных браузеров {#browser-specific-driver-options}

Чтобы передать параметры драйверу, вы можете использовать следующие пользовательские capabilities:

- Chrome или Chromium: `wdio:chromedriverOptions`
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

Порт, на котором должен работать драйвер ADB.

Пример: `9515`

</Option>

##### urlBase {#urlbase}

<Option type="string">

Префикс базового URL-пути для команд, например `wd/url`.

Пример: `/`

</Option>

##### logPath {#logpath}

<Option type="string">

Записывать лог сервера в файл вместо stderr, повышает уровень логирования до `INFO`

</Option>

##### logLevel {#loglevel}

<Option type="string">

Устанавливает уровень логирования. Возможные значения: `ALL`, `DEBUG`, `INFO`, `WARNING`, `SEVERE`, `OFF`.

</Option>

##### verbose {#verbose}

<Option type="boolean">

Подробное логирование (эквивалентно `--log-level=ALL`)

</Option>

##### silent {#silent}

<Option type="boolean">

Ничего не логировать (эквивалентно `--log-level=OFF`)

</Option>

##### appendLog {#appendlog}

<Option type="boolean">

Дописывать в файл лога вместо перезаписи.

</Option>

##### replayable {#replayable}

<Option type="boolean">

Подробное логирование без усечения длинных строк, чтобы лог можно было воспроизвести (экспериментально).

</Option>

##### readableTimestamp {#readabletimestamp}

<Option type="boolean">

Добавлять в лог удобочитаемые временные метки.

</Option>

##### enableChromeLogs {#enablechromelogs}

<Option type="boolean">

Показывать логи браузера (переопределяет другие параметры логирования).

</Option>

##### bidiMapperPath {#bidimapperpath}

<Option type="string">

Пользовательский путь к bidi mapper.

</Option>

##### allowedIps {#allowedips}

<Option type="string[]" default="['']">

Разделённый запятыми список разрешённых удалённых IP-адресов, которым разрешено подключаться к EdgeDriver.

</Option>

##### allowedOrigins {#allowedorigins}

<Option type="string[]" default="['*']">

Разделённый запятыми список разрешённых источников запросов (origins), которым разрешено подключаться к EdgeDriver. Использование `*` для разрешения любого источника опасно!

</Option>

##### spawnOpts {#spawnopts}

<Option type="SpawnOptionsWithoutStdio | SpawnOptionsWithStdioTuple<StdioOption, StdioOption, StdioOption>" default="undefined">

Параметры, передаваемые в процесс драйвера.

</Option>
</TabItem>
<TabItem value="firefox">

Все параметры Geckodriver см. в официальном [пакете драйвера](https://github.com/webdriverio-community/node-geckodriver#options).

</TabItem>
<TabItem value="msedge">

Все параметры Edgedriver см. в официальном [пакете драйвера](https://github.com/webdriverio-community/node-edgedriver#options).

</TabItem>
<TabItem value="safari">

Все параметры Safaridriver см. в официальном [пакете драйвера](https://github.com/webdriverio-community/node-safaridriver#options).

</TabItem>
</Tabs>

## Специальные capabilities для конкретных сценариев {#special-capabilities-for-specific-use-cases}

Это список примеров, показывающих, какие capabilities необходимо применить для реализации определённого сценария.

### Запуск браузера в headless-режиме {#run-browser-headless}

Запуск браузера в headless-режиме означает запуск экземпляра браузера без окна и пользовательского интерфейса. В основном это используется в окружениях CI/CD, где нет дисплея. Чтобы запустить браузер в headless-режиме, примените следующие capabilities:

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
    browserName: 'chrome',   // or 'chromium'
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

Похоже, Safari [не поддерживает](https://discussions.apple.com/thread/251837694) запуск в headless-режиме.

</TabItem>
</Tabs>

### Автоматизация разных каналов браузера {#automate-different-browser-channels}

Если вы хотите протестировать версию браузера, которая ещё не выпущена как стабильная, например Chrome Canary, вы можете сделать это, задав capabilities и указав браузер, который хотите запустить, например:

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

При тестировании в Chrome WebdriverIO автоматически загрузит нужную версию браузера и драйвера на основе заданного `browserVersion`, например:

```ts
{
    browserName: 'chrome', // or 'chromium'
    browserVersion: '116' // or '116.0.5845.96', 'stable', 'dev', 'canary', 'beta' or 'latest' (same as 'canary')
}
```

Если вы хотите протестировать вручную загруженный браузер, вы можете указать путь к бинарному файлу браузера через:

```ts
{
    browserName: 'chrome',  // or 'chromium'
    'goog:chromeOptions': {
        binary: '/Applications/Google\ Chrome\ Canary.app/Contents/MacOS/Google\ Chrome\ Canary'
    }
}
```

Кроме того, если вы хотите использовать вручную загруженный драйвер, вы можете указать путь к бинарному файлу драйвера через:

```ts
{
    browserName: 'chrome', // or 'chromium'
    'wdio:chromedriverOptions': {
        binary: '/path/to/chromdriver'
    }
}
```

</TabItem>
<TabItem value="firefox">

При тестировании в Firefox WebdriverIO автоматически загрузит нужную версию браузера и драйвера на основе заданного `browserVersion`, например:

```ts
{
    browserName: 'firefox',
    browserVersion: '119.0a1' // or 'latest'
}
```

Если вы хотите протестировать вручную загруженную версию, вы можете указать путь к бинарному файлу браузера через:

```ts
{
    browserName: 'firefox',
    'moz:firefoxOptions': {
        binary: '/Applications/Firefox\ Nightly.app/Contents/MacOS/firefox'
    }
}
```

Кроме того, если вы хотите использовать вручную загруженный драйвер, вы можете указать путь к бинарному файлу драйвера через:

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

При тестировании в Microsoft Edge убедитесь, что на вашей машине установлена нужная версия браузера. Вы можете указать WebdriverIO, какой браузер запускать, через:

```ts
{
    browserName: 'msedge',
    'ms:edgeOptions': {
        binary: '/Applications/Microsoft\ Edge\ Canary.app/Contents/MacOS/Microsoft\ Edge\ Canary'
    }
}
```

WebdriverIO автоматически загрузит нужную версию драйвера на основе заданного `browserVersion`, например:

```ts
{
    browserName: 'msedge',
    browserVersion: '109' // or '109.0.1467.0', 'stable', 'dev', 'canary', 'beta'
}
```

Кроме того, если вы хотите использовать вручную загруженный драйвер, вы можете указать путь к бинарному файлу драйвера через:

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

При тестировании в Safari убедитесь, что на вашей машине установлен [Safari Technology Preview](https://developer.apple.com/safari/technology-preview/). Вы можете указать WebdriverIO эту версию через:

```ts
{
    browserName: 'safari technology preview'
}
```

</TabItem>
</Tabs>

## Расширение пользовательских capabilities {#extend-custom-capabilities}

Если вы хотите определить собственный набор capabilities, например чтобы хранить произвольные данные для использования в тестах для конкретной capability, вы можете сделать это, например, так:

```js title=wdio.conf.ts
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'custom:caps': {
            // custom configurations
        }
    }]
}
```

Рекомендуется следовать [протоколу W3C](https://w3c.github.io/webdriver/#dfn-extension-capability) в отношении именования capabilities, который требует символа `:` (двоеточие), обозначающего пространство имён конкретной реализации. В своих тестах вы можете получить доступ к пользовательской capability, например, так:

```ts
browser.capabilities['custom:caps']
```

Для обеспечения типобезопасности вы можете расширить интерфейс capabilities WebdriverIO следующим образом:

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