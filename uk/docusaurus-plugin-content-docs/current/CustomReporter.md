---
id: customreporter
title: Власний репортер
description: "Створіть власний репортер для тестраннера WDIO на основі @wdio/reporter, обробляйте події раннера та опублікуйте його в NPM."
---

Ви можете написати власний репортер для тестраннера WDIO, адаптований під ваші потреби. І це просто!

Усе, що потрібно зробити, — створити node-модуль, який успадковується від пакета `@wdio/reporter`, щоб він міг отримувати повідомлення від тесту.

Базове налаштування має виглядати так:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    constructor(options) {
        /*
         * змусити репортер за замовчуванням писати у вихідний потік
         */
        options = Object.assign(options, { stdout: true })
        super(options)
    }

    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Щоб використати цей репортер, потрібно лише призначити його властивості `reporter` у вашій конфігурації.


Ваш файл `wdio.conf.js` має виглядати так:

```js
import CustomReporter from './reporter/my.custom.reporter'

export const config = {
    // ...
    reporters: [
        /**
         * використати імпортований клас репортера
         */
        [CustomReporter, {
            someOption: 'foobar'
        }],
        /**
         * використати абсолютний шлях до репортера
         */
        ['/path/to/reporter.js', {
            someOption: 'foobar'
        }]
    ],
    // ...
}
```

Ви також можете опублікувати репортер в NPM, щоб кожен міг ним користуватися. Назвіть пакет так само, як інші репортери, `wdio-<reportername>-reporter`, і позначте його ключовими словами на кшталт `wdio` або `wdio-reporter`.

## Обробник подій {#event-handler}

Ви можете зареєструвати обробник для кількох подій, які виникають під час тестування. Усі наведені нижче обробники отримують дані (payload) з корисною інформацією про поточний стан і прогрес.

Структура цих об'єктів даних залежить від події та уніфікована для всіх фреймворків (Mocha, Jasmine, Cucumber і Vitest). Після того як ви реалізуєте власний репортер, він має працювати з усіма фреймворками.

Наведений нижче список містить усі можливі методи, які ви можете додати до класу свого репортера:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onRunnerStart() {}
    onBeforeCommand() {}
    onAfterCommand() {}
    onSuiteStart() {}
    onHookStart() {}
    onHookEnd() {}
    onTestStart() {}
    onTestPass() {}
    onTestFail() {}
    onTestRetry() {}
    onTestSkip() {}
    onTestPending() {}
    onTestEnd() {}
    onContextEnd() {} // експериментально, див. "Репортери та паралельні тести"
    onSuiteRetry() {}
    onUnitStart() {} // експериментально, див. API юнітів
    onUnitRetry() {} // експериментально, див. API юнітів
    onUnitEnd() {} // експериментально, див. API юнітів
    onSuiteEnd() {}
    onRunnerEnd() {}
}
```

Назви методів говорять самі за себе.

Після `onTestPass`, `onTestFail`, `onTestSkip` або `onTestPending` кожен фреймворк викликає `onTestEnd` для того самого тесту: Cucumber теж — для кожного кроку (або кожного сценарію з `scenarioLevelReporter`). Коли тест повторюється, його невдала спроба завершується `onTestRetry` і не отримує `onTestEnd`. У Cucumber на рівні кроків повторюється сценарій: крок, який падає, отримує `onTestRetry` замість `onTestFail`, кожен крок невдалої спроби, як зазвичай, завершується `onTestEnd`, а `onSuiteRetry` запускає наступну спробу й видаляє кроки невдалої спроби з `this.counts` (`this.counts.hooks` зберігає хуки всіх спроб, як і при повторі в Mocha). `onSuiteRetry` бачить нове значення `suite.retries` і тести та хуки невдалої спроби; базовий клас очищає їх після нього. Завершуйте роботу з тестом в `onTestEnd`, а не в методах результату. Cucumber `BeforeAll` або `AfterAll` виконується один раз, поза будь-яким сценарієм: він надходить як `onHookStart` на початку та `onHookEnd` наприкінці (з `error`, якщо він падає), у наборі фічі, з `hookKind` `beforeAll` / `afterAll` і `hookSuiteUid`, встановленим в uid фічі. Успішний хук теж надходить, тож команди та логи його тіла належать йому. Власні хуки WebdriverIO `beforeFeature` / `afterFeature` не надсилають жодних подій хуків.

Щоб вивести щось під час певної події, використовуйте метод `this.write(...)`, який надає батьківський клас `WDIOReporter`. Він передає вміст або в `stdout`, або у файл логу (залежно від опцій репортера).

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Зверніть увагу, що ви жодним чином не можете відкласти виконання тесту.

Усі обробники подій мають виконувати синхронні процедури (інакше ви зіткнетеся зі станами гонитви).

Обов'язково перегляньте [розділ прикладів](https://github.com/webdriverio/webdriverio/tree/main/examples/wdio), де можна знайти приклад власного репортера, який виводить назву кожної події.

Якщо ви реалізували власний репортер, який може бути корисним для спільноти, не соромтеся створити Pull Request, щоб ми могли зробити репортер загальнодоступним!

Також, якщо ви запускаєте тестраннер WDIO через інтерфейс `Launcher`, ви не можете застосувати власний репортер як функцію таким чином:

```js
import Launcher from '@wdio/cli'

