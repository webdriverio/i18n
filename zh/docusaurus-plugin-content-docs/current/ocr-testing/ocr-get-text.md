---
id: ocr-get-text
title: ocrGetText
description: "使用 OCR 服务中的 ocrGetText 读取屏幕上或特定区域内显示的文本。"
---

获取图像上的文本。

### 用法 {#usage}

```js
const result = await browser.ocrGetText();

console.log("result = ", JSON.stringify(result, null, 2));
```

## 输出 {#output}

### 结果 {#result}

```logs
result = "VS docs API Blog Contribute Community Sponsor v8 *Engishy CV} Q OQ G asearch Next-gen browser and mobile automation Welcome! How can | help? i test framework for Node.js Get Started Why WebdriverI0? View on GitHub Watch on YouTube"
```

### 日志 {#logs}

```log
[0-0] 2024-05-25T17:38:25.970Z INFO webdriver: COMMAND ocrGetText()
......................
[0-0] 2024-05-25T17:38:26.738Z INFO webdriver: RESULT VS docs API Blog Contribute Community Sponsor v8 *Engishy CV} Q OQ G asearch Next-gen browser and mobile automation Welcome! How can | help? i test framework for Node.js Get Started Why WebdriverI0? View on GitHub Watch on YouTube
```

## 选项 {#options}

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

对比度越高，图像越暗，反之亦然。这有助于在图像中查找文本。它接受 `-1` 到 `1` 之间的值。

</Option>
#### 示例 {#example}

```js
await browser.ocrGetText({ contrast: 0.5 });
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

这是屏幕中 OCR 需要查找文本的搜索区域。它可以是一个元素，也可以是包含 `x`、`y`、`width` 和 `height` 的矩形。

</Option>
#### 示例 {#example-1}

```js
await browser.ocrGetText({ haystack: $("elementSelector") });

// 或者
await browser.ocrGetText({ haystack: await $("elementSelector") });

// 或者
await browser.ocrGetText({
    haystack: {
        x: 10,
        y: 50,
        width: 300,
        height: 75,
    },
});
```

### `language` {#language}

<Option type="string" default="eng" required="No">

Tesseract 将识别的语言。更多信息请参见[此处](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions)，支持的语言列表请参见[此处](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts)。

</Option>
#### 示例 {#example-2}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrGetText({
    // 使用荷兰语作为语言
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```