---
id: ocr-get-element-position-by-text
title: ocrGetElementPositionByText
description: "使用 ocrGetElementPositionByText 获取文本在屏幕上的位置，该命令借助 OCR 和模糊匹配来查找文本。"
---

获取文本在屏幕上的位置。该命令会搜索所提供的文本，并尝试基于 [Fuse.js](https://fusejs.io/) 的模糊逻辑（Fuzzy Logic）查找匹配项。这意味着，即使你提供的选择器存在拼写错误，或者找到的文本并非 100% 匹配，它仍会尝试返回一个元素。请参阅下方的[日志](#logs)。

## 用法 {#usage}

```js
const result = await browser.ocrGetElementPositionByText("Username");

console.log("result = ", JSON.stringify(result, null, 2));
```

## 输出 {#output}

### 结果 {#result}

```logs
result = {
  "dprPosition": {
    "left": 373,
    "top": 606,
    "right": 439,
    "bottom": 620
  },
  "filePath": ".tmp/ocr/desktop-1716658199410.png",
  "matchedString": "Started",
  "originalPosition": {
    "left": 373,
    "top": 606,
    "right": 439,
    "bottom": 620
  },
  "score": 85.71,
  "searchValue": "Start3d"
}
```

### 日志 {#logs}

```log
# 即使我们搜索的是 "Start3d"，而找到的文本是 "Started"，仍然能找到匹配项
[0-0] 2024-05-25T17:29:59.179Z INFO webdriver: COMMAND ocrGetElementPositionByText(<object>)
......................
[0-0] 2024-05-25T17:29:59.993Z INFO @wdio/ocr-service:ocrGetElementPositionByText: Multiple matches were found based on the word "Start3d". The match "Started" with score "85.71%" will be used.
```

## 选项 {#options}

### `text` {#text}

<Option type="string" required="yes">

你想要搜索并点击的文本。

</Option>
#### 示例 {#example}

```js
await browser.ocrGetElementPositionByText({ text: "WebdriverIO" });
```

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

对比度越高，图像越暗，反之亦然。这有助于在图像中查找文本。它接受 `-1` 到 `1` 之间的值。

</Option>
#### 示例 {#example-1}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    contrast: 0.5,
});
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

这是 OCR 需要在屏幕中查找文本的搜索区域。它可以是一个元素，也可以是一个包含 `x`、`y`、`width` 和 `height` 的矩形。

</Option>
#### 示例 {#example-2}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    haystack: $("elementSelector"),
});

// 或者
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    haystack: await $("elementSelector"),
});

// 或者
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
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

Tesseract 将识别的语言。更多信息可以在[这里](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions)找到，支持的语言可以在[这里](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts)找到。

</Option>
#### 示例 {#example-3}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    // 使用荷兰语作为语言
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```

### `fuzzyFindOptions` {#fuzzyfindoptions}

你可以通过以下选项调整查找文本所用的模糊逻辑。这可能有助于找到更好的匹配项。

#### `fuzzyFindOptions.distance` {#fuzzyfindoptionsdistance}

<Option type="number" default="100" required="no">

决定匹配项与模糊位置（由 location 指定）必须有多接近。一个与模糊位置相距 distance 个字符的精确字母匹配将被评为完全不匹配。distance 为 0 时要求匹配项位于指定的确切位置。distance 为 1000 时，在 threshold 为 0.8 的情况下，要求完全匹配项位于距 location 800 个字符以内才能被找到。

</Option>
##### 示例 {#example-4}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        distance: 20,
    },
});
```

#### `fuzzyFindOptions.location` {#fuzzyfindoptionslocation}

<Option type="number" default="0" required="no">

大致决定预期在文本中的哪个位置找到该模式。

</Option>
##### 示例 {#example-5}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        location: 20,
    },
});
```

#### `fuzzyFindOptions.threshold` {#fuzzyfindoptionsthreshold}

<Option type="number" default="0.6" required="no">

匹配算法在什么程度下放弃。threshold 为 0 时要求完全匹配（字母和位置都要匹配），threshold 为 1.0 时将匹配任何内容。

</Option>
##### 示例 {#example-6}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        threshold: 0.8,
    },
});
```

#### `fuzzyFindOptions.isCaseSensitive` {#fuzzyfindoptionsiscasesensitive}

<Option type="boolean" default="false" required="no">

搜索是否区分大小写。

</Option>
##### 示例 {#example-7}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        isCaseSensitive: true,
    },
});
```

#### `fuzzyFindOptions.minMatchCharLength` {#fuzzyfindoptionsminmatchcharlength}

<Option type="number" default="2" required="no">

只有长度超过该值的匹配项才会被返回。（例如，如果你想在结果中忽略单字符匹配项，请将其设置为 2）

</Option>
##### 示例 {#example-8}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        minMatchCharLength: 5,
    },
});
```

#### `fuzzyFindOptions.findAllMatches` {#fuzzyfindoptionsfindallmatches}

<Option type="number" default="false" required="no">

当设置为 `true` 时，即使已在字符串中找到完全匹配项，匹配函数仍会继续执行到搜索模式的末尾。

</Option>
##### 示例 {#example-9}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        findAllMatches: 100,
    },
});
```