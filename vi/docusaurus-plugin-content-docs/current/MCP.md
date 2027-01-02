---
id: mcp
title: MCP (Model Context Protocol)
description: "Cho phép các trợ lý AI tự động hóa trình duyệt và ứng dụng di động thông qua máy chủ WebdriverIO MCP, bao gồm cài đặt, cách sử dụng với Claude và các công cụ có sẵn."
---

## Nó có thể làm gì? {#what-can-it-do}

WebdriverIO MCP là một **máy chủ Model Context Protocol (MCP)** cho phép các trợ lý AI tự động hóa và tương tác với trình duyệt web và ứng dụng di động.

### Tại sao chọn WebdriverIO MCP? {#why-webdriverio-mcp}

-   **Ưu tiên di động**: Không giống các máy chủ MCP chỉ dành cho trình duyệt, WebdriverIO MCP hỗ trợ tự động hóa ứng dụng native iOS và Android thông qua Appium
-   **Selector đa nền tảng**: Cơ chế phát hiện phần tử thông minh tự động tạo ra nhiều chiến lược định vị (accessibility ID, XPath, UiAutomator, iOS predicates)
-   **Hệ sinh thái WebdriverIO**: Được xây dựng trên framework WebdriverIO đã được kiểm chứng qua thực tế, cùng hệ sinh thái phong phú gồm các service và reporter

Nó cung cấp một giao diện thống nhất cho:

-   🖥️ **Trình duyệt Desktop** (Chrome, Firefox, Edge, Safari, có giao diện hoặc headless)
-   **Ứng dụng Electron** (tự động hóa renderer, script cho main process và deeplink)
-   📱 **Ứng dụng di động Native** (iOS Simulator / Android Emulator / Thiết bị thật thông qua Appium)
-   📳 **Ứng dụng di động Hybrid** (Chuyển đổi ngữ cảnh Native + WebView thông qua Appium)
-   ☁️ **Thiết bị đám mây** (Các đám mây thiết bị thật và trình duyệt của BrowserStack, Sauce Labs, TestMu, TestingBot và Digital.ai)

