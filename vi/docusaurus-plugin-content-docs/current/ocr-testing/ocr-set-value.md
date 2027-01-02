---
id: ocr-set-value
title: ocrSetValue
description: "Nhập vào một trường input được xác định bằng văn bản hiển thị của nó với ocrSetValue, lệnh này tìm trường bằng OCR và so khớp mờ (fuzzy matching)."
---

Gửi một chuỗi các lần nhấn phím tới một phần tử. Lệnh này sẽ:

-   tự động phát hiện phần tử
-   đặt focus vào trường bằng cách nhấp vào nó
-   đặt giá trị trong trường

Lệnh sẽ tìm kiếm văn bản được cung cấp và cố gắng tìm kết quả khớp dựa trên Logic Mờ (Fuzzy Logic) từ [Fuse.js](https://fusejs.io/). Điều này có nghĩa là nếu bạn cung cấp một selector có lỗi chính tả, hoặc văn bản tìm thấy không khớp 100%, lệnh vẫn sẽ cố gắng trả về cho bạn một phần tử. Xem [nhật ký](#logs) bên dưới.

## Cách sử dụng {#usage}

```js
await brower.ocrSetValue({
    text: "docs",
    value: "specfileretries",
});
```

## Kết quả đầu ra {#output}

### Logs {#logs}

```log
[0-0] 2024-05-26T04:17:51.355Z INFO webdriver: COMMAND ocrSetValue(<object>)
......................
[0-0] 2024-05-26T04:17:52.356Z INFO @wdio/ocr-service:ocrGetElementPositionByText: We searched for the word "docs" and found one match "docs" with score "100%"
```

## Tùy chọn {#options}

### `text` {#text}

<Option type="string" required="yes">

Văn bản bạn muốn tìm kiếm để nhấp vào.

</Option>
#### Ví dụ {#example}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
});
```

### `value` {#value}

<Option type="string" required="yes">

Giá trị cần được thêm vào.

</Option>
#### Ví dụ {#example-1}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
});
```

### `submitValue` {#submitvalue}

<Option type="boolean" default="false" required="no">

Nếu giá trị cũng cần được gửi (submit) vào trường input. Điều này có nghĩa là một phím "ENTER" sẽ được gửi ở cuối chuỗi.

</Option>
#### Ví dụ {#example-2}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    submitValue: true,
});
```

### `clickDuration` {#clickduration}

<Option type="number" default="500 milliseconds" required="no">

Đây là thời lượng của cú nhấp. Nếu muốn, bạn cũng có thể tạo một "cú nhấp dài" bằng cách tăng thời gian.

</Option>
#### Ví dụ {#example-3}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    clickDuration: 3000, // Đây là 3 giây
});
```

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

Độ tương phản càng cao thì hình ảnh càng tối và ngược lại. Điều này có thể giúp tìm văn bản trong hình ảnh. Tùy chọn này chấp nhận các giá trị từ `-1` đến `1`.

</Option>
#### Ví dụ {#example-4}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    contrast: 0.5,
});
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

Đây là vùng tìm kiếm trên màn hình nơi OCR cần tìm văn bản. Đây có thể là một phần tử hoặc một hình chữ nhật chứa `x`, `y`, `width` và `height`

</Option>
#### Ví dụ {#example-5}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    haystack: $("elementSelector"),
});

// HOẶC
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    haystack: await $("elementSelector"),
});

// HOẶC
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

Ngôn ngữ mà Tesseract sẽ nhận dạng. Thông tin thêm có thể được tìm thấy [tại đây](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions) và các ngôn ngữ được hỗ trợ có thể được tìm thấy [tại đây](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts).

</Option>
#### Ví dụ {#example-6}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    // Sử dụng tiếng Hà Lan làm ngôn ngữ
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```

### `relativePosition` {#relativeposition}

<Option type="object" required="no">

Bạn có thể nhấp vào màn hình tương đối so với phần tử khớp. Điều này có thể được thực hiện dựa trên số pixel tương đối `above` (phía trên), `right` (bên phải), `below` (phía dưới) hoặc `left` (bên trái) so với phần tử khớp

:::note

Các kết hợp sau được cho phép

-   các thuộc tính đơn lẻ
-   `above` + `left` hoặc `above` + `right`
-   `below` + `left` hoặc `below` + `right`

Các kết hợp sau **KHÔNG** được cho phép

-   `above` cộng với `below`
-   `left` cộng với `right`

:::

</Option>
#### `relativePosition.above` {#relativepositionabove}

<Option type="number" required="no">

Nhấp x pixel `above` (phía trên) phần tử khớp.

</Option>
##### Ví dụ {#example-7}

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

Nhấp x pixel về phía `right` (bên phải) so với phần tử khớp.

</Option>
##### Ví dụ {#example-8}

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

Nhấp x pixel `below` (phía dưới) phần tử khớp.

</Option>
##### Ví dụ {#example-9}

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

Nhấp x pixel về phía `left` (bên trái) so với phần tử khớp.

</Option>
##### Ví dụ {#example-10}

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

Bạn có thể thay đổi logic mờ để tìm văn bản với các tùy chọn sau. Điều này có thể giúp tìm được kết quả khớp tốt hơn

#### `fuzzyFindOptions.distance` {#fuzzyfindoptionsdistance}

<Option type="number" default="100" required="no">

Xác định mức độ gần mà kết quả khớp phải đạt được so với vị trí mờ (được chỉ định bởi location). Một kết quả khớp chính xác từng chữ cái nhưng cách vị trí mờ một khoảng bằng distance ký tự sẽ được tính điểm là hoàn toàn không khớp. Distance bằng 0 yêu cầu kết quả khớp phải nằm ở đúng vị trí được chỉ định. Distance bằng 1000 sẽ yêu cầu một kết quả khớp hoàn hảo phải nằm trong phạm vi 800 ký tự so với vị trí để được tìm thấy khi sử dụng threshold là 0.8.

</Option>
##### Ví dụ {#example-11}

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

Xác định vị trí gần đúng trong văn bản nơi mẫu được kỳ vọng sẽ được tìm thấy.

</Option>
##### Ví dụ {#example-12}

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

Thời điểm mà thuật toán so khớp từ bỏ. Threshold bằng 0 yêu cầu một kết quả khớp hoàn hảo (cả về chữ cái lẫn vị trí), threshold bằng 1.0 sẽ khớp với bất cứ thứ gì.

</Option>
##### Ví dụ {#example-13}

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

Việc tìm kiếm có phân biệt chữ hoa chữ thường hay không.

</Option>
##### Ví dụ {#example-14}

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

Chỉ những kết quả khớp có độ dài vượt quá giá trị này mới được trả về. (Ví dụ: nếu bạn muốn bỏ qua các kết quả khớp chỉ có một ký tự, hãy đặt giá trị này thành 2)

</Option>
##### Ví dụ {#example-15}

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

Khi là `true`, hàm so khớp sẽ tiếp tục đến cuối mẫu tìm kiếm ngay cả khi một kết quả khớp hoàn hảo đã được tìm thấy trong chuỗi.

</Option>
##### Ví dụ {#example-16}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        findAllMatches: 100,
    },
});
```