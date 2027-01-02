---
id: headless-and-display-servers
title: 헤드리스 및 디스플레이 서버
description: 테스트러너가 시작하는 Weston 또는 Xvfb 가상 디스플레이를 사용하여 Linux CI 및 컨테이너에서 헤드 모드 브라우저와 데스크톱 앱을 실행하는 방법을 옵션, CI 구성 예시, 문제 해결과 함께 설명합니다.
---

Linux에서 사용 가능한 디스플레이가 없으면 테스트러너는 실행을 위해 가상 디스플레이 서버를 시작합니다. 헤드리스 모드의 [Weston](https://gitlab.freedesktop.org/wayland/weston)을 사용하거나, 대체 수단으로 [Xvfb](https://xorg.freedesktop.org/archive/current/doc/man/man1/Xvfb.1.xhtml)(X Virtual Framebuffer)를 사용합니다. 이 페이지에서는 이러한 동작이 언제 일어나는지, 어떻게 구성하는지, CI와 Docker에서 어떻게 동작하는지를 다룹니다. 대부분의 환경에서는 이미지에 Weston 또는 Xvfb를 설치하거나, 설정에 `displayServerAutoInstall: true`를 지정하기만 하면 됩니다.

## 가상 디스플레이와 네이티브 헤드리스 중 언제 무엇을 사용할까 {#when-to-use-a-virtual-display-vs-native-headless}

가상 디스플레이는 CI 러너나 컨테이너처럼 화면이 없는 곳에서 브라우저와 앱에 화면을 제공합니다. 다음과 같은 경우에는 가상 디스플레이를 유지하세요:

- 실제 창이 필요한 데스크톱 앱을 테스트하는 경우.
- 테스트에 헤드 모드 브라우저가 필요한 경우. 예를 들어, 보이는 브라우저로 촬영한 스크린샷 기준 이미지와 비교해야 하는 경우.
- [문제 해결](#troubleshooting)에 설명된 대로 Chrome이 `DevToolsActivePort file doesn't exist` 또는 `user data directory is already in use` 오류로 시작에 실패하는 경우.

보이는 창이 필요 없는 브라우저 테스트의 경우, Chrome의 `--headless=new`와 같은 네이티브 헤드리스 모드가 오버헤드가 더 적습니다. 이 경우 `displayServerEnabled: false`를 함께 설정하세요. 그렇지 않으면 테스트러너가 여전히 디스플레이 서버를 시작합니다. 모든 브라우저가 클라우드 서비스나 원격 그리드에서 실행되는 경우에도 로컬에서 디스플레이가 필요 없으므로 동일하게 설정하세요.

## 동작 방식 {#how-it-works}

테스트러너는 어떤 서비스의 `onPrepare` 훅보다도 먼저 디스플레이 서버 하나를 시작하고, 해당 환경 변수를 `process.env`에 설정합니다:

| 변수 | Weston | Xvfb |
|----------|--------|------|
| `WAYLAND_DISPLAY` | `wayland-0` | 설정되지 않음 |
| `DISPLAY` | 설정되지 않음 | 첫 번째로 사용 가능한 디스플레이(예: `:0`) |
| `XDG_RUNTIME_DIR` | 실행을 위한 `/tmp` 아래의 전용 디렉터리 | 변경되지 않음 |
| `XDG_SESSION_TYPE`, `GDK_BACKEND`, `ELECTRON_OZONE_PLATFORM_HINT` | `wayland` | `x11` |

워커는 이 변수들을 상속하며, 서비스가 `onPrepare`에서 시작하는 드라이버와 앱도 마찬가지입니다. 브라우저와 GUI 툴킷은 이 변수들을 보고 Wayland 또는 X11을 선택합니다. Weston에서는 실행 중에 전용 `XDG_RUNTIME_DIR`이 기존에 설정된 값을 대체합니다.

디스플레이 서버는 `onComplete` 훅이 끝날 때까지 계속 실행되므로, 서비스는 종료 처리 중에도 이를 사용할 수 있습니다. 그런 다음 테스트러너는 디스플레이 서버를 중지하고 이전 값을 복원합니다. Ctrl+C를 포함하여 프로세스가 더 일찍 종료되면 디스플레이 서버도 함께 종료됩니다.

테스트러너는 다음 조건이 모두 충족될 때만 디스플레이 서버를 시작합니다:

- Linux에서 실행되는 경우.
- `DISPLAY`와 `WAYLAND_DISPLAY`가 모두 설정되지 않은 경우.
- `displayServerEnabled`가 `false`가 아닌 경우.

디스플레이가 이미 존재하면 테스트러너는 그것을 사용하고 아무것도 시작하지 않습니다. 예를 들어 CI가 시작한 Weston에 의해 `WAYLAND_DISPLAY`만 설정된 경우에도, 테스트러너는 실행 동안 `XDG_SESSION_TYPE`, `GDK_BACKEND`, `ELECTRON_OZONE_PLATFORM_HINT`를 `wayland`로 설정합니다. 이는 SSH 로그인에서 비롯된 `XDG_SESSION_TYPE=tty`처럼 서버가 없는 X11로 브라우저를 보내는 상속된 값을 덮어써서, 브라우저가 올바른 디스플레이를 사용하도록 보장합니다. 이 동작은 `displayServerEnabled: false`인 경우에도 수행되며, 이 옵션은 디스플레이 서버를 시작할지 여부만 제어합니다.

### 어떤 디스플레이 서버가 사용되는가 {#which-display-server-is-used}

기본값인 `displayServer: 'auto'`에서는 테스트러너가 Weston을 먼저 시도하고 그다음 Xvfb를 시도합니다. 설치된 서버를 무언가를 설치하기 전에 먼저 시도하므로, 이미 설치된 Xvfb가 있으면 Weston을 설치하는 대신 그것을 사용합니다. Weston 시작에 실패하면 테스트러너는 Xvfb로 대체합니다. 어떤 디스플레이 서버도 시작되지 않으면 테스트러너는 경고를 기록하고 디스플레이 서버 없이 실행을 계속합니다. `displayServer: 'wayland'` 또는 `displayServer: 'xvfb'`를 지정하면 테스트러너는 해당 서버만 시도합니다.

Weston 10 이상이 지원됩니다. Ubuntu 22.04와 Debian 11은 Weston 9를 제공하고, EPEL을 활성화한 Enterprise Linux 9는 Weston 8을 제공하므로, 이러한 환경에서는 `displayServer: 'xvfb'`를 설정하세요. Weston은 Xwayland 없이 시작되므로 `DISPLAY`를 제공하지 않습니다. 테스트나 도구에 X11이 필요한 경우(예: `xdotool`, `xclip` 또는 Java 앱), `displayServer: 'xvfb'`를 설정하세요.

### 창 포커스 {#window-focus}

모든 워커는 동일한 디스플레이를 사용합니다. WebdriverIO v9에서는 각 워커가 `xvfb-run`으로 감싸져 자체 디스플레이를 가졌기 때문에 브라우저가 항상 포커스를 가졌습니다. 이제 Chrome과 Edge 같은 Chromium 기반 브라우저는 포커스를 갖지 못할 수 있습니다. Weston에서는 어떤 창도 포커스를 받지 않고, Xvfb에서는 가장 최근에 열린 창만 포커스를 가집니다. WebDriver 입력은 여전히 페이지에 전달되지만, `document.hasFocus()`는 `false`를 반환하고, `focus` 이벤트가 발생하지 않으며, `:focus` 스타일이 적용되지 않습니다. 테스트가 포커스에 의존하는 경우, 페이지 로드 간에도 유지되는 실험적 Chrome DevTools Protocol(CDP) 명령인 포커스 에뮬레이션을 활성화하세요:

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

Firefox는 WebDriver 환경에서 자신의 페이지를 포커스된 것으로 취급하므로 영향을 받지 않습니다.

### 독립 실행형 스크립트 {#standalone-scripts}

테스트러너는 디스플레이 서버를 직접 시작합니다. `remote()`를 호출하는 독립 실행형 스크립트는 `@wdio/display-server`의 `startDisplayDaemonFromConfig`를 사용하여 디스플레이 서버를 시작할 수 있습니다. 이 함수는 동일한 `displayServer*` 옵션을 받고, 브라우저가 상속할 수 있도록 디스플레이 변수를 `process.env`에 설정하며, `stop()` 시 이를 복원합니다:

```ts title="standalone.ts"
import { remote } from 'webdriverio'
import { startDisplayDaemonFromConfig } from '@wdio/display-server'

// Linux가 아니거나, X11 디스플레이가 이미 존재하거나, 아무것도 시작되지 않으면 null입니다. 기존
// Wayland 디스플레이가 있으면, stop()이 설정한 세션 변수를 복원하는 핸들을 반환합니다.
const display = await startDisplayDaemonFromConfig({ displayServerAutoInstall: true })
try {
    const browser = await remote({ capabilities: { browserName: 'chrome' } })
    // ...
    await browser.deleteSession()
} finally {
    await display?.stop()
}
```

[기존 디스플레이 사용하기](#using-an-existing-display)에서처럼 스크립트를 `xvfb-run`으로 실행할 수도 있습니다.

## 브라우저 설정 {#browser-setup}

### WebdriverIO가 실행하는 브라우저 {#browsers-webdriverio-launches}

다음 브라우저는 별도의 설정이 필요 없습니다:

- Chrome 및 Edge 140 이상, Chrome for Testing 135 이상은 디스플레이 서버가 설정한 `XDG_SESSION_TYPE=wayland`를 따릅니다.
- 이전 버전의 Chrome과 Edge는 `XDG_SESSION_TYPE`을 무시합니다. 이를 위해 WebdriverIO는 X 서버 없이 Wayland가 실행 중인 동안 실행하는 모든 Chrome과 Edge의 args에 `--ozone-platform=wayland`를 추가합니다. 단, args에 이미 `--ozone-platform` 또는 `--headless`가 설정되어 있으면 추가하지 않습니다.
- Electron 앱: Electron 38 이상은 `XDG_SESSION_TYPE`을 따르고, Electron 28~37은 디스플레이 서버가 함께 설정하는 `ELECTRON_OZONE_PLATFORM_HINT`를 따릅니다. Electron 27 이하는 `--ozone-platform=wayland` 플래그에 의존하며, WebdriverIO가 Chromedriver를 통해 앱을 시작할 때 이 플래그를 추가합니다.
- Firefox와 Tauri 앱 같은 GTK 앱은 `WAYLAND_DISPLAY`와 `GDK_BACKEND`를 보고 Wayland를 선택합니다. Firefox 120 미만은 테스트되지 않았습니다.

### WebdriverIO가 실행하지 않는 브라우저 {#browsers-webdriverio-doesnt-launch}

그리드나 클라우드 서비스의 브라우저는 원격 호스트의 디스플레이에서 실행되므로 별도의 설정이 필요 없습니다.

직접 시작한 드라이버, Appium 서버, 서비스 자체 런처처럼 다른 무언가가 실행하는 로컬 브라우저는 WebdriverIO의 `--ozone-platform=wayland` 플래그를 받지 못합니다. Chrome 및 Edge 140 이상과 Electron 28 이상은 세션 변수를 따르므로 이 플래그가 필요 없지만, 이전 버전의 Chrome과 Edge는 필요합니다. 어떻게 해야 하는지는 브라우저가 언제 시작되는지에 따라 다릅니다:

- **실행 중에** 시작되는 경우(예: 서비스의 `onPrepare`에서), 최신 브라우저는 디스플레이와 세션 변수를 상속하므로 아무것도 필요 없습니다. 이전 버전의 Chrome과 Edge의 경우 다음 중 하나를 수행하세요:
  - `displayServer: 'xvfb'`를 설정하여 Xvfb를 사용하거나,
  - `displayServer: 'wayland'`를 설정하고 해당 브라우저의 args에 `--ozone-platform=wayland`를 추가하여 Weston을 사용합니다.
- **WebdriverIO보다 먼저** 시작되는 경우(예: 이전 CI 단계나 다른 셸에서), 해당 브라우저는 WebdriverIO가 시작하는 디스플레이 서버의 변수를 상속하지 않으므로 그 서버를 사용할 수 없습니다. [기존 디스플레이 사용하기](#using-an-existing-display)에서처럼 디스플레이를 직접 시작하고, 다음 중 하나를 수행하세요:
  - 추가 작업이 필요 없는 Xvfb를 사용하거나,
  - Weston을 사용하고, `XDG_SESSION_TYPE=wayland`(Chrome 및 Edge 140 이상, Electron 38 이상) 또는 `ELECTRON_OZONE_PLATFORM_HINT=wayland`(Electron 28~37)를 export한 뒤, 이전 버전의 Chrome과 Edge의 args에 `--ozone-platform=wayland`를 추가합니다.

## 구성 {#configuration}

모든 옵션은 [구성 레퍼런스](/docs/configuration#displayserverenabled)에 나열되어 있습니다. 예시:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    // 설치된 디스플레이 서버가 없으면 설치합니다
    displayServerAutoInstall: true
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    // 항상 더 작은 크기의 Xvfb를 사용하며, root 컨테이너를 가정한 사용자 정의 명령으로 설치합니다
    displayServer: 'xvfb',
    displayServerAutoInstall: true,
    displayServerAutoInstallCommand: 'apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y xvfb',
    displayServerWidth: 1280,
    displayServerHeight: 720
}
```

사용자 정의 명령은 두 서버에서 공유됩니다. `displayServer: 'auto'`에서는 먼저 Weston을 위해 실행되고, Weston이 여전히 사용 불가능하거나 시작에 실패했으며 Xvfb도 여전히 없는 경우에만 Xvfb를 위해 다시 실행됩니다. 이 예시처럼 `displayServer`를 명령이 설치하는 서버로 설정하세요.

v9 옵션인 `autoXvfb`와 `xvfb*`는 더 이상 사용되지 않으며(deprecated) v11에서 제거될 예정입니다. 대체 옵션은 [v10 마이그레이션 가이드](/docs/v10-migration#virtual-displays-on-linux)를 참고하세요.

## CI 및 Docker {#ci-and-docker}

이미지에 디스플레이 서버를 미리 설치하거나, `displayServerAutoInstall: true`를 설정하여 실행 시작 시 설치되도록 하세요.

### 디스플레이 서버 미리 설치하기 {#preinstalling-a-display-server}

#### Weston {#weston}

Ubuntu 24.04 또는 Debian 12 이상에서:

```Dockerfile
RUN apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y weston
```

RHEL 10과 Oracle Linux 10에서는 [EPEL 문서](https://docs.fedoraproject.org/en-US/epel/getting-started/)에 따라 EPEL과 CodeReady Builder를 직접 활성화한 다음 `weston`을 설치하세요.

[기존 디스플레이 사용하기](#using-an-existing-display)에서처럼 테스트러너를 직접 실행한 Weston으로 감싸려면 `xwayland-run`도 설치하세요. 이 패키지는 Debian 13, Ubuntu 24.04, Fedora, openSUSE Tumbleweed용으로 제공됩니다. 이 패키지가 없으면 자체 `XDG_RUNTIME_DIR`과 `WAYLAND_DISPLAY`로 Weston을 백그라운드에서 시작하고, WebdriverIO를 시작하기 전에 소켓이 준비될 때까지 기다려야 합니다. 또는 Xvfb를 사용하세요.

#### Xvfb {#xvfb}

Ubuntu 또는 Debian에서:

```Dockerfile
RUN apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y xvfb
```

Ubuntu 22.04와 Debian 11은 너무 오래된 Weston을 제공하므로 Xvfb를 사용하세요. Xvfb만 설치되어 있으면 테스트러너는 추가 설정 없이 이를 사용합니다.

다른 배포판의 경우 [자동 설치 지원](#automatic-installation-support)의 패키지 이름을 사용하세요.

### 기존 디스플레이 사용하기 {#using-an-existing-display}

CI가 이미 디스플레이를 제공하는 경우, 테스트러너는 그것을 사용하고 아무것도 시작하지 않습니다.

Weston을 사용하려면 `xwayland-run` 패키지의 `wlheadless-run`으로 테스트러너를 감싸세요. 이는 Weston에 전용 런타임 디렉터리를 제공하고 소켓이 준비될 때까지 기다리며, 플래그는 테스트러너가 시작하는 Weston과 동일합니다:

```sh
wlheadless-run -c weston --renderer=pixman --idle-time=0 -- npx wdio run wdio.conf.ts
```

Xvfb를 사용하려면 `xvfb-run`으로 테스트러너를 감싸세요:

```sh
xvfb-run -a npx wdio run wdio.conf.ts
```

## 자동 설치 지원 {#automatic-installation-support}

`displayServerAutoInstall`은 아래 패키지 관리자에서 동작합니다. 설치는 비대화형으로 진행되며 240초 후 시간 초과됩니다. 다른 패키지 관리자를 사용하는 경우 디스플레이 서버를 직접 설치하세요.

| 패키지 관리자 | 배포판 | Weston | Xvfb |
|-----------------|---------------|--------|------|
| `apt-get` | Ubuntu, Debian | `weston` | `xvfb` |
| `dnf` | Fedora, CentOS Stream, RHEL, Rocky Linux, AlmaLinux | `weston` | `xorg-x11-server-Xvfb` |
| `zypper` | openSUSE, SUSE Linux Enterprise | `weston` | `xvfb-run` |
| `pacman` | Arch Linux, Manjaro | `weston` | `xorg-server-xvfb` |
| `apk` | Alpine Linux | `weston` `weston-backend-headless` `weston-shell-desktop` | `xvfb-run` |
| `xbps-install` | Void Linux | `weston` | `xvfb-run` |

- Arch Linux는 부분 업그레이드를 지원하지 않으므로, 설치 시 전체 시스템 업그레이드인 `pacman -Syu`가 실행됩니다. 오래된 이미지에서는 240초 제한을 초과할 수 있으므로, 이 경우 디스플레이 서버를 미리 설치하세요.
- Enterprise Linux 10에는 Xvfb가 없으며, Weston은 CRB가 필요한 EPEL에서만 제공됩니다. CentOS Stream, AlmaLinux, Rocky Linux에서는 설치 과정에서 두 저장소를 모두 활성화하고 활성화된 상태로 둡니다. RHEL과 Oracle Linux에서는 [디스플레이 서버 미리 설치하기](#preinstalling-a-display-server)에서처럼 직접 설정하세요.

## 로그 {#logs}

디스플레이 서버는 런처 프로세스에서 실행되므로, 해당 메시지는 런처 로그에 있습니다. `outputDir`의 `wdio.log`에 기록되며, `outputDir`이 설정되지 않은 경우 터미널에 출력됩니다. 로그에는 어떤 디스플레이 서버가 시작되었는지와 설정된 변수가 표시됩니다. 더 자세한 정보를 보려면 로그 레벨을 높이세요:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    outputDir: './logs',
    logLevels: { '@wdio/display-server': 'debug' }
}
```

## 문제 해결 {#troubleshooting}

### Chrome이 `DevToolsActivePort file doesn't exist` 오류로 실패하는 경우 {#chrome-fails-with-devtoolsactiveport-file-doesnt-exist}

전체 메시지는 `Chrome failed to start: exited abnormally. (DevToolsActivePort file doesn't exist)`입니다. 흔한 원인은 헤드 모드 Chrome이 창을 열 디스플레이가 없는 것입니다. [런처 로그](#logs)에서 시작된 디스플레이 서버를 확인하세요. 시작된 것이 없다면 [런처 로그에 `No display server could be started`가 표시되는 경우](#the-launcher-log-shows-no-display-server-could-be-started)를 참고하세요. 테스트에 보이는 창이 필요 없다면 [가상 디스플레이와 네이티브 헤드리스 중 언제 무엇을 사용할까](#when-to-use-a-virtual-display-vs-native-headless)에서처럼 네이티브 헤드리스 모드를 대신 사용하세요.

### Chrome이 `user data directory is already in use` 오류로 실패하는 경우 {#chrome-fails-with-user-data-directory-is-already-in-use}

전체 메시지는 `session not created: probably user data directory is already in use`로 시작합니다. 이 메시지는 종종 오해의 소지가 있습니다. 보통 브라우저가 충돌한 후 이전 인스턴스의 프로필 디렉터리로 다시 시작되었음을 의미합니다. 안정적인 디스플레이가 있으면 대개 해결됩니다. 그렇지 않다면 세션마다 고유한 `--user-data-dir`을 전달하세요. `--user-data-dir`이 없으면 ChromeDriver는 세션마다 새로운 임시 프로필을 사용합니다. WebdriverIO는 사용자가 설정한 `--user-data-dir`을 변경하거나 삭제하지 않으므로, 프로필을 유지하려면 이를 설정하세요.

### 런처 로그에 `No display server could be started`가 표시되는 경우 {#the-launcher-log-shows-no-display-server-could-be-started}

전체 메시지는 `No display server could be started; continuing without a virtual display`입니다. 디스플레이 서버가 설치되어 있지 않거나, 어떤 것도 시작되지 않았습니다. 그 앞의 메시지가 원인을 알려줍니다:

- `wayland not found. To enable auto-install, set 'displayServerAutoInstall: true' in your WDIO config.` 또는 `xvfb not found. To enable auto-install, set 'displayServerAutoInstall: true' in your WDIO config.`: 아무것도 설치되어 있지 않고 자동 설치가 꺼져 있습니다.
- `wayland failed to start: ...` 또는 `xvfb failed to start: ...`: 서버의 오류 출력이 뒤따릅니다.
- `Failed to install Weston` 또는 `Failed to install Xvfb`: 설치에 실패했습니다.
- `wayland still not found after installing` 또는 `xvfb still not found after installing`: 설치는 성공했지만 해당 서버가 제공되지 않았습니다. 예를 들어 사용자 정의 `displayServerAutoInstallCommand`가 다른 서버만 설치하는 경우입니다. `displayServer`를 명령이 설치하는 서버로 설정하세요.

이미지에 Weston 또는 Xvfb를 설치하거나, `displayServerAutoInstall: true`를 설정하세요.

### Xvfb가 `Failed to find a socket to listen on` 오류로 종료되는 경우 {#xvfb-exits-with-failed-to-find-a-socket-to-listen-on}

Xvfb는 `/tmp/.X11-unix`에 소켓을 생성합니다. 이 디렉터리가 존재하는 경우, 모드 `1777`처럼 테스트 사용자가 쓸 수 있어야 합니다.

### Weston에서 Chrome 또는 Electron이 `Missing X server or $DISPLAY` 오류로 실패하는 경우 {#chrome-or-electron-fails-under-weston-with-missing-x-server-or-display}

브라우저가 Wayland 대신 X11을 시도했습니다. WebdriverIO가 실행한 브라우저가 아니라면 [WebdriverIO가 실행하지 않는 브라우저](#browsers-webdriverio-doesnt-launch)를 참고하세요. 그렇지 않다면 args에서 `--ozone-platform=x11`을 제거하세요.

### Chrome 또는 Edge에서 포커스에 의존하는 테스트가 실패하는 경우 {#focus-dependent-tests-fail-in-chrome-or-edge}

공유 디스플레이의 페이지가 포커스를 갖지 못할 수 있기 때문에 `document.hasFocus()`가 `false`를 반환합니다. [창 포커스](#window-focus)에서처럼 포커스 에뮬레이션을 활성화하세요.

### Weston에서 X11 도구나 앱이 `cannot open display` 또는 `Can't open display` 오류로 실패하는 경우 {#an-x11-tool-or-app-fails-under-weston-with-cannot-open-display-or-cant-open-display}

Weston은 `DISPLAY`를 제공하지 않습니다. 테스트러너가 대신 Xvfb를 시작하도록 `displayServer: 'xvfb'`를 설정하세요. Weston을 직접 시작했다면, 테스트러너는 새 디스플레이를 시작하지 않고 기존 디스플레이를 사용하므로 실행을 `xvfb-run`으로 감싸세요.

## 다음 단계 {#next-steps}

- 모든 `displayServer*` 옵션에 대한 [구성](/docs/configuration#displayserverenabled) 레퍼런스.
- v9 옵션 `autoXvfb`와 `xvfb*`의 대체 옵션은 [v10 마이그레이션 가이드](/docs/v10-migration#virtual-displays-on-linux)를 참고하세요.
- CI에서 테스트 스위트를 실행하려면 [Docker](/docs/docker)와 [GitHub Actions](/docs/githubactions)를 참고하세요.
- Linux에서의 Electron, Tauri, Dioxus는 [데스크톱 앱](/docs/platforms/desktop#linux)을 참고하세요.