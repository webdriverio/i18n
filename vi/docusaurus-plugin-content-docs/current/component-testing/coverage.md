---
id: coverage
title: Độ bao phủ mã
description: "Thu thập độ bao phủ mã cho kiểm thử thành phần với browser runner, công cụ này sẽ instrument mã của bạn bằng istanbul thông qua Vite."
---

Browser runner của WebdriverIO hỗ trợ báo cáo độ bao phủ mã (code coverage) bằng [`istanbul`](https://istanbul.js.org/). Testrunner sẽ tự động instrument mã của bạn bằng Vite và thu thập độ bao phủ mã cho bạn.

## Cách hoạt động {#how-it-works}

`@wdio/browser-runner` sử dụng Vite để phục vụ ứng dụng của bạn. Khi bạn bật coverage, nó sẽ thêm một plugin vào máy chủ Vite, plugin này sẽ cố gắng instrument mã nguồn của bạn ngay lập tức khi trình duyệt yêu cầu.

:::warning Quan trọng
**Không điều hướng ra khỏi test runner!**

Độ bao phủ mã phụ thuộc vào việc các tệp được phục vụ và instrument bởi máy chủ Vite cục bộ do WebdriverIO khởi chạy.
Nếu bạn sử dụng `browser.url('http://...')` hoặc `browser.url('file://...')` để điều hướng đến một trang khác, bạn sẽ rời khỏi môi trường đã được instrument. Mã của bạn vẫn sẽ chạy, nhưng **sẽ không có độ bao phủ nào được thu thập**.

**Cách làm đúng (Kiểm thử thành phần):**
Render thành phần của bạn hoặc import module trực tiếp trong tệp kiểm thử.

```js
import { myFunction } from '../src/utils.js'

it('should cover my function', () => {
    myFunction() // Phần này được tính vào độ bao phủ
})
```

**Cách làm sai (Kiểu E2E):**
```js
it('will not have coverage', async () => {
    // ❌ điều hướng ra ngoài sẽ phá vỡ việc instrument
    await browser.url('http://localhost:3000')
})
```
:::

## Thiết lập {#setup}

Để bật báo cáo độ bao phủ mã, hãy kích hoạt nó thông qua cấu hình browser runner của WebdriverIO, ví dụ:

```js title=wdio.conf.js
export const config = {
    // ...
    runner: ['browser', {
        preset: process.env.WDIO_PRESET,
        coverage: {
            enabled: true
        }
    }],
    // ...
}
```

Hãy xem tất cả các [tùy chọn coverage](/docs/runner#coverage-options) để biết cách cấu hình đúng.

:::tip Mẹo cấu hình
Nếu bạn đang kiểm thử các tệp không tiêu chuẩn (như script nội tuyến trong `.html`) hoặc nếu các tệp của bạn không được nhận diện, bạn có thể cần kiểm tra rõ ràng các tùy chọn `include` và `extension`:

```js
coverage: {
    enabled: true,
    // Chỉ định rõ các tệp nguồn nếu cơ chế phân giải mặc định không hoạt động
    include: ['src/**/*.js', 'src/**/*.vue'],
    // Thêm .html nếu bạn có script nội tuyến
    extension: ['.js', '.jsx', '.ts', '.tsx', '.vue', '.html']
}
```
:::

## Bỏ qua mã {#ignoring-code}

Có thể có một số phần trong codebase mà bạn muốn chủ động loại trừ khỏi việc theo dõi độ bao phủ, để làm điều đó bạn có thể sử dụng các gợi ý phân tích cú pháp sau:

- `/* istanbul ignore if */`: bỏ qua câu lệnh if tiếp theo.
- `/* istanbul ignore else */`: bỏ qua phần else của một câu lệnh if.
- `/* istanbul ignore next */`: bỏ qua phần tiếp theo trong mã nguồn (hàm, câu lệnh if, lớp, v.v.).
- `/* istanbul ignore file */`: bỏ qua toàn bộ tệp nguồn (nên đặt ở đầu tệp).

:::info

Bạn nên loại trừ các tệp kiểm thử khỏi báo cáo độ bao phủ vì chúng có thể gây ra lỗi, ví dụ như khi gọi lệnh `execute`. Nếu bạn muốn giữ chúng trong báo cáo, hãy đảm bảo loại trừ việc instrument chúng thông qua:

```ts
await browser.execute(/* istanbul ignore next */() => {
    // ...
})
```

:::