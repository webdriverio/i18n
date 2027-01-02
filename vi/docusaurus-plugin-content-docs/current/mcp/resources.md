---
id: resources
title: Tài nguyên
description: "Đọc trạng thái phiên trực tiếp, lịch sử phiên và thông tin thiết lập nhà cung cấp đám mây thông qua các tài nguyên wdio:// chỉ đọc của máy chủ WebdriverIO MCP."
---

Tài nguyên MCP cung cấp quyền truy cập chỉ đọc vào trạng thái phiên trực tiếp. Không giống như công cụ (tools), tài nguyên được mô hình AI truy xuất theo nhu cầu; chúng không thực thi hành động. Tất cả tài nguyên đều sử dụng lược đồ URI `wdio://`.

## Khi nào nên dùng tài nguyên thay vì công cụ {#when-to-use-resources-vs-tools}

- **Tài nguyên** — trạng thái môi trường thay đổi khi bạn tương tác: các phần tử hiện tại, ảnh chụp màn hình, cookie, cây trợ năng (accessibility tree). Hãy đọc chúng trước khi hành động để hiểu những gì đang hiển thị trên màn hình.
- **Công cụ** — các hành động làm thay đổi trạng thái: nhấp chuột, điều hướng, đặt giá trị.

Hãy ưu tiên `wdio://session/current/elements` thay vì `get_screenshot` để khám phá phần tử; tài nguyên này trả về các selector sẵn sàng sử dụng và tốn ít token hơn nhiều.

## Lịch sử phiên {#session-history}

### `wdio://sessions` {#wdiosessions}

Chỉ mục của tất cả các phiên trình duyệt và ứng dụng, kèm siêu dữ liệu và số bước.

```json
{
  "sessions": [
    {
      "sessionId": "abc-123",
      "type": "browser",
      "startedAt": "2024-01-15T10:00:00.000Z",
      "endedAt": "2024-01-15T10:05:00.000Z",
      "stepCount": 12,
      "isCurrent": false
    }
  ]
}
```

---

### `wdio://session/current/steps` {#wdiosessioncurrentsteps}

Nhật ký các bước dạng JSON cho phiên đang hoạt động. Chứa tất cả các bước tự động hóa đã được ghi lại, bao gồm tên công cụ, tham số và dấu thời gian.

---

### `wdio://session/current/code` {#wdiosessioncurrentcode}

Mã JavaScript WebdriverIO được tạo cho phiên đang hoạt động. Được tạo tự động từ các bước đã ghi lại. Dán vào một tệp kiểm thử WebdriverIO để phát lại phiên.

---

### `wdio://session/{sessionId}/steps` {#wdiosessionsessionidsteps}

Nhật ký các bước của một phiên cụ thể theo ID. Mẫu URI — thay `{sessionId}` bằng ID lấy từ `wdio://sessions`.

---

### `wdio://session/{sessionId}/code` {#wdiosessionsessionidcode}

Mã JavaScript WebdriverIO được tạo cho một phiên cụ thể theo ID. Mẫu URI — thay `{sessionId}` bằng ID lấy từ `wdio://sessions`.

## Trạng thái trang trực tiếp (Phiên hiện tại) {#live-page-state-current-session}

### `wdio://session/current/elements` {#wdiosessioncurrentelements}

Các phần tử có thể tương tác trên trang hiện tại. Trả về các selector sẵn sàng sử dụng, văn bản của phần tử và thông tin hiển thị.

**Đây là tài nguyên chính để hiểu những gì đang hiển thị trên màn hình.** Hãy đọc nó trước khi nhấp chuột hoặc nhập liệu. Nhanh hơn và rẻ hơn nhiều so với ảnh chụp màn hình.

Để lọc nâng cao (chỉ trong viewport, vùng chứa, hộp giới hạn, phân trang), hãy sử dụng công cụ `get_elements`.

---

### `wdio://session/current/accessibility` {#wdiosessioncurrentaccessibility}

Cây trợ năng của trang hiện tại. Theo mặc định trả về tất cả các nút với các thuộc tính vai trò (role), tên, selector và trạng thái. Chỉ dành cho trình duyệt. Trên thiết bị di động, hãy dùng `wdio://session/current/elements`.

```json
{
  "total": 84,
  "showing": 84,
  "hasMore": false,
  "nodes": [
    {
      "role": "button",
      "name": "Submit",
      "selector": "button.submit-btn",
      "disabled": false
    }
  ]
}
```

