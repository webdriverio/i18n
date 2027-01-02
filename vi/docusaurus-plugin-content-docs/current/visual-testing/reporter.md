---
id: visual-reporter
title: Visual Reporter
description: "Tạo và duyệt Visual Reporter để xem lại các khác biệt của kiểm thử trực quan từ đầu ra JSON của @wdio/visual-service, trên máy cục bộ hoặc trong CI."
---

Visual Reporter là một tính năng mới được giới thiệu trong `@wdio/visual-service`, bắt đầu từ phiên bản [v5.2.0](https://github.com/webdriverio/visual-testing/releases/tag/%40wdio%2Fvisual-service%405.2.0). Reporter này cho phép người dùng trực quan hóa các báo cáo diff dạng JSON được tạo bởi dịch vụ Visual Testing và chuyển đổi chúng thành định dạng dễ đọc cho con người. Nó giúp các nhóm phân tích và quản lý kết quả kiểm thử trực quan tốt hơn bằng cách cung cấp giao diện đồ họa để xem lại kết quả đầu ra.

Để sử dụng tính năng này, hãy đảm bảo bạn có cấu hình cần thiết để tạo tệp `output.json`. Tài liệu này sẽ hướng dẫn bạn cách thiết lập, chạy và hiểu về Visual Reporter.

# Điều kiện tiên quyết

Trước khi sử dụng Visual Reporter, hãy đảm bảo bạn đã cấu hình dịch vụ Visual Testing để tạo các tệp báo cáo JSON:

```ts
export const config = {
    // ...
    services: [
        [
            "visual",
            {
                createJsonReportFiles: true, // Generates the output.json file
            },
        ],
    ],
};
```

Để biết hướng dẫn thiết lập chi tiết hơn, hãy tham khảo [Tài liệu Visual Testing](./) của WebdriverIO hoặc [`createJsonReportFiles`](./service-options.md#createjsonreportfiles-new)

# Cài đặt

Để cài đặt Visual Reporter, hãy thêm nó làm dependency phát triển cho dự án của bạn bằng npm:

```bash
npm install @wdio/visual-reporter --save-dev
```

Điều này sẽ đảm bảo các tệp cần thiết có sẵn để tạo báo cáo từ các bài kiểm thử trực quan của bạn.

# Cách sử dụng

## Tạo báo cáo trực quan {#building-the-visual-report}

Sau khi bạn đã chạy các bài kiểm thử Visual và chúng đã tạo ra tệp `output.json`, bạn có thể tạo báo cáo trực quan bằng CLI hoặc bằng các lời nhắc tương tác.

### Sử dụng CLI {#cli-usage}

Bạn có thể sử dụng lệnh CLI để tạo báo cáo bằng cách chạy:

```bash
npx wdio-visual-reporter --jsonOutput=<path-to-output.json> --reportFolder=<path-to-store-report> --logLevel=debug
```

#### Các tùy chọn bắt buộc: {#required-options}

-   `--jsonOutput`: Đường dẫn tương đối đến tệp `output.json` được tạo bởi dịch vụ Visual Testing. Đường dẫn này là tương đối so với thư mục mà bạn thực thi lệnh.
-   `--reportFolder`: Thư mục tương đối nơi báo cáo được tạo sẽ được lưu trữ. Đường dẫn này cũng là tương đối so với thư mục mà bạn thực thi lệnh.

#### Các tùy chọn không bắt buộc: {#optional-options}

-   `--logLevel`: Đặt thành `debug` để nhận log chi tiết, đặc biệt hữu ích khi khắc phục sự cố.

#### Ví dụ {#example}

```bash
npx wdio-visual-reporter --jsonOutput=/path/to/output.json --reportFolder=/path/to/report --logLevel=debug
```

Lệnh này sẽ tạo báo cáo trong thư mục được chỉ định và hiển thị phản hồi trong console. Ví dụ:

```bash
✔ Build output copied successfully to "/path/to/report".
⠋ Prepare report assets...
✔ Successfully generated the report assets.
```

#### Xem báo cáo {#viewing-the-report}

:::warning
Mở trực tiếp `path/to/report/index.html` trong trình duyệt **mà không phục vụ nó từ một server cục bộ** sẽ **KHÔNG** hoạt động.
:::

Để xem báo cáo, bạn cần sử dụng một server đơn giản như [sirv-cli](https://www.npmjs.com/package/sirv-cli). Bạn có thể khởi động server bằng lệnh sau:

```bash
npx sirv-cli /path/to/report --single
```

Lệnh này sẽ tạo ra log tương tự như ví dụ dưới đây. Lưu ý rằng số cổng có thể khác nhau:

```logs
  Your application is ready~! 🚀

  - Local:      http://localhost:8080
  - Network:    Add `--host` to expose

────────────────── LOGS ──────────────────
```

Bây giờ bạn có thể xem báo cáo bằng cách mở URL được cung cấp trong trình duyệt của mình.

### Sử dụng lời nhắc tương tác {#using-interactive-prompts}

Ngoài ra, bạn có thể chạy lệnh sau và trả lời các lời nhắc để tạo báo cáo:

```bash
npx @wdio/visual-reporter
```

Các lời nhắc sẽ hướng dẫn bạn cung cấp các đường dẫn và tùy chọn cần thiết. Cuối cùng, lời nhắc tương tác cũng sẽ hỏi bạn có muốn khởi động server để xem báo cáo hay không. Nếu bạn chọn khởi động server, công cụ sẽ chạy một server đơn giản và hiển thị một URL trong log. Bạn có thể mở URL này trong trình duyệt để xem báo cáo.

![Visual Reporter CLI](/img/visual/cli-screen-recording.gif)

![Visual Reporter](/img/visual/visual-reporter.gif)

#### Xem báo cáo {#viewing-the-report-1}

:::warning
Mở trực tiếp `path/to/report/index.html` trong trình duyệt **mà không phục vụ nó từ một server cục bộ** sẽ **KHÔNG** hoạt động.
:::

Nếu bạn đã chọn **không** khởi động server thông qua lời nhắc tương tác, bạn vẫn có thể xem báo cáo bằng cách chạy thủ công lệnh sau:

```bash
npx sirv-cli /path/to/report --single
```

Lệnh này sẽ tạo ra log tương tự như ví dụ dưới đây. Lưu ý rằng số cổng có thể khác nhau:

```logs
  Your application is ready~! 🚀

  - Local:      http://localhost:8080
  - Network:    Add `--host` to expose

────────────────── LOGS ──────────────────
```

Bây giờ bạn có thể xem báo cáo bằng cách mở URL được cung cấp trong trình duyệt của mình.

# Demo báo cáo

Để xem ví dụ về giao diện của báo cáo, hãy truy cập [bản demo trên GitHub Pages](https://webdriverio.github.io/visual-testing/) của chúng tôi.

# Tìm hiểu về báo cáo trực quan

Visual Reporter cung cấp một chế độ xem có tổ chức về kết quả kiểm thử trực quan của bạn. Với mỗi lần chạy kiểm thử, bạn có thể:

-   Dễ dàng điều hướng giữa các test case và xem kết quả tổng hợp.
-   Xem lại metadata như tên bài kiểm thử, trình duyệt được sử dụng và kết quả so sánh.
-   Xem các hình ảnh diff cho thấy vị trí phát hiện ra sự khác biệt về mặt hình ảnh.

Cách thể hiện trực quan này giúp đơn giản hóa việc phân tích kết quả kiểm thử, giúp bạn dễ dàng xác định và xử lý các lỗi hồi quy về mặt hình ảnh (visual regression).

# Tích hợp CI

Chúng tôi đang làm việc để hỗ trợ các công cụ CI khác nhau như Jenkins, GitHub Actions, v.v. Nếu bạn muốn giúp đỡ chúng tôi, vui lòng liên hệ với chúng tôi trên [Discord - Visual Testing](https://discord.com/channels/1097401827202445382/1186908940286574642).