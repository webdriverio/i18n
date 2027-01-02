---
id: configurationfile
title: 配置文件
description: "浏览一个带注释的 wdio.conf.js 示例，其中列出了所有受支持的测试运行器选项、capabilities 和钩子，并附有说明。"
---

配置文件包含运行测试套件所需的所有信息。它是一个导出 JSON 的 NodeJS 模块。

以下是一个包含所有支持的属性及附加信息的示例配置：

```js
export const config = {

    // ==================================
    // 测试应在哪里启动
    // ==================================
    //
    runner: 'local',
    //
    // =====================
    // 服务器配置
    // =====================
    // 正在运行的 Selenium 服务器的主机地址。此信息通常不再需要，因为
    // WebdriverIO 会自动连接到 localhost。此外，如果您使用的是受支持的云服务之一，
    // 如 Sauce Labs、Browserstack、Testing Bot 或 TestMu AI（原 LambdaTest），您也不
    // 需要定义主机和端口信息（因为 WebdriverIO 可以从您的用户和密钥信息中
    // 推断出来）。但是，如果您使用的是私有 Selenium
    // 后端，则应在此处定义 `hostname`、`port` 和 `path`。
    //
    hostname: 'localhost',
    port: 4444,
    path: '/',
    // 协议：http | https
    // protocol: 'http',
    //
    // =================
    // 服务提供商
    // =================
    // WebdriverIO 支持 Sauce Labs、Browserstack、Testing Bot 和 TestMu AI（原 LambdaTest）。（其他云服务提供商
    // 也应该可以使用。）这些服务定义了特定的 `user` 和 `key`（或访问密钥）
    // 值，您必须在此处填写这些值才能连接到这些服务。
    //
    user: 'webdriverio',
    key:  'xxxxxxxxxxxxxxxx-xxxxxx-xxxxx-xxxxxxxxx',

    // 如果您在 Sauce Labs 上运行测试，可以通过 `region` 属性指定要运行测试的区域。
    // 可用的区域简写为 `us`（默认）和 `eu`。
    // 这些区域用于 Sauce Labs VM 云和 Sauce Labs 真机云。
    // 如果您不提供区域，则默认为 `us`。
    region: 'us',
    //
    // Sauce Labs 提供了一个[无头方案](https://saucelabs.com/products/web-testing/sauce-headless-testing)，
    // 允许您以无头模式运行 Chrome 和 Firefox 测试。
    //
    headless: false,
    //
    // ==================
    // 指定测试文件
    // ==================
    // 定义应运行哪些测试规范。该模式相对于正在运行的
    // 配置文件所在的目录。
    //
    // 规范被定义为规范文件的数组（可以选择使用会被展开的
    // 通配符）。每个规范文件的测试将在单独的
    // 工作进程中运行。如果要让一组规范文件在同一个工作
    // 进程中运行，请将它们放在 specs 数组中的一个数组内。
    //
    // 除非是绝对路径，否则规范文件的路径将相对于
    // 配置文件所在的目录进行解析。
    //
    specs: [
        'test/spec/**',
        ['group/spec/**']
    ],
    // 要排除的模式。
    exclude: [
        'test/spec/multibrowser/**',
        'test/spec/mobile/**'
    ],
    //
    // ============
    // Capabilities
    // ============
    // 在此处定义您的 capabilities。WebdriverIO 可以同时运行多个 capabilities。
    // 根据 capabilities 的数量，WebdriverIO 会启动多个测试
    // 会话。在您的 `capabilities` 中，您可以使用 `wdio:specs` 和 `wdio:exclude`
    // 覆盖要运行的文件，以便将特定规范分组到特定的 capability。
    //
    // 首先，您可以定义应同时启动多少个实例。假设
    // 您有 3 个不同的 capabilities（Chrome、Firefox 和 Safari），并且您已将
    // `maxInstances` 设置为 1。wdio 将生成 3 个进程。
    //
    // 因此，如果您有 10 个规范文件，并将 `maxInstances` 设置为 10，则所有规范文件
    // 将同时进行测试，并将生成 30 个进程。
    //
    // 该属性控制同一测试中有多少个 capabilities 应运行测试。
    //
    maxInstances: 10,
    //
    // 或者为使用特定 capability 运行测试设置一个限制。
    maxInstancesPerCapability: 10,
    //
    // 将 WebdriverIO 的全局变量（例如 `browser`、`$` 和 `$$`）注入到全局环境中。
    // 如果设置为 `false`，则应从 `@wdio/globals` 导入。注意：WebdriverIO 不
    // 处理测试框架特定全局变量的注入。
    //
    injectGlobals: true,
    //
    // 如果您难以将所有重要的 capabilities 组合在一起，请查看
    // Sauce Labs 平台配置器——一个用于配置 capabilities 的好工具：
    // https://docs.saucelabs.com/basics/platform-configurator
    //
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
        // 要以无头模式运行 chrome，需要以下标志
        // （参见 https://developers.google.com/web/updates/2017/04/headless-chrome）
        // args: ['--headless', '--disable-gpu'],
        }
        //
        // 用于忽略部分或全部默认标志的参数
        // - 如果值为 true：忽略所有 DevTools "默认标志"和 Puppeteer "默认参数"
        // - 如果值为数组：DevTools 会过滤给定的默认参数
        // 'wdio:devtoolsOptions': {
        //    ignoreDefaultArgs: true,
        //    ignoreDefaultArgs: ['--disable-sync', '--disable-extensions'],
        // }
    }, {
        // maxInstances 可以针对每个 capability 进行覆盖。因此，如果您有一个内部 Selenium
        // grid，且只有 5 个 firefox 实例可用，您可以确保同时启动的实例
        // 不超过 5 个。
        'wdio:maxInstances': 5,
        browserName: 'firefox',
        'wdio:specs': [
            'test/ffOnly/*'
        ],
        'moz:firefoxOptions': {
          // 用于激活 Firefox 无头模式的标志（有关 moz:firefoxOptions 的更多详细信息，请参见 https://github.com/mozilla/geckodriver/blob/master/README.md#firefox-capabilities）
          // args: ['-headless']
        },
        // 如果提供了 outputDir，WebdriverIO 可以捕获驱动程序会话日志
        // 可以配置要排除哪些 logTypes。
        // excludeDriverLogs: ['*'], // 传入 '*' 以排除所有驱动程序会话日志
        excludeDriverLogs: ['bugreport', 'server'],
        //
        // 用于忽略部分或全部 Puppeteer 默认参数的参数
        // ignoreDefaultArgs: ['-foreground'], // 将值设置为 true 以忽略所有默认参数
    }],
    //
    // 启动子进程时使用的额外 node 参数列表
    execArgv: [],
    //
    // ===================
    // 测试配置
    // ===================
    // 在此处定义与 WebdriverIO 实例相关的所有选项
    //
    // 日志详细级别：trace | debug | info | warn | error | silent
    logLevel: 'info',
    //
    // 为每个日志记录器设置特定的日志级别
    // 使用 'silent' 级别来禁用日志记录器
    logLevels: {
        webdriver: 'info',
        '@wdio/appium-service': 'info'
    },
    //
    // 设置存储所有日志的目录
    outputDir: __dirname,
    //
    // 如果您只想在特定数量的测试失败之前运行测试，请使用
    // bail（默认为 0 - 不中止，运行所有测试）。
    bail: 0,
    //
    // 一旦测试运行时间超过此毫秒数（从第一个规范文件开始时计算），
    // 就停止测试运行。正在运行的规范文件会被结束，onComplete 钩子仍会运行，因此
    // 报告器可以在例如 CI 作业超时终止进程之前写入其结果
    // （默认为 0 - 无限制）。
    globalTimeout: 0,
    //
    // 设置一个基础 URL 以简化 `url()` 命令调用。如果您的 `url` 参数以
    // `/` 开头，则会在前面加上 `baseUrl`，但不包括 `baseUrl` 的路径部分。
    //
    // 如果您的 `url` 参数不以协议或 `/` 开头（如 `some/path`），则会
    // 直接在前面加上 `baseUrl`。
    baseUrl: 'http://localhost:8080',
    //
    // 所有 waitForXXX 命令的默认超时时间。
    waitforTimeout: 1000,
    //
    // 添加在使用 `--watch` 标志运行 `wdio` 命令时要监视的文件（例如应用程序代码或页面对象）。
    // 支持通配符匹配。
    filesToWatch: [
        // 例如，如果我更改了应用程序代码，则重新运行测试
        // './app/**/*.js'
    ],
    //
    // 您想用来运行规范的框架。
    // 支持以下框架：'mocha'、'jasmine'、'cucumber' 和 'vitest'
    // 另请参见：https://webdriver.io/docs/frameworks.html
    //
    // 在运行任何测试之前，请确保已安装特定框架的 wdio 适配器包。
    framework: 'mocha',
    //
    // 当整个规范文件失败时重试该文件的次数
    specFileRetries: 1,
    // 规范文件重试尝试之间的延迟（秒）
    specFileRetriesDelay: 0,
    // 重试的规范文件是应立即重试还是推迟到队列末尾
    specFileRetriesDeferred: false,
    //
    // 用于 stdout 的测试报告器。
    // 默认唯一支持的是 'dot'
    // 另请参见：https://webdriver.io/docs/dot-reporter.html ，并点击左栏中的 "Reporters"
    reporters: [
        'dot',
        ['allure', {
            //
            // 如果您使用的是 "allure" 报告器，则应定义
            // WebdriverIO 保存所有 allure 报告的目录。
            outputDir: './'
        }]
    ],
    //
    // 传递给 Mocha 的选项。
    // 完整列表请参见：http://mochajs.org
    mochaOpts: {
        ui: 'bdd'
    },
    //
    // 传递给 Jasmine 的选项。
    // 另请参见：https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-jasmine-framework#jasmineopts-options
    jasmineOpts: {
        //
        // Jasmine 默认超时时间
        defaultTimeoutInterval: 5000,
        //
        // Jasmine 框架允许拦截每个断言，以便根据结果记录应用程序
        // 或网站的状态。例如，每次断言失败时截取屏幕截图
        // 非常方便。
        expectationResultHandler: function(passed, assertion) {
            // 执行某些操作
        },
        //
        // 使用 Jasmine 特有的 grep 功能
        grep: null,
        invertGrep: null
    },
    //
    // 如果您使用的是 Cucumber，则需要指定步骤定义所在的位置。
    // 另请参见：https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options
    cucumberOpts: {
        require: [],        // <string[]> (file/dir) 在执行 features 之前引入文件
        backtrace: false,   // <boolean> 显示错误的完整回溯
        compiler: [],       // <string[]> ("extension:module") 在引入 MODULE 后引入具有给定 EXTENSION 的文件（可重复）
        dryRun: false,      // <boolean> 调用格式化器而不执行步骤
        failFast: false,    // <boolean> 在第一次失败时中止运行
        snippets: true,     // <boolean> 隐藏待定步骤的步骤定义片段
        source: true,       // <boolean> 隐藏源 URI
        strict: true,       // <boolean> 如果存在待定步骤则使运行失败
        tags: '',           // <string> (expression) 仅执行标签与表达式匹配的 features 或 scenarios
        timeout: 60000,     // <number> 步骤定义的超时时间
        ignoreUndefinedDefinitions: false, // <boolean> 启用此配置以将未定义的定义视为警告。
        scenarioLevelReporter: false // 启用此选项可使 webdriver.io 的行为表现为以场景而非步骤作为测试。
    },
    // 指定自定义 tsconfig 路径 - WDIO 使用 `tsx` 编译 TypeScript 文件
    // 您的 TSConfig 会从当前工作目录自动检测
    // 但您可以在此处或通过设置 TSX_TSCONFIG_PATH 环境变量指定自定义路径
    // 参见 `tsx` 文档：https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path
    //
    // 注意：如果指定了 TSX_TSCONFIG_PATH 环境变量和/或 cli --tsConfigPath 参数，此设置将被覆盖。
    // 如果 node 在没有 tsx 帮助的情况下无法解析您的 wdio.conf.ts 文件，则此设置将被忽略，例如，如果您在
    // tsconfig.json 中设置了路径别名，并在 wdio.config.ts 文件中使用了这些路径别名。
    // 仅当您使用的是 .js 配置文件或您的 .ts 配置文件是有效的 JavaScript 时才使用此设置。
    tsConfigPath: 'path/to/tsconfig.json',
    //
    // =====
    // 钩子
    // =====
    // WebdriverIO 提供了多个钩子，您可以使用它们介入测试过程以增强
    // 测试过程并围绕其构建服务。您可以为其应用单个函数或一个方法
    // 数组。如果其中一个返回 promise，WebdriverIO 将等待该 promise
    // 解决后再继续。
    //
    /**
     * 在所有工作进程启动之前执行一次。
     * @param {object} config wdio 配置对象
     * @param {Array.<Object>} capabilities capabilities 详细信息列表
     */
    onPrepare: function (config, capabilities) {
    },
    /**
     * 在工作进程生成之前执行，可用于为该工作进程初始化特定服务，
     * 以及以异步方式修改运行时环境。
     * @param  {string} cid      capability id（例如 0-0）
     * @param  {object} caps     包含将在工作进程中生成的会话的 capabilities 的对象
     * @param  {object} specs    要在工作进程中运行的规范
     * @param  {object} args     工作进程初始化后将与主配置合并的对象
     * @param  {object} execArgv 传递给工作进程的字符串参数列表
     */
    onWorkerStart: function (cid, caps, specs, args, execArgv) {
    },
    /**
     * 在工作进程退出后执行。
     * @param  {string} cid      capability id（例如 0-0）
     * @param  {number} exitCode 0 - 成功，1 - 失败
     * @param  {object} specs    要在工作进程中运行的规范
     * @param  {number} retries  已使用的重试次数
     */
    onWorkerEnd: function (cid, exitCode, specs, retries) {
    },
    /**
     * 在初始化 webdriver 会话和测试框架之前执行。它允许您
     * 根据 capability 或规范来操作配置。
     * @param {object} config wdio 配置对象
     * @param {Array.<Object>} capabilities capabilities 详细信息列表
     * @param {Array.<String>} specs 要运行的规范文件路径列表
     */
    beforeSession: function (config, capabilities, specs) {
    },
    /**
     * 在测试执行开始之前执行。此时您可以访问所有全局
     * 变量，如 `browser`。这是定义自定义命令的理想位置。
     * @param {Array.<Object>} capabilities capabilities 详细信息列表
     * @param {Array.<String>} specs        要运行的规范文件路径列表
     * @param {object}         browser      已创建的浏览器/设备会话实例
     */
    before: function (capabilities, specs, browser) {
    },
    /**
     * 在套件开始之前执行（仅限 Mocha/Jasmine）。
     * @param {object} suite 套件详细信息
     */
    beforeSuite: function (suite) {
    },
    /**
     * 此钩子在套件内每个钩子开始_之前_执行。
     * （例如，在 Mocha 中调用 `before`、`beforeEach`、`after`、`afterEach` 之前运行。）在 Cucumber 中，`context` 是 World 对象。
     *
     */
    beforeHook: function (test, context, hookName) {
    },
    /**
     * 在套件内每个钩子结束_之后_执行的钩子。
     * （例如，在 Mocha 中调用 `before`、`beforeEach`、`after`、`afterEach` 之后运行。）在 Cucumber 中，`context` 是 World 对象。
     */
    afterHook: function (test, context, { error, result, duration, passed, retries }, hookName) {
    },
    /**
     * 在测试之前执行的函数（仅限 Mocha、Jasmine 和 Vitest）
     * @param {object} test    测试对象
     * @param {object} context 执行测试时的作用域对象
     */
    beforeTest: function (test, context) {
    },
    /**
     * 在执行 WebdriverIO 命令之前运行。
     * @param {string} commandName 钩子命令名称
     * @param {Array} args 命令将接收的参数
     */
    beforeCommand: function (commandName, args) {
    },
    /**
     * 在 WebdriverIO 命令执行之后运行
     * @param {string} commandName 钩子命令名称
     * @param {Array} args 命令将接收的参数
     * @param {*} result 命令的结果
     * @param {Error} error 错误对象（如果有）
     */
    afterCommand: function (commandName, args, result, error) {
    },
    /**
     * 在测试之后执行的函数（仅限 Mocha、Jasmine 和 Vitest）
     * @param {object}  test             测试对象
     * @param {object}  context          执行测试时的作用域对象
     * @param {Error}   result.error     测试失败时的错误对象，否则为 `undefined`
     * @param {*}       result.result    测试函数的返回对象
     * @param {number}  result.duration  测试持续时间
     * @param {boolean} result.passed    如果测试通过则为 true，否则为 false
     * @param {object}  result.retries   有关规范相关重试的信息，例如 `{ attempts: 0, limit: 0 }`
     */
    afterTest: function (test, context, { error, result, duration, passed, retries }) {
    },
    /**
     * 在套件结束后执行的钩子（仅限 Mocha/Jasmine）。
     * @param {object} suite 套件详细信息
     */
    afterSuite: function (suite) {
    },
    /**
     * 在所有测试完成后执行。您仍然可以访问测试中的所有
     * 全局变量。
     * @param {number} result 0 - 测试通过，1 - 测试失败
     * @param {Array.<Object>} capabilities capabilities 详细信息列表
     * @param {Array.<String>} specs 已运行的规范文件路径列表
     */
    after: function (result, capabilities, specs) {
    },
    /**
     * 在终止 webdriver 会话后立即执行。
     * @param {object} config wdio 配置对象
     * @param {Array.<Object>} capabilities capabilities 详细信息列表
     * @param {Array.<String>} specs 已运行的规范文件路径列表
     */
    afterSession: function (config, capabilities, specs) {
    },
    /**
     * 在所有工作进程关闭且进程即将退出后执行。
     * 在 `onComplete` 钩子中抛出的错误将导致测试运行失败。
     * @param {object} exitCode 0 - 成功，1 - 失败
     * @param {object} config wdio 配置对象
     * @param {Array.<Object>} capabilities capabilities 详细信息列表
     * @param {<Object>} results 包含测试结果的对象
     */
    onComplete: function (exitCode, config, capabilities, results) {
    },
    /**
    * 在发生刷新时执行。
    * @param {string} oldSessionId 旧会话的会话 ID
    * @param {string} newSessionId 新会话的会话 ID
    */
    onReload: function(oldSessionId, newSessionId) {
    },
    /**
     * Cucumber 钩子
     *
     * 在 Cucumber Feature 之前运行。
     * @param {string}                   uri      feature 文件的路径
     * @param {GherkinDocument.IFeature} feature  Cucumber feature 对象
     */
    beforeFeature: function (uri, feature) {
    },
    /**
     *
     * 在 Cucumber Scenario 之前运行。
     * @param {ITestCaseHookParameter} world    包含 pickle 和测试步骤信息的 world 对象
     * @param {object}                 context  Cucumber World 对象
     */
    beforeScenario: function (world, context) {
    },
    /**
     *
     * 在 Cucumber Step 之前运行。
     * @param {Pickle.IPickleStep} step     步骤数据
     * @param {IPickle}            scenario 场景 pickle
     * @param {object}             context  Cucumber World 对象
     */
    beforeStep: function (step, scenario, context) {
    },
    /**
     *
     * 在 Cucumber Step 之后运行。
     * @param {Pickle.IPickleStep} step             步骤数据
     * @param {IPickle}            scenario         场景 pickle
     * @param {object}             result           包含场景结果的结果对象
     * @param {boolean}            result.passed    如果场景通过则为 true
     * @param {string}             result.error     如果场景失败则为错误堆栈
     * @param {number}             result.duration  场景持续时间（毫秒）
     * @param {object}             context          Cucumber World 对象
     */
    afterStep: function (step, scenario, result, context) {
    },
    /**
     *
     * 在 Cucumber Scenario 之后运行。
     * @param {ITestCaseHookParameter} world            包含 pickle 和测试步骤信息的 world 对象
     * @param {object}                 result           包含场景结果的结果对象 `{passed: boolean, error: string, duration: number}`
     * @param {boolean}                result.passed    如果场景通过则为 true
     * @param {string}                 result.error     如果场景失败则为错误堆栈
     * @param {number}                 result.duration  场景持续时间（毫秒）
     * @param {object}                 context          Cucumber World 对象
     */
    afterScenario: function (world, result, context) {
    },
    /**
     *
     * 在 Cucumber Feature 之后运行。
     * @param {string}                   uri      feature 文件的路径
     * @param {GherkinDocument.IFeature} feature  Cucumber feature 对象
     */
    afterFeature: function (uri, feature) {
    },
    /**
     * 在 WebdriverIO 断言库进行断言之前运行。
     * @param {object} params                 断言信息
     * @param {string} params.matcherName     测试调用的匹配器名称（如果是别名，则为别名名称）
     * @param {*}      params.expectedValue   传入匹配器的值
     * @param {object} params.options         断言选项
     */
    beforeAssertion: function (params) {
    },
    /**
     * 在 WebdriverIO 断言库进行断言之后运行。
     * @param {object} params                 断言信息，与 `beforeAssertion` 中的相同
     * @param {object} params.result          匹配器的结果，包含 `pass`（布尔值）和 `message()`。
     *                                        当值匹配时 `pass` 为 true，使用 `.not` 时也是如此
     */
    afterAssertion: function (params) {
    }
}
```

您还可以在[示例文件夹](https://github.com/webdriverio/webdriverio/blob/main/examples/wdio.conf.js)中找到包含所有可能选项和变体的文件。