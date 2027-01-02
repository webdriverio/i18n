---
id: configuration
title: Cấu hình
description: "Cấu hình máy chủ WebdriverIO MCP, bao gồm các tùy chọn phiên, trình duyệt, thiết bị di động, nhà cung cấp đám mây, phát hiện phần tử và Appium."
---

Trang này ghi lại tất cả các tùy chọn cấu hình cho máy chủ WebdriverIO MCP.

## Cấu hình máy chủ MCP {#mcp-server-configuration}

Máy chủ MCP được cấu hình thông qua các tệp cấu hình hoặc các lệnh.

### Cấu hình cơ bản {#basic-configuration}

Chỉnh sửa tệp cấu hình MCP của bạn (ví dụ: `./.mcp.json`) và thêm nội dung sau:

```json
{
    "mcpServers": {
        "wdio-mcp": {
            "command": "npx",
            "args": ["-y", "@wdio/mcp"]
        }
    }
}
```

## Biến môi trường {#environment-variables}

Máy chủ đọc các biến này từ môi trường khởi động nó.

| Biến                    | Mặc định      | Mô tả                                                                                                                                                                                                                                                                                  |
| ----------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WDIO_MCP_TOOLS`        | chưa đặt      | Đặt thành `all` để liệt kê mọi công cụ ngay từ khi khởi động. Theo mặc định, các công cụ không áp dụng cho nền tảng của phiên hiện tại và các công cụ trong nhóm tùy chọn sẽ bị ẩn cho đến khi một phiên phù hợp bắt đầu hoặc client gọi `enable_tools`. Sử dụng `all` cho các client bỏ qua thay đổi danh sách công cụ.    |
| `WDIO_MCP_NETWORK_LOGS` | `none`        | Giá trị `networkLogs` mặc định cho `start_session`: `none`, `failures` hoặc `all`. Đối số `networkLogs` trong lệnh gọi sẽ ghi đè giá trị này. Giá trị không hợp lệ sẽ khiến máy chủ khởi động thất bại.                                                                                                                           |
| `WDIO_MCP_CACHE_DIR`    | `~/.wdio-mcp` | Thư mục chứa bộ tài liệu WebdriverIO được lưu đệm, được sử dụng bởi `query_docs` và các tài nguyên `wdio://docs/*`.                                                                                                                                                                                     |
| `APPIUM_URL`            | `127.0.0.1`   | Tên máy chủ của máy chủ Appium cục bộ, không bao gồm scheme.                                                                                                                                                                                                                                       |
| `APPIUM_URL_PORT`       | `4723`        | Cổng của máy chủ Appium cục bộ.                                                                                                                                                                                                                                                             |
| `APPIUM_PATH`           | `/`           | Đường dẫn cơ sở của máy chủ Appium cục bộ.                                                                                                                                                                                                                                                        |
| `APPIUM_PROTOCOL`       | `http`        | Giao thức của máy chủ Appium cục bộ.                                                                                                                                                                                                                                                         |

`appiumConfig` trong `start_session` sẽ ghi đè các giá trị `APPIUM_*` cho phiên đó.

## Tùy chọn phiên {#session-options}

Tất cả các tùy chọn phiên được truyền vào công cụ `start_session`. Có một công cụ hợp nhất duy nhất cho cả phiên trình duyệt và phiên di động; tham số `platform` xác định loại phiên.

### Tùy chọn chung {#common-options}

#### `platform` {#platform}

<Option type={`"browser" | "electron" | "ios" | "android"`} required="Có">

