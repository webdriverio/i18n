---
id: ocr-get-element-position-by-text
title: ocrGetElementPositionByText
description: "ocrGetElementPositionByText를 사용하여 OCR과 퍼지 매칭으로 화면에서 텍스트의 위치를 찾아 가져옵니다."
---

화면에서 텍스트의 위치를 가져옵니다. 이 명령은 제공된 텍스트를 검색하고 [Fuse.js](https://fusejs.io/)의 퍼지 로직(Fuzzy Logic)을 기반으로 일치하는 항목을 찾으려고 시도합니다. 즉, 오타가 있는 선택자를 제공하거나 찾은 텍스트가 100% 일치하지 않더라도 요소를 반환하려고 시도합니다. 아래의 [로그](#logs)를 참조하세요.

## Usage {#usage}

```js
const result = await browser.ocrGetElementPositionByText("Username");

console.log("result = ", JSON.stringify(result, null, 2));
```

## Output {#output}

### Result {#result}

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

### Logs {#logs}

```log
# "Start3d"를 검색했고 찾은 텍스트가 "Started"였음에도 여전히 일치 항목을 찾습니다
[0-0] 2024-05-25T17:29:59.179Z INFO webdriver: COMMAND ocrGetElementPositionByText(<object>)
......................
[0-0] 2024-05-25T17:29:59.993Z INFO @wdio/ocr-service:ocrGetElementPositionByText: Multiple matches were found based on the word "Start3d". The match "Started" with score "85.71%" will be used.
```

## Options {#options}

### `text` {#text}

<Option type="string" required="yes">

클릭하기 위해 검색하려는 텍스트입니다.

</Option>
#### Example {#example}

```js
await browser.ocrGetElementPositionByText({ text: "WebdriverIO" });
```

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

대비가 높을수록 이미지가 어두워지고, 낮을수록 밝아집니다. 이는 이미지에서 텍스트를 찾는 데 도움이 될 수 있습니다. `-1`에서 `1` 사이의 값을 허용합니다.

</Option>
#### Example {#example-1}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    contrast: 0.5,
});
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

OCR이 텍스트를 찾아야 하는 화면 내 검색 영역입니다. 이는 요소이거나 `x`, `y`, `width`, `height`를 포함하는 사각형일 수 있습니다.

</Option>
#### Example {#example-2}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    haystack: $("elementSelector"),
});

// 또는
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    haystack: await $("elementSelector"),
});

// 또는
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

Tesseract가 인식할 언어입니다. 자세한 정보는 [여기](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions)에서 확인할 수 있으며, 지원되는 언어는 [여기](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts)에서 확인할 수 있습니다.

</Option>
#### Example {#example-3}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    // 언어로 네덜란드어 사용
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```

### `fuzzyFindOptions` {#fuzzyfindoptions}

다음 옵션을 사용하여 텍스트를 찾는 퍼지 로직을 변경할 수 있습니다. 이는 더 나은 일치 항목을 찾는 데 도움이 될 수 있습니다.

#### `fuzzyFindOptions.distance` {#fuzzyfindoptionsdistance}

<Option type="number" default="100" required="no">

일치 항목이 퍼지 위치(location으로 지정됨)에 얼마나 가까워야 하는지를 결정합니다. 퍼지 위치에서 distance 문자만큼 떨어진 정확한 문자 일치는 완전한 불일치로 점수가 매겨집니다. distance가 0이면 일치 항목이 지정된 정확한 위치에 있어야 합니다. distance가 1000이면 threshold 0.8을 사용할 때 완벽한 일치 항목이 location으로부터 800자 이내에 있어야 찾을 수 있습니다.

</Option>
##### Example {#example-4}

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

텍스트 내에서 패턴이 발견될 것으로 예상되는 대략적인 위치를 결정합니다.

</Option>
##### Example {#example-5}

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

매칭 알고리즘이 어느 시점에서 포기하는지를 결정합니다. threshold가 0이면 (문자와 위치 모두) 완벽한 일치가 필요하며, threshold가 1.0이면 모든 것과 일치합니다.

</Option>
##### Example {#example-6}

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

검색 시 대소문자를 구분할지 여부입니다.

</Option>
##### Example {#example-7}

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

길이가 이 값을 초과하는 일치 항목만 반환됩니다. (예를 들어, 결과에서 단일 문자 일치를 무시하려면 2로 설정하세요)

</Option>
##### Example {#example-8}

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

`true`이면 문자열에서 이미 완벽한 일치 항목을 찾았더라도 매칭 함수가 검색 패턴의 끝까지 계속 진행합니다.

</Option>
##### Example {#example-9}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        findAllMatches: 100,
    },
});
```