---
id: dioxus
title: Dioxus
description: "Kiểm thử ứng dụng desktop Dioxus trên Windows, macOS và Linux bằng dịch vụ WebdriverIO Dioxus, sử dụng trình hướng dẫn thiết lập hoặc cấu hình thủ công."
---

[Dioxus](https://dioxuslabs.com/) là một framework Rust để xây dựng ứng dụng đa nền tảng từ một codebase duy nhất. Các ứng dụng desktop của nó được hiển thị trong webview gốc của hệ điều hành (Wry), và dịch vụ Dioxus của WebdriverIO tự động hóa việc phát hiện, khởi chạy và điều khiển chúng trên Windows (WebView2), macOS (WKWebView) và Linux (WebKitGTK), nhờ đó cùng một bộ kiểm thử có thể hoạt động ở mọi nơi.

Những lợi ích khi sử dụng WebdriverIO để kiểm thử ứng dụng Dioxus là:

- 🚗 tự động cung cấp lớp WebDriver — driver nhúng trong tiến trình (embedded in-process) được khuyến nghị không cần bất kỳ tệp nhị phân driver bên ngoài nào trên mọi nền tảng
- 📦 phát hiện tệp nhị phân đa nền tảng (Edge WebView2 driver được đóng gói sẵn trên Windows cho provider `external`)
- 🧩 `browser.dioxus.execute()`, mocking và quản lý cửa sổ, được dịch vụ cung cấp thông qua crate `wdio-dioxus-bridge`
- 🔗 kiểm thử deeplink + protocol handler
- 🪵 chuyển tiếp log của Rust + frontend vào trình báo cáo kiểm thử của WebdriverIO

## Bắt đầu {#getting-started}

Để khởi tạo một dự án WebdriverIO mới, hãy chạy:

```sh
npm create wdio@latest ./
```

Khi trình hướng dẫn hỏi bạn muốn thực hiện loại kiểm thử nào, hãy chọn _"Desktop Testing - of Electron, Tauri, Dioxus, or macOS Applications"_, sau đó chọn _Dioxus_ ở lời nhắc chọn framework. Tiếp theo, trình hướng dẫn sẽ hỏi bạn muốn sử dụng WebDriver provider nào (driver nhúng trong tiến trình được khuyến nghị, hoặc driver bên ngoài chỉ dành cho Windows) và đường dẫn đến tệp nhị phân debug đã được build của bạn.

Trình hướng dẫn sẽ tự động cài đặt các gói npm và in ra stdout những phần bổ sung Cargo cần thiết để bạn dán vào `Cargo.toml`.

## Thiết lập thủ công {#manual-setup}

Nếu bạn đã có một dự án WebdriverIO, hãy cài đặt dịch vụ:

```sh
npm install --save-dev @wdio/dioxus-service
```

Việc kiểm thử yêu cầu crate `wdio-dioxus-bridge` — nó cho phép sử dụng `browser.dioxus.execute()`, mocking và thu thập log. Thêm nó vào `Cargo.toml` của bạn:

```toml
[dependencies]
wdio-dioxus-bridge = "1"
```

…và cài đặt nó vào cấu hình desktop Dioxus của bạn trong `src/main.rs`. Điều kiện `#[cfg(debug_assertions)]` giúp loại bỏ bridge khỏi các bản build release:

```rust
fn main() {
    let mut config = dioxus::desktop::Config::new();

    #[cfg(debug_assertions)]
    {
        config = wdio_dioxus_bridge::install(config);
    }

    dioxus::LaunchBuilder::desktop()
        .with_cfg(config)
        .launch(App);
}
```

Build ứng dụng để kiểm thử (bản build debug giữ cho bridge luôn hoạt động):

```sh
cargo build
```

Sau đó thêm dịch vụ và capabilities vào cấu hình của bạn:

```ts
// wdio.conf.ts
export const config: WebdriverIO.Config = {
    // ...
    services: [['dioxus', { driverProvider: 'embedded' }]],
    capabilities: [{
        browserName: 'dioxus',
        'dioxus:options': {
            application: './target/debug/my-app'
        }
    }]
}
```

Vậy là xong 🎉

Tìm hiểu thêm về [cấu hình Dioxus Service](/docs/desktop-testing/dioxus/configuration), [thiết lập bridge](/docs/desktop-testing/dioxus/plugin-setup), [các lưu ý theo từng nền tảng](/docs/desktop-testing/dioxus/platform-support) và [các mẫu sử dụng phổ biến](/docs/desktop-testing/dioxus/usage-examples).