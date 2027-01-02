---
id: globals
title: Biến toàn cục
description: Tìm hiểu về các phương thức và đối tượng toàn cục mà WebdriverIO cung cấp trong các tệp kiểm thử của bạn.
---

Trong các tệp kiểm thử của bạn, WebdriverIO đặt mỗi phương thức và đối tượng sau vào môi trường toàn cục. Bạn không cần phải import bất cứ thứ gì để sử dụng chúng. Tuy nhiên, nếu bạn thích import một cách tường minh, bạn có thể dùng `import { browser, $, $$, expect } from '@wdio/globals'` và đặt `injectGlobals: false` trong cấu hình WDIO của bạn.

Các đối tượng toàn cục sau đây được thiết lập nếu không được cấu hình khác:

- `browser`: [Đối tượng Browser](https://webdriver.io/docs/api/browser) của WebdriverIO
- `driver`: bí danh của `browser` (được sử dụng khi chạy kiểm thử trên thiết bị di động)
- `multiRemoteBrowser`: bí danh của `browser` hoặc `driver` nhưng chỉ được thiết lập cho các phiên [multi-remote](/docs/multiremote)
- `$`: lệnh để lấy một phần tử (xem thêm trong [tài liệu API](/docs/api/browser/$))
- `$$`: lệnh để lấy nhiều phần tử (xem thêm trong [tài liệu API](/docs/api/browser/$$))
- `expect`: framework assertion cho WebdriverIO (xem [tài liệu API](/docs/api/expect-webdriverio))

__Lưu ý:__ WebdriverIO không kiểm soát việc các framework được sử dụng (ví dụ: Mocha hoặc Jasmine) thiết lập các biến toàn cục khi khởi tạo môi trường của chúng.