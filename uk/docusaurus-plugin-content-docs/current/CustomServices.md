---
id: customservices
title: Користувацькі сервіси
description: "Напишіть власний launcher- або worker-сервіс для WDIO testrunner за допомогою хуків testrunner, обробляйте помилки сервісу та опублікуйте його в NPM."
---

Ви можете написати власний сервіс для WDIO test runner, щоб адаптувати його до своїх потреб.

Сервіси — це доповнення, створені для багаторазово використовуваної логіки, щоб спростити тести, керувати вашим набором тестів та інтегрувати результати. Сервіси мають доступ до всіх тих самих [хуків](/docs/configurationfile), що доступні у `wdio.conf.js`.

Можна визначити два типи сервісів: launcher-сервіс, який має доступ лише до хуків `onPrepare`, `onWorkerStart`, `onWorkerEnd` та `onComplete`, що виконуються лише один раз за запуск тестів, і worker-сервіс, який має доступ до всіх інших хуків і виконується для кожного воркера. Зверніть увагу, що ви не можете спільно використовувати (глобальні) змінні між обома типами сервісів, оскільки worker-сервіси виконуються в іншому (worker) процесі.

Launcher-сервіс можна визначити так:

```js
export default class CustomLauncherService {
    // Якщо хук повертає promise, WebdriverIO чекатиме, доки цей promise буде виконано, щоб продовжити.
    async onPrepare(config, capabilities) {
        // TODO: щось перед запуском усіх воркерів
    }

    onComplete(exitCode, config, capabilities) {
        // TODO: щось після завершення роботи воркерів
    }

    // користувацькі методи сервісу ...
}
```

Тоді як worker-сервіс має виглядати так:

```js
export default class CustomWorkerService {
    /**
     * `serviceOptions` містить усі опції, специфічні для сервісу,
     * наприклад, якщо визначено так:
     *
     * ```
     * services: [['custom', { foo: 'bar' }]]
     * ```
     *
     * параметр `serviceOptions` буде: `{ foo: 'bar' }`
     */
    constructor (serviceOptions, capabilities, config) {
        this.options = serviceOptions
    }

    /**
     * об'єкт browser передається сюди вперше
     */
    async before(config, capabilities, browser) {
        this.browser = browser

        // TODO: щось перед запуском усіх тестів, наприклад:
        await this.browser.setWindowSize(1024, 768)
    }

    after(exitCode, config, capabilities) {
        // TODO: щось після виконання всіх тестів
    }

    beforeTest(test, context) {
        // TODO: щось перед кожним запуском тесту Mocha/Jasmine
    }

    beforeScenario(test, context) {
        // TODO: щось перед кожним запуском сценарію Cucumber
    }

    // інші хуки або користувацькі методи сервісу ...
}
```

Рекомендується зберігати об'єкт browser через параметр, переданий у конструктор. Насамкінець експортуйте обидва типи воркерів таким чином:

```js
import CustomLauncherService from './launcher'
import CustomWorkerService from './service'

export default CustomWorkerService
export const launcher = CustomLauncherService
```

Якщо ви використовуєте TypeScript і хочете переконатися, що параметри методів хуків є типобезпечними, ви можете визначити клас сервісу так:

```ts
import type { Capabilities, Options, Services } from '@wdio/types'

export default class CustomWorkerService implements Services.ServiceInstance {
    constructor (
        private _options: MyServiceOptions,
        private _capabilities: Capabilities.RemoteCapability,
        private _config: WebdriverIO.Config,
    ) {
        // ...
    }

    // ...
}
```

## Умовні worker-сервіси {#conditional-worker-services}

Сервіс може вирішувати, чи потрібен його worker-код для запуску тестів або для конкретного воркера. Існують дві необов'язкові перевірки:

| Перевірка | Де виконується | Аргументи | Наслідок повернення `false` |
| --- | --- | --- | --- |
| Іменований експорт модуля `shouldLoad` | Процес launcher, після імпорту модуля сервісу | Конфігурація, усі налаштовані capabilities | Модуль сервісу не імпортується в жодному воркері. Його launcher-сервіс усе одно виконується. |
| Статичний метод worker-сервісу `shouldRun` | Процес воркера, перед створенням сервісу | Опції сервісу, capabilities цього воркера, конфігурація | Worker-сервіс не створюється, тому жоден із його хуків не виконується в цьому воркері. |

Використовуйте `shouldLoad(config, capabilities)` для модулів сервісів, налаштованих за назвою або шляхом. Це рішення на рівні всього пакета: якщо той самий сервіс зазначено кілька разів із різними опціями, результат застосовується до всіх цих записів. Наприклад, користувацький сервіс, якому потрібні віддалені облікові дані, може експортувати:

