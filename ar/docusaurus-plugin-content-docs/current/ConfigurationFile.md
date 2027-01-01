---
id: configurationfile
title: ملف الإعدادات
description: "تصفح مثالاً مشروحاً لملف wdio.conf.js يسرد كل خيارات مشغل الاختبارات والقدرات (capabilities) والخطافات (hooks) المدعومة مع شرح لكل منها."
---

يحتوي ملف الإعدادات على جميع المعلومات اللازمة لتشغيل مجموعة اختباراتك. وهو وحدة NodeJS تُصدِّر كائن JSON.

فيما يلي مثال على إعدادات تتضمن جميع الخصائص المدعومة مع معلومات إضافية:

```js
export const config = {

    // ==================================
    // أين يجب تشغيل اختبارك
    // ==================================
    //
    runner: 'local',
    //
    // =====================
    // إعدادات الخادم
    // =====================
    // عنوان المضيف لخادم Selenium قيد التشغيل. هذه المعلومة غالباً غير ضرورية، إذ إن
    // WebdriverIO يتصل تلقائياً بـ localhost. كذلك إذا كنت تستخدم إحدى
    // الخدمات السحابية المدعومة مثل Sauce Labs أو Browserstack أو Testing Bot أو TestMu AI (المعروفة سابقاً بـ LambdaTest)، فلا
    // تحتاج أيضاً إلى تحديد معلومات المضيف والمنفذ (لأن WebdriverIO يستطيع استنتاجها
    // من معلومات المستخدم والمفتاح). أما إذا كنت تستخدم واجهة Selenium خلفية
    // خاصة، فيجب عليك تحديد `hostname` و`port` و`path` هنا.
    //
    hostname: 'localhost',
    port: 4444,
    path: '/',
    // البروتوكول: http | https
    // protocol: 'http',
    //
    // =================
    // مزودو الخدمات
    // =================
    // يدعم WebdriverIO كلاً من Sauce Labs وBrowserstack وTesting Bot وTestMu AI (المعروفة سابقاً بـ LambdaTest). (يُفترض أن يعمل
    // مزودو الخدمات السحابية الآخرون أيضاً.) تحدد هذه الخدمات قيم `user` و`key` (أو مفتاح الوصول)
    // الخاصة التي يجب وضعها هنا من أجل الاتصال بهذه الخدمات.
    //
    user: 'webdriverio',
    key:  'xxxxxxxxxxxxxxxx-xxxxxx-xxxxx-xxxxxxxxx',

    // إذا كنت تشغل اختباراتك على Sauce Labs، يمكنك تحديد المنطقة التي تريد تشغيل اختباراتك
    // فيها عبر الخاصية `region`. الاختصارات المتاحة للمناطق هي `us` (الافتراضية) و`eu`.
    // تُستخدم هذه المناطق لسحابة الأجهزة الافتراضية في Sauce Labs وسحابة الأجهزة الحقيقية في Sauce Labs.
    // إذا لم تحدد المنطقة، فستكون القيمة الافتراضية `us`.
    region: 'us',
    //
    // توفر Sauce Labs [خدمة التشغيل بدون واجهة](https://saucelabs.com/products/web-testing/sauce-headless-testing)
    // التي تتيح لك تشغيل اختبارات Chrome وFirefox بدون واجهة رسومية.
    //
    headless: false,
    //
    // ==================
    // تحديد ملفات الاختبار
    // ==================
    // حدد ملفات الاختبار (specs) التي يجب تشغيلها. يكون النمط نسبياً إلى مجلد
    // ملف الإعدادات الذي يتم تشغيله.
    //
    // تُعرَّف ملفات الاختبار كمصفوفة من الملفات (مع إمكانية استخدام أحرف البدل
    // التي سيتم توسيعها). سيتم تشغيل اختبار كل ملف في عملية عامل (worker)
    // منفصلة. لتشغيل مجموعة من ملفات الاختبار في عملية العامل نفسها،
    // ضعها داخل مصفوفة ضمن مصفوفة specs.
    //
    // سيتم حل مسار ملفات الاختبار نسبةً إلى مجلد
    // ملف الإعدادات ما لم يكن مساراً مطلقاً.
    //
    specs: [
        'test/spec/**',
        ['group/spec/**']
    ],
    // الأنماط المراد استثناؤها.
    exclude: [
        'test/spec/multibrowser/**',
        'test/spec/mobile/**'
    ],
    //
    // ============
    // القدرات (Capabilities)
    // ============
    // عرّف قدراتك هنا. يستطيع WebdriverIO تشغيل عدة قدرات في الوقت
    // نفسه. وبحسب عدد القدرات، يطلق WebdriverIO عدة جلسات
    // اختبار. ضمن `capabilities` يمكنك تجاوز الملفات التي يتم تشغيلها باستخدام
    // `wdio:specs` و`wdio:exclude` من أجل تخصيص ملفات اختبار معينة لقدرة معينة.
    //
    // أولاً، يمكنك تحديد عدد النسخ التي يجب تشغيلها في الوقت نفسه. لنفترض
    // أن لديك 3 قدرات مختلفة (Chrome وFirefox وSafari) وقد
    // ضبطت `maxInstances` على 1. سيُنشئ wdio ثلاث عمليات.
    //
    // وبالتالي، إذا كان لديك 10 ملفات اختبار وضبطت `maxInstances` على 10، فسيتم اختبار جميع الملفات
    // في الوقت نفسه وسيتم إنشاء 30 عملية.
    //
    // تتحكم هذه الخاصية في عدد القدرات من الاختبار نفسه التي يجب أن تشغّل الاختبارات.
    //
    maxInstances: 10,
    //
    // أو حدد حداً لتشغيل الاختبارات بقدرة معينة.
    maxInstancesPerCapability: 10,
    //
    // يُدرج المتغيرات العامة لـ WebdriverIO (مثل `browser` و`$` و`$$`) في البيئة العامة.
    // إذا ضبطتها على `false`، فيجب عليك الاستيراد من `@wdio/globals`. ملاحظة: لا يتولى WebdriverIO
    // حقن المتغيرات العامة الخاصة بإطار الاختبار.
    //
    injectGlobals: true,
    //
    // إذا واجهت صعوبة في جمع كل القدرات المهمة معاً، فراجع
    // أداة تهيئة المنصات من Sauce Labs - وهي أداة رائعة لتهيئة قدراتك:
    // https://docs.saucelabs.com/basics/platform-configurator
    //
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
        // لتشغيل Chrome بدون واجهة، يلزم استخدام الخيارات التالية
        // (راجع https://developers.google.com/web/updates/2017/04/headless-chrome)
        // args: ['--headless', '--disable-gpu'],
        }
        //
        // معامل لتجاهل بعض أو كل الخيارات الافتراضية
        // - إذا كانت القيمة true: تجاهل كل 'الخيارات الافتراضية' لـ DevTools و'الوسائط الافتراضية' لـ Puppeteer
        // - إذا كانت القيمة مصفوفة: يقوم DevTools بتصفية الوسائط الافتراضية المحددة
        // 'wdio:devtoolsOptions': {
        //    ignoreDefaultArgs: true,
        //    ignoreDefaultArgs: ['--disable-sync', '--disable-extensions'],
        // }
    }, {
        // يمكن تجاوز maxInstances لكل قدرة. فإذا كانت لديك شبكة Selenium داخلية
        // لا يتوفر فيها سوى 5 نسخ من Firefox، يمكنك التأكد من عدم تشغيل أكثر من
        // 5 نسخ في الوقت نفسه.
        'wdio:maxInstances': 5,
        browserName: 'firefox',
        'wdio:specs': [
            'test/ffOnly/*'
        ],
        'moz:firefoxOptions': {
          // خيار لتفعيل وضع Firefox بدون واجهة (راجع https://github.com/mozilla/geckodriver/blob/master/README.md#firefox-capabilities لمزيد من التفاصيل حول moz:firefoxOptions)
          // args: ['-headless']
        },
        // إذا تم توفير outputDir، يمكن لـ WebdriverIO التقاط سجلات جلسة المشغّل (driver)
        // ومن الممكن تحديد أنواع السجلات (logTypes) المراد استثناؤها.
        // excludeDriverLogs: ['*'], // مرر '*' لاستثناء جميع سجلات جلسة المشغّل
        excludeDriverLogs: ['bugreport', 'server'],
        //
        // معامل لتجاهل بعض أو كل الوسائط الافتراضية لـ Puppeteer
        // ignoreDefaultArgs: ['-foreground'], // اضبط القيمة على true لتجاهل جميع الوسائط الافتراضية
    }],
    //
    // قائمة إضافية من وسائط node لاستخدامها عند تشغيل العمليات الفرعية
    execArgv: [],
    //
    // ===================
    // إعدادات الاختبار
    // ===================
    // عرّف هنا جميع الخيارات ذات الصلة بنسخة WebdriverIO
    //
    // مستوى تفصيل السجلات: trace | debug | info | warn | error | silent
    logLevel: 'info',
    //
    // اضبط مستويات سجلات محددة لكل مُسجِّل
    // استخدم المستوى 'silent' لتعطيل المُسجِّل
    logLevels: {
        webdriver: 'info',
        '@wdio/appium-service': 'info'
    },
    //
    // حدد المجلد الذي ستُخزَّن فيه جميع السجلات
    outputDir: __dirname,
    //
    // إذا كنت تريد تشغيل اختباراتك فقط حتى يفشل عدد معين منها، فاستخدم
    // bail (القيمة الافتراضية 0 - لا توقف، شغّل جميع الاختبارات).
    bail: 0,
    //
    // أوقف تشغيل الاختبارات بمجرد أن يستغرق وقتاً أطول من هذا العدد من الميلي ثانية، محسوباً من بداية
    // أول ملف اختبار. يتم إنهاء ملفات الاختبار قيد التشغيل وتظل خطافات onComplete تعمل، بحيث
    // يمكن للمُبلِّغين كتابة نتائجهم قبل أن تُنهي مثلاً مهلةُ مهمة CI العملية
    // (القيمة الافتراضية 0 - بلا حد).
    globalTimeout: 0,
    //
    // حدد عنوان URL أساسياً لاختصار استدعاءات أمر `url()`. إذا بدأ المعامل `url`
    // بـ `/`، فستتم إضافة `baseUrl` في بدايته، دون تضمين جزء المسار من `baseUrl`.
    //
    // إذا بدأ المعامل `url` بدون بروتوكول أو `/` (مثل `some/path`)، فستتم إضافة `baseUrl`
    // في بدايته مباشرةً.
    baseUrl: 'http://localhost:8080',
    //
    // المهلة الافتراضية لجميع أوامر waitForXXX.
    waitforTimeout: 1000,
    //
    // أضف ملفات لمراقبتها (مثل كود التطبيق أو كائنات الصفحات) عند تشغيل الأمر `wdio`
    // مع الخيار `--watch`. أنماط Glob مدعومة.
    filesToWatch: [
        // مثلاً: أعد تشغيل الاختبارات إذا غيّرت كود تطبيقي
        // './app/**/*.js'
    ],
    //
    // إطار العمل الذي تريد تشغيل اختباراتك به.
    // الأطر المدعومة هي: 'mocha' و'jasmine' و'cucumber' و'vitest'
    // راجع أيضاً: https://webdriver.io/docs/frameworks.html
    //
    // تأكد من تثبيت حزمة محوّل wdio لإطار العمل المحدد قبل تشغيل أي اختبارات.
    framework: 'mocha',
    //
    // عدد مرات إعادة محاولة ملف الاختبار بالكامل عندما يفشل ككل
    specFileRetries: 1,
    // التأخير بالثواني بين محاولات إعادة تشغيل ملف الاختبار
    specFileRetriesDelay: 0,
    // ما إذا كان يجب إعادة محاولة ملفات الاختبار فوراً أو تأجيلها إلى نهاية قائمة الانتظار
    specFileRetriesDeferred: false,
    //
    // مُبلِّغ الاختبارات لمخرجات stdout.
    // المُبلِّغ الوحيد المدعوم افتراضياً هو 'dot'
    // راجع أيضاً: https://webdriver.io/docs/dot-reporter.html ، وانقر على "Reporters" في العمود الأيسر
    reporters: [
        'dot',
        ['allure', {
            //
            // إذا كنت تستخدم المُبلِّغ "allure"، فيجب عليك تحديد المجلد الذي
            // يجب أن يحفظ فيه WebdriverIO جميع تقارير allure.
            outputDir: './'
        }]
    ],
    //
    // الخيارات التي سيتم تمريرها إلى Mocha.
    // راجع القائمة الكاملة على: http://mochajs.org
    mochaOpts: {
        ui: 'bdd'
    },
    //
    // الخيارات التي سيتم تمريرها إلى Jasmine.
    // راجع أيضاً: https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-jasmine-framework#jasmineopts-options
    jasmineOpts: {
        //
        // المهلة الافتراضية لـ Jasmine
        defaultTimeoutInterval: 5000,
        //
        // يتيح إطار Jasmine اعتراض كل تأكيد (assertion) من أجل تسجيل حالة التطبيق
        // أو الموقع بحسب النتيجة. على سبيل المثال، من المفيد جداً التقاط لقطة شاشة في كل مرة
        // يفشل فيها تأكيد.
        expectationResultHandler: function(passed, assertion) {
            // قم بشيء ما
        },
        //
        // استفد من وظيفة grep الخاصة بـ Jasmine
        grep: null,
        invertGrep: null
    },
    //
    // إذا كنت تستخدم Cucumber، فيجب عليك تحديد مكان تعريفات الخطوات الخاصة بك.
    // راجع أيضاً: https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options
    cucumberOpts: {
        require: [],        // <string[]> (ملف/مجلد) تحميل الملفات قبل تنفيذ الميزات
        backtrace: false,   // <boolean> عرض التتبع الكامل للأخطاء
        compiler: [],       // <string[]> ("extension:module") تحميل الملفات ذات الامتداد EXTENSION بعد تحميل MODULE (قابل للتكرار)
        dryRun: false,      // <boolean> استدعاء المنسِّقات دون تنفيذ الخطوات
        failFast: false,    // <boolean> إيقاف التشغيل عند أول فشل
        snippets: true,     // <boolean> إخفاء مقتطفات تعريفات الخطوات للخطوات المعلقة
        source: true,       // <boolean> إخفاء عناوين URI للمصدر
        strict: true,       // <boolean> إفشال التشغيل عند وجود خطوة معلقة
        tags: '',           // <string> (تعبير) تنفيذ الميزات أو السيناريوهات ذات الوسوم المطابقة للتعبير فقط
        timeout: 60000,     // <number> المهلة لتعريفات الخطوات
        ignoreUndefinedDefinitions: false, // <boolean> فعّل هذا الإعداد لمعاملة التعريفات غير المعرّفة كتحذيرات.
        scenarioLevelReporter: false // فعّل هذا لجعل webdriver.io يتصرف كما لو أن السيناريوهات وليس الخطوات هي الاختبارات.
    },
    // حدد مساراً مخصصاً لملف tsconfig - يستخدم WDIO أداة `tsx` لترجمة ملفات TypeScript
    // يتم اكتشاف ملف TSConfig تلقائياً من مجلد العمل الحالي
    // ولكن يمكنك تحديد مسار مخصص هنا أو عن طريق ضبط متغير البيئة TSX_TSCONFIG_PATH
    // راجع توثيق `tsx`: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path
    //
    // ملاحظة: سيتم تجاوز هذا الإعداد بواسطة متغير البيئة TSX_TSCONFIG_PATH و/أو وسيط سطر الأوامر --tsConfigPath إذا تم تحديدهما.
    // سيتم تجاهل هذا الإعداد إذا لم يتمكن node من تحليل ملف wdio.conf.ts دون مساعدة من tsx، مثلاً إذا كانت لديك
    // أسماء مستعارة للمسارات مُعدّة في tsconfig.json وتستخدم هذه الأسماء المستعارة داخل ملف wdio.config.ts.
    // استخدم هذا فقط إذا كنت تستخدم ملف إعدادات .js أو كان ملف إعدادات .ts الخاص بك كود JavaScript صالحاً.
    tsConfigPath: 'path/to/tsconfig.json',
    //
    // =====
    // الخطافات (Hooks)
    // =====
    // يوفر WebdriverIO عدة خطافات يمكنك استخدامها للتدخل في عملية الاختبار من أجل تحسينها
    // وبناء خدمات حولها. يمكنك إما تطبيق دالة واحدة عليها أو مصفوفة من
    // الدوال. إذا أعادت إحداها وعداً (promise)، فسينتظر WebdriverIO حتى يتم
    // حل ذلك الوعد للمتابعة.
    //
    /**
     * يُنفَّذ مرة واحدة قبل إطلاق جميع العمّال.
     * @param {object} config كائن إعدادات wdio
     * @param {Array.<Object>} capabilities قائمة بتفاصيل القدرات
     */
    onPrepare: function (config, capabilities) {
    },
    /**
     * يُنفَّذ قبل إنشاء عملية العامل ويمكن استخدامه لتهيئة خدمة معينة
     * لذلك العامل وكذلك لتعديل بيئات التشغيل بشكل غير متزامن.
     * @param  {string} cid      معرّف القدرة (مثل 0-0)
     * @param  {object} caps     كائن يحتوي على القدرات للجلسة التي سيتم إنشاؤها في العامل
     * @param  {object} specs    ملفات الاختبار التي سيتم تشغيلها في عملية العامل
     * @param  {object} args     كائن سيتم دمجه مع الإعدادات الرئيسية بمجرد تهيئة العامل
     * @param  {object} execArgv قائمة بالوسائط النصية الممررة إلى عملية العامل
     */
    onWorkerStart: function (cid, caps, specs, args, execArgv) {
    },
    /**
     * يُنفَّذ بعد خروج عملية العامل.
     * @param  {string} cid      معرّف القدرة (مثل 0-0)
     * @param  {number} exitCode 0 - نجاح، 1 - فشل
     * @param  {object} specs    ملفات الاختبار التي سيتم تشغيلها في عملية العامل
     * @param  {number} retries  عدد إعادات المحاولة المستخدمة
     */
    onWorkerEnd: function (cid, exitCode, specs, retries) {
    },
    /**
     * يُنفَّذ قبل تهيئة جلسة webdriver وإطار الاختبار. يتيح لك
     * تعديل الإعدادات بحسب القدرة أو ملف الاختبار.
     * @param {object} config كائن إعدادات wdio
     * @param {Array.<Object>} capabilities قائمة بتفاصيل القدرات
     * @param {Array.<String>} specs قائمة بمسارات ملفات الاختبار التي سيتم تشغيلها
     */
    beforeSession: function (config, capabilities, specs) {
    },
    /**
     * يُنفَّذ قبل بدء تنفيذ الاختبارات. في هذه المرحلة يمكنك الوصول إلى جميع المتغيرات
     * العامة مثل `browser`. إنه المكان المثالي لتعريف الأوامر المخصصة.
     * @param {Array.<Object>} capabilities قائمة بتفاصيل القدرات
     * @param {Array.<String>} specs        قائمة بمسارات ملفات الاختبار التي سيتم تشغيلها
     * @param {object}         browser      نسخة جلسة المتصفح/الجهاز التي تم إنشاؤها
     */
    before: function (capabilities, specs, browser) {
    },
    /**
     * يُنفَّذ قبل بدء المجموعة (في Mocha/Jasmine فقط).
     * @param {object} suite تفاصيل المجموعة
     */
    beforeSuite: function (suite) {
    },
    /**
     * يُنفَّذ هذا الخطاف _قبل_ بدء كل خطاف ضمن المجموعة.
     * (على سبيل المثال، يعمل هذا قبل استدعاء `before` و`beforeEach` و`after` و`afterEach` في Mocha.). في Cucumber يكون `context` هو كائن World.
     *
     */
    beforeHook: function (test, context, hookName) {
    },
    /**
     * خطاف يُنفَّذ _بعد_ انتهاء كل خطاف ضمن المجموعة.
     * (على سبيل المثال، يعمل هذا بعد استدعاء `before` و`beforeEach` و`after` و`afterEach` في Mocha.). في Cucumber يكون `context` هو كائن World.
     */
    afterHook: function (test, context, { error, result, duration, passed, retries }, hookName) {
    },
    /**
     * دالة تُنفَّذ قبل الاختبار (في Mocha وJasmine وVitest فقط)
     * @param {object} test    كائن الاختبار
     * @param {object} context كائن النطاق الذي نُفِّذ به الاختبار
     */
    beforeTest: function (test, context) {
    },
    /**
     * يعمل قبل تنفيذ أمر WebdriverIO.
     * @param {string} commandName اسم أمر الخطاف
     * @param {Array} args الوسائط التي سيستقبلها الأمر
     */
    beforeCommand: function (commandName, args) {
    },
    /**
     * يعمل بعد تنفيذ أمر WebdriverIO
     * @param {string} commandName اسم أمر الخطاف
     * @param {Array} args الوسائط التي سيستقبلها الأمر
     * @param {*} result نتيجة الأمر
     * @param {Error} error كائن الخطأ، إن وجد
     */
    afterCommand: function (commandName, args, result, error) {
    },
    /**
     * دالة تُنفَّذ بعد الاختبار (في Mocha وJasmine وVitest فقط)
     * @param {object}  test             كائن الاختبار
     * @param {object}  context          كائن النطاق الذي نُفِّذ به الاختبار
     * @param {Error}   result.error     كائن الخطأ في حال فشل الاختبار، وإلا `undefined`
     * @param {*}       result.result    الكائن المُعاد من دالة الاختبار
     * @param {number}  result.duration  مدة الاختبار
     * @param {boolean} result.passed    true إذا نجح الاختبار، وإلا false
     * @param {object}  result.retries   معلومات حول إعادات المحاولة المتعلقة بملف الاختبار، مثل `{ attempts: 0, limit: 0 }`
     */
    afterTest: function (test, context, { error, result, duration, passed, retries }) {
    },
    /**
     * خطاف يُنفَّذ بعد انتهاء المجموعة (في Mocha/Jasmine فقط).
     * @param {object} suite تفاصيل المجموعة
     */
    afterSuite: function (suite) {
    },
    /**
     * يُنفَّذ بعد انتهاء جميع الاختبارات. لا يزال بإمكانك الوصول إلى جميع المتغيرات العامة من
     * الاختبار.
     * @param {number} result 0 - نجاح الاختبار، 1 - فشل الاختبار
     * @param {Array.<Object>} capabilities قائمة بتفاصيل القدرات
     * @param {Array.<String>} specs قائمة بمسارات ملفات الاختبار التي تم تشغيلها
     */
    after: function (result, capabilities, specs) {
    },
    /**
     * يُنفَّذ مباشرةً بعد إنهاء جلسة webdriver.
     * @param {object} config كائن إعدادات wdio
     * @param {Array.<Object>} capabilities قائمة بتفاصيل القدرات
     * @param {Array.<String>} specs قائمة بمسارات ملفات الاختبار التي تم تشغيلها
     */
    afterSession: function (config, capabilities, specs) {
    },
    /**
     * يُنفَّذ بعد إيقاف جميع العمّال وعندما تكون العملية على وشك الخروج.
     * أي خطأ يُطرح في الخطاف `onComplete` سيؤدي إلى فشل تشغيل الاختبارات.
     * @param {object} exitCode 0 - نجاح، 1 - فشل
     * @param {object} config كائن إعدادات wdio
     * @param {Array.<Object>} capabilities قائمة بتفاصيل القدرات
     * @param {<Object>} results كائن يحتوي على نتائج الاختبارات
     */
    onComplete: function (exitCode, config, capabilities, results) {
    },
    /**
    * يُنفَّذ عند حدوث تحديث.
    * @param {string} oldSessionId معرّف الجلسة القديمة
    * @param {string} newSessionId معرّف الجلسة الجديدة
    */
    onReload: function(oldSessionId, newSessionId) {
    },
    /**
     * خطافات Cucumber
     *
     * يعمل قبل ميزة (Feature) في Cucumber.
     * @param {string}                   uri      مسار ملف الميزة
     * @param {GherkinDocument.IFeature} feature  كائن ميزة Cucumber
     */
    beforeFeature: function (uri, feature) {
    },
    /**
     *
     * يعمل قبل سيناريو في Cucumber.
     * @param {ITestCaseHookParameter} world    كائن world يحتوي على معلومات حول pickle وخطوة الاختبار
     * @param {object}                 context  كائن World في Cucumber
     */
    beforeScenario: function (world, context) {
    },
    /**
     *
     * يعمل قبل خطوة في Cucumber.
     * @param {Pickle.IPickleStep} step     بيانات الخطوة
     * @param {IPickle}            scenario pickle السيناريو
     * @param {object}             context  كائن World في Cucumber
     */
    beforeStep: function (step, scenario, context) {
    },
    /**
     *
     * يعمل بعد خطوة في Cucumber.
     * @param {Pickle.IPickleStep} step             بيانات الخطوة
     * @param {IPickle}            scenario         pickle السيناريو
     * @param {object}             result           كائن النتائج الذي يحتوي على نتائج السيناريو
     * @param {boolean}            result.passed    true إذا نجح السيناريو
     * @param {string}             result.error     مكدس الخطأ إذا فشل السيناريو
     * @param {number}             result.duration  مدة السيناريو بالميلي ثانية
     * @param {object}             context          كائن World في Cucumber
     */
    afterStep: function (step, scenario, result, context) {
    },
    /**
     *
     * يعمل بعد سيناريو في Cucumber.
     * @param {ITestCaseHookParameter} world            كائن world يحتوي على معلومات حول pickle وخطوة الاختبار
     * @param {object}                 result           كائن النتائج الذي يحتوي على نتائج السيناريو `{passed: boolean, error: string, duration: number}`
     * @param {boolean}                result.passed    true إذا نجح السيناريو
     * @param {string}                 result.error     مكدس الخطأ إذا فشل السيناريو
     * @param {number}                 result.duration  مدة السيناريو بالميلي ثانية
     * @param {object}                 context          كائن World في Cucumber
     */
    afterScenario: function (world, result, context) {
    },
    /**
     *
     * يعمل بعد ميزة (Feature) في Cucumber.
     * @param {string}                   uri      مسار ملف الميزة
     * @param {GherkinDocument.IFeature} feature  كائن ميزة Cucumber
     */
    afterFeature: function (uri, feature) {
    },
    /**
     * يعمل قبل أن تُجري مكتبة تأكيدات WebdriverIO تأكيداً.
     * @param {object} params                 معلومات التأكيد
     * @param {string} params.matcherName     اسم المُطابِق الذي استدعاه الاختبار (في حالة الاسم المستعار، اسم الاسم المستعار)
     * @param {*}      params.expectedValue   القيمة الممررة إلى المُطابِق
     * @param {object} params.options         خيارات التأكيد
     */
    beforeAssertion: function (params) {
    },
    /**
     * يعمل بعد أن تُجري مكتبة تأكيدات WebdriverIO تأكيداً.
     * @param {object} params                 معلومات التأكيد، مثلها مثل ما في `beforeAssertion`
     * @param {object} params.result          نتيجة المُطابِق، مع `pass` (قيمة منطقية) و`message()`.
     *                                        تكون `pass` بقيمة true عندما تتطابق القيمة، وكذلك مع `.not`
     */
    afterAssertion: function (params) {
    }
}
```

يمكنك أيضاً العثور على ملف يحتوي على جميع الخيارات والتنويعات الممكنة في [مجلد الأمثلة](https://github.com/webdriverio/webdriverio/blob/main/examples/wdio.conf.js).