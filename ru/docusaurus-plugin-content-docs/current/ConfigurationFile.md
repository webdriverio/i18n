---
id: configurationfile
title: Файл конфигурации
description: "Аннотированный пример wdio.conf.js со всеми поддерживаемыми опциями тестраннера, capabilities и хуками с пояснениями."
---

Файл конфигурации содержит всю необходимую информацию для запуска вашего набора тестов. Это модуль NodeJS, который экспортирует JSON.

Ниже приведён пример конфигурации со всеми поддерживаемыми свойствами и дополнительной информацией:

```js
export const config = {

    // ==================================
    // Где должны запускаться ваши тесты
    // ==================================
    //
    runner: 'local',
    //
    // =====================
    // Конфигурация сервера
    // =====================
    // Адрес хоста запущенного сервера Selenium. Обычно эта информация не нужна, так как
    // WebdriverIO автоматически подключается к localhost. Также, если вы используете один из
    // поддерживаемых облачных сервисов, таких как Sauce Labs, Browserstack, Testing Bot или TestMu AI (ранее LambdaTest), вам также
    // не нужно указывать хост и порт (поскольку WebdriverIO может определить их
    // по вашим данным user и key). Однако если вы используете приватный бэкенд
    // Selenium, вам следует указать здесь `hostname`, `port` и `path`.
    //
    hostname: 'localhost',
    port: 4444,
    path: '/',
    // Протокол: http | https
    // protocol: 'http',
    //
    // =================
    // Облачные провайдеры
    // =================
    // WebdriverIO поддерживает Sauce Labs, Browserstack, Testing Bot и TestMu AI (ранее LambdaTest). (Другие облачные провайдеры
    // тоже должны работать.) Эти сервисы определяют специфичные значения `user` и `key` (или ключ доступа),
    // которые необходимо указать здесь для подключения к этим сервисам.
    //
    user: 'webdriverio',
    key:  'xxxxxxxxxxxxxxxx-xxxxxx-xxxxx-xxxxxxxxx',

    // Если вы запускаете тесты в Sauce Labs, вы можете указать регион, в котором будут выполняться тесты,
    // с помощью свойства `region`. Доступные краткие обозначения регионов: `us` (по умолчанию) и `eu`.
    // Эти регионы используются для облака виртуальных машин Sauce Labs и облака реальных устройств Sauce Labs.
    // Если регион не указан, по умолчанию используется `us`.
    region: 'us',
    //
    // Sauce Labs предоставляет [headless-решение](https://saucelabs.com/products/web-testing/sauce-headless-testing),
    // которое позволяет запускать тесты Chrome и Firefox в headless-режиме.
    //
    headless: false,
    //
    // ==================
    // Указание тестовых файлов
    // ==================
    // Определите, какие тестовые спецификации должны запускаться. Шаблон указывается относительно директории
    // запускаемого файла конфигурации.
    //
    // Спецификации задаются в виде массива файлов (при необходимости с использованием подстановочных
    // знаков, которые будут раскрыты). Тесты из каждого файла спецификации будут запущены в отдельном
    // рабочем процессе. Чтобы группа файлов спецификаций выполнялась в одном рабочем
    // процессе, заключите их в массив внутри массива specs.
    //
    // Путь к файлам спецификаций разрешается относительно директории
    // файла конфигурации, если он не является абсолютным.
    //
    specs: [
        'test/spec/**',
        ['group/spec/**']
    ],
    // Шаблоны для исключения.
    exclude: [
        'test/spec/multibrowser/**',
        'test/spec/mobile/**'
    ],
    //
    // ============
    // Capabilities
    // ============
    // Определите здесь свои capabilities. WebdriverIO может запускать несколько capabilities
    // одновременно. В зависимости от количества capabilities WebdriverIO запускает несколько тестовых
    // сессий. Внутри `capabilities` вы можете переопределить, какие файлы запускаются, с помощью
    // `wdio:specs` и `wdio:exclude`, чтобы привязать определённые спецификации к определённой capability.
    //
    // Во-первых, вы можете указать, сколько экземпляров должно запускаться одновременно. Допустим,
    // у вас есть 3 разные capabilities (Chrome, Firefox и Safari) и вы
    // установили `maxInstances` равным 1. wdio запустит 3 процесса.
    //
    // Следовательно, если у вас 10 файлов спецификаций и вы установили `maxInstances` равным 10, все файлы спецификаций
    // будут тестироваться одновременно, и будет запущено 30 процессов.
    //
    // Это свойство определяет, сколько capabilities из одного и того же теста должны запускать тесты.
    //
    maxInstances: 10,
    //
    // Или установите ограничение на запуск тестов с определённой capability.
    maxInstancesPerCapability: 10,
    //
    // Добавляет глобальные переменные WebdriverIO (например, `browser`, `$` и `$$`) в глобальное окружение.
    // Если установлено значение `false`, следует импортировать их из `@wdio/globals`. Примечание: WebdriverIO не
    // занимается внедрением глобальных переменных, специфичных для тестового фреймворка.
    //
    injectGlobals: true,
    //
    // Если у вас возникают трудности с подбором всех важных capabilities, воспользуйтесь
    // конфигуратором платформ Sauce Labs — отличным инструментом для настройки capabilities:
    // https://docs.saucelabs.com/basics/platform-configurator
    //
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
        // для запуска chrome в headless-режиме необходимы следующие флаги
        // (см. https://developers.google.com/web/updates/2017/04/headless-chrome)
        // args: ['--headless', '--disable-gpu'],
        }
        //
        // Параметр для игнорирования некоторых или всех флагов по умолчанию
        // - если значение true: игнорировать все 'флаги по умолчанию' DevTools и 'аргументы по умолчанию' Puppeteer
        // - если значение — массив: DevTools отфильтрует указанные аргументы по умолчанию
        // 'wdio:devtoolsOptions': {
        //    ignoreDefaultArgs: true,
        //    ignoreDefaultArgs: ['--disable-sync', '--disable-extensions'],
        // }
    }, {
        // maxInstances можно переопределить для каждой capability. Так, если у вас есть собственный Selenium
        // grid, в котором доступно только 5 экземпляров firefox, вы можете гарантировать, что одновременно
        // будет запущено не более 5 экземпляров.
        'wdio:maxInstances': 5,
        browserName: 'firefox',
        'wdio:specs': [
            'test/ffOnly/*'
        ],
        'moz:firefoxOptions': {
          // флаг для включения headless-режима Firefox (подробнее о moz:firefoxOptions см. https://github.com/mozilla/geckodriver/blob/master/README.md#firefox-capabilities)
          // args: ['-headless']
        },
        // Если указан outputDir, WebdriverIO может сохранять логи сессии драйвера;
        // можно настроить, какие logTypes исключить.
        // excludeDriverLogs: ['*'], // передайте '*', чтобы исключить все логи сессии драйвера
        excludeDriverLogs: ['bugreport', 'server'],
        //
        // Параметр для игнорирования некоторых или всех аргументов Puppeteer по умолчанию
        // ignoreDefaultArgs: ['-foreground'], // установите значение true, чтобы игнорировать все аргументы по умолчанию
    }],
    //
    // Дополнительный список аргументов node, используемых при запуске дочерних процессов
    execArgv: [],
    //
    // ===================
    // Конфигурация тестов
    // ===================
    // Определите здесь все параметры, относящиеся к экземпляру WebdriverIO
    //
    // Уровень детализации логирования: trace | debug | info | warn | error | silent
    logLevel: 'info',
    //
    // Установка отдельных уровней логирования для каждого логгера
    // используйте уровень 'silent', чтобы отключить логгер
    logLevels: {
        webdriver: 'info',
        '@wdio/appium-service': 'info'
    },
    //
    // Директория для хранения всех логов
    outputDir: __dirname,
    //
    // Если вы хотите выполнять тесты только до тех пор, пока не упадёт определённое количество тестов, используйте
    // bail (по умолчанию 0 — не прерывать, выполнять все тесты).
    bail: 0,
    //
    // Остановить прогон тестов, если он длится дольше указанного количества миллисекунд, считая от начала
    // первого файла спецификации. Выполняющиеся файлы спецификаций завершаются, а хуки onComplete всё равно выполняются, так что
    // репортеры могут записать свои результаты до того, как, например, таймаут CI-задачи завершит процесс
    // (по умолчанию 0 — без ограничения).
    globalTimeout: 0,
    //
    // Установите базовый URL, чтобы сократить вызовы команды `url()`. Если ваш параметр `url` начинается
    // с `/`, то к нему добавляется `baseUrl` без учёта части пути из `baseUrl`.
    //
    // Если ваш параметр `url` начинается без схемы или `/` (например, `some/path`), то `baseUrl`
    // добавляется к нему напрямую.
    baseUrl: 'http://localhost:8080',
    //
    // Таймаут по умолчанию для всех команд waitForXXX.
    waitforTimeout: 1000,
    //
    // Добавьте файлы для отслеживания (например, код приложения или page objects) при запуске команды `wdio`
    // с флагом `--watch`. Поддерживаются glob-шаблоны.
    filesToWatch: [
        // например, перезапускать тесты при изменении кода приложения
        // './app/**/*.js'
    ],
    //
    // Фреймворк, с помощью которого вы хотите запускать спецификации.
    // Поддерживаются: 'mocha', 'jasmine', 'cucumber' и 'vitest'
    // См. также: https://webdriver.io/docs/frameworks.html
    //
    // Перед запуском тестов убедитесь, что у вас установлен пакет адаптера wdio для соответствующего фреймворка.
    framework: 'mocha',
    //
    // Количество повторных запусков всего файла спецификации, если он падает целиком
    specFileRetries: 1,
    // Задержка в секундах между попытками повторного запуска файла спецификации
    specFileRetriesDelay: 0,
    // Должны ли повторные запуски файлов спецификаций выполняться немедленно или откладываться в конец очереди
    specFileRetriesDeferred: false,
    //
    // Репортер тестов для stdout.
    // По умолчанию поддерживается только 'dot'
    // См. также: https://webdriver.io/docs/dot-reporter.html и нажмите "Reporters" в левой колонке
    reporters: [
        'dot',
        ['allure', {
            //
            // Если вы используете репортер "allure", необходимо указать директорию, в которую
            // WebdriverIO должен сохранять все отчёты allure.
            outputDir: './'
        }]
    ],
    //
    // Параметры, передаваемые в Mocha.
    // Полный список см. на: http://mochajs.org
    mochaOpts: {
        ui: 'bdd'
    },
    //
    // Параметры, передаваемые в Jasmine.
    // См. также: https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-jasmine-framework#jasmineopts-options
    jasmineOpts: {
        //
        // Таймаут Jasmine по умолчанию
        defaultTimeoutInterval: 5000,
        //
        // Фреймворк Jasmine позволяет перехватывать каждую проверку, чтобы логировать состояние приложения
        // или веб-сайта в зависимости от результата. Например, очень удобно делать скриншот каждый раз,
        // когда проверка не проходит.
        expectationResultHandler: function(passed, assertion) {
            // что-то сделать
        },
        //
        // Использование специфичной для Jasmine функциональности grep
        grep: null,
        invertGrep: null
    },
    //
    // Если вы используете Cucumber, необходимо указать, где находятся ваши определения шагов.
    // См. также: https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options
    cucumberOpts: {
        require: [],        // <string[]> (файл/директория) подключить файлы перед выполнением фич
        backtrace: false,   // <boolean> показывать полный backtrace для ошибок
        compiler: [],       // <string[]> ("extension:module") подключать файлы с указанным РАСШИРЕНИЕМ после подключения МОДУЛЯ (можно повторять)
        dryRun: false,      // <boolean> вызвать форматтеры без выполнения шагов
        failFast: false,    // <boolean> прервать прогон при первой ошибке
        snippets: true,     // <boolean> скрыть сниппеты определений шагов для ожидающих шагов
        source: true,       // <boolean> скрыть URI исходников
        strict: true,       // <boolean> завершить прогон с ошибкой при наличии ожидающего шага
        tags: '',           // <string> (выражение) выполнять только фичи или сценарии с тегами, соответствующими выражению
        timeout: 60000,     // <number> таймаут для определений шагов
        ignoreUndefinedDefinitions: false, // <boolean> Включите эту настройку, чтобы считать неопределённые определения предупреждениями.
        scenarioLevelReporter: false // Включите, чтобы webdriver.io считал тестами сценарии, а не шаги.
    },
    // Укажите собственный путь к tsconfig — WDIO использует `tsx` для компиляции файлов TypeScript
    // Ваш TSConfig автоматически определяется из текущей рабочей директории,
    // но вы можете указать собственный путь здесь или через переменную окружения TSX_TSCONFIG_PATH
    // См. документацию `tsx`: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path
    //
    // Примечание: эта настройка будет переопределена переменной окружения TSX_TSCONFIG_PATH и/или аргументом cli --tsConfigPath, если они указаны.
    // Эта настройка будет проигнорирована, если node не может разобрать ваш файл wdio.conf.ts без помощи tsx, например, если у вас
    // настроены алиасы путей в tsconfig.json и вы используете эти алиасы в файле wdio.config.ts.
    // Используйте эту настройку только если у вас файл конфигурации .js или ваш файл конфигурации .ts является валидным JavaScript.
    tsConfigPath: 'path/to/tsconfig.json',
    //
    // =====
    // Хуки
    // =====
    // WebdriverIO предоставляет несколько хуков, которые можно использовать для вмешательства в процесс тестирования, чтобы расширить
    // его и построить вокруг него сервисы. Можно передать как одну функцию, так и массив
    // методов. Если один из них возвращает promise, WebdriverIO будет ждать, пока этот promise
    // не будет выполнен, прежде чем продолжить.
    //
    /**
     * Выполняется один раз перед запуском всех воркеров.
     * @param {object} config объект конфигурации wdio
     * @param {Array.<Object>} capabilities список сведений о capabilities
     */
    onPrepare: function (config, capabilities) {
    },
    /**
     * Выполняется перед созданием рабочего процесса и может использоваться для инициализации определённого сервиса
     * для этого воркера, а также для асинхронного изменения среды выполнения.
     * @param  {string} cid      идентификатор capability (например, 0-0)
     * @param  {object} caps     объект, содержащий capabilities для сессии, которая будет создана в воркере
     * @param  {object} specs    спецификации, которые будут выполняться в рабочем процессе
     * @param  {object} args     объект, который будет объединён с основной конфигурацией после инициализации воркера
     * @param  {object} execArgv список строковых аргументов, передаваемых рабочему процессу
     */
    onWorkerStart: function (cid, caps, specs, args, execArgv) {
    },
    /**
     * Выполняется после завершения рабочего процесса.
     * @param  {string} cid      идентификатор capability (например, 0-0)
     * @param  {number} exitCode 0 - успех, 1 - ошибка
     * @param  {object} specs    спецификации, которые будут выполняться в рабочем процессе
     * @param  {number} retries  количество использованных повторных попыток
     */
    onWorkerEnd: function (cid, exitCode, specs, retries) {
    },
    /**
     * Выполняется перед инициализацией сессии webdriver и тестового фреймворка. Позволяет
     * изменять конфигурацию в зависимости от capability или спецификации.
     * @param {object} config объект конфигурации wdio
     * @param {Array.<Object>} capabilities список сведений о capabilities
     * @param {Array.<String>} specs список путей к файлам спецификаций, которые будут выполнены
     */
    beforeSession: function (config, capabilities, specs) {
    },
    /**
     * Выполняется перед началом выполнения тестов. На этом этапе у вас есть доступ ко всем глобальным
     * переменным, например `browser`. Это идеальное место для определения пользовательских команд.
     * @param {Array.<Object>} capabilities список сведений о capabilities
     * @param {Array.<String>} specs        список путей к файлам спецификаций, которые будут выполнены
     * @param {object}         browser      экземпляр созданной сессии браузера/устройства
     */
    before: function (capabilities, specs, browser) {
    },
    /**
     * Выполняется перед началом набора тестов (только в Mocha/Jasmine).
     * @param {object} suite сведения о наборе тестов
     */
    beforeSuite: function (suite) {
    },
    /**
     * Этот хук выполняется _перед_ запуском каждого хука внутри набора тестов.
     * (Например, он выполняется перед вызовом `before`, `beforeEach`, `after`, `afterEach` в Mocha.) В Cucumber `context` — это объект World.
     *
     */
    beforeHook: function (test, context, hookName) {
    },
    /**
     * Хук, который выполняется _после_ завершения каждого хука внутри набора тестов.
     * (Например, он выполняется после вызова `before`, `beforeEach`, `after`, `afterEach` в Mocha.) В Cucumber `context` — это объект World.
     */
    afterHook: function (test, context, { error, result, duration, passed, retries }, hookName) {
    },
    /**
     * Функция, выполняемая перед тестом (только в Mocha, Jasmine и Vitest)
     * @param {object} test    объект теста
     * @param {object} context объект области видимости, в которой выполнялся тест
     */
    beforeTest: function (test, context) {
    },
    /**
     * Выполняется перед выполнением команды WebdriverIO.
     * @param {string} commandName имя команды хука
     * @param {Array} args аргументы, которые получит команда
     */
    beforeCommand: function (commandName, args) {
    },
    /**
     * Выполняется после выполнения команды WebdriverIO
     * @param {string} commandName имя команды хука
     * @param {Array} args аргументы, которые получит команда
     * @param {*} result результат команды
     * @param {Error} error объект ошибки, если она есть
     */
    afterCommand: function (commandName, args, result, error) {
    },
    /**
     * Функция, выполняемая после теста (только в Mocha, Jasmine и Vitest)
     * @param {object}  test             объект теста
     * @param {object}  context          объект области видимости, в которой выполнялся тест
     * @param {Error}   result.error     объект ошибки, если тест не прошёл, иначе `undefined`
     * @param {*}       result.result    возвращаемый объект тестовой функции
     * @param {number}  result.duration  длительность теста
     * @param {boolean} result.passed    true, если тест прошёл, иначе false
     * @param {object}  result.retries   информация о повторных запусках спецификации, например `{ attempts: 0, limit: 0 }`
     */
    afterTest: function (test, context, { error, result, duration, passed, retries }) {
    },
    /**
     * Хук, который выполняется после завершения набора тестов (только в Mocha/Jasmine).
     * @param {object} suite сведения о наборе тестов
     */
    afterSuite: function (suite) {
    },
    /**
     * Выполняется после завершения всех тестов. У вас по-прежнему есть доступ ко всем глобальным переменным
     * из теста.
     * @param {number} result 0 - тест пройден, 1 - тест не пройден
     * @param {Array.<Object>} capabilities список сведений о capabilities
     * @param {Array.<String>} specs список путей к выполненным файлам спецификаций
     */
    after: function (result, capabilities, specs) {
    },
    /**
     * Выполняется сразу после завершения сессии webdriver.
     * @param {object} config объект конфигурации wdio
     * @param {Array.<Object>} capabilities список сведений о capabilities
     * @param {Array.<String>} specs список путей к выполненным файлам спецификаций
     */
    afterSession: function (config, capabilities, specs) {
    },
    /**
     * Выполняется после завершения работы всех воркеров, когда процесс готовится к выходу.
     * Ошибка, выброшенная в хуке `onComplete`, приведёт к провалу прогона тестов.
     * @param {object} exitCode 0 - успех, 1 - ошибка
     * @param {object} config объект конфигурации wdio
     * @param {Array.<Object>} capabilities список сведений о capabilities
     * @param {<Object>} results объект, содержащий результаты тестов
     */
    onComplete: function (exitCode, config, capabilities, results) {
    },
    /**
    * Выполняется при обновлении сессии.
    * @param {string} oldSessionId ID старой сессии
    * @param {string} newSessionId ID новой сессии
    */
    onReload: function(oldSessionId, newSessionId) {
    },
    /**
     * Хуки Cucumber
     *
     * Выполняется перед фичей Cucumber.
     * @param {string}                   uri      путь к файлу фичи
     * @param {GherkinDocument.IFeature} feature  объект фичи Cucumber
     */
    beforeFeature: function (uri, feature) {
    },
    /**
     *
     * Выполняется перед сценарием Cucumber.
     * @param {ITestCaseHookParameter} world    объект world, содержащий информацию о pickle и шаге теста
     * @param {object}                 context  объект World Cucumber
     */
    beforeScenario: function (world, context) {
    },
    /**
     *
     * Выполняется перед шагом Cucumber.
     * @param {Pickle.IPickleStep} step     данные шага
     * @param {IPickle}            scenario pickle сценария
     * @param {object}             context  объект World Cucumber
     */
    beforeStep: function (step, scenario, context) {
    },
    /**
     *
     * Выполняется после шага Cucumber.
     * @param {Pickle.IPickleStep} step             данные шага
     * @param {IPickle}            scenario         pickle сценария
     * @param {object}             result           объект с результатами сценария
     * @param {boolean}            result.passed    true, если сценарий прошёл
     * @param {string}             result.error     стек ошибки, если сценарий не прошёл
     * @param {number}             result.duration  длительность сценария в миллисекундах
     * @param {object}             context          объект World Cucumber
     */
    afterStep: function (step, scenario, result, context) {
    },
    /**
     *
     * Выполняется после сценария Cucumber.
     * @param {ITestCaseHookParameter} world            объект world, содержащий информацию о pickle и шаге теста
     * @param {object}                 result           объект с результатами сценария `{passed: boolean, error: string, duration: number}`
     * @param {boolean}                result.passed    true, если сценарий прошёл
     * @param {string}                 result.error     стек ошибки, если сценарий не прошёл
     * @param {number}                 result.duration  длительность сценария в миллисекундах
     * @param {object}                 context          объект World Cucumber
     */
    afterScenario: function (world, result, context) {
    },
    /**
     *
     * Выполняется после фичи Cucumber.
     * @param {string}                   uri      путь к файлу фичи
     * @param {GherkinDocument.IFeature} feature  объект фичи Cucumber
     */
    afterFeature: function (uri, feature) {
    },
    /**
     * Выполняется перед тем, как библиотека проверок WebdriverIO выполнит проверку.
     * @param {object} params                 информация о проверке
     * @param {string} params.matcherName     имя матчера, вызванного тестом (для алиаса — имя алиаса)
     * @param {*}      params.expectedValue   значение, переданное в матчер
     * @param {object} params.options         параметры проверки
     */
    beforeAssertion: function (params) {
    },
    /**
     * Выполняется после того, как библиотека проверок WebdriverIO выполнит проверку.
     * @param {object} params                 информация о проверке, та же, что и в `beforeAssertion`
     * @param {object} params.result          результат матчера, с `pass` (boolean) и `message()`.
     *                                        `pass` равно true, когда значение совпадает, в том числе с `.not`
     */
    afterAssertion: function (params) {
    }
}
```

Файл со всеми возможными опциями и вариантами также можно найти в [папке с примерами](https://github.com/webdriverio/webdriverio/blob/main/examples/wdio.conf.js).