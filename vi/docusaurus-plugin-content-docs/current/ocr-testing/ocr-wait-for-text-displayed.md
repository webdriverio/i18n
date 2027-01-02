---
id: ocr-wait-for-text-displayed
title: ocrWaitForTextDisplayed
description: "Chờ cho đến khi một văn bản cụ thể được hiển thị trên màn hình với ocrWaitForTextDisplayed từ dịch vụ OCR."
---

Chờ một văn bản cụ thể được hiển thị trên màn hình.

## Cách sử dụng {#usage}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
});
```

## Kết quả {#output}

### Logs {#logs}

```log
[0-0] 2024-05-26T04:32:52.005Z INFO webdriver: COMMAND ocrWaitForTextDisplayed(<object>)
......................
# ocrWaitForTextDisplayed sử dụng ocrGetElementPositionByText bên dưới, đó là lý do bạn thấy lệnh ocrGetElementPositionByText trong logs
[0-0] 2024-05-26T04:32:52.735Z INFO @wdio/ocr-service:ocrGetElementPositionByText: Multiple matches were found based on the word "specFileRetries". The match "specFileRetries" with score "100%" will be used.
```

## Tùy chọn {#options}

### `text` {#text}

<Option type="string" required="yes">

Văn bản bạn muốn tìm kiếm để nhấp vào.

</Option>
#### Ví dụ {#example}

```js
await browser.ocrWaitForTextDisplayed({ text: "specFileRetries" });
```

### `timeout` {#timeout}

<Option type="number" default="18000 (18 seconds)" required="no">

Thời gian tính bằng mili giây. Lưu ý rằng quá trình OCR có thể mất một khoảng thời gian, vì vậy đừng đặt giá trị quá thấp.

</Option>
#### Ví dụ {#example-1}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries"
    timeout: 25000 // chờ trong 25 giây
});
```

### `timeoutMsg` {#timeoutmsg}

<Option type="string" default={`Could not find the text "{selector}" within the requested time.`} required="no">

Tùy chọn này ghi đè thông báo lỗi mặc định.

</Option>
#### Ví dụ {#example-2}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries"
    timeoutMsg: "My new timeout message."
});
```

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

Độ tương phản càng cao thì hình ảnh càng tối và ngược lại. Điều này có thể giúp tìm văn bản trong hình ảnh. Tùy chọn này chấp nhận các giá trị từ `-1` đến `1`.

</Option>
#### Ví dụ {#example-3}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    contrast: 0.5,
});
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

Đây là vùng tìm kiếm trên màn hình mà OCR cần tìm văn bản. Đây có thể là một phần tử hoặc một hình chữ nhật chứa `x`, `y`, `width` và `height`

</Option>
#### Ví dụ {#example-4}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    haystack: $("elementSelector"),
});

// HOẶC
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    haystack: await $("elementSelector"),
});

// HOẶC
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

Ngôn ngữ mà Tesseract sẽ nhận dạng. Thông tin thêm có thể được tìm thấy [tại đây](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions) và các ngôn ngữ được hỗ trợ có thể được tìm thấy [tại đây](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts).

</Option>
#### Ví dụ {#example-5}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    // Sử dụng tiếng Hà Lan làm ngôn ngữ
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```

### `fuzzyFindOptions` {#fuzzyfindoptions}

Bạn có thể thay đổi logic tìm kiếm mờ (fuzzy) để tìm văn bản với các tùy chọn sau. Điều này có thể giúp tìm được kết quả khớp tốt hơn

#### `fuzzyFindOptions.distance` {#fuzzyfindoptionsdistance}

<Option type="number" default="100" required="no">

Xác định mức độ gần mà kết quả khớp phải có so với vị trí mờ (được chỉ định bởi location). Một kết quả khớp chính xác từng chữ cái nhưng cách vị trí mờ một khoảng bằng distance ký tự sẽ được tính là hoàn toàn không khớp. Distance bằng 0 yêu cầu kết quả khớp phải nằm chính xác tại vị trí được chỉ định. Distance bằng 1000 sẽ yêu cầu một kết quả khớp hoàn hảo phải nằm trong phạm vi 800 ký tự tính từ vị trí để được tìm thấy khi sử dụng threshold là 0.8.

</Option>
##### Ví dụ {#example-6}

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

Xác định vị trí gần đúng trong văn bản nơi mẫu được kỳ vọng sẽ được tìm thấy.

</Option>
##### Ví dụ {#example-7}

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

Xác định thời điểm thuật toán so khớp sẽ dừng lại. Threshold bằng 0 yêu cầu khớp hoàn hảo (cả về chữ cái lẫn vị trí), threshold bằng 1.0 sẽ khớp với bất kỳ thứ gì.

</Option>
##### Ví dụ {#example-8}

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

Xác định việc tìm kiếm có phân biệt chữ hoa chữ thường hay không.

</Option>
##### Ví dụ {#example-9}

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

Chỉ những kết quả khớp có độ dài vượt quá giá trị này mới được trả về. (Ví dụ: nếu bạn muốn bỏ qua các kết quả khớp chỉ có một ký tự, hãy đặt giá trị là 2)

</Option>
##### Ví dụ {#example-10}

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

Khi là `true`, hàm so khớp sẽ tiếp tục đến cuối mẫu tìm kiếm ngay cả khi đã tìm thấy một kết quả khớp hoàn hảo trong chuỗi.

</Option>
##### Ví dụ {#example-11}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        findAllMatches: 100,
    },
});
```