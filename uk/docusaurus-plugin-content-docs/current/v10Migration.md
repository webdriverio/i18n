---
id: v10-migration
title: З v9 на v10
description: Оновлення проєкту WebdriverIO v9 до v10, включно з усіма критичними змінами та навичкою для агента програмування, яка застосовує цей посібник.
---

Цей посібник описує критичні зміни WebdriverIO `v10` і те, що вам потрібно з ними зробити.

На відміну від попередніх мажорних версій, більшість цих змін не може застосувати [codemod](https://github.com/webdriverio/codemod) WebdriverIO, бо вони залежать від того, що насправді означають ваші тести. [Застарілі сигнатури команд](#legacy-command-signatures) нижче — це механічні заміни. Кожен інший розділ пояснює, як знайти місця у вашому наборі тестів, яких стосується зміна.

## Міграція за допомогою агента програмування {#migrate-with-a-coding-agent}

Дайте своєму агенту навичку міграції на v10 і попросіть його перенести набір тестів на WebdriverIO v10 за цією сторінкою. Навичка описує процедуру: що шукати, який codemod запускати і коли зупинитися. Ця сторінка є джерелом істини щодо кожної зміни.

Установіть її з проєкту, який ви оновлюєте. [Skills CLI](https://skills.sh) читає [`.agents/skills/wdio-v10-migration/SKILL.md`](https://github.com/webdriverio/webdriverio/blob/main/.agents/skills/wdio-v10-migration/SKILL.md) з цього репозиторію і записує його в каталог навичок вибраних вами агентів:

```sh
npx skills add webdriverio/webdriverio --skill wdio-v10-migration
```

`--skill wdio-v10-migration` встановлює цю навичку. Навички для роботи з репозиторієм WebdriverIO позначені як внутрішні й не пропонуються. CLI запитує, для яких агентів виконати встановлення, і записує навичку в каталог проєкту кожного агента. Ви також можете прикріпити цей файл до чату.

Строгі селектори та прості списки `specs` / `exclude` у capabilities проявляються лише під час запуску набору тестів. Навичка не може визначити їх лише з вихідного коду.

## Node.js {#nodejs}

WebdriverIO v10 потребує Node.js 22.23.4, 24.22.1 або 26.12.1 чи пізнішого випуску цих гілок. Це перші випуски з [оновленим сховищем CA](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases) після компрометації проміжного CA eMudhra. Node.js 18 і 20 більше не підтримуються, а Node.js 23 і 25 не підтримуються. CI покриває Node.js 22, 24 і 26.

## Компонентні тести {#component-tests}

Браузерний раннер, як і раніше, працює в Chrome 90, Edge 90, Firefox 90 і Safari 14.1 або новіших. Див. [Підтримка браузерів](/docs/component-testing#browser-support).

Код, переданий у `browser.execute`, залишається на рівні ES2021, щоб він міг виконуватися у старіших браузерах під час тестування. Ця нижня межа не змінилася.

## Mocha {#mocha}

`@wdio/mocha-framework` і `@wdio/browser-runner` залежать від [Mocha 12](https://mochajs.org/blog/mocha-12-stable/). Mocha 12 потребує Node.js `^20.19.0 || >=22.12.0`, що покривається нижньою межею v10 — Node.js 22.23.4.

```diff
- mochaOpts: { compilers: ['ts:ts-node/register'] }
+ mochaOpts: { require: ['ts-node/register'] }
```

`mochaOpts.compilers` більше немає. Mocha видалила давно застарілий прапорець `--compilers`, тож залишені відображення компіляторів ігноруються. Завантажуйте транспілятори чи інші файли налаштування через `mochaOpts.require`.

WebdriverIO дотримується тайм-ауту Mocha: `this.timeout()` у тесті чи хуку та `mochaOpts.timeout: 0`, що вимикає тайм-аут. У v9 WebdriverIO ігнорував `this.timeout()` у тесті, а з 9.22 `mochaOpts.timeout: 0` призводив до провалу кожного тесту ("Timeout after -3ms"). Аргумент `retry` у WebdriverIO не запускає тест повторно після тайм-ауту. Див. [Тайм-аути Mocha та хуки WebdriverIO](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks), зокрема щодо `mochaOpts.parallelMode`. Нове у v10: [паралельні тести в одному spec-файлі](./ParallelTests.md) з `mochaOpts.parallelMode` або `cucumberOpts.parallelMode`, а також [`@wdio/vitest-framework`](./VitestFramework.md) для запуску специфікацій Vitest з `framework: 'vitest'`.

`failHookAffectedTests` за замовчуванням має значення `true`. Невдалий хук `before` або `beforeEach` призводить до провалу тестів, які цей хук пропустив. Встановіть `mochaOpts.failHookAffectedTests` у `false`, щоб повідомляти лише про хук.

Назва хука містить опис або ім'я функції хука, як у Mocha: `"before each" hook: login for "my test"` для `beforeEach('login', fn)` чи `beforeEach(function login () {})`, або жодного імені для анонімного хука: `"before each" hook for "my test"`. У v9 вона містила `wrappedHook` — ім'я обгортки WebdriverIO. Цю назву ви бачите в помилці тесту, який пропустив невдалий хук, та в назвах хуків кореневого рівня, наприклад в Allure.

Використовуйте `expect-webdriverio` 8, див. [expect-webdriverio 8](#expect-webdriverio-8). Mocha може завантажити цей пакет двічі в одному процесі; він спільно використовує стан перевірок між цими копіями ([expect-webdriverio#2221](https://github.com/webdriverio/expect-webdriverio/pull/2221)).

Зміни Mocha 12, які можуть проявитися через `mochaOpts`:

- `grep` приймає сучасні прапорці RegExp.
- `ui` і далі може бути `bdd`, `tdd`, `qunit` або `exports`. Власні інтерфейси мають зберігати суфікс `*-bdd`, `*-tdd` або `*-qunit`.
- `parallel` і далі не підтримується. Паралелізмом специфікацій керує WDIO; пул воркерів Mocha видасть помилку, якщо ви його ввімкнете.

Mocha 12 орієнтована передусім на ESM (`"type": "module"`). Програмний виклик `require('mocha')` і далі працює в Node 22 завдяки `require(esm)`. CLI Mocha у WDIO (`wdio run … --mochaOpts.*`) не змінився; власний CLI Mocha тепер використовує `util.parseArgs` замість yargs.

## Cucumber {#cucumber}

`@wdio/cucumber-framework` залежить від [`@cucumber/cucumber` 13](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300).

Cucumber 13 потребує Node.js 22, 24 або 26 чи новішого. Він не працює на Node.js 20, 23 або 25. Пакет фреймворку оголошує діапазон v10, який також виключає Node.js 23 і 25.

```diff
- cucumberOpts: { tagExpression: '@smoke' }
+ cucumberOpts: { tags: '@smoke' }
```

`tagExpression` не має псевдоніма. Його встановлення викидає помилку, щоб залишений фільтр не міг непомітно запустити всі сценарії.

Cucumber 13 більше не експортує `Cli`. Програмні запуски виконуються через `runCucumber` з `@cucumber/cucumber/api`, який адаптер уже використовує.

Інші критичні зміни Cucumber 13 (неоднозначні шляхи форматерів, паралельні воркери, `BeforeAll` / `AfterAll`) описано в [посібнику з оновлення Cucumber](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300).

### `strict` і профілі {#strict-and-profiles}

`cucumberOpts.strict` за замовчуванням має значення `true`, як у Cucumber: незавершений (pending) крок призводить до провалу запуску, а репортери все одно показують крок як pending. Встановіть `strict: false`, щоб зберегти поведінку v9.

Використовуються значення з профілю або файлу конфігурації Cucumber: файл у `cucumberOpts.file` або, якщо його немає, стандартний файл Cucumber у робочій теці (`cucumber.js`, `.cjs`, `.mjs`, `.json`, `.yaml` або `.yml`). Значення в `cucumberOpts` має перевагу над профілем; раніше перевагу мали також значення за замовчуванням WebdriverIO (наприклад, `retry: 0`), тож профіль міг задати лише кілька опцій. Списки `require` та `import` профілю теж завантажуються разом зі списками в `cucumberOpts`. `paths`, `requireModule` і `loader` профілю не використовуються, і воркер записує попередження в лог: використовуйте `specs` і `cucumberOpts.requireModule` (WebdriverIO має власний завантажувач TypeScript). Тека в `require` або `import` профілю також не завантажується, з попередженням: використовуйте glob, наприклад `features/support/**/*.js`. Видаліть файл конфігурації Cucumber, який ви не використовуєте, або встановіть `cucumberOpts.file: false`.

### Хуки `BeforeAll` та `AfterAll` {#beforeall-and-afterall-hooks}

`BeforeAll` / `AfterAll` у Cucumber тепер відображаються у звітах як хук фічі, успішний чи невдалий (раніше невдалий не потрапляв у жоден звіт). Команди браузера та логи консолі з його тіла належать хуку: раніше ті, що з `AfterAll`, відносилися до останнього кроку останнього сценарію. Allure показує кожен із них як фікстуру фічі (встановіть `disableMochaHooks: true`, щоб приховати успішні), а `@wdio/json-reporter` перелічує його в `hooks` фічі. Власні хуки WebdriverIO `beforeFeature` / `afterFeature` у звітах не відображаються.

### uid фічі {#feature-uid}

uid фічі Cucumber — це шлях до файлу фічі від `rootDir`, а не ім'я файлу: `features/admin/login.feature:1:1` замість `login.feature:1:1`. Два файли фіч з однаковою назвою в різних теках більше не мають спільного uid. `parent` і `fullTitle` сценарію використовують цей uid. `%`, `:` і `#` у шляху кодуються як `%25`, `%3A` і `%23`, тож `uid.split(':')[1]` і далі є номером рядка, а `#` лише починає номер частини. У згрупованих специфікаціях з випадковим порядком фіча, яка починається знову, має uid набору `<uid>#2`.

З `scenarioLevelReporter: true` значення `historyId` в Allure береться з `fullTitle`, тож з цією зміною історія Allure кожного сценарію починається заново. Вона також починається заново, коли змінюється `rootDir` або шлях до файлу фічі. Щоб зберегти одну історію для файлів конфігурації в різних теках, встановіть однаковий `rootDir` у кожному з них.

## Jasmine {#jasmine}

`@wdio/jasmine-framework` залежить від [Jasmine 6](https://jasmine.github.io/upgrade-guides/6.0). Jasmine 6 тестується на Node.js 20, 22 і 24. Нижня межа v10 — Node.js 22.23.4 — уже покриває цей діапазон.

`jasmineNodeOpts` видалено. Налаштовуйте Jasmine через `jasmineOpts`. Встановлення `jasmineNodeOpts` викидає помилку:

```text
The option "jasmineNodeOpts" was removed in WebdriverIO v10. Use "jasmineOpts" instead.
```

```diff
- jasmineNodeOpts: { defaultTimeoutInterval: 60000 }
+ jasmineOpts: { defaultTimeoutInterval: 60000 }
```

`jasmineOpts.failFast` більше не зчитується. Використовуйте `jasmineOpts.stopOnSpecFailure`. Залишений `failFast` не зупиняє набір тестів. `failFast` у Cucumber — це інша опція, і вона досі працює.

```diff
- jasmineOpts: { failFast: true }
+ jasmineOpts: { stopOnSpecFailure: true }
```

`jasmineOpts.stopSpecOnExpectationFailure` видалено. Використовуйте `jasmineOpts.oneFailurePerSpec`. Встановлення старого ключа викидає помилку:

```text
The option "jasmineOpts.stopSpecOnExpectationFailure" was removed in WebdriverIO v10. Use "jasmineOpts.oneFailurePerSpec" instead.
```

```diff
- jasmineOpts: { stopSpecOnExpectationFailure: true }
+ jasmineOpts: { oneFailurePerSpec: true }
```

Синхронні матчери Jasmine знову синхронні. У v9 глобальний `expect` був `expectAsync` із Jasmine, тож `expect(1).toBe(1)` повертав проміс. У v10 вбудовані матчери Jasmine та матчери, які ви додаєте через `jasmine.addMatchers`, повертають `undefined`. Матчери WebdriverIO, асинхронні матчери Jasmine та матчери з `jasmine.addAsyncMatchers` і далі повертають проміс, тож продовжуйте використовувати для них `await`. Вам не потрібно змінювати `await expect($('#logo')).toBeDisplayed()` на `expectAsync()`: глобальний `expect` сам надсилає матчери WebdriverIO до `expectAsync`. `await expect(1).toBe(1)` і далі працює.

Невдала синхронна перевірка без `await` тепер призводить до провалу специфікації. У v9 це був відхилений проміс: якщо його ніхто не очікував, специфікація могла пройти, а в лозі залишалося лише необроблене відхилення. Після оновлення перегляньте специфікації, які почнуть провалюватися. У v9 вони мали приховану помилку, і виправлення потрібне в тесті або в застосунку, а не у виклику `expect`:

```js
it('saves the form', async () => {
    const onSave = jasmine.createSpy('onSave')
    await submitForm(onSave)
    // v9: проходив, навіть коли `onSave` не викликався
    // v10: провалюється, коли `onSave` не викликався
    expect(onSave).toHaveBeenCalled()
})
```

Результат синхронного матчера тепер `undefined`, тож `.then()` або `.catch()` на ньому викидає `TypeError`:

```diff
- expect(total).toBe(3).then(() => log('ok'))
+ expect(total).toBe(3)
+ log('ok')
```

Інші наслідки цієї зміни:

- `oneFailurePerSpec` тепер зупиняє специфікацію на першій невдалій перевірці: одразу для синхронного матчера і коли проміс завершується — для асинхронного матчера з `await`.
- Шпигунські матчери Jasmine працюють без `await`. У v9 `toHaveBeenCalled`, `toHaveSpyInteractions` і `toHaveNoOtherSpyInteractions` провалювалися з "Does not take arguments", а невикликаний шпигун проходив без `await`.
- `jasmine.addMatchers` більше не замінюється, тож Jasmine більше не показує попередження "Monkey patching detected".

Невдалий `afterAll` тепер призводить до провалу запуску. У v9 репортер показував невдалий хук, але запуск усе одно проходив. Spec-файл, який починає провалюватися через це, мав приховану помилку у v9: виправте хук.

`toHaveSize` має два значення. Для значення WebdriverIO це матчер WebdriverIO, який перевіряє розмір елемента: елемент, масив елементів (включно з результатом `$$().filter()`), `Element[]`, multi-remote елемент, браузер, контекст перегляду, мок, обгортку `some()` або проміс, наприклад ланцюжковий `$()`. Для будь-якого іншого значення це матчер Jasmine, який перевіряє довжину. У v9 завжди виконувався матчер Jasmine.

```js
expect([1, 2]).toHaveSize(2)                                   // Jasmine, синхронно
await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO, асинхронно
```

Типи підпорядковуються тим самим правилам. `@wdio/jasmine-framework` тепер типізує глобальний `expect` матчерами Jasmine, а також матчерами WebdriverIO та асинхронними матчерами Jasmine, які повертають проміс. Видаліть `expect-webdriverio/jasmine-wdio-expect-async` з `types` у вашому `tsconfig.json`, бо він типізує кожен матчер як асинхронний. Додайте `jasmine`, якщо його там немає:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "types": ["node", "@wdio/globals/types", "expect-webdriverio/jasmine-wdio-expect-async", "@wdio/jasmine-framework"]
+        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
     }
 }
```

`expect.oneOf()` і `expect.multiRemote()` тепер також працюють у специфікаціях Jasmine. Раніше їх не було в `expect` Jasmine під час виконання.

## expect-webdriverio 8 {#expect-webdriverio-8}

`@wdio/globals`, `@wdio/runner` і `@wdio/browser-runner` потребують `expect-webdriverio` 8 як peer-залежність. У v9 це були `expect-webdriverio` 5, 6 або 7. Якщо ваш `package.json` містить `expect-webdriverio`, оновіть його до версії 8 в тій самій зміні, що й пакети `@wdio/*`.

`expect-webdriverio` 8 має власні критичні зміни. Його [посібник з міграції з v7 на v8](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v7-to-v8) перелічує кожну зміну та її заміну. Якщо ви переходите з `expect-webdriverio` 5 або 6, прочитайте також його [посібник з міграції з v5 на v6](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v5-to-v6): версія 8 видаляє API, які були оголошені застарілими у версіях від 5.6.9 до 6.0.0. Версія 7 не має посібника з міграції. Вона додає підтримку multi-remote, а `toMatchSnapshot()` і `toMatchInlineSnapshot()` для `$$()` тепер зберігають `outerHTML` кожного елемента: оновіть ці знімки. Ці зміни найімовірніше вплинуть на набір тестів:

- `toHaveText` для `$$()` порівнює елементи за індексами. Очікуваний масив в іншому порядку, ніж на сторінці, провалюється. Використовуйте порядок сторінки, `expect.oneOf()` або `expect.arrayContaining()`.
- Масив очікуваних значень для одного елемента призводить до провалу `toHaveText`, `toHaveHTML`, `toHaveComputedLabel`, `toHaveComputedRole` і `toHaveElementClass`. Використовуйте `expect.oneOf()`. Для `toHaveElementClass` масив означав «має будь-який із цих класів»: використовуйте `expect.oneOf()` або окрему перевірку для кожного класу, якщо елемент повинен мати всі.
- Матчер списку (`expect.arrayContaining()`, `expect.arrayOf()`) для одного елемента або з `some()` викидає помилку. Для `$$()` він порівнює значення всіх елементів одразу.
- Відсутній атрибут або властивість ніколи не збігаються, навіть із матчером, який не приймає значення, наприклад `expect.not.stringContaining()`.
- `URL`, `Set`, `Map` і двійкові значення порівнюються за вмістом. Перевірка, яка проходила помилково, тепер може провалитися.
- Допоміжні типи більше не глобальні. Файл, що використовує `Test`, `TestResult`, `Scenario` або `WdioCustomMatchers` без імпорту, провалюється з `Cannot find name`: використовуйте `Frameworks.Test`, `Frameworks.TestResult` і `Frameworks.Scenario` з `@wdio/types` та `ExpectWebdriverIO.Matchers`.
- `setFeatureFlags()` і опцію `featureFlags` видалено.
- Видалено такі застарілі API: `setOptions` (використовуйте `setDefaultOptions`), `getConfig` (використовуйте `getDefaultOptions`), `matchers` (використовуйте `wdioCustomMatchers`), `toHaveAttr` (використовуйте `toHaveAttribute`), `toHaveClass` (використовуйте `toHaveElementClass`), `toBeRequestedWithResponse()` (використовуйте `toBeRequestedWith({ response })`) і `expect-webdriverio/types` (використовуйте `expect-webdriverio/expect-global`).
- Хуки `beforeAssertion` і `afterAssertion` отримують ім'я псевдоніма, який викликав тест, для `toBeExisting`, `toBePresent`, `toHaveLink`, `toHaveValue` і `toBeRequested`. У v9 вони отримували ім'я матчера за псевдонімом, наприклад `toExist` для `toBeExisting`.
- У multi-remote браузері передавайте в `expect` результат `$$()`. Звичайний масив, як-от `[...elements]` або `Array.from(elements)`, не розпізнається як елементи, і перевірка провалюється.

У multi-remote браузері одна перевірка перевіряє кожен екземпляр, а `expect.multiRemote()` задає одне очікуване значення для кожного екземпляра. Див. [Перевірки в Multiremote](/docs/multiremote#assertions).

`autoAssertOnTestEnd: false` тепер діє. v9 його ігнорувала, тож невдачі м'яких перевірок завжди призводили до провалу тесту. Якщо ви встановили цю опцію, викликайте `expect.assertSoftFailures()` у своїх тестах або видаліть опцію: інакше невдача м'якої перевірки більше не провалює тест.

## Пакети драйверів {#driver-packages}

WebdriverIO v10 запускає Firefox, Edge і Safari з `geckodriver` 8, `edgedriver` 8 і `safaridriver` 3. У v9 використовувалися `geckodriver` і `edgedriver` 6 або 7 та `safaridriver` 1 або 2. WebdriverIO встановлює їх сам, тож вам не потрібно їх перелічувати. Якщо ваш `package.json` містить один із них, оновіть його в тій самій зміні, що й пакети `@wdio/*`.

`geckodriver` і `edgedriver` приймають `@wdio/logger` як peer-залежність, тож вони ведуть лог через логер вашої інсталяції WebdriverIO. У v9 `geckodriver` і `edgedriver` приносили власну копію `@wdio/logger`, і ця друга копія очищала файл логу в `outputDir`. Виконайте `npm ls @wdio/logger`: кожна копія має бути версії 10. Плагін або сервіс, який досі залежить від версії 9, має той самий ефект.

[Примітки щодо оновлення драйверів](https://github.com/webdriverio/driver#upgrading-to-geckodriver-8-edgedriver-8-and-safaridriver-3) перелічують усі зміни. Ці зміни можуть вплинути на проєкт WebdriverIO:

- Завантаження драйверів використовують `HTTPS_PROXY` і `HTTP_PROXY`. У v9 завантаження `geckodriver` і `edgedriver` їх ігнорували. Якщо у вашому середовищі задано проксі, але CDN драйвера має бути доступний напряму, додайте його хост до `NO_PROXY`.
- `geckodriver` більше не читає `GECKODRIVER_FILEPATH`. Використовуйте `GECKODRIVER_PATH`.
- `wdio:edgedriverOptions` і `wdio:safaridriverOptions` приймають `spawnOpts`, як і `wdio:chromedriverOptions`.

## Завантаження браузерів {#browser-downloads}

У v9 WebdriverIO самостійно розпаковував zip-файли Chrome, Chromium і Chromedriver. У v10 він використовує системну команду `unzip` на Linux і macOS (`tar.exe` або PowerShell на Windows). Полегшені Docker-образи, як-от `node:24-slim`, її не мають: встановіть її, див. [Docker](/docs/docker#images-where-webdriverio-downloads-the-browser).

У v9 завантаження Chrome, Chromium, Firefox і Chromedriver використовували `HTTPS_PROXY` і `HTTP_PROXY`. У v10 вони використовують їх лише тоді, коли у вашому проєкті встановлено `proxy-agent` або коли Node.js запускається з `NODE_USE_ENV_PROXY=1`. WebdriverIO записує в лог попередження, коли змінну проксі встановлено, але завантаження її проігнорує. Див. [Проксі для завантаження браузерів і драйверів](/docs/proxy#proxy-for-browser-and-driver-downloads).

## Проксі з `setGlobalDispatcher` {#proxy-with-setglobaldispatcher}

WebdriverIO v10 використовує `undici` 8. У v9 використовувався `undici` 6. Якщо ваша конфігурація викликає `setGlobalDispatcher` з власного `undici`, оновіть цей пакет до версії 8. WebdriverIO не бачить диспетчер, встановлений `undici` 6 або `undici` 7 старішим за 7.27: його запити тоді оминають цей проксі без жодної помилки.

## Профіль Chrome у Windows {#chrome-profile-on-windows}

У v9 воркер тестраннера у Windows давав Chrome теку профілю `wdio-chrome-<worker id>-<time>` в `outputDir` (або в тимчасовій теці), якщо ваші capabilities не задавали `--user-data-dir`. Тека залишалася на диску після запуску, а дві сесії одного воркера, наприклад екземпляри multi-remote воркера, могли отримати одну й ту саму теку.

У v10 WebdriverIO не додає теку профілю. ChromeDriver дає кожній сесії власний тимчасовий профіль у системній тимчасовій теці, зокрема й після `reloadSession()`, як на Linux і macOS. Щоб зберегти профіль, наприклад його аварійні дампи `Crashpad`, задайте власний `--user-data-dir`. WebdriverIO ніколи його не змінює і не видаляє. Дайте кожній сесії власну теку: capabilities у файлі конфігурації лаунчер зчитує один раз, тож задавайте теку в `beforeSession`, який виконується в кожному воркері:

```js
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const config = {
    // ...
    beforeSession (config, capabilities) {
        if (!/chrom/i.test(capabilities.browserName ?? '')) {
            return
        }
        const chromeOptions = capabilities['goog:chromeOptions'] ??= {}
        if (chromeOptions.args?.some((arg) => arg.includes('user-data-dir'))) {
            return
        }
        chromeOptions.args = [...(chromeOptions.args ?? []), `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'my-profile-'))}`]
    }
}
```

Ці теки залишаються на диску після запуску: видаліть їх, коли вони вам більше не потрібні.

У multi-remote конфігурації `capabilities` має окремий запис для кожного екземпляра: зробіть те саме для кожного `capabilities[name].capabilities`. З W3C capabilities використовуйте `capabilities.alwaysMatch`.

## Глобальна змінна Multi-remote {#multi-remote-global}

Глобальну змінну `multiremotebrowser` у нижньому регістрі видалено з `@wdio/globals`, а також із глобальних змінних `eslint-plugin-wdio`. Використовуйте `multiRemoteBrowser`.

```diff
- import { multiremotebrowser } from '@wdio/globals'
+ import { multiRemoteBrowser } from '@wdio/globals'
```

## Capabilities {#capabilities}

`specs` і `exclude` у capabilities більше не зчитуються. Використовуйте `wdio:specs` і `wdio:exclude`.

```diff
  capabilities: [{
      browserName: 'chrome',
-     specs: ['./test/specs/chrome/**/*.js'],
-     exclude: ['./test/specs/chrome/skip.js']
+     'wdio:specs': ['./test/specs/chrome/**/*.js'],
+     'wdio:exclude': ['./test/specs/chrome/skip.js']
  }]
```

Ключі конфігурації верхнього рівня залишаються `specs` і `exclude`. Залишений простий список у capability не вибирає файли для цієї capability. Тоді capability використовує `specs` і `exclude` верхнього рівня.

Псевдоніми `tunnelIdentifier` і `parentTunnel` видалено з типів опцій Sauce Labs. Використовуйте `tunnelName` і `tunnelOwner`.

## `--shard` {#--shard}

`--shard` нумерується з одиниці. У v9 `--shard 0/4` не запускав жодної специфікації і проходив, а `--shard 0/1` запускав усі специфікації. Тепер обидва провалюються з `the "shard.current" value has to be an integer between 1 and "shard.total"`. CI-матриця з індексом від 0 має використовувати значення від 1 до 4.

## TypeScript {#typescript}

Типи `Element`, `MultiRemoteBrowser` і `MultiRemoteElement`, що експортувалися з `webdriverio`, видалено. Використовуйте глобальний простір імен `WebdriverIO`.

```diff
- import type { Element } from 'webdriverio'
- const elem: Element = await $('#foo')
+ const elem: WebdriverIO.Element = await $('#foo')
```

`ChainablePromiseElement` тепер оголошує `then`, а `ChainablePromiseArray` оголошує `then`, `catch` і `finally`. Ланцюжкові типи описують значення до `await`. Вони більше не відповідають очікуваному (awaited) значенню:

```ts
let elem: ChainablePromiseElement
elem = await $('h1')
// TS2741: Property 'then' is missing in type 'Element' but required in type 'ChainablePromiseElement'.

let elems: ChainablePromiseArray
elems = await $$('li')
// TS2322: Type 'ElementArray' is not assignable to type 'ChainablePromiseArray'.
```

Типізуйте очікуване значення як `WebdriverIO.Element` або `WebdriverIO.ElementArray`:

```diff
- let elem: ChainablePromiseElement = await $('h1')
- let elems: ChainablePromiseArray = await $$('li')
+ let elem: WebdriverIO.Element = await $('h1')
+ let elems: WebdriverIO.ElementArray = await $$('li')
```

Обидва ланцюжкові типи тепер відповідають `T extends PromiseLike<unknown>`. Умовний тип, що перевіряє `PromiseLike`, для `$()` і `$$()` обирає іншу гілку, ніж у v9. Наприклад, `Awaited<ChainablePromiseElement>` тепер є `WebdriverIO.Element`, а `Awaited<ChainablePromiseArray>` — `WebdriverIO.ElementArray`.

Властивості неочікуваного `$$()` змінили тип. Вони доступні одразу, ще до завершення запиту, тож читайте їх без `await` чи `.then()`:

| Властивість | v9 | v10 |
|---|---|---|
| `selector` | `Promise<Selector>` | `Selector \| undefined` |
| `parent` | `Promise<...>` | батьківський елемент, не проміс (див. нижче) |
| `foundWith` | немає | команда, що знайшла список, напр. `$$` або `custom$$` |
| `props` | немає | додаткові аргументи цієї команди |

```diff
- const selector = await $$('li').selector
+ const selector = $$('li').selector
```

У ланцюжковому запиті, як-от `$('form').$$('input')`, `parent` є ланцюжковим `$('form')`, доки список не завершить завантаження, а після цього — отриманим елементом. Очікуйте список перед тим, як використовувати `parent` як елемент.

Під час виконання `filter()`, `filterSeries()` і `slice()` для списку `$$()` повертають список елементів, а не звичайний масив. Результат зберігає `selector`, `foundWith`, `parent` і `props` вихідного списку. У v9 `filter()` повертав звичайний масив без цих властивостей. Типи поки що цього не відображають: `filter()` і `filterSeries()` оголошено як такі, що повертають `Promise<WebdriverIO.Element[]>`, а `slice()` повертає `WebdriverIO.Element[]`, тож TypeScript повідомляє про помилку, коли ви читаєте ці властивості в результаті.

WebdriverIO не виконує запит повторно для самого похідного списку: індекс за його кінцем не чекає на нові збіги і ніколи не повертає елемент, який виключив фільтр. Його члени — це все ще елементи вихідного запиту з їхніми оригінальними `selector` та `index`. Якщо член стає застарілим, WebdriverIO знову отримує його з вихідного запиту за тим самим індексом, і це може бути інший елемент, якщо сторінка змінилася. Код, що повторно виконує запит списку за його властивостями, наприклад `parent[foundWith](selector, ...props)`, отримує повний список, а не відфільтрований.

Опубліковані пакети встановлюють `typeScriptVersion` у 6.0.3 — версію TypeScript, з якою компілюється цей репозиторій.

`browser.mock()` приймає `URLPattern` з `urlpattern-polyfill` та нативний `URLPattern` (глобальний у Node.js 24 і типізований бібліотекою `dom` у TypeScript 6).

TypeScript 6 оголошує застарілими `"moduleResolution": "node"` і `"baseUrl"` та робить `strict` значенням за замовчуванням. `create-wdio` тепер генерує `"moduleResolution": "bundler"` для ESM-проєктів і `"NodeNext"` для CommonJS-проєктів. Якщо ви оновлюєте TypeScript в наявному проєкті, змініть ці опції у своєму `tsconfig.json`.

Для ESM-проєкту:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
+        "moduleResolution": "bundler",
         "module": "ESNext"
     }
 }
```

Для CommonJS-проєкту використовуйте `NodeNext` для обох опцій, як це робить `create-wdio`:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
-        "module": "CommonJS"
+        "moduleResolution": "NodeNext",
+        "module": "NodeNext"
     }
 }
