---
id: resources
title: 리소스
description: "WebdriverIO MCP 서버의 읽기 전용 wdio:// 리소스를 통해 라이브 세션 상태, 세션 기록 및 클라우드 제공자 설정 세부 정보를 읽습니다."
---

MCP 리소스는 라이브 세션 상태에 대한 읽기 전용 액세스를 제공합니다. 도구와 달리 리소스는 AI 모델이 필요할 때 자유롭게 가져오며, 작업을 실행하지 않습니다. 모든 리소스는 `wdio://` URI 스킴을 사용합니다.

## 리소스와 도구 중 무엇을 사용해야 할까 {#when-to-use-resources-vs-tools}

- **리소스** — 상호작용하면서 변경되는 주변 상태: 현재 요소, 스크린샷, 쿠키, 접근성 트리. 작업하기 전에 읽어서 화면에 무엇이 있는지 파악하세요.
- **도구** — 상태를 변경하는 작업: 클릭, 탐색, 값 설정.

요소를 찾을 때는 `get_screenshot`보다 `wdio://session/current/elements`를 사용하는 것이 좋습니다. 바로 사용할 수 있는 선택자를 반환하며 토큰 비용도 훨씬 적습니다.

## 세션 기록 {#session-history}

### `wdio://sessions` {#wdiosessions}

메타데이터와 단계 수를 포함한 모든 브라우저 및 앱 세션의 인덱스입니다.

```json
{
  "sessions": [
    {
      "sessionId": "abc-123",
      "type": "browser",
      "startedAt": "2024-01-15T10:00:00.000Z",
      "endedAt": "2024-01-15T10:05:00.000Z",
      "stepCount": 12,
      "isCurrent": false
    }
  ]
}
```

---

### `wdio://session/current/steps` {#wdiosessioncurrentsteps}

현재 활성 세션의 JSON 단계 로그입니다. 도구 이름, 매개변수, 타임스탬프와 함께 기록된 모든 자동화 단계가 포함됩니다.

---

### `wdio://session/current/code` {#wdiosessioncurrentcode}

현재 활성 세션에 대해 생성된 WebdriverIO JavaScript입니다. 기록된 단계로부터 자동 생성됩니다. WebdriverIO 테스트 파일에 붙여 넣어 세션을 재생할 수 있습니다.

---

### `wdio://session/{sessionId}/steps` {#wdiosessionsessionidsteps}

ID로 지정한 특정 세션의 단계 로그입니다. URI 템플릿 — `{sessionId}`를 `wdio://sessions`에서 얻은 ID로 바꾸세요.

---

### `wdio://session/{sessionId}/code` {#wdiosessionsessionidcode}

ID로 지정한 특정 세션에 대해 생성된 WebdriverIO JavaScript입니다. URI 템플릿 — `{sessionId}`를 `wdio://sessions`에서 얻은 ID로 바꾸세요.

## 라이브 페이지 상태 (현재 세션) {#live-page-state-current-session}

### `wdio://session/current/elements` {#wdiosessioncurrentelements}

현재 페이지에서 상호작용 가능한 요소입니다. 바로 사용할 수 있는 선택자, 요소 텍스트, 가시성 정보를 반환합니다.

**화면에 무엇이 있는지 파악하기 위한 주요 리소스입니다.** 클릭하거나 입력하기 전에 읽으세요. 스크린샷보다 훨씬 빠르고 비용이 적습니다.

고급 필터링(뷰포트 전용, 컨테이너, 경계 상자, 페이지네이션)이 필요하면 대신 `get_elements` 도구를 사용하세요.

---

### `wdio://session/current/accessibility` {#wdiosessioncurrentaccessibility}

현재 페이지의 접근성 트리입니다. 기본적으로 role, name, selector 및 상태 속성과 함께 모든 노드를 반환합니다. 브라우저 전용입니다. 모바일에서는 `wdio://session/current/elements`를 사용하세요.

```json
{
  "total": 84,
  "showing": 84,
  "hasMore": false,
  "nodes": [
    {
      "role": "button",
      "name": "Submit",
      "selector": "button.submit-btn",
      "disabled": false
    }
  ]
}
```

필터링된 결과(role별, 페이지네이션)가 필요하면 `get_accessibility_tree` 도구를 사용하세요. 이 도구는 Electron 세션에서만 제공되며, 브라우저에서는 `snapshot`을 사용하세요.

---

### `wdio://session/current/screenshot` {#wdiosessioncurrentscreenshot}

