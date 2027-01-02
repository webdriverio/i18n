---
id: customreporter
title: Пользовательский репортер
description: "Создайте собственный репортер для тестраннера WDIO на основе @wdio/reporter, обрабатывайте события раннера и опубликуйте его в NPM."
---

Вы можете написать собственный репортер для тестраннера WDIO, адаптированный под ваши задачи. И это просто!

Всё, что нужно сделать, — создать node-модуль, наследующий пакет `@wdio/reporter`, чтобы он мог получать сообщения от теста.

Базовая настройка выглядит так:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    constructor(options) {
        /*
         * по умолчанию репортер пишет в поток вывода
         */
        options = Object.assign(options, { stdout: true })
        super(options)
    }

    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Чтобы использовать этот репортер, достаточно указать его в свойстве `reporter` вашей конфигурации.


Ваш файл `wdio.conf.js` должен выглядеть так:

```js
import CustomReporter from './reporter/my.custom.reporter'

export const config = {
    // ...
    reporters: [
        /**
         * использование импортированного класса репортера
         */
        [CustomReporter, {
            someOption: 'foobar'
        }],
        /**
         * использование абсолютного пути к репортеру
         */
        ['/path/to/reporter.js', {
            someOption: 'foobar'
        }]
    ],
    // ...
}
```

Вы также можете опубликовать репортер в NPM, чтобы им могли пользоваться все. Назовите пакет так же, как другие репортеры, — `wdio-<reportername>-reporter`, и добавьте ключевые слова, например `wdio` или `wdio-reporter`.

## Обработчики событий {#event-handler}

Вы можете зарегистрировать обработчики для ряда событий, возникающих во время тестирования. Все перечисленные ниже обработчики получают полезную нагрузку (payload) с полезной информацией о текущем состоянии и ходе выполнения.

Структура этих объектов зависит от события и унифицирована для всех фреймворков (Mocha, Jasmine, Cucumber и Vitest). Реализованный вами пользовательский репортер должен работать со всеми фреймворками.

Ниже приведён список всех методов, которые можно добавить в класс репортера:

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
    onContextEnd() {} // экспериментально, см. «Репортеры и параллельные тесты»
    onSuiteRetry() {}
    onUnitStart() {} // экспериментально, см. API юнитов
    onUnitRetry() {} // экспериментально, см. API юнитов
    onUnitEnd() {} // экспериментально, см. API юнитов
    onSuiteEnd() {}
    onRunnerEnd() {}
}
```

Названия методов говорят сами за себя.

После `onTestPass`, `onTestFail`, `onTestSkip` или `onTestPending` каждый фреймворк вызывает `onTestEnd` для того же теста: Cucumber тоже — для каждого шага (или для каждого сценария при `scenarioLevelReporter`). Когда тест перезапускается, его неудачная попытка завершается `onTestRetry` и не получает `onTestEnd`. В Cucumber на уровне шагов перезапускается сценарий: упавший шаг получает `onTestRetry` вместо `onTestFail`, каждый шаг неудачной попытки, как обычно, завершается `onTestEnd`, а `onSuiteRetry` запускает следующую попытку и удаляет шаги неудачной попытки из `this.counts` (`this.counts.hooks` сохраняет хуки всех попыток, как при повторе в Mocha). `onSuiteRetry` видит новое значение `suite.retries`, а также тесты и хуки неудачной попытки; базовый класс очищает их после этого. Завершайте работу с тестом в `onTestEnd`, а не в методах результата. `BeforeAll` или `AfterAll` в Cucumber выполняется один раз, вне какого-либо сценария: он приходит как `onHookStart` при начале и `onHookEnd` при завершении (с `error` при падении), внутри сьюта фичи, с `hookKind` `beforeAll` / `afterAll` и `hookSuiteUid`, равным uid фичи. Успешно выполненный хук тоже приходит, поэтому команды и логи его тела принадлежат ему. Собственные хуки WebdriverIO `beforeFeature` / `afterFeature` не отправляют событий хуков.

Чтобы вывести что-либо при определённом событии, используйте метод `this.write(...)`, предоставляемый родительским классом `WDIOReporter`. Он передаёт содержимое либо в `stdout`, либо в лог-файл (в зависимости от опций репортера).

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Обратите внимание, что никаким образом отложить выполнение теста нельзя.

Все обработчики событий должны выполнять синхронные операции (иначе вы столкнётесь с состояниями гонки).

Обязательно загляните в [раздел с примерами](https://github.com/webdriverio/webdriverio/tree/main/examples/wdio), где есть пример пользовательского репортера, выводящего название каждого события.

Если вы реализовали пользовательский репортер, который может быть полезен сообществу, не стесняйтесь создать Pull Request, чтобы мы сделали репортер общедоступным!

Кроме того, если вы запускаете тестраннер WDIO через интерфейс `Launcher`, вы не можете передать пользовательский репортер в виде функции, как показано ниже:

```js
import Launcher from '@wdio/cli'