import CustomReporter from './reporter/my.custom.reporter'

const launcher = new Launcher('/path/to/config.file.js', {
    // це НЕ працюватиме, оскільки CustomReporter не серіалізується
    reporters: ['dot', CustomReporter]
})
```

## Репортери та паралельні тести {#reporters-and-parallel-tests}

З [паралельними тестами у spec-файлі](./ParallelTests.md) тести одного spec-файлу перекриваються: `onTestStart` одного тесту може надійти раніше за `onTestEnd` іншого, а команди різних тестів перемежовуються. `WDIOReporter` обробляє це за вас. У паралельному режимі події фреймворку містять два додаткові поля:

- `parentUid` у `suite:start`, `hook:start` і `test:start`: uid набору-власника (`null` для набору верхнього рівня). Репортер додає набір, хук або тест до цього набору, а не до набору, який стартував останнім.
- `contextId` у подіях тестів і команд: контекст перегляду (browsing context) тесту. Репортер додає вивід команди до тесту, який виконувався в цьому контексті. У Vitest усі тести spec-файлу, що містить конкурентний тест (`test.concurrent`, `describe.concurrent`), мають `contextId`: id тесту Vitest, а не контекст перегляду.

Статистика тестів, хуків і наборів зберігає ці поля, якщо вони є в події: в `onTestEnd(test)` `test.contextId` — це контекст перегляду тесту, а `test.parentUid` — uid його набору. Без паралельного режиму статистика не має таких властивостей.

Тому дерева `suites`, `tests` і `hooks` репортера є коректними. Якщо ваш репортер зберігає власний стан, використовуйте як ключ `uid` тесту або набору замість відстеження одного поточного тесту.

Вивід, що надходить без події, як-от вивід консолі або власна подія `process.emit`, не має `uid`. Викличте `this.getContextTest()`, щоб отримати тест, контекст перегляду якого його записав. У паралельному режимі він повертає тест, який стартував останнім у цьому контексті, також після його `test:end`, коли виконуються його хуки `afterEach` і `after`, і `undefined`, якщо в цьому контексті не стартував жоден тест або після його `context:end`; без паралельного режиму він повертає тест, який стартував останнім. Хуки `before()` паралельного тесту виконуються до його `test:start`, тому контекстом ще не володіє жоден тест; `this.getContextId()` повертає сирий id контексту, який залишається незмінним протягом усього тесту.

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestStart(test) {
        this.write(`start ${test.uid} ${test.title}\n`)
    }
    onTestEnd(test) {
        this.write(`end   ${test.uid} ${test.state}\n`)
    }
}
```

