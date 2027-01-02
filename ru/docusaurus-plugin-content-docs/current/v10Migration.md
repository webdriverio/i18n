---
id: v10-migration
title: С v9 на v10
description: Обновление проекта WebdriverIO v9 до v10 со всеми критическими изменениями и навыком для ИИ-агента, который применяет это руководство.
---

В этом руководстве собраны критические изменения WebdriverIO `v10` и описано, что с ними нужно сделать.

В отличие от предыдущих мажорных версий, большинство этих изменений нельзя применить с помощью [codemod](https://github.com/webdriverio/codemod) WebdriverIO: всё зависит от того, что на самом деле проверяют ваши тесты. Для [устаревших сигнатур команд](#legacy-command-signatures) ниже достаточно механической замены. В остальных разделах описано, как найти затронутые места в вашем наборе тестов.

## Миграция с помощью ИИ-агента {#migrate-with-a-coding-agent}

Передайте агенту навык (skill) миграции на v10 и попросите его перевести набор тестов на WebdriverIO v10 по этой странице. Навык описывает процедуру: что искать, какой codemod запускать и когда остановиться. Эта страница — первоисточник для каждого критического изменения.

Установите навык из проекта, который вы обновляете. [Skills CLI](https://skills.sh) читает файл [`.agents/skills/wdio-v10-migration/SKILL.md`](https://github.com/webdriverio/webdriverio/blob/main/.agents/skills/wdio-v10-migration/SKILL.md) из этого репозитория и записывает его в каталог навыков выбранных вами агентов:

```sh
npx skills add webdriverio/webdriverio --skill wdio-v10-migration
```

`--skill wdio-v10-migration` устанавливает именно этот навык. Навыки для работы с самим репозиторием WebdriverIO помечены как внутренние и не предлагаются. CLI спрашивает, для каких агентов выполнить установку, и записывает навык в каталог проекта каждого агента. Этот файл также можно просто прикрепить к чату.

Строгие селекторы и списки `specs` / `exclude` без префикса в capabilities проявляются только при запуске тестов. Навык не может определить их только по исходному коду.

## Node.js {#nodejs}

WebdriverIO v10 требует Node.js 22.23.4, 24.22.1 или 26.12.1 либо более поздний выпуск этих линеек. Это первые выпуски с [обновлённым хранилищем CA](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases) после компрометации промежуточного CA eMudhra. Node.js 18 и 20 больше не поддерживаются, Node.js 23 и 25 также не поддерживаются. CI проверяет Node.js 22, 24 и 26.

## Компонентные тесты {#component-tests}

Браузерный раннер по-прежнему работает в Chrome 90, Edge 90, Firefox 90 и Safari 14.1 или новее. См. [Поддержка браузеров](/docs/component-testing#browser-support).

Код, передаваемый в `browser.execute`, остаётся на уровне ES2021, чтобы он мог выполняться в более старых тестируемых браузерах. Эта нижняя граница не изменилась.

## Mocha {#mocha}

`@wdio/mocha-framework` и `@wdio/browser-runner` зависят от [Mocha 12](https://mochajs.org/blog/mocha-12-stable/). Mocha 12 требует Node.js `^20.19.0 || >=22.12.0`, что покрывается минимальной версией v10 — Node.js 22.23.4.

```diff
- mochaOpts: { compilers: ['ts:ts-node/register'] }
+ mochaOpts: { require: ['ts-node/register'] }
```

`mochaOpts.compilers` удалён. Mocha убрала давно устаревший флаг `--compilers`, поэтому оставшиеся сопоставления компиляторов игнорируются. Загружайте транспиляторы и другие файлы настройки через `mochaOpts.require`.

WebdriverIO следует тайм-ауту Mocha: `this.timeout()` в тесте или хуке и `mochaOpts.timeout: 0`, который отключает тайм-аут. В v9 WebdriverIO игнорировал `this.timeout()` в тесте, а начиная с 9.22 `mochaOpts.timeout: 0` приводил к падению каждого теста («Timeout after -3ms»). Аргумент `retry` в WebdriverIO не перезапускает тест после тайм-аута. См. [Тайм-ауты Mocha и хуки WebdriverIO](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks), в том числе про `mochaOpts.parallelMode`. Новое в v10: [параллельные тесты внутри файла спецификации](./ParallelTests.md) с `mochaOpts.parallelMode` или `cucumberOpts.parallelMode`, а также [`@wdio/vitest-framework`](./VitestFramework.md) для запуска спецификаций Vitest с `framework: 'vitest'`.

`failHookAffectedTests` по умолчанию равен `true`. Упавший хук `before` или `beforeEach` приводит к падению тестов, которые этот хук пропустил. Установите `mochaOpts.failHookAffectedTests` в `false`, чтобы сообщать только о хуке.

Заголовок хука содержит описание или имя функции хука, как в Mocha: `"before each" hook: login for "my test"` для `beforeEach('login', fn)` или `beforeEach(function login () {})`, либо не содержит имени для анонимного хука: `"before each" hook for "my test"`. В v9 там было `wrappedHook` — имя обёртки WebdriverIO. Этот заголовок виден в ошибке теста, пропущенного из-за упавшего хука, и в именах хуков корневого уровня, например в Allure.

Используйте `expect-webdriverio` 8, см. [expect-webdriverio 8](#expect-webdriverio-8). Mocha может загрузить этот пакет дважды в одном процессе; состояние проверок разделяется между этими копиями ([expect-webdriverio#2221](https://github.com/webdriverio/expect-webdriverio/pull/2221)).

Изменения Mocha 12, которые могут проявиться через `mochaOpts`:

- `grep` принимает современные флаги RegExp.
- `ui` по-прежнему `bdd`, `tdd`, `qunit` или `exports`. Пользовательские интерфейсы должны сохранять суффикс `*-bdd`, `*-tdd` или `*-qunit`.
- `parallel` по-прежнему не поддерживается. Параллелизмом спецификаций управляет WDIO; пул воркеров Mocha выдаст ошибку, если его включить.

Mocha 12 ориентирована на ESM (`"type": "module"`). Программный вызов `require('mocha')` по-прежнему работает в Node 22 благодаря `require(esm)`. CLI WDIO для Mocha (`wdio run … --mochaOpts.*`) не изменился; собственный CLI Mocha теперь использует `util.parseArgs` вместо yargs.

## Cucumber {#cucumber}

`@wdio/cucumber-framework` зависит от [`@cucumber/cucumber` 13](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300).

Cucumber 13 требует Node.js 22, 24 или 26 либо новее. Он не работает на Node.js 20, 23 и 25. Пакет фреймворка объявляет диапазон v10, который также исключает Node.js 23 и 25.

```diff
- cucumberOpts: { tagExpression: '@smoke' }
+ cucumberOpts: { tags: '@smoke' }
```

Для `tagExpression` нет псевдонима. Его установка вызывает исключение, чтобы оставшийся фильтр не привёл к незаметному запуску всех сценариев.

Cucumber 13 больше не экспортирует `Cli`. Программные запуски выполняются через `runCucumber` из `@cucumber/cucumber/api`, который адаптер уже использует.

Другие критические изменения Cucumber 13 (неоднозначные пути форматтеров, параллельные воркеры, `BeforeAll` / `AfterAll`) описаны в [руководстве по обновлению Cucumber](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300).

### `strict` и профили {#strict-and-profiles}

`cucumberOpts.strict` по умолчанию равен `true`, как в Cucumber: шаг в состоянии pending приводит к падению запуска, а репортеры по-прежнему показывают шаг как pending. Установите `strict: false`, чтобы сохранить поведение v9.

Используются значения из профиля или конфигурационного файла Cucumber: файла из `cucumberOpts.file` или, если он не задан, файла Cucumber по умолчанию в рабочей папке (`cucumber.js`, `.cjs`, `.mjs`, `.json`, `.yaml` или `.yml`). Значение в `cucumberOpts` имеет приоритет над профилем; раньше приоритет имели и значения по умолчанию WebdriverIO (например, `retry: 0`), поэтому профиль мог задать лишь несколько опций. Списки `require` и `import` профиля тоже загружаются вместе со списками из `cucumberOpts`. Параметры `paths`, `requireModule` и `loader` профиля не используются, и воркер выводит предупреждение: используйте `specs` и `cucumberOpts.requireModule` (у WebdriverIO есть собственный загрузчик TypeScript). Папка в `require` или `import` профиля также не загружается, с предупреждением: используйте glob-шаблон, например `features/support/**/*.js`. Удалите неиспользуемый конфигурационный файл Cucumber или установите `cucumberOpts.file: false`.

### Хуки `BeforeAll` и `AfterAll` {#beforeall-and-afterall-hooks}

`BeforeAll` / `AfterAll` в Cucumber теперь отображаются в отчётах как хуки фичи — и успешные, и упавшие (раньше упавший хук не попадал ни в один отчёт). Команды браузера и логи консоли из его тела относятся к хуку: раньше команды и логи `AfterAll` попадали в последний шаг последнего сценария. Allure показывает каждый такой хук как фикстуру фичи (установите `disableMochaHooks: true`, чтобы скрыть успешные), а `@wdio/json-reporter` перечисляет его в `hooks` фичи. Собственные хуки WebdriverIO `beforeFeature` / `afterFeature` в отчёты не попадают.

### uid фичи {#feature-uid}

uid фичи Cucumber — это путь к файлу фичи относительно `rootDir`, а не имя файла: `features/admin/login.feature:1:1` вместо `login.feature:1:1`. Два файла фич с одинаковым именем в разных папках больше не имеют общего uid. `parent` и `fullTitle` сценария используют этот uid. Символы `%`, `:` и `#` в пути кодируются как `%25`, `%3A` и `%23`, поэтому `uid.split(':')[1]` по-прежнему возвращает строку, а `#` начинает только номер части. В сгруппированных спецификациях со случайным порядком фича, которая запускается повторно, получает uid набора `<uid>#2`.

С `scenarioLevelReporter: true` `historyId` в Allure формируется из `fullTitle`, поэтому история Allure каждого сценария с этим изменением начинается заново. Она также начинается заново при изменении `rootDir` или пути к файлу фичи. Чтобы сохранить единую историю для конфигурационных файлов в разных папках, задайте в каждом из них одинаковый `rootDir`.

## Jasmine {#jasmine}

`@wdio/jasmine-framework` зависит от [Jasmine 6](https://jasmine.github.io/upgrade-guides/6.0). Jasmine 6 тестируется на Node.js 20, 22 и 24. Минимальная версия v10 — Node.js 22.23.4 — уже покрывает этот диапазон.

`jasmineNodeOpts` удалён. Настраивайте Jasmine через `jasmineOpts`. Установка `jasmineNodeOpts` вызывает исключение:

```text
The option "jasmineNodeOpts" was removed in WebdriverIO v10. Use "jasmineOpts" instead.
```

```diff
- jasmineNodeOpts: { defaultTimeoutInterval: 60000 }
+ jasmineOpts: { defaultTimeoutInterval: 60000 }
```

`jasmineOpts.failFast` больше не читается. Используйте `jasmineOpts.stopOnSpecFailure`. Оставшийся `failFast` не останавливает набор тестов. `failFast` в Cucumber — это другая опция, и она по-прежнему работает.

```diff
- jasmineOpts: { failFast: true }
+ jasmineOpts: { stopOnSpecFailure: true }
```

`jasmineOpts.stopSpecOnExpectationFailure` удалён. Используйте `jasmineOpts.oneFailurePerSpec`. Установка старого ключа вызывает исключение:

```text
The option "jasmineOpts.stopSpecOnExpectationFailure" was removed in WebdriverIO v10. Use "jasmineOpts.oneFailurePerSpec" instead.
```

```diff
- jasmineOpts: { stopSpecOnExpectationFailure: true }
+ jasmineOpts: { oneFailurePerSpec: true }
```

Синхронные матчеры Jasmine снова синхронны. В v9 глобальный `expect` был `expectAsync` из Jasmine, поэтому `expect(1).toBe(1)` возвращал промис. В v10 встроенные матчеры Jasmine и матчеры, добавленные через `jasmine.addMatchers`, возвращают `undefined`. Матчеры WebdriverIO, асинхронные матчеры Jasmine и матчеры `jasmine.addAsyncMatchers` по-прежнему возвращают промис, поэтому продолжайте использовать для них `await`. Не нужно менять `await expect($('#logo')).toBeDisplayed()` на `expectAsync()`: глобальный `expect` сам передаёт матчеры WebdriverIO в `expectAsync`. `await expect(1).toBe(1)` продолжает работать.

Упавшая синхронная проверка без `await` теперь приводит к падению спецификации. В v9 это был отклонённый промис: если его никто не ожидал, спецификация могла пройти, оставив в логе лишь необработанное отклонение. После обновления посмотрите на спецификации, которые начали падать. В v9 у них была скрытая ошибка, и исправлять нужно тест или приложение, а не вызов `expect`:

```js
it('saves the form', async () => {
    const onSave = jasmine.createSpy('onSave')
    await submitForm(onSave)
    // v9: проходил, даже если `onSave` не был вызван
    // v10: падает, если `onSave` не был вызван
    expect(onSave).toHaveBeenCalled()
})
```

Результат синхронного матчера теперь `undefined`, поэтому вызов `.then()` или `.catch()` на нём выбрасывает `TypeError`:

```diff
- expect(total).toBe(3).then(() => log('ok'))
+ expect(total).toBe(3)
+ log('ok')
```

Другие последствия этого изменения:

- `oneFailurePerSpec` теперь останавливает спецификацию на первой упавшей проверке: сразу — для синхронного матчера, и после завершения промиса — для ожидаемого асинхронного матчера.
- Матчеры шпионов Jasmine работают без `await`. В v9 `toHaveBeenCalled`, `toHaveSpyInteractions` и `toHaveNoOtherSpyInteractions` падали с ошибкой «Does not take arguments», а невызванный шпион проходил проверку без `await`.
- `jasmine.addMatchers` больше не подменяется, поэтому Jasmine больше не показывает предупреждение «Monkey patching detected».

Упавший `afterAll` теперь приводит к падению запуска. В v9 репортер показывал упавший хук, но запуск всё равно считался успешным. Если файл спецификации начал падать по этой причине, в v9 у него была скрытая ошибка: исправьте хук.

`toHaveSize` имеет два значения. Для значения WebdriverIO это матчер WebdriverIO, который проверяет размер элемента: элемента, массива элементов (включая результат `$$().filter()`), `Element[]`, multi-remote элемента, браузера, контекста просмотра, мока, обёртки `some()` или промиса, например цепочечного `$()`. Для любого другого значения это матчер Jasmine, который проверяет длину. В v9 всегда выполнялся матчер Jasmine.

```js
expect([1, 2]).toHaveSize(2)                                   // Jasmine, синхронно
await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO, асинхронно
```

Типы следуют тем же правилам. `@wdio/jasmine-framework` теперь типизирует глобальный `expect` матчерами Jasmine, а также матчерами WebdriverIO и асинхронными матчерами Jasmine, которые возвращают промис. Удалите `expect-webdriverio/jasmine-wdio-expect-async` из `types` в вашем `tsconfig.json`, потому что он типизирует все матчеры как асинхронные. Добавьте `jasmine`, если его там нет:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "types": ["node", "@wdio/globals/types", "expect-webdriverio/jasmine-wdio-expect-async", "@wdio/jasmine-framework"]
+        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
     }
 }
```

`expect.oneOf()` и `expect.multiRemote()` теперь работают и в спецификациях Jasmine. Раньше во время выполнения их не было в `expect` Jasmine.

## expect-webdriverio 8 {#expect-webdriverio-8}

`@wdio/globals`, `@wdio/runner` и `@wdio/browser-runner` требуют `expect-webdriverio` 8 в качестве peer-зависимости. В v9 это был `expect-webdriverio` 5, 6 или 7. Если ваш `package.json` содержит `expect-webdriverio`, обновите его до версии 8 в том же изменении, что и пакеты `@wdio/*`.

У `expect-webdriverio` 8 есть собственные критические изменения. В его [руководстве по миграции с v7 на v8](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v7-to-v8) перечислены все изменения и их замены. При переходе с `expect-webdriverio` 5 или 6 прочитайте также [руководство по миграции с v5 на v6](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v5-to-v6): версия 8 удаляет API, объявленные устаревшими в версиях с 5.6.9 по 6.0.0. Для версии 7 руководства по миграции нет. Она добавляет поддержку multi-remote, а `toMatchSnapshot()` и `toMatchInlineSnapshot()` для `$$()` теперь сохраняют `outerHTML` каждого элемента: обновите эти снимки. Эти изменения с наибольшей вероятностью затронут набор тестов:

- `toHaveText` для `$$()` сравнивает элементы по индексам. Ожидаемый массив в порядке, отличном от порядка на странице, не проходит проверку. Используйте порядок страницы, `expect.oneOf()` или `expect.arrayContaining()`.
- Массив ожидаемых значений для одного элемента приводит к падению `toHaveText`, `toHaveHTML`, `toHaveComputedLabel`, `toHaveComputedRole` и `toHaveElementClass`. Используйте `expect.oneOf()`. Для `toHaveElementClass` массив означал «имеет любой из этих классов»: используйте `expect.oneOf()` или отдельную проверку для каждого класса, если элемент должен иметь их все.
- Списочный матчер (`expect.arrayContaining()`, `expect.arrayOf()`) для одного элемента или вместе с `some()` выбрасывает ошибку. Для `$$()` он сравнивает значения всех элементов сразу.
- Отсутствующий атрибут или свойство никогда не совпадает, в том числе с матчером, который допускает отсутствие значения, например `expect.not.stringContaining()`.
- `URL`, `Set`, `Map` и двоичные значения сравниваются по содержимому. Проверка, которая проходила по ошибке, теперь может упасть.
- Вспомогательные типы больше не глобальные. Файл, который использует `Test`, `TestResult`, `Scenario` или `WdioCustomMatchers` без импорта, падает с `Cannot find name`: используйте `Frameworks.Test`, `Frameworks.TestResult` и `Frameworks.Scenario` из `@wdio/types`, а также `ExpectWebdriverIO.Matchers`.
- `setFeatureFlags()` и опция `featureFlags` удалены.
- Удалены следующие устаревшие API: `setOptions` (используйте `setDefaultOptions`), `getConfig` (используйте `getDefaultOptions`), `matchers` (используйте `wdioCustomMatchers`), `toHaveAttr` (используйте `toHaveAttribute`), `toHaveClass` (используйте `toHaveElementClass`), `toBeRequestedWithResponse()` (используйте `toBeRequestedWith({ response })`) и `expect-webdriverio/types` (используйте `expect-webdriverio/expect-global`).
- Хуки `beforeAssertion` и `afterAssertion` получают имя псевдонима, который вызвал тест, для `toBeExisting`, `toBePresent`, `toHaveLink`, `toHaveValue` и `toBeRequested`. В v9 они получали имя матчера, стоящего за псевдонимом, например `toExist` для `toBeExisting`.
- В multi-remote браузере передавайте в `expect` результат `$$()`. Обычный массив, например `[...elements]` или `Array.from(elements)`, не распознаётся как элементы, и проверка падает.

В multi-remote браузере одна проверка охватывает все экземпляры, а `expect.multiRemote()` задаёт по одному ожидаемому значению для каждого экземпляра. См. [Проверки в multiremote](/docs/multiremote#assertions).

`autoAssertOnTestEnd: false` теперь действует. v9 игнорировал эту опцию, поэтому ошибки мягких проверок всегда приводили к падению теста. Если вы её задали, вызывайте `expect.assertSoftFailures()` в тестах или удалите опцию: иначе ошибка мягкой проверки больше не приводит к падению теста.

## Пакеты драйверов {#driver-packages}

WebdriverIO v10 запускает Firefox, Edge и Safari с `geckodriver` 8, `edgedriver` 8 и `safaridriver` 3. В v9 использовались `geckodriver` и `edgedriver` 6 или 7 и `safaridriver` 1 или 2. WebdriverIO устанавливает их сам, поэтому указывать их самостоятельно не нужно. Если ваш `package.json` содержит один из них, обновите его в том же изменении, что и пакеты `@wdio/*`.

`geckodriver` и `edgedriver` используют `@wdio/logger` как peer-зависимость, поэтому пишут логи через логгер вашей установки WebdriverIO. В v9 `geckodriver` и `edgedriver` приносили собственную копию `@wdio/logger`, и эта вторая копия очищала файл лога в `outputDir`. Выполните `npm ls @wdio/logger`: все копии должны быть версии 10. Плагин или сервис, который всё ещё зависит от версии 9, даёт тот же эффект.

В [заметках об обновлении драйверов](https://github.com/webdriverio/driver#upgrading-to-geckodriver-8-edgedriver-8-and-safaridriver-3) перечислены все изменения. На проект WebdriverIO могут повлиять следующие:

- Загрузка драйверов использует `HTTPS_PROXY` и `HTTP_PROXY`. В v9 загрузка `geckodriver` и `edgedriver` их игнорировала. Если в вашем окружении задан прокси, но к CDN драйверов нужно обращаться напрямую, добавьте его хост в `NO_PROXY`.
- `geckodriver` больше не читает `GECKODRIVER_FILEPATH`. Используйте `GECKODRIVER_PATH`.
- `wdio:edgedriverOptions` и `wdio:safaridriverOptions` принимают `spawnOpts`, как и `wdio:chromedriverOptions`.

## Загрузка браузеров {#browser-downloads}

В v9 WebdriverIO сам распаковывал zip-файлы Chrome, Chromium и Chromedriver. В v10 он использует системную команду `unzip` в Linux и macOS (`tar.exe` или PowerShell в Windows). В облегчённых Docker-образах, например `node:24-slim`, её нет: установите её, см. [Docker](/docs/docker#images-where-webdriverio-downloads-the-browser).

В v9 загрузка Chrome, Chromium, Firefox и Chromedriver использовала `HTTPS_PROXY` и `HTTP_PROXY`. В v10 они используются, только если в вашем проекте установлен `proxy-agent` или Node.js запущен с `NODE_USE_ENV_PROXY=1`. WebdriverIO выводит предупреждение, если переменная прокси задана, но загрузка её проигнорирует. См. [Прокси для загрузки браузеров и драйверов](/docs/proxy#proxy-for-browser-and-driver-downloads).

## Прокси с `setGlobalDispatcher` {#proxy-with-setglobaldispatcher}

WebdriverIO v10 использует `undici` 8. В v9 использовался `undici` 6. Если ваша конфигурация вызывает `setGlobalDispatcher` из вашего собственного `undici`, обновите этот пакет до версии 8. WebdriverIO не видит диспетчер, установленный `undici` 6 или `undici` 7 старше 7.27: его запросы тогда идут в обход этого прокси без какой-либо ошибки.

## Профиль Chrome в Windows {#chrome-profile-on-windows}

В v9 воркер тест-раннера в Windows передавал Chrome папку профиля `wdio-chrome-<worker id>-<time>` в `outputDir` (или во временной папке), если ваши capabilities не задавали `--user-data-dir`. Папка оставалась на диске после запуска, а две сессии одного воркера, например экземпляры multi-remote воркера, могли получить одну и ту же папку.

В v10 WebdriverIO не добавляет папку профиля. ChromeDriver выдаёт каждой сессии собственный временный профиль в системной временной папке, в том числе после `reloadSession()`, как в Linux и macOS. Чтобы сохранить профиль, например его аварийные дампы `Crashpad`, задайте собственный `--user-data-dir`. WebdriverIO никогда его не изменяет и не удаляет. Выделите каждой сессии собственную папку: capabilities в конфигурационном файле считываются лаунчером один раз, поэтому задавайте папку в `beforeSession`, который выполняется в каждом воркере:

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

Эти папки остаются на диске после запуска: удаляйте их, когда они больше не нужны.

В multi-remote конфигурации `capabilities` содержит по одной записи для каждого экземпляра: сделайте то же самое для каждого `capabilities[name].capabilities`. С W3C capabilities используйте `capabilities.alwaysMatch`.

## Глобальная переменная multi-remote {#multi-remote-global}

Глобальная переменная `multiremotebrowser` в нижнем регистре удалена — из `@wdio/globals` и из глобальных переменных `eslint-plugin-wdio`. Используйте `multiRemoteBrowser`.

```diff
- import { multiremotebrowser } from '@wdio/globals'
+ import { multiRemoteBrowser } from '@wdio/globals'
```

## Capabilities {#capabilities}

`specs` и `exclude` в capabilities больше не читаются. Используйте `wdio:specs` и `wdio:exclude`.

```diff
  capabilities: [{
      browserName: 'chrome',
-     specs: ['./test/specs/chrome/**/*.js'],
-     exclude: ['./test/specs/chrome/skip.js']
+     'wdio:specs': ['./test/specs/chrome/**/*.js'],
+     'wdio:exclude': ['./test/specs/chrome/skip.js']
  }]
```

Ключи конфигурации верхнего уровня по-прежнему называются `specs` и `exclude`. Оставшийся список без префикса в capability не выбирает файлы для этой capability. В этом случае capability использует `specs` и `exclude` верхнего уровня.

Псевдонимы `tunnelIdentifier` и `parentTunnel` удалены из типов опций Sauce Labs. Используйте `tunnelName` и `tunnelOwner`.

## `--shard` {#--shard}

`--shard` нумеруется с единицы. В v9 `--shard 0/4` не запускал ни одной спецификации и завершался успешно, а `--shard 0/1` запускал все спецификации. Теперь оба варианта падают с ошибкой `the "shard.current" value has to be an integer between 1 and "shard.total"`. Матрица CI с индексом от 0 должна использовать значения от 1 до 4.

## TypeScript {#typescript}

Типы `Element`, `MultiRemoteBrowser` и `MultiRemoteElement`, экспортируемые `webdriverio`, удалены. Используйте глобальное пространство имён `WebdriverIO`.

```diff
- import type { Element } from 'webdriverio'
- const elem: Element = await $('#foo')
+ const elem: WebdriverIO.Element = await $('#foo')
```

`ChainablePromiseElement` теперь объявляет `then`, а `ChainablePromiseArray` объявляет `then`, `catch` и `finally`. Цепочечные типы описывают значение до `await`. Для значения после `await` они больше не подходят:

```ts
let elem: ChainablePromiseElement
elem = await $('h1')
// TS2741: Property 'then' is missing in type 'Element' but required in type 'ChainablePromiseElement'.

let elems: ChainablePromiseArray
elems = await $$('li')
// TS2322: Type 'ElementArray' is not assignable to type 'ChainablePromiseArray'.
```

Типизируйте значение после `await` как `WebdriverIO.Element` или `WebdriverIO.ElementArray`:

```diff
- let elem: ChainablePromiseElement = await $('h1')
- let elems: ChainablePromiseArray = await $$('li')
+ let elem: WebdriverIO.Element = await $('h1')
+ let elems: WebdriverIO.ElementArray = await $$('li')
```

Оба цепочечных типа теперь соответствуют `T extends PromiseLike<unknown>`. Условный тип, проверяющий `PromiseLike`, для `$()` и `$$()` выбирает другую ветку, чем в v9. Например, `Awaited<ChainablePromiseElement>` теперь `WebdriverIO.Element`, а `Awaited<ChainablePromiseArray>` — `WebdriverIO.ElementArray`.

Свойства `$$()` без `await` изменили тип. Они доступны сразу, ещё до разрешения запроса, поэтому читайте их без `await` и `.then()`:

| Свойство | v9 | v10 |
|---|---|---|
| `selector` | `Promise<Selector>` | `Selector \| undefined` |
| `parent` | `Promise<...>` | родитель, а не промис (см. ниже) |
| `foundWith` | нет | команда, которая нашла список, например `$$` или `custom$$` |
| `props` | нет | дополнительные аргументы этой команды |

```diff
- const selector = await $$('li').selector
+ const selector = $$('li').selector
```

В цепочечном запросе, например `$('form').$$('input')`, `parent` — это цепочечный `$('form')` до разрешения списка и разрешённый элемент после этого. Дождитесь списка через `await`, прежде чем использовать `parent` как элемент.

Во время выполнения `filter()`, `filterSeries()` и `slice()` для списка `$$()` возвращают список элементов, а не обычный массив. Результат сохраняет `selector`, `foundWith`, `parent` и `props` исходного списка. В v9 `filter()` возвращал обычный массив без этих свойств. Типы пока этого не отражают: `filter()` и `filterSeries()` объявлены как возвращающие `Promise<WebdriverIO.Element[]>`, а `slice()` возвращает `WebdriverIO.Element[]`, поэтому TypeScript сообщает об ошибке при чтении этих свойств у результата.

WebdriverIO не выполняет запрос повторно для самого производного списка: индекс за его концом не ожидает новых совпадений и никогда не возвращает элемент, исключённый фильтром. Его члены по-прежнему являются элементами исходного запроса с их исходными `selector` и `index`. Если член списка устаревает, WebdriverIO заново получает его из исходного запроса по этому индексу, и это может оказаться другой элемент, если страница изменилась. Код, который повторно выполняет запрос списка по его свойствам, например `parent[foundWith](selector, ...props)`, получает полный список, а не отфильтрованный.

Опубликованные пакеты задают `typeScriptVersion` равным 6.0.3, что соответствует версии TypeScript, с которой компилируется этот репозиторий.

`browser.mock()` принимает `URLPattern` из `urlpattern-polyfill` и нативный `URLPattern` (глобальный в Node.js 24 и типизированный библиотекой `dom` в TypeScript 6).

TypeScript 6 объявляет устаревшими `"moduleResolution": "node"` и `"baseUrl"` и делает `strict` значением по умолчанию. `create-wdio` теперь генерирует `"moduleResolution": "bundler"` для ESM-проектов и `"NodeNext"` для проектов CommonJS. Если вы обновляете TypeScript в существующем проекте, измените эти опции в `tsconfig.json`.

Для ESM-проекта:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
+        "moduleResolution": "bundler",
         "module": "ESNext"
     }
 }
```

Для проекта CommonJS используйте `NodeNext` для обеих опций, как это делает `create-wdio`:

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

TypeScript 6 также меняет значение `types` по умолчанию на `[]`, поэтому он больше не загружает все установленные пакеты `@types/*`. Если в вашем `tsconfig.json` нет списка `types`, глобальные переменные, такие как `describe` и `it` из Mocha, падают с `Cannot find name`. Перечислите пакеты типов, которые используют ваши тесты, как это делает `create-wdio`. Например, для Mocha:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
+        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
     }
 }
