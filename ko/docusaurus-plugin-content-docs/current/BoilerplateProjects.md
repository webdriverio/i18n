---
id: boilerplates
title: 보일러플레이트 프로젝트
description: "Mocha, Jasmine, Cucumber, Electron 및 모바일 설정을 사용하는 WebdriverIO 커뮤니티 보일러플레이트 프로젝트를 살펴보고 자신만의 테스트 스위트를 시작하세요."
---

시간이 지나면서 우리 커뮤니티는 여러분이 자신만의 테스트 스위트를 설정할 때 영감을 얻을 수 있는 여러 프로젝트를 개발했습니다.

# v9 보일러플레이트 프로젝트

## [webdriverio/cucumber-boilerplate](https://github.com/webdriverio/cucumber-boilerplate) {#webdriveriocucumber-boilerplate}

Cucumber 테스트 스위트를 위한 공식 보일러플레이트입니다. 150개 이상의 미리 정의된 스텝 정의를 만들어 두었으므로, 프로젝트에서 바로 피처 파일 작성을 시작할 수 있습니다.

- 프레임워크:
    - Cucumber
    - WebdriverIO
- 기능:
    - 필요한 거의 모든 것을 다루는 150개 이상의 미리 정의된 스텝
    - WebdriverIO의 멀티리모트 기능 통합
    - 자체 데모 앱

## [webdriverio/jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate) {#webdriveriojasmine-boilerplate}
Babel 기능과 페이지 객체 패턴을 사용하여 Jasmine으로 WebdriverIO 테스트를 실행하는 보일러플레이트 프로젝트입니다.

- 프레임워크
    - WebdriverIO
    - Jasmine
- 기능
    - 페이지 객체 패턴
    - Sauce Labs 통합

## [webdriverio/electron-boilerplate](https://github.com/webdriverio/electron-boilerplate) {#webdriverioelectron-boilerplate}
최소한의 Electron 애플리케이션에서 WebdriverIO 테스트를 실행하는 보일러플레이트 프로젝트입니다.

- 프레임워크
    - WebdriverIO
    - Mocha
- 기능
    - Electron API 모킹

## [syamphaneendra/webdriverio9-boilerplate](https://github.com/syamphaneendra/webdriverio9-boilerplate) {#syamphaneendrawebdriverio9-boilerplate}

이 보일러플레이트 프로젝트는 페이지 객체 모델 패턴을 따르며, Android 및 iOS 플랫폼을 위해 Cucumber, TypeScript, Appium을 사용한 WebdriverIO 9 모바일 테스트를 포함합니다. 포괄적인 로깅, 리포팅, 모바일 제스처, 앱에서 웹으로의 탐색, CI/CD 통합 기능을 제공합니다.

- 프레임워크:
    - WebdriverIO v9
    - Cucumber v9
    - Appium v2.5
    - TypeScript v5

- 기능:
    - 멀티 플랫폼 지원
      - Android (UiAutomator2)
      - iOS (XCUITest)
    - 모바일 제스처
      - 스크롤
      - 스와이프
      - 길게 누르기
      - 키보드 숨기기
    - 앱에서 웹으로의 탐색
      - 컨텍스트 전환
      - WebView 지원
      - 브라우저 자동화 (Chrome/Safari)
    - 새로운 앱 상태
      - 시나리오 간 자동 앱 초기화
      - 설정 가능한 초기화 동작 (noReset, fullReset)
    - 디바이스 구성
      - 중앙 집중식 디바이스 관리
      - 손쉬운 플랫폼 전환
    - JavaScript / TypeScript용 디렉터리 구조 예시. 아래는 JS 버전이며, TS 버전도 동일한 구조를 가집니다.

## [amiya-pattnaik/wdio-testgen-from-gherkin-js](https://github.com/amiya-pattnaik/wdio-testgen-from-gherkin-js) {#amiya-pattnaikwdio-testgen-from-gherkin-js}
## [amiya-pattnaik/wdio-testgen-from-gherkin-ts](https://github.com/amiya-pattnaik/wdio-testgen-from-gherkin-ts) {#amiya-pattnaikwdio-testgen-from-gherkin-ts}
Gherkin .feature 파일로부터 WebdriverIO 페이지 객체 클래스와 Mocha 테스트 스펙을 자동으로 생성하여 수작업을 줄이고, 일관성을 높이며, QA 자동화 속도를 향상시킵니다. 이 프로젝트는 webdriver.io와 호환되는 코드를 생성할 뿐만 아니라 webdriver.io의 모든 기능을 향상시킵니다. JavaScript 사용자용과 TypeScript 사용자용 두 가지 버전을 만들었으며, 두 프로젝트 모두 동일한 방식으로 작동합니다.

***작동 방식***
- 이 프로세스는 두 단계의 자동화를 따릅니다:
- 1단계: Gherkin에서 stepMap으로 (stepMap.json 파일 생성)
  - stepMap.json 파일 생성:
    - Gherkin 문법으로 작성된 .feature 파일을 파싱합니다.
    - 시나리오와 스텝을 추출합니다.
    - 다음을 포함하는 구조화된 .stepMap.json 파일을 생성합니다:
      - 수행할 action (예: click, setText, assertVisible)
      - 논리적 매핑을 위한 selectorName
      - DOM 요소를 위한 selector
      - 값 또는 어설션을 위한 note
- 2단계: stepMap에서 코드로 (WebdriverIO 코드 생성).
  stepMap.json을 사용하여 다음을 생성합니다:
  - 공유 메서드와 browser.url() 설정이 포함된 기본 page.js 클래스를 생성합니다.
  - test/pageobjects/ 내부에 피처별로 WebdriverIO 호환 페이지 객체 모델(POM) 클래스를 생성합니다.
  - Mocha 기반 테스트 스펙을 생성합니다.
- JavaScript / TypeScript용 디렉터리 구조 예시. 아래는 JS 버전이며, TS 버전도 동일한 구조를 가집니다.
```
project-root/
├── features/                   # Gherkin .feature 파일 (사용자 입력 / 소스 파일)
├── stepMaps/                   # 자동 생성된 .stepMap.json 파일
├── test/
│   ├── pageobjects/            # 자동 생성된 WebdriverIO 테스트 페이지 객체 모델 클래스
│   └── specs/                  # 자동 생성된 Mocha 테스트 스펙
├── src/
│   ├── cli.js                  # 메인 CLI 로직
│   ├── generateStepsMap.js     # 피처-stepMap 생성기
│   ├── generateTestsFromMap.js # stepMap-페이지/스펙 생성기
│   ├── utils.js                # 헬퍼 메서드
│   └── config.js               # 경로, 대체 셀렉터, 별칭
│   └── __tests__/              # 단위 테스트 (Vitest)
├── testgen.js                  # CLI 진입점
│── wdio.config.js              # WebdriverIO 구성
├── package.json                # 스크립트 및 의존성
├── selector-aliases.json       # 기본 셀렉터를 재정의하는 선택적 사용자 정의 셀렉터
```
---
# v8 보일러플레이트 프로젝트

## [amiya-pattnaik/webdriverIO-with-cucumberBDD](https://github.com/amiya-pattnaik/webdriverIO-with-cucumberBDD) {#amiya-pattnaikwebdriverio-with-cucumberbdd}

