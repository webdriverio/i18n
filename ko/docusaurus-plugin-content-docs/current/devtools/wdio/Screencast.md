---
id: screencast
title: 세션 스크린캐스트
description: "DevTools 스크린캐스트로 브라우저 세션을 .webm 동영상으로 녹화하고, 캡처 옵션을 구성하며 출력 파일을 찾는 방법을 안내합니다."
---

브라우저 세션을 `.webm` 동영상으로 녹화합니다. 동영상은 DevTools UI에서 스냅샷 및 DOM 변경(mutation) 뷰와 함께 표시됩니다.

세 가지 어댑터 **WebdriverIO**, **[Selenium WebDriver](/docs/devtools/selenium)**, **[Nightwatch.js](/docs/devtools/nightwatch#screencast)** 모두에서 사용할 수 있습니다. 캡처 모드는 프레임워크마다 다릅니다(가능한 경우 CDP 푸시, 그렇지 않으면 폴링 - 아래 [브라우저 지원](#browser-support) 참조).

## 데모 {#demo}

![Screencast Demo](/img/devtools/screencast.gif)

## 설정 {#setup}

스크린캐스트 인코딩에는 `PATH`에 **ffmpeg** 바이너리가 있어야 합니다. `fluent-ffmpeg` 래퍼는 어댑터와 함께 설치되므로 따로 추가할 것은 없습니다:

```sh
# Install ffmpeg - https://ffmpeg.org/download.html
brew install ffmpeg        # macOS
sudo apt install ffmpeg    # Ubuntu/Debian
```

ffmpeg가 없어도 레코더는 계속 실행되지만, 인코딩 단계에서 경고를 기록하고 파일을 생성하지 않습니다.

## 구성 {#configuration}

```ts
services: [
  [
    'devtools',
    {
      screencast: {
        enabled: true,
        captureFormat: 'jpeg',
        quality: 70,
        maxWidth: 1280,
        maxHeight: 720,
      }
    }
  ]
]
```

## 옵션 {#options}

| 옵션 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `enabled` | `boolean` | `false` | 세션 녹화 활성화 |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | 프레임 이미지 형식. **Chrome/Chromium 전용** - Chrome이 CDP를 통해 전송하는 형식을 제어합니다. 스크린샷이 항상 PNG인 폴링 모드(Firefox, Safari)에서는 무시됩니다. 항상 `.webm`인 출력 동영상 컨테이너에는 영향을 주지 않습니다 |
| `quality` | `number` | `70` | JPEG 압축 품질 0-100. `captureFormat: 'jpeg'`인 Chrome/Chromium CDP 모드에서만 적용됩니다 |
| `maxWidth` | `number` | `1280` | 최대 프레임 너비(픽셀). **Chrome/Chromium 전용** - Chrome이 CDP로 전송하기 전에 프레임 크기를 조정합니다. 폴링 모드에서는 무시됩니다 |
| `maxHeight` | `number` | `720` | 최대 프레임 높이(픽셀). **Chrome/Chromium 전용** - 위와 동일 |
| `pollIntervalMs` | `number` | `200` | Chrome 이외 브라우저(폴링 모드)의 스크린샷 간격(밀리초). 값이 낮을수록 동영상이 부드러워지지만 테스트 실행 중 WebDriver 왕복 요청이 늘어납니다 |
| `maxBufferFrames` | `number` | `2000` | 메모리에 보관되는 프레임 수의 상한. 이를 초과하면 첫 프레임과 마지막 프레임은 유지한 채 버퍼를 제자리에서 솎아냅니다 |

## 브라우저 지원 {#browser-support}

자동 모드 선택을 통해 모든 주요 브라우저에서 녹화가 동작합니다:

| 브라우저 | 모드 | 참고 |
|---|---|---|
| Chrome / Chromium / Edge | **CDP 푸시** | Chrome이 DevTools Protocol을 통해 프레임을 푸시합니다. 효율적이며 테스트 명령 타이밍에 영향을 주지 않습니다 |
| Firefox / Safari / 기타 | **BiDi 폴링** | `pollIntervalMs` 간격으로 `browser.takeScreenshot()`을 호출하는 방식으로 대체됩니다. WebDriver 스크린샷이 지원되는 곳이라면 어디서나 동작하며, 간격에 비례하는 약간의 오버헤드가 추가됩니다 |

모드 전환을 위해 구성을 변경할 필요가 없습니다. 서비스가 브라우저 기능을 자동으로 감지하고 어떤 모드가 활성화되었는지 로그로 남깁니다.

## 동작 {#behaviour}

- 녹화는 브라우저 세션이 열릴 때 시작되고 닫힐 때 중지됩니다.
- 첫 URL 탐색 전에 캡처된 앞부분의 빈 프레임은 자동으로 잘려나가므로, 동영상은 첫 번째 의미 있는 페이지 동작부터 시작됩니다.
- 실행 도중 `browser.reloadSession()`이 호출되면, 서비스는 현재 녹화를 마무리하고 새 세션을 위한 새 녹화를 시작합니다. 각 세션은 자체 `.webm` 파일을 생성합니다.
- 녹화가 여러 개 있는 경우, DevTools UI에 녹화 간 전환을 위한 **Recording N** 드롭다운이 표시됩니다.

### 출력 파일 저장 위치 {#where-output-files-land}

모든 어댑터는 `test-results/` 폴더에 파일을 기록하지만, 이 폴더가 위치하는 기본 디렉터리는 다릅니다. 어댑터들이 하나의 리졸버를 공유하지만 서로 다른 입력을 전달하기 때문입니다:

| 어댑터 | 출력 위치 |
|---|---|
| **WebdriverIO** | `wdio.conf.ts`에 `outputDir`이 명시적으로 설정된 경우 `<outputDir>/test-results/`, 그렇지 않으면 `<rootDir>/test-results/`(`rootDir`은 구성 파일이 있는 디렉터리). 동영상 경로를 제어하려는 목적만으로 `outputDir`을 설정하지 마세요. WDIO가 워커 로그도 그곳으로 리디렉션합니다. |
| **Selenium** | 방금 실행된 테스트 파일이 있는 디렉터리의 `test-results/`, 없으면 `process.cwd()`로 대체됩니다. |
| **Nightwatch** | 테스트 파일이 있는 디렉터리의 `test-results/`, 없으면 `nightwatch.conf.*`가 있는 디렉터리, 그다음 `process.cwd()`로 대체됩니다. |

Selenium/Nightwatch 경로에서는 심볼릭 링크된 워크스페이스가 의존성 폴더에 동영상을 쏟아내지 않도록 `node_modules/` 아래의 디렉터리를 건너뛰며, 쓰기 권한이 없는 디렉터리는 다음 후보로 넘어갑니다.

## 출력 파일 {#output-files}

라이브 모드는 캡처된 데이터를 WebSocket을 통해 대시보드로 스트리밍하며 **디스크에 트레이스 파일을 기록하지 않습니다** — 휴대 가능한 아티팩트가 필요하다면 [트레이스 모드](/docs/devtools/wdio/trace-mode)(`trace.zip`)를 사용하세요. 라이브 모드가 기록하는 유일한 파일은 스크린캐스트 동영상이며, 이마저도 `screencast.enabled: true`일 때만 기록됩니다. 파일 이름은 어댑터마다 다릅니다(접두사에 프레임워크 이름이 포함됨):

| 어댑터 | 스크린캐스트 동영상 |
|---|---|
| WebdriverIO | `wdio-video-{sessionId}.webm` |
| Selenium | `selenium-video-{sessionId}.webm` |
| Nightwatch | `nightwatch-video-{sessionId}.webm` |