import CustomReporter from './reporter/my.custom.reporter'

const launcher = new Launcher('/path/to/config.file.js', {
    // это НЕ сработает, потому что CustomReporter не сериализуем
    reporters: ['dot', CustomReporter]
})
```

## Репортеры и параллельные тесты {#reporters-and-parallel-tests}

При [параллельных тестах в спек-файле](./ParallelTests.md) тесты одного спек-файла перекрываются: `onTestStart` одного теста может прийти раньше `onTestEnd` другого, а команды разных тестов перемежаются. `WDIOReporter` обрабатывает это за вас. В параллельном режиме события фреймворка содержат два дополнительных поля:

- `parentUid` в `suite:start`, `hook:start` и `test:start`: uid сьюта-владельца (`null` для сьюта верхнего уровня). Репортер добавляет сьют, хук или тест в этот сьют, а не в сьют, стартовавший последним.
- `contextId` в событиях тестов и команд: контекст браузера (browsing context) теста. Репортер добавляет вывод команды к тесту, выполнявшемуся в этом контексте. В Vitest все тесты спек-файла, содержащего конкурентный тест (`test.concurrent`, `describe.concurrent`), имеют `contextId`: это id теста Vitest, а не контекст браузера.

Статистики тестов, хуков и сьютов сохраняют эти поля, если они есть в событии: в `onTestEnd(test)` `test.contextId` — это контекст браузера теста, а `test.parentUid` — uid его сьюта. Вне параллельного режима у статистик таких свойств нет.

Поэтому деревья `suites`, `tests` и `hooks` репортера корректны. Если ваш репортер хранит собственное состояние, используйте в качестве ключа `uid` теста или сьюта, а не отслеживайте единственный текущий тест.

Вывод, приходящий без события, например вывод консоли или пользовательское событие `process.emit`, не имеет `uid`. Вызовите `this.getContextTest()`, чтобы получить тест, чей контекст браузера его записал. В параллельном режиме он возвращает тест, стартовавший в этом контексте последним, — в том числе после его `test:end`, когда выполняются его хуки `afterEach` и `after`, — и `undefined`, если в этом контексте не стартовал ни один тест или после его `context:end`; вне параллельного режима он возвращает тест, стартовавший последним. Хуки `before()` параллельного теста выполняются до его `test:start`, поэтому контекстом ещё не владеет ни один тест; `this.getContextId()` возвращает «сырой» id контекста, который остаётся неизменным на протяжении всего теста.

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

Некоторые фреймворки учитывают ошибку упавшего хука один раз — как падение теста. Vitest делает так для `beforeEach` и `afterEach`: тест падает с ошибкой хука. У такого хука есть `hook.failedTestUid` — uid этого теста, и ошибка есть также у теста (в `test.errors`, рядом с его собственной ошибкой, если тело теста тоже упало). Показывайте хук как упавший, но не считайте его ещё одним падением. Хуки попытки, которую Vitest запускает повторно (`retry`), также имеют `hook.retried === true`; ошибка этой попытки находится в её `test:retry` (`onTestRetry`), а статистика её теста имеет `test.retried === true` (во всех фреймворках). Для подсчёта падений используйте хелпер `hookCountsAsFailure(hook)` из `@wdio/reporter` и пропускайте тесты с `test.retried`, чтобы ваш репортер следовал тем же правилам, что и репортеры WebdriverIO:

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
        // повторённая попытка не учитывается: вместо test:fail приходит её test:retry
    }
}
```

`failedTestUid`, `retried` и `hookCountsAsFailure` являются экспериментальными.

Хуки `afterEach` и `after` параллельного теста выполняются после его `test:end`. Чтобы узнать, когда контекст завершён, используйте `onContextEnd(payload)`. Он вызывается после последнего хука теста (в Cucumber — после хуков `After` последней попытки сценария), и после него контекст больше не отправляет событий. Payload содержит `cid`, `specs`, `uid` (последний тест контекста; для сценария Cucumber без шагов — сам сценарий) и `contextId`. Закройте или запишите там то, что ваш репортер хранит для этого контекста.

