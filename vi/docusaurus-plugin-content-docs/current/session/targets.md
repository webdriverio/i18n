---
id: targets
title: Các đích của phiên
description: Mở trình duyệt, ứng dụng di động, ứng dụng máy tính, ứng dụng Electron hoặc thiết bị đám mây bằng wdio session.
---

`wdio session open` khởi động phiên. Đối số đầu tiên là đích (target). Hãy tái sử dụng phiên `default`. Chỉ truyền `-s <name>` khi bạn cần hai phiên cùng lúc. Chạy `npx wdio session doctor <target>` trước khi đích cần Appium, driver cho máy tính hoặc thông tin xác thực đám mây.

Các trình phát Chrome, Android và Electron điều khiển cùng một [ứng dụng demo WebdriverIO](https://github.com/webdriverio/native-demo-app) (ứng dụng thử nghiệm Expo, tag `v2.2.0`). Chrome và Electron dùng một máy chủ web Expo cục bộ trong một cửa sổ máy tính thông thường. Android cài đặt [apk bản phát hành v2.2.0](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk) (`com.wdiodemoapp`). iOS cài đặt ứng dụng simulator v2.2.0 (`org.wdiodemoapp`) và dùng `touchId`. Mỗi trình phát gõ lệnh, sau đó cửa sổ hiển thị kết quả. Hãy tạm dừng, hoặc chuyển đến lệnh trước hay lệnh tiếp theo, để đọc dòng lệnh đã làm thay đổi cửa sổ.

Luồng chung là: mở ứng dụng, đăng nhập bằng `alice@webdriver.io` / `supersecret`, đến logo robot ("You found me!!!"), rồi hoàn thành trò xếp hình 9 mảnh. Chrome và Electron còn đặt vị trí và đồng hồ ban đêm trên màn hình Weather, mở WebView trong ứng dụng của trang chủ WebdriverIO và kéo carousel. Trình phát Android cuộn màn hình vuốt native đến robot đó. `export` ghi ra một spec Mocha của phiên bạn vừa điều khiển.

<a id="postcard"></a>

## Trình duyệt {#browsers}

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session open firefox http://localhost:3000
npx wdio session open edge http://localhost:3000
npx wdio session open safari http://localhost:3000
```

Chrome mở ở chế độ headless. Thêm `--headed` để hiển thị cửa sổ. Chrome, Firefox và Edge được tải xuống ở lần dùng đầu tiên nếu chưa được cài đặt. Safari cục bộ yêu cầu macOS. Safari trên đám mây hoặc từ xa hoạt động từ bất kỳ máy chủ nào.

### User agent ở chế độ headless {#user-agent-in-headless-mode}

Chrome và Edge headless tự nhận là `HeadlessChrome/<version>` trong user agent. Một cửa sổ hiển thị của cùng trình duyệt gửi `Chrome/<version>`. Nhiều trang web từ chối yêu cầu có token headless: Akamai trả lời "Access Denied" và Cloudflare hiển thị "Just a moment...". Chúng quyết định dựa trên yêu cầu, trước khi bất kỳ script nào của trang chạy. Khi đó agent sẽ thấy một trang chặn mà người mở cùng trang web đó không bao giờ gặp.

Vì vậy, một phiên Chrome hoặc Edge headless sẽ gửi user agent mà một cửa sổ hiển thị của cùng trình duyệt sẽ gửi. Việc này chỉ thay đổi token. Nó không che giấu việc tự động hóa:

- `navigator.webdriver` vẫn là `true`.
- Các dấu hiệu riêng của chromedriver vẫn có trên trang.
- Các trang web kiểm tra tự động hóa vẫn phát hiện được.

Khi user agent bị ghi đè, Chrome không gửi user agent client hints, nên `navigator.userAgentData.brands` rỗng. Việc ghi đè cần WebDriver BiDi, nên một phiên mở bằng `--no-bidi` giữ nguyên user agent headless.

Để gửi một user agent cụ thể, hãy truyền nó dưới dạng đối số trình duyệt. Khi đó phiên sẽ không động đến user agent:

```sh
npx wdio session open chrome https://example.com --arg=--user-agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/154.0.0.0 Safari/537.36"
```

Nếu trang web vẫn hiển thị kiểm tra bot, hãy thử một cửa sổ hiển thị với `--headed`. Nếu cách đó cũng bị chặn, trang web không cho phép trình duyệt tự động truy cập. Hãy báo cáo điều đó thay vì cố vượt qua bước kiểm tra.

Một cửa sổ Chrome headed giữ thanh tab và thanh địa chỉ, đó là cách bạn phân biệt nó với cửa sổ Electron. `--viewport 1280x800` là một trang trình duyệt bình thường. Trên web, ứng dụng dùng thanh bên trái. Logo WebdriverIO nằm ở đầu thanh bên đó. Các mục là Home, Weather, Web, Login, Forms, Swipe, Drag, Perms và Data. Màn hình chính liệt kê trình duyệt và máy tính bên cạnh iOS và Android.

Weather đọc `navigator.geolocation` và `Date`. `geolocation 35.6762 139.6503` là Tokyo. Nó được áp dụng ở lần tải tiếp theo, vì vậy hãy chạy `reload` trước `click "aria/Weather"`. Widget khi đó hiển thị Tokyo, 21° và mưa. `emulate clock 2026-06-21T23:30:00Z` chuyển cùng thẻ đó từ bầu trời ban ngày sang bầu trời ban đêm và đặt đồng hồ thành 11:30 PM. Một lệnh `emulate clock` thứ hai sẽ thay thế lệnh đầu tiên.

Tab WebView tải `https://webdriver.io/` bên trong ứng dụng. Login chờ khoảng 1,5 giây, sau đó mở một hộp thoại có nội dung `Success` và `You are logged in!`. Nút LOGIN vẫn là một điều khiển màu cam 200×50 trong khi thời gian chờ đó hiển thị trên màn hình. `dialog accept` đóng hộp thoại. `swipe` chỉ dành cho di động. Kéo `[data-testid=Carousel]` vào `aria/Next card` hai lần để chuyển trang carousel. Bản web được ghi lại lắng nghe `pointerup` trên `document`, nên thao tác kéo có thể bắt đầu trên carousel và con trỏ có thể được thả trên `Next card`, vốn nằm ngoài carousel. `scroll down --px 560` đưa robot WebdriverIO vào tầm nhìn. Chú thích bên dưới nó là "You found me!!!". Các mảnh ghép là `aria/drag-l2` đến `aria/drag-l3`, được thả vào đích `aria/drop-…` tương ứng. Thứ tự trong khay là `l2`, `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1`, `l3`.

```sh
npx wdio session open chrome http://127.0.0.1:8081 --headed --viewport 1280x800
npx wdio session geolocation 35.6762 139.6503
npx wdio session reload
npx wdio session click "aria/Weather"
npx wdio session emulate clock 2026-06-21T23:30:00Z
npx wdio session click "aria/Webview"
npx wdio session click "aria/Login"
npx wdio session fill "aria/input-email" "alice@webdriver.io"
npx wdio session fill "aria/input-password" "supersecret"
npx wdio session click "aria/button-LOGIN"
npx wdio session dialog accept
npx wdio session click "aria/Swipe"
npx wdio session drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session scroll down --px 560
npx wdio session click "aria/Drag"
npx wdio session drag "aria/drag-l2" "aria/drop-l2"
```

Lặp lại `drag` cho `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` và `l3`.

<SessionTarget id="browser" />

`--viewport 1280x720` đặt kích thước ban đầu. `--arg` thêm một đối số trình duyệt và có thể lặp lại. `--profile <dir>` giữ profile giữa các lần mở.

<a id="boarding-pass"></a>
<a id="on-your-laptop"></a>
<a id="on-a-phone"></a>

## Android và iOS {#android-and-ios}

Android và iOS chạy thông qua Appium 3. `doctor android` báo cáo máy chủ hoặc driver bị thiếu kèm lệnh cài đặt.

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`. Một gói Android đã cài đặt dùng `--package` và `--activity`. Web di động dùng `--browser chrome` hoặc `--browser safari` thay vì một ứng dụng. `--appium-url http://127.0.0.1:4723/` kết nối vào một máy chủ đang chạy sẵn. URL ứng dụng trên đám mây như `bs://…` được truyền thẳng qua `--app` và không được coi là tệp cục bộ.

<a id="native-boarding-pass"></a>

### Ứng dụng demo native {#native-demo-app}

Trên trình giả lập hoặc thiết bị, ứng dụng thử nghiệm đó là apk v2.2.0:

```sh
curl -fsSL -o android.wdio.native.app.v2.2.0.apk \
    https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk
adb install -r android.wdio.native.app.v2.2.0.apk
```

`open` chờ tối đa tám phút. UiAutomator2 cài đặt một máy chủ và khởi động instrumentation trước khi ứng dụng có thể sử dụng được, và việc đó chậm hơn khởi chạy trình duyệt. Yêu cầu đầu tiên không được thử lại: một lần thử lại sẽ khởi động phiên Appium thứ hai trên cùng thiết bị trong khi phiên đầu tiên vẫn đang cài đặt. `tap "~Login"`, `fill`, rồi `tap "~button-LOGIN"` đăng nhập bằng cùng email và mật khẩu. Trên màn hình ngắn, nút LOGIN nằm dưới phần hiển thị, vì vậy hãy cuộn `~Login-screen` trước lần chạm đó. `dialog accept` đóng cảnh báo thành công, và phải chạy sau khi cảnh báo đó xuất hiện trên màn hình. Nội dung cảnh báo là `Success` / `You are logged in!`.

Nút vân tay là `~button-biometric`. Nó chỉ có trên biểu mẫu đăng nhập sau khi đã đăng ký vân tay, vì vậy trình phát này không chạm vào nó. `exec -e "await browser.fingerPrint(1)"` trả lời lời nhắc hệ thống (`fingerPrint` chỉ dành cho Android; không có lệnh con `wdio session` nào cho nó).

`tap "~Webview"` là WebView trong ứng dụng của `https://webdriver.io/`. Trên trình giả lập phần mềm một CPU, trình kết xuất WebView bị chết với `SIGTRAP` trong `libmonochrome` sau nhãn LOADING, và trang không bao giờ được vẽ. Trình phát bỏ qua tab đó.

`tap "~Swipe"` mở carousel. `swipe left` không chuyển trang nó: carousel là `react-native-reanimated-carousel`, và một thao tác vuốt UIAutomator bật trở lại thẻ đầu tiên. Một `exec` của `mobile: swipeGesture` trên scroll view, được lặp lại, mới là cách đưa robot và chú thích "You found me!!!" lên. Một thao tác `swipe up` toàn màn hình từ mép dưới lại mở giao diện chụp màn hình của Android. `drag "~drag-l2" "~drop-l2"` (và tám cặp còn lại, theo thứ tự khay) hoàn thành trò xếp hình. Khung hình cuối cùng là robot đã ghép xong và nút thử lại.

`-s android` giữ phiên này bên cạnh phiên trình duyệt. Bỏ `-s android` khi đó là phiên duy nhất. `open` dùng package và activity đã được cài đặt bởi apk, với `--no-reset` để vân tay đã đăng ký được giữ lại. `"~Login"` là nhãn trợ năng của tab. `wait` không áp dụng cho phiên native.

```sh
npx wdio session -s android open android --package com.wdiodemoapp --activity com.wdiodemoapp.MainActivity --no-reset
npx wdio session -s android tap "~Login"
npx wdio session -s android fill "~input-email" "alice@webdriver.io"
npx wdio session -s android fill "~input-password" "supersecret"
npx wdio session -s android exec -e 'await browser.execute("mobile: scrollGesture", { elementId: (await $("~Login-screen")).elementId, direction: "down", percent: 0.75 }); return "scrolled the login form"'
npx wdio session -s android tap "~button-LOGIN"
npx wdio session -s android dialog accept
npx wdio session -s android tap "~Swipe"
npx wdio session -s android exec -e 'for (let i = 0; i < 6; i++) { await browser.execute("mobile: swipeGesture", { left: 80, top: 180, width: 560, height: 320, direction: "up", percent: 0.95 }) } for (let i = 0; i < 4; i++) { await browser.execute("mobile: swipeGesture", { left: 40, top: 700, width: 640, height: 280, direction: "up", percent: 0.9 }) } return "revealed the robot"'
npx wdio session -s android tap "~Drag"
npx wdio session -s android drag "~drag-l2" "~drop-l2"
```

Lặp lại `drag` cho `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` và `l3`.

<SessionTarget id="android" />

### Trình giả lập iOS {#ios-simulator}

Các màn hình tương tự có trong bản build simulator v2.2.0, [ios.simulator.wdio.native.app.v2.2.0.zip](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/ios.simulator.wdio.native.app.v2.2.0.zip). Giải nén và cài đặt `wdiodemoapp.app` trên một simulator đã khởi động (`xcrun simctl install booted`). Bundle id là `org.wdiodemoapp`. Tệp nhị phân đó là ứng dụng iPhone Simulator (arm64, iOS 15.1 trở lên). Nó cần macOS và Xcode. Không có trình phát iOS trên trang này.

Login, swipe và drag dùng cùng các nhãn trợ năng như Android. `swipe left` chưa được chạy trên simulator. Trên apk Android, nó không chuyển trang carousel này. Lệnh sinh trắc học là `browser.touchId(true)`, không phải `fingerPrint`. `touchId` cần capability `appium:allowTouchIdEnroll` được đặt thành `true` (truyền nó bằng `--capabilities`). Hãy đăng ký Touch ID trên simulator trước khi mở biểu mẫu đăng nhập, nếu không nút sinh trắc học sẽ bị ẩn.

```sh
npx wdio session -s ios open ios --bundle-id org.wdiodemoapp --capabilities '{"appium:allowTouchIdEnroll":true}'
npx wdio session -s ios tap "~Webview"
npx wdio session -s ios tap "~Login"
npx wdio session -s ios fill "~input-email" "alice@webdriver.io"
npx wdio session -s ios fill "~input-password" "supersecret"
npx wdio session -s ios tap "~button-LOGIN"
npx wdio session -s ios dialog accept
npx wdio session -s ios tap "~button-biometric"
npx wdio session -s ios exec -e "await browser.touchId(true)"
npx wdio session -s ios dialog accept
npx wdio session -s ios tap "~Swipe"
npx wdio session -s ios swipe left
npx wdio session -s ios swipe left
npx wdio session -s ios swipe up
npx wdio session -s ios tap "~Drag"
npx wdio session -s ios drag "~drag-l2" "~drop-l2"
```

Lặp lại `drag` cho tám mảnh còn lại, theo cùng thứ tự khay như Android.

## Ứng dụng máy tính {#desktop-apps}

```sh
npx wdio session open macos --bundle-id com.example.shop
npx wdio session open windows --app Root
```

`macos` yêu cầu macOS. `windows` yêu cầu Windows. `--app Root` kết nối vào màn hình desktop. Một ứng dụng Windows đã cài đặt được gọi bằng application id của nó, ví dụ `--app Microsoft.WindowsCalculator`. Một đường dẫn hoặc tệp `.exe` được phân giải như một tệp.

<a id="launch-console"></a>

## Electron, Tauri và Dioxus {#electron-tauri-and-dioxus}

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

Không có đường dẫn ứng dụng, `open electron` (hoặc `open electron <dir>`, hoặc `--root-dir <dir>`) cho phép `@wdio/electron-service` tìm ứng dụng đã đóng gói từ cấu hình Electron Forge hoặc electron-builder của thư mục đó. `--capabilities '{"wdio:electronServiceOptions":{"appBinaryPath":"…"}}'` cũng hoạt động thay cho đường dẫn. Một entry point cần gói `electron` được cài đặt trong thư mục gốc.

`open tauri ./my-app` và `open dioxus ./my-app` cần driver của chúng có trên `PATH` trừ khi gói service tự khởi động phiên. Trên Linux không có `DISPLAY` hoặc `WAYLAND_DISPLAY`, hãy cài đặt Xvfb hoặc weston. Electron vẫn dùng giao thức WebDriver cổ điển. Truyền `--app-arg` để chuyển tiếp một cờ đến ứng dụng, bao gồm `--app-arg=--no-sandbox` khi môi trường yêu cầu. Giá trị bắt đầu bằng `-` phải dùng `=`, vì nếu không trình phân tích nghiêm ngặt sẽ coi nó là một tùy chọn riêng.

Cài đặt `electron` và `@wdio/electron-service` trong thư mục bạn mở, và chạy `doctor electron` từ thư mục dự án đó để kiểm tra cả hai. `main.js` dùng `import`, vì vậy `package.json` của thư mục đó cần `"type": "module"` (hoặc đặt tên tệp là `main.mjs`). Đặt kích thước cửa sổ theo vùng làm việc để màn hình nhỏ hơn không đặt thanh tiêu đề ra ngoài màn hình:

```json
{ "type": "module" }
```

```js
import { app, BrowserWindow, screen } from 'electron'

app.whenReady().then(() => {
    const area = screen.getPrimaryDisplay().workArea
    const width = Math.min(1280, area.width)
    const height = Math.min(800, area.height)
    const win = new BrowserWindow({
        width,
        height,
        x: area.x + Math.max(0, Math.round((area.width - width) / 2)),
        y: area.y + Math.max(0, Math.round((area.height - height) / 2)),
        autoHideMenuBar: true,
        webPreferences: { contextIsolation: true, sandbox: true }
    })
    win.loadURL('http://127.0.0.1:8081/')
})
```

Lệnh open bên dưới không tắt sandbox của trình kết xuất. Chỉ thêm `--app-arg=--no-sandbox` khi môi trường không thể khởi động Electron với sandbox, chẳng hạn một số container Linux. Trình phát Electron tải cùng URL Expo trong một cửa sổ 1280×800 không có thanh địa chỉ. Logo, thanh bên, thẻ thời tiết, thẻ đăng nhập, carousel và trò xếp hình giống với trình duyệt. `-s electron` là tên phiên được dùng bên cạnh demo trình duyệt. Electron vẫn dùng giao thức cổ điển, vì vậy `geolocation` và `emulate clock` đi qua Chromedriver thay vì BiDi. Các lệnh giống với Chrome, bao gồm `reload` trước Weather, ngoại trừ hộp thoại thành công. Trên Linux, `dialog accept` chấp nhận cảnh báo native và bong bóng vẫn còn được vẽ. Bong bóng đó không thuộc trang, nên một cú nhấp sau đó không thể chạm tới nó. Bản ghi thay thế `window.alert` bằng một hộp thoại trong trang và chạy `click "aria/OK"`. Nút LOGIN vẫn là một điều khiển màu cam 200×50 trong khi chờ. Carousel, thao tác cuộn và trò xếp hình dùng cùng các lệnh như Chrome.

```sh
npx wdio session -s electron open electron ./main.js
npx wdio session -s electron geolocation 35.6762 139.6503
npx wdio session -s electron reload
npx wdio session -s electron click "aria/Weather"
npx wdio session -s electron emulate clock 2026-06-21T23:30:00Z
npx wdio session -s electron click "aria/Webview"
npx wdio session -s electron click "aria/Login"
npx wdio session -s electron fill "aria/input-email" "alice@webdriver.io"
npx wdio session -s electron fill "aria/input-password" "supersecret"
npx wdio session -s electron click "aria/button-LOGIN"
npx wdio session -s electron click "aria/OK"
npx wdio session -s electron click "aria/Swipe"
npx wdio session -s electron drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session -s electron drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session -s electron scroll down --px 560
npx wdio session -s electron click "aria/Drag"
npx wdio session -s electron drag "aria/drag-l2" "aria/drop-l2"
```

Lặp lại `drag` cho `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` và `l3`.

<SessionTarget id="electron" />

## Thiết bị đám mây {#cloud-devices}

```sh
npx wdio session open chrome https://webdriver.io --provider browserstack
```

`--provider` là `browserstack`, `saucelabs`, `testingbot` hoặc `testmu`. Export tên người dùng và access key của nhà cung cấp. `doctor <provider>` kiểm tra rằng chúng đã được đặt và không in ra giá trị. `--tunnel true` tự động khởi động tunnel của nhà cung cấp khi ứng dụng đang được kiểm thử nằm trên máy của bạn: BrowserStack Local, Sauce Connect, TestingBot Tunnel hoặc LambdaTest Tunnel. Mỗi loại cần gói tương ứng trong dự án của bạn (`browserstack-local`, `saucelabs`, `testingbot-tunnel-launcher`, `@lambdatest/node-tunnel`), và tunnel TestingBot còn cần Java. `--tunnel <name>` khởi động tunnel dưới tên đó. `--tunnel external` không khởi động gì cả: dùng nó khi bạn tự chạy tunnel, và truyền `--tunnel-name <name>` để gửi tên mà tunnel của bạn đang chạy.

`--tunnel true` không có tên sẽ đặt cho tunnel một tên được tạo tự động (`wdio-session-<id>`), để hai phiên không vô tình dùng chung một tunnel. Các phiên trong cùng tiến trình đặt cùng tên tunnel sẽ dùng chung nó, và nó dừng sau khi phiên cuối cùng trong số đó đóng. Mỗi phiên CLI chạy trong tiến trình daemon riêng và khởi động tunnel riêng, vì vậy hãy đặt tên tunnel khác nhau cho các phiên CLI chạy đồng thời. BrowserStack Local khởi động không có `force` dưới tên được tạo tự động, nên các phiên đồng thời không đặt tên đều giữ tunnel riêng. Một tunnel BrowserStack có tên (`--tunnel <name>` hoặc `--tunnel-name <name>`) khởi động với `force`, khiến BrowserStack dừng các phiên bản Local khác đang chạy trên cùng key trước khi khởi động; chỉ dùng tunnel có tên khi các phiên bản đó đã lỗi thời.

## Một cấu hình WebdriverIO {#a-webdriverio-config}

`open` có thể nhận một tệp cấu hình và một chỉ số capability thay vì tên đích:

```sh
npx wdio session open ./wdio.conf.ts 0
```

Một cấu hình TypeScript được tải bằng `tsx` khi dự án của bạn có nó. `tsx` là tùy chọn: không có nó, cấu hình được tải qua type stripping của Node hoặc jiti, và một cấu hình không tải được sẽ báo `MISSING_DEPENDENCY` kèm dòng lệnh cài đặt.

`--hostname`, `--port`, `--path` và `--protocol` trỏ phiên đến một endpoint WebDriver đang chạy sẵn. Đóng phiên không dừng endpoint đó.

## Khắc phục sự cố {#troubleshooting}

| Thông báo | Cách xử lý |
| --- | --- |
| `MISSING_DEPENDENCY` | Cài đặt gói được nêu trong lỗi. `doctor <target>` in ra cùng dòng lệnh cài đặt. Electron cần `@wdio/electron-service` và `electron` trong thư mục bạn mở. |
| `MISSING_APPIUM_DRIVER` | Chạy dòng `npx appium driver install …` từ lỗi. |
| `MISSING_BINARY` | Đặt driver được nêu tên (`tauri-driver` hoặc `wdio-dioxus-driver`) vào `PATH`. |
| `MISSING_CREDENTIALS` | Export các biến được nêu trong lỗi. |
| `NOT_SUPPORTED` | `macos` chỉ dành cho macOS và `windows` chỉ dành cho Windows. `swipe` chỉ dành cho di động. Trên Chrome và Electron, kéo `[data-testid=Carousel]` vào `aria/Next card`. |
| `No dialog open.` | Cảnh báo chưa mở. Trên Android, hãy chờ đến khi cảnh báo thành công hiển thị trước `dialog accept`. Trên Electron Linux, bong bóng native có thể vẫn được vẽ sau `acceptAlert` và vẫn báo không có hộp thoại. Trình phát dùng hộp thoại trong trang và `click "aria/OK"` thay thế. |
| `The instrumentation process cannot be initialized` | UiAutomator2 không bắt đầu lắng nghe kịp thời. Phiên cho phép 240 giây cho lần khởi chạy đó, sau tối đa 180 giây để cài đặt máy chủ. Trên trình giả lập phần mềm, một CPU và skin 720×1280 đưa được apk v2.2.0 đến màn hình chính. Một image 1080×2400 với hai CPU gây ANR cho `system_server` và máy chủ không bao giờ lắng nghe. |
| `Request timed out! Consider increasing the "connectionRetryTimeout" option.` | Client đã bỏ cuộc trong khi Appium vẫn đang tạo phiên. Android và iOS chờ 480 giây cho yêu cầu đầu tiên đó và không gửi lại. |
| `"wait" is not supported for android (UiAutomator2) sessions.` | `wait` dành cho các phiên trình duyệt. |
| `The fingerPrint command is only available for Android.` | `browser.fingerPrint` là lệnh của Android. iOS dùng `browser.touchId`. |
| `App not found:` | Truyền đường dẫn apk tồn tại, hoặc dùng `--package` và `--activity` cho ứng dụng đã được cài đặt. |
| `Pass --package <id>.` | `deeplink` cần `--package` trên Android. |

## Các bước tiếp theo {#next-steps}

- [Snapshot và ref](/docs/session/snapshots) — đọc màn hình sau `open`
- [Lệnh](/docs/session-commands) — mọi cờ của `open`
- [wdio session](/docs/session) — vòng lặp mặc định