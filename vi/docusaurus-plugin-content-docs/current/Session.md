---
id: session
title: wdio session
description: Điều khiển trình duyệt, ứng dụng di động hoặc ứng dụng desktop từ shell bằng các lệnh wdio session ngắn gọn, sau đó xuất các bước thành một bài test.
---

`wdio session` giữ một phiên WebdriverIO hoạt động xuyên suốt nhiều lệnh shell ngắn. Hãy dùng nó để khám phá giao diện người dùng, kiểm tra một thay đổi và biến các bước đã hoạt động thành một bài test. Nó là một phần của `@wdio/cli` (WebdriverIO v10).

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session snapshot --interactive
npx wdio session click e3
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio session close
```

Phiên có tên là `default`. Chỉ truyền `-s <name>` khi bạn cần hai phiên cùng lúc. Trang [targets](/docs/session/targets) điều khiển một ứng dụng thử nghiệm Expo trong cửa sổ Chrome có giao diện (headed) và trong cửa sổ Electron, cả hai đều ở kích thước desktop. Các lệnh Android và iOS cho cùng ứng dụng đó nằm trên trang này.

## Cài đặt {#install}

`wdio session` là một phần của WebdriverIO CLI. `npx wdio` cài đặt package không có scope [`wdio`](https://www.npmjs.com/package/wdio) và chạy CLI đó. Bạn không cần tự cài đặt `@wdio/session`.

```sh
npx wdio session --help
npx wdio session click --help
```

`--help` in ra quy trình làm việc, các hành động theo nhóm, các cờ toàn cục và mã thoát. `<action> --help` in ra các đối số, cờ, nền tảng, ví dụ và các hành động liên quan của hành động đó. Nội dung tương tự có trên trang [commands](/docs/session-commands). Agent skill chỉ giữ lại vòng lặp cốt lõi và hướng các agent đến `--help` cho phần còn lại, vì vậy nó không bị lỗi thời khi CLI thay đổi.

Khởi tạo một dự án bằng:

```sh
npm init wdio@latest
```

Chấp nhận "Set up coding agent support" để ghi `.agents/skills/wdio-session/SKILL.md`, một phần trong `AGENTS.md` và một mục gitignore cho `.wdio/session/`. Cài đặt skill sau bằng:

```sh
npx wdio session skill --install .
```

`npx wdio session doctor` kiểm tra Node.js, trình duyệt, Appium, các SDK và thông tin xác thực cloud. `doctor <target>` chỉ kiểm tra những gì target đó cần. Tiến trình thoát với mã 1 khi một bước kiểm tra thất bại.

## Mở một trang và thao tác trên đó {#open-a-page-and-act-on-it}

Mở Chrome ở chế độ headless (thêm `--headed` để hiển thị cửa sổ). `open` in ra các phần tử tương tác được của trang:

```sh
npx wdio session open chrome http://localhost:3000
```

Một phần tử trông như `button "Add to cart" [ref=e3]`. Hãy dùng ref đó. Mỗi hành động đều báo cáo những gì nó đã thay đổi trên trang, kèm ref cho các phần tử mới, nên bạn hiếm khi cần chạy `snapshot` riêng:

```sh
npx wdio session click e3
npx wdio session exec -e "await expect($('aria/Cart (1)')).toBeDisplayed()"
```

`open firefox`, `open edge` và `open safari` nhận cùng một URL. Chrome, Firefox và Edge được tải xuống ở lần sử dụng đầu tiên nếu chưa được cài đặt. Safari cục bộ yêu cầu macOS. Safari trên cloud hoặc từ xa hoạt động từ bất kỳ máy chủ nào.

### Android {#android}

Android và iOS chạy thông qua Appium 3. `doctor android` báo cáo server hoặc driver bị thiếu kèm lệnh cài đặt.

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`. Desktop native: `open macos --bundle-id com.example.shop` và `open windows --app Root`.

### Electron {#electron}

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

`open tauri ./my-app` và `open dioxus ./my-app` cần driver tương ứng có trong `PATH`. Trên Linux không có `DISPLAY` hoặc `WAYLAND_DISPLAY`, hãy cài đặt Xvfb hoặc weston.

## Quan sát và ref {#observation-and-refs}

