---
id: frameworks
title: Фреймворки
description: "Налаштуйте Mocha, Jasmine, Cucumber.js або Vitest як тестовий фреймворк для WDIO testrunner або інтегруйте сторонні фреймворки, як-от Serenity/JS."
---

WebdriverIO Runner має вбудовану підтримку [Mocha](http://mochajs.org/), [Jasmine](http://jasmine.github.io/), [Cucumber.js](https://cucumber.io/) та [Vitest](vitest-framework). Ви також можете інтегрувати його зі сторонніми фреймворками з відкритим кодом, такими як [Serenity/JS](#using-serenityjs).

:::tip Інтеграція WebdriverIO з тестовими фреймворками
Щоб інтегрувати WebdriverIO з тестовим фреймворком, вам потрібен пакет-адаптер, доступний у NPM.
Зверніть увагу, що пакет-адаптер має бути встановлений у тому ж місці, де встановлено WebdriverIO.
Тож якщо ви встановили WebdriverIO глобально, обов'язково встановіть пакет-адаптер також глобально.
:::

Інтеграція WebdriverIO з тестовим фреймворком дає змогу отримувати доступ до екземпляра WebDriver через глобальну змінну `browser`
у ваших spec-файлах або визначеннях кроків.
Зверніть увагу, що WebdriverIO також подбає про створення та завершення сесії Selenium, тож вам не потрібно робити це
самостійно.

## Використання Mocha {#using-mocha}

Спочатку встановіть пакет-адаптер з NPM:

```bash npm2yarn
npm install @wdio/mocha-framework --save-dev
```

За замовчуванням WebdriverIO надає вбудовану [бібліотеку перевірок](assertion), з якою можна почати працювати одразу:

```js
describe('my awesome website', () => {
    it('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

WebdriverIO v10 постачається з [Mocha 12](https://mochajs.org/) і підтримує [інтерфейси](https://mochajs.org/#interfaces) Mocha `BDD` (за замовчуванням), `TDD` та `QUnit`.

Якщо ви бажаєте писати специфікації у стилі TDD, встановіть властивість `ui` у вашій конфігурації `mochaOpts` на `tdd`. Тепер ваші тестові файли мають виглядати так:

```js
suite('my awesome website', () => {
    test('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

Якщо ви хочете визначити інші налаштування, специфічні для Mocha, це можна зробити за допомогою ключа `mochaOpts` у вашому конфігураційному файлі. Список усіх опцій можна знайти на [вебсайті проєкту Mocha](https://mochajs.org/api/mocha).

__Примітка:__ WebdriverIO не підтримує застаріле використання колбеків `done` у Mocha:

```js
it('should test something', (done) => {
    done() // throws "done is not a function"
})
```

### Опції Mocha {#mocha-options}

Наведені нижче опції можна застосувати у вашому `wdio.conf.js` для налаштування середовища Mocha. __Примітка:__ підтримуються не всі опції Mocha. `parallel` і надалі належить власному пулу воркерів Mocha і тут спричинить помилку — WDIO testrunner уже розпаралелює специфікації між capabilities та воркерами. Щоб запускати тести одного spec-файлу одночасно, використовуйте [`parallelMode`](#parallelmode). CLI Mocha 12 також перейшов з yargs на `util.parseArgs` з Node; це впливає лише на прямий виклик `mocha`, а не на `mochaOpts`, що передаються через `wdio`. Ви можете передавати ці опції фреймворку як аргументи, наприклад:

```sh
wdio run wdio.conf.ts --mochaOpts.grep "my test" --mochaOpts.bail --no-mochaOpts.checkLeaks
```

Це передасть такі опції Mocha:

```ts
{
    grep: ['my-test'],
    bail: true
    checkLeacks: false
}
```

Підтримуються такі опції Mocha:

#### require {#require}

<Option type="string|string[]" default="[]">

Опція `require` корисна, коли ви хочете додати або розширити певну базову функціональність (опція фреймворку WebdriverIO).

</Option>

#### allowUncaught {#allowuncaught}

<Option type="boolean" default="false">

Поширювати неперехоплені помилки.

</Option>

#### bail {#bail}

<Option type="boolean" default="false">

Зупинитися після першого невдалого тесту.

</Option>

#### checkLeaks {#checkleaks}

<Option type="boolean" default="false">

Перевіряти витоки глобальних змінних.

</Option>

#### delay {#delay}

<Option type="boolean" default="false">

Відкласти виконання кореневого набору тестів.

</Option>

#### failHookAffectedTests {#failhookaffectedtests}

<Option type="boolean" default="true">

Повідомляти про кожен тест, пропущений через невдалий хук `before` або `beforeEach`, як про невдачу. WebdriverIO вмикає це, щоб зламаний хук налаштування був видимим для кожної пропущеної ним специфікації. Встановіть `false`, щоб повідомляти лише про хук.

</Option>

#### fgrep {#fgrep}

<Option type="string" default="null">

Фільтр тестів за заданим рядком.

</Option>

#### forbidOnly {#forbidonly}

<Option type="boolean" default="false">

Тести, позначені `only`, спричиняють невдачу набору.

</Option>

#### forbidPending {#forbidpending}

<Option type="boolean" default="false">

Відкладені (pending) тести спричиняють невдачу набору.

</Option>

#### fullTrace {#fulltrace}

<Option type="boolean" default="false">

Повний стектрейс у разі невдачі.

</Option>

#### global {#global}

<Option type="string[]" default="[]">

Змінні, очікувані в глобальній області видимості.

</Option>

#### grep {#grep}

<Option type="RegExp|string" default="null">

Фільтр тестів за заданим регулярним виразом. Mocha 12 приймає в цьому фільтрі сучасні прапорці RegExp (наприклад, `s` або `d`).

</Option>

#### invert {#invert}

<Option type="boolean" default="false">

Інвертувати збіги фільтра тестів.

</Option>

#### maxParallelContexts {#maxparallelcontexts}

<Option type="number" default="os.cpus().length">

Кількість тестів, що виконуються одночасно, коли встановлено [`parallelMode`](#parallelmode). Див. [Паралельні тести у spec-файлі](./ParallelTests.md#options).

</Option>

#### parallelMode {#parallelmode}

<Option type="'contexts' | 'userContexts'" default="undefined">

Запускати тести spec-файлу одночасно, кожен у власному контексті перегляду WebDriver BiDi. `'contexts'` спільно використовує cookies та сховище між тестами, `'userContexts'` ізолює їх. Потребує capability `'wdio:experimentalBiDiCommands': true`. `bail` та `retries` у цьому режимі не підтримуються. Див. [Паралельні тести у spec-файлі](./ParallelTests.md).

</Option>

#### retries {#retries}

<Option type="number" default="0">

Кількість повторних спроб для невдалих тестів.

</Option>

#### timeout {#timeout}

<Option type="number" default="30000">

Порогове значення тайм-ауту (у мс).

</Option>

## Використання Jasmine {#using-jasmine}

Спочатку встановіть пакет-адаптер з NPM:

```bash npm2yarn
npm install @wdio/jasmine-framework --save-dev
```

Потім ви можете налаштувати середовище Jasmine, встановивши властивість `jasmineOpts` у вашій конфігурації. Список усіх опцій можна знайти на [вебсайті проєкту Jasmine](https://jasmine.github.io/api/edge/Configuration.html).

### Опції Jasmine {#jasmine-options}

Наведені нижче опції можна застосувати у вашому `wdio.conf.js` для налаштування середовища Jasmine за допомогою властивості `jasmineOpts`. Докладніше про ці опції конфігурації читайте в [документації Jasmine](https://jasmine.github.io/api/edge/Configuration). Ви можете передавати ці опції фреймворку як аргументи, наприклад:

```sh
wdio run wdio.conf.ts --jasmineOpts.grep "my test" --jasmineOpts.failSpecWithNoExpectations --no-jasmineOpts.random
```

Це передасть такі опції Jasmine:

```ts
{
    grep: 'my test',
    failSpecWithNoExpectations: true,
    random: false
}
```

Підтримуються такі опції Jasmine:

#### defaultTimeoutInterval {#defaulttimeoutinterval}

<Option type="number" default="60000">

Інтервал тайм-ауту за замовчуванням для операцій Jasmine.

</Option>

#### helpers {#helpers}

<Option type="string[]" default="[]">

Масив шляхів до файлів (і glob-шаблонів) відносно spec_dir, які слід підключити перед специфікаціями jasmine.

</Option>

#### requires {#requires}

<Option type="string[]" default="[]">

Опція `requires` корисна, коли ви хочете додати або розширити певну базову функціональність.

</Option>

#### random {#random}

<Option type="boolean" default="false">

Чи рандомізувати порядок виконання специфікацій. Власне значення Jasmine за замовчуванням — `true`, але WebdriverIO запускає специфікації по порядку, якщо ви не встановите цю опцію.

</Option>

#### seed {#seed}

<Option type="Function" default="null">

Seed, що використовується як основа рандомізації. Значення null означає, що seed визначається випадково на початку виконання.

</Option>

#### failSpecWithNoExpectations {#failspecwithnoexpectations}

<Option type="boolean" default="false">

Чи вважати специфікацію невдалою, якщо в ній не виконано жодної перевірки. За замовчуванням специфікація без перевірок вважається успішною. Встановлення значення true призведе до того, що така специфікація вважатиметься невдалою.

</Option>

#### oneFailurePerSpec {#onefailureperspec}

<Option type="boolean" default="false">

Зупиняти специфікацію на першій невдалій перевірці. Невдалий синхронний matcher зупиняє специфікацію одразу, а асинхронний matcher з `await` зупиняє її, коли його проміс завершується. Інші специфікації продовжують виконуватися.

</Option>

#### specFilter {#specfilter}

<Option type="Function" default="(spec) => true">

Функція для фільтрації специфікацій.

</Option>

#### grep {#grep-1}

<Option type="string|Regexp" default="null">

Запускати лише тести, що відповідають цьому рядку або регулярному виразу. (Застосовується лише якщо не встановлено власну функцію `specFilter`)

</Option>

#### invertGrep {#invertgrep}

<Option type="boolean" default="false">

Якщо true, інвертує відповідні тести і запускає лише ті тести, що не відповідають виразу, використаному в `grep`. (Застосовується лише якщо не встановлено власну функцію `specFilter`)

</Option>

#### stopOnSpecFailure {#stoponspecfailure}

<Option type="boolean" default="false">

Зупиняти spec-файл на першій невдалій специфікації (`it`): інші специфікації файлу не виконуються, зокрема в інших блоках `describe`. Інші spec-файли виконуються у власних воркерах і продовжують роботу.

</Option>

#### cleanStack {#cleanstack}

<Option type="boolean" default="true">

Видаляти рядки пакетів `node_modules` зі стектрейсів невдач.

</Option>

#### expectationResultHandler {#expectationresulthandler}

<Option type="Function" default="null">

Викликається з `(passed, assertion)` для кожної перевірки, наприклад, щоб зробити знімок екрана, коли перевірка невдала. Якщо функція викидає помилку для успішної перевірки, перевірка стає невдалою з цією помилкою.

</Option>

### Перевірки {#assertions}

У Jasmine глобальний `expect` поєднує matchers Jasmine та [matchers WebdriverIO](/docs/api/expect-webdriverio):

- Matchers Jasmine (`toBe`, `toEqual`, `toHaveBeenCalled`, …) та matchers, які ви додаєте через `jasmine.addMatchers`, є синхронними. Вони повертають `undefined`, тому `await` вам не потрібен.
- Matchers WebdriverIO, асинхронні matchers Jasmine (`toBeResolved`, `toBeRejectedWith`, …) та matchers, які ви додаєте через `jasmine.addAsyncMatchers`, повертають проміс. Завжди використовуйте для них `await`.

Використовуйте `expect()` для обох типів: він сам передає кожен matcher до `expect` або `expectAsync` Jasmine. `await expectAsync($('#logo')).toBeDisplayed()` також працює. Для TypeScript `@wdio/jasmine-framework` у `types` також додає до `expectAsync()` matchers WebdriverIO.

```js
it('checks the page', async () => {
    expect([1, 2]).toHaveSize(2)                                   // Jasmine, sync
    await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO, async
    await expect(loadData()).toBeResolved()                        // Jasmine async matcher
})
```

`toHaveSize` існує в обох бібліотеках. Matcher WebdriverIO працює зі значеннями WebdriverIO: елементом, масивом елементів або `Element[]` (наприклад, результатом `$$().filter()`), multi-remote елементом, браузером, контекстом перегляду, mock, обгорткою `some()` або промісом, як-от ланцюжковий `$()`. Matcher Jasmine працює з усіма іншими значеннями.

Асиметричні matchers обох бібліотек працюють як у matchers Jasmine, так і в matchers WebdriverIO: `jasmine.any()`, `jasmine.objectContaining()`, `jasmine.stringMatching()`, … та `expect.any()`, `expect.stringContaining()`, `expect.oneOf()`, `expect.multiRemote()`, `expect.not.stringContaining()`, …. Щоб використати `some()`, імпортуйте його:

```js
import { some } from 'expect-webdriverio/api'

await expect(some($$('li'))).toHaveAttribute('data-state', 'on')
```

Частини `expect` від Jest недоступні з Jasmine: matchers лише для Jest, як-от `toStrictEqual` або `toHaveLength`, та `expect.soft()`. Щоб додати власний matcher, використовуйте `expect.extend()` у spec-файлі або хуку `before` (див. [Власні matchers](/docs/custommatchers)), або `jasmine.addMatchers` для синхронного matcher та `jasmine.addAsyncMatchers` для асинхронного.

Для TypeScript додайте `jasmine` до `types`, див. [Налаштування TypeScript](/docs/typescript).

## Використання Cucumber {#using-cucumber}

Спочатку встановіть пакет-адаптер з NPM:

```bash npm2yarn
npm install @wdio/cucumber-framework --save-dev
```

Якщо ви хочете використовувати Cucumber, встановіть властивість `framework` на `cucumber`, додавши `framework: 'cucumber'` до [конфігураційного файлу](configurationfile).

Опції для Cucumber можна задати в конфігураційному файлі через `cucumberOpts`. Повний список опцій дивіться [тут](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options). Адаптер використовує Cucumber 13. `tagExpression` видалено; фільтруйте за допомогою `tags`. Див. [посібник з міграції на v10](v10-migration#cucumber).

Щоб швидко розпочати роботу з Cucumber, перегляньте наш проєкт [`cucumber-boilerplate`](https://github.com/webdriverio/cucumber-boilerplate), який містить усі необхідні для початку визначення кроків, і ви одразу зможете писати feature-файли.

### Опції Cucumber {#cucumber-options}

Наведені нижче опції можна застосувати у вашому `wdio.conf.js` для налаштування середовища Cucumber за допомогою властивості `cucumberOpts`:

:::tip Налаштування опцій через командний рядок
`cucumberOpts`, як-от власні `tags` для фільтрації тестів, можна вказати через командний рядок. Це робиться за допомогою формату `cucumberOpts.{optionName}="value"`.

Наприклад, якщо ви хочете запустити лише тести з тегом `@smoke`, можна використати таку команду:

```sh
# Коли ви хочете запустити лише тести з тегом "@smoke"
npx wdio run ./wdio.conf.js --cucumberOpts.tags="@smoke"
npx wdio run ./wdio.conf.js --cucumberOpts.name="some scenario name" --cucumberOpts.failFast
```

Ця команда встановлює опцію `tags` у `cucumberOpts` на `@smoke`, гарантуючи, що виконуватимуться лише тести з цим тегом.

:::

#### backtrace {#backtrace}

<Option type="Boolean" default="false">

Показувати повний backtrace для помилок.

</Option>

#### requireModule {#requiremodule}

<Option type="string[]" default="[]">

Підключати модулі перед підключенням будь-яких файлів підтримки.

</Option>
Приклад:

```js
cucumberOpts: {
    requireModule: ['@babel/register']
    // або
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

Перервати запуск при першій невдачі.

</Option>

#### name {#name}

<Option type="RegExp[]" default="[]">

Виконувати лише сценарії, назва яких відповідає виразу (можна повторювати).

</Option>

#### require {#require-1}

<Option type="string[]" default="[]">

Підключати файли з вашими визначеннями кроків перед виконанням features. Ви також можете вказати glob-шаблон для ваших визначень кроків.

</Option>
Приклад:

```js
cucumberOpts: {
    require: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### import {#import}

<Option type="String[]" default="[]">

Шляхи до вашого коду підтримки, для ESM.

</Option>
Приклад:

```js
cucumberOpts: {
    import: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### strict {#strict}

<Option type="boolean" default="true">

Вважати запуск невдалим за наявності відкладеного (pending) кроку. Значення за замовчуванням — `true`, як і в Cucumber. Репортери все одно показують крок як відкладений (Cucumber показує його як попередження), а воркер записує в лог попередження з назвами сценаріїв, що містять відкладений крок або хук. Невизначений крок призводить до невдачі запуску і без `strict`, якщо тільки [`ignoreUndefinedDefinitions`](#ignoreundefineddefinitions) не дорівнює `true`.

</Option>

#### tags {#tags}

<Option type="String" default="">

Виконувати лише features або сценарії з тегами, що відповідають виразу. Feature-файл без відповідних сценаріїв позначається як пропущений і не запускає сесію браузера.
Докладніше дивіться в [документації Cucumber](https://docs.cucumber.io/cucumber/api/#tag-expressions).

</Option>

#### timeout {#timeout-1}

<Option type="Number" default="60000">

Тайм-аут у мілісекундах для визначень кроків.

</Option>

#### retry {#retry}

<Option type="Number" default="0">

Вкажіть кількість повторних спроб для невдалих тестових випадків.

</Option>

#### retryTagFilter {#retrytagfilter}

<Option type="String">

Повторювати лише сценарії з тегами, що відповідають виразу тегів. Потребує [`retry`](#retry).

</Option>

#### language {#language}

<Option type="String" default="en">

Мова за замовчуванням для ваших feature-файлів

</Option>

#### order {#order}

<Option type="String" default="defined">

Запускати сценарії в порядку feature-файлів (`'defined'`) або у випадковому порядку (`'random'`). З `'random:<seed>'`, наприклад `'random:42'`, випадковий порядок однаковий у кожному запуску. З `'random'` лог показує seed запуску (`Random order using seed: 42`).

</Option>

#### format {#format}

<Option type="string[]">

Назва та шлях до вихідного файлу форматера, що використовується.
WebdriverIO переважно підтримує лише [форматери](https://github.com/cucumber/cucumber-js/blob/main/docs/formatters.md), які записують результат у файл. Форматери не працюють з [`parallelMode`](#parallelmode-1).

</Option>

#### formatOptions {#formatoptions}

<Option type="object">

Опції, що передаються форматерам

</Option>

#### tagsInTitle {#tagsintitle}

<Option type="Boolean" default="false">

Додавати теги cucumber до назви feature або сценарію

</Option>
***Зверніть увагу, що це опція, специфічна для @wdio/cucumber-framework, і сам cucumber-js її не розпізнає***<br/>

#### ignoreUndefinedDefinitions {#ignoreundefineddefinitions}

<Option type="Boolean" default="false">

Повідомляти про невизначений крок як про відкладений, з ` (undefined step)` в кінці його назви, і не вважати через нього запуск невдалим.

</Option>
***Зверніть увагу, що це опція, специфічна для @wdio/cucumber-framework, і сам cucumber-js її не розпізнає***<br/>

#### failAmbiguousDefinitions {#failambiguousdefinitions}

<Option type="Boolean" default="false">

Повідомляти про неоднозначний крок (крок, що відповідає більш ніж одному визначенню кроку) як про невдалий, зі списком відповідних визначень кроків. З `false` крок позначається як пропущений, зі списком як причиною. В обох випадках запуск вважається невдалим. Виняток: без `parallelMode` запуск успішний з `ignoreUndefinedDefinitions: true` та `failAmbiguousDefinitions: false`.

</Option>
***Зверніть увагу, що це опція, специфічна для @wdio/cucumber-framework, і сам cucumber-js її не розпізнає***<br/>

#### profiles {#profiles}

<Option type="string[]" default="[]">

Профілі конфігураційного файлу Cucumber, які слід використовувати.

</Option>
Cucumber об'єднує значення в такому порядку: значення Cucumber за замовчуванням, потім профілі або конфігураційний файл (без [`file`](#file) — файл Cucumber за замовчуванням у робочій теці, наприклад `cucumber.js`), потім `cucumberOpts`. Отже, значення в `cucumberOpts` має пріоритет над профілем, а значення профілю — над значенням Cucumber за замовчуванням. `tags` та `retryTagFilter` з обох джерел об'єднуються через `and`, а списки (наприклад, `require`, `import`, `name`) додаються разом. Тека в `require` або `import` профілю не завантажується (використовуйте glob-шаблон). `paths`, `requireModule` та `loader` профілю або конфігураційного файлу не використовуються: feature-файли беруться з `specs`, модулі — з `cucumberOpts.requireModule`, а воркер записує в лог попередження. `parallel` та `shard` профілю також не використовуються (воркерами керує WebdriverIO), і профіль не вмикає `publish`: встановіть його в `cucumberOpts`.

#### file {#file}

<Option type="string | false" default="undefined">

Шлях до конфігураційного файлу Cucumber для завантаження (абсолютний або відносно робочої теки), або `false`, щоб не завантажувати жодного. Без цієї опції Cucumber шукає свої конфігураційні файли за замовчуванням.

</Option>

#### dryRun {#dryrun}

<Option type="Boolean" default="false">

Не виконувати жодного кроку та хука: Cucumber лише зіставляє кожен крок з його визначеннями кроків, тож про невизначені та неоднозначні кроки все одно повідомляється. Запуск не вважається невдалим.

</Option>

#### worldParameters {#worldparameters}

<Option type="object" default="{}">

Параметри для вашого World, доступні як `this.parameters`.

</Option>

#### scenarioLevelReporter {#scenariolevelreporter}

<Option type="Boolean" default="false">

Повідомляти про кожен сценарій як про один тест. Про його кроки та хуки не повідомляється. Про `BeforeAll` / `AfterAll` все одно повідомляється як про хук feature.

</Option>
***Зверніть увагу, що це опція, специфічна для @wdio/cucumber-framework, і сам cucumber-js її не розпізнає***<br/>

#### parallelMode {#parallelmode-1}

<Option type="'contexts' | 'userContexts'" default="undefined">

Запускати сценарії feature-файлу одночасно, кожен у власному контексті перегляду WebDriver BiDi. `'contexts'` спільно використовує cookies та сховище між сценаріями, `'userContexts'` ізолює їх. Потребує capability `'wdio:experimentalBiDiCommands': true`. Див. [Паралельні тести у spec-файлі](./ParallelTests.md).

</Option>
***Зверніть увагу, що це опція, специфічна для @wdio/cucumber-framework, і сам cucumber-js її не розпізнає***<br/>

#### maxParallelContexts {#maxparallelcontexts-1}

<Option type="number" default="os.cpus().length">

Кількість сценаріїв, що виконуються одночасно, коли встановлено [`parallelMode`](#parallelmode-1). Див. [Паралельні тести у spec-файлі](./ParallelTests.md#options).

</Option>
***Зверніть увагу, що це опція, специфічна для @wdio/cucumber-framework, і сам cucumber-js її не розпізнає***<br/>

### Пропуск тестів у cucumber {#skipping-tests-in-cucumber}

Зверніть увагу, що якщо ви хочете пропустити тест за допомогою звичайних можливостей фільтрації тестів cucumber, доступних у `cucumberOpts`, ви зробите це для всіх браузерів і пристроїв, налаштованих у capabilities. Щоб мати змогу пропускати сценарії лише для певних комбінацій capabilities, не запускаючи сесію без потреби, webdriverio надає такий спеціальний синтаксис тегів для cucumber:

`@skip([condition])`

де condition — необов'язкова комбінація властивостей capabilities з їхніми значеннями, і коли **всі** вони збігаються, позначений сценарій або feature буде пропущено. Звісно, ви можете додати кілька тегів до сценаріїв і features, щоб пропускати тести за кількох різних умов.

Ви також можете використовувати анотацію '@skip', щоб пропускати тести без зміни `tags`. У цьому разі пропущені тести відображатимуться у звіті про тестування.

Ось кілька прикладів цього синтаксису:
- `@skip` або `@skip()`: завжди пропускатиме позначений елемент
- `@skip(browserName="chrome")`: тест не виконуватиметься в браузерах chrome.
- `@skip(browserName="firefox";platformName="linux")`: пропустить тест під час виконання у firefox на linux.
- `@skip(browserName=["chrome","firefox"])`: позначені елементи будуть пропущені як для браузера chrome, так і для firefox.
- `@skip(browserName=/i.*explorer/)`: capabilities з браузерами, що відповідають регулярному виразу, будуть пропущені (наприклад, `iexplorer`, `internet explorer`, `internet-explorer`, ...).

### Імпорт помічників визначення кроків {#import-step-definition-helper}

Щоб використовувати помічники визначення кроків, як-от `Given`, `When` або `Then`, чи хуки, вам слід імпортувати їх з `@cucumber/cucumber`, наприклад так:

```js
import { Given, When, Then } from '@cucumber/cucumber'
```

Якщо ж ви вже використовуєте Cucumber для інших типів тестів, не пов'язаних з WebdriverIO, для яких використовується певна версія, вам потрібно імпортувати ці помічники у ваших e2e-тестах з пакета WebdriverIO Cucumber, наприклад:

```js
import { Given, When, Then, world, context } from '@wdio/cucumber-framework'
```

Це гарантує, що ви використовуєте правильні помічники в межах фреймворку WebdriverIO, і дає змогу використовувати незалежну версію Cucumber для інших типів тестування.

### Публікація звіту {#publishing-report}

Cucumber надає можливість публікувати звіти про ваші тестові запуски на `https://reports.cucumber.io/`, що можна контролювати або встановленням прапорця `publish` у `cucumberOpts`, або налаштуванням змінної середовища `CUCUMBER_PUBLISH_TOKEN`. Однак коли ви використовуєте `WebdriverIO` для виконання тестів, цей підхід має обмеження. Він оновлює звіти окремо для кожного feature-файлу, що ускладнює перегляд зведеного звіту.

Щоб подолати це обмеження, ми додали в `@wdio/cucumber-framework` метод на основі промісів під назвою `publishCucumberReport`. Цей метод слід викликати в хуку `onComplete`, який є оптимальним місцем для його виклику. `publishCucumberReport` потребує на вході теку звітів, де зберігаються звіти cucumber message.

Ви можете генерувати звіти `cucumber message`, налаштувавши опцію `format` у ваших `cucumberOpts`. Наполегливо рекомендується вказувати динамічну назву файлу в опції формату `cucumber message`, щоб уникнути перезапису звітів і гарантувати точну фіксацію кожного тестового запуску.

Перед використанням цієї функції обов'язково встановіть такі змінні середовища:
- CUCUMBER_PUBLISH_REPORT_URL: URL, за яким ви хочете опублікувати звіт Cucumber. Якщо його не вказано, використовуватиметься URL за замовчуванням 'https://messages.cucumber.io/api/reports'.
- CUCUMBER_PUBLISH_REPORT_TOKEN: Токен авторизації, необхідний для публікації звіту. Якщо цей токен не встановлено, функція завершиться без публікації звіту.

Ось приклад необхідних конфігурацій та зразків коду для реалізації:

```javascript
import { v4 as uuidv4 } from 'uuid'
import { publishCucumberReport } from '@wdio/cucumber-framework';

export const config = {
    // ... Інші опції конфігурації
    cucumberOpts: {
        // ... Конфігурація опцій Cucumber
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

Зверніть увагу, що `./reports/` — це тека, де зберігатимуться звіти `cucumber message`.

## Використання Vitest {#using-vitest}

`@wdio/vitest-framework` запускає специфікації, написані із синтаксисом [Vitest](https://vitest.dev/), через WDIO testrunner. Використовуйте його, коли вам потрібен API Vitest, особливо [фікстури](pageobjects#page-objects-as-fixtures) та `test.concurrent`. В інших випадках вибором за замовчуванням є Mocha. Посібник [Фреймворк Vitest](vitest-framework) охоплює опції, глобальні змінні, хуки, мокування, знімки, повторні спроби та обмеження.

Для нового E2E-проєкту для вебу або мобільних пристроїв виконайте `npm init wdio@latest . -- --framework vitest` або виберіть Vitest у майстрі налаштування. Для наявного проєкту виконайте `npx wdio install framework vitest`. Ця команда встановлює адаптер і `vitest` та встановлює `framework: 'vitest'`. Вона не додає `vitestOpts`.

Щоб встановити пакети самостійно, виконайте наведені нижче кроки.

Встановіть пакет-адаптер, `@wdio/local-runner` та `vitest` з NPM:

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner vitest --save-dev
```

Потім встановіть `framework: 'vitest'` у вашому [конфігураційному файлі](configurationfile):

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

Запустіть його за допомогою `npx wdio run wdio.conf.ts`.

## Використання Serenity/JS {#using-serenityjs}

[Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) — це фреймворк з відкритим кодом, створений для того, щоб зробити приймальне та регресійне тестування складних програмних систем швидшим, більш спільним і легшим для масштабування.

Для наборів тестів WebdriverIO Serenity/JS пропонує:
- [Розширену звітність](https://serenity-js.org/handbook/reporting/?pk_campaign=wdio8&pk_source=webdriver.io) — ви можете використовувати Serenity/JS
  як пряму заміну будь-якого вбудованого фреймворку WebdriverIO для створення детальних звітів про виконання тестів і живої документації вашого проєкту.
- [API шаблону Screenplay](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) — щоб зробити ваш тестовий код переносним і придатним для повторного використання в різних проєктах і командах,
  Serenity/JS надає необов'язковий [рівень абстракції](https://serenity-js.org/api/webdriverio?pk_campaign=wdio8&pk_source=webdriver.io) поверх нативних API WebdriverIO.
- [Бібліотеки інтеграції](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io) — для наборів тестів, що дотримуються шаблону Screenplay,
  Serenity/JS також надає необов'язкові бібліотеки інтеграції, які допоможуть вам писати [API-тести](https://serenity-js.org/api/rest/?pk_campaign=wdio8&pk_source=webdriver.io),
  [керувати локальними серверами](https://serenity-js.org/api/local-server/?pk_campaign=wdio8&pk_source=webdriver.io), [виконувати перевірки](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io) та багато іншого!

![Serenity BDD Report Example](/img/serenity-bdd-reporter.png)

### Встановлення Serenity/JS {#installing-serenityjs}

Щоб додати Serenity/JS до [наявного проєкту WebdriverIO](https://webdriver.io/docs/gettingstarted), встановіть такі модулі Serenity/JS з NPM:

```sh npm2yarn
npm install @serenity-js/{core,web,webdriverio,assertions,console-reporter,serenity-bdd} --save-dev
```

Дізнайтеся більше про модулі Serenity/JS:
- [`@serenity-js/core`](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/web`](https://serenity-js.org/api/web/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/webdriverio`](https://serenity-js.org/api/webdriverio/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/assertions`](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/console-reporter`](https://serenity-js.org/api/console-reporter/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io)

### Налаштування Serenity/JS {#configuring-serenityjs}

Щоб увімкнути інтеграцію з Serenity/JS, налаштуйте WebdriverIO так:

<Tabs>
<TabItem value="wdio-conf-typescript" label="TypeScript" default>

```typescript title="wdio.conf.ts"
import { WebdriverIOConfig } from '@serenity-js/webdriverio';

export const config: WebdriverIOConfig = {

    // Вкажіть WebdriverIO використовувати фреймворк Serenity/JS
    framework: '@serenity-js/webdriverio',

    // Конфігурація Serenity/JS
    serenity: {
        // Налаштуйте Serenity/JS на використання відповідного адаптера для вашого test runner
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // Зареєструйте сервіси звітності Serenity/JS, так звану "stage crew"
        crew: [
            // Необов'язково, виводити результати виконання тестів у стандартний вивід
            '@serenity-js/console-reporter',

            // Необов'язково, створювати звіти Serenity BDD та живу документацію (HTML)
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],

            // Необов'язково, автоматично робити знімки екрана у разі невдалої взаємодії
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // Налаштуйте ваш Cucumber runner
    cucumberOpts: {
        // див. опції конфігурації Cucumber нижче
    },

    // ... або Jasmine runner
    jasmineOpts: {
        // див. опції конфігурації Jasmine нижче
    },

    // ... або Mocha runner
    mochaOpts: {
        // див. опції конфігурації Mocha нижче
    },

    runner: 'local',

    // Будь-яка інша конфігурація WebdriverIO
};
```

</TabItem>
<TabItem value="wdio-conf-javascript" label="JavaScript">

```typescript title="wdio.conf.js"
export const config = {

    // Вкажіть WebdriverIO використовувати фреймворк Serenity/JS
    framework: '@serenity-js/webdriverio',

    // Конфігурація Serenity/JS
    serenity: {
        // Налаштуйте Serenity/JS на використання відповідного адаптера для вашого test runner
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // Зареєструйте сервіси звітності Serenity/JS, так звану "stage crew"
        crew: [
            '@serenity-js/console-reporter',
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // Налаштуйте ваш Cucumber runner
    cucumberOpts: {
        // див. опції конфігурації Cucumber нижче
    },

    // ... або Jasmine runner
    jasmineOpts: {
        // див. опції конфігурації Jasmine нижче
    },

    // ... або Mocha runner
    mochaOpts: {
        // див. опції конфігурації Mocha нижче
    },

    runner: 'local',

    // Будь-яка інша конфігурація WebdriverIO
};
```

</TabItem>
</Tabs>

Дізнайтеся більше про:
- [Опції конфігурації Serenity/JS для Cucumber](https://serenity-js.org/api/cucumber-adapter/interface/CucumberConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Опції конфігурації Serenity/JS для Jasmine](https://serenity-js.org/api/jasmine-adapter/interface/JasmineConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Опції конфігурації Serenity/JS для Mocha](https://serenity-js.org/api/mocha-adapter/interface/MochaConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Конфігураційний файл WebdriverIO](configurationfile)

### Створення звітів Serenity BDD та живої документації {#producing-serenity-bdd-reports-and-living-documentation}

[Звіти Serenity BDD та жива документація](https://serenity-bdd.github.io/docs/reporting/the_serenity_reports) генеруються за допомогою [Serenity BDD CLI](https://github.com/serenity-bdd/serenity-core/tree/main/serenity-cli),
програми на Java, яку завантажує та якою керує модуль [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io).

Щоб створювати звіти Serenity BDD, ваш набір тестів має:
- завантажити Serenity BDD CLI, викликавши `serenity-bdd update`, що кешує CLI `jar` локально
- створювати проміжні звіти Serenity BDD у форматі `.json`, зареєструвавши [`SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io) відповідно до [інструкцій з налаштування](#configuring-serenityjs)
- викликати Serenity BDD CLI, коли ви хочете створити звіт, за допомогою `serenity-bdd run`

Шаблон, який використовують усі [шаблони проєктів Serenity/JS](https://serenity-js.org/handbook/project-templates/?pk_campaign=wdio8&pk_source=webdriver.io#webdriverio), ґрунтується
на використанні:
- NPM-скрипту [`postinstall`](https://docs.npmjs.com/cli/v9/using-npm/scripts#life-cycle-operation-order) для завантаження Serenity BDD CLI
- [`npm-failsafe`](https://www.npmjs.com/package/npm-failsafe) для запуску процесу створення звітів, навіть якщо сам набір тестів завершився невдачею (а саме тоді звіти про тестування потрібні найбільше...).
- [`rimraf`](https://www.npmjs.com/package/rimraf) як зручного способу видалення звітів про тестування, що залишилися з попереднього запуску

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

Щоб дізнатися більше про `SerenityBDDReporter`, ознайомтеся з:
- інструкціями зі встановлення в [документації `@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io),
- прикладами конфігурації в [документації API `SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io),
- [прикладами Serenity/JS на GitHub](https://github.com/serenity-js/serenity-js/tree/main/examples).

### Використання API шаблону Screenplay від Serenity/JS {#using-serenityjs-screenplay-pattern-apis}

[Шаблон Screenplay](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) — це інноваційний, орієнтований на користувача підхід до написання високоякісних автоматизованих приймальних тестів. Він спрямовує вас до ефективного використання рівнів абстракції,
допомагає вашим тестовим сценаріям відображати бізнес-термінологію вашої предметної області та заохочує до гарних звичок тестування й програмної інженерії у вашій команді.

За замовчуванням, коли ви реєструєте `@serenity-js/webdriverio` як ваш `framework` WebdriverIO,
Serenity/JS налаштовує стандартний [склад](https://serenity-js.org/api/core/class/Cast/?pk_campaign=wdio8&pk_source=webdriver.io) [акторів](https://serenity-js.org/api/core/class/Actor/?pk_campaign=wdio8&pk_source=webdriver.io),
де кожен актор може:
- [`BrowseTheWebWithWebdriverIO`](https://serenity-js.org/api/webdriverio/class/BrowseTheWebWithWebdriverIO/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`TakeNotes.usingAnEmptyNotepad()`](https://serenity-js.org/api/core/class/TakeNotes/?pk_campaign=wdio8&pk_source=webdriver.io)

Цього має бути достатньо, щоб почати впроваджувати тестові сценарії, що дотримуються шаблону Screenplay, навіть у наявний набір тестів, наприклад:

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

Щоб дізнатися більше про шаблон Screenplay, перегляньте:
- [Шаблон Screenplay](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Вебтестування з Serenity/JS](https://serenity-js.org/handbook/web-testing/?pk_campaign=wdio8&pk_source=webdriver.io)
- ["BDD in Action, Second Edition"](https://www.manning.com/books/bdd-in-action-second-edition)