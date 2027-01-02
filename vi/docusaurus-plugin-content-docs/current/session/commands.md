---
id: session-commands
title: Các lệnh wdio session
description: Mọi action và cờ của wdio session, từ open đến doctor và skill.
slug: /session-commands
---

<!-- Generated from packages/wdio-session/src/actions/specs.ts by `pnpm run docs:session-commands`. Do not edit by hand. -->

Tất cả các action của `wdio session`. Các cờ toàn cục áp dụng cho mọi action. Nội dung tương tự được in ra bởi `npx wdio session <action> --help`. Phần còn lại của mục [WebdriverIO Session](/docs/session) trình bày về [target](/docs/session/targets), [snapshot](/docs/session/snapshots), [`exec`](/docs/session/exec), [export](/docs/session/export) và [gỡ lỗi](/docs/session/debug).

```sh
npx wdio session <action> [arguments] [flags]
```

## Cờ toàn cục {#global-flags}

| Cờ | Mô tả |
| --- | --- |
| `-s, --session` | Tên session (env WDIO_SESSION, mặc định "default") |
| `--json` | In ra một đối tượng JSON (env WDIO_SESSION_JSON=1) |
| `--timeout` | Thời gian chờ request tính bằng ms (tối đa 60000, trừ wait) |
| `-q, --quiet` | Không in gì khi thành công ngoại trừ dữ liệu được yêu cầu |
| `--color` | Dùng --no-color để tắt màu |

Mã thoát: 0 thành công, 1 action hoặc code của bạn bị lỗi, 2 lỗi cách dùng, 3 thiếu dependency hoặc thông tin xác thực, 4 không có session với tên đó.

## `open` {#open}

Khởi động một session: browser, android, ios, macos, windows, electron, tauri, dioxus hoặc một file cấu hình wdio.

Khởi động một daemon chạy nền giữ cho session hoạt động cho đến khi `close`, hoặc cho đến khi nó nhàn rỗi trong khoảng --idle-timeout (mặc định 30m). Trình duyệt chạy ở chế độ headless trừ khi bạn truyền --headed. In ra tên session, target, thư mục artifacts nơi lưu snapshot, ảnh chụp màn hình và các bản export, và với trình duyệt được mở trên một URL thì in snapshot tương tác của trang đó.

Mỗi tên một session. Mở một tên đang chạy sẽ thất bại; hãy dùng nó, đóng nó, hoặc truyền --replace. Chỉ truyền `-s <name>` khi bạn cần hai session cùng lúc.

```sh
npx wdio session open <target> [url]
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `target` | có | chrome \| firefox \| edge \| safari \| android \| ios \| macos \| windows \| electron [app\|dir] \| tauri `<app>` \| dioxus `<app>` \| `<wdio.conf>` |
| `url` | không | URL cần mở (trình duyệt), đường dẫn ứng dụng hoặc thư mục dự án (ứng dụng desktop) hoặc capability (config) |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--replace` | Đóng session đang chạy có cùng tên trước |
| `--launch-timeout <n>` | Số mili giây chờ session sẵn sàng |
| `--idle-timeout <value>` | Tắt sau khoảng thời gian này nếu không có request (ví dụ 30m, 0 để tắt) |
| `--capabilities <value>` | Capability bổ sung dưới dạng JSON hoặc đường dẫn tới file JSON |
| `--hostname <value>` | Host WebDriver từ xa |
| `--port <n>` | Cổng WebDriver từ xa |
| `--path <value>` | Đường dẫn WebDriver từ xa |
| `--protocol <value>` | Giao thức WebDriver từ xa |
| `--log-level <value>` | Mức log của WebdriverIO được ghi vào daemon.log |
| `--bidi` | Yêu cầu WebDriver BiDi (dùng --no-bidi để tắt) |
| `--headed` | Hiển thị cửa sổ trình duyệt |
| `--headless` | Chạy không có cửa sổ (mặc định cho trình duyệt; ghi đè --headed) |
| `--snapshot` | In snapshot tương tác của trang đã mở (dùng --no-snapshot để bỏ qua) |
| `--selector-provider <value>` | Module export một snapshot selector provider (có thể lặp lại) |
| `--viewport <value>` | Viewport ban đầu, ví dụ 1280x720 |
| `--browser-version <value>` | Phiên bản trình duyệt |
| `--binary <value>` | File thực thi của trình duyệt |
| `--arg <value>` | Đối số bổ sung cho trình duyệt. Giá trị bắt đầu bằng `-` cần có `=`, ví dụ `--arg=--disable-gpu` (có thể lặp lại) |
| `--profile <value>` | Thư mục profile lưu trữ lâu dài |
| `--attach <value>` | Gắn vào Chrome/Edge đang chạy (cổng debug hoặc URL) |
| `--app <value>` | File ứng dụng hoặc URL ứng dụng trên cloud |
| `--package <value>` | Package của ứng dụng Android |
| `--activity <value>` | Activity của ứng dụng Android |
| `--bundle-id <value>` | Bundle id iOS/macOS |
| `--browser <value>` | Trình duyệt web di động (chrome, safari) |
| `--device <value>` | Tên thiết bị |
| `--platform-version <value>` | Phiên bản nền tảng |
| `--udid <value>` | UDID của thiết bị |
| `--reset` | Dùng --no-reset để giữ trạng thái ứng dụng (appium:noReset) |
| `--full-reset` | appium:fullReset |
| `--orientation <portrait\|landscape>` | Hướng màn hình ban đầu |
| `--appium-url <value>` | Dùng một Appium server đang chạy |
| `--app-arg <value>` | Đối số truyền cho ứng dụng desktop. Giá trị bắt đầu bằng `-` cần có `=`, ví dụ `--app-arg=--no-sandbox` (có thể lặp lại) |
| `--chromedriver <value>` | Electron: file thực thi Chromedriver |
| `--electron-version <value>` | Electron: ghi đè việc phát hiện phiên bản |
| `--root-dir <value>` | Electron: thư mục gốc dự án nơi @wdio/electron-service đọc package.json và cấu hình Forge hoặc electron-builder (mặc định: thư mục làm việc) |
| `--provider <browserstack\|saucelabs\|testingbot\|testmu>` | Nhà cung cấp cloud |
| `--os <value>` | Cloud: hệ điều hành desktop |
| `--os-version <value>` | Cloud: phiên bản hệ điều hành desktop |
| `--region <value>` | Cloud: khu vực Sauce Labs |
| `--tunnel <value>` | Cloud: khởi động tunnel của nhà cung cấp (hoặc "external") |
| `--tunnel-name <value>` | Cloud: định danh tunnel |
| `--project <value>` | Cloud: nhãn dự án |
| `--build <value>` | Cloud: nhãn build |
| `--name <value>` | Cloud: nhãn tên session |

**Ví dụ**

