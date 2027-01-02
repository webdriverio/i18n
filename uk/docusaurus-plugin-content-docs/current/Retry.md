---
id: retry
title: Повторний запуск нестабільних тестів
description: "Повторний запуск нестабільних тестів у Mocha, Jasmine або Cucumber, повторний запуск цілих файлів специфікацій і багаторазовий запуск конкретного тесту для виявлення нестабільності."
---

Ви можете повторно запускати за допомогою тестранера WebdriverIO певні тести, які виявляються нестабільними через такі речі, як ненадійна мережа або стан гонитви (race conditions). (Однак не рекомендується просто збільшувати кількість повторних запусків, якщо тести стають нестабільними!)

## Повторний запуск наборів тестів у Mocha {#rerun-suites-in-mocha}

Починаючи з версії 3 Mocha, ви можете повторно запускати цілі набори тестів (усе всередині блоку `describe`). Якщо ви використовуєте Mocha, вам варто надавати перевагу цьому механізму повторних запусків замість реалізації WebdriverIO, яка дозволяє повторно запускати лише певні тестові блоки (усе всередині блоку `it`). Щоб використовувати метод `this.retries()`, блок набору `describe` повинен використовувати незв'язану функцію `function(){}` замість стрілкової функції `() => {}`, як описано в [документації Mocha](https://mochajs.org/#arrow-functions). Використовуючи Mocha, ви також можете встановити кількість повторних запусків для всіх специфікацій за допомогою `mochaOpts.retries` у вашому `wdio.conf.js`.

Ось приклад:

```js
describe('retries', function () {
    // Retry all tests in this suite up to 4 times
    this.retries(4)

    beforeEach(async () => {
        await browser.url('http://www.yahoo.com')
    })

    it('should succeed on the 3rd try', async function () {
        // Specify this test to only retry up to 2 times
        this.retries(2)
        console.log('run')
        await expect($('.foo')).toBeDisplayed()
    })
})
```

## Повторний запуск окремих тестів у Jasmine або Mocha {#rerun-single-tests-in-jasmine-or-mocha}

Щоб повторно запустити певний тестовий блок, ви можете просто вказати кількість повторних запусків як останній параметр після функції тестового блоку:

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
  ]
}>
<TabItem value="mocha">

```js
describe('my flaky app', () => {
    /**
     * spec that runs max 4 times (1 actual run + 3 reruns)
     */
    it('should rerun a test at least 3 times', async function () {
        console.log(this.wdioRetries) // returns number of retries
        // ...
    }, 3)
})
```

Те саме працює і для хуків:

```js
describe('my flaky app', () => {
    /**
     * hook that runs max 2 times (1 actual run + 1 rerun)
     */
    beforeEach(async () => {
        // ...
    }, 1)

    // ...
})
```

</TabItem>
<TabItem value="jasmine">

```js
describe('my flaky app', () => {
    /**
     * spec that runs max 4 times (1 actual run + 3 reruns)
     */
    it('should rerun a test at least 3 times', async function () {
        console.log(this.wdioRetries) // returns number of retries
        // ...
    }, jasmine.DEFAULT_TIMEOUT_INTERVAL, 3)
})
```

Те саме працює і для хуків:

```js
describe('my flaky app', () => {
    /**
     * hook that runs max 2 times (1 actual run + 1 rerun)
     */
    beforeEach(async () => {
        // ...
    }, jasmine.DEFAULT_TIMEOUT_INTERVAL, 1)

    // ...
})
```

Якщо ви використовуєте Jasmine, другий параметр зарезервований для тайм-ауту. Щоб застосувати параметр повторного запуску, вам потрібно встановити тайм-аут на його значення за замовчуванням `jasmine.DEFAULT_TIMEOUT_INTERVAL`, а потім вказати кількість повторних запусків.

</TabItem>
</Tabs>

