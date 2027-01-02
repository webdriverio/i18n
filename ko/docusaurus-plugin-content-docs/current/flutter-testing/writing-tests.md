---
id: writing-tests
title: 테스트 작성
description: "Flutter 컨텍스트로 전환하고 flutter_driver 확장을 통해 위젯과 상호작용하여 Flutter 앱용 WebdriverIO 테스트를 작성합니다."
---

이 섹션에서는 자동화된 테스트 시나리오를 만들기 위한 실용적인 구조와 WebdriverIO를 사용하여 Flutter의 내부 컴포넌트 트리와 직접 상호작용하는 방법을 다룹니다.

### 컨텍스트 전환이 필요한 이유는 무엇인가요? {#why-is-context-switching-necessary}

Appium으로 자동화 세션을 시작하면, 드라이버는 `NATIVE_APP`이라고 하는 운영 체제의 네이티브 컨텍스트를 매핑하면서 실행을 시작합니다. 이 컨텍스트에서는 애플리케이션을 감싸는 네이티브 셸(예: 시스템 상태 표시줄이나 네이티브 Android/iOS 대화 상자)만 볼 수 있습니다.

Flutter는 격리된 Canvas 내부에서 사용자 인터페이스를 렌더링하기 때문에, 내부 요소는 `NATIVE_APP` 컨텍스트에서 보이지 않습니다. Flutter의 테스트 확장(`flutter_driver`)에 명령을 직접 보내려면 자동화 포커스를 명시적으로 `FLUTTER` 컨텍스트로 전환해야 합니다. 이 전환 없이는 Widget을 찾으려는 모든 시도가 요소를 찾을 수 없다는 오류로 이어집니다.

:::tip 모범 사례: 항상 `beforeEach`에서 컨텍스트 전환하기
모든 테스트 파일의 `beforeEach` 훅에 `await driver.switchContext('FLUTTER')`를 포함하는 것이 권장되는 모범 사례입니다. 이렇게 하면 모든 테스트가 `FLUTTER` 컨텍스트에서 실행을 시작하도록 보장되어, 이전 테스트가 `NATIVE_APP`으로 전환한 경우(예: OS 권한 대화 상자 처리) 또는 세션이 활성 컨텍스트를 재설정한 경우에 발생할 수 있는 불안정성(flakiness)이나 상태 누수를 방지할 수 있습니다.
:::

### `appium-flutter-finder`가 필요한 이유는 무엇인가요? {#why-is-appium-flutter-finder-necessary}

`$('~selector')`나 `$('#id')`와 같은 기존 WebdriverIO 선택자는 웹 또는 모바일 네이티브 인터페이스를 위한 전략(예: 리소스 ID 또는 XPath)을 사용하여 요소를 찾도록 설계되었습니다.

Flutter는 자체 내부 요소를 관리하며 고유한 검색 방식(예: `byValueKey`, `byText`, `byType`)을 사용합니다. `appium-flutter-finder` 라이브러리는 일종의 번역기 역할을 하기 때문에 필요합니다. 이 라이브러리는 Flutter 전용 로케이터 전략을 `appium-flutter-driver`가 해석하여 Dart 가상 머신(VM) 내부에서 실행할 수 있는 직렬화된 형식(Base64/JSON)으로 제공합니다.

### 실용적인 테스트 예제 {#practical-test-examples}

`appium-flutter-finder`를 사용하여 위젯을 찾고, `driver.execute('flutter:<command>')`를 통해 실행되는 확장 명령을 직접 조합하는 일반적인 시나리오를 문서화합니다.

:::info Flutter Driver 확장 명령 및 Finder
`appium-flutter-driver`는 Flutter 애플리케이션과 상호작용하기 위한 다음과 같은 특수 명령을 제공합니다:
- `flutter:waitFor`: 위젯이 표시될 때까지 기다립니다.
- `flutter:waitForAbsent`: 위젯이 사라질 때까지 기다립니다.
- `flutter:scroll` / `flutter:scrollIntoView` / `flutter:scrollUntilVisible`: 스크롤 가능한 뷰 내에서 스크롤을 처리합니다.
- `flutter:setTextEntryEmulation`: 텍스트 입력 동작을 구성합니다.

