---
id: configurationfile
title: 설정 파일
description: "지원되는 모든 테스트러너 옵션, capability 및 hook을 설명과 함께 나열한 주석 포함 wdio.conf.js 예제를 살펴보세요."
---

설정 파일에는 테스트 스위트를 실행하는 데 필요한 모든 정보가 포함되어 있습니다. 이 파일은 JSON을 내보내는 NodeJS 모듈입니다.

다음은 지원되는 모든 속성과 추가 정보가 포함된 설정 예제입니다:

```js
export const config = {

    // ==================================
    // 테스트를 어디에서 실행할 것인가
    // ==================================
    //
    runner: 'local',
    //
    // =====================
    // 서버 설정
    // =====================
    // 실행 중인 Selenium 서버의 호스트 주소입니다. WebdriverIO는 자동으로 localhost에
    // 연결하므로 이 정보는 보통 필요하지 않습니다. 또한 Sauce Labs, Browserstack, Testing Bot 또는
    // TestMu AI(이전 명칭 LambdaTest)와 같은 지원되는 클라우드 서비스를 사용하는 경우에도
    // host와 port 정보를 정의할 필요가 없습니다(WebdriverIO가 user와 key 정보로부터
    // 이를 알아낼 수 있기 때문입니다). 하지만 비공개 Selenium 백엔드를 사용하는 경우에는
    // 여기에 `hostname`, `port`, `path`를 정의해야 합니다.
    //
    hostname: 'localhost',
    port: 4444,
    path: '/',
    // 프로토콜: http | https
    // protocol: 'http',
    //
    // =================
    // 서비스 제공자
    // =================
    // WebdriverIO는 Sauce Labs, Browserstack, Testing Bot 및 TestMu AI(이전 명칭 LambdaTest)를 지원합니다.
    // (다른 클라우드 제공자도 작동할 것입니다.) 이러한 서비스에 연결하려면 각 서비스가 정의하는
    // 특정 `user` 및 `key`(또는 access key) 값을 여기에 입력해야 합니다.
    //
    user: 'webdriverio',
    key:  'xxxxxxxxxxxxxxxx-xxxxxx-xxxxx-xxxxxxxxx',

    // Sauce Labs에서 테스트를 실행하는 경우 `region` 속성을 통해 테스트를 실행할 리전을
    // 지정할 수 있습니다. 사용 가능한 리전 약칭은 `us`(기본값)와 `eu`입니다.
    // 이 리전들은 Sauce Labs VM 클라우드와 Sauce Labs Real Device Cloud에서 사용됩니다.
    // 리전을 지정하지 않으면 기본값은 `us`입니다.
    region: 'us',
    //
    // Sauce Labs는 Chrome과 Firefox 테스트를 headless로 실행할 수 있는
    // [headless 서비스](https://saucelabs.com/products/web-testing/sauce-headless-testing)를 제공합니다.
    //
    headless: false,
    //
    // ==================
    // 테스트 파일 지정
    // ==================
    // 실행할 테스트 spec을 정의합니다. 패턴은 실행 중인 설정 파일이 있는
    // 디렉터리를 기준으로 합니다.
    //
    // spec은 spec 파일의 배열로 정의됩니다(선택적으로 확장될 와일드카드를 사용할 수 있습니다).
    // 각 spec 파일의 테스트는 별도의 워커 프로세스에서 실행됩니다. 여러 spec 파일을
    // 같은 워커 프로세스에서 실행하려면 specs 배열 안에서 해당 파일들을 배열로 묶으세요.
    //
    // spec 파일의 경로는 절대 경로가 아닌 한 설정 파일의 디렉터리를
    // 기준으로 해석됩니다.
    //
    specs: [
        'test/spec/**',
        ['group/spec/**']
    ],
    // 제외할 패턴.
    exclude: [
        'test/spec/multibrowser/**',
        'test/spec/mobile/**'
    ],
    //
    // ============
    // Capabilities
    // ============
    // 여기에 capabilities를 정의하세요. WebdriverIO는 여러 capability를 동시에 실행할 수
    // 있습니다. capability의 수에 따라 WebdriverIO는 여러 테스트 세션을 시작합니다.
    // `capabilities` 내에서 `wdio:specs`와 `wdio:exclude`를 사용해 실행할 파일을 덮어써서
    // 특정 spec을 특정 capability에 묶을 수 있습니다.
    //
    // 먼저, 동시에 시작할 인스턴스 수를 정의할 수 있습니다. 예를 들어
    // 3개의 서로 다른 capability(Chrome, Firefox, Safari)가 있고 `maxInstances`를
    // 1로 설정했다면, wdio는 3개의 프로세스를 생성합니다.
    //
    // 따라서 spec 파일이 10개이고 `maxInstances`를 10으로 설정하면, 모든 spec 파일이
    // 동시에 테스트되며 30개의 프로세스가 생성됩니다.
    //
    // 이 속성은 동일한 테스트에서 몇 개의 capability가 테스트를 실행할지를 제어합니다.
    //
    maxInstances: 10,
    //
    // 또는 특정 capability로 테스트를 실행할 때의 제한을 설정합니다.
    maxInstancesPerCapability: 10,
    //
    // WebdriverIO의 전역 변수(예: `browser`, `$`, `$$`)를 전역 환경에 삽입합니다.
    // `false`로 설정하면 `@wdio/globals`에서 import해야 합니다. 참고: WebdriverIO는
    // 테스트 프레임워크별 전역 변수의 주입은 처리하지 않습니다.
    //
    injectGlobals: true,
    //
    // 중요한 capability들을 모두 구성하는 데 어려움이 있다면 Sauce Labs 플랫폼
    // 설정 도구를 확인해 보세요 - capability를 구성하는 데 훌륭한 도구입니다:
    // https://docs.saucelabs.com/basics/platform-configurator
    //
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
        // chrome을 headless로 실행하려면 다음 플래그가 필요합니다
        // (https://developers.google.com/web/updates/2017/04/headless-chrome 참조)
        // args: ['--headless', '--disable-gpu'],
        }
        //
        // 일부 또는 모든 기본 플래그를 무시하기 위한 매개변수
        // - 값이 true인 경우: 모든 DevTools '기본 플래그'와 Puppeteer '기본 인수'를 무시합니다
        // - 값이 배열인 경우: DevTools가 주어진 기본 인수를 필터링합니다
        // 'wdio:devtoolsOptions': {
        //    ignoreDefaultArgs: true,
        //    ignoreDefaultArgs: ['--disable-sync', '--disable-extensions'],
        // }
    }, {
        // maxInstances는 capability별로 덮어쓸 수 있습니다. 따라서 사내 Selenium grid에서
        // 사용 가능한 firefox 인스턴스가 5개뿐이라면, 한 번에 5개를 초과하는 인스턴스가
        // 시작되지 않도록 할 수 있습니다.
        'wdio:maxInstances': 5,
        browserName: 'firefox',
        'wdio:specs': [
            'test/ffOnly/*'
        ],
        'moz:firefoxOptions': {
          // Firefox headless 모드를 활성화하는 플래그 (moz:firefoxOptions에 대한 자세한 내용은 https://github.com/mozilla/geckodriver/blob/master/README.md#firefox-capabilities 참조)
          // args: ['-headless']
        },
        // outputDir이 제공되면 WebdriverIO는 드라이버 세션 로그를 캡처할 수 있으며
        // 제외할 logTypes를 설정할 수 있습니다.
        // excludeDriverLogs: ['*'], // 모든 드라이버 세션 로그를 제외하려면 '*'를 전달하세요
        excludeDriverLogs: ['bugreport', 'server'],
        //
        // 일부 또는 모든 Puppeteer 기본 인수를 무시하기 위한 매개변수
        // ignoreDefaultArgs: ['-foreground'], // 모든 기본 인수를 무시하려면 값을 true로 설정하세요
    }],
    //
    // 자식 프로세스를 시작할 때 사용할 추가 node 인수 목록
    execArgv: [],
    //
    // ===================
    // 테스트 설정
    // ===================
    // WebdriverIO 인스턴스와 관련된 모든 옵션을 여기에 정의하세요
    //
    // 로깅 상세 수준: trace | debug | info | warn | error | silent
    logLevel: 'info',
    //
    // 로거별로 특정 로그 레벨을 설정합니다
    // 로거를 비활성화하려면 'silent' 레벨을 사용하세요
    logLevels: {
        webdriver: 'info',
        '@wdio/appium-service': 'info'
    },
    //
    // 모든 로그를 저장할 디렉터리를 설정합니다
    outputDir: __dirname,
    //
    // 특정 수의 테스트가 실패할 때까지만 테스트를 실행하려면 bail을 사용하세요
    // (기본값은 0 - 중단하지 않고 모든 테스트를 실행).
    bail: 0,
    //
    // 첫 번째 spec 파일의 시작부터 계산하여 이 밀리초보다 오래 걸리면 테스트 실행을
    // 중지합니다. 실행 중인 spec 파일은 종료되고 onComplete hook은 계속 실행되므로,
    // 예를 들어 CI 작업 타임아웃이 프로세스를 종료하기 전에 리포터가 결과를 기록할 수 있습니다
    // (기본값은 0 - 제한 없음).
    globalTimeout: 0,
    //
    // `url()` 명령 호출을 줄이기 위해 기본 URL을 설정합니다. `url` 매개변수가 `/`로 시작하면
    // `baseUrl`의 경로 부분을 제외한 `baseUrl`이 앞에 추가됩니다.
    //
    // `url` 매개변수가 스킴이나 `/` 없이 시작하는 경우(예: `some/path`), `baseUrl`이
    // 그대로 앞에 추가됩니다.
    baseUrl: 'http://localhost:8080',
    //
    // 모든 waitForXXX 명령의 기본 타임아웃.
    waitforTimeout: 1000,
    //
    // `wdio` 명령을 `--watch` 플래그와 함께 실행할 때 감시할 파일(예: 애플리케이션 코드 또는
    // 페이지 오브젝트)을 추가합니다. Glob 패턴이 지원됩니다.
    filesToWatch: [
        // 예: 애플리케이션 코드를 변경하면 테스트를 다시 실행
        // './app/**/*.js'
    ],
    //
    // spec을 실행할 프레임워크.
    // 다음이 지원됩니다: 'mocha', 'jasmine', 'cucumber', 'vitest'
    // 참고: https://webdriver.io/docs/frameworks.html
    //
    // 테스트를 실행하기 전에 해당 프레임워크용 wdio 어댑터 패키지가 설치되어 있는지 확인하세요.
    framework: 'mocha',
    //
    // spec 파일 전체가 실패했을 때 해당 spec 파일 전체를 재시도할 횟수
    specFileRetries: 1,
    // spec 파일 재시도 사이의 지연 시간(초)
    specFileRetriesDelay: 0,
    // 재시도되는 spec 파일을 즉시 재시도할지 또는 큐의 끝으로 미룰지 여부
    specFileRetriesDeferred: false,
    //
    // stdout용 테스트 리포터.
    // 기본적으로 지원되는 유일한 리포터는 'dot'입니다
    // 참고: https://webdriver.io/docs/dot-reporter.html , 그리고 왼쪽 열에서 "Reporters"를 클릭하세요
    reporters: [
        'dot',
        ['allure', {
            //
            // "allure" 리포터를 사용하는 경우 WebdriverIO가 모든 allure 리포트를
            // 저장할 디렉터리를 정의해야 합니다.
            outputDir: './'
        }]
    ],
    //
    // Mocha에 전달할 옵션.
    // 전체 목록은 다음을 참조하세요: http://mochajs.org
    mochaOpts: {
        ui: 'bdd'
    },
    //
    // Jasmine에 전달할 옵션.
    // 참고: https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-jasmine-framework#jasmineopts-options
    jasmineOpts: {
        //
        // Jasmine 기본 타임아웃
        defaultTimeoutInterval: 5000,
        //
        // Jasmine 프레임워크는 각 assertion을 가로채서 결과에 따라 애플리케이션이나
        // 웹사이트의 상태를 기록할 수 있게 해줍니다. 예를 들어, assertion이 실패할 때마다
        // 스크린샷을 찍는 데 매우 유용합니다.
        expectationResultHandler: function(passed, assertion) {
            // 무언가를 수행
        },
        //
        // Jasmine 전용 grep 기능 사용
        grep: null,
        invertGrep: null
    },
    //
    // Cucumber를 사용하는 경우 step definition이 위치한 곳을 지정해야 합니다.
    // 참고: https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options
    cucumberOpts: {
        require: [],        // <string[]> (file/dir) feature를 실행하기 전에 파일을 require합니다
        backtrace: false,   // <boolean> 오류에 대한 전체 backtrace를 표시합니다
        compiler: [],       // <string[]> ("extension:module") MODULE을 require한 후 주어진 EXTENSION을 가진 파일을 require합니다 (반복 가능)
        dryRun: false,      // <boolean> step을 실행하지 않고 formatter를 호출합니다
        failFast: false,    // <boolean> 첫 번째 실패 시 실행을 중단합니다
        snippets: true,     // <boolean> 보류 중인 step에 대한 step definition 스니펫을 숨깁니다
        source: true,       // <boolean> 소스 URI를 숨깁니다
        strict: true,       // <boolean> 보류 중인 step이 있으면 실행을 실패 처리합니다
        tags: '',           // <string> (expression) 표현식과 일치하는 태그가 있는 feature 또는 scenario만 실행합니다
        timeout: 60000,     // <number> step definition의 타임아웃
        ignoreUndefinedDefinitions: false, // <boolean> 정의되지 않은 definition을 경고로 처리하려면 이 설정을 활성화하세요.
        scenarioLevelReporter: false // step이 아닌 scenario가 테스트인 것처럼 webdriver.io가 동작하게 하려면 이 설정을 활성화하세요.
    },
    // 사용자 정의 tsconfig 경로를 지정합니다 - WDIO는 TypeScript 파일을 컴파일하기 위해 `tsx`를 사용합니다
    // TSConfig는 현재 작업 디렉터리에서 자동으로 감지되지만
    // 여기서 또는 TSX_TSCONFIG_PATH 환경 변수를 설정하여 사용자 정의 경로를 지정할 수 있습니다
    // `tsx` 문서 참조: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path
    //
    // 참고: TSX_TSCONFIG_PATH 환경 변수 및/또는 cli --tsConfigPath 인수가 지정된 경우 이 설정은 덮어쓰여집니다.
    // node가 tsx의 도움 없이 wdio.conf.ts 파일을 파싱할 수 없는 경우 이 설정은 무시됩니다. 예를 들어
    // tsconfig.json에 경로 별칭을 설정하고 wdio.config.ts 파일 내에서 해당 경로 별칭을 사용하는 경우입니다.
    // .js 설정 파일을 사용하거나 .ts 설정 파일이 유효한 JavaScript인 경우에만 이 설정을 사용하세요.
    tsConfigPath: 'path/to/tsconfig.json',
    //
    // =====
    // Hooks
    // =====
    // WebdriverIO는 테스트 프로세스에 개입하여 이를 향상시키고 그 주변에 서비스를 구축하는 데
    // 사용할 수 있는 여러 hook을 제공합니다. 단일 함수 또는 메서드 배열을 적용할 수 있습니다.
    // 그중 하나가 promise를 반환하면, WebdriverIO는 해당 promise가 resolve될 때까지
    // 기다린 후 계속 진행합니다.
    //
    /**
     * 모든 워커가 시작되기 전에 한 번 실행됩니다.
     * @param {object} config wdio 설정 객체
     * @param {Array.<Object>} capabilities capability 세부 정보 목록
     */
    onPrepare: function (config, capabilities) {
    },
    /**
     * 워커 프로세스가 생성되기 전에 실행되며, 해당 워커를 위한 특정 서비스를 초기화하거나
     * 런타임 환경을 비동기 방식으로 수정하는 데 사용할 수 있습니다.
     * @param  {string} cid      capability id (예: 0-0)
     * @param  {object} caps     워커에서 생성될 세션의 capability를 포함하는 객체
     * @param  {object} specs    워커 프로세스에서 실행될 spec
     * @param  {object} args     워커가 초기화되면 메인 설정과 병합될 객체
     * @param  {object} execArgv 워커 프로세스에 전달되는 문자열 인수 목록
     */
    onWorkerStart: function (cid, caps, specs, args, execArgv) {
    },
    /**
     * 워커 프로세스가 종료된 후 실행됩니다.
     * @param  {string} cid      capability id (예: 0-0)
     * @param  {number} exitCode 0 - 성공, 1 - 실패
     * @param  {object} specs    워커 프로세스에서 실행될 spec
     * @param  {number} retries  사용된 재시도 횟수
     */
    onWorkerEnd: function (cid, exitCode, specs, retries) {
    },
    /**
     * webdriver 세션과 테스트 프레임워크를 초기화하기 전에 실행됩니다. capability 또는
     * spec에 따라 설정을 조작할 수 있습니다.
     * @param {object} config wdio 설정 객체
     * @param {Array.<Object>} capabilities capability 세부 정보 목록
     * @param {Array.<String>} specs 실행될 spec 파일 경로 목록
     */
    beforeSession: function (config, capabilities, specs) {
    },
    /**
     * 테스트 실행이 시작되기 전에 실행됩니다. 이 시점에서 `browser`와 같은 모든 전역 변수에
     * 접근할 수 있습니다. 사용자 정의 명령을 정의하기에 완벽한 위치입니다.
     * @param {Array.<Object>} capabilities capability 세부 정보 목록
     * @param {Array.<String>} specs        실행될 spec 파일 경로 목록
     * @param {object}         browser      생성된 browser/device 세션의 인스턴스
     */
    before: function (capabilities, specs, browser) {
    },
    /**
     * 스위트가 시작되기 전에 실행됩니다 (Mocha/Jasmine에서만).
     * @param {object} suite 스위트 세부 정보
     */
    beforeSuite: function (suite) {
    },
    /**
     * 이 hook은 스위트 내의 모든 hook이 시작되기 _전에_ 실행됩니다.
     * (예를 들어, Mocha에서 `before`, `beforeEach`, `after`, `afterEach`를 호출하기 전에 실행됩니다.) Cucumber에서 `context`는 World 객체입니다.
     *
     */
    beforeHook: function (test, context, hookName) {
    },
    /**
     * 스위트 내의 모든 hook이 끝난 _후에_ 실행되는 hook입니다.
     * (예를 들어, Mocha에서 `before`, `beforeEach`, `after`, `afterEach`를 호출한 후에 실행됩니다.) Cucumber에서 `context`는 World 객체입니다.
     */
    afterHook: function (test, context, { error, result, duration, passed, retries }, hookName) {
    },
    /**
     * 테스트 전에 실행될 함수 (Mocha, Jasmine, Vitest에서만)
     * @param {object} test    test 객체
     * @param {object} context 테스트가 실행된 scope 객체
     */
    beforeTest: function (test, context) {
    },
    /**
     * WebdriverIO 명령이 실행되기 전에 실행됩니다.
     * @param {string} commandName hook 명령 이름
     * @param {Array} args 명령이 받을 인수
     */
    beforeCommand: function (commandName, args) {
    },
    /**
     * WebdriverIO 명령이 실행된 후에 실행됩니다
     * @param {string} commandName hook 명령 이름
     * @param {Array} args 명령이 받을 인수
     * @param {*} result 명령의 결과
     * @param {Error} error 오류 객체 (있는 경우)
     */
    afterCommand: function (commandName, args, result, error) {
    },
    /**
     * 테스트 후에 실행될 함수 (Mocha, Jasmine, Vitest에서만)
     * @param {object}  test             test 객체
     * @param {object}  context          테스트가 실행된 scope 객체
     * @param {Error}   result.error     테스트가 실패한 경우 오류 객체, 그렇지 않으면 `undefined`
     * @param {*}       result.result    테스트 함수의 반환 객체
     * @param {number}  result.duration  테스트 소요 시간
     * @param {boolean} result.passed    테스트가 통과하면 true, 그렇지 않으면 false
     * @param {object}  result.retries   spec 관련 재시도 정보, 예: `{ attempts: 0, limit: 0 }`
     */
    afterTest: function (test, context, { error, result, duration, passed, retries }) {
    },
    /**
     * 스위트가 끝난 후 실행되는 hook입니다 (Mocha/Jasmine에서만).
     * @param {object} suite 스위트 세부 정보
     */
    afterSuite: function (suite) {
    },
    /**
     * 모든 테스트가 완료된 후 실행됩니다. 여전히 테스트의 모든 전역 변수에
     * 접근할 수 있습니다.
     * @param {number} result 0 - 테스트 통과, 1 - 테스트 실패
     * @param {Array.<Object>} capabilities capability 세부 정보 목록
     * @param {Array.<String>} specs 실행된 spec 파일 경로 목록
     */
    after: function (result, capabilities, specs) {
    },
    /**
     * webdriver 세션을 종료한 직후에 실행됩니다.
     * @param {object} config wdio 설정 객체
     * @param {Array.<Object>} capabilities capability 세부 정보 목록
     * @param {Array.<String>} specs 실행된 spec 파일 경로 목록
     */
    afterSession: function (config, capabilities, specs) {
    },
    /**
     * 모든 워커가 종료되고 프로세스가 종료되기 직전에 실행됩니다.
     * `onComplete` hook에서 오류가 발생하면 테스트 실행이 실패합니다.
     * @param {object} exitCode 0 - 성공, 1 - 실패
     * @param {object} config wdio 설정 객체
     * @param {Array.<Object>} capabilities capability 세부 정보 목록
     * @param {<Object>} results 테스트 결과를 포함하는 객체
     */
    onComplete: function (exitCode, config, capabilities, results) {
    },
    /**
    * 새로고침이 발생할 때 실행됩니다.
    * @param {string} oldSessionId 이전 세션의 세션 ID
    * @param {string} newSessionId 새 세션의 세션 ID
    */
    onReload: function(oldSessionId, newSessionId) {
    },
    /**
     * Cucumber Hooks
     *
     * Cucumber Feature 전에 실행됩니다.
     * @param {string}                   uri      feature 파일 경로
     * @param {GherkinDocument.IFeature} feature  Cucumber feature 객체
     */
    beforeFeature: function (uri, feature) {
    },
    /**
     *
     * Cucumber Scenario 전에 실행됩니다.
     * @param {ITestCaseHookParameter} world    pickle 및 test step에 대한 정보를 포함하는 world 객체
     * @param {object}                 context  Cucumber World 객체
     */
    beforeScenario: function (world, context) {
    },
    /**
     *
     * Cucumber Step 전에 실행됩니다.
     * @param {Pickle.IPickleStep} step     step 데이터
     * @param {IPickle}            scenario scenario pickle
     * @param {object}             context  Cucumber World 객체
     */
    beforeStep: function (step, scenario, context) {
    },
    /**
     *
     * Cucumber Step 후에 실행됩니다.
     * @param {Pickle.IPickleStep} step             step 데이터
     * @param {IPickle}            scenario         scenario pickle
     * @param {object}             result           scenario 결과를 포함하는 results 객체
     * @param {boolean}            result.passed    scenario가 통과한 경우 true
     * @param {string}             result.error     scenario가 실패한 경우 오류 스택
     * @param {number}             result.duration  scenario 소요 시간(밀리초)
     * @param {object}             context          Cucumber World 객체
     */
    afterStep: function (step, scenario, result, context) {
    },
    /**
     *
     * Cucumber Scenario 후에 실행됩니다.
     * @param {ITestCaseHookParameter} world            pickle 및 test step에 대한 정보를 포함하는 world 객체
     * @param {object}                 result           scenario 결과를 포함하는 results 객체 `{passed: boolean, error: string, duration: number}`
     * @param {boolean}                result.passed    scenario가 통과한 경우 true
     * @param {string}                 result.error     scenario가 실패한 경우 오류 스택
     * @param {number}                 result.duration  scenario 소요 시간(밀리초)
     * @param {object}                 context          Cucumber World 객체
     */
    afterScenario: function (world, result, context) {
    },
    /**
     *
     * Cucumber Feature 후에 실행됩니다.
     * @param {string}                   uri      feature 파일 경로
     * @param {GherkinDocument.IFeature} feature  Cucumber feature 객체
     */
    afterFeature: function (uri, feature) {
    },
    /**
     * WebdriverIO assertion 라이브러리가 assertion을 수행하기 전에 실행됩니다.
     * @param {object} params                 assertion 정보
     * @param {string} params.matcherName     테스트가 호출한 matcher의 이름 (별칭인 경우 별칭 이름)
     * @param {*}      params.expectedValue   matcher에 전달된 값
     * @param {object} params.options         assertion 옵션
     */
    beforeAssertion: function (params) {
    },
    /**
     * WebdriverIO assertion 라이브러리가 assertion을 수행한 후에 실행됩니다.
     * @param {object} params                 assertion 정보, `beforeAssertion`과 동일
     * @param {object} params.result          matcher의 결과, `pass`(boolean)와 `message()`를 포함합니다.
     *                                        `pass`는 값이 일치할 때 true이며, `.not`을 사용한 경우에도 마찬가지입니다
     */
    afterAssertion: function (params) {
    }
}
```

가능한 모든 옵션과 변형이 포함된 파일은 [예제 폴더](https://github.com/webdriverio/webdriverio/blob/main/examples/wdio.conf.js)에서도 찾을 수 있습니다.