Цей механізм повторних запусків дозволяє повторювати лише окремі хуки або тестові блоки. Якщо ваш тест супроводжується хуком для налаштування вашого застосунку, цей хук не запускається. [Mocha пропонує](https://mochajs.org/#retry-tests) вбудовані повторні запуски тестів, які забезпечують таку поведінку, тоді як Jasmine — ні. Ви можете отримати кількість виконаних повторних запусків у хуку `afterTest`.

У Mocha всі спроби тесту або хука мають спільний тайм-аут: Mocha запускає таймер один раз і позначає тест як невдалий, коли всі спроби разом тривають довше за тайм-аут. Тому цей механізм повторно запускає тест або хук, який завершився невдачею (наприклад, через невдалу перевірку чи команду), але не той, що досяг свого тайм-ауту, оскільки наступна спроба не змогла б завершитися вчасно. Помилка тайм-ауту тесту або хука з повторними запусками WebdriverIO вказує спробу, яка перевищила тайм-аут, наприклад `(WDIO attempt 2/3)`. Для тестів, які можуть перевищити тайм-аут, використовуйте [повторні запуски Mocha](https://mochajs.org/#retry-tests) (`this.retries()`): Mocha запускає кожну спробу знову з повним тайм-аутом.

## Повторний запуск у Cucumber {#rerunning-in-cucumber}

### Повторний запуск повних наборів у Cucumber {#rerun-full-suites-in-cucumber}

Для cucumber >=6 ви можете вказати параметр конфігурації [`retry`](https://github.com/cucumber/cucumber-js/blob/master/docs/cli.md#retry-failing-tests) разом із необов'язковим параметром `retryTagFilter`, щоб усі або деякі з ваших невдалих сценаріїв отримували додаткові повторні запуски до успішного виконання.

### Повторний запуск визначень кроків у Cucumber {#rerun-step-definitions-in-cucumber}

Щоб визначити кількість повторних запусків для певних визначень кроків, просто застосуйте до них параметр retry, наприклад:

```js
export default function () {
    /**
     * step definition that runs max 3 times (1 actual run + 2 reruns)
     */
    this.Given(/^some step definition$/, { wrapperOptions: { retry: 2 } }, async () => {
        // ...
    })
    // ...
})
```

Повторні запуски можна визначати лише у файлі визначень кроків, ніколи у файлі функцій (feature file).

## Додавання повторних запусків для кожного файлу специфікацій {#add-retries-on-a-per-specfile-basis}

Раніше були доступні лише повторні запуски на рівні тестів і наборів, яких у більшості випадків достатньо.

Але в будь-яких тестах, які залучають стан (наприклад, на сервері або в базі даних), стан може залишитися невалідним після першої невдачі тесту. Будь-які подальші повторні запуски можуть не мати жодних шансів на успіх через невалідний стан, з якого вони почнуться.

Для кожного файлу специфікацій створюється новий екземпляр `browser`, що робить це ідеальним місцем для підключення та налаштування будь-яких інших станів (сервер, бази даних). Повторні запуски на цьому рівні означають, що весь процес налаштування буде просто повторено, так само як і для нового файлу специфікацій.

Фреймворк Vitest ігнорує `specFileRetries`: використовуйте `vitestOpts.retry`.

```js title="wdio.conf.js"
export const config = {
    // ...
    /**
     * The number of times to retry the entire specfile when it fails as a whole
     */
    specFileRetries: 1,
    /**
     * Delay in seconds between the spec file retry attempts
     */
    specFileRetriesDelay: 0,
    /**
     * Retried specfiles are inserted at the beginning of the queue and retried immediately
     */
    specFileRetriesDeferred: false
}
```

## Багаторазовий запуск конкретного тесту {#run-a-specific-test-multiple-times}

Це допомагає запобігти потраплянню нестабільних тестів у кодову базу. Додавши параметр командного рядка `--repeat`, ви запустите вказані специфікації або набори N разів. При використанні цього прапорця командного рядка також необхідно вказати прапорець `--spec` або `--suite`.

Під час додавання нових тестів до кодової бази, особливо через процес CI/CD, тести можуть пройти й бути злиті, але згодом стати нестабільними. Ця нестабільність може бути спричинена багатьма факторами, такими як проблеми з мережею, навантаження на сервер, розмір бази даних тощо. Використання прапорця `--repeat` у вашому процесі CD/CD може допомогти виявити ці нестабільні тести до того, як вони будуть злиті в основну кодову базу.

Одна зі стратегій — запускати тести як зазвичай у вашому процесі CI/CD, але якщо ви додаєте новий тест, ви можете запустити ще один набір тестів із новою специфікацією, вказаною в `--spec`, разом із `--repeat`, щоб новий тест запускався x разів. Якщо тест не пройде хоча б один раз, його не буде злито, і потрібно буде з'ясувати, чому він завершився невдачею.

```sh
# This will run the example.e2e.js spec 5 times
npx wdio run ./wdio.conf.js --spec example.e2e.js --repeat 5
```