---
id: targets
title: 会话目标
description: 使用 wdio session 打开浏览器、移动应用、桌面应用、Electron 应用或云端设备。
---

`wdio session open` 用于启动会话。第一个参数是目标。请复用 `default` 会话。只有在需要同时使用两个会话时才传入 `-s <name>`。当目标需要 Appium、桌面驱动或云端凭据时，请先运行 `npx wdio session doctor <target>`。

Chrome、Android 和 Electron 播放器驱动的是同一个 [WebdriverIO 演示应用](https://github.com/webdriverio/native-demo-app)（Expo 测试样例应用，标签 `v2.2.0`）。Chrome 和 Electron 在普通桌面窗口中使用本地 Expo Web 服务器。Android 安装 [v2.2.0 版本的 apk](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk)（`com.wdiodemoapp`）。iOS 安装 v2.2.0 模拟器应用（`org.wdiodemoapp`）并使用 `touchId`。每个播放器会先输入命令，然后窗口显示结果。可以暂停，或者单步跳到上一条或下一条命令，以查看是哪一行改变了窗口。

共同的流程是：打开应用，以 `alice@webdriver.io` / `supersecret` 登录，找到机器人标志（"You found me!!!"），然后完成 9 块拼图。Chrome 和 Electron 还会在 Weather 视图中设置位置和夜间时钟，打开 WebdriverIO 首页的应用内 WebView，并拖动轮播。Android 播放器会在原生滑动屏幕上滚动到那个机器人。`export` 会为你刚刚驱动的会话写出一个 Mocha 测试规范。

<a id="postcard"></a>

## 浏览器 {#browsers}

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session open firefox http://localhost:3000
npx wdio session open edge http://localhost:3000
npx wdio session open safari http://localhost:3000
```

Chrome 默认以无头模式打开。添加 `--headed` 可显示窗口。Chrome、Firefox 和 Edge 如果未安装，会在首次使用时下载。本地 Safari 需要 macOS。云端或远程 Safari 可在任何主机上使用。

### 无头模式下的用户代理 {#user-agent-in-headless-mode}

无头模式的 Chrome 和 Edge 会在用户代理中将自己标识为 `HeadlessChrome/<version>`。同一浏览器的可见窗口则发送 `Chrome/<version>`。许多网站会拒绝带有无头标记的请求：Akamai 返回 "Access Denied"，Cloudflare 显示 "Just a moment..."。它们在任何页面脚本运行之前就根据请求做出判断。这样一来，代理会看到一个拦截页面，而普通人打开同一网站时永远不会遇到。

因此，无头模式的 Chrome 或 Edge 会话会发送同一浏览器可见窗口所发送的用户代理。这只会改变该标记，并不会隐藏自动化：

- `navigator.webdriver` 仍为 `true`。
- chromedriver 自身的标记仍存在于页面上。
- 检测自动化的网站仍然能检测到。

在用户代理被覆盖期间，Chrome 不会发送用户代理客户端提示（client hints），因此 `navigator.userAgentData.brands` 为空。该覆盖需要 WebDriver BiDi，因此使用 `--no-bidi` 打开的会话会保留无头用户代理。

要发送特定的用户代理，请将其作为浏览器参数传入。此时会话将不再改动用户代理：

```sh
npx wdio session open chrome https://example.com --arg=--user-agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/154.0.0.0 Safari/537.36"
```

如果网站仍然显示机器人检测，请尝试使用 `--headed` 打开可见窗口。如果仍被拦截，说明该网站不允许自动化浏览器访问。请如实报告这一情况，而不要尝试绕过检测。

有界面的 Chrome 窗口会保留标签栏和地址栏，这就是它与 Electron 窗口的区别。`--viewport 1280x800` 是一个普通的浏览器页面。在 Web 端，应用使用左侧边栏。WebdriverIO 标志位于侧边栏顶部。菜单项依次为 Home、Weather、Web、Login、Forms、Swipe、Drag、Perms 和 Data。主屏幕将浏览器和桌面与 iOS 和 Android 并列展示。

Weather 读取 `navigator.geolocation` 和 `Date`。`geolocation 35.6762 139.6503` 是东京。它在下一次加载时生效，因此请在 `click "aria/Weather"` 之前运行 `reload`。随后小部件会显示东京、21° 和雨天。`emulate clock 2026-06-21T23:30:00Z` 会将同一卡片从白天天空切换为夜空，并将时钟设置为晚上 11:30。第二次 `emulate clock` 会替换第一次的设置。

WebView 标签页会在应用内加载 `https://webdriver.io/`。登录会等待约 1.5 秒，然后打开一个文本为 `Success` 和 `You are logged in!` 的对话框。在屏幕上等待期间，LOGIN 按钮保持为一个 200×50 的橙色控件。`dialog accept` 会关闭该对话框。`swipe` 仅适用于移动端。将 `[data-testid=Carousel]` 拖到 `aria/Next card` 上两次即可翻动轮播。录制所用的 Web 构建在 `document` 上监听 `pointerup`，因此拖动可以从轮播开始，并在位于轮播外部的 `Next card` 上释放指针。`scroll down --px 560` 会将 WebdriverIO 机器人滚动到视图中。它下方的说明文字是 "You found me!!!"。拼图块为 `aria/drag-l2` 到 `aria/drag-l3`，分别放到对应的 `aria/drop-…` 目标上。托盘顺序为 `l2`、`r3`、`r1`、`c1`、`c3`、`r2`、`c2`、`l1`、`l3`。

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

对 `r3`、`r1`、`c1`、`c3`、`r2`、`c2`、`l1` 和 `l3` 重复执行 `drag`。

<SessionTarget id="browser" />

`--viewport 1280x720` 设置初始尺寸。`--arg` 添加一个浏览器参数，可重复使用。`--profile <dir>` 在多次打开之间保留配置文件。

<a id="boarding-pass"></a>
<a id="on-your-laptop"></a>
<a id="on-a-phone"></a>

## Android 和 iOS {#android-and-ios}

Android 和 iOS 通过 Appium 3 运行。`doctor android` 会报告缺失的服务器或驱动，并给出安装命令。

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS：`open ios --bundle-id com.example.shop`。已安装的 Android 包使用 `--package` 和 `--activity`。移动 Web 使用 `--browser chrome` 或 `--browser safari` 代替应用。`--appium-url http://127.0.0.1:4723/` 可连接到已在运行的服务器。诸如 `bs://…` 之类的云端应用 URL 会作为 `--app` 直接传递，不会被视为本地文件。

<a id="native-boarding-pass"></a>

### 原生演示应用 {#native-demo-app}

在模拟器或真机上，同一个测试样例应用是 v2.2.0 apk：

```sh
curl -fsSL -o android.wdio.native.app.v2.2.0.apk \
    https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk
adb install -r android.wdio.native.app.v2.2.0.apk
```

`open` 最多等待八分钟。UiAutomator2 在应用可用之前需要安装服务器并启动 instrumentation，这比启动浏览器要慢。第一个请求不会重试：重试会在第一个会话仍在安装时，在同一设备上启动第二个 Appium 会话。依次执行 `tap "~Login"`、`fill`，然后 `tap "~button-LOGIN"`，即可使用相同的邮箱和密码登录。在较矮的屏幕上，LOGIN 按钮位于首屏之下，因此在点击之前请先滚动 `~Login-screen`。`dialog accept` 会关闭成功提示框，并且必须在该提示框出现在屏幕上之后运行。提示框文本为 `Success` / `You are logged in!`。

指纹按钮是 `~button-biometric`。只有在录入指纹后它才会出现在登录表单上，因此本播放器不会点击它。`exec -e "await browser.fingerPrint(1)"` 用于响应系统提示（`fingerPrint` 仅适用于 Android；没有对应的 `wdio session` 子命令）。

`tap "~Webview"` 是 `https://webdriver.io/` 的应用内 WebView。在单 CPU 的软件模拟器上，WebView 渲染器会在出现 LOADING 标签后因 `libmonochrome` 中的 `SIGTRAP` 崩溃，页面永远不会绘制。播放器不会操作该标签页。

`tap "~Swipe"` 打开轮播。`swipe left` 无法翻页：该轮播是 `react-native-reanimated-carousel`，UIAutomator 滑动后会弹回第一张卡片。在滚动视图上重复通过 `exec` 执行 `mobile: swipeGesture`，才能显示出机器人和说明文字 "You found me!!!"。而从底部边缘开始的全屏 `swipe up` 则会打开 Android 的截屏界面。`drag "~drag-l2" "~drop-l2"`（以及其他八对，按托盘顺序）完成拼图。最后一帧是拼好的机器人和重试控件。

`-s android` 让此会话与浏览器会话并存。当它是唯一的会话时，请去掉 `-s android`。`open` 使用 apk 已安装的包和 activity，并带上 `--no-reset`，以保留已录入的指纹。`"~Login"` 是该标签页的无障碍标签。`wait` 不适用于原生会话。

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

对 `r3`、`r1`、`c1`、`c3`、`r2`、`c2`、`l1` 和 `l3` 重复执行 `drag`。

<SessionTarget id="android" />

### iOS 模拟器 {#ios-simulator}

v2.2.0 模拟器构建中包含相同的界面：[ios.simulator.wdio.native.app.v2.2.0.zip](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/ios.simulator.wdio.native.app.v2.2.0.zip)。解压后将 `wdiodemoapp.app` 安装到已启动的模拟器上（`xcrun simctl install booted`）。Bundle id 为 `org.wdiodemoapp`。该二进制文件是 iPhone 模拟器应用（arm64，iOS 15.1 或更高版本），需要 macOS 和 Xcode。本页面没有 iOS 播放器。

登录、滑动和拖动使用与 Android 相同的无障碍标签。`swipe left` 未在模拟器上运行过；在 Android apk 上，它无法翻动这个轮播。生物识别调用是 `browser.touchId(true)`，而不是 `fingerPrint`。`touchId` 需要将 capability `appium:allowTouchIdEnroll` 设置为 `true`（通过 `--capabilities` 传入）。请在打开登录表单之前在模拟器上录入 Touch ID，否则生物识别按钮将保持隐藏。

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

按照与 Android 相同的托盘顺序，对其余八块拼图重复执行 `drag`。

## 桌面应用 {#desktop-apps}

```sh
npx wdio session open macos --bundle-id com.example.shop
npx wdio session open windows --app Root
```

`macos` 需要 macOS。`windows` 需要 Windows。`--app Root` 连接到桌面。已安装的 Windows 应用通过其应用 ID 指定，例如 `--app Microsoft.WindowsCalculator`。路径或 `.exe` 会被解析为文件。

<a id="launch-console"></a>

## Electron、Tauri 和 Dioxus {#electron-tauri-and-dioxus}

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

不提供应用路径时，`open electron`（或 `open electron <dir>`，或 `--root-dir <dir>`）会让 `@wdio/electron-service` 根据该目录中的 Electron Forge 或 electron-builder 配置查找打包后的应用。也可以使用 `--capabilities '{"wdio:electronServiceOptions":{"appBinaryPath":"…"}}'` 代替路径。入口文件要求在根目录中安装 `electron` 包。

`open tauri ./my-app` 和 `open dioxus ./my-app` 需要其驱动位于 `PATH` 中，除非服务包自行启动会话。在没有 `DISPLAY` 或 `WAYLAND_DISPLAY` 的 Linux 上，请安装 Xvfb 或 weston。Electron 保持使用经典 WebDriver 协议。传入 `--app-arg` 可将标志转发给应用，包括在环境需要时使用 `--app-arg=--no-sandbox`。以 `-` 开头的值必须使用 `=`，否则严格解析器会将其视为独立的选项。

请在你打开的目录中安装 `electron` 和 `@wdio/electron-service`，并在该项目目录中运行 `doctor electron` 来检查两者。`main.js` 使用了 `import`，因此该目录的 `package.json` 需要 `"type": "module"`（或将文件命名为 `main.mjs`）。将窗口大小设置为适配工作区，这样在较小的显示器上标题栏不会跑到屏幕外：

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

下面的 open 命令不会禁用渲染器沙箱。只有当环境无法在沙箱模式下启动 Electron 时（例如某些 Linux 容器），才添加 `--app-arg=--no-sandbox`。Electron 播放器在一个没有地址栏的 1280×800 窗口中加载相同的 Expo URL。标志、侧边栏、天气卡片、登录卡片、轮播和拼图都与浏览器一致。`-s electron` 是与浏览器演示并存时使用的会话名称。Electron 保持使用经典协议，因此 `geolocation` 和 `emulate clock` 通过 Chromedriver 而不是 BiDi 执行。除成功对话框外，命令与 Chrome 相同，包括在 Weather 之前执行 `reload`。在 Linux 上，`dialog accept` 会接受原生提示框，但气泡仍然残留在画面上。该气泡不属于页面，因此后续的点击无法触及它。录制中用页面内对话框替换了 `window.alert`，并运行 `click "aria/OK"`。等待期间，LOGIN 按钮保持为一个 200×50 的橙色控件。轮播、滚动和拼图使用与 Chrome 相同的命令。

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

对 `r3`、`r1`、`c1`、`c3`、`r2`、`c2`、`l1` 和 `l3` 重复执行 `drag`。

<SessionTarget id="electron" />

## 云端设备 {#cloud-devices}

```sh
npx wdio session open chrome https://webdriver.io --provider browserstack
```

`--provider` 可以是 `browserstack`、`saucelabs`、`testingbot` 或 `testmu`。请导出服务商的用户名和访问密钥。`doctor <provider>` 会检查它们是否已设置，且不会打印其值。当被测应用位于你的机器上时，`--tunnel true` 会自动启动服务商的隧道：BrowserStack Local、Sauce Connect、TestingBot Tunnel 或 LambdaTest Tunnel。每种隧道都需要在你的项目中安装相应的包（`browserstack-local`、`saucelabs`、`testingbot-tunnel-launcher`、`@lambdatest/node-tunnel`），TestingBot 隧道还需要 Java。`--tunnel <name>` 以该名称启动隧道。`--tunnel external` 不启动任何隧道：当你自行运行隧道时使用它，并传入 `--tunnel-name <name>` 来指定你的隧道所使用的名称。

不带名称的 `--tunnel true` 会为隧道生成一个名称（`wdio-session-<id>`），从而避免两个会话意外共享同一隧道。同一进程中指定相同隧道名称的会话会共享该隧道，并在最后一个会话关闭后停止。每个 CLI 会话都在各自的守护进程中运行并启动自己的隧道，因此请为并发的 CLI 会话指定不同的隧道名称。BrowserStack Local 在使用生成名称时不带 `force` 启动，因此并发的未命名会话各自保留自己的隧道。命名的 BrowserStack 隧道（`--tunnel <name>` 或 `--tunnel-name <name>`）会带 `force` 启动，这会让 BrowserStack 在启动前终止使用同一密钥运行的其他 Local 实例；仅当这些实例已失效时才使用命名隧道。

## WebdriverIO 配置 {#a-webdriverio-config}

`open` 可以接受一个配置文件和一个 capability 索引来代替目标名称：

```sh
npx wdio session open ./wdio.conf.ts 0
```

如果你的项目中有 `tsx`，TypeScript 配置会通过 `tsx` 加载。`tsx` 是可选的：没有它时，配置会通过 Node 类型剥离或 jiti 加载；加载失败的配置会报告 `MISSING_DEPENDENCY` 并给出安装命令。

`--hostname`、`--port`、`--path` 和 `--protocol` 可将会话指向一个已在运行的 WebDriver 端点。关闭会话不会停止该端点。

## 故障排除 {#troubleshooting}

| 消息 | 处理方法 |
| --- | --- |
| `MISSING_DEPENDENCY` | 安装错误中指出的包。`doctor <target>` 会打印相同的安装命令。Electron 需要在你打开的目录中安装 `@wdio/electron-service` 和 `electron`。 |
| `MISSING_APPIUM_DRIVER` | 运行错误中给出的 `npx appium driver install …` 命令。 |
| `MISSING_BINARY` | 将指定的驱动（`tauri-driver` 或 `wdio-dioxus-driver`）放入 `PATH`。 |
| `MISSING_CREDENTIALS` | 导出错误中指出的变量。 |
| `NOT_SUPPORTED` | `macos` 仅适用于 macOS，`windows` 仅适用于 Windows。`swipe` 仅适用于移动端。在 Chrome 和 Electron 上，请将 `[data-testid=Carousel]` 拖到 `aria/Next card` 上。 |
| `No dialog open.` | 提示框未打开。在 Android 上，请等到成功提示框可见后再执行 `dialog accept`。在 Linux Electron 上，`acceptAlert` 之后原生气泡可能仍残留在画面上，同时报告没有对话框。播放器改用页面内对话框和 `click "aria/OK"`。 |
| `The instrumentation process cannot be initialized` | UiAutomator2 未能及时开始监听。在最多 180 秒安装服务器之后，会话为该启动留出 240 秒。在软件模拟器上，使用单 CPU 和 720×1280 皮肤可以让 v2.2.0 apk 进入主屏幕。使用双 CPU 的 1080×2400 镜像会导致 `system_server` 出现 ANR，服务器永远不会开始监听。 |
| `Request timed out! Consider increasing the "connectionRetryTimeout" option.` | 客户端在 Appium 仍在创建会话时放弃了等待。Android 和 iOS 会为第一个请求等待 480 秒，且不会重新发送。 |
| `"wait" is not supported for android (UiAutomator2) sessions.` | `wait` 用于浏览器会话。 |
| `The fingerPrint command is only available for Android.` | `browser.fingerPrint` 是 Android 的调用。iOS 使用 `browser.touchId`。 |
| `App not found:` | 传入一个存在的 apk 路径，或对已安装的应用使用 `--package` 和 `--activity`。 |
| `Pass --package <id>.` | 在 Android 上，`deeplink` 需要 `--package`。 |

## 后续步骤 {#next-steps}

- [快照和引用](/docs/session/snapshots) — 在 `open` 之后读取屏幕
- [命令](/docs/session-commands) — 所有 `open` 标志
- [wdio session](/docs/session) — 默认循环