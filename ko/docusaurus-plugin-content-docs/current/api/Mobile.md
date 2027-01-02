---
id: mobile
title: 모바일 명령어
description: WebdriverIO에서 제공하는 커스텀 및 향상된 모바일 명령어를 소개하고, 이를 통해 Android와 iOS 모바일 앱 및 하이브리드 앱 테스트를 간소화하는 방법을 설명합니다.
---

# WebdriverIO의 커스텀 및 향상된 모바일 명령어 소개

모바일 앱과 모바일 웹 애플리케이션을 테스트하는 데에는 고유한 어려움이 따르며, 특히 Android와 iOS 간의 플랫폼별 차이를 다룰 때 더욱 그렇습니다. Appium은 이러한 차이를 처리할 수 있는 유연성을 제공하지만, 복잡하고 플랫폼에 종속적인 문서([Android](https://appium.github.io/appium-uiautomator2-driver/latest/reference/execute-methods/#gestures), [iOS](https://appium.github.io/appium-xcuitest-driver/latest/reference/execute-methods/))와 명령어를 깊이 파고들어야 하는 경우가 많습니다. 이로 인해 테스트 스크립트 작성에 시간이 더 많이 들고, 오류가 발생하기 쉬우며, 유지 관리가 어려워질 수 있습니다.

이 과정을 단순화하기 위해 WebdriverIO는 모바일 웹 및 네이티브 앱 테스트에 특화된 **커스텀 및 향상된 모바일 명령어**를 도입했습니다. 이 명령어들은 기반이 되는 Appium API의 복잡한 세부 사항을 추상화하여, 간결하고 직관적이며 플랫폼에 구애받지 않는 테스트 스크립트를 작성할 수 있게 해줍니다. 사용 편의성에 초점을 맞춤으로써 Appium 스크립트 개발 시의 추가 부담을 줄이고, 모바일 앱을 손쉽게 자동화할 수 있도록 돕는 것이 목표입니다.

<LiteYouTubeEmbed
    id="tN0LmKgWjPw"
    title="WebdriverIO Tutorials - Enhanced Mobile Commands"
/>

## 왜 커스텀 모바일 명령어인가? {#why-custom-mobile-commands}

### 1. **복잡한 API 단순화** {#1-simplifying-complex-apis}
제스처나 요소 상호작용과 같은 일부 Appium 명령어는 장황하고 복잡한 구문을 수반합니다. 예를 들어, 네이티브 Appium API로 롱 프레스 동작을 실행하려면 `action` 체인을 수동으로 구성해야 합니다:

```ts
const element = $('~Contacts')

await browser
    .action( 'pointer', { parameters: { pointerType: 'touch' } })
    .move({ origin: element })
    .down()
    .pause(1500)
    .up()
    .perform()
```

WebdriverIO의 커스텀 명령어를 사용하면 동일한 동작을 표현력 있는 단 한 줄의 코드로 수행할 수 있습니다:

```ts
await $('~Contacts').longPress();
```

이를 통해 보일러플레이트 코드가 크게 줄어들어 스크립트가 더 깔끔하고 이해하기 쉬워집니다.

### 2. **크로스 플랫폼 추상화** {#2-cross-platform-abstraction}
모바일 앱은 종종 플랫폼별 처리가 필요합니다. 예를 들어, 네이티브 앱에서의 스크롤은 [Android](https://appium.github.io/appium-uiautomator2-driver/latest/reference/execute-methods/#mobile-scrollgesture)와 [iOS](https://appium.github.io/appium-xcuitest-driver/latest/reference/execute-methods/#mobile-scroll) 간에 상당히 다릅니다. WebdriverIO는 기반 구현과 관계없이 여러 플랫폼에서 원활하게 작동하는 `scrollIntoView()`와 같은 통합 명령어를 제공하여 이 격차를 해소합니다.

```ts
await $('~element').scrollIntoView();
```

이러한 추상화는 테스트의 이식성을 보장하며, OS 차이를 고려하기 위한 분기나 조건부 로직을 계속해서 작성할 필요가 없게 해줍니다.

### 3. **생산성 향상** {#3-increased-productivity}
저수준 Appium 명령어를 이해하고 구현해야 할 필요성을 줄여줌으로써, WebdriverIO의 모바일 명령어는 플랫폼별 미묘한 차이와 씨름하는 대신 앱의 기능을 테스트하는 데 집중할 수 있게 해줍니다. 이는 모바일 자동화 경험이 제한적인 팀이나 개발 주기를 가속화하려는 팀에게 특히 유용합니다.

### 4. **일관성과 유지보수성** {#4-consistency-and-maintainability}
커스텀 명령어는 테스트 스크립트에 통일성을 가져다줍니다. 유사한 동작에 대해 제각기 다른 구현을 두는 대신, 팀은 표준화되고 재사용 가능한 명령어에 의존할 수 있습니다. 이는 코드베이스의 유지보수성을 높일 뿐만 아니라 새로운 팀원의 온보딩 장벽도 낮춰줍니다.

## 왜 특정 모바일 명령어를 향상시켰는가? {#why-enhance-certain-mobile-commands}

### 1. 유연성 추가 {#1-adding-flexibility}
특정 모바일 명령어는 기본 Appium API에서 제공하지 않는 추가 옵션과 매개변수를 제공하도록 향상되었습니다. 예를 들어, WebdriverIO는 재시도 로직, 타임아웃, 특정 기준으로 웹뷰를 필터링하는 기능을 추가하여 복잡한 시나리오를 더 세밀하게 제어할 수 있게 해줍니다.

```ts
// Example: Customizing retry intervals and timeouts for webview detection
await driver.getContexts({
  returnDetailedContexts: true,
  androidWebviewConnectionRetryTime: 1000, // Retry every 1 second
  androidWebviewConnectTimeout: 10000,    // Timeout after 10 seconds
});
```

이러한 옵션은 추가적인 보일러플레이트 코드 없이 자동화 스크립트를 동적인 앱 동작에 맞게 조정하는 데 도움이 됩니다.

### 2. 사용성 개선 {#2-improving-usability}
향상된 명령어는 네이티브 API에서 발견되는 복잡성과 반복적인 패턴을 추상화합니다. 더 적은 코드로 더 많은 동작을 수행할 수 있게 해주어 신규 사용자의 학습 곡선을 줄이고 스크립트를 더 읽기 쉽고 유지 관리하기 쉽게 만듭니다.

```ts
// Example: Enhanced command for switching context by title
await driver.switchContext({
  title: 'My Webview Title',
});
```

기본 Appium 메서드와 비교하여, 향상된 명령어는 사용 가능한 컨텍스트를 수동으로 가져와 필터링하는 것과 같은 추가 단계를 없애줍니다.

### 3. 동작 표준화 {#3-standardizing-behavior}
WebdriverIO는 향상된 명령어가 Android와 iOS 같은 플랫폼 전반에서 일관되게 동작하도록 보장합니다. 이러한 크로스 플랫폼 추상화는 운영 체제에 따른 조건부 분기 로직의 필요성을 최소화하여 테스트 스크립트의 유지보수성을 높여줍니다.

```ts
// Example: Unified scroll command for both platforms
await $('~element').scrollIntoView();
```

이러한 표준화는 특히 여러 플랫폼에서 테스트를 자동화하는 팀의 코드베이스를 단순화합니다.

### 4. 신뢰성 향상 {#4-increasing-reliability}
재시도 메커니즘, 스마트한 기본값, 상세한 오류 메시지를 통합함으로써 향상된 명령어는 불안정한(flaky) 테스트가 발생할 가능성을 줄여줍니다. 이러한 개선 사항은 웹뷰 초기화 지연이나 일시적인 앱 상태와 같은 문제에도 테스트가 견고하게 동작하도록 보장합니다.

```ts
// Example: Enhanced webview switching with robust matching logic
await driver.switchContext({
  url: /.*my-app\/dashboard/,
  androidWebviewConnectionRetryTime: 500,
  androidWebviewConnectTimeout: 7000,
});
```

이를 통해 테스트 실행을 더 예측 가능하게 만들고 환경적 요인으로 인한 실패 가능성을 줄여줍니다.

### 5. 디버깅 기능 강화 {#5-enhancing-debugging-capabilities}
향상된 명령어는 종종 더 풍부한 메타데이터를 반환하므로, 특히 하이브리드 앱에서 복잡한 시나리오를 더 쉽게 디버깅할 수 있습니다. 예를 들어, getContext와 getContexts 같은 명령어는 title, url, 가시성 상태 등 웹뷰에 대한 상세 정보를 반환할 수 있습니다.

```ts
// Example: Retrieving detailed metadata for debugging
const contexts = await driver.getContexts({ returnDetailedContexts: true });
console.log(contexts);
```

이러한 메타데이터는 문제를 더 빠르게 식별하고 해결하는 데 도움이 되어 전반적인 디버깅 경험을 개선합니다.


모바일 명령어를 향상시킴으로써 WebdriverIO는 자동화를 더 쉽게 만들 뿐만 아니라, 강력하고 신뢰할 수 있으며 직관적인 도구를 개발자에게 제공한다는 사명에 부합합니다.

## 하이브리드 앱 {#hybrid-apps}

하이브리드 앱은 웹 콘텐츠와 네이티브 기능을 결합한 것으로, 자동화 시 특별한 처리가 필요합니다. 이러한 앱은 웹뷰를 사용하여 네이티브 애플리케이션 내에서 웹 콘텐츠를 렌더링합니다. WebdriverIO는 하이브리드 앱을 효과적으로 다룰 수 있는 향상된 메서드를 제공합니다.

### 웹뷰 이해하기 {#understanding-webviews}
웹뷰는 네이티브 앱에 내장된 브라우저와 유사한 컴포넌트입니다:

- **Android:** 웹뷰는 Chrome/System Webview를 기반으로 하며 여러 페이지(브라우저 탭과 유사)를 포함할 수 있습니다. 이러한 웹뷰와의 상호작용을 자동화하려면 ChromeDriver가 필요합니다. Appium은 기기에 설치된 System WebView 또는 Chrome 버전을 기반으로 필요한 ChromeDriver 버전을 자동으로 판별하고, 아직 사용할 수 없는 경우 자동으로 다운로드할 수 있습니다. 이 방식은 원활한 호환성을 보장하고 수동 설정을 최소화합니다. Appium이 올바른 ChromeDriver 버전을 자동으로 다운로드하는 방법은 [Appium UIAutomator2 문서](https://appium.github.io/appium-uiautomator2-driver/latest/guides/hybrid/#automatic-discovery)를 참조하세요.
- **iOS:** 웹뷰는 Safari(WebKit)로 구동되며 `WEBVIEW_{id}`와 같은 일반적인 ID로 식별됩니다.

### 하이브리드 앱의 과제 {#challenges-with-hybrid-apps}
1. 여러 옵션 중에서 올바른 웹뷰 식별하기.
2. 더 나은 맥락 파악을 위해 title, URL, 패키지 이름과 같은 추가 메타데이터 가져오기.
3. Android와 iOS 간의 플랫폼별 차이 처리하기.
4. 하이브리드 앱에서 올바른 컨텍스트로 안정적으로 전환하기.

### 하이브리드 앱을 위한 주요 명령어 {#key-commands-for-hybrid-apps}

#### 1. `getContext` {#1-getcontext}
세션의 현재 컨텍스트를 가져옵니다. 기본적으로 Appium의 getContext 메서드처럼 동작하지만, `returnDetailedContext`가 활성화되면 상세한 컨텍스트 정보를 제공할 수 있습니다. 자세한 내용은 [`getContext`](/docs/api/mobile/getContext)를 참조하세요.

#### 2. `getContexts` {#2-getcontexts}
Appium의 contexts 메서드를 개선하여, 사용 가능한 컨텍스트의 상세 목록을 반환합니다. 이를 통해 title, url 또는 활성 `bundleId|packageName`을 확인하기 위해 추가 명령어를 호출하지 않고도 상호작용할 올바른 웹뷰를 더 쉽게 식별할 수 있습니다. 자세한 내용은 [`getContexts`](/docs/api/mobile/getContexts)를 참조하세요.

#### 3. `switchContext` {#3-switchcontext}
name, title 또는 url을 기반으로 특정 웹뷰로 전환합니다. 매칭에 정규 표현식을 사용하는 등 추가적인 유연성을 제공합니다. 자세한 내용은 [`switchContext`](/docs/api/mobile/switchContext)를 참조하세요.

### 하이브리드 앱을 위한 주요 기능 {#key-features-for-hybrid-apps}
1. 상세한 메타데이터: 디버깅과 안정적인 컨텍스트 전환을 위한 포괄적인 세부 정보를 가져옵니다.
2. 크로스 플랫폼 일관성: Android와 iOS에서 통일된 동작을 제공하며, 플랫폼별 특이 사항을 원활하게 처리합니다.
3. 커스텀 재시도 로직(Android): 웹뷰 감지를 위한 재시도 간격과 타임아웃을 조정할 수 있습니다.


:::info 참고 사항 및 제한 사항
- Android는 `packageName`, `webviewPageId`와 같은 추가 메타데이터를 제공하는 반면, iOS는 `bundleId`에 중점을 둡니다.
- 재시도 로직은 Android에서는 커스터마이징할 수 있지만 iOS에는 적용되지 않습니다.
- iOS에서 웹뷰를 찾지 못하는 경우가 여러 가지 있습니다. Appium은 `appium-xcuitest-driver`가 웹뷰를 찾을 수 있도록 다양한 추가 capability를 제공합니다. 웹뷰를 찾지 못한다고 판단되면 다음 capability 중 하나를 설정해 볼 수 있습니다:
    - `appium:includeSafariInWebviews`: 네이티브/웹뷰 앱 테스트 중 사용 가능한 컨텍스트 목록에 Safari 웹 컨텍스트를 추가합니다. 테스트에서 Safari를 열고 상호작용해야 하는 경우에 유용합니다. 기본값은 `false`입니다.
    - `appium:webviewConnectRetries`: 웹뷰 페이지 감지를 포기하기 전의 최대 재시도 횟수입니다. 각 재시도 간의 지연 시간은 500ms이며, 기본값은 `10`회입니다.
    - `appium:webviewConnectTimeout`: 웹뷰 페이지가 감지될 때까지 대기하는 최대 시간(밀리초)입니다. 기본값은 `5000` ms입니다.

고급 예제와 자세한 내용은 WebdriverIO Mobile API 문서를 참조하세요.
:::


---

계속 늘어나는 명령어 세트는 모바일 자동화를 접근하기 쉽고 우아하게 만들겠다는 저희의 의지를 반영합니다. 복잡한 제스처를 수행하든 네이티브 앱 요소를 다루든, 이러한 명령어는 원활한 자동화 경험을 만든다는 WebdriverIO의 철학에 부합합니다. 그리고 여기서 멈추지 않습니다. 보고 싶은 기능이 있다면 언제든지 피드백을 환영합니다. [이 링크](https://github.com/webdriverio/webdriverio/issues/new/choose)를 통해 자유롭게 요청을 제출해 주세요.