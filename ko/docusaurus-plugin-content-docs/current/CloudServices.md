---
id: cloudservices
title: 클라우드 서비스 사용하기
description: "Sauce Labs, BrowserStack, TestingBot, TestMu AI(이전 LambdaTest), Perfecto 및 기타 클라우드 제공업체에서 WebdriverIO 테스트를 실행합니다."
---

Sauce Labs, Browserstack, TestingBot, TestMu AI(이전 LambdaTest) 또는 Perfecto와 같은 온디맨드 서비스를 WebdriverIO와 함께 사용하는 것은 매우 간단합니다. 옵션에서 서비스의 `user`와 `key`를 설정하기만 하면 됩니다.

선택적으로 `build`와 같은 클라우드별 capabilities를 설정하여 테스트를 매개변수화할 수도 있습니다. Travis에서만 클라우드 서비스를 실행하려는 경우, `CI` 환경 변수를 사용하여 Travis 환경인지 확인하고 그에 따라 구성을 수정할 수 있습니다.

```js
// wdio.conf.js
export let config = {...}
if (process.env.CI) {
    config.user = process.env.SAUCE_USERNAME
    config.key = process.env.SAUCE_ACCESS_KEY
}
```

## Sauce Labs {#sauce-labs}

[Sauce Labs](https://saucelabs.com)에서 원격으로 실행되도록 테스트를 설정할 수 있습니다.

유일한 요구 사항은 구성(`wdio.conf.js`에서 내보내거나 `webdriverio.remote(...)`에 전달하는 구성)에서 `user`와 `key`를 Sauce Labs 사용자 이름과 액세스 키로 설정하는 것입니다.

또한 모든 브라우저의 capabilities에 선택적인 [테스트 구성 옵션](https://docs.saucelabs.com/dev/test-configuration-options/)을 키/값 형태로 전달할 수 있습니다.

### Sauce Connect {#sauce-connect}

인터넷에서 접근할 수 없는 서버(예: `localhost`)를 대상으로 테스트를 실행하려면 [Sauce Connect](https://docs.saucelabs.com/secure-connections/#sauce-connect-proxy)를 사용해야 합니다.

이를 지원하는 것은 WebdriverIO의 범위를 벗어나므로 직접 시작해야 합니다.

WDIO 테스트러너를 사용하는 경우 [`@wdio/sauce-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-sauce-service)를 다운로드하여 `wdio.conf.js`에서 구성하세요. 이 서비스는 Sauce Connect를 실행하는 데 도움을 주며, 테스트를 Sauce 서비스에 더 잘 통합할 수 있는 추가 기능을 제공합니다.

### Travis CI 사용 시 {#with-travis-ci}

하지만 Travis CI는 각 테스트 전에 Sauce Connect를 시작하는 것을 [지원](http://docs.travis-ci.com/user/sauce-connect/#Setting-up-Sauce-Connect)하므로, 해당 지침을 따르는 것도 하나의 방법입니다.

그렇게 하는 경우, 각 브라우저의 `capabilities`에 `tunnel-identifier` 테스트 구성 옵션을 설정해야 합니다. Travis는 기본적으로 이를 `TRAVIS_JOB_NUMBER` 환경 변수로 설정합니다.

또한 Sauce Labs에서 빌드 번호별로 테스트를 그룹화하려면 `build`를 `TRAVIS_BUILD_NUMBER`로 설정할 수 있습니다.

마지막으로 `name`을 설정하면 이 빌드에 대한 Sauce Labs의 테스트 이름이 변경됩니다. WDIO 테스트러너를 [`@wdio/sauce-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-sauce-service)와 함께 사용하는 경우, WebdriverIO가 자동으로 테스트에 적절한 이름을 설정합니다.

`capabilities` 예시:

```javascript
browserName: 'chrome',
version: '27.0',
platform: 'XP',
'tunnel-identifier': process.env.TRAVIS_JOB_NUMBER,
name: 'integration',
build: process.env.TRAVIS_BUILD_NUMBER
```

### 타임아웃 {#timeouts}

테스트를 원격으로 실행하기 때문에 일부 타임아웃을 늘려야 할 수도 있습니다.

테스트 구성 옵션으로 `idle-timeout`을 전달하여 [유휴 타임아웃](https://docs.saucelabs.com/dev/test-configuration-options/#idletimeout)을 변경할 수 있습니다. 이 옵션은 Sauce가 연결을 닫기 전에 명령 사이에 얼마나 오래 기다릴지를 제어합니다.

## BrowserStack {#browserstack}

WebdriverIO에는 [Browserstack](https://www.browserstack.com) 통합 기능도 내장되어 있습니다.

유일한 요구 사항은 구성(`wdio.conf.js`에서 내보내거나 `webdriverio.remote(...)`에 전달하는 구성)에서 `user`와 `key`를 Browserstack Automate 사용자 이름과 액세스 키로 설정하는 것입니다.

또한 모든 브라우저의 capabilities에 선택적인 [지원되는 capabilities](https://www.browserstack.com/automate/capabilities)를 키/값 형태로 전달할 수 있습니다. `browserstack.debug`를 `true`로 설정하면 세션의 스크린캐스트가 녹화되며, 이는 유용할 수 있습니다.

### 로컬 테스트 {#local-testing}

인터넷에서 접근할 수 없는 서버(예: `localhost`)를 대상으로 테스트를 실행하려면 [로컬 테스트](https://www.browserstack.com/local-testing#command-line)를 사용해야 합니다.

이를 지원하는 것은 WebdriverIO의 범위를 벗어나므로 직접 시작해야 합니다.

로컬을 사용하는 경우 capabilities에서 `browserstack.local`을 `true`로 설정해야 합니다.

WDIO 테스트러너를 사용하는 경우 [`@wdio/browserstack-service`](https://github.com/browserstack/wdio-browserstack-service)를 다운로드하여 `wdio.conf.js`에서 구성하세요. 이 서비스는 BrowserStack을 실행하는 데 도움을 주며, 테스트를 BrowserStack 서비스에 더 잘 통합할 수 있는 추가 기능을 제공합니다.

### Travis CI 사용 시 {#with-travis-ci-1}

Travis에서 로컬 테스트를 추가하려면 직접 시작해야 합니다.

다음 스크립트는 로컬 테스트 도구를 다운로드하고 백그라운드에서 시작합니다. 테스트를 시작하기 전에 Travis에서 이 스크립트를 실행해야 합니다.

```sh
wget https://www.browserstack.com/browserstack-local/BrowserStackLocal-linux-x64.zip
unzip BrowserStackLocal-linux-x64.zip
./BrowserStackLocal -v -onlyAutomate -forcelocal $BROWSERSTACK_ACCESS_KEY &
sleep 3
```

또한 `build`를 Travis 빌드 번호로 설정하는 것이 좋을 수 있습니다.

`capabilities` 예시:

```javascript
browserName: 'chrome',
project: 'myApp',
version: '44.0',
build: `myApp #${process.env.TRAVIS_BUILD_NUMBER}.${process.env.TRAVIS_JOB_NUMBER}`,
'browserstack.local': 'true',
'browserstack.debug': 'true'
```

## TestingBot {#testingbot}

유일한 요구 사항은 구성(`wdio.conf.js`에서 내보내거나 `webdriverio.remote(...)`에 전달하는 구성)에서 `user`와 `key`를 [TestingBot](https://testingbot.com) 사용자 이름과 시크릿 키로 설정하는 것입니다.

또한 모든 브라우저의 capabilities에 선택적인 [지원되는 capabilities](https://testingbot.com/support/other/test-options)를 키/값 형태로 전달할 수 있습니다.

### 로컬 테스트 {#local-testing-1}

인터넷에서 접근할 수 없는 서버(예: `localhost`)를 대상으로 테스트를 실행하려면 [로컬 테스트](https://testingbot.com/support/other/tunnel)를 사용해야 합니다. TestingBot은 인터넷에서 접근할 수 없는 웹사이트를 테스트할 수 있도록 Java 기반 터널을 제공합니다.

해당 터널 지원 페이지에는 이를 설정하고 실행하는 데 필요한 정보가 포함되어 있습니다.

WDIO 테스트러너를 사용하는 경우 [`@wdio/testingbot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-testingbot-service)를 다운로드하여 `wdio.conf.js`에서 구성하세요. 이 서비스는 TestingBot을 실행하는 데 도움을 주며, 테스트를 TestingBot 서비스에 더 잘 통합할 수 있는 추가 기능을 제공합니다.

## TestMu AI (이전 LambdaTest) {#testmu-ai-formerly-lambdatest}

[TestMu AI](https://www.testmuai.com/) 통합 기능도 내장되어 있습니다.

유일한 요구 사항은 구성(`wdio.conf.js`에서 내보내거나 `webdriverio.remote(...)`에 전달하는 구성)에서 `user`와 `key`를 TestMu AI 계정 사용자 이름과 액세스 키로 설정하는 것입니다.

또한 모든 브라우저의 capabilities에 선택적인 [지원되는 capabilities](https://www.testmuai.com/capabilities-generator/)를 키/값 형태로 전달할 수 있습니다. `visual`을 `true`로 설정하면 세션의 스크린캐스트가 녹화되며, 이는 유용할 수 있습니다.

### 로컬 테스트를 위한 터널 {#tunnel-for-local-testing}

인터넷에서 접근할 수 없는 서버(예: `localhost`)를 대상으로 테스트를 실행하려면 [로컬 테스트](https://www.testmuai.com/support/docs/testing-locally-hosted-pages/)를 사용해야 합니다.

이를 지원하는 것은 WebdriverIO의 범위를 벗어나므로 직접 시작해야 합니다.

로컬을 사용하는 경우 capabilities에서 `tunnel`을 `true`로 설정해야 합니다.

WDIO 테스트러너를 사용하는 경우 [`wdio-lambdatest-service`](https://github.com/LambdaTest/wdio-lambdatest-service)를 다운로드하여 `wdio.conf.js`에서 구성하세요. 이 서비스는 TestMu AI를 실행하는 데 도움을 주며, 테스트를 TestMu AI 서비스에 더 잘 통합할 수 있는 추가 기능을 제공합니다.

### Travis CI 사용 시 {#with-travis-ci-2}

Travis에서 로컬 테스트를 추가하려면 직접 시작해야 합니다.

다음 스크립트는 터널을 다운로드하고 백그라운드에서 시작합니다. 테스트를 시작하기 전에 Travis에서 이 스크립트를 실행해야 합니다.

```sh
wget http://downloads.lambdatest.com/tunnel/linux/64bit/LT_Linux.zip
unzip LT_Linux.zip
./LT -user $LT_USERNAME -key $LT_ACCESS_KEY -cui &
sleep 3
```

또한 `build`를 Travis 빌드 번호로 설정하는 것이 좋을 수 있습니다.

`capabilities` 예시:

```javascript
platform: 'Windows 10',
browserName: 'chrome',
version: '79.0',
build: `myApp #${process.env.TRAVIS_BUILD_NUMBER}.${process.env.TRAVIS_JOB_NUMBER}`,
'tunnel': 'true',
'visual': 'true'
```

## Perfecto {#perfecto}

[`Perfecto`](https://www.perfecto.io)와 함께 wdio를 사용하는 경우, 각 사용자에 대한 보안 토큰을 생성하고 다음과 같이 capabilities 구조에 (다른 capabilities와 함께) 추가해야 합니다:

```js
export const config = {
  capabilities: [{
    // ...
    securityToken: "your security token"
  }],
```

또한 다음과 같이 클라우드 구성을 추가해야 합니다:

```js
  hostname: "your_cloud_name.perfectomobile.com",
  path: "/nexperience/perfectomobile/wd/hub",
  port: 443,
  protocol: "https",
```

## RobotActions {#robotactions}

[RobotActions](https://robotactions.com)는 단일 엔드포인트 뒤에서 브라우저 노드와 함께 실제 Android 및 iOS 기기를 제공합니다. `user`와 `key` 쌍 대신 API 토큰으로 인증합니다. 토큰을 bearer 헤더로 전송하세요:

```js
export const config = {
  protocol: 'https',
  hostname: 'grid.robotactions.com',
  port: 443,
  path: '/',
  headers: {
    Authorization: `Bearer ${process.env.RA_API_TOKEN}`
  },
  capabilities: [{
    browserName: 'chrome'
  }]
}
```

또는 토큰을 경로 접두사로 전달할 수도 있으며, 그리드는 요청을 전달하기 전에 이 접두사를 제거합니다:

```js
export const config = {
  protocol: 'https',
  hostname: 'grid.robotactions.com',
  port: 443,
  path: `/t/${process.env.RA_API_TOKEN}/`,
  capabilities: [{
    browserName: 'chrome'
  }]
}
```

그리드는 다른 WebDriver 클라이언트를 위해 URL에 포함된 자격 증명(`https://user:token@host`)도 허용하지만, 이 형식은 WebdriverIO에서 사용할 수 없습니다. WebdriverIO는 fetch 기반이며, Node.js는 URL에 포함된 자격 증명을 거부하기 때문입니다.

실제 기기에서 실행하려면 위의 연결 방식 중 하나와 함께 브라우저를 Appium capability로 전달하세요:

```js
export const config = {
  protocol: 'https',
  hostname: 'grid.robotactions.com',
  port: 443,
  path: '/',
  headers: {
    Authorization: `Bearer ${process.env.RA_API_TOKEN}`
  },
  capabilities: [{
    platformName: 'Android',
    'appium:browserName': 'chrome',
    'appium:automationName': 'UiAutomator2'
  }]
}
```