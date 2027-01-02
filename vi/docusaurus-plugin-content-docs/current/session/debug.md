---
id: debug
title: Gỡ lỗi một bài kiểm thử bằng phiên
description: Tạm dừng một lần chạy WebdriverIO bị lỗi và kiểm tra nó bằng wdio session, sau đó tiếp tục hoặc đóng nó.
---

`wdio run --debug=agent` tạm dừng worker tại `await browser.debug()` và sau khi một bài kiểm thử thất bại, đồng thời tăng thời gian chờ (timeout) của framework lên 24 giờ. Việc tạm dừng áp dụng cho cả các bài kiểm thử Mocha và các bước Cucumber. Lần chạy sẽ in ra tên phiên (`debug-0-0` đối với worker đầu tiên):

```sh
npx wdio run wdio.conf.ts --debug=agent
npx wdio session -s debug-0-0 snapshot
npx wdio session -s debug-0-0 exec -e "await browser.getTitle()"
npx wdio session -s debug-0-0 resume
```

`close` trên phiên đó sẽ khiến bài kiểm thử đang tạm dừng thất bại với thông báo `Session closed from wdio session`. Hãy dùng resume khi bài kiểm thử cần tiếp tục. Hãy dùng close khi bạn muốn lần chạy thất bại tại điểm tạm dừng.

`browser.debug()` khi không có `--debug=agent` vẫn mở [REPL](/docs/repl) bên trong bài kiểm thử. `--debug=agent` là cách cho phép một tiến trình khác, bao gồm cả một coding agent, điều khiển worker đang tạm dừng bằng `wdio session`.

## Gắn một REPL {#attach-a-repl}

`wdio repl --session <name>` gắn vào một phiên đã mở sẵn và giữ cho phiên đó tiếp tục chạy khi bạn thoát:

```sh
npx wdio session open chrome https://webdriver.io
npx wdio repl --session default
```

Mỗi dòng trong REPL được chạy dưới dạng `wdio session exec`. `.exit` in ra `Detached from "default" (still running)`.

## Doctor {#doctor}

`npx wdio session doctor` kiểm tra Node.js, trình duyệt, Appium, các SDK và thông tin xác thực đám mây trước khi bạn mở một phiên. `doctor <target>` chỉ kiểm tra những gì target đó cần. Tiến trình thoát với mã 1 khi một bước kiểm tra thất bại. Một phiên vẫn đang khởi động sẽ được giữ nguyên. Một phiên có tiến trình đã không còn tồn tại sẽ bị xóa.

## Khắc phục sự cố {#troubleshooting}

| Thông báo | Cách xử lý |
| --- | --- |
| `Session closed from wdio session` | Bạn đã đóng phiên gỡ lỗi. Hãy dùng `resume` khi bài kiểm thử cần tiếp tục. |
| Không có phiên `debug-0-0` | Lần chạy chưa tạm dừng, hoặc nó đã dùng một worker id khác. `wdio session list` sẽ in ra các tên phiên. |
| Việc tạm dừng không bao giờ xảy ra | Lệnh phải là `wdio run --debug=agent`. Một bài kiểm thử thành công sẽ không tạm dừng trừ khi nó gọi `browser.debug()`. |

## Các bước tiếp theo {#next-steps}

- [Gỡ lỗi](/docs/debugging) — `browser.debug()`, breakpoint và các bài kiểm thử không ổn định (flaky)
- [REPL](/docs/repl) — shell tương tác
- [wdio session](/docs/session) — mở một phiên không gắn với một lần chạy kiểm thử