Деякі фреймворки враховують помилку невдалого хука один раз, як падіння тесту. Vitest робить так для `beforeEach` і `afterEach`: тест падає з помилкою хука. Такий хук має `hook.failedTestUid` — uid цього тесту, а тест теж має цю помилку (в `test.errors`, поруч із власною помилкою, якщо тіло тесту також впало). Показуйте хук як невдалий, але не рахуйте його як ще одне падіння. Хуки спроби, яку Vitest запускає знову (`retry`), також мають `hook.retried === true`; помилка цієї спроби міститься в її `test:retry` (`onTestRetry`), а статистика її тесту має `test.retried === true` (з будь-яким фреймворком). Щоб рахувати падіння, використовуйте допоміжну функцію `hookCountsAsFailure(hook)` з `@wdio/reporter` і пропускайте тести з `test.retried`, щоб ваш репортер дотримувався того самого правила, що й репортери WebdriverIO:

```js
import WDIOReporter, { hookCountsAsFailure } from '@wdio/reporter'

export default class CountingReporter extends WDIOReporter {
    failures = 0
    onHookEnd(hook) {
        if (hookCountsAsFailure(hook)) {
            this.failures++
        }
    }
    onTestFail(test) {
        this.failures++
    }
    onTestRetry() {
        // повторна спроба не враховується: її test:retry надходить замість test:fail
    }
}
```

`failedTestUid`, `retried` і `hookCountsAsFailure` є експериментальними.

Хуки `afterEach` і `after` паралельного тесту виконуються після його `test:end`. Щоб дізнатися, коли контекст завершено, використовуйте `onContextEnd(payload)`. Він викликається після останнього хука тесту (у Cucumber: після хуків `After` останньої спроби сценарію), і після нього контекст більше не надсилає подій. Дані містять `cid`, `specs`, `uid` (останній тест контексту; для сценарію Cucumber без кроків — сценарій) і `contextId`. Закривайте або записуйте там те, що ваш репортер зберігає для цього контексту.

:::warning Експериментально

`context:end` і `onContextEnd` є експериментальними: наразі їх надсилають лише Mocha і Cucumber у `parallelMode` та конкурентні тести Vitest, а назва й дані можуть змінитися.

:::

### Юніти {#units}

Юніт — це один тест або сценарій з усіма його спробами. У паралельному режимі юніт — це один контекст перегляду, від його першої події до `context:end`. У послідовному запуску юніт — це тест або сценарій Cucumber (на рівні кроків — набір сценарію). Юніт є ключем для зберігання стану репортера для кожного тесту в обох режимах.

`ReporterUnit` має такі поля:

| Поле | Опис |
|-------|-------------|
| `contextId` | Контекст перегляду паралельного юніта. `undefined` у послідовному запуску. |
| `stats` | Сценарій (Cucumber на рівні кроків) або тест. `undefined` до його старту, наприклад у хуку `before all` Mocha `parallelMode` (його юніт відкривається на `hook:start`). |
| `test` | Тест або крок, що стартував у юніті останнім. |
| `attempt` | `0` для першої спроби. Змінюється на початку наступної спроби: на наступному `test:start` або на `suite:retry` для сценарію Cucumber на рівні кроків. |
| `ended` | `true` починаючи з `onUnitEnd`. |

Репортер викликає ці методи. У них `getContextUnit()`, `unitState()` і `attemptState()` використовують юніт події:

- `onUnitStart(unit)`: на першій події паралельного контексту (`test:start`, `test:pending` або `suite:start` сценарію в контексті, що завершився, починає новий юніт) або на послідовному тесті чи сценарії.
- `onUnitRetry(unit)`: спроба впала й запускається знову (`test:retry`, `suite:retry`). Викликається до того, як базовий клас очистить статистику спроби.
- `onUnitEnd(unit)`: на `context:end`. У послідовному запуску — після хуків `afterEach` тесту (на наступній події хука, тесту або набору) або на `suite:end` сценарію. Тест без `test:end` завершується, коли стартує наступний юніт або наприкінці його набору. Інакше юніт завершується на `runner:end`. `onUnitEnd` викликається після `onContextEnd` і після `onSuiteEnd` сценарію, тож ці методи ще бачать відкритий юніт. На будь-якій іншій події, що завершує юніт (наступний хук, тест чи набір, `runner:end`), він викликається до методу `on*` цієї події.

