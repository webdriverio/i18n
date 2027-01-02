---
id: integrate-with-percy
title: 웹 애플리케이션용
description: "웹 애플리케이션용 WebdriverIO 테스트를 시각적 테스트 도구인 BrowserStack Percy와 통합하는 방법을 프로젝트 생성부터 빌드 실행까지 설명합니다."
---

## WebdriverIO 테스트를 Percy와 통합하기 {#integrate-your-webdriverio-tests-with-percy}

통합하기 전에 [WebdriverIO용 Percy 샘플 빌드 튜토리얼](https://www.browserstack.com/docs/percy/sample-build/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)을 살펴볼 수 있습니다.
WebdriverIO 자동화 테스트를 BrowserStack Percy와 통합하는 단계는 다음과 같습니다:

### 1단계: Percy 프로젝트 생성 {#step-1-create-a-percy-project}
Percy에 [로그인](https://percy.io/signup/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)합니다. Percy에서 Web 유형의 프로젝트를 생성한 다음 프로젝트 이름을 지정합니다. 프로젝트가 생성되면 Percy가 토큰을 발급합니다. 이 토큰을 기록해 두세요. 다음 단계에서 환경 변수를 설정할 때 사용해야 합니다.

프로젝트 생성에 대한 자세한 내용은 [Percy 프로젝트 생성](https://www.browserstack.com/docs/percy/get-started/create-project/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)을 참조하세요.

### 2단계: 프로젝트 토큰을 환경 변수로 설정 {#step-2-set-the-project-token-as-an-environment-variable}

다음 명령어를 실행하여 PERCY_TOKEN을 환경 변수로 설정합니다:

```sh
export PERCY_TOKEN="<your token here>"   // macOS 또는 Linux
$Env:PERCY_TOKEN="<your token here>"   // Windows PowerShell
set PERCY_TOKEN="<your token here>"    // Windows CMD
```

### 3단계: Percy 의존성 설치 {#step-3-install-percy-dependencies}

테스트 스위트의 통합 환경을 구성하는 데 필요한 구성 요소를 설치합니다.

의존성을 설치하려면 다음 명령어를 실행하세요:

```sh
npm install --save-dev @percy/cli @percy/webdriverio
```

### 4단계: 테스트 스크립트 업데이트 {#step-4-update-your-test-script}

스크린샷을 찍는 데 필요한 메서드와 속성을 사용하기 위해 Percy 라이브러리를 임포트합니다.
다음 예제는 async 모드에서 percySnapshot() 함수를 사용합니다:

```sh
import percySnapshot from '@percy/webdriverio';
describe('webdriver.io page', () => {
  it('should have the right title', async () => {
    await browser.url('https://webdriver.io');
    await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js');
    await percySnapshot('webdriver.io page');
  });
});
```

WebdriverIO를 [standalone 모드](https://webdriver.io/docs/setuptypes.html/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)로 사용하는 경우, `percySnapshot` 함수의 첫 번째 인수로 browser 객체를 전달하세요:

```sh
import { remote } from 'webdriverio'

import percySnapshot from '@percy/webdriverio';

const browser = await remote({
  logLevel: 'trace',
  capabilities: {
    browserName: 'chrome'
  }
});

await browser.url('https://duckduckgo.com');
const inputElem = await browser.$('#search_form_input_homepage');
await inputElem.setValue('WebdriverIO');
const submitBtn = await browser.$('#search_button_homepage');
await submitBtn.click();
// standalone 모드에서는 browser 객체가 필요합니다
percySnapshot(browser, 'WebdriverIO at DuckDuckGo');
await browser.deleteSession();
```
스냅샷 메서드의 인수는 다음과 같습니다:

```sh
percySnapshot(name[, options])
```
### Standalone 모드 {#standalone-mode}

```sh
percySnapshot(browser, name[, options])
```

- browser (필수) - WebdriverIO browser 객체
- name (필수) - 스냅샷 이름; 각 스냅샷마다 고유해야 합니다
- options - 스냅샷별 구성 옵션을 참조하세요

자세한 내용은 [Percy 스냅샷](https://www.browserstack.com/docs/percy/take-percy-snapshots/overview/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)을 참조하세요.

### 5단계: Percy 실행 {#step-5-run-percy}
아래와 같이 `percy exec` 명령어를 사용하여 테스트를 실행합니다:

`percy:exec` 명령어를 사용할 수 없거나 IDE 실행 옵션으로 테스트를 실행하고 싶다면 `percy:exec:start` 및 `percy:exec:stop` 명령어를 사용할 수 있습니다. 자세한 내용은 [Percy 실행](https://www.browserstack.com/docs/percy/integrate/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)을 참조하세요.

```sh
percy exec -- wdio wdio.conf.js
```

```sh
[percy] Percy has started!
[percy] Created build #1: https://percy.io/[your-project]
[percy] Running "wdio wdio.conf.js"
...
[...] webdriver.io page
[percy] Snapshot taken "webdriver.io page"
[...]    ✓ should have the right title
...
[percy] Stopping percy...
[percy] Finalized build #1: https://percy.io/[your-project]
[percy] Done!

```

## 자세한 내용은 다음 페이지를 참조하세요: {#visit-the-following-pages-for-more-details}
- [WebdriverIO 테스트를 Percy와 통합하기](https://www.browserstack.com/docs/percy/integrate/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)
- [환경 변수 페이지](https://www.browserstack.com/docs/percy/get-started/set-env-var/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)
- BrowserStack Automate를 사용하는 경우 [BrowserStack SDK를 사용한 통합](https://www.browserstack.com/docs/percy/integrate-bstack-sdk/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)


| 리소스                                                                                                                                                            | 설명                       |
|---------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------|
| [공식 문서](https://www.browserstack.com/docs/percy/integrate/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)             | Percy의 WebdriverIO 문서 |
| [샘플 빌드 - 튜토리얼](https://www.browserstack.com/docs/percy/sample-build/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation) | Percy의 WebdriverIO 튜토리얼      |
| [공식 동영상](https://youtu.be/1Sr_h9_3MI0/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)                                              | Percy를 사용한 시각적 테스트         |
| [블로그](https://www.browserstack.com/blog/introducing-visual-reviews-2-0/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)                    | Visual Reviews 2.0 소개    |