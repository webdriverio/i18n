---
id: proxy
title: 프록시 설정
description: "테스트와 드라이버 사이 또는 브라우저와 인터넷 사이의 요청을 프록시를 통해 라우팅합니다."
---

두 가지 유형의 요청을 프록시를 통해 터널링할 수 있습니다:

- 테스트 스크립트와 브라우저 드라이버(또는 WebDriver 엔드포인트) 간의 연결
- 브라우저와 인터넷 간의 연결

## 드라이버와 테스트 간의 프록시 {#proxy-between-driver-and-test}

회사에서 모든 외부 요청에 대해 기업 프록시(예: `http://my.corp.proxy.com:9090`)를 사용하는 경우, WebdriverIO가 프록시를 사용하도록 구성하는 두 가지 옵션이 있습니다:

### 옵션 1: 환경 변수 사용 (권장) {#option-1-using-environment-variables-recommended}

WebdriverIO v9.12.0부터는 표준 프록시 환경 변수를 설정하기만 하면 됩니다:

```bash
export HTTP_PROXY=http://my.corp.proxy.com:9090
export HTTPS_PROXY=http://my.corp.proxy.com:9090
# Optional: bypass proxy for certain hosts
export NO_PROXY=localhost,127.0.0.1,.internal.domain
```

그런 다음 평소처럼 테스트를 실행하세요. WebdriverIO는 프록시 구성을 위해 이러한 환경 변수를 자동으로 사용합니다.

### 옵션 2: undici의 setGlobalDispatcher 사용 {#option-2-using-undicis-setglobaldispatcher}

보다 고급 프록시 구성이 필요하거나 프로그래밍 방식으로 제어해야 하는 경우, undici의 `setGlobalDispatcher` 메서드를 사용할 수 있습니다:

#### undici 설치 {#install-undici}

```bash npm2yarn
npm install undici@8 --save-dev
```

v10부터 WebdriverIO는 `undici` 8을 사용합니다. 따라서 `undici` 6 또는 7.27 미만의 `undici` 7에서 설정한 디스패처를 인식하지 못합니다. 이 경우 요청은 아무런 오류 없이 프록시를 우회합니다.

#### 구성 파일에 undici setGlobalDispatcher 추가 {#add-undici-setglobaldispatcher-to-your-config-file}

구성 파일의 맨 위에 다음 require 문을 추가하세요.

```js title="wdio.conf.js"
import { setGlobalDispatcher, ProxyAgent } from 'undici';

const dispatcher = new ProxyAgent({ uri: new URL(process.env.https_proxy || 'http://my.corp.proxy.com:9090').toString() });
setGlobalDispatcher(dispatcher);

export const config = {
    // ...
}
```

프록시 구성에 대한 추가 정보는 [여기](https://github.com/nodejs/undici/blob/main/docs/docs/api/ProxyAgent.md)에서 확인할 수 있습니다.

### 어떤 방법을 사용해야 하나요? {#which-method-should-i-use}

- 다양한 도구에서 작동하고 코드 변경이 필요 없는 간단하고 표준적인 방식을 원한다면 **환경 변수를 사용하세요**.
- 사용자 지정 인증, 환경별로 다른 프록시 구성과 같은 고급 프록시 기능이 필요하거나 프록시 동작을 프로그래밍 방식으로 제어하고 싶다면 **setGlobalDispatcher를 사용하세요**.

두 방법 모두 완전히 지원되며, WebdriverIO는 환경 변수로 대체하기 전에 먼저 전역 디스패처가 있는지 확인합니다.

### Sauce Connect Proxy {#sauce-connect-proxy}

[Sauce Connect Proxy](https://docs.saucelabs.com/secure-connections/sauce-connect-5)를 사용하는 경우 다음과 같이 시작하세요:

```sh
sc -u $SAUCE_USERNAME -k $SAUCE_ACCESS_KEY --no-autodetect -p http://my.corp.proxy.com:9090
```

## 브라우저 및 드라이버 다운로드를 위한 프록시 {#proxy-for-browser-and-driver-downloads}

WebdriverIO는 필요한 브라우저와 드라이버가 아직 설치되어 있지 않으면 이를 다운로드합니다.

- **Geckodriver와 Edgedriver** 다운로드는 `HTTPS_PROXY`, `HTTP_PROXY` 및 `NO_PROXY`를 사용합니다. `setGlobalDispatcher`로 설정한 디스패처가 이러한 변수보다 우선합니다.
- **Chrome, Chromium, Firefox 및 Chromedriver** 다운로드는 다음 중 하나에 해당하는 경우에만 `HTTPS_PROXY`, `HTTP_PROXY` 및 `NO_PROXY`를 사용합니다:
  - 프로젝트에 `proxy-agent` 패키지가 설치되어 있는 경우:

    ```bash
    npm install --save-dev proxy-agent
    ```

  - Node.js가 내장 프록시 지원을 사용하여 실행되는 경우:

    ```bash
    NODE_USE_ENV_PROXY=1 npx wdio run ./wdio.conf.ts
    ```

  `proxy-agent`의 의존성 트리에는 수정되지 않은 보안 권고가 있기 때문에 WebdriverIO는 `proxy-agent`를 자동으로 설치하지 않습니다. 프록시 변수가 설정되어 있지만 두 옵션 모두 활성화되지 않은 경우, WebdriverIO는 첫 다운로드 전에 경고를 기록합니다.

## 브라우저와 인터넷 간의 프록시 {#proxy-between-browser-and-internet}

브라우저와 인터넷 간의 연결을 터널링하기 위해 프록시를 설정할 수 있으며, 이는 (예를 들어) [BrowserMob Proxy](https://github.com/lightbody/browsermob-proxy)와 같은 도구로 네트워크 정보 및 기타 데이터를 캡처하는 데 유용할 수 있습니다.

`proxy` 매개변수는 다음과 같이 표준 capabilities를 통해 적용할 수 있습니다:

```js title="wdio.conf.js"
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        // ...
        proxy: {
            proxyType: "manual",
            httpProxy: "corporate.proxy:8080",
            socksUsername: "codeceptjs",
            socksPassword: "secret",
            noProxy: "127.0.0.1,localhost"
        },
        // ...
    }],
    // ...
}
```

자세한 내용은 [WebDriver 사양](https://w3c.github.io/webdriver/#proxy)을 참조하세요.