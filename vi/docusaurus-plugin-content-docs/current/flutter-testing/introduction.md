---
id: introduction
title: Giới thiệu
description: "Tổng quan về kiểm thử end-to-end cho ứng dụng Flutter trên Android và iOS với WebdriverIO, Appium và Appium Flutter Driver."
---

Hướng dẫn này trình bày cách cấu hình, tổ chức và chạy các bài kiểm thử End-to-End (E2E) cho ứng dụng **Flutter** bằng **WebdriverIO** và **Appium**.

WebdriverIO cung cấp một framework kiểm thử dựa trên Node.js, hỗ trợ sẵn các giao thức WebDriver và Appium, cho phép bạn tự động hóa ứng dụng Flutter trên cả Android và iOS.

---

### Thách thức về kiến trúc: Tại sao Flutter lại khác biệt {#the-architectural-challenge-why-flutter-is-different}

Khi tự động hóa các ứng dụng di động native tiêu chuẩn (Kotlin/Java trên Android hoặc Swift/Objective-C trên iOS), các driver của Appium (`UiAutomator2` cho Android, `XCUITest` cho iOS) đóng vai trò là điểm truy cập để kiểm tra và tương tác với ứng dụng thông qua việc truy vấn cây trợ năng (accessibility tree) native của hệ điều hành. Các driver này đọc các thành phần UI ở cấp hệ điều hành (nút, ô nhập liệu, nhãn) và cung cấp chúng cho các công cụ kiểm tra và script kiểm thử bằng các chiến lược định vị (locator strategy) tiêu chuẩn như ID, Accessibility ID hoặc XPath.

Flutter hoạt động theo cách khác:

Flutter không sử dụng các thành phần UI native của hệ điều hành. Thay vào đó, nó hiển thị UI trực tiếp lên một canvas được render thông qua một engine đồ họa tích hợp bên trong. Framework này tự vẽ các widget của mình theo từng pixel.

#### Ảnh hưởng đến tự động hóa truyền thống {#impact-on-traditional-automation}
Đối với các driver và công cụ kiểm tra native tiêu chuẩn, một ứng dụng Flutter thường chỉ hiện ra như một bề mặt đồ họa duy nhất. Theo mặc định, các widget bên trong (như nút hoặc ô nhập văn bản) không tồn tại trong cây trợ năng của hệ điều hành. Do đó, các chiến lược định vị native tiêu chuẩn không thể tương tác trực tiếp với các widget bên trong của Flutter.

---

### Cách WebdriverIO và Appium xử lý Flutter {#how-webdriverio-and-appium-handle-flutter}

WebdriverIO và Appium cung cấp các công cụ cần thiết để tương tác với cây widget bên trong của Flutter, nhưng bạn cần cài đặt và cấu hình driver cũng như các tiện ích mở rộng định vị phù hợp cho dự án của mình.

Bằng cách sử dụng [Appium Flutter Driver](https://github.com/appium/appium-flutter-driver), Appium kết nối với tiện ích mở rộng kiểm thử của Flutter (`flutter_driver`). Điều này cho phép bạn truy cập các chiến lược định vị dành riêng cho Flutter (Finders), bao gồm:

* `byValueKey`: Định vị widget theo `Key` được khai báo tường minh trong mã Flutter.
* `byText`: Định vị widget theo nội dung văn bản hiển thị.
* `byTooltip`: Định vị widget theo văn bản tooltip của chúng.

Các phần tiếp theo sẽ hướng dẫn bạn qua các yêu cầu tiên quyết, thiết lập môi trường và viết bộ kiểm thử đầu tiên.