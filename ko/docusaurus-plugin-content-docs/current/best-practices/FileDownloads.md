---
id: file-download
title: 파일 다운로드
description: "Chrome, Firefox, Edge의 다운로드 디렉터리를 구성하고, 다운로드가 완료될 때까지 기다린 후 여러 브라우저에서 다운로드된 파일을 검증하는 방법을 알아봅니다."
---

웹 테스트에서 파일 다운로드를 자동화할 때는 안정적인 테스트 실행을 위해 여러 브라우저에서 일관되게 처리하는 것이 중요합니다.

여기서는 파일 다운로드에 대한 모범 사례를 제공하고, **Google Chrome**, **Mozilla Firefox**, **Microsoft Edge**의 다운로드 디렉터리를 구성하는 방법을 보여줍니다.

## 다운로드 경로 {#download-paths}

테스트 스크립트에 다운로드 경로를 **하드코딩**하면 유지 관리 문제와 이식성 문제가 발생할 수 있습니다. 다양한 환경에서 이식성과 호환성을 보장하려면 다운로드 디렉터리에 **상대 경로**를 사용하세요.

```javascript
// 👎
// 하드코딩된 다운로드 경로
const downloadPath = '/path/to/downloads';

// 👍
// 상대 다운로드 경로
const downloadPath = path.join(__dirname, 'downloads');
```

## 대기 전략 {#wait-strategies}

적절한 대기 전략을 구현하지 않으면 특히 다운로드 완료 시점과 관련하여 경쟁 상태(race condition)가 발생하거나 테스트의 신뢰성이 떨어질 수 있습니다. 파일 다운로드가 완료될 때까지 기다리는 **명시적** 대기 전략을 구현하여 테스트 단계 간의 동기화를 보장하세요.

```javascript
// 👎
// 다운로드 완료에 대한 명시적 대기 없음
await browser.pause(5000);

// 👍
// 파일 다운로드 완료 대기
await waitUntil(async ()=> await fs.existsSync(downloadPath), 5000);
```

## 다운로드 디렉터리 구성 {#configuring-download-directories}

**Google Chrome**, **Mozilla Firefox**, **Microsoft Edge**의 파일 다운로드 동작을 재정의하려면 WebDriverIO capabilities에 다운로드 디렉터리를 지정하세요:

<Tabs
defaultValue="chrome"
values={[
{label: 'Chrome', value: 'chrome'},
{label: 'Firefox', value: 'firefox'},
{label: 'Microsoft Edge', value: 'edge'},
]
}>

<TabItem value='chrome'>

```javascript reference title="wdio.conf.js"

https://github.com/webdriverio/example-recipes/blob/84dda93011234d0b2a34ee0cfb3cdfa2a06136a5/testDownloadBehavior/wdio.conf.js#L8-L16

```

</TabItem>

<TabItem value='firefox'>

```javascript reference title="wdio.conf.js"

https://github.com/webdriverio/example-recipes/blob/84dda93011234d0b2a34ee0cfb3cdfa2a06136a5/testDownloadBehavior/wdio.conf.js#L20-L32

```

</TabItem>

<TabItem value='edge'>

```javascript reference title="wdio.conf.js"

https://github.com/webdriverio/example-recipes/blob/84dda93011234d0b2a34ee0cfb3cdfa2a06136a5/testDownloadBehavior/wdio.conf.js#L36-L44

```

</TabItem>

</Tabs>

구현 예시는 [WebdriverIO Test Download Behavior Recipe](https://github.com/webdriverio/example-recipes/tree/main/testDownloadBehavior)를 참조하세요.

## Chromium 브라우저 다운로드 구성 {#configuring-chromium-browser-downloads}

__Chromium 기반__ 브라우저(Chrome, Edge, Brave 등)의 다운로드 경로를 변경하려면 Chrome DevTools에 접근하기 위한 WebDriverIO의 `getPuppeteer` 메서드를 사용하세요.

```javascript
const page = await browser.getPuppeteer();
// CDP 세션 시작:
const cdpSession = await page.target().createCDPSession();
// 다운로드 경로 설정:
await cdpSession.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadPath });
```

## 여러 파일 다운로드 처리 {#handling-multiple-file-downloads}

여러 파일을 다운로드하는 시나리오를 다룰 때는 각 다운로드를 효과적으로 관리하고 검증하기 위한 전략을 구현하는 것이 중요합니다. 다음 접근 방식을 고려하세요:

__순차적 다운로드 처리:__ 파일을 하나씩 다운로드하고 다음 다운로드를 시작하기 전에 각 다운로드를 검증하여 순서 있는 실행과 정확한 검증을 보장합니다.

__병렬 다운로드 처리:__ 비동기 프로그래밍 기법을 활용하여 여러 파일 다운로드를 동시에 시작함으로써 테스트 실행 시간을 최적화합니다. 완료 시 모든 다운로드를 검증할 수 있는 견고한 검증 메커니즘을 구현하세요.

## 크로스 브라우저 호환성 고려 사항 {#cross-browser-compatibility-considerations}

WebDriverIO는 브라우저 자동화를 위한 통합 인터페이스를 제공하지만, 브라우저 동작과 기능의 차이를 고려하는 것이 중요합니다. 호환성과 일관성을 보장하기 위해 다양한 브라우저에서 파일 다운로드 기능을 테스트하는 것을 고려하세요.

__브라우저별 구성:__ Chrome, Firefox, Edge 및 기타 지원되는 브라우저 간의 동작과 환경 설정 차이를 수용할 수 있도록 다운로드 경로 설정과 대기 전략을 조정하세요.

__브라우저 버전 호환성:__ 기존 테스트 스위트와의 호환성을 유지하면서 최신 기능과 개선 사항을 활용할 수 있도록 WebDriverIO와 브라우저 버전을 정기적으로 업데이트하세요.