---
id: faq
title: Câu hỏi thường gặp
description: "Tìm câu trả lời cho các câu hỏi thường gặp về cài đặt, sử dụng và khắc phục sự cố máy chủ WebdriverIO MCP cho tự động hóa trình duyệt và thiết bị di động."
---

Các câu hỏi thường gặp về WebdriverIO MCP.

## Tổng quan {#general}

### MCP là gì? {#what-is-mcp}

MCP (Model Context Protocol) là một giao thức mở cho phép các trợ lý AI như Claude tương tác với các công cụ và dịch vụ bên ngoài. WebdriverIO MCP triển khai giao thức này để cung cấp khả năng tự động hóa trình duyệt và thiết bị di động cho Claude Desktop và Claude Code.

### Tôi có thể tự động hóa những gì với WebdriverIO MCP? {#what-can-i-automate-with-webdriverio-mcp}

Bạn có thể tự động hóa:
-   **Trình duyệt máy tính** (Chrome, Firefox, Edge, Safari) - điều hướng, nhấp chuột, nhập liệu, chụp màn hình
-   **Ứng dụng iOS** - trên trình giả lập (simulator) hoặc thiết bị thật
-   **Ứng dụng Android** - trên trình giả lập (emulator) hoặc thiết bị thật
-   **Ứng dụng lai (hybrid)** - chuyển đổi giữa ngữ cảnh native và web
-   **Thiết bị đám mây** - thông qua các đám mây thiết bị BrowserStack, Sauce Labs, TestMu, TestingBot và Digital.ai

### Tôi có cần viết code không? {#do-i-need-to-write-code}

Không! Đó chính là lợi ích chính của MCP. Bạn có thể mô tả điều mình muốn làm bằng ngôn ngữ tự nhiên, và Claude sẽ sử dụng các công cụ phù hợp để hoàn thành nhiệm vụ.

**Ví dụ về câu lệnh (prompt):**
-   "Open Chrome and navigate to webdriver.io"
-   "Click the Get Started button"
-   "Take a screenshot of the current page"
-   "Start my iOS app and log in as test user"

## Cài đặt & Thiết lập {#installation--setup}

### Làm thế nào để cài đặt WebdriverIO MCP? {#how-do-i-install-webdriverio-mcp}

Bạn không cần cài đặt riêng. Máy chủ MCP tự động chạy qua npx khi bạn cấu hình nó trong harness của mình. Thêm phần sau vào cấu hình của bạn:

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

### Tệp cấu hình Claude Desktop nằm ở đâu? {#where-is-the-claude-desktop-config-file}

-   **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
-   **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

### Tôi có cần Appium để tự động hóa trình duyệt không? {#do-i-need-appium-for-browser-automation}

Không. Tự động hóa trình duyệt chỉ yêu cầu trình duyệt mục tiêu đã được cài đặt. WebdriverIO tự động quản lý driver.

### Tôi có cần Appium để tự động hóa thiết bị di động không? {#do-i-need-appium-for-mobile-automation}

Có. Tự động hóa thiết bị di động yêu cầu:
1. Máy chủ Appium đang chạy (`npm install -g appium && appium`)
2. Đã cài đặt driver cho nền tảng (`appium driver install xcuitest` cho iOS, `appium driver install uiautomator2` cho Android)
3. Các công cụ phát triển phù hợp (Xcode cho iOS, Android SDK cho Android)

## Tự động hóa trình duyệt {#browser-automation}

### Những trình duyệt nào được hỗ trợ? {#which-browsers-are-supported}

Chrome, Firefox, Edge và Safari đều được hỗ trợ. Sử dụng tham số `browser` trong `start_session`:

```text
"Start a Firefox session"
"Start Chrome in headless mode"
```

### Tôi có thể chạy trình duyệt ở chế độ headless không? {#can-i-run-the-browser-in-headless-mode}

Có. Headless là chế độ mặc định (`headless: true`). Hãy yêu cầu Claude chạy ở chế độ có giao diện (headed) nếu bạn muốn nhìn thấy trình duyệt:

"Start Chrome in headed mode (not headless)"

### Tôi có thể đặt kích thước cửa sổ trình duyệt không? {#can-i-set-the-browser-window-size}

Có. Bạn có thể chỉ định kích thước khi khởi động trình duyệt:

"Start Chrome with a window size of 1920x1080"

Kích thước được hỗ trợ: rộng 400–3840 pixel, cao 400–2160 pixel. Mặc định là 1280×800.

