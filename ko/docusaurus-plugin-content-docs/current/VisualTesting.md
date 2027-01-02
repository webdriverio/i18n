---
id: visual-testing
title: 시각적 테스트
description: "@wdio/visual-service를 사용하여 화면, 요소 또는 전체 페이지의 스크린샷을 기준 이미지와 비교하는 방법과 설치 및 사용법을 설명합니다."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

## 무엇을 할 수 있나요? {#what-can-it-do}

WebdriverIO는 다음 환경에서 화면, 요소 또는 전체 페이지에 대한 이미지 비교 기능을 제공합니다.

-   🖥️ 데스크톱 브라우저 (Chrome / Firefox / Safari / Microsoft Edge)
-   📱 Appium을 통한 모바일 / 태블릿 브라우저 (Android 에뮬레이터의 Chrome / iOS 시뮬레이터의 Safari / 시뮬레이터 / 실제 기기)
-   📱 Appium을 통한 네이티브 앱 (Android 에뮬레이터 / iOS 시뮬레이터 / 실제 기기) (🌟 **NEW** 🌟)
-   📳 Appium을 통한 하이브리드 앱

이 기능은 경량 WebdriverIO 서비스인 [`@wdio/visual-service`](https://www.npmjs.com/package/@wdio/visual-service)를 통해 제공됩니다.

이를 통해 다음을 할 수 있습니다.

-   **화면/요소/전체 페이지** 스크린샷을 기준 이미지(baseline)로 저장하거나 비교
-   기준 이미지가 없을 때 자동으로 **기준 이미지 생성**
-   비교 중에 **사용자 지정 영역을 가리고**, 상태 표시줄 및/또는 툴바를 **자동으로 제외** (모바일 전용)
-   요소 스크린샷의 크기 확장
-   웹사이트 비교 중 **텍스트 숨기기**를 통해:
    -   **안정성을 향상**시키고 폰트 렌더링으로 인한 불안정성 방지
    -   웹사이트의 **레이아웃**에만 집중
-   더 읽기 쉬운 테스트를 위해 **다양한 비교 방법**과 **추가 매처** 세트 사용
-   웹사이트가 **키보드 탭 이동을 얼마나 잘 지원하는지)** 검증, [웹사이트 탭 이동](#tabbing-through-a-website)도 참고하세요
-   그 외에도 많은 기능이 있습니다. [서비스](./visual-testing/service-options) 및 [메서드](./visual-testing/method-options) 옵션을 참고하세요

이 서비스는 모든 브라우저/기기에서 필요한 데이터와 스크린샷을 가져오는 경량 모듈입니다. 비교 기능은 빠르고 정확한 지각 기반 이미지 비교 라이브러리인 [Pixelmatch](https://github.com/mapbox/pixelmatch)에서 제공됩니다. v11부터는 OKLab 색 공간에서 HyAB 거리(pixelmatch 8)를 사용하여 색상 차이를 측정하며, 이는 사람이 색을 인식하는 방식에 더 가깝습니다. 이미지는 네이티브 의존성이 전혀 없는 PNG 코덱인 [fast-png](https://github.com/image-js/fast-png)로 처리됩니다.

:::info 네이티브/하이브리드 앱에 대한 참고 사항
`saveScreen`, `saveElement`, `checkScreen`, `checkElement` 메서드와 `toMatchScreenSnapshot`, `toMatchElementSnapshot` 매처는 네이티브 앱/컨텍스트에서 사용할 수 있습니다.

하이브리드 앱에서 사용하려면 서비스 설정에서 `isHybridApp:true` 속성을 사용하세요.
:::

:::caution v10에서 업그레이드하시나요?

`@wdio/visual-service` **v11**은 **WebdriverIO v10**(및 Node.js 22.23.4+, 24.22.1+ 또는 26.12.1+)만 지원합니다. WebdriverIO v9를 사용하는 경우 `@wdio/visual-service@10`을 계속 사용하세요.

v11은 YIQ 대신 pixelmatch 8(OKLab 색 공간, HyAB 거리)로 색상을 비교합니다. 임계값 척도와 `ignore*` 프리셋은 변경되지 않았지만, 동일한 이미지에 대해서도 **불일치 비율이 v10과 약간 다를 수 있습니다**. 테스트 코드는 변경할 필요가 없습니다. 정확한 불일치 비율이나 엄격한 허용 오차에 의존하는 검사가 있다면 업그레이드 후 다시 확인하세요.

v11의 일부 수정 사항으로 인해 기준 이미지가 한 번 변경될 수도 있습니다.

-   **큰 요소의 iOS 요소 스크린샷:** 뷰포트 안에 완전히 들어가지 않는 요소의 경우, 이미지는 요소 전체 크기였지만 뷰포트 밖의 부분은 검은색이었습니다([appium/appium#22939](https://github.com/appium/appium/issues/22939)). 이제 Android와 마찬가지로 이미지에는 요소의 보이는 부분만 포함됩니다.
-   **`biDiOrigin: 'viewport'`를 사용한 요소 스크린샷:** WebDriver BiDi 세션에서 이제 페이지가 스크롤된 경우에도 스크린샷이 요소 자체를 잘라냅니다.
-   **스크롤 복원:** 요소 검사(`autoElementScroll` 사용 시)와 전체 페이지 검사가 이제 페이지를 원래 위치로 다시 스크롤합니다. 이 검사 직후에 실행되는 뷰포트 검사는 다른 이미지를 생성할 수 있습니다.

모든 변경 사항은 [v11 마이그레이션 가이드](https://github.com/webdriverio/visual-testing/blob/main/docs/v11-migration.md)를 참고하세요.

:::

:::caution v9(또는 그 이하)에서 업그레이드하시나요?

`@wdio/visual-service` **v10**은 비교 엔진을 **ResembleJS**에서 **[Pixelmatch](https://github.com/mapbox/pixelmatch)**로 변경했습니다. Pixelmatch는 원시 RGB 대신 지각 기반(YIQ) 색상 모델을 사용하므로 불일치 비율이 v9와 다를 수 있습니다. 이는 다음을 의미합니다.

-   **테스트 코드는 변경할 필요가 없습니다.** 모든 메서드 이름, 옵션 이름 및 매처는 동일합니다.
-   **기준 이미지를 업데이트해야 할 수 있습니다.** 업그레이드 후 테스트 스위트를 실행하고 시각적 차이를 검토하세요. 실패한 개별 기준 이미지는 `--update-visual-baseline`으로 업데이트하거나, 기준 이미지 폴더 전체를 삭제하고 `autoSaveBaseline`이 처음부터 다시 생성하도록 할 수 있습니다. 자세한 내용은 [FAQ](/docs/visual-testing/faq#my-visual-tests-fail-with-a-difference-how-can-i-update-my-baseline)를 참고하세요.

:::

## 설치 {#installation}

가장 쉬운 방법은 다음 명령어로 `@wdio/visual-service`를 `package.json`의 dev-dependency로 추가하는 것입니다.

```sh
npm install --save-dev @wdio/visual-service
```

이 명령어는 WebdriverIO v10이 필요한 v11을 설치합니다. WebdriverIO v9 프로젝트의 경우 서비스 v10을 설치하세요.

```sh
npm install --save-dev @wdio/visual-service@10
```

## 사용법 {#usage}

`@wdio/visual-service`는 일반 서비스처럼 사용할 수 있습니다. 설정 파일에서 다음과 같이 설정할 수 있습니다.

```js
import path from "node:path";

// wdio.conf.ts
export const config = {
    // ...
    // =====
    // Setup
    // =====
    services: [
        [
            "visual",
            {
                // 일부 옵션입니다. 더 많은 옵션은 문서를 참고하세요
                baselineFolder: path.join(process.cwd(), "tests", "baseline"),
                formatImageName: "{tag}-{logName}-{width}x{height}",
                screenshotPath: path.join(process.cwd(), "tmp"),
                savePerInstance: true,
                // ... 추가 옵션
            },
        ],
    ],
    // ...
};
```

더 많은 서비스 옵션은 [여기](/docs/visual-testing/service-options)에서 확인할 수 있습니다.

WebdriverIO 설정에 추가한 후에는 [테스트](/docs/visual-testing/writing-tests)에 시각적 어설션을 추가할 수 있습니다.

### Capabilities {#capabilities}
Visual Testing 모듈을 사용하기 위해 **capabilities에 추가 옵션을 넣을 필요는 없습니다**. 하지만 경우에 따라 `logName`과 같은 추가 메타데이터를 시각적 테스트에 추가하고 싶을 수 있습니다.

`logName`을 사용하면 각 capability에 사용자 지정 이름을 할당할 수 있으며, 이 이름을 이미지 파일 이름에 포함할 수 있습니다. 이는 서로 다른 브라우저, 기기 또는 구성에서 촬영된 스크린샷을 구분할 때 특히 유용합니다.

이를 활성화하려면 `capabilities` 섹션에 `logName`을 정의하고, Visual Testing 서비스의 `formatImageName` 옵션이 이를 참조하도록 하면 됩니다. 설정 방법은 다음과 같습니다.

```js
import path from "node:path";

// wdio.conf.ts
export const config = {
    // ...
    // =====
    // Setup
    // =====
    capabilities: [
        {
            browserName: 'chrome',
            'wdio-ics:options': {
                logName: 'chrome-mac-15', // Chrome용 사용자 지정 로그 이름
            },
        }
        {
            browserName: 'firefox',
            'wdio-ics:options': {
                logName: 'firefox-mac-15', // Firefox용 사용자 지정 로그 이름
            },
        }
    ],
    services: [
        [
            "visual",
            {
                // 일부 옵션입니다. 더 많은 옵션은 문서를 참고하세요
                baselineFolder: path.join(process.cwd(), "tests", "baseline"),
                screenshotPath: path.join(process.cwd(), "tmp"),
                // 아래 형식은 capabilities의 `logName`을 사용합니다
                formatImageName: "{tag}-{logName}-{width}x{height}",
                // ... 추가 옵션
            },
        ],
    ],
    // ...
};
```

#### 작동 방식 {#how-it-works}
1. `logName` 설정:

    - `capabilities` 섹션에서 각 브라우저 또는 기기에 고유한 `logName`을 할당합니다. 예를 들어, `chrome-mac-15`는 macOS 버전 15의 Chrome에서 실행되는 테스트를 나타냅니다.

2. 사용자 지정 이미지 이름:

    - `formatImageName` 옵션은 `logName`을 스크린샷 파일 이름에 통합합니다. 예를 들어, `tag`가 homepage이고 해상도가 `1920x1080`인 경우 결과 파일 이름은 다음과 같을 수 있습니다.

        `homepage-chrome-mac-15-1920x1080.png`

3. 사용자 지정 이름의 장점:

    - 서로 다른 브라우저나 기기에서 촬영된 스크린샷을 구분하기가 훨씬 쉬워지며, 특히 기준 이미지를 관리하고 불일치를 디버깅할 때 유용합니다.

4. 기본값에 대한 참고 사항:

    -capabilities에 `logName`이 설정되지 않은 경우, `formatImageName` 옵션은 파일 이름에 이를 빈 문자열로 표시합니다(`homepage--15-1920x1080.png`)

### WebdriverIO multi-remote {#webdriverio-multi-remote}

[multi-remote](https://webdriver.io/docs/multiremote/)도 지원합니다. 이것이 제대로 작동하려면 아래와 같이 capabilities에 `wdio-ics:options`를
추가해야 합니다. 이렇게 하면 각 스크린샷이 고유한 이름을 갖게 됩니다.

[테스트 작성](/docs/visual-testing/writing-tests)은 [testrunner](https://webdriver.io/docs/testrunner)를 사용할 때와 다르지 않습니다.

```js
// wdio.conf.js
export const config = {
    capabilities: {
        chromeBrowserOne: {
            capabilities: {
                browserName: "chrome",
                "goog:chromeOptions": {
                    args: ["disable-infobars"],
                },
                // 이 부분!!!
                "wdio-ics:options": {
                    logName: "chrome-latest-one",
                },
            },
        },
        chromeBrowserTwo: {
            capabilities: {
                browserName: "chrome",
                "goog:chromeOptions": {
                    args: ["disable-infobars"],
                },
                // 이 부분!!!
                "wdio-ics:options": {
                    logName: "chrome-latest-two",
                },
            },
        },
    },
};
```

### 프로그래밍 방식으로 실행하기 {#running-programmatically}

다음은 `remote` 옵션을 통해 `@wdio/visual-service`를 사용하는 최소한의 예제입니다.

```js
import { remote } from "webdriverio";
import VisualService from "@wdio/visual-service";

let visualService = new VisualService({
    autoSaveBaseline: true,
});

const browser = await remote({
    logLevel: "silent",
    capabilities: {
        browserName: "chrome",
    },
});

// 서비스를 "시작"하여 `browser`에 사용자 지정 명령을 추가합니다
visualService.remoteSetup(browser);

await browser.url("https://webdriver.io/");

// 또는 스크린샷 저장만 하려면 이것을 사용하세요
await browser.saveFullPageScreen("examplePaged", {});

// 또는 검증하려면 이것을 사용하세요. 두 메서드를 함께 사용할 필요는 없습니다. FAQ를 참고하세요
await browser.checkFullPageScreen("examplePaged", {});

await browser.deleteSession();
```

### 웹사이트 탭 이동 {#tabbing-through-a-website}

키보드 <kbd>TAB</kbd> 키를 사용하여 웹사이트의 접근성을 확인할 수 있습니다. 접근성의 이 부분을 테스트하는 것은 항상 시간이 많이 걸리는 (수동) 작업이었고 자동화하기도 상당히 어려웠습니다.
`saveTabbablePage`와 `checkTabbablePage` 메서드를 사용하면 이제 웹사이트에 선과 점을 그려 탭 순서를 검증할 수 있습니다.

이 기능은 데스크톱 브라우저에서만 유용하며 모바일 기기에서는 **유용하지 않다는 점\*\***에 유의하세요. 모든 데스크톱 브라우저가 이 기능을 지원합니다.

:::note

이 작업은 [Viv Richards](https://github.com/vivrichards600)의 블로그 게시물 ["AUTOMATING PAGE TABABILITY (IS THAT A WORD?) WITH VISUAL TESTING"](https://vivrichards.co.uk/accessibility/automating-page-tab-flows-using-visual-testing-and-javascript)에서 영감을 받았습니다.

탭 가능한 요소를 선택하는 방식은 [tabbable](https://github.com/davidtheclark/tabbable) 모듈을 기반으로 합니다. 탭 이동과 관련된 문제가 있다면 [README.md](https://github.com/davidtheclark/tabbable/blob/master/README.md), 특히 [More ](https://github.com/davidtheclark/tabbable/blob/master/README.md#more-details)Details 섹션을 확인하세요.

:::

#### 작동 방식 {#how-does-it-work}

두 메서드 모두 웹사이트에 `canvas` 요소를 생성하고, 최종 사용자가 TAB을 사용할 경우 어디로 이동하는지 보여주는 선과 점을 그립니다. 그런 다음 흐름을 한눈에 파악할 수 있도록 전체 페이지 스크린샷을 생성합니다.

:::important

**스크린샷만 생성하고 **기준** 이미지와 비교하고 **싶지 않을 때만 `saveTabbablePage`를 사용하세요.\*\*\*\*

:::

탭 이동 흐름을 기준 이미지와 비교하려면 `checkTabbablePage` 메서드를 사용할 수 있습니다. 두 메서드를 함께 사용할 **필요는 없습니다**. 기준 이미지가 이미 생성되어 있다면(서비스를 인스턴스화할 때 `autoSaveBaseline: true`를 제공하면 자동으로 생성될 수 있습니다),
`checkTabbablePage`는 먼저 _실제(actual)_ 이미지를 생성한 다음 기준 이미지와 비교합니다.

##### 옵션 {#options}

두 메서드 모두 `saveFullPageScreen` 또는 `compareFullPageScreen`과 동일한 옵션을 사용합니다.

#### 예제 {#example}

다음은 [guinea pig 웹사이트](https://guinea-pig.webdriver.io/image-compare.html)에서 탭 이동이 작동하는 예시입니다.

![WDIO tabbing example](/img/visual/tabbable-chrome-latest-1366x768.png)

### 실패한 시각적 스냅샷 자동 업데이트 {#automatically-update-failed-visual-snapshots}

명령줄에 `--update-visual-baseline` 인수를 추가하여 기준 이미지를 업데이트할 수 있습니다. 이렇게 하면

-   실제로 촬영된 스크린샷을 자동으로 복사하여 기준 이미지 폴더에 넣습니다
-   차이가 있더라도 기준 이미지가 업데이트되었으므로 테스트를 통과시킵니다

**사용법:**

```sh
npm run test.local.desktop  --update-visual-baseline
```

info/debug 모드로 로그를 실행하면 다음과 같은 로그가 추가되는 것을 볼 수 있습니다.

```logs
[0-0] ..............
[0-0] #####################################################################################
[0-0]  INFO:
[0-0]  Updated the actual image to
[0-0]  /Users/wswebcreation/Git/wdio/visual-testing/localBaseline/chromel/demo-chrome-1366x768.png
[0-0] #####################################################################################
[0-0] ..........
```

## Typescript 지원 {#typescript-support}

이 모듈은 TypeScript를 지원하므로, Visual Testing 서비스를 사용할 때 자동 완성, 타입 안전성 및 향상된 개발자 경험의 이점을 누릴 수 있습니다.

### 1단계: 타입 정의 추가 {#step-1-add-type-definitions}
TypeScript가 모듈 타입을 인식하도록 하려면 tsconfig.json의 types 필드에 다음 항목을 추가하세요.

```json
{
    "compilerOptions": {
        "types": ["@wdio/visual-service"]
    }
}
```

### 2단계: 서비스 옵션에 대한 타입 안전성 활성화 {#step-2-enable-type-safety-for-service-options}
서비스 옵션에 타입 검사를 적용하려면 WebdriverIO 설정을 업데이트하세요.

```ts
// wdio.conf.ts
import { join } from 'node:path';
// 타입 정의를 가져옵니다
import type { VisualServiceOptions } from '@wdio/visual-service';

export const config = {
    // ...
    // =====
    // Setup
    // =====
    services: [
        [
            "visual",
            {
                // 서비스 옵션
                baselineFolder: join(process.cwd(), './__snapshots__/'),
                formatImageName: '{tag}-{logName}-{width}x{height}',
                screenshotPath: join(process.cwd(), '.tmp/'),
            } satisfies VisualServiceOptions, // 타입 안전성을 보장합니다
        ],
    ],
    // ...
};
```

## 시스템 요구 사항 {#system-requirements}

### 버전 10 이상 (현재) {#version-10-and-up-current}

버전 10 이상에서는 일반적인 [프로젝트 요구 사항](/docs/gettingstarted#system-requirements) 외에 추가적인 시스템 의존성이 없습니다. 지각 기반 이미지 비교에는 [Pixelmatch](https://github.com/mapbox/pixelmatch)를, 이미지 인코딩/디코딩에는 [fast-png](https://github.com/image-js/fast-png)를 사용합니다. 둘 다 네이티브 의존성이 전혀 없는 순수 JavaScript입니다.

버전 11은 WebdriverIO v10과 Node.js 22.23.4+, 24.22.1+ 또는 26.12.1+가 필요합니다. 버전 10은 WebdriverIO v9(9.29.1 이상) 및 v10에서 작동합니다.

### 버전 5 ~ 9 (레거시) {#version-5-to-9-legacy}

버전 5부터 9까지는 네이티브 의존성이 전혀 없이 완전히 JavaScript로 작성된 Node용 이미지 처리 라이브러리인 [Jimp](https://github.com/jimp-dev/jimp)를 사용했습니다. 추가적인 시스템 의존성은 필요하지 않았습니다.

### 버전 4 이하 {#version-4-and-lower}

버전 4 이하에서는 이 모듈이 Node.js용 canvas 구현체인 [Canvas](https://github.com/Automattic/node-canvas)에 의존합니다. Canvas는 [Cairo](https://cairographics.org/)에 의존합니다.

#### 설치 세부 정보 {#installation-details}

기본적으로 macOS, Linux, Windows용 바이너리는 프로젝트의 `npm install` 중에 다운로드됩니다. 지원되지 않는 OS나 프로세서 아키텍처를 사용하는 경우 모듈이 시스템에서 컴파일됩니다. 이를 위해서는 Cairo와 Pango를 포함한 여러 의존성이 필요합니다.

자세한 설치 정보는 [node-canvas wiki](https://github.com/Automattic/node-canvas/wiki/_pages)를 참고하세요. 아래는 일반적인 운영 체제에 대한 한 줄 설치 명령입니다. `libgif/giflib`, `librsvg`, `libjpeg`는 선택 사항이며 각각 GIF, SVG, JPEG 지원에만 필요합니다. Cairo v1.10.0 이상이 필요합니다.

<Tabs
defaultValue="osx"
values={[
{label: 'OS', value: 'osx'},
{label: 'Ubuntu', value: 'ubuntu'},
{label: 'Fedora', value: 'fedora'},
{label: 'Solaris', value: 'solaris'},
{label: 'OpenBSD', value: 'openbsd'},
{label: 'Window', value: 'windows'},
{label: 'Others', value: 'others'},
]}

> <TabItem value="osx">

     [Homebrew](https://brew.sh/) 사용:

     ```sh
     brew install pkg-config cairo pango libpng jpeg giflib librsvg pixman
     ```

    **Mac OS X v10.11+:** 최근 Mac OS X v10.11+로 업데이트한 후 컴파일에 문제가 발생하는 경우 다음 명령을 실행하세요: `xcode-select --install`. 이 문제에 대한 자세한 내용은 [Stack Overflow](http://stackoverflow.com/a/32929012/148072)에서 확인하세요.
    Xcode 10.0 이상이 설치되어 있는 경우, 소스에서 빌드하려면 NPM 6.4.1 이상이 필요합니다.

</TabItem>
<TabItem value="ubuntu">

    ```sh
    sudo apt-get install build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev
    ```

</TabItem>
<TabItem value="fedora">

    ```sh
    sudo yum install gcc-c++ cairo-devel pango-devel libjpeg-turbo-devel giflib-devel
    ```

</TabItem>
<TabItem value="solaris">

    ```sh
    pkgin install cairo pango pkg-config xproto renderproto kbproto xextproto
    ```

</TabItem>
<TabItem value="openbsd">

    ```sh
    doas pkg_add cairo pango png jpeg giflib
    ```

</TabItem>
<TabItem value="windows">

    [wiki](https://github.com/Automattic/node-canvas/wiki/Installation:-Windows)를 참고하세요

</TabItem>
<TabItem value="others">

    [wiki](https://github.com/Automattic/node-canvas/wiki)를 참고하세요

</TabItem>
</Tabs>