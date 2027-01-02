---
id: ocr-set-value
title: ocrSetValue
description: "ocrSetValue を使用すると、OCR とあいまい一致で入力フィールドを見つけ、表示テキストで特定したフィールドに入力できます。"
---

要素に一連のキーストロークを送信します。このコマンドは次の処理を行います：

-   要素を自動的に検出する
-   フィールドをクリックしてフォーカスを当てる
-   フィールドに値を設定する

このコマンドは指定されたテキストを検索し、[Fuse.js](https://fusejs.io/) のあいまい検索（Fuzzy Logic）に基づいて一致するものを見つけようとします。つまり、タイプミスのあるセレクターを指定した場合や、見つかったテキストが100%一致しない場合でも、要素を返そうとします。以下の[ログ](#logs)を参照してください。

## 使用方法 {#usage}

```js
await brower.ocrSetValue({
    text: "docs",
    value: "specfileretries",
});
```

## 出力 {#output}

### ログ {#logs}

```log
[0-0] 2024-05-26T04:17:51.355Z INFO webdriver: COMMAND ocrSetValue(<object>)
......................
[0-0] 2024-05-26T04:17:52.356Z INFO @wdio/ocr-service:ocrGetElementPositionByText: We searched for the word "docs" and found one match "docs" with score "100%"
```

## オプション {#options}

### `text` {#text}

<Option type="string" required="yes">

クリックするために検索したいテキスト。

</Option>
#### 例 {#example}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
});
```

### `value` {#value}

<Option type="string" required="yes">

追加する値。

</Option>
#### 例 {#example-1}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
});
```

### `submitValue` {#submitvalue}

<Option type="boolean" default="false" required="no">

値を入力フィールドに送信（submit）する必要があるかどうか。これは、文字列の最後に「ENTER」が送信されることを意味します。

</Option>
#### 例 {#example-2}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    submitValue: true,
});
```

### `clickDuration` {#clickduration}

<Option type="number" default="500 milliseconds" required="no">

クリックの持続時間です。必要に応じて、時間を長くすることで「長押しクリック」を行うこともできます。

</Option>
#### 例 {#example-3}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    clickDuration: 3000, // これは3秒です
});
```

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

コントラストが高いほど画像は暗くなり、低いほど明るくなります。これは画像内のテキストを見つけるのに役立ちます。`-1` から `1` の間の値を受け付けます。

</Option>
#### 例 {#example-4}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    contrast: 0.5,
});
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

OCR がテキストを探す画面内の検索領域です。要素、または `x`、`y`、`width`、`height` を含む矩形を指定できます。

</Option>
#### 例 {#example-5}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    haystack: $("elementSelector"),
});

// または
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    haystack: await $("elementSelector"),
});

// または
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

Tesseract が認識する言語です。詳細は[こちら](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions)、サポートされている言語は[こちら](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts)で確認できます。

</Option>
#### 例 {#example-6}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    // 言語としてオランダ語を使用
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```

### `relativePosition` {#relativeposition}

<Option type="object" required="no">

一致した要素を基準とした相対位置で画面をクリックできます。一致した要素から `above`（上）、`right`（右）、`below`（下）、`left`（左）への相対ピクセルに基づいて指定できます。

:::note

以下の組み合わせが許可されています

-   単一のプロパティ
-   `above` + `left` または `above` + `right`
-   `below` + `left` または `below` + `right`

以下の組み合わせは**許可されていません**

-   `above` と `below`
-   `left` と `right`

:::

</Option>
#### `relativePosition.above` {#relativepositionabove}

<Option type="number" required="no">

一致した要素の x ピクセル `above`（上）をクリックします。

</Option>
##### 例 {#example-7}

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

一致した要素から x ピクセル `right`（右）をクリックします。

</Option>
##### 例 {#example-8}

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

一致した要素の x ピクセル `below`（下）をクリックします。

</Option>
##### 例 {#example-9}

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

一致した要素から x ピクセル `left`（左）をクリックします。

</Option>
##### 例 {#example-10}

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

以下のオプションで、テキストを検索するためのあいまい検索ロジックを変更できます。これにより、より適切な一致が見つかる可能性があります。

#### `fuzzyFindOptions.distance` {#fuzzyfindoptionsdistance}

<Option type="number" default="100" required="no">

一致があいまい位置（location で指定）にどれだけ近くなければならないかを決定します。あいまい位置から distance 文字離れた位置での完全な文字一致は、完全な不一致としてスコア付けされます。distance が 0 の場合、一致は指定された正確な位置にある必要があります。distance が 1000 の場合、threshold 0.8 を使用して見つけるには、完全な一致が location から 800 文字以内にある必要があります。

</Option>
##### 例 {#example-11}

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

テキスト内のどのあたりでパターンが見つかると予想されるかを、おおよそ決定します。

</Option>
##### 例 {#example-12}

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

マッチングアルゴリズムがどの時点で諦めるかを指定します。threshold が 0 の場合は（文字と位置の両方で）完全な一致が必要となり、threshold が 1.0 の場合は何にでも一致します。

</Option>
##### 例 {#example-13}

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

検索で大文字と小文字を区別するかどうか。

</Option>
##### 例 {#example-14}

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

長さがこの値を超える一致のみが返されます。（例えば、結果から1文字の一致を除外したい場合は、2に設定します）

</Option>
##### 例 {#example-15}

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

`true` の場合、文字列内で完全な一致がすでに見つかっていても、マッチング関数は検索パターンの最後まで処理を続けます。

</Option>
##### 例 {#example-16}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        findAllMatches: 100,
    },
});
```