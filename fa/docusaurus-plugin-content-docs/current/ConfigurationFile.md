---
id: configurationfile
title: فایل پیکربندی
description: "یک نمونه‌ی wdio.conf.js همراه با توضیحات را مرور کنید که تمام گزینه‌های پشتیبانی‌شده‌ی testrunner، capabilityها و هوک‌ها را فهرست می‌کند."
---

فایل پیکربندی شامل تمام اطلاعات لازم برای اجرای مجموعه‌ی تست شماست. این فایل یک ماژول NodeJS است که یک JSON را export می‌کند.

در اینجا یک نمونه پیکربندی با تمام ویژگی‌های پشتیبانی‌شده و اطلاعات تکمیلی آمده است:

```js
export const config = {

    // ==================================
    // تست شما کجا باید اجرا شود
    // ==================================
    //
    runner: 'local',
    //
    // =====================
    // پیکربندی‌های سرور
    // =====================
    // آدرس میزبان سرور Selenium در حال اجرا. این اطلاعات معمولاً غیرضروری است، زیرا
    // WebdriverIO به‌طور خودکار به localhost متصل می‌شود. همچنین اگر از یکی از
    // سرویس‌های ابری پشتیبانی‌شده مانند Sauce Labs، Browserstack، Testing Bot یا TestMu AI (قبلاً LambdaTest) استفاده می‌کنید،
    // نیازی به تعریف اطلاعات host و port ندارید (زیرا WebdriverIO می‌تواند آن‌ها را
    // از اطلاعات user و key شما تشخیص دهد). با این حال، اگر از یک بک‌اند خصوصی Selenium
    // استفاده می‌کنید، باید `hostname`، `port` و `path` را در اینجا تعریف کنید.
    //
    hostname: 'localhost',
    port: 4444,
    path: '/',
    // پروتکل: http | https
    // protocol: 'http',
    //
    // =================
    // ارائه‌دهندگان سرویس
    // =================
    // WebdriverIO از Sauce Labs، Browserstack، Testing Bot و TestMu AI (قبلاً LambdaTest) پشتیبانی می‌کند. (سایر ارائه‌دهندگان ابری
    // نیز باید کار کنند.) این سرویس‌ها مقادیر مشخص `user` و `key` (یا access key) را تعریف می‌کنند
    // که برای اتصال به این سرویس‌ها باید آن‌ها را در اینجا قرار دهید.
    //
    user: 'webdriverio',
    key:  'xxxxxxxxxxxxxxxx-xxxxxx-xxxxx-xxxxxxxxx',

    // اگر تست‌های خود را روی Sauce Labs اجرا می‌کنید، می‌توانید منطقه‌ای را که می‌خواهید تست‌ها در آن اجرا شوند
    // از طریق ویژگی `region` مشخص کنید. شناسه‌های کوتاه موجود برای مناطق `us` (پیش‌فرض) و `eu` هستند.
    // این مناطق برای Sauce Labs VM cloud و Sauce Labs Real Device Cloud استفاده می‌شوند.
    // اگر منطقه را مشخص نکنید، به‌طور پیش‌فرض `us` در نظر گرفته می‌شود.
    region: 'us',
    //
    // Sauce Labs یک [سرویس headless](https://saucelabs.com/products/web-testing/sauce-headless-testing) ارائه می‌دهد
    // که به شما امکان می‌دهد تست‌های Chrome و Firefox را به‌صورت headless اجرا کنید.
    //
    headless: false,
    //
    // ==================
    // مشخص کردن فایل‌های تست
    // ==================
    // تعیین کنید کدام spec‌های تست باید اجرا شوند. الگو نسبت به دایرکتوری
    // فایل پیکربندی در حال اجرا است.
    //
    // specها به‌صورت آرایه‌ای از فایل‌های spec تعریف می‌شوند (به‌صورت اختیاری با استفاده از wildcardها
    // که گسترش داده می‌شوند). تست هر فایل spec در یک پروسه‌ی worker جداگانه
    // اجرا می‌شود. برای اینکه گروهی از فایل‌های spec در یک پروسه‌ی worker یکسان اجرا شوند،
    // آن‌ها را در یک آرایه درون آرایه‌ی specs قرار دهید.
    //
    // مسیر فایل‌های spec نسبت به دایرکتوری فایل پیکربندی
    // تعیین می‌شود، مگر اینکه مسیر مطلق باشد.
    //
    specs: [
        'test/spec/**',
        ['group/spec/**']
    ],
    // الگوهایی که باید مستثنی شوند.
    exclude: [
        'test/spec/multibrowser/**',
        'test/spec/mobile/**'
    ],
    //
    // ============
    // Capabilities
    // ============
    // capabilityهای خود را در اینجا تعریف کنید. WebdriverIO می‌تواند چندین capability را به‌طور همزمان
    // اجرا کند. بسته به تعداد capabilityها، WebdriverIO چندین نشست تست
    // راه‌اندازی می‌کند. درون `capabilities` خود، می‌توانید با استفاده از
    // `wdio:specs` و `wdio:exclude` تعیین کنید کدام فایل‌ها اجرا شوند تا specهای خاصی را به یک capability خاص اختصاص دهید.
    //
    // ابتدا می‌توانید تعیین کنید چند نمونه باید به‌طور همزمان راه‌اندازی شوند. فرض کنید
    // ۳ capability مختلف دارید (Chrome، Firefox و Safari) و
    // `maxInstances` را روی ۱ تنظیم کرده‌اید. wdio سه پروسه ایجاد خواهد کرد.
    //
    // بنابراین، اگر ۱۰ فایل spec داشته باشید و `maxInstances` را روی ۱۰ تنظیم کنید، تمام فایل‌های spec
    // به‌طور همزمان تست می‌شوند و ۳۰ پروسه ایجاد خواهد شد.
    //
    // این ویژگی تعیین می‌کند که چند capability از یک تست یکسان باید تست‌ها را اجرا کنند.
    //
    maxInstances: 10,
    //
    // یا برای اجرای تست‌ها با یک capability خاص محدودیت تعیین کنید.
    maxInstancesPerCapability: 10,
    //
    // متغیرهای سراسری WebdriverIO (مثلاً `browser`، `$` و `$$`) را در محیط سراسری قرار می‌دهد.
    // اگر روی `false` تنظیم کنید، باید آن‌ها را از `@wdio/globals` ایمپورت کنید. توجه: WebdriverIO
    // تزریق متغیرهای سراسری مختص فریم‌ورک تست را مدیریت نمی‌کند.
    //
    injectGlobals: true,
    //
    // اگر در کنار هم قرار دادن تمام capabilityهای مهم مشکل دارید،
    // پیکربندی‌کننده‌ی پلتفرم Sauce Labs را ببینید - ابزاری عالی برای پیکربندی capabilityهای شما:
    // https://docs.saucelabs.com/basics/platform-configurator
    //
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
        // برای اجرای chrome به‌صورت headless، فلگ‌های زیر لازم هستند
        // (به https://developers.google.com/web/updates/2017/04/headless-chrome مراجعه کنید)
        // args: ['--headless', '--disable-gpu'],
        }
        //
        // پارامتری برای نادیده گرفتن برخی یا همه‌ی فلگ‌های پیش‌فرض
        // - اگر مقدار true باشد: تمام 'default flags' مربوط به DevTools و 'default arguments' مربوط به Puppeteer نادیده گرفته می‌شوند
        // - اگر مقدار یک آرایه باشد: DevTools آرگومان‌های پیش‌فرض داده‌شده را فیلتر می‌کند
        // 'wdio:devtoolsOptions': {
        //    ignoreDefaultArgs: true,
        //    ignoreDefaultArgs: ['--disable-sync', '--disable-extensions'],
        // }
    }, {
        // maxInstances را می‌توان برای هر capability بازنویسی کرد. بنابراین اگر یک Selenium grid داخلی
        // دارید که تنها ۵ نمونه‌ی firefox در دسترس دارد، می‌توانید مطمئن شوید که بیش از
        // ۵ نمونه به‌طور همزمان راه‌اندازی نمی‌شود.
        'wdio:maxInstances': 5,
        browserName: 'firefox',
        'wdio:specs': [
            'test/ffOnly/*'
        ],
        'moz:firefoxOptions': {
          // فلگ برای فعال‌سازی حالت headless در Firefox (برای جزئیات بیشتر درباره‌ی moz:firefoxOptions به https://github.com/mozilla/geckodriver/blob/master/README.md#firefox-capabilities مراجعه کنید)
          // args: ['-headless']
        },
        // اگر outputDir مشخص شده باشد، WebdriverIO می‌تواند لاگ‌های نشست driver را ثبت کند
        // می‌توان پیکربندی کرد که کدام logTypeها مستثنی شوند.
        // excludeDriverLogs: ['*'], // برای مستثنی کردن تمام لاگ‌های نشست driver مقدار '*' را ارسال کنید
        excludeDriverLogs: ['bugreport', 'server'],
        //
        // پارامتری برای نادیده گرفتن برخی یا همه‌ی آرگومان‌های پیش‌فرض Puppeteer
        // ignoreDefaultArgs: ['-foreground'], // برای نادیده گرفتن تمام آرگومان‌های پیش‌فرض، مقدار را true قرار دهید
    }],
    //
    // فهرست اضافی از آرگومان‌های node برای استفاده هنگام راه‌اندازی پروسه‌های فرزند
    execArgv: [],
    //
    // ===================
    // پیکربندی‌های تست
    // ===================
    // تمام گزینه‌های مرتبط با نمونه‌ی WebdriverIO را در اینجا تعریف کنید
    //
    // سطح جزئیات لاگ: trace | debug | info | warn | error | silent
    logLevel: 'info',
    //
    // تنظیم سطوح لاگ مشخص برای هر logger
    // برای غیرفعال کردن logger از سطح 'silent' استفاده کنید
    logLevels: {
        webdriver: 'info',
        '@wdio/appium-service': 'info'
    },
    //
    // دایرکتوری ذخیره‌ی تمام لاگ‌ها را تعیین کنید
    outputDir: __dirname,
    //
    // اگر می‌خواهید تست‌ها فقط تا زمانی اجرا شوند که تعداد مشخصی از آن‌ها شکست بخورند، از
    // bail استفاده کنید (پیش‌فرض ۰ است - توقف نکن، همه‌ی تست‌ها را اجرا کن).
    bail: 0,
    //
    // اجرای تست را زمانی که بیش از این تعداد میلی‌ثانیه طول بکشد متوقف کنید، با احتساب از شروع
    // اولین فایل spec. فایل‌های spec در حال اجرا پایان می‌یابند و هوک‌های onComplete همچنان اجرا می‌شوند، بنابراین
    // گزارشگرها می‌توانند نتایج خود را قبل از اینکه مثلاً timeout یک job در CI پروسه را از بین ببرد، بنویسند
    // (پیش‌فرض ۰ است - بدون محدودیت).
    globalTimeout: 0,
    //
    // یک URL پایه تنظیم کنید تا فراخوانی‌های دستور `url()` کوتاه‌تر شوند. اگر پارامتر `url` شما
    // با `/` شروع شود، `baseUrl` بدون بخش path آن، به ابتدای آن اضافه می‌شود.
    //
    // اگر پارامتر `url` شما بدون scheme یا `/` شروع شود (مانند `some/path`)، `baseUrl`
    // مستقیماً به ابتدای آن اضافه می‌شود.
    baseUrl: 'http://localhost:8080',
    //
    // timeout پیش‌فرض برای تمام دستورات waitForXXX.
    waitforTimeout: 1000,
    //
    // فایل‌هایی را برای نظارت اضافه کنید (مثلاً کد برنامه یا page objectها) هنگام اجرای دستور `wdio`
    // با فلگ `--watch`. از globbing پشتیبانی می‌شود.
    filesToWatch: [
        // مثلاً اگر کد برنامه‌ام را تغییر دادم، تست‌ها دوباره اجرا شوند
        // './app/**/*.js'
    ],
    //
    // فریم‌ورکی که می‌خواهید specهای خود را با آن اجرا کنید.
    // موارد زیر پشتیبانی می‌شوند: 'mocha'، 'jasmine'، 'cucumber' و 'vitest'
    // همچنین ببینید: https://webdriver.io/docs/frameworks.html
    //
    // قبل از اجرای هر تستی، مطمئن شوید که پکیج adapter مربوط به wdio برای فریم‌ورک مورد نظر را نصب کرده‌اید.
    framework: 'mocha',
    //
    // تعداد دفعات تلاش مجدد برای کل فایل spec زمانی که به‌طور کامل شکست می‌خورد
    specFileRetries: 1,
    // تأخیر بر حسب ثانیه بین تلاش‌های مجدد فایل spec
    specFileRetriesDelay: 0,
    // اینکه آیا فایل‌های spec تلاش‌مجدد باید بلافاصله اجرا شوند یا به انتهای صف منتقل شوند
    specFileRetriesDeferred: false,
    //
    // گزارشگر تست برای stdout.
    // تنها گزارشگری که به‌طور پیش‌فرض پشتیبانی می‌شود 'dot' است
    // همچنین ببینید: https://webdriver.io/docs/dot-reporter.html ، و در ستون سمت چپ روی "Reporters" کلیک کنید
    reporters: [
        'dot',
        ['allure', {
            //
            // اگر از گزارشگر "allure" استفاده می‌کنید، باید دایرکتوری‌ای را تعریف کنید که
            // WebdriverIO تمام گزارش‌های allure را در آن ذخیره کند.
            outputDir: './'
        }]
    ],
    //
    // گزینه‌هایی که به Mocha ارسال می‌شوند.
    // فهرست کامل را در این آدرس ببینید: http://mochajs.org
    mochaOpts: {
        ui: 'bdd'
    },
    //
    // گزینه‌هایی که به Jasmine ارسال می‌شوند.
    // همچنین ببینید: https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-jasmine-framework#jasmineopts-options
    jasmineOpts: {
        //
        // timeout پیش‌فرض Jasmine
        defaultTimeoutInterval: 5000,
        //
        // فریم‌ورک Jasmine امکان رهگیری هر assertion را فراهم می‌کند تا وضعیت برنامه
        // یا وب‌سایت را بسته به نتیجه ثبت کنید. برای مثال، گرفتن اسکرین‌شات هر بار که
        // یک assertion شکست می‌خورد بسیار کاربردی است.
        expectationResultHandler: function(passed, assertion) {
            // کاری انجام دهید
        },
        //
        // استفاده از قابلیت grep مختص Jasmine
        grep: null,
        invertGrep: null
    },
    //
    // اگر از Cucumber استفاده می‌کنید، باید مشخص کنید که step definitionهای شما کجا قرار دارند.
    // همچنین ببینید: https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options
    cucumberOpts: {
        require: [],        // <string[]> (file/dir) فایل‌ها را قبل از اجرای featureها require می‌کند
        backtrace: false,   // <boolean> نمایش backtrace کامل برای خطاها
        compiler: [],       // <string[]> ("extension:module") فایل‌هایی با EXTENSION داده‌شده را پس از require کردن MODULE، require می‌کند (قابل تکرار)
        dryRun: false,      // <boolean> فراخوانی formatterها بدون اجرای stepها
        failFast: false,    // <boolean> لغو اجرا در اولین شکست
        snippets: true,     // <boolean> پنهان کردن snippetهای step definition برای stepهای pending
        source: true,       // <boolean> پنهان کردن URIهای منبع
        strict: true,       // <boolean> شکست اجرا در صورت وجود step در حالت pending
        tags: '',           // <string> (expression) فقط featureها یا سناریوهایی را اجرا می‌کند که tagهایشان با عبارت مطابقت دارد
        timeout: 60000,     // <number> timeout برای step definitionها
        ignoreUndefinedDefinitions: false, // <boolean> این تنظیم را فعال کنید تا definitionهای تعریف‌نشده به‌عنوان هشدار در نظر گرفته شوند.
        scenarioLevelReporter: false // این را فعال کنید تا webdriver.io طوری رفتار کند که گویی سناریوها، و نه stepها، تست هستند.
    },
    // یک مسیر سفارشی برای tsconfig مشخص کنید - WDIO از `tsx` برای کامپایل فایل‌های TypeScript استفاده می‌کند
    // TSConfig شما به‌طور خودکار از دایرکتوری کاری فعلی تشخیص داده می‌شود
    // اما می‌توانید یک مسیر سفارشی را در اینجا یا با تنظیم متغیر محیطی TSX_TSCONFIG_PATH مشخص کنید
    // مستندات `tsx` را ببینید: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path
    //
    // توجه: در صورت مشخص شدن متغیر محیطی TSX_TSCONFIG_PATH و/یا آرگومان cli --tsConfigPath، این تنظیم بازنویسی می‌شود.
    // اگر node نتواند فایل wdio.conf.ts شما را بدون کمک tsx تجزیه کند، این تنظیم نادیده گرفته می‌شود، مثلاً اگر path
    // aliasهایی در tsconfig.json تنظیم کرده باشید و از آن‌ها درون فایل wdio.config.ts خود استفاده کنید.
    // فقط زمانی از این استفاده کنید که از فایل پیکربندی .js استفاده می‌کنید یا فایل پیکربندی .ts شما JavaScript معتبر است.
    tsConfigPath: 'path/to/tsconfig.json',
    //
    // =====
    // هوک‌ها
    // =====
    // WebdriverIO چندین هوک ارائه می‌دهد که می‌توانید برای مداخله در فرایند تست از آن‌ها استفاده کنید تا
    // آن را بهبود دهید و سرویس‌هایی پیرامون آن بسازید. می‌توانید یک تابع واحد یا آرایه‌ای از
    // متدها را به آن اختصاص دهید. اگر یکی از آن‌ها یک promise برگرداند، WebdriverIO منتظر می‌ماند تا آن promise
    // resolve شود و سپس ادامه می‌دهد.
    //
    /**
     * یک بار قبل از راه‌اندازی تمام workerها اجرا می‌شود.
     * @param {object} config شیء پیکربندی wdio
     * @param {Array.<Object>} capabilities فهرست جزئیات capabilityها
     */
    onPrepare: function (config, capabilities) {
    },
    /**
     * قبل از ایجاد یک پروسه‌ی worker اجرا می‌شود و می‌تواند برای مقداردهی اولیه‌ی سرویس خاص
     * برای آن worker و همچنین تغییر محیط‌های runtime به‌صورت async استفاده شود.
     * @param  {string} cid      شناسه‌ی capability (مثلاً 0-0)
     * @param  {object} caps     شیء حاوی capabilityها برای نشستی که در worker ایجاد خواهد شد
     * @param  {object} specs    specهایی که در پروسه‌ی worker اجرا می‌شوند
     * @param  {object} args     شیئی که پس از مقداردهی اولیه‌ی worker با پیکربندی اصلی ادغام می‌شود
     * @param  {object} execArgv فهرست آرگومان‌های رشته‌ای ارسال‌شده به پروسه‌ی worker
     */
    onWorkerStart: function (cid, caps, specs, args, execArgv) {
    },
    /**
     * پس از خروج یک پروسه‌ی worker اجرا می‌شود.
     * @param  {string} cid      شناسه‌ی capability (مثلاً 0-0)
     * @param  {number} exitCode ۰ - موفقیت، ۱ - شکست
     * @param  {object} specs    specهایی که در پروسه‌ی worker اجرا می‌شوند
     * @param  {number} retries  تعداد تلاش‌های مجدد استفاده‌شده
     */
    onWorkerEnd: function (cid, exitCode, specs, retries) {
    },
    /**
     * قبل از مقداردهی اولیه‌ی نشست webdriver و فریم‌ورک تست اجرا می‌شود. به شما امکان می‌دهد
     * پیکربندی‌ها را بسته به capability یا spec تغییر دهید.
     * @param {object} config شیء پیکربندی wdio
     * @param {Array.<Object>} capabilities فهرست جزئیات capabilityها
     * @param {Array.<String>} specs فهرست مسیرهای فایل‌های spec که قرار است اجرا شوند
     */
    beforeSession: function (config, capabilities, specs) {
    },
    /**
     * قبل از شروع اجرای تست اجرا می‌شود. در این نقطه می‌توانید به تمام متغیرهای سراسری
     * مانند `browser` دسترسی داشته باشید. این بهترین مکان برای تعریف دستورات سفارشی است.
     * @param {Array.<Object>} capabilities فهرست جزئیات capabilityها
     * @param {Array.<String>} specs        فهرست مسیرهای فایل‌های spec که قرار است اجرا شوند
     * @param {object}         browser      نمونه‌ی نشست browser/device ایجادشده
     */
    before: function (capabilities, specs, browser) {
    },
    /**
     * قبل از شروع suite اجرا می‌شود (فقط در Mocha/Jasmine).
     * @param {object} suite جزئیات suite
     */
    beforeSuite: function (suite) {
    },
    /**
     * این هوک _قبل_ از شروع هر هوک درون suite اجرا می‌شود.
     * (برای مثال، این قبل از فراخوانی `before`، `beforeEach`، `after`، `afterEach` در Mocha اجرا می‌شود.). در Cucumber، `context` همان شیء World است.
     *
     */
    beforeHook: function (test, context, hookName) {
    },
    /**
     * هوکی که _پس_ از پایان هر هوک درون suite اجرا می‌شود.
     * (برای مثال، این پس از فراخوانی `before`، `beforeEach`، `after`، `afterEach` در Mocha اجرا می‌شود.). در Cucumber، `context` همان شیء World است.
     */
    afterHook: function (test, context, { error, result, duration, passed, retries }, hookName) {
    },
    /**
     * تابعی که قبل از یک تست اجرا می‌شود (فقط در Mocha، Jasmine و Vitest)
     * @param {object} test    شیء تست
     * @param {object} context شیء scope که تست با آن اجرا شده است
     */
    beforeTest: function (test, context) {
    },
    /**
     * قبل از اجرای یک دستور WebdriverIO اجرا می‌شود.
     * @param {string} commandName نام دستور هوک
     * @param {Array} args آرگومان‌هایی که دستور دریافت می‌کند
     */
    beforeCommand: function (commandName, args) {
    },
    /**
     * پس از اجرای یک دستور WebdriverIO اجرا می‌شود
     * @param {string} commandName نام دستور هوک
     * @param {Array} args آرگومان‌هایی که دستور دریافت می‌کند
     * @param {*} result نتیجه‌ی دستور
     * @param {Error} error شیء خطا، در صورت وجود
     */
    afterCommand: function (commandName, args, result, error) {
    },
    /**
     * تابعی که پس از یک تست اجرا می‌شود (فقط در Mocha، Jasmine و Vitest)
     * @param {object}  test             شیء تست
     * @param {object}  context          شیء scope که تست با آن اجرا شده است
     * @param {Error}   result.error     شیء خطا در صورت شکست تست، در غیر این صورت `undefined`
     * @param {*}       result.result    شیء بازگشتی تابع تست
     * @param {number}  result.duration  مدت زمان تست
     * @param {boolean} result.passed    اگر تست موفق باشد true، در غیر این صورت false
     * @param {object}  result.retries   اطلاعات مربوط به تلاش‌های مجدد spec، مثلاً `{ attempts: 0, limit: 0 }`
     */
    afterTest: function (test, context, { error, result, duration, passed, retries }) {
    },
    /**
     * هوکی که پس از پایان suite اجرا می‌شود (فقط در Mocha/Jasmine).
     * @param {object} suite جزئیات suite
     */
    afterSuite: function (suite) {
    },
    /**
     * پس از اتمام تمام تست‌ها اجرا می‌شود. همچنان به تمام متغیرهای سراسری
     * تست دسترسی دارید.
     * @param {number} result ۰ - تست موفق، ۱ - تست ناموفق
     * @param {Array.<Object>} capabilities فهرست جزئیات capabilityها
     * @param {Array.<String>} specs فهرست مسیرهای فایل‌های spec که اجرا شدند
     */
    after: function (result, capabilities, specs) {
    },
    /**
     * بلافاصله پس از پایان دادن به نشست webdriver اجرا می‌شود.
     * @param {object} config شیء پیکربندی wdio
     * @param {Array.<Object>} capabilities فهرست جزئیات capabilityها
     * @param {Array.<String>} specs فهرست مسیرهای فایل‌های spec که اجرا شدند
     */
    afterSession: function (config, capabilities, specs) {
    },
    /**
     * پس از خاموش شدن تمام workerها و زمانی که پروسه در آستانه‌ی خروج است اجرا می‌شود.
     * خطایی که در هوک `onComplete` رخ دهد باعث شکست اجرای تست می‌شود.
     * @param {object} exitCode ۰ - موفقیت، ۱ - شکست
     * @param {object} config شیء پیکربندی wdio
     * @param {Array.<Object>} capabilities فهرست جزئیات capabilityها
     * @param {<Object>} results شیء حاوی نتایج تست
     */
    onComplete: function (exitCode, config, capabilities, results) {
    },
    /**
    * هنگام وقوع یک refresh اجرا می‌شود.
    * @param {string} oldSessionId شناسه‌ی نشست قدیمی
    * @param {string} newSessionId شناسه‌ی نشست جدید
    */
    onReload: function(oldSessionId, newSessionId) {
    },
    /**
     * هوک‌های Cucumber
     *
     * قبل از یک Feature در Cucumber اجرا می‌شود.
     * @param {string}                   uri      مسیر فایل feature
     * @param {GherkinDocument.IFeature} feature  شیء feature در Cucumber
     */
    beforeFeature: function (uri, feature) {
    },
    /**
     *
     * قبل از یک Scenario در Cucumber اجرا می‌شود.
     * @param {ITestCaseHookParameter} world    شیء world حاوی اطلاعات pickle و step تست
     * @param {object}                 context  شیء World در Cucumber
     */
    beforeScenario: function (world, context) {
    },
    /**
     *
     * قبل از یک Step در Cucumber اجرا می‌شود.
     * @param {Pickle.IPickleStep} step     داده‌های step
     * @param {IPickle}            scenario pickle سناریو
     * @param {object}             context  شیء World در Cucumber
     */
    beforeStep: function (step, scenario, context) {
    },
    /**
     *
     * پس از یک Step در Cucumber اجرا می‌شود.
     * @param {Pickle.IPickleStep} step             داده‌های step
     * @param {IPickle}            scenario         pickle سناریو
     * @param {object}             result           شیء نتایج حاوی نتایج سناریو
     * @param {boolean}            result.passed    اگر سناریو موفق باشد true
     * @param {string}             result.error     پشته‌ی خطا در صورت شکست سناریو
     * @param {number}             result.duration  مدت زمان سناریو بر حسب میلی‌ثانیه
     * @param {object}             context          شیء World در Cucumber
     */
    afterStep: function (step, scenario, result, context) {
    },
    /**
     *
     * پس از یک Scenario در Cucumber اجرا می‌شود.
     * @param {ITestCaseHookParameter} world            شیء world حاوی اطلاعات pickle و step تست
     * @param {object}                 result           شیء نتایج حاوی نتایج سناریو `{passed: boolean, error: string, duration: number}`
     * @param {boolean}                result.passed    اگر سناریو موفق باشد true
     * @param {string}                 result.error     پشته‌ی خطا در صورت شکست سناریو
     * @param {number}                 result.duration  مدت زمان سناریو بر حسب میلی‌ثانیه
     * @param {object}                 context          شیء World در Cucumber
     */
    afterScenario: function (world, result, context) {
    },
    /**
     *
     * پس از یک Feature در Cucumber اجرا می‌شود.
     * @param {string}                   uri      مسیر فایل feature
     * @param {GherkinDocument.IFeature} feature  شیء feature در Cucumber
     */
    afterFeature: function (uri, feature) {
    },
    /**
     * قبل از اینکه کتابخانه‌ی assertion در WebdriverIO یک assertion انجام دهد اجرا می‌شود.
     * @param {object} params                 اطلاعات assertion
     * @param {string} params.matcherName     نام matcher که تست فراخوانی کرده است (برای یک alias، نام alias)
     * @param {*}      params.expectedValue   مقداری که به matcher ارسال می‌شود
     * @param {object} params.options         گزینه‌های assertion
     */
    beforeAssertion: function (params) {
    },
    /**
     * پس از اینکه کتابخانه‌ی assertion در WebdriverIO یک assertion انجام دهد اجرا می‌شود.
     * @param {object} params                 اطلاعات assertion، مشابه `beforeAssertion`
     * @param {object} params.result          نتیجه‌ی matcher، شامل `pass` (boolean) و `message()`.
     *                                        `pass` زمانی true است که مقدار مطابقت داشته باشد، همچنین با `.not`
     */
    afterAssertion: function (params) {
    }
}
```

همچنین می‌توانید فایلی با تمام گزینه‌ها و حالت‌های ممکن را در [پوشه‌ی example](https://github.com/webdriverio/webdriverio/blob/main/examples/wdio.conf.js) پیدا کنید.