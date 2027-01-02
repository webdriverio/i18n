---
id: testmuai
title: Kiểm thử khả năng truy cập với TestMu AI (trước đây là LambdaTest)
description: "Bật kiểm thử khả năng truy cập của TestMu AI (trước đây là LambdaTest) trong bộ kiểm thử WebdriverIO của bạn, cấu hình các tùy chọn quét và xem báo cáo khả năng truy cập."
---

# Kiểm thử khả năng truy cập với TestMu AI

Bạn có thể dễ dàng tích hợp các bài kiểm thử khả năng truy cập vào bộ kiểm thử WebdriverIO của mình bằng [TestMu AI Accessibility Testing](https://www.testmuai.com/support/docs/accessibility-automation-settings/).

## Ưu điểm của TestMu AI Accessibility Testing {#advantages-of-testmu-ai-accessibility-testing}

TestMu AI Accessibility Testing giúp bạn xác định và khắc phục các vấn đề về khả năng truy cập trong ứng dụng web của mình. Sau đây là những ưu điểm chính:

* Tích hợp liền mạch với hệ thống tự động hóa kiểm thử WebdriverIO hiện có của bạn.
* Tự động quét khả năng truy cập trong quá trình thực thi kiểm thử.
* Báo cáo toàn diện về mức độ tuân thủ WCAG.
* Theo dõi chi tiết các vấn đề kèm hướng dẫn khắc phục.
* Hỗ trợ nhiều tiêu chuẩn WCAG (WCAG 2.0, WCAG 2.1, WCAG 2.2).
* Thông tin chi tiết về khả năng truy cập theo thời gian thực trên bảng điều khiển TestMu AI.

## Bắt đầu với TestMu AI Accessibility Testing {#get-started-with-testmu-ai-accessibility-testing}

Thực hiện các bước sau để tích hợp bộ kiểm thử WebdriverIO của bạn với tính năng Accessibility Testing của TestMu AI:

1. Cài đặt gói dịch vụ WebdriverIO của TestMu AI.

```bash npm2yarn
npm install --save-dev @lambdatest/wdio-lambdatest-service
```

2. Cập nhật tệp cấu hình `wdio.conf.js` của bạn.

```javascript
exports.config = {
    //...
    user: process.env.LT_USERNAME || '<lambdatest_username>',
    key: process.env.LT_ACCESS_KEY || '<lambdatest_access_key>',

    capabilities: [{
        browserName: 'chrome',
        'LT:Options': {
            platform: 'Windows 10',
            version: 'latest',
            accessibility: true, // Bật kiểm thử khả năng truy cập
            accessibilityOptions: {
                wcagVersion: 'wcag21a', // Phiên bản WCAG (wcag20, wcag21a, wcag21aa, wcag22aa)
                bestPractice: false,
                needsReview: true
            }
        }
    }],

    services: [
        ['lambdatest', {
            tunnel: false
        }]
    ],
    //...
};
```

3. Chạy các bài kiểm thử như bình thường. TestMu AI sẽ tự động quét các vấn đề về khả năng truy cập trong quá trình thực thi kiểm thử.

```bash
npx wdio run wdio.conf.js
```

## Tùy chọn cấu hình {#configuration-options}

Đối tượng `accessibilityOptions` hỗ trợ các tham số sau:

* **wcagVersion**: Chỉ định phiên bản tiêu chuẩn WCAG dùng để kiểm thử
  - `wcag20` - WCAG 2.0 Cấp độ A
  - `wcag21a` - WCAG 2.1 Cấp độ A
  - `wcag21aa` - WCAG 2.1 Cấp độ AA (mặc định)
  - `wcag22aa` - WCAG 2.2 Cấp độ AA

* **bestPractice**: Bao gồm các khuyến nghị về thực hành tốt nhất (mặc định: `false`)

* **needsReview**: Bao gồm các vấn đề cần được xem xét thủ công (mặc định: `true`)

## Xem báo cáo khả năng truy cập {#viewing-accessibility-reports}

Sau khi các bài kiểm thử hoàn tất, bạn có thể xem báo cáo chi tiết về khả năng truy cập trên [Bảng điều khiển TestMu AI](https://automation.lambdatest.com/):

1. Điều hướng đến lần thực thi kiểm thử của bạn
2. Nhấp vào tab "Accessibility"
3. Xem xét các vấn đề đã được xác định cùng mức độ nghiêm trọng
4. Nhận hướng dẫn khắc phục cho từng vấn đề

Để biết thêm thông tin chi tiết, hãy truy cập [tài liệu TestMu AI Accessibility Automation](https://www.testmuai.com/support/docs/accessibility-automation-settings/).