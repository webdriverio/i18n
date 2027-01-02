---
id: protocols
title: 프로토콜 명령어
description: WebdriverIO가 원격 에이전트를 제어하기 위해 사용하는 WebDriver, WebDriver Bidi, Appium 등 다양한 자동화 프로토콜과 해당 명령어를 소개합니다.
---

WebdriverIO는 브라우저, 모바일 기기 또는 텔레비전과 같은 원격 에이전트를 제어하기 위해 다양한 자동화 프로토콜에 의존하는 자동화 프레임워크입니다. 원격 기기에 따라 서로 다른 프로토콜이 사용됩니다. 이러한 명령어는 원격 서버(예: 브라우저 드라이버)의 세션 정보에 따라 [Browser](/docs/api/browser) 또는 [Element](/docs/api/element) 객체에 할당됩니다.

내부적으로 WebdriverIO는 원격 에이전트와의 거의 모든 상호작용에 프로토콜 명령어를 사용합니다. 하지만 [Browser](/docs/api/browser) 또는 [Element](/docs/api/element) 객체에 할당된 추가 명령어들은 WebdriverIO의 사용을 단순화해 줍니다. 예를 들어, 프로토콜 명령어를 사용하여 요소의 텍스트를 가져오는 코드는 다음과 같습니다:

```js
const searchInput = await browser.findElement('css selector', '#lst-ib')
await client.getElementText(searchInput['element-6066-11e4-a52e-4f735466cecf'])
```

[Browser](/docs/api/browser) 또는 [Element](/docs/api/element) 객체의 편리한 명령어를 사용하면 이를 다음과 같이 줄일 수 있습니다:

```js
$('#lst-ib').getText()
```

다음 섹션에서는 각 프로토콜에 대해 개별적으로 설명합니다.

## WebDriver Protocol {#webdriver-protocol}

[WebDriver](https://w3c.github.io/webdriver/#elements) 프로토콜은 브라우저 자동화를 위한 웹 표준입니다. 일부 다른 E2E 도구와 달리, 이 프로토콜은 WebKit과 같이 상당히 다른 브라우저 엔진뿐만 아니라 Firefox, Safari, Chrome 및 Edge와 같은 Chromium 기반 브라우저 등 사용자가 실제로 사용하는 브라우저에서 자동화가 가능하도록 보장합니다.

[Chrome DevTools](https://w3c.github.io/webdriver/#elements)와 같은 디버깅 프로토콜과 비교하여 WebDriver 프로토콜을 사용할 때의 장점은 모든 브라우저에서 동일한 방식으로 브라우저와 상호작용할 수 있는 특정 명령어 세트가 있어 불안정성(flakiness)의 가능성을 줄여준다는 것입니다. 또한 이 프로토콜은 [Sauce Labs](https://saucelabs.com/), [BrowserStack](https://www.browserstack.com/) 및 [기타](https://github.com/christian-bromann/awesome-selenium#cloud-services)와 같은 클라우드 벤더를 사용하여 대규모 확장성을 제공합니다.

## WebDriver Bidi Protocol {#webdriver-bidi-protocol}

[WebDriver Bidi](https://w3c.github.io/webdriver-bidi/) 프로토콜은 2세대 프로토콜로, 현재 대부분의 브라우저 벤더에서 작업 중입니다. 이전 프로토콜과 비교하여 이 프로토콜은 프레임워크와 원격 기기 간의 양방향 통신(그래서 "Bidi")을 지원합니다. 또한 최신 웹 애플리케이션을 브라우저에서 더 잘 자동화할 수 있도록 브라우저 내부 검사를 위한 추가적인 기본 요소들을 도입합니다.

이 프로토콜은 현재 개발 중이므로 시간이 지남에 따라 더 많은 기능이 추가되고 브라우저에서 지원될 것입니다. WebdriverIO의 편리한 명령어를 사용한다면 달라지는 것은 없습니다. WebdriverIO는 이러한 새로운 프로토콜 기능이 브라우저에서 사용 가능하고 지원되는 즉시 이를 활용할 것입니다.

## Appium {#appium}

[Appium](https://appium.io/) 프로젝트는 모바일, 데스크톱 및 기타 모든 종류의 IoT 기기를 자동화하는 기능을 제공합니다. WebDriver가 브라우저와 웹에 초점을 맞추는 반면, Appium의 비전은 동일한 접근 방식을 임의의 모든 기기에 적용하는 것입니다. WebDriver가 정의하는 명령어 외에도, 자동화되는 원격 기기에 특화된 특별한 명령어들을 제공합니다. 모바일 테스트 시나리오에서 Android와 iOS 애플리케이션 모두에 대해 동일한 테스트를 작성하고 실행하고자 할 때 이상적입니다.

Appium [문서](https://appium.github.io/appium.io/docs/en/about-appium/intro/?lang=en)에 따르면, Appium은 다음 네 가지 원칙으로 요약되는 철학에 따라 모바일 자동화 요구를 충족하도록 설계되었습니다:

- 앱을 자동화하기 위해 앱을 다시 컴파일하거나 어떤 방식으로든 수정할 필요가 없어야 합니다.
- 테스트를 작성하고 실행하기 위해 특정 언어나 프레임워크에 종속되어서는 안 됩니다.
- 모바일 자동화 프레임워크는 자동화 API에 관해서 바퀴를 재발명해서는 안 됩니다.
- 모바일 자동화 프레임워크는 이름뿐만 아니라 정신과 실천에서도 오픈 소스여야 합니다!

## Chromium {#chromium}

Chromium 프로토콜은 WebDriver 프로토콜 위에 추가 명령어 세트를 제공하며, 이는 [Chromedriver](https://chromedriver.chromium.org/chromedriver-canary) 또는 [Edgedriver](https://developer.microsoft.com/fr-fr/microsoft-edge/tools/webdriver)를 통해 자동화 세션을 실행할 때만 지원됩니다.

## Firefox {#firefox}

Firefox 프로토콜은 WebDriver 프로토콜 위에 추가 명령어 세트를 제공하며, 이는 [Geckodriver](https://github.com/mozilla/geckodriver)를 통해 자동화 세션을 실행할 때만 지원됩니다.

## Sauce Labs {#sauce-labs}

[Sauce Labs](https://saucelabs.com/) 프로토콜은 WebDriver 프로토콜 위에 추가 명령어 세트를 제공하며, 이는 Sauce Labs 클라우드를 사용하여 자동화 세션을 실행할 때만 지원됩니다.

## Selenium Standalone {#selenium-standalone}

[Selenium Standalone](https://www.selenium.dev/documentation/grid/advanced_features/endpoints/) 프로토콜은 WebDriver 프로토콜 위에 추가 명령어 세트를 제공하며, 이는 Selenium Grid를 사용하여 자동화 세션을 실행할 때만 지원됩니다.