```

`npm create wdio@latest` записывает `compilerOptions.target` и `compilerOptions.lib` как `es2024`. Для проверки типов этого файла нужен TypeScript 5.7 или новее. `tsx`, который запускает конфигурацию и тесты, не проверяет типы, поэтому более старый компилятор имеет значение, только если вы сами запускаете `tsc`.

Существующий `tsconfig.json` не перезаписывается. Сгенерированная конфигурация, которая расширяет другую конфигурацию, сохраняет `target` и `lib` родительской.

В хуке `afterAssertion` тип `params.result` теперь `{ pass, message }` — в том виде, в каком его возвращают матчеры. В v9 тип был `{ result, message }`, но во время выполнения `params.result.result` всегда был `undefined`. Читайте `params.result.pass`:

```diff
  afterAssertion (params) {
-     console.log(params.matcherName, params.result.result)
+     console.log(params.matcherName, params.result.pass)
  }
```

`pass` равен `true`, когда значение совпадает с ожидаемым, в том числе с `.not`. Таким образом, с `.not` проверка проходит, когда `pass` равен `false`. Хук не сообщает, использовал ли тест `.not`.

## Хуки команд {#command-hooks}

Команда элемента запускает хуки `beforeCommand` и `afterCommand` один раз, с аргументами команды. В v9 они запускались 2 или 3 раза, и первый вызов получал `[]` в качестве `args`. Команда, выполняемая внутри другой (например, `getElementText` внутри `getText`), по-прежнему имеет собственную пару хуков. Хуки не запускаются для функции события `emit`. Хук, который считает команды или измеряет их время, видит каждую команду один раз.

Для команды элемента `beforeCommand` выполняется до того, как WebdriverIO начинает ждать элемент, поэтому элемента на этот момент может ещё не быть. `afterCommand` выполняется после ожидания и всех повторных попыток, с результатом или ошибкой последней попытки. Хук, которому нужен найденный элемент, использует `afterCommand`.

Команда, изменённая через `overwriteCommand()`, и цепочечный запрос на промисе (`$('a').$('b')`) по-прежнему могут запускать хуки больше одного раза.

## Репортеры {#reporters}

Событие браузера `result` передаётся репортерам как `client:afterCommand`. У этой полезной нагрузки и у типа `AfterCommandArgs` больше нет свойства `name`. Читайте вместо него `command`. Пользовательские команды уже передавали `command`.

```diff
  onAfterCommand(args) {
-     console.log(args.name)
+     console.log(args.command)
  }