| Lệnh | Dùng cho |
| --- | --- |
| `snapshot --interactive` | Các phần tử bạn có thể thao tác, mỗi phần tử có một ref |
| `snapshot --compact` | Cùng cây đó nhưng đã loại bỏ các wrapper rỗng không có tên |
| `snapshot --urls` | Địa chỉ liên kết trên mỗi liên kết |
| `find "Add to cart"` | Một dòng từ một snapshot mới |
| `diff`, `snapshot --diff` | Những gì đã thay đổi kể từ snapshot trước |
| `screenshot` | Bố cục. Bỏ qua khi snapshot đã trả lời được câu hỏi |
| `pdf` | Một bản PDF của trang hiện tại (`pdf report.pdf`). Các phiên BiDi in được ở cả chế độ headed và headless |
| `source` | HTML của trang hoặc XML native |

Ref đến từ snapshot mới nhất. Sau khi điều hướng, hãy chụp snapshot lại. Một ref cũ sẽ thất bại với `REF_STALE`. Một ref không xác định sẽ thất bại với `REF_NOT_FOUND`.

## `exec` {#exec}

`exec` chạy mã WebdriverIO. Luôn `await` các lệnh. `$` trả về một phần tử và ném lỗi khi phần tử đó không tồn tại. Không có chế độ đồng bộ (sync mode) và không có `browser.element`.

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

Đặt các assertion trong `exec` với `expect-webdriverio`. Dùng `visual check <tag>` (cần `@wdio/visual-service`) khi câu hỏi là màn hình trông như thế nào.

## Xuất {#export}

`export` ghi một spec từ các bước đã được ghi lại. Các ref được thay thế bằng các selector ổn định.

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
npx wdio session close
```

`open firefox`, `open edge` và `open safari` nhận cùng một URL. Các target khác, snapshot, `exec`, export và việc tạm dừng một lần chạy test được trình bày ở các trang riêng trong phần này.

## Phần này {#this-section}

| Trang | Dùng cho |
| --- | --- |
| [Targets](/docs/session/targets) | Trình duyệt, Android, iOS, desktop, Electron, Tauri, Dioxus và thiết bị cloud, bao gồm ứng dụng demo trong Chrome, Android và Electron |
| [Snapshot và ref](/docs/session/snapshots) | Những gì đang hiển thị trên màn hình và các ref bạn click |
| [Chạy mã](/docs/session/exec) | `exec`, assertion và kiểm tra trực quan |
| [Xuất một bài test](/docs/session/export) | Spec, page object và `.wdio/helpers` |
| [Gỡ lỗi một bài test](/docs/session/debug) | `wdio run --debug=agent` và `wdio repl --session` |
| [Lệnh](/docs/session-commands) | Mọi hành động và cờ |

## Khắc phục sự cố {#troubleshooting}

| Thông báo | Cách xử lý |
| --- | --- |
| `SESSION_EXISTS` | Tên này đang chạy. Dùng `-s` với tên khác, hoặc `open --replace`. |
| `REF_STALE` / `REF_NOT_FOUND` | Chạy lại `snapshot` và dùng một ref từ kết quả đó. |
| `NOT_EDITABLE` | Target của `fill` không phải là trường có thể chỉnh sửa và không chứa duy nhất một trường có thể chỉnh sửa bên trong (hoặc thông qua `aria-controls`/`aria-owns`/label). Chạy `snapshot --scope <target>` và fill vào ref của trường đó. |
| `MISSING_DEPENDENCY` | Cài đặt package được nêu trong lỗi, hoặc chạy `wdio session doctor <target>`. |
| `MISSING_APPIUM_DRIVER` | Chạy dòng `npx appium driver install …` từ thông báo lỗi. |
| `MISSING_CREDENTIALS` | Export các biến được nêu tên. Doctor không bao giờ in ra giá trị của chúng. |
| `Session closed from wdio session` | Phiên gỡ lỗi đã bị đóng. Hãy resume thay vì close khi bài test cần tiếp tục. |

Mã thoát: 0 thành công, 1 hành động thất bại, 2 sai cách sử dụng, 3 thiếu dependency hoặc thông tin xác thực, 4 không có phiên nào với tên đó.

## Bước tiếp theo {#next-steps}

- [Targets](/docs/session/targets) — mở trình duyệt, ứng dụng Android hoặc iOS, hoặc cửa sổ Electron
- [WebdriverIO cho Coding Agent](/docs/ai-agents) — skill, tài liệu và quy tắc dự án
- [Các lệnh wdio session](/docs/session-commands) — mọi hành động và cờ