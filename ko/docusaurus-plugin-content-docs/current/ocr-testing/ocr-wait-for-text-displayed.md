---
id: ocr-wait-for-text-displayed
title: ocrWaitForTextDisplayed
description: "OCR 서비스의 ocrWaitForTextDisplayed를 사용하여 특정 텍스트가 화면에 표시될 때까지 기다립니다."
---

특정 텍스트가 화면에 표시될 때까지 기다립니다.

## 사용법 {#usage}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
});
```

## 출력 {#output}

### 로그 {#logs}

```log
[0-0] 2024-05-26T04:32:52.005Z INFO webdriver: COMMAND ocrWaitForTextDisplayed(<object>)
......................
# ocrWaitForTextDisplayed는 내부적으로 ocrGetElementPositionByText를 사용하므로 로그에 ocrGetElementPositionByText 명령이 표시됩니다
[0-0] 2024-05-26T04:32:52.735Z INFO @wdio/ocr-service:ocrGetElementPositionByText: Multiple matches were found based on the word "specFileRetries". The match "specFileRetries" with score "100%" will be used.
```

## 옵션 {#options}

### `text` {#text}

<Option type="string" required="yes">

클릭하기 위해 검색하려는 텍스트입니다.

</Option>
#### 예제 {#example}

```js
await browser.ocrWaitForTextDisplayed({ text: "specFileRetries" });
```

### `timeout` {#timeout}

<Option type="number" default="18000 (18 seconds)" required="no">

밀리초 단위의 시간입니다. OCR 처리에는 시간이 걸릴 수 있으므로 너무 낮게 설정하지 마세요.

</Option>
#### 예제 {#example-1}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries"
    timeout: 25000 // 25초 동안 대기
});
```

### `timeoutMsg` {#timeoutmsg}

<Option type="string" default={`Could not find the text "{selector}" within the requested time.`} required="no">

기본 오류 메시지를 재정의합니다.

</Option>
#### 예제 {#example-2}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries"
    timeoutMsg: "My new timeout message."
});
```

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

대비가 높을수록 이미지가 어두워지고, 낮을수록 밝아집니다. 이는 이미지에서 텍스트를 찾는 데 도움이 될 수 있습니다. `-1`에서 `1` 사이의 값을 허용합니다.

</Option>
#### 예제 {#example-3}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    contrast: 0.5,
});
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

OCR이 텍스트를 찾아야 하는 화면의 검색 영역입니다. 요소 또는 `x`, `y`, `width`, `height`를 포함하는 사각형일 수 있습니다.

</Option>
#### 예제 {#example-4}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    haystack: $("elementSelector"),
});

// 또는
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    haystack: await $("elementSelector"),
});

// 또는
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

Tesseract가 인식할 언어입니다. 자세한 정보는 [여기](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions)에서 확인할 수 있으며, 지원되는 언어는 [여기](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts)에서 확인할 수 있습니다.

</Option>
#### 예제 {#example-5}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    // 언어로 네덜란드어 사용
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```

### `fuzzyFindOptions` {#fuzzyfindoptions}

다음 옵션을 사용하여 텍스트를 찾는 퍼지 로직을 변경할 수 있습니다. 이는 더 나은 일치 항목을 찾는 데 도움이 될 수 있습니다.

#### `fuzzyFindOptions.distance` {#fuzzyfindoptionsdistance}

<Option type="number" default="100" required="no">

일치 항목이 퍼지 위치(location으로 지정됨)에 얼마나 가까워야 하는지를 결정합니다. 퍼지 위치에서 distance 문자만큼 떨어져 있는 정확한 문자 일치는 완전한 불일치로 점수가 매겨집니다. distance가 0이면 일치 항목이 지정된 정확한 위치에 있어야 합니다. distance가 1000이면 threshold 0.8을 사용할 때 완벽한 일치 항목이 location으로부터 800자 이내에 있어야 찾을 수 있습니다.

</Option>
##### 예제 {#example-6}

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

텍스트에서 패턴이 대략 어디에서 발견될 것으로 예상되는지를 결정합니다.

</Option>
##### 예제 {#example-7}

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

매칭 알고리즘이 어느 시점에서 포기할지를 결정합니다. threshold가 0이면 (문자와 위치 모두) 완벽한 일치가 필요하고, threshold가 1.0이면 무엇이든 일치합니다.

</Option>
##### 예제 {#example-8}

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

검색 시 대소문자를 구분할지 여부입니다.

</Option>
##### 예제 {#example-9}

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

길이가 이 값을 초과하는 일치 항목만 반환됩니다. (예를 들어, 결과에서 단일 문자 일치를 무시하려면 2로 설정하세요)

</Option>
##### 예제 {#example-10}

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

`true`이면, 문자열에서 이미 완벽한 일치 항목을 찾았더라도 매칭 함수가 검색 패턴의 끝까지 계속 진행합니다.

</Option>
##### 예제 {#example-11}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        findAllMatches: 100,
    },
});
```