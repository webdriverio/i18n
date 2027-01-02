---
id: desktop
title: Ứng dụng Desktop
description: Chọn cấu hình WebdriverIO phù hợp cho ứng dụng macOS native và cho các ứng dụng Electron, Tauri và Dioxus trên macOS, Windows và Linux, rồi chạy bài kiểm thử đầu tiên.
---

Cách WebdriverIO tự động hóa một ứng dụng desktop phụ thuộc vào cách ứng dụng đó được xây dựng. Các ứng dụng macOS native được tự động hóa thông qua [Appium](/docs/appium) với driver Mac2 (`'appium:automationName': 'Mac2'`), yêu cầu Xcode. Các ứng dụng được xây dựng bằng framework dựa trên web được điều khiển thông qua engine trình duyệt nhúng của chúng bởi một service WebdriverIO chuyên dụng. [Electron service](/docs/desktop-testing/electron) sử dụng Chromium thông qua Chromedriver được cài đặt tự động và cũng có thể gọi các API main-process của Electron. [Tauri service](/docs/desktop-testing/tauri) và [Dioxus service](/docs/desktop-testing/dioxus) điều khiển webview của hệ điều hành: WebView2 trên Windows, WKWebView trên macOS và WebKitGTK trên Linux. Ba service này chạy cùng một bộ kiểm thử trên Windows, macOS và Linux. Hiện tại chưa có driver được khuyến nghị cho các ứng dụng Windows native: Windows Driver của Appium được xây dựng trên WinAppDriver của Microsoft, vốn không còn được bảo trì. Không có tài liệu hỗ trợ cho việc tự động hóa các ứng dụng Linux native tùy ý.

| Loại ứng dụng | macOS | Windows | Linux | Cách thực hiện |
|----------|-------|---------|-------|-----|
| Ứng dụng native | Có | Không khuyến nghị | Không có tài liệu | Appium Mac2 driver |
| Electron | Có | Có | Có | `@wdio/electron-service` (Chromedriver) |
| Tauri | Có | Có | Có | `@wdio/tauri-service` (plugin nhúng, `tauri-driver` hoặc CrabNebula) |
| Dioxus | Có | Có | Có | `@wdio/dioxus-service` (driver nhúng; driver bên ngoài chỉ trên Windows) |

## Bắt đầu nhanh {#quick-start}

`npm create wdio@latest ./` tạo khung cho tất cả các loại này. Chọn "Desktop Testing - of Electron, Tauri, Dioxus, or macOS Applications" rồi chọn framework của bạn. Mọi cấu hình dưới đây cũng cần `@wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter tsx` và một tệp `tsconfig.json` với `"types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]`.

### Electron (macOS, Windows, Linux) {#electron-macos-windows-linux}

```sh
npm install --save-dev @wdio/electron-service
```

```ts title="wdio.conf.ts"
/// <reference types="@wdio/electron-service" />
export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        browserName: 'electron',
        'wdio:electronServiceOptions': {
            // chỉ cần thiết nếu việc tự động phát hiện output của Electron Forge / electron-builder thất bại
            // appBinaryPath: './dist-electron/linux-unpacked/myApp',
            appArgs: []
        }
    }],
    services: ['electron'],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/app.e2e.ts"
import { browser } from '@wdio/globals'

describe('Electron Testing', () => {
    it('should print application title', async () => {
        console.log('Hello', await browser.getTitle(), 'application!')
    })
})
```

Sử dụng `browser.electron.execute((electron, ...args) => { ... })` để chạy mã trong main process, và `browser.electron.mock()` để mock các API của Electron.

### Ứng dụng macOS native (Appium Mac2) {#native-macos-app-appium-mac2}

```sh
npm install --save-dev @wdio/appium-service appium appium-mac2-driver
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    port: 4723,
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        platformName: 'Mac',
        'appium:automationName': 'Mac2',
        'appium:bundleId': 'com.apple.calculator'
    }],
    services: ['appium'],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/calculator.e2e.ts"
import { expect, $ } from '@wdio/globals'

describe('MacOS Testing', () => {
    it('should calculate the meaning of life', async function () {
        await $('//XCUIElementTypeButton[@label="seven"]').click()
        await $('//XCUIElementTypeButton[@label="multiply"]').click()
        await $('//XCUIElementTypeButton[@label="six"]').click()
        await $('//XCUIElementTypeButton[@title="="]').click()
        await expect($('//XCUIElementTypeStaticText[@label="main display"]')).toHaveText('42')
    })
})
```

`appium:bundleId` chọn ứng dụng sẽ được khởi chạy khi bắt đầu session.

### Tauri và Dioxus {#tauri-and-dioxus}

Cả hai đều cần bổ sung phía Rust vào ứng dụng của bạn, vì vậy hãy làm theo hướng dẫn bắt đầu nhanh của chúng:

