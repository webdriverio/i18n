---
id: web-extensions
title: Kiểm thử Web Extension
description: "Tải một web extension vào Chrome hoặc Firefox cho một phiên WebdriverIO, bao gồm cài đặt và gỡ cài đặt bằng BiDi giữa phiên."
---

WebdriverIO là công cụ lý tưởng để tự động hóa trình duyệt. Web Extension là một phần của trình duyệt và có thể được tự động hóa theo cùng một cách. Bất cứ khi nào web extension của bạn sử dụng content script để chạy JavaScript trên các trang web hoặc cung cấp một popup modal, bạn đều có thể chạy kiểm thử e2e cho nó bằng WebdriverIO.

Tải extension trước lần điều hướng đầu tiên bằng cách thiết lập capability như bên dưới. Để cài đặt và gỡ bỏ extension giữa một phiên [WebDriver BiDi](https://w3c.github.io/webdriver-bidi/#module-webExtension), hãy sử dụng [`installExtension`](/docs/api/browser/installExtension) và [`uninstallExtension`](/docs/api/browser/uninstallExtension).

## Tải Web Extension vào trình duyệt {#loading-a-web-extension-into-the-browser}

Bước đầu tiên, chúng ta phải tải extension cần kiểm thử vào trình duyệt như một phần của phiên. Cách thực hiện khác nhau giữa Chrome và Firefox.

:::info

Tài liệu này không đề cập đến web extension của Safari vì mức hỗ trợ của Safari còn rất hạn chế và nhu cầu người dùng không cao. Safari cũng không có phiên WebDriver BiDi, vì vậy [`installExtension`](/docs/api/browser/installExtension) không hỗ trợ Safari. Nếu bạn đang xây dựng web extension cho Safari, vui lòng [tạo issue](https://github.com/webdriverio/webdriverio/issues/new?assignees=&labels=Docs+%F0%9F%93%96%2CNeeds+Triaging+%E2%8F%B3&template=documentation.yml&title=%5B%F0%9F%93%96+Docs%5D%3A+%3Ctitle%3E) và cùng cộng tác để bổ sung nội dung đó vào đây.

:::

### Chrome {#chrome}

Có thể tải web extension trong Chrome bằng cách cung cấp chuỗi mã hóa `base64` của tệp `crx` hoặc cung cấp đường dẫn đến thư mục web extension. Cách dễ nhất là dùng cách thứ hai bằng cách định nghĩa capability của Chrome như sau:

```js wdio.conf.js
import path from 'node:path'
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))

export const config = {
    // ...
    capabilities: [{
        browserName,
        'goog:chromeOptions': {
            // giả sử wdio.conf.js nằm trong thư mục gốc và các tệp web extension
            // đã biên dịch nằm trong thư mục `./dist`
            args: [`--load-extension=${path.join(__dirname, '..', '..', 'dist')}`]
        }
    }]
}
```

:::info

Nếu bạn tự động hóa một trình duyệt khác Chrome, ví dụ Brave, Edge hoặc Opera, nhiều khả năng tùy chọn trình duyệt sẽ giống với ví dụ trên, chỉ khác tên capability, ví dụ `ms:edgeOptions`.

:::

Nếu bạn biên dịch extension thành tệp `.crx`, ví dụ bằng gói NPM [crx](https://www.npmjs.com/package/crx), bạn cũng có thể đưa extension đã đóng gói vào thông qua:

```js wdio.conf.js
import path from 'node:path'
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))
const extPath = path.join(__dirname, `web-extension-chrome.crx`)
const chromeExtension = (await fs.readFile(extPath)).toString('base64')

export const config = {
    // ...
    capabilities: [{
        browserName,
        'goog:chromeOptions': {
            extensions: [chromeExtension]
        }
    }]
}
```

### Firefox {#firefox}

Để tạo một Firefox profile bao gồm extension, bạn có thể sử dụng [Firefox Profile Service](/docs/firefox-profile-service) để thiết lập phiên tương ứng. Tuy nhiên, bạn có thể gặp vấn đề khi extension phát triển cục bộ không thể tải được do lỗi ký (signing). Trong trường hợp này, bạn cũng có thể tải extension trong hook `before` thông qua lệnh [`installAddOn`](/docs/api/gecko#installaddon), ví dụ:

```js wdio.conf.js
import path from 'node:path'
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))
const extensionPath = path.resolve(__dirname, `web-extension.xpi`)

export const config = {
    // ...
    before: async (capabilities) => {
        const browserName = (capabilities as WebdriverIO.Capabilities).browserName
        if (browserName === 'firefox') {
            const extension = await fs.readFile(extensionPath)
            await browser.installAddOn(extension.toString('base64'), true)
        }
    }
}
```

Để tạo tệp `.xpi`, nên sử dụng gói NPM [`web-ext`](https://www.npmjs.com/package/web-ext). Bạn có thể đóng gói extension bằng lệnh ví dụ sau:

```sh
npx web-ext build -s dist/ -a . -n web-extension-firefox.xpi
```

## Cài đặt extension trong phiên {#install-an-extension-during-the-session}

Kể từ v10, [`browser.installExtension`](/docs/api/browser/installExtension) và [`browser.uninstallExtension`](/docs/api/browser/uninstallExtension) cho phép cài đặt một web extension giữa một phiên WebDriver BiDi và trả về id của nó. Hãy sử dụng chúng khi extension không được có mặt lúc khởi chạy, hoặc khi cùng một bài kiểm thử cần cài đặt, sử dụng và gỡ bỏ extension.

Cách thiết lập capability và `installAddOn` ở trên vẫn là cách để tải extension trước lần điều hướng đầu tiên. `installExtension` không thay thế chúng. `browser.webExtensionInstall` và `browser.webExtensionUninstall` vẫn khả dụng khi bạn muốn tự xây dựng [payload theo đặc tả](https://w3c.github.io/webdriver-bidi/#command-webExtension-install).

```ts title="test/specs/extension.e2e.ts"
import path from 'node:path'
import url from 'node:url'
import { browser, expect } from '@wdio/globals'

const extensionPath = path.resolve(
    path.dirname(url.fileURLToPath(import.meta.url)),
    '../../dist'
)

describe('web extension', () => {
    it('installs and removes the extension', async () => {
        const extensionId = await browser.installExtension(extensionPath)
        expect(extensionId).not.toEqual('')

        await browser.url('https://webdriver.io')
        await browser.uninstallExtension(extensionId)
    })
})
```

`installExtension` chấp nhận ba loại đầu vào:

| Đầu vào | Payload gửi đến trình duyệt |
| --- | --- |
| Đường dẫn thư mục | `{ type: 'path', path }` sau khi `path.resolve`. Trình duyệt phải có khả năng đọc thư mục đó. |
| Đường dẫn `.zip`, `.xpi` hoặc `.crx` | `{ type: 'archivePath', path }` sau khi `path.resolve`. |
| `{ base64: string }` | `{ type: 'base64', value }`. Dữ liệu byte của tệp nén. Mọi object khác đều bị từ chối. |

Đường dẫn dạng chuỗi luôn được phân giải trên máy chạy kiểm thử. Trong một phiên từ xa — hostname khác `localhost`, `127.0.0.1` hoặc `::1`, hoặc có `user` và `key` của dịch vụ cloud — đường dẫn đó không phải là đường dẫn trên máy chạy trình duyệt. Lệnh sẽ đọc tệp nén, hoặc nén thư mục trong bộ nhớ, rồi gửi dưới dạng `base64`. Bạn không cần tự phân nhánh giữa cục bộ và từ xa. Các phiên cục bộ gửi `path` hoặc `archivePath` và không đọc dữ liệu byte.

Hãy trỏ đường dẫn thư mục đến thư mục gốc của extension, tức thư mục chứa `manifest.json`.

Phiên phải sử dụng WebDriver BiDi. Một phiên classic sẽ ném lỗi `installExtension requires a WebDriver BiDi session (webExtension.install)`. Trình duyệt có hỗ trợ BiDi nhưng không hỗ trợ module này sẽ khiến lệnh thất bại với `unsupported operation` (hoặc `unknown command` khi module không tồn tại). Tệp nén không hợp lệ sẽ thất bại với `invalid web extension`. Gỡ cài đặt một id mà trình duyệt không biết sẽ thất bại với `no such web extension`.

`uninstallExtension` nhận chuỗi id mà `installExtension` đã trả về.

### Chromium {#chromium}

Chrome và Edge có triển khai `webExtension.install` nhưng để ở trạng thái tắt cho đến khi bạn khởi động trình duyệt với `--enable-unsafe-extension-debugging` và `--remote-debugging-pipe`. Chrome 136 trở lên cũng yêu cầu `--user-data-dir` bất cứ khi nào `--remote-debugging-pipe` được thiết lập. Nếu thiếu các tham số này, lệnh sẽ thất bại với `unknown error - Method not available`.

`--remote-debugging-pipe` là kênh (pipe) giữa driver và trình duyệt. Phiên BiDi vẫn sử dụng `webSocketUrl`.

```ts title="wdio.conf.ts"
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wdio-chrome-'))

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
            args: [
                '--enable-unsafe-extension-debugging',
                '--remote-debugging-pipe',
                `--user-data-dir=${userDataDir}`
            ]
        }
    }]
}
```

Sử dụng `ms:edgeOptions` cho Edge. Firefox tải extension trong một phiên BiDi thông thường và không cần các tham số này.

## Mẹo & Thủ thuật {#tips--tricks}

Phần sau đây bao gồm một số mẹo và thủ thuật hữu ích khi kiểm thử web extension.

### Kiểm thử Popup Modal trong Chrome {#test-popup-modal-in-chrome}

Nếu bạn định nghĩa mục browser action `default_popup` trong [manifest của extension](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_action), bạn có thể kiểm thử trực tiếp trang HTML đó, vì việc nhấp vào biểu tượng extension trên thanh trên cùng của trình duyệt sẽ không hoạt động. Thay vào đó, bạn phải mở trực tiếp tệp html của popup.

Trong Chrome, điều này được thực hiện bằng cách lấy ID của extension và mở trang popup thông qua `browser.url('...')`. Hành vi trên trang đó sẽ giống như trong popup. Để làm vậy, chúng tôi khuyến nghị viết custom command sau:

```ts customCommand.ts
export async function openExtensionPopup (this: WebdriverIO.Browser, extensionName: string, popupUrl = 'index.html') {
  if ((this.capabilities as WebdriverIO.Capabilities).browserName !== 'chrome') {
    throw new Error('This command only works with Chrome')
  }
  await this.url('chrome://extensions/')

  const extensions = await this.$$('extensions-item')
  const extension = await extensions.find(async (ext) => (
    await ext.$('#name').getText()) === extensionName
  )

  if (!extension) {
    const installedExtensions = await extensions.map((ext) => ext.$('#name').getText())
    throw new Error(`Couldn't find extension "${extensionName}", available installed extensions are "${installedExtensions.join('", "')}"`)
  }

  const extId = await extension.getAttribute('id')
  await this.url(`chrome-extension://${extId}/popup/${popupUrl}`)
}

declare global {
  namespace WebdriverIO {
      interface Browser {
        openExtensionPopup: typeof openExtensionPopup
      }
  }
}
```

Trong `wdio.conf.js`, bạn có thể import tệp này và đăng ký custom command trong hook `before`, ví dụ:

```ts wdio.conf.ts
import { browser } from '@wdio/globals'

import { openExtensionPopup } from './support/customCommands'

export const config: WebdriverIO.Config = {
  // ...
  before: () => {
    browser.addCommand('openExtensionPopup', openExtensionPopup)
  }
}
```

Bây giờ, trong bài kiểm thử, bạn có thể truy cập trang popup thông qua:

```ts
await browser.openExtensionPopup('My Web Extension')
```