---
id: mobile
title: 移动端命令
description: 介绍 WebdriverIO 中自定义和增强的移动端命令，帮助简化 Android 和 iOS 上的移动应用及混合应用自动化测试。
---

# WebdriverIO 中自定义和增强的移动端命令简介

测试移动应用和移动 Web 应用有其独特的挑战，尤其是在处理 Android 和 iOS 之间的平台差异时。虽然 Appium 提供了处理这些差异的灵活性，但它通常需要你深入研究复杂的、依赖于平台的文档（[Android](https://appium.github.io/appium-uiautomator2-driver/latest/reference/execute-methods/#gestures)、[iOS](https://appium.github.io/appium-xcuitest-driver/latest/reference/execute-methods/)）和命令。这会使编写测试脚本更加耗时、容易出错，并且难以维护。

为了简化这一过程，WebdriverIO 引入了专为移动 Web 和原生应用测试量身定制的**自定义和增强的移动端命令**。这些命令对底层 Appium API 的复杂细节进行了抽象，使你能够编写简洁、直观且与平台无关的测试脚本。我们专注于易用性，旨在减轻开发 Appium 脚本时的额外负担，让你轻松实现移动应用自动化。

<LiteYouTubeEmbed
    id="tN0LmKgWjPw"
    title="WebdriverIO Tutorials - Enhanced Mobile Commands"
/>

## 为什么需要自定义移动端命令？ {#why-custom-mobile-commands}

### 1. **简化复杂的 API** {#1-simplifying-complex-apis}
某些 Appium 命令（例如手势或元素交互）涉及冗长且复杂的语法。例如，使用原生 Appium API 执行长按操作需要手动构建一个 `action` 链：

```ts
const element = $('~Contacts')

await browser
    .action( 'pointer', { parameters: { pointerType: 'touch' } })
    .move({ origin: element })
    .down()
    .pause(1500)
    .up()
    .perform()
```

使用 WebdriverIO 的自定义命令，只需一行富有表现力的代码即可完成相同的操作：

```ts
await $('~Contacts').longPress();
```

这大大减少了样板代码，使你的脚本更加简洁、易于理解。

### 2. **跨平台抽象** {#2-cross-platform-abstraction}
移动应用通常需要针对特定平台进行处理。例如，原生应用中的滚动在 [Android](https://appium.github.io/appium-uiautomator2-driver/latest/reference/execute-methods/#mobile-scrollgesture) 和 [iOS](https://appium.github.io/appium-xcuitest-driver/latest/reference/execute-methods/#mobile-scroll) 之间存在显著差异。WebdriverIO 通过提供诸如 `scrollIntoView()` 之类的统一命令弥合了这一差距，无论底层实现如何，这些命令都能在各平台上无缝运行。

```ts
await $('~element').scrollIntoView();
```

这种抽象确保了你的测试具有可移植性，无需不断地使用分支或条件逻辑来处理操作系统之间的差异。

### 3. **提高生产力** {#3-increased-productivity}
通过减少理解和实现底层 Appium 命令的需要，WebdriverIO 的移动端命令使你能够专注于测试应用的功能，而不是纠结于特定平台的细微差别。这对于移动自动化经验有限的团队或希望加快开发周期的团队尤其有益。

### 4. **一致性和可维护性** {#4-consistency-and-maintainability}
自定义命令为你的测试脚本带来了统一性。你的团队可以依赖标准化、可复用的命令，而不必为类似的操作采用各不相同的实现。这不仅使代码库更易于维护，还降低了新团队成员的上手门槛。

## 为什么要增强某些移动端命令？ {#why-enhance-certain-mobile-commands}

### 1. 增加灵活性 {#1-adding-flexibility}
某些移动端命令经过增强，提供了默认 Appium API 中所没有的额外选项和参数。例如，WebdriverIO 增加了重试逻辑、超时设置以及按特定条件筛选 webview 的能力，使你能够更好地控制复杂场景。

```ts
// 示例：自定义 webview 检测的重试间隔和超时时间
await driver.getContexts({
  returnDetailedContexts: true,
  androidWebviewConnectionRetryTime: 1000, // 每 1 秒重试一次
  androidWebviewConnectTimeout: 10000,    // 10 秒后超时
});
```

这些选项有助于让自动化脚本适应应用的动态行为，而无需额外的样板代码。

### 2. 提升易用性 {#2-improving-usability}
增强命令对原生 API 中的复杂性和重复模式进行了抽象。它们让你能够用更少的代码行执行更多操作，降低新用户的学习曲线，并使脚本更易于阅读和维护。

```ts
// 示例：按标题切换上下文的增强命令
await driver.switchContext({
  title: 'My Webview Title',
});
```

与默认的 Appium 方法相比，增强命令省去了手动获取可用上下文并进行筛选等额外步骤。

### 3. 标准化行为 {#3-standardizing-behavior}
WebdriverIO 确保增强命令在 Android 和 iOS 等平台上行为一致。这种跨平台抽象最大限度地减少了基于操作系统编写条件分支逻辑的需要，从而使测试脚本更易于维护。

```ts
// 示例：适用于两个平台的统一滚动命令
await $('~element').scrollIntoView();
```

这种标准化简化了代码库，对于在多个平台上进行自动化测试的团队尤其如此。

### 4. 提高可靠性 {#4-increasing-reliability}
通过引入重试机制、智能默认值和详细的错误信息，增强命令降低了测试不稳定的可能性。这些改进确保你的测试能够应对诸如 webview 初始化延迟或应用短暂状态等问题。

```ts
// 示例：具有稳健匹配逻辑的增强型 webview 切换
await driver.switchContext({
  url: /.*my-app\/dashboard/,
  androidWebviewConnectionRetryTime: 500,
  androidWebviewConnectTimeout: 7000,
});
```

这使得测试执行更加可预测，更不容易因环境因素而失败。

### 5. 增强调试能力 {#5-enhancing-debugging-capabilities}
增强命令通常会返回更丰富的元数据，使调试复杂场景（尤其是混合应用中的场景）变得更加容易。例如，getContext 和 getContexts 等命令可以返回有关 webview 的详细信息，包括标题、url 和可见性状态。

```ts
// 示例：获取用于调试的详细元数据
const contexts = await driver.getContexts({ returnDetailedContexts: true });
console.log(contexts);
```

这些元数据有助于更快地识别和解决问题，从而改善整体调试体验。


通过增强移动端命令，WebdriverIO 不仅让自动化变得更加简单，也契合了其为开发者提供强大、可靠且直观易用工具的使命。

## 混合应用 {#hybrid-apps}

混合应用将 Web 内容与原生功能相结合，在自动化过程中需要专门的处理。这类应用使用 webview 在原生应用中渲染 Web 内容。WebdriverIO 提供了增强的方法，帮助你高效地处理混合应用。

### 理解 Webview {#understanding-webviews}
webview 是嵌入在原生应用中的类浏览器组件：

- **Android：** Webview 基于 Chrome/System Webview，可能包含多个页面（类似于浏览器标签页）。这些 webview 需要 ChromeDriver 来实现自动化交互。Appium 可以根据设备上安装的 System WebView 或 Chrome 的版本自动确定所需的 ChromeDriver 版本，并在尚未提供时自动下载。这种方式确保了无缝兼容，并最大限度地减少了手动设置。请参阅 [Appium UIAutomator2 文档](https://appium.github.io/appium-uiautomator2-driver/latest/guides/hybrid/#automatic-discovery)，了解 Appium 如何自动下载正确的 ChromeDriver 版本。
- **iOS：** Webview 由 Safari (WebKit) 驱动，并通过类似 `WEBVIEW_{id}` 的通用 ID 进行标识。

### 混合应用面临的挑战 {#challenges-with-hybrid-apps}
1. 从多个选项中识别出正确的 webview。
2. 获取额外的元数据（例如标题、URL 或包名）以获得更多上下文信息。
3. 处理 Android 和 iOS 之间的平台差异。
4. 在混合应用中可靠地切换到正确的上下文。

### 混合应用的关键命令 {#key-commands-for-hybrid-apps}

#### 1. `getContext` {#1-getcontext}
获取会话的当前上下文。默认情况下，它的行为与 Appium 的 getContext 方法相同，但在启用 `returnDetailedContext` 时可以提供详细的上下文信息。更多信息请参阅 [`getContext`](/docs/api/mobile/getContext)

#### 2. `getContexts` {#2-getcontexts}
返回可用上下文的详细列表，是对 Appium contexts 方法的改进。这使你无需调用额外命令来确定标题、url 或当前活动的 `bundleId|packageName`，就能更轻松地识别出需要交互的正确 webview。更多信息请参阅 [`getContexts`](/docs/api/mobile/getContexts)

#### 3. `switchContext` {#3-switchcontext}
根据名称、标题或 url 切换到特定的 webview。它提供了额外的灵活性，例如使用正则表达式进行匹配。更多信息请参阅 [`switchContext`](/docs/api/mobile/switchContext)

### 混合应用的关键特性 {#key-features-for-hybrid-apps}
1. 详细的元数据：获取全面的详细信息，用于调试和可靠的上下文切换。
2. 跨平台一致性：Android 和 iOS 行为统一，无缝处理各平台特有的问题。
3. 自定义重试逻辑（Android）：调整 webview 检测的重试间隔和超时时间。


:::info 注意事项与限制
- Android 提供额外的元数据，例如 `packageName` 和 `webviewPageId`，而 iOS 则侧重于 `bundleId`。
- 重试逻辑在 Android 上可自定义，但不适用于 iOS。
- 在多种情况下 iOS 可能无法找到 Webview。Appium 为 `appium-xcuitest-driver` 提供了多种额外的 capabilities 来查找 Webview。如果你认为未能找到 Webview，可以尝试设置以下 capabilities 之一：
    - `appium:includeSafariInWebviews`：在原生/webview 应用测试期间，将 Safari Web 上下文添加到可用上下文列表中。如果测试会打开 Safari 并需要与之交互，这将非常有用。默认值为 `false`。
    - `appium:webviewConnectRetries`：放弃检测 webview 页面之前的最大重试次数。每次重试之间的间隔为 500ms，默认为 `10` 次重试。
    - `appium:webviewConnectTimeout`：等待检测到 webview 页面的最长时间（以毫秒为单位）。默认值为 `5000` ms。

有关高级示例和详细信息，请参阅 WebdriverIO 移动端 API 文档。
:::


---

我们不断扩充的命令集体现了我们致力于让移动自动化变得易用且优雅的承诺。无论你是在执行复杂的手势操作，还是在处理原生应用元素，这些命令都契合 WebdriverIO 打造无缝自动化体验的理念。我们不会止步于此——如果你希望看到某项功能，欢迎提供反馈。请随时通过[此链接](https://github.com/webdriverio/webdriverio/issues/new/choose)提交你的需求。