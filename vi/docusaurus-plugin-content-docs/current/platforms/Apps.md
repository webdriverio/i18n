---
id: apps-and-extensions
title: Tiện ích mở rộng & Trình soạn thảo
description: Tải một tiện ích mở rộng trình duyệt hoặc một tiện ích mở rộng VS Code vào phiên WebdriverIO và kiểm thử nó từ đầu đến cuối.
---

WebdriverIO kiểm thử các tiện ích mở rộng trình duyệt và tiện ích mở rộng trình soạn thảo bằng cách tải chúng vào ứng dụng chủ thực tế. Các tiện ích mở rộng trình duyệt (web) chạy bên trong Chrome hoặc Firefox. Bạn tải chúng thông qua các capability của trình duyệt: `--load-extension` hoặc một tệp `.crx` mã hóa base64 qua `goog:chromeOptions` trong Chrome, hoặc `browser.installAddOn()` cho tệp `.xpi` trong Firefox. Trong một phiên WebDriver BiDi, bạn cũng có thể cài đặt và gỡ bỏ một tiện ích mở rộng giữa phiên bằng `browser.installExtension()` và `browser.uninstallExtension()`. Safari không có phiên BiDi, vì vậy lệnh này không áp dụng cho Safari. Từ đó, bạn kiểm thử các content script và trang popup bằng các lệnh WebDriver thông thường. Các tiện ích mở rộng VS Code được kiểm thử bằng [`wdio-vscode-service`](/docs/wdio-vscode-service) của cộng đồng. Service này tải xuống VS Code (stable, insiders hoặc một phiên bản cụ thể) cùng Chromedriver tương ứng, sau đó khởi động VS Code với tiện ích mở rộng của bạn và các cài đặt người dùng tùy chỉnh. Các page object cho workbench có sẵn thông qua `browser.getWorkbench()`, và `browser.executeWorkbench()` chạy mã với VS Code API. Service này cũng có thể phục vụ VS Code trong trình duyệt để kiểm thử các tiện ích mở rộng web. Các plugin Obsidian cũng có một service từ cộng đồng.

## Bắt đầu nhanh {#quick-start}

Trước tiên, hãy cài đặt testrunner và hỗ trợ TypeScript:

```sh
npm install --save-dev @wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter tsx
```

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

### Tiện ích mở rộng Chrome {#chrome-extension}

Build tiện ích mở rộng của bạn vào một thư mục (ở đây là `./dist`) và tải nó bằng đối số Chrome `--load-extension`:

```ts title="wdio.conf.ts"
import path from 'node:path'
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))

export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
            args: [`--load-extension=${path.join(__dirname, 'dist')}`]
        }
    }],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/extension.e2e.ts"
import { expect, browser, $ } from '@wdio/globals'

describe('My Web Extension', () => {
    it('should inject its content script', async () => {
        await browser.url('https://webdriver.io')
        // thay bằng một phần tử mà content script của bạn thêm vào trang
        await expect($('#my-extension-root')).toBeExisting()
    })
})
```