Nền tảng cần tự động hóa. Xem [Tùy chọn phiên Electron](#electron-session-options) cho `"electron"`.

</Option>
#### `provider` {#provider}

<Option type={`"local" | "browserstack" | "saucelabs" | "testmu" | "testingbot" | "digitalai" | "external"`} default={`"local"`} required="Không">

Nơi phiên chạy. Sử dụng tên nhà cung cấp đám mây cho thiết bị từ xa; mỗi nhà cung cấp yêu cầu các biến môi trường riêng. Sử dụng `external` cho bất kỳ endpoint W3C WebDriver nào. Xem [Nhà cung cấp đám mây](./cloud-providers) để biết chi tiết.

</Option>
## Tùy chọn phiên trình duyệt {#browser-session-options}

Các tùy chọn cho phiên `platform: "browser"`.

### `browser` {#browser}

<Option type={`"chrome" | "firefox" | "edge" | "safari"`} required="Có (cho nền tảng browser)">

Trình duyệt cần khởi chạy.

</Option>
### `browserVersion` {#browserversion}

<Option type="string" default={`"latest"`} required="Không">

Phiên bản trình duyệt. Chỉ dành cho nhà cung cấp đám mây (mặc định: latest).

</Option>
### `os` / `osVersion` {#os--osversion}

<Option type="string" required="Không">

Hệ điều hành cho các phiên trình duyệt của nhà cung cấp đám mây. Các giá trị là giá trị gốc của nhà cung cấp và được truyền qua nguyên vẹn; xem [Giá trị hệ điều hành](./cloud-providers#operating-system-values).

</Option>
### `headless` {#headless}

<Option type="boolean" default="true" required="Không">

Chạy trình duyệt ở chế độ headless (không có cửa sổ hiển thị). Đặt thành `false` để xem trình duyệt.

</Option>
### `windowWidth` {#windowwidth}

<Option type="number" default="1280" required="Không">

-   **Phạm vi:** `400` - `3840`

Chiều rộng ban đầu của cửa sổ trình duyệt tính bằng pixel.

</Option>
### `windowHeight` {#windowheight}

<Option type="number" default="800" required="Không">

-   **Phạm vi:** `400` - `2160`

Chiều cao ban đầu của cửa sổ trình duyệt tính bằng pixel.

</Option>
### `navigationUrl` {#navigationurl}

<Option type="string" required="Không">

URL để điều hướng đến ngay sau khi khởi động trình duyệt. Hiệu quả hơn so với việc gọi `start_session` rồi gọi `navigate` riêng biệt.

</Option>
### `attach` {#attach}

<Option type="boolean" default="false" required="Không">

Gắn vào một phiên bản Chrome hiện có thay vì khởi chạy phiên bản mới. Sử dụng sau `launch_chrome` để kết nối qua CDP.

</Option>
### `attachConfig` {#attachconfig}

<Option type={`{ port?: number; host?: string }`} default={`{ port: 9222, host: "localhost" }`} required="Không">

Cấu hình kết nối gỡ lỗi từ xa của Chrome. Chỉ áp dụng khi `attach: true`.

</Option>
## Tùy chọn phiên di động {#mobile-session-options}

Các tùy chọn cho phiên `platform: "ios"` hoặc `platform: "android"`.

### `deviceName` {#devicename}

<Option type="string" required="Có (cho nền tảng di động)">

Tên của thiết bị, simulator hoặc emulator.

**Ví dụ:**
-   iOS Simulator: `"iPhone 16"`, `"iPad Air (5th generation)"`
-   Android Emulator: `"Pixel 7"`, `"Nexus 5X"`
-   Thiết bị thật: Tên thiết bị như hiển thị trong hệ thống của bạn

</Option>
### `platformVersion` {#platformversion}

<Option type="string" required="Không">

Phiên bản hệ điều hành của thiết bị/simulator/emulator (ví dụ: `"18.0"` cho iOS, `"14"` cho Android).

</Option>
### `automationName` {#automationname}

<Option type={`"XCUITest" | "UiAutomator2"`} required="Không">

Driver tự động hóa. Mặc định là `XCUITest` cho iOS và `UiAutomator2` cho Android.

</Option>
### `udid` {#udid}

<Option type="string" required="Không (Bắt buộc cho thiết bị iOS thật)">

Mã định danh thiết bị duy nhất (Unique Device Identifier). Bắt buộc cho thiết bị iOS thật (mã định danh 40 ký tự).

**Tìm UDID:**
-   **iOS:** Kết nối thiết bị, mở Finder, nhấp vào thiết bị → Serial Number (nhấp để hiển thị UDID)
-   **Android:** Chạy `adb devices` trong terminal

</Option>
### `appPath` {#apppath}

<Option type="string" required="Không">

Đường dẫn đến tệp ứng dụng để cài đặt và khởi chạy.

**Định dạng được hỗ trợ:**
-   iOS Simulator: thư mục `.app`
-   Thiết bị iOS thật: tệp `.ipa`
-   Android: tệp `.apk`

Phải cung cấp `appPath`, hoặc `noReset: true` để kết nối với một ứng dụng đang chạy.

</Option>
### `app` {#app}

<Option type="string" required="Không">

URL ứng dụng của nhà cung cấp đám mây (`bs://...` cho BrowserStack, `storage:filename=` cho Sauce Labs, `lt://...` cho TestMu, app_url của TestingBot, `cloud:<name>` cho Digital.ai) hoặc `customId`. Được sử dụng thay cho `appPath` trong các phiên di động trên đám mây.

</Option>
### `appWaitActivity` {#appwaitactivity}

<Option type="string" required="Không (Chỉ Android)">

Activity cần chờ khi khởi chạy ứng dụng. Nếu không được chỉ định, activity chính/launcher của ứng dụng sẽ được sử dụng.

**Ví dụ:** `"com.example.app.MainActivity"`

</Option>
### Tùy chọn trạng thái phiên {#session-state-options}

#### `noReset` {#noreset}

<Option type="boolean" required="Không">

Giữ nguyên trạng thái ứng dụng giữa các phiên. Khi `true`:
-   Dữ liệu ứng dụng được giữ nguyên (trạng thái đăng nhập, tùy chọn, v.v.)
-   Phiên sẽ **tách ra (detach)** thay vì đóng (giữ ứng dụng tiếp tục chạy)
-   Có thể sử dụng mà không cần `appPath` để kết nối với một ứng dụng đang chạy

</Option>
#### `fullReset` {#fullreset}

<Option type="boolean" required="Không">

Đặt lại hoàn toàn ứng dụng trước phiên:
-   iOS: Gỡ cài đặt và cài đặt lại ứng dụng
-   Android: Xóa dữ liệu và bộ nhớ đệm của ứng dụng

Đặt `fullReset: false` cùng với `noReset: true` để giữ nguyên hoàn toàn trạng thái ứng dụng.

</Option>
### Thời gian chờ phiên {#session-timeout}

#### `newCommandTimeout` {#newcommandtimeout}

<Option type="number" default="300" required="Không">

Thời gian (tính bằng giây) Appium sẽ chờ lệnh mới trước khi kết thúc phiên. Tăng giá trị này cho các phiên gỡ lỗi dài hơn.

</Option>
### Xử lý tự động {#automatic-handling}

#### `autoGrantPermissions` {#autograntpermissions}

<Option type="boolean" default="true" required="Không">

Tự động cấp quyền cho ứng dụng khi cài đặt/khởi chạy (camera, micro, vị trí, v.v.).

:::note Chỉ Android
Tùy chọn này chủ yếu ảnh hưởng đến Android. Quyền trên iOS phải được xử lý theo cách khác do các hạn chế của hệ thống.
:::

</Option>
#### `autoAcceptAlerts` {#autoacceptalerts}

<Option type="boolean" default="true" required="Không">

Tự động chấp nhận các cảnh báo hệ thống (hộp thoại) trong quá trình tự động hóa ("Cho phép thông báo?", v.v.).

</Option>
#### `autoDismissAlerts` {#autodismissalerts}

<Option type="boolean" default="false" required="Không">

Bỏ qua các cảnh báo hệ thống thay vì chấp nhận chúng. Được ưu tiên hơn `autoAcceptAlerts` khi `true`.

</Option>
### Kết nối máy chủ Appium {#appium-server-connection}

Ghi đè kết nối máy chủ Appium cho từng phiên bằng `appiumConfig`:

```js
start_session({
  platform: "ios",
  deviceName: "iPhone 16",
  appPath: "/path/to/app.app",
  appiumConfig: { host: "192.168.1.100", port: 4724, path: "/wd/hub" }
})
```

#### `appiumConfig` {#appiumconfig}

<Option type={`{ host?: string; port?: number; path?: string; protocol?: string }`} required="Không">

Kết nối máy chủ Appium. Mặc định sử dụng các biến môi trường `APPIUM_*`, hoặc `{ host: "127.0.0.1", port: 4723, path: "/" }` khi chúng chưa được đặt.

</Option>
## Tùy chọn phiên Electron {#electron-session-options}

Các tùy chọn cho phiên `platform: "electron"`. Electron chỉ chạy cục bộ (`provider: "local"`), và máy chủ quản lý vòng đời của nó: không thể gắn vào phiên Electron, và `close_session` không thể tách chúng ra.

Chỉ định ứng dụng cho phiên bằng `electronRootDir`, hoặc bằng `capabilities` chứa `wdio:electronServiceOptions` với `appBinaryPath` hoặc `appEntryPoint`.

### `electronRootDir` {#electronrootdir}

<Option type="string" required="Có điều kiện">

Thư mục gốc của dự án dùng để tìm cấu hình Electron Builder hoặc Forge. Bắt buộc trừ khi `capabilities` đặt `wdio:electronServiceOptions` với `appBinaryPath` hoặc `appEntryPoint`.

</Option>
### `electronDeeplinkScheme` {#electrondeeplinkscheme}

<Option type="string" required="Không">

URI scheme không có dấu hai chấm (ví dụ `myapp`) mà `trigger_electron_deeplink` sử dụng. Được lưu ở dạng chữ thường.

</Option>
## Tùy chọn nhà cung cấp đám mây {#cloud-provider-options}

### Thông tin xác thực {#credentials}

Mỗi nhà cung cấp đám mây yêu cầu các biến môi trường riêng:

| Nhà cung cấp | Biến tên người dùng          | Biến khóa truy cập        |
| ------------ | ---------------------------- | ------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (host) | `DIGITALAI_ACCESS_KEY`    |

Đặt các biến này trước khi khởi động máy chủ MCP.

### `region` {#region}

<Option type={`"us-west-1" | "eu-central-1" | "apac-southeast-1"`} default={`"eu-central-1"`} required="Không">

Khu vực trung tâm dữ liệu của Sauce Labs. Bị bỏ qua đối với các nhà cung cấp khác.

</Option>
### `tunnel` {#tunnel}

<Option type={`boolean | "external"`} default="false" required="Không">

Bật định tuyến tunnel cục bộ cho các phiên của nhà cung cấp đám mây (truy cập localhost, môi trường staging, dịch vụ nội bộ). Chỉ BrowserStack, Sauce Labs, TestMu và TestingBot khởi động tunnel; Digital.ai không hỗ trợ tunnel, vì vậy cờ này không có tác dụng ở đó.

-   `true` — Tự động khởi động tunnel trước phiên và dừng nó khi đóng
-   `"external"` — Tunnel đã chạy bên ngoài; chỉ đặt các cờ phù hợp với nhà cung cấp

Trước khi sử dụng `true`, hãy đọc tài nguyên local-binary của nhà cung cấp (`wdio://browserstack/local-binary`, `wdio://saucelabs/local-binary`, `wdio://testmu/local-binary` hoặc `wdio://testingbot/local-binary`) để biết hướng dẫn thiết lập cụ thể cho hệ điều hành và kiến trúc của bạn.

</Option>
### `tunnelName` {#tunnelname}

<Option type="string" required="Không">

Tên định danh tunnel. Bắt buộc khi `tunnel: "external"` để khớp với tunnel đang chạy. Khi `tunnel: true`, một tên duy nhất sẽ được tự động tạo nếu không được cung cấp.

</Option>
### `reporting` {#reporting}

<Option type={`{ project?: string; build?: string; session?: string }`} required="Không">

Nhãn phiên của nhà cung cấp đám mây hiển thị trong bảng điều khiển của nhà cung cấp. Hoạt động giống nhau trên BrowserStack, Sauce Labs, TestMu và TestingBot. Digital.ai sử dụng nhãn session, hoặc nhãn project khi không có nhãn session, làm tên bài kiểm thử; `build` không được gửi.

</Option>
### `trace` {#trace}

<Option type="boolean" default="false" required="Không">

Bật ghi trace. Khi phiên đóng, hoặc khi một lệnh `start_session` sau đó thay thế nó, máy chủ sẽ ghi một tệp zip tương thích với Playwright vào `.trace/` trong thư mục làm việc, có tên `<timestamp>-<id8>.zip`. `<timestamp>` là thời gian ISO với `:` và `.` được thay bằng `-`, và `<id8>` là tám ký tự đầu tiên của ID phiên. Xem [Xem trace](#viewing-traces).

</Option>
## Tùy chọn phát hiện phần tử {#element-detection-options}

Các tùy chọn cho công cụ `get_elements`.

### `inViewportOnly` {#inviewportonly}

<Option type="boolean" default="false" required="Không">

Chỉ trả về các phần tử hiển thị trong viewport hiện tại. Đặt thành `true` để giảm kết quả trên các trang dài.

</Option>
### `includeContainers` {#includecontainers}

<Option type="boolean" default="false" required="Không">

Bao gồm các phần tử container/bố cục trong kết quả:

**Container Android:** `ViewGroup`, `FrameLayout`, `LinearLayout`, `RelativeLayout`, `ConstraintLayout`, `ScrollView`, `RecyclerView`

**Container iOS:** `View`, `StackView`, `CollectionView`, `ScrollView`, `TableView`

</Option>
### `includeBounds` {#includebounds}

<Option type="boolean" default="false" required="Không">

Bao gồm tọa độ hộp giới hạn của phần tử (x, y, width, height) trong phản hồi.

</Option>
### Phân trang {#pagination}

#### `limit` {#limit}

<Option type="number" default="0 (không giới hạn)" required="Không">

Số lượng phần tử tối đa cần trả về.

</Option>
#### `offset` {#offset}

<Option type="number" default="0" required="Không">

Số lượng phần tử cần bỏ qua trước khi trả về kết quả.

**Ví dụ:** Lấy các phần tử 21–40:
```text
Get elements with limit 20 and offset 20
```

</Option>
## Tùy chọn cây trợ năng {#accessibility-tree-options}

Các tùy chọn cho công cụ `get_accessibility_tree`, chỉ được liệt kê cho phiên Electron. Trình duyệt sử dụng `snapshot`.

### `limit` {#limit-1}

<Option type="number" default="0 (không giới hạn)" required="Không">

Số lượng nút tối đa cần trả về.

</Option>
### `offset` {#offset-1}

<Option type="number" default="0" required="Không">

Số lượng nút cần bỏ qua để phân trang.

</Option>
### `roles` {#roles}

<Option type="string[]" default="Tất cả vai trò" required="Không">

Lọc theo các vai trò trợ năng cụ thể.

**Các vai trò phổ biến:** `button`, `link`, `textbox`, `checkbox`, `radio`, `heading`, `img`, `listitem`

**Ví dụ:** Chỉ lấy nút và liên kết:
```text
Get accessibility tree filtered to button and link roles
```

</Option>
## Ảnh chụp màn hình {#screenshot}

Công cụ `get_screenshot` không nhận tham số nào. Ảnh chụp màn hình được xử lý tự động:

| Tối ưu hóa           | Giá trị  | Mô tả                                             |
| -------------------- | -------- | ------------------------------------------------- |
| Kích thước tối đa    | 2000px   | Ảnh lớn hơn 2000px sẽ được thu nhỏ                |
| Dung lượng tối đa    | 1MB      | Ảnh được nén để giữ dưới 1MB                      |
| Định dạng            | PNG/JPEG | PNG với mức nén tối đa; JPEG nếu cần để giảm dung lượng |

## Xem trace {#viewing-traces}

`wdio-show-trace` là một bin của gói `@wdio/mcp`. Nó phục vụ một tệp zip trace trên một cổng cục bộ và mở tệp đó trong trình xem trace tại [player.vibium.dev](https://player.vibium.dev).

```sh
# Newest zip in ./.trace
npx -p @wdio/mcp wdio-show-trace

# A specific zip
npx -p @wdio/mcp wdio-show-trace path/to/trace.zip
```

Nếu không có đường dẫn, nó sẽ mở tệp `.zip` mới nhất trong `./.trace` theo thời gian sửa đổi. Nhấn Ctrl+C để dừng máy chủ.

## Hành vi phiên {#session-behavior}

### Các loại phiên {#session-types}

| Loại       | Mô tả                  | Tự động tách                               |
| ---------- | ---------------------- | ------------------------------------------ |
| `browser`  | Phiên trình duyệt      | Không                                      |
| `electron` | Phiên ứng dụng Electron | Không                                     |
| `ios`      | Phiên ứng dụng iOS     | Có (nếu `noReset: true` hoặc không có `appPath`) |
| `android`  | Phiên ứng dụng Android | Có (nếu `noReset: true` hoặc không có `appPath`) |

### Phiên có tên {#named-sessions}

Máy chủ có thể chạy nhiều phiên cùng lúc. Mỗi phiên có một ID phiên và cũng có thể có một tên.

-   Đặt `name` cho phiên trong `start_session` hoặc `attach_session`. Tên phải là duy nhất giữa các phiên đang hoạt động.
-   `onExisting: "close"` (mặc định) thay thế phiên đang hoạt động. `onExisting: "keep"` giữ các phiên hiện có tiếp tục chạy. Một phiên được giữ sẽ không trở thành phiên mặc định khi đã có một phiên mặc định, vì vậy hãy nhắm đến nó bằng tên.
-   Truyền `session` (tên hoặc ID phiên) vào bất kỳ công cụ nào để nhắm đến phiên đó. Nếu không có, công cụ sẽ hoạt động trên phiên mặc định.
-   Kết quả từ một lệnh gọi có chỉ định phiên, hoặc từ bất kỳ lệnh gọi nào khi có nhiều hơn một phiên đang hoạt động, bắt đầu bằng `[session: <name> (<id8>)]`. Các phiên không có tên hiển thị `[session: <id8>]`.
-   Một công cụ không áp dụng cho nền tảng của phiên sẽ trả về lỗi cho phiên đó.
-   Tên chỉ tồn tại khi tiến trình máy chủ đang chạy.

```js
start_session({ name: "shop", platform: "browser", browser: "chrome", navigationUrl: "https://example.com" })
start_session({ name: "admin", onExisting: "keep", platform: "browser", browser: "firefox" })
snapshot({ session: "admin" })
```

### Tách so với Đóng {#detach-vs-close}

| Hành động       | `detach: false` (Đóng)              | `detach: true` (Tách)                                |
| --------------- | ----------------------------------- | ---------------------------------------------------- |
| Trình duyệt     | Đóng hoàn toàn trình duyệt          | Giữ trình duyệt chạy, ngắt kết nối WebDriver         |
| Ứng dụng di động | Kết thúc ứng dụng                  | Giữ ứng dụng chạy ở trạng thái hiện tại              |
| Trường hợp sử dụng | Khởi đầu sạch cho phiên tiếp theo | Giữ nguyên trạng thái, kiểm tra thủ công            |

## Cân nhắc về hiệu suất {#performance-considerations}

### Tự động hóa trình duyệt {#browser-automation}

-   **Chế độ headless** nhanh hơn nhưng không hiển thị các phần tử trực quan
-   **Kích thước cửa sổ nhỏ hơn** giúp giảm thời gian chụp ảnh màn hình
-   **Phát hiện phần tử** được tối ưu hóa với một lần thực thi script duy nhất
-   **Tối ưu hóa ảnh chụp màn hình** giữ ảnh dưới 1MB để xử lý hiệu quả

### Tự động hóa di động {#mobile-automation}

-   **Phân tích XML page source** chỉ sử dụng 2 lệnh gọi HTTP (so với hơn 600 cho các truy vấn phần tử truyền thống)
-   **Selector Accessibility ID** nhanh nhất và đáng tin cậy nhất
-   **Selector XPath** chậm nhất; chỉ sử dụng như phương án cuối cùng
-   **Phân trang** (`limit` và `offset`) giảm lượng token sử dụng cho các màn hình có nhiều phần tử

### Mẹo sử dụng token {#token-usage-tips}

| Cài đặt                    | Tác động                                            |
| -------------------------- | --------------------------------------------------- |
| `inViewportOnly: true`     | Lọc các phần tử ngoài màn hình, giảm kích thước phản hồi |
| `includeContainers: false` | Loại trừ các phần tử bố cục (ViewGroup, v.v.)       |
| `includeBounds: false`     | Bỏ qua dữ liệu x/y/width/height                     |
| `limit` với phân trang     | Xử lý các phần tử theo lô thay vì tất cả cùng lúc   |

## Thiết lập máy chủ Appium {#appium-server-setup}

Trước khi sử dụng tự động hóa di động, hãy đảm bảo Appium được cấu hình đúng cách.

### Thiết lập cơ bản {#basic-setup}

```sh
# Cài đặt Appium toàn cục
npm install -g appium

# Cài đặt các driver
appium driver install xcuitest    # iOS
appium driver install uiautomator2  # Android

# Khởi động máy chủ
appium
```

### Cấu hình máy chủ tùy chỉnh {#custom-server-configuration}

```sh
# Khởi động với host và port tùy chỉnh
appium --address 0.0.0.0 --port 4724

# Khởi động với ghi log
appium --log-level debug

# Khởi động với base path cụ thể
appium --base-path /wd/hub
```

### Xác minh cài đặt {#verify-installation}

```sh
# Kiểm tra các driver đã cài đặt
appium driver list --installed

# Kiểm tra phiên bản Appium
appium --version

# Kiểm tra kết nối
curl http://localhost:4723/status
```

## Khắc phục sự cố cấu hình {#troubleshooting-configuration}

### Máy chủ MCP không khởi động {#mcp-server-not-starting}

1. Xác minh npm/npx đã được cài đặt: `npm --version`
2. Thử chạy thủ công: `npx @wdio/mcp`
3. Kiểm tra log của harness để tìm lỗi

### Sự cố kết nối Appium {#appium-connection-issues}

1. Xác minh Appium đang chạy: `curl http://localhost:4723/status`
2. Kiểm tra `appiumConfig` trong `start_session` khớp với cài đặt máy chủ Appium
3. Đảm bảo tường lửa cho phép kết nối trên cổng Appium

### Phiên không khởi động {#session-wont-start}

1. **Trình duyệt:** Đảm bảo trình duyệt đích đã được cài đặt
2. **iOS:** Xác minh Xcode và các simulator có sẵn
3. **Android:** Kiểm tra `ANDROID_HOME` và emulator đang chạy
4. Xem lại log máy chủ Appium để biết thông báo lỗi chi tiết

### Hết thời gian chờ phiên {#session-timeouts}

Nếu các phiên bị hết thời gian chờ trong quá trình gỡ lỗi:
1. Tăng `newCommandTimeout` khi khởi động phiên
2. Sử dụng `noReset: true` để giữ nguyên trạng thái giữa các phiên
3. Sử dụng `detach: true` khi đóng để giữ ứng dụng tiếp tục chạy