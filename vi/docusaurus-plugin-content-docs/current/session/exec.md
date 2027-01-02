---
id: exec
title: Chạy mã trong một phiên
description: Chạy mã WebdriverIO và các assertion trong một phiên wdio đang hoạt động bằng exec.
---

`exec` chạy mã WebdriverIO trong phiên đang mở. Hãy dùng nó khi một bước phức tạp hơn một lệnh `click` hoặc `fill` đơn lẻ, và cho mọi assertion.

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

Luôn `await` các lệnh. `$` trả về một phần tử và ném lỗi khi không tìm thấy phần tử đó. `$$` trả về một danh sách. Không có chế độ đồng bộ (sync mode) và không có `browser.element`.

Các tên bạn khai báo vẫn khả dụng trong lần `exec` tiếp theo. Một câu lệnh `import` ở cấp cao nhất sẽ được tải từ thư mục dự án.

## Đối số {#arguments}

`--args` truyền vào một mảng JSON mà mã sẽ đọc dưới dạng `args`. Mã được ghi lại và xuất ra sẽ có các giá trị được viết trực tiếp vào, vì vậy mỗi bước chạy mà không cần chúng:

```sh
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'
```

Mã khai báo hoặc gán giá trị cho `args` sẽ bị từ chối khi có truyền args. Mỗi lần sử dụng `args` được nội tuyến (inline) thành một giá trị mới, do đó phép so sánh định danh (identity comparison) và việc thay đổi thông qua một phương thức, chẳng hạn như `args.push(1)`, sẽ không được giữ nguyên trong mã được ghi lại và xuất ra.

## Assertion {#assertions}

Đặt các assertion trong `exec` bằng `expect-webdriverio`. Hãy cài đặt nó trong dự án của bạn. Nếu không có nó, `expect(...)` sẽ thất bại kèm theo gợi ý cài đặt.

```sh
npx wdio session exec -e "await expect($('h1')).toHaveText('Cart')"
```

Dùng `visual check <tag>` khi câu hỏi là màn hình trông như thế nào. Lệnh đó cần `@wdio/visual-service`:

```sh
npx wdio session visual check cart
```

`visual accept cart` sao chép ảnh thực tế mới nhất của tag đó đè lên ảnh baseline. Nó không sao chép các ảnh cũ hơn có cùng tiền tố tag.

## Khi nào nên dùng lệnh tắt thay thế {#when-to-use-a-shortcut-instead}

`click`, `fill`, `type`, `press` và `tap` ngắn gọn hơn `exec` cho một tương tác đơn lẻ, và chúng in ra dòng WebdriverIO mà chúng đã chạy. Hãy ưu tiên dùng các lệnh đó với một ref từ [snapshot](/docs/session/snapshots) mới nhất. Dùng `exec` cho các thao tác chờ, assertion và bất cứ thứ gì cần nhiều hơn một lệnh.

## Các bước tiếp theo {#next-steps}

- [Xuất một bài kiểm thử](/docs/session/export) — lưu các bước, bao gồm cả `exec`
- [Lệnh](/docs/session-commands) — các flag của `exec` và `visual`