```

TypeScript 6 також змінює значення `types` за замовчуванням на `[]`, тож він більше не завантажує всі встановлені пакети `@types/*`. Якщо ваш `tsconfig.json` не має списку `types`, глобальні змінні, як-от `describe` та `it` з Mocha, провалюються з `Cannot find name`. Перелічіть пакети типів, які використовують ваші тести, як це робить `create-wdio`. Наприклад, із Mocha:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
+        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
     }
 }
```

`npm create wdio@latest` записує `compilerOptions.target` і `compilerOptions.lib` як `es2024`. Для перевірки типів цього файлу потрібен TypeScript 5.7 або новіший. `tsx`, який запускає конфігурацію і тести, не перевіряє типи, тож старіший компілятор має значення лише тоді, коли ви самі запускаєте `tsc`.

Наявний `tsconfig.json` не перезаписується. Згенерована конфігурація, що розширює іншу конфігурацію, зберігає `target` і `lib` батьківської.

У хуку `afterAssertion` тип `params.result` тепер `{ pass, message }`, як його надають матчери. У v9 тип був `{ result, message }`, але `params.result.result` під час виконання завжди був `undefined`. Читайте `params.result.pass`:

```diff
  afterAssertion (params) {
-     console.log(params.matcherName, params.result.result)
+     console.log(params.matcherName, params.result.pass)
  }
```

`pass` дорівнює `true`, коли значення збігається з очікуваним, зокрема й з `.not`. Отже, з `.not` перевірка проходить, коли `pass` дорівнює `false`. Хук не повідомляє, чи використав тест `.not`.

## Хуки команд {#command-hooks}

Команда елемента запускає хуки `beforeCommand` і `afterCommand` один раз, з аргументами команди. У v9 вона запускала їх 2 або 3 рази, і перший виклик отримував `[]` як `args`. Команда, що виконується всередині іншої (наприклад, `getElementText` у `getText`), і далі має власну пару. Хуки не запускаються для функції подій `emit`. Хук, який підраховує команди або вимірює їхній час, бачить кожну команду один раз.

Для команди елемента `beforeCommand` виконується до того, як WebdriverIO чекає на елемент, тож там елемент ще може бути відсутнім. `afterCommand` виконується після очікування і всіх повторних спроб, з результатом або помилкою останньої спроби. Хук, якому потрібен знайдений елемент, використовує `afterCommand`.

Команда, змінена через `overwriteCommand()`, і ланцюжковий запит на промісі (`$('a').$('b')`) і далі можуть запускати хуки більше одного разу.

## Репортери {#reporters}

Подія браузера `result` передається репортерам як `client:afterCommand`. Це корисне навантаження та тип `AfterCommandArgs` більше не мають властивості `name`. Читайте натомість `command`. Власні команди вже надсилали `command`.

```diff
  onAfterCommand(args) {
-     console.log(args.name)
+     console.log(args.command)
  }
```

### Власні репортери з Cucumber {#custom-reporters-with-cucumber}

У послідовному запуску Cucumber тепер надсилає `test:end` після кожного кроку (або кожного сценарію з `scenarioLevelReporter`), тож `onTestEnd` виконується, як з Mocha і Jasmine. Спроба сценарію, яку Cucumber запускає повторно з `scenarioLevelReporter`, завершується `onTestRetry` і не отримує `onTestEnd`. Завершуйте свою роботу для тесту в `onTestEnd`, а для такої спроби — в `onTestRetry`. Репортер, що виконує цю роботу в `onTestPass` або `onTestFail`, а також в `onTestEnd`, бо Cucumber не надсилав `onTestEnd`, тепер виконує її двічі.

Крок, що провалюється в спробі, яку Cucumber запускає повторно, тепер викликає `onTestRetry`, а не `onTestFail`. WebdriverIO видаляє цю спробу з `this.counts` перед викликом `onSuiteRetry`. Див. [Власний репортер](/docs/customreporter).

### Allure {#allure}

`addEnvironment(name, value)` в `@wdio/allure-reporter` видалено. Він нічого не робив. Задавайте рядки середовища через [`reportedEnvironmentVars`](/docs/allure-reporter) в опціях репортера Allure.

### JSON-репортер {#json-reporter}

`state.failed` враховує лише останню спробу тесту, що запускався повторно. У v9 він враховував кожну невдалу спробу. З `retries` у Mocha, `retry` у Cucumber із `scenarioLevelReporter` і `retry` у Vitest попередні спроби залишаються в `suites[].tests` зі `state: 'failed'` і `retried: true`: пропускайте їх, коли ваш скрипт підраховує тести. З `retry` у Cucumber на рівні кроків попередніх спроб у файлі немає. З Vitest хук повторної спроби та хук, чия помилка є провалом його тесту, не враховуються в `state.failed`.

### JUnit-репортер {#junit-reporter}

У multi-remote запуску `classname` тестового випадку і властивість `capabilities` називають кожен екземпляр і його браузер, наприклад `chromeA-chrome_155_0_8059_85_mac+chromeB-chrome_155_0_8059_85_mac.a_test_case`. У v9 ця частина була порожньою (`.a_test_case`). Оновіть фільтри за цими значеннями. Історія цих тестів у вашому CI-інструменті один раз почнеться заново.

### Cucumber JSON-репортер {#cucumber-json-reporter}

`wdio-cucumberjs-json-reporter` переїхав до репозиторію WebdriverIO як [`@wdio/cucumberjs-json-reporter`](/docs/cucumberjs-json-reporter). Пакет спільноти призначений лише для v9: він встановлює `@wdio/reporter` 9 і `@wdio/logger` 9.

```sh
npm uninstall wdio-cucumberjs-json-reporter
npm install @wdio/cucumberjs-json-reporter --save-dev
```

`reporters: ['cucumberjs-json']` залишається без змін: для цього імені WebdriverIO завантажує `@wdio/cucumberjs-json-reporter`. Замініть імпорти у файлах кроків:

```diff
- import cucumberJson from 'wdio-cucumberjs-json-reporter'
+ import cucumberJson from '@wdio/cucumberjs-json-reporter'
```

Опції ті самі. JSON-файли точніше відповідають формату Cucumber JSON. Перевірте інструменти та скрипти, які їх читають:

- `id` сценарію — це `<feature id>;<scenario id>`, а для сценарію в `Rule:` — `<feature id>;<rule id>;<scenario id>`, як у форматі Cucumber JSON. Раніше частини не мали роздільника.
- `id` фічі зберігає символи, як-от `:` і `/` (лише пробіли стають `-`), як у форматі Cucumber JSON. Назви JSON-файлів не змінюються, але частина з назвою фічі довша за 200 байтів (наприклад, багато не-ASCII символів) обрізається і закінчується хешем (Linux дозволяє 255 байтів у назві файлу), а назва пристрою Windows, як-от `con`, починається з `_`.
- `keyword` фічі та сценарію — це ключові слова файлу, наприклад `Scenario Outline` або `Fonctionnalité`, як у форматі Cucumber JSON. Раніше вони завжди були `Feature` і `Scenario`.
- Сценарії та кроки мають `line`.
- Теги мають вигляд `{ name, line }`, як у форматі Cucumber JSON; теги сценарію отримують рядок файлу фічі. Раніше це були внутрішні об'єкти Cucumber з `location`, `id` або `astNodeId` (випадковим при кожному запуску), а теги сценарію не мали рядка.
- Хуки — це кроки з `hidden: true` і без `name`. Раніше хук мав порожнє `name`.
- Аргумент doc string — це `{ content, line }`. Раніше це був текст doc string.
- Хук, який Cucumber пропускає (після невдалого хука або хук, що повертає `'skipped'`), має статус `skipped`, а хук, що повертає `'pending'`, має `pending`, як у форматі Cucumber JSON. Раніше вони були `passed`.
- Статус неоднозначного кроку — `ambiguous`, як у форматі Cucumber JSON, а його `error_message` перелічує відповідні визначення кроків. Раніше це був `skipped` без причини або `failed` з `cucumberOpts.failAmbiguousDefinitions`.
- Статус невизначеного кроку — `undefined`. Раніше це був `failed` або `pending` з `cucumberOpts.ignoreUndefinedDefinitions`.
- Сценарій, який Cucumber запускає повторно (`cucumberOpts.retry`), містить лише кроки останньої спроби. Раніше він містив кроки всіх спроб.
- З `cucumberOpts.tagsInTitle` назви фіч і сценаріїв, ідентифікатори та назви файлів не містять тегів.
- Коли воркер запускає кілька файлів фіч (згруповані специфікації), репортер записує окремий файл для кожної фічі. Раніше всі сценарії потрапляли у файл першої фічі.
- У multi-remote сесії метадані беруться з першого екземпляра.

Раніше були відсутні або неправильні: кроки `*`, ключове слово кроків `But`, вкладення з хука WebdriverIO `before`, об'єкт, вкладений як `text/plain` (це JSON-текст, а не `[object Object]`), і JSON-рядок, вкладений як `application/json` (він залишається як є і не кодується вдруге). Ключові слова кроків відповідають заголовку `# language:` файлу фічі, потім `cucumberOpts.language` (опція `language` репортера — лише коли `cucumberOpts.language` не задано). З `cucumberOpts.scenarioLevelReporter: true` репортер не записує файл і записує попередження в лог: формату потрібні кроки.

### Відеорепортер {#video-reporter}

`wdio-video-reporter` переїхав до репозиторію WebdriverIO як [`@wdio/video-reporter`](/docs/video-reporter). Пакет спільноти призначений лише для v9: він встановлює `@wdio/reporter` 9 і `@wdio/logger` 9.

```sh
npm uninstall wdio-video-reporter
npm install @wdio/video-reporter --save-dev
```

Пакет спільноти сам встановлював ffmpeg. `@wdio/video-reporter` цього не робить: [встановіть ffmpeg](/docs/video-reporter#install-ffmpeg) на кожній машині, де запускаються тести, зокрема в CI та в Docker-образах, або задайте опцію `ffmpegPath` чи змінну середовища `FFMPEG_PATH`. Без ffmpeg репортер записує попередження в лог і не створює відео.

```sh
brew install ffmpeg                                         # macOS
sudo apt-get update && sudo apt-get install -y ffmpeg       # Ubuntu, Debian
winget install --id Gyan.FFmpeg -e                          # Windows
```

`reporters: ['video']` залишається без змін: для цього імені WebdriverIO завантажує `@wdio/video-reporter`. Замініть імпорти з `wdio-video-reporter` на `@wdio/video-reporter`. Опції ті самі, з такими змінами:

- `snapshotCommands` використовує останню частину ендпоінтів W3C WebDriver. Старе значення за замовчуванням також містило назви JSON Wire Protocol, як-от `buttonup`, `moveto`, `keys` або `accept_alert`. Ці назви ніколи не збігаються з командою v10. Використовуйте назви зі [списку за замовчуванням](/docs/video-reporter#snapshotcommands), наприклад `actions`, `value` або `accept`.
- У сесії WebDriver BiDi репортер також знімає кадр після `url`, `back`, `forward`, `refresh` і `actions`.
- У сесії WebDriver BiDi репортер знімає кадри через WebDriver BiDi, а наступна команда чекає на кадр попередньої команди (приблизно 50–70 мс у Chrome), щоб кожен кадр показував сторінку своєї команди. Раніше в Chrome знімок екрана на початку навігації WebDriver BiDi міг змусити тест чекати 10 секунд.
- У multi-remote сесії кадр знімають лише команди першого екземпляра. Раніше команди кожного екземпляра знімали кадр першого екземпляра.
- Команда `GET` лише читає сторінку, тож вона не дає кадру, окрім як з `recordAllActions`. Раніше `getUrl`, `getSize` чи `getValue` давали кадр, бо остання частина їхнього ендпоінту (`url`, `rect`, `value`) є в `snapshotCommands`.
- Дата в назвах відеофайлів має формат `YYYY-MM-DD--HH-MM-SS-mmm` на кожній машині. Раніше використовувалася локаль машини.
- `videoFormat` приймає `webm` (за замовчуванням) і `mp4`. Раніше `videoFormat: 'default'` створював відео mp4; тепер він записує попередження в лог і створює відео webm. Використовуйте `videoFormat: 'mp4'`.
- З репортером Allure тест без відео більше не отримує порожнє відеовкладення.

### HTML-репортер {#html-reporter}

`wdio-html-nice-reporter` переїхав до репозиторію WebdriverIO як [`@wdio/html-reporter`](/docs/html-reporter). Старий пакет призначений лише для v9.

```sh
npm uninstall wdio-html-nice-reporter
npm install @wdio/html-reporter --save-dev
```

Ім'я репортера — `html`. Змініть ім'я в `reporters` та імпорти:

```diff
- import { ReportAggregator } from 'wdio-html-nice-reporter'
+ import { ReportAggregator } from '@wdio/html-reporter'

  reporters: [
-     ['html-nice', { outputDir: './reports/html-reports/' }]
+     ['html', { outputDir: './reports/html-reports/' }]
  ]
```

Опції ті самі. Також змініть таке:

- `ReportEvents` надходить з `@wdio/html-reporter`. Тести, які досі використовують `@rpii/wdio-report-events`, працюють, бо обидва надсилають однакові події.
- Скрипт командного рядка — `node_modules/@wdio/html-reporter/build/makeReport.js`. Раніше це був `node_modules/wdio-html-nice-reporter/lib/makeReport.js`.
- З Cucumber звіт рахує сценарії, а не кроки, і враховує лише останню спробу сценарію, що запускався повторно.
- Скрипт `makeReport.js` завершується з кодом виходу 1, коли не створює повного звіту, тож крок CI тепер може провалитися. Раніше він завжди завершувався з 0. Тепер він використовує свій аргумент теки, приймає назву звіту як третій аргумент і не відкриває браузер, коли задано `CI`.
- JSON-файли не містять облікових даних. `info` зберігає лише поля, які використовує звіт, а `info.capabilities` зберігає лише назви браузера, платформи та пристрою. Набори не мають `hooksAndTests`, а `info.retry` — це спроба spec-файлу. Перевірте скрипти, які читають ці файли.

## `$` є строгим {#-is-strict}

`$` тепер представляє __рівно один__ елемент. Якщо селектор знаходить більше одного елемента, команда викидає `StrictSelectorError` замість того, щоб мовчки використати перший збіг:

```js
// v9 — клікає першу кнопку, навіть якщо їх 12
await $('button').click()

// v10
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
// Use `$$("button")` to work with all matches, `$$("button")[0]` if you explicitly want the first one,
// or narrow down the selector so it matches a single element.
```

Це відповідає [локаторам Playwright](https://playwright.dev/docs/locators#strictness). Cypress поводиться інакше: його запити можуть знаходити кілька елементів, а саме команди дій, як-от [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn), за замовчуванням відхиляють суб'єкт із кількох елементів. Селектор, що мовчки знаходить кілька елементів, майже завжди є прихованою помилкою: сьогодні він проходить, але взаємодіє з неправильним елементом, щойно хтось додасть на сторінку другу кнопку.

Правило застосовується до кожного кроку ланцюжка (`$('form').$('input')`) і до кожного типу селектора, який приймає `$`, — рядкових селекторів (включно з тими, що проникають у shadow DOM), JS-функцій, мобільних селекторів і посилань на власні стратегії.

### Що не змінилося {#what-did-not-change}

- `$$` і далі повертає нуль або багато елементів.
- Спеціальні допоміжні команди `custom$`, `shadow$` і `react$` не є строгими — вони й далі повертають свій перший збіг, як і їхні відповідники `$$`.
- Селектор, який нічого не знаходить, і далі повертає ліниво отримуваний елемент, тож `waitForExist` і [автоочікування](/docs/autowait) поводяться як раніше.
- Передача посилання на елемент, наприклад `$(await browser.getActiveElement())`, завжди посилається на один вузол і ніколи не перевіряється.

### Як перевірити свій набір тестів {#how-to-audit-your-suite}

Для цього немає codemod: лише ви можете сказати, чи є другий збіг помилкою, чи навмисним. Два практичні підходи:

1. __Запустіть свій набір тестів.__ Кожне порушення викидає помилку із селектором і кількістю збігів, чого зазвичай достатньо, щоб одразу все виправити.
2. __Перевірте широкі селектори заздалегідь.__ Для кожного загального `$(...)` у ваших page objects виведіть, скільки елементів він насправді знаходить:

   ```js
   console.log(await $$('button').length) // 12 → `$('button')` занадто широкий
   ```

Потім або звузьте селектор — бажано до запиту, орієнтованого на користувача, як-от `$('button=Submit')` або `$('aria/Submit')`, див. [Селектори](/docs/selectors), — або явно вкажіть, що вам потрібен перший збіг:

```js
await $('button[type="submit"]').click()
// ...або, якщо вам справді потрібен перший
await $$('button')[0].click()
```

### Відмова від строгого режиму {#opting-out}

Для окремого запиту:

```js
await $('button', { strict: false }).click()
```

Для всього проєкту, з відновленням поведінки v9:

```js title="wdio.conf.js"
export const config = {
    // ...
    strictSelectors: false
}
```

Елемент пам'ятає, як його було запитано, тож повторне отримання — після застарілого посилання на елемент або через `waitForExist` — зберігає строгість початкового виклику.

:::info

Під капотом строгий `$` надсилає запит `findElements` замість `findElement`, оскільки підрахунок збігів — єдиний спосіб забезпечити дотримання правила. В обох випадках це один запит-відповідь, але це помітно для власних сервісів і моків WebDriver, які орієнтуються на команду `findElement`.

:::

## Селектори за текстом посилання {#link-text-selectors}

У сесії WebDriver BiDi `=text` і `*=text` тепер знаходять лише посилання, як у WebDriver Classic. У v9 в сесії BiDi вони також знаходили інші елементи, наприклад `<button>` з таким текстом. Такий селектор тепер не знаходить елемента. Для іншого елемента вкажіть його тег або використайте його доступне ім'я:

```diff
- await $('=Save').click()
+ await $('button=Save').click()

- await $('*=Sav').click()
+ await $('button*=Sav').click()
```

`aria/Save` також працює. Див. [Селектори](/docs/selectors).

## Списки елементів до `await` {#element-lists-before-await}

Починаючи з v10, `$$()` повертає [`ElementArray`](/docs/api/browser/$$): справжній масив, який можна очікувати через `await`. У v9 `$$()` без `await` був промісом.

| `$$('li')` до `await` | v9 | v10 |
| --- | --- | --- |
| `instanceof Promise` | `true` | `false` |
| `Array.isArray()` | `false` | `true` |
| `then`, `catch`, `finally` | функції | функції, доки список не завантажено |

Доки список не завантажено, `length` є промісом, а `[...list]`, `Array.from(list)` і `for...of` викидають `Cannot synchronously iterate over an element list that has not resolved yet`.

Те саме стосується `custom$$`, `shadow$$` і `react$$`, а також `$$()` у multi-remote браузері. `$()` без `await` і далі є промісом.

`await` дає той самий список, завантажений і без `then`. Тоді `length` — це число, і `for...of`, `[...list]` та `Array.from()` працюють. До `await` ви можете використовувати `for await`, індекс (`$$('li')[0]`), `at()`, `slice()` і асинхронні методи ітерації (`map`, `filter`, `forEach`, ...). Ці методи повертають проміс: очікуйте результат `filter()` через `await`, перш ніж читати індекс.

Індекс за кінцем списку `$$(selector)` не є `undefined`, навіть після `await`. Це елемент, який чекає, доки список досягне цього індексу, як `$$('li')[5]` до `await`: `isExisting()` повертає `false`, а команда, як-от `getText()`, викидає `Index out of bounds` — обидва після `waitforTimeout`. У v9 `(await $$('li'))[5]` був `undefined`. Тож `if (list[5])` завжди істинне, а `list.at(5)` ніколи не є `undefined`. Порівнюйте індекс з `length`, яка не чекає:

```diff
  const list = await $$('li')
- if (list[5]) {
+ if (list.length > 5) {
```

Після `await` від'ємний індекс, а також список із `slice()` або `filter()`, дають `undefined` за кінцем. До `await` `list[i]` з цілим індексом 0 або більше, а також `at()`, дають проміс, який завжди є істинним.

Код, що очікує значення лише тоді, коли воно є `Promise`, або читає `length` без `await`, не викидає помилки. Він читає проміс як довжину: `list.length > 0` і цикл на кшталт `for (let i = 0; i < list.length; i++)` бачать `false`, але `if (list.length)` і `list.length !== 0` бачать `true`. Завжди використовуйте `await` для значення. `await` для вже завантаженого значення повертає це значення:

```diff
- if (value instanceof Promise) {
-     value = await value
- }
+ value = await value
```

```diff
- if ($$('button').length > 0) {
+ if (await $$('button').length > 0) {
```

## Застарілі сигнатури команд {#legacy-command-signatures}

v9 ще приймала старіші позиційні форми і видавала попередження. v10 приймає лише об'єкт опцій.

[Codemod](https://github.com/webdriverio/codemod) для v10 переписує `addCommand` і `overwriteCommand`, коли третій аргумент — булеве значення, `getHTML(true)` і `getHTML(false)`, а також `getCookies`, коли фільтр — рядок або масив з одного елемента. Виклик `getCookies` з більш ніж одним іменем залишається без змін, бо один фільтр відповідає одному імені.

Спочатку встановіть codemod. WebdriverIO від нього не залежить.

```sh
npm install jscodeshift @wdio/codemod
npx jscodeshift -t ./node_modules/@wdio/codemod/v10 ./e2e/
```

Для файлів TypeScript використовуйте `--parser=tsx`.

### `addCommand` і `overwriteCommand` {#addcommand-and-overwritecommand}

```diff
- browser.addCommand('myFn', fn, true)
+ browser.addCommand('myFn', fn, { attachToElement: true })

- browser.overwriteCommand('click', fn, true)
+ browser.overwriteCommand('click', fn, { attachToElement: true })
```

Булевий третій аргумент є помилкою TypeScript. Під час виконання він викидає:

```
Passing a boolean as the third argument to `addCommand` was removed in WebdriverIO v10. Use `addCommand(name, fn, { attachToElement: true })`.
```

`proto` і `instances` належать до того самого об'єкта опцій. Пропустіть третій аргумент, щоб прикріпити команду до браузера.

### `getCookies` {#getcookies}

Фільтри у вигляді рядка та масиву рядків відхиляються. Передайте [об'єкт фільтра cookie](https://w3c.github.io/webdriver-bidi/#type-storage-CookieFilter). Один виклик фільтрує одне ім'я; викличте команду знову для іншого імені.

```diff
- await browser.getCookies('session')
- await browser.getCookies(['session', 'auth'])
+ await browser.getCookies({ name: 'session' })
+ await browser.getCookies({ name: 'auth' })
```

`getCookies()` без аргументів і далі повертає всі cookie, видимі сторінці.

### `getHTML` {#gethtml}

```diff
- await $('h1').getHTML(false)
+ await $('h1').getHTML({ includeSelectorTag: false })
```

`getHTML()` без аргументів і далі включає власний тег елемента.

### `newWindow` {#newwindow}

`windowName` і `windowFeatures` більше немає. Вони застосовувалися лише до WebDriver Classic. Команда і далі приймає `type`:

```diff
- await browser.newWindow('https://webdriver.io', {
-     windowName: 'WebdriverIO window',
-     windowFeatures: 'width=420,height=230,resizable,scrollbars=yes,status=1',
- })
+ await browser.newWindow('https://webdriver.io', { type: 'window' })
```

Використовуйте `type: 'tab'`, щоб відкрити вкладку.

У сесії WebDriver BiDi `newWindow()` повертає новий [контекст перегляду](/docs/api/browsingContext) і не перемикається на нього. У v9 він перемикався. Тож `browser.closeWindow()` після `newWindow()` тепер закриває першу вкладку, а не нову. Виконуйте команди для нової вкладки на контексті, який повертає `newWindow()`, і закривайте його через `closeWindow()` на цьому контексті:

```diff
- await browser.newWindow('https://webdriver.io', { type: 'tab' })
- console.log(await browser.getTitle())
- await browser.closeWindow()
+ const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })
+ console.log(await tab.getTitle())
+ await tab.closeWindow()
```

У TypeScript тип результату — `WebdriverIO.BrowsingContext | { handle, type }`, бо сесія WebDriver Classic повертає дескриптор вікна. У сесії BiDi звузьте тип: `await browser.newWindow(url, { type: 'tab' }) as WebdriverIO.BrowsingContext`.

Браузер залишається на першій вкладці. Видаліть виклик `switchWindow()`, який повертався до неї: `switchWindow` викидає помилку в сесії BiDi. Див. [`switchToFrame`](#switchtoframe) щодо моделі контекстів перегляду.

### `startActivity` {#startactivity}

Приймається лише об'єкт опцій. `appWaitPackage`, `appWaitActivity` і `optionalIntentArguments` більше немає. Вони застосовувалися лише до видаленого HTTP-ендпоінту Appium. `mobile: startActivity` їх не приймає, і їх передача викидає помилку.

```diff
- await browser.startActivity('com.example.app', '.MainActivity')
- await browser.startActivity({
-     appPackage: 'com.example.app',
-     appActivity: '.MainActivity',
-     appWaitPackage: 'com.example.app',
-     appWaitActivity: '.MainActivity',
-     optionalIntentArguments: '--ez extra true',
- })
+ await browser.startActivity({
+     appPackage: 'com.example.app',
+     appActivity: '.MainActivity',
+ })
```

## Видалені команди {#removed-commands}

`browser.throttle` і застарілі команди `touchAction` видалено.

| v9 | v10 |
| --- | --- |
| `browser.throttle('Regular3G')` | [`browser.throttleNetwork('Regular3G')`](/docs/api/browser/throttleNetwork) |
| `browser.touchAction(...)` / `element.touchAction(...)` | [Actions API](/docs/api/browser/action) з сенсорним вказівником або мобільні команди [`tap`](/docs/api/mobile/tap) і [`swipe`](/docs/api/mobile/swipe) |

Сенсорний жест з Actions API:

```js
await browser.action('pointer', { parameters: { pointerType: 'touch' } })
    .move({ x: 100, y: 500 })
    .down()
    .move({ x: 100, y: 100, duration: 300 })
    .up()
    .perform()
```

## `setValue` для полів дати, часу, діапазону та кольору {#setvalue-on-date-time-range-and-color-inputs}

Для поля введення типу `range`, `date`, `datetime-local`, `month`, `week`, `time` або `color` `setValue` тепер задає значення напряму і запускає лише події `input` і `change`. У v9 він очищав поле і вводив клавіші, тож формат дати залежав від локалі браузера.

Передавайте значення у форматі поля. Значення, яке браузер не може розібрати, викидає `The browser rejected the value "<value>" for this input, which keeps its previous value.`, так само як і порожнє значення для поля діапазону:

```diff
- await $('input[type="date"]').setValue('10/04/2026')
+ await $('input[type="date"]').setValue('2026-10-04')
```

Використовуйте `2026-10-04` для дати, `14:30` для часу, `#rrggbb` для кольору і число для діапазону. Застосунок або тест, що очікує події клавіш на цих полях, їх не отримає.

## `uploadFile` {#uploadfile}

`browser.uploadFile()` видалено. Він архівував локальний файл у zip і надсилав його на ендпоінт Selenium `file`, який не є частиною WebDriver або WebDriver BiDi. Задавайте поле вибору файлу через [`element.setFiles()`](/docs/api/element/setFiles).

```diff
- const remotePath = await browser.uploadFile('/path/to/file.png')
- await $('#file-upload').setValue(remotePath)
+ await $('#file-upload').setFiles('/path/to/file.png')
+ await $('#file-upload').setFiles(['/path/to/a.png', '/path/to/b.png'])
```

`setFiles` потребує сесії BiDi. Шляхи відкриває браузер. Відносний шлях обчислюється відносно `process.cwd()`. Підготовка файлів у Selenium Grid не є частиною v10. Набір тестів, що покладався на `uploadFile` для передачі байтів на вузол, має розмістити файл там, де браузер може його прочитати, а потім викликати `setFiles`.

У класичній локальній сесії `element.setValue('/local/path')` і далі вводить шлях, який локальний браузер уже бачить. Сирий ендпоінт Selenium залишається доступним як `browser.file()` для користувачів Grid, які викликають його напряму.

## `executeAsync` {#executeasync}

`browser.executeAsync` і `element.executeAsync` видалено. Передавайте `async`-функцію в [`execute`](/docs/api/browser/execute). Значення, що повертає функція, включно з поверненим промісом, є результатом команди. Тайм-аут `script` і далі діє, зокрема й у сесії WebDriver BiDi: скрипт, що виконується довше, провалюється з помилкою `script timeout`. Для тайм-ауту `script`, довшого за [`bidiResponseTimeout`](/docs/configuration#bidiresponsetimeout) (180 секунд за замовчуванням), збільште обидва.

```ts
const result = await browser.execute(async (a, b) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return a + b
}, 1, 2)
```

Приберіть колбек WebDriver `done`. Рядковий скрипт, що очікував цей колбек як останній аргумент, має натомість повертати проміс. Під час виконання `executeAsync` не є функцією.

## `switchToFrame` {#switchtoframe}

`browser.switchToFrame` більше не є публічною командою.

У сесії WebDriver BiDi `switchFrame` і `switchWindow` викидають помилку. Вкладка, вікно і фрейм — це `WebdriverIO.BrowsingContext`, який ви тримаєте. `browser.url()` переходить у початковому контексті верхнього рівня сесії і повертає його. `browser.newWindow()` повертає новий контекст і не перемикається на нього. `context.frame()` повертає дочірній фрейм. `context.parent` — це фрейм, з якого ви його відкрили.

```ts
const page = await browser.url('https://example.com')
const other = await browser.newWindow('https://webdriver.io', { type: 'tab' })
console.log(await page.getTitle())
const frame = await page.frame('iframe')
console.log(await frame.$('h1').getText())
const pages = await browser.browsingContexts()
```

`context.url` — це рядок URL документа. Переходьте в утримуваному контексті через `context.navigate(url)`. Метадані завантаження з `browser.url()` доступні як `context.request`.

У сесії Classic і далі викликайте `switchFrame` з елементом або з `null` для верхнього фрейму. Рядок чи функція там відхиляються.

```diff
- await browser.switchToFrame(await $('iframe'))
- await browser.switchToFrame(null)
+ await browser.switchFrame($('iframe'))
+ await browser.switchFrame(null)
```

## `setTimeout` {#settimeout}

Ключ JSON Wire Protocol `page load` відхиляється. Використовуйте `pageLoad`.

```diff
- await browser.setTimeout({ 'page load': 10000 })
+ await browser.setTimeout({ pageLoad: 10000 })
```

`implicit` і `script` не змінилися.

## Доступ до екземплярів multi-remote {#multi-remote-instance-access}

Multi-remote браузер більше не зберігає кожну сесію як окрему властивість. Те саме стосується multi-remote елемента. Щоб звернутися до однієї сесії, використовуйте `getInstance` і `select`.

```diff
- await browser.myChromeBrowser.url('https://webdriver.io')
- await (await browser.$('button')).myChromeBrowser.click()
+ await browser.getInstance('myChromeBrowser').url('https://webdriver.io')
+ await (await browser.$('button')).getInstance('myChromeBrowser').click()
```

Розширення TypeScript, яке додає `myChromeBrowser: WebdriverIO.Browser` до `WebdriverIO.MultiRemoteBrowser`, більше не відповідає властивості під час виконання. Видаліть це розширення і викликайте `getInstance`.

З тестраннером і ввімкненим `injectGlobals` ім'я екземпляра і далі є глобальною змінною (`myChromeBrowser.url(...)`). Ця глобальна змінна — це окрема сесія. Вона не є `browser.myChromeBrowser`.

Результати команд зберігають порядок capabilities: перший запис належить першому ключу в об'єкті capabilities.

`browser.$$()` у multi-remote браузері повертає `WebdriverIO.MultiRemoteElementArray`, а не звичайний `MultiRemoteElement[]`. Це все ще масив, тож читання за індексом, як-от `elements[0]`, і далі працює.

Його методи `map`, `filter`, `forEach`, `find`, `findIndex`, `some`, `every` і `reduce` асинхронні, як у `WebdriverIO.ElementArray`, і повертають проміс, зокрема й після `await`. Те саме стосується списків, які повертають `custom$$()`, `react$$()` і `shadow$$()`. У v9 це були синхронні методи звичайного масиву:

```diff
  const items = await browser.$$('li')
- const ids = items.map((item) => item.selector)
+ const ids = await items.map((item) => item.selector)
```

`custom$()`, `react$()`, а для елемента — `shadow$()`, `nextElement()`, `previousElement()` і `parentElement()` повертають один `WebdriverIO.MultiRemoteElement`, як і `$()`. У v9 вони повертали по одному елементу на екземпляр у звичайному масиві. Отримуйте елемент одного браузера через `getInstance`:

```diff
- const [chromeHost, firefoxHost] = await browser.custom$('byTestId', 'host')
- await chromeHost.click()
+ const host = await browser.custom$('byTestId', 'host')
+ await host.getInstance('myChromeBrowser').click()
```

`custom$$()`, `react$$()`, а для елемента — `shadow$$()` повертають один `WebdriverIO.MultiRemoteElementArray`, як і `$$()`. У v9 вони повертали по одному списку на екземпляр у звичайному масиві. Кожен запис звертається до кожного екземпляра. Екземпляр, що знаходить менше елементів, не має елемента за цим індексом:

```diff
- const [chromeItems, firefoxItems] = await browser.custom$$('byTestId', 'item')
- await chromeItems[0].click()
+ const items = await browser.custom$$('byTestId', 'item')
+ await items[0].getInstance('myChromeBrowser').click()
```

`WebdriverIO.MultiRemoteElement['selector']` має тип `Selector`, як і `WebdriverIO.Element['selector']`. У v9 він мав тип `string`, але значення могло також бути функцією або посиланням на власну стратегію. Код TypeScript, що використовує його як рядок, наприклад `element.selector.includes('…')`, повинен спершу перевірити тип.

`WDIO_ENABLE_MULTI_REMOTE_SELECT` і `WDIO_ENABLE_MULTI_REMOTE_ELEMENT_ARRAY` видалено. `select()` завжди доступний, а `$$()` завжди повертає описаний вище масив елементів. Видаліть обидві змінні.

## Двійкові відповіді моків {#binary-mock-responses}

`mock.respond()` і `mock.respondOnce()` приймають корисне навантаження `Uint8Array` і `ArrayBuffer`, включно з поліфілом `Buffer` у компонентних тестах без глобального `Buffer`.

`mock.getBinaryResponse()` тепер типізовано як `Uint8Array | null`. У Node.js він і далі повертає `Buffer`, а в браузері — `Uint8Array`. Щоб використовувати специфічні для Buffer методи в Node.js, спершу перетворіть ненульовий результат:

```diff
- const base64 = mock.getBinaryResponse(requestId)?.toString('base64')
+ const bytes = mock.getBinaryResponse(requestId)
+ const base64 = bytes === null ? undefined : Buffer.from(bytes).toString('base64')
```

## Мережеві моки multi-remote {#multi-remote-network-mocks}

`browser.mock()` у multi-remote браузері повертає `WebdriverIO.MultiRemoteMock`, а не масив моків. `respond`, `restore` та інші методи мока виконуються на кожному екземплярі. Читайте перехоплені запити з мока для одного браузера. Використовуйте тип `WebdriverIO.MultiRemoteMock` з глобального простору імен `WebdriverIO`.

```diff
- const [chromeMock, firefoxMock] = await browser.mock('*/api')
- expect(chromeMock.calls).toHaveLength(1)
+ const mock = await browser.mock('*/api')
+ mock.respond({ ok: true })
+ expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
+ expect(mock.instances).toEqual(['myChromeBrowser', 'myFirefoxBrowser'])
```

`getInstance` викидає `Multi-remote object has no instance named "<name>"`, коли ім'я не входить до `instances`. Мок із `browser.select('myFirefoxBrowser', 'myChromeBrowser')` перелічує ці екземпляри в цьому порядку, який може відрізнятися від `browser.instances`. Не припускайте, що `mocks[0]` — це певний браузер.

## Відповіді моків, що оминають бекенд {#mock-responses-that-skip-the-backend}

`mock.respond(..., { fetchResponse: false })` не звертається до бекенду. У v9 мок, що також фільтрував за `statusCode` або `responseHeaders`, ігнорував цей фільтр і все одно відповідав на кожен відповідний запит. У v10 `respond()` і `respondOnce()` викидають помилку, бо ці фільтри можна перевірити лише за відповіддю бекенду.

```diff
- const mock = await browser.mock('**/users', { statusCode: 200 })
- mock.respond({ name: 'Ada' }, { fetchResponse: false })
+ const mock = await browser.mock('**/users')
+ mock.respond({ name: 'Ada' }, { fetchResponse: false })
```

Щоб зберегти фільтр, пропустіть `fetchResponse`, тоді мок отримає відповідь, перевірить статус або заголовки, а потім замінить тіло.

## Моки та `reloadSession` {#mocks-and-reloadsession}

`browser.reloadSession()` відновлює моки старої сесії. Вони перестають відповідати на запити, їхні `calls` очищаються, а `respond()`, `abort()` чи `request()` на них викидає `This can't be done on restored mock`. У v9 `calls` залишалися доступними для читання після перезавантаження. Читайте `calls` до перезавантаження і створюйте моки знову після нього.