현재 페이지 또는 화면의 스크린샷을 base64로 인코딩된 이미지로 제공합니다. 자동으로 크기가 조정(최대 2000px)되고 압축(최대 1 MB)됩니다.

시각적 검증이나 레이아웃 디버깅에 사용하세요. 요소를 찾을 때는 `wdio://session/current/elements`를 사용하는 것이 좋습니다.

---

### `wdio://session/current/cookies` {#wdiosessioncurrentcookies}

현재 브라우저 세션의 모든 쿠키입니다.

```json
[
  {
    "name": "session_token",
    "value": "abc123",
    "domain": "example.com",
    "path": "/",
    "httpOnly": true,
    "secure": true
  }
]
```

---

### `wdio://session/current/tabs` {#wdiosessioncurrenttabs}

현재 세션에서 열려 있는 모든 브라우저 탭입니다. 브라우저 전용입니다.

```json
[
  {
    "handle": "CDwindow-ABC",
    "title": "My App",
    "url": "https://example.com/dashboard",
    "isActive": true
  }
]
```

`switch_tab`을 사용하기 전에 대상 핸들이나 인덱스를 찾는 데 사용하세요.

---

### `wdio://session/current/contexts` {#wdiosessioncurrentcontexts}

사용 가능한 자동화 컨텍스트(NATIVE_APP, WEBVIEW)입니다. 모바일 전용입니다.

```json
["NATIVE_APP", "WEBVIEW_com.example.app"]
```

---

### `wdio://session/current/context` {#wdiosessioncurrentcontext}

현재 활성화된 자동화 컨텍스트입니다. 모바일 전용입니다.

```json
"NATIVE_APP"
```

---

### `wdio://session/current/app-state/{bundleId}` {#wdiosessioncurrentapp-statebundleid}

지정한 번들 ID에 대한 앱 수명 주기 상태입니다. 모바일 전용입니다. URI 템플릿 — `{bundleId}`를 iOS 번들 ID 또는 Android 패키지 이름으로 바꾸세요.

다음 중 하나를 반환합니다:
- `0` — 설치되지 않음
- `1` — 실행 중이 아님
- `2` — 백그라운드에서 실행 중(일시 중단됨)
- `3` — 백그라운드에서 실행 중
- `4` — 포그라운드에서 실행 중

이름으로 된 출력이 필요하면 대신 `get_app_state` 도구를 사용하세요.

---

### `wdio://session/current/geolocation` {#wdiosessioncurrentgeolocation}

`set_geolocation`으로 설정된 현재 기기 위치 정보 재정의 값입니다.

```json
{
  "latitude": 51.5074,
  "longitude": -0.1278,
  "altitude": 0
}
```

---

### `wdio://session/current/logs` {#wdiosessioncurrentlogs}

현재 세션의 세션 로그입니다. 브라우저 콘솔 메시지와 JavaScript 예외(Chromium 세션), logcat 출력(Android), 또는 크래시/syslog(iOS)를 반환합니다.

```json
{
  "type": "browser",
  "logs": [
    { "level": "SEVERE", "message": "Uncaught TypeError: ...", "source": "javascript" },
    { "level": "INFO", "message": "Page loaded", "source": "console" }
  ]
}
```

---

### `wdio://session/current/capabilities` {#wdiosessioncurrentcapabilities}

현재 세션에 대해 WebDriver 또는 Appium 서버가 반환한 원시 capabilities입니다. 디버깅에 사용하세요. 클라우드 제공자나 Appium이 적용한 기본값을 포함하여 드라이버가 실제로 수락한 값을 보여줍니다.

## 클라우드 제공자 {#cloud-providers}

### `wdio://browserstack/local-binary` {#wdiobrowserstacklocal-binary}

BrowserStack Local 바이너리의 플랫폼별 다운로드 URL과 데몬 설정 지침입니다. `provider: "browserstack"`과 함께 `tunnel: true` 또는 `tunnel: "external"`을 사용하기 전에 읽으세요. 사용 중인 OS와 아키텍처에 맞는 정확한 명령어가 포함되어 있습니다.

```json
{
  "platform": "macOS",
  "arch": "arm64",
  "downloadUrl": "https://...",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./BrowserStackLocal --key YOUR_KEY",
    "stop": "...",
    "status": "..."
  }
}
```

---

### `wdio://saucelabs/local-binary` {#wdiosaucelabslocal-binary}