Việc nhấp vào biểu tượng tiện ích mở rộng trên thanh công cụ không hoạt động. Để kiểm thử một `default_popup`, hãy tìm id của tiện ích mở rộng trên `chrome://extensions/` và mở `chrome-extension://<id>/<popup>.html` bằng `browser.url()`. [Hướng dẫn Web Extension](/docs/extension-testing/web-extensions#test-popup-modal-in-chrome) có sẵn một custom command `openExtensionPopup` cho việc này.

### Tiện ích mở rộng VS Code {#vs-code-extension}

```sh
npm install --save-dev wdio-vscode-service
```

Thêm `"wdio-vscode-service"` vào mảng `types` trong `tsconfig.json`.

```ts title="wdio.conf.ts"
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))

export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        browserName: 'vscode',
        browserVersion: 'stable', // cũng có thể là: "insiders" hoặc một phiên bản cụ thể, ví dụ "1.80.0"
        'wdio:vscodeOptions': {
            // trỏ đến thư mục chứa package.json của tiện ích mở rộng
            extensionPath: __dirname,
            userSettings: {
                'editor.fontSize': 14
            }
        }
    }],
    services: ['vscode'],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/vscode.e2e.ts"
import { browser, expect } from '@wdio/globals'

describe('VS Code Extension Testing', () => {
    it('should be able to load VSCode', async () => {
        const workbench = await browser.getWorkbench()
        expect(await workbench.getTitleBar().getTitle())
            .toContain('[Extension Development Host]')
    })
})
```

Để kiểm thử tiện ích mở rộng dưới dạng tiện ích mở rộng web của VS Code, hãy đặt `browserName: 'chrome'` và giữ nguyên `wdio:vscodeOptions`. Ở chế độ này, `browserVersion` chỉ có thể là `stable` hoặc `insiders`. Lệnh `npm create wdio@latest ./` với tùy chọn "VS Code Extension Testing" sẽ tạo sẵn thiết lập này cho bạn.

## Chọn hướng đi của bạn {#choose-your-path}

- [Kiểm thử Web Extension](/docs/extension-testing/web-extensions): tải tiện ích mở rộng trong Chrome (thư mục hoặc `.crx`) và Firefox (`.xpi` qua [`installAddOn`](/docs/api/gecko#installaddon)), hoặc cài đặt và gỡ bỏ tiện ích giữa phiên bằng [`installExtension`](/docs/api/browser/installExtension). Các tiện ích mở rộng web của Safari không được hỗ trợ.
- [Firefox Profile Service](/docs/firefox-profile-service): tạo một profile Firefox có kèm tiện ích mở rộng.
- [Kiểm thử VS Code Extension](/docs/extension-testing/vscode-extensions): cấu hình, thiết lập TypeScript, page object của workbench và `executeWorkbench`.
- [VS Code Service](/docs/wdio-vscode-service): tất cả các tùy chọn của service, chẳng hạn như `cachePath`, và cách viết page object tùy chỉnh.
- [Obsidian Plugin Testing Service](/docs/wdio-obsidian-service): một service từ cộng đồng để kiểm thử plugin Obsidian trên nhiều phiên bản Obsidian trên Windows, macOS, Linux và Android.
- [Custom Commands](/docs/customcommands): đóng gói các hàm trợ giúp như `openExtensionPopup` để tái sử dụng.

Các bài kiểm thử tiện ích mở rộng web chạy trong một phiên Chrome hoặc Firefox thông thường, vì vậy mọi nội dung trong [Trình duyệt Web](/docs/platforms/web) đều áp dụng được, bao gồm selector, mock mạng và kiểm thử trực quan.

## Khắc phục sự cố {#troubleshooting}

- Firefox từ chối tiện ích mở rộng được build cục bộ do vấn đề ký số: hãy cài đặt nó trong hook `before` bằng `browser.installAddOn(extension.toString('base64'), true)` thay vì thông qua profile. Build tệp `.xpi` bằng `npx web-ext build`.
- Sử dụng Edge, Brave hoặc Opera thay cho Chrome: các đối số tương tự thường hoạt động với capability tùy chọn của trình duyệt đó, ví dụ `ms:edgeOptions`.
- Các tệp nhị phân VS Code và Chromedriver được tải xuống vào một thư mục cache. Để kiểm soát nơi lưu trữ chúng, ví dụ để cache chúng trong CI, hãy đặt `services: [['vscode', { cachePath: __dirname }]]`.
- TypeScript không tìm thấy `getWorkbench` hoặc `executeWorkbench`: hãy thêm `wdio-vscode-service` vào `compilerOptions.types`.

## Các bước tiếp theo {#next-steps}

- Tài liệu tham khảo [Cấu hình](/docs/configuration) cho mọi tùy chọn của `wdio.conf.ts`.
- [Electron](/docs/desktop-testing/electron) để kiểm thử các ứng dụng desktop hoàn chỉnh được xây dựng trên Chromium.
- Các nền tảng khác: [Trình duyệt Web](/docs/platforms/web), [Ứng dụng Di động](/docs/platforms/mobile), [Ứng dụng Desktop](/docs/platforms/desktop).