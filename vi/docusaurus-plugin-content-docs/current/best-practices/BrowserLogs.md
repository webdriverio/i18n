---
id: browser-logs
title: Nhật ký trình duyệt
description: "Ghi lại nhật ký console của trình duyệt trong quá trình kiểm thử bằng các sự kiện log của WebDriver Bidi và xác nhận (assert) dựa trên các thông điệp đã thu thập."
---

Khi chạy kiểm thử, trình duyệt có thể ghi lại những thông tin quan trọng mà bạn quan tâm hoặc muốn xác nhận (assert).

<Tabs
defaultValue="bidi"
values={[
    {label: 'Bidi', value: 'bidi'},
    {label: 'Classic (Deprecated)', value: 'classic'
}]
}>

<TabItem value='bidi'>

Khi sử dụng WebDriver Bidi, vốn là cách mặc định mà WebdriverIO dùng để tự động hóa trình duyệt, bạn có thể đăng ký (subscribe) các sự kiện đến từ trình duyệt. Đối với các sự kiện log, bạn cần lắng nghe `log.entryAdded'`, ví dụ:

```ts
await browser.sessionSubscribe({ events: ['log.entryAdded'] })

/**
 * returns: {"type":"console","method":"log","realm":null,"args":[{"type":"string","value":"Hello Bidi"}],"level":"info","text":"Hello Bidi","timestamp":1657282076037}
 */
browser.on('log.entryAdded', (entryAdded) => console.log('received %s', entryAdded))
```

Trong một bài kiểm thử, bạn chỉ cần đẩy các sự kiện log vào một mảng và xác nhận mảng đó sau khi hành động của bạn hoàn tất, ví dụ:

```ts
import type { local } from 'webdriver'

describe('should log when doing a certain action', () => {
    const logs: string[] = []

    function logEvents (event: local.LogEntry) {
        logs.push(event.text) // thêm thông điệp log vào mảng
    }

    before(async () => {
        await browser.sessionSubscribe({ events: ['log.entryAdded'] })
        browser.on('log.entryAdded', logEvents)
    })

    it('should trigger the console event', () => {
        // kích hoạt trình duyệt gửi một thông điệp tới console
        ...

        // xác nhận log đã được ghi lại
        expect(logs).toContain('Hello Bidi')
    })

    // dọn dẹp listener sau đó
    after(() => {
        browser.off('log.entryAdded', logEvents)
    })
})
```

</TabItem>

<TabItem value='classic'>

Nếu Bidi bị vô hiệu hóa bằng capability `'wdio:enforceWebDriverClassic': true`, các phiên Chromium vẫn có thể đọc bộ đệm log của trình duyệt bằng `getLogs`:

```ts
const logs = await browser.getLogs('browser')
const logMessage = logs.find((log) => log.message.includes('Hello Bidi'))
expect(logMessage).toBeTruthy()
```

Lưu ý: lệnh `getLogs` chỉ có thể lấy các log gần đây nhất từ trình duyệt. Nó có thể sẽ xóa các thông điệp log nếu chúng trở nên quá cũ.
</TabItem>

</Tabs>

Xin lưu ý rằng bạn có thể sử dụng phương pháp này để truy xuất các thông báo lỗi và kiểm tra xem ứng dụng của bạn có gặp phải lỗi nào hay không.