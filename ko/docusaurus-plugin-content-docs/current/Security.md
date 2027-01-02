---
id: security
title: 보안
description: "보안 모범 사례를 따르고 로그와 리포트에서 비밀번호와 키를 마스킹하여 민감한 테스트 데이터를 보호하세요."
---

WebdriverIO는 솔루션을 제공할 때 보안 측면을 염두에 두고 있습니다. 아래는 테스트를 더 안전하게 보호할 수 있는 몇 가지 방법입니다.

## 모범 사례 {#best-practice}

- 평문으로 노출될 경우 조직에 피해를 줄 수 있는 민감한 데이터는 절대 하드코딩하지 마세요.
- 키와 비밀번호를 안전하게 저장하고 엔드투엔드 테스트를 시작할 때 이를 가져올 수 있는 메커니즘(예: vault)을 사용하세요.
- 로그나 클라우드 제공업체를 통해 민감한 데이터(예: 네트워크 로그의 인증 토큰)가 노출되지 않는지 확인하세요.

:::info

테스트 데이터라 하더라도, 그것이 잘못된 사람의 손에 들어갔을 때 악의적인 사람이 정보를 빼내거나 해당 리소스를 악의적인 의도로 사용할 수 있는지 반드시 따져봐야 합니다.

:::

## 민감한 데이터 마스킹 {#masking-sensitive-data}

테스트 중에 민감한 데이터를 사용하는 경우, 로그 등에서 모든 사람에게 보이지 않도록 하는 것이 중요합니다. 또한 클라우드 제공업체를 사용할 때는 개인 키가 관련되는 경우가 많습니다. 이러한 정보는 로그, 리포터 및 기타 접점에서 마스킹되어야 합니다. 다음은 이러한 값을 노출하지 않고 테스트를 실행할 수 있는 몇 가지 마스킹 솔루션입니다.

### WebDriverIO {#webdriverio}

#### 명령어의 텍스트 값 마스킹 {#mask-commands-text-value}

`addValue` 및 `setValue` 명령어는 로그와 리포터에서 마스킹하기 위한 boolean mask 값을 지원합니다. 또한 성능 도구나 서드파티 도구와 같은 다른 도구들도 마스킹된 버전을 받게 되므로 보안이 강화됩니다.

예를 들어, 실제 프로덕션 사용자를 사용하면서 마스킹하고 싶은 비밀번호를 입력해야 하는 경우, 이제 다음과 같이 할 수 있습니다:

```ts
  async enterPassword(userPassword) {
    const passwordInputElement = $('Password');

    // Get focus
    await passwordInputElement.click();

    await passwordInputElement.setValue(userPassword, { mask: true });
  }
```

위 코드는 WDIO 로그에서 텍스트 값을 다음과 같이 숨깁니다:

로그 예시:
```text
INFO webdriver: DATA { text: "**MASKED**" }
```

Allure 리포터와 같은 리포터, 그리고 BrowserStack의 Percy와 같은 서드파티 도구도 마스킹된 버전을 처리합니다.
적절한 Appium 버전과 함께 사용하면 Appium 로그에서도 민감한 데이터가 제외됩니다.

:::info

제한 사항:
  - Appium에서는 정보를 마스킹하도록 요청하더라도 추가 플러그인을 통해 유출될 수 있습니다.
  - 클라우드 제공업체는 HTTP 로깅을 위해 프록시를 사용할 수 있으며, 이 경우 적용된 마스킹 메커니즘이 우회됩니다.
  - `getValue` 명령어는 지원되지 않습니다. 또한 동일한 요소에 사용할 경우, `addValue` 또는 `setValue` 사용 시 마스킹하려던 값이 노출될 수 있습니다.

최소 요구 버전:
 - WDIO v9.15.0
 - Appium v3.0.0

:::

#### WDIO 로그에서 마스킹 {#mask-in-wdio-logs}

`maskingPatterns` 설정을 사용하면 WDIO 로그에서 민감한 정보를 마스킹할 수 있습니다. 단, Appium 로그는 적용 대상이 아닙니다.

예를 들어, 클라우드 제공업체를 사용하면서 info 레벨을 사용하는 경우, 아래와 같이 사용자의 키가 거의 확실하게 "유출"됩니다:

```text
INFO @wdio/local-runner: Start worker 0-0 with arg: ./wdio.conf.ts --user=cloud_user --key=myCloudSecretExposedKey --spec myTest.test.ts
```

이를 방지하기 위해 정규 표현식 `'--key=([^ ]*)'`을 전달하면 이제 로그에서 다음과 같이 표시됩니다

