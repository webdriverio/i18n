---
id: ocr-testing
title: Kiểm thử OCR
description: "Định vị và tương tác với các phần tử dựa trên văn bản hiển thị của chúng trên ứng dụng web và di động bằng dịch vụ OCR khi các selector thông thường không đáp ứng được."
---

Kiểm thử tự động trên ứng dụng di động native và trang web desktop có thể đặc biệt khó khăn khi làm việc với các phần tử không có định danh duy nhất. Các [selector của WebdriverIO](https://webdriver.io/docs/selectors) tiêu chuẩn không phải lúc nào cũng giúp được bạn. Hãy bước vào thế giới của `@wdio/ocr-service`, một dịch vụ mạnh mẽ tận dụng OCR ([Nhận dạng ký tự quang học](https://en.wikipedia.org/wiki/Optical_character_recognition)) để tìm kiếm, chờ đợi và tương tác với các phần tử trên màn hình dựa trên **văn bản hiển thị** của chúng.

Các lệnh tùy chỉnh sau đây sẽ được cung cấp và thêm vào đối tượng `browser/driver` để bạn có được bộ công cụ phù hợp cho công việc của mình.

-   [`await browser.ocrGetText`](./ocr-get-text.md)
-   [`await browser.ocrGetElementPositionByText`](./ocr-get-element-position-by-text.md)
-   [`await browser.ocrWaitForTextDisplayed`](./ocr-wait-for-text-displayed.md)
-   [`await browser.ocrClickOnText`](./ocr-click-on-text.md)
-   [`await browser.ocrSetValue`](./ocr-set-value.md)

### Cách hoạt động {#how-does-it-work}

Dịch vụ này sẽ

1. chụp ảnh màn hình của màn hình/thiết bị của bạn. (Nếu cần, bạn có thể cung cấp một haystack, có thể là một phần tử hoặc một đối tượng hình chữ nhật, để xác định chính xác một khu vực cụ thể. Xem tài liệu của từng lệnh.)
1. tối ưu hóa kết quả cho OCR bằng cách chuyển ảnh chụp màn hình thành ảnh đen/trắng có độ tương phản cao (độ tương phản cao là cần thiết để tránh nhiều nhiễu nền trong ảnh. Điều này có thể được tùy chỉnh cho từng lệnh.)
1. sử dụng [Nhận dạng ký tự quang học](https://en.wikipedia.org/wiki/Optical_character_recognition) từ [Tesseract.js](https://github.com/naptha/tesseract.js)/[Tesseract](https://github.com/tesseract-ocr/tesseract) để lấy toàn bộ văn bản từ màn hình và làm nổi bật tất cả văn bản tìm thấy trên một hình ảnh. Nó có thể hỗ trợ nhiều ngôn ngữ, bạn có thể tìm thấy danh sách [tại đây.](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions.html)
1. sử dụng Logic mờ (Fuzzy Logic) từ [Fuse.js](https://fusejs.io/) để tìm các chuỗi _gần giống_ với một mẫu cho trước (thay vì giống hệt). Điều này có nghĩa là, ví dụ, giá trị tìm kiếm `Username` cũng có thể tìm thấy văn bản `Usename` hoặc ngược lại.
1. Cung cấp một trình hướng dẫn cli (`npx ocr-service`) để xác thực hình ảnh của bạn và truy xuất văn bản thông qua terminal

Bạn có thể xem ví dụ về các bước 1, 2 và 3 trong hình ảnh này

![Process steps](/img/ocr/processing-steps.jpg)

Nó hoạt động với **KHÔNG** phụ thuộc hệ thống nào (ngoài những gì WebdriverIO sử dụng), nhưng nếu cần, nó cũng có thể hoạt động với bản cài đặt cục bộ của [Tesseract](https://tesseract-ocr.github.io/tessdoc/), điều này sẽ giảm đáng kể thời gian thực thi! (Xem thêm phần [Tối ưu hóa thực thi kiểm thử](#test-execution-optimization) để biết cách tăng tốc các bài kiểm thử của bạn.)

Hào hứng rồi chứ? Hãy bắt đầu sử dụng ngay hôm nay bằng cách làm theo hướng dẫn [Bắt đầu](./getting-started).

:::caution Quan trọng
Có nhiều lý do khiến bạn có thể không nhận được kết quả chất lượng tốt từ Tesseract. Một trong những lý do lớn nhất có thể liên quan đến ứng dụng của bạn và module này là việc không có sự phân biệt màu sắc rõ ràng giữa văn bản cần tìm và nền. Ví dụ, văn bản màu trắng trên nền tối có thể được tìm thấy _dễ dàng_, nhưng văn bản sáng màu trên nền trắng hoặc văn bản tối màu trên nền tối thì khó có thể được tìm thấy.

Xem thêm [trang này](https://tesseract-ocr.github.io/tessdoc/ImproveQuality) để biết thêm thông tin từ Tesseract.

Ngoài ra, đừng quên đọc phần [Câu hỏi thường gặp](./ocr-faq).
:::