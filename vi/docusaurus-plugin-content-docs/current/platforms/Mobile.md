---
id: mobile
title: Ứng dụng di động
description: Thiết lập và chạy các bài kiểm thử WebdriverIO cho ứng dụng native, hybrid và web di động trên Android và iOS emulator, simulator, thiết bị thật và device cloud.
---

WebdriverIO tự động hóa Android và iOS thông qua [Appium](/docs/appium), công cụ sử dụng giao thức WebDriver. Các bài kiểm thử của bạn dùng cùng đối tượng `browser` (có bí danh là `driver`), các selector `$`/`$$` và các matcher `expect` như khi kiểm thử trình duyệt. Appium định tuyến mỗi phiên đến một platform driver được chọn bởi `appium:automationName`. Với Android, đó là `UiAutomator2`, cùng với Espresso là lựa chọn thay thế mở ra thêm các chiến lược selector. Với iOS và iPadOS, đó là `XCUITest`. Với các driver này, bạn có thể kiểm thử ứng dụng native và web di động trên Chrome trên Android hoặc Safari trên iOS. Bạn cũng có thể kiểm thử ứng dụng hybrid, chuyển đổi giữa native context và các webview được nhúng. Các phiên có thể chạy trên Android emulator, iOS simulator, thiết bị thật hoặc các device cloud như Sauce Labs, BrowserStack, TestingBot và TestMu AI. [`@wdio/appium-service`](/docs/appium-service) sẽ tự động khởi động và dừng một Appium server cục bộ cho bạn. Bên cạnh Appium API gốc, WebdriverIO bổ sung các [lệnh di động](/docs/api/mobile) đa nền tảng như `tap`, `swipe`, `longPress`, `scrollIntoView` và `switchContext`.

## Bắt đầu nhanh {#quick-start}

Điều kiện tiên quyết: Android Studio với Android SDK và một emulator cho Android; Xcode và một simulator trên macOS cho iOS. `npx appium-installer` sẽ hướng dẫn bạn thiết lập môi trường, và `npm init wdio@latest .` tạo khung cho một dự án di động (chọn Android hoặc iOS). Để thiết lập thủ công:

```sh
npm install --save-dev @wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter @wdio/appium-service appium tsx
npx appium driver install uiautomator2   # Android
npx appium driver install xcuitest       # iOS
```

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    port: 4723,
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        platformName: 'Android',
        'appium:deviceName': 'Android GoogleAPI Emulator',
        'appium:platformVersion': '12.0',
        'appium:automationName': 'UiAutomator2',
        'appium:app': './path/to/app.apk'
    }],
    services: ['appium'],
    logLevel: 'info',
    waitforTimeout: 10000,
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/app.e2e.ts"
import { expect, driver, $ } from '@wdio/globals'