Використовуйте ці методи, щоб знайти юніт і зберігати для нього стан:

- `this.getContextUnit(contextId?)`: юніт викликача. У методі `on*` це юніт події. Інакше це юніт паралельного контексту викликача або послідовний юніт. З `contextId` — останній юніт цього контексту. Юніти та їхній стан зберігаються протягом усього життя репортера, також після `runner:end`. Повертає `undefined` для подій раннера, подій наборів (окрім сценарію Cucumber), хука `beforeAll` / `afterAll`, що має `hookKind` і не має контексту, а також для коду поза будь-яким контекстом після першого паралельного контексту.
- `this.unitOf(stats)`: юніт статистики набору, хука або тесту.
- `this.unitState(key, init, target?)`: стан вашого репортера для юніта. `init(unit)` виконується під час першого виклику, а після цього повертається те саме значення. Повертає `undefined`, якщо юніта немає. `target` — це id контексту або юніт.
- `this.attemptState(key, init, target?)`: як `unitState`, але новий для кожної спроби юніта.

В асинхронному методі `on*` юніт події відомий лише до першого `await`. Збережіть його (`const unit = this.unitOf(test)`) і передайте в `unitState()` / `attemptState()` після `await`:

```ts
async onTestEnd(test: TestStats) {
    const unit = this.unitOf(test)
    await this.upload(test)
    this.unitState('uploads', () => [] as string[], unit)?.push(test.title)
}
```

Цей репортер зберігає рядки кожного тесту в `unitState` і виводить їх в `onUnitEnd`, також коли тести виконуються одночасно:

```ts
import WDIOReporter, { type ReporterUnit, type TestStats } from '@wdio/reporter'

export default class PerTestReporter extends WDIOReporter {
    #lines = (unit: ReporterUnit) => this.unitState('lines', () => [] as string[], unit)!

    onTestEnd(test: TestStats) {
        const unit = this.unitOf(test)
        if (unit) {
            this.#lines(unit).push(`${test.state} ${test.title}`)
        }
    }

    onUnitEnd(unit: ReporterUnit) {
        const lines = this.#lines(unit)
        this.write(`${unit.stats?.title} (attempt ${unit.attempt})\n  ${lines.join('\n  ')}\n`)
    }
}
```

### Допоміжні методи для дерева {#tree-helpers}

Репортер зберігає набір кожного об'єкта статистики. Використовуйте ці методи, щоб читати дерево без власного обліку:

- `this.parentOf(stats)`: набір, що містить статистику набору, хука або тесту. `undefined` для об'єкта статистики під кореневим набором.
- `this.pathOf(stats)`: набори над статистикою, починаючи із зовнішнього, без кореневого набору.
- `this.depthOf(stats)`: кількість цих наборів.

### Власник логу та команди {#owner-of-a-log-and-a-command}

Для логу, що не має події, `getContextTest()` не завжди повертає його власника. У хуку він може повернути `undefined` або тест, що стартував останнім. Викличте `this.getContextOwner()`, щоб отримати статистику, яка володіє виводом викличача: тест його паралельного контексту, інакше відкритий хук цього контексту (до його тесту та після `suite:retry`, доки наступна спроба не почне крок), інакше відкритий хук `beforeAll` / `afterAll`, що має `hookKind` і не має контексту, інакше в послідовному сценарії Cucumber до його першого кроку — відкритий хук (з `hookKind`) цього сценарію. Якщо в паралельному запуску немає контексту й не виконується жоден паралельний тест, власником є останній тест юніта, що відкрився останнім, а не тест, що стартував останнім. У всіх інших випадках це те саме, що й `getContextTest()`. Поведінка `getContextTest()` і `getContextId()` не змінюється.

### Хуки {#hooks}

Фреймворки можуть надсилати ці поля для хука. Фреймворк, який не надсилає `hookKind`, зберігає старі правила визначення власника в репортері, що використовують назву хука. Якщо ви пишете адаптер для фреймворку, надсилайте `hookKind`, щоб отримати нові правила.

