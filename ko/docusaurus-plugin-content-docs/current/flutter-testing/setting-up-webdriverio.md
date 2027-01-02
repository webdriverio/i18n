---
id: setting-up-webdriverio
title: 환경에 WebdriverIO 설정하기
description: "wdio.conf.ts와 Appium capabilities를 구성하여 Android 및 iOS에서 Appium Flutter Driver로 Flutter 앱을 실행합니다."
---

`wdio.conf.ts` 파일은 모든 WebdriverIO 프로젝트의 핵심 구성 파일입니다. 이 파일에서 테스트가 실행될 위치, 사용할 테스트 프레임워크, 그리고 Appium이 Flutter 애플리케이션을 올바르게 초기화하는 데 필요한 `capabilities`를 정의합니다.

:::warning
`appium-flutter-driver`는 기존 네이티브 드라이버(예: `UiAutomator2` 또는 `XCUITest`)와 다르게 동작합니다. 이 드라이버는 사용자 정의 프로토콜을 통해 Flutter의 테스트 확장(`flutter_driver`)과 통신합니다. 이 때문에 표준 네이티브 자동화 명령이 동일하게 동작하지 않을 수 있으며, `appium-flutter-finder` 사용이 반드시 필요할 수도 있습니다.

제한 사항, 지원되는 명령 및 프로토콜 확장을 완전히 이해하려면 해당 도구의 공식 저장소를 참조하세요: [Appium Flutter Driver on GitHub](https://github.com/appium/appium-flutter-driver).
:::

### Capabilities 구성 (Android 및 iOS) {#capabilities-configuration-android--ios}

```typescript
export const config: WebdriverIO.Config = {
    // ... 기타 wdio.conf.ts 구성 (runner, specs 등)
    

    services: [
        ['appium', {
            // WebdriverIO가 Appium 서버의 수명 주기를 관리합니다
            args: {},
            command: 'appium'
        }]
    ],

    capabilities: [
        // ==========================================
        // ANDROID 구성
        // ==========================================
        {
            'platformName': 'Android',
            'appium:automationName': 'Flutter', // Flutter 드라이버의 필수 사용을 설정합니다
            'appium:deviceName': 'Android_Emulator', // 구성된 에뮬레이터 또는 실제 기기의 이름
            // 경로 참고 사항 (아래 운영 체제 관련 참고 사항 참조)
            'appium:app': './build/app/outputs/flutter-apk/app-debug.apk', 
            'appium:autoGrantPermissions': true
        },
        
        // ==========================================
        // IOS 구성 (macOS 필요)
        // ==========================================
        {
            'platformName': 'iOS',
            'appium:automationName': 'Flutter', // Flutter 드라이버의 필수 사용을 설정합니다
            'appium:deviceName': 'iPhone Simulator', // iOS 시뮬레이터 또는 실제 기기의 이름
            'appium:platformVersion': '17.2', // 대상 OS 버전으로 변경하세요
            // 경로 참고 사항 (아래 운영 체제 관련 참고 사항 참조)
            // iOS 시뮬레이터에는 .app을, 실제 iOS 기기에는 .ipa를 사용하세요
            'appium:app': './ios/build/Build/Products/Debug-iphonesimulator/Runner.app',
            'appium:noReset': false
        }
    ],

    // ... 나머지 구성
};
```

### 파일 경로(appium:app)에 관한 중요 참고 사항 {#important-observations-on-file-paths-appium}

`appium:app` 속성에 애플리케이션 바이너리 경로(Android의 경우 `.apk`, iOS의 경우 `.app` 또는 `.ipa`)를 정의할 때는 운영 체제와 대상 환경에 따라 주의가 필요합니다:

- **Windows에서**: 운영 체제가 디렉터리 경로에 백슬래시(`\`)를 사용합니다. Windows에서 `.apk` 파일 경로를 지정할 때는 구성 파일에서 백슬래시를 이스케이프하거나(예: `.\\build\\app\\outputs\\flutter-apk\\app-debug.apk`), Node.js가 올바르게 해석하는 슬래시(`/`)를 일관되게 사용하세요.
- **macOS / Linux에서**: 슬래시(`/`)를 사용하는 표준 경로를 사용합니다. iOS 빌드(시뮬레이터용 `.app` 또는 실제 기기용 `.ipa`)는 macOS 환경에서만 컴파일할 수 있다는 점을 기억하세요.
- **iOS 시뮬레이터 vs 실제 기기**: iOS 시뮬레이터에서 실행할 때는 `.app` 번들을, 실제 iOS 기기에서 실행할 때는 서명된 `.ipa` 패키지를 사용하세요.
- **절대 경로 vs 상대 경로**: 여러 개발 머신과 지속적 통합(CI) 환경 간의 이식성을 보장하려면 프로젝트 루트에서 시작하는 상대 경로(`./` 사용)를 사용하는 것을 적극 권장합니다.