### Tôi có thể khởi động trình duyệt và điều hướng trong một bước không? {#can-i-start-the-browser-and-navigate-in-one-step}

Có! Sử dụng tham số `navigationUrl`:

"Start Chrome and navigate to https://webdriver.io"

Cách này hiệu quả hơn so với việc khởi động trình duyệt rồi điều hướng riêng.

### Làm thế nào để chụp màn hình? {#how-do-i-take-screenshots}

Chỉ cần yêu cầu:

"Take a screenshot of the current page"

Ảnh chụp màn hình được tự động tối ưu hóa:
- Thu nhỏ về kích thước tối đa 2000px
- Nén xuống dung lượng tệp tối đa 1MB
- Định dạng: PNG hoặc JPEG (tự động chọn để có chất lượng tối ưu)

### Tôi có thể tương tác với iframe không? {#can-i-interact-with-iframes}

Có. Sử dụng công cụ `switch_frame` để chuyển vào một iframe bằng bộ chọn CSS hoặc XPath. Các công cụ sau đó sẽ hoạt động bên trong frame đã chuyển cho đến khi bạn chuyển lại. Bỏ qua bộ chọn để chuyển về frame cấp cao nhất. Iframe phải cùng nguồn gốc (same origin) với trang chính.

### Tôi có thể thực thi JavaScript tùy chỉnh không? {#can-i-execute-custom-javascript}

Có! Sử dụng công cụ `execute_script`:

"Execute script to get the page title"
"Execute script: return document.querySelectorAll('button').length"

### Tôi có thể gắn vào một phiên Chrome đang tồn tại không? {#can-i-attach-to-an-existing-chrome-session}

Có. Sử dụng `launch_chrome` trước (mở Chrome với chế độ gỡ lỗi từ xa), sau đó dùng `start_session` với `attach: true`.

"Launch Chrome with remote debugging, then attach to it"

### Tôi có thể làm việc với nhiều tab không? {#can-i-work-with-multiple-tabs}

Có. Sử dụng `get_tabs` để liệt kê các tab đang mở và `switch_tab` để chuyển sang một tab cụ thể:

"Get all open tabs"
"Switch to the tab at index 1"

## Tự động hóa thiết bị di động {#mobile-automation}

### Làm thế nào để bắt đầu một phiên iOS hoặc Android? {#how-do-i-start-an-ios-or-android-session}

Sử dụng `start_session` với nền tảng phù hợp:

"Start my iOS app located at /path/to/MyApp.app on the iPhone 15 simulator"

"Start my Android app at /path/to/app.apk on the Pixel 7 emulator"

Hoặc đối với ứng dụng đã được cài đặt:

"Start the app with noReset enabled on the iPhone 15 simulator"

### Tôi có thể kiểm thử trên thiết bị thật không? {#can-i-test-on-real-devices}

Có! Đối với thiết bị thật, bạn cần UDID của thiết bị:

-   **iOS:** Kết nối thiết bị, mở Finder, nhấp vào thiết bị, nhấp vào số sê-ri để hiển thị UDID
-   **Android:** Chạy `adb devices` trong terminal

Sau đó yêu cầu:

"Start my iOS app on the real device with UDID abc123..."

### Làm thế nào để xử lý hộp thoại cấp quyền? {#how-do-i-handle-permission-dialogs}

Theo mặc định, các quyền được tự động cấp (`autoGrantPermissions: true`). Nếu bạn cần kiểm thử luồng cấp quyền, bạn có thể tắt tính năng này:

"Start my app without automatically granting permissions"

### Những cử chỉ nào được hỗ trợ? {#what-gestures-are-supported}

-   **Chạm (Tap):** Chạm vào phần tử hoặc tọa độ (`tap_element`)
-   **Vuốt (Swipe):** Vuốt lên, xuống, trái hoặc phải (`swipe`)
-   **Kéo và thả (Drag and Drop):** Kéo từ một phần tử sang phần tử khác hoặc đến tọa độ (`drag_and_drop`)

`long_press` không phải là một công cụ. Hãy chạy lệnh nhấn giữ `mobile:` của Appium thông qua `execute_script`.

### Làm thế nào để cuộn trong ứng dụng di động? {#how-do-i-scroll-in-mobile-apps}

Sử dụng cử chỉ vuốt:

"Swipe up to scroll down"
"Swipe down to scroll up"

### Tôi có thể xoay thiết bị không? {#can-i-rotate-the-device}

Có:

"Rotate the device to landscape"
"Rotate the device to portrait"

### Làm thế nào để xử lý ứng dụng lai (hybrid)? {#how-do-i-handle-hybrid-apps}