사용 가능한 명령, 매개변수 및 반환 타입의 전체 목록은 [Appium Flutter Driver 명령 문서](https://github.com/appium/appium-flutter-driver#commands), [Node.js Finder 소스 코드](https://github.com/appium/appium-flutter-driver/tree/main/finder/nodejs), 그리고 [npm의 appium-flutter-finder](https://www.npmjs.com/package/appium-flutter-finder)를 참조하세요.
:::

### 예제 A — 간단한 상호작용 (카운터 흐름) {#example-a--simple-interaction-counter-flow}

```typescript
// counter.spec.ts
import find from 'appium-flutter-finder';

describe('Flutter Counter Flow', () => {

    beforeEach(async () => {
        await driver.switchContext('FLUTTER');
    });

    it('The counter should be successfully incremented by clicking the button.', async () => {
        const incrementButton = find.byTooltip('Increment');
        const counterText = find.byValueKey('counter_text');

        const initialValue = await driver.getElementText(counterText);
        expect(initialValue).toBe('0');

        await driver.elementClick(incrementButton);

        const finalValue = await driver.getElementText(counterText);
        expect(finalValue).toBe('1');
    });
});
```

### 예제 B — 안정적인 탐색 (타임아웃 방지) {#example-b--stable-navigation-avoiding-timeouts}

```typescript
// redirects.spec.ts
import find from 'appium-flutter-finder';

describe('Flutter Redirects Flow', () => {

    beforeEach(async () => {
        await driver.switchContext('FLUTTER');
    });

    it('The user should be able to navigate between the Redirect Example views and back to the first view.', async () => {
        const buttonGoToRedirectExampleTwoView = find.byValueKey('redirect_example_two_button');
        await driver.elementClick(buttonGoToRedirectExampleTwoView);

        const redirectExampleTwoBody = find.byValueKey('redirect_example_two_body');
        await driver.execute('flutter:waitFor', redirectExampleTwoBody);
        const textRedirectExampleTwoBody = await driver.getElementText(redirectExampleTwoBody);
        expect(textRedirectExampleTwoBody).toBe('This is the Redirect Example Two View');

        const buttonGoBackToRedirectExampleView = find.byValueKey('redirect_example_two_back_button');
        await driver.elementClick(buttonGoBackToRedirectExampleView);

        const redirectExampleBody = find.byValueKey('redirect_example_body');
        await driver.execute('flutter:waitFor', redirectExampleBody);
        const textRedirectExampleBody = await driver.getElementText(redirectExampleBody);
        expect(textRedirectExampleBody).toBe('This is the Redirect Example View');
    });
});
```

### 예제 C — 컨텍스트 전환 (네이티브 OS 대화 상자 및 권한) {#example-c--switching-contexts-native-os-dialogs--permissions}

```typescript
// native_dialog_context.spec.ts
import find from 'appium-flutter-finder';

describe('Flutter & Native Context Switching Flow', () => {
    beforeEach(async () => {
        await driver.switchContext('FLUTTER');
    });

    it('The user should trigger a native dialog, interact with OS controls, and return to Flutter context.', async () => {
        // 1. FLUTTER 컨텍스트에서: OS 수준의 권한 또는 알림 대화 상자를 트리거하는 위젯 클릭
        const buttonRequestPermission = find.byValueKey('request_permission_button');
        await driver.elementClick(buttonRequestPermission);

        // 2. OS 대화 상자와 상호작용하기 위해 NATIVE_APP 컨텍스트로 전환
        await driver.switchContext('NATIVE_APP');

        // 표준 WebdriverIO 선택자를 사용하여 네이티브 버튼을 찾아 클릭
        const nativeAllowButton = await $('//*[@text="Allow" or @text="While using the app" or @label="Allow"]');
        await nativeAllowButton.waitForDisplayed();
        await nativeAllowButton.click();

        // 3. Flutter 위젯 검증을 계속하기 위해 FLUTTER 컨텍스트로 다시 전환
        await driver.switchContext('FLUTTER');

        const permissionStatusText = find.byValueKey('permission_status_text');
        await driver.execute('flutter:waitFor', permissionStatusText);
        const status = await driver.getElementText(permissionStatusText);
        expect(status).toBe('Permission Granted');
    });
});
```

## 빌드 및 실행 흐름 {#build-and-execution-flow}

최근의 Dart 코드 및 Key 변경 사항이 테스트에 반영되도록 하려면 항상 다음 단계를 따르세요:

```bash
flutter build apk -t lib/main_e2e.dart --debug
npx wdio run wdio.conf.ts
```

코드 예제는 다음 저장소에서 확인할 수 있습니다: https://github.com/webdriverio/appium-boilerplate