thông qua package [`@wdio/mcp`](https://www.npmjs.com/package/@wdio/mcp).

Điều này cho phép các trợ lý AI:

-   **Khởi chạy và điều khiển trình duyệt** với kích thước tùy chỉnh, chế độ headless và điều hướng ban đầu tùy chọn
-   **Điều hướng trang web** và tương tác với các phần tử (nhấp, nhập liệu, cuộn)
-   **Phân tích nội dung trang** thông qua cây accessibility và phát hiện phần tử hiển thị, có hỗ trợ phân trang
-   **Chụp ảnh màn hình** được tối ưu hóa tự động (thay đổi kích thước, nén tối đa 1MB)
-   **Quản lý cookie** để xử lý phiên
-   **Điều khiển thiết bị di động** bao gồm các cử chỉ (chạm, vuốt, kéo và thả)
-   **Chuyển đổi ngữ cảnh** trong ứng dụng hybrid giữa native và webview
-   **Thực thi script** - JavaScript trong trình duyệt, lệnh Appium mobile trên thiết bị
-   **Xử lý các tính năng thiết bị** như xoay màn hình, bàn phím, vị trí địa lý
-   và nhiều hơn nữa, xem các tùy chọn [Công cụ](./mcp/tools) và [Cấu hình](./mcp/configuration)

:::info

LƯU Ý Đối với ứng dụng di động
Tự động hóa di động yêu cầu một máy chủ Appium đang chạy với các driver phù hợp đã được cài đặt. Xem [Điều kiện tiên quyết](#prerequisites) để biết hướng dẫn thiết lập.

:::

## Cài đặt {#installation}

Cách dễ nhất để sử dụng `@wdio/mcp` là thông qua npx mà không cần cài đặt cục bộ:

```sh
npx @wdio/mcp
```

Hoặc cài đặt toàn cục:

```sh
npm install -g @wdio/mcp
```

## Sử dụng với Claude {#usage-with-claude}

Để sử dụng WebdriverIO MCP với Claude, hãy chỉnh sửa tệp cấu hình:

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

Sau khi thêm cấu hình, hãy khởi động lại harness của bạn. Các công cụ WebdriverIO MCP sẽ sẵn sàng cho các tác vụ tự động hóa trình duyệt và di động.

### Sử dụng với Claude Code {#usage-with-claude-code}

Claude Code tự động phát hiện các máy chủ MCP. Bạn có thể cấu hình nó trong `.claude/settings.json` hoặc `.mcp.json` của dự án.

Hoặc thêm nó vào .claude.json ở phạm vi toàn cục bằng cách thực thi:
```bash
claude mcp add --transport stdio wdio-mcp -- npx -y @wdio/mcp
```
Xác minh bằng cách chạy lệnh `/mcp` bên trong claude code.

## Ví dụ bắt đầu nhanh {#quick-start-examples}

### Tự động hóa trình duyệt {#browser-automation}

Yêu cầu Claude tự động hóa các tác vụ trình duyệt:

```
"Open Chrome and navigate to https://webdriver.io"
"Click the 'Get Started' button"
"Take a screenshot of the page"
"Find all visible links on the page"
```

### Tự động hóa ứng dụng di động {#mobile-app-automation}

Yêu cầu Claude tự động hóa ứng dụng di động:

```
"Start my iOS app on the iPhone 15 simulator"
"Tap the login button"
"Swipe up to scroll down"
"Take a screenshot of the current screen"
```

## Khả năng {#capabilities}

### Tự động hóa trình duyệt {#browser-automation-1}

| Tính năng | Mô tả |
|---------|-------------|
| **Quản lý phiên** | Khởi chạy Chrome, Firefox, Edge hoặc Safari ở chế độ có giao diện/headless với kích thước tùy chỉnh; gắn vào một phiên bản Chrome hiện có thông qua CDP |
| **Điều hướng** | Điều hướng đến URL; quản lý nhiều tab |
| **Tương tác phần tử** | Nhấp vào phần tử, nhập văn bản, tìm phần tử bằng nhiều loại selector |
| **Phân tích trang** | Lấy các phần tử có thể tương tác (có phân trang), cây accessibility (có lọc theo role) |
| **Ảnh chụp màn hình** | Chụp ảnh màn hình (tự động tối ưu hóa tối đa 1MB) |
| **Cuộn** | Cuộn lên/xuống với số pixel có thể cấu hình |
| **Quản lý cookie** | Lấy, đặt và xóa cookie |
| **Giả lập thiết bị** | Giả lập viewport di động/máy tính bảng trong trình duyệt (yêu cầu BiDi) |
| **Thực thi script** | Thực thi JavaScript tùy chỉnh trong ngữ cảnh trình duyệt |

### Tự động hóa Electron {#electron-automation}

| Tính năng | Mô tả |
|---------|-------------|
| **Quản lý phiên** | Khởi động ứng dụng Electron với `platform: "electron"`; scheme deeplink và thư mục gốc dự án được đặt khi khởi động |
| **Tự động hóa Renderer** | Tự động hóa giao diện renderer của ứng dụng |
| **Script Main-Process** | Chạy JavaScript có quyền truy cập vào các API Electron trong main process |
| **Deeplink** | Kích hoạt deeplink thông qua ứng dụng đang chạy |
| **Mocking** | Mock các hàm API Electron (yêu cầu `enable_tools` cho nhóm `mocks`) |

### Tự động hóa ứng dụng di động (iOS/Android) {#mobile-app-automation-iosandroid}

| Tính năng | Mô tả |
|---------|-------------|
| **Quản lý phiên** | Khởi chạy ứng dụng trên simulator, emulator hoặc thiết bị thật |
| **Cử chỉ chạm** | Chạm (phần tử hoặc tọa độ), vuốt, kéo và thả |
| **Phát hiện phần tử** | Phát hiện phần tử thông minh với nhiều chiến lược định vị và phân trang |
| **Vòng đời ứng dụng** | Lấy trạng thái ứng dụng (foreground, background, không chạy, chưa cài đặt) |
| **Chuyển đổi ngữ cảnh** | Chuyển đổi giữa ngữ cảnh native và webview trong ứng dụng hybrid |
| **Điều khiển thiết bị** | Xoay thiết bị, điều khiển bàn phím, ghi đè GPS |
| **Quyền** | Tự động xử lý quyền và cảnh báo |
| **Thực thi script** | Thực thi các lệnh Appium mobile (pressKey, deepLink, shell, v.v.) |

### Nhà cung cấp đám mây {#cloud-providers}

| Tính năng | Mô tả |
|---------|-------------|
| **Phiên trình duyệt** | Chạy phiên trình duyệt trên BrowserStack, Sauce Labs, TestMu, TestingBot hoặc Digital.ai (Windows, macOS, Linux) |
| **Phiên di động** | Chạy phiên ứng dụng trên thiết bị thật qua BrowserStack, Sauce Labs, TestMu, TestingBot hoặc Digital.ai |
| **Quản lý ứng dụng** | Tải lên tệp `.apk`/`.ipa`; liệt kê các ứng dụng đã tải lên trước đó trên cả năm nhà cung cấp |
| **Local Tunnel** | Tự động quản lý các tệp nhị phân tunnel riêng của từng nhà cung cấp để truy cập localhost |
| **Báo cáo** | Gắn nhãn phiên với các nhãn project/build/session (hoạt động giống hệt nhau trên tất cả nhà cung cấp) |

## Điều kiện tiên quyết {#prerequisites}

### Tự động hóa trình duyệt {#browser-automation-2}

-   **Chrome, Firefox, Edge hoặc Safari** phải được cài đặt
-   WebdriverIO xử lý việc quản lý driver tự động

### Tự động hóa di động {#mobile-automation}

#### iOS {#ios}

1. **Cài đặt Xcode** từ Mac App Store
2. **Cài đặt Xcode Command Line Tools**:
   ```sh
   xcode-select --install
   ```
3. **Cài đặt Appium**:
   ```sh
   npm install -g appium
   ```
4. **Cài đặt driver XCUITest**:
   ```sh
   appium driver install xcuitest
   ```
5. **Khởi động máy chủ Appium**:
   ```sh
   appium
   ```
6. **Đối với Simulator**: Mở Xcode → Window → Devices and Simulators để tạo/quản lý simulator
7. **Đối với thiết bị thật**: Bạn sẽ cần UDID của thiết bị (mã định danh duy nhất gồm 40 ký tự)

#### Android {#android}

1. **Cài đặt Android Studio** và thiết lập Android SDK
2. **Đặt biến môi trường**:
   ```sh
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```
3. **Cài đặt Appium**:
   ```sh
   npm install -g appium
   ```
4. **Cài đặt driver UiAutomator2**:
   ```sh
   appium driver install uiautomator2
   ```
5. **Khởi động máy chủ Appium**:
   ```sh
   appium
   ```
6. **Tạo emulator** thông qua Android Studio → Virtual Device Manager
7. **Khởi động emulator** trước khi chạy test

## Kiến trúc {#architecture}

### Cách hoạt động {#how-it-works}

WebdriverIO MCP đóng vai trò cầu nối giữa các trợ lý AI và tự động hóa trình duyệt/di động:

```
┌─────────────────┐     MCP Protocol      ┌─────────────────┐
│  Claude Desktop │ ◄──────────────────►  │    @wdio/mcp    │
│  or Claude Code │   (stdio or HTTP)     │     Server      │
└─────────────────┘                       └────────┬────────┘
                                                   │
                                             WebDriverIO API
                                                   │
                    ┌──────────────────────────────┼──────────────────────────────┐
                    │                              │                              │
            ┌───────▼───────┐             ┌───────▼───────┐             ┌───────▼───────┐
            │    Browser    │             │    Appium     │             │   Cloud        │
            │ (local/CDP)   │             │  (iOS/Android)│             │   Providers    │
            └───────────────┘             └───────────────┘             └───────────────┘
```

### Quản lý phiên {#session-management}

-   **Đa phiên có tên**: đặt `name` cho một phiên trong `start_session` hoặc `attach_session`, và nó sẽ chạy song song với các phiên khác khi được khởi động với `onExisting: "keep"`. Nếu không có `keep`, phiên mới sẽ thay thế phiên đang hoạt động
-   **Chỉ định mục tiêu**: mọi công cụ ngoại trừ các công cụ không cần phiên (`start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs`, `enable_tools`) đều nhận tham số `session` với tên hoặc ID của phiên. Nếu không có tham số này, công cụ sẽ sử dụng phiên mặc định. Kết quả được thêm tiền tố `[session: name (id8)]` khi một mục tiêu được truyền vào hoặc khi có nhiều hơn một phiên đang hoạt động
-   **Trạng thái phiên** được duy trì toàn cục qua các lần gọi công cụ
-   **Tự động tách**: Các phiên có trạng thái được bảo toàn (`noReset: true`) sẽ tự động tách khi đóng

### Phát hiện phần tử {#element-detection}

#### Trình duyệt (Web) {#browser-web}

-   Sử dụng một script trình duyệt được tối ưu hóa để tìm tất cả các phần tử hiển thị và có thể tương tác
-   Trả về các phần tử kèm CSS selector, ID, class và thông tin ARIA
-   Hỗ trợ lọc theo viewport và phân trang

#### Di động (Ứng dụng Native) {#mobile-native-apps}

-   Sử dụng phân tích cú pháp XML page source hiệu quả (2 lệnh gọi HTTP so với hơn 600 đối với truy vấn truyền thống)
-   Phân loại phần tử theo nền tảng cho Android và iOS
-   Tạo nhiều chiến lược định vị cho mỗi phần tử:
    -   Accessibility ID (đa nền tảng, ổn định nhất)
    -   Resource ID / Thuộc tính Name
    -   Khớp Text / Label
    -   XPath (đầy đủ và rút gọn)
    -   UiAutomator (Android) / Predicates (iOS)

## Cú pháp Selector {#selector-syntax}

Máy chủ MCP hỗ trợ nhiều chiến lược selector. Xem [Selectors](./mcp/selectors) để biết tài liệu chi tiết.

### Web (CSS/XPath) {#web-cssxpath}

```
# CSS Selectors
button.my-class
#element-id
[data-testid="login"]

# XPath
//button[@class='submit']
//a[contains(text(), 'Click')]

# Text Selectors (WebdriverIO specific)
button=Exact Button Text
a*=Partial Link Text
```

### Di động (Đa nền tảng) {#mobile-cross-platform}

```
# Accessibility ID (recommended - works on iOS & Android)
~loginButton

# Android UiAutomator
android=new UiSelector().text("Login")

# iOS Predicate String
-ios predicate string:label == "Login"

# iOS Class Chain
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# XPath (works on both platforms)
//android.widget.Button[@text="Login"]
//XCUIElementTypeButton[@label="Login"]
```

## Các công cụ có sẵn {#available-tools}

Máy chủ MCP cung cấp 42 công cụ cho tự động hóa trình duyệt, Electron và di động. Xem [Công cụ](./mcp/tools) để có tài liệu tham khảo đầy đủ, bao gồm những công cụ nào bị ẩn cho đến khi một nhóm được bật bằng `enable_tools` (xem [Hiển thị công cụ](./mcp/tools#tool-visibility)).

### Quy trình làm việc được khuyến nghị {#recommended-workflow}

1. Tạo một `snapshot` để đọc trang. Các ref của nó, chẳng hạn như `e12`, là những gì các công cụ khác chấp nhận làm selector.
2. Thao tác trên các ref đó bằng `click_element`, `set_value` hoặc `select_option`.
3. Đối với nhiều bước liên tiếp, chẳng hạn như điền form rồi gửi đi, hãy gửi một lệnh gọi `perform_actions` duy nhất thay vì một lệnh gọi cho mỗi bước.

Các ref từ kết quả mới nhất vẫn hợp lệ cho đến khi trang thay đổi. Sau đó, hãy tạo một snapshot mới.

| Công cụ | Nền tảng | Mô tả |
|------|----------|-------------|
| `start_session` | all | Khởi động phiên trình duyệt, Electron hoặc di động (cục bộ hoặc nhà cung cấp đám mây) |
| `attach_session` | all | Gắn vào một phiên WebDriver hoặc Appium hiện có theo ID hoặc tên (nhóm `attach`) |
| `close_session` | all | Đóng hoặc tách khỏi một phiên |
| `launch_chrome` | browser | Mở Chrome với remote debugging để gắn qua CDP (nhóm `attach`) |
| `navigate` | browser | Tải một URL trong tab hiện tại |
| `get_tabs` | browser | Liệt kê tất cả các tab đang mở |
| `switch_tab` | browser | Chuyển focus sang một tab theo handle hoặc chỉ số |
| `switch_frame` | browser | Chuyển vào một iframe theo selector, hoặc quay về cấp cao nhất |
| `scroll` | browser | Cuộn trang lên hoặc xuống |
| `click_element` | all | Nhấp vào một phần tử (ref hoặc selector) |
| `set_value` | all | Thay thế văn bản của một input (ref hoặc selector) |
| `select_option` | browser | Chọn một tùy chọn `<select>` theo văn bản của nó |
| `press_key` | browser | Nhấn một phím hoặc tổ hợp phím trong phần tử đang được focus |
| `perform_actions` | all | Chạy nhiều bước click, fill, select, check, uncheck hoặc press trong một lệnh gọi |
| `snapshot` | all | Cây accessibility kèm ref cho trang hoặc màn hình ứng dụng |
| `get_elements` | ios, android, electron | Lấy các phần tử có thể tương tác (có lọc + phân trang) (nhóm `elements`) |
| `get_accessibility_tree` | electron | Lấy cây accessibility (có lọc theo role) |
| `get_screenshot` | all | Chụp ảnh màn hình (tự động tối ưu hóa) |
| `get_cookies` | browser | Lấy tất cả cookie hoặc một cookie cụ thể (nhóm `cookies`) |
| `set_cookie` | browser | Đặt một cookie trình duyệt (nhóm `cookies`) |
| `delete_cookies` | browser | Xóa tất cả hoặc một cookie (nhóm `cookies`) |
| `emulate_device` | browser | Giả lập viewport thiết bị di động/máy tính bảng (nhóm `device`) |
| `set_geolocation` | all | Ghi đè tọa độ GPS của thiết bị (nhóm `device`) |
| `execute_script` | all | Chạy JavaScript (trình duyệt) hoặc lệnh Appium (di động) |
| `execute_electron_script` | electron | Chạy JavaScript trong main process của Electron |
| `trigger_electron_deeplink` | electron | Kích hoạt deeplink thông qua ứng dụng Electron đang chạy |
| `mock` | all | Mock các request trình duyệt hoặc API Electron (nhóm `mocks`) |
| `get_mock_calls` | all | Đọc các lệnh gọi đã được ghi lại của một mock (nhóm `mocks`) |
| `manage_mock` | all | Xóa, đặt lại hoặc khôi phục một mock (nhóm `mocks`) |
| `open_web_extension` | browser | Cài đặt một web extension và mở một trong các trang của nó (nhóm `extensions`) |
| `query_docs` | all | Tìm kiếm tài liệu WebdriverIO theo từ khóa |
| `tap_element` | mobile | Chạm vào một phần tử hoặc tọa độ màn hình |
| `swipe` | mobile | Cử chỉ vuốt theo một hướng |
| `drag_and_drop` | mobile | Kéo giữa các phần tử hoặc tọa độ |
| `get_contexts` | mobile | Liệt kê các ngữ cảnh native/webview có sẵn |
| `switch_context` | mobile | Chuyển đổi giữa ngữ cảnh native và webview |
| `rotate_device` | mobile | Xoay sang chế độ dọc hoặc ngang |
| `hide_keyboard` | mobile | Ẩn bàn phím ảo |
| `get_app_state` | mobile | Lấy trạng thái vòng đời ứng dụng |
| `list_apps` | cloud | Liệt kê các ứng dụng đã tải lên (BrowserStack, Sauce Labs, TestMu, TestingBot, Digital.ai) (nhóm `cloud-apps`) |
| `upload_app` | cloud | Tải lên một tệp `.apk`/`.ipa` lên nhà cung cấp đám mây (nhóm `cloud-apps`) |
| `enable_tools` | all | Hiển thị các công cụ ẩn của một hoặc nhiều nhóm |

## Tài nguyên MCP {#mcp-resources}

Ngoài các công cụ, máy chủ còn cung cấp trạng thái phiên trực tiếp dưới dạng tài nguyên MCP. Xem [Tài nguyên](./mcp/resources) để có tài liệu tham khảo đầy đủ.

| URI tài nguyên | Mô tả |
|-------------|-------------|
| `wdio://sessions` | Chỉ mục của tất cả các phiên |
| `wdio://session/current/elements` | Các phần tử có thể tương tác (nên ưu tiên hơn ảnh chụp màn hình) |
| `wdio://session/current/screenshot` | Ảnh chụp màn hình dạng base64 |
| `wdio://session/current/accessibility` | Cây accessibility |
| `wdio://session/current/cookies` | Cookie trình duyệt |
| `wdio://session/current/tabs` | Các tab trình duyệt đang mở |
| `wdio://session/current/contexts` | Các ngữ cảnh di động có sẵn |
| `wdio://session/current/context` | Ngữ cảnh di động đang hoạt động |
| `wdio://session/current/app-state/{bundleId}` | Trạng thái vòng đời ứng dụng di động |
| `wdio://session/current/geolocation` | Giá trị ghi đè GPS hiện tại |
| `wdio://session/current/logs` | Log phiên (console trình duyệt, logcat, crashlog) |
| `wdio://session/current/capabilities` | Capabilities WebDriver thô |
| `wdio://session/current/code` | Mã JS WebdriverIO được tạo |
| `wdio://session/current/steps` | Log các bước của phiên |
| `wdio://session/{sessionId}/code` | Mã JS được tạo cho phiên trước đó |
| `wdio://session/{sessionId}/steps` | Các bước của phiên trước đó |
| `wdio://browserstack/local-binary` | Hướng dẫn thiết lập BrowserStack Local |
| `wdio://saucelabs/local-binary` | Hướng dẫn thiết lập Sauce Connect Proxy |
| `wdio://testmu/local-binary` | Hướng dẫn thiết lập TestMu Tunnel |
| `wdio://testingbot/local-binary` | Hướng dẫn thiết lập TestingBot Tunnel |

## Xử lý tự động {#automatic-handling}

### Quyền {#permissions}

Theo mặc định, máy chủ MCP tự động cấp quyền cho ứng dụng (`autoGrantPermissions: true`), loại bỏ nhu cầu xử lý thủ công các hộp thoại cấp quyền trong quá trình tự động hóa.

### Cảnh báo hệ thống {#system-alerts}

Các cảnh báo hệ thống (như "Allow notifications?") được tự động chấp nhận theo mặc định (`autoAcceptAlerts: true`). Bạn có thể cấu hình để từ chối thay vào đó với `autoDismissAlerts: true`.

## Transport {#transport}

Theo mặc định, máy chủ chạy qua **stdio** (được khởi chạy như một tiến trình con bởi AI client). Đối với các client không hỗ trợ MCP dựa trên tiến trình con (llama.cpp, chế độ bảo mật của Codex), hãy sử dụng **HTTP transport**:

```bash
npx @wdio/mcp --http --port 3000
```

Xem [Transport](./mcp/transport) để biết đầy đủ các tùy chọn bao gồm `--allowedHosts` và `--allowedOrigins`.

## Tối ưu hóa hiệu suất {#performance-optimization}

Máy chủ MCP được tối ưu hóa để giao tiếp hiệu quả với trợ lý AI:

-   **Định dạng TOON**: Sử dụng Token-Oriented Object Notation để giảm thiểu lượng token sử dụng
-   **Phân tích XML**: Phát hiện phần tử di động sử dụng 2 lệnh gọi HTTP (so với hơn 600 theo cách truyền thống)
-   **Nén ảnh chụp màn hình**: Hình ảnh được tự động nén tối đa 1MB
-   **Lọc theo Viewport**: Chỉ trả về các phần tử hiển thị theo mặc định
-   **Phân trang**: Danh sách phần tử lớn có thể được phân trang để giảm kích thước phản hồi

## Xử lý lỗi {#error-handling}

Tất cả các công cụ đều được thiết kế với khả năng xử lý lỗi mạnh mẽ:

-   Lỗi được trả về dưới dạng nội dung văn bản (không bao giờ throw), duy trì sự ổn định của giao thức MCP
-   Thông báo lỗi mang tính mô tả giúp chẩn đoán sự cố
-   Trạng thái phiên được bảo toàn ngay cả khi các thao tác riêng lẻ thất bại

## Trường hợp sử dụng {#use-cases}

### Đảm bảo chất lượng {#quality-assurance}

-   Thực thi test case được hỗ trợ bởi AI
-   Kiểm thử hồi quy trực quan bằng ảnh chụp màn hình
-   Kiểm tra accessibility thông qua phân tích cây accessibility

### Web Scraping & Trích xuất dữ liệu {#web-scraping--data-extraction}

-   Điều hướng các luồng nhiều trang phức tạp
-   Trích xuất dữ liệu có cấu trúc từ nội dung động
-   Xử lý xác thực và quản lý phiên

### Kiểm thử ứng dụng di động {#mobile-app-testing}

-   Tự động hóa kiểm thử đa nền tảng (iOS + Android)
-   Xác thực luồng onboarding
-   Kiểm thử deep linking và điều hướng

### Kiểm thử tích hợp {#integration-testing}

-   Kiểm thử quy trình end-to-end
-   Xác minh tích hợp API + UI
-   Kiểm tra tính nhất quán đa nền tảng

## Khắc phục sự cố {#troubleshooting}

### Trình duyệt không khởi động {#browser-wont-start}

-   Đảm bảo trình duyệt mục tiêu đã được cài đặt
-   Kiểm tra xem không có tiến trình nào khác đang sử dụng cổng debug mặc định (9222)
-   Thử chế độ headless nếu gặp sự cố hiển thị

### Kết nối Appium thất bại {#appium-connection-failed}

-   Xác minh máy chủ Appium đang chạy (`appium`)
-   Kiểm tra host và port của Appium trong `appiumConfig`
-   Đảm bảo driver phù hợp đã được cài đặt (`appium driver list`)

### Sự cố iOS Simulator {#ios-simulator-issues}

-   Đảm bảo Xcode đã được cài đặt và cập nhật
-   Kiểm tra xem simulator có sẵn không (`xcrun simctl list devices`)
-   Đối với thiết bị thật, xác minh UDID là chính xác

### Sự cố Android Emulator {#android-emulator-issues}

-   Đảm bảo Android SDK được cấu hình đúng
-   Xác minh emulator đang chạy (`adb devices`)
-   Kiểm tra xem biến môi trường `ANDROID_HOME` đã được đặt chưa

## Tài nguyên {#resources}

-   [Tài liệu tham khảo công cụ](./mcp/tools) - Danh sách đầy đủ các công cụ có sẵn
-   [Tài liệu tham khảo tài nguyên](./mcp/resources) - Tài nguyên MCP cho trạng thái phiên trực tiếp
-   [Hướng dẫn Selector](./mcp/selectors) - Tài liệu cú pháp selector
-   [Cấu hình](./mcp/configuration) - Các tùy chọn cấu hình
-   [Transport](./mcp/transport) - Thiết lập HTTP transport
-   [Nhà cung cấp đám mây](./mcp/cloud-providers) - Tích hợp đám mây BrowserStack, Sauce Labs, TestMu và TestingBot
-   [FAQ](./mcp/faq) - Câu hỏi thường gặp
-   [GitHub Repository](https://github.com/webdriverio/mcp) - Mã nguồn và issue
-   [NPM Package](https://www.npmjs.com/package/@wdio/mcp) - Package trên npm
-   [Model Context Protocol](https://modelcontextprotocol.io/) - Đặc tả MCP