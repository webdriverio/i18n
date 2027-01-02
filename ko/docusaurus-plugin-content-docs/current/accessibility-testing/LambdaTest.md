---
id: testmuai
title: TestMu AI (구 LambdaTest) 접근성 테스트
description: "WebdriverIO 테스트 스위트에서 TestMu AI (구 LambdaTest) 접근성 테스트를 활성화하고, 스캔 옵션을 구성하며 접근성 보고서를 확인하세요."
---

# TestMu AI 접근성 테스트

[TestMu AI 접근성 테스트](https://www.testmuai.com/support/docs/accessibility-automation-settings/)를 사용하여 WebdriverIO 테스트 스위트에 접근성 테스트를 쉽게 통합할 수 있습니다.

## TestMu AI 접근성 테스트의 장점 {#advantages-of-testmu-ai-accessibility-testing}

TestMu AI 접근성 테스트는 웹 애플리케이션의 접근성 문제를 식별하고 수정하는 데 도움을 줍니다. 주요 장점은 다음과 같습니다:

* 기존 WebdriverIO 테스트 자동화와 원활하게 통합됩니다.
* 테스트 실행 중 자동화된 접근성 스캔을 수행합니다.
* 포괄적인 WCAG 준수 보고서를 제공합니다.
* 해결 가이드와 함께 상세한 이슈 추적을 제공합니다.
* 여러 WCAG 표준(WCAG 2.0, WCAG 2.1, WCAG 2.2)을 지원합니다.
* TestMu AI 대시보드에서 실시간 접근성 인사이트를 제공합니다.

## TestMu AI 접근성 테스트 시작하기 {#get-started-with-testmu-ai-accessibility-testing}

다음 단계에 따라 WebdriverIO 테스트 스위트를 TestMu AI의 접근성 테스트와 통합하세요:

1. TestMu AI WebdriverIO 서비스 패키지를 설치합니다.

```bash npm2yarn
npm install --save-dev @lambdatest/wdio-lambdatest-service
```

2. `wdio.conf.js` 구성 파일을 업데이트합니다.

```javascript
exports.config = {
    //...
    user: process.env.LT_USERNAME || '<lambdatest_username>',
    key: process.env.LT_ACCESS_KEY || '<lambdatest_access_key>',

    capabilities: [{
        browserName: 'chrome',
        'LT:Options': {
            platform: 'Windows 10',
            version: 'latest',
            accessibility: true, // 접근성 테스트 활성화
            accessibilityOptions: {
                wcagVersion: 'wcag21a', // WCAG 버전 (wcag20, wcag21a, wcag21aa, wcag22aa)
                bestPractice: false,
                needsReview: true
            }
        }
    }],

    services: [
        ['lambdatest', {
            tunnel: false
        }]
    ],
    //...
};
```

3. 평소처럼 테스트를 실행합니다. TestMu AI가 테스트 실행 중 접근성 문제를 자동으로 스캔합니다.

```bash
npx wdio run wdio.conf.js
```

## 구성 옵션 {#configuration-options}

`accessibilityOptions` 객체는 다음 매개변수를 지원합니다:

* **wcagVersion**: 테스트할 WCAG 표준 버전을 지정합니다
  - `wcag20` - WCAG 2.0 Level A
  - `wcag21a` - WCAG 2.1 Level A
  - `wcag21aa` - WCAG 2.1 Level AA (기본값)
  - `wcag22aa` - WCAG 2.2 Level AA

* **bestPractice**: 모범 사례 권장 사항을 포함합니다 (기본값: `false`)

* **needsReview**: 수동 검토가 필요한 이슈를 포함합니다 (기본값: `true`)

## 접근성 보고서 보기 {#viewing-accessibility-reports}

테스트가 완료되면 [TestMu AI 대시보드](https://automation.lambdatest.com/)에서 상세한 접근성 보고서를 확인할 수 있습니다:

1. 테스트 실행 항목으로 이동합니다
2. "Accessibility" 탭을 클릭합니다
3. 심각도 수준별로 식별된 이슈를 검토합니다
4. 각 이슈에 대한 해결 가이드를 확인합니다

자세한 내용은 [TestMu AI 접근성 자동화 문서](https://www.testmuai.com/support/docs/accessibility-automation-settings/)를 참조하세요.