---
id: ocr-testing
title: OCR 테스트
description: "일반 선택자로 충분하지 않을 때 OCR 서비스를 사용하여 웹 및 모바일 앱에서 보이는 텍스트를 기준으로 요소를 찾고 상호작용합니다."
---

모바일 네이티브 앱과 데스크톱 사이트에서 고유 식별자가 없는 요소를 다룰 때 자동화 테스트는 특히 어려울 수 있습니다. 표준 [WebdriverIO 선택자](https://webdriver.io/docs/selectors)가 항상 도움이 되는 것은 아닙니다. 이럴 때 `@wdio/ocr-service`를 활용해 보세요. 이 강력한 서비스는 OCR([광학 문자 인식](https://en.wikipedia.org/wiki/Optical_character_recognition))을 활용하여 **보이는 텍스트**를 기준으로 화면의 요소를 검색하고, 기다리고, 상호작용할 수 있게 해줍니다.

다음 커스텀 명령어가 제공되어 `browser/driver` 객체에 추가되므로, 작업에 필요한 적절한 도구를 갖추게 됩니다.

-   [`await browser.ocrGetText`](./ocr-get-text.md)
-   [`await browser.ocrGetElementPositionByText`](./ocr-get-element-position-by-text.md)
-   [`await browser.ocrWaitForTextDisplayed`](./ocr-wait-for-text-displayed.md)
-   [`await browser.ocrClickOnText`](./ocr-click-on-text.md)
-   [`await browser.ocrSetValue`](./ocr-set-value.md)

### 작동 방식 {#how-does-it-work}

이 서비스는 다음과 같이 동작합니다.

1. 화면/디바이스의 스크린샷을 생성합니다. (필요한 경우 특정 영역을 지정하기 위해 요소 또는 사각형 객체가 될 수 있는 haystack을 제공할 수 있습니다. 각 명령어의 문서를 참조하세요.)
1. 스크린샷을 고대비의 흑백 스크린샷으로 변환하여 OCR에 맞게 결과를 최적화합니다. (고대비는 이미지 배경 노이즈를 많이 줄이기 위해 필요합니다. 이는 명령어별로 사용자 정의할 수 있습니다.)
1. [Tesseract.js](https://github.com/naptha/tesseract.js)/[Tesseract](https://github.com/tesseract-ocr/tesseract)의 [광학 문자 인식](https://en.wikipedia.org/wiki/Optical_character_recognition)을 사용하여 화면의 모든 텍스트를 가져오고, 찾은 모든 텍스트를 이미지에 하이라이트합니다. 여러 언어를 지원하며, 지원 언어는 [여기](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions.html)에서 확인할 수 있습니다.
1. [Fuse.js](https://fusejs.io/)의 퍼지 로직(Fuzzy Logic)을 사용하여 주어진 패턴과 (정확히 일치하는 것이 아니라) _대략적으로 일치하는_ 문자열을 찾습니다. 예를 들어 검색 값 `Username`으로 `Usename`이라는 텍스트를 찾을 수도 있고, 그 반대도 가능합니다.
1. 터미널을 통해 이미지를 검증하고 텍스트를 추출할 수 있는 CLI 마법사(`npx ocr-service`)를 제공합니다.

1, 2, 3단계의 예시는 다음 이미지에서 확인할 수 있습니다.

![Process steps](/img/ocr/processing-steps.jpg)

이 서비스는 (WebdriverIO가 사용하는 것 외에) 시스템 의존성이 **전혀** 없이 작동하지만, 필요한 경우 [Tesseract](https://tesseract-ocr.github.io/tessdoc/)의 로컬 설치와 함께 작동할 수도 있으며, 이를 통해 실행 시간을 크게 줄일 수 있습니다! (테스트 속도를 높이는 방법은 [테스트 실행 최적화](#test-execution-optimization)도 참조하세요.)

관심이 생기셨나요? [시작하기](./getting-started) 가이드를 따라 오늘 바로 사용을 시작해 보세요.

:::caution 중요
Tesseract에서 좋은 품질의 결과를 얻지 못하는 데에는 다양한 이유가 있을 수 있습니다. 여러분의 앱 및 이 모듈과 관련될 수 있는 가장 큰 이유 중 하나는 찾아야 할 텍스트와 배경 사이에 적절한 색상 구분이 없다는 점입니다. 예를 들어, 어두운 배경의 흰색 텍스트는 _쉽게_ 찾을 수 있지만, 흰색 배경의 밝은 텍스트나 어두운 배경의 어두운 텍스트는 거의 찾을 수 없습니다.

Tesseract의 자세한 정보는 [이 페이지](https://tesseract-ocr.github.io/tessdoc/ImproveQuality)를 참조하세요.

또한 [FAQ](./ocr-faq)도 꼭 읽어보세요.
:::