Đối với các ứng dụng có webview, bạn có thể chuyển đổi ngữ cảnh:

"Get available contexts"
"Switch to the webview context"
"Switch back to native context"

### Tôi có thể thực thi các lệnh mobile của Appium không? {#can-i-execute-appium-mobile-commands}

Có! Sử dụng công cụ `execute_script`:

```text
Execute script "mobile: pressKey" with args [{ keycode: 4 }]  // Nhấn BACK trên Android
Execute script "mobile: activateApp" with args [{ bundleId: "com.example.app" }]
Execute script "mobile: terminateApp" with args [{ bundleId: "com.example.app" }]
```

## Chọn phần tử {#element-selection}

### Làm thế nào trợ lý AI biết cần tương tác với phần tử nào? {#how-does-the-ai-assistant-know-which-element-to-interact-with}

Nó sử dụng tài nguyên `wdio://session/current/elements` hoặc, trên thiết bị di động và Electron, công cụ `get_elements` để xác định các phần tử có thể tương tác trên trang/màn hình. Mỗi phần tử đi kèm các bộ chọn sẵn sàng sử dụng. Trong trình duyệt, `snapshot` cung cấp cùng góc nhìn dưới dạng cây trợ năng (accessibility tree) kèm các ref.

### Nếu có quá nhiều phần tử trên trang thì sao? {#what-if-there-are-too-many-elements-on-the-page}

Sử dụng phân trang để quản lý danh sách phần tử lớn:

"Get the first 20 elements"
"Get elements with offset 20 and limit 20"

Phản hồi bao gồm `total`, `showing` và `hasMore` để giúp điều hướng qua các phần tử.

### Nếu Claude nhấp nhầm phần tử thì sao? {#what-if-claude-clicks-the-wrong-element}

Bạn có thể chỉ định cụ thể hơn:

-   Cung cấp văn bản chính xác: "Click the button that says 'Submit Order'"
-   Cung cấp bộ chọn: "Click the element with selector #submit-btn"
-   Cung cấp accessibility ID: "Click the element with accessibility ID loginButton"

### Chiến lược bộ chọn tốt nhất cho thiết bị di động là gì? {#whats-the-best-selector-strategy-for-mobile}

1. **Accessibility ID** (tốt nhất) - `~loginButton`
2. **Resource ID** (Android) - `id=login_button`
3. **Predicate String** (iOS) - `-ios predicate string:label == "Login"`
4. **XPath** (phương án cuối cùng) - chậm hơn nhưng hoạt động ở mọi nơi

### Cây trợ năng (accessibility tree) là gì và khi nào nên sử dụng? {#what-is-the-accessibility-tree-and-when-should-i-use-it}

Cây trợ năng cung cấp thông tin ngữ nghĩa về các phần tử trên trang (vai trò, tên, trạng thái). Trong trình duyệt, `snapshot` trả về cây này kèm các ref. Sử dụng nó khi:
- Bạn cần tìm phần tử theo văn bản hoặc theo vai trò trợ năng (button, link, textbox, v.v.)
- Bạn cần thông tin ngữ nghĩa chi tiết về các phần tử

`get_accessibility_tree` chỉ được liệt kê cho các phiên Electron. Sử dụng nó ở đó để lọc theo vai trò:

"Get accessibility tree filtered to button and link roles"

## Quản lý phiên {#session-management}

### Tôi có thể có nhiều phiên cùng lúc không? {#can-i-have-multiple-sessions-at-once}

Có. Đặt cho mỗi phiên một `name`, và khởi động các phiên bổ sung với `onExisting: "keep"` để phiên mặc định tiếp tục chạy. Nhắm đến một phiên bằng `session: "<name>"` trên bất kỳ công cụ nào. Kết quả từ một phiên được đặt tên sẽ bắt đầu bằng `[session: <name> (<id8>)]` khi bạn nhắm đến nó hoặc khi có nhiều hơn một phiên đang hoạt động.

"Start a Firefox session named admin and keep the Chrome session running"

### Điều gì xảy ra khi tôi đóng một phiên? {#what-happens-when-i-close-a-session}

Điều này phụ thuộc vào loại phiên và cài đặt:

-   **Trình duyệt:** Trình duyệt đóng hoàn toàn
-   **Di động với `noReset: false`:** Ứng dụng bị kết thúc
-   **Di động với `noReset: true` hoặc không có `appPath`:** Ứng dụng vẫn mở (phiên tự động tách ra)