:::warning Экспериментально

`context:end` и `onContextEnd` являются экспериментальными: пока их отправляют только `parallelMode` в Mocha и Cucumber, а также конкурентные тесты Vitest; название и payload могут измениться.

:::

### Юниты {#units}

Юнит — это один тест или сценарий со всеми его попытками. В параллельном режиме юнит — это один контекст браузера, от его первого события до `context:end`. При последовательном запуске юнит — это тест или сценарий Cucumber (на уровне шагов — сьют сценария). Юнит — это ключ, который следует использовать для хранения состояния репортера для каждого теста, в обоих режимах.

`ReporterUnit` имеет следующие поля:

| Поле | Описание |
|-------|-------------|
| `contextId` | Контекст браузера параллельного юнита. `undefined` при последовательном запуске. |
| `stats` | Сценарий (Cucumber на уровне шагов) или тест. `undefined` до его старта, например в хуке `before all` при `parallelMode` в Mocha (его юнит открывается на `hook:start`). |
| `test` | Тест или шаг, стартовавший в юните последним. |
| `attempt` | `0` для первой попытки. Меняется в начале следующей попытки: на следующем `test:start` или на `suite:retry` для сценария Cucumber на уровне шагов. |
| `ended` | `true`, начиная с `onUnitEnd`. |

Репортер вызывает следующие методы. Внутри них `getContextUnit()`, `unitState()` и `attemptState()` используют юнит события:

- `onUnitStart(unit)`: при первом событии параллельного контекста (`test:start`, `test:pending` или `suite:start` сценария в завершённом контексте начинает новый юнит) либо при последовательном тесте или сценарии.
- `onUnitRetry(unit)`: попытка упала и запускается снова (`test:retry`, `suite:retry`). Вызывается до того, как базовый класс очистит статистику попытки.
- `onUnitEnd(unit)`: на `context:end`. При последовательном запуске — после хуков `afterEach` теста (на следующем событии хука, теста или сьюта) или на `suite:end` сценария. Тест без `test:end` завершается, когда стартует следующий юнит, или в конце своего сьюта. В остальных случаях юнит завершается на `runner:end`. `onUnitEnd` вызывается после `onContextEnd` и после `onSuiteEnd` сценария, поэтому эти методы ещё видят открытый юнит. При любом другом событии, завершающем юнит (следующий хук, тест или сьют, `runner:end`), он вызывается до метода `on*` этого события.

Используйте эти методы, чтобы найти юнит и хранить для него состояние:

- `this.getContextUnit(contextId?)`: юнит вызывающего кода. В методе `on*` это юнит события. В остальных случаях — юнит параллельного контекста вызывающего кода или последовательный юнит. С `contextId` — последний юнит этого контекста. Юниты и их состояние существуют всё время жизни репортера, в том числе после `runner:end`. Возвращает `undefined` для событий раннера, событий сьютов (кроме сценария Cucumber), хука `beforeAll` / `afterAll`, у которого есть `hookKind` и нет контекста, а также для кода вне любого контекста после первого параллельного контекста.
- `this.unitOf(stats)`: юнит статистики сьюта, хука или теста.
- `this.unitState(key, init, target?)`: состояние вашего репортера для юнита. `init(unit)` выполняется при первом вызове, а после этого возвращается то же значение. Возвращает `undefined`, если юнита нет. `target` — это id контекста или юнит.
- `this.attemptState(key, init, target?)`: как `unitState`, но новое для каждой попытки юнита.

В асинхронном методе `on*` юнит события известен только до первого `await`. Сохраните его (`const unit = this.unitOf(test)`) и передавайте в `unitState()` / `attemptState()` после `await`:

```ts
async onTestEnd(test: TestStats) {
    const unit = this.unitOf(test)
    await this.upload(test)
    this.unitState('uploads', () => [] as string[], unit)?.push(test.title)
}
```

Этот репортер хранит строки каждого теста в `unitState` и выводит их в `onUnitEnd`, в том числе когда тесты выполняются одновременно:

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

### Хелперы для дерева {#tree-helpers}

Репортер хранит сьют каждого объекта статистики. Используйте эти методы, чтобы читать дерево без собственного учёта:

- `this.parentOf(stats)`: сьют, содержащий статистику сьюта, хука или теста. `undefined` для объекта статистики под корневым сьютом.
- `this.pathOf(stats)`: сьюты над статистикой, начиная с самого внешнего, без корневого сьюта.
- `this.depthOf(stats)`: количество этих сьютов.

