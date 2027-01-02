---
id: writing-tests
title: 编写测试
description: "通过切换到 Flutter 上下文并借助 flutter_driver 扩展与 Widget 交互，为 Flutter 应用编写 WebdriverIO 测试。"
---

本节介绍创建自动化测试场景的实用结构，以及如何使用 WebdriverIO 直接与 Flutter 的内部组件树进行交互。

### 为什么需要切换上下文？ {#why-is-context-switching-necessary}

使用 Appium 启动自动化会话时，驱动程序会首先映射操作系统的原生上下文，即 `NATIVE_APP`。该上下文只能看到包裹应用的原生外壳（例如系统状态栏或 Android/iOS 原生对话框）。

由于 Flutter 在一个隔离的 Canvas 中渲染其用户界面，因此其内部元素在 `NATIVE_APP` 上下文中是不可见的。为了将命令直接发送到 Flutter 的测试扩展（`flutter_driver`），我们必须显式地将自动化焦点切换到 `FLUTTER` 上下文。如果不进行此切换，任何定位 Widget 的尝试都会导致找不到元素的错误。

:::tip 最佳实践：始终在 `beforeEach` 中切换上下文
推荐的最佳实践是在每个测试文件的 `beforeEach` 钩子中加入 `await driver.switchContext('FLUTTER')`。这可以确保每个测试都在 `FLUTTER` 上下文中开始执行，从而避免因先前的测试切换到了 `NATIVE_APP`（例如为了处理操作系统权限对话框）或会话重置了活动上下文而导致的测试不稳定或状态泄漏。
:::

### 为什么需要 `appium-flutter-finder`？ {#why-is-appium-flutter-finder-necessary}

传统的 WebdriverIO 选择器，例如 `$('~selector')` 或 `$('#id')`，是为使用面向 Web 或移动原生界面的策略（例如资源 ID 或 XPath）来定位元素而设计的。

Flutter 管理其自身的内部元素，并使用专有的查找方法（例如 `byValueKey`、`byText`、`byType`）。之所以需要 `appium-flutter-finder` 库，是因为它充当了翻译器的角色：它将这些 Flutter 特有的定位策略转换为序列化格式（Base64/JSON），以便 `appium-flutter-driver` 能够在 Dart 虚拟机（VM）内部解析并执行。

### 实用测试示例 {#practical-test-examples}

我们记录了一些常见场景：使用 `appium-flutter-finder` 定位 Widget，并结合通过 `driver.execute('flutter:<command>')` 执行的扩展命令。

:::info Flutter Driver 扩展命令与查找器
`appium-flutter-driver` 提供了用于与 Flutter 应用交互的专用命令，包括：
- `flutter:waitFor`：等待某个 Widget 变为可见。
- `flutter:waitForAbsent`：等待某个 Widget 消失。
- `flutter:scroll` / `flutter:scrollIntoView` / `flutter:scrollUntilVisible`：处理可滚动视图中的滚动操作。
- `flutter:setTextEntryEmulation`：配置文本输入行为。

有关可用命令、参数和返回类型的完整列表，请参阅 [Appium Flutter Driver 命令文档](https://github.com/appium/appium-flutter-driver#commands)、[Node.js Finder 源代码](https://github.com/appium/appium-flutter-driver/tree/main/finder/nodejs) 以及 [npm 上的 appium-flutter-finder](https://www.npmjs.com/package/appium-flutter-finder)。
:::

### 示例 A — 简单交互（计数器流程） {#example-a--simple-interaction-counter-flow}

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

### 示例 B — 稳定的导航（避免超时） {#example-b--stable-navigation-avoiding-timeouts}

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

### 示例 C — 切换上下文（操作系统原生对话框与权限） {#example-c--switching-contexts-native-os-dialogs--permissions}

```typescript
// native_dialog_context.spec.ts
import find from 'appium-flutter-finder';

describe('Flutter & Native Context Switching Flow', () => {
    beforeEach(async () => {
        await driver.switchContext('FLUTTER');
    });

    it('The user should trigger a native dialog, interact with OS controls, and return to Flutter context.', async () => {
        // 1. 在 FLUTTER 上下文中：点击触发操作系统级权限或警告对话框的 Widget
        const buttonRequestPermission = find.byValueKey('request_permission_button');
        await driver.elementClick(buttonRequestPermission);

        // 2. 切换到 NATIVE_APP 上下文以与操作系统对话框交互
        await driver.switchContext('NATIVE_APP');

        // 使用标准 WebdriverIO 选择器定位并点击原生按钮
        const nativeAllowButton = await $('//*[@text="Allow" or @text="While using the app" or @label="Allow"]');
        await nativeAllowButton.waitForDisplayed();
        await nativeAllowButton.click();

        // 3. 切换回 FLUTTER 上下文，继续验证 Flutter Widget
        await driver.switchContext('FLUTTER');

        const permissionStatusText = find.byValueKey('permission_status_text');
        await driver.execute('flutter:waitFor', permissionStatusText);
        const status = await driver.getElementText(permissionStatusText);
        expect(status).toBe('Permission Granted');
    });
});
```

## 构建与执行流程 {#build-and-execution-flow}

为确保你最近对 Dart 代码和 Key 所做的更改对测试可见，请始终遵循以下步骤：

```bash
flutter build apk -t lib/main_e2e.dart --debug
npx wdio run wdio.conf.ts
```

你可以在以下仓库中查看代码示例：https://github.com/webdriverio/appium-boilerplate