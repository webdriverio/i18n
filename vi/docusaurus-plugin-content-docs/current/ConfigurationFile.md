---
id: configurationfile
title: Tệp Cấu Hình
description: "Xem một ví dụ wdio.conf.js có chú thích, liệt kê mọi tùy chọn testrunner, capability và hook được hỗ trợ kèm theo giải thích."
---

Tệp cấu hình chứa tất cả thông tin cần thiết để chạy bộ test của bạn. Đây là một module NodeJS xuất ra một JSON.

Dưới đây là một ví dụ cấu hình với tất cả các thuộc tính được hỗ trợ và thông tin bổ sung:

```js
export const config = {

    // ==================================
    // Nơi test của bạn sẽ được khởi chạy
    // ==================================
    //
    runner: 'local',
    //
    // =====================
    // Cấu hình Server
    // =====================
    // Địa chỉ host của Selenium server đang chạy. Thông tin này thường không cần thiết, vì
    // WebdriverIO tự động kết nối tới localhost. Ngoài ra, nếu bạn đang sử dụng một trong các
    // dịch vụ đám mây được hỗ trợ như Sauce Labs, Browserstack, Testing Bot hoặc TestMu AI (trước đây là LambdaTest), bạn cũng không
    // cần định nghĩa thông tin host và port (vì WebdriverIO có thể tự xác định điều đó
    // từ thông tin user và key của bạn). Tuy nhiên, nếu bạn đang sử dụng một Selenium
    // backend riêng, bạn nên định nghĩa `hostname`, `port` và `path` tại đây.
    //
    hostname: 'localhost',
    port: 4444,
    path: '/',
    // Protocol: http | https
    // protocol: 'http',
    //
    // =================
    // Nhà cung cấp dịch vụ
    // =================
    // WebdriverIO hỗ trợ Sauce Labs, Browserstack, Testing Bot và TestMu AI (trước đây là LambdaTest). (Các nhà cung cấp đám mây khác
    // cũng sẽ hoạt động.) Các dịch vụ này định nghĩa các giá trị `user` và `key` (hoặc access key) cụ thể
    // mà bạn phải đặt ở đây để kết nối tới các dịch vụ này.
    //
    user: 'webdriverio',
    key:  'xxxxxxxxxxxxxxxx-xxxxxx-xxxxx-xxxxxxxxx',

    // Nếu bạn chạy test trên Sauce Labs, bạn có thể chỉ định khu vực (region) muốn chạy test
    // thông qua thuộc tính `region`. Các tên viết tắt có sẵn cho các khu vực là `us` (mặc định) và `eu`.
    // Các khu vực này được dùng cho Sauce Labs VM cloud và Sauce Labs Real Device Cloud.
    // Nếu bạn không cung cấp region, giá trị mặc định là `us`.
    region: 'us',
    //
    // Sauce Labs cung cấp một [giải pháp headless](https://saucelabs.com/products/web-testing/sauce-headless-testing)
    // cho phép bạn chạy test Chrome và Firefox ở chế độ headless.
    //
    headless: false,
    //
    // ==================
    // Chỉ định các tệp test
    // ==================
    // Định nghĩa những test spec nào sẽ chạy. Pattern là tương đối so với thư mục
    // của tệp cấu hình đang được chạy.
    //
    // Các spec được định nghĩa dưới dạng một mảng các tệp spec (có thể tùy chọn sử dụng wildcard
    // sẽ được mở rộng). Test cho mỗi tệp spec sẽ được chạy trong một worker
    // process riêng biệt. Để một nhóm tệp spec chạy trong cùng một worker
    // process, hãy đặt chúng trong một mảng bên trong mảng specs.
    //
    // Đường dẫn của các tệp spec sẽ được phân giải tương đối từ thư mục
    // của tệp cấu hình trừ khi đó là đường dẫn tuyệt đối.
    //
    specs: [
        'test/spec/**',
        ['group/spec/**']
    ],
    // Các pattern cần loại trừ.
    exclude: [
        'test/spec/multibrowser/**',
        'test/spec/mobile/**'
    ],
    //
    // ============
    // Capabilities
    // ============
    // Định nghĩa các capabilities của bạn tại đây. WebdriverIO có thể chạy nhiều capabilities cùng
    // lúc. Tùy thuộc vào số lượng capabilities, WebdriverIO sẽ khởi chạy nhiều phiên
    // test. Trong `capabilities`, bạn có thể ghi đè các tệp sẽ chạy bằng
    // `wdio:specs` và `wdio:exclude` để nhóm các spec cụ thể cho một capability cụ thể.
    //
    // Đầu tiên, bạn có thể định nghĩa số lượng instance được khởi động cùng lúc. Giả sử
    // bạn có 3 capabilities khác nhau (Chrome, Firefox và Safari) và bạn đã
    // đặt `maxInstances` là 1. wdio sẽ tạo ra 3 process.
    //
    // Do đó, nếu bạn có 10 tệp spec và bạn đặt `maxInstances` là 10, tất cả các tệp spec
    // sẽ được test cùng lúc và 30 process sẽ được tạo ra.
    //
    // Thuộc tính này xử lý số lượng capabilities từ cùng một test sẽ chạy test.
    //
    maxInstances: 10,
    //
    // Hoặc đặt giới hạn để chạy test với một capability cụ thể.
    maxInstancesPerCapability: 10,
    //
    // Chèn các biến toàn cục của WebdriverIO (ví dụ: `browser`, `$` và `$$`) vào môi trường toàn cục.
    // Nếu bạn đặt thành `false`, bạn nên import từ `@wdio/globals`. Lưu ý: WebdriverIO không
    // xử lý việc chèn các biến toàn cục đặc thù của test framework.
    //
    injectGlobals: true,
    //
    // Nếu bạn gặp khó khăn trong việc tập hợp tất cả các capabilities quan trọng, hãy xem
    // Sauce Labs platform configurator - một công cụ tuyệt vời để cấu hình capabilities của bạn:
    // https://docs.saucelabs.com/basics/platform-configurator
    //
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
        // để chạy chrome ở chế độ headless, cần có các flag sau
        // (xem https://developers.google.com/web/updates/2017/04/headless-chrome)
        // args: ['--headless', '--disable-gpu'],
        }
        //
        // Tham số để bỏ qua một số hoặc tất cả các flag mặc định
        // - nếu giá trị là true: bỏ qua tất cả 'default flags' của DevTools và 'default arguments' của Puppeteer
        // - nếu giá trị là một mảng: DevTools sẽ lọc các đối số mặc định đã cho
        // 'wdio:devtoolsOptions': {
        //    ignoreDefaultArgs: true,
        //    ignoreDefaultArgs: ['--disable-sync', '--disable-extensions'],
        // }
    }, {
        // maxInstances có thể được ghi đè cho từng capability. Vì vậy, nếu bạn có một Selenium
        // grid nội bộ chỉ có 5 instance firefox khả dụng, bạn có thể đảm bảo rằng không quá
        // 5 instance được khởi động cùng lúc.
        'wdio:maxInstances': 5,
        browserName: 'firefox',
        'wdio:specs': [
            'test/ffOnly/*'
        ],
        'moz:firefoxOptions': {
          // flag để kích hoạt chế độ headless của Firefox (xem https://github.com/mozilla/geckodriver/blob/master/README.md#firefox-capabilities để biết thêm chi tiết về moz:firefoxOptions)
          // args: ['-headless']
        },
        // Nếu outputDir được cung cấp, WebdriverIO có thể ghi lại log của driver session
        // có thể cấu hình các logTypes cần loại trừ.
        // excludeDriverLogs: ['*'], // truyền '*' để loại trừ tất cả log của driver session
        excludeDriverLogs: ['bugreport', 'server'],
        //
        // Tham số để bỏ qua một số hoặc tất cả các đối số mặc định của Puppeteer
        // ignoreDefaultArgs: ['-foreground'], // đặt giá trị là true để bỏ qua tất cả các đối số mặc định
    }],
    //
    // Danh sách bổ sung các đối số node sử dụng khi khởi động các child process
    execArgv: [],
    //
    // ===================
    // Cấu hình Test
    // ===================
    // Định nghĩa tất cả các tùy chọn liên quan đến instance WebdriverIO tại đây
    //
    // Mức độ chi tiết của log: trace | debug | info | warn | error | silent
    logLevel: 'info',
    //
    // Đặt mức log cụ thể cho từng logger
    // sử dụng mức 'silent' để tắt logger
    logLevels: {
        webdriver: 'info',
        '@wdio/appium-service': 'info'
    },
    //
    // Đặt thư mục để lưu trữ tất cả log
    outputDir: __dirname,
    //
    // Nếu bạn chỉ muốn chạy test cho đến khi một số lượng test nhất định thất bại, hãy sử dụng
    // bail (mặc định là 0 - không dừng, chạy tất cả các test).
    bail: 0,
    //
    // Dừng lần chạy test khi nó kéo dài hơn số mili giây này, tính từ lúc bắt đầu
    // tệp spec đầu tiên. Các tệp spec đang chạy sẽ bị kết thúc và các hook onComplete vẫn chạy, để
    // các reporter có thể ghi kết quả trước khi, ví dụ, timeout của CI job kết thúc process
    // (mặc định là 0 - không giới hạn).
    globalTimeout: 0,
    //
    // Đặt base URL để rút gọn các lệnh gọi `url()`. Nếu tham số `url` của bạn bắt đầu
    // bằng `/`, `baseUrl` sẽ được thêm vào phía trước, không bao gồm phần đường dẫn của `baseUrl`.
    //
    // Nếu tham số `url` của bạn bắt đầu mà không có scheme hoặc `/` (như `some/path`), `baseUrl`
    // sẽ được thêm trực tiếp vào phía trước.
    baseUrl: 'http://localhost:8080',
    //
    // Timeout mặc định cho tất cả các lệnh waitForXXX.
    waitforTimeout: 1000,
    //
    // Thêm các tệp cần theo dõi (ví dụ: mã ứng dụng hoặc page objects) khi chạy lệnh `wdio`
    // với flag `--watch`. Hỗ trợ globbing.
    filesToWatch: [
        // ví dụ: chạy lại test nếu tôi thay đổi mã ứng dụng
        // './app/**/*.js'
    ],
    //
    // Framework bạn muốn dùng để chạy các spec.
    // Các framework sau được hỗ trợ: 'mocha', 'jasmine', 'cucumber' và 'vitest'
    // Xem thêm: https://webdriver.io/docs/frameworks.html
    //
    // Đảm bảo bạn đã cài đặt gói wdio adapter cho framework cụ thể trước khi chạy bất kỳ test nào.
    framework: 'mocha',
    //
    // Số lần thử lại toàn bộ tệp spec khi nó thất bại hoàn toàn
    specFileRetries: 1,
    // Độ trễ tính bằng giây giữa các lần thử lại tệp spec
    specFileRetriesDelay: 0,
    // Các tệp spec được thử lại sẽ được thử lại ngay lập tức hay được hoãn đến cuối hàng đợi
    specFileRetriesDeferred: false,
    //
    // Test reporter cho stdout.
    // Reporter duy nhất được hỗ trợ mặc định là 'dot'
    // Xem thêm: https://webdriver.io/docs/dot-reporter.html , và nhấp vào "Reporters" ở cột bên trái
    reporters: [
        'dot',
        ['allure', {
            //
            // Nếu bạn đang sử dụng reporter "allure", bạn nên định nghĩa thư mục nơi
            // WebdriverIO sẽ lưu tất cả các báo cáo allure.
            outputDir: './'
        }]
    ],
    //
    // Các tùy chọn được truyền cho Mocha.
    // Xem danh sách đầy đủ tại: http://mochajs.org
    mochaOpts: {
        ui: 'bdd'
    },
    //
    // Các tùy chọn được truyền cho Jasmine.
    // Xem thêm: https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-jasmine-framework#jasmineopts-options
    jasmineOpts: {
        //
        // Timeout mặc định của Jasmine
        defaultTimeoutInterval: 5000,
        //
        // Framework Jasmine cho phép chặn từng assertion để ghi log trạng thái của ứng dụng
        // hoặc website tùy thuộc vào kết quả. Ví dụ, rất tiện lợi khi chụp ảnh màn hình mỗi khi
        // một assertion thất bại.
        expectationResultHandler: function(passed, assertion) {
            // làm gì đó
        },
        //
        // Sử dụng chức năng grep đặc thù của Jasmine
        grep: null,
        invertGrep: null
    },
    //
    // Nếu bạn đang sử dụng Cucumber, bạn cần chỉ định vị trí các step definitions của bạn.
    // Xem thêm: https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options
    cucumberOpts: {
        require: [],        // <string[]> (file/dir) require các tệp trước khi thực thi features
        backtrace: false,   // <boolean> hiển thị backtrace đầy đủ cho lỗi
        compiler: [],       // <string[]> ("extension:module") require các tệp có EXTENSION đã cho sau khi require MODULE (có thể lặp lại)
        dryRun: false,      // <boolean> gọi formatters mà không thực thi các step
        failFast: false,    // <boolean> hủy lần chạy khi gặp lỗi đầu tiên
        snippets: true,     // <boolean> ẩn các đoạn step definition cho các step đang chờ xử lý
        source: true,       // <boolean> ẩn source URIs
        strict: true,       // <boolean> làm thất bại lần chạy khi có step đang chờ xử lý
        tags: '',           // <string> (expression) chỉ thực thi các feature hoặc scenario có tag khớp với biểu thức
        timeout: 60000,     // <number> timeout cho step definitions
        ignoreUndefinedDefinitions: false, // <boolean> Bật cấu hình này để coi các definition chưa được định nghĩa là cảnh báo.
        scenarioLevelReporter: false // Bật tùy chọn này để webdriver.io xem các scenario, thay vì các step, là các test.
    },
    // Chỉ định đường dẫn tsconfig tùy chỉnh - WDIO sử dụng `tsx` để biên dịch các tệp TypeScript
    // TSConfig của bạn được tự động phát hiện từ thư mục làm việc hiện tại
    // nhưng bạn có thể chỉ định đường dẫn tùy chỉnh tại đây hoặc bằng cách đặt biến môi trường TSX_TSCONFIG_PATH
    // Xem tài liệu `tsx`: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path
    //
    // Lưu ý: Cài đặt này sẽ bị ghi đè bởi biến môi trường TSX_TSCONFIG_PATH và/hoặc đối số cli --tsConfigPath nếu chúng được chỉ định.
    // Cài đặt này sẽ bị bỏ qua nếu node không thể phân tích tệp wdio.conf.ts của bạn mà không có sự trợ giúp của tsx, ví dụ: nếu bạn
    // thiết lập path alias trong tsconfig.json và sử dụng các path alias đó bên trong tệp wdio.config.ts.
    // Chỉ sử dụng tùy chọn này nếu bạn đang dùng tệp cấu hình .js hoặc tệp cấu hình .ts của bạn là JavaScript hợp lệ.
    tsConfigPath: 'path/to/tsconfig.json',
    //
    // =====
    // Hooks
    // =====
    // WebdriverIO cung cấp một số hook mà bạn có thể sử dụng để can thiệp vào quá trình test nhằm cải thiện
    // nó và xây dựng các service xung quanh nó. Bạn có thể áp dụng một hàm đơn lẻ hoặc một mảng các
    // phương thức. Nếu một trong số chúng trả về một promise, WebdriverIO sẽ đợi cho đến khi promise đó
    // được resolve rồi mới tiếp tục.
    //
    /**
     * Được thực thi một lần trước khi tất cả các worker được khởi chạy.
     * @param {object} config đối tượng cấu hình wdio
     * @param {Array.<Object>} capabilities danh sách chi tiết các capabilities
     */
    onPrepare: function (config, capabilities) {
    },
    /**
     * Được thực thi trước khi một worker process được tạo ra và có thể được sử dụng để khởi tạo service cụ thể
     * cho worker đó cũng như sửa đổi môi trường runtime theo cách bất đồng bộ.
     * @param  {string} cid      capability id (ví dụ: 0-0)
     * @param  {object} caps     đối tượng chứa capabilities cho session sẽ được tạo trong worker
     * @param  {object} specs    các spec sẽ được chạy trong worker process
     * @param  {object} args     đối tượng sẽ được hợp nhất với cấu hình chính khi worker được khởi tạo
     * @param  {object} execArgv danh sách các đối số chuỗi được truyền cho worker process
     */
    onWorkerStart: function (cid, caps, specs, args, execArgv) {
    },
    /**
     * Được thực thi sau khi một worker process đã thoát.
     * @param  {string} cid      capability id (ví dụ: 0-0)
     * @param  {number} exitCode 0 - thành công, 1 - thất bại
     * @param  {object} specs    các spec sẽ được chạy trong worker process
     * @param  {number} retries  số lần thử lại đã sử dụng
     */
    onWorkerEnd: function (cid, exitCode, specs, retries) {
    },
    /**
     * Được thực thi trước khi khởi tạo webdriver session và test framework. Nó cho phép bạn
     * thao tác các cấu hình tùy thuộc vào capability hoặc spec.
     * @param {object} config đối tượng cấu hình wdio
     * @param {Array.<Object>} capabilities danh sách chi tiết các capabilities
     * @param {Array.<String>} specs Danh sách đường dẫn các tệp spec sẽ được chạy
     */
    beforeSession: function (config, capabilities, specs) {
    },
    /**
     * Được thực thi trước khi bắt đầu thực thi test. Tại thời điểm này, bạn có thể truy cập tất cả các biến
     * toàn cục như `browser`. Đây là nơi hoàn hảo để định nghĩa các lệnh tùy chỉnh.
     * @param {Array.<Object>} capabilities danh sách chi tiết các capabilities
     * @param {Array.<String>} specs        Danh sách đường dẫn các tệp spec sẽ được chạy
     * @param {object}         browser      instance của browser/device session đã được tạo
     */
    before: function (capabilities, specs, browser) {
    },
    /**
     * Được thực thi trước khi suite bắt đầu (chỉ trong Mocha/Jasmine).
     * @param {object} suite chi tiết suite
     */
    beforeSuite: function (suite) {
    },
    /**
     * Hook này được thực thi _trước_ khi mỗi hook trong suite bắt đầu.
     * (Ví dụ, hook này chạy trước khi gọi `before`, `beforeEach`, `after`, `afterEach` trong Mocha.). Trong Cucumber, `context` là đối tượng World.
     *
     */
    beforeHook: function (test, context, hookName) {
    },
    /**
     * Hook được thực thi _sau_ khi mỗi hook trong suite kết thúc.
     * (Ví dụ, hook này chạy sau khi gọi `before`, `beforeEach`, `after`, `afterEach` trong Mocha.). Trong Cucumber, `context` là đối tượng World.
     */
    afterHook: function (test, context, { error, result, duration, passed, retries }, hookName) {
    },
    /**
     * Hàm được thực thi trước một test (chỉ trong Mocha, Jasmine và Vitest)
     * @param {object} test    đối tượng test
     * @param {object} context đối tượng scope mà test được thực thi cùng
     */
    beforeTest: function (test, context) {
    },
    /**
     * Chạy trước khi một lệnh WebdriverIO được thực thi.
     * @param {string} commandName tên lệnh hook
     * @param {Array} args các đối số mà lệnh sẽ nhận
     */
    beforeCommand: function (commandName, args) {
    },
    /**
     * Chạy sau khi một lệnh WebdriverIO được thực thi
     * @param {string} commandName tên lệnh hook
     * @param {Array} args các đối số mà lệnh sẽ nhận
     * @param {*} result kết quả của lệnh
     * @param {Error} error đối tượng lỗi, nếu có
     */
    afterCommand: function (commandName, args, result, error) {
    },
    /**
     * Hàm được thực thi sau một test (chỉ trong Mocha, Jasmine và Vitest)
     * @param {object}  test             đối tượng test
     * @param {object}  context          đối tượng scope mà test được thực thi cùng
     * @param {Error}   result.error     đối tượng lỗi trong trường hợp test thất bại, nếu không thì là `undefined`
     * @param {*}       result.result    đối tượng trả về của hàm test
     * @param {number}  result.duration  thời lượng của test
     * @param {boolean} result.passed    true nếu test đã thành công, nếu không thì là false
     * @param {object}  result.retries   thông tin về các lần thử lại liên quan đến spec, ví dụ: `{ attempts: 0, limit: 0 }`
     */
    afterTest: function (test, context, { error, result, duration, passed, retries }) {
    },
    /**
     * Hook được thực thi sau khi suite đã kết thúc (chỉ trong Mocha/Jasmine).
     * @param {object} suite chi tiết suite
     */
    afterSuite: function (suite) {
    },
    /**
     * Được thực thi sau khi tất cả các test đã hoàn tất. Bạn vẫn có quyền truy cập vào tất cả các biến toàn cục từ
     * test.
     * @param {number} result 0 - test thành công, 1 - test thất bại
     * @param {Array.<Object>} capabilities danh sách chi tiết các capabilities
     * @param {Array.<String>} specs Danh sách đường dẫn các tệp spec đã chạy
     */
    after: function (result, capabilities, specs) {
    },
    /**
     * Được thực thi ngay sau khi kết thúc webdriver session.
     * @param {object} config đối tượng cấu hình wdio
     * @param {Array.<Object>} capabilities danh sách chi tiết các capabilities
     * @param {Array.<String>} specs Danh sách đường dẫn các tệp spec đã chạy
     */
    afterSession: function (config, capabilities, specs) {
    },
    /**
     * Được thực thi sau khi tất cả các worker đã tắt và process sắp thoát.
     * Một lỗi được ném ra trong hook `onComplete` sẽ khiến lần chạy test thất bại.
     * @param {object} exitCode 0 - thành công, 1 - thất bại
     * @param {object} config đối tượng cấu hình wdio
     * @param {Array.<Object>} capabilities danh sách chi tiết các capabilities
     * @param {<Object>} results đối tượng chứa kết quả test
     */
    onComplete: function (exitCode, config, capabilities, results) {
    },
    /**
    * Được thực thi khi xảy ra refresh.
    * @param {string} oldSessionId session ID của session cũ
    * @param {string} newSessionId session ID của session mới
    */
    onReload: function(oldSessionId, newSessionId) {
    },
    /**
     * Cucumber Hooks
     *
     * Chạy trước một Cucumber Feature.
     * @param {string}                   uri      đường dẫn tới tệp feature
     * @param {GherkinDocument.IFeature} feature  đối tượng Cucumber feature
     */
    beforeFeature: function (uri, feature) {
    },
    /**
     *
     * Chạy trước một Cucumber Scenario.
     * @param {ITestCaseHookParameter} world    đối tượng world chứa thông tin về pickle và test step
     * @param {object}                 context  đối tượng Cucumber World
     */
    beforeScenario: function (world, context) {
    },
    /**
     *
     * Chạy trước một Cucumber Step.
     * @param {Pickle.IPickleStep} step     dữ liệu step
     * @param {IPickle}            scenario scenario pickle
     * @param {object}             context  đối tượng Cucumber World
     */
    beforeStep: function (step, scenario, context) {
    },
    /**
     *
     * Chạy sau một Cucumber Step.
     * @param {Pickle.IPickleStep} step             dữ liệu step
     * @param {IPickle}            scenario         scenario pickle
     * @param {object}             result           đối tượng kết quả chứa kết quả scenario
     * @param {boolean}            result.passed    true nếu scenario đã thành công
     * @param {string}             result.error     error stack nếu scenario thất bại
     * @param {number}             result.duration  thời lượng của scenario tính bằng mili giây
     * @param {object}             context          đối tượng Cucumber World
     */
    afterStep: function (step, scenario, result, context) {
    },
    /**
     *
     * Chạy sau một Cucumber Scenario.
     * @param {ITestCaseHookParameter} world            đối tượng world chứa thông tin về pickle và test step
     * @param {object}                 result           đối tượng kết quả chứa kết quả scenario `{passed: boolean, error: string, duration: number}`
     * @param {boolean}                result.passed    true nếu scenario đã thành công
     * @param {string}                 result.error     error stack nếu scenario thất bại
     * @param {number}                 result.duration  thời lượng của scenario tính bằng mili giây
     * @param {object}                 context          đối tượng Cucumber World
     */
    afterScenario: function (world, result, context) {
    },
    /**
     *
     * Chạy sau một Cucumber Feature.
     * @param {string}                   uri      đường dẫn tới tệp feature
     * @param {GherkinDocument.IFeature} feature  đối tượng Cucumber feature
     */
    afterFeature: function (uri, feature) {
    },
    /**
     * Chạy trước khi thư viện assertion của WebdriverIO thực hiện một assertion.
     * @param {object} params                 thông tin assertion
     * @param {string} params.matcherName     tên của matcher mà test đã gọi (đối với alias, là tên alias)
     * @param {*}      params.expectedValue   giá trị được truyền vào matcher
     * @param {object} params.options         các tùy chọn assertion
     */
    beforeAssertion: function (params) {
    },
    /**
     * Chạy sau khi thư viện assertion của WebdriverIO thực hiện một assertion.
     * @param {object} params                 thông tin assertion, giống như trong `beforeAssertion`
     * @param {object} params.result          kết quả của matcher, với `pass` (boolean) và `message()`.
     *                                        `pass` là true khi giá trị khớp, kể cả với `.not`
     */
    afterAssertion: function (params) {
    }
}
```

Bạn cũng có thể tìm thấy một tệp chứa tất cả các tùy chọn và biến thể có thể có trong [thư mục ví dụ](https://github.com/webdriverio/webdriverio/blob/main/examples/wdio.conf.js).