```

### Пользовательские репортеры с Cucumber {#custom-reporters-with-cucumber}

При последовательном запуске Cucumber теперь отправляет `test:end` после каждого шага (или каждого сценария с `scenarioLevelReporter`), поэтому `onTestEnd` вызывается так же, как с Mocha и Jasmine. Попытка сценария, которую Cucumber перезапускает с `scenarioLevelReporter`, завершается `onTestRetry` и не получает `onTestEnd`. Завершайте работу с тестом в `onTestEnd`, а для такой попытки — в `onTestRetry`. Репортер, который выполняет эту работу в `onTestPass` или `onTestFail`, а также в `onTestEnd` (потому что Cucumber не отправлял `onTestEnd`), теперь делает её дважды.

Шаг, который падает в попытке, перезапускаемой Cucumber, теперь вызывает `onTestRetry`, а не `onTestFail`. WebdriverIO удаляет эту попытку из `this.counts` перед вызовом `onSuiteRetry`. См. [Пользовательский репортер](/docs/customreporter).

### Allure {#allure}

`addEnvironment(name, value)` в `@wdio/allure-reporter` удалён. Он ни на что не влиял. Задавайте строки окружения через [`reportedEnvironmentVars`](/docs/allure-reporter) в опциях репортера Allure.

### JSON-репортер {#json-reporter}

`state.failed` учитывает только последнюю попытку перезапущенного теста. В v9 учитывалась каждая упавшая попытка. С `retries` в Mocha, `retry` в Cucumber со `scenarioLevelReporter` и `retry` в Vitest более ранние попытки остаются в `suites[].tests` с `state: 'failed'` и `retried: true`: пропускайте их, если ваш скрипт подсчитывает тесты. С `retry` в Cucumber на уровне шагов более ранних попыток в файле нет. В Vitest хук перезапущенной попытки и хук, чья ошибка является падением его теста, не учитываются в `state.failed`.

### JUnit-репортер {#junit-reporter}

При multi-remote запуске `classname` тест-кейса и свойство `capabilities` называют каждый экземпляр и его браузер, например `chromeA-chrome_155_0_8059_85_mac+chromeB-chrome_155_0_8059_85_mac.a_test_case`. В v9 эта часть была пустой (`.a_test_case`). Обновите фильтры по этим значениям. История этих тестов в вашем CI-инструменте один раз начнётся заново.

### Cucumber JSON-репортер {#cucumber-json-reporter}

`wdio-cucumberjs-json-reporter` перенесён в репозиторий WebdriverIO как [`@wdio/cucumberjs-json-reporter`](/docs/cucumberjs-json-reporter). Пакет сообщества предназначен только для v9: он устанавливает `@wdio/reporter` 9 и `@wdio/logger` 9.

```sh
npm uninstall wdio-cucumberjs-json-reporter
npm install @wdio/cucumberjs-json-reporter --save-dev
```

`reporters: ['cucumberjs-json']` не меняется: по этому имени WebdriverIO загружает `@wdio/cucumberjs-json-reporter`. Замените импорты в файлах шагов:

```diff
- import cucumberJson from 'wdio-cucumberjs-json-reporter'
+ import cucumberJson from '@wdio/cucumberjs-json-reporter'
```

Опции остались прежними. JSON-файлы точнее следуют формату Cucumber JSON. Проверьте инструменты и скрипты, которые их читают:

- `id` сценария — это `<feature id>;<scenario id>`, а для сценария внутри `Rule:` — `<feature id>;<rule id>;<scenario id>`, как в формате Cucumber JSON. Раньше части не имели разделителя.
- `id` фичи сохраняет такие символы, как `:` и `/` (только пробелы заменяются на `-`), как в формате Cucumber JSON. Имена JSON-файлов не меняются, но часть с фичей длиной более 200 байт (например, из-за большого количества не-ASCII символов) обрезается и завершается хешем (Linux допускает 255 байт в имени файла), а имя устройства Windows, например `con`, начинается с `_`.
- `keyword` фичи и сценария — это ключевые слова из файла, например `Scenario Outline` или `Fonctionnalité`, как в формате Cucumber JSON. Раньше всегда были `Feature` и `Scenario`.
- У сценариев и шагов есть `line`.
- Теги имеют вид `{ name, line }`, как в формате Cucumber JSON; теги сценария получают строку из файла фичи. Раньше это были внутренние объекты Cucumber с `location`, `id` или `astNodeId` (случайным при каждом запуске), а у тегов сценария не было строки.
- Хуки — это шаги с `hidden: true` и без `name`. Раньше у хука был пустой `name`.
- Аргумент doc string имеет вид `{ content, line }`. Раньше это был текст doc string.
- Хук, который Cucumber пропускает (после упавшего хука или хук, возвращающий `'skipped'`), имеет статус `skipped`, а хук, возвращающий `'pending'`, — `pending`, как в формате Cucumber JSON. Раньше они были `passed`.
- Статус неоднозначного шага — `ambiguous`, как в формате Cucumber JSON, а его `error_message` перечисляет совпавшие определения шагов. Раньше это был `skipped` без причины или `failed` с `cucumberOpts.failAmbiguousDefinitions`.
- Статус неопределённого шага — `undefined`. Раньше это был `failed` или `pending` с `cucumberOpts.ignoreUndefinedDefinitions`.
- Сценарий, который Cucumber перезапускает (`cucumberOpts.retry`), содержит только шаги последней попытки. Раньше он содержал шаги всех попыток.
- С `cucumberOpts.tagsInTitle` имена фич и сценариев, идентификаторы и имена файлов не содержат тегов.
- Когда воркер запускает несколько файлов фич (сгруппированные спецификации), репортер записывает отдельный файл для каждой фичи. Раньше все сценарии попадали в файл первой фичи.
- В multi-remote сессии метаданные берутся из первого экземпляра.

Раньше отсутствовали или были неверными: шаги `*`, ключевое слово шагов `But`, вложения из хука WebdriverIO `before`, объект, прикреплённый как `text/plain` (теперь это JSON-текст, а не `[object Object]`), и JSON-строка, прикреплённая как `application/json` (она остаётся как есть и не кодируется повторно). Ключевые слова шагов следуют заголовку `# language:` файла фичи, затем `cucumberOpts.language` (опция `language` репортера — только если `cucumberOpts.language` не задан). С `cucumberOpts.scenarioLevelReporter: true` репортер не записывает файл и выводит предупреждение: формату нужны шаги.