- 프레임워크: WDIO-V8과 Cucumber (V8x).
- 기능:
    - ES6 /ES7 스타일의 클래스 기반 접근 방식과 TypeScript를 지원하는 페이지 객체 모델
    - 한 번에 둘 이상의 셀렉터로 요소를 조회하는 멀티 셀렉터 옵션 예시
    - Chrome과 Firefox를 사용한 멀티 브라우저 및 헤드리스 브라우저 실행 예시
    - BrowserStack, Sauce Labs, TestMu AI (이전 명칭 LambdaTest)와의 클라우드 테스팅 통합
    - 외부 데이터 소스에서 테스트 데이터를 쉽게 관리하기 위한 MS-Excel 데이터 읽기/쓰기 예시
    - 모든 RDBMS(Oracle, MySql, TeraData, Vertica 등)에 대한 데이터베이스 지원, E2E 테스트를 위한 쿼리 실행 / 결과 세트 가져오기 등의 예시
    - 다중 리포팅(Spec, Xunit/Junit, Allure, JSON) 및 웹 서버에서 Allure와 Xunit/Junit 리포트 호스팅
    - 데모 앱 https://search.yahoo.com/ 및 http://the-internet.herokuapp.com 을 사용한 예시
    - BrowserStack, Sauce Labs, TestMu AI (이전 명칭 LambdaTest) 및 Appium 전용 `.config` 파일(모바일 디바이스에서 재생용). 로컬 머신에서 iOS 및 Android용 원클릭 Appium 설정은 [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX)를 참고하세요.

## [amiya-pattnaik/webdriverIO-with-mochaBDD](https://github.com/amiya-pattnaik/webdriverIO-with-mochaBDD) {#amiya-pattnaikwebdriverio-with-mochabdd}

- 프레임워크: WDIO-V8과 Mocha (V10x).
- 기능:
    -  ES6 /ES7 스타일의 클래스 기반 접근 방식과 TypeScript를 지원하는 페이지 객체 모델
    -  데모 앱 https://search.yahoo.com 및 http://the-internet.herokuapp.com 을 사용한 예시
    -  Chrome과 Firefox를 사용한 멀티 브라우저 및 헤드리스 브라우저 실행 예시
    -  BrowserStack, Sauce Labs, TestMu AI (이전 명칭 LambdaTest)와의 클라우드 테스팅 통합
    -  다중 리포팅(Spec, Xunit/Junit, Allure, JSON) 및 웹 서버에서 Allure와 Xunit/Junit 리포트 호스팅
    -  외부 데이터 소스에서 테스트 데이터를 쉽게 관리하기 위한 MS-Excel 데이터 읽기/쓰기 예시
    -  모든 RDBMS(Oracle, MySql, TeraData, Vertica 등)에 대한 DB 연결, E2E 테스트를 위한 쿼리 실행 / 결과 세트 가져오기 등의 예시
    -  BrowserStack, Sauce Labs, TestMu AI (이전 명칭 LambdaTest) 및 Appium 전용 `.config` 파일(모바일 디바이스에서 재생용). 로컬 머신에서 iOS 및 Android용 원클릭 Appium 설정은 [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX)를 참고하세요.

## [amiya-pattnaik/webdriverIO-with-jasmineBDD](https://github.com/amiya-pattnaik/webdriverIO-with-jasmineBDD) {#amiya-pattnaikwebdriverio-with-jasminebdd}

- 프레임워크: WDIO-V8과 Jasmine (V4x).
- 기능:
    -  ES6 /ES7 스타일의 클래스 기반 접근 방식과 TypeScript를 지원하는 페이지 객체 모델
    -  데모 앱 https://search.yahoo.com 및 http://the-internet.herokuapp.com 을 사용한 예시
    -  Chrome과 Firefox를 사용한 멀티 브라우저 및 헤드리스 브라우저 실행 예시
    -  BrowserStack, Sauce Labs, TestMu AI (이전 명칭 LambdaTest)와의 클라우드 테스팅 통합
    -  다중 리포팅(Spec, Xunit/Junit, Allure, JSON) 및 웹 서버에서 Allure와 Xunit/Junit 리포트 호스팅
    -  외부 데이터 소스에서 테스트 데이터를 쉽게 관리하기 위한 MS-Excel 데이터 읽기/쓰기 예시
    -  모든 RDBMS(Oracle, MySql, TeraData, Vertica 등)에 대한 DB 연결, E2E 테스트를 위한 쿼리 실행 / 결과 세트 가져오기 등의 예시
    -  BrowserStack, Sauce Labs, TestMu AI (이전 명칭 LambdaTest) 및 Appium 전용 `.config` 파일(모바일 디바이스에서 재생용). 로컬 머신에서 iOS 및 Android용 원클릭 Appium 설정은 [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX)를 참고하세요.

