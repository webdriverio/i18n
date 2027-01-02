---
id: ocr-get-text
title: ocrGetText
description: "Đọc văn bản hiển thị trên màn hình hoặc trong một vùng cụ thể bằng ocrGetText từ dịch vụ OCR."
---

Lấy văn bản trên một hình ảnh.

### Cách sử dụng {#usage}

```js
const result = await browser.ocrGetText();

console.log("result = ", JSON.stringify(result, null, 2));
```

## Đầu ra {#output}

### Kết quả {#result}

```logs
result = "VS docs API Blog Contribute Community Sponsor v8 *Engishy CV} Q OQ G asearch Next-gen browser and mobile automation Welcome! How can | help? i test framework for Node.js Get Started Why WebdriverI0? View on GitHub Watch on YouTube"
```

### Nhật ký {#logs}

```log
[0-0] 2024-05-25T17:38:25.970Z INFO webdriver: COMMAND ocrGetText()
......................
[0-0] 2024-05-25T17:38:26.738Z INFO webdriver: RESULT VS docs API Blog Contribute Community Sponsor v8 *Engishy CV} Q OQ G asearch Next-gen browser and mobile automation Welcome! How can | help? i test framework for Node.js Get Started Why WebdriverI0? View on GitHub Watch on YouTube
```

## Tùy chọn {#options}

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

Độ tương phản càng cao thì hình ảnh càng tối và ngược lại. Điều này có thể giúp tìm văn bản trong hình ảnh. Tùy chọn này chấp nhận các giá trị từ `-1` đến `1`.

</Option>
#### Ví dụ {#example}

```js
await browser.ocrGetText({ contrast: 0.5 });
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

Đây là vùng tìm kiếm trên màn hình mà OCR cần tìm văn bản. Đây có thể là một phần tử hoặc một hình chữ nhật chứa `x`, `y`, `width` và `height`

</Option>
#### Ví dụ {#example-1}

```js
await browser.ocrGetText({ haystack: $("elementSelector") });

// HOẶC
await browser.ocrGetText({ haystack: await $("elementSelector") });

// HOẶC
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

Ngôn ngữ mà Tesseract sẽ nhận dạng. Bạn có thể tìm thêm thông tin [tại đây](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions) và danh sách các ngôn ngữ được hỗ trợ [tại đây](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts).

</Option>
#### Ví dụ {#example-2}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrGetText({
    // Sử dụng tiếng Hà Lan làm ngôn ngữ
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```