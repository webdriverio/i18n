---
id: automationProtocols
title: Giao thức tự động hóa
description: "Tìm hiểu về các giao thức tự động hóa WebDriver Bidi và WebDriver, đồng thời chọn giao thức mà WebdriverIO sử dụng để tự động hóa trình duyệt và thiết bị."
---

Với WebdriverIO, bạn có thể lựa chọn giữa nhiều công nghệ tự động hóa khi chạy các bài kiểm thử E2E cục bộ hoặc trên đám mây. Theo mặc định, WebdriverIO sẽ cố gắng khởi động một phiên tự động hóa cục bộ bằng giao thức [WebDriver Bidi](https://w3c.github.io/webdriver-bidi/).

## Giao thức WebDriver Bidi {#webdriver-bidi-protocol}

[WebDriver Bidi](https://w3c.github.io/webdriver-bidi/) là một giao thức tự động hóa dùng để tự động hóa trình duyệt thông qua giao tiếp hai chiều. Đây là giao thức kế nhiệm của giao thức [WebDriver](https://w3c.github.io/webdriver/) và cho phép nhiều khả năng quan sát nội tại hơn cho các trường hợp kiểm thử khác nhau.

Giao thức này hiện đang được phát triển và các primitive mới có thể được bổ sung trong tương lai. Tất cả các nhà cung cấp trình duyệt đều đã cam kết triển khai tiêu chuẩn web này và rất nhiều [primitive](https://wpt.fyi/results/webdriver/tests/bidi?label=experimental&label=master&aligned) đã được đưa vào các trình duyệt.

## Giao thức WebDriver {#webdriver-protocol}

> [WebDriver](https://w3c.github.io/webdriver/) là một giao diện điều khiển từ xa cho phép quan sát nội tại và điều khiển các user agent. Nó cung cấp một giao thức truyền tải (wire protocol) trung lập về nền tảng và ngôn ngữ, như một cách để các chương trình chạy ngoài tiến trình có thể điều khiển hành vi của trình duyệt web từ xa.

Giao thức WebDriver được thiết kế để tự động hóa trình duyệt từ góc nhìn của người dùng, nghĩa là mọi thứ người dùng có thể làm, bạn đều có thể làm với trình duyệt. Nó cung cấp một tập hợp các lệnh giúp trừu tượng hóa các tương tác phổ biến với ứng dụng (ví dụ: điều hướng, nhấp chuột hoặc đọc trạng thái của một phần tử). Vì là một tiêu chuẩn web, nó được hỗ trợ tốt bởi tất cả các nhà cung cấp trình duyệt lớn và cũng đang được sử dụng làm giao thức nền tảng cho tự động hóa di động thông qua [Appium](http://appium.io).

Để sử dụng giao thức tự động hóa này, bạn cần một máy chủ proxy để dịch tất cả các lệnh và thực thi chúng trong môi trường đích (tức là trình duyệt hoặc ứng dụng di động).

Đối với tự động hóa trình duyệt, máy chủ proxy thường là driver của trình duyệt. Có sẵn driver cho tất cả các trình duyệt:

- Chrome – [ChromeDriver](http://chromedriver.chromium.org/downloads)
- Firefox – [Geckodriver](https://github.com/mozilla/geckodriver/releases)
- Microsoft Edge – [Edge Driver](https://developer.microsoft.com/en-us/microsoft-edge/tools/webdriver/)
- Internet Explorer – [InternetExplorerDriver](https://github.com/SeleniumHQ/selenium/wiki/InternetExplorerDriver)
- Safari – [SafariDriver](https://developer.apple.com/documentation/webkit/testing_with_webdriver_in_safari)

Đối với bất kỳ loại tự động hóa di động nào, bạn sẽ cần cài đặt và thiết lập [Appium](http://appium.io). Nó cho phép bạn tự động hóa các ứng dụng di động (iOS/Android) hoặc thậm chí cả ứng dụng máy tính để bàn (macOS/Windows) bằng cùng một thiết lập WebdriverIO.

Ngoài ra còn có rất nhiều dịch vụ cho phép bạn chạy các bài kiểm thử tự động trên đám mây ở quy mô lớn. Thay vì phải thiết lập tất cả các driver này cục bộ, bạn chỉ cần giao tiếp với các dịch vụ này (ví dụ: [Sauce Labs](https://saucelabs.com)) trên đám mây và kiểm tra kết quả trên nền tảng của họ. Quá trình giao tiếp giữa script kiểm thử và môi trường tự động hóa trông như sau:

```mermaid
flowchart LR
    Script["Test script"] <--> Driver["Browser driver or Appium"]
    Driver <--> Network["Local network or Internet"]
    Network <--> Target["Browser or device"]
```