## Посилання на елементи {#element-references}

Ідентифікатори елементів використовують ключ W3C WebDriver `element-6066-11e4-a52e-4f735466cecf` і властивість `elementId`. Поле JSON Wire Protocol `ELEMENT` більше не є частиною контракту елемента.

`WebdriverIO.Element` більше не оголошує `ELEMENT`. Читайте `element.elementId`, який екземпляри елементів уже надають.

`browser.execute` і вбудовані скрипти, що передають елемент на сторінку (`getHTML`, `isClickable`, `isDisplayed`, `scrollIntoView` та інші), передають лише посилання W3C:

```diff
- await browser.execute((el) => el.ELEMENT, elem)
+ await browser.execute(
+     (el) => el['element-6066-11e4-a52e-4f735466cecf'],
+     elem
+ )
```

Тіло відповіді find-element, що містить лише `{ ELEMENT: '...' }`, не є елементом. Додайте ключ W3C. Якщо присутні обидва ключі, WebdriverIO використовує ідентифікатор W3C.

Jasmine виводить ланцюжковий результат `$()` через `toJSON`. Це значення — те саме посилання W3C, `{ 'element-6066-11e4-a52e-4f735466cecf': elementId }`.

З WebDriver BiDi скрипт, що повертає `NodeList` (наприклад, з `querySelectorAll`) або `HTMLCollection` (наприклад, `element.children`), тепер дає список посилань на елементи, як WebDriver Classic. У v9 він давав сирі значення BiDi, тож `browser.execute` повертав об'єкти, що не є елементами, а стратегія `custom$` або `custom$$`, що повертала `querySelectorAll(...)`, не знаходила елемента. Обхідний шлях на кшталт `Array.from(document.querySelectorAll(...))` і далі працює, і його можна видалити:

