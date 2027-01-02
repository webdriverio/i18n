---
id: visual-testing
title: Визуальное тестирование
description: "Сравнение скриншотов экранов, элементов или целых страниц с эталонными изображениями с помощью @wdio/visual-service, включая установку и использование."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

## Что он умеет? {#what-can-it-do}

WebdriverIO предоставляет сравнение изображений экранов, элементов или целых страниц для

-   🖥️ Десктопных браузеров (Chrome / Firefox / Safari / Microsoft Edge)
-   📱 Мобильных / планшетных браузеров (Chrome на эмуляторах Android / Safari на симуляторах iOS / симуляторах / реальных устройствах) через Appium
-   📱 Нативных приложений (эмуляторы Android / симуляторы iOS / реальные устройства) через Appium (🌟 **НОВОЕ** 🌟)
-   📳 Гибридных приложений через Appium

с помощью [`@wdio/visual-service`](https://www.npmjs.com/package/@wdio/visual-service) — легковесного сервиса WebdriverIO.

Это позволяет вам:

-   сохранять или сравнивать скриншоты **экранов/элементов/целых страниц** с эталоном (baseline)
-   автоматически **создавать эталон**, если он отсутствует
-   **закрывать произвольные области** и даже **автоматически исключать** строку состояния и/или панели инструментов (только для мобильных устройств) во время сравнения
-   увеличивать размеры скриншотов элементов
-   **скрывать текст** при сравнении веб-сайтов, чтобы:
    -   **повысить стабильность** и избежать нестабильности, связанной с отрисовкой шрифтов
    -   сосредоточиться только на **макете** веб-сайта
-   использовать **различные методы сравнения** и набор **дополнительных матчеров** для более читаемых тестов
-   проверять, как ваш веб-сайт **поддерживает навигацию с помощью клавиши Tab)**, см. также [Навигация по веб-сайту с помощью Tab](#tabbing-through-a-website)
-   и многое другое, см. опции [сервиса](./visual-testing/service-options) и [методов](./visual-testing/method-options)

Сервис представляет собой легковесный модуль для получения необходимых данных и скриншотов для всех браузеров/устройств. Возможности сравнения обеспечивает [Pixelmatch](https://github.com/mapbox/pixelmatch) — быстрая и точная библиотека перцептивного сравнения изображений. Начиная с v11, она измеряет цветовые различия в цветовом пространстве OKLab с помощью расстояния HyAB (pixelmatch 8), что ближе к тому, как люди воспринимают цвета. Изображения обрабатываются с помощью [fast-png](https://github.com/image-js/fast-png) — PNG-кодека без нативных зависимостей.

:::info ПРИМЕЧАНИЕ для нативных/гибридных приложений
Методы `saveScreen`, `saveElement`, `checkScreen`, `checkElement` и матчеры `toMatchScreenSnapshot` и `toMatchElementSnapshot` можно использовать для нативных приложений/контекста.

Пожалуйста, используйте свойство `isHybridApp:true` в настройках сервиса, если хотите использовать его для гибридных приложений.
:::

:::caution Обновляетесь с v10?

`@wdio/visual-service` **v11** поддерживает только **WebdriverIO v10** (и Node.js 22.23.4+, 24.22.1+ или 26.12.1+). С WebdriverIO v9 оставайтесь на `@wdio/visual-service@10`.

v11 сравнивает цвета с помощью pixelmatch 8 (цветовое пространство OKLab, расстояние HyAB) вместо YIQ. Шкала порога и пресеты `ignore*` не изменились, но **процент несоответствия может немного отличаться** от v10 для тех же изображений. Ваш тестовый код менять не нужно. Если проверка зависит от точного процента несоответствия или жёсткого допуска, перепроверьте её после обновления.

Некоторые исправления в v11 также могут однократно изменить эталон:

-   **Скриншоты больших элементов на iOS:** для элемента, который не полностью находится внутри области просмотра, изображение имело размер всего элемента, но часть за пределами области просмотра была чёрной ([appium/appium#22939](https://github.com/appium/appium/issues/22939)). Теперь изображение содержит только видимую часть элемента, как на Android.
-   **Скриншоты элементов с `biDiOrigin: 'viewport'`:** в сессии WebDriver BiDi скриншот теперь вырезает сам элемент, в том числе когда страница прокручена.
-   **Обратная прокрутка:** проверки элементов (с `autoElementScroll`) и проверки целых страниц теперь прокручивают страницу обратно в исходное положение. Проверка области просмотра, выполняемая сразу после них, может дать другое изображение.

Все изменения см. в [руководстве по миграции на v11](https://github.com/webdriverio/visual-testing/blob/main/docs/v11-migration.md).

:::

:::caution Обновляетесь с v9 (или более ранней версии)?

В `@wdio/visual-service` **v10** движок сравнения был изменён с **ResembleJS** на **[Pixelmatch](https://github.com/mapbox/pixelmatch)**. Pixelmatch использует перцептивную цветовую модель (YIQ) вместо необработанного RGB, поэтому процент несоответствия будет отличаться от v9. Это означает:

-   **Ваш тестовый код менять не нужно.** Все названия методов, опций и матчеров остались прежними.
-   **Возможно, потребуется обновить эталонные изображения.** После обновления запустите набор тестов и просмотрите все визуальные различия. Вы можете обновить отдельные упавшие эталоны с помощью `--update-visual-baseline` или удалить всю папку с эталонами и позволить `autoSaveBaseline` создать их заново. Подробности см. в [FAQ](/docs/visual-testing/faq#my-visual-tests-fail-with-a-difference-how-can-i-update-my-baseline).

:::

## Установка {#installation}

Самый простой способ — добавить `@wdio/visual-service` в dev-зависимости вашего `package.json` с помощью:

```sh
npm install --save-dev @wdio/visual-service
```

Эта команда устанавливает v11, для которой требуется WebdriverIO v10. Для проекта на WebdriverIO v9 установите v10 сервиса:

```sh
npm install --save-dev @wdio/visual-service@10
```

## Использование {#usage}

`@wdio/visual-service` можно использовать как обычный сервис. Вы можете настроить его в файле конфигурации следующим образом:

```js
import path from "node:path";

// wdio.conf.ts
export const config = {
    // ...
    // =====
    // Setup
    // =====
    services: [
        [
            "visual",
            {
                // Некоторые опции, подробнее см. в документации
                baselineFolder: path.join(process.cwd(), "tests", "baseline"),
                formatImageName: "{tag}-{logName}-{width}x{height}",
                screenshotPath: path.join(process.cwd(), "tmp"),
                savePerInstance: true,
                // ... другие опции
            },
        ],
    ],
    // ...
};
```

Больше опций сервиса можно найти [здесь](/docs/visual-testing/service-options).

После настройки в конфигурации WebdriverIO вы можете добавлять визуальные проверки в [ваши тесты](/docs/visual-testing/writing-tests).

### Capabilities {#capabilities}
Для использования модуля визуального тестирования **не нужно добавлять никаких дополнительных опций в capabilities**. Однако в некоторых случаях может потребоваться добавить к визуальным тестам дополнительные метаданные, например `logName`.

`logName` позволяет присвоить каждой capability собственное имя, которое затем может включаться в имена файлов изображений. Это особенно полезно для различения скриншотов, сделанных в разных браузерах, на разных устройствах или в разных конфигурациях.

Для этого определите `logName` в разделе `capabilities` и убедитесь, что опция `formatImageName` в сервисе визуального тестирования ссылается на него. Вот как это можно настроить:

```js
import path from "node:path";

// wdio.conf.ts
export const config = {
    // ...
    // =====
    // Setup
    // =====
    capabilities: [
        {
            browserName: 'chrome',
            'wdio-ics:options': {
                logName: 'chrome-mac-15', // Собственное имя лога для Chrome
            },
        }
        {
            browserName: 'firefox',
            'wdio-ics:options': {
                logName: 'firefox-mac-15', // Собственное имя лога для Firefox
            },
        }
    ],
    services: [
        [
            "visual",
            {
                // Некоторые опции, подробнее см. в документации
                baselineFolder: path.join(process.cwd(), "tests", "baseline"),
                screenshotPath: path.join(process.cwd(), "tmp"),
                // Формат ниже будет использовать `logName` из capabilities
                formatImageName: "{tag}-{logName}-{width}x{height}",
                // ... другие опции
            },
        ],
    ],
    // ...
};
```

#### Как это работает {#how-it-works}
1. Настройка `logName`:

    - В разделе `capabilities` присвойте уникальный `logName` каждому браузеру или устройству. Например, `chrome-mac-15` обозначает тесты, выполняемые в Chrome на macOS версии 15.

2. Собственные имена изображений:

    - Опция `formatImageName` включает `logName` в имена файлов скриншотов. Например, если `tag` — homepage, а разрешение — `1920x1080`, итоговое имя файла может выглядеть так:

        `homepage-chrome-mac-15-1920x1080.png`

3. Преимущества собственных имён:

    - Становится гораздо проще различать скриншоты из разных браузеров или устройств, особенно при управлении эталонами и отладке расхождений.

4. Примечание о значениях по умолчанию:

    -Если `logName` не задан в capabilities, опция `formatImageName` отобразит его как пустую строку в именах файлов (`homepage--15-1920x1080.png`)

### WebdriverIO multi-remote {#webdriverio-multi-remote}

Мы также поддерживаем [multi-remote](https://webdriver.io/docs/multiremote/). Чтобы всё работало корректно, обязательно добавьте `wdio-ics:options` в ваши
capabilities, как показано ниже. Это гарантирует, что каждый скриншот будет иметь уникальное имя.

[Написание тестов](/docs/visual-testing/writing-tests) ничем не будет отличаться от использования [testrunner](https://webdriver.io/docs/testrunner)

```js
// wdio.conf.js
export const config = {
    capabilities: {
        chromeBrowserOne: {
            capabilities: {
                browserName: "chrome",
                "goog:chromeOptions": {
                    args: ["disable-infobars"],
                },
                // ВОТ ЭТО!!!
                "wdio-ics:options": {
                    logName: "chrome-latest-one",
                },
            },
        },
        chromeBrowserTwo: {
            capabilities: {
                browserName: "chrome",
                "goog:chromeOptions": {
                    args: ["disable-infobars"],
                },
                // ВОТ ЭТО!!!
                "wdio-ics:options": {
                    logName: "chrome-latest-two",
                },
            },
        },
    },
};
```

### Программный запуск {#running-programmatically}

Вот минимальный пример использования `@wdio/visual-service` через опции `remote`:

```js
import { remote } from "webdriverio";
import VisualService from "@wdio/visual-service";

let visualService = new VisualService({
    autoSaveBaseline: true,
});

const browser = await remote({
    logLevel: "silent",
    capabilities: {
        browserName: "chrome",
    },
});

// "Запускаем" сервис, чтобы добавить пользовательские команды в `browser`
visualService.remoteSetup(browser);

await browser.url("https://webdriver.io/");

// или используйте это ТОЛЬКО для сохранения скриншота
await browser.saveFullPageScreen("examplePaged", {});

// или используйте это для проверки. Оба метода не нужно комбинировать, см. FAQ
await browser.checkFullPageScreen("examplePaged", {});

await browser.deleteSession();
```

### Навигация по веб-сайту с помощью Tab {#tabbing-through-a-website}

Вы можете проверить доступность веб-сайта при использовании клавиши <kbd>TAB</kbd>. Тестирование этой части доступности всегда было трудоёмкой (ручной) работой, и её довольно сложно автоматизировать.
С помощью методов `saveTabbablePage` и `checkTabbablePage` теперь можно рисовать линии и точки на веб-сайте, чтобы проверить порядок перехода по Tab.

Учтите, что это полезно только для десктопных браузеров и **НЕ\*\*** для мобильных устройств. Все десктопные браузеры поддерживают эту функцию.

:::note

Эта работа вдохновлена записью в блоге [Viv Richards](https://github.com/vivrichards600) ["AUTOMATING PAGE TABABILITY (IS THAT A WORD?) WITH VISUAL TESTING"](https://vivrichards.co.uk/accessibility/automating-page-tab-flows-using-visual-testing-and-javascript).

Способ выбора элементов, доступных через Tab, основан на модуле [tabbable](https://github.com/davidtheclark/tabbable). Если возникнут проблемы с навигацией по Tab, ознакомьтесь с [README.md](https://github.com/davidtheclark/tabbable/blob/master/README.md), и особенно с разделом [More ](https://github.com/davidtheclark/tabbable/blob/master/README.md#more-details)Details.

:::

#### Как это работает {#how-does-it-work}

Оба метода создают элемент `canvas` на вашем веб-сайте и рисуют линии и точки, показывающие, куда переместится фокус при нажатии TAB конечным пользователем. После этого создаётся скриншот всей страницы, дающий наглядное представление о последовательности переходов.

:::important

**Используйте `saveTabbablePage` только тогда, когда нужно создать скриншот и НЕ нужно сравнивать его **с **эталонным** изображением.\*\*\*\*

:::

Если нужно сравнить последовательность переходов по Tab с эталоном, используйте метод `checkTabbablePage`. Использовать оба метода вместе **НЕ** нужно. Если эталонное изображение уже создано (это можно сделать автоматически, указав `autoSaveBaseline: true` при создании экземпляра сервиса),
`checkTabbablePage` сначала создаст _фактическое_ изображение, а затем сравнит его с эталоном.

##### Опции {#options}

Оба метода используют те же опции, что и `saveFullPageScreen` или `compareFullPageScreen`.

#### Пример {#example}

Вот пример того, как работает навигация по Tab на нашем [тестовом веб-сайте](https://guinea-pig.webdriver.io/image-compare.html):

![WDIO tabbing example](/img/visual/tabbable-chrome-latest-1366x768.png)

### Автоматическое обновление упавших визуальных снимков {#automatically-update-failed-visual-snapshots}

Обновляйте эталонные изображения через командную строку, добавив аргумент `--update-visual-baseline`. Это

-   автоматически скопирует фактический скриншот и поместит его в папку с эталонами
-   при наличии различий позволит тесту пройти, поскольку эталон был обновлён

**Использование:**

```sh
npm run test.local.desktop  --update-visual-baseline
```

При запуске в режиме логирования info/debug вы увидите следующие добавленные записи

```logs
[0-0] ..............
[0-0] #####################################################################################
[0-0]  INFO:
[0-0]  Updated the actual image to
[0-0]  /Users/wswebcreation/Git/wdio/visual-testing/localBaseline/chromel/demo-chrome-1366x768.png
[0-0] #####################################################################################
[0-0] ..........
```

## Поддержка TypeScript {#typescript-support}

Этот модуль включает поддержку TypeScript, что даёт автодополнение, типобезопасность и более удобную разработку при использовании сервиса визуального тестирования.

### Шаг 1: Добавьте определения типов {#step-1-add-type-definitions}
Чтобы TypeScript распознавал типы модуля, добавьте следующую запись в поле types вашего tsconfig.json:

```json
{
    "compilerOptions": {
        "types": ["@wdio/visual-service"]
    }
}
```

### Шаг 2: Включите типобезопасность для опций сервиса {#step-2-enable-type-safety-for-service-options}
Чтобы обеспечить проверку типов для опций сервиса, обновите конфигурацию WebdriverIO:

```ts
// wdio.conf.ts
import { join } from 'node:path';
// Импорт определения типа
import type { VisualServiceOptions } from '@wdio/visual-service';

export const config = {
    // ...
    // =====
    // Setup
    // =====
    services: [
        [
            "visual",
            {
                // Опции сервиса
                baselineFolder: join(process.cwd(), './__snapshots__/'),
                formatImageName: '{tag}-{logName}-{width}x{height}',
                screenshotPath: join(process.cwd(), '.tmp/'),
            } satisfies VisualServiceOptions, // Обеспечивает типобезопасность
        ],
    ],
    // ...
};
```

## Системные требования {#system-requirements}

### Версия 10 и выше (текущая) {#version-10-and-up-current}

Начиная с версии 10, у модуля нет дополнительных системных зависимостей, помимо общих [требований проекта](/docs/gettingstarted#system-requirements). Он использует [Pixelmatch](https://github.com/mapbox/pixelmatch) для перцептивного сравнения изображений и [fast-png](https://github.com/image-js/fast-png) для кодирования/декодирования изображений. Обе библиотеки написаны на чистом JavaScript и не имеют нативных зависимостей.

Для версии 11 требуются WebdriverIO v10 и Node.js 22.23.4+, 24.22.1+ или 26.12.1+. Версия 10 работает с WebdriverIO v9 (9.29.1 или новее) и v10.

### Версии с 5 по 9 (устаревшие) {#version-5-to-9-legacy}

Версии с 5 по 9 использовали [Jimp](https://github.com/jimp-dev/jimp) — библиотеку обработки изображений для Node, полностью написанную на JavaScript, без нативных зависимостей. Дополнительные системные зависимости не требовались.

### Версия 4 и ниже {#version-4-and-lower}

Версии 4 и ниже зависят от [Canvas](https://github.com/Automattic/node-canvas) — реализации canvas для Node.js. Canvas зависит от [Cairo](https://cairographics.org/).

#### Подробности установки {#installation-details}

По умолчанию бинарные файлы для macOS, Linux и Windows загружаются во время выполнения `npm install` в вашем проекте. Если ваша ОС или архитектура процессора не поддерживается, модуль будет скомпилирован в вашей системе. Для этого требуется ряд зависимостей, включая Cairo и Pango.

Подробную информацию об установке см. в [вики node-canvas](https://github.com/Automattic/node-canvas/wiki/_pages). Ниже приведены однострочные инструкции по установке для распространённых операционных систем. Обратите внимание, что `libgif/giflib`, `librsvg` и `libjpeg` необязательны и нужны только для поддержки GIF, SVG и JPEG соответственно. Требуется Cairo v1.10.0 или новее.

<Tabs
defaultValue="osx"
values={[
{label: 'OS', value: 'osx'},
{label: 'Ubuntu', value: 'ubuntu'},
{label: 'Fedora', value: 'fedora'},
{label: 'Solaris', value: 'solaris'},
{label: 'OpenBSD', value: 'openbsd'},
{label: 'Window', value: 'windows'},
{label: 'Others', value: 'others'},
]}

> <TabItem value="osx">

     С помощью [Homebrew](https://brew.sh/):

     ```sh
     brew install pkg-config cairo pango libpng jpeg giflib librsvg pixman
     ```

    **Mac OS X v10.11+:** Если вы недавно обновились до Mac OS X v10.11+ и испытываете проблемы при компиляции, выполните следующую команду: `xcode-select --install`. Подробнее о проблеме читайте [на Stack Overflow](http://stackoverflow.com/a/32929012/148072).
    Если у вас установлен Xcode 10.0 или новее, для сборки из исходного кода потребуется NPM 6.4.1 или новее.

</TabItem>
<TabItem value="ubuntu">

    ```sh
    sudo apt-get install build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev
    ```

</TabItem>
<TabItem value="fedora">

    ```sh
    sudo yum install gcc-c++ cairo-devel pango-devel libjpeg-turbo-devel giflib-devel
    ```

</TabItem>
<TabItem value="solaris">

    ```sh
    pkgin install cairo pango pkg-config xproto renderproto kbproto xextproto
    ```

</TabItem>
<TabItem value="openbsd">

    ```sh
    doas pkg_add cairo pango png jpeg giflib
    ```

</TabItem>
<TabItem value="windows">

    См. [вики](https://github.com/Automattic/node-canvas/wiki/Installation:-Windows)

</TabItem>
<TabItem value="others">

    См. [вики](https://github.com/Automattic/node-canvas/wiki)

</TabItem>
</Tabs>