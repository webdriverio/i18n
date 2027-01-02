---
id: record
title: 테스트 녹화
description: "Chrome DevTools Recorder로 사용자 흐름을 녹화하고 WebdriverIO 테스트로 내보내세요."
---

Chrome DevTools에는 Chrome 내에서 자동화된 단계를 녹화하고 재생할 수 있는 _Recorder_ 패널이 있습니다. 이 단계들은 [확장 프로그램을 통해 WebdriverIO 테스트로 내보낼 수 있으므로](https://chrome.google.com/webstore/detail/webdriverio-chrome-record/pllimkccefnbmghgcikpjkmmcadeddfn?hl=en) 테스트 작성이 매우 쉬워집니다.

## Chrome DevTools Recorder란 {#what-is-chrome-devtools-recorder}

[Chrome DevTools Recorder](https://developer.chrome.com/docs/devtools/recorder/)는 브라우저에서 직접 테스트 동작을 녹화하고 재생할 수 있으며, 이를 JSON으로 내보내거나(또는 e2e 테스트로 내보내거나) 테스트 성능을 측정할 수도 있는 도구입니다.

이 도구는 사용법이 간단하며, 브라우저에 내장되어 있기 때문에 컨텍스트를 전환하거나 서드파티 도구를 다룰 필요가 없어 편리합니다.

## Chrome DevTools Recorder로 테스트를 녹화하는 방법 {#how-to-record-a-test-with-chrome-devtools-recorder}

최신 버전의 Chrome을 사용하고 있다면 Recorder가 이미 설치되어 있어 바로 사용할 수 있습니다. 아무 웹사이트나 열고 마우스 오른쪽 버튼을 클릭한 뒤 _"검사"_ 를 선택하세요. DevTools에서 `CMD/Control` + `Shift` + `p`를 누르고 _"Show Recorder"_ 를 입력하면 Recorder를 열 수 있습니다.

![Chrome DevTools Recorder](/img/recorder/recorder.png)

사용자 여정 녹화를 시작하려면 _"Start new recording"_ 을 클릭하고, 테스트 이름을 지정한 다음 브라우저를 사용하여 테스트를 녹화하세요:

![Chrome DevTools Recorder](/img/recorder/demo.gif)

다음으로, _"Replay"_ 를 클릭하여 녹화가 성공적으로 이루어졌는지, 그리고 원하는 동작을 수행하는지 확인하세요. 모든 것이 정상이라면 [내보내기](https://developer.chrome.com/docs/devtools/recorder/reference/#recorder-extension) 아이콘을 클릭하고 _"Export as a WebdriverIO Test Script"_ 를 선택하세요:

_"Export as a WebdriverIO Test Script"_ 옵션은 [WebdriverIO Chrome Recorder](https://chrome.google.com/webstore/detail/webdriverio-chrome-record/pllimkccefnbmghgcikpjkmmcadeddfn) 확장 프로그램을 설치한 경우에만 사용할 수 있습니다.


![Chrome DevTools Recorder](/img/recorder/export.gif)

이게 전부입니다!

## 녹화 내보내기 {#export-recording}

흐름을 WebdriverIO 테스트 스크립트로 내보냈다면, 테스트 스위트에 복사하여 붙여넣을 수 있는 스크립트가 다운로드됩니다. 예를 들어 위의 녹화는 다음과 같습니다:

```ts
describe("My WebdriverIO Test", function () {
  it("tests My WebdriverIO Test", function () {
    await browser.setWindowSize(1026, 688)
    await browser.url("https://webdriver.io/")
    await browser.$("#__docusaurus > div.main-wrapper > header > div").click()
    await browser.$("#__docusaurus > nav > div.navbar__inner > div:nth-child(1) > a:nth-child(3)").click()rec
    await browser.$("#__docusaurus > div.main-wrapper.docs-wrapper.docs-doc-page > div > aside > div > nav > ul > li:nth-child(4) > div > a").click()
    await browser.$("#__docusaurus > div.main-wrapper.docs-wrapper.docs-doc-page > div > aside > div > nav > ul > li:nth-child(4) > ul > li:nth-child(2) > a").click()
    await browser.$("#__docusaurus > nav > div.navbar__inner > div.navbar__items.navbar__items--right > div.searchBox_qEbK > button > span.DocSearch-Button-Container > span").click()
    await browser.$("#docsearch-input").setValue("click")
    await browser.$("#docsearch-item-0 > a > div > div.DocSearch-Hit-content-wrapper > span").click()
  });
});
```

일부 로케이터를 다시 검토하고, 필요한 경우 더 견고한 [선택자 유형](/docs/selectors)으로 교체하세요. 또한 흐름을 JSON 파일로 내보낸 다음 [`@wdio/chrome-recorder`](https://github.com/webdriverio/chrome-recorder) 패키지를 사용하여 실제 테스트 스크립트로 변환할 수도 있습니다.

## 다음 단계 {#next-steps}

이 흐름을 사용하면 애플리케이션에 대한 테스트를 쉽게 만들 수 있습니다. Chrome DevTools Recorder에는 다음과 같은 다양한 추가 기능이 있습니다:

- [느린 네트워크 시뮬레이션](https://developer.chrome.com/docs/devtools/recorder/#simulate-slow-network) 또는
- [테스트 성능 측정](https://developer.chrome.com/docs/devtools/recorder/#measure)

자세한 내용은 해당 [문서](https://developer.chrome.com/docs/devtools/recorder)를 꼭 확인하세요.