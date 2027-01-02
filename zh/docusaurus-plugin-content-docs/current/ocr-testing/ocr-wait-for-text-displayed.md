---
id: ocr-wait-for-text-displayed
title: ocrWaitForTextDisplayed
description: "使用 OCR 服务中的 ocrWaitForTextDisplayed 等待特定文本显示在屏幕上。"
---

等待特定文本显示在屏幕上。

## 用法 {#usage}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
});
```

## 输出 {#output}

### 日志 {#logs}

```log
[0-0] 2024-05-26T04:32:52.005Z INFO webdriver: COMMAND ocrWaitForTextDisplayed(<object>)
......................
# ocrWaitForTextDisplayed 在底层使用 ocrGetElementPositionByText，这就是为什么你会在日志中看到 ocrGetElementPositionByText 命令
[0-0] 2024-05-26T04:32:52.735Z INFO @wdio/ocr-service:ocrGetElementPositionByText: Multiple matches were found based on the word "specFileRetries". The match "specFileRetries" with score "100%" will be used.
```

## 选项 {#options}

### `text` {#text}

<Option type="string" required="yes">

你想要搜索并点击的文本。

</Option>
#### 示例 {#example}

```js
await browser.ocrWaitForTextDisplayed({ text: "specFileRetries" });
```

### `timeout` {#timeout}

<Option type="number" default="18000 (18 seconds)" required="no">

以毫秒为单位的时间。请注意，OCR 处理可能需要一些时间，因此不要将其设置得太低。

</Option>
#### 示例 {#example-1}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries"
    timeout: 25000 // 等待 25 秒
});
```

### `timeoutMsg` {#timeoutmsg}

<Option type="string" default={`Could not find the text "{selector}" within the requested time.`} required="no">

它会覆盖默认的错误消息。

</Option>
#### 示例 {#example-2}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries"
    timeoutMsg: "My new timeout message."
});
```

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

对比度越高，图像越暗，反之亦然。这有助于在图像中查找文本。它接受 `-1` 到 `1` 之间的值。

</Option>
#### 示例 {#example-3}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    contrast: 0.5,
});
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

这是 OCR 需要在屏幕中查找文本的搜索区域。它可以是一个元素，也可以是一个包含 `x`、`y`、`width` 和 `height` 的矩形。

</Option>
#### 示例 {#example-4}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    haystack: $("elementSelector"),
});

// 或
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    haystack: await $("elementSelector"),
});

// 或
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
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
#### 示例 {#example-5}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    // 使用荷兰语作为语言
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```

### `fuzzyFindOptions` {#fuzzyfindoptions}

你可以通过以下选项调整查找文本的模糊逻辑。这可能有助于找到更好的匹配结果。

#### `fuzzyFindOptions.distance` {#fuzzyfindoptionsdistance}

<Option type="number" default="100" required="no">

确定匹配项与模糊位置（由 location 指定）的接近程度。一个与模糊位置相距 distance 个字符的完全字母匹配将被视为完全不匹配。distance 为 0 要求匹配项必须位于指定的精确位置。distance 为 1000 时，在使用 0.8 的 threshold 的情况下，完美匹配必须位于距 location 800 个字符以内才能被找到。

</Option>
##### 示例 {#example-6}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        distance: 20,
    },
});
```

#### `fuzzyFindOptions.location` {#fuzzyfindoptionslocation}

<Option type="number" default="0" required="no">

确定模式预计大约会出现在文本中的哪个位置。

</Option>
##### 示例 {#example-7}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        location: 20,
    },
});
```

#### `fuzzyFindOptions.threshold` {#fuzzyfindoptionsthreshold}

<Option type="number" default="0.6" required="no">

匹配算法在什么程度上放弃匹配。threshold 为 0 要求完美匹配（字母和位置都匹配），threshold 为 1.0 则会匹配任何内容。

</Option>
##### 示例 {#example-8}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        threshold: 0.8,
    },
});
```

#### `fuzzyFindOptions.isCaseSensitive` {#fuzzyfindoptionsiscasesensitive}

<Option type="boolean" default="false" required="no">

搜索是否区分大小写。

</Option>
##### 示例 {#example-9}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        isCaseSensitive: true,
    },
});
```

#### `fuzzyFindOptions.minMatchCharLength` {#fuzzyfindoptionsminmatchcharlength}

<Option type="number" default="2" required="no">

只有长度超过此值的匹配项才会被返回。（例如，如果你想在结果中忽略单个字符的匹配项，请将其设置为 2）

</Option>
##### 示例 {#example-10}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        minMatchCharLength: 5,
    },
});
```

#### `fuzzyFindOptions.findAllMatches` {#fuzzyfindoptionsfindallmatches}

<Option type="number" default="false" required="no">

当设置为 `true` 时，即使已经在字符串中找到了完美匹配，匹配函数仍会继续执行到搜索模式的末尾。

</Option>
##### 示例 {#example-11}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        findAllMatches: 100,
    },
});
```