describe('My app', () => {
    it('should open the contacts screen', async () => {
        await $('~Contacts').click()
        await expect($('~Add contact')).toBeDisplayed()
    })

    it('should interact with a webview', async () => {
        await driver.switchContext({ title: 'My Webview Title' })
        await expect($('h1')).toBeDisplayed()
    })
})
```

```sh
npx wdio run ./wdio.conf.ts
```

`~` là selector accessibility id: nó ánh xạ tới `content-description` trên Android và `accessibilityIdentifier` trên iOS, và là chiến lược đa nền tảng được khuyến nghị. Hãy thay các id mẫu, tiêu đề webview và đường dẫn ứng dụng bằng giá trị của riêng bạn.

Các mục tiêu khác chỉ cần thay đổi capabilities:

```ts title="iOS simulator (native app)"
{
    platformName: 'iOS',
    'appium:deviceName': 'iPhone Simulator',
    'appium:platformVersion': '16.4',
    'appium:automationName': 'XCUITest',
    'appium:app': './path/to/MyApp.app' // .app cho simulator, .ipa đã ký cho thiết bị thật
}
```

```ts title="Mobile web (Chrome on an Android emulator)"
{
    platformName: 'Android',
    browserName: 'Chrome',
    'appium:deviceName': 'Android GoogleAPI Emulator',
    'appium:platformVersion': '12.0',
    'appium:automationName': 'UiAutomator2'
}
```

Với web di động trên iOS, hãy dùng `platformName: 'iOS'`, `browserName: 'Safari'` và `'appium:automationName': 'XCUITest'`.

## Chọn hướng đi của bạn {#choose-your-path}

- [Thiết lập Appium](/docs/appium): các nền tảng mà Appium hỗ trợ (iOS, Android, Tizen, ứng dụng TV) và cách cài đặt bộ công cụ.
- [Appium Service](/docs/appium-service): các tùy chọn của service (`args`, `command`, `logPath`), `npx start-appium-inspector` để mở Appium Inspector, và một trình tối ưu hóa (beta) cho các selector XPath chậm.
- [Lệnh di động](/docs/api/mobile): các cử chỉ và hàm hỗ trợ đa nền tảng. Bao gồm ứng dụng hybrid với [`getContexts`](/docs/api/mobile/getContexts) và [`switchContext`](/docs/api/mobile/switchContext), cùng các capabilities webview cho iOS.
- [Selector di động](/docs/selectors#mobile-selectors): accessibility id, Android UiAutomator, Espresso data/view matcher và iOS predicate string cùng class chain.
- [Lệnh giao thức Appium](/docs/api/appium): các endpoint Appium gốc có sẵn trên `driver`.
- [Ứng dụng Flutter](/docs/flutter-testing/introduction): lý do Flutter cần Appium Flutter Driver, sau đó [chuẩn bị ứng dụng](/docs/flutter-testing/preparing-flutter-application), [cấu hình Appium](/docs/flutter-testing/base-appium-configuration), [thiết lập WebdriverIO](/docs/flutter-testing/setting-up-webdriverio) và [viết bài kiểm thử](/docs/flutter-testing/writing-tests).
- [Dịch vụ đám mây](/docs/cloudservices): kết nối với Sauce Labs, BrowserStack, TestingBot, TestMu AI, Perfecto hoặc RobotActions để chạy trên các thiết bị thật được lưu trữ.
- [Kiểm thử trực quan](/docs/visual-testing): so sánh hình ảnh cho ứng dụng native, ứng dụng hybrid và trình duyệt di động. Với Percy trên di động, xem [App Percy](/docs/visual-testing/integrate-with-app-percy).
- [Multi-remote](/docs/multiremote): điều phối nhiều thiết bị hoặc trình duyệt trong cùng một bài kiểm thử.

Giả lập viewport của thiết bị trong trình duyệt desktop bằng [`browser.emulate('device', ...)`](/docs/emulation) không phải là kiểm thử di động. Engine của trình duyệt desktop khác với engine trên di động, vì vậy hãy dùng Appium với một trình duyệt di động thật.

## Khắc phục sự cố {#troubleshooting}

- Phiên không khởi động: hãy đảm bảo Appium driver tương ứng với `appium:automationName` của bạn đã được cài đặt và emulator hoặc simulator đang chạy. Dùng `port: 4723` trừ khi bạn đã thay đổi cổng Appium.
- iOS không tìm thấy webview: thử `appium:webviewConnectRetries`, `appium:webviewConnectTimeout` hoặc `appium:includeSafariInWebviews` (xem [Ứng dụng Hybrid](/docs/api/mobile#hybrid-apps)).
- Webview Android xuất hiện chậm: điều chỉnh `androidWebviewConnectionRetryTime` và `androidWebviewConnectTimeout` trên `getContexts`/`switchContext`.
- Không tìm thấy widget Flutter bằng selector native: điều này là bình thường. Hãy dùng Flutter driver và các finder được mô tả trong [hướng dẫn Flutter](/docs/flutter-testing/introduction).

## Các bước tiếp theo {#next-steps}

- Tài liệu tham khảo về [Cấu hình](/docs/configuration) và [Capabilities](/docs/capabilities).
- [Page Object Pattern](/docs/pageobjects) để chia sẻ các màn hình giữa spec Android và iOS.
- [MCP](/docs/mcp) để cho phép một AI agent điều khiển các phiên iOS và Android thông qua Appium.
- Các nền tảng khác: [Trình duyệt web](/docs/platforms/web), [Ứng dụng desktop](/docs/platforms/desktop), [Tiện ích mở rộng & Trình soạn thảo](/docs/platforms/apps-and-extensions).