### Tôi có thể giữ nguyên trạng thái ứng dụng giữa các phiên không? {#can-i-preserve-app-state-between-sessions}

Có! Sử dụng tùy chọn `noReset`:

"Start my app with noReset enabled"

Điều này giữ nguyên trạng thái đăng nhập, tùy chọn và các dữ liệu ứng dụng khác.

### Sự khác biệt giữa đóng (close) và tách (detach) là gì? {#whats-the-difference-between-close-and-detach}

-   **Đóng (Close):** Kết thúc hoàn toàn trình duyệt/ứng dụng
-   **Tách (Detach):** Ngắt kết nối tự động hóa nhưng vẫn giữ trình duyệt/ứng dụng chạy

Tách hữu ích khi bạn muốn kiểm tra thủ công trạng thái sau khi tự động hóa.

### Phiên của tôi liên tục hết thời gian chờ khi gỡ lỗi {#my-session-keeps-timing-out-during-debugging}

Tăng thời gian chờ lệnh:

"Start my app with newCommandTimeout of 300 seconds"

Mặc định là 300 giây. Đối với các phiên gỡ lỗi rất dài, hãy thử 600 giây.

## Khắc phục sự cố {#troubleshooting}

### Lỗi "Session not found" {#session-not-found-error}

Điều này có nghĩa là không có phiên nào đang hoạt động. Hãy khởi động phiên trình duyệt hoặc ứng dụng trước:

"Start Chrome and navigate to google.com"

### Lỗi "Element not found" {#element-not-found-error}

Phần tử có thể không hiển thị hoặc có bộ chọn khác. Hãy thử:

1. Yêu cầu Claude lấy tất cả các phần tử hiển thị trước
2. Cung cấp bộ chọn cụ thể hơn
3. Chờ trang/ứng dụng tải hoàn toàn
4. Tìm các phần tử ngoài màn hình: trên thiết bị di động hoặc Electron, sử dụng `get_elements` với `inViewportOnly: false`. Trong trình duyệt, `snapshot` không bị giới hạn trong khung nhìn (viewport) trừ khi bạn truyền `viewport: true`.

### Trình duyệt không khởi động {#browser-wont-start}

1. Đảm bảo trình duyệt mục tiêu đã được cài đặt
2. Kiểm tra xem có tiến trình khác đang sử dụng cổng gỡ lỗi (9222) không
3. Thử chế độ headless

### Kết nối Appium thất bại {#appium-connection-failed}

Đây là sự cố phổ biến nhất khi bắt đầu tự động hóa thiết bị di động.

1. **Xác minh Appium đang chạy**: `curl http://localhost:4723/status`
2. Khởi động Appium nếu cần: `appium`
3. Kiểm tra kết nối Appium của bạn khớp với máy chủ (sử dụng `appiumConfig` trong `start_session`)
4. Đảm bảo các driver đã được cài đặt: `appium driver list --installed`

:::tip
Máy chủ MCP yêu cầu Appium phải đang chạy trước khi bắt đầu các phiên di động. Hãy đảm bảo khởi động Appium trước:
```sh
appium
```
Các phiên bản tương lai có thể bao gồm tính năng tự động quản lý dịch vụ Appium.
:::

### iOS Simulator không khởi động {#ios-simulator-wont-start}

1. Đảm bảo Xcode đã được cài đặt: `xcode-select --install`
2. Liệt kê các simulator có sẵn: `xcrun simctl list devices`
3. Kiểm tra các lỗi cụ thể của simulator trong Console.app

### Android Emulator không khởi động {#android-emulator-wont-start}

1. Đặt `ANDROID_HOME`: `export ANDROID_HOME=$HOME/Library/Android/sdk`
2. Kiểm tra các emulator: `emulator -list-avds`
3. Khởi động emulator thủ công: `emulator -avd <avd-name>`
4. Xác minh thiết bị đã được kết nối: `adb devices`

### Chụp màn hình không hoạt động {#screenshots-arent-working}

1. Đối với thiết bị di động, đảm bảo phiên đang hoạt động
2. Đối với trình duyệt, thử một trang khác (một số trang chặn chụp màn hình)
3. Kiểm tra nhật ký của Claude Desktop để tìm lỗi

Ảnh chụp màn hình được tự động nén xuống tối đa 1MB, vì vậy ảnh chụp màn hình lớn vẫn hoạt động nhưng có thể có chất lượng thấp hơn.

## Hiệu suất {#performance}

### Tại sao tự động hóa thiết bị di động lại chậm? {#why-is-mobile-automation-slow}

