---
id: ocr-get-text
title: ocrGetText
description: "OCRサービスのocrGetTextを使用して、画面上または特定の領域に表示されているテキストを読み取ります。"
---

画像上のテキストを取得します。

### 使用方法 {#usage}

```js
const result = await browser.ocrGetText();

console.log("result = ", JSON.stringify(result, null, 2));
```

## 出力 {#output}

### 結果 {#result}

```logs
result = "VS docs API Blog Contribute Community Sponsor v8 *Engishy CV} Q OQ G asearch Next-gen browser and mobile automation Welcome! How can | help? i test framework for Node.js Get Started Why WebdriverI0? View on GitHub Watch on YouTube"
```

### ログ {#logs}

```log
[0-0] 2024-05-25T17:38:25.970Z INFO webdriver: COMMAND ocrGetText()
......................
[0-0] 2024-05-25T17:38:26.738Z INFO webdriver: RESULT VS docs API Blog Contribute Community Sponsor v8 *Engishy CV} Q OQ G asearch Next-gen browser and mobile automation Welcome! How can | help? i test framework for Node.js Get Started Why WebdriverI0? View on GitHub Watch on YouTube
```

## オプション {#options}

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

コントラストが高いほど画像は暗くなり、低いほど明るくなります。これにより、画像内のテキストを見つけやすくなる場合があります。`-1`から`1`までの値を受け付けます。

</Option>
#### 例 {#example}

```js
await browser.ocrGetText({ contrast: 0.5 });
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

OCRがテキストを探す画面内の検索領域です。要素、または`x`、`y`、`width`、`height`を含む矩形を指定できます。

</Option>
#### 例 {#example-1}

```js
await browser.ocrGetText({ haystack: $("elementSelector") });

// または
await browser.ocrGetText({ haystack: await $("elementSelector") });

// または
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

Tesseractが認識する言語です。詳細は[こちら](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions)、サポートされている言語は[こちら](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts)で確認できます。

</Option>
#### 例 {#example-2}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrGetText({
    // 言語としてオランダ語を使用
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```