Để có kết quả được lọc (theo vai trò, có phân trang), hãy sử dụng công cụ `get_accessibility_tree`. Công cụ này chỉ được liệt kê cho các phiên Electron; trong trình duyệt, hãy dùng `snapshot`.

---

### `wdio://session/current/screenshot` {#wdiosessioncurrentscreenshot}

Ảnh chụp trang hoặc màn hình hiện tại dưới dạng hình ảnh mã hóa base64. Tự động thay đổi kích thước (tối đa 2000px) và nén (tối đa 1 MB).

Sử dụng để xác minh trực quan hoặc gỡ lỗi bố cục. Để khám phá phần tử, hãy ưu tiên `wdio://session/current/elements`.

---

### `wdio://session/current/cookies` {#wdiosessioncurrentcookies}

Tất cả cookie của phiên trình duyệt hiện tại.

```json
[
  {
    "name": "session_token",
    "value": "abc123",
    "domain": "example.com",
    "path": "/",
    "httpOnly": true,
    "secure": true
  }
]
```

---

### `wdio://session/current/tabs` {#wdiosessioncurrenttabs}

Tất cả các tab trình duyệt đang mở trong phiên hiện tại. Chỉ dành cho trình duyệt.

```json
[
  {
    "handle": "CDwindow-ABC",
    "title": "My App",
    "url": "https://example.com/dashboard",
    "isActive": true
  }
]
```

Sử dụng trước `switch_tab` để tìm handle hoặc chỉ mục của tab đích.

---

### `wdio://session/current/contexts` {#wdiosessioncurrentcontexts}

Các ngữ cảnh tự động hóa khả dụng (NATIVE_APP, WEBVIEW). Chỉ dành cho thiết bị di động.

```json
["NATIVE_APP", "WEBVIEW_com.example.app"]
```

---

### `wdio://session/current/context` {#wdiosessioncurrentcontext}

Ngữ cảnh tự động hóa đang hoạt động. Chỉ dành cho thiết bị di động.

```json
"NATIVE_APP"
```

---

### `wdio://session/current/app-state/{bundleId}` {#wdiosessioncurrentapp-statebundleid}

Trạng thái vòng đời của ứng dụng cho một bundle ID nhất định. Chỉ dành cho thiết bị di động. Mẫu URI — thay `{bundleId}` bằng bundle ID của iOS hoặc tên package của Android.

Trả về một trong các giá trị:
- `0` — chưa được cài đặt
- `1` — không chạy
- `2` — đang chạy nền (bị tạm dừng)
- `3` — đang chạy nền
- `4` — đang chạy ở tiền cảnh

Để có kết quả đầu ra được đặt tên, hãy sử dụng công cụ `get_app_state`.

---

### `wdio://session/current/geolocation` {#wdiosessioncurrentgeolocation}

Vị trí địa lý ghi đè hiện tại của thiết bị được thiết lập bởi `set_geolocation`.

```json
{
  "latitude": 51.5074,
  "longitude": -0.1278,
  "altitude": 0
}
```

---

### `wdio://session/current/logs` {#wdiosessioncurrentlogs}

Nhật ký của phiên hiện tại. Trả về các thông báo console của trình duyệt và ngoại lệ JavaScript (phiên Chromium), đầu ra logcat (Android), hoặc crash/syslog (iOS).

```json
{
  "type": "browser",
  "logs": [
    { "level": "SEVERE", "message": "Uncaught TypeError: ...", "source": "javascript" },
    { "level": "INFO", "message": "Page loaded", "source": "console" }
  ]
}
```

---

### `wdio://session/current/capabilities` {#wdiosessioncurrentcapabilities}

Các capabilities thô được máy chủ WebDriver hoặc Appium trả về cho phiên hiện tại. Sử dụng để gỡ lỗi; hiển thị các giá trị thực tế mà driver đã chấp nhận, bao gồm các giá trị mặc định được áp dụng bởi nhà cung cấp đám mây hoặc Appium.

## Nhà cung cấp đám mây {#cloud-providers}

### `wdio://browserstack/local-binary` {#wdiobrowserstacklocal-binary}

URL tải xuống theo nền tảng và hướng dẫn thiết lập daemon cho tệp thực thi BrowserStack Local. Hãy đọc tài nguyên này trước khi sử dụng `tunnel: true` hoặc `tunnel: "external"` với `provider: "browserstack"`; nó chứa các lệnh chính xác cho hệ điều hành và kiến trúc của bạn.

```json
{
  "platform": "macOS",
  "arch": "arm64",
  "downloadUrl": "https://...",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./BrowserStackLocal --key YOUR_KEY",
    "stop": "...",
    "status": "..."
  }
}
```

