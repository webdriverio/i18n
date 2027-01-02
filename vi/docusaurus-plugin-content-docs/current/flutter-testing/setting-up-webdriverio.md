---
id: setting-up-webdriverio
title: Thiết lập WebdriverIO trong môi trường của bạn
description: "Cấu hình wdio.conf.ts và các capabilities của Appium để khởi chạy ứng dụng Flutter với Appium Flutter Driver trên Android và iOS."
---

Tệp `wdio.conf.ts` là tệp cấu hình cốt lõi của bất kỳ dự án WebdriverIO nào. Đây là nơi bạn xác định vị trí chạy các bài kiểm thử, các framework kiểm thử sẽ sử dụng, cũng như các `capabilities` cần thiết để Appium khởi tạo chính xác ứng dụng Flutter.

:::warning
`appium-flutter-driver` hoạt động khác với các driver native truyền thống (như `UiAutomator2` hoặc `XCUITest`). Nó giao tiếp với phần mở rộng kiểm thử của Flutter (`flutter_driver`) thông qua một giao thức tùy chỉnh. Vì vậy, các lệnh tự động hóa native tiêu chuẩn có thể không hoạt động theo cách tương tự hoặc có thể bắt buộc phải sử dụng `appium-flutter-finder`.

Để hiểu đầy đủ về các hạn chế, các lệnh được hỗ trợ và các phần mở rộng giao thức, hãy tham khảo kho lưu trữ chính thức của công cụ: [Appium Flutter Driver on GitHub](https://github.com/appium/appium-flutter-driver).
:::

### Cấu hình Capabilities (Android & iOS) {#capabilities-configuration-android--ios}

```typescript
export const config: WebdriverIO.Config = {
    // ... các cấu hình wdio.conf.ts khác (runner, specs, v.v.)
    

    services: [
        ['appium', {
            // WebdriverIO quản lý vòng đời của Appium server
            args: {},
            command: 'appium'
        }]
    ],

    capabilities: [
        // ==========================================
        // CẤU HÌNH ANDROID
        // ==========================================
        {
            'platformName': 'Android',
            'appium:automationName': 'Flutter', // Bắt buộc sử dụng Flutter driver
            'appium:deviceName': 'Android_Emulator', // Tên của trình giả lập đã cấu hình hoặc thiết bị thật
            // LƯU Ý VỀ ĐƯỜNG DẪN (Xem ghi chú về Hệ điều hành bên dưới)
            'appium:app': './build/app/outputs/flutter-apk/app-debug.apk', 
            'appium:autoGrantPermissions': true
        },
        
        // ==========================================
        // CẤU HÌNH IOS (Yêu cầu macOS)
        // ==========================================
        {
            'platformName': 'iOS',
            'appium:automationName': 'Flutter', // Bắt buộc sử dụng Flutter driver
            'appium:deviceName': 'iPhone Simulator', // Tên của trình giả lập iOS hoặc thiết bị thật
            'appium:platformVersion': '17.2', // Thay đổi thành phiên bản hệ điều hành mục tiêu của bạn
            // LƯU Ý VỀ ĐƯỜNG DẪN (Xem ghi chú về Hệ điều hành bên dưới)
            // Sử dụng .app cho iOS Simulator, hoặc .ipa cho thiết bị iOS thật
            'appium:app': './ios/build/Build/Products/Debug-iphonesimulator/Runner.app',
            'appium:noReset': false
        }
    ],

    // ... phần còn lại của cấu hình
};
```

### Lưu ý quan trọng về đường dẫn tệp (appium:app) {#important-observations-on-file-paths-appium}

Việc khai báo đường dẫn tệp nhị phân của ứng dụng (`.apk` cho Android, `.app` hoặc `.ipa` cho iOS) trong thuộc tính `appium:app` cần được chú ý cẩn thận tùy thuộc vào hệ điều hành và môi trường mục tiêu:

- **Trên Windows**: Hệ điều hành sử dụng dấu gạch chéo ngược (`\`) cho đường dẫn thư mục. Khi ánh xạ đường dẫn đến tệp `.apk` trên Windows, hãy đảm bảo bạn thoát (escape) các dấu gạch chéo ngược trong tệp cấu hình (ví dụ: `.\\build\\app\\outputs\\flutter-apk\\app-debug.apk`) hoặc sử dụng nhất quán dấu gạch chéo xuôi (`/`), vốn được Node.js phân tích chính xác.
- **Trên macOS / Linux**: Sử dụng các đường dẫn tiêu chuẩn với dấu gạch chéo xuôi (`/`). Hãy nhớ rằng các bản build iOS (`.app` cho Simulator hoặc `.ipa` cho thiết bị thật) chỉ có thể được biên dịch trong môi trường macOS.
- **iOS Simulator và thiết bị thật**: Sử dụng các gói `.app` khi chạy trên iOS Simulator và các gói `.ipa` đã được ký khi chạy trên thiết bị iOS vật lý.
- **Đường dẫn tuyệt đối và tương đối**: Rất khuyến khích sử dụng đường dẫn tương đối bắt đầu từ thư mục gốc của dự án (sử dụng `./`) để đảm bảo tính di động giữa các máy phát triển khác nhau và các môi trường Tích hợp liên tục (CI).