## [syamphaneendra/webdriverio-web-mobile-boilerplate](https://github.com/syamphaneendra/webdriverio-web-mobile-boilerplate) {#syamphaneendrawebdriverio-web-mobile-boilerplate}

이 보일러플레이트 프로젝트는 페이지 객체 패턴을 따르며, cucumber와 typescript를 사용한 WebdriverIO 8 테스트를 포함합니다.

- 프레임워크:
    - WebdriverIO v8
    - Cucumber v8

- 기능:
    - Typescript v5
    - 페이지 객체 패턴
    - Prettier
    - 멀티 브라우저 지원
      - Chrome
      - Firefox
      - Edge
      - Safari
      - Standalone
    - 크로스 브라우저 병렬 실행
    - Appium
    - BrowserStack 및 Sauce Labs와의 클라우드 테스팅 통합
    - Docker 서비스
    - 데이터 공유 서비스
    - 서비스별 별도 구성 파일
    - 테스트 데이터 관리 및 사용자 유형별 읽기
    - 리포팅
      - Dot
      - Spec
      - 실패 스크린샷이 포함된 Multiple cucumber html 리포트
    - Gitlab 저장소용 Gitlab 파이프라인
    - Github 저장소용 Github actions
    - Docker 허브 설정을 위한 Docker compose
    - AXE를 사용한 접근성 테스트
    - Applitools를 사용한 비주얼 테스트
    - 로그 메커니즘


## [klassijs/klassi-js (cucumber-template)](https://github.com/klassijs/klassi-example-test-suite.git) {#klassijsklassi-js-cucumber-template}

- 프레임워크
    - WebdriverIO (v8)
    - Cucumber (v8)

- 기능
    - cucumber로 작성된 샘플 테스트 시나리오 포함
    - 실패 시 비디오가 포함된 cucumber html 리포트 통합
    - TestMu AI (이전 명칭 LambdaTest) 및 CircleCI 서비스 통합
    - 비주얼, 접근성 및 API 테스트 통합
    - 이메일 기능 통합
    - 테스트 리포트 저장 및 조회를 위한 s3 버킷 통합

## [serenity-js/serenity-js-mocha-webdriverio-template/](https://github.com/serenity-js/serenity-js-mocha-webdriverio-template/) {#serenity-jsserenity-js-mocha-webdriverio-template}

최신 WebdriverIO, Mocha, Serenity/JS를 사용하여 웹 애플리케이션의 인수 테스트를 시작할 수 있도록 돕는 [Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) 템플릿 프로젝트입니다.

- 프레임워크
    - WebdriverIO (v8)
    - Mocha (v10)
    - Serenity/JS (v3)
    - Serenity BDD 리포팅