### Видеорепортер {#video-reporter}

`wdio-video-reporter` перенесён в репозиторий WebdriverIO как [`@wdio/video-reporter`](/docs/video-reporter). Пакет сообщества предназначен только для v9: он устанавливает `@wdio/reporter` 9 и `@wdio/logger` 9.

```sh
npm uninstall wdio-video-reporter
npm install @wdio/video-reporter --save-dev
```

Пакет сообщества сам устанавливал ffmpeg. `@wdio/video-reporter` этого не делает: [установите ffmpeg](/docs/video-reporter#install-ffmpeg) на каждую машину, где выполняются тесты, в том числе в CI и в Docker-образах, или задайте опцию `ffmpegPath` либо переменную окружения `FFMPEG_PATH`. Без ffmpeg репортер выводит предупреждение и не создаёт видео.

```sh
brew install ffmpeg                                         # macOS
sudo apt-get update && sudo apt-get install -y ffmpeg       # Ubuntu, Debian
winget install --id Gyan.FFmpeg -e                          # Windows
```

`reporters: ['video']` не меняется: по этому имени WebdriverIO загружает `@wdio/video-reporter`. Замените импорты из `wdio-video-reporter` на `@wdio/video-reporter`. Опции остались прежними, со следующими изменениями:

- `snapshotCommands` использует последнюю часть эндпоинтов W3C WebDriver. Старое значение по умолчанию также содержало имена JSON Wire Protocol, такие как `buttonup`, `moveto`, `keys` или `accept_alert`. Эти имена никогда не совпадают с командами v10. Используйте имена из [списка по умолчанию](/docs/video-reporter#snapshotcommands), например `actions`, `value` или `accept`.
- В сессии WebDriver BiDi репортер также делает кадр после `url`, `back`, `forward`, `refresh` и `actions`.
- В сессии WebDriver BiDi репортер делает кадры через WebDriver BiDi, а следующая команда ждёт кадр предыдущей команды (около 50–70 мс в Chrome), чтобы каждый кадр показывал страницу своей команды. Раньше в Chrome скриншот в начале навигации WebDriver BiDi мог заставить тест ждать 10 секунд.
- В multi-remote сессии кадры делаются только для команд первого экземпляра. Раньше команды каждого экземпляра делали кадр первого экземпляра.
- Команда `GET` только читает страницу, поэтому не даёт кадра, кроме случая с `recordAllActions`. Раньше `getUrl`, `getSize` или `getValue` давали кадр, потому что последняя часть их эндпоинта (`url`, `rect`, `value`) есть в `snapshotCommands`.
- Дата в именах видеофайлов имеет формат `YYYY-MM-DD--HH-MM-SS-mmm` на любой машине. Раньше использовалась локаль машины.
- `videoFormat` принимает `webm` (по умолчанию) и `mp4`. Раньше `videoFormat: 'default'` создавал видео mp4; теперь он выводит предупреждение и создаёт видео webm. Используйте `videoFormat: 'mp4'`.
- С репортером Allure тест без видео больше не получает пустое видеовложение.

### HTML-репортер {#html-reporter}

`wdio-html-nice-reporter` перенесён в репозиторий WebdriverIO как [`@wdio/html-reporter`](/docs/html-reporter). Старый пакет предназначен только для v9.

```sh
npm uninstall wdio-html-nice-reporter
npm install @wdio/html-reporter --save-dev
```

Имя репортера — `html`. Измените имя в `reporters` и импорты:

```diff
- import { ReportAggregator } from 'wdio-html-nice-reporter'
+ import { ReportAggregator } from '@wdio/html-reporter'

  reporters: [
-     ['html-nice', { outputDir: './reports/html-reports/' }]
+     ['html', { outputDir: './reports/html-reports/' }]
  ]
```

Опции остались прежними. Также измените следующее:

- `ReportEvents` импортируется из `@wdio/html-reporter`. Тесты, которые всё ещё используют `@rpii/wdio-report-events`, работают, потому что оба отправляют одни и те же события.
- Скрипт командной строки — `node_modules/@wdio/html-reporter/build/makeReport.js`. Раньше это был `node_modules/wdio-html-nice-reporter/lib/makeReport.js`.
- С Cucumber отчёт считает сценарии, а не шаги, и учитывает только последнюю попытку перезапущенного сценария.
- Скрипт `makeReport.js` завершается с кодом выхода 1, если не создаёт полный отчёт, поэтому шаг CI теперь может упасть. Раньше он всегда завершался с 0. Теперь он использует аргумент с папкой, принимает заголовок отчёта третьим аргументом и не открывает браузер, если задан `CI`.
- JSON-файлы не содержат учётных данных. `info` хранит только поля, используемые отчётом, а `info.capabilities` — только имена браузера, платформы и устройства. У наборов нет `hooksAndTests`, а `info.retry` — это попытка файла спецификации. Проверьте скрипты, которые читают эти файлы.

## `$` — строгий {#-is-strict}

`$` теперь представляет __ровно один__ элемент. Если селектор находит больше одного элемента, команда выбрасывает `StrictSelectorError` вместо того, чтобы молча использовать первое совпадение:

```js
// v9 — кликает по первой кнопке, даже если их 12
await $('button').click()

// v10
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
// Use `$$("button")` to work with all matches, `$$("button")[0]` if you explicitly want the first one,
// or narrow down the selector so it matches a single element.
```

Это соответствует [локаторам Playwright](https://playwright.dev/docs/locators#strictness). Cypress ведёт себя иначе: его запросы могут находить несколько элементов, а отклоняют субъект из нескольких элементов по умолчанию команды действий, такие как [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn). Селектор, который незаметно находит несколько элементов, почти всегда является скрытой ошибкой: сегодня тест проходит, но начнёт взаимодействовать не с тем элементом, как только кто-то добавит на страницу вторую кнопку.

Правило применяется к каждому шагу цепочки (`$('form').$('input')`) и к каждому типу селектора, который принимает `$`, — строковым селекторам (включая проникающие в shadow DOM), JS-функциям, мобильным селекторам и ссылкам на пользовательские стратегии.

### Что не изменилось {#what-did-not-change}

- `$$` по-прежнему возвращает ноль или несколько элементов.
- Специальные вспомогательные команды `custom$`, `shadow$` и `react$` не являются строгими — они по-прежнему возвращают первое совпадение, как и их аналоги `$$`.
- Селектор, который ничего не находит, по-прежнему возвращает лениво разрешаемый элемент, поэтому `waitForExist` и [автоожидание](/docs/autowait) работают как раньше.
- Передача ссылки на элемент, например `$(await browser.getActiveElement())`, всегда указывает на один узел и никогда не проверяется.

### Как проверить ваш набор тестов {#how-to-audit-your-suite}

Codemod для этого нет: только вы можете решить, является ли второе совпадение ошибкой или намеренным. Два практичных подхода:

1. __Запустите набор тестов.__ Каждое нарушение выбрасывает ошибку с селектором и количеством совпадений, чего обычно достаточно, чтобы сразу его исправить.
2. __Заранее проверьте широкие селекторы.__ Для каждого общего `$(...)` в ваших page objects выведите, сколько элементов он на самом деле находит:

   ```js
   console.log(await $$('button').length) // 12 → `$('button')` слишком широкий
   ```

Затем либо сузьте селектор — в идеале до пользовательского запроса, например `$('button=Submit')` или `$('aria/Submit')`, см. [Селекторы](/docs/selectors), — либо явно укажите, что вам нужно первое совпадение:

```js
await $('button[type="submit"]').click()
// ...или, если вам действительно нужна первая
await $$('button')[0].click()
```

### Отключение {#opting-out}

Для одного запроса:

```js
await $('button', { strict: false }).click()
```

Для всего проекта, с восстановлением поведения v9:

```js title="wdio.conf.js"
export const config = {
    // ...
    strictSelectors: false
}
```

Элемент запоминает, как он был запрошен, поэтому повторное получение — после устаревшей ссылки на элемент или через `waitForExist` — сохраняет строгость исходного вызова.

:::info

Под капотом строгий `$` отправляет запрос `findElements` вместо `findElement`, поскольку подсчёт совпадений — единственный способ обеспечить соблюдение правила. В обоих случаях это один запрос туда и обратно, но это заметно для пользовательских сервисов и моков WebDriver, которые ориентируются на команду `findElement`.

:::

## Селекторы по тексту ссылки {#link-text-selectors}

В сессии WebDriver BiDi `=text` и `*=text` теперь находят только ссылки, как в WebDriver Classic. В v9 в сессии BiDi они находили и другие элементы, например `<button>` с таким текстом. Теперь такой селектор не находит элемент. Для другого элемента укажите его тег или используйте его доступное имя:

```diff
- await $('=Save').click()
+ await $('button=Save').click()

- await $('*=Sav').click()
+ await $('button*=Sav').click()
```

`aria/Save` тоже работает. См. [Селекторы](/docs/selectors).

## Списки элементов до `await` {#element-lists-before-await}

Начиная с v10, `$$()` возвращает [`ElementArray`](/docs/api/browser/$$): настоящий массив, к которому можно применить `await`. В v9 `$$()` без `await` был промисом.

| `$$('li')` до `await` | v9 | v10 |
| --- | --- | --- |
| `instanceof Promise` | `true` | `false` |
| `Array.isArray()` | `false` | `true` |
| `then`, `catch`, `finally` | функции | функции, пока список не загружен |

Пока список не загружен, `length` — это промис, а `[...list]`, `Array.from(list)` и `for...of` выбрасывают `Cannot synchronously iterate over an element list that has not resolved yet`.

То же относится к `custom$$`, `shadow$$` и `react$$`, а также к `$$()` в multi-remote браузере. `$()` без `await` по-прежнему является промисом.

`await` возвращает тот же список, загруженный и без `then`. Тогда `length` — это число, и `for...of`, `[...list]` и `Array.from()` работают. До `await` можно использовать `for await`, индекс (`$$('li')[0]`), `at()`, `slice()` и асинхронные методы перебора (`map`, `filter`, `forEach`, ...). Эти методы возвращают промис: применяйте `await` к результату `filter()`, прежде чем читать индекс.

Индекс за концом списка `$$(selector)` не равен `undefined`, в том числе после `await`. Это элемент, который ждёт, пока список дорастёт до этого индекса, как `$$('li')[5]` до `await`: `isExisting()` возвращает `false`, а команда вроде `getText()` выбрасывает `Index out of bounds` — оба после `waitforTimeout`. В v9 `(await $$('li'))[5]` был `undefined`. Поэтому `if (list[5])` всегда истинно, а `list.at(5)` никогда не равен `undefined`. Сравнивайте индекс с `length`, который не ждёт:

```diff
  const list = await $$('li')
- if (list[5]) {
+ if (list.length > 5) {
```

После `await` отрицательный индекс, а также список из `slice()` или `filter()` дают `undefined` за концом. До `await` `list[i]` с целым индексом 0 или больше и `at()` дают промис, который всегда истинен.

Код, который применяет `await` к значению, только если оно является `Promise`, или читает `length` без `await`, не выбрасывает ошибку. Он читает промис как длину: `list.length > 0` и цикл вроде `for (let i = 0; i < list.length; i++)` видят `false`, но `if (list.length)` и `list.length !== 0` видят `true`. Всегда применяйте `await` к значению. `await` для уже загруженного значения возвращает это значение:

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

## Устаревшие сигнатуры команд {#legacy-command-signatures}

v9 ещё принимал старые позиционные формы и выводил предупреждения. v10 принимает только объект опций.

[Codemod](https://github.com/webdriverio/codemod) для v10 переписывает `addCommand` и `overwriteCommand`, когда третий аргумент булев, `getHTML(true)` и `getHTML(false)`, а также `getCookies`, когда фильтр — строка или массив из одного элемента. Вызов `getCookies` с несколькими именами остаётся без изменений, потому что один фильтр соответствует одному имени.

Сначала установите codemod. WebdriverIO от него не зависит.

```sh
npm install jscodeshift @wdio/codemod
npx jscodeshift -t ./node_modules/@wdio/codemod/v10 ./e2e/
```

Для файлов TypeScript используйте `--parser=tsx`.

### `addCommand` и `overwriteCommand` {#addcommand-and-overwritecommand}

```diff
- browser.addCommand('myFn', fn, true)
+ browser.addCommand('myFn', fn, { attachToElement: true })

- browser.overwriteCommand('click', fn, true)
+ browser.overwriteCommand('click', fn, { attachToElement: true })
```

Булев третий аргумент — это ошибка TypeScript. Во время выполнения выбрасывается:

```
Passing a boolean as the third argument to `addCommand` was removed in WebdriverIO v10. Use `addCommand(name, fn, { attachToElement: true })`.
```

`proto` и `instances` указываются в том же объекте опций. Не передавайте третий аргумент, чтобы привязать команду к браузеру.

### `getCookies` {#getcookies}

Фильтры в виде строки и массива строк отклоняются. Передайте [объект фильтра cookie](https://w3c.github.io/webdriver-bidi/#type-storage-CookieFilter). Один вызов фильтрует одно имя; для другого имени вызовите команду ещё раз.

```diff
- await browser.getCookies('session')
- await browser.getCookies(['session', 'auth'])
+ await browser.getCookies({ name: 'session' })
+ await browser.getCookies({ name: 'auth' })
```

`getCookies()` без аргументов по-прежнему возвращает все cookie, видимые странице.

### `getHTML` {#gethtml}

```diff
- await $('h1').getHTML(false)
+ await $('h1').getHTML({ includeSelectorTag: false })
```

`getHTML()` без аргументов по-прежнему включает собственный тег элемента.

### `newWindow` {#newwindow}

`windowName` и `windowFeatures` удалены. Они применялись только к WebDriver Classic. Команда по-прежнему принимает `type`:

```diff
- await browser.newWindow('https://webdriver.io', {
-     windowName: 'WebdriverIO window',
-     windowFeatures: 'width=420,height=230,resizable,scrollbars=yes,status=1',
- })
+ await browser.newWindow('https://webdriver.io', { type: 'window' })
```

Используйте `type: 'tab'`, чтобы открыть вкладку.

В сессии WebDriver BiDi `newWindow()` возвращает новый [контекст просмотра](/docs/api/browsingContext) и не переключается на него. В v9 переключение происходило. Поэтому `browser.closeWindow()` после `newWindow()` теперь закрывает первую вкладку, а не новую. Выполняйте команды для новой вкладки на контексте, который возвращает `newWindow()`, и закрывайте его через `closeWindow()` на этом контексте:

```diff
- await browser.newWindow('https://webdriver.io', { type: 'tab' })
- console.log(await browser.getTitle())
- await browser.closeWindow()
+ const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })
+ console.log(await tab.getTitle())
+ await tab.closeWindow()
```

В TypeScript тип результата — `WebdriverIO.BrowsingContext | { handle, type }`, потому что сессия WebDriver Classic возвращает дескриптор окна. В сессии BiDi сузьте тип: `await browser.newWindow(url, { type: 'tab' }) as WebdriverIO.BrowsingContext`.

Браузер остаётся на первой вкладке. Удалите вызов `switchWindow()`, который возвращался на неё: `switchWindow` выбрасывает ошибку в сессии BiDi. Модель контекстов просмотра описана в разделе [`switchToFrame`](#switchtoframe).

### `startActivity` {#startactivity}

Принимается только объект опций. `appWaitPackage`, `appWaitActivity` и `optionalIntentArguments` удалены. Они применялись только к удалённому HTTP-эндпоинту Appium. `mobile: startActivity` их не принимает, и их передача вызывает исключение.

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

## Удалённые команды {#removed-commands}

`browser.throttle` и устаревшие команды `touchAction` удалены.

| v9 | v10 |
| --- | --- |
| `browser.throttle('Regular3G')` | [`browser.throttleNetwork('Regular3G')`](/docs/api/browser/throttleNetwork) |
| `browser.touchAction(...)` / `element.touchAction(...)` | [Actions API](/docs/api/browser/action) с сенсорным указателем или мобильные команды [`tap`](/docs/api/mobile/tap) и [`swipe`](/docs/api/mobile/swipe) |

Сенсорный жест через Actions API:

```js
await browser.action('pointer', { parameters: { pointerType: 'touch' } })
    .move({ x: 100, y: 500 })
    .down()
    .move({ x: 100, y: 100, duration: 300 })
    .up()
    .perform()
```

## `setValue` для полей даты, времени, диапазона и цвета {#setvalue-on-date-time-range-and-color-inputs}

Для поля ввода типа `range`, `date`, `datetime-local`, `month`, `week`, `time` или `color` `setValue` теперь устанавливает значение напрямую и вызывает только события `input` и `change`. В v9 он очищал поле и вводил клавиши, поэтому формат даты зависел от локали браузера.

Передавайте значение в формате поля. Значение, которое браузер не может разобрать, вызывает ошибку `The browser rejected the value "<value>" for this input, which keeps its previous value.`, как и пустое значение для поля диапазона:

```diff
- await $('input[type="date"]').setValue('10/04/2026')
+ await $('input[type="date"]').setValue('2026-10-04')
```

Используйте `2026-10-04` для даты, `14:30` для времени, `#rrggbb` для цвета и число для диапазона. Приложение или тест, ожидающие событий клавиш на этих полях, их не получат.

## `uploadFile` {#uploadfile}

`browser.uploadFile()` удалён. Он упаковывал локальный файл в zip и отправлял его на эндпоинт Selenium `file`, который не входит ни в WebDriver, ни в WebDriver BiDi. Задавайте файл для поля ввода через [`element.setFiles()`](/docs/api/element/setFiles).

```diff
- const remotePath = await browser.uploadFile('/path/to/file.png')
- await $('#file-upload').setValue(remotePath)
+ await $('#file-upload').setFiles('/path/to/file.png')
+ await $('#file-upload').setFiles(['/path/to/a.png', '/path/to/b.png'])
```

`setFiles` требует сессии BiDi. Пути открываются браузером. Относительный путь разрешается относительно `process.cwd()`. Размещение файлов в Selenium Grid не входит в v10. Набор тестов, который полагался на `uploadFile` для передачи байтов на узел, должен поместить файл туда, где браузер может его прочитать, а затем вызвать `setFiles`.

В классической локальной сессии `element.setValue('/local/path')` по-прежнему вводит путь, который локальный браузер уже видит. Для пользователей Grid, вызывающих эндпоинт Selenium напрямую, остаётся `browser.file()`.

## `executeAsync` {#executeasync}

`browser.executeAsync` и `element.executeAsync` удалены. Передавайте `async`-функцию в [`execute`](/docs/api/browser/execute). Возвращаемое значение функции, включая возвращённый промис, является результатом команды. Тайм-аут `script` по-прежнему действует, в том числе в сессии WebDriver BiDi: скрипт, выполняющийся дольше, падает с ошибкой `script timeout`. Если тайм-аут `script` больше [`bidiResponseTimeout`](/docs/configuration#bidiresponsetimeout) (по умолчанию 180 секунд), увеличьте оба.

```ts
const result = await browser.execute(async (a, b) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return a + b
}, 1, 2)
```

Уберите колбэк WebDriver `done`. Строковый скрипт, который ожидал этот колбэк последним аргументом, должен вместо этого возвращать промис. Во время выполнения `executeAsync` не является функцией.

## `switchToFrame` {#switchtoframe}

`browser.switchToFrame` больше не является публичной командой.

В сессии WebDriver BiDi `switchFrame` и `switchWindow` выбрасывают ошибку. Вкладка, окно и фрейм — это `WebdriverIO.BrowsingContext`, который вы храните у себя. `browser.url()` выполняет навигацию в исходном контексте верхнего уровня сессии и возвращает его. `browser.newWindow()` возвращает новый контекст и не переключается на него. `context.frame()` возвращает дочерний фрейм. `context.parent` — фрейм, из которого вы его открыли.

```ts
const page = await browser.url('https://example.com')
const other = await browser.newWindow('https://webdriver.io', { type: 'tab' })
console.log(await page.getTitle())
const frame = await page.frame('iframe')
console.log(await frame.$('h1').getText())
const pages = await browser.browsingContexts()
```

`context.url` — строка URL документа. Для навигации в сохранённом контексте используйте `context.navigate(url)`. Метаданные загрузки из `browser.url()` доступны как `context.request`.

В сессии Classic продолжайте вызывать `switchFrame` с элементом или с `null` для верхнего фрейма. Строка или функция там отклоняются.

```diff
- await browser.switchToFrame(await $('iframe'))
- await browser.switchToFrame(null)
+ await browser.switchFrame($('iframe'))
+ await browser.switchFrame(null)
```

## `setTimeout` {#settimeout}

Ключ JSON Wire Protocol `page load` отклоняется. Используйте `pageLoad`.

```diff
- await browser.setTimeout({ 'page load': 10000 })
+ await browser.setTimeout({ pageLoad: 10000 })
```

`implicit` и `script` не изменились.

## Доступ к экземплярам multi-remote {#multi-remote-instance-access}

Multi-remote браузер больше не хранит каждую сессию как отдельное свойство. То же относится к multi-remote элементу. Для обращения к одной сессии используются `getInstance` и `select`.

```diff
- await browser.myChromeBrowser.url('https://webdriver.io')
- await (await browser.$('button')).myChromeBrowser.click()
+ await browser.getInstance('myChromeBrowser').url('https://webdriver.io')
+ await (await browser.$('button')).getInstance('myChromeBrowser').click()
```

Расширение типов TypeScript, которое добавляет `myChromeBrowser: WebdriverIO.Browser` в `WebdriverIO.MultiRemoteBrowser`, больше не соответствует свойству во время выполнения. Удалите это расширение и вызывайте `getInstance`.

С тест-раннером и включённым `injectGlobals` имя экземпляра по-прежнему является глобальной переменной (`myChromeBrowser.url(...)`). Эта глобальная переменная — отдельная сессия. Это не `browser.myChromeBrowser`.

Результаты команд остаются в порядке capabilities: первая запись относится к первому ключу в объекте capabilities.

`browser.$$()` в multi-remote браузере возвращает `WebdriverIO.MultiRemoteElementArray`, а не обычный `MultiRemoteElement[]`. Это по-прежнему массив, поэтому чтение по индексу, например `elements[0]`, продолжает работать.

Его методы `map`, `filter`, `forEach`, `find`, `findIndex`, `some`, `every` и `reduce` асинхронны, как у `WebdriverIO.ElementArray`, и возвращают промис, в том числе после `await`. То же относится к спискам, которые возвращают `custom$$()`, `react$$()` и `shadow$$()`. В v9 это были синхронные методы обычного массива:

```diff
  const items = await browser.$$('li')
- const ids = items.map((item) => item.selector)
+ const ids = await items.map((item) => item.selector)
```

`custom$()`, `react$()` и, для элемента, `shadow$()`, `nextElement()`, `previousElement()` и `parentElement()` возвращают один `WebdriverIO.MultiRemoteElement`, как и `$()`. В v9 они возвращали по одному элементу на экземпляр в обычном массиве. Читайте элемент одного браузера через `getInstance`:

```diff
- const [chromeHost, firefoxHost] = await browser.custom$('byTestId', 'host')
- await chromeHost.click()
+ const host = await browser.custom$('byTestId', 'host')
+ await host.getInstance('myChromeBrowser').click()
```

`custom$$()`, `react$$()` и, для элемента, `shadow$$()` возвращают один `WebdriverIO.MultiRemoteElementArray`, как и `$$()`. В v9 они возвращали по одному списку на экземпляр в обычном массиве. Каждая запись обращается ко всем экземплярам. У экземпляра, который нашёл меньше элементов, нет элемента по этому индексу:

```diff
- const [chromeItems, firefoxItems] = await browser.custom$$('byTestId', 'item')
- await chromeItems[0].click()
+ const items = await browser.custom$$('byTestId', 'item')
+ await items[0].getInstance('myChromeBrowser').click()
```

`WebdriverIO.MultiRemoteElement['selector']` имеет тип `Selector`, как и `WebdriverIO.Element['selector']`. В v9 он имел тип `string`, но значение могло быть и функцией, и ссылкой на пользовательскую стратегию. Код TypeScript, который использует его как строку, например `element.selector.includes('…')`, должен сначала проверить тип.

`WDIO_ENABLE_MULTI_REMOTE_SELECT` и `WDIO_ENABLE_MULTI_REMOTE_ELEMENT_ARRAY` удалены. `select()` доступен всегда, а `$$()` всегда возвращает описанный выше массив элементов. Удалите обе переменные.

## Двоичные ответы моков {#binary-mock-responses}

`mock.respond()` и `mock.respondOnce()` принимают данные `Uint8Array` и `ArrayBuffer`, включая полифилл `Buffer` в компонентных тестах без глобального `Buffer`.

`mock.getBinaryResponse()` теперь типизирован как `Uint8Array | null`. В Node.js он по-прежнему возвращает `Buffer`, а в браузере — `Uint8Array`. Чтобы использовать методы, специфичные для Buffer, в Node.js, сначала преобразуйте ненулевой результат:

```diff
- const base64 = mock.getBinaryResponse(requestId)?.toString('base64')
+ const bytes = mock.getBinaryResponse(requestId)
+ const base64 = bytes === null ? undefined : Buffer.from(bytes).toString('base64')
```

## Сетевые моки в multi-remote {#multi-remote-network-mocks}

`browser.mock()` в multi-remote браузере возвращает `WebdriverIO.MultiRemoteMock`, а не массив моков. `respond`, `restore` и другие методы мока выполняются на каждом экземпляре. Перехваченные запросы читайте из мока для одного браузера. Используйте тип `WebdriverIO.MultiRemoteMock` из глобального пространства имён `WebdriverIO`.

```diff
- const [chromeMock, firefoxMock] = await browser.mock('*/api')
- expect(chromeMock.calls).toHaveLength(1)
+ const mock = await browser.mock('*/api')
+ mock.respond({ ok: true })
+ expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
+ expect(mock.instances).toEqual(['myChromeBrowser', 'myFirefoxBrowser'])
```

`getInstance` выбрасывает `Multi-remote object has no instance named "<name>"`, если имени нет в `instances`. Мок из `browser.select('myFirefoxBrowser', 'myChromeBrowser')` перечисляет эти экземпляры в указанном порядке, который может отличаться от `browser.instances`. Не предполагайте, что `mocks[0]` — это определённый браузер.

## Ответы моков без обращения к бэкенду {#mock-responses-that-skip-the-backend}

`mock.respond(..., { fetchResponse: false })` не обращается к бэкенду. В v9 мок, который также фильтровал по `statusCode` или `responseHeaders`, игнорировал этот фильтр и всё равно отвечал на каждый подходящий запрос. В v10 `respond()` и `respondOnce()` выбрасывают ошибку, потому что эти фильтры можно применить только по ответу бэкенда.

```diff
- const mock = await browser.mock('**/users', { statusCode: 200 })
- mock.respond({ name: 'Ada' }, { fetchResponse: false })
+ const mock = await browser.mock('**/users')
+ mock.respond({ name: 'Ada' }, { fetchResponse: false })
```

Чтобы сохранить фильтр, не указывайте `fetchResponse`: тогда мок получит ответ, проверит статус или заголовки и только потом заменит тело.

## Моки и `reloadSession` {#mocks-and-reloadsession}

`browser.reloadSession()` восстанавливает моки старой сессии. Они перестают отвечать на запросы, их `calls` очищаются, а `respond()`, `abort()` или `request()` на них выбрасывают `This can't be done on restored mock`. В v9 `calls` оставались доступными после перезагрузки. Читайте `calls` до перезагрузки и создавайте моки заново после неё.

## Ссылки на элементы {#element-references}

Идентификаторы элементов используют ключ W3C WebDriver `element-6066-11e4-a52e-4f735466cecf` и свойство `elementId`. Поле JSON Wire Protocol `ELEMENT` больше не входит в контракт элемента.

`WebdriverIO.Element` больше не объявляет `ELEMENT`. Читайте `element.elementId`, которое экземпляры элементов уже предоставляют.

`browser.execute` и встроенные скрипты, которые передают элемент на страницу (`getHTML`, `isClickable`, `isDisplayed`, `scrollIntoView` и другие), передают только ссылку W3C:

```diff
- await browser.execute((el) => el.ELEMENT, elem)
+ await browser.execute(
+     (el) => el['element-6066-11e4-a52e-4f735466cecf'],
+     elem
+ )
```

Тело ответа find-element, содержащее только `{ ELEMENT: '...' }`, не является элементом. Включите ключ W3C. Если присутствуют оба ключа, WebdriverIO использует идентификатор W3C.

Jasmine выводит результат цепочечного `$()` через `toJSON`. Это значение — та же ссылка W3C, `{ 'element-6066-11e4-a52e-4f735466cecf': elementId }`.

С WebDriver BiDi скрипт, который возвращает `NodeList` (например, из `querySelectorAll`) или `HTMLCollection` (например, `element.children`), теперь даёт список ссылок на элементы, как и WebDriver Classic. В v9 он давал сырые значения BiDi, поэтому `browser.execute` возвращал объекты, не являющиеся элементами, а стратегия `custom$` или `custom$$`, возвращавшая `querySelectorAll(...)`, не находила элемент. Обходной путь вроде `Array.from(document.querySelectorAll(...))` по-прежнему работает, и его можно удалить:

```diff
  browser.addLocatorStrategy('byCss', (selector) =>
-     Array.from(document.querySelectorAll(selector))
+     document.querySelectorAll(selector)
  )
```

## Селекторы React {#react-selectors}

`react$` и `react$$` теперь работают с React 16–19 для приложения, которое запускается через `createRoot` или через `ReactDOM.render`. Раньше `browser.react$` и `browser.react$$` падали с React 18 и новее (`Could not find the root element of your application`), и в любой версии результат мог относиться к рендеру до последнего обновления, поэтому компонент, добавленный изменением состояния, не находился.

На странице, где React ещё не отрендерил корень, команды теперь ждут его до 5 секунд, прежде чем упасть. Раньше они падали сразу, поэтому приложение, запустившееся с опозданием, не находилось.

Команды больше не используют библиотеку [resq](https://github.com/baruchvlz/resq), и WebdriverIO её больше не устанавливает. Правила селекторов не меняются (см. [Селекторы React](/docs/selectors#react-selectors)), за следующими исключениями:

- `react$` с `props` и `state` одновременно находит компонент, который соответствует обоим. Раньше он игнорировал `props`, если был также задан `state`.
- `react$$` возвращает каждый DOM-узел один раз. Раньше компонент высшего порядка и его дочерний компонент в некоторых браузерах давали один и тот же элемент дважды.
- Фрагмент, содержащий фрагмент, даёт один плоский список узлов. Раньше `react$` мог вернуть список.
- Фильтр со значением `null` работает. Раньше он падал с `Cannot convert undefined or null to object`.
- Без области видимости элемента команды ищут во всех корнях React на странице в порядке документа, включая корни внутри других корней и корни в открытых shadow root. `react$` возвращает первое совпадение. Раньше они искали только в первом корне, даже если React его ещё не отрендерил или уже размонтировал, и не искали в shadow root. На странице с несколькими корнями `react$$` теперь может вернуть больше элементов: чтобы искать только в одном корне, вызовите команду на его контейнере, например `$('#root').react$$('MyComponent')`.
- На контейнере корня, находящегося внутри другого корня, команды ищут во внутреннем корне. Раньше они искали во внешнем.
- В контексте просмотра фрейма и на элементе фрейма команды работают. Раньше команда контекста падала с `this.executeScript is not a function`, а команда элемента — с `Could not find instance of React in given element`.

Внутренний скрипт `webdriverio/scripts/resq` удалён.

## Компонентное тестирование {#component-testing}

`@wdio/browser-runner` реэкспортирует `fn`, `spyOn` и типы моков из `@vitest/spy` 5 (ранее 3). Моку, который ваш код вызывает с `new`, нужна реализация в виде `function` или `class`. Стрелочная функция выбрасывает `is not a constructor`, а `mockReturnValue` выбрасывает ошибку при вызове мока с `new`.

```diff
- const Client = fn(() => ({ close: fn() }))
+ const Client = fn(function () { return { close: fn() } })
```

О других изменениях шпионов см. [руководство по миграции Vitest](https://vitest.dev/guide/migration).

## Puppeteer {#puppeteer}

`webdriverio` принимает `puppeteer-core` `>=24 <26`, включая Puppeteer 25. `getPuppeteer()` и `@wdio/lighthouse-service` тестируются с этой линейкой.

## ESLint {#eslint}

`eslint-plugin-wdio` требует ESLint 10. Поддержка ESLint 9 [завершилась](https://eslint.org/version-support/) 2026-08-06, и он больше не поддерживается. С TypeScript используйте `typescript-eslint` 8.56.0 или новее.

```sh
npm install --save-dev eslint@10 eslint-plugin-wdio
```

`eslint-plugin-wdio` экспортирует только flat-конфигурацию `flat/recommended`. Имя eslintrc `plugin:wdio/recommended` удалено.

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    wdioConfig['flat/recommended'],
]
```

Рекомендуемая конфигурация переключается на правило `wdio/no-floating-promise` с учётом типов вместо `wdio/await-expect`, если установлен пакет `typescript-eslint`. Установки только `@typescript-eslint/eslint-plugin` недостаточно.

```sh
npm install --save-dev typescript typescript-eslint
```

В этом режиме конфигурация разбирает каждый подходящий файл с помощью project service TypeScript. Ограничьте её файлами TypeScript и убедитесь, что они входят в `tsconfig.json`:

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    { files: ['**/*.{ts,mts,cts,tsx}'], ...wdioConfig['flat/recommended'] },
]
```

Подходящий под шаблон файл JavaScript, не входящий в проект TypeScript, например `wdio.conf.js`, падает с ошибкой «was not found by the project service». Чтобы проверять и файлы JavaScript, установите `"allowJs": true`, добавьте их в `include` в `tsconfig.json` и расширьте шаблон до `**/*.{js,mjs,cjs,ts,mts,cts,tsx}`.

## Пользовательские фреймворки {#custom-frameworks}

`setupExpect` в адаптере пользовательского фреймворка больше не принимает `Map` матчеров, а раннер больше не добавляет метод `entries` к объекту матчеров. Перебирайте их через `Object.entries(wdioMatchers)`.

## Профиль Firefox {#firefox-profile}

`@wdio/firefox-profile-service` больше не считает `legacy` опцией сервиса. Этот флаг применялся только к Firefox 55 и старше. Удалите его. Оставшийся `legacy: true` записывается в профиль как настройка с именем `legacy`.

## Сервис общего хранилища {#shared-store-service}

`get`, `getValue` и `getValueFromPool` в `@wdio/shared-store-service` возвращают сохранённый `null` как `null`. В v9 они возвращали `undefined`. `get` и `getValue` по-прежнему возвращают `undefined` для несуществующего ключа. Если вы очищаете значение через `set(key, null)`, проверяйте также на `null`.

## Протокол WebDriver {#webdriver-protocol}

Каждая сессия — это сессия [W3C WebDriver](https://w3c.github.io/webdriver/). WebdriverIO не поддерживает JSON Wire Protocol и Mobile JSON Wire Protocol. v9 удалил эти команды. v10 также отказывается от конверта ответа, который использовали эти протоколы, поэтому сервер, который всё ещё его возвращает, не может запустить сессию.

`browser.isW3C` удалён, включая значение, которое ранее передавалось в сообщении воркера `sessionStarted`. Передача `isW3C` в `attach` игнорируется. Набор команд BiDi остаётся на клиенте. Активное соединение BiDi по-прежнему зависит от `webSocketUrl`.

### `browser.back()` и `browser.forward()` в BiDi {#browserback-and-browserforward-on-bidi}

Вызовы остаются прежними: `await browser.back()` и `await browser.forward()`. Ни одна из команд не принимает аргументов и не возвращает значения.

В сессии BiDi эти команды вызывают `browsingContext.traverseHistory` с `delta` `-1` или `1` для контекста просмотра верхнего уровня, а затем ждут готовности документа, соответствующей `pageLoadStrategy`. `none` возвращает управление, когда команда перехода принята. `eager` ждёт `browsingContext.domContentLoaded`. `normal`, значение по умолчанию, ждёт `browsingContext.load`. Восстановление из back-forward cache не генерирует эти события; команда возвращает управление, когда `readyState` зафиксированного документа уже соответствует стратегии. Ожидание использует тайм-аут загрузки страницы сессии (`timeouts.pageLoad`, 300000 мс, если не задан). Классические сессии по-прежнему отправляют `POST /session/:sessionId/back` и `POST /session/:sessionId/forward`.

Отсутствующая запись в истории по-прежнему приводит к отклонению. В BiDi сообщение приходит от `browsingContext.traverseHistory` и содержит `no such history entry` вместо текста ошибки классического WebDriver. Переход, который так и не достигает ожидаемой готовности, отклоняется с `History traversal timed out after <ms>ms waiting for browsingContext.domContentLoaded` или `browsingContext.load`.

### Ответ на создание сессии {#new-session-response}

Create Session должен возвращать тело W3C. WebdriverIO читает `value.sessionId` и `value.capabilities`:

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

Тело JSON Wire Protocol отклоняется. В таком теле `sessionId` и `status` находятся рядом с `value`, а capabilities — в самом `value`:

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

Тогда создание сессии выбрасывает `WebDriver new session response is missing a session id or capabilities. WebdriverIO requires a W3C WebDriver server.` Та же ошибка возникает, если отсутствует `value.capabilities`, даже когда `value.sessionId` присутствует.

Плоский объект capabilities в вашей конфигурации по-прежнему допустим. WebdriverIO оборачивает `{ browserName: 'chrome' }` в `alwaysMatch` перед отправкой запроса. Ключи с префиксом вендора, смешанные с ключами вне набора capabilities W3C, по-прежнему отклоняются. Помещайте настройки вендора в `sauce:options`, `bstack:options`, `appium:options` или другой ключ с префиксом.

### Ответы на команды {#command-responses}

Результат команды — `{ "value": … }`. HTTP 200 без `error` в `value` означает успех. Отсутствующий элемент — это HTTP 404 с `value.error`, равным `"no such element"`, что по-прежнему позволяет ленивый поиск элемента. Числовой `status` в теле игнорируется, включая `status: 0` и старый код `status: 7` («no such element»). Отправляйте вместо этого объект ошибки W3C.

Большинство корректно сформированных ошибок W3C, таких как `session not created`, `timeout`, `script timeout`, `javascript error` или `unknown command`, не повторяются. В v9 WebdriverIO повторно отправлял эти запросы до [`connectionRetryCount`](/docs/configuration#connectionretrycount) раз. Эта опция по-прежнему применяется к сетевым сбоям, HTTP-кодам состояния, допускающим повтор, и `unknown error`. Если Grid или облачный сервис может на короткое время отказывать в сессии, используйте [`specFileRetries`](/docs/retry#add-retries-on-a-per-specfile-basis).

Экспортируемый тип ошибки `JSONWPCommandError` теперь называется `SessionRequestError`.

### Серверы {#servers}

Драйверы, с которыми работает WebdriverIO, уже используют W3C на клиентском соединении:

- ChromeDriver использует W3C по умолчанию начиная с Chrome 75. Edge на базе Chromium ведёт себя так же. Текущий ChromeDriver всё ещё принимает `goog:chromeOptions.w3c: false`, что переключает эту сессию обратно на устаревший протокол. WebdriverIO этот переключатель не поддерживает.
- geckodriver и safaridriver от Apple поддерживают только W3C. Ответ Safari, в котором нет `platformName` или `browserVersion`, всё равно является W3C.
- Selenium 4 и Grid 4 используют W3C. Grid перестал транслировать JSON Wire Protocol в версии 4.9.
- Appium 2 отказался от JSON Wire Protocol и Mobile JSON Wire Protocol. Appium 3 также отказался от оставшихся форм параметров. v10 требует Appium 3, об этом ниже. Мобильная сессия без `setWindowRect` всё равно является W3C; эта capability означает, что устройство не может изменять размер окна.

Следующие серверы всё ещё используют JSON Wire Protocol и не поддерживаются: Selenium 3, PhantomJS, EdgeHTML (`--jwp`) и WinAppDriver при прямом подключении. Драйвер Appium Windows по-прежнему поддерживается как клиент W3C. Он транслирует команды в WinAppDriver, включая Get Element Property в эндпоинт атрибута. Направляйте WebdriverIO на Appium, а не на порт WinAppDriver.

[`@wdio/jsonwp-service`](https://www.npmjs.com/package/@wdio/jsonwp-service) не заставляет эти серверы работать с v10. Запуск сессии по-прежнему требует описанного выше тела W3C, а результаты команд по-прежнему игнорируют числовой `status`. Оставайтесь на WebdriverIO 9, если такой сервер всё ещё нужен.

`webdriver.remote.sessionid` больше не помечает сессию Selenium standalone. Selenium Grid 4 по-прежнему определяется по `se:cdp`.

Ключ тайм-аута `page load` описан в разделе [`setTimeout`](#settimeout). Идентификаторы элементов описаны в разделе [Ссылки на элементы](#element-references). На десктопе `[name="..."]` — это CSS-селектор. Стратегия локатора `name` остаётся для мобильных сессий.

## Appium {#appium}

WebdriverIO 10 требует **Appium 3** и актуальных официальных драйверов (UiAutomator2, XCUITest, Espresso, Windows, Mac2 и т. д.). Appium 1.x и 2.x не поддерживаются. Оставайтесь на WebdriverIO 9, если не можете обновить сервер.

```sh
npm i -D appium@^3
appium driver update installed
```

`@wdio/appium-service` объявляет необязательную peer-зависимость `appium` версии `>=3` и отказывается запускать более старый сервер. `create-wdio` устанавливает `appium@^3`, если Appium отсутствует или старше версии 3.

Облачным провайдерам, которые всё ещё предоставляют Appium 2, нужен образ с Appium 3 — иначе вам придётся остаться на WebdriverIO 9.

### Мобильные команды больше не откатываются на HTTP {#mobile-commands-no-longer-fall-back-to-http}

В v9 многие мобильные вспомогательные команды пробовали `browser.execute('mobile: …')` и при ошибке неизвестного метода откатывались на удалённый HTTP-эндпоинт Appium. В v10 этого отката нет: та же ошибка сообщает, что нужно обновиться до Appium 3. Используйте мобильные команды WebdriverIO (`browser.lock()`, `browser.shake()`, …) или напрямую `browser.execute('mobile: …')`.

### Удалённые команды протокола {#removed-protocol-commands}

Appium 3 [удалил многие устаревшие эндпоинты базового драйвера](https://appium.io/docs/en/latest/guides/migrating-2-to-3/). WebdriverIO больше не предоставляет клиентские методы для большинства этих маршрутов (например, `appiumLock`, `touchPerform` и карту Mobile JSON Wire Protocol). Используйте вместо них W3C Actions, соответствующую мобильную команду или метод драйвера `mobile:` через execute.

### Область действия `--allow-insecure` в Appium {#appium---allow-insecure-scope}

Appium 3 требует префикс драйвера или `*` для функций `--allow-insecure`, например `uiautomator2:adb_shell` или `*:adb_shell`.

### Capabilities Appium без префикса больше не выбирают сессию Appium {#unprefixed-appium-capabilities-no-longer-select-an-appium-session}

`automationName`, `deviceName` и `appiumVersion` без префикса `appium:` больше не сообщают WebdriverIO, что нужно пропустить браузерный драйвер и подключить сервис Appium. Используйте capability с префиксом или вложите её в `appium:options`:

```diff
- capabilities: { platformName: 'Android', automationName: 'UiAutomator2', deviceName: 'emulator' }
+ capabilities: {
+     platformName: 'Android',
+     'appium:automationName': 'UiAutomator2',
+     'appium:deviceName': 'emulator'
+ }
```

`wdio repl` теперь выдаёт эти ключи с префиксом, включая `appium:app`, `appium:platformVersion` и `appium:udid`.

### `getValue` на мобильных устройствах читает свойство элемента {#getvalue-on-mobile-reads-the-element-property}

`element.getValue()` вызывает Get Element Property в каждой сессии, включая Appium 3. Раньше в мобильной сессии вызывался Get Element Attribute.

### Сигнатура `stopRecordingScreen` приведена в соответствие с `startRecordingScreen` {#stoprecordingscreen-signature-aligned-with-startrecordingscreen}

`driver.stopRecordingScreen` теперь принимает только один аргумент `options` вместо прежних 4 аргументов, в соответствии с `driver.startRecordingScreen`. Перенесите отдельные аргументы в объект:

```diff
- driver.stopRecordingScreen('webdriver.io', undefined, undefined, 'POST')
+ driver.stopRecordingScreen({ remotePath: 'webdriver.io', method: 'POST' })
```

## Именование multi-remote {#multi-remote-naming}

API с написанием `multiremote` или `Multiremote` теперь используют camelCase / PascalCase: `multiRemote` / `MultiRemote`. Псевдонимов для старых имён нет.

| v9 | v10 |
|----|-----|
| `multiremote()` (`webdriverio`) | `multiRemote()` |
| `WebdriverIO.MultiremoteConfig` | `WebdriverIO.MultiRemoteConfig` |
| `isMultiremote` у браузера и результатов `$` и `$$` | `isMultiRemote` |
| `Capabilities.RequestedMultiremoteCapabilities` | `Capabilities.RequestedMultiRemoteCapabilities` |
| `Capabilities.WithRequestedMultiremoteCapabilities` | `Capabilities.WithRequestedMultiRemoteCapabilities` |
| `runner.isMultiremote` (репортеры) | `runner.isMultiRemote` |
| `Launcher#isMultiremote`, `Launcher#isParallelMultiremote` (`@wdio/cli`) | `isMultiRemote`, `isParallelMultiRemote` |
| `isMultiremote` в `Workers.WorkerMessage`, `WorkerInstance` (`@wdio/local-runner`) и `SpecReporter#getTestLink()` | `isMultiRemote` |
| `browser.multiremoteFetch()` (`@wdio/webdriver-mock-service`) | `browser.multiRemoteFetch()` |

Найдите `multiremote` и `Multiremote` (с учётом регистра) и замените все совпадения. Отчёты Allure также помечают multi-remote тесты как `isMultiRemote` вместо `isMultiremote`.

## Виртуальные дисплеи в Linux {#virtual-displays-on-linux}

`@wdio/xvfb` заменён на `@wdio/display-server`. Вместо того чтобы оборачивать каждый воркер в `xvfb-run`, тест-раннер запускает один сервер дисплея на весь запуск, до хука `onPrepare` любого сервиса. Предпочтение отдаётся Weston в headless-режиме, с откатом на Xvfb. Подробнее см. [Headless и серверы дисплея](/docs/headless-and-display-servers).

Опции переименованы. Старые имена в v10 ещё работают, но выводят предупреждение об устаревании и будут удалены в v11. Если заданы оба имени, приоритет имеет новое:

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

`xvfbMaxRetries` и `xvfbRetryDelay` ни на что не влияют и также будут удалены в v11. Запуск больше не повторяется: если Weston не удаётся запустить, тест-раннер пробует Xvfb, а если не запускается ни один, выполнение продолжается без дисплея.

Конфигурация, которая задаёт одну из четырёх переименованных опций без её замены и не задаёт `displayServer`, продолжает использовать Xvfb, как в v9. Если она не отключает сервер дисплея, она также выводит `Preferring Xvfb, as v9 did, because the config sets v9 display keys`. После переименования опций добавьте `displayServer: 'xvfb'`, чтобы сохранить Xvfb, или не указывайте его, чтобы предпочесть Weston. В автоматическом режиме пользовательская команда установки сначала выполняется для Weston и повторно для Xvfb — только если Weston всё ещё недоступен или не запускается, а Xvfb по-прежнему отсутствует, — поэтому задайте в `displayServer` тот сервер, который она устанавливает, чтобы пропустить попытку с другим сервером.

Автоустановка больше не поддерживает `yum`, который v9 использовал на хостах без `dnf`. v10 распознаёт только `apt-get`, `dnf`, `zypper`, `pacman`, `apk` и `xbps-install`, поэтому на хосте только с `yum` установите Xvfb самостоятельно.

Массив `xvfbAutoInstallCommand` в v9 выполнялся через оболочку, поэтому элементы вроде `&&` или `VAR=value` работали. Теперь массивы выполняются без оболочки при любом имени опции, поэтому для синтаксиса оболочки используйте строку.

Другие изменения, которые вы можете заметить:

- Все воркеры используют один общий дисплей. В v9 у каждого воркера был собственный дисплей. Страницы Chrome и Edge теперь могут терять фокус, см. [Фокус окна](/docs/headless-and-display-servers#window-focus).
- Номер дисплея Xvfb не фиксирован. Читайте его из `DISPLAY` вместо того, чтобы рассчитывать на `:99`.
- Хост, на котором задан только `WAYLAND_DISPLAY`, теперь считается имеющим дисплей. v9 запускал там воркеры под Xvfb, поскольку `DISPLAY` не был задан. v10 ничего не запускает, открывает окна браузера в вашем композиторе и устанавливает `XDG_SESSION_TYPE`, `GDK_BACKEND` и `ELECTRON_OZONE_PLATFORM_HINT` в `wayland` на время запуска. Чтобы запускать их под Xvfb, как раньше, сбросьте `WAYLAND_DISPLAY` и задайте `displayServer: 'xvfb'`.
- Экран по умолчанию — 1920x1080. v9 использовал значение по умолчанию `xvfb-run`: 1280x1024 в Debian и Ubuntu и 640x480 в Fedora, RHEL и Arch. Чтобы сохранить размер, на котором основаны ваши эталонные снимки, задайте его в `displayServerWidth` и `displayServerHeight`.
- Браузеры выбирают Wayland или X11 по `XDG_SESSION_TYPE`, который задаёт сервер дисплея. Под Weston WebdriverIO также добавляет `--ozone-platform=wayland` к запускаемым им Chrome и Edge, поскольку Chrome и Edge до версии 140 (Chrome for Testing до 135) игнорируют `XDG_SESSION_TYPE`. Weston не предоставляет `DISPLAY`, поэтому, если вашим тестам или инструментам нужен X11, задайте `displayServer: 'xvfb'`.
- Если вы напрямую использовали `XvfbManager` или экземпляр `xvfb` из `@wdio/xvfb`, используйте вместо них `DisplayServerManager` из `@wdio/display-server`. Там, где вы вызывали `xvfb.init()` и оборачивали команды в `xvfb-run` или запускали процессы через `ProcessFactory`, запустите дисплей и передайте его окружение процессам, которым оно нужно. В примере используется Xvfb с разрешением 1280x1024, как в v9 на Debian и Ubuntu. На хосте, где задан только `WAYLAND_DISPLAY`, сначала сбросьте его, иначе `startDaemon()` ничего не запустит:

  ```js
  import { spawn } from 'node:child_process'
  import { once } from 'node:events'
  import { DisplayServerManager } from '@wdio/display-server'

  const manager = new DisplayServerManager({ displayServer: 'xvfb' })
  const daemon = await manager.startDaemon({ width: 1280, height: 1024 })
  // startDaemon() также возвращает null, если дисплей уже существует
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

## Эмуляция {#emulation}

`browser.emulate()` управляет модулем эмуляции WebDriver BiDi для текущего контекста просмотра верхнего уровня. v9 внедрял предзагружаемый скрипт, который подменял `navigator.geolocation.getCurrentPosition`, `navigator.userAgent`, `window.matchMedia` и `navigator.onLine`. Этих скриптов больше нет. `browser.emulate('clock', …)` по-прежнему устанавливает поддельные таймеры на текущей странице и на страницах, открытых после этого.

Для областей BiDi перезагрузка больше не требуется.

```diff
  await browser.emulate('onLine', false)
- // менялся только `navigator.onLine`; трафик продолжал идти
+ // контекст просмотра офлайн, включая fetch, WebSocket и WebTransport
```

- `onLine: false` вызывает `emulation.setNetworkConditions` с `{ type: 'offline' }`. `true` и восстановление области сбрасывают это. Пропускная способность и задержка по-прежнему задаются через `browser.throttleNetwork()`.
- `colorScheme` устанавливает медиафункцию `prefers-color-scheme`, поэтому CSS `@media (prefers-color-scheme)` согласуется с `matchMedia`.
- `userAgent` — это переопределение user-agent браузера, а не подменённое свойство `navigator.userAgent`.
- `geolocation` использует стек геолокации браузера. Странице всё ещё может понадобиться `browser.setPermissions({ name: 'geolocation' }, 'granted')`. `{ error: 'positionUnavailable' }` сообщает эту ошибку вместо координат.
- `colorScheme` и `media` используют общую карту медиафункций. Более поздний вызов заменяет всю карту, а восстановление любой из областей её очищает.
- `device` задаёт user agent, область просмотра, сенсорный ввод, мобильную раскладку текста и viewport meta из дескриптора устройства. Chrome и Edge не получают viewport meta, см. [Устройство](/docs/emulation#device). `screen` и `orientation` не меняются.

Новые области: `media`, `locale`, `timezone`, `touch`, `orientation`, `screen`, `viewportMeta`, `textLayout`, `scripting`, `scrollbar` и `forcedColors`. Браузер, не реализующий команду, отклоняет вызов с собственной ошибкой (`unknown command` или `unsupported operation`). WebdriverIO не откатывается на предзагружаемый скрипт или CDP. Если `device` отклоняется на полпути, прежние user agent, область просмотра, сенсорный ввод, раскладка текста и viewport meta восстанавливаются.

`wdio session emulate` принимает те же области. Он больше не предлагает перезагрузить страницу для переопределения, которое применяется сразу. Пресеты `emulate network` и `emulate cpu` не изменились и по-прежнему работают только в Chromium. См. [Эмуляция](/docs/emulation).

## Дальнейшие шаги {#next-steps}

- Скопируйте [навык миграции](#migrate-with-a-coding-agent) в проект и попросите агента применить его.
- [WebdriverIO для ИИ-агентов](/docs/ai-agents) — для написания новых тестов на v10.
- [Headless и серверы дисплея](/docs/headless-and-display-servers) — если набор тестов запускается в Linux.