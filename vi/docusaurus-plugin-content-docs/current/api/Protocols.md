---
id: protocols
title: Các Lệnh Giao Thức
description: Tổng quan về các giao thức tự động hóa mà WebdriverIO sử dụng, bao gồm WebDriver, WebDriver Bidi, Appium, Chromium, Firefox, Sauce Labs và Selenium Standalone.
---

WebdriverIO là một framework tự động hóa dựa trên nhiều giao thức tự động hóa khác nhau để điều khiển một tác nhân từ xa, ví dụ như trình duyệt, thiết bị di động hoặc TV. Tùy thuộc vào thiết bị từ xa mà các giao thức khác nhau sẽ được sử dụng. Các lệnh này được gán cho đối tượng [Browser](/docs/api/browser) hoặc [Element](/docs/api/element) tùy thuộc vào thông tin phiên do máy chủ từ xa cung cấp (ví dụ: browser driver).

Bên trong, WebdriverIO sử dụng các lệnh giao thức cho hầu hết mọi tương tác với tác nhân từ xa. Tuy nhiên, các lệnh bổ sung được gán cho đối tượng [Browser](/docs/api/browser) hoặc [Element](/docs/api/element) giúp đơn giản hóa việc sử dụng WebdriverIO, ví dụ việc lấy văn bản của một phần tử bằng các lệnh giao thức sẽ trông như thế này:

```js
const searchInput = await browser.findElement('css selector', '#lst-ib')
await client.getElementText(searchInput['element-6066-11e4-a52e-4f735466cecf'])
```

Sử dụng các lệnh tiện lợi của đối tượng [Browser](/docs/api/browser) hoặc [Element](/docs/api/element), đoạn mã trên có thể được rút gọn thành:

```js
$('#lst-ib').getText()
```

Phần sau đây giải thích từng giao thức riêng lẻ.

## WebDriver Protocol {#webdriver-protocol}

Giao thức [WebDriver](https://w3c.github.io/webdriver/#elements) là một tiêu chuẩn web để tự động hóa trình duyệt. Khác với một số công cụ E2E khác, nó đảm bảo rằng việc tự động hóa có thể được thực hiện trên các trình duyệt thực tế mà người dùng của bạn sử dụng, ví dụ như Firefox, Safari và Chrome cũng như các trình duyệt dựa trên Chromium như Edge, chứ không chỉ trên các browser engine, ví dụ như WebKit, vốn rất khác biệt.

Ưu điểm của việc sử dụng giao thức WebDriver so với các giao thức gỡ lỗi như [Chrome DevTools](https://w3c.github.io/webdriver/#elements) là bạn có một bộ lệnh cụ thể cho phép tương tác với trình duyệt theo cùng một cách trên tất cả các trình duyệt, giúp giảm khả năng kiểm thử không ổn định (flakiness). Hơn nữa, giao thức này còn mang lại khả năng mở rộng quy mô lớn bằng cách sử dụng các nhà cung cấp đám mây như [Sauce Labs](https://saucelabs.com/), [BrowserStack](https://www.browserstack.com/) và [các nhà cung cấp khác](https://github.com/christian-bromann/awesome-selenium#cloud-services).

## WebDriver Bidi Protocol {#webdriver-bidi-protocol}

Giao thức [WebDriver Bidi](https://w3c.github.io/webdriver-bidi/) là thế hệ thứ hai của giao thức và hiện đang được phát triển bởi hầu hết các nhà cung cấp trình duyệt. So với phiên bản tiền nhiệm, giao thức này hỗ trợ giao tiếp hai chiều (do đó có tên "Bidi") giữa framework và thiết bị từ xa. Ngoài ra, nó còn giới thiệu các primitive bổ sung để kiểm tra trình duyệt tốt hơn nhằm tự động hóa hiệu quả hơn các ứng dụng web hiện đại trên trình duyệt.

Vì giao thức này hiện vẫn đang trong quá trình phát triển, nhiều tính năng sẽ được bổ sung theo thời gian và được các trình duyệt hỗ trợ. Nếu bạn sử dụng các lệnh tiện lợi của WebdriverIO thì sẽ không có gì thay đổi đối với bạn. WebdriverIO sẽ tận dụng các khả năng mới của giao thức ngay khi chúng có sẵn và được hỗ trợ trên trình duyệt.

## Appium {#appium}

Dự án [Appium](https://appium.io/) cung cấp khả năng tự động hóa thiết bị di động, máy tính để bàn và tất cả các loại thiết bị IoT khác. Trong khi WebDriver tập trung vào trình duyệt và web, tầm nhìn của Appium là sử dụng cùng một cách tiếp cận nhưng cho bất kỳ thiết bị nào. Ngoài các lệnh mà WebDriver định nghĩa, nó còn có các lệnh đặc biệt thường dành riêng cho thiết bị từ xa đang được tự động hóa. Đối với các kịch bản kiểm thử di động, điều này là lý tưởng khi bạn muốn viết và chạy cùng một bộ kiểm thử cho cả ứng dụng Android và iOS.

Theo [tài liệu](https://appium.github.io/appium.io/docs/en/about-appium/intro/?lang=en) của Appium, nó được thiết kế để đáp ứng nhu cầu tự động hóa di động theo một triết lý được nêu ra bởi bốn nguyên lý sau:

- Bạn không cần phải biên dịch lại ứng dụng hoặc sửa đổi nó theo bất kỳ cách nào để có thể tự động hóa nó.
- Bạn không nên bị ràng buộc vào một ngôn ngữ hoặc framework cụ thể để viết và chạy các bài kiểm thử.
- Một framework tự động hóa di động không nên phát minh lại bánh xe khi nói đến các API tự động hóa.
- Một framework tự động hóa di động nên là mã nguồn mở, cả về tinh thần và thực tiễn cũng như trên danh nghĩa!

## Chromium {#chromium}

Giao thức Chromium cung cấp một tập hợp lệnh mở rộng dựa trên giao thức WebDriver, chỉ được hỗ trợ khi chạy phiên tự động hóa thông qua [Chromedriver](https://chromedriver.chromium.org/chromedriver-canary) hoặc [Edgedriver](https://developer.microsoft.com/fr-fr/microsoft-edge/tools/webdriver).

## Firefox {#firefox}

Giao thức Firefox cung cấp một tập hợp lệnh mở rộng dựa trên giao thức WebDriver, chỉ được hỗ trợ khi chạy phiên tự động hóa thông qua [Geckodriver](https://github.com/mozilla/geckodriver).

## Sauce Labs {#sauce-labs}

Giao thức [Sauce Labs](https://saucelabs.com/) cung cấp một tập hợp lệnh mở rộng dựa trên giao thức WebDriver, chỉ được hỗ trợ khi chạy phiên tự động hóa sử dụng đám mây Sauce Labs.

## Selenium Standalone {#selenium-standalone}

Giao thức [Selenium Standalone](https://www.selenium.dev/documentation/grid/advanced_features/endpoints/) cung cấp một tập hợp lệnh mở rộng dựa trên giao thức WebDriver, chỉ được hỗ trợ khi chạy phiên tự động hóa sử dụng Selenium Grid.