---
id: configurationfile
title: கட்டமைப்புக் கோப்பு
description: "ஆதரிக்கப்படும் ஒவ்வொரு testrunner விருப்பம், capability மற்றும் hook ஆகியவற்றை விளக்கங்களுடன் பட்டியலிடும், குறிப்புரைகளுடன் கூடிய wdio.conf.js எடுத்துக்காட்டைப் பாருங்கள்."
---

உங்கள் test suite-ஐ இயக்கத் தேவையான அனைத்துத் தகவல்களும் கட்டமைப்புக் கோப்பில் உள்ளன. இது ஒரு JSON-ஐ export செய்யும் NodeJS module ஆகும்.

ஆதரிக்கப்படும் அனைத்து properties மற்றும் கூடுதல் தகவல்களுடன் கூடிய ஒரு எடுத்துக்காட்டுக் கட்டமைப்பு இதோ:

```js
export const config = {

    // ==================================
    // உங்கள் test எங்கே தொடங்கப்பட வேண்டும்
    // ==================================
    //
    runner: 'local',
    //
    // =====================
    // Server கட்டமைப்புகள்
    // =====================
    // இயங்கிக்கொண்டிருக்கும் Selenium server-இன் host முகவரி. WebdriverIO தானாகவே localhost-உடன்
    // இணைவதால், இந்தத் தகவல் பொதுவாகத் தேவையற்றது. மேலும் Sauce Labs, Browserstack, Testing Bot அல்லது
    // TestMu AI (முன்னர் LambdaTest) போன்ற ஆதரிக்கப்படும் cloud சேவைகளில் ஒன்றை நீங்கள் பயன்படுத்தினால்,
    // host மற்றும் port தகவல்களை வரையறுக்கத் தேவையில்லை (ஏனெனில் உங்கள் user மற்றும் key தகவல்களிலிருந்து
    // WebdriverIO அதைக் கண்டறிய முடியும்). எனினும், நீங்கள் ஒரு தனிப்பட்ட Selenium backend-ஐப்
    // பயன்படுத்தினால், `hostname`, `port`, மற்றும் `path` ஆகியவற்றை இங்கே வரையறுக்க வேண்டும்.
    //
    hostname: 'localhost',
    port: 4444,
    path: '/',
    // Protocol: http | https
    // protocol: 'http',
    //
    // =================
    // சேவை வழங்குநர்கள்
    // =================
    // WebdriverIO, Sauce Labs, Browserstack, Testing Bot மற்றும் TestMu AI (முன்னர் LambdaTest) ஆகியவற்றை
    // ஆதரிக்கிறது. (மற்ற cloud வழங்குநர்களும் வேலை செய்ய வேண்டும்.) இந்தச் சேவைகளுடன் இணைவதற்காக
    // நீங்கள் இங்கே வைக்க வேண்டிய குறிப்பிட்ட `user` மற்றும் `key` (அல்லது access key) மதிப்புகளை
    // இந்தச் சேவைகள் வரையறுக்கின்றன.
    //
    user: 'webdriverio',
    key:  'xxxxxxxxxxxxxxxx-xxxxxx-xxxxx-xxxxxxxxx',

    // நீங்கள் உங்கள் tests-ஐ Sauce Labs-இல் இயக்கினால், எந்த region-இல் tests-ஐ இயக்க விரும்புகிறீர்கள்
    // என்பதை `region` property மூலம் குறிப்பிடலாம். regions-க்குக் கிடைக்கும் சுருக்கப் பெயர்கள் `us` (இயல்புநிலை) மற்றும் `eu`.
    // இந்த regions, Sauce Labs VM cloud மற்றும் Sauce Labs Real Device Cloud ஆகியவற்றுக்குப் பயன்படுத்தப்படுகின்றன.
    // நீங்கள் region-ஐ வழங்கவில்லை என்றால், அது இயல்பாக `us` ஆக இருக்கும்.
    region: 'us',
    //
    // Sauce Labs ஒரு [headless offering](https://saucelabs.com/products/web-testing/sauce-headless-testing)-ஐ
    // வழங்குகிறது, இது Chrome மற்றும் Firefox tests-ஐ headless முறையில் இயக்க உங்களை அனுமதிக்கிறது.
    //
    headless: false,
    //
    // ==================
    // Test கோப்புகளைக் குறிப்பிடுதல்
    // ==================
    // எந்த test specs இயக்கப்பட வேண்டும் என்பதை வரையறுக்கவும். இந்த pattern, இயக்கப்படும்
    // கட்டமைப்புக் கோப்பின் directory-ஐப் பொறுத்தது.
    //
    // specs என்பவை spec கோப்புகளின் array ஆக வரையறுக்கப்படுகின்றன (விரிவாக்கப்படும் wildcards-ஐ
    // விருப்பமாகப் பயன்படுத்தலாம்). ஒவ்வொரு spec கோப்பிற்கான test-உம் தனித்தனி worker process-இல்
    // இயக்கப்படும். ஒரு குழு spec கோப்புகளை ஒரே worker process-இல் இயக்க, அவற்றை specs array-க்குள்
    // ஒரு array-இல் அடைக்கவும்.
    //
    // spec கோப்புகளின் path, absolute ஆக இல்லாவிட்டால், config கோப்பின் directory-யிலிருந்து
    // சார்புநிலையாகத் தீர்மானிக்கப்படும்.
    //
    specs: [
        'test/spec/**',
        ['group/spec/**']
    ],
    // விலக்க வேண்டிய patterns.
    exclude: [
        'test/spec/multibrowser/**',
        'test/spec/mobile/**'
    ],
    //
    // ============
    // Capabilities
    // ============
    // உங்கள் capabilities-ஐ இங்கே வரையறுக்கவும். WebdriverIO ஒரே நேரத்தில் பல capabilities-ஐ இயக்க முடியும்.
    // capabilities-இன் எண்ணிக்கையைப் பொறுத்து, WebdriverIO பல test sessions-ஐத் தொடங்குகிறது.
    // உங்கள் `capabilities`-க்குள், குறிப்பிட்ட specs-ஐ ஒரு குறிப்பிட்ட capability-உடன் குழுவாக்க,
    // `wdio:specs` மற்றும் `wdio:exclude` மூலம் எந்தக் கோப்புகள் இயங்க வேண்டும் என்பதை மேலெழுதலாம்.
    //
    // முதலில், ஒரே நேரத்தில் எத்தனை instances தொடங்கப்பட வேண்டும் என்பதை வரையறுக்கலாம். உங்களிடம்
    // 3 வெவ்வேறு capabilities (Chrome, Firefox, மற்றும் Safari) உள்ளன என்றும், `maxInstances`-ஐ 1 ஆக
    // அமைத்துள்ளீர்கள் என்றும் வைத்துக்கொள்வோம். wdio 3 processes-ஐ உருவாக்கும்.
    //
    // எனவே, உங்களிடம் 10 spec கோப்புகள் இருந்து `maxInstances`-ஐ 10 ஆக அமைத்தால், அனைத்து spec
    // கோப்புகளும் ஒரே நேரத்தில் சோதிக்கப்படும், மேலும் 30 processes உருவாக்கப்படும்.
    //
    // ஒரே test-இலிருந்து எத்தனை capabilities tests-ஐ இயக்க வேண்டும் என்பதை இந்த property கையாளுகிறது.
    //
    maxInstances: 10,
    //
    // அல்லது ஒரு குறிப்பிட்ட capability-உடன் tests-ஐ இயக்க ஒரு வரம்பை அமைக்கவும்.
    maxInstancesPerCapability: 10,
    //
    // WebdriverIO-வின் globals-ஐ (எ.கா. `browser`, `$` மற்றும் `$$`) global சூழலில் சேர்க்கிறது.
    // நீங்கள் `false` என அமைத்தால், `@wdio/globals`-இலிருந்து import செய்ய வேண்டும். குறிப்பு: test
    // framework-க்குரிய குறிப்பிட்ட globals-ஐ உட்செலுத்துவதை WebdriverIO கையாளாது.
    //
    injectGlobals: true,
    //
    // அனைத்து முக்கியமான capabilities-ஐயும் ஒன்றாகச் சேர்ப்பதில் சிக்கல் இருந்தால், Sauce Labs
    // platform configurator-ஐப் பாருங்கள் - உங்கள் capabilities-ஐக் கட்டமைக்க ஒரு சிறந்த கருவி:
    // https://docs.saucelabs.com/basics/platform-configurator
    //
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
        // chrome-ஐ headless முறையில் இயக்க பின்வரும் flags தேவை
        // (பார்க்க https://developers.google.com/web/updates/2017/04/headless-chrome)
        // args: ['--headless', '--disable-gpu'],
        }
        //
        // சில அல்லது அனைத்து இயல்புநிலை flags-ஐப் புறக்கணிப்பதற்கான parameter
        // - மதிப்பு true எனில்: அனைத்து DevTools 'default flags' மற்றும் Puppeteer 'default arguments'-ஐப் புறக்கணிக்கும்
        // - மதிப்பு ஒரு array எனில்: கொடுக்கப்பட்ட இயல்புநிலை arguments-ஐ DevTools வடிகட்டும்
        // 'wdio:devtoolsOptions': {
        //    ignoreDefaultArgs: true,
        //    ignoreDefaultArgs: ['--disable-sync', '--disable-extensions'],
        // }
    }, {
        // maxInstances-ஐ ஒவ்வொரு capability-க்கும் மேலெழுதலாம். எனவே உங்களிடம் 5 firefox instances
        // மட்டுமே கிடைக்கும் ஒரு உள்ளக Selenium grid இருந்தால், ஒரே நேரத்தில் 5-க்கு மேற்பட்ட
        // instances தொடங்கப்படாமல் இருப்பதை உறுதிசெய்யலாம்.
        'wdio:maxInstances': 5,
        browserName: 'firefox',
        'wdio:specs': [
            'test/ffOnly/*'
        ],
        'moz:firefoxOptions': {
          // Firefox headless முறையைச் செயல்படுத்துவதற்கான flag (moz:firefoxOptions பற்றிய கூடுதல் விவரங்களுக்கு https://github.com/mozilla/geckodriver/blob/master/README.md#firefox-capabilities பார்க்கவும்)
          // args: ['-headless']
        },
        // outputDir வழங்கப்பட்டால், WebdriverIO driver session logs-ஐப் பிடிக்க முடியும்
        // எந்த logTypes-ஐ விலக்க வேண்டும் என்பதைக் கட்டமைக்க முடியும்.
        // excludeDriverLogs: ['*'], // அனைத்து driver session logs-ஐயும் விலக்க '*'-ஐ அனுப்பவும்
        excludeDriverLogs: ['bugreport', 'server'],
        //
        // சில அல்லது அனைத்து Puppeteer இயல்புநிலை arguments-ஐப் புறக்கணிப்பதற்கான parameter
        // ignoreDefaultArgs: ['-foreground'], // அனைத்து இயல்புநிலை arguments-ஐயும் புறக்கணிக்க மதிப்பை true ஆக அமைக்கவும்
    }],
    //
    // child processes-ஐத் தொடங்கும்போது பயன்படுத்த வேண்டிய node arguments-இன் கூடுதல் பட்டியல்
    execArgv: [],
    //
    // ===================
    // Test கட்டமைப்புகள்
    // ===================
    // WebdriverIO instance-க்குத் தொடர்புடைய அனைத்து விருப்பங்களையும் இங்கே வரையறுக்கவும்
    //
    // logging விரிவின் நிலை: trace | debug | info | warn | error | silent
    logLevel: 'info',
    //
    // ஒவ்வொரு logger-க்கும் குறிப்பிட்ட log நிலைகளை அமைக்கவும்
    // logger-ஐ முடக்க 'silent' நிலையைப் பயன்படுத்தவும்
    logLevels: {
        webdriver: 'info',
        '@wdio/appium-service': 'info'
    },
    //
    // அனைத்து logs-ஐயும் சேமிக்க directory-ஐ அமைக்கவும்
    outputDir: __dirname,
    //
    // குறிப்பிட்ட எண்ணிக்கையிலான tests தோல்வியடையும் வரை மட்டுமே உங்கள் tests-ஐ இயக்க விரும்பினால்
    // bail-ஐப் பயன்படுத்தவும் (இயல்புநிலை 0 - bail செய்யாது, அனைத்து tests-ஐயும் இயக்கும்).
    bail: 0,
    //
    // முதல் spec கோப்பின் தொடக்கத்திலிருந்து கணக்கிட்டு, இத்தனை milliseconds-ஐ விட அதிக நேரம் எடுத்தவுடன்
    // test ஓட்டத்தை நிறுத்தவும். இயங்கிக்கொண்டிருக்கும் spec கோப்புகள் முடிக்கப்படும், onComplete hooks
    // இன்னும் இயங்கும், எனவே எ.கா. ஒரு CI job timeout process-ஐ நிறுத்துவதற்கு முன் reporters தங்கள்
    // முடிவுகளை எழுத முடியும் (இயல்புநிலை 0 - வரம்பு இல்லை).
    globalTimeout: 0,
    //
    // `url()` command அழைப்புகளைச் சுருக்க ஒரு base URL-ஐ அமைக்கவும். உங்கள் `url` parameter `/` உடன்
    // தொடங்கினால், `baseUrl`-இன் path பகுதியைச் சேர்க்காமல், `baseUrl` முன்னால் சேர்க்கப்படும்.
    //
    // உங்கள் `url` parameter ஒரு scheme அல்லது `/` இல்லாமல் தொடங்கினால் (`some/path` போல), `baseUrl`
    // நேரடியாக முன்னால் சேர்க்கப்படும்.
    baseUrl: 'http://localhost:8080',
    //
    // அனைத்து waitForXXX commands-க்குமான இயல்புநிலை timeout.
    waitforTimeout: 1000,
    //
    // `--watch` flag உடன் `wdio` command-ஐ இயக்கும்போது கண்காணிக்க வேண்டிய கோப்புகளைச் சேர்க்கவும்
    // (எ.கா. application code அல்லது page objects). Globbing ஆதரிக்கப்படுகிறது.
    filesToWatch: [
        // எ.கா. எனது application code-ஐ மாற்றினால் tests-ஐ மீண்டும் இயக்கு
        // './app/**/*.js'
    ],
    //
    // உங்கள் specs-ஐ இயக்க விரும்பும் Framework.
    // பின்வருபவை ஆதரிக்கப்படுகின்றன: 'mocha', 'jasmine', 'cucumber' மற்றும் 'vitest'
    // மேலும் பார்க்க: https://webdriver.io/docs/frameworks.html
    //
    // எந்த tests-ஐயும் இயக்குவதற்கு முன், குறிப்பிட்ட framework-க்கான wdio adapter package நிறுவப்பட்டுள்ளதை உறுதிசெய்யவும்.
    framework: 'mocha',
    //
    // முழு specfile-உம் ஒட்டுமொத்தமாகத் தோல்வியடையும்போது அதை மீண்டும் முயற்சிக்க வேண்டிய எண்ணிக்கை
    specFileRetries: 1,
    // spec கோப்பு மறுமுயற்சிகளுக்கு இடையிலான தாமதம் (விநாடிகளில்)
    specFileRetriesDelay: 0,
    // மறுமுயற்சி செய்யப்படும் spec கோப்புகள் உடனடியாக மீண்டும் முயற்சிக்கப்பட வேண்டுமா அல்லது வரிசையின் இறுதிக்குத் தள்ளிவைக்கப்பட வேண்டுமா
    specFileRetriesDeferred: false,
    //
    // stdout-க்கான Test reporter.
    // இயல்பாக ஆதரிக்கப்படும் ஒரே reporter 'dot'
    // மேலும் பார்க்க: https://webdriver.io/docs/dot-reporter.html , மேலும் இடது நெடுவரிசையில் "Reporters" என்பதைக் கிளிக் செய்யவும்
    reporters: [
        'dot',
        ['allure', {
            //
            // நீங்கள் "allure" reporter-ஐப் பயன்படுத்தினால், WebdriverIO அனைத்து allure reports-ஐயும்
            // சேமிக்க வேண்டிய directory-ஐ வரையறுக்க வேண்டும்.
            outputDir: './'
        }]
    ],
    //
    // Mocha-க்கு அனுப்பப்பட வேண்டிய விருப்பங்கள்.
    // முழுப் பட்டியலை இங்கே பார்க்கவும்: http://mochajs.org
    mochaOpts: {
        ui: 'bdd'
    },
    //
    // Jasmine-க்கு அனுப்பப்பட வேண்டிய விருப்பங்கள்.
    // மேலும் பார்க்க: https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-jasmine-framework#jasmineopts-options
    jasmineOpts: {
        //
        // Jasmine இயல்புநிலை timeout
        defaultTimeoutInterval: 5000,
        //
        // முடிவைப் பொறுத்து application அல்லது website-இன் நிலையைப் பதிவுசெய்ய, ஒவ்வொரு assertion-ஐயும்
        // இடைமறிக்க Jasmine framework அனுமதிக்கிறது. உதாரணமாக, ஒவ்வொரு முறை assertion தோல்வியடையும்போதும்
        // ஒரு screenshot எடுப்பது மிகவும் பயனுள்ளதாக இருக்கும்.
        expectationResultHandler: function(passed, assertion) {
            // ஏதாவது செய்யவும்
        },
        //
        // Jasmine-க்குரிய grep செயல்பாட்டைப் பயன்படுத்தவும்
        grep: null,
        invertGrep: null
    },
    //
    // நீங்கள் Cucumber-ஐப் பயன்படுத்தினால், உங்கள் step definitions எங்கே உள்ளன என்பதைக் குறிப்பிட வேண்டும்.
    // மேலும் பார்க்க: https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options
    cucumberOpts: {
        require: [],        // <string[]> (file/dir) features-ஐ இயக்குவதற்கு முன் கோப்புகளை require செய்யவும்
        backtrace: false,   // <boolean> பிழைகளுக்கு முழு backtrace-ஐக் காட்டவும்
        compiler: [],       // <string[]> ("extension:module") MODULE-ஐ require செய்த பிறகு கொடுக்கப்பட்ட EXTENSION உடைய கோப்புகளை require செய்யவும் (மீண்டும் பயன்படுத்தக்கூடியது)
        dryRun: false,      // <boolean> steps-ஐ இயக்காமல் formatters-ஐ அழைக்கவும்
        failFast: false,    // <boolean> முதல் தோல்வியிலேயே ஓட்டத்தை நிறுத்தவும்
        snippets: true,     // <boolean> நிலுவையிலுள்ள steps-க்கான step definition snippets-ஐ மறைக்கவும்
        source: true,       // <boolean> source URIs-ஐ மறைக்கவும்
        strict: true,       // <boolean> நிலுவையிலுள்ள step இருந்தால் ஓட்டத்தைத் தோல்வியடையச் செய்யவும்
        tags: '',           // <string> (expression) expression-உடன் பொருந்தும் tags உடைய features அல்லது scenarios-ஐ மட்டும் இயக்கவும்
        timeout: 60000,     // <number> step definitions-க்கான timeout
        ignoreUndefinedDefinitions: false, // <boolean> வரையறுக்கப்படாத definitions-ஐ எச்சரிக்கைகளாகக் கருத இந்த config-ஐச் செயல்படுத்தவும்.
        scenarioLevelReporter: false // steps அல்லாமல் scenarios-ஏ tests என்பது போல webdriver.io நடந்துகொள்ள இதைச் செயல்படுத்தவும்.
    },
    // ஒரு தனிப்பயன் tsconfig path-ஐக் குறிப்பிடவும் - TypeScript கோப்புகளை compile செய்ய WDIO `tsx`-ஐப் பயன்படுத்துகிறது
    // உங்கள் TSConfig தற்போதைய working directory-யிலிருந்து தானாகவே கண்டறியப்படுகிறது
    // ஆனால் இங்கே அல்லது TSX_TSCONFIG_PATH env var-ஐ அமைப்பதன் மூலம் ஒரு தனிப்பயன் path-ஐக் குறிப்பிடலாம்
    // `tsx` docs-ஐப் பார்க்கவும்: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path
    //
    // குறிப்பு: TSX_TSCONFIG_PATH env var மற்றும்/அல்லது cli --tsConfigPath argument குறிப்பிடப்பட்டிருந்தால், இந்த அமைப்பு அவற்றால் மேலெழுதப்படும்.
    // tsx-இன் உதவியின்றி உங்கள் wdio.conf.ts கோப்பை node-ஆல் parse செய்ய முடியாவிட்டால், இந்த அமைப்பு புறக்கணிக்கப்படும், எ.கா. tsconfig.json-இல்
    // path aliases அமைத்து, அந்த path aliases-ஐ உங்கள் wdio.config.ts கோப்பிற்குள் பயன்படுத்தினால்.
    // நீங்கள் .js config கோப்பைப் பயன்படுத்தினால் அல்லது உங்கள் .ts config கோப்பு சரியான JavaScript ஆக இருந்தால் மட்டுமே இதைப் பயன்படுத்தவும்.
    tsConfigPath: 'path/to/tsconfig.json',
    //
    // =====
    // Hooks
    // =====
    // test செயல்முறையை மேம்படுத்தவும் அதைச் சுற்றி சேவைகளை உருவாக்கவும், அதில் தலையிட நீங்கள் பயன்படுத்தக்கூடிய
    // பல hooks-ஐ WebdriverIO வழங்குகிறது. நீங்கள் அதற்கு ஒரு தனி function அல்லது methods-இன் array-ஐப்
    // பயன்படுத்தலாம். அவற்றில் ஒன்று promise-ஐத் திருப்பினால், தொடர்வதற்கு முன் அந்த promise
    // தீர்க்கப்படும் வரை WebdriverIO காத்திருக்கும்.
    //
    /**
     * அனைத்து workers-உம் தொடங்கப்படுவதற்கு முன் ஒருமுறை இயக்கப்படுகிறது.
     * @param {object} config wdio கட்டமைப்பு object
     * @param {Array.<Object>} capabilities capabilities விவரங்களின் பட்டியல்
     */
    onPrepare: function (config, capabilities) {
    },
    /**
     * ஒரு worker process உருவாக்கப்படுவதற்கு முன் இயக்கப்படுகிறது, மேலும் அந்த worker-க்கான குறிப்பிட்ட சேவையைத்
     * தொடங்கவும், runtime சூழல்களை async முறையில் மாற்றவும் பயன்படுத்தலாம்.
     * @param  {string} cid      capability id (எ.கா 0-0)
     * @param  {object} caps     worker-இல் உருவாக்கப்படும் session-க்கான capabilities-ஐக் கொண்ட object
     * @param  {object} specs    worker process-இல் இயக்கப்பட வேண்டிய specs
     * @param  {object} args     worker தொடங்கப்பட்டவுடன் முதன்மைக் கட்டமைப்புடன் இணைக்கப்படும் object
     * @param  {object} execArgv worker process-க்கு அனுப்பப்படும் string arguments-இன் பட்டியல்
     */
    onWorkerStart: function (cid, caps, specs, args, execArgv) {
    },
    /**
     * ஒரு worker process வெளியேறிய பிறகு இயக்கப்படுகிறது.
     * @param  {string} cid      capability id (எ.கா 0-0)
     * @param  {number} exitCode 0 - வெற்றி, 1 - தோல்வி
     * @param  {object} specs    worker process-இல் இயக்கப்பட வேண்டிய specs
     * @param  {number} retries  பயன்படுத்தப்பட்ட மறுமுயற்சிகளின் எண்ணிக்கை
     */
    onWorkerEnd: function (cid, exitCode, specs, retries) {
    },
    /**
     * webdriver session மற்றும் test framework-ஐத் தொடங்குவதற்கு முன் இயக்கப்படுகிறது. capability அல்லது
     * spec-ஐப் பொறுத்து கட்டமைப்புகளை மாற்ற இது உங்களை அனுமதிக்கிறது.
     * @param {object} config wdio கட்டமைப்பு object
     * @param {Array.<Object>} capabilities capabilities விவரங்களின் பட்டியல்
     * @param {Array.<String>} specs இயக்கப்பட வேண்டிய spec கோப்பு paths-இன் பட்டியல்
     */
    beforeSession: function (config, capabilities, specs) {
    },
    /**
     * test இயக்கம் தொடங்குவதற்கு முன் இயக்கப்படுகிறது. இந்தக் கட்டத்தில் `browser` போன்ற அனைத்து global
     * variables-ஐயும் அணுகலாம். தனிப்பயன் commands-ஐ வரையறுக்க இது சரியான இடம்.
     * @param {Array.<Object>} capabilities capabilities விவரங்களின் பட்டியல்
     * @param {Array.<String>} specs        இயக்கப்பட வேண்டிய spec கோப்பு paths-இன் பட்டியல்
     * @param {object}         browser      உருவாக்கப்பட்ட browser/device session-இன் instance
     */
    before: function (capabilities, specs, browser) {
    },
    /**
     * suite தொடங்குவதற்கு முன் இயக்கப்படுகிறது (Mocha/Jasmine-இல் மட்டும்).
     * @param {object} suite suite விவரங்கள்
     */
    beforeSuite: function (suite) {
    },
    /**
     * suite-க்குள் உள்ள ஒவ்வொரு hook தொடங்குவதற்கும் _முன்_ இந்த hook இயக்கப்படுகிறது.
     * (உதாரணமாக, இது Mocha-வில் `before`, `beforeEach`, `after`, `afterEach` அழைக்கப்படுவதற்கு முன் இயங்கும்.). Cucumber-இல் `context` என்பது World object.
     *
     */
    beforeHook: function (test, context, hookName) {
    },
    /**
     * suite-க்குள் உள்ள ஒவ்வொரு hook முடிந்த _பிறகும்_ இயக்கப்படும் Hook.
     * (உதாரணமாக, இது Mocha-வில் `before`, `beforeEach`, `after`, `afterEach` அழைக்கப்பட்ட பிறகு இயங்கும்.). Cucumber-இல் `context` என்பது World object.
     */
    afterHook: function (test, context, { error, result, duration, passed, retries }, hookName) {
    },
    /**
     * ஒரு test-க்கு முன் இயக்கப்பட வேண்டிய Function (Mocha, Jasmine மற்றும் Vitest-இல் மட்டும்)
     * @param {object} test    test object
     * @param {object} context test இயக்கப்பட்ட scope object
     */
    beforeTest: function (test, context) {
    },
    /**
     * ஒரு WebdriverIO command இயக்கப்படுவதற்கு முன் இயங்குகிறது.
     * @param {string} commandName hook command பெயர்
     * @param {Array} args command பெறும் arguments
     */
    beforeCommand: function (commandName, args) {
    },
    /**
     * ஒரு WebdriverIO command இயக்கப்பட்ட பிறகு இயங்குகிறது
     * @param {string} commandName hook command பெயர்
     * @param {Array} args command பெறும் arguments
     * @param {*} result command-இன் முடிவு
     * @param {Error} error பிழை object, ஏதேனும் இருந்தால்
     */
    afterCommand: function (commandName, args, result, error) {
    },
    /**
     * ஒரு test-க்குப் பிறகு இயக்கப்பட வேண்டிய Function (Mocha, Jasmine மற்றும் Vitest-இல் மட்டும்)
     * @param {object}  test             test object
     * @param {object}  context          test இயக்கப்பட்ட scope object
     * @param {Error}   result.error     test தோல்வியடைந்தால் பிழை object, இல்லையெனில் `undefined`
     * @param {*}       result.result    test function-இன் return object
     * @param {number}  result.duration  test-இன் கால அளவு
     * @param {boolean} result.passed    test வெற்றி பெற்றால் true, இல்லையெனில் false
     * @param {object}  result.retries   spec தொடர்பான மறுமுயற்சிகள் பற்றிய தகவல், எ.கா. `{ attempts: 0, limit: 0 }`
     */
    afterTest: function (test, context, { error, result, duration, passed, retries }) {
    },
    /**
     * suite முடிந்த பிறகு இயக்கப்படும் Hook (Mocha/Jasmine-இல் மட்டும்).
     * @param {object} suite suite விவரங்கள்
     */
    afterSuite: function (suite) {
    },
    /**
     * அனைத்து tests-உம் முடிந்த பிறகு இயக்கப்படுகிறது. test-இலிருந்து அனைத்து global variables-ஐயும்
     * நீங்கள் இன்னும் அணுகலாம்.
     * @param {number} result 0 - test வெற்றி, 1 - test தோல்வி
     * @param {Array.<Object>} capabilities capabilities விவரங்களின் பட்டியல்
     * @param {Array.<String>} specs இயங்கிய spec கோப்பு paths-இன் பட்டியல்
     */
    after: function (result, capabilities, specs) {
    },
    /**
     * webdriver session முடிக்கப்பட்ட உடனேயே இயக்கப்படுகிறது.
     * @param {object} config wdio கட்டமைப்பு object
     * @param {Array.<Object>} capabilities capabilities விவரங்களின் பட்டியல்
     * @param {Array.<String>} specs இயங்கிய spec கோப்பு paths-இன் பட்டியல்
     */
    afterSession: function (config, capabilities, specs) {
    },
    /**
     * அனைத்து workers-உம் நிறுத்தப்பட்டு, process வெளியேறவிருக்கும்போது இயக்கப்படுகிறது.
     * `onComplete` hook-இல் எறியப்படும் பிழை, test ஓட்டம் தோல்வியடைவதற்குக் காரணமாகும்.
     * @param {object} exitCode 0 - வெற்றி, 1 - தோல்வி
     * @param {object} config wdio கட்டமைப்பு object
     * @param {Array.<Object>} capabilities capabilities விவரங்களின் பட்டியல்
     * @param {<Object>} results test முடிவுகளைக் கொண்ட object
     */
    onComplete: function (exitCode, config, capabilities, results) {
    },
    /**
    * ஒரு refresh நிகழும்போது இயக்கப்படுகிறது.
    * @param {string} oldSessionId பழைய session-இன் session ID
    * @param {string} newSessionId புதிய session-இன் session ID
    */
    onReload: function(oldSessionId, newSessionId) {
    },
    /**
     * Cucumber Hooks
     *
     * ஒரு Cucumber Feature-க்கு முன் இயங்குகிறது.
     * @param {string}                   uri      feature கோப்பிற்கான path
     * @param {GherkinDocument.IFeature} feature  Cucumber feature object
     */
    beforeFeature: function (uri, feature) {
    },
    /**
     *
     * ஒரு Cucumber Scenario-க்கு முன் இயங்குகிறது.
     * @param {ITestCaseHookParameter} world    pickle மற்றும் test step பற்றிய தகவல்களைக் கொண்ட world object
     * @param {object}                 context  Cucumber World object
     */
    beforeScenario: function (world, context) {
    },
    /**
     *
     * ஒரு Cucumber Step-க்கு முன் இயங்குகிறது.
     * @param {Pickle.IPickleStep} step     step தரவு
     * @param {IPickle}            scenario scenario pickle
     * @param {object}             context  Cucumber World object
     */
    beforeStep: function (step, scenario, context) {
    },
    /**
     *
     * ஒரு Cucumber Step-க்குப் பிறகு இயங்குகிறது.
     * @param {Pickle.IPickleStep} step             step தரவு
     * @param {IPickle}            scenario         scenario pickle
     * @param {object}             result           scenario முடிவுகளைக் கொண்ட results object
     * @param {boolean}            result.passed    scenario வெற்றி பெற்றால் true
     * @param {string}             result.error     scenario தோல்வியடைந்தால் பிழை stack
     * @param {number}             result.duration  scenario-வின் கால அளவு (milliseconds-இல்)
     * @param {object}             context          Cucumber World object
     */
    afterStep: function (step, scenario, result, context) {
    },
    /**
     *
     * ஒரு Cucumber Scenario-க்குப் பிறகு இயங்குகிறது.
     * @param {ITestCaseHookParameter} world            pickle மற்றும் test step பற்றிய தகவல்களைக் கொண்ட world object
     * @param {object}                 result           scenario முடிவுகளைக் கொண்ட results object `{passed: boolean, error: string, duration: number}`
     * @param {boolean}                result.passed    scenario வெற்றி பெற்றால் true
     * @param {string}                 result.error     scenario தோல்வியடைந்தால் பிழை stack
     * @param {number}                 result.duration  scenario-வின் கால அளவு (milliseconds-இல்)
     * @param {object}                 context          Cucumber World object
     */
    afterScenario: function (world, result, context) {
    },
    /**
     *
     * ஒரு Cucumber Feature-க்குப் பிறகு இயங்குகிறது.
     * @param {string}                   uri      feature கோப்பிற்கான path
     * @param {GherkinDocument.IFeature} feature  Cucumber feature object
     */
    afterFeature: function (uri, feature) {
    },
    /**
     * WebdriverIO assertion library ஒரு assertion-ஐச் செய்வதற்கு முன் இயங்குகிறது.
     * @param {object} params                 assertion தகவல்
     * @param {string} params.matcherName     test அழைத்த matcher-இன் பெயர் (alias எனில், alias பெயர்)
     * @param {*}      params.expectedValue   matcher-க்கு அனுப்பப்படும் மதிப்பு
     * @param {object} params.options         assertion விருப்பங்கள்
     */
    beforeAssertion: function (params) {
    },
    /**
     * WebdriverIO assertion library ஒரு assertion-ஐச் செய்த பிறகு இயங்குகிறது.
     * @param {object} params                 assertion தகவல், `beforeAssertion`-இல் உள்ளதைப் போன்றதே
     * @param {object} params.result          `pass` (boolean) மற்றும் `message()` உடன் கூடிய matcher-இன் முடிவு.
     *                                        மதிப்பு பொருந்தும்போது `pass` true ஆக இருக்கும், `.not` உடனும் கூட
     */
    afterAssertion: function (params) {
    }
}
```

சாத்தியமான அனைத்து விருப்பங்கள் மற்றும் மாறுபாடுகளுடன் கூடிய ஒரு கோப்பை [example folder](https://github.com/webdriverio/webdriverio/blob/main/examples/wdio.conf.js)-இலும் காணலாம்.