---
id: cloud-providers
title: Nhà cung cấp đám mây
description: "Chạy các phiên trình duyệt và thiết bị di động của WebdriverIO MCP trên các nền tảng thiết bị đám mây, bao gồm thông tin xác thực, tải lên ứng dụng, tunnel và báo cáo."
---

Máy chủ WebdriverIO MCP hỗ trợ sẵn việc chạy các phiên tự động hóa trình duyệt và thiết bị di động trên các nền tảng thiết bị đám mây (cloud device farm). Không cần driver, trình giả lập (emulator) hay trình mô phỏng (simulator) cục bộ. Năm nhà cung cấp đám mây được hỗ trợ:

- **BrowserStack** — [Automate](https://www.browserstack.com/automate) (trình duyệt) và [App Automate](https://www.browserstack.com/app-automate) (ứng dụng di động)
- **Sauce Labs** — đám mây thiết bị thật và trình duyệt ảo của [Sauce Labs](https://saucelabs.com)
- **TestMu AI (trước đây là LambdaTest)** — đám mây thiết bị thật và trình duyệt của [TestMu AI](https://www.testmuai.com)
- **TestingBot** — đám mây thiết bị thật và lưới trình duyệt (browser grid) của [TestingBot](https://testingbot.com)
- **Digital.ai Testing** — các phiên trình duyệt và di động trên máy chủ đám mây Digital.ai của riêng bạn

Cả năm nhà cung cấp đều có chung quy trình làm việc: thiết lập thông tin xác thực, tùy chọn tải lên ứng dụng di động, sau đó gọi `start_session` với tên nhà cung cấp. Những điểm khác biệt, chẳng hạn như hỗ trợ tunnel và nhãn báo cáo, được liệt kê trong phần Ghi chú riêng cho từng nhà cung cấp. Đối với bất kỳ endpoint W3C WebDriver nào khác, xem [Nhà cung cấp bên ngoài](#external-provider).

## Điều kiện tiên quyết {#prerequisites}

Thiết lập thông tin xác thực của bạn dưới dạng biến môi trường trước khi khởi động máy chủ MCP:

```bash
# BrowserStack
export BROWSERSTACK_USERNAME="your_username"
export BROWSERSTACK_ACCESS_KEY="your_access_key"

# Sauce Labs
export SAUCE_USERNAME="your_username"
export SAUCE_ACCESS_KEY="your_access_key"

# TestMu
export TESTMU_USERNAME="your_username"
export TESTMU_ACCESS_KEY="your_access_key"

# TestingBot
export TESTINGBOT_KEY="your_key"
export TESTINGBOT_SECRET="your_secret"

# Digital.ai
export DIGITALAI_CLOUD_URL="https://cloud.example.com"
export DIGITALAI_ACCESS_KEY="your_access_key"
```

| Nhà cung cấp | Biến tên người dùng          | Biến Access Key           | Nơi tìm                                                            |
| ------------ | ---------------------------- | ------------------------- | ------------------------------------------------------------------ |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` | [Cài đặt tài khoản](https://www.browserstack.com/accounts/settings) |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        | [Cài đặt người dùng](https://app.saucelabs.com/user-settings)      |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       | [Cài đặt tài khoản](https://accounts.lambdatest.com/detail/profile) |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       | [Cài đặt tài khoản](https://testingbot.com/membership)              |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (host) | `DIGITALAI_ACCESS_KEY`    | Tài khoản Digital.ai Testing của bạn                               |

## Tự động hóa trình duyệt {#browser-automation}

Chạy một phiên trình duyệt trên bất kỳ nhà cung cấp đám mây nào bằng cách thiết lập `provider` trong `start_session`:

```js
// BrowserStack — Windows + Chrome
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})

// Sauce Labs — macOS + Safari
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "safari",
  browserVersion: "latest",
  os: "macOS",
  osVersion: "15"
})

// TestMu — Linux + Firefox
start_session({
  provider: "testmu",
  platform: "browser",
  browser: "firefox",
  browserVersion: "latest",
  os: "Linux"
})

// TestingBot — Windows + Chrome
start_session({
  provider: "testingbot",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})
```

Tất cả các nhà cung cấp đều hỗ trợ `browser`: `"chrome"`, `"firefox"`, `"edge"`, `"safari"`. Nếu bạn bỏ qua `os` / `osVersion`, nhà cung cấp sẽ sử dụng các giá trị mặc định hợp lý (thường là Linux mới nhất cho các phiên trình duyệt).

### Giá trị hệ điều hành {#operating-system-values}

`os` và `osVersion` được truyền nguyên vẹn đến nhà cung cấp, vì vậy hãy sử dụng các tên mà API và tài liệu của nhà cung cấp đó sử dụng. Các giá trị này là giá trị gốc của từng nhà cung cấp và không được chuẩn hóa giữa các nhà cung cấp:

| Nhà cung cấp | macOS                                             | Windows                            |
| ------------ | ------------------------------------------------- | ---------------------------------- |
| BrowserStack | `os: "OS X"`, `osVersion: "Sequoia"`              | `os: "Windows"`, `osVersion: "11"` |
| Sauce Labs   | `os: "macOS"`, `osVersion: "15"`                  | `os: "Windows"`, `osVersion: "11"` |
| TestMu       | `os: "macOS"`, `osVersion: "Sequoia"`             | `os: "Windows"`, `osVersion: "11"` |
| TestingBot   | `os: "SEQUOIA"`                                   | `os: "WIN11"`                      |
| Digital.ai   | Sử dụng các tên mà đám mây Digital.ai của bạn liệt kê | `os: "Windows"`, `osVersion: "11"` |

BrowserStack gửi `os` và `osVersion` dưới dạng các capability riêng biệt. Sauce Labs, TestMu, TestingBot và Digital.ai nối chúng lại bằng một dấu cách thành một tên nền tảng duy nhất, vì vậy `macOS` và `15` trở thành `macOS 15`. Một `osVersion` rỗng sẽ bị bỏ qua.

### Các khu vực của Sauce Labs {#sauce-labs-regions}

Sauce Labs hỗ trợ nhiều khu vực trung tâm dữ liệu. Thiết lập tham số `region` trong `start_session`:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  region: "us-west-1"
})
```

Các giá trị được hỗ trợ: `"us-west-1"`, `"eu-central-1"` (mặc định), `"apac-southeast-1"`.

## Tự động hóa ứng dụng di động {#mobile-app-automation}

Quy trình cho di động gồm ba bước, giống nhau ở tất cả các nhà cung cấp:

### Bước 1: Tải lên ứng dụng của bạn {#step-1-upload-your-app}

```js
upload_app({ provider: "browserstack", path: "/absolute/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

Mỗi lệnh trả về một tham chiếu ứng dụng mà bạn sẽ sử dụng trong `start_session`:
- BrowserStack: `bs://abc123...`
- Sauce Labs: `storage:filename=MyApp.ipa`
- TestMu: `lt://abc123...`
- TestingBot: `app_url` dạng `tb://…` được trả về từ lần tải lên, sử dụng nguyên văn
- Digital.ai: `cloud:<name>`

Bạn có thể tùy chọn thiết lập `customId` để có tham chiếu ổn định qua các lần tải lên:

```js
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", customId: "MyApp-v2.1" })
```

Đối với Sauce Labs, hãy thêm `region` để khớp với khu vực lưu trữ của bạn (mặc định `"eu-central-1"`).

### Bước 2: Liệt kê các ứng dụng có sẵn {#step-2-list-available-apps}

```js
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

Các tham số tùy chọn cho tất cả nhà cung cấp:
- `sortBy`: `"app_name"` hoặc `"uploaded_at"` (mặc định)
- `limit`: số kết quả tối đa (mặc định 20)

BrowserStack còn hỗ trợ `organizationWide: true` để liệt kê tất cả các bản tải lên của tổ chức. Sauce Labs chấp nhận `region`.

### Bước 3: Bắt đầu phiên {#step-3-start-the-session}

Sử dụng tham chiếu ứng dụng từ `upload_app`, hoặc một `customId`:

```js
// BrowserStack — Android
start_session({
  provider: "browserstack",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "bs://abc123..."
})

// Sauce Labs — iOS
start_session({
  provider: "saucelabs",
  platform: "ios",
  deviceName: "iPhone 15",
  platformVersion: "17.0",
  app: "storage:filename=MyApp.ipa"
})

// TestMu — Android
start_session({
  provider: "testmu",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "lt://abc123..."
})

// TestingBot — Android
start_session({
  provider: "testingbot",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "<app_url from upload_app>"
})
```

## Tunnel cục bộ {#local-tunnel}

BrowserStack, Sauce Labs, TestMu và TestingBot hỗ trợ tunnel cục bộ để các phiên đám mây có thể truy cập các máy chủ trên máy của bạn (localhost, môi trường staging, dịch vụ nội bộ). Digital.ai không hỗ trợ tunnel, và `tunnel` không có tác dụng với `provider: "digitalai"` hoặc `provider: "external"`.

Máy chủ MCP sử dụng một **tham số `tunnel` thống nhất** hoạt động giống nhau ở tất cả các nhà cung cấp:

### Tunnel được quản lý tự động (khuyến nghị) {#auto-managed-tunnel-recommended}

Máy chủ MCP tự động khởi động và dừng tunnel:

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  tunnel: true
})
```

Trước phiên đầu tiên của bạn với `tunnel: true`, máy chủ MCP sẽ xử lý việc tải xuống và khởi động binary của tunnel. Nếu bạn muốn xác minh thiết lập thủ công, hãy đọc tài nguyên local-binary của nhà cung cấp:

- `wdio://browserstack/local-binary`
- `wdio://saucelabs/local-binary`
- `wdio://testmu/local-binary`
- `wdio://testingbot/local-binary`

Tunnel sẽ tự động dừng khi bạn đóng phiên.

### Tunnel bên ngoài {#external-tunnel}

Nếu bạn đang chạy tunnel trong một tiến trình riêng:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  tunnel: "external",
  tunnelName: "my-sauce-tunnel"
})
```

`"external"` cho máy chủ MCP biết rằng một tunnel đang chạy; nó thiết lập các cờ capability phù hợp nhưng không khởi động hay dừng bất kỳ tiến trình nào. Thiết lập `tunnelName` để khớp với tunnel đang chạy.

### Thiết lập tunnel thủ công {#manual-tunnel-setup}

Nếu bạn muốn chạy tunnel thủ công, hãy đọc hướng dẫn thiết lập từ tài nguyên MCP dành cho nhà cung cấp và nền tảng của bạn. Ví dụ:

```text
// Read setup instructions (from your AI client)
wdio://saucelabs/local-binary
wdio://testingbot/local-binary
```

Mỗi tài nguyên trả về URL tải xuống, các lệnh dành riêng cho từng nền tảng và hướng dẫn chạy daemon.

## Báo cáo {#reporting}

Gắn nhãn dự án, bản build và phiên cho các phiên để hiển thị trên bảng điều khiển của nhà cung cấp. Tính năng này hoạt động giống nhau trên BrowserStack, Sauce Labs, TestMu và TestingBot. Digital.ai sử dụng nhãn phiên, hoặc nhãn dự án khi không có nhãn phiên, làm tên bài kiểm thử; `build` không được gửi đi.

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  reporting: {
    project: "My Project",
    build: "v2.1.0",
    session: "Login flow test"
  }
})
```