- `hook.hookKind`: `'beforeAll'`, `'beforeEach'`, `'afterEach'`, `'afterAll'`, `'beforeStep'` або `'afterStep'`.
- `hook.hookSuiteUid`: uid набору, що оголошує хук `beforeAll` / `afterAll`.
- `this.hookOwner(hook)`: власник хука (`ReporterUnit | SuiteStats | undefined`). Це його юніт або `undefined`, якщо хук не має юніта. Для хука `beforeAll` / `afterAll`, що має `hookKind` і не має контексту, це набір (`hookSuiteUid`, інакше `parentOf(hook)`). Коли цей хук є хуком кореневого набору (наприклад, кореневий `before` у Mocha), це також `undefined`.
- `isContextlessAllHook(hook)` (експорт `@wdio/reporter`): `true` для хука `beforeAll` / `afterAll`, що має `hookKind` і не має контексту. Такий хук належить своєму набору, а не юніту.
- `this.isFeatureHook(hook)`: `true` для хука фічі Cucumber (`BeforeAll` / `AfterAll`): набір хука є `feature`.
- `hook.output`: команди хука `beforeAll` / `afterAll`, що має `hookKind` і не має контексту, хука паралельного контексту, що виконується до його тесту, і хука з `hookKind` послідовного сценарію Cucumber до його першого кроку (`Before`). Масив з'являється після першої команди.
- `suite.isRoot`: `true` лише для кореневого набору репортера (`this.currentSuites[0]`). Він містить тести й хуки, що не належать жодному набору, наприклад `it()` або `before()` у Mocha без `describe()`. Він не отримує `suite:start`. Використовуйте це поле, а не назву `(root)`, щоб знайти його.
- `test.file`: шлях до spec-файлу тесту (файлу фічі для Cucumber), якщо фреймворк його надсилає (Mocha, Jasmine, Cucumber і Vitest надсилають). Із групованими spec-файлами кожен тест Mocha поза будь-яким `describe()` має власний spec-файл. Тест Jasmine поза будь-яким `describe()` не має файлу.
- `hookStats.state`: базовий репортер встановлює `'failed'`, коли хук упав, або `'skipped'`, коли фреймворк пропустив хук (Mocha `this.skip()`, результат хука Cucumber `SKIPPED`). Успішний хук зберігає `undefined`. Репортер може встановлювати `'passed'` у власній статистиці (так робить `AllureReporter`). Кожен репортер має власний `HookStats`.

### Назва браузера {#browser-name}

`runner.capabilities` — це capabilities сесії (у multi-remote запуску — мапа назв екземплярів на їхні capabilities). Щоб показати браузер, у якому виконувався тест, використовуйте `getBrowserNames(runner.capabilities, runner.isMultiRemote)` (експорт `@wdio/reporter`). Він повертає одну назву для кожної сесії в порядку multi-remote екземплярів: результат `getBrowserName(caps)` (браузер, інакше застосунок Appium), інакше назву пристрою Appium. Сесія, що не має нічого з цього, не має запису. Якщо ваш репортер має опцію для назви браузера, показуйте цю опцію, коли користувач її встановлює, інакше — ці назви. Щоб вставити capabilities у назву файлу або пакета, використовуйте `sanitizeCaps(caps)`: він повертає один рядок capabilities. Щоб отримати capabilities кожної сесії з назвою її multi-remote екземпляра, використовуйте `getSessions(runner.capabilities, runner.isMultiRemote)`: він повертає `{ name?, capabilities }[]` (`name` встановлюється лише в multi-remote запуску), розгортає `alwaysMatch` і зберігає multi-remote екземпляр без capabilities з його назвою та порожніми capabilities. Щоб показати мобільну сесію з її пристроєм і платформою, використовуйте `getSessionNames(runner.capabilities, runner.isMultiRemote)`: він додає ` on <device> (<platform> <version>)` до назви, наприклад `MyApp.app on iPhone 17 (iOS 18.2)`, а десктопний браузер залишає як є.

