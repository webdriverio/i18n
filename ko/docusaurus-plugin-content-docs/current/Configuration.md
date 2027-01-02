---
id: configuration
title: 구성
description: "WebDriver, 독립 실행형 WebdriverIO 및 WDIO 테스트러너의 모든 구성 옵션과 모든 테스트러너 훅을 확인하세요."
---

[설정 유형](/docs/setuptypes)(예: 원시 프로토콜 바인딩 사용, 독립 실행형 패키지로서의 WebdriverIO 또는 WDIO 테스트러너)에 따라 환경을 제어하는 데 사용할 수 있는 옵션 세트가 다릅니다.

## WebDriver 옵션 {#webdriver-options}

[`webdriver`](https://www.npmjs.com/package/webdriver) 프로토콜 패키지를 사용할 때 다음 옵션이 정의됩니다:

### protocol {#protocol}

<Option type="String" default="http">

드라이버 서버와 통신할 때 사용할 프로토콜입니다.

</Option>

### hostname {#hostname}

<Option type="String" default="0.0.0.0">

드라이버 서버의 호스트입니다.

</Option>

### port {#port}

<Option type="Number" default="undefined">

드라이버 서버가 실행 중인 포트입니다.

</Option>

### path {#path}

<Option type="String" default="/">

드라이버 서버 엔드포인트의 경로입니다.

</Option>

### queryParams {#queryparams}

<Option type="Object" default="undefined">

드라이버 서버로 전달되는 쿼리 매개변수입니다.

</Option>

### user {#user}

<Option type="String" default="undefined">

클라우드 서비스 사용자 이름입니다([Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) 또는 [TestMu AI](https://www.testmuai.com/) 계정에서만 작동). 설정하면 WebdriverIO가 자동으로 연결 옵션을 설정합니다. 클라우드 제공자를 사용하지 않는 경우 다른 WebDriver 백엔드를 인증하는 데 사용할 수 있습니다.

</Option>

### key {#key}

<Option type="String" default="undefined">

클라우드 서비스 액세스 키 또는 시크릿 키입니다([Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) 또는 [TestMu AI](https://www.testmuai.com/) 계정에서만 작동). 설정하면 WebdriverIO가 자동으로 연결 옵션을 설정합니다. 클라우드 제공자를 사용하지 않는 경우 다른 WebDriver 백엔드를 인증하는 데 사용할 수 있습니다.

</Option>

### capabilities {#capabilities}

<Option type="Object" default="null">

WebDriver 세션에서 실행하려는 capabilities를 정의합니다. 자세한 내용은 [WebDriver 프로토콜](https://w3c.github.io/webdriver/#capabilities)을 참조하세요.

WebDriver 기반 capabilities 외에도 원격 브라우저나 디바이스를 더 세부적으로 구성할 수 있는 브라우저 및 벤더별 옵션을 적용할 수 있습니다. 이러한 옵션은 해당 벤더 문서에 설명되어 있습니다. 예:

- `goog:chromeOptions`: [Google Chrome](https://chromedriver.chromium.org/capabilities#h.p_ID_106)용
- `moz:firefoxOptions`: [Mozilla Firefox](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html)용
- `ms:edgeOptions`: [Microsoft Edge](https://docs.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options#using-the-edgeoptions-class)용
- `sauce:options`: [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#desktop-and-mobile-capabilities-sauce-specific--optional)용
- `bstack:options`: [BrowserStack](https://www.browserstack.com/automate/capabilities?tag=selenium-4#)용
- `selenoid:options`: [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)용

또한 유용한 도구로 Sauce Labs [Automated Test Configurator](https://docs.saucelabs.com/basics/platform-configurator/)가 있으며, 원하는 capabilities를 클릭하여 이 객체를 만드는 데 도움을 줍니다.

</Option>
**예시:**

```js
{
    browserName: 'chrome', // 옵션: `chrome`, `edge`, `firefox`, `safari`
    browserVersion: '27.0', // 브라우저 버전
    platformName: 'Windows 10' // OS 플랫폼
}
```

모바일 디바이스에서 웹 또는 네이티브 테스트를 실행하는 경우 `capabilities`는 WebDriver 프로토콜과 다릅니다. 자세한 내용은 [Appium 문서](https://appium.io/docs/en/latest/guides/caps/)를 참조하세요.

### logLevel {#loglevel}

<Option type="String" default="info" values="trace | debug | info | warn | error | silent">

로깅 상세 수준입니다.

</Option>

### outputDir {#outputdir}

<Option type="String" default="null">

모든 테스트러너 로그 파일(리포터 로그 및 `wdio` 로그 포함)을 저장할 디렉터리입니다. 설정하지 않으면 모든 로그가 `stdout`으로 스트리밍됩니다. 대부분의 리포터는 `stdout`에 로그를 출력하도록 만들어졌기 때문에, 보고서를 파일로 내보내는 것이 더 적합한 특정 리포터(예: `junit` 리포터)에만 이 옵션을 사용하는 것이 좋습니다.

독립 실행형 모드에서 실행할 때 WebdriverIO가 생성하는 로그는 `wdio` 로그뿐입니다.

</Option>

### connectionRetryTimeout {#connectionretrytimeout}

<Option type="Number" default="120000">

드라이버 또는 그리드에 대한 모든 WebDriver 요청의 타임아웃입니다.

</Option>

### connectionRetryCount {#connectionretrycount}

<Option type="Number" default="3">

WebDriver 서버에 대한 요청 재시도의 최대 횟수입니다. 네트워크 장애, 재시도 가능한 HTTP 상태 코드 및 `unknown error`는 재시도됩니다. `session not created`나 `timeout`과 같은 대부분의 올바른 형식의 W3C 오류는 재시도되지 않습니다.

</Option>

### bidiResponseTimeout {#bidiresponsetimeout}

<Option type="Number" default="180000">

WebDriver Bidi 명령이 브라우저로부터 응답을 받기까지의 타임아웃(ms)입니다. [`execute`](/docs/api/browser/execute)처럼 정상적으로 기본값보다 오래 걸리는 명령을 실행하는 경우 이 값을 늘리세요. 그렇지 않으면 브라우저가 작업을 마치기 전에 WebdriverIO가 대기를 포기합니다.

`execute`는 세션의 `script` 타임아웃(기본값 30초, [`setTimeout`](/docs/api/browser/setTimeout) 참조)에서도 중단됩니다. `bidiResponseTimeout`보다 긴 `script` 타임아웃을 사용하려면 두 값을 모두 늘리세요.

</Option>

### bidiConnectTimeout {#bidiconnecttimeout}

<Option type="Number" default="10000">

브라우저가 WebDriver Bidi 연결을 수락하기까지의 타임아웃(ms)입니다. 이 시간이 지나면 세션은 WebDriver Classic으로 계속 진행되며, [`mock`](/docs/api/browser/mock)과 같은 Bidi 전용 명령은 실패합니다. 시작 시 바쁜 브라우저(예: CI 러너에서 여러 브라우저가 동시에 시작되는 경우)가 연결을 늦게 수락한다면 이 값을 늘리세요. 동일한 타임아웃이 Appium 브라우저 세션에서 WebDriver Bidi 서버 확인에도 적용됩니다. 서버가 응답하지 않으면 세션은 WebDriver Classic으로 계속 진행되고 경고를 로깅합니다.

이 옵션은 Node.js의 세션에 적용됩니다. 브라우저에서는(예: [브라우저 러너](/docs/runner#browser-runner) 사용 시) 연결이 열리거나 실패할 때까지 대기합니다.

</Option>

### agent {#agent}

<Option type="Object" default={`{
    http: new http.Agent({ keepAlive: true }),
    https: new https.Agent({ keepAlive: true })
}`}>

요청을 보낼 때 사용자 정의 ` http`/`https`/`http2` [agent](https://www.npmjs.com/package/got#agent)를 사용할 수 있습니다.

</Option>

### headers {#headers}

<Option type="Object" default={`{}`}>

모든 WebDriver 요청에 전달할 사용자 정의 `headers`를 지정합니다. Selenium Grid에 Basic 인증이 필요한 경우, 이 옵션을 통해 `Authorization` 헤더를 전달하여 WebDriver 요청을 인증하는 것을 권장합니다. 예:

```ts wdio.conf.ts
import { Buffer } from 'buffer';
// 환경 변수에서 사용자 이름과 비밀번호를 읽습니다
const username = process.env.SELENIUM_GRID_USERNAME;
const password = process.env.SELENIUM_GRID_PASSWORD;

// 사용자 이름과 비밀번호를 콜론 구분자로 결합합니다
const credentials = `${username}:${password}`;
// Base64를 사용하여 자격 증명을 인코딩합니다
const encodedCredentials = Buffer.from(credentials).toString('base64');

export const config: WebdriverIO.Config = {
    // ...
    headers: {
        Authorization: `Basic ${encodedCredentials}`
    }
    // ...
}
```

</Option>

### transformRequest {#transformrequest}

<Option type="(RequestOptions) => RequestOptions" default="none">

WebDriver 요청이 이루어지기 전에 [HTTP 요청 옵션](https://github.com/sindresorhus/got#options)을 가로채는 함수입니다.

</Option>

### transformResponse {#transformresponse}

<Option type="(Response, RequestOptions) => Response" default="none">

WebDriver 응답이 도착한 후 HTTP 응답 객체를 가로채는 함수입니다. 이 함수에는 첫 번째 인수로 원래 응답 객체가, 두 번째 인수로 해당 `RequestOptions`가 전달됩니다.

</Option>

### strictSSL {#strictssl}

<Option type="Boolean" default="true">

SSL 인증서가 유효해야 하는지 여부입니다.

</Option>

### enableDirectConnect {#enabledirectconnect}

<Option type="Boolean" default="true">

[Appium 직접 연결 기능](https://appiumpro.com/editions/86-connecting-directly-to-appium-hosts-in-distributed-environments)을 활성화할지 여부입니다.
플래그가 활성화되어 있어도 응답에 적절한 키가 없으면 아무 작업도 하지 않습니다.

</Option>

### cacheDir {#cachedir}

<Option type="String" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

캐시 디렉터리의 루트 경로입니다. 이 디렉터리는 세션을 시작하려고 할 때 다운로드되는 모든 드라이버를 저장하는 데 사용됩니다.

</Option>

### maskingPatterns {#maskingpatterns}

<Option type="String" default="undefined">

보다 안전한 로깅을 위해 `maskingPatterns`로 설정한 정규 표현식으로 로그에서 민감한 정보를 난독화할 수 있습니다.
 - 문자열 형식은 플래그가 있거나 없는 정규 표현식(예: `/.../i`)이며, 여러 정규 표현식은 쉼표로 구분합니다.
 - 마스킹 패턴에 대한 자세한 내용은 [WDIO Logger README의 Masking Patterns 섹션](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns)을 참조하세요.

</Option>
**예시:**

```js
{
    maskingPatterns: '/--key=([^ ]*)/i,/RESULT (.*)/'
}
```

## WebdriverIO {#webdriverio}

다음 옵션(위에 나열된 옵션 포함)은 독립 실행형 WebdriverIO에서 사용할 수 있습니다:

### automationProtocol {#automationprotocol}

<Option type="String" default="webdriver">

브라우저 자동화에 사용할 프로토콜을 정의합니다. 현재는 WebdriverIO가 사용하는 주요 브라우저 자동화 기술인 [`webdriver`](https://www.npmjs.com/package/webdriver)만 지원됩니다.

다른 자동화 기술을 사용하여 브라우저를 자동화하려면, 이 속성을 다음 인터페이스를 준수하는 모듈로 해석되는 경로로 설정하세요:

```ts
import type { Capabilities } from '@wdio/types';
import type { Client, AttachOptions } from 'webdriver';

export default class YourAutomationLibrary {
    /**
     * 자동화 세션을 시작하고 해당 자동화 명령이 포함된 WebdriverIO [monad](https://github.com/webdriverio/webdriverio/blob/940cd30939864bdbdacb2e94ee6e8ada9b1cc74c/packages/wdio-utils/src/monad.ts)를
     * 반환합니다. 참조 구현으로 [webdriver](https://www.npmjs.com/package/webdriver) 패키지를
     * 참고하세요
     *
     * @param {Capabilities.RemoteConfig} options WebdriverIO 옵션
     * @param {Function} hook 함수에서 반환되기 전에 클라이언트를 수정할 수 있게 해줍니다
     * @param {PropertyDescriptorMap} userPrototype 사용자가 사용자 정의 프로토콜 명령을 추가할 수 있게 해줍니다
     * @param {Function} customCommandWrapper 명령 실행을 수정할 수 있게 해줍니다
     * @returns WebdriverIO 호환 클라이언트 인스턴스
     */
    static newSession(
        options: Capabilities.RemoteConfig,
        modifier?: (...args: any[]) => any,
        userPrototype?: PropertyDescriptorMap,
        customCommandWrapper?: (...args: any[]) => any
    ): Promise<Client>;

    /**
     * 사용자가 기존 세션에 연결할 수 있게 해줍니다
     * @optional
     */
    static attachToSession(
        options?: AttachOptions,
        modifier?: (...args: any[]) => any, userPrototype?: {},
        commandWrapper?: (...args: any[]) => any
    ): Client;

    /**
     * 전달된 브라우저 객체에 직접 새 세션의 인스턴스 세션 id와
     * 브라우저 capabilities를 변경합니다
     *
     * @optional
     * @param   {object} instance  새 브라우저 세션에서 얻은 객체
     * @returns {string}           브라우저의 새 세션 id
     */
    static reloadSession(
        instance: Client,
        newCapabilities?: WebdriverIO.Capabilitie
    ): Promise<string>;
}
```

</Option>

### baseUrl {#baseurl}

<Option type="String" default="null">

기본 URL을 설정하여 `url` 명령 호출을 짧게 만듭니다.
- `url` 매개변수가 `/`로 시작하면 `baseUrl`이 앞에 붙습니다(`baseUrl`에 경로가 있는 경우 그 경로는 제외).
- `url` 매개변수가 스킴이나 `/` 없이 시작하면(예: `some/path`) 전체 `baseUrl`이 바로 앞에 붙습니다.

</Option>

### waitforTimeout {#waitfortimeout}

<Option type="Number" default="5000">

모든 `waitFor*` 명령의 기본 타임아웃입니다. (옵션 이름의 `f`가 소문자인 점에 유의하세요.) 이 타임아웃은 `waitFor*`로 시작하는 명령과 그 기본 대기 시간에__만__ 영향을 줍니다.

_테스트_의 타임아웃을 늘리려면 프레임워크 문서를 참조하세요.

</Option>

### waitforInterval {#waitforinterval}

<Option type="Number" default="100">

모든 `waitFor*` 명령이 예상 상태(예: 가시성)가 변경되었는지 확인하는 기본 간격입니다.

</Option>

### strictSelectors {#strictselectors}

<Option type="Boolean" default="true">

주어진 선택자가 둘 이상의 요소로 해석될 때 첫 번째 일치 항목을 조용히 사용하는 대신 [`$`](/docs/api/browser/$) 명령이 `StrictSelectorError`를 발생시키도록 합니다. `$$`에는 영향을 주지 않습니다.

두 번째 인수로 `{ strict: false }`를 전달하여 단일 쿼리에서 이 동작을 해제할 수 있습니다. 예: `$('button', { strict: false })`.

자세한 내용은 [선택자](/docs/selectors#strict-mode) 가이드를 참조하세요.

</Option>

### maxSpyCollectedBodySize {#maxspycollectedbodysize}

<Option type="Number" default="10485760 (10MB)">

[`mock`](/docs/api/browser/mock) 명령을 사용할 때 반환될 수 있는 응답 본문의 최대 크기(바이트)입니다. 감시 대상 페이로드의 데이터 수집을 비활성화하려면 `0`을 사용하세요.

</Option>

### region {#region}

<Option type="String" default="us" values="us | eu | us-west-1 | eu-central-1 | us-east-4 | asia-south-2 | staging">

Sauce Labs에서 실행하는 경우 서로 다른 데이터 센터 중에서 테스트를 실행할 곳을 선택할 수 있습니다.
짧은 지역 핸들 `us`(기본값, `us-west-1`에 매핑) 또는 `eu`(`eu-central-1`에 매핑)를 사용하거나 전체 지역 이름을 직접 사용하세요.

__참고:__ 이 옵션은 Sauce Labs 계정에 연결된 `user` 및 `key` 옵션을 제공한 경우에만 효과가 있습니다.

</Option>
*(vm 및/또는 em/시뮬레이터에만 해당되며, 실제 디바이스만 호스팅하는 `us-east-4`와 `asia-south-2`는 제외)*

## 테스트러너 옵션 {#testrunner-options}

다음 옵션(위에 나열된 옵션 포함)은 WDIO 테스트러너로 WebdriverIO를 실행할 때만 정의됩니다:

### specs {#specs}

<Option type="(String | String[])[]" default="[]">

테스트 실행을 위한 스펙을 정의합니다. glob 패턴을 지정하여 여러 파일을 한 번에 일치시키거나, glob 또는 경로 집합을 배열로 감싸서 단일 워커 프로세스 내에서 실행할 수 있습니다. 모든 경로는 구성 파일 경로를 기준으로 한 상대 경로로 간주됩니다.

</Option>

### exclude {#exclude}

<Option type="String[]" default="[]">

테스트 실행에서 스펙을 제외합니다. 모든 경로는 구성 파일 경로를 기준으로 한 상대 경로로 간주됩니다.

</Option>

### suites {#suites}

<Option type="Object" default={`{}`}>

다양한 스위트를 설명하는 객체로, `wdio` CLI에서 `--suite` 옵션으로 지정할 수 있습니다.

</Option>

### capabilities {#capabilities-1}

<Option type="Object|Object[]" default={`[{ 'wdio:maxInstances': 5, browserName: 'firefox' }]`}>

위에서 설명한 `capabilities` 섹션과 동일하지만, [멀티리모트](/docs/multiremote) 객체를 지정하거나 병렬 실행을 위해 여러 WebDriver 세션을 배열로 지정하는 옵션이 있습니다.

[위](/docs/configuration#capabilities)에서 정의한 것과 동일한 벤더 및 브라우저별 capabilities를 적용할 수 있습니다.

</Option>

### maxInstances {#maxinstances}

<Option type="Number" default="100">

병렬로 실행되는 전체 워커의 최대 수입니다.

__참고:__ Sauce Labs의 머신과 같은 외부 벤더에서 테스트를 수행하는 경우 `100`만큼 높은 숫자일 수 있습니다. 이 경우 테스트는 단일 머신이 아닌 여러 VM에서 실행됩니다. 로컬 개발 머신에서 테스트를 실행하려는 경우 `3`, `4` 또는 `5`와 같이 보다 합리적인 숫자를 사용하세요. 본질적으로 이는 동시에 시작되어 테스트를 실행할 브라우저의 수이므로, 머신의 RAM 용량과 머신에서 실행 중인 다른 앱의 수에 따라 달라집니다.

`wdio:maxInstances` capability를 사용하여 capability 객체 내에서 `maxInstances`를 적용할 수도 있습니다. 이렇게 하면 해당 capability에 대한 병렬 세션 수가 제한됩니다.

</Option>

### maxInstancesPerCapability {#maxinstancespercapability}

<Option type="Number" default="100">

capability당 병렬로 실행되는 전체 워커의 최대 수입니다.

</Option>

### injectGlobals {#injectglobals}

<Option type="Boolean" default="true">

WebdriverIO의 전역 변수(예: `browser`, `$`, `$$`)를 전역 환경에 주입합니다.
`false`로 설정하면 `@wdio/globals`에서 가져와야 합니다. 예:

```ts
import { browser, $, $$, expect } from '@wdio/globals'
```

참고: WebdriverIO는 테스트 프레임워크별 전역 변수의 주입을 처리하지 않습니다.

</Option>

### bail {#bail}

<Option type="Number" default="0 (don't bail; run all tests)">

특정 횟수의 테스트 실패 후 테스트 실행을 중지하려면 `bail`을 사용하세요.
(기본값은 `0`이며, 어떤 경우에도 모든 테스트를 실행합니다.) **참고:** 여기서 테스트란 단일 스펙 파일 내의 모든 테스트(Mocha 또는 Jasmine 사용 시) 또는 피처 파일 내의 모든 스텝(Cucumber 사용 시)을 의미합니다. 단일 테스트 파일의 테스트 내에서 bail 동작을 제어하려면 사용 가능한 [프레임워크](frameworks) 옵션을 참조하세요.

</Option>

### globalTimeout {#globaltimeout}

<Option type="Number" default="0 (no limit)">

테스트 실행에 걸릴 수 있는 최대 시간(밀리초)입니다. 시간은 첫 번째 스펙 파일이 시작되는 순간부터 측정되므로 `onPrepare` 및 드라이버 설정 시간은 포함되지 않습니다.

시간이 다 되면 WebdriverIO는 더 이상 스펙 파일을 시작하지 않고, 실행 중인 스펙 파일의 WebDriver 세션을 종료하고, 해당 워커를 중지하고, `onComplete` 훅을 실행한 후 코드 `1`로 종료합니다. 중지된 스펙 파일은 실패로 보고되며 재시도되지 않습니다. CI 작업의 타임아웃보다 몇 분 적게 설정하여 `onComplete`에서 보고서를 생성하는 리포터(예: Allure 리포터)가 CI 작업이 종료되기 전에 보고서를 작성할 수 있도록 하세요. 감시(watch) 모드에서는 무시됩니다.

중지된 워커에는 훅과 리포터를 마무리할 수 있도록 5초가 주어집니다. 브라우저를 기다리고 있는 스펙 파일은 다음 명령에서 실패하고 그 실패를 보고합니다. 브라우저를 기다리고 있지 않은 스펙 파일(예: 긴 `browser.pause()` 중)은 `Ctrl+C`를 눌렀을 때처럼 중단되며, 해당 리포터가 보고서를 작성하지 못했을 수 있습니다. 실행을 중지하는 데 최대 15초가 걸릴 수 있으므로 이 시간도 고려하세요.

스펙 파일을 자체적으로 실행하는 프레임워크(예: `vitest`)를 사용하는 경우, 시간이 다 되면 WebdriverIO가 프레임워크의 실행을 취소합니다. 완료되지 않은 테스트는 실패로 보고되지 않지만, 실행은 여전히 코드 `1`로 종료됩니다.

```ts
export const config: WebdriverIO.Config = {
    // ...
    // CI 작업은 60분 후에 종료되므로, 보고를 위해 5분을 남겨둡니다
    globalTimeout: 55 * 60 * 1000,
}
```

명령줄에서 전달할 수도 있습니다: `npx wdio run wdio.conf.ts --globalTimeout 3300000`.

</Option>

### specFileRetries {#specfileretries}

<Option type="Number" default="0">

스펙 파일 전체가 실패했을 때 전체 스펙 파일을 재시도할 횟수입니다.

</Option>

### specFileRetriesDelay {#specfileretriesdelay}

<Option type="Number" default="0">

스펙 파일 재시도 사이의 지연 시간(초)입니다.

</Option>

### specFileRetriesDeferred {#specfileretriesdeferred}

<Option type="Boolean" default="true">

재시도할 스펙 파일을 즉시 재시도할지, 아니면 큐의 끝으로 미룰지 여부입니다.

</Option>

### groupLogsByTestSpec {#grouplogsbytestspec}

<Option type="Boolean" default="false">

로그 출력 보기 방식을 선택합니다.

`false`로 설정하면 여러 테스트 파일의 로그가 실시간으로 출력됩니다. 병렬로 실행할 때 서로 다른 파일의 로그 출력이 섞일 수 있다는 점에 유의하세요.

`true`로 설정하면 로그 출력이 테스트 스펙별로 그룹화되어 해당 테스트 스펙이 완료될 때만 출력됩니다.

기본값은 `false`이므로 로그가 실시간으로 출력됩니다.

</Option>

### autoAssertOnTestEnd {#autoassertontestend}

<Option type="Boolean" default="true">

WebdriverIO가 각 테스트가 끝날 때 모든 소프트 어설션을 자동으로 검증할지 여부를 제어합니다. `true`로 설정하면 누적된 소프트 어설션이 자동으로 확인되며, 실패한 어설션이 있으면 테스트가 실패합니다. `false`로 설정하면 소프트 어설션을 확인하기 위해 `expect.assertSoftFailures()`를 호출해야 합니다.

</Option>

### services {#services}

<Option type="String[]|Object[]" default="[]">

서비스는 직접 처리하고 싶지 않은 특정 작업을 대신 맡아줍니다. 거의 노력 없이 테스트 설정을 향상시킵니다.

</Option>

### snapshots {#snapshots}

<Option type="(String | [String, Object] | Object)[]" default="[]">

`wdio session`이 요소 선택자를 생성하는 데 사용하는 선택자 제공자입니다. 테스트 러너는 이 옵션을 읽지 않습니다. 제공자 후보는 기본 제공 후보보다 높은 순위를 가집니다. 항목은 다음 중 하나입니다:

- 구성 파일을 기준으로 한 파일 경로. 예: `'./selectors/e2e.mjs'`;
- 패키지 이름. `<package>/selector-provider`를 로드하며, 해당 export가 없으면 패키지의 기본 export를 로드합니다. `'e2e-tools'`와 같은 일반 이름은 먼저 `@wdio/e2e-tools-service/selector-provider`와 `wdio-e2e-tools-service/selector-provider`를 시도합니다;
- `[path, options]` 튜플. 예: `['./selectors/e2e.mjs', { attribute: 'data-e2e' }]`. 기본 export가 함수인 경우 옵션과 함께 호출되며 제공자 또는 제공자 배열을 반환합니다;
- 인라인 제공자 객체 `{ name, attributes?, candidates?, locator? }`.

[`services`](#services)도 `<package>/selector-provider` export가 있는지 확인되며, 없는 경우 건너뜁니다.

`candidates`와 `locator`는 페이지 내에서 실행되므로 자체적으로 완결되어야 합니다. 즉, 외부 변수에 대한 클로저나 import가 없어야 합니다. 제너레이터 메서드와 계산된 이름을 가진 메서드는 세션이 열릴 때 거부됩니다. `candidates` 함수는 프로미스를 반환할 수 있으며, 2초보다 오래 걸리는 경우 후보를 제공하지 않습니다.

`name:arg` 선택자는 `custom$`를 통해 제공자의 `locator`로 해석되므로, `locator`가 있는 제공자만 해당 형식을 허용합니다. `candidates` 함수가 반환하는 다른 모든 선택자는 정확히 하나의 요소와 일치하는 CSS여야 합니다. 페이지는 `querySelectorAll`로 이를 확인하므로 `aria/Save`나 XPath와 같은 WebdriverIO 선택자는 제외됩니다. 이러한 선택자는 대신 `name:arg`와 `locator`를 통해 반환하세요. 제공자 이름은 `snapshots`, `services` 및 `--selector-provider` 전체에서 고유해야 합니다.

```js
snapshots: [
    'e2e-tools',
    ['./selectors/ui5.mjs', { attribute: 'data-ui5' }],
    { name: 'e2e', attributes: ['data-e2e'] }
]
```

</Option>

### framework {#framework}

<Option type="String" default="mocha" values="mocha | jasmine | cucumber | vitest">

WDIO 테스트러너가 사용할 테스트 프레임워크를 정의합니다.

</Option>

### mochaOpts, jasmineOpts and cucumberOpts {#mochaopts-jasmineopts-and-cucumberopts}

<Option type="Object" default={`{ timeout: 10000 }`}>

프레임워크별 옵션입니다. 사용 가능한 옵션은 프레임워크 어댑터 문서를 참조하세요. 자세한 내용은 [프레임워크](frameworks)에서 확인하세요. Vitest의 경우 키는 [`vitestOpts`](./VitestFramework.md#configuration)입니다.

</Option>

### cucumberFeaturesWithLineNumbers {#cucumberfeatureswithlinenumbers}

<Option type="String[]" default="[]">

줄 번호가 포함된 cucumber 피처 목록입니다([cucumber 프레임워크 사용](./Frameworks.md#using-cucumber) 시).

</Option>

### reporters {#reporters}

<Option type="String[]|Object[]" default="[]">

사용할 리포터 목록입니다. 리포터는 문자열이거나
`['reporterName', { /* reporter options */}]` 형식의 배열일 수 있으며, 첫 번째 요소는 리포터 이름 문자열이고 두 번째 요소는 리포터 옵션 객체입니다.

</Option>
예시:

```js
reporters: [
    'dot',
    'spec'
    ['junit', {
        outputDir: `${__dirname}/reports`,
        otherOption: 'foobar'
    }]
]
```

### reporterSyncInterval {#reportersyncinterval}

<Option type="Number" default="100 (ms)">

리포터가 로그를 비동기적으로 보고하는 경우(예: 로그를 서드파티 벤더로 스트리밍하는 경우) 동기화되었는지 확인하는 간격을 결정합니다.

</Option>

### reporterSyncTimeout {#reportersynctimeout}

<Option type="Number" default="5000 (ms)">

테스트러너가 오류를 발생시키기 전까지 리포터가 모든 로그 업로드를 완료해야 하는 최대 시간을 결정합니다.

</Option>

### execArgv {#execargv}

<Option type="String[]" default="null">

자식 프로세스를 시작할 때 지정할 Node 인수입니다.

</Option>

### cpuProf {#cpuprof}

<Option type="Boolean" default="false">

워커 프로세스에 대한 CPU 프로파일링을 활성화합니다. 프로파일은 워커 프로세스가 종료될 때 자동으로 생성됩니다.

</Option>

### heapProf {#heapprof}

<Option type="Boolean" default="false">

워커 프로세스에 대한 힙 프로파일링을 활성화합니다. 스냅샷은 워커 프로세스가 종료될 때 자동으로 생성됩니다(샘플링 힙 프로파일러 사용).

</Option>

### profileOutputDir {#profileoutputdir}

<Option type="String" default="./profiles">

CPU 프로파일(`.cpuprofile`)과 힙 프로파일(`.heapprofile`)이 저장될 디렉터리입니다.

</Option>

### filesToWatch {#filestowatch}

<Option type="String[]" default="[]">

`--watch` 플래그로 실행할 때 테스트러너가 추가로 다른 파일(예: 애플리케이션 파일)을 감시하도록 지정하는 glob 지원 문자열 패턴 목록입니다. 기본적으로 테스트러너는 이미 모든 스펙 파일을 감시합니다.

</Option>

### updateSnapshots {#updatesnapshots}

<Option type="'new' | 'all' | 'none'" default="'none' when the CI environment variable is nonempty, otherwise 'new'">

이 옵션은 인라인 스냅샷을 포함하여 어설션이 누락되거나 변경된 스냅샷을 처리하는 방식을 제어합니다.

- `'new'`는 누락된 스냅샷을 추가합니다. 기존 스냅샷과 일치하지 않으면 어설션이 실패합니다.
- `'all'`은 누락된 스냅샷을 추가하고 일치하지 않는 스냅샷을 업데이트합니다.
- `'none'`은 스냅샷을 변경하지 않습니다. 누락되거나 일치하지 않는 스냅샷이 있으면 어설션이 실패합니다.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    updateSnapshots: 'none'
}
```

의도적으로 스냅샷을 업데이트하려면 `wdio run wdio.conf.ts --updateSnapshots all`(또는 `-s all`)을 실행하세요. 값 없이 `-s`를 전달하면 `'all'`이 선택됩니다.

</Option>

### resolveSnapshotPath {#resolvesnapshotpath}

<Option type="(testPath: string, snapExtension: string) => string" default="stores snapshot files in __snapshots__ directory next to test file">

기본 스냅샷 경로를 재정의합니다. 예를 들어 테스트 파일 옆에 스냅샷을 저장할 수 있습니다.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    resolveSnapshotPath: (testPath, snapExtension) => testPath + snapExtension,
}
```

</Option>

### tsConfigPath {#tsconfigpath}

<Option type="String" default="null">

WDIO는 `tsx`를 사용하여 TypeScript 파일을 컴파일합니다. TSConfig는 현재 작업 디렉터리에서 자동으로 감지되지만, 여기에서 또는 TSX_TSCONFIG_PATH 환경 변수를 설정하여 사용자 정의 경로를 지정할 수 있습니다.

`tsx` 문서를 참조하세요: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path

</Option>

### displayServerEnabled {#displayserverenabled}

<Option type="Boolean" default="true">

Linux에서 `DISPLAY`와 `WAYLAND_DISPLAY`가 모두 설정되지 않은 경우 실행을 위한 가상 디스플레이를 시작합니다. 헤드리스로 실행하거나 클라우드 서비스 또는 원격 그리드에서만 실행하는 경우 `false`로 설정하세요. 이 옵션은 디스플레이 서버의 시작 여부만 제어합니다. `WAYLAND_DISPLAY`만 설정된 경우에도 테스트러너는 실행을 위해 `XDG_SESSION_TYPE`, `GDK_BACKEND` 및 `ELECTRON_OZONE_PLATFORM_HINT`를 `wayland`로 설정합니다. [헤드리스 및 디스플레이 서버](/docs/headless-and-display-servers)를 참조하세요.

</Option>

### displayServer {#displayserver}

<Option type="String" default="auto" values="auto | wayland | xvfb">

시작할 디스플레이 서버입니다. `auto`는 Weston을 시도하고, Weston이 없거나 시작에 실패하면 Xvfb로 대체합니다. `wayland`와 `xvfb`는 해당 서버만 시도합니다.

</Option>

### displayServerAutoInstall {#displayserverautoinstall}

<Option type="Boolean" default="false">

설치된 디스플레이 서버가 시작되지 않을 때 시스템 패키지 관리자로 누락된 디스플레이 서버를 설치합니다.

</Option>

### displayServerAutoInstallMode {#displayserverautoinstallmode}

<Option type="String" default="sudo" values="root | sudo">

기본 제공 설치가 실행되는 방식입니다. `root`는 root로 실행 중일 때만 설치하며, `sudo`는 root가 아닐 때 비대화형 `sudo -n`을 사용하거나 `sudo`가 설치되어 있지 않으면 sudo 없이 설치합니다.

</Option>

### displayServerAutoInstallCommand {#displayserverautoinstallcommand}

<Option type="String | String[]">

기본 제공 설치 대신 실행할 명령으로, `sudo` 없이 그대로 실행됩니다. `displayServerAutoInstall: true`인 경우에만 실행됩니다. 문자열은 셸에서 실행되고, 배열은 셸 없이 실행됩니다. `auto`의 경우 먼저 Weston을 위해 실행되며, Weston이 여전히 사용할 수 없거나 시작에 실패하고 Xvfb가 여전히 없는 경우에만 Xvfb를 위해 다시 실행됩니다. 다른 서버에 대한 시도를 건너뛰려면 `displayServer`를 이 명령이 설치하는 서버로 설정하세요.

</Option>

### displayServerWidth {#displayserverwidth}

<Option type="Number" default="1920">

가상 디스플레이의 화면 너비(픽셀)입니다.

</Option>

### displayServerHeight {#displayserverheight}

<Option type="Number" default="1080">

가상 디스플레이의 화면 높이(픽셀)입니다.

</Option>

### displayServerDepth {#displayserverdepth}

<Option type="Number" default="24">

가상 디스플레이의 색상 깊이입니다. Xvfb 전용입니다.

</Option>

## 훅 {#hooks}

WDIO 테스트러너에서는 테스트 라이프사이클의 특정 시점에 트리거되는 훅을 설정할 수 있습니다. 이를 통해 사용자 정의 작업(예: 테스트가 실패하면 스크린샷 찍기)을 수행할 수 있습니다.

모든 훅은 라이프사이클에 대한 특정 정보(예: 테스트 스위트 또는 테스트에 대한 정보)를 매개변수로 받습니다. 모든 훅 속성에 대한 자세한 내용은 [예제 구성](https://github.com/webdriverio/webdriverio/blob/master/examples/wdio.conf.js#L183-L326)을 참조하세요.

**참고:** 일부 훅(`onPrepare`, `onWorkerStart`, `onWorkerEnd` 및 `onComplete`)은 다른 프로세스에서 실행되므로 워커 프로세스에 있는 다른 훅과 전역 데이터를 공유할 수 없습니다.

**어떤 테스트도 보고하지 않는 오류:** Jasmine과 Cucumber에서, 워커가 종료되기 전 어떤 테스트나 스텝도 실행되지 않을 때 거부되는 프로미스(예: 마지막 `afterEach` 훅이나 `after` 훅에서 `await` 없이 사용된 명령)는 실행을 실패시키며, 워커는 이를 `Unhandled promise rejection that no test reports`로 로깅합니다. 워커는 계속 진행되므로 리포터는 여전히 보고서를 작성합니다. 훅이 해당 프로미스를 기다리는 경우, 워커는 마지막 활동 후 60초 뒤에 종료되며 이때도 보고서가 작성됩니다. 테스트가 시작된 후 어떤 테스트나 스텝도 실행되지 않을 때(예: 타이머에서) 발생한 오류는 즉시 워커를 종료하며, 보고서는 작성됩니다. 워커가 이런 방식으로 종료되면 아직 실행되지 않은 훅(예: `after` 또는 `afterSession`)은 실행되지 않습니다. 테스트가 시작되기 전(`beforeSession` 및 `before` 훅에서, 또는 세션이 시작되는 동안)에는 아직 테스트가 실행되지 않았으므로 발생한 오류가 보고서 없이 즉시 워커를 종료하며, 거부되는 프로미스는 위의 규칙을 따릅니다. Mocha 테스트가 실행되는 동안에는 Mocha가 이러한 오류를 자체적으로 처리합니다. 처리되지 않은 거부는 무시하고, 실행 후 발생한 오류는 워커를 종료합니다. 브라우저 러너(`runner: 'browser'`)는 이러한 규칙을 사용하지 않습니다.

### onPrepare {#onprepare}

모든 워커가 시작되기 전에 한 번 실행됩니다.

매개변수:

- `config` (`object`): WebdriverIO 구성 객체
- `param` (`object[]`): capabilities 세부 정보 목록

### onWorkerStart {#onworkerstart}

워커 프로세스가 생성되기 전에 실행되며, 해당 워커에 대한 특정 서비스를 초기화하거나 비동기 방식으로 런타임 환경을 수정하는 데 사용할 수 있습니다.

매개변수:

- `cid` (`string`): capability id (예: 0-0)
- `caps` (`object`): 워커에서 생성될 세션의 capabilities를 포함
- `specs` (`string[]`): 워커 프로세스에서 실행될 스펙
- `args` (`object`): 워커가 초기화되면 메인 구성과 병합될 객체
- `execArgv` (`string[]`): 워커 프로세스에 전달되는 문자열 인수 목록

### onWorkerEnd {#onworkerend}

워커 프로세스가 종료된 직후에 실행됩니다.

매개변수:

- `cid` (`string`): capability id (예: 0-0)
- `exitCode` (`number`): 0 - 성공, 1 - 실패. 시그널에 의해 종료된 워커는 대신 `128` + 시그널 번호를 보고합니다. 예: `SIGSEGV`의 경우 `139`
- `specs` (`string[]`): 워커 프로세스에서 실행될 스펙
- `retries` (`number`): [_"스펙 파일 단위로 재시도 추가"_](./Retry.md#add-retries-on-a-per-specfile-basis)에 정의된 대로 사용된 스펙 수준 재시도 횟수
- `signal` (`string`): 워커를 종료시킨 시그널(예: `SIGSEGV`), 또는 스스로 종료된 경우 `null`

### beforeSession {#beforesession}

webdriver 세션과 테스트 프레임워크를 초기화하기 직전에 실행됩니다. capability나 스펙에 따라 구성을 조작할 수 있습니다.

매개변수:

- `config` (`object`): WebdriverIO 구성 객체
- `caps` (`object`): 워커에서 생성될 세션의 capabilities를 포함
- `specs` (`string[]`): 워커 프로세스에서 실행될 스펙

### before {#before}

테스트 실행이 시작되기 전에 실행됩니다. 이 시점에서 `browser`와 같은 모든 전역 변수에 접근할 수 있습니다. 사용자 정의 명령을 정의하기에 완벽한 장소입니다.

매개변수:

- `caps` (`object`): 워커에서 생성될 세션의 capabilities를 포함
- `specs` (`string[]`): 워커 프로세스에서 실행될 스펙
- `browser` (`object`): 생성된 브라우저/디바이스 세션의 인스턴스

### beforeSuite {#beforesuite}

스위트가 시작되기 전에 실행되는 훅입니다(Mocha/Jasmine 전용).

매개변수:

- `suite` (`object`): 스위트 세부 정보

### beforeHook {#beforehook}

스위트 내의 훅이 시작되기 *전에* 실행되는 훅입니다(예: Mocha에서 beforeEach를 호출하기 전에 실행).

매개변수:

- `test` (`object`): 테스트 세부 정보
- `context` (`object`): 테스트 컨텍스트 (Cucumber에서는 World 객체를 나타냄)

### afterHook {#afterhook}

스위트 내의 훅이 끝난 *후에* 실행되는 훅입니다(예: Mocha에서 afterEach를 호출한 후에 실행).

매개변수:

- `test` (`object`): 테스트 세부 정보
- `context` (`object`): 테스트 컨텍스트 (Cucumber에서는 World 객체를 나타냄)
- `result` (`object`): 훅 결과 (`error`, `result`, `duration`, `passed`, `retries` 속성 포함)

### beforeTest {#beforetest}

테스트 전에 실행되는 함수입니다(Mocha, Jasmine 및 Vitest 전용).

매개변수:

- `test` (`object`): 테스트 세부 정보
- `context` (`object`): 테스트가 실행된 스코프 객체

Mocha와 Jasmine에서 이 훅에서 [`SevereServiceError`](./CustomServices.md#service-error-handling)를 발생시키면 테스트가 실패합니다. 테스트 본문은 실행되지 않지만 `afterTest`는 여전히 해당 오류와 함께 호출됩니다.

### beforeCommand {#beforecommand}

WebdriverIO 명령이 실행되기 전에 실행됩니다. 요소 명령의 경우 WebdriverIO가 요소를 기다리기 전에 실행됩니다([자동 대기](./AutoWait.md) 참조).

매개변수:

- `commandName` (`string`): 명령 이름
- `args` (`*`): 명령이 받을 인수

### afterCommand {#aftercommand}

WebdriverIO 명령이 실행된 후에 실행됩니다. 요소 명령의 경우 요소 대기 후에 실행됩니다. WebdriverIO가 요소 명령을 재시도하는 경우(예: stale 요소 이후), 훅은 마지막 시도의 결과 또는 오류를 받습니다.

매개변수:

- `commandName` (`string`): 명령 이름
- `args` (`*`): 명령이 받을 인수
- `result` (`*`): 명령의 결과
- `error` (`Error`): 오류가 있는 경우 오류 객체

### afterTest {#aftertest}

테스트(Mocha, Jasmine 및 Vitest)가 끝난 후에 실행되는 함수입니다. 테스트가 타임아웃된 후에도 실행됩니다. Mocha에서는 이 훅이 끝난 후 다음 테스트가 시작됩니다(Mocha는 테스트의 타임아웃만큼 추가로 이 훅을 기다립니다. [타임아웃](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks) 참조).

매개변수:

- `test` (`object`): 테스트 세부 정보
- `context` (`object`): 테스트가 실행된 스코프 객체
- `result.error` (`Error`): 테스트가 실패한 경우 오류 객체, 그렇지 않으면 `undefined`
- `result.result` (`Any`): 테스트 함수의 반환 객체
- `result.duration` (`Number`): 테스트 소요 시간
- `result.passed` (`Boolean`): 테스트가 통과하면 true, 그렇지 않으면 false
- `result.retries` (`Object`): [Mocha 및 Jasmine](./Retry.md#rerun-single-tests-in-jasmine-or-mocha)과 [Cucumber](./Retry.md#rerunning-in-cucumber)에 정의된 단일 테스트 관련 재시도 정보, 예: `{ attempts: 0, limit: 0 }`, 참조
- `result` (`object`): 훅 결과 (`error`, `result`, `duration`, `passed`, `retries` 속성 포함)

Mocha와 Jasmine에서 이 훅에서 [`SevereServiceError`](./CustomServices.md#service-error-handling)를 발생시키면 통과한 테스트가 실패합니다(예: 테스트 중 브라우저가 오류를 로깅한 경우). 이미 실패한 테스트는 자체 오류를 유지하며, 건너뛴 테스트는 건너뛴 상태로 유지됩니다. 모든 `afterTest` 훅은 테스트가 실패 처리되기 전에 호출되므로 여전히 `result.passed`를 `true`로 받습니다.

### afterSuite {#aftersuite}

스위트가 끝난 후에 실행되는 훅입니다(Mocha/Jasmine 전용).

매개변수:

- `suite` (`object`): 스위트 세부 정보

### after {#after}

모든 테스트가 완료된 후에 실행됩니다. 여전히 테스트의 모든 전역 변수에 접근할 수 있습니다.

매개변수:

- `result` (`number`): 0 - 테스트 통과, 1 - 테스트 실패
- `caps` (`object`): 워커에서 생성될 세션의 capabilities를 포함
- `specs` (`string[]`): 워커 프로세스에서 실행될 스펙

### afterSession {#aftersession}

webdriver 세션을 종료한 직후에 실행됩니다.

매개변수:

- `config` (`object`): WebdriverIO 구성 객체
- `caps` (`object`): 워커에서 생성될 세션의 capabilities를 포함
- `specs` (`string[]`): 워커 프로세스에서 실행될 스펙

### onComplete {#oncomplete}

모든 워커가 종료되고 프로세스가 종료되기 직전에 실행됩니다. onComplete 훅에서 발생한 오류는 테스트 실행 실패로 이어집니다.

매개변수:

- `exitCode` (`number`): 0 - 성공, 1 - 실패
- `config` (`object`): WebdriverIO 구성 객체
- `caps` (`object`): 워커에서 생성될 세션의 capabilities를 포함
- `result` (`object`): 테스트 결과를 포함하는 결과 객체

### onReload {#onreload}

새로고침이 발생할 때 실행됩니다.

매개변수:

- `oldSessionId` (`string`): 이전 세션의 세션 ID
- `newSessionId` (`string`): 새 세션의 세션 ID

### beforeFeature {#beforefeature}

Cucumber 피처 전에 실행됩니다.

매개변수:

- `uri` (`string`): 피처 파일 경로
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): Cucumber 피처 객체

### afterFeature {#afterfeature}

Cucumber 피처 후에 실행됩니다.

매개변수:

- `uri` (`string`): 피처 파일 경로
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): Cucumber 피처 객체

### beforeScenario {#beforescenario}

Cucumber 시나리오 전에 실행됩니다.

매개변수:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): pickle 및 테스트 스텝에 대한 정보를 포함하는 world 객체
- `context` (`object`): Cucumber World 객체

### afterScenario {#afterscenario}

Cucumber 시나리오 후에 실행됩니다.

매개변수:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): pickle 및 테스트 스텝에 대한 정보를 포함하는 world 객체
- `result` (`object`): 시나리오 결과를 포함하는 결과 객체
- `result.passed` (`boolean`): 시나리오가 통과하면 true
- `result.error` (`string`): 시나리오가 실패한 경우 오류 스택
- `result.duration` (`number`): 시나리오 소요 시간(밀리초)
- `context` (`object`): Cucumber World 객체

### beforeStep {#beforestep}

Cucumber 스텝 전에 실행됩니다.

매개변수:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): Cucumber 스텝 객체
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): Cucumber 시나리오 객체
- `context` (`object`): Cucumber World 객체

### afterStep {#afterstep}

Cucumber 스텝 후에 실행됩니다.

매개변수:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): Cucumber 스텝 객체
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): Cucumber 시나리오 객체
- `result`: (`object`): 스텝 결과를 포함하는 결과 객체
- `result.passed` (`boolean`): 시나리오가 통과하면 true
- `result.error` (`string`): 시나리오가 실패한 경우 오류 스택
- `result.duration` (`number`): 시나리오 소요 시간(밀리초)
- `context` (`object`): Cucumber World 객체

### beforeAssertion {#beforeassertion}

WebdriverIO 어설션이 발생하기 전에 실행되는 훅입니다.

매개변수:

- `params`: 어설션 정보
- `params.matcherName` (`string`): 테스트가 호출한 매처의 이름(예: `toHaveTitle`). 별칭의 경우 별칭의 이름입니다(예: `toExist`가 아닌 `toBeExisting`).
- `params.expectedValue`: 매처에 전달된 값
- `params.options`: 어설션 옵션

### afterAssertion {#afterassertion}

WebdriverIO 어설션이 발생한 후에 실행되는 훅입니다.

매개변수:

- `params`: 어설션 정보
- `params.matcherName` (`string`): 테스트가 호출한 매처의 이름(예: `toHaveTitle`). 별칭의 경우 별칭의 이름입니다(예: `toExist`가 아닌 `toBeExisting`).
- `params.expectedValue`: 매처에 전달된 값
- `params.options`: 어설션 옵션
- `params.result` (`object`): `pass`(`boolean`)와 `message()`를 포함하는 매처의 결과. `pass`는 값이 예상 값과 일치할 때 `true`이며, `.not`을 사용한 경우에도 마찬가지입니다. `.not`을 사용하면 `pass`가 `false`일 때 어설션이 통과합니다.