```sh
# Mở Chrome headless trên một ứng dụng cục bộ
npx wdio session open chrome http://localhost:3000

# Mở Firefox với cửa sổ hiển thị
npx wdio session open firefox http://localhost:3000 --headed

# Mở một ứng dụng Android thông qua Appium
npx wdio session open android --app ./app.apk

# Mở một ứng dụng iOS đã cài đặt
npx wdio session open ios --bundle-id com.example.shop

# Mở một ứng dụng Electron
npx wdio session open electron ./main.js

# Mở ứng dụng Forge hoặc electron-builder được build từ dự án này
npx wdio session open electron .

# Mở capability đầu tiên của một config
npx wdio session open ./wdio.conf.ts 0

# Mở Chrome trên một cloud grid
npx wdio session open chrome https://example.com --provider browserstack
```

Xem thêm: [`snapshot`](#snapshot), [`close`](#close), [`doctor`](#doctor).

## `close` {#close}

Kết thúc session và dừng daemon của nó.

Với session được mở bởi `wdio run --debug=agent`, lệnh này sẽ làm test đang tạm dừng thất bại; hãy dùng `resume` để test tiếp tục.

```sh
npx wdio session close
```

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--all` | Đóng mọi session |
| `--clean` | Xóa luôn thư mục artifacts |

**Ví dụ**

```sh
# Đóng session mặc định
npx wdio session close

# Đóng mọi session và xóa artifacts của chúng
npx wdio session close --all --clean
```

Xem thêm: [`open`](#open), [`list`](#list).

## `list` {#list}

Liệt kê các session đang chạy.

In một dòng cho mỗi session: tên, target, URL và thời gian tồn tại. Xóa trạng thái còn sót lại của các session đã chết.

```sh
npx wdio session list
```

**Ví dụ**

```sh
# Hiển thị mọi session đang chạy
npx wdio session list
```

Xem thêm: [`info`](#info), [`status`](#status).

## `info` {#info}

Hiển thị chi tiết session.

In ra target, trình duyệt và phiên bản, hỗ trợ BiDi, thư mục artifacts, cùng URL hiện tại, tiêu đề, kích thước cửa sổ và frame (web) hoặc context và activity (di động).

```sh
npx wdio session info
```

**Ví dụ**

```sh
# Hiển thị session đang ở đâu và đang chạy gì
npx wdio session info
```

Xem thêm: [`list`](#list), [`get`](#get).

## `restart` {#restart}

Đóng và mở lại với cùng target và cờ.

Giữ lại lịch sử đã ghi, nên `export` vẫn bao gồm các bước trước khi khởi động lại.

```sh
npx wdio session restart
```

**Ví dụ**

```sh
# Bắt đầu lại với một trình duyệt mới
npx wdio session restart
```

Xem thêm: [`open`](#open), [`close`](#close).

## `status` {#status}

Thoát với mã 0 nếu session đang chạy, 4 nếu không.

```sh
npx wdio session status
```

**Ví dụ**

```sh
# Chỉ mở session khi chưa có session nào đang chạy
npx wdio session status || npx wdio session open chrome http://localhost:3000
```

Xem thêm: [`list`](#list), [`open`](#open).

## `exec` {#exec}

Chạy code WebdriverIO từ stdin, -e hoặc một file.

Chạy như một hàm async với `browser`, `$`, `$$`, `expect` và `ref('e3')` trong phạm vi. Các biến cấp cao nhất được giữ lại giữa các lần gọi. `wdio session` không có action sẽ chạy `exec` khi code được pipe vào stdin.

Luôn `await` các lệnh. `$` trả về đúng một phần tử và ném StrictSelectorError khi có nhiều hơn một phần tử khớp. Ưu tiên dùng một action đơn lẻ (click, fill, …) khi nó đủ để làm việc; dùng `exec` cho vòng lặp, điều kiện và assertion.

Với args, `args` là một mảng các giá trị JSON; code được ghi lại sẽ có các giá trị được chèn trực tiếp.

```sh
npx wdio session exec [file]
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `file` | không | File script (.js, .ts, .mjs) |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `-e, --eval <value>` | Code cần chạy |
| `--history` | Ghi code vào lịch sử (dùng --no-history để bỏ qua) |
| `--args <value>` | Mảng JSON mà code đọc dưới dạng args, ví dụ --args '["a@b.c", 3]' |

**Ví dụ**

```sh
# Chạy một dòng lệnh
npx wdio session exec -e "await browser.getTitle()"

# Kiểm tra trên trang (dấu nháy đơn giúp shell không xử lý $)
npx wdio session exec -e 'await expect($("h1")).toHaveText("Cart")'

# Pipe nhiều bước qua stdin
npx wdio session <<'JS'
await $('aria/Sign in').click()
await expect(browser).toHaveUrl(expect.stringContaining('/dashboard'))
JS

# Truyền giá trị qua args
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'

# Chạy một file script
npx wdio session exec ./scripts/login.ts
```

Xem thêm: [`helpers`](#helpers), [`history`](#history), [`export`](#export).

## `helpers` {#helpers}

Liệt kê các helper của dự án từ .wdio/helpers.

Mỗi file trong .wdio/helpers default-export một hàm nhận browser và đăng ký các custom command bằng addCommand. Helper được nạp khi session mở, và chúng trở thành custom command trong test được export.

```sh
npx wdio session helpers
```

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--reload` | Import lại các helper |

**Ví dụ**

```sh
# Liệt kê helper và các lệnh chúng thêm vào
npx wdio session helpers

# Cập nhật các thay đổi trong helper
npx wdio session helpers --reload
```

Xem thêm: [`exec`](#exec), [`export`](#export).

## `snapshot` {#snapshot}

Snapshot accessibility kèm ref. Áp dụng cho web, native mobile, native desktop.

In cây accessibility, mỗi node một dòng, ví dụ `button "Add to cart" [ref=e3]`. Truyền ref cho click, fill, get và các action khác. Ref vẫn hợp lệ khi phần tử còn tồn tại; một action trên phần tử đã bị xóa sẽ thất bại với REF_STALE.

Mọi snapshot đều được ghi vào thư mục artifacts. Output dài hơn --max-chars được in thành từng phần: phần đầu tiên, sau đó `--offset <line>` cho phần tiếp theo. `find` tìm kiếm trên toàn bộ.

Bố cục văn bản và cấu trúc --json đang ở giai đoạn thử nghiệm và có thể thay đổi trong một bản phát hành minor. Cú pháp ref và các action nhận ref thì giữ ổn định.

`--diff` in một unified diff so với snapshot trước đó (baseline mà `diff` dùng), thay vì toàn bộ cây. Nó cần cùng --scope, -i, --all và --urls như snapshot đó, nếu không toàn bộ cây sẽ được in. --offset lớn hơn 1 và --viewport trên web là lỗi cách dùng. Một diff dài hơn --max-chars sẽ bị cắt tại một dòng và nêu tên file snapshot. Nếu không có snapshot trước đó, toàn bộ cây sẽ được in. File vẫn nhận toàn bộ snapshot.

```sh
npx wdio session snapshot
```

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--depth <n>` | Độ sâu tối đa |
| `--scope <value>` | Chỉ snapshot bên dưới ref hoặc selector này |
| `-i, --interactive` | Chỉ các phần tử tương tác |
| `--all` | Bao gồm các phần tử ẩn |
| `--boxes` | Thêm bounding box |
| `--viewport` | Chỉ những gì nằm trong viewport (web: không cập nhật baseline của diff) |
| `--selectors` | Kết thúc mỗi dòng ref bằng selector tốt nhất của nó |
| `--diff` | Chỉ in những gì đã thay đổi kể từ snapshot trước đó, dưới dạng unified diff |
| `--compact` | Bỏ các node không tên và không có nội dung |
| `-u, --urls` | Bao gồm href của liên kết |
| `--file-only` | Chỉ ghi file |
| `--max-chars <n>` | In tối đa số ký tự này mỗi lần (mặc định 8000) |
| `--offset <n>` | In từ dòng này trở đi, cho phần tiếp theo của một snapshot dài |

**Ví dụ**

```sh
# Chỉ các phần tử tương tác, cách xem đầu tiên thông thường
npx wdio session snapshot -i

# Toàn bộ trang kèm đích liên kết
npx wdio session snapshot --compact --urls

# Chỉ một phần của trang
npx wdio session snapshot --scope "#checkout" --depth 4

# Những gì đang hiển thị trên màn hình
npx wdio session snapshot --viewport -i

# Mỗi ref kèm một selector để đưa vào test
npx wdio session snapshot --selectors -i

# Thực hiện hành động, rồi xem lại
npx wdio session click e3 && npx wdio session snapshot -i

# Thực hiện hành động, rồi chỉ xem những gì đã thay đổi
npx wdio session click e3 && npx wdio session snapshot -i --diff
```

Xem thêm: [`find`](#find), [`diff`](#diff), [`screenshot`](#screenshot).

## `read` {#read}

Đọc văn bản của trang dưới dạng Markdown. Áp dụng cho web.

Tiêu đề, đoạn văn, mục danh sách, hàng bảng và liên kết kèm URL của chúng, lấy từ nội dung chính khi trang đánh dấu nó (main, article), nếu không thì toàn bộ trang; thanh điều hướng, footer và văn bản ẩn bị bỏ qua. Bị cắt tại --max-chars (mặc định 6000); phần bị cắt cho biết --offset nào để đọc phần tiếp theo. Với --scope, phần đó được cuộn vào tầm nhìn. Dùng nó để trả lời "trang nói gì"; dùng snapshot hoặc find để lấy ref cho các hành động.

```sh
npx wdio session read
```

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--scope <value>` | Chỉ đọc bên dưới ref hoặc selector này |
| `--max-chars <n>` | In tối đa số ký tự này (mặc định 6000) |
| `--offset <n>` | Bắt đầu từ ký tự này của văn bản, cho phần tiếp theo của một trang dài |

**Ví dụ**

```sh
# Đọc nội dung chính
npx wdio session read

# Đọc một phần
npx wdio session read --scope e12
```

Xem thêm: [`find`](#find), [`snapshot`](#snapshot), [`get`](#get).

## `find` {#find}

Tìm văn bản trong một snapshot mới. Áp dụng cho web, native mobile, native desktop.

Chụp một snapshot mới và in từng kết quả khớp cùng node bao quanh nó (ví dụ toàn bộ mục danh sách, để giá trị bên cạnh kết quả khớp cũng được bao gồm), kèm số dòng và ref, đồng thời cuộn kết quả khớp đầu tiên vào tầm nhìn. Việc so khớp bỏ qua chữ hoa/thường, sau đó bỏ qua khoảng trắng ("SO2" tìm thấy "SO 2"), sau đó tìm tất cả các từ và các từ tương tự. Văn bản chỉ nằm trong các phần ẩn của trang (menu đóng, tab, "Show more") được liệt kê như vậy. Tốn ít chi phí hơn việc đọc toàn bộ snapshot của một trang lớn. -A/-B/-C in ngữ cảnh theo dòng thông thường thay vào đó, giống grep.

```sh
npx wdio session find <text>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `text` | có | Văn bản cần tìm |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--regex` | Coi văn bản là biểu thức chính quy |
| `--scope <value>` | Chỉ tìm bên dưới ref hoặc selector này |
| `-C, --context <n>` | Số dòng ngữ cảnh trước và sau thay vì node bao quanh |
| `-A, --after-context <n>` | Số dòng ngữ cảnh sau mỗi kết quả khớp |
| `-B, --before-context <n>` | Số dòng ngữ cảnh trước mỗi kết quả khớp |
| `--offset <n>` | Bỏ qua số kết quả khớp này, để xem các kết quả tiếp theo khi output bị cắt |

**Ví dụ**

```sh
# Tìm ref của một nút
npx wdio session find "Add to cart"

# Liệt kê mọi liên kết
npx wdio session find "^\s*link" --regex --context 0
```

Xem thêm: [`snapshot`](#snapshot), [`wait`](#wait).

## `diff` {#diff}

So sánh một snapshot mới với snapshot trước đó. Áp dụng cho web, native mobile, native desktop.

In một unified diff về những gì đã thay đổi kể từ snapshot cuối cùng, hoặc "No changes". Lần gọi đầu tiên lưu một baseline. Dùng nó sau một action để xem action đó đã làm gì mà không cần đọc lại toàn bộ trang. Trên web, baseline là snapshot cuối cùng được chụp không có `--viewport`.

```sh
npx wdio session diff
```

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--baseline <value>` | File snapshot để so sánh |
| `--scope <value>` | Chỉ snapshot trong ref hoặc selector này, giống `snapshot --scope` |
| `--interactive` | Chỉ các phần tử tương tác, giống `snapshot -i` |

**Ví dụ**

```sh
# Xem một cú click đã thay đổi gì
npx wdio session click e7 && npx wdio session diff

# So sánh với một snapshot đã lưu
npx wdio session diff --baseline before.yml
```

Xem thêm: [`snapshot`](#snapshot), [`find`](#find).

## `screenshot` {#screenshot}

Lưu ảnh PNG của viewport, một phần tử hoặc toàn bộ trang. Áp dụng cho web, native mobile, native desktop.

In đường dẫn file và kích thước ảnh. Chụp ảnh màn hình khi câu hỏi liên quan đến bố cục hoặc giao diện; đọc văn bản và trạng thái bằng `snapshot` và `get`.

```sh
npx wdio session screenshot [target]
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `target` | không | Ref hoặc selector của phần tử cần chụp |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--full` | Toàn bộ trang (web) |
| `--path <value>` | File output |

**Ví dụ**

```sh
# Chụp viewport
npx wdio session screenshot

# Chụp một phần tử
npx wdio session screenshot e5 --path card.png

# Chụp toàn bộ trang
npx wdio session screenshot --full
```

Xem thêm: [`visual`](#visual), [`pdf`](#pdf), [`snapshot`](#snapshot).

## `pdf` {#pdf}

Lưu trang hiện tại dưới dạng PDF. Áp dụng cho web.

Gọi `browser.savePDF`. Session BiDi in bằng `browsingContext.print`, ở chế độ headed hoặc headless, trên Chrome, Edge và Firefox. Session Classic dùng `printPage`, mà các phiên bản Chrome cũ chỉ hỗ trợ ở chế độ headless.

```sh
npx wdio session pdf [file]
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `file` | không | File output (phải kết thúc bằng .pdf) |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--path <value>` | File output (phải kết thúc bằng .pdf) |

**Ví dụ**

```sh
# Ghi report.pdf vào thư mục hiện tại
npx wdio session pdf report.pdf
```

Xem thêm: [`screenshot`](#screenshot).

## `source` {#source}

Lưu HTML của trang hoặc XML của ứng dụng. Áp dụng cho web, native mobile, native desktop.

Ghi file và in đường dẫn cùng kích thước của nó. Dùng khi snapshot ẩn đi thứ bạn cần, chẳng hạn các thuộc tính cho selector.

```sh
npx wdio session source
```

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--path <value>` | File output |

**Ví dụ**

```sh
# Lưu HTML vào thư mục hiện tại
npx wdio session source --path page.html
```

Xem thêm: [`snapshot`](#snapshot), [`get`](#get).

## `get` {#get}

Đọc text, html, value, một thuộc tính, tiêu đề, URL, số lượng hoặc box. Áp dụng cho web.

In giá trị, sau đó là code WebdriverIO đã chạy (`→ …`). Truyền -q để chỉ in giá trị, ví dụ để lưu vào một biến shell. Hãy đọc một giá trị trước khi viết assertion cho nó.

```sh
npx wdio session get <sub> [target] [name]
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `sub` | có | text \| html \| value \| attr \| title \| url \| count \| box |
| `target` | không | Ref hoặc selector (không dùng cho title và url) |
| `name` | không | Tên thuộc tính (chỉ cho attr) |

**Ví dụ**

```sh
# Text của một ref
npx wdio session get text e1

# URL hiện tại
npx wdio session get url

# Chỉ giá trị, cho một biến shell
url=$(npx wdio session get url -q)

# href của một liên kết
npx wdio session get attr e3 href

# Có bao nhiêu phần tử khớp
npx wdio session get count "aria/Remove"
```

Xem thêm: [`is`](#is), [`wait`](#wait), [`exec`](#exec).

## `is` {#is}

Kiểm tra một phần tử có hiển thị, được bật hoặc được chọn hay không. Áp dụng cho web.

In true hoặc false, sau đó là code WebdriverIO đã chạy; truyền -q để chỉ in giá trị. Mã thoát luôn là 0 trong cả hai trường hợp.

```sh
npx wdio session is <sub> <target>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `sub` | có | visible \| enabled \| checked |
| `target` | có | Ref hoặc selector |

**Ví dụ**

```sh
# In true hoặc false
npx wdio session is visible e1

# Kiểm tra một nút theo nhãn của nó
npx wdio session is enabled "aria/Place order"
```

Xem thêm: [`get`](#get), [`wait`](#wait).

## `logs` {#logs}

In log console, lỗi trang, mạng và thiết bị kể từ lần gọi trước. Áp dụng cho web, native mobile.

Mỗi lần gọi sẽ tiến con trỏ đọc, nên lần gọi tiếp theo chỉ hiển thị các mục mới. Chạy nó sau một action để xem các lỗi mà action đó gây ra.

```sh
npx wdio session logs
```

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--errors` | Chỉ lỗi |
| `--network` | Chỉ các mục mạng |
| `--since <value>` | Chỉ các mục mới hơn khoảng thời gian này (ví dụ 30s) |
| `--peek` | Không tiến con trỏ đọc |
| `--source <browser\|driver\|logcat\|syslog\|main>` | Nguồn log |

**Ví dụ**

```sh
# Các lỗi do một cú click gây ra
npx wdio session click e4 && npx wdio session logs --errors

# Các mục gần đây, giữ lại cho lần gọi tiếp theo
npx wdio session logs --since 30s --peek
```

Xem thêm: [`requests`](#requests).

## `navigate` {#navigate}

Mở một URL. Áp dụng cho web.

Chấp nhận `example.com`, URL đầy đủ và đường dẫn tương đối với baseUrl. Thoát khỏi frame hiện tại trước. In URL và tiêu đề mới.

```sh
npx wdio session navigate <url>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `url` | có | URL (URL tương đối dùng baseUrl) |

**Ví dụ**

```sh
# Đi tới một trang và xem nó
npx wdio session navigate /cart && npx wdio session snapshot -i

# Mở một trang web khác
npx wdio session navigate example.com
```

Xem thêm: [`back`](#back), [`reload`](#reload), [`wait`](#wait).

## `back` {#back}

Quay lại. Áp dụng cho web.

```sh
npx wdio session back
```

**Ví dụ**

```sh
# Quay lại một trang
npx wdio session back
```

Xem thêm: [`forward`](#forward), [`navigate`](#navigate).

## `forward` {#forward}

Đi tới. Áp dụng cho web.

```sh
npx wdio session forward
```

**Ví dụ**

```sh
# Đi tới một trang
npx wdio session forward
```

Xem thêm: [`back`](#back), [`navigate`](#navigate).

## `reload` {#reload}

Tải lại trang. Áp dụng cho web.

```sh
npx wdio session reload
```

**Ví dụ**

```sh
# Tải lại và chờ cho đến khi mạng yên tĩnh
npx wdio session reload && npx wdio session wait --load networkidle
```

Xem thêm: [`navigate`](#navigate), [`wait`](#wait).

## `wait` {#wait}

Chờ một phần tử, văn bản, URL, trạng thái tải, điều kiện hoặc vài mili giây. Áp dụng cho web.

Truyền chính xác một trong số: ref hoặc selector, --text, --url, --load, --fn, hoặc số mili giây. Thất bại với mã thoát 1 sau --limit.

Ưu tiên chờ theo điều kiện hơn là tạm dừng, cả ở đây và thay vì `sleep` trong một chuỗi lệnh. Tạm dừng dài hơn 30 giây sẽ bị từ chối.

```sh
npx wdio session wait [target]
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `target` | không | Ref, selector hoặc số mili giây |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--text <value>` | Chờ cho đến khi trang chứa văn bản này |
| `--url <value>` | Chờ cho đến khi URL khớp (chuỗi con, hoặc glob * và **) |
| `--load <value>` | domcontentloaded, load hoặc networkidle |
| `--fn <value>` | Chờ cho đến khi biểu thức JavaScript này là true |
| `--state <value>` | Với một target: visible (mặc định), hidden, enabled hoặc disabled |
| `--limit <n>` | Số mili giây chờ (mặc định 10000) |

**Ví dụ**

```sh
# Chờ cho đến khi một ref hiển thị
npx wdio session wait e1

# Chờ cho đến khi spinner biến mất
npx wdio session wait "aria/Loading" --state hidden

# Thực hiện hành động, chờ kết quả, xem lại
npx wdio session click e3 && npx wdio session wait --text "Cart (1)" && npx wdio session snapshot -i

# Chờ một URL
npx wdio session wait --url "**/dashboard"

# Chờ cho đến khi không còn request nào đang xử lý
npx wdio session wait --load networkidle

# Tạm dừng 500ms
npx wdio session wait 500
```

Xem thêm: [`find`](#find), [`is`](#is), [`get`](#get).

## `click` {#click}

Click vào một phần tử. Áp dụng cho web, native mobile, native desktop.

In ra phần tử đã được click và, khi cú click gây điều hướng, URL mới. Hãy chụp snapshot mới trước khi dùng ref trên trang tiếp theo. Một phần tử bị ẩn hoặc bị che sẽ thất bại ngay lập tức kèm thông tin về thứ đang cản. `x,y` click vào một điểm của viewport (tính bằng pixel từ góc trên bên trái, như trong ảnh chụp màn hình) cho những thứ không có ref, như canvas hoặc bản đồ.

```sh
npx wdio session click <target>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `target` | có | Ref (e12), selector WebdriverIO, hoặc tọa độ viewport x,y |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--double` | Double click |
| `--right` | Click chuột phải |
| `--new-tab` | Mở liên kết trong tab mới và chuyển sang tab đó |

**Ví dụ**

```sh
# Click vào một ref từ snapshot mới nhất
npx wdio session click e3

# Click theo tên accessible
npx wdio session click "aria/Add to cart"

# Click, chờ, xem lại
npx wdio session click e3 && npx wdio session wait --load networkidle && npx wdio session snapshot -i

# Mở một liên kết trong tab mới
npx wdio session click e8 --new-tab

# Click vào một điểm của viewport, ví dụ trên bản đồ
npx wdio session click 320,480
```

Xem thêm: [`tap`](#tap), [`fill`](#fill), [`wait`](#wait), [`snapshot`](#snapshot).

## `tap` {#tap}

Chạm vào một phần tử (di động). Áp dụng cho native mobile.

```sh
npx wdio session tap <target>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `target` | có | Ref (e12) hoặc selector WebdriverIO |

**Ví dụ**

```sh
# Chạm vào một ref từ snapshot mới nhất
npx wdio session tap e2
```

Xem thêm: [`click`](#click), [`long-press`](#long-press), [`swipe`](#swipe).

## `fill` {#fill}

Thay thế giá trị của một input. Áp dụng cho web, native mobile, native desktop.

Xóa trường trước. Để gõ vào phần tử đang có focus, dùng `type`; để gửi các phím như Enter, dùng `press`.

```sh
npx wdio session fill <target> <text..>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `target` | có | Ref (e12) hoặc selector WebdriverIO |
| `text` | có | Văn bản (các từ sau target được nối bằng dấu cách) |

**Ví dụ**

```sh
# Điền một trường
npx wdio session fill e2 ada@example.com

# Điền một form và gửi nó
npx wdio session fill e2 ada@example.com && npx wdio session fill e4 secret && npx wdio session press Enter
```

Xem thêm: [`type`](#type), [`press`](#press), [`select`](#select), [`check`](#check).

## `type` {#type}

Gõ vào một phần tử hoặc phần tử đang có focus. Áp dụng cho web, native mobile, native desktop.

Gửi văn bản dưới dạng các lần nhấn phím mà không xóa gì: `type e2 Ada` gõ vào e2, `type Ada` gõ vào phần tử đang có focus. Để thay thế một giá trị, dùng `fill`.

```sh
npx wdio session type <text..>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `text` | có | Văn bản (các từ được nối bằng dấu cách). Bắt đầu bằng một ref, ví dụ `type e2 Ada`, để gõ vào phần tử đó thay vì phần tử đang có focus |

**Ví dụ**

```sh
# Gõ vào một trường
npx wdio session type e5 hello

# Gõ vào phần tử đang có focus
npx wdio session focus e5 && npx wdio session type "hello"
```

Xem thêm: [`fill`](#fill), [`press`](#press), [`focus`](#focus).

## `press` {#press}

Nhấn phím, ví dụ Enter, Control+a. Áp dụng cho web, native desktop.

Kết hợp các phím bằng +. Tên phím không phân biệt hoa/thường; ctrl, cmd, esc, up, down, left và right được chấp nhận như dạng viết tắt.

```sh
npx wdio session press <keys>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `keys` | có | Tổ hợp phím |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--times <n>` | Nhấn số lần này (tối đa 100), ví dụ để di chuyển một thanh trượt |

**Ví dụ**

```sh
# Gửi một form
npx wdio session press Enter

# Di chuyển thanh trượt đang có focus năm bước
npx wdio session press ArrowRight --times 5

# Chọn tất cả
npx wdio session press Control+a

# Chuyển focus ngược lại
npx wdio session press Shift+Tab
```

Xem thêm: [`type`](#type), [`fill`](#fill).

## `select` {#select}

Chọn một option của `<select>`. Áp dụng cho web.

```sh
npx wdio session select <target> <value>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `target` | có | Ref (e12) hoặc selector WebdriverIO |
| `value` | có | Text, value hoặc index của option |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--by <text\|value\|index>` | Cách so khớp option (mặc định text) |

**Ví dụ**

```sh
# Chọn theo văn bản hiển thị
npx wdio session select e6 Germany

# Chọn theo value
npx wdio session select e6 de --by value
```

Xem thêm: [`fill`](#fill), [`check`](#check).

## `upload` {#upload}

Đặt giá trị cho một file input. Áp dụng cho web.

Đường dẫn tương đối với thư mục làm việc của bạn. Nhắm tới chính `<input type="file">`, không phải nút mở hộp chọn file.

```sh
npx wdio session upload <target> <file>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `target` | có | Ref (e12) hoặc selector WebdriverIO |
| `file` | có | File cần tải lên |

**Ví dụ**

```sh
# Đính kèm một file
npx wdio session upload e9 ./fixtures/avatar.png
```

Xem thêm: [`fill`](#fill).

## `hover` {#hover}

Di chuyển con trỏ lên trên một phần tử. Áp dụng cho web, native desktop.

```sh
npx wdio session hover <target>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `target` | có | Ref (e12) hoặc selector WebdriverIO |

**Ví dụ**

```sh
# Mở một menu hover và xem nó
npx wdio session hover e4 && npx wdio session snapshot -i
```

Xem thêm: [`click`](#click).

## `focus` {#focus}

Đặt focus vào một phần tử. Áp dụng cho web.

```sh
npx wdio session focus <target>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `target` | có | Ref (e12) hoặc selector WebdriverIO |

**Ví dụ**

```sh
# Đặt focus vào một trường trước khi `type`
npx wdio session focus e5
```

Xem thêm: [`type`](#type), [`press`](#press).

## `check` {#check}

Chọn một checkbox hoặc radio. Áp dụng cho web.

Không làm gì nếu nó đã được chọn, và thất bại nếu cuối cùng nó không được chọn.

```sh
npx wdio session check <target>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `target` | có | Ref (e12) hoặc selector WebdriverIO |

**Ví dụ**

```sh
# Chấp nhận điều khoản
npx wdio session check e7
```

Xem thêm: [`uncheck`](#uncheck), [`is`](#is).

## `uncheck` {#uncheck}

Bỏ chọn một checkbox. Áp dụng cho web.

Không làm gì nếu nó đã không được chọn. Một radio button đã chọn thì không thể bỏ chọn.

```sh
npx wdio session uncheck <target>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `target` | có | Ref (e12) hoặc selector WebdriverIO |

**Ví dụ**

```sh
# Hủy đăng ký nhận bản tin
npx wdio session uncheck e7
```

Xem thêm: [`check`](#check), [`is`](#is).

## `drag` {#drag}

Kéo một phần tử thả lên phần tử khác. Áp dụng cho web, native mobile, native desktop.

```sh
npx wdio session drag <from> <to>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `from` | có | Ref hoặc selector cần kéo |
| `to` | có | Ref hoặc selector để thả vào |

**Ví dụ**

```sh
# Di chuyển một thẻ sang cột khác
npx wdio session drag e3 e9
```

Xem thêm: [`scroll`](#scroll).

## `scroll` {#scroll}

Cuộn một phần tử vào tầm nhìn hoặc cuộn trang. Áp dụng cho web.

Nếu không có target, nó cuộn xuống 600px. Nội dung lazy-load sẽ xuất hiện trong snapshot tiếp theo.

```sh
npx wdio session scroll [target]
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `target` | không | Ref, selector, up, down, top hoặc bottom |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--px <n>` | Số pixel cho up/down (mặc định 600) |

**Ví dụ**

```sh
# Đưa một phần tử vào tầm nhìn
npx wdio session scroll e40

# Tải thêm kết quả và xem chúng
npx wdio session scroll bottom && npx wdio session snapshot -i

# Cuộn hai màn hình
npx wdio session scroll down --px 1200
```

Xem thêm: [`swipe`](#swipe), [`snapshot`](#snapshot).

## `swipe` {#swipe}

Vuốt màn hình (di động). Áp dụng cho native mobile.

```sh
npx wdio session swipe <direction>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `direction` | có | up \| down \| left \| right |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--percent <n>` | Độ dài vuốt 0..1 |

**Ví dụ**

```sh
# Cuộn một danh sách và xem nó
npx wdio session swipe up && npx wdio session snapshot
```

Xem thêm: [`scroll`](#scroll), [`tap`](#tap).

## `long-press` {#long-press}

Nhấn giữ một phần tử (di động). Áp dụng cho native mobile.

```sh
npx wdio session long-press <target>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `target` | có | Ref (e12) hoặc selector WebdriverIO |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--duration <n>` | Số mili giây |

**Ví dụ**

```sh
# Mở một menu ngữ cảnh
npx wdio session long-press e4 --duration 1500
```

Xem thêm: [`tap`](#tap).

## `tabs` {#tabs}

Liệt kê, mở, chuyển đổi hoặc đóng tab. Áp dụng cho web.

Nếu không có lệnh con, nó liệt kê các tab kèm index; tab hiện tại được đánh dấu. `new` mở và chuyển sang một tab. `switch` và `close` nhận một index hoặc handle.

```sh
npx wdio session tabs [sub] [arg]
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `sub` | không | switch \| new \| close |
| `arg` | không | Index, handle hoặc URL |

**Ví dụ**

```sh
# Liệt kê các tab
npx wdio session tabs

# Mở một tab
npx wdio session tabs new http://localhost:3000/help

# Quay lại tab đầu tiên
npx wdio session tabs switch 0

# Đóng tab thứ hai
npx wdio session tabs close 1
```

Xem thêm: [`windows`](#windows), [`frame`](#frame).

## `windows` {#windows}

Liệt kê hoặc chuyển đổi cửa sổ. Áp dụng cho web, native desktop.

```sh
npx wdio session windows [sub] [arg]
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `sub` | không | switch |
| `arg` | không | Index hoặc handle |

**Ví dụ**

```sh
# Liệt kê các cửa sổ
npx wdio session windows

# Chuyển sang cửa sổ thứ hai
npx wdio session windows switch 1
```

Xem thêm: [`tabs`](#tabs).

## `frame` {#frame}

Chuyển vào một iframe, lên frame cha hoặc lên cấp cao nhất. Áp dụng cho web.

Snapshot của trang đã hiển thị nội dung các iframe của nó, với các ref mà action có thể dùng trực tiếp, nên `frame` chỉ cần thiết khi làm việc bên trong một frame trong một thời gian hoặc để xem một frame mà snapshot đã cắt ngắn. Snapshot và action áp dụng cho frame hiện tại cho đến khi bạn chuyển lại. `navigate` trở về document cấp cao nhất.

```sh
npx wdio session frame <target>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `target` | có | Ref, selector, parent hoặc top |

**Ví dụ**

```sh
# Vào một iframe và xem bên trong
npx wdio session frame e12 && npx wdio session snapshot -i

# Quay lại trang
npx wdio session frame top
```

Xem thêm: [`tabs`](#tabs), [`snapshot`](#snapshot).

## `contexts` {#contexts}

Liệt kê hoặc chuyển đổi context native/webview. Áp dụng cho native mobile.

```sh
npx wdio session contexts [sub] [name]
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `sub` | không | switch |
| `name` | không | Tên context |

**Ví dụ**

```sh
# Liệt kê các context NATIVE_APP và WEBVIEW
npx wdio session contexts

# Điều khiển webview
npx wdio session contexts switch WEBVIEW_com.example.shop
```

Xem thêm: [`snapshot`](#snapshot).

## `dialog` {#dialog}

Chấp nhận, bỏ qua hoặc báo cáo một hộp thoại đang mở. Áp dụng cho web, native mobile.

Một alert, confirm hoặc prompt đang mở sẽ chặn các action khác, và chúng sẽ thất bại kèm gợi ý chạy lệnh này.

```sh
npx wdio session dialog <sub>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `sub` | có | accept \| dismiss \| status |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--text <value>` | Văn bản cho prompt (chỉ với accept) |

**Ví dụ**

```sh
# Hiển thị hộp thoại đang mở
npx wdio session dialog status

# Xác nhận
npx wdio session dialog accept

# Trả lời một prompt
npx wdio session dialog accept --text "Ada"
```

Xem thêm: [`click`](#click).

## `app` {#app}

Khởi chạy, kết thúc, cài đặt hoặc truy vấn một ứng dụng. Áp dụng cho native mobile, native desktop.

```sh
npx wdio session app <sub> <id>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `sub` | có | launch \| terminate \| install \| state |
| `id` | có | App id, bundle id hoặc file |

**Ví dụ**

```sh
# Khởi động lại ứng dụng
npx wdio session app terminate com.example.shop && npx wdio session app launch com.example.shop

# Ứng dụng có đang chạy không?
npx wdio session app state com.example.shop
```

Xem thêm: [`deeplink`](#deeplink), [`background`](#background).

## `deeplink` {#deeplink}

Mở một deep link. Áp dụng cho native mobile.

```sh
npx wdio session deeplink <url>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `url` | có | URL |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--package <value>` | Package Android hoặc bundle id iOS |

**Ví dụ**

```sh
# Mở màn hình sản phẩm
npx wdio session deeplink shop://product/42 --package com.example.shop
```

Xem thêm: [`app`](#app).

## `rotate` {#rotate}

Xoay thiết bị. Áp dụng cho native mobile.

```sh
npx wdio session rotate <orientation>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `orientation` | có | portrait \| landscape |

**Ví dụ**

```sh
# Xoay ngang thiết bị
npx wdio session rotate landscape
```

## `keyboard` {#keyboard}

Ẩn bàn phím trên màn hình. Áp dụng cho native mobile.

```sh
npx wdio session keyboard <sub>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `sub` | có | hide |

**Ví dụ**

```sh
# Làm lộ các phần tử bị bàn phím che
npx wdio session keyboard hide
```

## `background` {#background}

Đưa ứng dụng xuống nền. Áp dụng cho native mobile.

```sh
npx wdio session background <seconds>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `seconds` | có | Số giây (-1 để giữ nó ở nền) |

**Ví dụ**

```sh
# Đưa ứng dụng xuống nền trong 3 giây
npx wdio session background 3
```

Xem thêm: [`app`](#app).

## `lock` {#lock}

Khóa thiết bị. Áp dụng cho native mobile.

```sh
npx wdio session lock
```

**Ví dụ**

```sh
# Khóa màn hình
npx wdio session lock
```

Xem thêm: [`unlock`](#unlock).

## `unlock` {#unlock}

Mở khóa thiết bị. Áp dụng cho native mobile.

```sh
npx wdio session unlock
```

**Ví dụ**

```sh
# Mở khóa màn hình
npx wdio session unlock
```

Xem thêm: [`lock`](#lock).

## `geolocation` {#geolocation}

Đặt vị trí địa lý. Áp dụng cho web, native mobile.

```sh
npx wdio session geolocation <lat> <lon>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `lat` | có | Vĩ độ |
| `lon` | có | Kinh độ |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--accuracy <n>` | Độ chính xác tính bằng mét |

**Ví dụ**

```sh
# Giả lập đang ở Berlin
npx wdio session geolocation 52.52 13.405
```

Xem thêm: [`emulate`](#emulate).

## `emulate` {#emulate}

Giả lập thiết bị, viewport, mạng, cpu, đồng hồ hoặc một phạm vi giả lập BiDi. Áp dụng cho web.

Một giả lập được giữ cho đến khi `emulate reset` hoặc session kết thúc; đặt lại cùng loại sẽ thay thế nó. `emulate device` không có giá trị sẽ liệt kê tên các thiết bị. Các preset mạng và giới hạn cpu cần trình duyệt Chromium.

```sh
npx wdio session emulate <sub> [value]
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `sub` | có | device \| viewport \| network \| cpu \| clock \| color-scheme \| user-agent \| media \| locale \| timezone \| touch \| orientation \| screen \| viewport-meta \| text-layout \| scripting \| scrollbar \| forced-colors \| reset |
| `value` | không | Giá trị cho giả lập |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--dpr <n>` | Device pixel ratio (viewport) |
| `--tick <n>` | Tiến đồng hồ giả lập thêm số ms (clock) |

**Ví dụ**

```sh
# Giả lập một điện thoại
npx wdio session emulate device "iPhone 15"

# Đặt viewport
npx wdio session emulate viewport 375x812 --dpr 3

# Chuyển sang ngoại tuyến
npx wdio session emulate network offline

# Chế độ tối
npx wdio session emulate color-scheme dark

# Cố định ngày
npx wdio session emulate clock 2030-01-01T00:00:00Z

# Giảm chuyển động
npx wdio session emulate media prefersReducedMotion=reduce

# Hủy mọi giả lập
npx wdio session emulate reset
```

Xem thêm: [`geolocation`](#geolocation), [`screenshot`](#screenshot).

## `requests` {#requests}

Liệt kê các request mạng đã bắt được (BiDi). Áp dụng cho web.

```sh
npx wdio session requests
```

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--filter <value>` | Chuỗi con hoặc glob |
| `--failed` | Chỉ các request thất bại |
| `--since <value>` | Chỉ các request mới hơn khoảng thời gian này |
| `--limit <n>` | Số dòng tối đa (mặc định 50) |

**Ví dụ**

```sh
# Chỉ các lời gọi API
npx wdio session requests --filter "**/api/**"

# Các request bị lỗi do một cú click
npx wdio session click e3 && npx wdio session requests --failed --since 10s
```

Xem thêm: [`mock`](#mock), [`logs`](#logs).

## `mock` {#mock}

Mock response cho một mẫu URL (BiDi). Áp dụng cho web.

In mock id (m1, m2, …). Mock lại cùng một mẫu sẽ thay thế mock trước đó.

```sh
npx wdio session mock <pattern>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `pattern` | có | Mẫu URL |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--status <n>` | Mã trạng thái |
| `--body <value>` | Body dưới dạng JSON/text hoặc đường dẫn file |
| `--header <value>` | Header k:v (có thể lặp lại) |
| `--abort` | Hủy các request khớp |
| `--method <value>` | Chỉ method này |
| `--once` | Chỉ request tiếp theo |

**Ví dụ**

```sh
# Trả về JSON cố định
npx wdio session mock "**/api/user" --body '{"name":"Mocked"}'

# Làm thất bại request tiếp theo
npx wdio session mock "**/api/cart" --status 500 --once

# Chặn hình ảnh
npx wdio session mock "**/*.png" --abort
```

Xem thêm: [`unmock`](#unmock), [`requests`](#requests).

## `unmock` {#unmock}

Xóa mock. Áp dụng cho web.

```sh
npx wdio session unmock [pattern]
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `pattern` | không | Mẫu hoặc mock id |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--all` | Xóa tất cả mock |

**Ví dụ**

```sh
# Xóa một mock
npx wdio session unmock m1

# Xóa mọi mock
npx wdio session unmock --all
```

Xem thêm: [`mock`](#mock).

## `cookies` {#cookies}

Lấy, đặt hoặc xóa cookie. Áp dụng cho web.

Nếu không có lệnh con, nó in mọi cookie dưới dạng name=value. `clear` không có tên sẽ xóa tất cả cookie.

```sh
npx wdio session cookies [sub] [name] [value]
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `sub` | không | get \| set \| clear |
| `name` | không | Tên cookie |
| `value` | không | Giá trị cookie |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--domain <value>` | Domain của cookie (set) |
| `--path <value>` | Path của cookie (set) |
| `--http-only` | Cookie HttpOnly (set) |
| `--secure` | Cookie Secure (set) |
| `--same-site <value>` | lax, strict, none hoặc default (set) |
| `--expiry <n>` | Thời điểm hết hạn dưới dạng Unix timestamp tính bằng giây (set) |

**Ví dụ**

```sh
# Liệt kê cookie
npx wdio session cookies

# Giá trị của một cookie
npx wdio session cookies get session

# Đặt một cookie và tải lại
npx wdio session cookies set session abc && npx wdio session reload

# Xóa tất cả cookie
npx wdio session cookies clear
```

Xem thêm: [`storage`](#storage), [`state`](#state).

## `storage` {#storage}

Lấy, đặt hoặc xóa localStorage (hoặc sessionStorage). Áp dụng cho web.

Nếu không có lệnh con, nó in mọi mục. `clear` không có key sẽ làm trống kho lưu trữ.

```sh
npx wdio session storage [sub] [key] [value]
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `sub` | không | get \| set \| clear |
| `key` | không | Key |
| `value` | không | Giá trị |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--session-storage` | Dùng sessionStorage |

**Ví dụ**

```sh
# Liệt kê localStorage
npx wdio session storage

# Đặt một key
npx wdio session storage set token abc

# Làm trống sessionStorage
npx wdio session storage clear --session-storage
```

Xem thêm: [`cookies`](#cookies), [`state`](#state).

## `state` {#state}

Lưu hoặc nạp cookie và storage. Áp dụng cho web.

`save` ghi cookie, localStorage và sessionStorage của origin hiện tại vào một file JSON. `load` mở origin đó và khôi phục chúng, ví dụ để bỏ qua bước đăng nhập.

```sh
npx wdio session state <sub> <file>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `sub` | có | save \| load |
| `file` | có | File trạng thái |

**Ví dụ**

```sh
# Lưu trạng thái đã đăng nhập
npx wdio session state save .wdio/logged-in.json

# Bắt đầu ở trạng thái đã đăng nhập
npx wdio session state load .wdio/logged-in.json && npx wdio session reload
```

Xem thêm: [`cookies`](#cookies), [`storage`](#storage).

## `visual` {#visual}

Snapshot hình ảnh thông qua @wdio/visual-service. Áp dụng cho web, native mobile, native desktop.

`save` lưu một baseline vào .wdio/visual/baseline, `check` so sánh với nó và in ra mức khác biệt, `accept` biến ảnh thực tế cuối cùng thành baseline, `list` hiển thị các tag. Cần có @wdio/visual-service trong dự án.

```sh
npx wdio session visual <sub> [tag]
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `sub` | có | save \| check \| accept \| list |
| `tag` | không | Tag của ảnh |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--element <value>` | Chỉ phần tử này |
| `--full` | Toàn bộ trang |
| `--tabbable` | Trang tabbable |
| `--threshold <n>` | Mức khác biệt cho phép tính theo phần trăm (mặc định 0) |
| `--all` | accept: mọi tag |

**Ví dụ**

```sh
# Lưu một baseline
npx wdio session visual save cart

# So sánh với baseline
npx wdio session visual check cart --threshold 0.5

# Chấp nhận một thay đổi có chủ đích
npx wdio session visual accept cart
```

Xem thêm: [`screenshot`](#screenshot).

## `trace` {#trace}

Ghi lại mọi bước kèm ảnh chụp màn hình và snapshot.

`stop` in thư mục trace và bản ghi chép các bước.

```sh
npx wdio session trace <sub>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `sub` | có | start \| stop |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--screenshots` | Chụp màn hình sau mỗi bước (dùng --no-screenshots để bỏ qua) |
| `--snapshots` | Snapshot sau mỗi bước (dùng --no-snapshots để bỏ qua) |

**Ví dụ**

```sh
# Bắt đầu trace
npx wdio session trace start

# Dừng và in bản ghi chép
npx wdio session trace stop
```

Xem thêm: [`record`](#record), [`history`](#history).

## `record` {#record}

Quay video. Áp dụng cho web, native mobile.

```sh
npx wdio session record <sub>
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `sub` | có | start \| stop |

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--fps <n>` | Số khung hình mỗi giây (mặc định 5) |
| `--path <value>` | File output |

**Ví dụ**

```sh
# Bắt đầu quay
npx wdio session record start

# Dừng và lưu video
npx wdio session record stop --path checkout.mp4
```

Xem thêm: [`trace`](#trace), [`screenshot`](#screenshot).

## `history` {#history}

In các bước đã được ghi lại.

Mọi action làm thay đổi trang đều ghi lại code WebdriverIO mà nó đã chạy. `export` biến lịch sử này thành một spec.

```sh
npx wdio session history
```

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--clear` | Xóa lịch sử |

**Ví dụ**

```sh
# Hiển thị các bước cho đến hiện tại
npx wdio session history

# Bắt đầu ghi lại từ đầu trước các bước bạn muốn giữ
npx wdio session history --clear
```

Xem thêm: [`export`](#export), [`exec`](#exec).

## `export` {#export}

Tạo một spec từ lịch sử.

Ghi một spec describe/it với các bước đã ghi lại. Ref trở thành các selector ổn định và helper trở thành custom command. Nếu không có --out, file được đặt trong thư mục artifacts. Chạy nó bằng `wdio run` để xác nhận nó pass.

```sh
npx wdio session export
```

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--out <value>` | File output |
| `--title <value>` | Tiêu đề suite |
| `--page-objects` | Tạo page object |
| `--framework <mocha\|jasmine>` | Framework (mặc định mocha) |

**Ví dụ**

```sh
# Ghi spec
npx wdio session export --out test/specs/cart.e2e.ts

# Ghi spec và chạy nó
npx wdio session export --out test/specs/cart.e2e.ts && npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

Xem thêm: [`history`](#history), [`helpers`](#helpers).

## `resume` {#resume}

Tiếp tục một test đã bị tạm dừng bởi wdio run --debug=agent.

`wdio run --debug=agent` tạm dừng một test thất bại và cung cấp nó dưới dạng session debug-`<worker>`. Kiểm tra nó bằng bất kỳ action nào, rồi resume. Thay vào đó, `close` trên session đó sẽ làm test thất bại.

```sh
npx wdio session resume
```

**Ví dụ**

```sh
# Xem test đang tạm dừng, rồi cho nó tiếp tục
npx wdio session -s debug-0-0 snapshot -i && npx wdio session -s debug-0-0 resume
```

Xem thêm: [`close`](#close), [`list`](#list).

## `doctor` {#doctor}

Kiểm tra môi trường của bạn.

In một dòng cho mỗi mục kiểm tra kèm cách khắc phục cho mỗi lỗi. Thoát với mã 1 khi có mục kiểm tra thất bại.

```sh
npx wdio session doctor [target]
```

**Đối số**

| Tên | Bắt buộc | Mô tả |
| --- | --- | --- |
| `target` | không | Chỉ kiểm tra những gì target này cần |

**Ví dụ**

```sh
# Kiểm tra mọi thứ
npx wdio session doctor

# Kiểm tra những gì một session Android cần
npx wdio session doctor android
```

Xem thêm: [`open`](#open).

## `skill` {#skill}

In agent skill.

```sh
npx wdio session skill
```

**Cờ**

| Cờ | Mô tả |
| --- | --- |
| `--install <value>` | Ghi nó vào .agents/skills/wdio-session/SKILL.md (hoặc thư mục này) |

**Ví dụ**

```sh
# In skill
npx wdio session skill

# Thêm nó vào dự án này
npx wdio session skill --install .
```