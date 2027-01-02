---
id: ocr-set-value
title: ocrSetValue
description: "ocrSetValue를 사용하면 OCR과 퍼지 매칭으로 찾은 입력 필드에 해당 필드의 보이는 텍스트를 기준으로 값을 입력할 수 있습니다."
---

요소에 일련의 키 입력을 전송합니다. 이 명령은 다음을 수행합니다:

-   요소를 자동으로 감지합니다
-   필드를 클릭하여 포커스를 맞춥니다
-   필드에 값을 설정합니다

이 명령은 제공된 텍스트를 검색하고 [Fuse.js](https://fusejs.io/)의 퍼지 로직(Fuzzy Logic)을 기반으로 일치하는 항목을 찾으려고 시도합니다. 즉, 선택자에 오타가 있거나 찾은 텍스트가 100% 일치하지 않더라도 요소를 반환하려고 시도합니다. 아래의 [로그](#logs)를 참조하세요.

## 사용법 {#usage}

```js
await brower.ocrSetValue({
    text: "docs",
    value: "specfileretries",
});
```

## 출력 {#output}

### 로그 {#logs}

```log
[0-0] 2024-05-26T04:17:51.355Z INFO webdriver: COMMAND ocrSetValue(<object>)
......................
[0-0] 2024-05-26T04:17:52.356Z INFO @wdio/ocr-service:ocrGetElementPositionByText: We searched for the word "docs" and found one match "docs" with score "100%"
```

## 옵션 {#options}

### `text` {#text}

<Option type="string" required="yes">

클릭하기 위해 검색할 텍스트입니다.

</Option>
#### 예제 {#example}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
});
```

### `value` {#value}

<Option type="string" required="yes">

추가할 값입니다.

</Option>
#### 예제 {#example-1}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
});
```

### `submitValue` {#submitvalue}

<Option type="boolean" default="false" required="no">

입력 필드에 값을 제출해야 하는지 여부입니다. 이는 문자열 끝에 "ENTER"가 전송된다는 의미입니다.

</Option>
#### 예제 {#example-2}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    submitValue: true,
});
```

### `clickDuration` {#clickduration}

<Option type="number" default="500 milliseconds" required="no">

클릭 지속 시간입니다. 원한다면 시간을 늘려 "롱 클릭"을 만들 수도 있습니다.

</Option>
#### 예제 {#example-3}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    clickDuration: 3000, // 3초입니다
});
```

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

대비가 높을수록 이미지가 어두워지고, 낮을수록 밝아집니다. 이는 이미지에서 텍스트를 찾는 데 도움이 될 수 있습니다. `-1`에서 `1` 사이의 값을 허용합니다.

</Option>
#### 예제 {#example-4}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    contrast: 0.5,
});
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

OCR이 텍스트를 찾아야 하는 화면의 검색 영역입니다. 요소 또는 `x`, `y`, `width`, `height`를 포함하는 사각형이 될 수 있습니다.

</Option>
#### 예제 {#example-5}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    haystack: $("elementSelector"),
});

// 또는
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    haystack: await $("elementSelector"),
});

// 또는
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

Tesseract가 인식할 언어입니다. 자세한 정보는 [여기](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions)에서 확인할 수 있으며, 지원되는 언어는 [여기](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts)에서 확인할 수 있습니다.

</Option>
#### 예제 {#example-6}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    // 언어로 네덜란드어를 사용합니다
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```

### `relativePosition` {#relativeposition}

<Option type="object" required="no">

일치하는 요소를 기준으로 화면의 상대적인 위치를 클릭할 수 있습니다. 이는 일치하는 요소로부터 `above`, `right`, `below` 또는 `left` 방향의 상대 픽셀을 기준으로 수행할 수 있습니다.

:::note

다음 조합이 허용됩니다

-   단일 속성
-   `above` + `left` 또는 `above` + `right`
-   `below` + `left` 또는 `below` + `right`

다음 조합은 허용되지 **않습니다**

-   `above`와 `below`
-   `left`와 `right`

:::

</Option>
#### `relativePosition.above` {#relativepositionabove}

<Option type="number" required="no">

일치하는 요소의 `above`(위쪽)로 x 픽셀 떨어진 위치를 클릭합니다.

</Option>
##### 예제 {#example-7}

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

일치하는 요소로부터 `right`(오른쪽)로 x 픽셀 떨어진 위치를 클릭합니다.

</Option>
##### 예제 {#example-8}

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

일치하는 요소의 `below`(아래쪽)로 x 픽셀 떨어진 위치를 클릭합니다.

</Option>
##### 예제 {#example-9}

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

일치하는 요소로부터 `left`(왼쪽)로 x 픽셀 떨어진 위치를 클릭합니다.

</Option>
##### 예제 {#example-10}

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

다음 옵션을 사용하여 텍스트를 찾는 퍼지 로직을 변경할 수 있습니다. 이는 더 나은 일치 항목을 찾는 데 도움이 될 수 있습니다.

#### `fuzzyFindOptions.distance` {#fuzzyfindoptionsdistance}

<Option type="number" default="100" required="no">

일치 항목이 퍼지 위치(location으로 지정됨)에 얼마나 가까워야 하는지를 결정합니다. 퍼지 위치로부터 distance 문자만큼 떨어진 정확한 문자 일치는 완전한 불일치로 점수가 매겨집니다. distance가 0이면 일치 항목이 지정된 정확한 위치에 있어야 합니다. distance가 1000이면 threshold 0.8을 사용할 때 완벽한 일치 항목이 location으로부터 800자 이내에 있어야 찾을 수 있습니다.

</Option>
##### 예제 {#example-11}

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

텍스트에서 패턴이 발견될 것으로 예상되는 대략적인 위치를 결정합니다.

</Option>
##### 예제 {#example-12}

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

매칭 알고리즘이 어느 시점에서 포기할지를 결정합니다. threshold가 0이면 (문자와 위치 모두) 완벽한 일치가 필요하며, threshold가 1.0이면 모든 것과 일치합니다.

</Option>
##### 예제 {#example-13}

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

검색 시 대소문자를 구분할지 여부입니다.

</Option>
##### 예제 {#example-14}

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

길이가 이 값을 초과하는 일치 항목만 반환됩니다. (예를 들어, 결과에서 단일 문자 일치를 무시하려면 2로 설정하세요)

</Option>
##### 예제 {#example-15}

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

`true`이면 문자열에서 이미 완벽한 일치 항목을 찾았더라도 매칭 함수가 검색 패턴의 끝까지 계속 진행합니다.

</Option>
##### 예제 {#example-16}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        findAllMatches: 100,
    },
});
```