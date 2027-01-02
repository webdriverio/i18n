---
id: ocr-testing
title: OCR 测试
description: "当常规选择器无法满足需求时，使用 OCR 服务通过可见文本在 Web 和移动应用中定位元素并与之交互。"
---

在移动原生应用和桌面网站上进行自动化测试时，处理缺乏唯一标识符的元素可能会特别具有挑战性。标准的 [WebdriverIO 选择器](https://webdriver.io/docs/selectors) 可能并不总能帮到你。欢迎进入 `@wdio/ocr-service` 的世界，这是一个强大的服务，它利用 OCR（[光学字符识别](https://en.wikipedia.org/wiki/Optical_character_recognition)）根据屏幕元素的**可见文本**来搜索、等待这些元素并与之交互。

以下自定义命令将被提供并添加到 `browser/driver` 对象中，为你提供完成工作所需的合适工具集。

-   [`await browser.ocrGetText`](./ocr-get-text.md)
-   [`await browser.ocrGetElementPositionByText`](./ocr-get-element-position-by-text.md)
-   [`await browser.ocrWaitForTextDisplayed`](./ocr-wait-for-text-displayed.md)
-   [`await browser.ocrClickOnText`](./ocr-click-on-text.md)
-   [`await browser.ocrSetValue`](./ocr-set-value.md)

### 工作原理 {#how-does-it-work}

该服务将会

1. 为你的屏幕/设备创建截图。（如有需要，你可以提供一个 haystack，它可以是一个元素或一个矩形对象，用于精确定位特定区域。请参阅每个命令的文档。）
1. 通过将截图转换为高对比度的黑白截图来优化 OCR 结果（需要高对比度是为了避免大量的图像背景噪声。这可以针对每个命令进行自定义。）
1. 使用 [Tesseract.js](https://github.com/naptha/tesseract.js)/[Tesseract](https://github.com/tesseract-ocr/tesseract) 的[光学字符识别](https://en.wikipedia.org/wiki/Optical_character_recognition)获取屏幕上的所有文本，并在图像上高亮显示所有找到的文本。它支持多种语言，可在[此处](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions.html)查看。
1. 使用 [Fuse.js](https://fusejs.io/) 的模糊逻辑来查找与给定模式_近似相等_（而非完全相等）的字符串。这意味着，例如搜索值 `Username` 也可以找到文本 `Usename`，反之亦然。
1. 提供一个 CLI 向导（`npx ocr-service`），用于通过终端验证你的图像并获取文本

第 1、2 和 3 步的示例可以在下图中看到

![Process steps](/img/ocr/processing-steps.jpg)

它**零**系统依赖（除了 WebdriverIO 本身使用的依赖之外），但如有需要，它也可以配合本地安装的 [Tesseract](https://tesseract-ocr.github.io/tessdoc/) 使用，这将大幅缩短执行时间！（另请参阅[测试执行优化](#test-execution-optimization)，了解如何加快测试速度。）

心动了吗？按照[入门指南](./getting-started)，立即开始使用吧。

:::caution 重要
Tesseract 无法输出高质量结果的原因有很多。其中一个可能与你的应用和本模块相关的最大原因是，需要查找的文本与背景之间没有足够的颜色区分。例如，深色背景上的白色文本可以_轻松_被找到，但白色背景上的浅色文本或深色背景上的深色文本则很难被找到。

另请参阅 Tesseract 的[此页面](https://tesseract-ocr.github.io/tessdoc/ImproveQuality)以获取更多信息。

另外，别忘了阅读[常见问题](./ocr-faq)。
:::