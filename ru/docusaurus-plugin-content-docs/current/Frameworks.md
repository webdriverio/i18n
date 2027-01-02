---
id: frameworks
title: Фреймворки
description: "Настройте Mocha, Jasmine, Cucumber.js или Vitest в качестве тестового фреймворка для WDIO testrunner или интегрируйте сторонние фреймворки, такие как Serenity/JS."
---

WebdriverIO Runner имеет встроенную поддержку [Mocha](http://mochajs.org/), [Jasmine](http://jasmine.github.io/), [Cucumber.js](https://cucumber.io/) и [Vitest](vitest-framework). Вы также можете интегрировать его со сторонними фреймворками с открытым исходным кодом, такими как [Serenity/JS](#using-serenityjs).

:::tip Интеграция WebdriverIO с тестовыми фреймворками
Для интеграции WebdriverIO с тестовым фреймворком вам понадобится пакет-адаптер, доступный в NPM.
Обратите внимание, что пакет-адаптер должен быть установлен там же, где установлен WebdriverIO.
Поэтому, если вы установили WebdriverIO глобально, обязательно установите пакет-адаптер тоже глобально.
:::

Интеграция WebdriverIO с тестовым фреймворком позволяет получить доступ к экземпляру WebDriver через глобальную переменную `browser`
в ваших spec-файлах или определениях шагов.
Обратите внимание, что WebdriverIO также позаботится о создании и завершении сессии Selenium, поэтому вам не нужно делать это
самостоятельно.

## Использование Mocha {#using-mocha}

Сначала установите пакет-адаптер из NPM:

```bash npm2yarn
npm install @wdio/mocha-framework --save-dev
```

По умолчанию WebdriverIO предоставляет встроенную [библиотеку утверждений](assertion), которую можно использовать сразу:

```js
describe('my awesome website', () => {
    it('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

WebdriverIO v10 поставляется с [Mocha 12](https://mochajs.org/) и поддерживает [интерфейсы](https://mochajs.org/#interfaces) Mocha `BDD` (по умолчанию), `TDD` и `QUnit`.

Если вы хотите писать спецификации в стиле TDD, установите свойство `ui` в конфигурации `mochaOpts` в значение `tdd`. Теперь ваши тестовые файлы должны выглядеть так:

```js
suite('my awesome website', () => {
    test('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

Если вы хотите задать другие специфичные для Mocha настройки, это можно сделать с помощью ключа `mochaOpts` в файле конфигурации. Список всех опций можно найти на [сайте проекта Mocha](https://mochajs.org/api/mocha).

__Примечание:__ WebdriverIO не поддерживает устаревшее использование колбэков `done` в Mocha:

```js
it('should test something', (done) => {
    done() // выбрасывает "done is not a function"
})
```

### Опции Mocha {#mocha-options}

Следующие опции можно задать в вашем `wdio.conf.js` для настройки окружения Mocha. __Примечание:__ поддерживаются не все опции Mocha. `parallel` по-прежнему относится к собственному пулу воркеров Mocha и здесь вызовет ошибку — WDIO testrunner уже распараллеливает спецификации по capabilities и воркерам. Чтобы одновременно запускать тесты одного spec-файла, используйте [`parallelMode`](#parallelmode). CLI Mocha 12 также перешёл с yargs на `util.parseArgs` из Node; это затрагивает только прямой вызов `mocha`, но не `mochaOpts`, передаваемые через `wdio`. Эти опции фреймворка можно передавать как аргументы, например:

```sh
wdio run wdio.conf.ts --mochaOpts.grep "my test" --mochaOpts.bail --no-mochaOpts.checkLeaks
```

Это передаст следующие опции Mocha:

```ts
{
    grep: ['my-test'],
    bail: true
    checkLeacks: false
}
```

Поддерживаются следующие опции Mocha:

#### require {#require}

<Option type="string|string[]" default="[]">

Опция `require` полезна, когда вы хотите добавить или расширить некоторую базовую функциональность (опция фреймворка WebdriverIO).

</Option>

#### allowUncaught {#allowuncaught}

<Option type="boolean" default="false">

Пробрасывать неперехваченные ошибки.

</Option>

#### bail {#bail}

<Option type="boolean" default="false">

Прерывать выполнение после первого упавшего теста.

</Option>

#### checkLeaks {#checkleaks}

<Option type="boolean" default="false">

Проверять утечки глобальных переменных.

</Option>

#### delay {#delay}

<Option type="boolean" default="false">

Отложить выполнение корневого набора тестов.

</Option>

#### failHookAffectedTests {#failhookaffectedtests}

<Option type="boolean" default="true">

Сообщать о каждом тесте, пропущенном из-за упавшего хука `before` или `beforeEach`, как о провале. WebdriverIO включает эту опцию, чтобы сломанный хук подготовки был виден в каждой пропущенной им спецификации. Установите значение `false`, чтобы сообщать только о хуке.

</Option>

#### fgrep {#fgrep}

<Option type="string" default="null">

Фильтр тестов по заданной строке.

</Option>

#### forbidOnly {#forbidonly}

<Option type="boolean" default="false">

Тесты, помеченные `only`, приводят к провалу набора.

</Option>

#### forbidPending {#forbidpending}

<Option type="boolean" default="false">

Отложенные (pending) тесты приводят к провалу набора.

</Option>

#### fullTrace {#fulltrace}

<Option type="boolean" default="false">

Полная трассировка стека при сбое.

</Option>

#### global {#global}

<Option type="string[]" default="[]">

Переменные, ожидаемые в глобальной области видимости.

</Option>

#### grep {#grep}

<Option type="RegExp|string" default="null">

Фильтр тестов по заданному регулярному выражению. Mocha 12 принимает в этом фильтре современные флаги RegExp (например, `s` или `d`).

</Option>

#### invert {#invert}

<Option type="boolean" default="false">

Инвертировать совпадения фильтра тестов.

</Option>

#### maxParallelContexts {#maxparallelcontexts}

<Option type="number" default="os.cpus().length">

Количество тестов, выполняемых одновременно, когда задана опция [`parallelMode`](#parallelmode). См. [Параллельные тесты в spec-файле](./ParallelTests.md#options).

</Option>

#### parallelMode {#parallelmode}

<Option type="'contexts' | 'userContexts'" default="undefined">

Запускать тесты spec-файла одновременно, каждый в собственном контексте просмотра WebDriver BiDi. `'contexts'` разделяет cookies и хранилище между тестами, `'userContexts'` изолирует их. Требует capability `'wdio:experimentalBiDiCommands': true`. `bail` и `retries` в этом режиме не поддерживаются. См. [Параллельные тесты в spec-файле](./ParallelTests.md).

</Option>

#### retries {#retries}

<Option type="number" default="0">

Количество повторных попыток для упавших тестов.

</Option>

#### timeout {#timeout}

<Option type="number" default="30000">

Пороговое значение таймаута (в мс).

</Option>

## Использование Jasmine {#using-jasmine}

Сначала установите пакет-адаптер из NPM:

```bash npm2yarn
npm install @wdio/jasmine-framework --save-dev
```

Затем вы можете настроить окружение Jasmine, задав свойство `jasmineOpts` в конфигурации. Список всех опций можно найти на [сайте проекта Jasmine](https://jasmine.github.io/api/edge/Configuration.html).

### Опции Jasmine {#jasmine-options}

Следующие опции можно задать в вашем `wdio.conf.js` для настройки окружения Jasmine с помощью свойства `jasmineOpts`. Подробнее об этих опциях конфигурации см. в [документации Jasmine](https://jasmine.github.io/api/edge/Configuration). Эти опции фреймворка можно передавать как аргументы, например:

```sh
wdio run wdio.conf.ts --jasmineOpts.grep "my test" --jasmineOpts.failSpecWithNoExpectations --no-jasmineOpts.random
```

Это передаст следующие опции Jasmine:

```ts
{
    grep: 'my test',
    failSpecWithNoExpectations: true,
    random: false
}
```

Поддерживаются следующие опции Jasmine:

#### defaultTimeoutInterval {#defaulttimeoutinterval}

<Option type="number" default="60000">

Интервал таймаута по умолчанию для операций Jasmine.

</Option>

#### helpers {#helpers}

<Option type="string[]" default="[]">

Массив путей к файлам (и glob-шаблонов) относительно spec_dir, подключаемых перед спецификациями jasmine.

</Option>

#### requires {#requires}

<Option type="string[]" default="[]">

Опция `requires` полезна, когда вы хотите добавить или расширить некоторую базовую функциональность.

</Option>

#### random {#random}

<Option type="boolean" default="false">

Выполнять ли спецификации в случайном порядке. Собственное значение по умолчанию в Jasmine — `true`, но WebdriverIO запускает спецификации по порядку, если вы не задали эту опцию.

</Option>

#### seed {#seed}

<Option type="Function" default="null">

Начальное значение (seed), используемое в качестве основы для рандомизации. Null приводит к тому, что seed определяется случайным образом в начале выполнения.

</Option>

#### failSpecWithNoExpectations {#failspecwithnoexpectations}

<Option type="boolean" default="false">

Считать ли спецификацию проваленной, если в ней не было выполнено ни одного ожидания. По умолчанию спецификация без ожиданий считается пройденной. Значение true приведёт к тому, что такая спецификация будет считаться проваленной.

</Option>

#### oneFailurePerSpec {#onefailureperspec}

<Option type="boolean" default="false">

Останавливать спецификацию на первом проваленном ожидании. Проваленный синхронный матчер останавливает спецификацию сразу, а асинхронный матчер с `await` — когда его промис завершится. Остальные спецификации продолжают выполняться.

</Option>

#### specFilter {#specfilter}

<Option type="Function" default="(spec) => true">

Функция для фильтрации спецификаций.

</Option>

#### grep {#grep-1}

<Option type="string|Regexp" default="null">

Запускать только тесты, соответствующие этой строке или регулярному выражению. (Применимо только если не задана пользовательская функция `specFilter`)

</Option>

#### invertGrep {#invertgrep}

<Option type="boolean" default="false">

Если true, инвертирует подходящие тесты и запускает только те, которые не соответствуют выражению, заданному в `grep`. (Применимо только если не задана пользовательская функция `specFilter`)

</Option>

#### stopOnSpecFailure {#stoponspecfailure}

<Option type="boolean" default="false">

Останавливать spec-файл на первой проваленной спецификации (`it`): остальные спецификации файла не выполняются, в том числе в других блоках `describe`. Другие spec-файлы выполняются в собственных воркерах и продолжают работу.

</Option>

#### cleanStack {#cleanstack}

<Option type="boolean" default="true">

Удалять строки пакетов из `node_modules` из трассировок стека при сбоях.

</Option>

#### expectationResultHandler {#expectationresulthandler}

<Option type="Function" default="null">

Вызывается с `(passed, assertion)` для каждого ожидания, например, чтобы сделать скриншот при провале ожидания. Если функция выбрасывает исключение для пройденного ожидания, ожидание проваливается с этой ошибкой.

</Option>

### Утверждения {#assertions}

В Jasmine глобальный `expect` объединяет матчеры Jasmine и [матчеры WebdriverIO](/docs/api/expect-webdriverio):

- Матчеры Jasmine (`toBe`, `toEqual`, `toHaveBeenCalled`, …) и матчеры, добавленные через `jasmine.addMatchers`, синхронны. Они возвращают `undefined`, поэтому `await` не нужен.
- Матчеры WebdriverIO, асинхронные матчеры Jasmine (`toBeResolved`, `toBeRejectedWith`, …) и матчеры, добавленные через `jasmine.addAsyncMatchers`, возвращают промис. Всегда используйте для них `await`.

Используйте `expect()` для обоих типов: он сам направляет каждый матчер в `expect` или `expectAsync` Jasmine. `await expectAsync($('#logo')).toBeDisplayed()` тоже работает. Для TypeScript наличие `@wdio/jasmine-framework` в `types` также добавляет матчеры WebdriverIO в `expectAsync()`.

```js
it('checks the page', async () => {
    expect([1, 2]).toHaveSize(2)                                   // Jasmine, синхронно
    await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO, асинхронно
    await expect(loadData()).toBeResolved()                        // асинхронный матчер Jasmine
})
```

`toHaveSize` существует в обеих библиотеках. Матчер WebdriverIO работает со значениями WebdriverIO: элементом, массивом элементов или `Element[]` (например, результатом `$$().filter()`), multi-remote элементом, браузером, контекстом просмотра, моком, обёрткой `some()` или промисом, например цепочечным `$()`. Матчер Jasmine работает со всеми остальными значениями.

Асимметричные матчеры обеих библиотек работают как в матчерах Jasmine, так и в матчерах WebdriverIO: `jasmine.any()`, `jasmine.objectContaining()`, `jasmine.stringMatching()`, … и `expect.any()`, `expect.stringContaining()`, `expect.oneOf()`, `expect.multiRemote()`, `expect.not.stringContaining()`, …. Чтобы использовать `some()`, импортируйте его:

```js
import { some } from 'expect-webdriverio/api'

await expect(some($$('li'))).toHaveAttribute('data-state', 'on')
```

Части `expect`, относящиеся к Jest, недоступны с Jasmine: матчеры, существующие только в Jest, такие как `toStrictEqual` или `toHaveLength`, а также `expect.soft()`. Чтобы добавить собственный матчер, используйте `expect.extend()` в spec-файле или в хуке `before` (см. [Пользовательские матчеры](/docs/custommatchers)), либо `jasmine.addMatchers` для синхронного матчера и `jasmine.addAsyncMatchers` для асинхронного.

Для TypeScript добавьте `jasmine` в `types`, см. [Настройка TypeScript](/docs/typescript).

## Использование Cucumber {#using-cucumber}

Сначала установите пакет-адаптер из NPM:

```bash npm2yarn
npm install @wdio/cucumber-framework --save-dev
```

Если вы хотите использовать Cucumber, установите свойство `framework` в значение `cucumber`, добавив `framework: 'cucumber'` в [файл конфигурации](configurationfile).

Опции для Cucumber можно задать в файле конфигурации с помощью `cucumberOpts`. Полный список опций смотрите [здесь](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options). Адаптер использует Cucumber 13. `tagExpression` удалён; для фильтрации используйте `tags`. См. [руководство по миграции на v10](v10-migration#cucumber).

Чтобы быстро начать работу с Cucumber, взгляните на наш проект [`cucumber-boilerplate`](https://github.com/webdriverio/cucumber-boilerplate), который содержит все необходимые для старта определения шагов, и вы сразу сможете писать feature-файлы.

### Опции Cucumber {#cucumber-options}

Следующие опции можно задать в вашем `wdio.conf.js` для настройки окружения Cucumber с помощью свойства `cucumberOpts`:

:::tip Настройка опций через командную строку
`cucumberOpts`, например пользовательские `tags` для фильтрации тестов, можно указывать через командную строку. Для этого используется формат `cucumberOpts.{optionName}="value"`.

Например, если вы хотите запустить только тесты, помеченные тегом `@smoke`, можно использовать следующую команду:

```sh
# Когда нужно запустить только тесты с тегом "@smoke"
npx wdio run ./wdio.conf.js --cucumberOpts.tags="@smoke"
npx wdio run ./wdio.conf.js --cucumberOpts.name="some scenario name" --cucumberOpts.failFast
```

Эта команда устанавливает опцию `tags` в `cucumberOpts` в значение `@smoke`, гарантируя, что будут выполнены только тесты с этим тегом.

:::

#### backtrace {#backtrace}

<Option type="Boolean" default="false">

Показывать полную трассировку для ошибок.

</Option>

#### requireModule {#requiremodule}

<Option type="string[]" default="[]">

Подключать модули перед подключением любых файлов поддержки.

</Option>
Пример:

```js
cucumberOpts: {
    requireModule: ['@babel/register']
    // или
    requireModule: [
        [
            '@babel/register',
            {
                rootMode: 'upward',
                ignore: ['node_modules']
            }
        ]
    ]
 }
 ```

#### failFast {#failfast}

<Option type="boolean" default="false">

Прервать запуск при первом сбое.

</Option>

#### name {#name}

<Option type="RegExp[]" default="[]">

Выполнять только сценарии, имя которых соответствует выражению (можно указывать несколько раз).

</Option>

#### require {#require-1}

<Option type="string[]" default="[]">

Подключать файлы, содержащие определения шагов, перед выполнением фич. Можно также указать glob-шаблон для определений шагов.

</Option>
Пример:

```js
cucumberOpts: {
    require: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### import {#import}

<Option type="String[]" default="[]">

Пути к вашему коду поддержки для ESM.

</Option>
Пример:

```js
cucumberOpts: {
    import: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### strict {#strict}

<Option type="boolean" default="true">

Проваливать запуск при наличии отложенного (pending) шага. Значение по умолчанию — `true`, как и в Cucumber. Репортеры по-прежнему показывают шаг как отложенный (Cucumber показывает его как предупреждение), а воркер выводит предупреждение с названиями сценариев, содержащих отложенный шаг или хук. Неопределённый шаг проваливает запуск и без `strict`, если только [`ignoreUndefinedDefinitions`](#ignoreundefineddefinitions) не равен `true`.

</Option>

#### tags {#tags}

<Option type="String" default="">

Выполнять только фичи или сценарии с тегами, соответствующими выражению. Feature-файл без подходящих сценариев помечается как пропущенный и не запускает сессию браузера.
Подробнее см. в [документации Cucumber](https://docs.cucumber.io/cucumber/api/#tag-expressions).

</Option>

#### timeout {#timeout-1}

<Option type="Number" default="60000">

Таймаут в миллисекундах для определений шагов.

</Option>

#### retry {#retry}

<Option type="Number" default="0">

Количество повторных попыток для упавших тест-кейсов.

</Option>

#### retryTagFilter {#retrytagfilter}

<Option type="String">

Повторять только сценарии с тегами, соответствующими выражению тегов. Требует [`retry`](#retry).

</Option>

#### language {#language}

<Option type="String" default="en">

Язык по умолчанию для ваших feature-файлов

</Option>

#### order {#order}

<Option type="String" default="defined">

Запускать сценарии в порядке feature-файлов (`'defined'`) или в случайном порядке (`'random'`). С `'random:<seed>'`, например `'random:42'`, случайный порядок одинаков при каждом запуске. С `'random'` в логе отображается seed запуска (`Random order using seed: 42`).

</Option>

#### format {#format}

<Option type="string[]">

Имя и путь к выходному файлу используемого форматтера.
WebdriverIO в первую очередь поддерживает только те [форматтеры](https://github.com/cucumber/cucumber-js/blob/main/docs/formatters.md), которые записывают вывод в файл. Форматтеры не работают с [`parallelMode`](#parallelmode-1).

</Option>

#### formatOptions {#formatoptions}

<Option type="object">

Опции, передаваемые форматтерам

</Option>

#### tagsInTitle {#tagsintitle}

<Option type="Boolean" default="false">

Добавлять теги cucumber к имени фичи или сценария

</Option>
***Обратите внимание, что это опция, специфичная для @wdio/cucumber-framework, и сам cucumber-js её не распознаёт***<br/>

#### ignoreUndefinedDefinitions {#ignoreundefineddefinitions}

<Option type="Boolean" default="false">

Сообщать о неопределённом шаге как об отложенном, с ` (undefined step)` в конце его заголовка, и не проваливать из-за него запуск.

</Option>
***Обратите внимание, что это опция, специфичная для @wdio/cucumber-framework, и сам cucumber-js её не распознаёт***<br/>

#### failAmbiguousDefinitions {#failambiguousdefinitions}

<Option type="Boolean" default="false">

Сообщать о неоднозначном шаге (шаге, которому соответствует более одного определения шага) как о проваленном, со списком подходящих определений шагов. При `false` шаг помечается как пропущенный, а список указывается в качестве причины. В обоих случаях запуск проваливается. Исключение: без `parallelMode` запуск проходит при `ignoreUndefinedDefinitions: true` и `failAmbiguousDefinitions: false`.

</Option>
***Обратите внимание, что это опция, специфичная для @wdio/cucumber-framework, и сам cucumber-js её не распознаёт***<br/>

#### profiles {#profiles}

<Option type="string[]" default="[]">

Профили из файла конфигурации Cucumber, которые следует использовать.

</Option>
Cucumber объединяет значения в следующем порядке: значения по умолчанию Cucumber, затем профили или файл конфигурации (без [`file`](#file) — файл Cucumber по умолчанию в рабочей папке, например `cucumber.js`), затем `cucumberOpts`. Таким образом, значение в `cucumberOpts` имеет приоритет над профилем, а значение профиля — над значением по умолчанию Cucumber. `tags` и `retryTagFilter` из обоих источников объединяются через `and`, а списки (например, `require`, `import`, `name`) складываются. Папка в `require` или `import` профиля не загружается (используйте glob-шаблон). `paths`, `requireModule` и `loader` из профиля или файла конфигурации не используются: feature-файлы берутся из `specs`, модули — из `cucumberOpts.requireModule`, а воркер выводит предупреждение. `parallel` и `shard` из профиля также не используются (воркерами управляет WebdriverIO), и профиль не включает `publish`: задайте его в `cucumberOpts`.

#### file {#file}

<Option type="string | false" default="undefined">

Путь к загружаемому файлу конфигурации Cucumber (абсолютный или относительно рабочей папки) или `false`, чтобы не загружать ни один. Без этой опции Cucumber ищет свои файлы конфигурации по умолчанию.

</Option>

#### dryRun {#dryrun}

<Option type="Boolean" default="false">

Не выполнять ни шагов, ни хуков: Cucumber только сопоставляет каждый шаг с его определениями, поэтому о неопределённых и неоднозначных шагах всё равно сообщается. Запуск не проваливается.

</Option>

#### worldParameters {#worldparameters}

<Option type="object" default="{}">

Параметры для вашего World, доступные как `this.parameters`.

</Option>

#### scenarioLevelReporter {#scenariolevelreporter}

<Option type="Boolean" default="false">

Сообщать о каждом сценарии как об одном тесте. О его шагах и хуках не сообщается. `BeforeAll` / `AfterAll` по-прежнему отображаются как хуки фичи.

</Option>
***Обратите внимание, что это опция, специфичная для @wdio/cucumber-framework, и сам cucumber-js её не распознаёт***<br/>

#### parallelMode {#parallelmode-1}

<Option type="'contexts' | 'userContexts'" default="undefined">

Запускать сценарии feature-файла одновременно, каждый в собственном контексте просмотра WebDriver BiDi. `'contexts'` разделяет cookies и хранилище между сценариями, `'userContexts'` изолирует их. Требует capability `'wdio:experimentalBiDiCommands': true`. См. [Параллельные тесты в spec-файле](./ParallelTests.md).

</Option>
***Обратите внимание, что это опция, специфичная для @wdio/cucumber-framework, и сам cucumber-js её не распознаёт***<br/>

#### maxParallelContexts {#maxparallelcontexts-1}

<Option type="number" default="os.cpus().length">

Количество сценариев, выполняемых одновременно, когда задана опция [`parallelMode`](#parallelmode-1). См. [Параллельные тесты в spec-файле](./ParallelTests.md#options).

</Option>
***Обратите внимание, что это опция, специфичная для @wdio/cucumber-framework, и сам cucumber-js её не распознаёт***<br/>

### Пропуск тестов в cucumber {#skipping-tests-in-cucumber}

Обратите внимание, что если вы хотите пропустить тест с помощью обычных возможностей фильтрации тестов cucumber, доступных в `cucumberOpts`, это будет сделано для всех браузеров и устройств, настроенных в capabilities. Чтобы иметь возможность пропускать сценарии только для определённых комбинаций capabilities, не запуская сессию без необходимости, webdriverio предоставляет следующий специальный синтаксис тегов для cucumber:

`@skip([condition])`

где condition — необязательная комбинация свойств capabilities с их значениями, при совпадении **всех** из которых помеченный сценарий или фича будет пропущен. Конечно, вы можете добавить несколько тегов к сценариям и фичам, чтобы пропускать тесты при нескольких разных условиях.

Вы также можете использовать аннотацию '@skip', чтобы пропускать тесты, не изменяя `tags`. В этом случае пропущенные тесты будут отображаться в отчёте о тестировании.

Вот несколько примеров этого синтаксиса:
- `@skip` или `@skip()`: всегда пропускает помеченный элемент
- `@skip(browserName="chrome")`: тест не будет выполняться в браузерах chrome.
- `@skip(browserName="firefox";platformName="linux")`: пропустит тест при выполнении в firefox на linux.
- `@skip(browserName=["chrome","firefox"])`: помеченные элементы будут пропущены как для chrome, так и для firefox.
- `@skip(browserName=/i.*explorer/)`: будут пропущены capabilities с браузерами, соответствующими регулярному выражению (например, `iexplorer`, `internet explorer`, `internet-explorer`, ...).

### Импорт хелперов определения шагов {#import-step-definition-helper}

Чтобы использовать хелперы определения шагов, такие как `Given`, `When` или `Then`, или хуки, их нужно импортировать из `@cucumber/cucumber`, например так:

```js
import { Given, When, Then } from '@cucumber/cucumber'
```

Если же вы уже используете Cucumber для других типов тестов, не связанных с WebdriverIO, с определённой версией, вам нужно импортировать эти хелперы в ваших e2e-тестах из пакета WebdriverIO Cucumber, например:

```js
import { Given, When, Then, world, context } from '@wdio/cucumber-framework'
```

Это гарантирует, что вы используете правильные хелперы в рамках фреймворка WebdriverIO, и позволяет использовать независимую версию Cucumber для других типов тестирования.

### Публикация отчёта {#publishing-report}

Cucumber предоставляет возможность публиковать отчёты о запусках тестов на `https://reports.cucumber.io/`, что можно контролировать либо с помощью флага `publish` в `cucumberOpts`, либо путём настройки переменной окружения `CUCUMBER_PUBLISH_TOKEN`. Однако при использовании `WebdriverIO` для выполнения тестов у этого подхода есть ограничение: отчёты обновляются отдельно для каждого feature-файла, что затрудняет просмотр сводного отчёта.

Чтобы обойти это ограничение, мы добавили в `@wdio/cucumber-framework` основанный на промисах метод `publishCucumberReport`. Этот метод следует вызывать в хуке `onComplete`, который является оптимальным местом для его вызова. `publishCucumberReport` принимает на вход директорию, в которой хранятся отчёты cucumber message.

Вы можете генерировать отчёты `cucumber message`, настроив опцию `format` в вашем `cucumberOpts`. Настоятельно рекомендуется указывать динамическое имя файла в опции формата `cucumber message`, чтобы предотвратить перезапись отчётов и обеспечить точную запись каждого запуска тестов.

Перед использованием этой функции обязательно задайте следующие переменные окружения:
- CUCUMBER_PUBLISH_REPORT_URL: URL, по которому вы хотите опубликовать отчёт Cucumber. Если не указан, будет использован URL по умолчанию 'https://messages.cucumber.io/api/reports'.
- CUCUMBER_PUBLISH_REPORT_TOKEN: токен авторизации, необходимый для публикации отчёта. Если этот токен не задан, функция завершится без публикации отчёта.

Вот пример необходимых настроек и кода для реализации:

```javascript
import { v4 as uuidv4 } from 'uuid'
import { publishCucumberReport } from '@wdio/cucumber-framework';

export const config = {
    // ... Другие опции конфигурации
    cucumberOpts: {
        // ... Настройка опций Cucumber
        format: [
            ['message', `./reports/${uuidv4()}.ndjson`],
            ['json', './reports/test-report.json']
        ]
    },
    async onComplete() {
        await publishCucumberReport('./reports');
    }
}
```

Обратите внимание, что `./reports/` — это директория, в которой будут храниться отчёты `cucumber message`.

## Использование Vitest {#using-vitest}

`@wdio/vitest-framework` запускает спецификации, написанные с синтаксисом [Vitest](https://vitest.dev/), через WDIO testrunner. Используйте его, если вам нужен API Vitest, особенно [фикстуры](pageobjects#page-objects-as-fixtures) и `test.concurrent`. В остальных случаях выбором по умолчанию является Mocha. Руководство по [фреймворку Vitest](vitest-framework) описывает опции, глобальные переменные, хуки, моки, снапшоты, повторы и ограничения.

Для нового E2E-проекта для веба или мобильных устройств выполните `npm init wdio@latest . -- --framework vitest` или выберите Vitest в мастере настройки. Для существующего проекта выполните `npx wdio install framework vitest`. Эта команда устанавливает адаптер и `vitest` и задаёт `framework: 'vitest'`. Она не добавляет `vitestOpts`.

Чтобы установить пакеты самостоятельно, выполните следующие шаги.

Установите пакет-адаптер, `@wdio/local-runner` и `vitest` из NPM:

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner vitest --save-dev
```

Затем задайте `framework: 'vitest'` в вашем [файле конфигурации](configurationfile):

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    framework: 'vitest',
    specs: ['./test/specs/**/*.spec.ts'],
    baseUrl: 'https://the-internet.herokuapp.com',
    capabilities: [{ browserName: 'chrome', webSocketUrl: true, 'wdio:experimentalBiDiCommands': true }],
    vitestOpts: {
        parallelMode: 'userContexts'
    }
}
```

Запустите с помощью `npx wdio run wdio.conf.ts`.

## Использование Serenity/JS {#using-serenityjs}

[Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) — это фреймворк с открытым исходным кодом, призванный сделать приёмочное и регрессионное тестирование сложных программных систем быстрее, более совместным и легче масштабируемым.

Для тестовых наборов WebdriverIO Serenity/JS предлагает:
- [Расширенную отчётность](https://serenity-js.org/handbook/reporting/?pk_campaign=wdio8&pk_source=webdriver.io) — вы можете использовать Serenity/JS
  как прямую замену любого встроенного фреймворка WebdriverIO для создания подробных отчётов о выполнении тестов и живой документации вашего проекта.
- [API Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) — чтобы сделать ваш тестовый код переносимым и переиспользуемым между проектами и командами,
  Serenity/JS предоставляет необязательный [слой абстракции](https://serenity-js.org/api/webdriverio?pk_campaign=wdio8&pk_source=webdriver.io) поверх нативных API WebdriverIO.
- [Библиотеки интеграции](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io) — для тестовых наборов, следующих Screenplay Pattern,
  Serenity/JS также предоставляет необязательные библиотеки интеграции, помогающие писать [API-тесты](https://serenity-js.org/api/rest/?pk_campaign=wdio8&pk_source=webdriver.io),
  [управлять локальными серверами](https://serenity-js.org/api/local-server/?pk_campaign=wdio8&pk_source=webdriver.io), [выполнять утверждения](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io) и многое другое!

![Serenity BDD Report Example](/img/serenity-bdd-reporter.png)

### Установка Serenity/JS {#installing-serenityjs}

Чтобы добавить Serenity/JS в [существующий проект WebdriverIO](https://webdriver.io/docs/gettingstarted), установите следующие модули Serenity/JS из NPM:

```sh npm2yarn
npm install @serenity-js/{core,web,webdriverio,assertions,console-reporter,serenity-bdd} --save-dev
```

Подробнее о модулях Serenity/JS:
- [`@serenity-js/core`](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/web`](https://serenity-js.org/api/web/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/webdriverio`](https://serenity-js.org/api/webdriverio/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/assertions`](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/console-reporter`](https://serenity-js.org/api/console-reporter/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io)

### Настройка Serenity/JS {#configuring-serenityjs}

Чтобы включить интеграцию с Serenity/JS, настройте WebdriverIO следующим образом:

<Tabs>
<TabItem value="wdio-conf-typescript" label="TypeScript" default>

```typescript title="wdio.conf.ts"
import { WebdriverIOConfig } from '@serenity-js/webdriverio';

export const config: WebdriverIOConfig = {

    // Указываем WebdriverIO использовать фреймворк Serenity/JS
    framework: '@serenity-js/webdriverio',

    // Конфигурация Serenity/JS
    serenity: {
        // Настраиваем Serenity/JS на использование подходящего адаптера для вашего тест-раннера
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // Регистрируем сервисы отчётности Serenity/JS, так называемую "stage crew"
        crew: [
            // Необязательно: выводить результаты выполнения тестов в стандартный вывод
            '@serenity-js/console-reporter',

            // Необязательно: создавать отчёты Serenity BDD и живую документацию (HTML)
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],

            // Необязательно: автоматически делать скриншоты при сбое взаимодействия
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // Настройка раннера Cucumber
    cucumberOpts: {
        // см. опции конфигурации Cucumber ниже
    },

    // ... или раннера Jasmine
    jasmineOpts: {
        // см. опции конфигурации Jasmine ниже
    },

    // ... или раннера Mocha
    mochaOpts: {
        // см. опции конфигурации Mocha ниже
    },

    runner: 'local',

    // Любая другая конфигурация WebdriverIO
};
```

</TabItem>
<TabItem value="wdio-conf-javascript" label="JavaScript">

```typescript title="wdio.conf.js"
export const config = {

    // Указываем WebdriverIO использовать фреймворк Serenity/JS
    framework: '@serenity-js/webdriverio',

    // Конфигурация Serenity/JS
    serenity: {
        // Настраиваем Serenity/JS на использование подходящего адаптера для вашего тест-раннера
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // Регистрируем сервисы отчётности Serenity/JS, так называемую "stage crew"
        crew: [
            '@serenity-js/console-reporter',
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // Настройка раннера Cucumber
    cucumberOpts: {
        // см. опции конфигурации Cucumber ниже
    },

    // ... или раннера Jasmine
    jasmineOpts: {
        // см. опции конфигурации Jasmine ниже
    },

    // ... или раннера Mocha
    mochaOpts: {
        // см. опции конфигурации Mocha ниже
    },

    runner: 'local',

    // Любая другая конфигурация WebdriverIO
};
```

</TabItem>
</Tabs>

Подробнее:
- [Опции конфигурации Cucumber в Serenity/JS](https://serenity-js.org/api/cucumber-adapter/interface/CucumberConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Опции конфигурации Jasmine в Serenity/JS](https://serenity-js.org/api/jasmine-adapter/interface/JasmineConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Опции конфигурации Mocha в Serenity/JS](https://serenity-js.org/api/mocha-adapter/interface/MochaConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Файл конфигурации WebdriverIO](configurationfile)

### Создание отчётов Serenity BDD и живой документации {#producing-serenity-bdd-reports-and-living-documentation}

[Отчёты Serenity BDD и живая документация](https://serenity-bdd.github.io/docs/reporting/the_serenity_reports) генерируются с помощью [Serenity BDD CLI](https://github.com/serenity-bdd/serenity-core/tree/main/serenity-cli) —
Java-программы, загружаемой и управляемой модулем [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io).

Чтобы создавать отчёты Serenity BDD, ваш тестовый набор должен:
- загрузить Serenity BDD CLI, вызвав `serenity-bdd update`, что кэширует `jar` CLI локально
- создавать промежуточные `.json`-отчёты Serenity BDD, зарегистрировав [`SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io) согласно [инструкциям по настройке](#configuring-serenityjs)
- вызывать Serenity BDD CLI, когда нужно создать отчёт, с помощью `serenity-bdd run`

Шаблон, используемый во всех [шаблонах проектов Serenity/JS](https://serenity-js.org/handbook/project-templates/?pk_campaign=wdio8&pk_source=webdriver.io#webdriverio), основан
на использовании:
- NPM-скрипта [`postinstall`](https://docs.npmjs.com/cli/v9/using-npm/scripts#life-cycle-operation-order) для загрузки Serenity BDD CLI
- [`npm-failsafe`](https://www.npmjs.com/package/npm-failsafe) для запуска процесса формирования отчётов, даже если сам тестовый набор упал (а именно тогда отчёты о тестах нужны больше всего...).
- [`rimraf`](https://www.npmjs.com/package/rimraf) как удобного способа удалить отчёты о тестах, оставшиеся от предыдущего запуска

```json title="package.json"
{
  "scripts": {
    "postinstall": "serenity-bdd update",
    "clean": "rimraf target",
    "test": "failsafe clean test:execute test:report",
    "test:execute": "wdio wdio.conf.ts",
    "test:report": "serenity-bdd run"
  }
}
```

Чтобы узнать больше о `SerenityBDDReporter`, обратитесь к:
- инструкциям по установке в [документации `@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io),
- примерам конфигурации в [документации API `SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io),
- [примерам Serenity/JS на GitHub](https://github.com/serenity-js/serenity-js/tree/main/examples).

### Использование API Screenplay Pattern в Serenity/JS {#using-serenityjs-screenplay-pattern-apis}

[Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) — это инновационный, ориентированный на пользователя подход к написанию качественных автоматизированных приёмочных тестов. Он направляет вас к эффективному использованию уровней абстракции,
помогает вашим тестовым сценариям отражать бизнес-язык вашей предметной области и поощряет хорошие привычки тестирования и разработки ПО в вашей команде.

По умолчанию, когда вы регистрируете `@serenity-js/webdriverio` в качестве `framework` WebdriverIO,
Serenity/JS настраивает [состав](https://serenity-js.org/api/core/class/Cast/?pk_campaign=wdio8&pk_source=webdriver.io) [акторов](https://serenity-js.org/api/core/class/Actor/?pk_campaign=wdio8&pk_source=webdriver.io) по умолчанию,
где каждый актор может:
- [`BrowseTheWebWithWebdriverIO`](https://serenity-js.org/api/webdriverio/class/BrowseTheWebWithWebdriverIO/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`TakeNotes.usingAnEmptyNotepad()`](https://serenity-js.org/api/core/class/TakeNotes/?pk_campaign=wdio8&pk_source=webdriver.io)

Этого должно быть достаточно, чтобы начать добавлять тестовые сценарии, следующие Screenplay Pattern, даже в существующий тестовый набор, например:

```typescript title="specs/example.spec.ts"
import { actorCalled } from '@serenity-js/core'
import { Navigate, Page } from '@serenity-js/web'
import { Ensure, equals } from '@serenity-js/assertions'

describe('My awesome website', () => {
    it('can have test scenarios that follow the Screenplay Pattern', async () => {
        await actorCalled('Alice').attemptsTo(
            Navigate.to(`https://webdriver.io`),
            Ensure.that(
                Page.current().title(),
                equals(`WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO`)
            ),
        )
    })

    it('can have non-Screenplay scenarios too', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser)
            .toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

Чтобы узнать больше о Screenplay Pattern, ознакомьтесь с:
- [The Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Веб-тестирование с Serenity/JS](https://serenity-js.org/handbook/web-testing/?pk_campaign=wdio8&pk_source=webdriver.io)
- ["BDD in Action, Second Edition"](https://www.manning.com/books/bdd-in-action-second-edition)