---
id: base-appium-configuration
title: 기본 Appium 구성
description: "Appium 서비스와 Flutter finder 패키지를 설치하고 WebdriverIO로 Flutter 앱을 테스트하기 위한 기본 Appium 설정을 구성합니다."
---

WebdriverIO는 Appium을 사용하여 모바일 에뮬레이터, 시뮬레이터 및 실제 기기에서 테스트를 실행합니다. `@wdio/appium-service`는 테스트 실행 중 Appium 서버의 라이프사이클을 자동으로 관리합니다.

일반적인 Appium 설정 및 capability 옵션에 대해서는 [Appium Service 문서](https://webdriver.io/docs/appium-service/)를 참조하세요.

## 의존성 설치 {#installing-dependencies}

Flutter 애플리케이션을 테스트하려면 Appium 서비스와 Flutter finder 패키지를 설치하세요:

```bash
npm install --save-dev @wdio/appium-service appium appium-flutter-finder
```

### Appium Flutter Driver 설치 {#installing-the-appium-flutter-driver}

Appium Flutter Driver(`appium-flutter-driver`)는 다음 두 가지 방법 중 하나로 설치할 수 있습니다:

#### 옵션 1: Dev Dependency로 설치 (CI/CD에 권장) {#option-1-as-a-dev-dependency-recommended-for-cicd}

드라이버를 `devDependencies`에 직접 추가하면 추가 설정 단계 없이 모든 팀원과 CI/CD 파이프라인에 드라이버가 자동으로 설치됩니다:

```bash
npm install --save-dev appium-flutter-driver
```

> 필요한 모든 패키지를 하나의 명령어로 함께 설치할 수도 있습니다:
> ```bash
> npm install --save-dev @wdio/appium-service appium appium-flutter-finder appium-flutter-driver
> ```

#### 옵션 2: Appium CLI를 통한 설치 (로컬 설정) {#option-2-via-appium-cli-local-setup}

또는 Appium CLI를 사용하여 로컬 Appium 환경에 드라이버를 설치할 수 있습니다:

```bash
npx appium driver install flutter
```

### 패키지 개요 {#package-overview}

각 패키지는 다음 기능을 제공합니다:
- **`@wdio/appium-service` & `appium`**: 테스트 실행 중 Appium 서버를 시작하고 관리합니다.
- **`appium-flutter-driver`**: Flutter의 테스트 확장(test extension)과의 통신을 담당하는 Appium 드라이버입니다.
- **`appium-flutter-finder`**: Flutter 전용 로케이터 전략(`byValueKey`, `byText`, `byTooltip`)을 제공하는 헬퍼 라이브러리입니다.
```