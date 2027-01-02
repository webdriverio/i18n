---
id: automationProtocols
title: 자동화 프로토콜
description: "WebDriver Bidi 및 WebDriver 자동화 프로토콜을 이해하고, WebdriverIO가 브라우저와 디바이스를 자동화할 때 사용할 프로토콜을 선택하세요."
---

WebdriverIO를 사용하면 로컬 또는 클라우드에서 E2E 테스트를 실행할 때 여러 자동화 기술 중에서 선택할 수 있습니다. 기본적으로 WebdriverIO는 [WebDriver Bidi](https://w3c.github.io/webdriver-bidi/) 프로토콜을 사용하여 로컬 자동화 세션을 시작하려고 시도합니다.

## WebDriver Bidi 프로토콜 {#webdriver-bidi-protocol}

[WebDriver Bidi](https://w3c.github.io/webdriver-bidi/)는 양방향 통신을 사용하여 브라우저를 자동화하는 자동화 프로토콜입니다. 이는 [WebDriver](https://w3c.github.io/webdriver/) 프로토콜의 후속 프로토콜이며, 다양한 테스트 사용 사례를 위해 훨씬 더 많은 내부 검사(introspection) 기능을 제공합니다.

이 프로토콜은 현재 개발 중이며 향후 새로운 프리미티브가 추가될 수 있습니다. 모든 브라우저 벤더가 이 웹 표준을 구현하기로 약속했으며, 이미 많은 [프리미티브](https://wpt.fyi/results/webdriver/tests/bidi?label=experimental&label=master&aligned)가 브라우저에 적용되었습니다.

## WebDriver 프로토콜 {#webdriver-protocol}

> [WebDriver](https://w3c.github.io/webdriver/)는 사용자 에이전트의 내부 검사와 제어를 가능하게 하는 원격 제어 인터페이스입니다. 이는 프로세스 외부의 프로그램이 웹 브라우저의 동작을 원격으로 지시할 수 있도록 플랫폼 및 언어에 중립적인 와이어 프로토콜을 제공합니다.

WebDriver 프로토콜은 사용자 관점에서 브라우저를 자동화하도록 설계되었습니다. 즉, 사용자가 할 수 있는 모든 것을 브라우저로 할 수 있습니다. 이 프로토콜은 애플리케이션과의 일반적인 상호작용(예: 페이지 이동, 클릭, 요소 상태 읽기)을 추상화하는 명령 집합을 제공합니다. 웹 표준이기 때문에 모든 주요 브라우저 벤더에서 잘 지원되며, [Appium](http://appium.io)을 사용한 모바일 자동화의 기반 프로토콜로도 사용되고 있습니다.

이 자동화 프로토콜을 사용하려면 모든 명령을 변환하여 대상 환경(즉, 브라우저 또는 모바일 앱)에서 실행하는 프록시 서버가 필요합니다.

브라우저 자동화의 경우, 프록시 서버는 일반적으로 브라우저 드라이버입니다. 모든 브라우저에 사용할 수 있는 드라이버가 있습니다:

- Chrome – [ChromeDriver](http://chromedriver.chromium.org/downloads)
- Firefox – [Geckodriver](https://github.com/mozilla/geckodriver/releases)
- Microsoft Edge – [Edge Driver](https://developer.microsoft.com/en-us/microsoft-edge/tools/webdriver/)
- Internet Explorer – [InternetExplorerDriver](https://github.com/SeleniumHQ/selenium/wiki/InternetExplorerDriver)
- Safari – [SafariDriver](https://developer.apple.com/documentation/webkit/testing_with_webdriver_in_safari)

모든 종류의 모바일 자동화를 위해서는 [Appium](http://appium.io)을 설치하고 설정해야 합니다. Appium을 사용하면 동일한 WebdriverIO 설정으로 모바일(iOS/Android) 또는 데스크톱(macOS/Windows) 애플리케이션까지 자동화할 수 있습니다.

또한 클라우드에서 대규모로 자동화 테스트를 실행할 수 있게 해주는 서비스도 많이 있습니다. 이러한 모든 드라이버를 로컬에 설정할 필요 없이, 클라우드에 있는 이러한 서비스(예: [Sauce Labs](https://saucelabs.com))와 통신하고 해당 플랫폼에서 결과를 확인할 수 있습니다. 테스트 스크립트와 자동화 환경 간의 통신은 다음과 같습니다:

```mermaid
flowchart LR
    Script["Test script"] <--> Driver["Browser driver or Appium"]
    Driver <--> Network["Local network or Internet"]
    Network <--> Target["Browser or device"]
```