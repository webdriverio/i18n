---
id: electron
title: Electron
description: "Kiểm thử ứng dụng Electron với dịch vụ WebdriverIO Electron, dịch vụ này tự động thiết lập Chromedriver, phát hiện tệp nhị phân ứng dụng của bạn và cho phép bạn mock các API của Electron."
---

Electron là một framework để xây dựng ứng dụng desktop bằng JavaScript, HTML và CSS. Bằng cách nhúng Chromium và Node.js vào tệp nhị phân của mình, Electron cho phép bạn duy trì một codebase JavaScript duy nhất và tạo ra các ứng dụng đa nền tảng hoạt động trên Windows, macOS và Linux — không yêu cầu kinh nghiệm phát triển native.

WebdriverIO cung cấp một dịch vụ tích hợp giúp đơn giản hóa việc tương tác với ứng dụng Electron của bạn và khiến việc kiểm thử trở nên rất dễ dàng. Những lợi ích khi sử dụng WebdriverIO để kiểm thử ứng dụng Electron là:

- 🚗 tự động thiết lập Chromedriver cần thiết
- 📦 tự động phát hiện đường dẫn ứng dụng Electron của bạn - hỗ trợ [Electron Forge](https://www.electronforge.io/) và [Electron Builder](https://www.electron.build/)
- 🧩 truy cập các API của Electron trong các bài kiểm thử của bạn
- 🕵️ mock các API của Electron thông qua một API tương tự Vitest

Bạn chỉ cần vài bước đơn giản để bắt đầu. Hãy xem video hướng dẫn bắt đầu từng bước đơn giản này từ kênh [WebdriverIO YouTube](https://www.youtube.com/@webdriverio):

<LiteYouTubeEmbed
    id="iQNxTdWedk0"
    title="Getting Started with ElectronJS Testing in WebdriverIO"
/>

Hoặc làm theo hướng dẫn trong phần sau đây.

## Bắt đầu {#getting-started}

Để khởi tạo một dự án WebdriverIO mới, hãy chạy:

```sh
npm create wdio@latest ./
```

Một trình hướng dẫn cài đặt sẽ dẫn dắt bạn qua quá trình này. Khi được hỏi bạn muốn thực hiện loại kiểm thử nào, hãy chọn _"Desktop Testing - of Electron, Tauri, or macOS Applications"_, sau đó chọn _Electron_ tại lời nhắc chọn framework. Tiếp theo, hãy cung cấp đường dẫn đến ứng dụng Electron đã được biên dịch của bạn, ví dụ: `./dist`, sau đó chỉ cần giữ các giá trị mặc định hoặc chỉnh sửa theo ý muốn của bạn.

Trình hướng dẫn cấu hình sẽ cài đặt tất cả các gói cần thiết và tạo một tệp `wdio.conf.js` hoặc `wdio.conf.ts` với cấu hình cần thiết để kiểm thử ứng dụng của bạn. Nếu bạn đồng ý tự động tạo một số tệp kiểm thử, bạn có thể chạy bài kiểm thử đầu tiên của mình thông qua `npm run wdio`.

## Thiết lập thủ công {#manual-setup}

Nếu bạn đã sử dụng WebdriverIO trong dự án của mình, bạn có thể bỏ qua trình hướng dẫn cài đặt và chỉ cần thêm các dependency sau:

```sh
npm install --save-dev @wdio/electron-service
```

Sau đó, bạn có thể sử dụng cấu hình sau:

```ts
// wdio.conf.ts
export const config: WebdriverIO.Config = {
    // ...
    services: [['electron', {
        appEntryPoint: './path/to/bundled/electron/main.bundle.js',
        appArgs: [/** ... */],
    }]]
}
```

Vậy là xong 🎉

Tìm hiểu thêm về [cách cấu hình Electron Service](/docs/desktop-testing/electron/configuration), [cách mock các API của Electron](/docs/desktop-testing/electron/api-reference) và [cách truy cập các API của Electron](/docs/desktop-testing/electron/api).