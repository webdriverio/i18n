---
id: arm64-chromedriver
title: ARM64에서의 Chromedriver
description: WebdriverIO가 ARM64 macOS, Windows, Linux에서 Chromedriver를 설정하는 방법과 일치하는 Linux ARM64 드라이버가 없을 때 해야 할 일을 설명합니다.
---

WebdriverIO는 ARM64에서 Chromedriver를 자동으로 설정합니다. **macOS**(Apple silicon)에서는 Chrome for Testing이 모든 버전에 대해 네이티브 `mac-arm64` Chromedriver를 배포하므로 별도로 설정할 것이 없습니다. **Windows 11 on Arm**에서도 아무런 구성 없이 동작합니다. Chrome for Testing은 `win-arm64` Chromedriver를 배포하지 않지만, `win64`(x64) Chromedriver가 Windows의 투명한 [x64 에뮬레이션](https://learn.microsoft.com/en-us/windows/arm/apps-on-arm-x86-emulation)에서 실행되며, 설치된 ARM64 Chrome과 그렇지 않은 경우 WebdriverIO가 다운로드하는 x64 Chrome for Testing 브라우저를 모두 구동합니다. **Linux ARM64**에서는 `153.0.8001.0`보다 오래된 Chrome 버전의 경우 좀 더 살펴볼 필요가 있으며, 아래에서 다룹니다.

## Linux ARM64 {#linux-arm64}

Chrome for Testing은 Chrome **`153.0.8001.0`**부터 `linux-arm64` Chromedriver를 빌드하며, WebdriverIO는 이를 직접 사용합니다. `goog:chromeOptions.binary`로 설정된 것과 같은 이전 버전의 Chrome 또는 Chromium의 경우, 필요한 Chromium 메이저 버전과 일치하는 [Electron 릴리스](https://github.com/electron/electron/releases)에 번들된 Chromedriver를 다운로드합니다. Chrome for Testing에는 미러가 제공할 수 있는 `153.0.8001.0` 미만의 `linux-arm64` Chromedriver가 없기 때문에, 이 다운로드는 `CHROMEDRIVER_CDNURL`이 설정되어 있더라도 GitHub에서 이루어집니다. 오프라인 환경에서는 [아래](#no-electron-release-ships-a-matching-chromedriver)와 같이 배포판의 Chromium과 드라이버를 사용하세요.

Chrome for Testing에는 `153.0.8001.0` 이전의 `linux-arm64` 브라우저 빌드도 없으므로, `browserVersion`을 그보다 낮은 버전으로 고정하려면 반드시 ARM64 브라우저를 가리키는 `goog:chromeOptions.binary`와 함께 사용하세요.

## Electron 앱 {#electron-apps}

`wdio:electronVersion`은 모든 ARM64 플랫폼에서 지정된 Electron 릴리스에 번들된 Chromedriver를 다운로드합니다. Electron 앱의 경우 Electron 서비스가 앱의 Electron 버전을 기반으로 이 값을 설정합니다. 자세한 내용은 [Capabilities](capabilities#wdioelectronversion)를 참조하세요.

## 문제 해결 {#troubleshooting}

### 일치하는 Chromedriver를 제공하는 Electron 릴리스가 없는 경우 {#no-electron-release-ships-a-matching-chromedriver}

145와 같은 일부 Chromium 메이저 버전은 Electron 릴리스에 포함된 적이 없습니다. 이 경우 WebdriverIO는 일치하지 않는 드라이버를 설치하는 대신 실패합니다:

```
Chrome for Testing has no linux-arm64 Chromedriver before v153.0.8001.0, and no Electron release ships one for Chrome v145.0.7632.117. See https://webdriver.io/docs/arm64-chromedriver
```

해결 방법:

- **Chrome/Chromium `153.0.8001.0` 이상을 사용**하여 Chrome for Testing이 드라이버를 직접 제공하도록 합니다.
- **Debian에서는 배포판의 Chromium과 드라이버를 사용**합니다. 이들은 서로 일치하는 arm64 쌍입니다:
  ```bash
  sudo apt-get install -y chromium chromium-driver
  ```
  ```ts title="wdio.conf.ts"
  export const config: WebdriverIO.Config = {
      // ...
      capabilities: [{
          browserName: 'chrome',
          'goog:chromeOptions': { binary: '/usr/bin/chromium' },
          'wdio:chromedriverOptions': { binary: '/usr/bin/chromedriver' }
      }]
  }
  ```
- `wdio:chromedriverOptions.binary`로 **직접 준비한 Chromedriver를 사용**합니다. 이렇게 하면 다운로드가 완전히 비활성화됩니다.

## 관련 문서 {#related}

- [Driver Binaries](driverbinaries): Chrome for Testing이 실패할 때의 대체 동작을 포함하여 WebdriverIO가 브라우저 드라이버를 다운로드하고 캐시하는 방법.
- [Capabilities](capabilities#wdioelectronversion): `wdio:electronVersion` 옵션.