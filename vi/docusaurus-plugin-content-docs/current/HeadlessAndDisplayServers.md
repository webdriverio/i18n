---
id: headless-and-display-servers
title: Chế độ Headless & Display Server
description: Chạy trình duyệt có giao diện và ứng dụng desktop trên Linux CI và trong container với màn hình ảo Weston hoặc Xvfb do testrunner khởi động, bao gồm các tùy chọn, công thức cho CI và cách khắc phục sự cố.
---

Trên Linux, khi không có màn hình nào khả dụng, testrunner sẽ khởi động một display server ảo cho lần chạy: [Weston](https://gitlab.freedesktop.org/wayland/weston) ở chế độ headless, hoặc [Xvfb](https://xorg.freedesktop.org/archive/current/doc/man/man1/Xvfb.1.xhtml) (X Virtual Framebuffer) làm phương án dự phòng. Trang này trình bày khi nào điều đó xảy ra, cách cấu hình và cách nó hoạt động trong CI và Docker. Trong hầu hết các thiết lập, bạn chỉ cần cài Weston hoặc Xvfb trong image của mình, hoặc đặt `displayServerAutoInstall: true` trong cấu hình.

## Khi nào dùng màn hình ảo và khi nào dùng headless gốc {#when-to-use-a-virtual-display-vs-native-headless}

Màn hình ảo cung cấp cho trình duyệt và ứng dụng một màn hình ở những nơi không có, chẳng hạn như trên CI runner và trong container. Hãy giữ nó khi:

- Bạn kiểm thử ứng dụng desktop, vốn cần một cửa sổ thật.
- Các bài kiểm thử của bạn cần trình duyệt có giao diện, ví dụ để khớp với ảnh chụp màn hình gốc được chụp bằng trình duyệt hiển thị.
- Chrome không khởi động được với lỗi `DevToolsActivePort file doesn't exist` hoặc `user data directory is already in use`, như mô tả trong phần [Khắc phục sự cố](#troubleshooting).

Với các bài kiểm thử trình duyệt không cần cửa sổ hiển thị, chế độ headless gốc, chẳng hạn `--headless=new` của Chrome, có chi phí thấp hơn. Hãy đặt `displayServerEnabled: false` khi dùng nó, nếu không testrunner vẫn sẽ khởi động một display server. Làm tương tự khi tất cả trình duyệt của bạn chạy trên dịch vụ đám mây hoặc grid từ xa, vì không có gì cục bộ cần màn hình.

## Cách hoạt động {#how-it-works}

Testrunner khởi động một display server trước hook `onPrepare` của bất kỳ service nào và đặt các biến môi trường của nó vào `process.env`:

| Biến | Weston | Xvfb |
|----------|--------|------|
| `WAYLAND_DISPLAY` | `wayland-0` | không được đặt |
| `DISPLAY` | không được đặt | màn hình trống đầu tiên, chẳng hạn `:0` |
| `XDG_RUNTIME_DIR` | một thư mục riêng dưới `/tmp` cho lần chạy | không thay đổi |
| `XDG_SESSION_TYPE`, `GDK_BACKEND`, `ELECTRON_OZONE_PLATFORM_HINT` | `wayland` | `x11` |

Các worker kế thừa những biến này, và các driver cũng như ứng dụng mà service khởi động trong `onPrepare` cũng vậy. Trình duyệt và bộ công cụ GUI chọn Wayland hoặc X11 dựa trên chúng. Với Weston, `XDG_RUNTIME_DIR` riêng sẽ thay thế mọi giá trị bạn đã có cho lần chạy.

Display server tiếp tục chạy cho đến khi các hook `onComplete` hoàn tất, để các service vẫn có thể sử dụng nó trong khi dọn dẹp. Sau đó testrunner dừng nó và khôi phục các giá trị trước đó. Nếu tiến trình thoát sớm hơn, kể cả khi nhấn Ctrl+C, display server cũng bị kết thúc theo.

Testrunner chỉ khởi động display server khi tất cả các điều kiện sau đều đúng:

- Nó chạy trên Linux.
- Cả `DISPLAY` lẫn `WAYLAND_DISPLAY` đều không được đặt.
- `displayServerEnabled` không phải là `false`.

Nếu đã có màn hình, testrunner sẽ dùng nó và không khởi động gì cả. Khi chỉ có `WAYLAND_DISPLAY` được đặt, ví dụ bởi một Weston mà CI của bạn khởi động, testrunner vẫn đặt `XDG_SESSION_TYPE`, `GDK_BACKEND` và `ELECTRON_OZONE_PLATFORM_HINT` thành `wayland` cho lần chạy. Điều này đảm bảo trình duyệt dùng đúng màn hình bằng cách ghi đè các giá trị kế thừa, chẳng hạn `XDG_SESSION_TYPE=tty` từ phiên đăng nhập SSH, vốn sẽ đẩy chúng sang X11, nơi không có server nào. Nó làm điều này ngay cả với `displayServerEnabled: false`, vì tùy chọn này chỉ kiểm soát việc có khởi động display server hay không.

### Display server nào được sử dụng {#which-display-server-is-used}

Với mặc định `displayServer: 'auto'`, testrunner thử Weston trước và Xvfb sau. Các server đã cài đặt được thử trước khi cài đặt bất cứ thứ gì, vì vậy một Xvfb có sẵn sẽ được dùng thay vì cài Weston. Nếu Weston không khởi động được, testrunner chuyển sang Xvfb. Nếu không có display server nào khởi động, testrunner ghi một cảnh báo và lần chạy tiếp tục mà không có display server. Với `displayServer: 'wayland'` hoặc `displayServer: 'xvfb'`, testrunner chỉ thử server đó.

Weston 10 trở lên được hỗ trợ. Ubuntu 22.04 và Debian 11 đi kèm Weston 9, còn Enterprise Linux 9 với EPEL được bật thì có Weston 8, vì vậy hãy đặt `displayServer: 'xvfb'` ở đó. Weston khởi động mà không có Xwayland, nên nó không cung cấp `DISPLAY`. Nếu bài kiểm thử hoặc công cụ của bạn cần X11, ví dụ `xdotool`, `xclip` hoặc một ứng dụng Java, hãy đặt `displayServer: 'xvfb'`.

### Focus cửa sổ {#window-focus}

Tất cả worker dùng chung một màn hình. Trong WebdriverIO v9, mỗi worker được bọc trong `xvfb-run` và có màn hình riêng, nên trình duyệt của nó luôn có focus. Giờ đây, các trình duyệt dựa trên Chromium như Chrome và Edge có thể không có focus: với Weston, không cửa sổ nào nhận focus, còn với Xvfb, chỉ cửa sổ được mở gần nhất có focus. Input của WebDriver vẫn đến được trang, nhưng `document.hasFocus()` trả về `false`, các sự kiện `focus` không kích hoạt và style `:focus` không được áp dụng. Nếu bài kiểm thử của bạn phụ thuộc vào focus, hãy bật giả lập focus, một lệnh thử nghiệm của Chrome DevTools Protocol (CDP) được duy trì qua các lần tải trang:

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

Firefox không bị ảnh hưởng, vì dưới WebDriver nó coi các trang của mình là đang có focus.

### Script độc lập {#standalone-scripts}

Testrunner tự khởi động display server. Một script độc lập gọi `remote()` có thể khởi động display server bằng `startDisplayDaemonFromConfig` từ `@wdio/display-server`. Hàm này nhận cùng các tùy chọn `displayServer*`, đặt các biến của màn hình vào `process.env` để trình duyệt kế thừa, và khôi phục chúng khi gọi `stop()`:

```ts title="standalone.ts"
import { remote } from 'webdriverio'
import { startDisplayDaemonFromConfig } from '@wdio/display-server'

// null khi không chạy trên Linux, khi đã có màn hình X11, hoặc khi không có server nào khởi động. Với một màn hình
// Wayland có sẵn, nó trả về một handle mà stop() sẽ khôi phục các biến phiên đã đặt.
const display = await startDisplayDaemonFromConfig({ displayServerAutoInstall: true })
try {
    const browser = await remote({ capabilities: { browserName: 'chrome' } })
    // ...
    await browser.deleteSession()
} finally {
    await display?.stop()
}
```

Bạn cũng có thể chạy script dưới `xvfb-run`, như trong [Sử dụng màn hình có sẵn](#using-an-existing-display).

## Thiết lập trình duyệt {#browser-setup}

### Trình duyệt do WebdriverIO khởi chạy {#browsers-webdriverio-launches}

Các trình duyệt này không cần cấu hình:

- Chrome và Edge 140 trở lên, cùng Chrome for Testing 135 trở lên, tuân theo `XDG_SESSION_TYPE=wayland` mà display server đặt.
- Chrome và Edge cũ hơn bỏ qua `XDG_SESSION_TYPE`. Với chúng, WebdriverIO thêm `--ozone-platform=wayland` vào args của mọi Chrome và Edge mà nó khởi chạy khi Wayland đang chạy mà không có X server, trừ khi args đã đặt `--ozone-platform` hoặc `--headless`.
- Ứng dụng Electron: Electron 38 trở lên tuân theo `XDG_SESSION_TYPE`, và Electron 28 đến 37 tuân theo `ELECTRON_OZONE_PLATFORM_HINT`, biến mà display server cũng đặt. Electron 27 trở về trước dựa vào flag `--ozone-platform=wayland`, được WebdriverIO thêm vào khi khởi động ứng dụng qua Chromedriver.
- Firefox và ứng dụng GTK, chẳng hạn ứng dụng Tauri, chọn Wayland dựa trên `WAYLAND_DISPLAY` và `GDK_BACKEND`. Firefox trước 120 chưa được kiểm thử.

### Trình duyệt không do WebdriverIO khởi chạy {#browsers-webdriverio-doesnt-launch}

Trình duyệt trên grid hoặc dịch vụ đám mây không cần cấu hình, vì chúng chạy trên màn hình của máy chủ từ xa.

Trình duyệt cục bộ do thứ khác khởi chạy, chẳng hạn một driver bạn đã khởi động, một Appium server hoặc trình khởi chạy riêng của một service, không nhận được flag `--ozone-platform=wayland` của WebdriverIO. Chrome và Edge 140 trở lên, cùng Electron 28 trở lên, không cần flag này vì chúng tuân theo các biến phiên, nhưng Chrome và Edge cũ hơn thì cần. Cách xử lý phụ thuộc vào thời điểm trình duyệt khởi động:

- **Trong lần chạy**, ví dụ từ `onPrepare` của một service, trình duyệt mới hơn không cần gì, vì chúng kế thừa màn hình và các biến phiên. Với Chrome và Edge cũ hơn, hãy:
  - đặt `displayServer: 'xvfb'` để dùng Xvfb, hoặc
  - đặt `displayServer: 'wayland'` và thêm `--ozone-platform=wayland` vào args của chúng để dùng Weston.
- **Trước WebdriverIO**, ví dụ từ một bước CI trước đó hoặc một shell khác, chúng không thể dùng display server do WebdriverIO khởi động, vì chúng không kế thừa các biến của nó. Hãy tự khởi động màn hình, như trong [Sử dụng màn hình có sẵn](#using-an-existing-display), và:
  - dùng Xvfb, không cần thêm gì, hoặc
  - dùng Weston, sau đó export `XDG_SESSION_TYPE=wayland` (Chrome và Edge 140 trở lên, Electron 38 trở lên) hoặc `ELECTRON_OZONE_PLATFORM_HINT=wayland` (Electron 28 đến 37), và thêm `--ozone-platform=wayland` vào args của Chrome và Edge cũ hơn.

## Cấu hình {#configuration}

Tất cả các tùy chọn được liệt kê trong [tài liệu tham khảo cấu hình](/docs/configuration#displayserverenabled). Ví dụ:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    // Cài đặt một display server nếu chưa có server nào được cài
    displayServerAutoInstall: true
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    // Luôn dùng Xvfb với kích thước nhỏ hơn, được cài bằng lệnh tùy chỉnh giả định container chạy với quyền root
    displayServer: 'xvfb',
    displayServerAutoInstall: true,
    displayServerAutoInstallCommand: 'apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y xvfb',
    displayServerWidth: 1280,
    displayServerHeight: 720
}
```

Lệnh tùy chỉnh được dùng chung cho cả hai server. Với `displayServer: 'auto'`, nó chạy cho Weston trước, và chạy lại cho Xvfb chỉ khi Weston vẫn chưa khả dụng hoặc không khởi động được và Xvfb vẫn còn thiếu. Hãy đặt `displayServer` thành server mà lệnh của bạn cài đặt, như ví dụ này.

Các tùy chọn `autoXvfb` và `xvfb*` của v9 đã bị deprecated và sẽ bị loại bỏ trong v11. Xem [hướng dẫn chuyển đổi lên v10](/docs/v10-migration#virtual-displays-on-linux) để biết các tùy chọn thay thế.

## CI và Docker {#ci-and-docker}

Cài sẵn một display server trong image của bạn, hoặc đặt `displayServerAutoInstall: true` để cài đặt khi lần chạy bắt đầu.

### Cài sẵn display server {#preinstalling-a-display-server}

#### Weston {#weston}

Trên Ubuntu 24.04 hoặc Debian 12 trở lên:

```Dockerfile
RUN apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y weston
```

Trên RHEL 10 và Oracle Linux 10, hãy tự bật EPEL và CodeReady Builder theo [tài liệu EPEL](https://docs.fedoraproject.org/en-US/epel/getting-started/), sau đó cài `weston`.

Để bọc testrunner trong một Weston của riêng bạn, như trong [Sử dụng màn hình có sẵn](#using-an-existing-display), hãy cài thêm `xwayland-run`. Gói này có sẵn cho Debian 13, Ubuntu 24.04, Fedora và openSUSE Tumbleweed. Nếu không có nó, bạn cần khởi động Weston ở chế độ nền với `XDG_RUNTIME_DIR` và `WAYLAND_DISPLAY` riêng, và chờ socket của nó trước khi khởi động WebdriverIO. Ngoài ra, bạn có thể dùng Xvfb.

#### Xvfb {#xvfb}

Trên Ubuntu hoặc Debian:

```Dockerfile
RUN apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y xvfb
```

Ubuntu 22.04 và Debian 11 đi kèm một phiên bản Weston quá cũ, vì vậy hãy dùng Xvfb ở đó. Khi chỉ có Xvfb được cài đặt, testrunner sẽ dùng nó mà không cần cấu hình thêm.

Với các bản phân phối khác, hãy dùng tên gói trong [Hỗ trợ cài đặt tự động](#automatic-installation-support).

### Sử dụng màn hình có sẵn {#using-an-existing-display}

Nếu CI của bạn đã cung cấp màn hình, testrunner sẽ dùng nó và không khởi động gì cả.

Để dùng Weston, hãy bọc testrunner bằng `wlheadless-run` từ gói `xwayland-run`. Nó cung cấp cho Weston một thư mục runtime riêng và chờ socket của nó, và các flag khớp với Weston mà testrunner khởi động:

```sh
wlheadless-run -c weston --renderer=pixman --idle-time=0 -- npx wdio run wdio.conf.ts
```

Để dùng Xvfb, hãy bọc testrunner bằng `xvfb-run`:

```sh
xvfb-run -a npx wdio run wdio.conf.ts
```

## Hỗ trợ cài đặt tự động {#automatic-installation-support}

`displayServerAutoInstall` hoạt động với các trình quản lý gói bên dưới. Việc cài đặt diễn ra không tương tác và hết thời gian chờ sau 240 giây. Với bất kỳ trình quản lý gói nào khác, hãy tự cài đặt display server.

| Trình quản lý gói | Bản phân phối | Weston | Xvfb |
|-----------------|---------------|--------|------|
| `apt-get` | Ubuntu, Debian | `weston` | `xvfb` |
| `dnf` | Fedora, CentOS Stream, RHEL, Rocky Linux, AlmaLinux | `weston` | `xorg-x11-server-Xvfb` |
| `zypper` | openSUSE, SUSE Linux Enterprise | `weston` | `xvfb-run` |
| `pacman` | Arch Linux, Manjaro | `weston` | `xorg-server-xvfb` |
| `apk` | Alpine Linux | `weston` `weston-backend-headless` `weston-shell-desktop` | `xvfb-run` |
| `xbps-install` | Void Linux | `weston` | `xvfb-run` |

- Trên Arch Linux, việc cài đặt chạy `pacman -Syu`, tức nâng cấp toàn bộ hệ thống, vì Arch không hỗ trợ nâng cấp từng phần. Trên một image lỗi thời, việc này có thể vượt quá giới hạn 240 giây, vì vậy hãy cài sẵn display server ở đó.
- Enterprise Linux 10 không có Xvfb và chỉ cung cấp Weston trong EPEL, vốn cần CRB. Trên CentOS Stream, AlmaLinux và Rocky Linux, quá trình cài đặt bật cả hai và giữ chúng ở trạng thái bật. Trên RHEL và Oracle Linux, hãy tự thiết lập chúng, như trong [Cài sẵn display server](#preinstalling-a-display-server).

## Log {#logs}

Display server chạy trong tiến trình launcher, nên các thông báo của nó nằm trong log của launcher: `wdio.log` trong `outputDir` của bạn, hoặc trên terminal nếu `outputDir` không được đặt. Log cho biết display server nào đã khởi động và các biến mà nó đã đặt. Để xem chi tiết hơn, hãy nâng mức log của nó:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    outputDir: './logs',
    logLevels: { '@wdio/display-server': 'debug' }
}
```

## Khắc phục sự cố {#troubleshooting}

### Chrome lỗi với `DevToolsActivePort file doesn't exist` {#chrome-fails-with-devtoolsactiveport-file-doesnt-exist}

Thông báo đầy đủ là `Chrome failed to start: exited abnormally. (DevToolsActivePort file doesn't exist)`. Một nguyên nhân phổ biến là Chrome có giao diện không có màn hình để mở cửa sổ. Hãy kiểm tra [log của launcher](#logs) để xem display server nào đã khởi động. Nếu không có server nào, xem [Log của launcher hiển thị `No display server could be started`](#the-launcher-log-shows-no-display-server-could-be-started). Nếu bài kiểm thử của bạn không cần cửa sổ hiển thị, hãy dùng chế độ headless gốc, như trong [Khi nào dùng màn hình ảo và khi nào dùng headless gốc](#when-to-use-a-virtual-display-vs-native-headless).

### Chrome lỗi với `user data directory is already in use` {#chrome-fails-with-user-data-directory-is-already-in-use}

Thông báo đầy đủ bắt đầu bằng `session not created: probably user data directory is already in use`. Thông báo này thường gây hiểu lầm: nó thường có nghĩa là trình duyệt đã bị crash và khởi động lại với thư mục profile của phiên bản trước. Một màn hình ổn định thường giải quyết được vấn đề. Nếu không, hãy truyền một `--user-data-dir` duy nhất cho mỗi phiên. Khi không có `--user-data-dir`, ChromeDriver dùng một profile tạm thời mới cho mỗi phiên. WebdriverIO không bao giờ thay đổi hoặc xóa `--user-data-dir` mà bạn đặt, vì vậy hãy đặt một giá trị để giữ lại profile.

### Log của launcher hiển thị `No display server could be started` {#the-launcher-log-shows-no-display-server-could-be-started}

Thông báo đầy đủ là `No display server could be started; continuing without a virtual display`. Không có display server nào được cài đặt, hoặc không có server nào khởi động. Các thông báo trước đó cho biết lý do:

- `wayland not found. To enable auto-install, set 'displayServerAutoInstall: true' in your WDIO config.` hoặc `xvfb not found. To enable auto-install, set 'displayServerAutoInstall: true' in your WDIO config.`: không có gì được cài đặt và tính năng tự động cài đặt đang tắt.
- `wayland failed to start: ...` hoặc `xvfb failed to start: ...`: đầu ra lỗi của server sẽ theo sau.
- `Failed to install Weston` hoặc `Failed to install Xvfb`: việc cài đặt thất bại.
- `wayland still not found after installing` hoặc `xvfb still not found after installing`: việc cài đặt thành công nhưng không cung cấp server đó, ví dụ vì một `displayServerAutoInstallCommand` tùy chỉnh chỉ cài server còn lại. Hãy đặt `displayServer` thành server mà lệnh của bạn cài đặt.

Hãy cài Weston hoặc Xvfb trong image của bạn, hoặc đặt `displayServerAutoInstall: true`.

### Xvfb thoát với `Failed to find a socket to listen on` {#xvfb-exits-with-failed-to-find-a-socket-to-listen-on}

Xvfb tạo socket của nó trong `/tmp/.X11-unix`. Nếu thư mục đó tồn tại, nó phải cho phép người dùng kiểm thử ghi, như mode `1777`.

### Chrome hoặc Electron lỗi dưới Weston với `Missing X server or $DISPLAY` {#chrome-or-electron-fails-under-weston-with-missing-x-server-or-display}

Trình duyệt đã thử X11 thay vì Wayland. Nếu WebdriverIO không khởi chạy nó, xem [Trình duyệt không do WebdriverIO khởi chạy](#browsers-webdriverio-doesnt-launch). Nếu không, hãy xóa `--ozone-platform=x11` khỏi args của nó.

### Các bài kiểm thử phụ thuộc focus thất bại trong Chrome hoặc Edge {#focus-dependent-tests-fail-in-chrome-or-edge}

`document.hasFocus()` trả về `false` vì các trang trên màn hình dùng chung có thể không có focus. Hãy bật giả lập focus, như trong [Focus cửa sổ](#window-focus).

### Một công cụ hoặc ứng dụng X11 lỗi dưới Weston với `cannot open display` hoặc `Can't open display` {#an-x11-tool-or-app-fails-under-weston-with-cannot-open-display-or-cant-open-display}

Weston không cung cấp `DISPLAY`. Hãy đặt `displayServer: 'xvfb'` để testrunner khởi động Xvfb thay thế. Nếu bạn tự khởi động Weston, hãy bọc lần chạy bằng `xvfb-run`, vì testrunner sẽ dùng màn hình có sẵn thay vì khởi động một màn hình mới.

## Bước tiếp theo {#next-steps}

- Tài liệu tham khảo [Cấu hình](/docs/configuration#displayserverenabled) cho mọi tùy chọn `displayServer*`.
- [Hướng dẫn chuyển đổi lên v10](/docs/v10-migration#virtual-displays-on-linux) để biết các tùy chọn thay thế cho `autoXvfb` và `xvfb*` của v9.
- [Docker](/docs/docker) và [GitHub Actions](/docs/githubactions) để chạy bộ kiểm thử của bạn trong CI.
- [Ứng dụng Desktop](/docs/platforms/desktop#linux) cho Electron, Tauri và Dioxus trên Linux.