```text
INFO @wdio/local-runner: Start worker 0-0 with arg: ./wdio.conf.ts --user=cloud_user --key=**MASKED** --spec myTest.test.ts
```

설정의 `maskingPatterns` 필드에 정규 표현식을 제공하여 위와 같은 결과를 얻을 수 있습니다.
  - 여러 개의 정규 표현식을 사용하려면 쉼표로 구분된 값을 가진 단일 문자열을 사용하세요.
  - 마스킹 패턴에 대한 자세한 내용은 [WDIO Logger README의 Masking Patterns 섹션](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns)을 참조하세요.

```ts
export const config: WebdriverIO.Config = {
    specs: [...],
    capabilities: [{...}],
    services: ['lighthouse'],

    /**
     * 테스트 설정
     */
    logLevel: 'info',
    maskingPatterns: '/--key=([^ ]*)/',
    framework: 'mocha',
    outputDir: __dirname,

    reporters: ['spec'],

    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

:::info
최소 요구 버전:
 - WDIO v9.15.0
:::

:::warning
명령줄을 통해 전달된 시크릿의 경우, wdio.conf.ts 파일이 실행 주기의 후반에 파싱되기 때문에 마스킹이 실패할 수 있습니다. 이러한 경우에는 환경 변수를 사용하는 것을 강력히 권장하며, 훨씬 더 안전합니다.
:::

#### WDIO 로거 비활성화 {#disable-wdio-loggers}

민감한 데이터의 로깅을 차단하는 또 다른 방법은 로그 레벨을 낮추거나 silent로 설정하거나, 로거를 비활성화하는 것입니다.
다음과 같이 할 수 있습니다:

```ts
import logger from '@wdio/logger';

/**
  * promise를 실행하기 전에 WDIO 로거의 레벨을 'silent'로 설정하여 *로그에서 민감한 정보를 숨기는 데 도움을 줍니다.
 */
export const withSilentLogger = async <T>(promise: () => Promise<T>): Promise<T> => {
  const webdriverLogLevel = driver.options.logLevel ?? 'error';

  try {
    logger.setLevel('webdriver', 'silent');
    return await promise();
  } finally {
    logger.setLevel('webdriver', webdriverLogLevel);
  }
};
```

### 서드파티 솔루션 {#thirds-party-solutions}

#### Appium {#appium}
Appium은 자체 마스킹 솔루션을 제공합니다. [Log filter](https://appium.io/docs/en/latest/guides/log-filters/)를 참조하세요.
 - 이 솔루션은 사용하기 까다로울 수 있습니다. 가능하다면 한 가지 방법은 문자열에 `@mask@`와 같은 토큰을 넣고 이를 정규 표현식으로 사용하는 것입니다.
 - 일부 Appium 버전에서는 값이 각 문자마다 쉼표로 구분되어 로깅되기도 하므로 주의해야 합니다.
 - 안타깝게도 BrowserStack은 이 솔루션을 지원하지 않지만, 로컬에서는 여전히 유용합니다.

앞서 언급한 `@mask@` 예시를 사용하여, `appiumMaskLogFilters.json`이라는 이름의 다음 JSON 파일을 사용할 수 있습니다
```json
[
  {
    "pattern": "@mask@(.*)",
    "flags": "s",
    "replacer": "**MASKED**"
  },
  {
    "pattern": "\\[(\\\"@\\\",\\\"m\\\",\\\"a\\\",\\\"s\\\",\\\"k\\\",\\\"@\\\",\\S+)\\]",
    "flags": "s",
    "replacer": "[*,*,M,A,S,K,E,D,*,*]"
  }
]
```

그런 다음 appium 서비스 설정의 `logFilters` 필드에 JSON 파일 이름을 전달합니다:
```ts
import { AppiumServerArguments, AppiumServiceConfig } from '@wdio/appium-service';
import { ServiceEntry } from '@wdio/types/build/Services';

const appium = [
  'appium',
  {
    args: {
      log: './logs/appium.log',
      logFilters: './appiumMaskLogFilters.json',
    } satisfies AppiumServerArguments,
  } satisfies AppiumServiceConfig,
] satisfies ServiceEntry;
```

#### BrowserStack {#browserstack}

BrowserStack도 일부 데이터를 숨기기 위한 어느 정도의 마스킹 기능을 제공합니다. [hide sensitive data](https://www.browserstack.com/docs/automate/selenium/hide-sensitive-data)를 참조하세요.
 - 안타깝게도 이 솔루션은 전부 아니면 전무(all-or-nothing) 방식이므로, 지정된 명령어의 모든 텍스트 값이 마스킹됩니다.