`runner.specFileAttempt` — це спроба spec-файлу з `specFileRetries`: `0` для першої. Репортер, який слухає `process`, має використовувати захищений метод `this.onProcess(event, handler)`: один процес може створювати репортер для кожного завдання, наприклад у Vitest, і слухач видаляється, коли раннер репортера завершується. `@wdio/reporter` також експортує `knownFramework(name)` (фреймворк конфігурації раннера), `specFilePath(file)` (шлях до spec-файлу без `file://`) і `relativeSpecFile(file)` (його шлях відносно робочої папки).

:::warning Експериментально

API юнітів, `getBrowserNames`, `getSessionNames`, `getSessions`, `sanitizeCaps`, `specFileAttempt`, `onProcess`, `knownFramework`, `specFilePath` і `relativeSpecFile` є експериментальними: `ReporterUnit`, `onUnitStart`, `onUnitRetry`, `onUnitEnd`, `getContextUnit`, `unitOf`, `unitState`, `attemptState`, `parentOf`, `pathOf`, `depthOf`, `getContextOwner`, `hookOwner`, `isContextlessAllHook`, `isFeatureHook`, `HookKind`, `hookKind`, `hookSuiteUid`, `hook.output`, `suite.isRoot`, `test.file`, `SuiteStats.clearAttempt()` і стан хука `'skipped'`. Назви та результати можуть змінитися.

:::

## Очікування `isSynchronised` {#wait-until-issynchronised}

Якщо ваш репортер має виконувати асинхронні операції для звітування даних (наприклад, завантаження файлів логів або інших ресурсів), ви можете перевизначити метод `isSynchronised` у своєму власному репортері, щоб раннер WebdriverIO чекав, доки ви все не обробите. Приклад цього можна побачити в [`@wdio/sumologic-reporter`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sumologic-reporter/src/index.ts):

```js
export default class SumoLogicReporter extends WDIOReporter {
    constructor (options) {
        // ...
        this.unsynced = []
        this.interval = setInterval(::this.sync, this.options.syncInterval)
        // ...
    }

    /**
     * перевизначити метод isSynchronised
     */
    get isSynchronised () {
        return this.unsynced.length === 0
    }

    /**
     * синхронізувати файли логів
     */
    sync () {
        // ...
        request({
            method: 'POST',
            uri: this.options.sourceAddress,
            body: logLines
        }, (err, resp) => {
            // ...
            /**
             * видалити передані логи зі сховища логів
             */
            this.unsynced.splice(0, MAX_LINES)
            // ...
        }
    }
}
```

Таким чином раннер чекатиме, доки вся інформація логів не буде завантажена.

## Публікація репортера в NPM {#publish-reporter-on-npm}

Щоб спільноті WebdriverIO було простіше використовувати й знаходити репортер, будь ласка, дотримуйтеся цих рекомендацій:

* Сервіси мають використовувати таку конвенцію іменування: `wdio-*-reporter`
* Використовуйте ключові слова NPM: `wdio-plugin`, `wdio-reporter`
* Точка входу `main` має робити `export` екземпляра репортера
* Приклад репортера: [`@wdio/dot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-dot-reporter)

Дотримання рекомендованого шаблону іменування дозволяє додавати сервіси за назвою:

```js
// Додати wdio-custom-reporter
export const config = {
    // ...
    reporter: ['custom'],
    // ...
}
```

### Додавання опублікованого сервісу до WDIO CLI та документації {#add-published-service-to-wdio-cli-and-docs}

Ми дуже цінуємо кожен новий плагін, який може допомогти іншим людям запускати кращі тести! Якщо ви створили такий плагін, будь ласка, розгляньте можливість додати його до нашого CLI та документації, щоб його було легше знайти.

Будь ласка, створіть pull request з такими змінами:

- додайте свій сервіс до списку [підтримуваних репортерів](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L74-L91)) у модулі CLI
- розширте [список репортерів](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/reporters.json), щоб додати вашу документацію на офіційну сторінку Webdriver.io