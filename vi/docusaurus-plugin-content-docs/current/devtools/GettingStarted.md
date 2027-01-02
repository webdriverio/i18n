---
id: getting-started
title: Bắt đầu
description: "Cài đặt WebdriverIO DevTools và chạy bài kiểm thử đầu tiên ở chế độ live hoặc chế độ trace để phát lại DOM, ảnh chụp màn hình, mạng và đầu ra console."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

WebdriverIO DevTools mang đến cho các bài kiểm thử trình duyệt end-to-end của bạn một giao diện công cụ dành cho nhà phát triển để chạy, gỡ lỗi và kiểm tra quá trình tự động hóa — phát lại DOM, ảnh chụp màn hình cho từng lệnh, ghi lại mạng và console, cùng với screencast của phiên. Công cụ này hoạt động ở hai chế độ. **Chế độ live** mở một [dashboard](/docs/devtools/dashboard) tương tác trong cửa sổ trình duyệt khi các bài kiểm thử của bạn đang chạy, giúp bạn theo dõi và chạy lại chúng theo thời gian thực. **Chế độ trace** bỏ qua giao diện người dùng và ghi ra một [tệp trace](/docs/devtools/wdio/trace-mode) (`trace.zip`) di động, có thể dùng ngoại tuyến, mà bạn có thể mở sau trong trình phát `show-trace` — lý tưởng cho CI. Trang này giúp bạn nhanh chóng bắt đầu với chế độ live; còn chế độ trace chỉ cách một tùy chọn.

## Cài đặt & chạy lần đầu {#install--first-run}

Chọn adapter của bạn, cài đặt nó và thêm phần cấu hình tối thiểu bên dưới. Chạy các bài kiểm thử như bình thường — dashboard DevTools sẽ tự động mở trong một cửa sổ trình duyệt mới.

<Tabs
defaultValue="wdio"
values={[
{label: 'WebdriverIO', value: 'wdio'},
{label: 'Selenium', value: 'selenium'},
{label: 'Nightwatch', value: 'nightwatch'},
{label: 'Python', value: 'python'},
]}
>
<TabItem value="wdio">

Cài đặt service:

```sh
npm install @wdio/devtools-service --save-dev
```

Thêm nó vào cấu hình test runner của bạn:

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

Chạy các bài kiểm thử WebdriverIO như bình thường — giao diện DevTools sẽ tự động mở và các bài kiểm thử bắt đầu được trực quan hóa ngay lập tức.

</TabItem>
<TabItem value="selenium">

Hoạt động với Mocha, Jest, Cucumber hoặc một script `node` thuần — plugin sẽ tự động nhận diện runner. Cài đặt nó:

```bash
npm install @wdio/selenium-devtools
```

Thêm một lệnh import và một lệnh gọi `configure` ở đầu tệp kiểm thử của bạn (ví dụ với Mocha):

```js
// tests/example.test.js
import { Builder, By, until } from 'selenium-webdriver'
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('smoke test', function () {
  let driver

  before(async function () {
    driver = await new Builder().forBrowser('chrome').build()
  })

  after(async function () {
    if (driver) {
      await driver.quit()
    }
  })

  it('loads example.com', async function () {
    await driver.get('https://example.com')
    await driver.wait(until.elementLocated(By.css('h1')), 10000)
  })
})
```

Chạy nó — giao diện DevTools sẽ mở trong một cửa sổ Chrome mới:

```bash
mocha --timeout 60000 tests/example.test.js
```

Xem [trang Selenium](/docs/devtools/selenium) để biết cách thiết lập với Jest, Cucumber và Node thuần.

</TabItem>
<TabItem value="nightwatch">

Cài đặt adapter:

```bash
npm install @wdio/nightwatch-devtools
```

Tích hợp nó vào cấu hình Nightwatch của bạn thông qua `globals` — không cần thay đổi tệp kiểm thử:

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // Bắt buộc để ghi lại các yêu cầu mạng
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

Chạy các bài kiểm thử như bình thường — giao diện DevTools sẽ tự động mở:

```bash
nightwatch
```

Xem [trang Nightwatch](/docs/devtools/nightwatch) để biết cách thiết lập với Cucumber/BDD.

</TabItem>
<TabItem value="python">

Yêu cầu Python 3.10+, `selenium>=4.44` và Node.js 22.23.4+, 24.22.1+ hoặc 26.15.1+ trong `PATH` (backend của dashboard là một ứng dụng Node). Cài đặt adapter, sau đó cài backend một lần:

```bash
pip install selenium-devtools-py
selenium-devtools install-backend
```

Với pytest, bạn không cần thêm gì vào các tệp kiểm thử. Bật tính năng ghi lại bằng một cờ:

```bash
pytest --devtools tests/          # dashboard live
pytest --devtools-trace tests/    # ghi ra tệp trace thay vào đó
```

Xem các tab Python trên [trang Selenium](/docs/devtools/selenium) để biết về script thuần, các tùy chọn ini và biến môi trường.

</TabItem>
</Tabs>

## Các bước tiếp theo {#next-steps}

- **Gỡ lỗi một bài kiểm thử thất bại**: hướng dẫn từng bước cho [WebdriverIO](/docs/devtools/debug-webdriverio-tests), [Selenium](/docs/devtools/debug-selenium-tests) và [Nightwatch](/docs/devtools/debug-nightwatch-tests), trên máy của bạn và trong CI.
- **[Chế độ Trace](/docs/devtools/wdio/trace-mode)** — đặt `mode: 'trace'` để bỏ qua giao diện người dùng và tạo ra một tệp trace di động, có thể dùng ngoại tuyến cho CI.
- **[Tài liệu tham khảo cấu hình](/docs/devtools/reference)**: mọi tùy chọn cho tất cả các adapter.
- **[Kiểm thử di động](/docs/devtools/mobile)**: ghi lại các phiên Appium.
- **Frameworks** — hướng dẫn đầy đủ cho từng adapter: [WebdriverIO](/docs/devtools/wdio), [Selenium](/docs/devtools/selenium), [Nightwatch](/docs/devtools/nightwatch).