### Владелец лога и команды {#owner-of-a-log-and-a-command}

Для лога без события `getContextTest()` не всегда возвращает его владельца. В хуке он может вернуть `undefined` или тест, стартовавший последним. Вызовите `this.getContextOwner()`, чтобы получить статистику, которой принадлежит вывод вызывающего кода: тест его параллельного контекста; иначе — открытый хук этого контекста (до его теста, а также после `suite:retry`, пока следующая попытка не запустит шаг); иначе — открытый хук `beforeAll` / `afterAll`, у которого есть `hookKind` и нет контекста; иначе — в последовательном сценарии Cucumber до его первого шага — открытый хук (с `hookKind`) этого сценария. Если при параллельном запуске контекста нет и ни один параллельный тест не выполняется, владельцем является последний тест юнита, открытого последним, а не тест, стартовавший последним. Во всех остальных случаях результат совпадает с `getContextTest()`. Поведение `getContextTest()` и `getContextId()` не меняется.

### Хуки {#hooks}

Фреймворки могут отправлять следующие поля в хуке. Фреймворк, который не отправляет `hookKind`, сохраняет старые правила определения владельца в репортере, основанные на заголовке хука. Если вы пишете адаптер для фреймворка, отправляйте `hookKind`, чтобы получить новые правила.

- `hook.hookKind`: `'beforeAll'`, `'beforeEach'`, `'afterEach'`, `'afterAll'`, `'beforeStep'` или `'afterStep'`.
- `hook.hookSuiteUid`: uid сьюта, в котором объявлен хук `beforeAll` / `afterAll`.
- `this.hookOwner(hook)`: владелец хука (`ReporterUnit | SuiteStats | undefined`). Это его юнит или `undefined`, если у хука нет юнита. Для хука `beforeAll` / `afterAll`, у которого есть `hookKind` и нет контекста, это сьют (`hookSuiteUid`, иначе `parentOf(hook)`). Если этот хук является хуком корневого сьюта (например, корневой `before` в Mocha), результат тоже `undefined`.
- `isContextlessAllHook(hook)` (экспорт `@wdio/reporter`): `true` для хука `beforeAll` / `afterAll`, у которого есть `hookKind` и нет контекста. Такой хук принадлежит своему сьюту, а не юниту.
- `this.isFeatureHook(hook)`: `true` для хука фичи Cucumber (`BeforeAll` / `AfterAll`): сьют хука — это `feature`.
- `hook.output`: команды хука `beforeAll` / `afterAll`, у которого есть `hookKind` и нет контекста; хука параллельного контекста, выполняющегося до его теста; и хука с `hookKind` последовательного сценария Cucumber до его первого шага (`Before`). Массив появляется после первой команды.
- `suite.isRoot`: `true` только для корневого сьюта репортера (`this.currentSuites[0]`). Он содержит тесты и хуки, не входящие ни в один сьют, например `it()` или `before()` в Mocha без `describe()`. Он не получает `suite:start`. Используйте это поле, а не заголовок `(root)`, чтобы найти его.
- `test.file`: путь к спек-файлу теста (для Cucumber — к файлу фичи), если фреймворк его отправляет (Mocha, Jasmine, Cucumber и Vitest отправляют). При сгруппированных спек-файлах каждый тест Mocha вне любого `describe()` имеет собственный спек-файл. Тест Jasmine вне любого `describe()` не имеет файла.
- `hookStats.state`: базовый репортер устанавливает `'failed'`, если хук упал, или `'skipped'`, если фреймворк пропустил хук (`this.skip()` в Mocha, результат хука Cucumber `SKIPPED`). Успешно выполненный хук сохраняет `undefined`. Репортер может устанавливать `'passed'` в собственной статистике (так делает `AllureReporter`). У каждого репортера свой `HookStats`.

### Название браузера {#browser-name}

