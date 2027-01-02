---
id: allure
title: Allure 集成
description: "自动将 DevTools 追踪模式产物（如 trace zip、截图和视频）附加到 Allure 报告中。"
---

追踪模式产物——trace zip 以及每个测试的单独截图和视频——会自动附加到 Allure 报告中，因此你可以直接从报告中打开它们。有关如何启用追踪模式并生成这些产物，请参阅[追踪模式](/docs/devtools/wdio/trace-mode)。

当存在 Allure reporter 时，追踪模式产物会自动附加到 Allure 报告中——无需额外配置：

- **`traceGranularity: 'test'`** — 每个测试的 `trace.zip`（`application/zip`，一个可在 `show-trace` 中打开的下载文件）、`screenshot`（`image/png`，内联显示）和 `video`（`video/webm`，内联显示）会附加到该测试的卡片上。如需按测试生成 Allure 报告，应使用此粒度。编码每个测试的 `video` 需要 `PATH` 中存在 `ffmpeg`。
- **`traceGranularity: 'session'` / `'spec'`** — 跨越整个 session/spec 的追踪会写入磁盘并列入[产物清单](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest)中，但**不会**附加到单个测试卡片上：session/spec 追踪只有在其所有测试运行完毕后才会最终生成，而此时这些测试的 Allure 卡片已经关闭，没有可供附加的打开中的测试。如果仍想展示它，请在你自己的 `onComplete` 钩子中对清单进行后处理。

各适配器的支持情况：

| 适配器 | 附加机制 |
|---|---|
| **WebdriverIO** | 通过 `@wdio/allure-reporter` 的 `addAttachment` 提供一流支持。 |
| **Selenium** | 通过 `allure-js-commons` 的 `attachment()`——与运行时无关，可在任何 Allure runner 适配器下附加，前提是存在活动的 `allure-js-commons` 运行时。 |
| **Nightwatch** | **仅生成**——会写入文件和清单，但不会内联附加（没有实时的 Allure 附加 API）。 |

**内嵌追踪查看器。** 由于归档文件使用可移植的标准 trace-viewer 磁盘格式，Allure 报告自带的**内嵌追踪查看器**（Allure ≥ 2.35）可以直接在报告中打开所附加的 `trace.zip`。

**报告噪音。** 在追踪模式下，捕获过程会针对每个操作执行一次 `takeScreenshot` 以构建时间线；而 Allure 会将每条 WebDriver 命令记录为一个步骤，并为每次 `takeScreenshot` 记录一张截图。可使用 reporter 自身的选项来屏蔽这些大量信息——trace / screenshot / video 附件不受影响：

```ts
reporters: [
  ['allure', {
    outputDir: 'allure-results',
    disableWebdriverStepsReporting: true,
    disableWebdriverScreenshotsReporting: true
  }]
]
```