Tự động hóa thiết bị di động bao gồm:
1. Giao tiếp mạng với máy chủ Appium
2. Appium giao tiếp với thiết bị/simulator
3. Thiết bị hiển thị và phản hồi

Mẹo để tự động hóa nhanh hơn:
-   Sử dụng emulator/simulator thay vì thiết bị thật trong quá trình phát triển
-   Sử dụng accessibility ID thay vì XPath
-   Bật `inViewportOnly: true` để phát hiện phần tử
-   Sử dụng phân trang (`limit`) để giảm lượng token sử dụng

### Làm thế nào để tăng tốc phát hiện phần tử? {#how-can-i-speed-up-element-detection}

Máy chủ MCP đã tối ưu hóa việc phát hiện phần tử bằng cách phân tích mã nguồn trang XML (2 lệnh gọi HTTP so với hơn 600 lệnh gọi đối với truy vấn phần tử truyền thống). Các mẹo bổ sung:

-   Đặt `inViewportOnly: true` để lọc các phần tử ngoài màn hình
-   Đặt `includeContainers: false` (mặc định)
-   Sử dụng `limit` và `offset` để phân trang trên màn hình lớn
-   Sử dụng bộ chọn cụ thể thay vì tìm tất cả các phần tử

### Chụp màn hình chậm hoặc thất bại {#screenshots-are-slow-or-failing}

Ảnh chụp màn hình được tự động tối ưu hóa:
- Thay đổi kích thước nếu lớn hơn 2000px
- Nén để giữ dưới 1MB
- Chuyển đổi sang JPEG nếu PNG quá lớn

Việc tối ưu hóa này giảm thời gian xử lý và đảm bảo Claude có thể xử lý hình ảnh.

## Hạn chế {#limitations}

### Những hạn chế hiện tại là gì? {#what-are-the-current-limitations}

-   **Tên phiên:** Các phiên được đặt tên chỉ tồn tại trong khi tiến trình máy chủ đang chạy
-   **Hỗ trợ iframe:** Các iframe cùng nguồn gốc được hỗ trợ thông qua `switch_frame`; không thể truy cập iframe khác nguồn gốc do các hạn chế bảo mật của trình duyệt
-   **Tải lên tệp:** Không được hỗ trợ trực tiếp thông qua các công cụ
-   **Âm thanh/Video:** Không thể tương tác với việc phát đa phương tiện
-   **Tiện ích mở rộng trình duyệt:** Không được hỗ trợ

### Tôi có thể sử dụng công cụ này cho kiểm thử production không? {#can-i-use-this-for-production-testing}

WebdriverIO MCP được thiết kế cho tự động hóa tương tác có sự hỗ trợ của AI. Đối với kiểm thử CI/CD production, hãy cân nhắc sử dụng test runner truyền thống của WebdriverIO với toàn quyền kiểm soát bằng lập trình.

## Bảo mật {#security}

### Dữ liệu của tôi có an toàn không? {#is-my-data-secure}

Máy chủ MCP chạy cục bộ trên máy của bạn. Mọi hoạt động tự động hóa đều diễn ra thông qua các kết nối trình duyệt/Appium cục bộ. Không có dữ liệu nào được gửi đến máy chủ bên ngoài ngoài những gì bạn chủ động điều hướng đến.

Khi sử dụng chế độ truyền tải HTTP (`--http`), máy chủ mặc định chỉ chấp nhận kết nối từ `localhost`; sử dụng `--allowedHosts` và `--allowedOrigins` để kiểm soát quyền truy cập. Xem [Transport](./transport) để biết chi tiết.

### Claude có thể truy cập mật khẩu của tôi không? {#can-claude-access-my-passwords}

Claude có thể xem nội dung trang và tương tác với các phần tử, nhưng:
-   Mật khẩu trong các trường `<input type="password">` được che đi
-   Bạn nên tránh tự động hóa các thông tin xác thực nhạy cảm
-   Sử dụng tài khoản thử nghiệm cho tự động hóa

## Đóng góp {#contributing}

### Làm thế nào để tôi có thể đóng góp? {#how-can-i-contribute}

Truy cập [kho lưu trữ GitHub](https://github.com/webdriverio/mcp) để:
-   Báo cáo lỗi
-   Yêu cầu tính năng
-   Gửi pull request

### Tôi có thể nhận trợ giúp ở đâu? {#where-can-i-get-help}

-   [WebdriverIO Discord](https://discord.webdriver.io/)
-   [GitHub Issues](https://github.com/webdriverio/mcp/issues)
-   [Tài liệu WebdriverIO](https://webdriver.io/)