`runner.capabilities` — это capabilities сессии (при multi-remote запуске — отображение имён экземпляров на их capabilities). Чтобы показать браузер, в котором выполнялся запуск, используйте `getBrowserNames(runner.capabilities, runner.isMultiRemote)` (экспорт `@wdio/reporter`). Он возвращает по одному имени на каждую сессию в порядке экземпляров multi-remote: результат `getBrowserName(caps)` (браузер, иначе приложение Appium), иначе имя устройства Appium. Сессия, у которой ничего из этого нет, не получает записи. Если у вашего репортера есть опция для названия браузера, показывайте её значение, когда пользователь её задал, иначе — эти имена. Чтобы использовать capabilities в имени файла или пакета, используйте `sanitizeCaps(caps)`: он возвращает одну строку capabilities. Чтобы получить capabilities каждой сессии вместе с именем её экземпляра multi-remote, используйте `getSessions(runner.capabilities, runner.isMultiRemote)`: он возвращает `{ name?, capabilities }[]` (`name` задаётся только при multi-remote запуске), разворачивает `alwaysMatch` и сохраняет экземпляр multi-remote без capabilities с его именем и пустыми capabilities. Чтобы показать мобильную сессию с её устройством и платформой, используйте `getSessionNames(runner.capabilities, runner.isMultiRemote)`: он добавляет к имени ` on <device> (<platform> <version>)`, например `MyApp.app on iPhone 17 (iOS 18.2)`, а десктопный браузер оставляет как есть.

`runner.specFileAttempt` — это попытка спек-файла при `specFileRetries`: `0` для первой. Репортер, который подписывается на события `process`, должен использовать защищённый метод `this.onProcess(event, handler)`: один процесс может создавать репортер на каждую задачу, например с Vitest, а слушатель удаляется, когда завершается раннер репортера. `@wdio/reporter` также экспортирует `knownFramework(name)` (фреймворк конфигурации раннера), `specFilePath(file)` (путь к спек-файлу без `file://`) и `relativeSpecFile(file)` (его путь относительно рабочей папки).

:::warning Экспериментально

API юнитов, `getBrowserNames`, `getSessionNames`, `getSessions`, `sanitizeCaps`, `specFileAttempt`, `onProcess`, `knownFramework`, `specFilePath` и `relativeSpecFile` являются экспериментальными: `ReporterUnit`, `onUnitStart`, `onUnitRetry`, `onUnitEnd`, `getContextUnit`, `unitOf`, `unitState`, `attemptState`, `parentOf`, `pathOf`, `depthOf`, `getContextOwner`, `hookOwner`, `isContextlessAllHook`, `isFeatureHook`, `HookKind`, `hookKind`, `hookSuiteUid`, `hook.output`, `suite.isRoot`, `test.file`, `SuiteStats.clearAttempt()` и состояние хука `'skipped'`. Названия и результаты могут измениться.

:::

## Ожидание `isSynchronised` {#wait-until-issynchronised}

Если вашему репортеру нужно выполнять асинхронные операции для отправки данных (например, загрузку лог-файлов или других ресурсов), вы можете переопределить метод `isSynchronised` в своём репортере, чтобы раннер WebdriverIO дождался завершения всех вычислений. Пример этого можно увидеть в [`@wdio/sumologic-reporter`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sumologic-reporter/src/index.ts):

```js
export default class SumoLogicReporter extends WDIOReporter {
    constructor (options) {
        // ...
        this.unsynced = []
        this.interval = setInterval(::this.sync, this.options.syncInterval)
        // ...
    }

    /**
     * переопределение метода isSynchronised
     */
    get isSynchronised () {
        return this.unsynced.length === 0
    }

    /**
     * синхронизация лог-файлов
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
             * удаление переданных логов из буфера логов
             */
            this.unsynced.splice(0, MAX_LINES)
            // ...
        }
    }
}
```

Таким образом раннер будет ждать, пока вся информация из логов не будет загружена.

## Публикация репортера в NPM {#publish-reporter-on-npm}

Чтобы сообществу WebdriverIO было проще находить и использовать ваш репортер, следуйте этим рекомендациям:

* Сервисы должны следовать соглашению об именовании: `wdio-*-reporter`
* Используйте ключевые слова NPM: `wdio-plugin`, `wdio-reporter`
* Точка входа `main` должна экспортировать (`export`) экземпляр репортера
* Пример репортера: [`@wdio/dot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-dot-reporter)

Соблюдение рекомендуемого шаблона именования позволяет добавлять сервисы по имени:

```js
// Добавление wdio-custom-reporter
export const config = {
    // ...
    reporter: ['custom'],
    // ...
}
```

### Добавление опубликованного сервиса в WDIO CLI и документацию {#add-published-service-to-wdio-cli-and-docs}

Мы очень ценим каждый новый плагин, который помогает другим людям писать более качественные тесты! Если вы создали такой плагин, пожалуйста, добавьте его в наш CLI и документацию, чтобы его было проще найти.

Создайте pull request со следующими изменениями:

- добавьте ваш сервис в список [поддерживаемых репортеров](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L74-L91)) в модуле CLI
- дополните [список репортеров](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/reporters.json), чтобы ваша документация появилась на официальной странице Webdriver.io