---

### `wdio://saucelabs/local-binary` {#wdiosaucelabslocal-binary}

URL tải xuống theo nền tảng và hướng dẫn thiết lập daemon cho Sauce Connect Proxy. Hãy đọc tài nguyên này trước khi sử dụng `tunnel: "external"` với `provider: "saucelabs"`; với `tunnel: true`, SDK sẽ tự động quản lý Sauce Connect.

```json
{
  "platform": "Linux",
  "arch": "x64",
  "downloadUrl": "https://saucelabs.com/downloads/sc-4.9.2-linux.tar.gz",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./sc -u YOUR_USERNAME -k YOUR_ACCESS_KEY --region eu-central-1",
    "stop": "./sc --stop",
    "status": "./sc --status"
  }
}
```

---

### `wdio://testmu/local-binary` {#wdiotestmulocal-binary}

URL tải xuống theo nền tảng và hướng dẫn thiết lập daemon cho TestMu Tunnel. Chỉ cần thiết cho `tunnel: "external"` với `provider: "testmu"` — với `tunnel: true`, SDK sẽ tự động quản lý tunnel thông qua `@lambdatest/node-tunnel`.

```json
{
  "platform": "Linux",
  "arch": "x64",
  "downloadUrl": "https://downloads.lambdatest.com/tunnel/v4/linux/64bit/LT_Linux.zip",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./LT --user YOUR_USERNAME --key YOUR_ACCESS_KEY",
    "stop": "./LT --user YOUR_USERNAME --key YOUR_ACCESS_KEY --stop",
    "status": "./LT --status"
  }
}
```

---

### `wdio://testingbot/local-binary` {#wdiotestingbotlocal-binary}

URL tải xuống và hướng dẫn thiết lập daemon cho TestingBot Tunnel. Tunnel là một tệp Java JAR đa nền tảng (yêu cầu Java 11+). Chỉ cần thiết cho `tunnel: "external"` với `provider: "testingbot"` — với `tunnel: true`, SDK sẽ tự động quản lý tunnel thông qua `testingbot-tunnel-launcher`.

```json
{
  "requirement": "MUST start the TestingBot Tunnel BEFORE calling start_session with tunnel: \"external\".",
  "runtime": "Java 11+ (17 LTS recommended)",
  "downloadUrl": "https://testingbot.com/downloads/testingbot-tunnel.zip",
  "setup": [
    "1. Download: curl -O https://testingbot.com/downloads/testingbot-tunnel.zip",
    "2. Unzip: unzip testingbot-tunnel.zip",
    "3. Start: java -jar testingbot-tunnel.jar YOUR_KEY YOUR_SECRET"
  ],
  "commands": {
    "start": "java -jar testingbot-tunnel.jar YOUR_KEY YOUR_SECRET",
    "stop": "Press Ctrl+C in the tunnel terminal, or kill the java process."
  }
}
```

## Tài liệu WebdriverIO {#webdriverio-documentation}

Các tài nguyên tài liệu cung cấp tài liệu chính thức của WebdriverIO. Kho tài liệu được tải từ `https://webdriver.io/llms-full.txt` và lưu vào bộ nhớ đệm cục bộ; `WDIO_MCP_CACHE_DIR` dùng để thay đổi vị trí bộ nhớ đệm. Hãy sử dụng các tài nguyên này khi đoạn trích từ `query_docs` không đủ.

### `wdio://docs/index` {#wdiodocsindex}

Mỗi trang tài liệu được liệt kê dưới dạng các dòng phân tách bằng tab: tiêu đề, đường dẫn nguồn và slug. Hãy tìm tiêu đề chính xác tại đây trước khi tìm kiếm bằng `query_docs`, sau đó đọc trang thông qua `wdio://docs/page/{slug}`. Các trang không có đường dẫn trên trang tài liệu sẽ bị bỏ qua, vì chúng là các phần của trang gói bên thứ ba và không có slug.

---

### `wdio://docs/page/{slug}` {#wdiodocspageslug}

Mẫu URI: thay `{slug}` bằng một slug từ `wdio://docs/index`. Trả về trang dưới dạng markdown, bị cắt ngắn ở 40.000 ký tự kèm theo một ghi chú. Slug là đường dẫn trang không có ký tự `/` ở đầu, với mỗi ký tự `/` còn lại được thay bằng `~`. Ví dụ: `/docs/appium.md` trở thành `docs~appium.md`. Một slug không xác định sẽ trả về thông báo dạng văn bản thuần.