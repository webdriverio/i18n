---
id: tools
title: Công cụ
description: "Tra cứu các công cụ mà máy chủ WebdriverIO MCP cung cấp cho phiên, điều hướng, snapshot trang, tương tác phần tử, Electron, mocking, ảnh chụp màn hình, cử chỉ và vòng đời ứng dụng."
---

Máy chủ WebdriverIO MCP cung cấp 42 công cụ được sắp xếp theo chức năng. Những công cụ mà client của bạn nhìn thấy phụ thuộc vào phiên đang hoạt động và các nhóm bạn bật, vì vậy hãy đọc [Khả năng hiển thị của công cụ](#tool-visibility) trước khi trông cậy vào việc một công cụ được liệt kê. Mỗi phần đều nêu rõ mọi giới hạn về nền tảng hoặc nhóm áp dụng cho các công cụ của phần đó.

Mọi công cụ ngoại trừ `start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs` và `enable_tools` đều nhận thêm một đối số `session` tùy chọn. Đối số này chỉ định một phiên đang chạy, bằng `name` mà phiên được khởi động cùng hoặc bằng session ID của nó, và bạn có thể bỏ qua để dùng phiên mặc định. Khi bạn truyền `session`, hoặc khi có nhiều hơn một phiên đang chạy, kết quả sẽ bắt đầu bằng một dòng như `[session: admin (1a2b3c4d)]` để bạn biết phiên nào đã trả lời. Các công cụ không cần phiên không nhận `session`, vì chúng hoặc tạo ra một phiên hoặc không sử dụng phiên nào.

## Khả năng hiển thị của công cụ {#tool-visibility}

Mọi định nghĩa công cụ đều được gửi kèm với mỗi yêu cầu tới mô hình, vì vậy máy chủ ẩn các công cụ chưa thể áp dụng. Có ba yếu tố quyết định những gì được liệt kê.

**Nền tảng.** Một số công cụ chỉ hoạt động trên một số nền tảng nhất định. Chúng chỉ được liệt kê khi có một phiên thuộc nền tảng phù hợp đang hoạt động. Khi không có phiên nào hoạt động, bộ công cụ cho trình duyệt được áp dụng. Các công cụ bị giới hạn là:

| Nền tảng      | Công cụ                                                                                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `browser`     | `select_option`, `press_key`                                                                                                                                       |
| `electron`    | `execute_electron_script`, `trigger_electron_deeplink`, `get_accessibility_tree`, `get_elements`                                                                   |
| `ios`, `android` | `tap_element`, `swipe`, `drag_and_drop`, `switch_context`, `get_contexts`, `rotate_device`, `hide_keyboard`, `get_app_state`, `get_elements`                    |

Mọi công cụ khác đều được liệt kê trên tất cả nền tảng. `get_elements` không được liệt kê trên các phiên trình duyệt, vì vậy hãy đọc resource `wdio://session/current/elements` thay thế. Gọi một công cụ không áp dụng cho phiên đang hoạt động sẽ trả về lỗi thay vì chạy.

**Nhóm.** Các công cụ mà agent hiếm khi cần được ẩn cho đến khi nhóm của chúng được bật bằng `enable_tools`. Các công cụ trong một nhóm vẫn phải phù hợp với nền tảng hiện tại mới xuất hiện.

| Nhóm         | Công cụ                                                  | Phạm vi                                                                                  |
| ------------ | -------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `mocks`      | `mock`, `get_mock_calls`, `manage_mock`                  | Mock các yêu cầu mạng hoặc Electron API                                                 |
| `cookies`    | `get_cookies`, `set_cookie`, `delete_cookies`            | Đọc, đặt và xóa cookie                                                                  |
| `device`     | `emulate_device`, `set_geolocation`                      | Giả lập điện thoại hoặc máy tính bảng, giả vị trí                                       |
| `extensions` | `open_web_extension`                                     | Cài đặt và mở một tiện ích trình duyệt                                                  |
| `attach`     | `launch_chrome`, `attach_session`                        | Khởi chạy Chrome với remote debugging, gắn vào một phiên WebDriver hoặc Appium đang chạy |
| `elements`   | `get_elements`                                           | Danh sách phần tử thô kèm bounds                                                        |
| `cloud-apps` | `list_apps`, `upload_app`                                | Tải lên và liệt kê ứng dụng di động trên BrowserStack, Sauce Labs, TestMu, TestingBot và Digital.ai |

**Tất cả ngay từ đầu.** Một số client bỏ qua thông báo thay đổi danh sách công cụ. Với các client đó, hãy đặt `WDIO_MCP_TOOLS=all` trong môi trường của máy chủ. Khi đó mọi công cụ được liệt kê ngay từ đầu, và các quy tắc về nền tảng và nhóm ở trên không còn ẩn bất kỳ công cụ nào. Ở chế độ này `enable_tools` hoàn toàn không được đăng ký, vì vậy máy chủ cung cấp 41 công cụ thay vì 42. Các lệnh gọi tới một công cụ không áp dụng cho phiên đang hoạt động vẫn trả về lỗi.

### `enable_tools` {#enable_tools}

Thêm các công cụ của một hoặc nhiều nhóm vào danh sách. Các nhóm đã bật sẽ giữ trạng thái bật trong suốt thời gian còn lại của tiến trình máy chủ, và các công cụ xuất hiện ngay lập tức trong những client tôn trọng thay đổi danh sách công cụ. Chỉ đọc và không cần phiên.

| Tham số   | Kiểu                                                                                              | Bắt buộc | Mô tả                                                  |
| --------- | ------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------ |
| `groups`  | mảng gồm `"mocks" \| "cookies" \| "device" \| "extensions" \| "attach" \| "elements" \| "cloud-apps"` | ✓        | Các nhóm cần bật. Truyền ít nhất một nhóm.             |

Kết quả nêu tên các công cụ đã được thêm. Nếu không có công cụ nào trong các nhóm được yêu cầu áp dụng cho phiên hiện tại, kết quả sẽ thông báo điều đó, chẳng hạn khi bạn bật `elements` trên một phiên trình duyệt.

```js
// Mock và cookie, cho một phiên trình duyệt
enable_tools({ groups: ["mocks", "cookies"] })
```

## Quản lý phiên {#session-management}

### `start_session` {#start_session}

Khởi động một phiên trình duyệt, ứng dụng Electron hoặc ứng dụng di động. Theo mặc định, công cụ này đóng phiên đang hoạt động trước. Với `onExisting: "keep"`, phiên mới chạy song song với các phiên đang chạy, và bạn nhắm tới nó bằng `name` thông qua đối số `session`. Trình duyệt mặc định chạy headless ở kích thước 1280×800; truyền `navigationUrl` để mở một trang ngay lập tức.

| Tham số                | Kiểu                                                                                                   | Bắt buộc     | Mặc định         | Mô tả                                                                                                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------ | ------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`                 | string                                                                                                 | —            | —                | Tên của phiên này, duy nhất trong số các phiên đang chạy. Nhắm tới nó từ các công cụ khác bằng `session: <name>`                                             |
| `onExisting`           | `"close" \| "keep"`                                                                                    | —            | `"close"`        | `close` thay thế phiên đang hoạt động. `keep` chạy phiên mới song song với các phiên hiện có và không đặt nó làm mặc định                                      |
| `platform`             | `"browser" \| "electron" \| "ios" \| "android"`                                                        | ✓            | —                | Nền tảng của phiên                                                                                                                                           |
| `provider`             | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"`    | —            | `"local"`        | Nhà cung cấp phiên. Các nhà cung cấp đám mây đọc thông tin xác thực từ môi trường. `external` kết nối tới một endpoint W3C WebDriver được đặt bằng `webdriverConfig` |
| `browser`              | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                          | chỉ browser  | —                | Trình duyệt cần khởi chạy                                                                                                                                    |
| `browserVersion`       | string                                                                                                 | —            | —                | Phiên bản trình duyệt trên nhà cung cấp đám mây; phiên bản Electron trên các phiên `electron`                                                                 |
| `os`                   | string                                                                                                 | —            | —                | Hệ điều hành (chỉ nhà cung cấp đám mây). Theo định dạng riêng của nhà cung cấp; xem [Cloud Providers](./cloud-providers#operating-system-values)             |
| `osVersion`            | string                                                                                                 | —            | —                | Phiên bản hệ điều hành (chỉ nhà cung cấp đám mây). Theo định dạng riêng của nhà cung cấp; xem [Cloud Providers](./cloud-providers#operating-system-values)   |
| `headless`             | boolean                                                                                                | —            | `true`           | Chạy trình duyệt ở chế độ headless                                                                                                                           |
| `windowWidth`          | number                                                                                                 | —            | `1280`           | Chiều rộng cửa sổ trình duyệt (400–3840)                                                                                                                     |
| `windowHeight`         | number                                                                                                 | —            | `800`            | Chiều cao cửa sổ trình duyệt (400–2160)                                                                                                                      |
| `navigationUrl`        | string                                                                                                 | —            | —                | URL cần mở sau khi khởi động                                                                                                                                 |
| `electronRootDir`      | string                                                                                                 | có điều kiện | —                | Thư mục gốc dự án của ứng dụng Electron, dùng để tìm cấu hình Electron Builder hoặc Forge. Các phiên Electron cần tham số này hoặc `capabilities["wdio:electronServiceOptions"].appBinaryPath` / `.appEntryPoint` |
| `electronDeeplinkScheme` | string                                                                                               | —            | —                | URI scheme không có dấu hai chấm, chẳng hạn `"myapp"`. Bắt buộc trước khi `trigger_electron_deeplink` có thể chạy. Được lưu ở dạng chữ thường               |
| `deviceName`           | string                                                                                                 | chỉ mobile   | —                | Tên thiết bị, emulator hoặc simulator                                                                                                                        |
| `deviceQuery`          | string                                                                                                 | —            | —                | Truy vấn thiết bị di động Digital.ai                                                                                                                         |
| `platformVersion`      | string                                                                                                 | —            | —                | Phiên bản hệ điều hành di động (ví dụ `"17.0"`, `"14"`)                                                                                                      |
| `appPath`              | string                                                                                                 | —            | —                | Tệp `.app`, `.apk` hoặc `.ipa` cục bộ cần cài đặt                                                                                                            |
| `app`                  | string                                                                                                 | —            | —                | URL ứng dụng đám mây từ `upload_app`: `bs://…` (BrowserStack), `storage:filename=…` (Sauce Labs), `lt://…` (TestMu), `tb://…` (TestingBot), hoặc `cloud:<name>` (Digital.ai) |
| `automationName`       | `"XCUITest" \| "UiAutomator2"`                                                                         | —            | —                | Driver tự động hóa (chỉ mobile)                                                                                                                              |
| `autoGrantPermissions` | boolean                                                                                                | —            | `true`           | Tự động cấp quyền cho ứng dụng (chỉ mobile)                                                                                                                  |
| `autoAcceptAlerts`     | boolean                                                                                                | —            | `true`           | Tự động chấp nhận hộp thoại cảnh báo (chỉ mobile)                                                                                                            |
| `autoDismissAlerts`    | boolean                                                                                                | —            | —                | Tự động bỏ qua hộp thoại cảnh báo (chỉ mobile)                                                                                                               |
| `appWaitActivity`      | string                                                                                                 | —            | —                | Activity Android cần chờ khi khởi chạy                                                                                                                       |
| `udid`                 | string                                                                                                 | —            | —                | UDID của thiết bị iOS thật                                                                                                                                   |
| `noReset`              | boolean                                                                                                | —            | —                | Giữ lại dữ liệu ứng dụng giữa các phiên                                                                                                                      |
| `fullReset`            | boolean                                                                                                | —            | —                | Gỡ cài đặt ứng dụng trước và sau phiên                                                                                                                       |
| `newCommandTimeout`    | number                                                                                                 | —            | `300`            | Thời gian chờ lệnh Appium (giây)                                                                                                                             |
| `attach`               | boolean                                                                                                | —            | `false`          | Gắn vào một Chrome đang chạy qua CDP, sử dụng `attachConfig`. Chạy `launch_chrome` trước                                                                     |
| `attachConfig`         | object                                                                                                 | —            | `{ port: 9222, host: "localhost" }` | Kết nối CDP. Các khóa bị thiếu sẽ dùng các giá trị mặc định này                                                                            |
| `webdriverConfig`      | object                                                                                                 | chỉ `external` | `{ protocol: "http", hostname: "127.0.0.1", port: 4445, path: "/" }` | Endpoint W3C WebDriver cho `provider: "external"`. Các khóa bị thiếu sẽ dùng các giá trị mặc định này                |
| `appiumConfig`         | object                                                                                                 | —            | —                | Máy chủ Appium cục bộ: `{ host, port, path, protocol }`                                                                                                      |
| `tunnel`               | `boolean \| "external"`                                                                                | —            | `false`          | Nhà cung cấp đám mây. `true` khởi động một tunnel, `"external"` sử dụng tunnel đang chạy sẵn                                                                 |
| `tunnelName`           | string                                                                                                 | —            | —                | Tên định danh tunnel                                                                                                                                         |
| `reporting`            | object                                                                                                 | —            | —                | Nhãn báo cáo của nhà cung cấp đám mây: `{ project, build, session }`                                                                                         |
| `trace`                | boolean                                                                                                | —            | `false`          | Lưu một tệp zip trace tương thích Playwright vào `.trace/` khi `close_session`                                                                               |
| `networkLogs`          | `"none" \| "failures" \| "all"`                                                                        | —            | `"none"`         | Thu thập performance log của Chromium cục bộ. Giá trị mặc định lấy từ `WDIO_MCP_NETWORK_LOGS` nếu được đặt                                                    |
| `region`               | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                                  | —            | `"eu-central-1"` | Khu vực trung tâm dữ liệu Sauce Labs                                                                                                                         |
| `capabilities`         | object                                                                                                 | —            | —                | Các capability thô bổ sung cần gộp vào, ví dụ `"wdio:electronServiceOptions"`                                                                                |

```js
// Trình duyệt Chrome cục bộ
start_session({ platform: "browser", browser: "chrome" })

// Một phiên trình duyệt có tên chạy song song với phiên đang hoạt động
start_session({ platform: "browser", browser: "chrome", name: "admin", onExisting: "keep" })

// Phiên trình duyệt với WebDriver BiDi, cần cho mock, emulate_device và open_web_extension
start_session({ platform: "browser", browser: "chrome", capabilities: { webSocketUrl: true } })

// Ứng dụng Electron, với deeplink scheme cho trigger_electron_deeplink
start_session({ platform: "electron", electronRootDir: "/path/to/app", electronDeeplinkScheme: "myapp" })

// Simulator iOS
start_session({ platform: "ios", deviceName: "iPhone 16", platformVersion: "18.0", appPath: "/path/to/app.app" })

// Android trên BrowserStack
start_session({ platform: "android", provider: "browserstack", deviceName: "Samsung Galaxy S24", app: "bs://abc123" })

// iOS trên Sauce Labs
start_session({ platform: "ios", provider: "saucelabs", deviceName: "iPhone 15", platformVersion: "17.0", app: "storage:filename=MyApp.ipa" })

// Trình duyệt trên TestMu
start_session({ platform: "browser", provider: "testmu", browser: "chrome", os: "Windows", osVersion: "11" })

// Trình duyệt trên TestingBot
start_session({ platform: "browser", provider: "testingbot", browser: "chrome", os: "Windows", osVersion: "11" })

// Android trên Digital.ai
start_session({ platform: "android", provider: "digitalai", app: "cloud:<name>" })

// Nhà cung cấp đám mây với tunnel
start_session({ platform: "browser", provider: "browserstack", browser: "chrome", tunnel: true })

// Gắn vào Chrome hiện có (sau launch_chrome; nhóm attach phải được bật)
start_session({ platform: "browser", browser: "chrome", attach: true })
```

---

### `attach_session` {#attach_session}

Gắn vào một phiên WebDriver hoặc Appium từ xa hiện có theo ID, mà không tạo phiên mới. Công cụ này đóng phiên đang hoạt động trừ khi bạn truyền `onExisting: "keep"`. Nếu chỉ có `name` mà không có `sessionId`, nó sẽ tìm một phiên đang chạy dưới tên đó. Tên chỉ có phạm vi trong tiến trình máy chủ này. Theo mặc định, một phiên được quản lý bên ngoài sẽ được tách ra thay vì bị kết thúc khi đóng. Không cần phiên và bị ẩn cho đến khi `enable_tools({ groups: ["attach"] })`. Không thể gắn vào các phiên Electron.

| Tham số         | Kiểu                                                                                           | Bắt buộc | Mặc định  | Mô tả                                                                                                                                        |
| --------------- | ---------------------------------------------------------------------------------------------- | -------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `sessionId`     | string                                                                                         | —        | —         | Session ID của phiên WebDriver hoặc Appium từ xa hiện có. Bắt buộc trừ khi bạn chỉ tìm một phiên đang chạy theo `name`                       |
| `name`          | string                                                                                         | —        | —         | Tên để đăng ký phiên, hoặc tên của một phiên đang chạy cần tìm khi bỏ qua `sessionId`                                                        |
| `onExisting`    | `"close" \| "keep"`                                                                            | —        | `"close"` | `close` thay thế phiên đang hoạt động. `keep` chạy phiên được gắn song song với các phiên hiện có                                            |
| `provider`      | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"` | —        | `"local"` | Nhà cung cấp lưu trữ phiên hiện có. Dùng `"external"` cho một endpoint W3C WebDriver tùy chỉnh                                               |
| `platform`      | `"browser" \| "ios" \| "android"`                                                              | khi có `sessionId` | —    | Nền tảng của phiên hiện có                                                                                                                   |
| `browser`       | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                  | —        | `"chrome"` | Trình duyệt dùng để đăng ký lệnh cục bộ (chỉ nền tảng browser)                                                                              |
| `automationName` | `"XCUITest" \| "UiAutomator2"`                                                                | —        | —         | Driver tự động hóa Appium dùng để đăng ký lệnh cục bộ (chỉ mobile)                                                                           |
| `webdriverConfig` | object                                                                                        | —        | `{ hostname: "127.0.0.1", port: 4445, path: "/", protocol: "http" }` | Endpoint W3C WebDriver, dùng với `provider: "external"`                                                |
| `appiumConfig`  | object                                                                                         | —        | —         | Kết nối máy chủ Appium (chỉ nhà cung cấp local): `{ host, port, path, protocol }`                                                           |
| `region`        | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                          | —        | `"eu-central-1"` | Khu vực Sauce Labs, dùng với `provider: "saucelabs"`                                                                                  |
| `trace`         | boolean                                                                                        | —        | `false`   | Ghi trace cho các lệnh tiếp theo, được lưu vào `.trace/` khi `close_session`                                                                 |
| `capabilities`  | object                                                                                         | —        | —         | Các capability dùng để đăng ký đúng bộ lệnh trình duyệt hoặc Appium ở cục bộ. Chúng không được gửi tới endpoint từ xa                       |

```js
// Gắn vào một phiên đang chạy trên máy chủ Appium cục bộ
attach_session({ sessionId: "abc123", platform: "android", automationName: "UiAutomator2", name: "device" })

// Tìm một phiên đang chạy dưới một tên
attach_session({ name: "device" })
```

---

### `close_session` {#close_session}

Đóng hoặc tách khỏi phiên hiện tại.

| Tham số   | Kiểu    | Bắt buộc | Mặc định | Mô tả                                                                  |
| --------- | ------- | -------- | -------- | ---------------------------------------------------------------------- |
| `detach`  | boolean | —        | `false`  | Ngắt kết nối mà không kết thúc phiên (giữ trạng thái ứng dụng trên Appium) |

Các phiên được khởi động với `noReset: true` mặc định sẽ tự động tách ra.

---

### `launch_chrome` {#launch_chrome}

Chuẩn bị một phiên bản Chrome có bật remote debugging để `start_session({ attach: true })` có thể kết nối. Không cần phiên và bị ẩn cho đến khi `enable_tools({ groups: ["attach"] })`. Có hai chế độ:

- `newInstance` (mặc định): mở Chrome song song với Chrome hiện có của bạn bằng một thư mục profile riêng; phiên hiện tại của bạn không bị ảnh hưởng.
- `freshSession`: khởi chạy Chrome với một profile trống (không có cookie, không có đăng nhập). Dùng `copyProfileFiles: true` để mang theo cookie và thông tin đăng nhập.

| Tham số            | Kiểu                              | Bắt buộc | Mặc định        | Mô tả                                                                  |
| ------------------ | --------------------------------- | -------- | --------------- | ---------------------------------------------------------------------- |
| `port`             | number                            | —        | `9222`          | Cổng remote debugging                                                  |
| `mode`             | `"newInstance" \| "freshSession"` | —        | `"newInstance"` | Chế độ khởi chạy                                                       |
| `copyProfileFiles` | boolean                           | —        | `false`         | Sao chép profile Default của Chrome (cookie, đăng nhập) vào phiên debug |

Sau khi công cụ này thành công, hãy gọi `start_session({ platform: "browser", browser: "chrome", attach: true })`.

## Điều hướng & Tab {#navigation--tabs}

### `navigate` {#navigate}

Tải một URL trong tab hiện tại và chờ sự kiện tải trang. Đặt lại trạng thái trang (DOM, JS runtime). **Chỉ dành cho trình duyệt.**

| Tham số   | Kiểu   | Bắt buộc | Mô tả                |
| --------- | ------ | -------- | -------------------- |
| `url`     | string | ✓        | URL cần điều hướng tới |

---

### `get_tabs` {#get_tabs}

Liệt kê tất cả các tab trình duyệt kèm handle, tiêu đề, URL và tab nào đang hoạt động. Dùng trước `switch_tab` để tìm handle đích. **Chỉ dành cho trình duyệt.**

Không có tham số.

---

### `switch_tab` {#switch_tab}

Chuyển tiêu điểm tới một tab trình duyệt theo window handle hoặc chỉ số bắt đầu từ 0. Mọi lệnh gọi công cụ tiếp theo sẽ hoạt động trên tab mới được kích hoạt. **Chỉ dành cho trình duyệt.**

| Tham số   | Kiểu   | Bắt buộc | Mô tả                          |
| --------- | ------ | -------- | ------------------------------ |
| `handle`  | string | —        | Window handle cần chuyển tới   |
| `index`   | number | —        | Chỉ số tab bắt đầu từ 0 (≥ 0)  |

Cung cấp `handle` hoặc `index`. Lấy handle từ `get_tabs` hoặc `wdio://session/current/tabs`.

---

### `switch_frame` {#switch_frame}

Chuyển ngữ cảnh frame của WebDriver vào một iframe theo selector CSS/XPath, hoặc quay lại cấp cao nhất nếu bỏ qua selector. Thay đổi được giữ nguyên; mọi lệnh gọi `click_element`, `set_value`, `get_elements` tiếp theo đều hoạt động bên trong frame đã chuyển cho đến khi bạn chuyển lại. Chờ iframe tối đa 5 giây. **Chỉ dành cho trình duyệt.**

| Tham số    | Kiểu   | Bắt buộc | Mô tả                                                                                  |
| ---------- | ------ | -------- | -------------------------------------------------------------------------------------- |
| `selector` | string | —        | Selector CSS/XPath cho phần tử iframe. Bỏ qua để quay lại frame cấp cao nhất.         |

```js
// Chuyển vào một iframe
switch_frame({ selector: "#my-iframe" })

// Tương tác với các phần tử bên trong iframe
click_element({ selector: "button.submit" })

// Quay lại cấp cao nhất
switch_frame()
```

## Tương tác phần tử {#element-interaction}

### `click_element` {#click_element}

Nhấp vào một phần tử. Trên trang web, kết quả liệt kê những gì đã thay đổi: các phần tử mới kèm ref, hoặc trang mới. Trong ứng dụng thì không, vì vậy hãy chụp snapshot để xem màn hình mới. Nhiều bước liên tiếp nên được gộp vào một lệnh gọi `perform_actions`.

| Tham số    | Kiểu   | Bắt buộc | Mặc định | Mô tả                                                                                                  |
| ---------- | ------ | -------- | -------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —        | Ref từ `snapshot` (ví dụ `e12`), hoặc một selector CSS, XPath, `button=Exact text` hoặc `a*=Partial text` |

---

### `set_value` {#set_value}

Thay thế văn bản của một input hoặc textarea. Trên trang web, kết quả liệt kê những gì đã thay đổi. Trong ứng dụng thì không, vì vậy hãy chụp snapshot để xem màn hình mới. Để điền nhiều trường, hoặc điền rồi nhấp, hãy dùng một lệnh gọi `perform_actions`.

| Tham số    | Kiểu   | Bắt buộc | Mặc định | Mô tả                                                                                                  |
| ---------- | ------ | -------- | -------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —        | Ref từ `snapshot` (ví dụ `e12`), hoặc một selector CSS, XPath, `button=Exact text` hoặc `a*=Partial text` |
| `value`    | string | ✓        | —        | Văn bản cần nhập vào phần tử                                                                           |

---

### `select_option` {#select_option}

Chọn một option của `<select>` theo văn bản của nó. Kết quả liệt kê những gì đã thay đổi trên trang. **Chỉ dành cho trình duyệt.**

| Tham số    | Kiểu   | Bắt buộc | Mô tả                                                             |
| ---------- | ------ | -------- | ----------------------------------------------------------------- |
| `selector` | string | ✓        | Ref từ `snapshot` (ví dụ `e12`), hoặc một selector của `<select>` |
| `value`    | string | ✓        | Văn bản của option cần chọn                                       |

---

### `press_key` {#press_key}

Nhấn một phím hoặc tổ hợp phím trong phần tử đang được focus, chẳng hạn `Enter`, `Tab`, `Escape` hoặc `Control+a`. Kết quả liệt kê những gì đã thay đổi trên trang. **Chỉ dành cho trình duyệt.**

| Tham số   | Kiểu    | Bắt buộc | Mặc định | Mô tả                                                        |
| --------- | ------- | -------- | -------- | ------------------------------------------------------------ |
| `keys`    | string  | ✓        | —        | Phím hoặc tổ hợp phím                                        |
| `times`   | number  | —        | —        | Nhấn bấy nhiêu lần, ví dụ để di chuyển một thanh trượt (1–100) |

---

### `perform_actions` {#perform_actions}

Chạy nhiều hành động trong một lệnh gọi, chẳng hạn điền một biểu mẫu rồi gửi nó, trên trang hoặc màn hình ứng dụng. Trên trang web, công cụ trả về những gì mỗi bước đã thay đổi. Hãy đặt mọi bước của một chuỗi vào một lệnh gọi thay vì gửi một lệnh gọi công cụ cho mỗi bước.

Mỗi mục trong `actions` chỉ định một trong các giá trị `action` sau: `click`, `fill`, `select`, `check`, `uncheck` hoặc `press`. `value` là văn bản cho `fill`, option cho `select` và phím cho `press`. `times` chỉ áp dụng cho `press`.

Quá trình chạy dừng lại ở lỗi đầu tiên, khi một bước tải trang mới, hoặc trước một lần nhấn phím theo sau một click, select, check hoặc uncheck đã làm thay đổi trang. Hãy tiếp tục với các ref từ kết quả mới. Các bước mà phiên hiện tại không hỗ trợ sẽ bị từ chối trước khi bất kỳ bước nào chạy.

| Tham số             | Kiểu     | Bắt buộc | Mặc định | Mô tả                                                                       |
| ------------------- | -------- | -------- | -------- | --------------------------------------------------------------------------- |
| `actions`           | object[] | ✓        | —        | Các bước cần chạy theo thứ tự. Ít nhất một bước                             |
| `actions[].action`  | string   | ✓        | —        | `"click" \| "fill" \| "select" \| "check" \| "uncheck" \| "press"`          |
| `actions[].selector` | string  | —        | —        | Ref (ví dụ `e12`) hoặc selector. Không dùng cho `press`                     |
| `actions[].value`   | string   | —        | —        | Văn bản cho `fill`, option cho `select`, phím cho `press`                   |
| `actions[].times`   | number   | —        | —        | Chỉ cho `press`: số lần lặp (1–100)                                         |

```js
perform_actions({ actions: [
  { action: "fill", selector: "e4", value: "ada@example.com" },
  { action: "fill", selector: "e5", value: "correct horse" },
  { action: "click", selector: "e6" },
] })
```

---

### `scroll` {#scroll}

Cuộn trang theo một số pixel. **Chỉ dành cho trình duyệt.** Với thiết bị di động, hãy dùng `swipe`.

| Tham số     | Kiểu             | Bắt buộc | Mặc định | Mô tả             |
| ----------- | ---------------- | -------- | -------- | ----------------- |
| `direction` | `"up" \| "down"` | ✓        | —        | Hướng cuộn        |
| `pixels`    | number           | —        | `500`    | Số pixel cần cuộn |

## Phân tích phần tử {#element-analysis}

### `snapshot` {#snapshot}

Trả về trang hoặc màn hình ứng dụng dưới dạng một accessibility tree kèm ref, chẳng hạn `button "Save" [ref=e3]`. Đây là cách chính để đọc một trang: chụp snapshot, sau đó truyền một ref như `e12` cho `click_element`, `set_value`, `select_option` hoặc `perform_actions`. Các ref từ kết quả mới nhất vẫn hợp lệ cho đến khi trang thay đổi.

Theo mặc định, snapshot chỉ liệt kê các phần tử tương tác được và bỏ qua văn bản thuần. Truyền `full: true` để bao gồm cả văn bản. Truyền `find` để chỉ trả về những phần của trang chứa văn bản đó, kèm ref của chúng. Truyền `viewport: true` để giới hạn snapshot trong những gì hiển thị trên màn hình. Không thể kết hợp `find` với `viewport`. Snapshot bị giới hạn ở 12.000 ký tự, vì vậy hãy dùng `find` hoặc `scope` để thu hẹp một trang lớn.

| Tham số    | Kiểu    | Bắt buộc | Mặc định | Mô tả                                                                          |
| ---------- | ------- | -------- | -------- | ------------------------------------------------------------------------------ |
| `find`     | string  | —        | —        | Văn bản cần tìm. Chỉ trả về các phần khớp của trang, kèm ref                   |
| `full`     | boolean | —        | `false`  | Bao gồm văn bản, không chỉ các phần tử tương tác được                          |
| `scope`    | string  | —        | —        | Chỉ phần bên dưới ref hoặc selector này                                        |
| `viewport` | boolean | —        | `false`  | Chỉ những gì hiển thị trên màn hình (không dùng cùng `find`)                   |

```js
// Đọc trang, sau đó thao tác trên một ref từ kết quả
snapshot()
click_element({ selector: "e12" })

// Tìm phần của trang có nhắc tới một cụm từ
snapshot({ find: "Shipping address" })
```

---

### `get_elements` {#get_elements}

Trả về các phần tử có thể tương tác trên trang hiện tại kèm selector sẵn sàng sử dụng. Ưu tiên resource `wdio://session/current/elements` để nắm bắt tổng quan; dùng công cụ này khi bạn cần lọc hoặc phân trang.

**Nền tảng:** chỉ được liệt kê trên các phiên `ios`, `android` và `electron`. Không được liệt kê trên các phiên trình duyệt. **Nhóm:** `elements`, vì vậy hãy bật nó bằng `enable_tools({ groups: ["elements"] })` trước.

| Tham số             | Kiểu    | Bắt buộc | Mặc định | Mô tả                                           |
| ------------------- | ------- | -------- | -------- | ----------------------------------------------- |
| `inViewportOnly`    | boolean | —        | `false`  | Chỉ trả về các phần tử hiển thị trong viewport  |
| `includeContainers` | boolean | —        | `false`  | Bao gồm các phần tử container (div, section)    |
| `includeBounds`     | boolean | —        | `false`  | Bao gồm tọa độ bounding box                     |
| `limit`             | number  | —        | `0`      | Số phần tử tối đa trả về (0 = không giới hạn)   |
| `offset`            | number  | —        | `0`      | Số phần tử bỏ qua (phân trang)                  |

---

### `get_accessibility_tree` {#get_accessibility_tree}

Trả về accessibility tree kèm role, tên và selector. Hỗ trợ lọc và phân trang. **Được liệt kê trên các phiên Electron:** cơ chế giới hạn theo nền tảng trong [Khả năng hiển thị của công cụ](#tool-visibility) chỉ liệt kê nó trên các phiên `electron`. Công cụ hoạt động trong bất kỳ ngữ cảnh web nào, vì vậy với `WDIO_MCP_TOOLS=all` nó cũng chạy trên các phiên trình duyệt; nó từ chối iOS và Android native.

| Tham số   | Kiểu     | Bắt buộc | Mặc định | Mô tả                                                      |
| --------- | -------- | -------- | -------- | ---------------------------------------------------------- |
| `limit`   | number   | —        | `0`      | Số node tối đa trả về (0 = không giới hạn)                 |
| `offset`  | number   | —        | `0`      | Số node bỏ qua (phân trang)                                |
| `roles`   | string[] | —        | —        | Lọc theo ARIA role, ví dụ `["button", "link", "heading"]`  |

## Ảnh chụp màn hình {#screenshots}

### `get_screenshot` {#get_screenshot}

Chụp ảnh màn hình của trang hoặc màn hình hiện tại. Trả về một ảnh mã hóa base64, được tự động thay đổi kích thước và nén để nằm trong giới hạn ngữ cảnh của mô hình (tối đa 1 MB, tối đa 2000px).

Không có tham số. Ưu tiên `wdio://session/current/elements` thay vì ảnh chụp màn hình để khám phá phần tử; cách này nhanh hơn và dùng ít token hơn nhiều. Dùng ảnh chụp màn hình để kiểm tra trực quan hoặc gỡ lỗi bố cục.

## Quản lý cookie {#cookie-management}

Các công cụ cookie bị ẩn cho đến khi `enable_tools({ groups: ["cookies"] })`.

### `get_cookies` {#get_cookies}

Trả về tất cả cookie của phiên hiện tại, hoặc một cookie theo tên. **Chỉ dành cho trình duyệt.**

| Tham số   | Kiểu   | Bắt buộc | Mô tả                                           |
| --------- | ------ | -------- | ----------------------------------------------- |
| `name`    | string | —        | Tên cookie. Bỏ qua để trả về tất cả cookie.     |

---

### `set_cookie` {#set_cookie}

Đặt một cookie trình duyệt. Trình duyệt phải đang ở domain đích — không thể đặt cookie khác domain. Dùng để chèn session token hoặc feature flag mà không cần đi qua luồng đăng nhập. **Chỉ dành cho trình duyệt.**

| Tham số    | Kiểu                          | Bắt buộc | Mô tả                                          |
| ---------- | ----------------------------- | -------- | ---------------------------------------------- |
| `name`     | string                        | ✓        | Tên cookie                                     |
| `value`    | string                        | ✓        | Giá trị cookie                                 |
| `domain`   | string                        | —        | Domain của cookie (mặc định là domain hiện tại) |
| `path`     | string                        | —        | Path của cookie (mặc định là `/`)              |
| `expiry`   | number                        | —        | Thời điểm hết hạn dưới dạng Unix timestamp (giây) |
| `httpOnly` | boolean                       | —        | Cờ HttpOnly                                    |
| `secure`   | boolean                       | —        | Cờ Secure                                      |
| `sameSite` | `"strict" \| "lax" \| "none"` | —        | Thuộc tính SameSite                            |

---

### `delete_cookies` {#delete_cookies}

Xóa tất cả cookie hoặc một cookie cụ thể theo tên. **Chỉ dành cho trình duyệt.**

| Tham số   | Kiểu   | Bắt buộc | Mô tả                                                  |
| --------- | ------ | -------- | ------------------------------------------------------ |
| `name`    | string | —        | Tên cookie cần xóa. Bỏ qua để xóa tất cả cookie.       |

## Cử chỉ chạm (Mobile) {#touch-gestures-mobile}

### `tap_element` {#tap_element}

Gọi `element.tap()` trên một phần tử khớp hoặc chạm tại tọa độ tuyệt đối trên màn hình. Dùng trên iOS khi `click_element` bị bỏ qua; tap là cử chỉ native mà iOS phản hồi. **Chỉ dành cho mobile.**

| Tham số    | Kiểu   | Bắt buộc | Mô tả                                              |
| ---------- | ------ | -------- | -------------------------------------------------- |
| `selector` | string | —        | Selector của phần tử                               |
| `x`        | number | —        | Tọa độ X để chạm màn hình (nếu không có selector)  |
| `y`        | number | —        | Tọa độ Y để chạm màn hình (nếu không có selector)  |

Cung cấp `selector` hoặc tọa độ `x`/`y`.

---

### `swipe` {#swipe}

Thực hiện cử chỉ vuốt toàn màn hình. Hướng là hướng di chuyển của nội dung (ví dụ `"up"` cuộn danh sách lên trên). Dùng để cuộn vượt ra ngoài vùng hiển thị. Để di chuyển một phần tử cụ thể, hãy dùng `drag_and_drop`. **Chỉ dành cho mobile.** Với trình duyệt, hãy dùng `scroll`.

| Tham số     | Kiểu                                  | Bắt buộc | Mặc định       | Mô tả                                  |
| ----------- | ------------------------------------- | -------- | -------------- | -------------------------------------- |
| `direction` | `"up" \| "down" \| "left" \| "right"` | ✓        | —              | Hướng vuốt                             |
| `duration`  | number                                | —        | `500`          | Thời lượng vuốt (ms, 100–5000)         |
| `percent`   | number                                | —        | `0.5` / `0.95` | Tỷ lệ màn hình cần vuốt (0–1)          |

---

### `drag_and_drop` {#drag_and_drop}

Kéo một phần tử tới một phần tử khác hoặc tới tọa độ. **Chỉ dành cho mobile.**

| Tham số          | Kiểu   | Bắt buộc | Mặc định | Mô tả                                        |
| ---------------- | ------ | -------- | -------- | -------------------------------------------- |
| `sourceSelector` | string | ✓        | —        | Phần tử nguồn cần kéo                        |
| `targetSelector` | string | —        | —        | Phần tử đích để thả vào                      |
| `x`              | number | —        | —        | Độ lệch X đích (nếu không có targetSelector) |
| `y`              | number | —        | —        | Độ lệch Y đích (nếu không có targetSelector) |
| `duration`       | number | —        | —        | Thời lượng kéo (ms, 100–5000)                |

## Chuyển đổi ngữ cảnh (Mobile) {#context-switching-mobile}

### `get_contexts` {#get_contexts}

Trả về các ngữ cảnh tự động hóa khả dụng và ngữ cảnh đang hoạt động. Dùng trước `switch_context` để khám phá các đích `NATIVE_APP` và `WEBVIEW_*`. **Chỉ dành cho mobile.**

Không có tham số.

---

### `switch_context` {#switch_context}

Chuyển đổi giữa ngữ cảnh tự động hóa native và webview trong một ứng dụng di động lai (hybrid). Bắt buộc trước khi dùng selector CSS/XPath bên trong một webview nhúng. **Chỉ dành cho mobile.**

| Tham số   | Kiểu   | Bắt buộc | Mô tả                                                           |
| --------- | ------ | -------- | --------------------------------------------------------------- |
| `context` | string | ✓        | Tên ngữ cảnh, ví dụ `"NATIVE_APP"`, `"WEBVIEW_com.example.app"` |

Lấy tên các ngữ cảnh khả dụng từ `get_contexts` hoặc `wdio://session/current/contexts`.

```js
// 1. Kiểm tra những gì khả dụng
get_contexts()
// → { contexts: ["NATIVE_APP", "WEBVIEW_com.example.app"], currentContext: "NATIVE_APP" }

// 2. Chuyển vào webview để dùng CSS/XPath
switch_context({ context: "WEBVIEW_com.example.app" })

// 3. Tương tác với các phần tử webview bằng selector CSS
click_element({ selector: "#login-button" })

// 4. Chuyển lại native cho giao diện native
switch_context({ context: "NATIVE_APP" })
```

## Điều khiển thiết bị (Mobile) {#device-control-mobile}

### `rotate_device` {#rotate_device}

Xoay thiết bị sang chế độ dọc hoặc ngang và chờ hệ điều hành hoàn tất việc xoay. Dùng để kiểm thử các bố cục phụ thuộc vào hướng màn hình. **Chỉ dành cho mobile.**

| Tham số       | Kiểu                        | Bắt buộc | Mô tả               |
| ------------- | --------------------------- | -------- | ------------------- |
| `orientation` | `"PORTRAIT" \| "LANDSCAPE"` | ✓        | Hướng màn hình đích |

---

### `hide_keyboard` {#hide_keyboard}

Ẩn bàn phím ảo. Gọi sau khi nhập văn bản khi bàn phím che khuất các phần tử bạn cần dùng tiếp theo. Không làm gì nếu bàn phím đã ẩn. **Chỉ dành cho mobile.**

Không có tham số.

---

### `set_geolocation` {#set_geolocation}

Ghi đè tọa độ GPS của thiết bị cho phiên. Ảnh hưởng tới `navigator.geolocation` trên web và dịch vụ định vị trên mobile. Quyền truy cập vị trí phải được cấp cho ứng dụng từ trước. Bị ẩn cho đến khi `enable_tools({ groups: ["device"] })`.

| Tham số     | Kiểu   | Bắt buộc | Mô tả                    |
| ----------- | ------ | -------- | ------------------------ |
| `latitude`  | number | ✓        | Vĩ độ (−90 đến 90)       |
| `longitude` | number | ✓        | Kinh độ (−180 đến 180)   |
| `altitude`  | number | —        | Độ cao tính bằng mét     |

## Vòng đời ứng dụng (Mobile) {#app-lifecycle-mobile}

### `get_app_state` {#get_app_state}

Trả về trạng thái vòng đời hiện tại của một ứng dụng di động. **Chỉ dành cho mobile.**

| Tham số    | Kiểu   | Bắt buộc | Mô tả                                                              |
| ---------- | ------ | -------- | ------------------------------------------------------------------ |
| `bundleId` | string | ✓        | Bundle ID iOS hoặc tên package Android, ví dụ `"com.example.app"` |

Trả về một trong các giá trị: `not installed`, `not running`, `background (suspended)`, `background`, `foreground`.

## Tiện ích trình duyệt {#browser-utilities}

### `emulate_device` {#emulate_device}

Giả lập một thiết bị di động hoặc máy tính bảng trong phiên trình duyệt hiện tại (đặt viewport, DPR, user-agent, sự kiện chạm). Yêu cầu một phiên có bật BiDi: `start_session({ capabilities: { webSocketUrl: true } })`. **Chỉ dành cho trình duyệt.** Bị ẩn cho đến khi `enable_tools({ groups: ["device"] })`.

| Tham số   | Kiểu   | Bắt buộc | Mô tả                                                                                                                              |
| --------- | ------ | -------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `device`  | string | —        | Tên preset thiết bị (ví dụ `"iPhone 15"`, `"Pixel 7"`). Bỏ qua để liệt kê các preset. Truyền `"reset"` để khôi phục mặc định desktop. |

---

### `execute_script` {#execute_script}

Thực thi JavaScript trong trình duyệt hoặc các lệnh mobile qua Appium.

| Tham số   | Kiểu   | Bắt buộc | Mô tả                                                               |
| --------- | ------ | -------- | ------------------------------------------------------------------- |
| `script`  | string | ✓        | Mã JS (trình duyệt) hoặc lệnh Appium như `"mobile: pressKey"`       |
| `args`    | any[]  | —        | Các đối số truyền cho script hoặc lệnh                              |

**Trình duyệt:** dùng `return` để nhận giá trị trả về.

```javascript
// Lấy tiêu đề trang
execute_script({ script: "return document.title" })

// Cuộn phần tử vào vùng hiển thị
execute_script({ script: "arguments[0].scrollIntoView()", args: ["#my-element"] })
```

**Mobile (Appium):** dùng cú pháp `mobile: <command>`.

```javascript
// Nhấn phím back của Android
execute_script({ script: "mobile: pressKey", args: [{ keycode: 4 }] })

// Kích hoạt ứng dụng (iOS/Android)
execute_script({ script: "mobile: activateApp", args: [{ bundleId: "com.example.app" }] })

// Deep link (iOS)
execute_script({ script: "mobile: deepLink", args: [{ url: "myapp://route", bundleId: "com.example.app" }] })
```

---

### `open_web_extension` {#open_web_extension}

Cài đặt một tiện ích web thông qua WebDriver BiDi và mở một trong các trang của tiện ích đó, để các công cụ khác có thể kiểm tra và điều khiển giao diện của nó. **Chỉ dành cho trình duyệt.** Yêu cầu một phiên có bật BiDi: `start_session({ capabilities: { webSocketUrl: true } })`. Bị ẩn cho đến khi `enable_tools({ groups: ["extensions"] })`.

Dùng dạng `base64` cho các phiên đám mây hoặc từ xa, nơi browser driver không thể đọc hệ thống tệp của máy chủ MCP.

| Tham số                 | Kiểu                                                  | Bắt buộc | Mô tả                                                                                        |
| ----------------------- | ----------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------- |
| `extensionData`         | object                                                | ✓        | Một trong các dạng `{ type: "path", path }` (thư mục chưa đóng gói), `{ type: "archivePath", path }` (archive đã đóng gói), hoặc `{ type: "base64", value }` (archive mã hóa base64). Các đường dẫn nằm ở phía từ xa |
| `path`                  | string                                                | ✓        | Trang bên trong tiện ích, chẳng hạn `options.html` hoặc `popup.html`. Dấu gạch chéo đầu bị bỏ qua |

```js
// Cài đặt một tiện ích chưa đóng gói và mở trang options của nó
open_web_extension({ extensionData: { type: "path", path: "/tmp/my-extension" }, path: "options.html" })
```

## Electron {#electron}

Các công cụ Electron chỉ chạy trong các phiên Electron, được khởi động bằng `start_session({ platform: "electron" })`. Chúng chỉ được liệt kê khi có một phiên như vậy đang hoạt động.

### `execute_electron_script` {#execute_electron_script}

Thực thi JavaScript trong main process của Electron, với quyền truy cập vào các Electron API. Đây là thực thi mã có đặc quyền, vì vậy chỉ dùng với các script đáng tin cậy. **Chỉ dành cho Electron.**

| Tham số   | Kiểu   | Bắt buộc | Mô tả                                                                                                          |
| --------- | ------ | -------- | -------------------------------------------------------------------------------------------------------------- |
| `script`  | string | ✓        | Thân JavaScript. `electron` cung cấp các Electron API, `args` là các giá trị được truyền vào, và `return` gửi lại kết quả |
| `args`    | any[]  | —        | Các giá trị được cung cấp cho script dưới dạng `args[0]`, `args[1]`, v.v.                                      |

```js
execute_electron_script({ script: "return electron.app.getName()" })

execute_electron_script({ script: "return args[0] + 1", args: [41] })
```

---

### `trigger_electron_deeplink` {#trigger_electron_deeplink}

Kích hoạt một deeplink thông qua ứng dụng Electron đang chạy. Phiên phải được khởi động với `electronDeeplinkScheme`, và scheme của URL phải khớp với nó. Cần các binary đã đóng gói để dùng deeplink trên Windows và Linux. **Chỉ dành cho Electron.**

| Tham số   | Kiểu   | Bắt buộc | Mô tả                                                                                  |
| --------- | ------ | -------- | -------------------------------------------------------------------------------------- |
| `url`     | string | ✓        | URI deeplink, chẳng hạn `myapp://route/settings`. Phải là một URL hợp lệ với scheme của phiên |

## Mocking {#mocking}

Mock có phạm vi trong phiên đã tạo ra chúng. Ba công cụ mock bị ẩn cho đến khi `enable_tools({ groups: ["mocks"] })`. Một mock nhắm tới trình duyệt hoặc một Electron API, được chọn bằng `mockType`. `mockType` mặc định là `browser` trong các phiên WebDriver và bắt buộc trong các phiên Electron. Các phiên Appium không hỗ trợ mock.

| Tham số      | Kiểu                    | Bắt buộc                  | Mô tả                                                                              |
| ------------ | ----------------------- | ------------------------- | ---------------------------------------------------------------------------------- |
| `mockType`   | `"browser" \| "electron"` | Các phiên Electron        | Loại mock cần tạo hoặc đọc. Mặc định là `browser` trong các phiên WebDriver        |
| `apiName`    | string                  | Mock `electron`           | Module Electron API, chẳng hạn `dialog`, `app` hoặc `clipboard`                    |
| `funcName`   | string                  | Mock `electron`           | Hàm API, chẳng hạn `showOpenDialog` hoặc `getName`                                 |
| `url`        | string                  | Mock `browser`            | URL glob cần chặn, chẳng hạn `**/api/todos`                                        |
| `method`     | string                  | —                         | Chỉ mock trình duyệt: bộ lọc phương thức yêu cầu, chẳng hạn `get`                  |

### `mock` {#mock}

Cấu hình một mock có phạm vi trong phiên. Mock trình duyệt chặn các yêu cầu mạng khớp với `url`. Chúng cần một phiên có bật BiDi, được khởi động với `capabilities: { webSocketUrl: true }`. Mock Electron thay thế một hàm Electron API trong main process và cần một phiên Electron.

Bỏ qua `behavior` để quan sát. Khi đó mock ghi lại các yêu cầu khớp mà không thay đổi chúng, và bạn đọc chúng bằng `get_mock_calls`. Một mock hiện có sẽ giữ hành vi đã cấu hình khi bạn gọi lại `mock` mà không có behavior, vì vậy hãy dùng `manage_mock` với `action: "reset"` để đưa nó về chế độ chỉ quan sát.

| Tham số      | Kiểu                                                                                                              | Bắt buộc | Mặc định                                             | Mô tả                                                                                                                                                 |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `behavior`   | `"mockReturnValue" \| "mockReturnValueOnce" \| "mockResolvedValue" \| "mockResolvedValueOnce" \| "mockRejectedValue" \| "mockRejectedValueOnce"` (Electron), hoặc `"respond" \| "respondOnce" \| "abort" \| "abortOnce" \| "redirect" \| "redirectOnce"` (trình duyệt) | — | Electron: `mockReturnValue`. Trình duyệt: không có (quan sát) | Những gì mock thực hiện. Các behavior `Once` chỉ áp dụng cho lệnh gọi khớp tiếp theo          |
| `value`      | JSON bất kỳ                                                                                                       | —        | —                                                    | Electron: giá trị để return, resolve hoặc reject. Trình duyệt `respond`: phần thân phản hồi, bắt buộc (`""` cho phần thân rỗng). Trình duyệt `redirect`: URL đích, bắt buộc. Bỏ qua với `abort` và khi quan sát |
| `statusCode` | number                                                                                                            | —        | —                                                    | Chỉ các behavior `respond` của trình duyệt: mã trạng thái phản hồi                                                                                    |
| `headers`    | object gồm các string                                                                                             | —        | —                                                    | Chỉ các behavior `respond` của trình duyệt: ghi đè header phản hồi                                                                                    |

Các lệnh gọi lặp lại giữ nguyên lịch sử lệnh gọi. Các giá trị `Once` trong hàng đợi vẫn tồn tại qua các lệnh gọi `Once` tiếp theo, nhưng một behavior cố định sau đó (một behavior không phải `Once` như `respond`, `abort`, `redirect` hoặc `mockResolvedValue`) sẽ thay thế hàng đợi.

```js
// Quan sát mọi yêu cầu tới API mà không thay đổi chúng
mock({ url: "**/api/**" })
get_mock_calls({ url: "**/api/**" })

// Trả lời các yêu cầu GET tới API bằng một danh sách rỗng
mock({ url: "**/api/todos", method: "get", behavior: "respond", value: "[]", statusCode: 200, headers: { "content-type": "application/json" } })

// Làm cho lệnh gọi dialog.showOpenDialog tiếp theo resolve ở trạng thái bị hủy, trong một phiên Electron
mock({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog", behavior: "mockResolvedValueOnce", value: { canceled: true, filePaths: [] } })
```

---

### `get_mock_calls` {#get_mock_calls}

Đọc các đối số của mọi lệnh gọi đã được ghi lại cho một mock, với các trường đích giống như `mock`. Trả về `{ "calls": [...], "callCount": n }` dưới dạng JSON. Công cụ sẽ thất bại nếu chưa có mock nào cho đích đó. **Chỉ đọc.**

```js
get_mock_calls({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog" })
```

---

### `manage_mock` {#manage_mock}

Quản lý một mock hiện có, với các trường đích giống như `mock`. `action` quyết định mức độ dọn dẹp:

| `action`  | Tác dụng                                                                                                  |
| --------- | --------------------------------------------------------------------------------------------------------- |
| `clear`   | Xóa lịch sử lệnh gọi. Behavior đã cấu hình vẫn được giữ nguyên                                            |
| `reset`   | Xóa lịch sử lệnh gọi, behavior đã cấu hình và mọi giá trị `Once` trong hàng đợi. Mock tiếp tục quan sát    |
| `restore` | Khôi phục hành vi gốc và giải phóng mock. Một lệnh gọi `mock` sau đó sẽ tạo lại nó                         |

```js
manage_mock({ url: "**/api/todos", action: "restore" })
```

## Nhà cung cấp đám mây {#cloud-providers}

### `list_apps` {#list_apps}

Liệt kê các ứng dụng đã được tải lên một nhà cung cấp đám mây (BrowserStack App Automate, Sauce Labs App Storage, TestMu, TestingBot Storage hoặc Digital.ai Applications). Đọc thông tin xác thực riêng của nhà cung cấp từ môi trường. Không cần phiên và bị ẩn cho đến khi `enable_tools({ groups: ["cloud-apps"] })`.

| Tham số            | Kiểu                                                                                       | Bắt buộc | Mặc định         | Mô tả                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------ | -------- | ---------------- | ------------------------------------------------------------------------------ |
| `provider`         | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | Nhà cung cấp đám mây                                                           |
| `sortBy`           | `"app_name" \| "uploaded_at"`                                                               | —        | `"uploaded_at"`  | Thứ tự sắp xếp                                                                 |
| `organizationWide` | boolean                                                                                    | —        | `false`          | (Chỉ BrowserStack) Liệt kê các ứng dụng do tất cả người dùng trong tổ chức tải lên |
| `limit`            | number                                                                                     | —        | `20`             | Số kết quả tối đa. Áp dụng khi `organizationWide` là `true`                    |
| `region`           | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Khu vực Sauce Labs                                                             |

```js
// Liệt kê ứng dụng trên từng nhà cung cấp
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs", region: "us-west-1" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

---

### `upload_app` {#upload_app}

Tải một tệp `.apk` hoặc `.ipa` cục bộ lên một nhà cung cấp đám mây (BrowserStack, Sauce Labs, TestMu, TestingBot hoặc Digital.ai). Trả về URL ứng dụng để dùng trong `start_session`. Không cần phiên và bị ẩn cho đến khi `enable_tools({ groups: ["cloud-apps"] })`.

| Tham số    | Kiểu                                                                                       | Bắt buộc | Mặc định         | Mô tả                                                  |
| ---------- | ------------------------------------------------------------------------------------------ | -------- | ---------------- | ------------------------------------------------------ |
| `provider` | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | Nhà cung cấp đám mây                                   |
| `path`     | string                                                                                     | ✓        | —                | Đường dẫn tuyệt đối tới tệp `.apk` hoặc `.ipa`         |
| `customId` | string                                                                                     | —        | —                | ID tùy chỉnh (tùy chọn) để tham chiếu ứng dụng sau này |
| `region`   | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Khu vực Sauce Labs                                     |

```js
// Tải lên từng nhà cung cấp
upload_app({ provider: "browserstack", path: "/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", region: "us-west-1" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

## Tài liệu {#documentation}

### `query_docs` {#query_docs}

Tìm kiếm trong tài liệu chính thức của WebdriverIO và trả về các đoạn trích liên quan nhất, mỗi đoạn kèm tiêu đề trang, đường dẫn mục, `path` và điểm số. Kho tài liệu được tải về ở lần sử dụng đầu tiên và được lưu cache cục bộ. Không cần phiên, chỉ đọc, và được liệt kê trên mọi nền tảng. Kết quả được trả về ở định dạng TOON.

Hãy truy vấn bằng 2 đến 3 từ khóa đặc trưng, không phải một câu. `appium setup`, `devtools trace.zip` và `allure reporter` đều trả về đúng trang ở vị trí đầu tiên, trong khi một câu hỏi đầy đủ sẽ làm loãng thứ hạng. Một từ cũng có thể trùng với một trang không liên quan: `wire` khớp với Wire Protocol, vì vậy nếu một truy vấn không tìm thấy, hãy thử lại với tiêu đề trang chính xác. Để duyệt thay vì tìm kiếm, hãy đọc resource `wdio://docs/index` để có mọi tiêu đề trang và slug, sau đó `wdio://docs/page/{slug}` để xem toàn bộ một trang.

Hãy trích dẫn `path` của bất kỳ trang nào bạn dựa vào.

| Tham số    | Kiểu    | Bắt buộc | Mặc định | Mô tả                                                                                  |
| ---------- | ------- | -------- | -------- | -------------------------------------------------------------------------------------- |
| `query`    | string  | ✓        | —        | 2–3 từ khóa đặc trưng: tên API, khóa cấu hình, tiêu đề trang hoặc tính năng           |
| `limit`    | number  | —        | `5`      | Số lượng kết quả (1–20)                                                                |
| `fullPage` | boolean | —        | `false`  | Trả về toàn bộ các trang khớp thay vì các đoạn trích                                   |

```js
query_docs({ query: "appium setup" })
query_docs({ query: "devtools trace.zip", fullPage: true, limit: 3 })
```