---
id: export
title: Xuất một phiên thành bài kiểm thử
description: Chuyển các bước bạn đã chạy trong wdio session thành một spec, page object và custom command.
---

`export` tạo một spec từ các bước đã được ghi lại. Các ref được thay thế bằng các selector ổn định. Đối với một trang web, selector đầu tiên khớp với đúng một phần tử sẽ được sử dụng, theo thứ tự: test id (`data-testid`, `data-test`, `data-qa`), [role selector](/docs/selectors#role-selector) như `role/button[name="Add to cart"]`, tên truy cập được (`aria/Add to cart`), id, văn bản của nút hoặc liên kết, tên trường biểu mẫu, và cuối cùng là đường dẫn CSS.

Role selector hoặc tên truy cập được sẽ bị bỏ qua khi tên mà snapshot tính toán có thể không giống với tên mà driver tính toán, ví dụ tên nằm cạnh một biểu tượng, chứa khoảng trắng không ngắt dòng hoặc trải dài qua nhiều phần tử khối. Điều này xảy ra trong WebDriver BiDi và trong các phiên classic, và khi đó văn bản hoặc đường dẫn CSS sẽ được dùng thay thế. Khi phần tử hoàn toàn không có selector nào, chẳng hạn một trong nhiều nút không có tên nằm bên trong shadow root, hành động vẫn chạy trên ref. Bước đó được ghi lại dưới dạng `ref('e12')` kèm một chú thích: nó vẫn phát lại được trong phiên, nhưng `export` sẽ dừng với thông báo `Step N still contains ref()` cho đến khi bước đó bị xóa hoặc được viết lại bằng một selector.

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

`history` in ra các bước trước khi bạn xuất. `history clear` xóa chúng.

## Page object {#page-objects}

`--page-objects` tạo một page object bên cạnh spec. Các selector được nhóm theo đường dẫn mà chúng đã chạy. Một `$('…')` dạng literal trong một bước đã ghi sẽ trở thành một getter. `$$`, các chuỗi tình cờ chứa `$('…')`, và `$(selector)` động được giữ nguyên.

```sh
npx wdio session export --page-objects --out test/specs/cart.e2e.ts
```

Lệnh sẽ từ chối ghi đè một page object đã tồn tại trong thư mục đầu ra. Hãy đổi `--out` hoặc xóa tệp đó trước. Bản thân tệp spec sẽ được ghi lại.

Một `import` ở đầu một bước `exec` sẽ được đưa lên đầu spec, bên ngoài hàm kiểm thử.

## Helper {#helpers}

Thêm một tệp vào `.wdio/helpers/` khi một bước quá dài cho `exec`. Mỗi tệp default-export một hàm nhận browser và đăng ký các lệnh bằng `addCommand`. Các import tương đối vẫn tương đối so với tệp đó. Các import package trực tiếp được phân giải từ dự án.

```js title=".wdio/helpers/login.js"
import { mark } from './util.js'

export default function login (browser) {
    browser.addCommand('fillLogin', async (email) => {
        await browser.$('#email').setValue(email + mark)
    })
}
```

Các helper được tải khi phiên mở và được tải lại với `npx wdio session helpers --reload`. Nếu `.wdio/helpers` chưa tồn tại, phiên sẽ theo dõi để phát hiện khi nó được tạo. Các helper trở thành custom command trong bài kiểm thử được xuất.

## Các bước tiếp theo {#next-steps}

- [Chạy code](/docs/session/exec) — các bước mà `export` ghi lại
- [Lệnh](/docs/session-commands) — các flag của `export`, `history` và `helpers`