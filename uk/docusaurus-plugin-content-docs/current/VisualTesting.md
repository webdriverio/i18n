---
id: visual-testing
title: Візуальне тестування
description: "Порівнюйте знімки екранів, елементів або цілих сторінок з еталонними зображеннями за допомогою @wdio/visual-service, включно з встановленням і використанням."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

## Що він може? {#what-can-it-do}

WebdriverIO забезпечує порівняння зображень екранів, елементів або цілої сторінки для

-   🖥️ Десктопних браузерів (Chrome / Firefox / Safari / Microsoft Edge)
-   📱 Мобільних / планшетних браузерів (Chrome на емуляторах Android / Safari на симуляторах iOS / симуляторах / реальних пристроях) через Appium
-   📱 Нативних застосунків (емулятори Android / симулятори iOS / реальні пристрої) через Appium (🌟 **НОВЕ** 🌟)
-   📳 Гібридних застосунків через Appium

за допомогою [`@wdio/visual-service`](https://www.npmjs.com/package/@wdio/visual-service), який є легковаговим сервісом WebdriverIO.

Це дозволяє вам:

-   зберігати або порівнювати знімки **екранів/елементів/цілих сторінок** з еталоном
-   автоматично **створювати еталон**, якщо його ще немає
-   **приховувати власні області** і навіть **автоматично виключати** рядок стану та/або панелі інструментів (лише для мобільних) під час порівняння
-   збільшувати розміри знімків елементів
-   **приховувати текст** під час порівняння вебсайтів, щоб:
    -   **підвищити стабільність** і запобігти нестабільності рендерингу шрифтів
    -   зосередитися лише на **макеті** вебсайту
-   використовувати **різні методи порівняння** та набір **додаткових матчерів** для кращої читабельності тестів
-   перевіряти, як ваш вебсайт **підтримує навігацію клавішею Tab)**, див. також [Навігація вебсайтом за допомогою Tab](#tabbing-through-a-website)
-   і багато іншого, див. опції [сервісу](./visual-testing/service-options) та [методів](./visual-testing/method-options)

Сервіс є легковаговим модулем для отримання необхідних даних і знімків екрана для всіх браузерів/пристроїв. Можливості порівняння забезпечує [Pixelmatch](https://github.com/mapbox/pixelmatch) — швидка та точна бібліотека перцептивного порівняння зображень. Починаючи з v11, вона вимірює різницю кольорів у колірному просторі OKLab за допомогою відстані HyAB (pixelmatch 8), що ближче до того, як люди сприймають кольори. Зображення обробляються за допомогою [fast-png](https://github.com/image-js/fast-png) — PNG-кодека без нативних залежностей.

:::info ПРИМІТКА для нативних/гібридних застосунків
Методи `saveScreen`, `saveElement`, `checkScreen`, `checkElement` та матчери `toMatchScreenSnapshot` і `toMatchElementSnapshot` можна використовувати для нативних застосунків/контексту.

Будь ласка, використовуйте властивість `isHybridApp:true` у налаштуваннях сервісу, якщо хочете використовувати його для гібридних застосунків.
:::

:::caution Оновлюєтеся з v10?

`@wdio/visual-service` **v11** підтримує лише **WebdriverIO v10** (і Node.js 22.23.4+, 24.22.1+ або 26.12.1+). Якщо ви використовуєте WebdriverIO v9, залишайтеся на `@wdio/visual-service@10`.

v11 порівнює кольори за допомогою pixelmatch 8 (колірний простір OKLab, відстань HyAB) замість YIQ. Шкала порогу та пресети `ignore*` не змінилися, але **відсотки невідповідності можуть трохи відрізнятися** від v10 для тих самих зображень. Ваш тестовий код змінювати не потрібно. Якщо перевірка залежить від точного відсотка невідповідності або жорсткого допуску, перевірте її ще раз після оновлення.

Деякі виправлення у v11 також можуть одноразово змінити еталон:

-   **Знімки великих елементів на iOS:** для елемента, який не повністю знаходиться у вікні перегляду, зображення мало розмір усього елемента, але частина за межами вікна перегляду була чорною ([appium/appium#22939](https://github.com/appium/appium/issues/22939)). Тепер зображення містить лише видиму частину елемента, як на Android.
-   **Знімки елементів з `biDiOrigin: 'viewport'`:** у сесії WebDriver BiDi знімок тепер вирізає сам елемент, також коли сторінку прокручено.
-   **Повернення прокрутки:** перевірки елементів (з `autoElementScroll`) і перевірки цілої сторінки тепер прокручують сторінку назад туди, де вона була. Перевірка вікна перегляду, яка виконується одразу після них, може дати інше зображення.

Усі зміни дивіться в [посібнику з міграції на v11](https://github.com/webdriverio/visual-testing/blob/main/docs/v11-migration.md).

:::

:::caution Оновлюєтеся з v9 (або нижче)?

`@wdio/visual-service` **v10** змінив механізм порівняння з **ResembleJS** на **[Pixelmatch](https://github.com/mapbox/pixelmatch)**. Pixelmatch використовує перцептивну (YIQ) колірну модель замість сирого RGB, тому відсотки невідповідності відрізнятимуться від v9. Це означає:

-   **Ваш тестовий код змінювати не потрібно.** Усі назви методів, опцій і матчерів ідентичні.
-   **Ваші еталонні зображення, можливо, доведеться оновити.** Після оновлення запустіть набір тестів і перегляньте всі візуальні відмінності. Ви можете оновити окремі еталони, що не пройшли перевірку, за допомогою `--update-visual-baseline` або видалити всю папку з еталонами і дозволити `autoSaveBaseline` створити їх заново. Докладніше див. у [FAQ](/docs/visual-testing/faq#my-visual-tests-fail-with-a-difference-how-can-i-update-my-baseline).

:::

## Встановлення {#installation}

Найпростіший спосіб — додати `@wdio/visual-service` як dev-залежність у ваш `package.json`:

```sh
npm install --save-dev @wdio/visual-service
```

Це встановить v11, яка потребує WebdriverIO v10. Для проєкту з WebdriverIO v9 встановіть v10 сервісу:

```sh
npm install --save-dev @wdio/visual-service@10
```

## Використання {#usage}

`@wdio/visual-service` можна використовувати як звичайний сервіс. Ви можете налаштувати його у своєму конфігураційному файлі так:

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
                // Some options, see the docs for more
                baselineFolder: path.join(process.cwd(), "tests", "baseline"),
                formatImageName: "{tag}-{logName}-{width}x{height}",
                screenshotPath: path.join(process.cwd(), "tmp"),
                savePerInstance: true,
                // ... more options
            },
        ],
    ],
    // ...
};
```

Більше опцій сервісу можна знайти [тут](/docs/visual-testing/service-options).

Після налаштування у конфігурації WebdriverIO ви можете додавати візуальні перевірки до [своїх тестів](/docs/visual-testing/writing-tests).

### Capabilities {#capabilities}
Щоб використовувати модуль візуального тестування, **вам не потрібно додавати жодних додаткових опцій до своїх capabilities**. Однак у деяких випадках ви можете захотіти додати до візуальних тестів додаткові метадані, наприклад `logName`.

`logName` дозволяє призначити власну назву кожній capability, яку потім можна включити в назви файлів зображень. Це особливо корисно для розрізнення знімків, зроблених у різних браузерах, на різних пристроях або з різними конфігураціями.

Щоб увімкнути це, визначте `logName` у розділі `capabilities` і переконайтеся, що опція `formatImageName` у сервісі візуального тестування посилається на нього. Ось як це налаштувати:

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
                logName: 'chrome-mac-15', // Custom log name for Chrome
            },
        }
        {
            browserName: 'firefox',
            'wdio-ics:options': {
                logName: 'firefox-mac-15', // Custom log name for Firefox
            },
        }
    ],
    services: [
        [
            "visual",
            {
                // Some options, see the docs for more
                baselineFolder: path.join(process.cwd(), "tests", "baseline"),
                screenshotPath: path.join(process.cwd(), "tmp"),
                // The format below will use the `logName` from capabilities
                formatImageName: "{tag}-{logName}-{width}x{height}",
                // ... more options
            },
        ],
    ],
    // ...
};
```

#### Як це працює {#how-it-works}
1. Налаштування `logName`:

    - У розділі `capabilities` призначте унікальний `logName` кожному браузеру або пристрою. Наприклад, `chrome-mac-15` ідентифікує тести, що виконуються в Chrome на macOS версії 15.

2. Власні назви зображень:

    - Опція `formatImageName` вбудовує `logName` у назви файлів знімків. Наприклад, якщо `tag` — homepage, а роздільна здатність — `1920x1080`, назва файлу може виглядати так:

        `homepage-chrome-mac-15-1920x1080.png`

3. Переваги власних назв:

    - Розрізняти знімки з різних браузерів або пристроїв стає набагато легше, особливо під час керування еталонами та налагодження розбіжностей.

4. Примітка щодо значень за замовчуванням:

    -Якщо `logName` не задано в capabilities, опція `formatImageName` відобразить його як порожній рядок у назвах файлів (`homepage--15-1920x1080.png`)

### WebdriverIO multi-remote {#webdriverio-multi-remote}

Ми також підтримуємо [multi-remote](https://webdriver.io/docs/multiremote/). Щоб це працювало правильно, обов'язково додайте `wdio-ics:options` до своїх
capabilities, як показано нижче. Це гарантує, що кожен знімок матиме власну унікальну назву.

[Написання тестів](/docs/visual-testing/writing-tests) нічим не відрізнятиметься від використання [testrunner](https://webdriver.io/docs/testrunner)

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
                // THIS!!!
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
                // THIS!!!
                "wdio-ics:options": {
                    logName: "chrome-latest-two",
                },
            },
        },
    },
};
```

### Програмний запуск {#running-programmatically}

Ось мінімальний приклад використання `@wdio/visual-service` через опції `remote`:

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

// "Запустіть" сервіс, щоб додати власні команди до `browser`
visualService.remoteSetup(browser);

await browser.url("https://webdriver.io/");

// або використовуйте це ЛИШЕ для збереження знімка екрана
await browser.saveFullPageScreen("examplePaged", {});

// або використовуйте це для перевірки. Обидва методи не потрібно поєднувати, див. FAQ
await browser.checkFullPageScreen("examplePaged", {});

await browser.deleteSession();
```

### Навігація вебсайтом за допомогою Tab {#tabbing-through-a-website}

Ви можете перевірити, чи доступний вебсайт за допомогою клавіші <kbd>TAB</kbd>. Тестування цієї частини доступності завжди було трудомісткою (ручною) роботою, яку досить важко автоматизувати.
За допомогою методів `saveTabbablePage` і `checkTabbablePage` тепер можна малювати лінії та точки на вашому вебсайті, щоб перевірити порядок переходу клавішею Tab.

Зверніть увагу, що це корисно лише для десктопних браузерів і **НЕ\*\*** для мобільних пристроїв. Усі десктопні браузери підтримують цю функцію.

:::note

Ця робота натхненна публікацією в блозі [Viv Richards](https://github.com/vivrichards600) ["AUTOMATING PAGE TABABILITY (IS THAT A WORD?) WITH VISUAL TESTING"](https://vivrichards.co.uk/accessibility/automating-page-tab-flows-using-visual-testing-and-javascript).

Спосіб вибору елементів, доступних через Tab, базується на модулі [tabbable](https://github.com/davidtheclark/tabbable). Якщо виникають проблеми з навігацією через Tab, перегляньте [README.md](https://github.com/davidtheclark/tabbable/blob/master/README.md), а особливо розділ [More ](https://github.com/davidtheclark/tabbable/blob/master/README.md#more-details)Details.

:::

#### Як це працює {#how-does-it-work}

Обидва методи створюють елемент `canvas` на вашому вебсайті та малюють лінії й точки, щоб показати, куди переміщатиметься фокус при натисканні TAB кінцевим користувачем. Після цього створюється знімок цілої сторінки, щоб дати вам гарний огляд послідовності.

:::important

**Використовуйте `saveTabbablePage` лише тоді, коли вам потрібно створити знімок екрана і ви НЕ хочете порівнювати його **з **еталонним** зображенням.\*\*\*\*

:::

Якщо ви хочете порівняти послідовність переходів через Tab з еталоном, використовуйте метод `checkTabbablePage`. Вам **НЕ** потрібно використовувати обидва методи разом. Якщо еталонне зображення вже створено (це можна зробити автоматично, вказавши `autoSaveBaseline: true` під час створення екземпляра сервісу),
`checkTabbablePage` спочатку створить _фактичне_ зображення, а потім порівняє його з еталоном.

##### Опції {#options}

Обидва методи використовують ті самі опції, що й `saveFullPageScreen` або `compareFullPageScreen`.

#### Приклад {#example}

Ось приклад того, як працює навігація через Tab на нашому [тестовому вебсайті](https://guinea-pig.webdriver.io/image-compare.html):

![WDIO tabbing example](/img/visual/tabbable-chrome-latest-1366x768.png)

### Автоматичне оновлення невдалих візуальних знімків {#automatically-update-failed-visual-snapshots}

Оновлюйте еталонні зображення через командний рядок, додавши аргумент `--update-visual-baseline`. Це

-   автоматично скопіює фактичний знімок екрана і помістить його в папку з еталонами
-   якщо є відмінності, тест буде пройдено, оскільки еталон було оновлено

**Використання:**

```sh
npm run test.local.desktop  --update-visual-baseline
```

У режимі логування info/debug ви побачите такі додані записи

```logs
[0-0] ..............
[0-0] #####################################################################################
[0-0]  INFO:
[0-0]  Updated the actual image to
[0-0]  /Users/wswebcreation/Git/wdio/visual-testing/localBaseline/chromel/demo-chrome-1366x768.png
[0-0] #####################################################################################
[0-0] ..........
```

## Підтримка Typescript {#typescript-support}

Цей модуль має підтримку TypeScript, що дає змогу користуватися автодоповненням, безпекою типів і покращеним досвідом розробки під час використання сервісу візуального тестування.

### Крок 1: Додайте визначення типів {#step-1-add-type-definitions}
Щоб TypeScript розпізнавав типи модуля, додайте такий запис до поля types у вашому tsconfig.json:

```json
{
    "compilerOptions": {
        "types": ["@wdio/visual-service"]
    }
}
```

### Крок 2: Увімкніть безпеку типів для опцій сервісу {#step-2-enable-type-safety-for-service-options}
Щоб застосувати перевірку типів до опцій сервісу, оновіть конфігурацію WebdriverIO:

```ts
// wdio.conf.ts
import { join } from 'node:path';
// Імпортуйте визначення типу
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
                // Опції сервісу
                baselineFolder: join(process.cwd(), './__snapshots__/'),
                formatImageName: '{tag}-{logName}-{width}x{height}',
                screenshotPath: join(process.cwd(), '.tmp/'),
            } satisfies VisualServiceOptions, // Забезпечує безпеку типів
        ],
    ],
    // ...
};
```

## Системні вимоги {#system-requirements}

### Версія 10 і вище (поточна) {#version-10-and-up-current}

Для версії 10 і вище цей модуль не має додаткових системних залежностей, окрім загальних [вимог проєкту](/docs/gettingstarted#system-requirements). Він використовує [Pixelmatch](https://github.com/mapbox/pixelmatch) для перцептивного порівняння зображень і [fast-png](https://github.com/image-js/fast-png) для кодування/декодування зображень. Обидві бібліотеки написані на чистому JavaScript без нативних залежностей.

Версія 11 потребує WebdriverIO v10 і Node.js 22.23.4+, 24.22.1+ або 26.12.1+. Версія 10 працює з WebdriverIO v9 (9.29.1 або новіше) і v10.

### Версії з 5 по 9 (застарілі) {#version-5-to-9-legacy}

Версії з 5 по 9 використовували [Jimp](https://github.com/jimp-dev/jimp) — бібліотеку обробки зображень для Node, повністю написану на JavaScript, без нативних залежностей. Додаткові системні залежності не потрібні.

### Версія 4 і нижче {#version-4-and-lower}

Для версії 4 і нижче цей модуль залежить від [Canvas](https://github.com/Automattic/node-canvas) — реалізації canvas для Node.js. Canvas залежить від [Cairo](https://cairographics.org/).

#### Деталі встановлення {#installation-details}

За замовчуванням під час `npm install` вашого проєкту завантажуються бінарні файли для macOS, Linux і Windows. Якщо ваша ОС або архітектура процесора не підтримується, модуль буде скомпільовано у вашій системі. Для цього потрібно кілька залежностей, зокрема Cairo і Pango.

Докладну інформацію про встановлення див. у [вікі node-canvas](https://github.com/Automattic/node-canvas/wiki/_pages). Нижче наведено однорядкові інструкції зі встановлення для поширених операційних систем. Зверніть увагу, що `libgif/giflib`, `librsvg` і `libjpeg` є необов'язковими та потрібні лише для підтримки GIF, SVG і JPEG відповідно. Потрібна Cairo v1.10.0 або новіша.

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

     За допомогою [Homebrew](https://brew.sh/):

     ```sh
     brew install pkg-config cairo pango libpng jpeg giflib librsvg pixman
     ```

    **Mac OS X v10.11+:** Якщо ви нещодавно оновилися до Mac OS X v10.11+ і маєте проблеми з компіляцією, виконайте таку команду: `xcode-select --install`. Докладніше про проблему читайте [на Stack Overflow](http://stackoverflow.com/a/32929012/148072).
    Якщо у вас встановлено Xcode 10.0 або новіший, для збирання з вихідного коду потрібен NPM 6.4.1 або новіший.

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

    Див. [вікі](https://github.com/Automattic/node-canvas/wiki/Installation:-Windows)

</TabItem>
<TabItem value="others">

    Див. [вікі](https://github.com/Automattic/node-canvas/wiki)

</TabItem>
</Tabs>