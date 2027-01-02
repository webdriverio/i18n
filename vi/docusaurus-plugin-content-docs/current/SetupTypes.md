---
id: setuptypes
title: Các Kiểu Thiết Lập
description: "So sánh các cách sử dụng WebdriverIO, từ protocol bindings thô đến chế độ standalone và WDIO testrunner, và chọn cách phù hợp."
---

WebdriverIO có thể được sử dụng cho nhiều mục đích khác nhau. Nó triển khai API của giao thức WebDriver và có thể chạy trình duyệt một cách tự động. Framework được thiết kế để hoạt động trong bất kỳ môi trường nào và cho mọi loại tác vụ. Nó độc lập với mọi framework của bên thứ ba và chỉ cần Node.js để chạy.

## Protocol Bindings {#protocol-bindings}

Đối với các tương tác cơ bản với giao thức WebDriver, WebdriverIO sử dụng protocol bindings riêng dựa trên gói NPM [`webdriver`](https://www.npmjs.com/package/webdriver):

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/setup/webdriver.js#L5-L20
```

Tất cả [các lệnh giao thức](api/webdriver) đều trả về phản hồi thô từ automation driver. Gói này rất nhẹ và __không__ có logic thông minh như auto-wait để đơn giản hóa việc tương tác với giao thức.

Các lệnh giao thức được áp dụng cho instance phụ thuộc vào phản hồi phiên ban đầu của driver. Ví dụ, nếu phản hồi cho biết một phiên di động đã được khởi tạo, gói sẽ áp dụng các lệnh Appium vào prototype của instance.

Để biết thêm thông tin về giao diện của gói `webdriver`, hãy xem [Modules API](/docs/api/modules).

[WebdriverIO DevTools](/docs/devtools) không phải là một giao thức tự động hóa. Đó là giao diện gỡ lỗi để theo dõi một lần chạy trực tiếp và phát lại các trace sau đó.

## Chế Độ Standalone {#standalone-mode}

Để đơn giản hóa việc tương tác với giao thức WebDriver, gói `webdriverio` triển khai nhiều lệnh khác nhau dựa trên giao thức (ví dụ: lệnh [`dragAndDrop`](api/element/dragAndDrop)) cùng các khái niệm cốt lõi như [bộ chọn thông minh](selectors) hoặc [auto-wait](autowait). Ví dụ ở trên có thể được đơn giản hóa như sau:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/setup/standalone.js#L2-L19
```

Sử dụng WebdriverIO ở chế độ standalone vẫn cho phép bạn truy cập tất cả các lệnh giao thức, đồng thời cung cấp một tập hợp mở rộng các lệnh bổ sung giúp tương tác với trình duyệt ở mức cao hơn. Nó cho phép bạn tích hợp công cụ tự động hóa này vào dự án (kiểm thử) của riêng bạn để tạo ra một thư viện tự động hóa mới. Các ví dụ phổ biến bao gồm [Oxygen](https://github.com/oxygenhq/oxygen) hoặc [CodeceptJS](http://codecept.io). Bạn cũng có thể viết các script Node thông thường để thu thập nội dung từ web (hoặc bất kỳ việc gì khác cần một trình duyệt đang chạy).

Nếu không có tùy chọn cụ thể nào được thiết lập, WebdriverIO sẽ luôn cố gắng tải xuống và thiết lập browser driver khớp với thuộc tính `browserName` trong capabilities của bạn. Đối với Chrome và Firefox, nó cũng có thể cài đặt chúng tùy thuộc vào việc có tìm thấy trình duyệt tương ứng trên máy hay không.

Để biết thêm thông tin về các giao diện của gói `webdriverio`, hãy xem [Modules API](/docs/api/modules).

## WDIO Testrunner {#the-wdio-testrunner}

Tuy nhiên, mục đích chính của WebdriverIO là kiểm thử end-to-end ở quy mô lớn. Vì vậy, chúng tôi đã triển khai một test runner giúp bạn xây dựng một bộ kiểm thử đáng tin cậy, dễ đọc và dễ bảo trì.

Test runner xử lý nhiều vấn đề thường gặp khi làm việc với các thư viện tự động hóa thông thường. Trước hết, nó tổ chức các lần chạy kiểm thử và chia nhỏ các test spec để các bài kiểm thử có thể được thực thi với mức độ đồng thời tối đa. Nó cũng xử lý việc quản lý phiên và cung cấp rất nhiều tính năng giúp bạn gỡ lỗi và tìm ra lỗi trong các bài kiểm thử.

Đây là cùng ví dụ ở trên, được viết dưới dạng test spec và được thực thi bởi WDIO:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/setup/testrunner.js
```

Test runner là một lớp trừu tượng của các framework kiểm thử phổ biến như Mocha, Jasmine hoặc Cucumber. Để chạy các bài kiểm thử bằng WDIO test runner, hãy xem phần [Bắt Đầu](gettingstarted) để biết thêm thông tin.

Để biết thêm thông tin về giao diện của gói testrunner `@wdio/cli`, hãy xem [Modules API](/docs/api/modules).