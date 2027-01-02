---
id: introduction
title: 소개
description: "WebdriverIO, Appium 및 Appium Flutter Driver를 사용하여 Android와 iOS에서 Flutter 앱의 엔드 투 엔드 테스트에 대한 개요를 살펴보세요."
---

이 가이드는 **WebdriverIO**와 **Appium**을 사용하여 **Flutter** 애플리케이션의 엔드 투 엔드(E2E) 테스트를 구성하고, 구조화하고, 실행하는 방법을 다룹니다.

WebdriverIO는 WebDriver 및 Appium 프로토콜을 기본적으로 지원하는 Node.js 기반 테스트 프레임워크를 제공하므로, Android와 iOS 모두에서 Flutter 애플리케이션을 자동화할 수 있습니다.

---

### 아키텍처적 과제: Flutter가 다른 이유 {#the-architectural-challenge-why-flutter-is-different}

표준 네이티브 모바일 앱(Android의 Kotlin/Java 또는 iOS의 Swift/Objective-C)을 자동화할 때, Appium 드라이버(Android용 `UiAutomator2`, iOS용 `XCUITest`)는 운영 체제의 네이티브 접근성 트리를 조회하여 애플리케이션을 검사하고 상호 작용하는 접근 지점 역할을 합니다. 이러한 드라이버는 OS 수준의 UI 컴포넌트(버튼, 입력 필드, 레이블)를 읽고 ID, Accessibility ID, XPath와 같은 표준 로케이터 전략을 사용하여 이를 검사 도구와 테스트 스크립트에 노출합니다.

Flutter는 다르게 동작합니다:

Flutter는 운영 체제의 네이티브 UI 컴포넌트를 사용하지 않습니다. 대신 내부에 호스팅된 그래픽 엔진을 통해 렌더링되는 캔버스 위에 UI를 직접 그립니다. 프레임워크가 자체 위젯을 픽셀 단위로 그리는 것입니다.

#### 기존 자동화에 미치는 영향 {#impact-on-traditional-automation}
표준 네이티브 드라이버와 인스펙터에게 Flutter 앱은 종종 하나의 그래픽 표면으로 보입니다. 내부 위젯(버튼이나 텍스트 필드 등)은 기본적으로 OS 접근성 트리에 존재하지 않습니다. 그 결과, 표준 네이티브 로케이터 전략으로는 Flutter 내부 위젯과 직접 상호 작용할 수 없습니다.

---

### WebdriverIO와 Appium이 Flutter를 처리하는 방법 {#how-webdriverio-and-appium-handle-flutter}

WebdriverIO와 Appium은 Flutter의 내부 위젯 트리와 상호 작용하는 데 필요한 도구를 제공하지만, 프로젝트에 적합한 드라이버와 로케이터 확장을 설치하고 구성해야 합니다.

[Appium Flutter Driver](https://github.com/appium/appium-flutter-driver)를 사용하면 Appium이 Flutter의 테스트 확장(`flutter_driver`)에 연결됩니다. 이를 통해 다음과 같은 Flutter 전용 로케이터 전략(Finder)을 사용할 수 있습니다:

* `byValueKey`: Flutter 코드에서 명시적으로 지정한 `Key`로 위젯을 찾습니다.
* `byText`: 화면에 표시되는 텍스트 내용으로 위젯을 찾습니다.
* `byTooltip`: 툴팁 텍스트로 위젯을 찾습니다.

다음 섹션에서는 사전 요구 사항, 환경 설정, 그리고 첫 번째 테스트 스위트 작성 방법을 차례로 안내합니다.