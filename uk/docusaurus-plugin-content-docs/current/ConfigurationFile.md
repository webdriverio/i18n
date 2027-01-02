---
id: configurationfile
title: Файл конфігурації
description: "Перегляньте анотований приклад wdio.conf.js, що містить усі підтримувані параметри testrunner, capabilities та хуки з поясненнями."
---

Файл конфігурації містить усю необхідну інформацію для запуску вашого набору тестів. Це модуль NodeJS, який експортує JSON.

Ось приклад конфігурації з усіма підтримуваними властивостями та додатковою інформацією:

```js
export const config = {

    // ==================================
    // Де мають запускатися ваші тести
    // ==================================
    //
    runner: 'local',
    //
    // =====================
    // Конфігурації сервера
    // =====================
    // Адреса хоста запущеного сервера Selenium. Ця інформація зазвичай не потрібна, оскільки
    // WebdriverIO автоматично підключається до localhost. Також, якщо ви використовуєте один із
    // підтримуваних хмарних сервісів, як-от Sauce Labs, Browserstack, Testing Bot або TestMu AI (раніше LambdaTest), вам також не
    // потрібно визначати інформацію про хост і порт (оскільки WebdriverIO може визначити її
    // з вашої інформації про користувача та ключ). Однак, якщо ви використовуєте приватний
    // бекенд Selenium, вам слід визначити тут `hostname`, `port` та `path`.
    //
    hostname: 'localhost',
    port: 4444,
    path: '/',
    // Протокол: http | https
    // protocol: 'http',
    //
    // =================
    // Постачальники сервісів
    // =================
    // WebdriverIO підтримує Sauce Labs, Browserstack, Testing Bot і TestMu AI (раніше LambdaTest). (Інші хмарні постачальники
    // також мають працювати.) Ці сервіси визначають конкретні значення `user` та `key` (або ключ доступу),
    // які ви повинні вказати тут, щоб підключитися до цих сервісів.
    //
    user: 'webdriverio',
    key:  'xxxxxxxxxxxxxxxx-xxxxxx-xxxxx-xxxxxxxxx',

    // Якщо ви запускаєте тести на Sauce Labs, ви можете вказати регіон, у якому хочете запускати тести,
    // за допомогою властивості `region`. Доступні короткі позначення регіонів: `us` (за замовчуванням) та `eu`.
    // Ці регіони використовуються для хмари віртуальних машин Sauce Labs та Sauce Labs Real Device Cloud.
    // Якщо ви не вкажете регіон, за замовчуванням використовується `us`.
    region: 'us',
    //
    // Sauce Labs надає [headless-рішення](https://saucelabs.com/products/web-testing/sauce-headless-testing),
    // яке дозволяє запускати тести Chrome і Firefox у headless-режимі.
    //
    headless: false,
    //
    // ==================
    // Вкажіть тестові файли
    // ==================
    // Визначте, які тестові специфікації мають запускатися. Шаблон вказується відносно директорії
    // файлу конфігурації, що запускається.
    //
    // Специфікації визначаються як масив файлів специфікацій (за бажанням із використанням шаблонів підстановки,
    // які будуть розгорнуті). Тест для кожного файлу специфікації буде запущено в окремому
    // робочому процесі. Щоб група файлів специфікацій запускалася в тому самому робочому
    // процесі, об'єднайте їх у масив усередині масиву specs.
    //
    // Шлях до файлів специфікацій буде визначено відносно директорії
    // файлу конфігурації, якщо він не є абсолютним.
    //
    specs: [
        'test/spec/**',
        ['group/spec/**']
    ],
    // Шаблони для виключення.
    exclude: [
        'test/spec/multibrowser/**',
        'test/spec/mobile/**'
    ],
    //
    // ============
    // Capabilities
    // ============
    // Визначте тут свої capabilities. WebdriverIO може запускати кілька capabilities одночасно.
    // Залежно від кількості capabilities, WebdriverIO запускає кілька тестових
    // сесій. У межах ваших `capabilities` ви можете перевизначити, які файли запускаються, за допомогою
    // `wdio:specs` та `wdio:exclude`, щоб згрупувати певні специфікації для певної capability.
    //
    // Спочатку ви можете визначити, скільки екземплярів має бути запущено одночасно. Скажімо,
    // у вас є 3 різні capabilities (Chrome, Firefox і Safari), і ви
    // встановили `maxInstances` у значення 1. wdio створить 3 процеси.
    //
    // Отже, якщо у вас є 10 файлів специфікацій і ви встановили `maxInstances` у значення 10, усі файли специфікацій
    // будуть протестовані одночасно, і буде створено 30 процесів.
    //
    // Ця властивість визначає, скільки capabilities з одного тесту мають запускати тести.
    //
    maxInstances: 10,
    //
    // Або встановіть обмеження для запуску тестів із певною capability.
    maxInstancesPerCapability: 10,
    //
    // Вставляє глобальні змінні WebdriverIO (наприклад, `browser`, `$` та `$$`) у глобальне середовище.
    // Якщо встановити значення `false`, вам слід імпортувати їх із `@wdio/globals`. Примітка: WebdriverIO не
    // обробляє впровадження глобальних змінних, специфічних для тестового фреймворку.
    //
    injectGlobals: true,
    //
    // Якщо у вас виникають труднощі зі збиранням усіх важливих capabilities разом, перегляньте
    // конфігуратор платформи Sauce Labs - чудовий інструмент для налаштування ваших capabilities:
    // https://docs.saucelabs.com/basics/platform-configurator
    //
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
        // для запуску chrome у headless-режимі потрібні такі прапорці
        // (див. https://developers.google.com/web/updates/2017/04/headless-chrome)
        // args: ['--headless', '--disable-gpu'],
        }
        //
        // Параметр для ігнорування деяких або всіх прапорців за замовчуванням
        // - якщо значення true: ігнорувати всі 'прапорці за замовчуванням' DevTools та 'аргументи за замовчуванням' Puppeteer
        // - якщо значення є масивом: DevTools фільтрує вказані аргументи за замовчуванням
        // 'wdio:devtoolsOptions': {
        //    ignoreDefaultArgs: true,
        //    ignoreDefaultArgs: ['--disable-sync', '--disable-extensions'],
        // }
    }, {
        // maxInstances можна перевизначити для кожної capability. Тож якщо у вас є внутрішній Selenium
        // grid лише з 5 доступними екземплярами firefox, ви можете переконатися, що одночасно
        // запускається не більше 5 екземплярів.
        'wdio:maxInstances': 5,
        browserName: 'firefox',
        'wdio:specs': [
            'test/ffOnly/*'
        ],
        'moz:firefoxOptions': {
          // прапорець для активації headless-режиму Firefox (див. https://github.com/mozilla/geckodriver/blob/master/README.md#firefox-capabilities для детальнішої інформації про moz:firefoxOptions)
          // args: ['-headless']
        },
        // Якщо вказано outputDir, WebdriverIO може збирати логи сесії драйвера
        // можна налаштувати, які logTypes виключити.
        // excludeDriverLogs: ['*'], // передайте '*', щоб виключити всі логи сесії драйвера
        excludeDriverLogs: ['bugreport', 'server'],
        //
        // Параметр для ігнорування деяких або всіх аргументів Puppeteer за замовчуванням
        // ignoreDefaultArgs: ['-foreground'], // встановіть значення true, щоб ігнорувати всі аргументи за замовчуванням
    }],
    //
    // Додатковий список аргументів node для використання під час запуску дочірніх процесів
    execArgv: [],
    //
    // ===================
    // Конфігурації тестів
    // ===================
    // Визначте тут усі параметри, що стосуються екземпляра WebdriverIO
    //
    // Рівень детальності логування: trace | debug | info | warn | error | silent
    logLevel: 'info',
    //
    // Встановіть конкретні рівні логування для кожного логера
    // використовуйте рівень 'silent', щоб вимкнути логер
    logLevels: {
        webdriver: 'info',
        '@wdio/appium-service': 'info'
    },
    //
    // Встановіть директорію для зберігання всіх логів
    outputDir: __dirname,
    //
    // Якщо ви хочете запускати тести лише доти, доки не впаде певна кількість тестів, використовуйте
    // bail (за замовчуванням 0 - не зупинятися, запускати всі тести).
    bail: 0,
    //
    // Зупинити запуск тестів, якщо він триває довше за вказану кількість мілісекунд, рахуючи від початку
    // першого файлу специфікації. Файли специфікацій, що виконуються, завершуються, а хуки onComplete все одно виконуються, тож
    // репортери можуть записати свої результати до того, як, наприклад, тайм-аут CI-завдання завершить процес
    // (за замовчуванням 0 - без обмежень).
    globalTimeout: 0,
    //
    // Встановіть базовий URL, щоб скоротити виклики команди `url()`. Якщо ваш параметр `url` починається
    // з `/`, до нього додається `baseUrl` без частини шляху з `baseUrl`.
    //
    // Якщо ваш параметр `url` починається без схеми або `/` (наприклад, `some/path`), `baseUrl`
    // додається безпосередньо на початок.
    baseUrl: 'http://localhost:8080',
    //
    // Тайм-аут за замовчуванням для всіх команд waitForXXX.
    waitforTimeout: 1000,
    //
    // Додайте файли для відстеження (наприклад, код застосунку або page objects) під час запуску команди `wdio`
    // з прапорцем `--watch`. Підтримуються glob-шаблони.
    filesToWatch: [
        // наприклад, перезапускати тести, якщо я змінюю код свого застосунку
        // './app/**/*.js'
    ],
    //
    // Фреймворк, з яким ви хочете запускати свої специфікації.
    // Підтримуються такі: 'mocha', 'jasmine', 'cucumber' та 'vitest'
    // Див. також: https://webdriver.io/docs/frameworks.html
    //
    // Переконайтеся, що перед запуском будь-яких тестів у вас встановлено пакет адаптера wdio для конкретного фреймворку.
    framework: 'mocha',
    //
    // Кількість повторних спроб для всього файлу специфікації, якщо він падає повністю
    specFileRetries: 1,
    // Затримка в секундах між повторними спробами файлу специфікації
    specFileRetriesDelay: 0,
    // Чи мають повторні спроби файлів специфікацій виконуватися негайно, чи відкладатися в кінець черги
    specFileRetriesDeferred: false,
    //
    // Тестовий репортер для stdout.
    // Єдиний підтримуваний за замовчуванням - 'dot'
    // Див. також: https://webdriver.io/docs/dot-reporter.html , і натисніть "Reporters" у лівій колонці
    reporters: [
        'dot',
        ['allure', {
            //
            // Якщо ви використовуєте репортер "allure", вам слід визначити директорію, де
            // WebdriverIO має зберігати всі звіти allure.
            outputDir: './'
        }]
    ],
    //
    // Параметри, що передаються в Mocha.
    // Повний список див. на: http://mochajs.org
    mochaOpts: {
        ui: 'bdd'
    },
    //
    // Параметри, що передаються в Jasmine.
    // Див. також: https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-jasmine-framework#jasmineopts-options
    jasmineOpts: {
        //
        // Тайм-аут Jasmine за замовчуванням
        defaultTimeoutInterval: 5000,
        //
        // Фреймворк Jasmine дозволяє перехоплювати кожне твердження, щоб логувати стан застосунку
        // або вебсайту залежно від результату. Наприклад, дуже зручно робити знімок екрана щоразу,
        // коли твердження не виконується.
        expectationResultHandler: function(passed, assertion) {
            // зробіть щось
        },
        //
        // Використовуйте специфічну для Jasmine функціональність grep
        grep: null,
        invertGrep: null
    },
    //
    // Якщо ви використовуєте Cucumber, вам потрібно вказати, де розташовані ваші визначення кроків.
    // Див. також: https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options
    cucumberOpts: {
        require: [],        // <string[]> (файл/директорія) підключити файли перед виконанням features
        backtrace: false,   // <boolean> показувати повний backtrace для помилок
        compiler: [],       // <string[]> ("extension:module") підключати файли з вказаним EXTENSION після підключення MODULE (можна повторювати)
        dryRun: false,      // <boolean> викликати форматери без виконання кроків
        failFast: false,    // <boolean> перервати запуск при першій помилці
        snippets: true,     // <boolean> приховати фрагменти визначень кроків для незавершених кроків
        source: true,       // <boolean> приховати URI джерел
        strict: true,       // <boolean> завершити запуск невдачею при незавершеному кроці
        tags: '',           // <string> (вираз) виконувати лише features або сценарії з тегами, що відповідають виразу
        timeout: 60000,     // <number> тайм-аут для визначень кроків
        ignoreUndefinedDefinitions: false, // <boolean> Увімкніть цю конфігурацію, щоб розглядати невизначені визначення як попередження.
        scenarioLevelReporter: false // Увімкніть це, щоб webdriver.io поводився так, ніби тестами є сценарії, а не кроки.
    },
    // Вкажіть власний шлях до tsconfig - WDIO використовує `tsx` для компіляції файлів TypeScript
    // Ваш TSConfig автоматично визначається з поточної робочої директорії,
    // але ви можете вказати власний шлях тут або встановивши змінну середовища TSX_TSCONFIG_PATH
    // Див. документацію `tsx`: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path
    //
    // Примітка: Це налаштування буде перевизначено змінною середовища TSX_TSCONFIG_PATH та/або аргументом cli --tsConfigPath, якщо їх вказано.
    // Це налаштування буде проігноровано, якщо node не може розібрати ваш файл wdio.conf.ts без допомоги tsx, наприклад, якщо у вас
    // налаштовано псевдоніми шляхів у tsconfig.json і ви використовуєте ці псевдоніми шляхів у своєму файлі wdio.config.ts.
    // Використовуйте це лише якщо ви використовуєте файл конфігурації .js або ваш файл конфігурації .ts є валідним JavaScript.
    tsConfigPath: 'path/to/tsconfig.json',
    //
    // =====
    // Хуки
    // =====
    // WebdriverIO надає кілька хуків, які ви можете використовувати для втручання в процес тестування, щоб покращити
    // його та побудувати навколо нього сервіси. Ви можете застосувати до нього одну функцію або масив
    // методів. Якщо один із них повертає promise, WebdriverIO чекатиме, доки цей promise не буде
    // виконано, щоб продовжити.
    //
    /**
     * Виконується один раз перед запуском усіх робочих процесів.
     * @param {object} config об'єкт конфігурації wdio
     * @param {Array.<Object>} capabilities список деталей capabilities
     */
    onPrepare: function (config, capabilities) {
    },
    /**
     * Виконується перед створенням робочого процесу і може використовуватися для ініціалізації конкретного сервісу
     * для цього робочого процесу, а також для асинхронної зміни середовищ виконання.
     * @param  {string} cid      ідентифікатор capability (наприклад, 0-0)
     * @param  {object} caps     об'єкт, що містить capabilities для сесії, яка буде створена в робочому процесі
     * @param  {object} specs    специфікації, що запускатимуться в робочому процесі
     * @param  {object} args     об'єкт, який буде об'єднано з основною конфігурацією після ініціалізації робочого процесу
     * @param  {object} execArgv список рядкових аргументів, що передаються робочому процесу
     */
    onWorkerStart: function (cid, caps, specs, args, execArgv) {
    },
    /**
     * Виконується після завершення робочого процесу.
     * @param  {string} cid      ідентифікатор capability (наприклад, 0-0)
     * @param  {number} exitCode 0 - успіх, 1 - невдача
     * @param  {object} specs    специфікації, що запускатимуться в робочому процесі
     * @param  {number} retries  кількість використаних повторних спроб
     */
    onWorkerEnd: function (cid, exitCode, specs, retries) {
    },
    /**
     * Виконується перед ініціалізацією сесії webdriver і тестового фреймворку. Дозволяє
     * змінювати конфігурації залежно від capability або специфікації.
     * @param {object} config об'єкт конфігурації wdio
     * @param {Array.<Object>} capabilities список деталей capabilities
     * @param {Array.<String>} specs Список шляхів до файлів специфікацій, які мають бути запущені
     */
    beforeSession: function (config, capabilities, specs) {
    },
    /**
     * Виконується перед початком виконання тестів. На цьому етапі ви маєте доступ до всіх глобальних
     * змінних, як-от `browser`. Це ідеальне місце для визначення власних команд.
     * @param {Array.<Object>} capabilities список деталей capabilities
     * @param {Array.<String>} specs        Список шляхів до файлів специфікацій, які мають бути запущені
     * @param {object}         browser      екземпляр створеної сесії браузера/пристрою
     */
    before: function (capabilities, specs, browser) {
    },
    /**
     * Виконується перед початком набору тестів (лише в Mocha/Jasmine).
     * @param {object} suite деталі набору тестів
     */
    beforeSuite: function (suite) {
    },
    /**
     * Цей хук виконується _перед_ початком кожного хука в межах набору тестів.
     * (Наприклад, він виконується перед викликом `before`, `beforeEach`, `after`, `afterEach` у Mocha.). У Cucumber `context` є об'єктом World.
     *
     */
    beforeHook: function (test, context, hookName) {
    },
    /**
     * Хук, що виконується _після_ завершення кожного хука в межах набору тестів.
     * (Наприклад, він виконується після виклику `before`, `beforeEach`, `after`, `afterEach` у Mocha.). У Cucumber `context` є об'єктом World.
     */
    afterHook: function (test, context, { error, result, duration, passed, retries }, hookName) {
    },
    /**
     * Функція, що виконується перед тестом (лише в Mocha, Jasmine та Vitest)
     * @param {object} test    об'єкт тесту
     * @param {object} context об'єкт області видимості, з яким виконувався тест
     */
    beforeTest: function (test, context) {
    },
    /**
     * Виконується перед виконанням команди WebdriverIO.
     * @param {string} commandName назва команди хука
     * @param {Array} args аргументи, які отримала б команда
     */
    beforeCommand: function (commandName, args) {
    },
    /**
     * Виконується після виконання команди WebdriverIO
     * @param {string} commandName назва команди хука
     * @param {Array} args аргументи, які отримала б команда
     * @param {*} result результат команди
     * @param {Error} error об'єкт помилки, якщо є
     */
    afterCommand: function (commandName, args, result, error) {
    },
    /**
     * Функція, що виконується після тесту (лише в Mocha, Jasmine та Vitest)
     * @param {object}  test             об'єкт тесту
     * @param {object}  context          об'єкт області видимості, з яким виконувався тест
     * @param {Error}   result.error     об'єкт помилки у разі невдачі тесту, інакше `undefined`
     * @param {*}       result.result    об'єкт, що повертається функцією тесту
     * @param {number}  result.duration  тривалість тесту
     * @param {boolean} result.passed    true, якщо тест пройдено, інакше false
     * @param {object}  result.retries   інформація про повторні спроби специфікації, наприклад `{ attempts: 0, limit: 0 }`
     */
    afterTest: function (test, context, { error, result, duration, passed, retries }) {
    },
    /**
     * Хук, що виконується після завершення набору тестів (лише в Mocha/Jasmine).
     * @param {object} suite деталі набору тестів
     */
    afterSuite: function (suite) {
    },
    /**
     * Виконується після завершення всіх тестів. Ви все ще маєте доступ до всіх глобальних змінних
     * з тесту.
     * @param {number} result 0 - тест пройдено, 1 - тест не пройдено
     * @param {Array.<Object>} capabilities список деталей capabilities
     * @param {Array.<String>} specs Список шляхів до файлів специфікацій, які було запущено
     */
    after: function (result, capabilities, specs) {
    },
    /**
     * Виконується одразу після завершення сесії webdriver.
     * @param {object} config об'єкт конфігурації wdio
     * @param {Array.<Object>} capabilities список деталей capabilities
     * @param {Array.<String>} specs Список шляхів до файлів специфікацій, які було запущено
     */
    afterSession: function (config, capabilities, specs) {
    },
    /**
     * Виконується після завершення роботи всіх робочих процесів, коли процес ось-ось завершиться.
     * Помилка, викинута в хуку `onComplete`, призведе до невдачі запуску тестів.
     * @param {object} exitCode 0 - успіх, 1 - невдача
     * @param {object} config об'єкт конфігурації wdio
     * @param {Array.<Object>} capabilities список деталей capabilities
     * @param {<Object>} results об'єкт, що містить результати тестів
     */
    onComplete: function (exitCode, config, capabilities, results) {
    },
    /**
    * Виконується, коли відбувається оновлення.
    * @param {string} oldSessionId ідентифікатор старої сесії
    * @param {string} newSessionId ідентифікатор нової сесії
    */
    onReload: function(oldSessionId, newSessionId) {
    },
    /**
     * Хуки Cucumber
     *
     * Виконується перед Cucumber Feature.
     * @param {string}                   uri      шлях до файлу feature
     * @param {GherkinDocument.IFeature} feature  об'єкт Cucumber feature
     */
    beforeFeature: function (uri, feature) {
    },
    /**
     *
     * Виконується перед Cucumber Scenario.
     * @param {ITestCaseHookParameter} world    об'єкт world, що містить інформацію про pickle та крок тесту
     * @param {object}                 context  об'єкт Cucumber World
     */
    beforeScenario: function (world, context) {
    },
    /**
     *
     * Виконується перед Cucumber Step.
     * @param {Pickle.IPickleStep} step     дані кроку
     * @param {IPickle}            scenario pickle сценарію
     * @param {object}             context  об'єкт Cucumber World
     */
    beforeStep: function (step, scenario, context) {
    },
    /**
     *
     * Виконується після Cucumber Step.
     * @param {Pickle.IPickleStep} step             дані кроку
     * @param {IPickle}            scenario         pickle сценарію
     * @param {object}             result           об'єкт результатів, що містить результати сценарію
     * @param {boolean}            result.passed    true, якщо сценарій пройдено
     * @param {string}             result.error     стек помилки, якщо сценарій не пройдено
     * @param {number}             result.duration  тривалість сценарію в мілісекундах
     * @param {object}             context          об'єкт Cucumber World
     */
    afterStep: function (step, scenario, result, context) {
    },
    /**
     *
     * Виконується після Cucumber Scenario.
     * @param {ITestCaseHookParameter} world            об'єкт world, що містить інформацію про pickle та крок тесту
     * @param {object}                 result           об'єкт результатів, що містить результати сценарію `{passed: boolean, error: string, duration: number}`
     * @param {boolean}                result.passed    true, якщо сценарій пройдено
     * @param {string}                 result.error     стек помилки, якщо сценарій не пройдено
     * @param {number}                 result.duration  тривалість сценарію в мілісекундах
     * @param {object}                 context          об'єкт Cucumber World
     */
    afterScenario: function (world, result, context) {
    },
    /**
     *
     * Виконується після Cucumber Feature.
     * @param {string}                   uri      шлях до файлу feature
     * @param {GherkinDocument.IFeature} feature  об'єкт Cucumber feature
     */
    afterFeature: function (uri, feature) {
    },
    /**
     * Виконується перед тим, як бібліотека тверджень WebdriverIO виконає твердження.
     * @param {object} params                 інформація про твердження
     * @param {string} params.matcherName     назва матчера, який викликав тест (для псевдоніма - назва псевдоніма)
     * @param {*}      params.expectedValue   значення, що передається в матчер
     * @param {object} params.options         параметри твердження
     */
    beforeAssertion: function (params) {
    },
    /**
     * Виконується після того, як бібліотека тверджень WebdriverIO виконає твердження.
     * @param {object} params                 інформація про твердження, така сама, як у `beforeAssertion`
     * @param {object} params.result          результат матчера з `pass` (boolean) та `message()`.
     *                                        `pass` має значення true, коли значення збігається, також із `.not`
     */
    afterAssertion: function (params) {
    }
}
```

Ви також можете знайти файл з усіма можливими параметрами та варіантами в [папці з прикладами](https://github.com/webdriverio/webdriverio/blob/main/examples/wdio.conf.js).