Sauce Connect Proxy의 플랫폼별 다운로드 URL과 데몬 설정 지침입니다. `provider: "saucelabs"`와 함께 `tunnel: "external"`을 사용하기 전에 읽으세요. `tunnel: true`의 경우 SDK가 Sauce Connect를 자동으로 관리합니다.

```json
{
  "platform": "Linux",
  "arch": "x64",
  "downloadUrl": "https://saucelabs.com/downloads/sc-4.9.2-linux.tar.gz",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./sc -u YOUR_USERNAME -k YOUR_ACCESS_KEY --region eu-central-1",
    "stop": "./sc --stop",
    "status": "./sc --status"
  }
}
```

---

### `wdio://testmu/local-binary` {#wdiotestmulocal-binary}

TestMu Tunnel의 플랫폼별 다운로드 URL과 데몬 설정 지침입니다. `provider: "testmu"`와 함께 `tunnel: "external"`을 사용할 때만 필요합니다 — `tunnel: true`의 경우 SDK가 `@lambdatest/node-tunnel`을 통해 터널을 자동으로 관리합니다.

```json
{
  "platform": "Linux",
  "arch": "x64",
  "downloadUrl": "https://downloads.lambdatest.com/tunnel/v4/linux/64bit/LT_Linux.zip",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./LT --user YOUR_USERNAME --key YOUR_ACCESS_KEY",
    "stop": "./LT --user YOUR_USERNAME --key YOUR_ACCESS_KEY --stop",
    "status": "./LT --status"
  }
}
```

---

### `wdio://testingbot/local-binary` {#wdiotestingbotlocal-binary}

TestingBot Tunnel의 다운로드 URL과 데몬 설정 지침입니다. 이 터널은 크로스 플랫폼 Java JAR입니다(Java 11 이상 필요). `provider: "testingbot"`과 함께 `tunnel: "external"`을 사용할 때만 필요합니다 — `tunnel: true`의 경우 SDK가 `testingbot-tunnel-launcher`를 통해 터널을 자동으로 관리합니다.

```json
{
  "requirement": "MUST start the TestingBot Tunnel BEFORE calling start_session with tunnel: \"external\".",
  "runtime": "Java 11+ (17 LTS recommended)",
  "downloadUrl": "https://testingbot.com/downloads/testingbot-tunnel.zip",
  "setup": [
    "1. Download: curl -O https://testingbot.com/downloads/testingbot-tunnel.zip",
    "2. Unzip: unzip testingbot-tunnel.zip",
    "3. Start: java -jar testingbot-tunnel.jar YOUR_KEY YOUR_SECRET"
  ],
  "commands": {
    "start": "java -jar testingbot-tunnel.jar YOUR_KEY YOUR_SECRET",
    "stop": "Press Ctrl+C in the tunnel terminal, or kill the java process."
  }
}
```

## WebdriverIO 문서 {#webdriverio-documentation}

문서 리소스는 공식 WebdriverIO 문서를 제공합니다. 문서 전체는 `https://webdriver.io/llms-full.txt`에서 가져와 로컬에 캐시되며, `WDIO_MCP_CACHE_DIR`로 캐시 위치를 변경할 수 있습니다. `query_docs`의 발췌 내용만으로 충분하지 않을 때 이 리소스를 사용하세요.

### `wdio://docs/index` {#wdiodocsindex}

모든 문서 페이지를 제목, 소스 경로, 슬러그로 구성된 탭 구분 줄로 제공합니다. `query_docs`로 검색하기 전에 여기에서 정확한 제목을 찾은 다음, `wdio://docs/page/{slug}`를 통해 페이지를 읽으세요. 문서 사이트 경로가 없는 페이지는 제외됩니다. 이러한 페이지는 서드파티 패키지 페이지의 섹션이며 슬러그가 없기 때문입니다.

---

### `wdio://docs/page/{slug}` {#wdiodocspageslug}

URI 템플릿: `{slug}`를 `wdio://docs/index`에서 얻은 슬러그로 바꾸세요. 페이지를 markdown으로 반환하며, 40,000자를 초과하면 안내 문구와 함께 잘립니다. 슬러그는 맨 앞의 `/`를 제거하고 나머지 `/`를 각각 `~`로 바꾼 페이지 경로입니다. 예를 들어 `/docs/appium.md`는 `docs~appium.md`가 됩니다. 알 수 없는 슬러그를 지정하면 일반 텍스트 메시지가 반환됩니다.