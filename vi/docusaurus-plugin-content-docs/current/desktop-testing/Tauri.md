---
id: tauri
title: Tauri
description: "Kiểm thử ứng dụng desktop Tauri trên Windows, macOS và Linux bằng WebdriverIO Tauri service, sử dụng trình hướng dẫn thiết lập hoặc cấu hình thủ công."
---

[Tauri](https://tauri.app/) là một framework để xây dựng các ứng dụng desktop đa nền tảng nhẹ, bảo mật, sử dụng backend Rust và webview gốc của hệ điều hành. Tauri service của WebdriverIO tự động hóa việc phát hiện, khởi chạy và điều khiển các ứng dụng Tauri trên Windows (WebView2), macOS (WKWebView) và Linux (WebKitGTK), nhờ đó cùng một bộ kiểm thử có thể chạy ở mọi nơi.

Những lợi ích của việc sử dụng WebdriverIO để kiểm thử ứng dụng Tauri là:

- 🚗 tự động cung cấp lớp WebDriver — chọn `tauri-driver`, driver của CrabNebula, hoặc plugin nhúng trong ứng dụng
- 📦 phát hiện binary đa nền tảng (Edge WebView2 driver được đóng gói sẵn trên Windows)
- 🧩 `@wdio/tauri-plugin` tùy chọn để tích hợp phong phú hơn bên trong webview (`browser.tauri.execute`, mocking)
- 🔗 kiểm thử deeplink + protocol handler
- 🪵 chuyển tiếp log của Rust + frontend vào test reporter của WebdriverIO

## Bắt đầu {#getting-started}

Để khởi tạo một dự án WebdriverIO mới, hãy chạy:

```sh
npm create wdio@latest ./
```

Khi trình hướng dẫn hỏi bạn muốn thực hiện loại kiểm thử nào, hãy chọn _"Desktop Testing - of Electron, Tauri, or macOS Applications"_, sau đó chọn _Tauri_ ở bước chọn framework. Tiếp theo, trình hướng dẫn sẽ hỏi bạn muốn sử dụng WebDriver provider nào (`tauri-driver` chính thức, CrabNebula hoặc plugin nhúng) và liệu bạn có muốn dùng `@wdio/tauri-plugin` tùy chọn để tích hợp phong phú hơn hay không.

Trình hướng dẫn sẽ tự động cài đặt các gói npm và in ra stdout những phần bổ sung Cargo cần thiết để bạn dán vào tệp `src-tauri/Cargo.toml`.

## Thiết lập thủ công {#manual-setup}

Nếu bạn đã có sẵn một dự án WebdriverIO, hãy cài đặt service:

```sh
npm install --save-dev @wdio/tauri-service
# optional: richer in-webview integration
npm install --save-dev @wdio/tauri-plugin
```

Đối với plugin WebDriver nhúng (khuyến nghị — chạy máy chủ W3C bên trong ứng dụng của bạn, không cần `tauri-driver` bên ngoài), hãy thêm crate Cargo vào `src-tauri/Cargo.toml`:

```toml
[dependencies]
tauri-plugin-wdio-webdriver = "1"
```

…và đăng ký nó trong `src-tauri/src/lib.rs`:

```rust
tauri::Builder::default()
    .plugin(tauri_plugin_wdio_webdriver::init())
    // ...
```

Sau đó thêm service vào cấu hình của bạn:

```ts
// wdio.conf.ts
export const config: WebdriverIO.Config = {
    // ...
    services: [['tauri', {
        appBinaryPath: './src-tauri/target/release/my-tauri-app',
        driverProvider: 'embedded'
    }]]
}
```

Vậy là xong 🎉

Tìm hiểu thêm về [cấu hình Tauri Service](/docs/desktop-testing/tauri/configuration), [thiết lập Tauri plugin](/docs/desktop-testing/tauri/plugin-setup), [các lưu ý theo từng nền tảng](/docs/desktop-testing/tauri/platform-support) và [các mẫu sử dụng phổ biến](/docs/desktop-testing/tauri/usage-examples).