---
id: arm64-chromedriver
title: Chromedriver trên ARM64
description: Cách WebdriverIO thiết lập Chromedriver trên macOS, Windows và Linux ARM64, và cách xử lý khi không có driver Linux ARM64 phù hợp.
---

WebdriverIO tự động thiết lập Chromedriver trên ARM64. Trên **macOS** (Apple silicon), Chrome for Testing phát hành Chromedriver `mac-arm64` gốc cho mọi phiên bản, nên không cần thiết lập gì cả. Trên **Windows 11 on Arm**, nó cũng hoạt động mà không cần cấu hình: Chrome for Testing không phát hành Chromedriver `win-arm64`, nhưng Chromedriver `win64` (x64) của nó chạy dưới [cơ chế giả lập x64](https://learn.microsoft.com/en-us/windows/arm/apps-on-arm-x86-emulation) trong suốt của Windows và điều khiển được cả Chrome ARM64 đã cài đặt lẫn trình duyệt Chrome for Testing x64 mà WebdriverIO tải xuống trong các trường hợp khác. Trên **Linux ARM64**, các phiên bản Chrome cũ hơn `153.0.8001.0` cần được xem xét kỹ hơn, như được trình bày bên dưới.

## Linux ARM64 {#linux-arm64}

Chrome for Testing xây dựng Chromedriver `linux-arm64` từ Chrome **`153.0.8001.0`** trở đi, và WebdriverIO sử dụng trực tiếp bản này. Đối với Chrome hoặc Chromium cũ hơn, chẳng hạn như bản được đặt làm `goog:chromeOptions.binary`, nó sẽ tải xuống Chromedriver đi kèm trong một [bản phát hành Electron](https://github.com/electron/electron/releases) khớp với phiên bản chính (major) Chromium được yêu cầu. Bản tải xuống này đến từ GitHub ngay cả khi `CHROMEDRIVER_CDNURL` được đặt, vì Chrome for Testing không có Chromedriver `linux-arm64` dưới `153.0.8001.0` để mirror có thể cung cấp; khi ngoại tuyến, hãy sử dụng Chromium và driver của bản phân phối (distribution) của bạn như được trình bày [bên dưới](#no-electron-release-ships-a-matching-chromedriver).

Chrome for Testing cũng không có bản build trình duyệt `linux-arm64` trước `153.0.8001.0`, vì vậy chỉ ghim `browserVersion` dưới phiên bản đó khi đi kèm với `goog:chromeOptions.binary` trỏ đến một trình duyệt ARM64.

## Ứng dụng Electron {#electron-apps}

`wdio:electronVersion` tải xuống Chromedriver đi kèm với một bản phát hành Electron nhất định, trên mọi nền tảng ARM64. Đối với ứng dụng Electron, Electron service sẽ đặt giá trị này từ phiên bản Electron của ứng dụng. Xem [Capabilities](capabilities#wdioelectronversion) để biết chi tiết.

## Khắc phục sự cố {#troubleshooting}

### Không có bản phát hành Electron nào đi kèm Chromedriver phù hợp {#no-electron-release-ships-a-matching-chromedriver}

Một số phiên bản chính của Chromium, chẳng hạn như 145, chưa bao giờ được phát hành trong một bản Electron nào. Khi đó WebdriverIO sẽ báo lỗi thay vì cài đặt một driver không khớp:

```
Chrome for Testing has no linux-arm64 Chromedriver before v153.0.8001.0, and no Electron release ships one for Chrome v145.0.7632.117. See https://webdriver.io/docs/arm64-chromedriver
```

Để giải quyết:

- **Sử dụng Chrome/Chromium `153.0.8001.0` trở lên** để Chrome for Testing cung cấp driver trực tiếp.
- **Trên Debian, sử dụng Chromium và driver của nó**, một cặp arm64 tương thích:
  ```bash
  sudo apt-get install -y chromium chromium-driver
  ```
  ```ts title="wdio.conf.ts"
  export const config: WebdriverIO.Config = {
      // ...
      capabilities: [{
          browserName: 'chrome',
          'goog:chromeOptions': { binary: '/usr/bin/chromium' },
          'wdio:chromedriverOptions': { binary: '/usr/bin/chromedriver' }
      }]
  }
  ```
- **Tự cung cấp Chromedriver của riêng bạn** với `wdio:chromedriverOptions.binary`, thao tác này sẽ vô hiệu hóa hoàn toàn việc tải xuống.

## Liên quan {#related}

- [Driver Binaries](driverbinaries): cách WebdriverIO tải xuống và lưu bộ nhớ đệm các driver trình duyệt, bao gồm cả phương án dự phòng khi Chrome for Testing gặp lỗi.
- [Capabilities](capabilities#wdioelectronversion): tùy chọn `wdio:electronVersion`.