```js
// wdio-custom-service/index.js
import CustomLauncherService from './launcher.js'
import CustomWorkerService from './service.js'

export function shouldLoad(config, capabilities) {
    return Boolean(config.user && config.key)
}

export default CustomWorkerService
export const launcher = CustomLauncherService
```

Використовуйте `static shouldRun(options, capabilities, config)`, щоб приймати рішення окремо для кожного запису сервісу та воркера. Це також працює з користувацькими класами сервісів, переданими безпосередньо в `services`. Наприклад, цей сервіс може обмежити свої хуки налаштованим браузером:

```js
// wdio-custom-service/service.js
export default class CustomWorkerService {
    static shouldRun(options, capabilities, config) {
        return !options.browserName || options.browserName === capabilities.browserName
    }

    before(capabilities, specs, browser) {
        // Виконується лише у воркерах, які пройшли shouldRun.
    }
}
```

З `services: [['custom', { browserName: 'chrome' }]]` цей worker-сервіс створюється лише для capabilities Chrome, за умови, що перевірка `shouldLoad` пакета також це дозволяє. Воркер має імпортувати модуль сервісу, щоб викликати `shouldRun`; повернення `false` із цього методу не запобігає цьому імпорту та не впливає на launcher-сервіс.

Обидві перевірки можуть повертати boolean або promise, що повертає boolean. WebdriverIO очікує на кожен результат, і лише `false` вимикає завантаження або створення. Сервіси без цих перевірок зберігають свою поточну поведінку. Уже створені об'єкти сервісів, що містять хуки, залишаються без змін.

Якщо будь-яка з перевірок викидає помилку або відхиляється (reject), ініціалізація сервісу завершується помилкою, що ідентифікує сервіс. Це відрізняється від помилок, викинутих хуками сервісу, описаних нижче.

## Обробка помилок сервісу {#service-error-handling}

Помилка (Error), викинута під час хука сервісу, буде залогована, а runner продовжить роботу. Якщо хук у вашому сервісі є критичним для налаштування або завершення роботи test runner, можна використати `SevereServiceError`, що експортується з пакета `webdriverio`, щоб зупинити runner.

```js
import { SevereServiceError } from 'webdriverio'

export default class CustomServiceLauncher {
    async onPrepare(config, capabilities) {
        // TODO: щось критичне для налаштування перед запуском усіх воркерів

        throw new SevereServiceError('Something went wrong.')
    }

    // користувацькі методи сервісу ...
}
```

У хуках `beforeTest` та `afterTest` помилка `SevereServiceError` провалює поточний тест, а не runner, який продовжує виконання з наступним тестом. Це стосується тестів Mocha та Jasmine, що виконуються в Node.js; з [browser runner](./Runner.md#browser-runner) помилка лише логується.

## Імпорт сервісу з модуля {#import-service-from-module}

Єдине, що тепер потрібно зробити, щоб використати цей сервіс, — призначити його властивості `services`.

Змініть ваш файл `wdio.conf.js`, щоб він виглядав так:

```js
import CustomService from './service/my.custom.service'

export const config = {
    // ...
    services: [
        /**
         * використання імпортованого класу сервісу
         */
        [CustomService, {
            someOption: true
        }],
        /**
         * використання абсолютного шляху до сервісу
         */
        ['/path/to/service.js', {
            someOption: true
        }]
    ],
    // ...
}
```

## Публікація сервісу в NPM {#publish-service-on-npm}

Щоб спільноті WebdriverIO було легше використовувати та знаходити сервіси, дотримуйтеся цих рекомендацій:

* Сервіси мають використовувати таку угоду про іменування: `wdio-*-service`
* Використовуйте ключові слова NPM: `wdio-plugin`, `wdio-service`
* Точка входу `main` має експортувати (`export`) екземпляр сервісу
* Приклади сервісів: [`@wdio/sauce-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-sauce-service)

Дотримання рекомендованого шаблону іменування дозволяє додавати сервіси за назвою:

```js
// Додати wdio-custom-service
export const config = {
    // ...
    services: ['custom'],
    // ...
}
```

### Додавання опублікованого сервісу до WDIO CLI та документації {#add-published-service-to-wdio-cli-and-docs}

Ми дуже цінуємо кожен новий плагін, який може допомогти іншим людям запускати кращі тести! Якщо ви створили такий плагін, будь ласка, розгляньте можливість додати його до нашого CLI та документації, щоб його було легше знайти.

Будь ласка, створіть pull request із такими змінами:

- додайте ваш сервіс до списку [підтримуваних сервісів](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L92-L128)) у модулі CLI
- доповніть [список сервісів](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/services.json), щоб додати вашу документацію на офіційну сторінку Webdriver.io