- Tauri: thêm crate `tauri-plugin-wdio-webdriver` (provider nhúng), sau đó sử dụng `services: [['tauri', { appBinaryPath: './src-tauri/target/release/my-tauri-app', driverProvider: 'embedded' }]]`. Xem [Tauri Quick Start](/docs/desktop-testing/tauri/quick-start).
- Dioxus: thêm crate `wdio-dioxus-bridge` và tạo một bản build debug (`cargo build`). Sau đó sử dụng `services: [['dioxus', { driverProvider: 'embedded' }]]` với `browserName: 'dioxus'` và `'dioxus:options': { application: './target/debug/my-app' }`. Xem [Dioxus Quick Start](/docs/desktop-testing/dioxus/quick-start).

## Chọn hướng đi của bạn {#choose-your-path}

- [macOS](/docs/desktop-testing/macos): ứng dụng macOS native với Appium và driver Mac2.
- [Windows](/docs/desktop-testing/windows): tình trạng hiện tại của việc tự động hóa ứng dụng Windows native.
- [Electron](/docs/desktop-testing/electron): cài đặt, sau đó là [cấu hình](/docs/desktop-testing/electron/configuration) (bao gồm đường dẫn binary theo từng hệ điều hành), [truy cập API của Electron](/docs/desktop-testing/electron/api), [tham chiếu API và mocking](/docs/desktop-testing/electron/api-reference), [quản lý cửa sổ](/docs/desktop-testing/electron/window-management), [deeplink](/docs/desktop-testing/electron/deeplink-testing), [chế độ standalone](/docs/desktop-testing/electron/standalone) và [gỡ lỗi](/docs/desktop-testing/electron/debugging).
- [Tauri](/docs/desktop-testing/tauri): [hỗ trợ nền tảng](/docs/desktop-testing/tauri/platform-support), [cấu hình](/docs/desktop-testing/tauri/configuration), [cài đặt plugin](/docs/desktop-testing/tauri/plugin-setup), [CrabNebula](/docs/desktop-testing/tauri/crabnebula-setup), [Edge WebDriver trên Windows](/docs/desktop-testing/tauri/edge-webdriver-windows), [ví dụ sử dụng](/docs/desktop-testing/tauri/usage-examples) và [tham chiếu API](/docs/desktop-testing/tauri/api).
- [Dioxus](/docs/desktop-testing/dioxus): [hỗ trợ nền tảng](/docs/desktop-testing/dioxus/platform-support), [cấu hình](/docs/desktop-testing/dioxus/configuration), [cài đặt bridge](/docs/desktop-testing/dioxus/plugin-setup), [chế độ trình duyệt](/docs/desktop-testing/dioxus/browser-mode) (kiểm thử chỉ phần frontend trong Chrome với các lệnh được mock), [ví dụ sử dụng](/docs/desktop-testing/dioxus/usage-examples) và [tham chiếu API](/docs/desktop-testing/dioxus/api).
- [Multi-remote](/docs/multiremote): các service Electron, Tauri và Dioxus hỗ trợ session multi-remote, ví dụ hai instance ứng dụng trong một bài kiểm thử.

## Linux {#linux}

Trên Linux, WebdriverIO điều khiển các ứng dụng Electron, Tauri và Dioxus. Những điều cần biết:

- CI headless: các ứng dụng này cần một display server. Khi không có display nào, testrunner sẽ khởi động Weston, hoặc Xvfb làm phương án dự phòng. Đặt `displayServerAutoInstall: true` để cài đặt một display server nếu chưa có cái nào được cài. Ngoài ra, bạn có thể bọc testrunner bằng xvfb-run, ví dụ `xvfb-run -a npx wdio run wdio.conf.ts`. Xem [Headless & Display Servers](/docs/headless-and-display-servers).
- Tauri với provider `official` cần WebKitWebDriver (gói `webkit2gtk-driver`). Provider `embedded` không cần driver bên ngoài.
- Dioxus chỉ hỗ trợ provider `embedded` trên Linux, và việc build ứng dụng Dioxus yêu cầu các thư viện phát triển WebKitGTK.
- Electron trên Ubuntu 24.04+ và các bản phân phối khác có bật AppArmor: đặt tùy chọn service `apparmorAutoInstall` nếu Electron không khởi động được.

## Khắc phục sự cố {#troubleshooting}

- Electron: [Các vấn đề thường gặp](/docs/desktop-testing/electron/common-issues), ví dụ "DevToolsActivePort file doesn't exist" trong CI.
- Tauri: [Khắc phục sự cố](/docs/desktop-testing/tauri/troubleshooting), bao gồm việc không khớp phiên bản giữa Edge WebDriver và WebView2.
- Dioxus: [Khắc phục sự cố](/docs/desktop-testing/dioxus/troubleshooting).
- macOS: xem dự án [Appium Mac2 Driver](https://appium.github.io/appium-mac2-driver/) để biết cách cài đặt dành riêng cho driver, chẳng hạn như Xcode.

## Các bước tiếp theo {#next-steps}

- Tham chiếu [Cấu hình](/docs/configuration) cho mọi tùy chọn của `wdio.conf.ts`.
- Các tùy chọn của [Appium Service](/docs/appium-service) cho cấu hình Mac2.
- Các nền tảng khác: [Trình duyệt web](/docs/platforms/web), [Ứng dụng di động](/docs/platforms/mobile), [Tiện ích mở rộng & Trình soạn thảo](/docs/platforms/apps-and-extensions).