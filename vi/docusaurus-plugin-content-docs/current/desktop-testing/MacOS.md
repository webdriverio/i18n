---
id: macos
title: MacOS
description: "Tự động hóa các ứng dụng macOS gốc với WebdriverIO bằng Appium và Mac2 driver, bắt đầu từ trình hướng dẫn thiết lập dự án."
---

WebdriverIO có thể tự động hóa bất kỳ ứng dụng MacOS nào bằng cách sử dụng [Appium](https://appium.io/). Tất cả những gì bạn cần là cài đặt [XCode](https://developer.apple.com/xcode/) trên hệ thống của bạn, cài đặt Appium và [Mac2 Driver](https://appium.github.io/appium-mac2-driver/) làm dependency và thiết lập đúng các capabilities.

## Bắt đầu {#getting-started}

Để khởi tạo một dự án WebdriverIO mới, hãy chạy:

```sh
npm create wdio@latest ./
```

Một trình hướng dẫn cài đặt sẽ dẫn dắt bạn qua quá trình này. Hãy đảm bảo bạn chọn _"Desktop Testing - of MacOS Applications"_ khi được hỏi bạn muốn thực hiện loại kiểm thử nào. Sau đó chỉ cần giữ các giá trị mặc định hoặc thay đổi theo sở thích của bạn.

Trình hướng dẫn cấu hình sẽ cài đặt tất cả các gói Appium cần thiết và tạo một tệp `wdio.conf.js` hoặc `wdio.conf.ts` với cấu hình cần thiết để kiểm thử trên MacOS. Nếu bạn đồng ý tự động tạo một số tệp kiểm thử, bạn có thể chạy bài kiểm thử đầu tiên của mình thông qua `npm run wdio`.

<CreateMacOSProjectAnimation />

Vậy là xong 🎉

## Ví dụ {#example}

Đây là cách một bài kiểm thử đơn giản có thể trông như thế nào, mở ứng dụng Calculator, thực hiện một phép tính và xác minh kết quả của nó:

```js
describe('My Login application', () => {
    it('should set a text to a text view', async function () {
        await $('//XCUIElementTypeButton[@label="seven"]').click()
        await $('//XCUIElementTypeButton[@label="multiply"]').click()
        await $('//XCUIElementTypeButton[@label="six"]').click()
        await $('//XCUIElementTypeButton[@title="="]').click()
        await expect($('//XCUIElementTypeStaticText[@label="main display"]')).toHaveText('42')
    });
})
```

__Lưu ý:__ ứng dụng calculator đã được mở tự động khi bắt đầu phiên vì `'appium:bundleId': 'com.apple.calculator'` đã được định nghĩa làm tùy chọn capability. Bạn có thể chuyển đổi ứng dụng bất cứ lúc nào trong suốt phiên.

## Thông tin thêm {#more-information}

Để biết thông tin về các chi tiết cụ thể khi kiểm thử trên MacOS, chúng tôi khuyên bạn nên xem dự án [Appium Mac2 Driver](https://appium.github.io/appium-mac2-driver/).