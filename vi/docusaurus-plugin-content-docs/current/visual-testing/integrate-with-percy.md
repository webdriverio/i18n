---
id: integrate-with-percy
title: Dành cho Ứng dụng Web
description: "Tích hợp các bài kiểm thử WebdriverIO cho ứng dụng web với BrowserStack Percy để kiểm thử trực quan, từ việc tạo dự án đến chạy các bản build."
---

## Tích hợp các bài kiểm thử WebdriverIO của bạn với Percy {#integrate-your-webdriverio-tests-with-percy}

Trước khi tích hợp, bạn có thể tìm hiểu [hướng dẫn bản build mẫu của Percy cho WebdriverIO](https://www.browserstack.com/docs/percy/sample-build/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation).
Dưới đây là tổng quan các bước tích hợp các bài kiểm thử tự động WebdriverIO của bạn với BrowserStack Percy:

### Bước 1: Tạo một dự án Percy {#step-1-create-a-percy-project}
[Đăng nhập](https://percy.io/signup/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation) vào Percy. Trong Percy, tạo một dự án thuộc loại Web, sau đó đặt tên cho dự án. Sau khi dự án được tạo, Percy sẽ sinh ra một token. Hãy ghi lại token này. Bạn sẽ cần dùng nó để thiết lập biến môi trường ở bước tiếp theo.

Để biết chi tiết về cách tạo dự án, xem [Tạo một dự án Percy](https://www.browserstack.com/docs/percy/get-started/create-project/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation).

### Bước 2: Đặt token của dự án làm biến môi trường {#step-2-set-the-project-token-as-an-environment-variable}

Chạy lệnh dưới đây để đặt PERCY_TOKEN làm biến môi trường:

```sh
export PERCY_TOKEN="<your token here>"   // macOS or Linux
$Env:PERCY_TOKEN="<your token here>"   // Windows PowerShell
set PERCY_TOKEN="<your token here>"    // Windows CMD
```

### Bước 3: Cài đặt các phụ thuộc của Percy {#step-3-install-percy-dependencies}

Cài đặt các thành phần cần thiết để thiết lập môi trường tích hợp cho bộ kiểm thử của bạn.

Để cài đặt các phụ thuộc, chạy lệnh sau:

```sh
npm install --save-dev @percy/cli @percy/webdriverio
```

### Bước 4: Cập nhật script kiểm thử của bạn {#step-4-update-your-test-script}

Import thư viện Percy để sử dụng phương thức và các thuộc tính cần thiết cho việc chụp ảnh màn hình.
Ví dụ sau sử dụng hàm percySnapshot() ở chế độ async:

```sh
import percySnapshot from '@percy/webdriverio';
describe('webdriver.io page', () => {
  it('should have the right title', async () => {
    await browser.url('https://webdriver.io');
    await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js');
    await percySnapshot('webdriver.io page');
  });
});
```

Khi sử dụng WebdriverIO ở [chế độ standalone](https://webdriver.io/docs/setuptypes.html/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation), hãy truyền đối tượng browser làm đối số đầu tiên cho hàm `percySnapshot`:

```sh
import { remote } from 'webdriverio'

import percySnapshot from '@percy/webdriverio';

const browser = await remote({
  logLevel: 'trace',
  capabilities: {
    browserName: 'chrome'
  }
});

await browser.url('https://duckduckgo.com');
const inputElem = await browser.$('#search_form_input_homepage');
await inputElem.setValue('WebdriverIO');
const submitBtn = await browser.$('#search_button_homepage');
await submitBtn.click();
// đối tượng browser là bắt buộc ở chế độ standalone
percySnapshot(browser, 'WebdriverIO at DuckDuckGo');
await browser.deleteSession();
```
Các đối số của phương thức snapshot là:

```sh
percySnapshot(name[, options])
```
### Chế độ standalone {#standalone-mode}

```sh
percySnapshot(browser, name[, options])
```

- browser (bắt buộc) - Đối tượng browser của WebdriverIO
- name (bắt buộc) - Tên snapshot; phải là duy nhất cho mỗi snapshot
- options - Xem các tùy chọn cấu hình cho từng snapshot

Để tìm hiểu thêm, xem [Percy snapshot](https://www.browserstack.com/docs/percy/take-percy-snapshots/overview/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation).

### Bước 5: Chạy Percy {#step-5-run-percy}
Chạy các bài kiểm thử của bạn bằng lệnh `percy exec` như dưới đây:

Nếu bạn không thể sử dụng lệnh `percy:exec` hoặc muốn chạy các bài kiểm thử bằng các tùy chọn chạy của IDE, bạn có thể sử dụng các lệnh `percy:exec:start` và `percy:exec:stop`. Để tìm hiểu thêm, truy cập [Chạy Percy](https://www.browserstack.com/docs/percy/integrate/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation).

```sh
percy exec -- wdio wdio.conf.js
```

```sh
[percy] Percy has started!
[percy] Created build #1: https://percy.io/[your-project]
[percy] Running "wdio wdio.conf.js"
...
[...] webdriver.io page
[percy] Snapshot taken "webdriver.io page"
[...]    ✓ should have the right title
...
[percy] Stopping percy...
[percy] Finalized build #1: https://percy.io/[your-project]
[percy] Done!

```

## Truy cập các trang sau để biết thêm chi tiết: {#visit-the-following-pages-for-more-details}
- [Tích hợp các bài kiểm thử WebdriverIO của bạn với Percy](https://www.browserstack.com/docs/percy/integrate/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)
- [Trang biến môi trường](https://www.browserstack.com/docs/percy/get-started/set-env-var/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)
- [Tích hợp bằng BrowserStack SDK](https://www.browserstack.com/docs/percy/integrate-bstack-sdk/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation) nếu bạn đang sử dụng BrowserStack Automate.


| Tài nguyên                                                                                                                                                          | Mô tả                             |
|---------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------|
| [Tài liệu chính thức](https://www.browserstack.com/docs/percy/integrate/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)       | Tài liệu WebdriverIO của Percy    |
| [Bản build mẫu - Hướng dẫn](https://www.browserstack.com/docs/percy/sample-build/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation) | Hướng dẫn WebdriverIO của Percy   |
| [Video chính thức](https://youtu.be/1Sr_h9_3MI0/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)                                            | Kiểm thử trực quan với Percy      |
| [Blog](https://www.browserstack.com/blog/introducing-visual-reviews-2-0/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)                    | Giới thiệu Visual Reviews 2.0     |