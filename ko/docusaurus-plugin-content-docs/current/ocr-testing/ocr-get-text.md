---
id: ocr-get-text
title: ocrGetText
description: "OCR 서비스의 ocrGetText를 사용하여 화면 또는 특정 영역에 표시된 텍스트를 읽습니다."
---

이미지의 텍스트를 가져옵니다.

### 사용법 {#usage}

```js
const result = await browser.ocrGetText();

console.log("result = ", JSON.stringify(result, null, 2));
```

## 출력 {#output}

### 결과 {#result}

```logs
result = "VS docs API Blog Contribute Community Sponsor v8 *Engishy CV} Q OQ G asearch Next-gen browser and mobile automation Welcome! How can | help? i test framework for Node.js Get Started Why WebdriverI0? View on GitHub Watch on YouTube"
```

### 로그 {#logs}

```log
[0-0] 2024-05-25T17:38:25.970Z INFO webdriver: COMMAND ocrGetText()
......................
[0-0] 2024-05-25T17:38:26.738Z INFO webdriver: RESULT VS docs API Blog Contribute Community Sponsor v8 *Engishy CV} Q OQ G asearch Next-gen browser and mobile automation Welcome! How can | help? i test framework for Node.js Get Started Why WebdriverI0? View on GitHub Watch on YouTube
```

## 옵션 {#options}

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

대비가 높을수록 이미지가 어두워지며, 그 반대도 마찬가지입니다. 이는 이미지에서 텍스트를 찾는 데 도움이 될 수 있습니다. `-1`에서 `1` 사이의 값을 허용합니다.

</Option>
#### 예제 {#example}

```js
await browser.ocrGetText({ contrast: 0.5 });
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

OCR이 텍스트를 찾아야 하는 화면 내의 검색 영역입니다. 이는 요소(element)이거나 `x`, `y`, `width`, `height`를 포함하는 사각형일 수 있습니다.

</Option>
#### 예제 {#example-1}

```js
await browser.ocrGetText({ haystack: $("elementSelector") });

// 또는
await browser.ocrGetText({ haystack: await $("elementSelector") });

// 또는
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

Tesseract가 인식할 언어입니다. 자세한 정보는 [여기](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions)에서 확인할 수 있으며, 지원되는 언어는 [여기](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts)에서 확인할 수 있습니다.

</Option>
#### 예제 {#example-2}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrGetText({
    // 네덜란드어를 언어로 사용
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```