```diff
  browser.addLocatorStrategy('byCss', (selector) =>
-     Array.from(document.querySelectorAll(selector))
+     document.querySelectorAll(selector)
  )
```

## Селектори React {#react-selectors}

`react$` і `react$$` тепер працюють з React від 16 до 19 для застосунку, що запускається з `createRoot` або з `ReactDOM.render`. Раніше `browser.react$` і `browser.react$$` провалювалися з React 18 і новішими (`Could not find the root element of your application`), а в кожній версії результат міг походити з рендеру до останнього оновлення, тож компонент, доданий зміною стану, не знаходився.

На сторінці, де React ще не відрендерив корінь, команди тепер чекають на нього до 5 секунд, перш ніж провалитися. Раніше вони провалювалися одразу, тож застосунок, що запускався пізно, не знаходився.

Команди більше не використовують бібліотеку [resq](https://github.com/baruchvlz/resq), і WebdriverIO більше її не встановлює. Правила селекторів не змінюються (див. [Селектори React](/docs/selectors#react-selectors)), за такими винятками:

- `react$` з `props` і `state` одночасно знаходить компонент, що відповідає обом. Раніше він ігнорував `props`, коли було задано також `state`.
- `react$$` повертає кожен DOM-вузол один раз. Раніше компонент вищого порядку та його дочірній компонент у деяких браузерах давали той самий елемент двічі.
- Фрагмент, що містить фрагмент, дає один плаский список вузлів. Раніше `react$` міг повертати список.
- Фільтр зі значенням `null` працює. Раніше він провалювався з `Cannot convert undefined or null to object`.
- Без області видимості елемента команди шукають у всіх коренях React на сторінці, в порядку документа, зокрема в коренях усередині інших коренів і в коренях у відкритих shadow root. `react$` повертає перший збіг. Раніше вони шукали лише в першому корені, навіть у такому, який React ще не відрендерив або вже демонтував, і не шукали в shadow root. На сторінці з кількома коренями `react$$` тепер може повертати більше елементів: щоб шукати лише в одному корені, викличте команду на його контейнері, наприклад `$('#root').react$$('MyComponent')`.
- На контейнері кореня всередині іншого кореня команди шукають у внутрішньому корені. Раніше вони шукали в зовнішньому.
- У контексті перегляду фрейму та на елементі фрейму команди працюють. Раніше команда контексту провалювалася з `this.executeScript is not a function`, а команда елемента — з `Could not find instance of React in given element`.

Внутрішній скрипт `webdriverio/scripts/resq` видалено.

## Компонентне тестування {#component-testing}

`@wdio/browser-runner` реекспортує `fn`, `spyOn` і типи моків з `@vitest/spy` 5 (раніше 3). Мок, який ваш код викликає з `new`, потребує реалізації у вигляді `function` або `class`. Стрілкова функція викидає `is not a constructor`, а `mockReturnValue` викидає помилку, коли мок викликається з `new`.

```diff
- const Client = fn(() => ({ close: fn() }))
+ const Client = fn(function () { return { close: fn() } })
```

Щодо інших змін шпигунів див. [посібник з міграції Vitest](https://vitest.dev/guide/migration).

## Puppeteer {#puppeteer}

`webdriverio` приймає `puppeteer-core` `>=24 <26`, включно з Puppeteer 25. `getPuppeteer()` і `@wdio/lighthouse-service` тестуються з цією гілкою.

## ESLint {#eslint}

`eslint-plugin-wdio` потребує ESLint 10. ESLint 9 досяг [кінця терміну підтримки](https://eslint.org/version-support/) 2026-08-06 і більше не підтримується. З TypeScript використовуйте `typescript-eslint` 8.56.0 або новіший.

```sh
npm install --save-dev eslint@10 eslint-plugin-wdio
```

`eslint-plugin-wdio` експортує лише плоску конфігурацію `flat/recommended`. Ім'я eslintrc `plugin:wdio/recommended` видалено.

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    wdioConfig['flat/recommended'],
]
```

Рекомендована конфігурація перемикається на правило з урахуванням типів `wdio/no-floating-promise` замість `wdio/await-expect`, коли встановлено пакет `typescript-eslint`. Встановлення лише `@typescript-eslint/eslint-plugin` недостатньо.

```sh
npm install --save-dev typescript typescript-eslint
```

У цьому режимі конфігурація розбирає кожен відповідний файл за допомогою project service TypeScript. Обмежте її файлами TypeScript і переконайтеся, що вони є частиною `tsconfig.json`:

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    { files: ['**/*.{ts,mts,cts,tsx}'], ...wdioConfig['flat/recommended'] },
]
```

Відповідний файл JavaScript, що не входить до проєкту TypeScript, як-от `wdio.conf.js`, провалюється з "was not found by the project service". Щоб перевіряти також файли JavaScript, встановіть `"allowJs": true`, додайте їх до `include` у `tsconfig.json` і розширте шаблон до `**/*.{js,mjs,cjs,ts,mts,cts,tsx}`.

## Власні фреймворки {#custom-frameworks}

`setupExpect` у власному адаптері фреймворку більше не приймає `Map` матчерів, а раннер більше не додає метод `entries` до об'єкта матчерів. Ітеруйте через `Object.entries(wdioMatchers)`.

## Профіль Firefox {#firefox-profile}

`@wdio/firefox-profile-service` більше не вважає `legacy` опцією сервісу. Цей прапорець застосовувався лише до Firefox 55 і старіших. Видаліть його. Залишений `legacy: true` записується в профіль як параметр з назвою `legacy`.

## Сервіс спільного сховища {#shared-store-service}

`get`, `getValue` і `getValueFromPool` в `@wdio/shared-store-service` повертають збережений `null` як `null`. У v9 вони повертали `undefined`. `get` і `getValue` і далі повертають `undefined` для ключа, якого не існує. Якщо ви очищаєте значення через `set(key, null)`, перевіряйте також на `null`.

## Протокол WebDriver {#webdriver-protocol}

Кожна сесія — це сесія [W3C WebDriver](https://w3c.github.io/webdriver/). WebdriverIO не підтримує JSON Wire Protocol чи Mobile JSON Wire Protocol. v9 видалила ці команди. v10 також прибирає конверт відповіді, який використовували ці протоколи, тож сервер, що досі його повертає, не може розпочати сесію.

`browser.isW3C` видалено, включно зі значенням, яке раніше передавалося в повідомленні воркера `sessionStarted`. Передача `isW3C` в `attach` ігнорується. Набір команд BiDi залишається на клієнті. Активне з'єднання BiDi і далі залежить від `webSocketUrl`.

### `browser.back()` і `browser.forward()` у BiDi {#browserback-and-browserforward-on-bidi}

Виклики залишаються `await browser.back()` і `await browser.forward()`. Жодна з команд не приймає аргументів і не повертає значення.

У сесії BiDi ці команди викликають `browsingContext.traverseHistory` з `delta` `-1` або `1` для контексту перегляду верхнього рівня, а потім чекають на стан готовності документа, якому відповідає `pageLoadStrategy`. `none` повертається, коли команду переходу прийнято. `eager` чекає на `browsingContext.domContentLoaded`. `normal`, значення за замовчуванням, чекає на `browsingContext.load`. Відновлення з кешу «назад-уперед» не генерує цих подій; команда повертається, коли `readyState` зафіксованого документа вже відповідає стратегії. Очікування використовує тайм-аут завантаження сторінки сесії (`timeouts.pageLoad`, 300000 мс, якщо не задано). Класичні сесії і далі надсилають запити на `POST /session/:sessionId/back` і `POST /session/:sessionId/forward`.

Відсутній запис в історії і далі призводить до відхилення. У BiDi повідомлення надходить від `browsingContext.traverseHistory` і містить `no such history entry`, а не текст помилки класичного WebDriver. Перехід, який так і не досягає очікуваної готовності, відхиляється з `History traversal timed out after <ms>ms waiting for browsingContext.domContentLoaded` або `browsingContext.load`.

### Відповідь на створення нової сесії {#new-session-response}

Create Session має повертати тіло W3C. WebdriverIO читає `value.sessionId` і `value.capabilities`:

```json
{
  "value": {
    "sessionId": "8e8a5c2e",
    "capabilities": {
      "browserName": "chrome",
      "browserVersion": "131.0.6778.85"
    }
  }
}
```

Тіло JSON Wire Protocol відхиляється. Таке тіло розміщує `sessionId` і `status` поруч із `value`, а capabilities — безпосередньо у `value`:

```json
{
  "sessionId": "8e8a5c2e",
  "status": 0,
  "value": {
    "browserName": "chrome",
    "version": "131.0"
  }
}
```

Тоді створення сесії викидає `WebDriver new session response is missing a session id or capabilities. WebdriverIO requires a W3C WebDriver server.` Та сама помилка виникає, коли відсутнє `value.capabilities`, навіть якщо `value.sessionId` присутній.

Плаский об'єкт capabilities у вашій конфігурації і далі допустимий. WebdriverIO обгортає `{ browserName: 'chrome' }` в `alwaysMatch` перед надсиланням запиту. Ключі з префіксом постачальника, змішані з ключами поза набором capabilities W3C, і далі відхиляються. Розміщуйте налаштування постачальника в `sauce:options`, `bstack:options`, `appium:options` або іншому ключі з префіксом.

### Відповіді на команди {#command-responses}

Результат команди — це `{ "value": … }`. HTTP 200 без `error` у `value` означає успіх. Відсутній елемент — це HTTP 404 з `value.error`, встановленим у `"no such element"`, що і далі дозволяє лінивий пошук елемента. Числовий `status` у тілі ігнорується, включно зі `status: 0` і старим кодом `status: 7` ("no such element"). Натомість надсилайте об'єкт помилки W3C.

Більшість коректно сформованих помилок W3C, як-от `session not created`, `timeout`, `script timeout`, `javascript error` або `unknown command`, не повторюються. У v9 WebdriverIO надсилав ці запити знову, до [`connectionRetryCount`](/docs/configuration#connectionretrycount) разів. Ця опція і далі застосовується до мережевих збоїв, HTTP-кодів стану, які можна повторити, і `unknown error`. Якщо Grid або хмарний сервіс може ненадовго відмовляти в сесії, використовуйте [`specFileRetries`](/docs/retry#add-retries-on-a-per-specfile-basis).

Експортований тип помилки `JSONWPCommandError` тепер називається `SessionRequestError`.

### Сервери {#servers}

Драйвери, з якими працює WebdriverIO, уже використовують W3C на клієнтському з'єднанні:

- ChromeDriver використовує W3C за замовчуванням, починаючи з Chrome 75. Edge на базі Chromium відповідає йому. Поточний ChromeDriver і далі приймає `goog:chromeOptions.w3c: false`, що перемикає цю одну сесію назад на застарілий протокол. WebdriverIO не підтримує цей перемикач.
- geckodriver і safaridriver від Apple підтримують лише W3C. Відповідь Safari, що не містить `platformName` або `browserVersion`, і далі є W3C.
- Selenium 4 і Grid 4 використовують W3C. Grid припинив перекладати JSON Wire Protocol у 4.9.
- Appium 2 відмовився від JSON Wire Protocol і Mobile JSON Wire Protocol. Appium 3 також відмовився від залишкових форм параметрів. v10 потребує Appium 3, про це нижче. Мобільна сесія, що не містить `setWindowRect`, і далі є W3C; ця capability означає, що пристрій не може змінювати розмір вікна.

Ці сервери досі використовують JSON Wire Protocol і не підтримуються: Selenium 3, PhantomJS, EdgeHTML (`--jwp`) і WinAppDriver з прямим підключенням. Драйвер Appium Windows і далі підтримується як клієнт W3C. Він перекладає команди для WinAppDriver, зокрема Get Element Property — на ендпоінт атрибута. Спрямовуйте WebdriverIO на Appium, а не на порт WinAppDriver.

[`@wdio/jsonwp-service`](https://www.npmjs.com/package/@wdio/jsonwp-service) не змушує ці сервери працювати з v10. Запуск сесії і далі потребує описаного вище тіла W3C, а результати команд і далі ігнорують числовий `status`. Залишайтеся на WebdriverIO 9, якщо такий сервер досі потрібен.

`webdriver.remote.sessionid` більше не позначає сесію Selenium standalone. Selenium Grid 4 і далі визначається за `se:cdp`.

Ключ тайм-ауту `page load` описано в розділі [`setTimeout`](#settimeout). Ідентифікатори елементів описано в розділі [Посилання на елементи](#element-references). На десктопі `[name="..."]` — це CSS-селектор. Стратегія локатора `name` залишається для мобільних сесій.

## Appium {#appium}

WebdriverIO 10 потребує **Appium 3** та актуальних офіційних драйверів (UiAutomator2, XCUITest, Espresso, Windows, Mac2 тощо). Appium 1.x і 2.x не підтримуються. Залишайтеся на WebdriverIO 9, якщо не можете оновити сервер.

```sh
npm i -D appium@^3
appium driver update installed
```

`@wdio/appium-service` оголошує необов'язкову peer-залежність `appium` версії `>=3` і відмовляється запускати старіший сервер. `create-wdio` встановлює `appium@^3`, коли Appium відсутній або старіший за 3.

Хмарним постачальникам, які досі надають Appium 2, потрібен образ Appium 3, або вам доведеться залишитися на WebdriverIO 9.

### Мобільні команди більше не переходять на HTTP {#mobile-commands-no-longer-fall-back-to-http}

У v9 багато мобільних допоміжних функцій пробували `browser.execute('mobile: …')` і, у разі помилки невідомого методу, переходили на видалений HTTP-ендпоінт Appium. У v10 такого переходу немає: та сама помилка пропонує оновитися до Appium 3. Віддавайте перевагу мобільним командам WebdriverIO (`browser.lock()`, `browser.shake()`, …) або безпосередньо `browser.execute('mobile: …')`.

### Видалені команди протоколу {#removed-protocol-commands}

Appium 3 [видалив багато застарілих ендпоінтів базового драйвера](https://appium.io/docs/en/latest/guides/migrating-2-to-3/). WebdriverIO більше не надає клієнтських методів для більшості цих маршрутів (наприклад, `appiumLock`, `touchPerform` і мапу Mobile JSON Wire Protocol). Використовуйте натомість W3C Actions, відповідну мобільну команду або метод драйвера `mobile:` через execute.

### Область видимості `--allow-insecure` в Appium {#appium---allow-insecure-scope}

Appium 3 вимагає префікса драйвера або `*` для можливостей `--allow-insecure`, наприклад `uiautomator2:adb_shell` або `*:adb_shell`.

### Capabilities Appium без префікса більше не вибирають сесію Appium {#unprefixed-appium-capabilities-no-longer-select-an-appium-session}

`automationName`, `deviceName` і `appiumVersion` без префікса `appium:` більше не вказують WebdriverIO пропустити драйвер браузера і підключити сервіс Appium. Використовуйте capability з префіксом або вкладіть її в `appium:options`:

```diff
- capabilities: { platformName: 'Android', automationName: 'UiAutomator2', deviceName: 'emulator' }
+ capabilities: {
+     platformName: 'Android',
+     'appium:automationName': 'UiAutomator2',
+     'appium:deviceName': 'emulator'
+ }
```

`wdio repl` тепер видає ці ключі з префіксом, включно з `appium:app`, `appium:platformVersion` і `appium:udid`.

### `getValue` на мобільних пристроях читає властивість елемента {#getvalue-on-mobile-reads-the-element-property}

`element.getValue()` викликає Get Element Property у кожній сесії, зокрема з Appium 3. У мобільній сесії раніше викликався Get Element Attribute.

### Сигнатуру `stopRecordingScreen` узгоджено з `startRecordingScreen` {#stoprecordingscreen-signature-aligned-with-startrecordingscreen}

`driver.stopRecordingScreen` тепер приймає лише один аргумент `options` замість попередніх 4 аргументів, узгоджуючись із `driver.startRecordingScreen`. Перенесіть окремі аргументи в об'єкт:

```diff
- driver.stopRecordingScreen('webdriver.io', undefined, undefined, 'POST')
+ driver.stopRecordingScreen({ remotePath: 'webdriver.io', method: 'POST' })
```

## Назви multi-remote {#multi-remote-naming}

API з написанням `multiremote` або `Multiremote` тепер записуються в camelCase / PascalCase як `multiRemote` / `MultiRemote`. Старі назви не мають псевдонімів.

| v9 | v10 |
|----|-----|
| `multiremote()` (`webdriverio`) | `multiRemote()` |
| `WebdriverIO.MultiremoteConfig` | `WebdriverIO.MultiRemoteConfig` |
| `isMultiremote` у браузері, результатах `$` і `$$` | `isMultiRemote` |
| `Capabilities.RequestedMultiremoteCapabilities` | `Capabilities.RequestedMultiRemoteCapabilities` |
| `Capabilities.WithRequestedMultiremoteCapabilities` | `Capabilities.WithRequestedMultiRemoteCapabilities` |
| `runner.isMultiremote` (репортери) | `runner.isMultiRemote` |
| `Launcher#isMultiremote`, `Launcher#isParallelMultiremote` (`@wdio/cli`) | `isMultiRemote`, `isParallelMultiRemote` |
| `isMultiremote` у `Workers.WorkerMessage`, `WorkerInstance` (`@wdio/local-runner`) і `SpecReporter#getTestLink()` | `isMultiRemote` |
| `browser.multiremoteFetch()` (`@wdio/webdriver-mock-service`) | `browser.multiRemoteFetch()` |

Знайдіть `multiremote` і `Multiremote` (з урахуванням регістру) і замініть кожен збіг. Звіти Allure також позначають multi-remote тести як `isMultiRemote` замість `isMultiremote`.

## Віртуальні дисплеї в Linux {#virtual-displays-on-linux}

`@wdio/xvfb` замінено на `@wdio/display-server`. Замість обгортання кожного воркера в `xvfb-run` тестраннер запускає один сервер дисплея на весь запуск, до хука `onPrepare` будь-якого сервісу. Він віддає перевагу Weston у headless-режимі та переходить на Xvfb у разі потреби. Докладніше див. [Headless та сервери дисплея](/docs/headless-and-display-servers).

Опції перейменовано. Старі назви ще працюють у v10, але записують у лог попередження про застарілість і будуть видалені у v11. Якщо ви задали обидві назви, перевагу має нова:

```diff
- autoXvfb: false,
+ displayServerEnabled: false,
- xvfbAutoInstall: true,
+ displayServerAutoInstall: true,
- xvfbAutoInstallMode: 'sudo',
+ displayServerAutoInstallMode: 'sudo',
- xvfbAutoInstallCommand: 'my-install-command',
+ displayServerAutoInstallCommand: 'my-install-command',
```

`xvfbMaxRetries` і `xvfbRetryDelay` ні на що не впливають і також будуть видалені у v11. Запуск більше не повторюється: якщо Weston не вдається запустити, тестраннер пробує Xvfb, а якщо не запускається жоден, запуск продовжується без дисплея.

Конфігурація, що задає одну з чотирьох перейменованих опцій без її заміни і не задає `displayServer`, і далі використовує Xvfb, як у v9. Якщо вона не вимикає сервер дисплея, вона також записує в лог `Preferring Xvfb, as v9 did, because the config sets v9 display keys`. Щойно ви перейменуєте опції, додайте `displayServer: 'xvfb'`, щоб зберегти Xvfb, або не додавайте, щоб віддати перевагу Weston. В автоматичному режимі власна команда встановлення спершу виконується для Weston, а для Xvfb — повторно лише тоді, коли Weston все ще недоступний або не запускається, а Xvfb досі відсутній, тож встановіть `displayServer` у сервер, який вона встановлює, щоб пропустити спробу для іншого сервера.

Автоматичне встановлення більше не підтримує `yum`, який v9 використовувала на хостах без `dnf`. v10 розпізнає лише `apt-get`, `dnf`, `zypper`, `pacman`, `apk` і `xbps-install`, тож на хості лише з `yum` встановіть Xvfb самостійно.

Масив `xvfbAutoInstallCommand` у v9 виконувався через оболонку, тож елементи на кшталт `&&` або `VAR=value` працювали. Тепер масиви виконуються без оболонки за будь-якої назви опції, тож для синтаксису оболонки використовуйте рядок.

Інші зміни, які ви можете помітити:

- Усі воркери спільно використовують один дисплей. У v9 кожен воркер мав власний дисплей. Сторінки Chrome і Edge тепер можуть не мати фокусу, див. [Фокус вікна](/docs/headless-and-display-servers#window-focus).
- Номер дисплея Xvfb не фіксований. Читайте його з `DISPLAY` замість того, щоб припускати `:99`.
- Хост лише з установленим `WAYLAND_DISPLAY` тепер вважається таким, що має дисплей. v9 запускала там воркерів під Xvfb, оскільки `DISPLAY` не було встановлено. v10 нічого не запускає, відкриває вікна браузерів у вашому композиторі та встановлює `XDG_SESSION_TYPE`, `GDK_BACKEND` і `ELECTRON_OZONE_PLATFORM_HINT` у `wayland` для запуску. Щоб запускати їх під Xvfb, як раніше, скиньте `WAYLAND_DISPLAY` і встановіть `displayServer: 'xvfb'`.
- Екран за замовчуванням — 1920x1080. v9 використовувала значення за замовчуванням `xvfb-run`, тобто 1280x1024 в Debian і Ubuntu та 640x480 у Fedora, RHEL і Arch. Щоб зберегти розмір, який використовують ваші еталонні знімки, встановіть його в `displayServerWidth` і `displayServerHeight`.
- Браузери обирають Wayland або X11 за значенням `XDG_SESSION_TYPE`, яке встановлює сервер дисплея. Під Weston WebdriverIO також додає `--ozone-platform=wayland` до Chrome і Edge, які запускає, оскільки Chrome і Edge до версії 140 (Chrome for Testing до 135) ігнорують `XDG_SESSION_TYPE`. Weston не надає `DISPLAY`, тож якщо вашим тестам чи інструментам потрібен X11, встановіть `displayServer: 'xvfb'`.
- Якщо ви напряму використовували `XvfbManager` або екземпляр `xvfb` з `@wdio/xvfb`, використовуйте натомість `DisplayServerManager` з `@wdio/display-server`. Там, де ви виконували `xvfb.init()` і обгортали команди в `xvfb-run` або запускали процеси через `ProcessFactory`, запустіть дисплей і передайте його середовище процесам, яким воно потрібне. У прикладі використовується Xvfb з роздільністю 1280x1024, як у v9 на Debian і Ubuntu. На хості, де встановлено лише `WAYLAND_DISPLAY`, спершу скиньте його, інакше `startDaemon()` нічого не запустить:

  ```js
  import { spawn } from 'node:child_process'
  import { once } from 'node:events'
  import { DisplayServerManager } from '@wdio/display-server'

  const manager = new DisplayServerManager({ displayServer: 'xvfb' })
  const daemon = await manager.startDaemon({ width: 1280, height: 1024 })
  // startDaemon() також повертає null, коли дисплей уже існує
  if (!daemon && manager.shouldRun()) {
      throw new Error('Xvfb could not be started')
  }
  try {
      const child = spawn('your-command', { shell: true, stdio: 'inherit', env: { ...process.env, ...daemon?.env } })
      const [code] = await once(child, 'exit')
      process.exitCode = code ?? 1
  } finally {
      await daemon?.stop()
  }
  ```

## Емуляція {#emulation}

`browser.emulate()` керує модулем емуляції WebDriver BiDi для поточного контексту перегляду верхнього рівня. v9 впроваджувала попередньо завантажуваний скрипт, що змінював `navigator.geolocation.getCurrentPosition`, `navigator.userAgent`, `window.matchMedia` і `navigator.onLine`. Цих скриптів більше немає. `browser.emulate('clock', …)` і далі встановлює фальшиві таймери на поточну сторінку та на сторінки, відкриті пізніше.

Для областей BiDi перезавантаження більше не потрібне.

```diff
  await browser.emulate('onLine', false)
- // змінився лише `navigator.onLine`; трафік і далі проходив
+ // контекст перегляду офлайн, включно з fetch, WebSocket і WebTransport
```

- `onLine: false` викликає `emulation.setNetworkConditions` з `{ type: 'offline' }`. `true` і відновлення області скидають це. Пропускна здатність і затримка залишаються в `browser.throttleNetwork()`.
- `colorScheme` задає медіа-функцію `prefers-color-scheme`, тож CSS `@media (prefers-color-scheme)` відповідає `matchMedia`.
- `userAgent` — це перевизначення user-agent браузера, а не змінена властивість `navigator.userAgent`.
- `geolocation` використовує стек геолокації браузера. Сторінці все ще може знадобитися `browser.setPermissions({ name: 'geolocation' }, 'granted')`. `{ error: 'positionUnavailable' }` повідомляє цю помилку замість координат.
- `colorScheme` і `media` спільно використовують одну мапу медіа-функцій. Пізніший виклик замінює всю мапу, а відновлення будь-якої з областей очищає її.
- `device` задає user agent, область перегляду, сенсорний ввід, мобільне компонування тексту та viewport meta з дескриптора пристрою. Chrome і Edge не отримують viewport meta, див. [Пристрій](/docs/emulation#device). Він не змінює `screen` або `orientation`.

Нові області: `media`, `locale`, `timezone`, `touch`, `orientation`, `screen`, `viewportMeta`, `textLayout`, `scripting`, `scrollbar` і `forcedColors`. Браузер, що не реалізує команду, відхиляє виклик власною помилкою (`unknown command` або `unsupported operation`). WebdriverIO не переходить на попередньо завантажуваний скрипт чи CDP. Якщо `device` відхиляється на півдорозі, попередні user agent, область перегляду, сенсорний ввід, компонування тексту та viewport meta повертаються.

`wdio session emulate` приймає ті самі області. Він більше не пропонує перезавантажити сторінку для перевизначення, яке застосовується негайно. Пресети `emulate network` і `emulate cpu` не змінилися і залишаються лише для Chromium. Див. [Емуляція](/docs/emulation).

## Наступні кроки {#next-steps}

- Скопіюйте [навичку міграції](#migrate-with-a-coding-agent) в проєкт і попросіть агента застосувати її.
- [WebdriverIO для агентів програмування](/docs/ai-agents) — для написання нових тестів на v10.
- [Headless та сервери дисплея](/docs/headless-and-display-servers) — коли набір тестів працює в Linux.