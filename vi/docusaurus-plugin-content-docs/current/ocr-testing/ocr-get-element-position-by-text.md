---
id: ocr-get-element-position-by-text
title: ocrGetElementPositionByText
description: "Lấy vị trí trên màn hình của một đoạn văn bản bằng ocrGetElementPositionByText, sử dụng OCR và so khớp mờ để tìm kiếm."
---

Lấy vị trí của một đoạn văn bản trên màn hình. Lệnh này sẽ tìm kiếm văn bản được cung cấp và cố gắng tìm kết quả khớp dựa trên Logic Mờ (Fuzzy Logic) từ [Fuse.js](https://fusejs.io/). Điều này có nghĩa là ngay cả khi bạn cung cấp một selector có lỗi chính tả, hoặc văn bản tìm thấy không khớp 100%, lệnh vẫn sẽ cố gắng trả về cho bạn một phần tử. Xem [nhật ký](#logs) bên dưới.

## Cách sử dụng {#usage}

```js
const result = await browser.ocrGetElementPositionByText("Username");

console.log("result = ", JSON.stringify(result, null, 2));
```

## Đầu ra {#output}

### Kết quả {#result}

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

### Nhật ký {#logs}

```log
# Vẫn tìm thấy kết quả khớp mặc dù chúng ta tìm kiếm "Start3d" và văn bản tìm thấy là "Started"
[0-0] 2024-05-25T17:29:59.179Z INFO webdriver: COMMAND ocrGetElementPositionByText(<object>)
......................
[0-0] 2024-05-25T17:29:59.993Z INFO @wdio/ocr-service:ocrGetElementPositionByText: Multiple matches were found based on the word "Start3d". The match "Started" with score "85.71%" will be used.
```

## Tùy chọn {#options}

### `text` {#text}

<Option type="string" required="yes">

Văn bản mà bạn muốn tìm kiếm để nhấp vào.

</Option>
#### Ví dụ {#example}

```js
await browser.ocrGetElementPositionByText({ text: "WebdriverIO" });
```

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

Độ tương phản càng cao thì hình ảnh càng tối và ngược lại. Điều này có thể giúp tìm văn bản trong hình ảnh. Tùy chọn này chấp nhận các giá trị từ `-1` đến `1`.

</Option>
#### Ví dụ {#example-1}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    contrast: 0.5,
});
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

Đây là vùng tìm kiếm trên màn hình nơi OCR cần tìm văn bản. Đây có thể là một phần tử hoặc một hình chữ nhật chứa `x`, `y`, `width` và `height`

</Option>
#### Ví dụ {#example-2}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    haystack: $("elementSelector"),
});

// OR
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    haystack: await $("elementSelector"),
});

// OR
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

Ngôn ngữ mà Tesseract sẽ nhận dạng. Bạn có thể tìm thêm thông tin [tại đây](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions) và danh sách các ngôn ngữ được hỗ trợ [tại đây](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts).

</Option>
#### Ví dụ {#example-3}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    // Sử dụng tiếng Hà Lan làm ngôn ngữ
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```

### `fuzzyFindOptions` {#fuzzyfindoptions}

Bạn có thể điều chỉnh logic mờ để tìm văn bản bằng các tùy chọn sau. Điều này có thể giúp tìm được kết quả khớp tốt hơn

#### `fuzzyFindOptions.distance` {#fuzzyfindoptionsdistance}

<Option type="number" default="100" required="no">

Xác định mức độ gần mà kết quả khớp phải đạt được so với vị trí mờ (được chỉ định bởi location). Một kết quả khớp chính xác từng chữ cái nhưng cách vị trí mờ một khoảng bằng distance ký tự sẽ được tính là hoàn toàn không khớp. Distance bằng 0 yêu cầu kết quả khớp phải nằm chính xác tại vị trí được chỉ định. Distance bằng 1000 sẽ yêu cầu một kết quả khớp hoàn hảo phải nằm trong phạm vi 800 ký tự tính từ vị trí để được tìm thấy khi sử dụng threshold là 0.8.

</Option>
##### Ví dụ {#example-4}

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

Xác định vị trí gần đúng trong văn bản nơi mẫu được kỳ vọng sẽ được tìm thấy.

</Option>
##### Ví dụ {#example-5}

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

Ngưỡng mà tại đó thuật toán so khớp sẽ dừng lại. Threshold bằng 0 yêu cầu khớp hoàn hảo (cả chữ cái lẫn vị trí), threshold bằng 1.0 sẽ khớp với bất kỳ thứ gì.

</Option>
##### Ví dụ {#example-6}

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

Việc tìm kiếm có phân biệt chữ hoa chữ thường hay không.

</Option>
##### Ví dụ {#example-7}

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

Chỉ những kết quả khớp có độ dài vượt quá giá trị này mới được trả về. (Ví dụ: nếu bạn muốn bỏ qua các kết quả khớp chỉ có một ký tự trong kết quả, hãy đặt giá trị là 2)

</Option>
##### Ví dụ {#example-8}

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

Khi là `true`, hàm so khớp sẽ tiếp tục đến cuối mẫu tìm kiếm ngay cả khi đã tìm thấy một kết quả khớp hoàn hảo trong chuỗi.

</Option>
##### Ví dụ {#example-9}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        findAllMatches: 100,
    },
});
```