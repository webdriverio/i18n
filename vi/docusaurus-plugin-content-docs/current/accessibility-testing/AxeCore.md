---
id: axe-core
title: Axe Core
description: "Chạy các kiểm tra khả năng truy cập tự động trong bài kiểm thử của bạn với adapter Axe mã nguồn mở từ Deque, ở chế độ standalone hoặc testrunner."
---

Bạn có thể đưa các bài kiểm thử khả năng truy cập vào bộ kiểm thử WebdriverIO của mình bằng cách sử dụng các công cụ khả năng truy cập mã nguồn mở [từ Deque có tên là Axe](https://www.deque.com/axe/). Việc thiết lập rất dễ dàng, tất cả những gì bạn cần làm là cài đặt adapter WebdriverIO Axe thông qua:

```bash npm2yarn
npm install -g @axe-core/webdriverio
```

Adapter Axe có thể được sử dụng ở chế độ [standalone hoặc testrunner](/docs/setuptypes) chỉ bằng cách import và khởi tạo nó với [đối tượng browser](/docs/api/browser), ví dụ:

```ts
import { browser } from '@wdio/globals'
import AxeBuilder from '@axe-core/webdriverio'

describe('Accessibility Test', () => {
    it('should get the accessibility results from a page', async () => {
        const builder = new AxeBuilder({ client: browser })

        await browser.url('https://testingbot.com')
        const result = await builder.analyze()
        console.log('Acessibility Results:', result)
    })
})
```

Bạn có thể tìm thêm tài liệu về adapter Axe WebdriverIO [trên GitHub](https://github.com/dequelabs/axe-core-npm/tree/develop/packages/webdriverio#usage).