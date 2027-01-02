---
id: browserstack
title: Kiểm thử khả năng truy cập với BrowserStack
description: "Thêm các lần quét khả năng truy cập tự động vào các bài kiểm thử WebdriverIO chạy trên BrowserStack Automate và xem xét các vấn đề được phát hiện trong báo cáo của BrowserStack."
---

# Kiểm thử khả năng truy cập với BrowserStack

Bạn có thể dễ dàng tích hợp các bài kiểm thử khả năng truy cập vào bộ kiểm thử WebdriverIO của mình bằng cách sử dụng [tính năng Automated tests của BrowserStack Accessibility Testing](https://www.browserstack.com/docs/accessibility/automated-tests?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation).

## Ưu điểm của Automated Tests trong BrowserStack Accessibility Testing {#advantages-of-automated-tests-in-browserstack-accessibility-testing}

Để sử dụng Automated tests trong BrowserStack Accessibility Testing, các bài kiểm thử của bạn cần được chạy trên BrowserStack Automate.

Sau đây là những ưu điểm của Automated tests:

* Tích hợp liền mạch vào bộ kiểm thử tự động hiện có của bạn.
* Không cần thay đổi mã trong các test case.
* Không cần bảo trì thêm cho việc kiểm thử khả năng truy cập.
* Nắm bắt xu hướng theo thời gian và có được thông tin chi tiết về các test case.

## Bắt đầu với BrowserStack Accessibility Testing {#get-started-with-browserstack-accessibility-testing}

Làm theo các bước sau để tích hợp bộ kiểm thử WebdriverIO của bạn với Accessibility Testing của BrowserStack:

1. Cài đặt gói npm `@wdio/browserstack-service`.

```bash npm2yarn
npm install --save-dev @wdio/browserstack-service
```

2. Cập nhật tệp cấu hình `wdio.conf.js`.

```javascript
exports.config = {
    //...
    user: '<browserstack_username>' || process.env.BROWSERSTACK_USERNAME,
    key: '<browserstack_access_key>' || process.env.BROWSERSTACK_ACCESS_KEY,
    commonCapabilities: {
      'bstack:options': {
        projectName: "Your static project name goes here",
        buildName: "Your static build/job name goes here"
      }
    },
    services: [
      ['browserstack', {
        accessibility: true,
        // Các tùy chọn cấu hình không bắt buộc
        accessibilityOptions: {
          'wcagVersion': 'wcag21a',
          'includeIssueType': {
            'bestPractice': false,
            'needsReview': true
          },
          'includeTagsInTestingScope': ['Specify tags of test cases to be included'],
          'excludeTagsInTestingScope': ['Specify tags of test cases to be excluded']
        },
      }]
    ],
    //...
  };
```

Bạn có thể xem hướng dẫn chi tiết [tại đây](https://www.browserstack.com/docs/accessibility/automated-tests/get-started/webdriverio?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation).