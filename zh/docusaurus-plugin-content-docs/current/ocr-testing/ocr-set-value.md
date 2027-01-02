---
id: ocr-set-value
title: ocrSetValue
description: "使用 ocrSetValue 向通过可见文本定位的输入框中输入内容，该命令借助 OCR 和模糊匹配来查找输入框。"
---

向元素发送一系列按键。它将会：

-   自动检测元素
-   通过点击使该字段获得焦点
-   在字段中设置值

该命令会搜索所提供的文本，并尝试基于 [Fuse.js](https://fusejs.io/) 的模糊逻辑（Fuzzy Logic）查找匹配项。这意味着，即使你提供的选择器有拼写错误，或者找到的文本并非 100% 匹配，它仍会尝试返回一个元素。请参阅下方的[日志](#logs)。

## 用法 {#usage}

```js
await brower.ocrSetValue({
    text: "docs",
    value: "specfileretries",
});
```

## 输出 {#output}

### 日志 {#logs}

```log
[0-0] 2024-05-26T04:17:51.355Z INFO webdriver: COMMAND ocrSetValue(<object>)
......................
[0-0] 2024-05-26T04:17:52.356Z INFO @wdio/ocr-service:ocrGetElementPositionByText: We searched for the word "docs" and found one match "docs" with score "100%"
```

## 选项 {#options}

### `text` {#text}

<Option type="string" required="yes">

你想要搜索并点击的文本。

</Option>
#### 示例 {#example}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
});
```

### `value` {#value}

<Option type="string" required="yes">

要添加的值。

</Option>
#### 示例 {#example-1}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
});
```

### `submitValue` {#submitvalue}

<Option type="boolean" default="false" required="no">

是否还需要将该值提交到输入框中。这意味着会在字符串末尾发送一个 "ENTER"。

</Option>
#### 示例 {#example-2}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    submitValue: true,
});
```

### `clickDuration` {#clickduration}

<Option type="number" default="500 milliseconds" required="no">

这是点击的持续时间。如果需要，你也可以通过增加时间来实现"长按"。

</Option>
#### 示例 {#example-3}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    clickDuration: 3000, // 这是 3 秒
});
```

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

对比度越高，图像越暗，反之亦然。这有助于在图像中查找文本。它接受介于 `-1` 和 `1` 之间的值。

</Option>
#### 示例 {#example-4}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    contrast: 0.5,
});
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

这是屏幕中 OCR 需要查找文本的搜索区域。它可以是一个元素，也可以是包含 `x`、`y`、`width` 和 `height` 的矩形。

</Option>
#### 示例 {#example-5}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    haystack: $("elementSelector"),
});

// 或
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    haystack: await $("elementSelector"),
});

// 或
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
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

Tesseract 将识别的语言。更多信息请参见[这里](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions)，支持的语言可在[这里](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts)找到。

</Option>
#### 示例 {#example-6}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    // 使用荷兰语作为语言
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```

### `relativePosition` {#relativeposition}

<Option type="object" required="no">

你可以相对于匹配元素在屏幕上进行点击。可以基于匹配元素的 `above`（上方）、`right`（右侧）、`below`（下方）或 `left`（左侧）的相对像素来实现。

:::note

允许以下组合

-   单个属性
-   `above` + `left` 或 `above` + `right`
-   `below` + `left` 或 `below` + `right`

**不允许**以下组合

-   `above` 加 `below`
-   `left` 加 `right`

:::

</Option>
#### `relativePosition.above` {#relativepositionabove}

<Option type="number" required="no">

在匹配元素 `above`（上方）x 像素处点击。

</Option>
##### 示例 {#example-7}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    relativePosition: {
        above: 100,
    },
});
```

#### `relativePosition.right` {#relativepositionright}

<Option type="number" required="no">

在匹配元素 `right`（右侧）x 像素处点击。

</Option>
##### 示例 {#example-8}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    relativePosition: {
        right: 100,
    },
});
```

#### `relativePosition.below` {#relativepositionbelow}

<Option type="number" required="no">

在匹配元素 `below`（下方）x 像素处点击。

</Option>
##### 示例 {#example-9}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    relativePosition: {
        below: 100,
    },
});
```

#### `relativePosition.left` {#relativepositionleft}

<Option type="number" required="no">

在匹配元素 `left`（左侧）x 像素处点击。

</Option>
##### 示例 {#example-10}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    relativePosition: {
        left: 100,
    },
});
```

### `fuzzyFindOptions` {#fuzzyfindoptions}

你可以通过以下选项调整查找文本的模糊逻辑。这可能有助于找到更好的匹配项。

#### `fuzzyFindOptions.distance` {#fuzzyfindoptionsdistance}

<Option type="number" default="100" required="no">

决定匹配项与模糊位置（由 location 指定）的接近程度。一个与模糊位置相距 distance 个字符的精确字母匹配将被评为完全不匹配。distance 为 0 要求匹配项位于所指定的精确位置。distance 为 1000 时，在 threshold 为 0.8 的情况下，要求完美匹配项位于距该位置 800 个字符以内才能被找到。

</Option>
##### 示例 {#example-11}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        distance: 20,
    },
});
```

#### `fuzzyFindOptions.location` {#fuzzyfindoptionslocation}

<Option type="number" default="0" required="no">

决定预期在文本中大约何处找到该模式。

</Option>
##### 示例 {#example-12}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        location: 20,
    },
});
```

#### `fuzzyFindOptions.threshold` {#fuzzyfindoptionsthreshold}

<Option type="number" default="0.6" required="no">

匹配算法在什么程度时放弃。threshold 为 0 时要求完美匹配（字母和位置均须匹配），threshold 为 1.0 时将匹配任何内容。

</Option>
##### 示例 {#example-13}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        threshold: 0.8,
    },
});
```

#### `fuzzyFindOptions.isCaseSensitive` {#fuzzyfindoptionsiscasesensitive}

<Option type="boolean" default="false" required="no">

搜索是否区分大小写。

</Option>
##### 示例 {#example-14}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        isCaseSensitive: true,
    },
});
```

#### `fuzzyFindOptions.minMatchCharLength` {#fuzzyfindoptionsminmatchcharlength}

<Option type="number" default="2" required="no">

只有长度超过该值的匹配项才会被返回。（例如，如果你想在结果中忽略单字符匹配项，请将其设置为 2）

</Option>
##### 示例 {#example-15}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        minMatchCharLength: 5,
    },
});
```

#### `fuzzyFindOptions.findAllMatches` {#fuzzyfindoptionsfindallmatches}

<Option type="number" default="false" required="no">

当为 `true` 时，即使已在字符串中找到完美匹配项，匹配函数仍会继续执行直到搜索模式的末尾。

</Option>
##### 示例 {#example-16}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        findAllMatches: 100,
    },
});
```