Các phiên xuất hiện trên bảng điều khiển của nhà cung cấp theo dự án và bản build đã chỉ định:
- BrowserStack: [Bảng điều khiển Automate](https://automate.browserstack.com)
- Sauce Labs: [Kết quả kiểm thử](https://app.saucelabs.com/dashboard/builds)
- TestMu: [Bảng điều khiển Automation](https://automation.lambdatest.com)
- TestingBot: [Kết quả kiểm thử](https://testingbot.com/members)

## Ghi chú riêng cho từng nhà cung cấp {#provider-specific-notes}

### BrowserStack {#browserstack}

- Phiên trình duyệt: `os` chấp nhận `"Windows"` hoặc `"OS X"`. Phiên bản Windows: `"10"`, `"11"`. Phiên bản macOS: `"Ventura"`, `"Sonoma"`, `"Sequoia"`.
- API quản lý ứng dụng: `organizationWide: true` trên `list_apps` liệt kê tất cả các bản tải lên của nhóm.

### Sauce Labs {#sauce-labs}

- **Khu vực rất quan trọng.** Khu vực mặc định là `eu-central-1`. Nếu tài khoản của bạn ở khu vực khác, hãy thiết lập `region` trên `start_session`, `list_apps` và `upload_app` cho khớp.
- Phiên di động hỗ trợ `automationName` (`"XCUITest"` hoặc `"UiAutomator2"`); giá trị mặc định hợp lý theo từng nền tảng.
- `SAUCE_REGION` chỉ thay đổi khu vực trong lệnh khởi động được trả về bởi `wdio://saucelabs/local-binary` (mặc định `eu-central-1`). Nó không thiết lập khu vực cho `start_session`; hãy truyền `region` cho việc đó.
- Tunnel Sauce Connect được quản lý tự động thông qua gói npm `saucelabs`. Không cần binary bên ngoài cho `tunnel: true`.

### TestMu {#testmu}

- Tên nhà cung cấp là `"testmu"` trong `start_session`, `list_apps` và `upload_app`.
- Phiên trình duyệt kết nối đến `hub.lambdatest.com`; phiên di động kết nối đến `mobile-hub.lambdatest.com`; việc này được xử lý tự động.
- Tunnel được quản lý tự động thông qua gói npm `@lambdatest/node-tunnel`.
- Quản lý ứng dụng di động lấy cả ứng dụng Android và iOS qua các lệnh gọi API riêng biệt, sau đó gộp kết quả lại.

### TestingBot {#testingbot}

- Tên nhà cung cấp là `"testingbot"` trong `start_session`, `list_apps` và `upload_app`.
- Cả phiên trình duyệt và phiên di động đều kết nối đến `hub.testingbot.com` trên cổng 443 (được xử lý tự động).
- Thông tin xác thực sử dụng `TESTINGBOT_KEY` và `TESTINGBOT_SECRET` (không phải cặp username/access-key như các nhà cung cấp khác).
- Tunnel được quản lý tự động thông qua gói npm `testingbot-tunnel-launcher` (yêu cầu Java 11+).
- Không có tham số khu vực — hub của TestingBot là toàn cầu.
- Hỗ trợ chế độ trình duyệt di động/trình giả lập: thiết lập `platform: "android"` hoặc `"ios"` với tên `browser` (ví dụ: `"chrome"`) thay vì `app`.

### Digital.ai {#digitalai}

- **Host.** `DIGITALAI_CLOUD_URL` là host đám mây của bạn. Scheme, phần `/wd/hub` ở cuối và các dấu gạch chéo ở cuối sẽ bị loại bỏ, vì vậy cả `https://cloud.example.com` và `cloud.example.com` đều hoạt động. Các phiên kết nối đến `https://<host>/wd/hub` trên cổng 443.
- **Thông tin xác thực.** Các phiên gửi `DIGITALAI_ACCESS_KEY` dưới dạng capability access key. `list_apps` và `upload_app` gửi nó dưới dạng Bearer token.
- **Phiên trình duyệt.** Các capability ở dạng phẳng: `digitalai:accessKey`, `browserName` và `digitalai:osName`. `edge` được gửi dưới dạng `MicrosoftEdge`. `digitalai:osName` nối `os` và `osVersion`, vì vậy `os: "Windows"` với `osVersion: "11"` trở thành `Windows 11`. `digitalai:testName` lấy từ `reporting.session`, nếu không có thì dùng `reporting.project`.
- **Phiên di động.** Các capability của Digital.ai được lồng trong `digitalai:options` (`accessKey`, `testName`, `deviceQuery`). Nhà cung cấp thiết lập `platformName`, `appium:automationName` (`XCUITest` cho iOS, `UiAutomator2` cho Android, trừ khi bạn truyền `automationName`), và `appium:newCommandTimeout` (mặc định 300). Phiên bản Appium được thiết lập trên dự án Digital.ai, không phải trong `start_session`.
- **Thiết bị.** Truyền `deviceQuery` để nhắm đến một thiết bị. Nếu không có, nhà cung cấp sẽ xây dựng truy vấn từ `platformVersion` và `deviceName`, ví dụ `@os='android' and @version='14' and @name='Pixel 7'`. Nếu không có cả hai, sẽ không có truy vấn nào được gửi. Mặc định sẽ khớp với thiết bị thật; `deviceQuery: "@emulator='true'"` chọn một trình giả lập.
- **Ứng dụng.** Truyền `app: "cloud:<name>"` từ `upload_app` hoặc `list_apps`. Khi thiết lập `browser` trên một nền tảng di động, phiên sẽ chạy ở chế độ trình duyệt di động và không cần ứng dụng.
- **Ứng dụng và liệt kê.** `list_apps` và `upload_app` hỗ trợ `provider: "digitalai"`. `organizationWide` và `region` không áp dụng.
- **Không có tunnel.** `tunnel` không có tác dụng với Digital.ai.
- **Báo cáo.** Khi đóng, nhà cung cấp đánh dấu bài kiểm thử là Passed hoặc Failed trên đám mây. Nếu Digital.ai trả về URL báo cáo, `start_session` sẽ hiển thị nó dưới dạng `Report: <url>`.
- **Đóng phiên.** Các phiên không bao giờ được tự động tách rời (detach); `close_session` sẽ kết thúc chúng.

```js
start_session({
  provider: "digitalai",
  platform: "browser",
  browser: "edge",
  os: "Windows",
  osVersion: "11",
  reporting: { project: "Checkout", session: "Login flow" }
})

start_session({
  provider: "digitalai",
  platform: "android",
  deviceName: "Pixel 7",
  platformVersion: "14",
  app: "cloud:com.example.app"
})
```

## Nhà cung cấp bên ngoài {#external-provider}

`provider: "external"` chạy một phiên trình duyệt trên bất kỳ endpoint W3C WebDriver nào, chẳng hạn như Selenium Grid hoặc một driver độc lập. Máy chủ kết nối đến endpoint và gửi `capabilities` của bạn. Nó không khởi động, dừng hay tạo tunnel cho bất cứ thứ gì.

```js
start_session({
  provider: "external",
  platform: "browser",
  browser: "firefox",
  webdriverConfig: { hostname: "grid.internal", port: 4444, path: "/wd/hub" }
})
```

- **Endpoint.** Mặc định là `http://127.0.0.1:4445/`. Mỗi trường của `webdriverConfig` sẽ dùng giá trị mặc định riêng nếu không được chỉ định: `protocol` `http`, `hostname` `127.0.0.1`, `port` `4445`, `path` `/`.
- **Trình duyệt.** `browser` mặc định là `chrome`, được gửi dưới dạng `browserName`.
- **Capabilities.** `capabilities` được hợp nhất đè lên các giá trị mặc định, vì vậy giá trị của bạn sẽ được ưu tiên.
- **Nền tảng.** Chỉ hỗ trợ trình duyệt. Các yêu cầu cho di động và Electron sẽ trả về lỗi.
- **Đóng phiên.** Theo mặc định, `close_session` sẽ tách rời (detach), vì vậy phiên từ xa vẫn tiếp tục chạy. Truyền `detach: false` để kết thúc phiên.