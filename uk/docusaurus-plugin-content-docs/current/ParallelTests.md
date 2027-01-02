---
id: parallel-tests
title: Паралельні тести в одному spec-файлі
description: "Запускайте тести Mocha або сценарії Cucumber одного spec-файлу одночасно, кожен у власному браузерному контексті WebDriver BiDi, за допомогою mochaOpts.parallelMode або cucumberOpts.parallelMode — різновид пулу браузерів, подібний до fullyParallel у Playwright."
---

Починаючи з v10, WebdriverIO може запускати тести одного spec-файлу одночасно. Кожен `it()` у Mocha або сценарій Cucumber отримує власне вікно браузера ([браузерний контекст](https://w3c.github.io/webdriver-bidi/#browsing-context) WebDriver BiDi) в одному воркері та одній сесії браузера. Використовуйте це для spec-файлів із багатьма незалежними тестами: вони завершуються швидше, і вам не потрібно більше процесів-воркерів чи сесій браузера, бо кожен тест «платить» лише за відкриття вікна.

Це різновид пулу браузерів: тести використовують спільний пул вікон в одному браузері, а не пул браузерів. Якщо ви переходите з Playwright, `parallelMode: 'userContexts'` — найближчий еквівалент [`fullyParallel: true`](https://playwright.dev/docs/test-parallel#parallelize-tests-in-a-single-file): кожен тест отримує власний ізольований контекст. Різниця в тому, що Playwright розподіляє тести файлу між процесами-воркерами, кожен із власним браузером, тоді як WebdriverIO запускає їх одночасно в одному воркері та одному браузері.

Це окремий механізм від [`maxInstances`](./OrganizingTestSuites.md), який запускає цілі spec-файли паралельно, по одному воркеру та одній сесії на spec. Ви можете поєднувати обидва: `maxInstances` визначає, скільки spec-файлів виконується одночасно, а `maxParallelContexts` — скільки тестів виконується одночасно всередині кожного з цих файлів.

:::warning Експериментальна функція
Паралельний режим потребує експериментальної можливості `'wdio:experimentalBiDiCommands'`, яка змінює реалізацію команд елементів у кожному тесті, а не лише в паралельних. Див. [Зміни поведінки BiDi-команд елементів](#behavior-changes-of-the-bidi-element-commands).
:::

## Увімкнення паралельного режиму {#enable-parallel-mode}

Вам потрібно:

- сесія WebDriver BiDi (за замовчуванням, якщо ви не встановили `'wdio:enforceWebDriverClassic': true`),
- можливість `'wdio:experimentalBiDiCommands': true`,
- `@wdio/mocha-framework` або `@wdio/cucumber-framework`. Jasmine не підтримує паралельний режим. З Vitest використовуйте `test.concurrent` та [`vitestOpts.parallelMode`](./VitestFramework.md#configuration).

Chrome та Edge версій від 137 до 156 сповільнюються після кожного великого BiDi-повідомлення, наприклад знімка екрана ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). Використовуйте Chrome 157 або Edge 158 і новіші.

Якщо сесія не використовує BiDi або можливість відсутня, WebdriverIO записує попередження в лог і запускає тести один за одним. Без `parallelMode` нічого не змінюється.

### Mocha {#mocha}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./test/specs/**/*.e2e.ts'],
    maxInstances: 1,
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'mocha',
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000,
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

Spec-файл не потребує змін:

```ts title="test/specs/pages.e2e.ts"
import { browser, $, expect } from '@wdio/globals'

describe('webdriver.io', () => {
    it('shows the API page', async () => {
        await browser.url('https://webdriver.io/docs/api')
        await expect($('h1')).toHaveText('Introduction')
    })

    it('shows the getting started page', async () => {
        await browser.url('https://webdriver.io/docs/gettingstarted')
        await expect($('h1')).toHaveText('Getting Started')
    })
})
```

Обидва тести виконуються одночасно, кожен у власному вікні. `browser.url()`, `$()` та `expect()` діють у вікні того тесту, який їх викликає.

### Cucumber {#cucumber}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./features/**/*.feature'],
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'cucumber',
    cucumberOpts: {
        require: ['./features/step-definitions/**/*.ts'],
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

Кожен сценарій feature-файлу виконується у власному вікні. Профілі (`cucumberOpts.profiles`, `cucumberOpts.file`), spec-файли з номерами рядків (`--spec ./features/login.feature:5`) та опції `tags`, `name`, `order`, `strict`, `dryRun`, `failFast`, `retry` і `retryTagFilter` працюють так само, як і при послідовному запуску. Features, сценарії, кроки та хуки відображаються у звітах так само, як і при послідовному запуску, зокрема з `ignoreUndefinedDefinitions`, `failAmbiguousDefinitions`, `tagsInTitle` та `scenarioLevelReporter`.

## Опції {#options}

| Опція | Значення | За замовчуванням | Опис |
| --- | --- | --- | --- |
| `parallelMode` | `'contexts'`, `'userContexts'` | не встановлено (послідовно) | Вмикає паралельний режим і визначає, скільки спільного мають тести. |
| `maxParallelContexts` | число | `os.cpus().length` | Скільки тестів виконується одночасно. |

Встановлюйте обидві в `mochaOpts` або в `cucumberOpts`.

`maxParallelContexts` задає кількість слотів. Кожен слот виконує по одному тесту за раз, відкриває вікно для наступного тесту, поки виконується поточний, і закриває попереднє вікно у фоновому режимі. Тому протягом короткого часу може бути відкрито до 3 × `maxParallelContexts` вікон плюс перше вікно сесії: кожен слот може тримати одне активне, одне попередньо відкрите й одне вікно, що закривається. Паралельний режим закриває лише ті вікна, які він сам відкрив.

## Вибір між `contexts` і `userContexts` {#choose-between-contexts-and-usercontexts}

| | `'contexts'` | `'userContexts'` |
| --- | --- | --- |
| Вікно на тест | так | так |
| Cookies, `localStorage`, service workers | спільні для всіх тестів | ізольовані для кожного тесту ([user context](https://w3c.github.io/webdriver-bidi/#user-context)) |
| Вхід у систему | один раз, якщо тести повторно використовують cookie сесії | у кожному тесті |
| Підтримка драйверів | будь-який браузер із BiDi | потребує підтримки `browser.createUserContext()`, інакше запуск завершується помилкою |

За замовчуванням обирайте `'contexts'`. Обирайте `'userContexts'`, коли тести не повинні бачити cookies чи сховище одне одного, наприклад тести, що входять у систему як різні користувачі. Як і `'contexts'`, `'userContexts'` повертається до послідовного запуску з попередженням, коли сесія не є WebDriver BiDi або в можливостях відсутня `'wdio:experimentalBiDiCommands'`. Якщо драйвер не підтримує `browser.createUserContext`, запуск завершується помилкою замість повернення до послідовного режиму.

Вкладка чи вікно, яке тест відкриває за допомогою `browser.newWindow(url)`, відкривається з вікна тесту, тому має cookies і сховище цього тесту. Щоб відкрити вікно поза ізоляцією cookies і сховища тесту, створіть його за допомогою `browser.browsingContextCreate()` і отримайте його браузерний контекст із `browser.browsingContexts()`:

```js
const { context } = await browser.browsingContextCreate({ type: 'window' })
await browser.browsingContextNavigate({ context, url: 'https://example.com', wait: 'complete' })
const outside = (await browser.browsingContexts()).find((c) => c.contextId === context)
await outside.$('h1').getText()
```

## Що належить кожному тесту {#what-each-test-owns}

Усередині паралельного тесту ці команди діють у власному вікні тесту:

- навігація: `url`, `back`, `forward`, `refresh`, `getUrl`, `getTitle`
- команди елементів: `$`, `$$`, `shadow$`, `click`, `setValue`, `getText`, команди `waitFor*` та інші
- `execute`, `actions`, `addInitScript`
- cookies: `getCookies`, `setCookies`, `deleteCookies` використовують cookies вікна тесту (його user context у режимі `'userContexts'`), як описано в розділі [Зміни поведінки BiDi-команд елементів](#behavior-changes-of-the-bidi-element-commands)
- `mock()`: мок, створений у паралельному тесті, перехоплює й записує лише запити вікна цього тесту та його фреймів, тому два тести можуть мокати той самий URL. Тест може перевизначити мок того самого URL, створений у `beforeSuite` у `wdio.conf.ts`: мок тесту відповідає в його вікні, а мок із `beforeSuite` продовжує відповідати в інших вікнах. Створіть мок за замовчуванням у `beforeSuite` і перевизначте його в тесті або в хуку `before()` чи `beforeEach()` spec-файлу. Див. [Який мок відповідає на запит](/docs/api/mock#which-mock-answers-a-request)
- `mockClearAll()`, `mockRestoreAll()`: лише моки, створені тестом, зокрема в його хуку `before()` і на вкладках, які він відкрив. Моки, створені в хуку `beforeSuite` у `wdio.conf.ts` поза вікнами тестів, залишаються
- знімки екрана: `saveScreenshot`, `takeElementScreenshot`

## Команди, що викидають помилку в паралельному режимі {#commands-that-throw-in-parallel-mode}

Деякі команди діють на весь браузер або всю сесію, тому не можуть бути спрямовані на вікно окремого тесту. Усередині паралельного тесту вони викидають помилку, замість того щоб вплинути на інший тест:

| Команди | Чому | Що використовувати натомість |
| --- | --- | --- |
| `getWindowSize`, `setWindowSize` | вікно ОС спільне | використовуйте `browser.setViewport()`, щоб задати розмір сторінки тесту. Паралельні тести мають одне спільне вікно ОС |
| `throttleNetwork`, `throttleCPU` | вони застосовуються до всього браузера | запускайте ці тести без паралельного режиму |
| `closeWindow`, `switchToParentFrame` | вони змінюють активне вікно, спільне для всіх тестів | тримайте кожен тест у власному вікні |
| `reloadSession`, `setTimeout` | вони змінюють сесію, спільну для всіх тестів | викликайте їх у хуку `before` у `wdio.conf.ts` |
| `acceptAlert`, `dismissAlert`, `getAlertText`, `sendAlertText` | діалоги належать браузерному контексту | викликайте їх на контексті, який повертає `browser.url()`: `const page = await browser.url('https://webdriver.io'); await page.acceptAlert()`. Використовуйте `page.acceptAlert(text)` замість `sendAlertText(text)`. `dismissAlert()` і `getAlertText()` також працюють на контексті |
| `getComputedRole`, `getComputedLabel` | WebDriver BiDi не може їх зчитати | запускайте ці тести без паралельного режиму |

`switchWindow` було видалено для всіх сесій WebDriver BiDi у v10, а не лише в паралельному режимі. Вона викидає ``switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. Hold the browsing context returned by `browser.url()` or `browser.newWindow()`, or find one with `browser.browsingContexts()`.`` Зберігайте об'єкт контексту замість перемикання на нього.

WebdriverIO автоматично закриває діалоги prompt, якщо ніщо не слухає подію `dialog`, тому зареєструйте слухача (`browser.on('dialog', () => {})`), перш ніж відповідати на prompt у тесті.

Усі інші команди WebDriver Classic також викидають помилку. Дозволені лише `status`, `getTimeouts` та `getWindowHandles`. Якщо команда WebdriverIO у паралельному режимі повертається до WebDriver Classic без того, щоб ви викликали Classic-команду, будь ласка, [повідомте про це](https://github.com/webdriverio/webdriverio/issues/new/choose).

## Хуки та тайм-аути {#hooks-and-timeouts}

### Mocha {#mocha-1}

- `before()` і `after()` у spec-файлі виконуються **один раз для кожного тесту**, а не один раз для `describe`, оскільки кожен тест має власне вікно. Кожен тест виконує `before`, `beforeEach`, сам тест, `afterEach` і `after` у своєму вікні. Налаштування, які мають виконуватися один раз на spec-файл, розміщуйте в хуках `beforeSuite` / `afterSuite` у `wdio.conf.ts`. Вони виконуються один раз, поза будь-яким вікном тесту.
- Оскільки кожен тест виконує власні хуки, хук, що завершився помилкою, впливає лише на свій тест. Невдалий `before()` або `after()` відображається у звіті по одному разу для кожного тесту, а не один раз для `describe`, оскільки паралельний режим виконує його один раз для кожного тесту. Невдалий `beforeEach()` або `afterEach()` не зупиняє інші тести в `describe`. При послідовному запуску Mocha їх пропускає. З `failHookAffectedTests` (за замовчуванням) тест, який пропускається через невдалий `before()` або `beforeEach()`, завершується помилкою з тим самим текстом, що й при послідовному запуску. Відрізнятися може лише назва хука: невдалий `beforeEach()` називає тест свого вікна (`"before each" hook for "t2"`), тоді як послідовний запуск називає перший тест для всіх них.
- Застосовується лише `mochaOpts.timeout`. `this.timeout()` у тесті чи хуку викидає помилку, а `it(...).timeout()` або тайм-аут `describe` ігнорується з попередженням. Див. [Тайм-аути Mocha та хуки WebdriverIO](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks).
- `mochaOpts.bail` і повторні спроби Mocha не підтримуються й призводять до помилки запуску: `mochaOpts.retries`, `this.retries(n)` у `describe` та `it(...).retries(n)`. `this.retries()` у тесті чи хуку викидає помилку. [Повторні спроби WebdriverIO](./Retry.md) (`it(title, fn, retries)`) працюють у паралельному режимі.
- `.only()`, `this.skip()`, `grep`, `fgrep` та `invert` працюють так само, як і при послідовному запуску.
- Помилка, яку не очікує жоден тест (наприклад, таймер, що викидає помилку), призводить до провалу тесту або хука того вікна, з якого вона походить, а інші тести продовжують виконуватися. Як і при послідовному запуску, необроблене відхилення промісу не призводить до провалу тесту, а з `mochaOpts.allowUncaught` помилка завершує воркер. Помилка, що виникає після завершення свого тесту, поки інші тести ще виконуються, призводить до провалу запуску та записується в лог, але жоден тест її не показує (послідовний запуск показує її на тесті, що виконується в той момент). Після закриття останнього вікна така помилка завершує воркер, як і при послідовному запуску. Те саме стосується помилки від event emitter, створеного вашим кодом поза тестом, а в Node.js 22 — помилки з `queueMicrotask()`, оскільки вікно тесту там невідоме.
- `mochaOpts.dryRun`, `forbidPending` і `checkLeaks` поки що не застосовуються в паралельному режимі: тести виконуються, pending-тест не провалюється, а витік глобальних змінних не повідомляється.

### Cucumber {#cucumber-1}

- `BeforeAll` / `AfterAll` та хуки `beforeFeature` / `afterFeature` у `wdio.conf.ts` виконуються один раз на воркер, а не один раз на feature. `BeforeAll` / `AfterAll` відображається у звіті один раз — коли починається і коли завершується: `BeforeAll` як хук першої feature, `AfterAll` як хук останньої feature, як і при послідовному запуску. `beforeFeature` / `afterFeature` отримують uri та feature лише першого feature-файлу, що важливо, коли один воркер виконує кілька feature-файлів, наприклад згруповані spec-файли. Вони виконуються поза вікном будь-якого сценарію, тому не повинні використовувати команди, яким воно потрібне.
- `Before` / `After`, `BeforeStep` / `AfterStep` та хуки сценаріїв і кроків у `wdio.conf.ts` виконуються для кожного сценарію у вікні цього сценарію.
- `cucumberOpts.strict` за замовчуванням має значення `true`, як і в Cucumber: pending-крок призводить до провалу запуску. Встановіть `strict: false`, щоб дозволити йому пройти.
- З `failFast` сценарії, які вже виконуються в інших вікнах, завершуються після першого провалу. Сценарії, які не розпочалися, позначаються як пропущені, як і при послідовному запуску.
- З `ignoreUndefinedDefinitions: true` неоднозначний крок (з `failAmbiguousDefinitions: false`) призводить до провалу запуску. Послідовний запуск у цьому випадку проходить.
- Форматери Cucumber (`format`, `formatOptions`, `publish`) не запускаються, тому не записують жодного файлу.
- Помилка, яку не очікує жоден крок (наприклад, таймер, що викидає помилку, або необроблене відхилення промісу), призводить до провалу кроку або хука того вікна, з якого вона походить, як і при послідовному запуску, а інші сценарії продовжують виконуватися. Помилка, що виникає після завершення свого сценарію, поки інші сценарії ще виконуються, призводить до провалу запуску та записується в лог, але жоден крок її не показує (послідовний запуск показує її на кроці, що виконується в той момент). Те саме стосується помилки від event emitter, створеного вашим кодом поза сценарієм, а в Node.js 22 — помилки з `queueMicrotask()`, оскільки вікно сценарію там невідоме. Помилка в `BeforeAll` / `AfterAll` призводить до провалу цього хука, як і при послідовному запуску.

### Обидва фреймворки {#both-frameworks}

Вікно тесту закривається одразу після завершення тесту. Не запускайте таймери чи проміси, які продовжують працювати після завершення тесту.

## Зміни поведінки BiDi-команд елементів {#behavior-changes-of-the-bidi-element-commands}

`'wdio:experimentalBiDiCommands': true` замінює реалізацію кількох команд елементів у кожному тесті сесії, послідовному чи паралельному:

- `addValue` і `clearValue` надсилають синтетичні DOM-події, а не довірені (trusted) події клавіатури.
- `getAttribute` дотримується правил WebDriver щодо значень властивостей і атрибутів.
- `click` надсилається через Actions API.
- На сторінці без хоста, як-от `about:blank`, `setCookies` викидає помилку для cookie без `domain`.
- `getCookies`, `setCookies` і `deleteCookies` використовують сховище cookies вікна (розділ сховища WebDriver BiDi його user context), як це робить Puppeteer. `getCookies` і `deleteCookies` зберігають cookies, які сторінка бачить за доменом і шляхом, або, якщо у фільтрі вказано `domain`, cookies цього домену, незалежно від того, яка сторінка відкрита. Secure cookies та розділені (CHIPS) cookies залишаються в результаті, зокрема cookie хоста сторінки, розділений під іншим сайтом верхнього рівня. `setCookies` надсилає `domain` так, як його вказано: `example.com` — це cookie лише для хоста, `.example.com` також поширюється на піддомени. `getCookies(filter, sourceOrigin)` зчитує розділ сховища WebDriver BiDi цього origin, а `getCookies(filter, null)` — усі cookies вікна. `sameSite` у результаті записано в нижньому регістрі. Помилки BiDi не повторюються через WebDriver Classic.

Запустіть свій набір тестів один раз із цією можливістю та без `parallelMode`, щоб знайти тести, які залежать від поведінки Classic.

## Репортери {#reporters}

Репортери, що розширюють [`@wdio/reporter`](./CustomReporter.md), відображають паралельні тести під правильним набором і прив'язують команду до тесту, чий браузерний контекст її надіслав.

`@wdio/allure-reporter` підтримує паралельний режим із Mocha та Cucumber. З Mocha він записує результат тесту, коли завершуються тест і його хуки `afterEach()` та `after()`. Хуки `before()` і `after()` у паралельному режимі виконуються один раз для кожного тесту, тому звіт показує їхні фікстури один раз для кожного тесту. З Cucumber кожен сценарій зберігає власний результат, кроки та вкладення.

`@wdio/spec-reporter` підтримує паралельний режим: кожен блок `describe` у Mocha та кожен сценарій Cucumber відображається під власним батьківським елементом, навіть коли тести виконуються одночасно.

`@wdio/cucumberjs-json-reporter` підтримує паралельний режим: кожен сценарій зберігає власні кроки, хуки, рядки кроків і вкладення. Вкладення з коду, що виконується поза сценарієм, як-от хук `after` WebdriverIO, потрапляє до сценарію, що розпочався останнім. Невдалого хука `BeforeAll` або `AfterAll` немає в JSON, оскільки немає сценарію, до якого його можна прив'язати.

`@wdio/html-reporter` підтримує паралельний режим із Mocha та Cucumber. Він показує кожен лог, знімок екрана та відео під тестом, який їх надіслав, навіть якщо вони надходять із хука або після завершення тесту. Подія з коду, що виконується поза тестом, як-от хук `AfterAll` або зворотний виклик `browser.on()` (слухач діє для всієї сесії та отримує події всіх вікон тестів), потрапляє до тесту, що розпочався останнім, і репортер записує попередження в лог. Подія, що сталася до першого тесту (наприклад, хук `before` конфігурації), потрапляє до першого тесту, що розпочинається.

`@wdio/video-reporter` записує кожен паралельний тест в окреме відео та прикріплює його до цього тесту в Allure.

Власний репортер не повинен припускати, що тест завершується до початку наступного. Див. [Репортери та паралельні тести](./CustomReporter.md#reporters-and-parallel-tests).

## Хмарні провайдери {#cloud-vendors}

Хмарні провайдери записують одне відео, один набір логів і один статус тесту на сесію браузера. У паралельному режимі багато тестів використовують спільну сесію, тому панель провайдера не може розділити відео, логи чи статус успіху/провалу за тестами. `userContexts` також потребує підтримки `browser.createUserContext` (і `browser.removeUserContext` з Mocha) гридом провайдера. Паралельний режим ще не тестувався на жодному хмарному провайдері.

Ми рекомендуємо вимикати паралельний режим під час запуску на хмарному провайдері та використовувати [`maxInstances`](./OrganizingTestSuites.md) для паралельного запуску spec-файлів. Щоб вимкнути його, видаліть `parallelMode` з опцій фреймворку. Якщо ви видалите лише `'wdio:experimentalBiDiCommands'`, тести виконуватимуться один за одним, а кожен запуск записуватиме попередження в лог.

## Усунення несправностей {#troubleshooting}

### `parallelMode: "contexts" requires 'wdio:experimentalBiDiCommands': true to be set in capabilities` {#parallelmode-contexts-requires-wdioexperimentalbidicommands-true-to-be-set-in-capabilities}

Додайте `'wdio:experimentalBiDiCommands': true` до можливостей. Без цього тести виконуються один за одним. З Cucumber повідомлення виглядає так: `Parallel mode (cucumberOpts.parallelMode: "contexts") requires "wdio:experimentalBiDiCommands" to be set in capabilities`.

### `... is set but the browser session does not support WebDriver Bidi` {#-is-set-but-the-browser-session-does-not-support-webdriver-bidi}

Сесія використовує WebDriver Classic. Видаліть `'wdio:enforceWebDriverClassic': true` з можливостей або використовуйте браузер і драйвер із підтримкою WebDriver BiDi. З Cucumber повідомлення виглядає так: `Parallel mode (cucumberOpts.parallelMode: "contexts") requires a WebDriver Bidi session. Falling back to sequential execution.`

### `parallelMode: "userContexts" requires browser.createUserContext and browser.removeUserContext, which this driver does not support` {#parallelmode-usercontexts-requires-browsercreateusercontext-and-browserremoveusercontext-which-this-driver-does-not-support}

Драйвер не може створювати user contexts. Використовуйте `parallelMode: 'contexts'` або оновіть браузер і драйвер. З Cucumber повідомлення виглядає так: `cucumberOpts.parallelMode "userContexts" requires browser.createUserContext, which this driver does not provide. Use a driver with BiDi user context support or set parallelMode to "contexts" (shares cookies and storage between scenarios).`

### `... is not supported inside parallel mode tests because ...` або `... is not supported in parallel mode` {#-is-not-supported-inside-parallel-mode-tests-because--or--is-not-supported-in-parallel-mode}

Тест викликав команду з розділу [Команди, що викидають помилку в паралельному режимі](#commands-that-throw-in-parallel-mode). Використовуйте альтернативу з таблиці.

### `bail is not supported in parallel mode` / `retries is not supported in parallel mode` {#bail-is-not-supported-in-parallel-mode--retries-is-not-supported-in-parallel-mode}

Видаліть `mochaOpts.bail` або `mochaOpts.retries`, або `this.retries(n)` / `.retries(n)` тесту, названого в помилці, або запустіть spec-файл без `parallelMode`. Щоб повторити тест у паралельному режимі, використовуйте [повторні спроби WebdriverIO](./Retry.md) (`it(title, fn, retries)`).

### `Suite-level hooks (before()/after()) run once per test in parallel mode` {#suite-level-hooks-beforeafter-run-once-per-test-in-parallel-mode}

Spec-файл містить хуки `before()` або `after()`. Вони виконуються для кожного тесту. Перенесіть налаштування, які мають виконуватися лише один раз, до `beforeSuite` / `afterSuite` у `wdio.conf.ts`.

## Пов'язані сторінки {#related-pages}

- [Організація наборів тестів](./OrganizingTestSuites.md): паралельний запуск spec-файлів за допомогою `maxInstances`
- [Шардинг](./Sharding.md): розподіл набору тестів між машинами
- [Фреймворки](./Frameworks.md): усі опції Mocha та Cucumber
- [Протоколи автоматизації](./AutomationProtocols.md): WebDriver BiDi та WebDriver Classic