- 기능
    - [Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
    - 테스트 실패 시 자동 스크린샷, 리포트에 포함
    - [GitHub Actions](https://github.com/serenity-js/serenity-js-mocha-webdriverio-template/blob/main/.github/workflows/main.yml)를 사용한 지속적 통합(CI) 설정
    - GitHub Pages에 게시된 [데모 Serenity BDD 리포트](https://serenity-js.github.io/serenity-js-mocha-webdriverio-template/)
    - TypeScript
    - ESLint

## [serenity-js/serenity-js-cucumber-webdriverio-template/](https://github.com/serenity-js/serenity-js-cucumber-webdriverio-template/) {#serenity-jsserenity-js-cucumber-webdriverio-template}

최신 WebdriverIO, Cucumber, Serenity/JS를 사용하여 웹 애플리케이션의 인수 테스트를 시작할 수 있도록 돕는 [Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) 템플릿 프로젝트입니다.

- 프레임워크
    - WebdriverIO (v8)
    - Cucumber (v9)
    - Serenity/JS (v3)
    - Serenity BDD 리포팅

- 기능
    - [Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
    - 테스트 실패 시 자동 스크린샷, 리포트에 포함
    - [GitHub Actions](https://github.com/serenity-js/serenity-js-cucumber-webdriverio-template/blob/main/.github/workflows/main.yml)를 사용한 지속적 통합(CI) 설정
    - GitHub Pages에 게시된 [데모 Serenity BDD 리포트](https://serenity-js.github.io/serenity-js-mocha-webdriverio-template/)
    - TypeScript
    - ESLint

## [Muralijc/wdio-headspin-boilerplate](https://github.com/Muralijc/Wdio-Headspin-boilerplate/) {#muralijcwdio-headspin-boilerplate}
Cucumber 기능과 페이지 객체 패턴을 사용하여 Headspin Cloud(https://www.headspin.io/)에서 WebdriverIO 테스트를 실행하는 보일러플레이트 프로젝트입니다.
- 프레임워크
    - WebdriverIO (v8)
    - Cucumber (v8)

- 기능
    - [Headspin](https://www.headspin.io/)과의 클라우드 통합
    - 페이지 객체 모델 지원
    - 선언적 스타일의 BDD로 작성된 샘플 시나리오 포함
    - cucumber html 리포트 통합

# v7 보일러플레이트 프로젝트
---

## [webdriverio/appium-boilerplate](https://github.com/webdriverio/appium-boilerplate/) {#webdriverioappium-boilerplate}

다음 대상에 대해 WebdriverIO로 Appium 테스트를 실행하는 보일러플레이트 프로젝트입니다:

- iOS/Android 네이티브 앱
- iOS/Android 하이브리드 앱
- Android Chrome 및 iOS Safari 브라우저

이 보일러플레이트에는 다음이 포함됩니다:

- 프레임워크: Mocha
- 기능:
    - 다음에 대한 구성:
        - iOS 및 Android 앱
        - iOS 및 Android 브라우저
    - 다음에 대한 헬퍼:
        - WebView
        - 제스처
        - 네이티브 알림
        - 피커
     - 다음에 대한 테스트 예시:
        - WebView
        - 로그인
        - 폼
        - 스와이프
        - 브라우저

## [serhatbolsu/webdriverio-mocha-uiautomation-boiler](https://github.com/serhatbolsu/webdriverio-mocha-uiautomation-boiler) {#serhatbolsuwebdriverio-mocha-uiautomation-boiler}
Mocha, PageObject를 사용한 WebdriverIO v6 기반 ATDD 웹 테스트

- 프레임워크
  - WebdriverIO (v7)
  - Mocha
- 기능
  - [페이지 객체](pageobjects) 모델
  - [Sauce Service](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sauce-service/README.md)를 통한 Sauce Labs 통합
  - Allure 리포트
  - 실패한 테스트에 대한 자동 스크린샷 캡처
  - CircleCI 예시
  - ESLint

## [WarleyGabriel/demo-webdriverio-mocha](https://github.com/WarleyGabriel/demo-webdriverio-mocha) {#warleygabrieldemo-webdriverio-mocha}

Mocha로 E2E 테스트를 실행하는 보일러플레이트 프로젝트입니다.

- 프레임워크:
    - WebdriverIO (v7)
    - Mocha
- 기능:
    -   TypeScript
    -   [Expect-webdriverio](https://github.com/webdriverio/expect-webdriverio)
    -   [비주얼 회귀 테스트](https://github.com/wswebcreation/wdio-image-comparison-service)
    -   페이지 객체 패턴
    -   [Commit lint](https://github.com/conventional-changelog/commitlint) 및 [Commitizen](https://github.com/commitizen/cz-cli#making-your-repo-commitizen-friendly)
    -   ESlint
    -   Prettier
    -   Husky
    -   Github Actions 예시
    -   Allure 리포트 (실패 시 스크린샷)

## [17thSep/WebdriverIO_Master](https://github.com/17thSep/WebdriverIO_Master) {#17thsepwebdriverio_master}

다음에 대해 **WebdriverIO v7** 테스트를 실행하는 보일러플레이트 프로젝트입니다:

[Cucumber 프레임워크에서 TypeScript를 사용한 WDIO 7 스크립트](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Cucumber)
[Mocha 프레임워크에서 TypeScript를 사용한 WDIO 7 스크립트](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Mocha)
[Docker에서 WDIO 7 스크립트 실행](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Docker)
[네트워크 로그](https://github.com/17thSep/MonitorNetworkLogs/)

다음을 위한 보일러플레이트 프로젝트:

- 네트워크 로그 캡처
- 모든 GET/POST 호출 또는 특정 REST API 캡처
- 요청 파라미터 검증
- 응답 파라미터 검증
- 모든 응답을 별도 파일에 저장

## [Arjun-Ar91/Wdio7-appium-cucumber](https://github.com/Arjun-Ar91/Wdio7-appium-cucumber.git) {#arjun-ar91wdio7-appium-cucumber}

페이지 객체 패턴과 함께 cucumber v7 및 wdio v7을 사용하여 네이티브 및 모바일 브라우저용 appium 테스트를 실행하는 보일러플레이트 프로젝트입니다.

- 프레임워크
    - WebdriverIO v7
    - Cucumber v7
    - Appium

- 기능
    - 네이티브 Android 및 iOS 앱
    - Android Chrome 브라우저
    - iOS Safari 브라우저
    - 페이지 객체 모델
    - cucumber로 작성된 샘플 테스트 시나리오 포함
    - multiple cucumber html 리포트 통합

## [praveendvd/webdriverIODockerBoilerplate/](https://github.com/praveendvd/webdriverIODockerBoilerplate) {#praveendvdwebdriveriodockerboilerplate}

최신 WebdriverIO와 Cucumber 프레임워크를 사용하여 웹 애플리케이션에서 webdriverio 테스트를 실행하는 방법을 보여주는 템플릿 프로젝트입니다. 이 프로젝트는 docker에서 WebdriverIO 테스트를 실행하는 방법을 이해하는 데 사용할 수 있는 기본 이미지 역할을 하도록 만들어졌습니다.

이 프로젝트에는 다음이 포함됩니다:

- DockerFile
- cucumber 프로젝트

자세한 내용: [Medium 블로그](https://praveendavidmathew.medium.com/running-webdriverio-in-wsl2-windows-91d3a0dc7746)

## [praveendvd/WebdriverIO_electronAppAutomation_boilerplate/](https://github.com/praveendvd/WebdriverIO_electronAppAutomation_boilerplate) {#praveendvdwebdriverio_electronappautomation_boilerplate}

WebdriverIO를 사용하여 electronJS 테스트를 실행하는 방법을 보여주는 템플릿 프로젝트입니다. 이 프로젝트는 WebdriverIO electronJS 테스트를 실행하는 방법을 이해하는 데 사용할 수 있는 기본 이미지 역할을 하도록 만들어졌습니다.

이 프로젝트에는 다음이 포함됩니다:

- 샘플 electronjs 앱
- 샘플 cucumber 테스트 스크립트

자세한 내용: [Medium 블로그](https://praveendavidmathew.medium.com/first-step-into-automation-of-electronjs-applications-ef89b7423ddd)

## [praveendvd/webdriverIO_winappdriver_boilerplate/](https://github.com/praveendvd/webdriverIO_winappdriver_boilerplate) {#praveendvdwebdriverio_winappdriver_boilerplate}

winappdriver와 WebdriverIO를 사용하여 Windows 애플리케이션을 자동화하는 방법을 보여주는 템플릿 프로젝트입니다. 이 프로젝트는 winappdriver와 WebdriverIO 테스트를 실행하는 방법을 이해하는 데 사용할 수 있는 기본 이미지 역할을 하도록 만들어졌습니다.

자세한 내용: [Medium 블로그](https://praveendavidmathew.medium.com/winappdriver-first-step-into-windows-app-test-automation-using-webdriverio-and-winappdriver-46320d89570b)

## [praveendvd/appium-chromedriver-multiremote-wdio-boilerplate/](https://github.com/praveendvd/appium-chromedriver-multiremote-wdio-boilerplate) {#praveendvdappium-chromedriver-multiremote-wdio-boilerplate}


최신 WebdriverIO와 Jasmine 프레임워크로 webdriverio 멀티리모트 기능을 실행하는 방법을 보여주는 템플릿 프로젝트입니다. 이 프로젝트는 docker에서 WebdriverIO 테스트를 실행하는 방법을 이해하는 데 사용할 수 있는 기본 이미지 역할을 하도록 만들어졌습니다.

이 프로젝트는 다음을 사용합니다:
     - chromedriver
     - jasmine
     - appium

## [webdriverio-roku-appium-boilerplate](https://github.com/AntonKostenko/webdriverIO-roku-appium) {#webdriverio-roku-appium-boilerplate}

페이지 객체 패턴과 함께 mocha를 사용하여 실제 Roku 디바이스에서 appium 테스트를 실행하는 템플릿 프로젝트입니다.

- 프레임워크
    - WebdriverIO Async v7
    - Appium 3.0
    - Mocha v7
    - Allure 리포팅

- 기능
    - 페이지 객체 모델
    - Typescript
    - 실패 시 스크린샷
    - 샘플 Roku 채널을 사용한 예시 테스트

## [krishnapollu/wdio-cucumber-poc](https://github.com/krishnapollu/wdio-cucumber-poc) {#krishnapolluwdio-cucumber-poc}

E2E 멀티리모트 Cucumber 테스트와 데이터 기반 Mocha 테스트를 위한 PoC 프로젝트입니다.

- 프레임워크:
    - Cucumber (v8)
    - WebdriverIO (v8)
    - Mocha (v8)

- 기능:
    - Cucumber 기반 E2E 테스트
    - Mocha 기반 데이터 기반 테스트
    - 웹 전용 테스트 - 로컬 및 클라우드 플랫폼
    - 모바일 전용 테스트 - 로컬 및 원격 클라우드 에뮬레이터(또는 디바이스)
    - 웹 + 모바일 테스트 - 멀티리모트 - 로컬 및 클라우드 플랫폼
    - Allure를 포함한 다중 리포트 통합
    - 테스트 실행 후 (실시간으로 생성된) 데이터를 파일에 기록할 수 있도록 테스트 데이터(JSON / XLSX)를 전역으로 처리
    - 테스트를 실행하고 allure 리포트를 업로드하는 Github 워크플로

## [Rondleysg/wdio-multiremote-appium-chromedriver-boilerplate](https://github.com/Rondleysg/wdio-multiremote-appium-chromedriver-boilerplate) {#rondleysgwdio-multiremote-appium-chromedriver-boilerplate}

최신 WebdriverIO에서 appium과 chromedriver 서비스를 사용하여 webdriverio 멀티리모트를 실행하는 방법을 보여주는 보일러플레이트 프로젝트입니다.

- 프레임워크
  - WebdriverIO (v9)
  - Appium (v2)
  - Mocha

- 기능
  - [페이지 객체](pageobjects) 모델
  - Typescript
  - 웹 + 모바일 테스트 - 멀티리모트
  - 네이티브 Android 및 iOS 앱
  - Appium
  - Chromedriver
  - ESLint
  - http://the-internet.herokuapp.com 및 [WebdriverIO 네이티브 데모 앱](https://github.com/webdriverio/native-demo-app)에서의 로그인 테스트 예시