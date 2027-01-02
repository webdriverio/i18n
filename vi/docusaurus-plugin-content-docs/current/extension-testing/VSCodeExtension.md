---
id: vscode-extensions
title: Kiểm thử Tiện ích mở rộng VS Code
description: "Kiểm thử end-to-end các tiện ích mở rộng VS Code trong IDE trên desktop hoặc dưới dạng web extension với WebdriverIO và VS Code service."
---

WebdriverIO cho phép bạn kiểm thử liền mạch các tiện ích mở rộng [VS Code](https://code.visualstudio.com/) của mình từ đầu đến cuối (end to end) trong VS Code Desktop IDE hoặc dưới dạng web extension. Bạn chỉ cần cung cấp đường dẫn đến tiện ích mở rộng của mình và framework sẽ lo phần còn lại. Với [`wdio-vscode-service`](https://www.npmjs.com/package/wdio-vscode-service), mọi thứ đều được xử lý và còn nhiều hơn thế:

- 🏗️ Cài đặt VSCode (bản stable, insiders hoặc một phiên bản được chỉ định)
- ⬇️ Tải xuống Chromedriver tương ứng với phiên bản VSCode đã cho
- 🚀 Cho phép bạn truy cập VSCode API từ các bài kiểm thử của mình
- 🖥️ Khởi động VSCode với cài đặt người dùng tùy chỉnh (bao gồm hỗ trợ VSCode trên Ubuntu, MacOS và Windows)
- 🌐 Hoặc phục vụ VSCode từ một máy chủ để bất kỳ trình duyệt nào cũng có thể truy cập nhằm kiểm thử web extension
- 📔 Khởi tạo các page object với các locator phù hợp với phiên bản VSCode của bạn

## Bắt đầu {#getting-started}

Để khởi tạo một dự án WebdriverIO mới, hãy chạy:

```sh
npm create wdio@latest ./
```

Một trình hướng dẫn cài đặt sẽ dẫn dắt bạn qua quá trình này. Hãy đảm bảo bạn chọn _"VS Code Extension Testing"_ khi được hỏi bạn muốn thực hiện loại kiểm thử nào, sau đó chỉ cần giữ các giá trị mặc định hoặc điều chỉnh theo ý thích của bạn.

## Cấu hình mẫu {#example-configuration}

Để sử dụng service, bạn cần thêm `vscode` vào danh sách services của mình, có thể kèm theo một đối tượng cấu hình. Điều này sẽ khiến WebdriverIO tải xuống các tệp nhị phân VSCode đã chỉ định và phiên bản Chromedriver phù hợp:

```js
// wdio.conf.ts
export const config = {
    outputDir: 'trace',
    // ...
    capabilities: [{
        browserName: 'vscode',
        browserVersion: '1.71.0', // "insiders" or "stable" for latest VSCode version
        'wdio:vscodeOptions': {
            extensionPath: __dirname,
            userSettings: {
                "editor.fontSize": 14
            }
        }
    }],
    services: ['vscode'],
    /**
     * optionally you can define the path WebdriverIO stores all
     * VSCode and Chromedriver binaries, e.g.:
     * services: [['vscode', { cachePath: __dirname }]]
     */
    // ...
};
```

Nếu bạn định nghĩa `wdio:vscodeOptions` với bất kỳ `browserName` nào khác ngoài `vscode`, ví dụ `chrome`, service sẽ phục vụ tiện ích mở rộng dưới dạng web extension. Nếu bạn kiểm thử trên Chrome thì không cần thêm driver service nào, ví dụ:

```js
// wdio.conf.ts
export const config = {
    outputDir: 'trace',
    // ...
    capabilities: [{
        browserName: 'chrome',
        'wdio:vscodeOptions': {
            extensionPath: __dirname
        }
    }],
    services: ['vscode'],
    // ...
};
```

_Lưu ý:_ khi kiểm thử web extension, bạn chỉ có thể chọn giữa `stable` hoặc `insiders` cho `browserVersion`.

### Thiết lập TypeScript {#typescript-setup}

Trong tệp `tsconfig.json` của bạn, hãy đảm bảo thêm `wdio-vscode-service` vào danh sách types:

```json
{
    "compilerOptions": {
        "types": [
            "node",
            "webdriverio/async",
            "@wdio/mocha-framework",
            "expect-webdriverio",
            "wdio-vscode-service"
        ],
        "target": "es2020",
        "moduleResolution": "node16"
    }
}
```

## Cách sử dụng {#usage}

Sau đó, bạn có thể sử dụng phương thức `getWorkbench` để truy cập các page object cho các locator phù hợp với phiên bản VSCode mong muốn:

```ts
describe('WDIO VSCode Service', () => {
    it('should be able to load VSCode', async () => {
        const workbench = await browser.getWorkbench()
        expect(await workbench.getTitleBar().getTitle())
            .toBe('[Extension Development Host] - README.md - wdio-vscode-service - Visual Studio Code')
    })
})
```

Từ đó, bạn có thể truy cập tất cả các page object bằng cách sử dụng các phương thức page object phù hợp. Tìm hiểu thêm về tất cả các page object có sẵn và các phương thức của chúng trong [tài liệu page object](https://webdriverio-community.github.io/wdio-vscode-service/).

### Truy cập VSCode API {#accessing-vscode-apis}

Nếu bạn muốn thực thi một số thao tác tự động hóa thông qua [VSCode API](https://code.visualstudio.com/api/references/vscode-api), bạn có thể làm điều đó bằng cách chạy các lệnh từ xa thông qua lệnh tùy chỉnh `executeWorkbench`. Lệnh này cho phép thực thi từ xa mã từ bài kiểm thử của bạn bên trong môi trường VSCode và cho phép truy cập VSCode API. Bạn có thể truyền các tham số tùy ý vào hàm, các tham số này sau đó sẽ được chuyển tiếp vào hàm. Đối tượng `vscode` sẽ luôn được truyền vào làm đối số đầu tiên, theo sau là các tham số của hàm bên ngoài. Lưu ý rằng bạn không thể truy cập các biến nằm ngoài phạm vi của hàm vì callback được thực thi từ xa. Đây là một ví dụ:

```ts
const workbench = await browser.getWorkbench()
await browser.executeWorkbench((vscode, param1, param2) => {
    vscode.window.showInformationMessage(`I am an ${param1} ${param2}!`)
}, 'API', 'call')

const notifs = await workbench.getNotifications()
console.log(await notifs[0].getMessage()) // xuất ra: "I am an API call!"
```

Để xem tài liệu đầy đủ về page object, hãy tham khảo [tài liệu](https://webdriverio-community.github.io/wdio-vscode-service/modules.html). Bạn có thể tìm thấy nhiều ví dụ sử dụng khác nhau trong [bộ kiểm thử của dự án này](https://github.com/webdriverio-community/wdio-vscode-service/blob/main/test/specs).

## Thông tin thêm {#more-information}

Bạn có thể tìm hiểu thêm về cách cấu hình [`wdio-vscode-service`](https://www.npmjs.com/package/wdio-vscode-service) và cách tạo các page object tùy chỉnh trong [tài liệu service](/docs/wdio-vscode-service). Bạn cũng có thể xem bài nói chuyện sau đây của [Christian Bromann](https://twitter.com/bromann) về chủ đề [_Testing Complex VSCode Extensions With the Power of Web Standards_](https://www.youtube.com/watch?v=PhGNTioBUiU):

<LiteYouTubeEmbed
    id="PhGNTioBUiU"
    title="Testing Complex VSCode Extensions With the Power of Web Standards"
/>