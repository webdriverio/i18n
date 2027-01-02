---
id: headless-and-display-servers
title: 无头模式与显示服务器
description: 借助测试运行器启动的 Weston 或 Xvfb 虚拟显示，在 Linux CI 和容器中运行有头浏览器和桌面应用，内容包括相关选项、CI 配置方案和故障排除。
---

在 Linux 上，如果没有可用的显示，测试运行器会为本次运行启动一个虚拟显示服务器：优先使用无头模式的 [Weston](https://gitlab.freedesktop.org/wayland/weston)，并以 [Xvfb](https://xorg.freedesktop.org/archive/current/doc/man/man1/Xvfb.1.xhtml)（X Virtual Framebuffer）作为备选。本页介绍何时会启动虚拟显示、如何配置，以及它在 CI 和 Docker 中的行为。大多数情况下，只需在镜像中安装 Weston 或 Xvfb，或在配置中设置 `displayServerAutoInstall: true` 即可。

## 何时使用虚拟显示，何时使用原生无头模式 {#when-to-use-a-virtual-display-vs-native-headless}

在 CI 运行器和容器等没有屏幕的环境中，虚拟显示可以为浏览器和应用提供一个屏幕。以下情况应保留虚拟显示：

- 测试桌面应用，这类应用需要真实的窗口。
- 测试需要有头浏览器，例如要与在可见浏览器中截取的截图基线保持一致。
- Chrome 启动失败并报错 `DevToolsActivePort file doesn't exist` 或 `user data directory is already in use`，详见[故障排除](#troubleshooting)。

对于不需要可见窗口的浏览器测试，原生无头模式（例如 Chrome 的 `--headless=new`）开销更小。使用原生无头模式时，请同时设置 `displayServerEnabled: false`，否则测试运行器仍会启动显示服务器。如果所有浏览器都运行在云服务或远程 Grid 上，也请这样设置，因为本地没有任何程序需要显示。

## 工作原理 {#how-it-works}

测试运行器会在所有服务的 `onPrepare` 钩子之前启动一个显示服务器，并在 `process.env` 上设置其环境变量：

| 变量 | Weston | Xvfb |
|----------|--------|------|
| `WAYLAND_DISPLAY` | `wayland-0` | 不设置 |
| `DISPLAY` | 不设置 | 第一个空闲的显示，例如 `:0` |
| `XDG_RUNTIME_DIR` | 本次运行在 `/tmp` 下的私有目录 | 保持不变 |
| `XDG_SESSION_TYPE`、`GDK_BACKEND`、`ELECTRON_OZONE_PLATFORM_HINT` | `wayland` | `x11` |

工作进程会继承这些变量，服务在 `onPrepare` 中启动的驱动和应用也会继承。浏览器和 GUI 工具包根据这些变量选择 Wayland 或 X11。在 Weston 下，私有的 `XDG_RUNTIME_DIR` 会在本次运行期间替换你原有的值。

显示服务器会一直运行到 `onComplete` 钩子执行完毕，因此服务在清理时仍可使用它。之后测试运行器会停止显示服务器并恢复之前的变量值。如果进程提前退出（包括按下 Ctrl+C），显示服务器也会随之被终止。

只有当以下条件全部满足时，测试运行器才会启动显示服务器：

- 运行在 Linux 上。
- `DISPLAY` 和 `WAYLAND_DISPLAY` 均未设置。
- `displayServerEnabled` 不为 `false`。

如果已经存在显示，测试运行器会直接使用它，不会启动任何服务器。如果只设置了 `WAYLAND_DISPLAY`（例如由 CI 启动的 Weston 设置），测试运行器仍会在本次运行期间将 `XDG_SESSION_TYPE`、`GDK_BACKEND` 和 `ELECTRON_OZONE_PLATFORM_HINT` 设置为 `wayland`。这样可以覆盖继承来的值（例如通过 SSH 登录得到的 `XDG_SESSION_TYPE=tty`），避免浏览器被引导到并不存在服务器的 X11，从而确保浏览器使用正确的显示。即使设置了 `displayServerEnabled: false` 也会如此，因为该选项只控制是否启动显示服务器。

### 使用哪个显示服务器 {#which-display-server-is-used}

在默认的 `displayServer: 'auto'` 下，测试运行器会先尝试 Weston，再尝试 Xvfb。已安装的服务器会优先于任何安装操作被尝试，因此如果已有 Xvfb，就会直接使用它，而不会去安装 Weston。如果 Weston 启动失败，测试运行器会回退到 Xvfb。如果没有任何显示服务器启动成功，测试运行器会记录一条警告，并在没有显示服务器的情况下继续运行。设置 `displayServer: 'wayland'` 或 `displayServer: 'xvfb'` 时，测试运行器只会尝试对应的服务器。

支持 Weston 10 及以上版本。Ubuntu 22.04 和 Debian 11 自带 Weston 9，启用 EPEL 的 Enterprise Linux 9 提供的是 Weston 8，因此在这些系统上请设置 `displayServer: 'xvfb'`。Weston 启动时不带 Xwayland，因此不会提供 `DISPLAY`。如果你的测试或工具需要 X11（例如 `xdotool`、`xclip` 或 Java 应用），请设置 `displayServer: 'xvfb'`。

### 窗口焦点 {#window-focus}

所有工作进程共用同一个显示。在 WebdriverIO v9 中，每个工作进程都被包裹在 `xvfb-run` 中并拥有独立的显示，因此其浏览器始终处于焦点状态。现在，Chrome 和 Edge 等基于 Chromium 的浏览器可能会失去焦点：在 Weston 下没有任何窗口获得焦点，在 Xvfb 下只有最近打开的窗口拥有焦点。WebDriver 输入仍能到达页面，但 `document.hasFocus()` 会返回 `false`，`focus` 事件不会触发，`:focus` 样式也不会生效。如果你的测试依赖焦点，请开启焦点模拟。这是一个实验性的 Chrome DevTools Protocol（CDP）命令，其效果在页面加载之间保持有效：

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    before: async () => {
        if (browser.isChromium) {
            await browser.sendCommandAndGetResult('Emulation.setFocusEmulationEnabled', { enabled: true })
        }
    }
}
```

Firefox 不受影响，因为在 WebDriver 下它会将其页面视为已获得焦点。

### 独立脚本 {#standalone-scripts}

测试运行器会自行启动显示服务器。调用 `remote()` 的独立脚本可以使用 `@wdio/display-server` 中的 `startDisplayDaemonFromConfig` 来启动显示服务器。它接受相同的 `displayServer*` 选项，会在 `process.env` 上设置显示相关变量以便浏览器继承，并在调用 `stop()` 时恢复这些变量：

```ts title="standalone.ts"
import { remote } from 'webdriverio'
import { startDisplayDaemonFromConfig } from '@wdio/display-server'

// 在非 Linux 系统、已存在 X11 显示或未能启动任何显示服务器时返回 null。若已存在
// Wayland 显示，则返回一个句柄，其 stop() 会恢复它所设置的会话变量。
const display = await startDisplayDaemonFromConfig({ displayServerAutoInstall: true })
try {
    const browser = await remote({ capabilities: { browserName: 'chrome' } })
    // ...
    await browser.deleteSession()
} finally {
    await display?.stop()
}
```

你也可以在 `xvfb-run` 下运行脚本，参见[使用现有显示](#using-an-existing-display)。

## 浏览器设置 {#browser-setup}

### 由 WebdriverIO 启动的浏览器 {#browsers-webdriverio-launches}

以下浏览器无需任何配置：

- Chrome 和 Edge 140 及以上版本，以及 Chrome for Testing 135 及以上版本，会遵循显示服务器设置的 `XDG_SESSION_TYPE=wayland`。
- 较旧的 Chrome 和 Edge 会忽略 `XDG_SESSION_TYPE`。对于这些版本，当 Wayland 运行且没有 X 服务器时，WebdriverIO 会在其启动的每个 Chrome 和 Edge 的参数中添加 `--ozone-platform=wayland`，除非参数中已经设置了 `--ozone-platform` 或 `--headless`。
- Electron 应用：Electron 38 及以上版本遵循 `XDG_SESSION_TYPE`，Electron 28 到 37 遵循 `ELECTRON_OZONE_PLATFORM_HINT`（显示服务器同样会设置该变量）。Electron 27 及更早版本依赖 `--ozone-platform=wayland` 标志，WebdriverIO 通过 Chromedriver 启动应用时会添加该标志。
- Firefox 和 GTK 应用（例如 Tauri 应用）会根据 `WAYLAND_DISPLAY` 和 `GDK_BACKEND` 选择 Wayland。120 之前的 Firefox 版本未经测试。

### 非 WebdriverIO 启动的浏览器 {#browsers-webdriverio-doesnt-launch}

Grid 或云服务上的浏览器无需配置，因为它们运行在远程主机的显示上。

由其他程序启动的本地浏览器（例如你自己启动的驱动、Appium 服务器或某个服务自带的启动器）不会获得 WebdriverIO 添加的 `--ozone-platform=wayland` 标志。Chrome 和 Edge 140 及以上版本以及 Electron 28 及以上版本不需要该标志，因为它们遵循会话变量，但较旧的 Chrome 和 Edge 需要。具体做法取决于浏览器的启动时机：

- **在运行期间启动**，例如由服务的 `onPrepare` 启动：较新的浏览器无需任何操作，因为它们会继承显示和会话变量。对于较旧的 Chrome 和 Edge，可以：
  - 设置 `displayServer: 'xvfb'` 以使用 Xvfb，或
  - 设置 `displayServer: 'wayland'`，并在其参数中添加 `--ozone-platform=wayland` 以使用 Weston。
- **在 WebdriverIO 之前启动**，例如由之前的 CI 步骤或其他 shell 启动：它们无法使用 WebdriverIO 启动的显示服务器，因为不会继承其变量。请自行启动显示（参见[使用现有显示](#using-an-existing-display)），然后：
  - 使用 Xvfb，无需其他操作，或
  - 使用 Weston，然后导出 `XDG_SESSION_TYPE=wayland`（Chrome 和 Edge 140 及以上版本、Electron 38 及以上版本）或 `ELECTRON_OZONE_PLATFORM_HINT=wayland`（Electron 28 到 37），并在较旧 Chrome 和 Edge 的参数中添加 `--ozone-platform=wayland`。

## 配置 {#configuration}

所有选项都列在[配置参考](/docs/configuration#displayserverenabled)中。例如：

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    // 如果未安装显示服务器，则自动安装一个
    displayServerAutoInstall: true
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    // 始终使用较小尺寸的 Xvfb，并通过假定运行在 root 容器中的自定义命令进行安装
    displayServer: 'xvfb',
    displayServerAutoInstall: true,
    displayServerAutoInstallCommand: 'apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y xvfb',
    displayServerWidth: 1280,
    displayServerHeight: 720
}
```

自定义命令由两种服务器共用。在 `displayServer: 'auto'` 下，该命令会先为 Weston 运行一次；只有当 Weston 仍不可用或启动失败、且 Xvfb 仍未安装时，才会再为 Xvfb 运行一次。请像本示例这样，将 `displayServer` 设置为你的命令所安装的服务器。

v9 中的 `autoXvfb` 和 `xvfb*` 选项已被弃用，并将在 v11 中移除。替代选项请参见 [v10 迁移指南](/docs/v10-migration#virtual-displays-on-linux)。

## CI 与 Docker {#ci-and-docker}

在镜像中预装显示服务器，或设置 `displayServerAutoInstall: true` 以在运行开始时安装。

### 预装显示服务器 {#preinstalling-a-display-server}

#### Weston {#weston}

在 Ubuntu 24.04 或 Debian 12 及以上版本上：

```Dockerfile
RUN apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y weston
```

在 RHEL 10 和 Oracle Linux 10 上，请按照 [EPEL 文档](https://docs.fedoraproject.org/en-US/epel/getting-started/)自行启用 EPEL 和 CodeReady Builder，然后安装 `weston`。

如果要用你自己的 Weston 包裹测试运行器（参见[使用现有显示](#using-an-existing-display)），还需安装 `xwayland-run`。Debian 13、Ubuntu 24.04、Fedora 和 openSUSE Tumbleweed 都提供了该软件包。如果没有它，你需要在后台以独立的 `XDG_RUNTIME_DIR` 和 `WAYLAND_DISPLAY` 启动 Weston，并在启动 WebdriverIO 之前等待其套接字就绪。或者，改用 Xvfb。

#### Xvfb {#xvfb}

在 Ubuntu 或 Debian 上：

```Dockerfile
RUN apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y xvfb
```

Ubuntu 22.04 和 Debian 11 自带的 Weston 版本过旧，因此请在这些系统上使用 Xvfb。如果只安装了 Xvfb，测试运行器无需额外配置即可使用它。

对于其他发行版，请使用[自动安装支持](#automatic-installation-support)中列出的软件包名称。

### 使用现有显示 {#using-an-existing-display}

如果你的 CI 已经提供了显示，测试运行器会直接使用它，不会启动任何服务器。

要使用 Weston，请用 `xwayland-run` 软件包中的 `wlheadless-run` 包裹测试运行器。它会为 Weston 提供私有运行时目录并等待其套接字就绪，以下标志与测试运行器启动 Weston 时使用的一致：

```sh
wlheadless-run -c weston --renderer=pixman --idle-time=0 -- npx wdio run wdio.conf.ts
```

要使用 Xvfb，请用 `xvfb-run` 包裹测试运行器：

```sh
xvfb-run -a npx wdio run wdio.conf.ts
```

## 自动安装支持 {#automatic-installation-support}

`displayServerAutoInstall` 支持以下包管理器。安装过程是非交互式的，超时时间为 240 秒。使用其他包管理器时，请自行安装显示服务器。

| 包管理器 | 发行版 | Weston | Xvfb |
|-----------------|---------------|--------|------|
| `apt-get` | Ubuntu、Debian | `weston` | `xvfb` |
| `dnf` | Fedora、CentOS Stream、RHEL、Rocky Linux、AlmaLinux | `weston` | `xorg-x11-server-Xvfb` |
| `zypper` | openSUSE、SUSE Linux Enterprise | `weston` | `xvfb-run` |
| `pacman` | Arch Linux、Manjaro | `weston` | `xorg-server-xvfb` |
| `apk` | Alpine Linux | `weston` `weston-backend-headless` `weston-shell-desktop` | `xvfb-run` |
| `xbps-install` | Void Linux | `weston` | `xvfb-run` |

- 在 Arch Linux 上，由于 Arch 不支持部分升级，安装时会运行 `pacman -Syu` 进行完整的系统升级。在较旧的镜像上，这可能超过 240 秒的限制，因此请在该系统上预装显示服务器。
- Enterprise Linux 10 没有 Xvfb，并且仅在 EPEL 中提供 Weston，而 EPEL 需要 CRB。在 CentOS Stream、AlmaLinux 和 Rocky Linux 上，安装过程会启用这两者并保持启用状态。在 RHEL 和 Oracle Linux 上，请自行设置，参见[预装显示服务器](#preinstalling-a-display-server)。

## 日志 {#logs}

显示服务器运行在启动器进程中，因此其消息位于启动器日志中：即 `outputDir` 中的 `wdio.log`，如果未设置 `outputDir`，则输出到终端。日志会显示启动了哪个显示服务器以及它设置了哪些变量。如需更多细节，可提高其日志级别：

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    outputDir: './logs',
    logLevels: { '@wdio/display-server': 'debug' }
}
```

## 故障排除 {#troubleshooting}

### Chrome 启动失败并报错 `DevToolsActivePort file doesn't exist` {#chrome-fails-with-devtoolsactiveport-file-doesnt-exist}

完整消息为 `Chrome failed to start: exited abnormally. (DevToolsActivePort file doesn't exist)`。常见原因是有头 Chrome 没有可用于打开窗口的显示。请检查[启动器日志](#logs)中启动了哪个显示服务器。如果没有启动任何服务器，请参见[启动器日志显示 `No display server could be started`](#the-launcher-log-shows-no-display-server-could-be-started)。如果你的测试不需要可见窗口，请改用原生无头模式，参见[何时使用虚拟显示，何时使用原生无头模式](#when-to-use-a-virtual-display-vs-native-headless)。

### Chrome 启动失败并报错 `user data directory is already in use` {#chrome-fails-with-user-data-directory-is-already-in-use}

完整消息以 `session not created: probably user data directory is already in use` 开头。这条消息往往具有误导性：它通常意味着浏览器崩溃后使用上一个实例的配置文件目录重新启动。稳定的显示通常可以解决该问题。如果仍未解决，请为每个会话传入唯一的 `--user-data-dir`。如果未设置 `--user-data-dir`，ChromeDriver 会为每个会话使用新的临时配置文件。WebdriverIO 从不更改或删除你设置的 `--user-data-dir`，因此如需保留配置文件，请设置该参数。

### 启动器日志显示 `No display server could be started` {#the-launcher-log-shows-no-display-server-could-be-started}

完整消息为 `No display server could be started; continuing without a virtual display`。这表示没有安装任何显示服务器，或没有服务器启动成功。之前的消息会说明原因：

- `wayland not found. To enable auto-install, set 'displayServerAutoInstall: true' in your WDIO config.` 或 `xvfb not found. To enable auto-install, set 'displayServerAutoInstall: true' in your WDIO config.`：未安装任何服务器，且自动安装处于关闭状态。
- `wayland failed to start: ...` 或 `xvfb failed to start: ...`：其后是服务器的错误输出。
- `Failed to install Weston` 或 `Failed to install Xvfb`：安装失败。
- `wayland still not found after installing` 或 `xvfb still not found after installing`：安装成功，但并未提供该服务器，例如自定义的 `displayServerAutoInstallCommand` 只安装了另一种服务器。请将 `displayServer` 设置为你的命令所安装的服务器。

请在镜像中安装 Weston 或 Xvfb，或设置 `displayServerAutoInstall: true`。

### Xvfb 退出并报错 `Failed to find a socket to listen on` {#xvfb-exits-with-failed-to-find-a-socket-to-listen-on}

Xvfb 会在 `/tmp/.X11-unix` 中创建其套接字。如果该目录已存在，它必须对测试用户可写，例如权限模式为 `1777`。

### Chrome 或 Electron 在 Weston 下失败并报错 `Missing X server or $DISPLAY` {#chrome-or-electron-fails-under-weston-with-missing-x-server-or-display}

浏览器尝试使用 X11 而不是 Wayland。如果它不是由 WebdriverIO 启动的，请参见[非 WebdriverIO 启动的浏览器](#browsers-webdriverio-doesnt-launch)。否则，请从其参数中移除 `--ozone-platform=x11`。

### 依赖焦点的测试在 Chrome 或 Edge 中失败 {#focus-dependent-tests-fail-in-chrome-or-edge}

`document.hasFocus()` 返回 `false`，因为共享显示上的页面可能没有焦点。请开启焦点模拟，参见[窗口焦点](#window-focus)。

### X11 工具或应用在 Weston 下失败并报错 `cannot open display` 或 `Can't open display` {#an-x11-tool-or-app-fails-under-weston-with-cannot-open-display-or-cant-open-display}

Weston 不提供 `DISPLAY`。请设置 `displayServer: 'xvfb'`，让测试运行器改为启动 Xvfb。如果 Weston 是你自己启动的，请用 `xvfb-run` 包裹运行，因为测试运行器会使用现有显示，而不会另行启动。

## 后续步骤 {#next-steps}

- [配置](/docs/configuration#displayserverenabled)参考，了解每个 `displayServer*` 选项。
- [v10 迁移指南](/docs/v10-migration#virtual-displays-on-linux)，了解 v9 选项 `autoXvfb` 和 `xvfb*` 的替代方案。
- [Docker](/docs/docker) 和 [GitHub Actions](/docs/githubactions)，在 CI 中运行测试套件。
- [桌面应用](/docs/platforms/desktop#linux)，了解在 Linux 上测试 Electron、Tauri 和 Dioxus 应用。